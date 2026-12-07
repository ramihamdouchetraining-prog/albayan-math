-- =====================================================================
--  منصة البيان — الترحيل 013: إدارة محتوى الرابعة متوسط من البوابة
--  يسمح بحفظ تعديلات المستوى '4am' في جدولي questions (التحديات) و settings
--  (السلاسل وروابط الكتاب، إعدادات اللعبة، ألقاب العلامة).
--  الصلاحيات والسجل لا تتغير: القراءة للجميع، والكتابة للمالك والمحرر (002).
--  آمن لإعادة التنفيذ. يُنفَّذ بعد 002 و 010، في: Supabase → SQL Editor → Run.
-- =====================================================================

alter table public.questions drop constraint if exists questions_level_check;
alter table public.questions add constraint questions_level_check check (level in ('1as','3as','4am'));

alter table public.settings drop constraint if exists settings_level_check;
alter table public.settings add constraint settings_level_check check (level in ('1as','3as','4am'));

select 'ok' as migration_013;
