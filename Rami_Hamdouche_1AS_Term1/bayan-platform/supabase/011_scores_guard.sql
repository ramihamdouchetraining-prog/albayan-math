-- =====================================================================
--  منصة البيان — الترحيل 011: حماية قائمة الأوائل من التزوير
--  قبله: كان أي شخص يستطيع إدراج سطر في public.scores مباشرة (POST /rest/v1/scores) بعلامة 20/20.
--  بعده: الإدراج المباشر مغلق، ولا يمر إلا عبر الدالة submit_score التي تتحقق من:
--    المستوى والاختبار والشعبة (قائمة بيضاء)، الاسم والولاية (من الـ69)، معرّف الجهاز،
--    حدود النقاط والعلامة، المدة الدنيا المعقولة لكل نوع اختبار، وحدّ الإرسال لكل عنوان IP.
--  آمن لإعادة التنفيذ. يُنفَّذ بعد 002 و 010.
-- =====================================================================

-- ---------- سقف النقاط: البكالوريا المرجّحة قد تتجاوز 3000 مشروعاً ----------
alter table public.scores drop constraint if exists scores_points_check;
alter table public.scores add constraint scores_points_check check (points between 0 and 5000);

-- ---------- حدّ الإرسال لكل عنوان (عدّاد بالساعة) ----------
create table if not exists public.score_rate (
  ip     text        not null,
  hour   timestamptz not null,
  n      int         not null default 0,
  primary key (ip, hour)
);
alter table public.score_rate enable row level security;
revoke all on public.score_rate from anon, authenticated;

-- ---------- الدالة الوحيدة المسموح لها بالإدراج ----------
create or replace function public.submit_score(p jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_device  text    := p->>'device_id';
  v_level   text    := p->>'level';
  v_quiz    text    := p->>'quiz';
  v_stream  text    := nullif(p->>'stream', '');
  v_name    text    := btrim(coalesce(p->>'name', ''));
  v_wilaya  text    := btrim(coalesce(p->>'wilaya', ''));
  v_points  int;
  v_score   numeric;
  v_dur     int;
  v_ver     boolean := coalesce((p->>'verified')::boolean, false);
  v_min_dur int;
  v_max_pts int;
  v_hdrs    json;
  v_ip      text;
  v_n       int;
  v_id      bigint;
begin
  -- أرقام سليمة فقط (نص غير رقمي = رفض لا خطأ داخلي)
  begin
    v_points := (p->>'points')::int;
    v_score  := (p->>'score20')::numeric;
    v_dur    := (p->>'duration_s')::int;
  exception when others then
    raise exception 'invalid numbers' using errcode = 'PT400';
  end;

  -- معرّف الجهاز
  if v_device is null or v_device !~ '^[A-Za-z0-9-]{8,64}$' then
    raise exception 'invalid device' using errcode = 'PT400';
  end if;

  -- المستوى والاختبار والشعبة: قائمة بيضاء
  if v_level = '1as' then
    if v_quiz not in ('u1','u2','u3','speed') then raise exception 'invalid quiz' using errcode = 'PT400'; end if;
    v_stream := null; v_min_dur := 30; v_max_pts := 3000;
  elsif v_level = '3as' then
    if v_quiz !~ '^(sim|u([0-9]|1[0-2]))$' then raise exception 'invalid quiz' using errcode = 'PT400'; end if;
    if v_stream is null or v_stream not in ('se','m','tm') then raise exception 'invalid stream' using errcode = 'PT400'; end if;
    v_min_dur := case when v_quiz = 'sim' then 60 else 30 end;
    v_max_pts := 5000;   -- أسئلة البكالوريا مرجّحة (حتى ×2): 20 سؤالاً صعباً قد تتجاوز 3000
  elsif v_level = '4am' then
    if v_quiz <> 'bem' then raise exception 'invalid quiz' using errcode = 'PT400'; end if;
    v_stream := null; v_min_dur := 60; v_max_pts := 3000;
  else
    raise exception 'invalid level' using errcode = 'PT400';
  end if;

  -- حدود معقولة للنتيجة والمدة
  if v_points is null or v_points < 0 or v_points > v_max_pts then raise exception 'invalid points' using errcode = 'PT400'; end if;
  if v_score is null or v_score < 0 or v_score > 20 or (v_score * 2) <> floor(v_score * 2) then raise exception 'invalid score' using errcode = 'PT400'; end if;
  if v_dur is null or v_dur < v_min_dur or v_dur > 7200 then raise exception 'implausible duration' using errcode = 'PT400'; end if;
  -- علامة كاملة بلا أي نقطة، أو نقاط كثيرة بعلامة صفر: تناقض
  if (v_score >= 10 and v_points = 0) or (v_score = 0 and v_points > 0) then raise exception 'inconsistent result' using errcode = 'PT400'; end if;

  -- الاسم: 2 إلى 20 حرفاً، دون رموز HTML أو أحرف تحكم
  if char_length(v_name) < 2 or char_length(v_name) > 20 or v_name ~ '[<>&"\\/`]' or v_name ~ '[[:cntrl:]]' then
    raise exception 'invalid name' using errcode = 'PT400';
  end if;
  -- الولاية: من الـ 69 فقط
  if v_wilaya <> all (array['أدرار', 'الشلف', 'الأغواط', 'أم البواقي', 'باتنة', 'بجاية', 'بسكرة', 'بشار', 'البليدة', 'البويرة', 'تمنراست', 'تبسة', 'تلمسان', 'تيارت', 'تيزي وزو', 'الجزائر', 'الجلفة', 'جيجل', 'سطيف', 'سعيدة', 'سكيكدة', 'سيدي بلعباس', 'عنابة', 'قالمة', 'قسنطينة', 'المدية', 'مستغانم', 'المسيلة', 'معسكر', 'ورقلة', 'وهران', 'البيض', 'إليزي', 'برج بوعريريج', 'بومرداس', 'الطارف', 'تندوف', 'تيسمسيلت', 'الوادي', 'خنشلة', 'سوق أهراس', 'تيبازة', 'ميلة', 'عين الدفلى', 'النعامة', 'عين تموشنت', 'غرداية', 'غليزان', 'تيميمون', 'برج باجي مختار', 'أولاد جلال', 'بني عباس', 'عين صالح', 'عين قزام', 'تقرت', 'جانت', 'المغير', 'المنيعة', 'أفلو', 'بريكة', 'قصر الشلالة', 'مسعد', 'عين وسارة', 'بوسعادة', 'الأبيض سيدي الشيخ', 'القنطرة', 'بئر العاتر', 'قصر البخاري', 'العريشة']) then
    raise exception 'invalid wilaya' using errcode = 'PT400';
  end if;

  -- حدّ الإرسال: 30 نتيجة في الساعة لكل عنوان IP (عنوان مجهول = بلا حدّ، حتى لا نعاقب الجميع معاً)
  begin
    v_hdrs := current_setting('request.headers', true)::json;
  exception when others then v_hdrs := null; end;
  v_ip := coalesce(v_hdrs->>'cf-connecting-ip', v_hdrs->>'x-real-ip', split_part(coalesce(v_hdrs->>'x-forwarded-for', ''), ',', 1));
  v_ip := nullif(btrim(v_ip), '');
  if v_ip is not null then
    insert into public.score_rate (ip, hour, n) values (v_ip, date_trunc('hour', now()), 1)
    on conflict (ip, hour) do update set n = public.score_rate.n + 1
    returning n into v_n;
    if v_n > 30 then raise exception 'rate limited' using errcode = 'PT429'; end if;
    delete from public.score_rate where hour < now() - interval '2 days';
  end if;

  -- المحاولة الأولى وحدها لكل جهاز ولكل اختبار
  insert into public.scores (device_id, level, stream, quiz, name, wilaya, points, score20, duration_s, verified)
  values (v_device, v_level, v_stream, v_quiz, v_name, v_wilaya, v_points, v_score, v_dur, v_ver)
  on conflict (device_id, level, quiz) do nothing
  returning id into v_id;

  return case when v_id is null then 'dup' else 'ok' end;
end;
$$;

revoke all on function public.submit_score(jsonb) from public;
grant execute on function public.submit_score(jsonb) to anon, authenticated;

-- ---------- إغلاق الإدراج المباشر ----------
drop policy if exists "insert scores" on public.scores;
revoke insert on public.scores from anon, authenticated;
-- (القراءة العامة، والإخفاء والحذف للمشرفين، تبقى كما هي)

-- تحقّق سريع بعد التنفيذ:
--   select public.submit_score('{"device_id":"test-device-0001","level":"1as","quiz":"u1","name":"تجربة","wilaya":"سطيف","points":800,"score20":15,"duration_s":120}');
--   ثم احذف السطر التجريبي من صفحة «قائمة الأوائل» في البوابة.
