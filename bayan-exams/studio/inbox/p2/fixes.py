# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على تسليمات p2 (تُطبَّق على النسخة الخام فتنتج *-final.tex)."""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
FIXES = {
    "gemini-serie": ("v1", [
        # صناديق التمارين غير قابلة للانقسام: كل صفحة نصفها فارغ
        (r"\tcbuselibrary{skins}", r"\tcbuselibrary{skins,breakable}"),
        ("\\newtcolorbox{mapexo}[4]{%\n    enhanced,", "\\newtcolorbox{mapexo}[4]{%\n    enhanced, breakable,"),
        # نص السؤال كان يعطي الجواب
        (r"لاستنتاج عبارة الصيغة 2: $y = 0{,}3x + 6$.", r"لاستنتاج عبارة الصيغة 2: $y = ax + b$."),
        # وحدانية النقطة الثابتة لم تُبرَّر: الشرط لازم أيضاً
        ("لكي تتحقّق المساواة من أجل كلّ $m\\in\\mathbb{R}$، يكفي أن نحلّ الجملة:",
         "تتحقّق المساواة من أجل كلّ $m\\in\\mathbb{R}$ إذا وفقط إذا انعدم المعاملان (يكفي ذلك، وهو لازم بأخذ $m=0$ ثم $m=1$)، فنحلّ الجملة:"),
    ]),
    "notion-fiche": ("v1", [
        # قفزات الصفحات الإجبارية تترك ثلث كل صفحة فارغاً: انسياب حر
        ("\\clearpage\n", "\\par\\medskip\n"),
    ]),
    "notion-serie": ("v2", [
        # النقاط الرمادية المذكورة في النص كانت تختفي فوق المستقيم
        (r"\fill[gray] (\k,{17-\k}) circle (0.7pt);", r"\draw[gray,fill=white] (\k,{17-\k}) circle (1.3pt);"),
        (r"النقاط الرمادية على \((d_1)\)", r"النقاط الصغيرة على \((d_1)\)"),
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
