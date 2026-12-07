-- =====================================================================
--  منصة البيان — الترحيل 009: الصفحات القانونية + رسائل «اتصل بنا»
--
--  • legal_pages  : محتوى صفحات شروط الاستخدام، الخصوصية، الحقوق والترخيص، إخلاء المسؤولية، الاتصال.
--                   تُحرَّر من بوابة الإدارة (قسم «الصفحات القانونية»). الصفحة العامة تقرأ الصف المنشور،
--                   وإن لم يوجد صف أو تعذّر الاتصال تعرض النص الافتراضي المدمج في js/legal.js.
--                   الحالة hidden = الصفحة غير متاحة للعموم (تعرض الصفحة إشعاراً بدل النص).
--                   العمود lang جاهز لنسخة فرنسية مستقبلاً (المنصة اليوم بالعربية فقط).
--  • contact_msgs : رسائل نموذج «اتصل بنا». لا وصول مباشر للزوار: الإرسال عبر الدالة contact_send()
--                   (حدّ لكل جهاز ولكل يوم)، والقراءة والحذف للمشرفين فقط.
--
--  الصلاحيات (كما في 008): القراءة العامة للمنشور فقط، والكتابة لـ can_edit() (المالك والمحرر).
--  كل تعديل يُسجَّل في سجل النشاط. إضافي بالكامل وآمن لإعادة التنفيذ. يُنفَّذ بعد 002.
-- =====================================================================

-- ---------------- الصفحات القانونية ----------------
create table if not exists public.legal_pages (
  slug        text not null check (slug in ('terms', 'privacy', 'license', 'disclaimer', 'contact')),
  lang        text not null default 'ar' check (lang in ('ar', 'fr')),
  title       text not null check (char_length(title) between 2 and 160),
  body        text not null check (char_length(body) between 1 and 60000),   -- نص بتنسيق مبسّط (## عنوان، - قائمة، **غامق**، [رابط](url))
  updated_on  date not null default current_date,                            -- «آخر تحديث» الظاهر للقارئ
  status      text not null default 'published' check (status in ('published', 'hidden')),
  updated_at  timestamptz not null default now(),
  updated_by  text default public.jwt_email(),
  primary key (slug, lang)
);
alter table public.legal_pages enable row level security;
revoke all on public.legal_pages from anon, authenticated;
grant select on public.legal_pages to anon, authenticated;
grant insert, update, delete on public.legal_pages to authenticated;

drop policy if exists "legal read"  on public.legal_pages;
drop policy if exists "legal admin" on public.legal_pages;
-- القراءة للجميع (المنشور فقط؛ المشرف يرى المخفي أيضاً)، والكتابة والحذف للمالك والمحرر فقط
create policy "legal read"  on public.legal_pages for select using (status = 'published' or public.is_admin());
create policy "legal admin" on public.legal_pages for all to authenticated using (public.can_edit()) with check (public.can_edit());

-- القراءة العامة المفضّلة: تُرجع المنشور بنصه، والمخفي بحالته فقط (دون نص) لتعرض الصفحة إشعاراً بدل النص الافتراضي
create or replace function public.legal_get(p_slug text default null, p_lang text default 'ar')
returns setof jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('slug', slug, 'lang', lang, 'title', title,
           'body', case when status = 'published' then body else '' end,
           'updated_on', updated_on, 'status', status, 'at', updated_at)
  from public.legal_pages
  where lang = coalesce(p_lang, 'ar') and (p_slug is null or slug = p_slug)
  order by slug;
$$;
revoke all on function public.legal_get(text, text) from public;
grant execute on function public.legal_get(text, text) to anon, authenticated;

create or replace function public.legal_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); new.updated_by := public.jwt_email(); return new; end $$;
drop trigger if exists legal_touch on public.legal_pages;
create trigger legal_touch before insert or update on public.legal_pages for each row execute function public.legal_touch();
-- سجل النشاط: نسجّل الصفحة والحالة دون النص الكامل (log_change العامة تحفظ الصف كله)
create or replace function public.legal_log() returns trigger
language plpgsql security definer set search_path = public as $$
declare rec jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  if public.jwt_email() = '' then return null; end if;
  insert into public.admin_log (actor, action, target, details)
  values (public.jwt_email(), tg_table_name || ':' || lower(tg_op),
          coalesce(rec ->> 'id', (rec ->> 'slug') || ':' || (rec ->> 'lang')),
          rec - 'body' - 'message' - 'reply_to' - 'name' - 'device');
  return null;
end $$;
drop trigger if exists bayan_log on public.legal_pages;
create trigger bayan_log after insert or update or delete on public.legal_pages for each row execute function public.legal_log();

-- ---------------- رسائل «اتصل بنا» ----------------
create table if not exists public.contact_msgs (
  id          bigint generated always as identity primary key,
  device      text not null check (char_length(device) between 8 and 64),
  topic       text not null check (topic in ('question', 'error', 'rights', 'privacy', 'other')),
  role        text check (role is null or role in ('teacher', 'student', 'parent', 'other')),
  name        text check (name is null or char_length(name) <= 60),
  reply_to    text check (reply_to is null or char_length(reply_to) <= 120),
  message     text not null check (char_length(message) between 10 and 4000),
  page        text check (page is null or char_length(page) <= 200),
  status      text not null default 'new' check (status in ('new', 'done')),
  created_at  timestamptz not null default now()
);
create index if not exists contact_msgs_dev_idx on public.contact_msgs (device, created_at desc);
alter table public.contact_msgs enable row level security;
revoke all on public.contact_msgs from anon, authenticated;
grant select, update, delete on public.contact_msgs to authenticated;
drop policy if exists "contact admin read"   on public.contact_msgs;
drop policy if exists "contact admin update" on public.contact_msgs;
drop policy if exists "contact admin delete" on public.contact_msgs;
create policy "contact admin read"   on public.contact_msgs for select using (public.is_admin());
create policy "contact admin update" on public.contact_msgs for update using (public.is_admin()) with check (public.is_admin());
create policy "contact admin delete" on public.contact_msgs for delete using (public.can_edit());
drop trigger if exists bayan_log on public.contact_msgs;
create trigger bayan_log after update or delete on public.contact_msgs for each row execute function public.legal_log();

-- الإرسال: 3 رسائل لكل جهاز في اليوم، و300 رسالة يومياً للمنصة كلها (حماية من الإغراق)
create or replace function public.contact_send(p_device text, p_topic text, p_role text, p_name text, p_reply_to text, p_message text, p_page text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.contact_msgs where device = p_device and created_at > now() - interval '1 day') >= 3 then
    raise exception 'BAYAN_CONTACT_LIMIT';
  end if;
  if (select count(*) from public.contact_msgs where created_at > now() - interval '1 day') >= 300 then
    raise exception 'BAYAN_CONTACT_BUSY';
  end if;
  insert into public.contact_msgs (device, topic, role, name, reply_to, message, page)
  values (p_device, p_topic, nullif(p_role, ''), nullif(trim(p_name), ''), nullif(trim(p_reply_to), ''), trim(p_message), nullif(p_page, ''));
end $$;
revoke all on function public.contact_send(text, text, text, text, text, text, text) from public;
grant execute on function public.contact_send(text, text, text, text, text, text, text) to anon, authenticated;

-- حفظ محدود المدة: الرسائل المعالَجة تُحذف بعد 12 شهراً (يُستدعى يدوياً أو من مهمة مجدولة)
create or replace function public.contact_purge() returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.can_edit() then raise exception 'BAYAN_FORBIDDEN'; end if;
  delete from public.contact_msgs where created_at < now() - interval '12 months';
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.contact_purge() from public;
grant execute on function public.contact_purge() to authenticated;
