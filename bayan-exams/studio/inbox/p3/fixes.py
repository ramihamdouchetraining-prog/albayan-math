# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على تسليمات p3 (تُطبَّق على النسخة الخام فتنتج *-final.tex)."""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
FIXES = {
    "notion-carte": ("v2", [
        # مفتاح الأجوبة كان يقع في صفحة ثالثة: الصندوقان السفليان جنباً إلى جنب
        ("\\begin{tcolorbox}[\n  colback=lightE,colframe=lineE,boxrule=0.55pt,arc=0pt,",
         "\\noindent\\begin{minipage}[t]{0.42\\linewidth}\\vspace{0pt}\n\\begin{tcolorbox}[\n  colback=lightE,colframe=lineE,boxrule=0.55pt,arc=0pt,"),
        ("\\end{tcolorbox}\n\n\\begin{tcolorbox}[\n  colback=lightC,colframe=lineC,boxrule=0.55pt,arc=0pt,",
         "\\end{tcolorbox}\n\\end{minipage}\\hfill\\begin{minipage}[t]{0.565\\linewidth}\\vspace{0pt}\n\\begin{tcolorbox}[\n  colback=lightC,colframe=lineC,boxrule=0.55pt,arc=0pt,"),
        ("لا تكفي المعطيات لتحديد إشارة الفرق.\n\\end{tcolorbox}",
         "لا تكفي المعطيات لتحديد إشارة الفرق.\n\\end{tcolorbox}\n\\end{minipage}"),
    ]),
    "gemini-exp": ("v1", [
        # صناديق لا تنقسم داخل العمودين: صفحات ثلثاها فارغ
        (r"\tcbuselibrary{skins}", r"\tcbuselibrary{skins,breakable}"),
    ] + [("\\newtcolorbox{%s}[2][]{%%\n    enhanced," % box, "\\newtcolorbox{%s}[2][]{%%\n    enhanced, breakable," % box)
         for box in ("rulebox", "thmbox", "keybox", "trapbox", "exbox")]),
    "gemini-s02": ("v1", [
        # أمر خارج LaTeX المسموح به داخل علامات الحل
        ("\\renewcommand{\\arraystretch}{1.25}\n", ""),
    ]),
    "notion-s01": ("v1", [
        # العدد العشري داخل نص عربي كان يُطبع معكوساً (5.1 بدل 1,5)
        ("(1.5 نقطة)", "($1{,}5$ نقطة)"),
    ]),
    "gemini-fiche": ("v1", [
        # صيغتان أعرض من العمود
        (r"$$\sqrt{4x^2-3x+1}+2x = \frac{(4x^2-3x+1)-4x^2}{\sqrt{4x^2-3x+1}-2x} = \frac{-3x+1}{\sqrt{4x^2-3x+1}-2x}.$$",
         r"\begin{align*}\sqrt{4x^2-3x+1}+2x &= \frac{(4x^2-3x+1)-4x^2}{\sqrt{4x^2-3x+1}-2x}\\ &= \frac{-3x+1}{\sqrt{4x^2-3x+1}-2x}.\end{align*}"),
        (r"$$\frac{6x+2}{-x\sqrt{1+\frac{6}{x}+\frac{2}{x^2}}-x} = \frac{6+\frac{2}{x}}{-\sqrt{1+\frac{6}{x}+\frac{2}{x^2}}-1} \xrightarrow[x\to -\infty]{} \frac{6}{-2} = \mathbf{-3}.$$",
         r"\begin{align*}\frac{6x+2}{-x\sqrt{1+\frac{6}{x}+\frac{2}{x^2}}-x} &= \frac{6+\frac{2}{x}}{-\sqrt{1+\frac{6}{x}+\frac{2}{x^2}}-1}\\ &\xrightarrow[x\to -\infty]{} \frac{6}{-2} = \mathbf{-3}.\end{align*}"),
        # صيغة مشتق الجداء كانت تنكسر في وسطها
        (r"\item $(u+v)' = u'+v'$ \quad|\quad $(ku)' = ku'$ \quad|\quad $(uv)' = u'v + uv'$.",
         r"\item $(u+v)' = u'+v'$ \quad|\quad $(ku)' = ku'$." + "\n    " + r"\item $(uv)' = u'v + uv'$."),
        # تعليل غير دقيق حول المقارب العمودي
        (r" (فقط المقارب العمودي لا يُقطع لأن $a\notin\mathcal{D}_f$).", ""),
    ]),
}

for name, (ver, fixes) in FIXES.items():
    s = (HERE / f"{name}-{ver}.tex").read_text(encoding="utf-8")
    for old, new in fixes:
        if s.count(old) < 1:
            sys.exit(f"{name}: لم يُعثر على: {old[:60]}")
        s = s.replace(old, new)
    (HERE / f"{name}-final.tex").write_text(s, encoding="utf-8")
    print(name, len(fixes))
