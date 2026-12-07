# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على تسليمات p4 (تُطبَّق على النسخة الخام فتنتج *-final.tex)."""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
FIXES = {
    "notion-s03": ("v1", [
        # الفرض كان في 4 صفحات: تباعد ورسوم أكبر من اللازم
        (r"\linespread{1.08}", r"\linespread{1.0}"),
        (r"\setlist[enumerate]{itemsep=8pt,", r"\setlist[enumerate]{itemsep=2.5pt,"),
        (r"\begin{tikzpicture}[x=1.15cm,y=1.15cm]", r"\begin{tikzpicture}[x=0.95cm,y=0.72cm]"),
        (r"\begin{tikzpicture}[x=0.29cm,y=0.145cm]", r"\begin{tikzpicture}[x=0.27cm,y=0.093cm]"),
    ]),
    "gemini-der": ("v1", [
        # صيغتا اليمين واليسار كانتا تنكسران ويختلط ترتيبهما
        (r"ندرس $f'_d(x_0)=\lim\limits_{h\to 0^+}\dfrac{f(x_0+h)-f(x_0)}{h}$ و$f'_g(x_0)=\lim\limits_{h\to 0^-}\dfrac{f(x_0+h)-f(x_0)}{h}$.",
         "ندرس:\n" r"    \begin{align*}f'_d(x_0) &= \lim_{h\to 0^+}\frac{f(x_0+h)-f(x_0)}{h}\\ f'_g(x_0) &= \lim_{h\to 0^-}\frac{f(x_0+h)-f(x_0)}{h}\end{align*}"),
        # قاعدة مشتق الجداء كانت تنكسر في وسطها
        (r"\item $(u+v)'=u'+v'$ \quad|\quad $(ku)'=ku'$ \quad|\quad $(uv)'=u'v+uv'$.",
         r"\item $(u+v)'=u'+v'$ \quad|\quad $(ku)'=ku'$." "\n" r"    \item $(uv)'=u'v+uv'$."),
        # صياغة مضطربة
        (r"(عدد وإشارة الحلول هي فواصل نقط تقاطع $(\mathcal{C}_f)$ مع $(D_m)$)",
         r"(حلول المعادلة هي فواصل نقط تقاطع $(\mathcal{C}_f)$ مع $(D_m)$)"),
        # ترقيم الحل لا يطابق ترقيم السؤال
        (r"\textbf{2) المناقشة الدورانيّة $f(x)=mx$:}", r"\textbf{2) أ) المناقشة الدورانيّة $f(x)=mx$:}"),
        (r"\textbf{3) المناقشة المائلة $f(x)=x+m$:}", r"\textbf{2) ب) المناقشة المائلة $f(x)=x+m$:}"),
    ]),
}

if __name__ == "__main__":
    for name, (ver, fixes) in FIXES.items():
        s = (HERE / f"{name}-{ver}.tex").read_text(encoding="utf-8")
        for old, new in fixes:
            if s.count(old) < 1:
                sys.exit(f"{name}: لم يُعثر على: {old[:60]}")
            s = s.replace(old, new)
        (HERE / f"{name}-final.tex").write_text(s, encoding="utf-8")
        print(name, len(fixes))
