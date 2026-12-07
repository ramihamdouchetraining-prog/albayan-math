# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على تسليمات p1 (تُطبَّق على النسخة الخام v2 فتنتج *-final.tex). كل إصلاح يُعدّ في القياس."""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
FIXES = {
    "gemini-fiche": [
        # معادلة المهارة 4 كانت تتجاوز عرض صندوقها
        (r"\iff (x-2)^2 \le 1 \iff -1 \le x-2 \le 1 \iff x\in [1\,;3].$$",
         r"\iff (x-2)^2 \le 1$$" + "\n" + r"$$\iff -1 \le x-2 \le 1 \iff x\in [1\,;3].$$"),
        # \Omega داخل \mathbf تصير الحرف U+000A في خط Unicode: حرف ناقص يرفضه البناء
        (r"\mathbf{\Omega(-2\,;3)}", r"\Omega(-2\,;3)"),
    ],
    "gemini-serie": [
        # سلسلة مساويات في سطر واحد تتجاوز عرض عمود المُركِّب
        ("$$T_f(u\\,;v) = \\frac{(2\\sqrt{v+1}-1)-(2\\sqrt{u+1}-1)}{v-u} = \\frac{2(\\sqrt{v+1}-\\sqrt{u+1})}{(v+1)-(u+1)} = ",
         "$$T_f(u\\,;v) = \\frac{(2\\sqrt{v+1}-1)-(2\\sqrt{u+1}-1)}{v-u} = \\frac{2(\\sqrt{v+1}-\\sqrt{u+1})}{(v+1)-(u+1)}$$\n$$ = "),
    ],
    "notion-serie": [
        # الصفحة الثالثة كانت لسطر واحد: هوامش أضيق قليلاً
        ("[margin=1.5cm,", "[margin=1.35cm,"),
        ("\\linespread{1.04}", "\\linespread{0.98}"),
        # تسمية النقطة المحذوفة كانت تتراكب مع المحور: تُرفع ويُشار إليها بسهم
        (r"\node[above left] at (-1,0) {\RL{نقطة محذوفة}};",
         r"\draw[->,gray] (-1.5,1.15) -- (-1.04,0.14);" + "\n  " + r"\node[above] at (-1.55,1.15) {\RL{نقطة محذوفة}};"),
    ],
}

for name, fixes in FIXES.items():
    src = HERE / f"{name}-v2.tex"
    s = (src if src.exists() else HERE / f"{name}-v1.tex").read_text(encoding="utf-8")
    for old, new in fixes:
        if old not in s:
            sys.exit(f"{name}: لم يُعثر على: {old[:50]}")
        s = s.replace(old, new)
    (HERE / f"{name}-final.tex").write_text(s, encoding="utf-8")
    print(name, len(fixes))
