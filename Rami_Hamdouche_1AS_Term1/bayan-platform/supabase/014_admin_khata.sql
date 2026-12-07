-- =====================================================================
--  منصة البيان — الترحيل 014: إدارة «اصطد الخطأ» من البوابة
--  جدول khata_items يحمل تعديلات المشرف فوق التحديات الأصلية (js/khata-data.js):
--    • id موجود في الأصل: data = نسخة معدَّلة (أو null)، enabled=false يُخفيه.
--    • id جديد: تحدٍّ أضافه المشرف، و publish_on = أول يوم يظهر فيه (null = يدخل الدوران الأسبوعي).
--  القراءة للجميع لكن الصفوف المجدولة مستقبلاً لا يراها إلا المحرّرون؛ الكتابة للمالك والمحرّر (002).
--  جدولا khata_votes و khata_stats (006) لا يتغيران: التصويت يُسجَّل بمعرّف التحدي كما كان.
--  آمن لإعادة التنفيذ. يُنفَّذ بعد 002 و 006، في: Supabase → SQL Editor → Run.
-- =====================================================================

create table if not exists public.khata_items (
  id          text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,59}$'),
  data        jsonb,
  enabled     boolean not null default true,
  publish_on  date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  text
);

create or replace function public.khata_items_touch() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  new.updated_by := nullif(public.jwt_email(), '');
  if tg_op = 'INSERT' then new.created_at := now(); end if;
  return new;
end $$;
drop trigger if exists khata_items_touch on public.khata_items;
create trigger khata_items_touch before insert or update on public.khata_items
  for each row execute function public.khata_items_touch();

alter table public.khata_items enable row level security;
drop policy if exists "read khata items" on public.khata_items;
drop policy if exists "admin write khata items" on public.khata_items;
create policy "read khata items" on public.khata_items for select
  using (public.can_edit() or publish_on is null or publish_on <= current_date);
create policy "admin write khata items" on public.khata_items for all
  using (public.can_edit()) with check (public.can_edit());

revoke all on public.khata_items from anon, authenticated;
grant select on public.khata_items to anon, authenticated;
grant insert, update, delete on public.khata_items to authenticated;

-- سجل النشاط (الدالة log_change من 002)
drop trigger if exists bayan_log on public.khata_items;
create trigger bayan_log after insert or update or delete on public.khata_items
  for each row execute function public.log_change();

select 'ok' as migration_014;
