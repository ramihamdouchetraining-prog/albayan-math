-- =====================================================================
--  منصة البيان — الترحيل 003: تفعيل حساب مشرف برمز الدعوة دون بريد إلكتروني
--  يُنشئ الحساب مباشرة (كلمة مرور مشفّرة bcrypt) بعد التحقق من الرمز،
--  فلا حاجة لتعطيل «تأكيد البريد» ولا لأي إعداد في Supabase.
-- =====================================================================
create or replace function public.activate_admin(p_email text, p_code text, p_password text, p_name text default null)
returns boolean
language plpgsql security definer set search_path = public, extensions as $$
declare e text := lower(trim(p_email)); c text := upper(trim(coalesce(p_code, ''))); uid uuid := gen_random_uuid(); a public.admins;
begin
  if char_length(coalesce(p_password, '')) < 8 then raise exception 'BAYAN_WEAK_PASSWORD'; end if;
  select * into a from public.admins where email = e;
  if a.email is null or a.invite_hash is null or a.invite_expires < now()
     or a.invite_hash <> encode(sha256(convert_to(c, 'UTF8')), 'hex') then
    raise exception 'BAYAN_INVITE_INVALID';
  end if;
  delete from auth.users where lower(email) = e;
  -- المُشغِّل guard_signup يتحقق من الرمز مرة أخرى ثم يُفعِّل المشرف
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change_token_new, email_change,
                          email_change_token_current, phone_change, phone_change_token, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', e,
          crypt(p_password, gen_salt('bf')), now(),
          '{"provider":"email","providers":["email"]}'::jsonb,
          jsonb_build_object('invite', c, 'name', coalesce(p_name, '')), now(), now(),
          '', '', '', '', '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, jsonb_build_object('sub', uid::text, 'email', e, 'email_verified', true), 'email', now(), now(), now());
  return true;
end $$;
revoke all on function public.activate_admin(text, text, text, text) from public;
grant execute on function public.activate_admin(text, text, text, text) to anon, authenticated;

-- رمز تفعيل المالك الأول (يظهر مرة واحدة في نتيجة هذا الاستعلام، صالح 7 أيام)
with c as (select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)) as code)
update public.admins a
   set role = 'owner', invite_hash = encode(sha256(convert_to(c.code, 'UTF8')), 'hex'),
       invite_expires = now() + interval '7 days', activated_at = null, added_by = 'setup'
  from c
 where a.email = 'owner@example.com'
returning a.email, c.code as activation_code;
