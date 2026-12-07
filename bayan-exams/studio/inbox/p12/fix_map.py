# -*- coding: utf-8 -*-
"""خريطة الدالة الأسية: إزالة ما يكشف أجوبة الفراغات في ورقة التثبيت، ثم كتابة البطاقة."""
import json
import pathlib

here = pathlib.Path(__file__).parent
s = (here.parent / "p11" / "gemini-map-v1.tex").read_text(encoding="utf-8")
cut = s.index("% الصفحة 2 : نسخة")
p1, p2 = s[:cut], s[cut:]


def rep(old, new, count=1):
    global p2
    assert p2.count(old) >= 1, old
    p2 = p2.replace(old, new, count)


rep(r"وحيدة وقابلة للاشتقاق على $\mathbb{R}$: $f'=f$ و$f(0)=1$.", r"وحيدة وقابلة للاشتقاق على $\mathbb{R}$ وتحقّق $f'=f$.")
rep(r"قيم أساسيّة: $e^0 = 1$ و$e^1 = e \approx 2{,}718$.", r"قيمة أساسيّة: $e^1 = e \approx 2{,}718$.")
rep(r"نضرب بسطاً ومقاماً في $e^x > 0$.", r"نضرب بسطاً ومقاماً في $e^x$.")
rep(r"$(e^x)' = e^x > 0$ (متزايدة تماماً).", r"$(e^x)' = e^x$ (متزايدة تماماً).")
rep(r"(لأنّ $e^u>0$).", r"(إشارة $e^u$ ثابتة).")
rep(r"التّفسير الهندسيّ: $y=0$ مقارب أفقيّ عند $-\infty$.", r"التّفسير الهندسيّ: للمنحنى مقارب أفقيّ عند $-\infty$.")
rep(r"نضع $X=e^x>0$.", r"نضع $X=e^x$.")
rep(r"التّعريف $f'=f$ والموجبيّة $e^x>0$", r"التّعريف $f'=f$ والموجبيّة")
rep(r"بوضع $X = e^x > 0$ ثمّ", r"بوضع $X = e^x$ ثمّ")
out = p1 + p2
old = r"$N(t) = N_0 e^{at}$ نحو $+\infty$."
assert old in out
out = out.replace(old, r"$N(t) = N_0 e^{at}$ نحو $+\infty$ ($N_0>0$).", 1)
(here / "map-final.tex").write_text(out, encoding="utf-8")
meta = {"lang": "ar", "difficulty": 2, "design": "couleur", "duration": "خريطة",
        "id": "3as-studio-kharita-al-ussiya", "title": "خريطة ذهنية — الدالة الأسية (البوصلة)",
        "level": "3AS", "stream": "علوم تجريبية", "term": 1, "type": "ملخص درس", "chapters": ["الدالة الأسية"],
        "summary": "ورقتان أفقيتان: خريطة من خمسة فروع مرقمة حول الدالة الأسية مع أربعة أفخاخ شائعة، ثم الخريطة نفسها بخمسة عشر فراغاً مع مفتاح وثلاثة أسئلة ربط."}
(here / "map.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
print("ok")
