-- =====================================================================
--  منصة البيان — الترحيل 006: «الورقة الذكية» و«اصطد الخطأ»
--
--  الورقة الذكية: الأستاذ يطبع موضوعاً فيه رمز QR خاص بقسمه. بعد الامتحان يفتح التصحيح،
--  فيصحّح كل تلميذ ورقته بنفسه بسلّم التنقيط (دون اسم ولا حساب)، ويستلم الأستاذ تقريراً
--  مجهول الهوية: متوسط القسم، توزيع العلامات، ونسبة نجاح كل عنصر من سلّم التنقيط.
--
--  اصطد الخطأ: تحدٍّ أسبوعي (حلّ فيه خطأ واحد). نحفظ أول محاولة لكل جهاز لنعرض
--  «وجده x% من N مشاركاً».
--
--  مبدأ الحماية (كما في 004): لا وصول مباشر إلى الجداول؛ كل شيء عبر دوال security definer.
--  مفتاح الأستاذ لا يُخزَّن إلا مجزّأً (sha256)، ولا تُعاد شبكة التصحيح قبل الفتح.
--  إضافي بالكامل وآمن لإعادة التنفيذ.
-- =====================================================================
create extension if not exists pgcrypto with schema extensions;

-- ---------------- الأوراق ----------------
create table if not exists public.waraqa_papers (
  code        text primary key check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  key_hash    text not null,
  title       text not null check (char_length(title) between 3 and 160),
  label       text check (label is null or char_length(label) <= 60),          -- القسم: «3 ع ت 2»
  source      text check (source is null or char_length(source) <= 400),       -- معرّف الوثيقة أو التمارين
  structure   jsonb not null,                                                   -- [{title, points, items:[{t, p}]}]
  n_items     int not null check (n_items between 1 and 300),
  total       numeric(6,2) not null check (total > 0 and total <= 200),
  opens_at    timestamptz,                                                      -- null = مقفل
  created_at  timestamptz not null default now()
);
alter table public.waraqa_papers enable row level security;
revoke all on public.waraqa_papers from anon, authenticated;

create table if not exists public.waraqa_results (
  code        text not null references public.waraqa_papers(code) on delete cascade,
  device      text not null check (char_length(device) between 8 and 64),
  marks       jsonb not null,                                                   -- علامة كل عنصر بالترتيب
  score       numeric(6,2) not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (code, device)
);
alter table public.waraqa_results enable row level security;
revoke all on public.waraqa_results from anon, authenticated;

-- رمز من 6 حروف بلا التباس (لا O/0 ولا I/1)
create or replace function public.waraqa_new_code() returns text
language plpgsql volatile set search_path = public, extensions as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; i int;
begin
  loop
    c := '';
    for i in 1..6 loop c := c || substr(a, 1 + floor(random() * length(a))::int, 1); end loop;
    exit when not exists (select 1 from public.waraqa_papers where code = c);
  end loop;
  return c;
end $$;

-- إنشاء ورقة: يعيد الرمز ومفتاح الأستاذ (يُعرض مرة واحدة ويُحفظ على جهازه)
create or replace function public.waraqa_create(p_title text, p_label text, p_source text, p_structure jsonb)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare v_code text; v_key text; v_n int := 0; v_total numeric := 0; ex jsonb; it jsonb; p numeric;
begin
  if (select count(*) from public.waraqa_papers where created_at > now() - interval '1 minute') > 30 then
    raise exception 'BAYAN_BUSY';
  end if;
  if jsonb_typeof(p_structure) <> 'array' or jsonb_array_length(p_structure) not between 1 and 20
     or pg_column_size(p_structure) > 300000 then
    raise exception 'BAYAN_BAD_PAPER';
  end if;
  for ex in select * from jsonb_array_elements(p_structure) loop
    if jsonb_typeof(ex->'items') <> 'array' then raise exception 'BAYAN_BAD_PAPER'; end if;
    for it in select * from jsonb_array_elements(ex->'items') loop
      p := (it->>'p')::numeric;
      if p is null or p <= 0 or p > 20 then raise exception 'BAYAN_BAD_PAPER'; end if;
      v_n := v_n + 1; v_total := v_total + p;
    end loop;
  end loop;
  if v_n = 0 then raise exception 'BAYAN_BAD_PAPER'; end if;
  v_code := public.waraqa_new_code();
  v_key := encode(gen_random_bytes(18), 'hex');
  insert into public.waraqa_papers (code, key_hash, title, label, source, structure, n_items, total)
  values (v_code, encode(digest(v_key, 'sha256'), 'hex'), left(trim(p_title), 160), nullif(left(trim(coalesce(p_label, '')), 60), ''),
          left(p_source, 400), p_structure, v_n, v_total);
  return json_build_object('code', v_code, 'key', v_key, 'n_items', v_n, 'total', v_total);
end $$;

-- ما يراه التلميذ: شبكة التصحيح لا تُعاد إلا بعد الفتح
create or replace function public.waraqa_get(p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare r public.waraqa_papers; v_open boolean;
begin
  select * into r from public.waraqa_papers where code = upper(p_code);
  if not found then raise exception 'BAYAN_PAPER_NOT_FOUND'; end if;
  v_open := r.opens_at is not null and r.opens_at <= now();
  return json_build_object('code', r.code, 'title', r.title, 'label', r.label, 'total', r.total, 'n_items', r.n_items,
    'open', v_open, 'opens_at', r.opens_at, 'now', now(),
    'structure', case when v_open then r.structure else null end,
    'n', (select count(*) from public.waraqa_results where code = r.code));
end $$;

-- تسليم التصحيح الذاتي (يمكن تعديله من الجهاز نفسه)
create or replace function public.waraqa_submit(p_code text, p_device text, p_marks jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare r public.waraqa_papers; v_score numeric := 0; i int := 0; ex jsonb; it jsonb; m numeric;
begin
  select * into r from public.waraqa_papers where code = upper(p_code);
  if not found then raise exception 'BAYAN_PAPER_NOT_FOUND'; end if;
  if r.opens_at is null or r.opens_at > now() then raise exception 'BAYAN_LOCKED'; end if;
  if jsonb_typeof(p_marks) <> 'array' or jsonb_array_length(p_marks) <> r.n_items then raise exception 'BAYAN_BAD_MARKS'; end if;
  -- null = عنصر لم يُجب عنه (موضوع البكالوريا الذي لم يختره التلميذ)
  for ex in select * from jsonb_array_elements(r.structure) loop
    for it in select * from jsonb_array_elements(ex->'items') loop
      if jsonb_typeof(p_marks->i) <> 'null' then
        m := (p_marks->>i)::numeric;
        if m is null or m < 0 or m > (it->>'p')::numeric then raise exception 'BAYAN_BAD_MARKS'; end if;
        v_score := v_score + m;
      end if;
      i := i + 1;
    end loop;
  end loop;
  insert into public.waraqa_results (code, device, marks, score) values (r.code, p_device, p_marks, v_score)
  on conflict (code, device) do update set marks = excluded.marks, score = excluded.score, updated_at = now();
  return json_build_object('score', v_score, 'total', r.total,
    'n', (select count(*) from public.waraqa_results where code = r.code),
    'avg', (select round(avg(score), 2) from public.waraqa_results where code = r.code));
end $$;

-- الأستاذ: فتح التصحيح الآن، أو في وقت محدد، أو إقفاله (p_at = null)
create or replace function public.waraqa_open(p_code text, p_key text, p_at timestamptz)
returns json language plpgsql security definer set search_path = public, extensions as $$
begin
  update public.waraqa_papers set opens_at = p_at
   where code = upper(p_code) and key_hash = encode(digest(p_key, 'sha256'), 'hex');
  if not found then raise exception 'BAYAN_BAD_KEY'; end if;
  return json_build_object('opens_at', p_at, 'now', now());
end $$;

-- تقرير الأستاذ: مجهول الهوية تماماً (لا أجهزة ولا أسماء)
create or replace function public.waraqa_report(p_code text, p_key text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare r public.waraqa_papers;
begin
  select * into r from public.waraqa_papers
   where code = upper(p_code) and key_hash = encode(digest(p_key, 'sha256'), 'hex');
  if not found then raise exception 'BAYAN_BAD_KEY'; end if;
  return json_build_object('code', r.code, 'title', r.title, 'label', r.label, 'total', r.total,
    'opens_at', r.opens_at, 'now', now(), 'structure', r.structure,
    'n', (select count(*) from public.waraqa_results where code = r.code),
    'avg', (select round(avg(score), 2) from public.waraqa_results where code = r.code),
    'scores', (select coalesce(json_agg(score order by score), '[]'::json) from public.waraqa_results where code = r.code),
    -- لكل عنصر: مجموع العلامات وعدد من أجاب عنه (الواجهة تحسب نسبة النجاح = المجموع ÷ (العدد × النقاط))
    'item_sums', (select coalesce(json_agg(coalesce(s, 0) order by k), '[]'::json) from (
        select e.k, sum(e.v::numeric) as s
        from public.waraqa_results w, jsonb_array_elements_text(w.marks) with ordinality as e(v, k)
        where w.code = r.code group by e.k) t),
    'item_counts', (select coalesce(json_agg(c order by k), '[]'::json) from (
        select e.k, count(e.v) as c
        from public.waraqa_results w, jsonb_array_elements_text(w.marks) with ordinality as e(v, k)
        where w.code = r.code group by e.k) t));
end $$;

-- ---------------- اصطد الخطأ ----------------
create table if not exists public.khata_votes (
  challenge   text not null check (challenge ~ '^[a-z0-9-]{2,40}$'),
  device      text not null check (char_length(device) between 8 and 64),
  line        int  not null check (line between 0 and 30),
  correct     boolean not null,
  created_at  timestamptz not null default now(),
  primary key (challenge, device)
);
alter table public.khata_votes enable row level security;
revoke all on public.khata_votes from anon, authenticated;

-- أول محاولة فقط تُحتسب، ثم نعيد الإحصاء
create or replace function public.khata_vote(p_challenge text, p_device text, p_line int, p_correct boolean)
returns json language plpgsql security definer set search_path = public as $$
begin
  insert into public.khata_votes (challenge, device, line, correct) values (p_challenge, p_device, p_line, p_correct)
  on conflict (challenge, device) do nothing;
  return public.khata_stats(p_challenge);
end $$;

create or replace function public.khata_stats(p_challenge text)
returns json language sql security definer set search_path = public as $$
  select json_build_object('n', count(*), 'found', count(*) filter (where correct),
    'lines', (select coalesce(json_object_agg(line, c), '{}'::json) from
      (select line, count(*) c from public.khata_votes where challenge = p_challenge group by line) t))
  from public.khata_votes where challenge = p_challenge;
$$;

revoke all on function public.waraqa_new_code() from public, anon, authenticated;
grant execute on function public.waraqa_create(text, text, text, jsonb), public.waraqa_get(text),
  public.waraqa_submit(text, text, jsonb), public.waraqa_open(text, text, timestamptz),
  public.waraqa_report(text, text), public.khata_vote(text, text, int, boolean), public.khata_stats(text)
  to anon, authenticated;
