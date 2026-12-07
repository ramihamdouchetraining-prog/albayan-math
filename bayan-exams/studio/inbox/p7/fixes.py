# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على تسليمات p7 (تُطبَّق على النسخة الخام فتنتج *-final.tex)."""
import pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent


def spread(size, lead):
    return "\\ifdefined\\BayanSol\\else\\fontsize{%s}{%s}\\selectfont\\fi\n" % (size, lead)


FIXES = {
    "gemini-s10": ("v1", [
        # خطأ رياضي: E(1)=0=f_m(1)، فالمنحنيان يشتركان في A أيضاً لا في T_m وحدها
        (r"وبيّن أنّهما يشتركان في نقطة وحيدة $T_m$ (تُعيَّن إحداثياها بدلالة $m$).",
         r"وبيّن أنّهما يشتركان، على $]0\,;+\infty[$، في النقطة $A$ وفي نقطة $T_m$ تُعيَّن إحداثياها بدلالة $m$."),
        (r"ونقطة الاشتراك الوحيدة هي $T_m\!\left(\dfrac{1}{m}\,; \dfrac{1-m}{e}\right)$",
         r"ونقط الاشتراك هي $A(1\,;0)$ (لأنّ $\mathcal{E}(1)=0=f_m(1)$) و$T_m\!\left(\dfrac{1}{m}\,; \dfrac{1-m}{e}\right)$ (تنطبقان عندما $m=1$)"),
        (r"(حيث يقلّ الفرق عن $0{,}005$)", r"(حيث يقلّ الفرق عن $0{,}006$)"),
        # التصحيح: معادلات أعرض من العمود تُقسم على سطرين
        (r"$$f_m'(x) = me^{-mx} - m^2(x-1)e^{-mx} = m(1 + m - mx)e^{-mx}. \quad \textbf{($0{,}5$ ن)}$$",
         r"\begin{align*}f_m'(x) &= me^{-mx} - m^2(x-1)e^{-mx}\\ &= m(1 + m - mx)e^{-mx}. \quad \textbf{($0{,}5$ ن)}\end{align*}"),
        (r"$$y_m = f_m\!\left(1 + \frac{1}{m}\right) = m\left(\frac{1}{m}\right)e^{-(m+1)} = e^{-(m+1)}. \quad \textbf{($0{,}75$ ن)}$$",
         r"\begin{align*}y_m &= f_m\!\left(1 + \tfrac{1}{m}\right)\\ &= m\left(\tfrac{1}{m}\right)e^{-(m+1)} = e^{-(m+1)}. \quad \textbf{($0{,}75$ ن)}\end{align*}"),
        (r"$$\mathcal{E}(x) - f_m(x) = \frac{x-1}{e x} - m(x-1)e^{-mx} = \frac{x-1}{x}\left(\frac{1}{e} - \varphi(mx)\right). \quad \textbf{($0{,}5$ ن)}$$",
         r"\begin{align*}\mathcal{E}(x) - f_m(x) &= \frac{x-1}{e x} - m(x-1)e^{-mx}\\ &= \frac{x-1}{x}\left(\frac{1}{e} - \varphi(mx)\right). \quad \textbf{($0{,}5$ ن)}\end{align*}"),
        (r"$$\mathcal{E}'\!\left(\frac{1}{m}\right) = \frac{m^2}{e} \quad \text{و} \quad f_m'\!\left(\frac{1}{m}\right) = m(1+m-1)e^{-1} = \frac{m^2}{e}.$$",
         r"\begin{gather*}\mathcal{E}'\!\left(\tfrac{1}{m}\right) = \frac{m^2}{e},\\ f_m'\!\left(\tfrac{1}{m}\right) = m(1+m-1)e^{-1} = \frac{m^2}{e}.\end{gather*}"),
    ]),
    "notion-s11": ("v2", [
        # الوجه الثاني كان ربعه الأسفل فارغاً: خط وتباعد أوسع في نسخة الموضوع
        ("    topsep=4pt,\n    itemsep=5pt,\n    parsep=0pt\n  }\n\\fi",
         "    topsep=9pt,\n    itemsep=14pt,\n    parsep=0pt\n  }\n  \\fontsize{12.4}{21.5}\\selectfont\n\\fi"),
        # المتباينة لا تنكسر بين سطرين
        ("ولكل \\(s>0\\)،\n\\(0<\\mathrm e^{-1/s}\\leq2s^2\\).",
         "ولكل \\(s>0\\)،\n\\({0<\\mathrm e^{-1/s}\\leq2s^2}\\)."),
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
        if name == "gemini-s10":
            # الصفحة الثانية من الموضوع كان ثلثها فارغاً
            key = "\\begin{multicols}{2}\n"
            parts = s.split(key)
            assert len(parts) == 3, len(parts)
            s = parts[0] + key + parts[1] + key + spread("12.5", "21") + parts[2]
            # التصحيح: خط أصغر، والجدول والرسم بعرض العمود
            assert s.count("\n%%SOL\n") == 3
            s = s.replace("\n%%SOL\n", "\n\\small\n%%SOL\n")
            s = s.replace("\\newcommand{\\TileSolEnd}{%\n    \\par", "\\newcommand{\\TileSolEnd}{%\n    \\par\\normalsize")
            head, sol = s[:s.rindex("\\TileSolStart{3}")], s[s.rindex("\\TileSolStart{3}"):]
            sol, a = re.subn(r"\\begin\{LTR\}(\s*)\\begin\{tikzpicture\}", r"\\begin{LTR}\1\\resizebox{\\linewidth}{!}{%\1\\begin{tikzpicture}", sol)
            sol, b = re.subn(r"\\end\{tikzpicture\}(\s*)\\end\{LTR\}", r"\\end{tikzpicture}}\1\\end{LTR}", sol)
            assert a == b == 2, (a, b)
            s = head + sol
        (HERE / f"{name}-final.tex").write_text(s, encoding="utf-8")
        print(name, len(fixes))
