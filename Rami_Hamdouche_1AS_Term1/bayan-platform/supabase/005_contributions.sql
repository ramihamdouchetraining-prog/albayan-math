-- =====================================================================
--  منصة البيان — الترحيل 005: «شارك موضوعك» (مساهمات الأساتذة المتطوعين)
--  حاوية تخزين خاصة: الزائر يستطيع «إيداع» حزمة ZIP فقط (لا قراءة ولا حذف ولا استبدال)،
--  والمشرفون وحدهم يقرؤون الحزم ويحمّلونها للمراجعة.
--  إضافي بالكامل وآمن لإعادة التنفيذ. يُنفَّذ بعد 002 (يستعمل public.is_admin()).
--
--  بعد التنفيذ: Supabase › Storage › contributions › inbox/ ثم على جهاز المراجِع:
--     python tools/intake.py <الحزمة.zip>            (تقرير)
--     python tools/intake.py <الحزمة.zip> --accept   (نسخ وبناء)
-- =====================================================================

-- الحاوية: خاصة، 20 م.ب لكل حزمة، ZIP فقط
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('contributions', 'contributions', false, 20971520, array['application/zip'])
on conflict (id) do update
  set public = false, file_size_limit = 20971520, allowed_mime_types = array['application/zip'];

-- الإيداع: أي زائر، داخل inbox/ فقط، باسم منتظم «YYYYMMDD-slug-xxxx.zip» (يولّده المُجهِّز)
drop policy if exists "contrib deposit" on storage.objects;
create policy "contrib deposit" on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'contributions'
    and name ~ '^inbox/[0-9]{8}-[a-z0-9-]{3,60}\.zip$'
  );

-- القراءة والحذف: المشرفون فقط (لوحة Supabase تعمل دائماً بصلاحية المالك)
drop policy if exists "contrib admin read" on storage.objects;
create policy "contrib admin read" on storage.objects for select to authenticated
  using (bucket_id = 'contributions' and public.is_admin());
drop policy if exists "contrib admin delete" on storage.objects;
create policy "contrib admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'contributions' and public.is_admin());
-- لا سياسة update: لا يمكن لأحد استبدال حزمة مودَعة (x-upsert مرفوض)
