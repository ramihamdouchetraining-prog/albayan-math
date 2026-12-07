# -*- coding: utf-8 -*-
"""موضوع تقني رياضي (بطاقة مشروع): ضبط الإخراج على صفحتين بالضبط وفصل شقّي المناقشة."""
import json
import pathlib

here = pathlib.Path(__file__).parent
s = (here / "gemini-tm-v1.tex").read_text(encoding="utf-8")


def rep(old, new, count=1):
    global s
    assert s.count(old) >= 1, old
    s = s.replace(old, new, count)


rep("top=0.95cm, bottom=1.10cm", "top=0.75cm, bottom=1.00cm, footskip=14pt")
rep("\\setlength{\\parskip}{1.8pt}", "\\setlength{\\parskip}{1pt}\n\\linespread{0.95}")
rep("itemsep=1.5pt, topsep=1.6pt", "itemsep=0.6pt, topsep=0.8pt")
rep("height=3.45cm,", "height=3.1cm,")
rep("\\begin{tikzpicture}[x=1cm, y=1cm]\n    % المجرى المائي",
    "\\begin{tikzpicture}[x=0.9cm, y=0.78cm]\n    % المجرى المائي")
rep("    \\item $f(x) = m$؛ \\qquad \\textbf{ب)} $f(x) = 4x + m$ (مع تحديد",
    "    \\item $f(x) = m$.\n        \\item $f(x) = 4x + m$ (مع تحديد")
a = s.index("%%ENDEXO", s.index("title=\"مشروع تحسين"))
b = s.index(r"\ifdefined\BayanSol", a)
s = s[:a] + s[a:b].replace("\\ProjectSep\n", "") + s[b:]
rep("x=0.9cm, y=0.78cm]", "x=0.9cm, y=0.7cm]")
rep("\\vspace{0.08cm}\n\\begin{tcolorbox}[enhanced, colback=projpaper", "\\nointerlineskip\n\\begin{tcolorbox}[enhanced, colback=projpaper")
(here / "tm-final.tex").write_text(s, encoding="utf-8")
meta = {"lang": "ar", "difficulty": 4, "design": "cadre", "duration": "4 ساعات",
        "id": "3as-studio-ikhtibar-tm-mashrou", "title": "اختبار الفصل الأول — تقني رياضي (بطاقة مشروع هندسي)",
        "level": "3AS", "stream": "تقني رياضي", "term": 1, "type": "اختبار",
        "chapters": ["النهايات والاستمرارية", "الاشتقاقية ودراسة الدوال", "الدالة الأسية"],
        "summary": "تصميم بطاقة مشروع بعمود واحد: إقلاع محرك بمعادلة تفاضلية، تدقيق برهان وسؤال استحالة، تحسين مسار كابل بسقف ميزانية، ومسألة دالة أسية فردية بثلاثة مقاربات. مع تصحيح مفصل."}
(here / "tm.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
print("ok")

# إطار الختام لا يتسع له المكان: يُستبدل بسطر صغير
s = (here / "tm-final.tex").read_text(encoding="utf-8")
a = s.index("\\nointerlineskip\n\\begin{tcolorbox}[enhanced, colback=projpaper")
b = s.index(r"\end{tcolorbox}", a) + len(r"\end{tcolorbox}")
s = s[:a] + r"\vspace{-3pt}\centerline{\scriptsize\textbf{انتهى الموضوع — بالتوفيق}}" + s[b:]
(here / "tm-final.tex").write_text(s, encoding="utf-8")
print("end line ok")
