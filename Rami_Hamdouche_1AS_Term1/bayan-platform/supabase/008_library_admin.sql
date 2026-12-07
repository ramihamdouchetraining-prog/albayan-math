-- =====================================================================
--  منصة البيان — الترحيل 008: إدارة «مكتبة الأساتذة» و«بنك التمارين» من بوابة الإدارة
--
--  الفكرة: المكتبة والبنك يُبنيان من مصادر LaTeX (bayan-exams/tools/build.py) في ملفين ثابتين
--  catalog.json و exercises.json. هذا الترحيل يضيف فوقهما «طبقة تحرير» سحابية:
--    • lib_docs : موضوع/وثيقة — تعديل بيانات موضوع موجود، إخفاؤه، أو موضوع جديد كامل (ملفات في الحاوية library)
--    • lib_exos : تمرين في بنك المُركِّب — تعديل (العنوان، النقاط، نص LaTeX، المحاور…)، إخفاء، أو تمرين جديد
--    • lib_contribs : حالة مراجعة كل مساهمة في صندوق الوارد (جديدة، مقبولة، مرفوضة، منشورة) + ملاحظات
--  الصفحات العامة تقرأ الطبقة عبر الدالة lib_overlay() وتدمجها فوق الملفات الثابتة لحظياً:
--  كل تعديل يظهر فوراً دون إعادة بناء أو نشر. والبناء القادم يمكنه دمجها نهائياً في المصادر.
--
--  الصلاحيات: القراءة العامة للمنشور فقط (عبر lib_overlay)، والكتابة لـ can_edit() (المالك والمحرر).
--  كل تعديل يُسجَّل في سجل النشاط (admin_log). إضافي بالكامل وآمن لإعادة التنفيذ. يُنفَّذ بعد 002 و 005.
-- =====================================================================

create table if not exists public.lib_docs (
  id          text primary key check (id ~ '^[a-z0-9][a-z0-9-]{2,80}$'),
  origin      text not null default 'admin' check (origin in ('static', 'admin', 'contribution')),
  status      text not null default 'published' check (status in ('published', 'hidden', 'draft')),
  meta        jsonb not null default '{}'::jsonb,   -- حقول بطاقة الفهرس (title, level, type, stream, term, design, summary, chapters, author…)
  files       jsonb not null default '{}'::jsonb,   -- base (رابط مجلد الحاوية) + zip, previews{sujet[],corrige[]}, pdf
  note        text,
  updated_at  timestamptz not null default now(),
  updated_by  text default public.jwt_email()
);
create table if not exists public.lib_exos (
  id          text primary key check (char_length(id) between 3 and 120),
  doc         text not null check (char_length(doc) between 3 and 90),
  origin      text not null default 'admin' check (origin in ('static', 'admin')),
  status      text not null default 'published' check (status in ('published', 'hidden', 'draft')),
  data        jsonb not null default '{}'::jsonb,   -- title, points, tex, chapters, questions, kind, fig, hasSolution, level…
  updated_at  timestamptz not null default now(),
  updated_by  text default public.jwt_email()
);
create index if not exists lib_exos_doc_idx on public.lib_exos (doc);
create table if not exists public.lib_contribs (
  name        text primary key check (name ~ '^inbox/[0-9]{8}-[a-z0-9-]{3,60}\.zip$'),
  status      text not null default 'new' check (status in ('new', 'review', 'accepted', 'rejected', 'published')),
  note        text,
  doc_id      text,
  updated_at  timestamptz not null default now(),
  updated_by  text default public.jwt_email()
);

alter table public.lib_docs     enable row level security;
alter table public.lib_exos     enable row level security;
alter table public.lib_contribs enable row level security;
revoke all on public.lib_docs, public.lib_exos, public.lib_contribs from anon;
grant select, insert, update, delete on public.lib_docs, public.lib_exos, public.lib_contribs to authenticated;

drop policy if exists "lib docs admin"     on public.lib_docs;
drop policy if exists "lib exos admin"     on public.lib_exos;
drop policy if exists "lib docs read"      on public.lib_docs;
drop policy if exists "lib exos read"      on public.lib_exos;
drop policy if exists "lib contribs read"  on public.lib_contribs;
drop policy if exists "lib contribs write" on public.lib_contribs;
-- القراءة لكل المشرفين، والكتابة والحذف للمالك والمحرر فقط
create policy "lib docs read"      on public.lib_docs     for select using (public.is_admin());
create policy "lib exos read"      on public.lib_exos     for select using (public.is_admin());
create policy "lib docs admin"     on public.lib_docs     for all using (public.can_edit()) with check (public.can_edit());
create policy "lib exos admin"     on public.lib_exos     for all using (public.can_edit()) with check (public.can_edit());
create policy "lib contribs read"  on public.lib_contribs for select using (public.is_admin());
create policy "lib contribs write" on public.lib_contribs for all using (public.can_edit()) with check (public.can_edit());

-- آخر من عدّل ومتى (يُحدَّث آلياً)
create or replace function public.lib_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); new.updated_by := public.jwt_email(); return new; end $$;
drop trigger if exists lib_touch on public.lib_docs;
drop trigger if exists lib_touch on public.lib_exos;
drop trigger if exists lib_touch on public.lib_contribs;
create trigger lib_touch before insert or update on public.lib_docs     for each row execute function public.lib_touch();
create trigger lib_touch before insert or update on public.lib_exos     for each row execute function public.lib_touch();
create trigger lib_touch before insert or update on public.lib_contribs for each row execute function public.lib_touch();

-- سجل النشاط (الدالة log_change من 002/004 لا تسجّل محتوى data)
drop trigger if exists bayan_log on public.lib_docs;
drop trigger if exists bayan_log on public.lib_exos;
drop trigger if exists bayan_log on public.lib_contribs;
create trigger bayan_log after insert or update or delete on public.lib_docs     for each row execute function public.log_change();
create trigger bayan_log after insert or update or delete on public.lib_exos     for each row execute function public.log_change();
create trigger bayan_log after insert or update or delete on public.lib_contribs for each row execute function public.log_change();

-- القراءة العامة: كل ما ليس مسودة (المخفي يلزم أن يُعرف ليُخفى من الملفات الثابتة)
create or replace function public.lib_overlay()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'docs', coalesce((select jsonb_object_agg(id, jsonb_build_object('status', status, 'origin', origin, 'meta', meta, 'files', files, 'at', updated_at))
                      from public.lib_docs where status <> 'draft'), '{}'::jsonb),
    'exos', coalesce((select jsonb_object_agg(id, jsonb_build_object('doc', doc, 'status', status, 'origin', origin, 'data', data, 'at', updated_at))
                      from public.lib_exos where status <> 'draft'), '{}'::jsonb),
    'at', greatest((select max(updated_at) from public.lib_docs), (select max(updated_at) from public.lib_exos)));
$$;
grant execute on function public.lib_overlay() to anon, authenticated;

-- الحاوية العامة library: ملفات المواضيع التي تُضاف من البوابة (PDF، ZIP، صور المعاينة)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('library', 'library', true, 31457280,
        array['application/pdf', 'application/zip', 'image/jpeg', 'image/png', 'text/plain', 'application/x-tex'])
on conflict (id) do update set public = true, file_size_limit = 31457280,
  allowed_mime_types = array['application/pdf', 'application/zip', 'image/jpeg', 'image/png', 'text/plain', 'application/x-tex'];

drop policy if exists "library editors write"  on storage.objects;
drop policy if exists "library editors update" on storage.objects;
drop policy if exists "library editors delete" on storage.objects;
create policy "library editors write"  on storage.objects for insert to authenticated
  with check (bucket_id = 'library' and public.can_edit() and name ~ '^docs/[a-z0-9][a-z0-9-]{2,80}/[A-Za-z0-9._-]{1,80}$');
create policy "library editors update" on storage.objects for update to authenticated
  using (bucket_id = 'library' and public.can_edit()) with check (bucket_id = 'library' and public.can_edit());
create policy "library editors delete" on storage.objects for delete to authenticated
  using (bucket_id = 'library' and public.can_edit());
-- قراءة الحاوية العامة لا تحتاج سياسة (public = true)، وقائمة الملفات للمشرفين:
drop policy if exists "library admin list" on storage.objects;
create policy "library admin list" on storage.objects for select to authenticated using (bucket_id = 'library' and public.is_admin());
