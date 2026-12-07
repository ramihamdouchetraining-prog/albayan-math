# -*- coding: utf-8 -*-
"""خريطة حالات عدم التعيين: إصلاح خروج صندوق 0/0 عن حدوده، وحجب القاعدة التي تكشف الفراغ 04."""
import json
import pathlib

here = pathlib.Path(__file__).parent
s = (here / "notion-map-ind-v1.tex").read_text(encoding="utf-8")


def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (old, s.count(old))
    s = s.replace(old, new)


# الصندوقان السفليان ينزلان إلى 3.80، والأشرطة تحتهما تُزاح
rep("(0.05,4.48) rectangle (13.53,9.53);", "(0.05,3.80) rectangle (13.53,9.53);", 2)
rep("(14.12,4.48) rectangle (27.65,9.53);", "(14.12,3.80) rectangle (27.65,9.53);", 2)
rep("(0.05,2.72) rectangle (27.65,4.20);", "(0.05,2.22) rectangle (27.65,3.60);", 2)
rep("at (0.40,4.04)", "at (0.40,3.48)")
rep("(0.05,0.12) rectangle (27.65,2.48);", "(0.05,0.05) rectangle (27.65,2.05);", 2)
rep("at (0.40,2.28)", "at (0.40,1.92)")
rep("(0.05,1.43) rectangle (27.65,2.48);", "(0.05,1.18) rectangle (27.65,2.08);", 2)
rep("at (0.40,2.34)", "at (0.40,2.00)")
rep("(0.05,0.12) rectangle (27.65,1.20);", "(0.05,0.02) rectangle (27.65,1.10);", 2)
rep("at (13.85,0.66)", "at (13.85,0.56)")
a = s.index("% فرع خارج قسمة الصفرين")
b = s.index("% شريط الأفخاخ")
box = s[a:b]
assert box.count("\\setRTL\\small\n") == 1
box = box.replace("\\setRTL\\small\n", "\\setRTL\\small\n    \\abovedisplayskip=3pt\\belowdisplayskip=3pt\n"
                  "    \\abovedisplayshortskip=1pt\\belowdisplayshortskip=3pt\n")
s = s[:a] + box + s[b:]

# قاعدة التزايد المقارن لا تُكتب نتيجتها في ورقة الاسترجاع
rep("\\frac{x^n}{\\mathrm e^x}\\longrightarrow0\n      \\qquad(x\\to+\\infty).",
    "\\frac{x^n}{\\mathrm e^x}\\longrightarrow\n      \\ifnum#1=1 0 \\else \\;? \\fi\n      \\qquad(x\\to+\\infty).")
# خلاصة الصفحة الأولى بلا فراغات زائدة، والمفتاح بخط أصغر
a = s.index("% خلاصة الصفحة الأولى")
b = s.index("% أسئلة الربط", a)
part = s[a:b].replace(r"\smallskip", r"\par")
s = s[:a] + part + s[b:]
a = s.index("% مفتاح مقلوب")
s = s[:a] + s[a:].replace(r"\setRTL\footnotesize", r"\setRTL\scriptsize", 1)
tail = s[s.index("% مفتاح مقلوب"):]
s = s.replace(tail, tail.replace(r"\dfrac", r"\tfrac"))
(here / "map-ind-final.tex").write_text(s, encoding="utf-8")
meta = {"lang": "ar", "difficulty": 2, "design": "couleur", "duration": "خريطة",
        "id": "3as-studio-kharita-adam-al-taayin", "title": "خريطة ذهنية — حالات عدم التعيين (اختر الأداة)",
        "level": "3AS", "stream": "علوم تجريبية", "term": 1, "type": "ملخص درس",
        "chapters": ["النهايات والاستمرارية", "الدالة الأسية"],
        "summary": "ورقتان أفقيتان: مسار قرار نحو أربعة أشكال لعدم التعيين بأداة ومثال لكل منها مع أفخاخ، ثم الخريطة نفسها بثمانية فراغات وثلاثة أسئلة ربط ومفتاح مقلوب."}
(here / "map-ind.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
print("ok")
