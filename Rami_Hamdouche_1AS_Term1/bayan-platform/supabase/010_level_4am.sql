-- =====================================================================
--  منصة البيان — الترحيل 010: مستوى الرابعة متوسط (4am)
--  يسمح بتسجيل نتائج «قلعة الشهادة» وتحليلها المجهول. يُنفَّذ بعد 002 (آمن لإعادة التنفيذ).
--  قبل تنفيذه تعمل لعبة المتوسط كاملة، ويبقى ترتيبها على جهاز التلميذ ثم يُرسل تلقائياً بعده.
-- =====================================================================

alter table public.scores drop constraint if exists scores_level_check;
alter table public.scores add constraint scores_level_check check (level in ('1as','3as','4am'));

alter table public.answers drop constraint if exists answers_level_check;
alter table public.answers add constraint answers_level_check check (level in ('1as','3as','4am'));
