-- =====================================================================
--  منصة البيان — الترحيل 002: مستويات متعددة (1AS + BAC)، أدوار المشرفين،
--  دعوات التفعيل، وسجل النشاط. يُنفَّذ بعد schema.sql (آمن لإعادة التنفيذ).
-- =====================================================================

-- ---------------- المشرفون: أدوار ودعوات ----------------
alter table public.admins add column if not exists role text not null default 'owner';
alter table public.admins add column if not exists display_name text;
alter table public.admins add column if not exists invite_hash text;
alter table public.admins add column if not exists invite_expires timestamptz;
alter table public.admins add column if not exists added_by text;
alter table public.admins add column if not exists added_at timestamptz not null default now();
alter table public.admins add column if not exists activated_at timestamptz;
alter table public.admins drop constraint if exists admins_role_check;
alter table public.admins add constraint admins_role_check check (role in ('owner','editor','moderator'));

create or replace function public.jwt_email() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function public.admin_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.admins where email = public.jwt_email() and activated_at is not null
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$ select public.admin_role() is not null $$;
create or replace function public.can_edit() returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(public.admin_role() in ('owner','editor'), false) $$;
create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$ select coalesce(public.admin_role() = 'owner', false) $$;

revoke all on function public.admin_role(), public.is_admin(), public.can_edit(), public.is_owner() from public;
grant execute on function public.admin_role(), public.is_admin(), public.can_edit(), public.is_owner() to anon, authenticated;

-- تفعيل الحساب: لا يُقبل إنشاء أي حساب إلا بدعوة صالحة (بريد مدعو + رمز غير منتهٍ)
create or replace function public.guard_signup() returns trigger
language plpgsql security definer set search_path = public as $$
declare a public.admins; code text := upper(trim(coalesce(new.raw_user_meta_data ->> 'invite', '')));
begin
  select * into a from public.admins where email = lower(new.email);
  if a.email is null or a.invite_hash is null or code = '' or a.invite_expires < now()
     or a.invite_hash <> encode(sha256(convert_to(code, 'UTF8')), 'hex') then
    raise exception 'BAYAN_INVITE_INVALID';
  end if;
  update public.admins set invite_hash = null, invite_expires = null, activated_at = now(),
         display_name = coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), display_name)
   where email = a.email;
  new.raw_user_meta_data := coalesce(new.raw_user_meta_data, '{}'::jsonb) - 'invite';
  new.email_confirmed_at := coalesce(new.email_confirmed_at, now());
  return new;
end $$;
drop trigger if exists bayan_guard_signup on auth.users;
create trigger bayan_guard_signup before insert on auth.users for each row execute function public.guard_signup();

-- دعوة مشرف (أو إعادة تعيين كلمة مروره): يُرجع رمز التفعيل مرة واحدة فقط
create or replace function public.admin_invite(p_email text, p_role text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email)); code text;
begin
  if not public.is_owner() then raise exception 'BAYAN_FORBIDDEN'; end if;
  if e !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$' then raise exception 'BAYAN_BAD_EMAIL'; end if;
  if p_role not in ('owner','editor','moderator') then raise exception 'BAYAN_BAD_ROLE'; end if;
  if e = public.jwt_email() then raise exception 'BAYAN_SELF'; end if;
  code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  delete from auth.users where lower(email) = e;
  insert into public.admins (email, role, invite_hash, invite_expires, added_by, added_at, activated_at)
  values (e, p_role, encode(sha256(convert_to(code, 'UTF8')), 'hex'), now() + interval '7 days', public.jwt_email(), now(), null)
  on conflict (email) do update set role = excluded.role, invite_hash = excluded.invite_hash,
     invite_expires = excluded.invite_expires, activated_at = null, added_by = excluded.added_by;
  return code;
end $$;

create or replace function public.admin_set_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email));
begin
  if not public.is_owner() then raise exception 'BAYAN_FORBIDDEN'; end if;
  if p_role not in ('owner','editor','moderator') then raise exception 'BAYAN_BAD_ROLE'; end if;
  if p_role <> 'owner' and (select role from public.admins where email = e) = 'owner'
     and (select count(*) from public.admins where role = 'owner' and activated_at is not null and email <> e) = 0 then
    raise exception 'BAYAN_LAST_OWNER';
  end if;
  update public.admins set role = p_role where email = e;
end $$;

create or replace function public.admin_remove(p_email text) returns void
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email));
begin
  if not public.is_owner() then raise exception 'BAYAN_FORBIDDEN'; end if;
  if e = public.jwt_email() then raise exception 'BAYAN_SELF'; end if;
  delete from public.admins where email = e;
  delete from auth.users where lower(email) = e;
end $$;

create or replace function public.admin_list() returns table (email text, role text, display_name text, added_by text, added_at timestamptz, activated_at timestamptz, invite_expires timestamptz)
language sql stable security definer set search_path = public as $$
  select email, role, display_name, added_by, added_at, activated_at, invite_expires
  from public.admins where public.is_admin() order by added_at
$$;

-- هل البريد مدعوّ وينتظر التفعيل؟ (لرسالة واضحة في صفحة التفعيل فقط)
create or replace function public.invite_pending(p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(trim(p_email)) and invite_hash is not null and invite_expires > now())
$$;

revoke all on function public.admin_invite(text,text), public.admin_set_role(text,text), public.admin_remove(text), public.admin_list(), public.invite_pending(text) from public;
grant execute on function public.admin_invite(text,text), public.admin_set_role(text,text), public.admin_remove(text), public.admin_list() to authenticated;
grant execute on function public.invite_pending(text) to anon, authenticated;

-- ---------------- المستويات (1AS / BAC) والشعب ----------------
alter table public.questions add column if not exists level text not null default '1as';
alter table public.settings  add column if not exists level text not null default '1as';
alter table public.settings drop constraint if exists settings_pkey;
alter table public.settings add primary key (level, key);
alter table public.settings drop constraint if exists settings_key_check;
alter table public.settings add constraint settings_key_check check (key in ('book','settings','ranks','progression'));
alter table public.settings drop constraint if exists settings_level_check;
alter table public.settings add constraint settings_level_check check (level in ('1as','3as'));
alter table public.questions drop constraint if exists questions_level_check;
alter table public.questions add constraint questions_level_check check (level in ('1as','3as'));

alter table public.scores add column if not exists level text not null default '1as';
alter table public.scores add column if not exists stream text;
alter table public.scores drop constraint if exists scores_quiz_check;
alter table public.scores add constraint scores_quiz_check check (quiz ~ '^[a-z0-9]{1,12}$');
alter table public.scores drop constraint if exists scores_level_check;
alter table public.scores add constraint scores_level_check check (level in ('1as','3as'));
alter table public.scores drop constraint if exists scores_stream_check;
alter table public.scores add constraint scores_stream_check check (stream is null or stream in ('se','m','tm'));
alter table public.scores drop constraint if exists scores_device_id_quiz_key;
alter table public.scores drop constraint if exists scores_device_level_quiz_key;
alter table public.scores add constraint scores_device_level_quiz_key unique (device_id, level, quiz);
grant insert (level, stream) on public.scores to anon, authenticated;
grant select (level, stream) on public.scores to anon, authenticated;

alter table public.answers add column if not exists level text not null default '1as';
alter table public.answers drop constraint if exists answers_quiz_check;
alter table public.answers add constraint answers_quiz_check check (quiz ~ '^[a-z0-9]{1,12}$');
alter table public.answers drop constraint if exists answers_level_check;
alter table public.answers add constraint answers_level_check check (level in ('1as','3as'));
grant insert (level) on public.answers to anon, authenticated;

drop view if exists public.wilaya_league;
create view public.wilaya_league as
select level, coalesce(stream, '') as stream, quiz, wilaya, count(*)::int as n,
       round(avg(points))::int as avg_points,
       round((sum(points) + 5 * 500.0) / (count(*) + 5))::int as rating
from public.scores where not hidden
group by level, coalesce(stream, ''), quiz, wilaya;
grant select on public.wilaya_league to anon, authenticated;

-- ---------------- الصلاحيات حسب الدور ----------------
drop policy if exists "admin write questions" on public.questions;
drop policy if exists "admin write settings" on public.settings;
create policy "admin write questions" on public.questions for all using (public.can_edit()) with check (public.can_edit());
create policy "admin write settings" on public.settings for all using (public.can_edit()) with check (public.can_edit());

-- ---------------- سجل النشاط ----------------
create table if not exists public.admin_log (
  id     bigint generated always as identity primary key,
  at     timestamptz not null default now(),
  actor  text,
  action text not null,
  target text,
  details jsonb
);
alter table public.admin_log enable row level security;
drop policy if exists "admins read log" on public.admin_log;
create policy "admins read log" on public.admin_log for select using (public.is_admin());
revoke all on public.admin_log from anon, authenticated;
grant select on public.admin_log to authenticated;

create or replace function public.log_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare rec jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end; d jsonb;
begin
  if public.jwt_email() = '' then return null; end if;
  d := rec - 'invite_hash' - 'data' - 'value' - 'device_id';
  insert into public.admin_log (actor, action, target, details)
  values (public.jwt_email(), tg_table_name || ':' || lower(tg_op),
          coalesce(rec ->> 'id', (rec ->> 'level') || ':' || (rec ->> 'key'), rec ->> 'email'), d);
  return null;
end $$;
drop trigger if exists bayan_log on public.questions;
drop trigger if exists bayan_log on public.settings;
drop trigger if exists bayan_log on public.admins;
drop trigger if exists bayan_log on public.scores;
create trigger bayan_log after insert or update or delete on public.questions for each row execute function public.log_change();
create trigger bayan_log after insert or update or delete on public.settings  for each row execute function public.log_change();
create trigger bayan_log after insert or update or delete on public.admins    for each row execute function public.log_change();
create trigger bayan_log after update or delete on public.scores for each row execute function public.log_change();

select 'ok' as migration_002;
