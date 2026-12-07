-- =====================================================================
--  منصة البيان — الترحيل 004: «الباك الأبيض الوطني» (مواعيد مباشرة)
--  موعد واحد لكل الجزائر، ورقة واحدة لكل شعبة، ترتيب وطني/ولائي/ثانوية،
--  دوري الثانويات، وتقرير مجهول الهوية لكل ثانوية (للأساتذة).
--  إضافي بالكامل (جداول ودوال جديدة) وآمن لإعادة التنفيذ. يُنفَّذ بعد 002.
--
--  مبدأ الحماية: التلميذ لا يلمس الجداول مباشرة؛ كل شيء عبر دوال تفرض
--  الوقت من ساعة الخادم: لا ورقة قبل البداية، لا تسليم بعد النهاية،
--  لا ترتيب ولا تقرير قبل إغلاق الموعد. العلامة تُحسب في الخادم من الإجابات.
-- =====================================================================

-- ---------------- المواعيد ----------------
create table if not exists public.events (
  id           text primary key check (id ~ '^[a-z0-9][a-z0-9-]{2,39}$'),
  level        text not null default '3as' check (level in ('1as','3as')),
  title        text not null check (char_length(title) between 3 and 80),
  note         text check (note is null or char_length(note) <= 400),
  starts_at    timestamptz not null,
  duration_min int  not null default 60 check (duration_min between 10 and 240),
  n_questions  int  not null default 20 check (n_questions between 5 and 40),
  units        jsonb not null default '{}'::jsonb,          -- {"se":["u1",...],"m":[...],"tm":[...]}
  seed         bigint not null default floor(random() * 4294967295)::bigint,
  published    boolean not null default false,
  created_at   timestamptz not null default now()
);
alter table public.events enable row level security;
drop policy if exists "admin read events" on public.events;
drop policy if exists "editor write events" on public.events;
create policy "admin read events" on public.events for select using (public.is_admin());
create policy "editor write events" on public.events for all using (public.can_edit()) with check (public.can_edit());
revoke all on public.events from anon, authenticated;
grant select, insert, update, delete on public.events to authenticated;

-- ---------------- المشاركات ----------------
create table if not exists public.event_entries (
  id            bigint generated always as identity primary key,
  event_id      text not null references public.events(id) on delete cascade,
  device_id     text not null check (char_length(device_id) between 8 and 64),
  name          text not null check (char_length(name) between 2 and 20),
  wilaya        text not null check (char_length(wilaya) between 2 and 30),
  school        text not null check (char_length(school) between 3 and 60),
  stream        text check (stream is null or stream in ('se','m','tm')),
  registered_at timestamptz not null default now(),
  joined_at     timestamptz,
  finished_at   timestamptz,
  score20       numeric(3,1) check (score20 is null or score20 between 0 and 20),
  correct       int,
  n             int,
  duration_s    int,
  answers       jsonb,
  hidden        boolean not null default false,
  unique (event_id, device_id)
);
create index if not exists event_entries_rank_idx on public.event_entries (event_id, stream, score20 desc, duration_s);
create index if not exists event_entries_school_idx on public.event_entries (event_id, wilaya, school);
create index if not exists event_entries_wil_school_idx on public.event_entries (wilaya, school);
alter table public.event_entries enable row level security;
drop policy if exists "admin read entries" on public.event_entries;
drop policy if exists "admin update entries" on public.event_entries;
drop policy if exists "editor delete entries" on public.event_entries;
create policy "admin read entries" on public.event_entries for select using (public.is_admin());
create policy "admin update entries" on public.event_entries for update using (public.is_admin()) with check (public.is_admin());
create policy "editor delete entries" on public.event_entries for delete using (public.can_edit());
revoke all on public.event_entries from anon, authenticated;
grant select, delete on public.event_entries to authenticated;
grant update (hidden, name, wilaya, school) on public.event_entries to authenticated;

-- سجل النشاط: لا نسجّل الإجابات ولا البذرة
create or replace function public.log_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare rec jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end; d jsonb;
begin
  if public.jwt_email() = '' then return null; end if;
  d := rec - 'invite_hash' - 'data' - 'value' - 'device_id' - 'answers' - 'seed';
  insert into public.admin_log (actor, action, target, details)
  values (public.jwt_email(), tg_table_name || ':' || lower(tg_op),
          coalesce(rec ->> 'id', (rec ->> 'level') || ':' || (rec ->> 'key'), rec ->> 'email'), d);
  return null;
end $$;
drop trigger if exists bayan_log on public.events;
drop trigger if exists bayan_log on public.event_entries;
create trigger bayan_log after insert or update or delete on public.events for each row execute function public.log_change();
create trigger bayan_log after update or delete on public.event_entries for each row execute function public.log_change();

-- ---------------- أدوات ----------------
create or replace function public.ev_norm(t text) returns text
language sql immutable as $$ select regexp_replace(btrim(coalesce(t, '')), '\s+', ' ', 'g') $$;
create or replace function public.ev_end(e public.events) returns timestamptz
language sql immutable as $$ select e.starts_at + make_interval(mins => e.duration_min) $$;

-- ---------------- 1) المواعيد المعلنة (بلا بذرة) ----------------
create or replace function public.event_list(p_level text default '3as') returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('now', now(), 'events', coalesce(jsonb_agg(x order by (x ->> 'starts_at')), '[]'::jsonb))
  from (
    select jsonb_build_object('id', e.id, 'title', e.title, 'note', e.note, 'starts_at', e.starts_at, 'ends_at', public.ev_end(e),
             'duration_min', e.duration_min, 'n_questions', e.n_questions, 'units', e.units,
             'registered', (select count(*) from public.event_entries x where x.event_id = e.id and not x.hidden),
             'joined',     (select count(*) from public.event_entries x where x.event_id = e.id and not x.hidden and x.joined_at is not null),
             'finished',   (select count(*) from public.event_entries x where x.event_id = e.id and not x.hidden and x.finished_at is not null),
             'schools',    (select count(distinct (x.wilaya, x.school)) from public.event_entries x where x.event_id = e.id and not x.hidden),
             'wilayas',    (select count(distinct x.wilaya) from public.event_entries x where x.event_id = e.id and not x.hidden)) as x
    from public.events e
    where e.published and e.level = p_level and public.ev_end(e) > now() - interval '120 days'
  ) s
$$;

-- ---------------- 2) التسجيل / الدخول (الورقة لا تُسلَّم قبل البداية) ----------------
create or replace function public.event_join(p_event text, p_device text, p_name text, p_wilaya text, p_school text, p_stream text)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare e public.events; r public.event_entries; ends timestamptz;
begin
  select * into e from public.events where id = p_event and published;
  if not found then raise exception 'BAYAN_EVENT_NOT_FOUND'; end if;
  ends := public.ev_end(e);
  if now() >= ends then raise exception 'BAYAN_EVENT_CLOSED'; end if;
  if e.level = '3as' and coalesce(p_stream, '') not in ('se','m','tm') then raise exception 'BAYAN_BAD_STREAM'; end if;
  insert into public.event_entries (event_id, device_id, name, wilaya, school, stream)
  values (p_event, p_device, public.ev_norm(p_name), public.ev_norm(p_wilaya), public.ev_norm(p_school), case when e.level = '3as' then p_stream end)
  on conflict (event_id, device_id) do update
     set name = excluded.name, wilaya = excluded.wilaya, school = excluded.school, stream = excluded.stream
   where public.event_entries.joined_at is null;
  select * into r from public.event_entries where event_id = p_event and device_id = p_device;
  if now() >= e.starts_at and r.joined_at is null then
    update public.event_entries set joined_at = now() where id = r.id returning * into r;
  end if;
  return jsonb_build_object('now', now(), 'starts_at', e.starts_at, 'ends_at', ends, 'n', e.n_questions, 'units', e.units,
    'joined_at', r.joined_at, 'finished', r.finished_at is not null,
    'name', r.name, 'wilaya', r.wilaya, 'school', r.school, 'stream', r.stream,
    'seed', case when now() >= e.starts_at then e.seed end);
end $$;

-- ---------------- 3) تسليم الورقة (العلامة تُحسب هنا) ----------------
--  p_answers: [{"q":"id","s":"skill","d":1..3,"k":0..3|-1}] حيث k رقم الخيار الأصلي (0 = الصحيح، -1 = بلا إجابة)
create or replace function public.event_submit(p_event text, p_device text, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare e public.events; r public.event_entries; ends timestamptz; len int; sw numeric; so numeric; ok int; dur int;
begin
  select * into e from public.events where id = p_event and published;
  if not found then raise exception 'BAYAN_EVENT_NOT_FOUND'; end if;
  ends := public.ev_end(e);
  select * into r from public.event_entries where event_id = p_event and device_id = p_device for update;
  if not found or r.joined_at is null then raise exception 'BAYAN_NOT_JOINED'; end if;
  if r.finished_at is not null then
    return jsonb_build_object('now', now(), 'ends_at', ends, 'score20', r.score20, 'correct', r.correct, 'n', r.n, 'duration_s', r.duration_s, 'again', true);
  end if;
  if now() > ends + interval '3 minutes' then raise exception 'BAYAN_EVENT_CLOSED'; end if;
  if jsonb_typeof(p_answers) <> 'array' then raise exception 'BAYAN_BAD_ANSWERS'; end if;
  len := jsonb_array_length(p_answers);
  if len < 1 or len > e.n_questions then raise exception 'BAYAN_BAD_ANSWERS'; end if;
  if exists (select 1 from jsonb_to_recordset(p_answers) as a(q text, s text, d int, k int)
             where a.q is null or char_length(a.q) > 40 or a.s is null or char_length(a.s) > 40
                or a.d is null or a.d not between 1 and 3 or a.k is null or a.k not between -1 and 3) then
    raise exception 'BAYAN_BAD_ANSWERS';
  end if;
  select sum(case a.d when 3 then 2 when 2 then 1.5 else 1 end),
         coalesce(sum(case a.d when 3 then 2 when 2 then 1.5 else 1 end) filter (where a.k = 0), 0),
         count(*) filter (where a.k = 0)
    into sw, so, ok
    from jsonb_to_recordset(p_answers) as a(q text, s text, d int, k int);
  dur := least(e.duration_min * 60, greatest(1, extract(epoch from now() - greatest(r.joined_at, e.starts_at))::int));
  update public.event_entries
     set finished_at = now(), score20 = round(40 * so / sw) / 2, correct = ok, n = len, duration_s = dur,
         answers = (select jsonb_agg(jsonb_build_object('q', a.q, 's', a.s, 'd', a.d, 'k', a.k)) from jsonb_to_recordset(p_answers) as a(q text, s text, d int, k int))
   where id = r.id returning * into r;
  return jsonb_build_object('now', now(), 'ends_at', ends, 'score20', r.score20, 'correct', r.correct, 'n', r.n, 'duration_s', r.duration_s);
end $$;

-- ---------------- 4) نتيجتي وترتيبي (بعد الإغلاق) ----------------
create or replace function public.event_me(p_event text, p_device text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e public.events; r public.event_entries; ends timestamptz; out jsonb;
begin
  select * into e from public.events where id = p_event and published;
  if not found then raise exception 'BAYAN_EVENT_NOT_FOUND'; end if;
  ends := public.ev_end(e);
  select * into r from public.event_entries where event_id = p_event and device_id = p_device;
  if not found then return jsonb_build_object('now', now(), 'ends_at', ends, 'entry', null); end if;
  out := jsonb_build_object('now', now(), 'ends_at', ends, 'entry', jsonb_build_object(
    'name', r.name, 'wilaya', r.wilaya, 'school', r.school, 'stream', r.stream, 'joined_at', r.joined_at, 'finished_at', r.finished_at,
    'score20', r.score20, 'correct', r.correct, 'n', r.n, 'duration_s', r.duration_s, 'answers', r.answers, 'hidden', r.hidden));
  if now() >= ends and r.finished_at is not null and not r.hidden then
    out := out || jsonb_build_object('ranks', (
      with pool as (select * from public.event_entries x where x.event_id = p_event and x.finished_at is not null and not x.hidden and x.stream is not distinct from r.stream),
           better as (select * from pool x where x.score20 > r.score20 or (x.score20 = r.score20 and x.duration_s < r.duration_s))
      select jsonb_build_object(
        'nat',  1 + (select count(*) from better), 'nat_n', (select count(*) from pool),
        'wil',  1 + (select count(*) from better where wilaya = r.wilaya), 'wil_n', (select count(*) from pool where wilaya = r.wilaya),
        'sch',  1 + (select count(*) from better where wilaya = r.wilaya and school = r.school), 'sch_n', (select count(*) from pool where wilaya = r.wilaya and school = r.school),
        'avg',  (select round(avg(score20), 2) from pool),
        'top_pct', round(100.0 * (1 + (select count(*) from better)) / greatest(1, (select count(*) from pool)), 1))));
  end if;
  return out;
end $$;

-- ---------------- 5) قائمة الأوائل (بعد الإغلاق) ----------------
create or replace function public.event_board(p_event text, p_stream text default null, p_wilaya text default null, p_limit int default 100) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e public.events;
begin
  select * into e from public.events where id = p_event and published;
  if not found then raise exception 'BAYAN_EVENT_NOT_FOUND'; end if;
  if now() < public.ev_end(e) and not public.is_admin() then return jsonb_build_object('now', now(), 'open', false); end if;
  return jsonb_build_object('now', now(), 'open', true, 'rows', coalesce((
    select jsonb_agg(jsonb_build_object('name', x.name, 'wilaya', x.wilaya, 'school', x.school, 'stream', x.stream, 'score20', x.score20, 'duration_s', x.duration_s)
                     order by x.score20 desc, x.duration_s, x.finished_at)
    from (select * from public.event_entries x
          where x.event_id = p_event and x.finished_at is not null and not x.hidden
            and (p_stream is null or x.stream = p_stream) and (p_wilaya is null or x.wilaya = p_wilaya)
          order by x.score20 desc, x.duration_s, x.finished_at limit least(greatest(coalesce(p_limit, 100), 1), 300)) x), '[]'::jsonb));
end $$;

-- ---------------- 6) دوري الثانويات والولايات (بعد الإغلاق) ----------------
--  نقاط الثانوية = مجموع علامات أفضل 30 مشاركاً منها (كل الشعب)؛ الولاية = أفضل 300.
--  فكل تلميذ إضافي يرفع مؤسسته، والجودة تبقى حاسمة.
create or replace function public.event_league(p_event text, p_kind text default 'school', p_wilaya text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e public.events; cap int := case when p_kind = 'wilaya' then 300 else 30 end;
begin
  select * into e from public.events where id = p_event and published;
  if not found then raise exception 'BAYAN_EVENT_NOT_FOUND'; end if;
  if now() < public.ev_end(e) and not public.is_admin() then return jsonb_build_object('now', now(), 'open', false); end if;
  return jsonb_build_object('now', now(), 'open', true, 'cap', cap, 'rows', coalesce((
    select jsonb_agg(jsonb_build_object('wilaya', g.wilaya, 'school', g.school, 'n', g.n, 'avg', g.avg, 'pts', g.pts) order by g.pts desc, g.avg desc)
    from (
      select t.wilaya, case when p_kind = 'wilaya' then null else t.school end as school, count(*) as n,
             round(avg(t.score20), 2) as avg, round(sum(t.score20) filter (where t.rn <= cap), 1) as pts
      from (select x.*, row_number() over (partition by x.wilaya, case when p_kind = 'wilaya' then '' else x.school end order by x.score20 desc, x.duration_s) as rn
            from public.event_entries x
            where x.event_id = p_event and x.finished_at is not null and not x.hidden and (p_wilaya is null or x.wilaya = p_wilaya)) t
      group by t.wilaya, case when p_kind = 'wilaya' then null else t.school end
      order by 5 desc limit 300) g), '[]'::jsonb));
end $$;

-- ---------------- 7) أسماء الثانويات المعروفة في ولاية (للاقتراح) ----------------
create or replace function public.event_schools(p_wilaya text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('school', s.school, 'n', s.n) order by s.n desc, s.school), '[]'::jsonb)
  from (select x.school, count(*) as n from public.event_entries x where x.wilaya = public.ev_norm(p_wilaya) and not x.hidden
        group by x.school order by count(*) desc limit 400) s
$$;

-- ---------------- 8) تقرير الثانوية للأستاذ (بعد الإغلاق، بلا هويات أجهزة) ----------------
create or replace function public.event_report(p_event text, p_wilaya text, p_school text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e public.events; w text := public.ev_norm(p_wilaya); s text := public.ev_norm(p_school);
begin
  select * into e from public.events where id = p_event and published;
  if not found then raise exception 'BAYAN_EVENT_NOT_FOUND'; end if;
  if now() < public.ev_end(e) and not public.is_admin() then return jsonb_build_object('now', now(), 'open', false); end if;
  return jsonb_build_object('now', now(), 'open', true,
    'students', coalesce((select jsonb_agg(jsonb_build_object('name', x.name, 'stream', x.stream, 'score20', x.score20, 'correct', x.correct, 'n', x.n, 'duration_s', x.duration_s)
                                            order by x.score20 desc, x.duration_s)
                          from public.event_entries x where x.event_id = p_event and x.wilaya = w and x.school = s and x.finished_at is not null and not x.hidden), '[]'::jsonb),
    'questions', coalesce((
      with mine as (
        select a.q, max(a.s) as s, count(*) as n,
               jsonb_build_array(count(*) filter (where a.k = 0), count(*) filter (where a.k = 1), count(*) filter (where a.k = 2),
                                 count(*) filter (where a.k = 3), count(*) filter (where a.k = -1)) as p
        from public.event_entries x, jsonb_to_recordset(x.answers) as a(q text, s text, d int, k int)
        where x.event_id = p_event and x.wilaya = w and x.school = s and x.finished_at is not null and not x.hidden
        group by a.q),
      nat as (
        select a.q, avg(case when a.k = 0 then 1.0 else 0 end) as r
        from public.event_entries x, jsonb_to_recordset(x.answers) as a(q text, s text, d int, k int)
        where x.event_id = p_event and x.finished_at is not null and not x.hidden and a.q in (select q from mine)
        group by a.q)
      select jsonb_agg(jsonb_build_object('q', m.q, 's', m.s, 'n', m.n, 'p', m.p, 'nat', round(n.r, 3)))
      from mine m left join nat n on n.q = m.q), '[]'::jsonb));
end $$;

-- ---------------- 9) ورقة الموعد للتدريب (بعد الإغلاق فقط) ----------------
create or replace function public.event_paper(p_event text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e public.events;
begin
  select * into e from public.events where id = p_event and published;
  if not found then raise exception 'BAYAN_EVENT_NOT_FOUND'; end if;
  if now() < public.ev_end(e) and not public.is_admin() then raise exception 'BAYAN_NOT_YET'; end if;
  return jsonb_build_object('now', now(), 'seed', e.seed, 'units', e.units, 'n', e.n_questions);
end $$;

revoke all on function public.event_list(text), public.event_join(text,text,text,text,text,text), public.event_submit(text,text,jsonb),
  public.event_me(text,text), public.event_board(text,text,text,int), public.event_league(text,text,text), public.event_schools(text),
  public.event_report(text,text,text), public.event_paper(text) from public;
grant execute on function public.event_list(text), public.event_join(text,text,text,text,text,text), public.event_submit(text,text,jsonb),
  public.event_me(text,text), public.event_board(text,text,text,int), public.event_league(text,text,text), public.event_schools(text),
  public.event_report(text,text,text), public.event_paper(text) to anon, authenticated;

select 'ok' as migration_004;
