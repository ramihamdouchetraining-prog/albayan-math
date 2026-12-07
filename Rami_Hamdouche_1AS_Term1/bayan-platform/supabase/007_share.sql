-- =====================================================================
--  منصة البيان — الترحيل 007: «شارك المنصة» وبرنامج «سفير البيان»
--  • share_visit : زائر جديد دخل عبر رابط إحالة (?r=…): يُحتسب مرة واحدة لكل جهاز.
--  • share_stats : عدد من دخلوا عبر رابط صاحب الرمز (يُعرض له لقباً).
--  • share_log   : عدّاد يومي مجهول لضغطات المشاركة حسب الجمهور والقناة وزاوية الرسالة
--                  (لقياس أثر التسويق: أي رسالة وأي قناة تعمل؟).
--  لا أسماء ولا حسابات. لا وصول مباشر إلى الجداول. آمن لإعادة التنفيذ.
--
--  للمتابعة من لوحة Supabase (SQL Editor):
--    select day, role, channel, angle, n from share_events order by day desc, n desc;
--    select src, count(*) from share_visits group by src order by 2 desc;       -- من أين يأتي الزوار
--    select ref, visits from share_refs order by visits desc limit 20;          -- أنشط السفراء
-- =====================================================================
create table if not exists public.share_refs (
  ref        text primary key check (ref ~ '^[a-z0-9]{6,10}$'),
  visits     int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.share_visits (
  ref        text not null check (ref ~ '^[a-z0-9]{6,10}$'),
  device     text not null check (char_length(device) between 8 and 64),
  src        text check (src is null or char_length(src) <= 12),
  created_at timestamptz not null default now(),
  primary key (device)                       -- كل جهاز يُحتسب لسفير واحد فقط (أول من دعاه)
);
create index if not exists share_visits_ref_idx on public.share_visits (ref);
create table if not exists public.share_events (
  day     date not null default current_date,
  role    text not null check (role in ('student', 'teacher')),
  channel text not null check (char_length(channel) <= 12),
  angle   text not null check (char_length(angle) <= 20),
  n       int not null default 0,
  primary key (day, role, channel, angle)
);
alter table public.share_refs   enable row level security;
alter table public.share_visits enable row level security;
alter table public.share_events enable row level security;
revoke all on public.share_refs, public.share_visits, public.share_events from anon, authenticated;

create or replace function public.share_visit(p_ref text, p_device text, p_src text)
returns json language plpgsql security definer set search_path = public as $$
declare v_rows int := 0; v_new boolean;
begin
  if p_ref !~ '^[a-z0-9]{6,10}$' then return json_build_object('ok', false); end if;
  insert into public.share_visits (ref, device, src) values (p_ref, p_device, nullif(left(coalesce(p_src, ''), 12), ''))
  on conflict (device) do nothing;
  get diagnostics v_rows = row_count;
  v_new := v_rows > 0;
  if v_new then
    insert into public.share_refs (ref, visits) values (p_ref, 1)
    on conflict (ref) do update set visits = public.share_refs.visits + 1;
  end if;
  return json_build_object('ok', true, 'counted', v_new);
end $$;

create or replace function public.share_stats(p_ref text)
returns json language sql security definer set search_path = public as $$
  select json_build_object('visits', coalesce((select visits from public.share_refs where ref = p_ref), 0));
$$;

create or replace function public.share_log(p_ref text, p_role text, p_channel text, p_angle text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_role not in ('student', 'teacher') then return; end if;
  insert into public.share_events (role, channel, angle, n) values (p_role, left(p_channel, 12), left(coalesce(p_angle, 'page'), 20), 1)
  on conflict (day, role, channel, angle) do update set n = public.share_events.n + 1;
end $$;

grant execute on function public.share_visit(text, text, text), public.share_stats(text),
  public.share_log(text, text, text, text) to anon, authenticated;
