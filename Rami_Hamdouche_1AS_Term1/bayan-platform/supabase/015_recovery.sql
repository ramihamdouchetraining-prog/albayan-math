-- =====================================================================
--  منصة البيان — الترحيل 015: الاسترجاع الاختياري «الأعمى» (Telegram والبريد)
--  التصميم: V12/plans/hawiya-wa-idara.md (4.4)
--  - لا نحفظ بريداً ولا معرّف Telegram ولا اسماً: نحفظ بصمة HMAC بملح سري فقط.
--  - الرمز يأتي من البوت أو يصل إلى البريد، ويكتبه التلميذ في البيان: لا روابط موافقة يمكن اصطياده بها.
--  - الاسترجاع يولّد مفتاحاً جديداً ويبطل القديم، ويفكّ الوسائل المضافة خلال آخر 7 أيام.
--  - بلا خوادم إضافية: البوت يردّ من داخل قاعدة البيانات، والبريد يُرسل عبر pg_net إلى Brevo.
--  يُنفَّذ بعد 012. آمن لإعادة التنفيذ.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
do $$ begin create extension if not exists pg_net; exception when others then raise notice 'pg_net غير متاح: الاسترجاع بالبريد معطّل'; end $$;

insert into public.id_secret (k, v) values ('rec_pepper', extensions.gen_random_bytes(32)) on conflict (k) do nothing;
insert into public.id_secret (k, v) values ('tg_secret', convert_to(encode(extensions.gen_random_bytes(24), 'hex'), 'UTF8')) on conflict (k) do nothing;

create table if not exists public.recovery (
  account_id uuid        not null references public.accounts(id) on delete cascade,
  kind       text        not null check (kind in ('tg', 'mail')),
  fp         bytea       not null,
  created_at timestamptz not null default now(),
  primary key (kind, fp)
);
create index if not exists recovery_account on public.recovery (account_id);

create table if not exists public.rec_codes (
  code_hash  bytea       primary key,
  purpose    text        not null check (purpose in ('tg', 'mlink', 'mrec')),
  fp         bytea       not null,
  account_id uuid        references public.accounts(id) on delete cascade,
  tries      int         not null default 0,
  expires    timestamptz not null default now() + interval '10 minutes'
);
create index if not exists rec_codes_fp on public.rec_codes (purpose, fp);

alter table public.recovery  enable row level security;
alter table public.rec_codes enable row level security;
revoke all on public.recovery, public.rec_codes from anon, authenticated;

-- ---------- أدوات داخلية ----------
create or replace function public.rec_get(p_k text)
returns text language sql security definer set search_path = public as
$$ select convert_from(v, 'UTF8') from public.id_secret where k = p_k $$;

-- يضبطها المالك من محرر SQL فقط: select public.rec_set('tg_bot', 'اسم_البوت');
create or replace function public.rec_set(p_k text, p_v text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if p_k not in ('tg_bot', 'mail_key', 'mail_from') then raise exception 'مفتاح غير معروف: %', p_k; end if;
  if coalesce(btrim(p_v), '') = '' then
    delete from public.id_secret where k = p_k;
    return p_k || ' حُذف';
  end if;
  insert into public.id_secret (k, v) values (p_k, convert_to(btrim(case when p_k = 'tg_bot' then ltrim(p_v, '@') else p_v end), 'UTF8'))
  on conflict (k) do update set v = excluded.v;
  return p_k || ' ضُبط';
end $$;

create or replace function public.rec_fp(p_kind text, p_value text)
returns bytea language sql security definer set search_path = public, extensions as
$$ select extensions.hmac(convert_to(p_kind || ':' || p_value, 'UTF8'), (select v from public.id_secret where k = 'rec_pepper'), 'sha256') $$;

create or replace function public.rec_norm(p_code text)
returns text language sql immutable as
$$ select translate(regexp_replace(upper(coalesce(p_code, '')), '[^0-9A-Z]', '', 'g'), 'OIL', '011') $$;

create or replace function public.rec_chash(p_code text)
returns bytea language sql security definer set search_path = public, extensions as
$$ select extensions.digest(convert_to(public.rec_norm(p_code), 'UTF8') || (select v from public.id_secret where k = 'rec_pepper'), 'sha256') $$;

-- رمز من 8 أحرف (40 بت)، صالح 10 دقائق، ويلغي ما قبله لنفس الغرض والشخص
create or replace function public.rec_issue(p_purpose text, p_fp bytea, p_account uuid)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_a constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; v_b bytea := extensions.gen_random_bytes(8); v_c text := ''; i int;
begin
  for i in 0..7 loop v_c := v_c || substr(v_a, (get_byte(v_b, i) % 32) + 1, 1); end loop;
  delete from public.rec_codes where expires < now() or (purpose = p_purpose and fp = p_fp);
  insert into public.rec_codes (code_hash, purpose, fp, account_id) values (public.rec_chash(v_c), p_purpose, p_fp, p_account);
  return substr(v_c, 1, 4) || '-' || substr(v_c, 5, 4);
end $$;

-- عدّاد لا يرمي خطأ: يعيد false حين يُتجاوز الحد
create or replace function public.rec_count(p_key text, p_bucket text, p_max int)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  insert into public.id_rate (ip, bucket, hour, n) values (p_key, p_bucket, date_trunc('hour', now()), 1)
  on conflict (ip, bucket, hour) do update set n = public.id_rate.n + 1 returning n into v_n;
  return v_n <= p_max;
end $$;

-- محاولات الرموز الخاطئة: يُفحص الحد قبل التحقق، حتى لا يفيد التخمين بعد بلوغه
create or replace function public.rec_guard()
returns void language plpgsql security definer set search_path = public as $$
declare v_ip text := public.id_ip();
begin
  if v_ip is not null and coalesce((select n from public.id_rate where ip = v_ip and bucket = 'badcode' and hour = date_trunc('hour', now())), 0) >= 40
  then raise exception 'rate limited' using errcode = 'PT429'; end if;
end $$;
create or replace function public.rec_miss()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_ip text := public.id_ip();
begin
  if v_ip is not null then perform public.rec_count(v_ip, 'badcode', 40); end if;
  return '{"error":"code"}';
end $$;

create or replace function public.rec_mail_on()
returns boolean language sql security definer set search_path = public as
$$ select public.rec_get('mail_key') is not null and public.rec_get('mail_from') is not null
     and exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'net' and p.proname = 'http_post') $$;

create or replace function public.rec_send_mail(p_to text, p_code text, p_purpose text)
returns void language plpgsql security definer set search_path = public as $$
declare v_what text := case when p_purpose = 'mlink' then 'ربط بريدك بحسابك' else 'استرجاع حسابك' end;
begin
  execute 'select net.http_post(url := $1, headers := $2, body := $3)'
  using 'https://api.brevo.com/v3/smtp/email'::text,
        jsonb_build_object('api-key', public.rec_get('mail_key'), 'Content-Type', 'application/json', 'Accept', 'application/json'),
        jsonb_build_object(
          'sender', jsonb_build_object('name', 'منصة البيان', 'email', public.rec_get('mail_from')),
          'to', jsonb_build_array(jsonb_build_object('email', p_to)),
          'subject', 'رمز البيان: ' || p_code,
          'textContent', 'رمزك لـ' || v_what || ' في منصة البيان:' || chr(10) || chr(10) || p_code || chr(10) || chr(10) ||
             'اكتبه في البيان خلال 10 دقائق.' || chr(10) ||
             'لا ترسله لأحد: من يأخذه يأخذ حسابك. إن لم تطلبه أنت فتجاهل هذه الرسالة.');
end $$;

revoke all on function public.rec_get(text), public.rec_set(text, text), public.rec_fp(text, text), public.rec_norm(text),
  public.rec_chash(text), public.rec_issue(text, bytea, uuid), public.rec_count(text, text, int), public.rec_guard(),
  public.rec_miss(), public.rec_mail_on(), public.rec_send_mail(text, text, text) from public, anon, authenticated;

-- ---------- الدوال العامة ----------
create or replace function public.rec_config()
returns jsonb language sql security definer set search_path = public as
$$ select jsonb_build_object('ok', true, 'tg', public.rec_get('tg_bot'), 'mail', public.rec_mail_on()) $$;

create or replace function public.rec_list(p_auth text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public.id_limit('get', 6000);
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  return jsonb_build_object('ok', true,
    'tg',   (select count(*) from public.recovery where account_id = v_id and kind = 'tg'),
    'mail', (select count(*) from public.recovery where account_id = v_id and kind = 'mail'));
end $$;

-- يربط بصمة بحساب (تنتقل من حساب سابق إن وجدت)، بأربع وسائل على الأكثر
create or replace function public.rec_attach(p_account uuid, p_kind text, p_fp bytea)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.recovery (account_id, kind, fp) values (p_account, p_kind, p_fp)
  on conflict (kind, fp) do update set account_id = excluded.account_id, created_at = now();
  delete from public.recovery where account_id = p_account and (kind, fp) in
    (select kind, fp from public.recovery where account_id = p_account order by created_at desc offset 4);
end $$;
revoke all on function public.rec_attach(uuid, text, bytea) from public, anon, authenticated;

create or replace function public.rec_link_tg(p_auth text, p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; r public.rec_codes;
begin
  perform public.id_limit('link', 600);
  perform public.rec_guard();
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  delete from public.rec_codes where code_hash = public.rec_chash(p_code) and purpose = 'tg' and expires > now() returning * into r;
  if r.fp is null then return public.rec_miss(); end if;
  perform public.rec_attach(v_id, 'tg', r.fp);
  return '{"ok":true}';
end $$;

-- إرسال رمز إلى البريد. بوجود p_auth: للربط. بدونه: للاسترجاع، والردّ واحد سواء كان البريد مربوطاً أم لا.
create or replace function public.rec_mail_send(p_email text, p_auth text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_mail text := lower(btrim(coalesce(p_email, ''))); v_fp bytea; v_id uuid; v_purpose text; v_today int;
begin
  perform public.id_limit('mail', 10);
  if not public.rec_mail_on() then return '{"error":"off"}'; end if;
  if length(v_mail) > 254 or v_mail !~ '^[^@[:space:]<>,;"]+@[^@[:space:]<>,;"]+\.[a-z]{2,}$' then return '{"error":"email"}'; end if;
  v_fp := public.rec_fp('mail', v_mail);
  if p_auth is not null then
    v_id := public.id_account(p_auth);
    if v_id is null then return '{"error":"unknown"}'; end if;
    v_purpose := 'mlink';
  else
    select account_id into v_id from public.recovery where kind = 'mail' and fp = v_fp;
    v_purpose := 'mrec';
  end if;
  if not public.rec_count('fp:' || encode(v_fp, 'hex'), 'mailfp', 3) then return '{"error":"wait"}'; end if;
  if v_id is null then return '{"ok":true}'; end if;
  select coalesce(sum(n), 0) into v_today from public.id_rate where ip = 'all' and bucket = 'mailday' and hour >= date_trunc('day', now());
  if v_today >= 250 then return '{"error":"busy"}'; end if;
  perform public.rec_count('all', 'mailday', 1000000);
  perform public.rec_send_mail(v_mail, public.rec_issue(v_purpose, v_fp, v_id), v_purpose);
  return '{"ok":true}';
end $$;

-- يتحقق من رمز بريد: خمس محاولات للرمز الواحد
create or replace function public.rec_check_mail(p_purpose text, p_fp bytea, p_code text)
returns public.rec_codes language plpgsql security definer set search_path = public as $$
declare r public.rec_codes;
begin
  update public.rec_codes set tries = tries + 1 where purpose = p_purpose and fp = p_fp and expires > now() returning * into r;
  if r.fp is null then return null; end if;
  if r.tries > 5 or r.code_hash <> public.rec_chash(p_code) then
    if r.tries >= 5 then delete from public.rec_codes where code_hash = r.code_hash; end if;
    return null;
  end if;
  delete from public.rec_codes where code_hash = r.code_hash;
  return r;
end $$;
revoke all on function public.rec_check_mail(text, bytea, text) from public, anon, authenticated;

create or replace function public.rec_link_mail(p_auth text, p_email text, p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_fp bytea := public.rec_fp('mail', lower(btrim(coalesce(p_email, '')))); r public.rec_codes;
begin
  perform public.id_limit('link', 600);
  perform public.rec_guard();
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  r := public.rec_check_mail('mlink', v_fp, p_code);
  if r.fp is null or r.account_id <> v_id then return public.rec_miss(); end if;
  perform public.rec_attach(v_id, 'mail', v_fp);
  return '{"ok":true}';
end $$;

-- الاسترجاع: رمز صحيح ← مفتاح جديد (p_new رمز إثباته) والقديم يتوقف
create or replace function public.rec_claim(p_kind text, p_code text, p_new text, p_email text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_fp bytea; v_id uuid; r public.rec_codes; v_new bytea := public.id_hash(p_new);
begin
  perform public.id_limit('claim', 120);
  perform public.rec_guard();
  if p_kind = 'tg' then
    delete from public.rec_codes where code_hash = public.rec_chash(p_code) and purpose = 'tg' and expires > now() returning * into r;
    v_fp := r.fp;
  elsif p_kind = 'mail' then
    r := public.rec_check_mail('mrec', public.rec_fp('mail', lower(btrim(coalesce(p_email, '')))), p_code);
    v_fp := r.fp;
  else
    raise exception 'invalid kind' using errcode = 'PT400';
  end if;
  if v_fp is null then return public.rec_miss(); end if;
  select account_id into v_id from public.recovery where kind = p_kind and fp = v_fp;
  if v_id is null then return '{"error":"nolink"}'; end if;
  update public.accounts set auth_hash = v_new, last_seen = now() where id = v_id;
  delete from public.recovery where account_id = v_id and not (kind = p_kind and fp = v_fp) and created_at > now() - interval '7 days';
  return '{"ok":true}';
end $$;

create or replace function public.rec_unlink(p_auth text, p_kind text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public.id_limit('link', 600);
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  delete from public.recovery where account_id = v_id and kind = p_kind;
  delete from public.rec_codes where account_id = v_id;
  return '{"ok":true}';
end $$;

-- «غيّر مفتاحي» صار يفكّ أيضاً الوسائل المضافة خلال آخر 7 أيام (قد يكون أضافها من رأى مفتاحك)
create or replace function public.acc_rotate(p_auth text, p_new text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_n int;
begin
  perform public.id_limit('rot', 100);
  v_id := public.id_account(p_auth);
  if v_id is null then return '{"error":"unknown"}'; end if;
  update public.accounts set auth_hash = public.id_hash(p_new) where id = v_id;
  delete from public.recovery where account_id = v_id and created_at > now() - interval '7 days';
  get diagnostics v_n = row_count;
  delete from public.rec_codes where account_id = v_id;
  return jsonb_build_object('ok', true, 'unlinked', v_n);
end $$;

-- ---------- بوت Telegram: يستقبل الرسالة ويردّ في جواب الطلب نفسه (لا يحتاج رمز البوت هنا) ----------
create or replace function public.tg_webhook(json)
returns json language plpgsql security definer set search_path = public as $$
declare h json; m json := $1 -> 'message'; v_fp bytea; v_chat bigint; v_text text;
begin
  begin h := current_setting('request.headers', true)::json; exception when others then h := null; end;
  if coalesce(h ->> 'x-telegram-bot-api-secret-token', '') <> coalesce(public.rec_get('tg_secret'), '?') then return '{}'::json; end if;
  if m is null or (m -> 'chat' ->> 'type') is distinct from 'private' or (m -> 'from' ->> 'id') is null then return '{}'::json; end if;
  v_chat := (m -> 'chat' ->> 'id')::bigint;
  v_fp := public.rec_fp('tg', m -> 'from' ->> 'id');
  if not public.rec_count('tg:' || encode(v_fp, 'hex'), 'tgcode', 8) then
    v_text := 'طلبتَ رموزاً كثيرة. انتظر ساعة ثم أعد.';
  else
    v_text := 'رمزك في منصة البيان:' || chr(10) || chr(10) || public.rec_issue('tg', v_fp, null) || chr(10) || chr(10) ||
      'اكتبه في البيان خلال 10 دقائق: زر ☁️ ثم «استرجاع الحساب» (للربط) أو «فقدتُ مفتاحي».' || chr(10) || chr(10) ||
      '⚠️ لا ترسل هذا الرمز لأحد: من يأخذه يأخذ حسابك. لا أحد من البيان يطلبه منك.' || chr(10) ||
      'لا نحفظ اسمك ولا رقمك.';
  end if;
  return json_build_object('method', 'sendMessage', 'chat_id', v_chat, 'text', v_text);
end $$;

revoke all on function public.rec_config(), public.rec_list(text), public.rec_link_tg(text, text), public.rec_mail_send(text, text),
  public.rec_link_mail(text, text, text), public.rec_claim(text, text, text, text), public.rec_unlink(text, text),
  public.acc_rotate(text, text), public.tg_webhook(json) from public;
grant execute on function public.rec_config(), public.rec_list(text), public.rec_link_tg(text, text), public.rec_mail_send(text, text),
  public.rec_link_mail(text, text, text), public.rec_claim(text, text, text, text), public.rec_unlink(text, text),
  public.acc_rotate(text, text), public.tg_webhook(json) to anon, authenticated;

notify pgrst, 'reload schema';

-- انسخ هذه القيمة: يطلبها سكربت ربط البوت (tools/telegram-setup.ps1)
select public.rec_get('tg_secret') as telegram_webhook_secret;
