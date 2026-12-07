-- =====================================================================
--  منصة البيان — الترحيل 012: «مفتاح الحساب الشخصي» (حساب بلا معلومات شخصية)
--  التصميم: V12/plans/hawiya-wa-idara.md (المرحلة ب)
--  - الهوية مفتاح عشوائي يولّده جهاز التلميذ. الخادم لا يرى المفتاح، بل «رمز إثبات» A مشتقاً منه،
--    ولا يحفظ حتى A: يحفظ بصمته SHA-256(A ‖ ملح سري) فقط.
--  - التقدّم (نجوم، علامات، دروس) يُحفظ لكل تطبيق في vaults، ولا يحتوي أي معلومة شخصية.
--  - لا وصول مباشر لأي جدول: كل شيء عبر دوال security definer تتحقق من A، مع حدود للطلبات لكل IP.
--  آمن لإعادة التنفيذ.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------- الملح السري (لا يقرؤه أحد من خارج الدوال) ----------
create table if not exists public.id_secret (k text primary key, v bytea not null);
insert into public.id_secret (k, v) values ('pepper', extensions.gen_random_bytes(32)) on conflict (k) do nothing;
alter table public.id_secret enable row level security;
revoke all on public.id_secret from anon, authenticated;

-- ---------- الحسابات والخزائن ----------
create table if not exists public.accounts (
  id         uuid        primary key default gen_random_uuid(),
  auth_hash  bytea       not null unique,
  created_at timestamptz not null default now(),
  last_seen  timestamptz not null default now()
);
create table if not exists public.vaults (
  account_id uuid        not null references public.accounts(id) on delete cascade,
  app        text        not null check (app ~ '^[a-z0-9]{2,12}$'),
  data       jsonb       not null,
  version    int         not null default 1,
  updated_at timestamptz not null default now(),
  primary key (account_id, app)
);
create table if not exists public.id_rate (
  ip     text        not null,
  bucket text        not null,
  hour   timestamptz not null,
  n      int         not null default 0,
  primary key (ip, bucket, hour)
);
alter table public.accounts enable row level security;
alter table public.vaults   enable row level security;
alter table public.id_rate  enable row level security;
revoke all on public.accounts, public.vaults, public.id_rate from anon, authenticated;

-- ---------- أدوات داخلية (غير قابلة للاستدعاء من الخارج) ----------
create or replace function public.id_ip()
returns text language plpgsql stable as $$
declare h json;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  return nullif(btrim(coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1))), '');
end $$;

-- عدّاد بالساعة لكل IP ولكل نوع طلب. ملاحظة: الرفض يلغي زيادة العدّاد معه، فيبقى العدّاد عند الحد ويستمر الرفض.
create or replace function public.id_limit(p_bucket text, p_max int)
returns void language plpgsql security definer set search_path = public as $$
declare v_ip text := public.id_ip(); v_n int;
begin
  if v_ip is null then return; end if;
  insert into public.id_rate (ip, bucket, hour, n) values (v_ip, p_bucket, date_trunc('hour', now()), 1)
  on conflict (ip, bucket, hour) do update set n = public.id_rate.n + 1 returning n into v_n;
  if v_n > p_max then raise exception 'rate limited' using errcode = 'PT429'; end if;
  if random() < 0.02 then delete from public.id_rate where hour < now() - interval '2 days'; end if;
end $$;

create or replace function public.id_hash(p_auth text)
returns bytea language plpgsql security definer set search_path = public, extensions as $$
declare v_pep bytea;
begin
  if p_auth is null or p_auth !~ '^[0-9a-f]{64}$' then raise exception 'invalid key' using errcode = 'PT400'; end if;
  select v into v_pep from public.id_secret where k = 'pepper';
  return extensions.digest(decode(p_auth, 'hex') || v_pep, 'sha256');
end $$;

-- يجد الحساب. إن لم يوجد: يعدّ المحاولة ويعيد NULL (لا خطأ: الخطأ يلغي المعاملة فيمحو العدّ نفسه).
-- من يملك مفتاحاً صحيحاً لا يمسّه هذا الحدّ أبداً.
create or replace function public.id_account(p_auth text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_ip text; v_n int;
begin
  select id into v_id from public.accounts where auth_hash = public.id_hash(p_auth);
  if v_id is not null then return v_id; end if;
  v_ip := public.id_ip();
  if v_ip is not null then
    select n into v_n from public.id_rate where ip = v_ip and bucket = 'miss' and hour = date_trunc('hour', now());
    if coalesce(v_n, 0) >= 100 then raise exception 'rate limited' using errcode = 'PT429'; end if;
    insert into public.id_rate (ip, bucket, hour, n) values (v_ip, 'miss', date_trunc('hour', now()), 1)
    on conflict (ip, bucket, hour) do update set n = public.id_rate.n + 1;
  end if;
  return null;
end $$;

revoke all on function public.id_ip(), public.id_limit(text, int), public.id_hash(text), public.id_account(text) from public, anon, authenticated;

-- ---------- الدوال العامة (كلها تعيد JSON: { "ok": true, … } أو { "error": "unknown" | "conflict" }) ----------
-- الحدود واسعة عمداً: كثير من التلاميذ يتشاركون عنواناً واحداً في شبكات الهاتف (CGNAT) والثانويات.
-- إنشاء الحساب (مرة واحدة، حين يبدأ التلميذ تقدّماً حقيقياً). متكرر بلا ضرر.
create or replace function public.acc_register(p_auth text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_h bytea := public.id_hash(p_auth);
begin
  if exists (select 1 from public.accounts where auth_hash = v_h) then return '{"ok":true,"exists":true}'; end if;
  perform public.id_limit('reg', 300);
  insert into public.accounts (auth_hash) values (v_h) on conflict (auth_hash) do nothing;
  return '{"ok":true}';
end $$;

-- قراءة خزائن الحساب: { "ok": true, "v": { app: { "d": data, "v": version } } }
create or replace function public.vault_get(p_auth text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_out jsonb;
begin
  perform public.id_limit('get', 6000);
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  update public.accounts set last_seen = now() where id = v_id and last_seen < now() - interval '5 minutes';
  select coalesce(jsonb_object_agg(app, jsonb_build_object('d', data, 'v', version)), '{}'::jsonb) into v_out
  from public.vaults where account_id = v_id;
  return jsonb_build_object('ok', true, 'v', v_out);
end $$;

-- كتابة خزانة تطبيق واحد، بتزامن متفائل: p_base = رقم النسخة التي بنى عليها الجهاز (0 = جديدة).
-- إن سبقه جهاز آخر: {"error":"conflict"}، فيعيد الجهاز القراءة والدمج ثم الكتابة.
create or replace function public.vault_put(p_auth text, p_app text, p_data jsonb, p_base int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_cur int; v_new int;
begin
  perform public.id_limit('put', 6000);
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  if p_app is null or p_app !~ '^[a-z0-9]{2,12}$' then raise exception 'invalid app' using errcode = 'PT400'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'invalid data' using errcode = 'PT400'; end if;
  if octet_length(p_data::text) > 200000 then raise exception 'too large' using errcode = 'PT413'; end if;
  perform 1 from public.accounts where id = v_id for update;   -- كتابتان متزامنتان لحساب واحد تتسلسلان
  select version into v_cur from public.vaults where account_id = v_id and app = p_app;
  if coalesce(v_cur, 0) <> coalesce(p_base, 0) then return '{"error":"conflict"}'; end if;
  if v_cur is null then
    if (select count(*) from public.vaults where account_id = v_id) >= 16 then raise exception 'too many apps' using errcode = 'PT400'; end if;
    insert into public.vaults (account_id, app, data, version) values (v_id, p_app, p_data, 1);
    v_new := 1;
  else
    update public.vaults set data = p_data, version = version + 1, updated_at = now()
    where account_id = v_id and app = p_app returning version into v_new;
  end if;
  return jsonb_build_object('ok', true, 'version', v_new);
end $$;

-- «غيّر مفتاحي»: المفتاح القديم يُبطل فوراً على كل الأجهزة.
create or replace function public.acc_rotate(p_auth text, p_new text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public.id_limit('rot', 100);
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  update public.accounts set auth_hash = public.id_hash(p_new) where id = v_id;
  return '{"ok":true}';
end $$;

-- «احذف حسابي»: حذف نهائي للحساب وكل خزائنه.
create or replace function public.acc_delete(p_auth text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public.id_limit('del', 100);
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  delete from public.accounts where id = v_id;
  return '{"ok":true}';
end $$;

revoke all on function public.acc_register(text), public.vault_get(text), public.vault_put(text, text, jsonb, int),
  public.acc_rotate(text, text), public.acc_delete(text) from public;
grant execute on function public.acc_register(text), public.vault_get(text), public.vault_put(text, text, jsonb, int),
  public.acc_rotate(text, text), public.acc_delete(text) to anon, authenticated;

-- إحصاء مجهول للمشرفين (عدد الحسابات والنشطين)، دون أي بصمة أو بيانات
create or replace view public.accounts_stats as
select count(*)::int as accounts,
       count(*) filter (where last_seen > now() - interval '7 days')::int as active_7d,
       count(*) filter (where created_at > now() - interval '7 days')::int as new_7d
from public.accounts where public.is_admin();
revoke all on public.accounts_stats from anon;
grant select on public.accounts_stats to authenticated;
