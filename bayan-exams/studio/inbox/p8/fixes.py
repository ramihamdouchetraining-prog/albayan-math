# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على تسليمات p8 (تُطبَّق على النسخة الخام فتنتج *-final.tex)."""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent


def spread(size, lead):
    return "\\ifdefined\\BayanSol\\else\\fontsize{%s}{%s}\\selectfont\\fi\n" % (size, lead)


# التصحيح بعمود واحد: المعادلات الطويلة كانت تتجاوز العمود الضيق
ONE_COLUMN = "\\ifdefined\\BayanSol\\renewenvironment{multicols}[1]{\\small}{}\\fi\n"

FIXES = {
    "gemini-s12": ("v1", [
        # معادلة أعرض من العمود في نص السؤال
        (r"$$f_n(x) = (-1)^n P_n(x) e^{-x} = (-1)^n \big((x - n)^2 + 2 - n\big) e^{-x}.$$",
         r"\begin{align*}f_n(x) &= (-1)^n P_n(x) e^{-x}\\ &= (-1)^n \big((x - n)^2 + 2 - n\big) e^{-x}.\end{align*}"),
    ]),
    "notion-s13": ("v2", [
        # عنوان شاشة الجهاز كان يغطي محور الترتيب وحرف V
        ("\\node[anchor=west] at (-0.75,2.46) {\\RL{شاشة قياس الحجم}};",
         "\\node[anchor=east] at (6.35,2.40) {\\RL{شاشة قياس الحجم}};"),
        # عنوانا المسقطين كانا يلامسان خطوط الأبعاد
        ("\\node[anchor=west] at (0.9,4.83) {\\RL{الصفيحة قبل الطي}};",
         "\\node[anchor=west] at (0.9,5.12) {\\RL{الصفيحة قبل الطي}};"),
        ("\\node[anchor=west] at (8.2,4.83) {\\RL{المقطع بعد الطي}};",
         "\\node[anchor=west] at (8.2,5.12) {\\RL{المقطع بعد الطي}};"),
        # ملء الصفحتين
        ("  \\begin{minipage}{\\textwidth}\n\\fi\n\n% خانة بيانات الورقة",
         "  \\begin{minipage}{\\textwidth}\n  \\setlist[enumerate]{label=\\arabic*.,topsep=6pt,itemsep=9pt,parsep=0pt}\n"
         "  \\fontsize{11.7}{19}\\selectfont\n\\fi\n\n% خانة بيانات الورقة"),
        ("    topsep=4pt,\n    itemsep=6pt,\n    parsep=0pt\n  }\n\\fi",
         "    topsep=8pt,\n    itemsep=12pt,\n    parsep=0pt\n  }\n  \\fontsize{12}{20}\\selectfont\n\\fi"),
    ]),
}

if __name__ == "__main__":
    only = sys.argv[1:]
    for name, (ver, fixes) in FIXES.items():
        if only and name not in only:
            continue
        s = (HERE / f"{name}-{ver}.tex").read_text(encoding="utf-8")
        for old, new in fixes:
            if s.count(old) < 1:
                sys.exit(f"{name}: لم يُعثر على: {old[:60]}")
            s = s.replace(old, new)
        if name == "gemini-s12":
            key = "\\begin{multicols}{2}\n"
            parts = s.split(key)
            assert len(parts) == 3, len(parts)
            # الصفحة الثانية من الموضوع كان ربعها فارغاً
            s = parts[0] + key + parts[1] + key + spread("11.9", "19.7") + parts[2]
            s = s.replace("\\begin{document}", ONE_COLUMN + "\\begin{document}", 1)
        (HERE / f"{name}-final.tex").write_text(s, encoding="utf-8")
        print(name, len(fixes))
