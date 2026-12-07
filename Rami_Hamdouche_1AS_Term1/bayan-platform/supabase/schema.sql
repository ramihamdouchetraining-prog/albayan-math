-- =====================================================================
--  منصة البيان — مخطط قاعدة البيانات (Supabase / PostgreSQL 15+)
--  يُنفَّذ مرة واحدة (يمكن إعادة تنفيذه بأمان). بعده:
--   1) أنشئ حساب المشرف من Authentication → Users → Add user.
--   2) أضف بريده إلى جدول المشرفين:
--        insert into public.admins (email) values ('بريدك@example.com');
--   3) ضع رابط المشروع ومفتاح anon العمومي في js/config.js.
-- =====================================================================

-- ---------------- المشرفون ----------------
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;
-- لا سياسات: لا أحد يقرأ الجدول من المتصفح؛ الدالة أدناه وحدها تستعمله.

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------- نتائج الترتيب ----------------
create table if not exists public.scores (
  id          bigint generated always as identity primary key,
  device_id   text        not null check (char_length(device_id) between 8 and 64),
  quiz        text        not null check (quiz in ('u1','u2','u3','speed')),
  name        text        not null check (char_length(name) between 2 and 20),
  wilaya      text        not null check (char_length(wilaya) between 2 and 30),
  points      int         not null check (points between 0 and 3000),
  score20     numeric(3,1) not null check (score20 between 0 and 20),
  duration_s  int         not null check (duration_s between 20 and 7200),
  verified    boolean     not null default false,
  hidden      boolean     not null default false,
  created_at  timestamptz not null default now(),
  unique (device_id, quiz)   -- المحاولة الأولى فقط لكل جهاز ولكل اختبار
);
alter table public.scores add column if not exists hidden boolean not null default false;
create index if not exists scores_rank_idx on public.scores (quiz, hidden, points desc, duration_s asc);
alter table public.scores enable row level security;

drop policy if exists "read scores"   on public.scores;
drop policy if exists "insert scores" on public.scores;
drop policy if exists "admin update scores" on public.scores;
drop policy if exists "admin delete scores" on public.scores;
create policy "read scores"   on public.scores for select using (not hidden or public.is_admin());
create policy "insert scores" on public.scores for insert with check (hidden = false);
create policy "admin update scores" on public.scores for update using (public.is_admin()) with check (public.is_admin());
create policy "admin delete scores" on public.scores for delete using (public.is_admin());

-- لا نكشف device_id للعموم
revoke all on public.scores from anon, authenticated;
grant select (id, quiz, name, wilaya, points, score20, duration_s, verified, hidden, created_at) on public.scores to anon, authenticated;
grant insert (device_id, quiz, name, wilaya, points, score20, duration_s, verified) on public.scores to anon, authenticated;
grant update (hidden) on public.scores to authenticated;
grant delete on public.scores to authenticated;

-- دوري الولايات: معدّل مُرجَّح حتى لا تتصدر ولاية بمشارك واحد.
create or replace view public.wilaya_league as
select quiz, wilaya, count(*)::int as n,
       round(avg(points))::int as avg_points,
       round((sum(points) + 5 * 500.0) / (count(*) + 5))::int as rating
from public.scores
where not hidden
group by quiz, wilaya;
grant select on public.wilaya_league to anon, authenticated;

-- ---------------- تحليل الإجابات (مجهول الهوية) ----------------
create table if not exists public.answers (
  id          bigint generated always as identity primary key,
  quiz        text    not null check (quiz in ('u1','u2','u3','speed')),
  question_id text    not null check (char_length(question_id) between 2 and 40),
  skill       text    not null check (char_length(skill) between 2 and 40),
  ok          boolean not null,
  hes         boolean not null default false,
  fast        boolean not null default false,
  ms          int     not null check (ms between 0 and 600000),
  created_at  timestamptz not null default now()
);
create index if not exists answers_q_idx on public.answers (question_id);
alter table public.answers enable row level security;
drop policy if exists "insert answers" on public.answers;
drop policy if exists "admin read answers" on public.answers;
create policy "insert answers" on public.answers for insert with check (true);
create policy "admin read answers" on public.answers for select using (public.is_admin());
revoke all on public.answers from anon, authenticated;
grant insert (quiz, question_id, skill, ok, hes, fast, ms) on public.answers to anon, authenticated;
grant select on public.answers to authenticated;

create or replace view public.question_stats with (security_invoker = true) as
select question_id, count(*)::int as n,
       avg(case when ok then 1 else 0 end)::float as ok_rate,
       avg(case when hes or fast then 1 else 0 end)::float as hes_rate
from public.answers group by question_id;
revoke all on public.question_stats from anon;
grant select on public.question_stats to authenticated;

-- ---------------- محتوى المنصة (تعديلات المشرف) ----------------
create table if not exists public.questions (
  id         text primary key check (char_length(id) between 2 and 40),
  skill      text not null,
  data       jsonb,              -- {q, o} للأسئلة المضافة/المعدَّلة؛ null = تفعيل/تعطيل فقط
  enabled    boolean not null default true,
  updated_at timestamptz not null default now()
);
create table if not exists public.settings (
  key        text primary key check (key in ('book','settings','ranks')),
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.questions enable row level security;
alter table public.settings  enable row level security;
drop policy if exists "read questions"  on public.questions;
drop policy if exists "admin write questions" on public.questions;
drop policy if exists "read settings"   on public.settings;
drop policy if exists "admin write settings" on public.settings;
create policy "read questions" on public.questions for select using (true);
create policy "admin write questions" on public.questions for all using (public.is_admin()) with check (public.is_admin());
create policy "read settings" on public.settings for select using (true);
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());
grant select on public.questions, public.settings to anon, authenticated;
grant insert, update, delete on public.questions, public.settings to authenticated;

-- ملاحظة أمنية: التصحيح يتم في المتصفح؛ القيود أعلاه تصدّ الغش البسيط فقط.
-- للمسابقات ذات الجوائز انقل التصحيح إلى Edge Function.
