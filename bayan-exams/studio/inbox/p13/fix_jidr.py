# -*- coding: utf-8 -*-
"""خريطة الجذر النوني: إصلاح تجاوز الصندوق 5، مفتاح مقلوب ظاهر، وإزالة تلميح يكشف الفراغ 04."""
import json
import pathlib

here = pathlib.Path(__file__).parent
s = (here / "notion-map-jidr-v1.tex").read_text(encoding="utf-8")


def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (old, s.count(old))
    s = s.replace(old, new)


# الصندوقان السفليان: مسافات أضيق حول المعادلات حتى لا يخرج النص
tight = ("\\setRTL\\small\n    \\abovedisplayskip=2pt\\belowdisplayskip=2pt\n"
         "    \\abovedisplayshortskip=0pt\\belowdisplayshortskip=2pt\n    ")
a = s.index("% الفرع الرابع")
b = s.index("% نص المركز")
low = s[a:b]
assert low.count("\\setRTL\\small\n    ") == 2 and low.count("\\smallskip") == 2
low = low.replace("\\setRTL\\small\n    ", tight).replace("    \\smallskip\n", "    \\par\n")
s = s[:a] + low + s[b:]

# السطر الذي يلمّح إلى الفراغ 04 يظهر في نسخة المراجعة فقط
rep("ويؤول معدل التغير إلى \\(+\\infty\\) من جهة المجال الموجبة.",
    "\\ifnum#1=1 ويؤول معدل التغير إلى \\(+\\infty\\) من جهة المجال الموجبة.\n"
    "    \\else برّر جوابك بنهاية معدل التغير من اليمين. \\fi")

# الشريط السفلي في ورقة الاسترجاع: مفتاح صغير مقلوب بدل المفتاح المحجوب
a = s.index("    \\fill[paper] (0.05,0.10) rectangle (27.65,1.95);", s.index("\\else\n    \\fill[gray!10]"))
b = s.index("  \\fi\n\\end{tikzpicture}")
key = r"""    \fill[paper] (0.05,0.10) rectangle (27.65,1.95);
    \draw[ink,line width=0.6pt] (0.05,0.10) rectangle (27.65,1.95);
    \node[rotate=180,anchor=center,inner sep=0] at (13.85,1.02) {%
      \RL{\begin{minipage}{26.6cm}
      \setRTL\scriptsize
      \textbf{مفتاح التصحيح (اقلب الورقة بعد المحاولة):}
      \(01:\ |x|\)؛\quad
      \(02:\ m/n\)؛\quad
      \(03:\ n(\sqrt[n]{u(x)})^{n-1}\)؛\quad
      \(04:\) لا توجد مشتقة منتهية؛\quad
      \(05:\ r-s\)؛\quad
      \(06:\ +\infty\)؛\quad
      \(07:\ \pm\sqrt[n]{a}\)؛\quad
      \(08:\ u\leq v\)؛\quad
      \(09:\ ab\)؛\quad
      \(10:\ \dfrac{1}{x^{2/3}+x^{1/3}+1}\)؛\quad
      \(11:\ \dfrac13\).

      \textbf{أسئلة الربط:}
      \(1\) ـ المجال \([0\,;+\infty[\)، ومعدل التغير عند \(0\) يؤول إلى \(+\infty\)، فلا اشتقاقية عندها.\quad
      \(2\) ـ النهاية \(\dfrac23\).\quad
      \(3\) ـ \(\sqrt[3]{x^6}=x^2\)، فالحلان \(-2\) و\(2\).
      \end{minipage}}};
"""
s = s[:a] + key + s[b:]
c = s.index("% لإظهار مفتاح التصحيح")
d = s.index("\\definecolor{ink}")
s = s[:c] + s[d:]
(here / "map-jidr-final.tex").write_text(s, encoding="utf-8")
meta = {"lang": "ar", "difficulty": 2, "design": "couleur", "duration": "خريطة",
        "id": "3as-studio-kharita-al-jidr-al-nuni", "title": "خريطة ذهنية — الجذر النوني (طيف الجذور)",
        "level": "3AS", "stream": "علوم تجريبية", "term": 1, "type": "ملخص درس",
        "chapters": ["الاشتقاقية ودراسة الدوال", "النهايات والاستمرارية"],
        "summary": "ورقتان أفقيتان: خمس عدسات للجذر النوني (القوى الناطقة، المشتقة، النهايات، المعادلات، المرافق التكعيبي)، ثم الخريطة نفسها بأحد عشر فراغاً وثلاثة أسئلة ربط ومفتاح مقلوب."}
(here / "map-jidr.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
print("ok")
