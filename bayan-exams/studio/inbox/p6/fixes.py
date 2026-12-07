# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على تسليمات p6 (تُطبَّق على النسخة الخام فتنتج *-final.tex)."""
import pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
FIXES = {
    "notion-s07": ("v1", [
        # الموضوع خرج في 3 صفحات: تعريف الدالة في السطر، والجدول والرسم متجاوران
        ("نعتبر الدالة \\(g\\) المعرّفة على \\([-2;2]\\) بـ\n\\[\ng(x)=x^3-3x.\n\\]\n",
         "نعتبر الدالة \\(g\\) المعرّفة على \\([-2\\,;2]\\) بـ \\(g(x)=x^3-3x\\).\n"),
        ("في الجدول الآتي ثلاث خانات ناقصة:\n\n\\[\n\\begin{array}{c|ccccccc}",
         "في الجدول الآتي ثلاث خانات ناقصة، ويمثّل الرسم منحنى \\(g\\) والمستقيم الأفقي \\(y=1\\).\n\n"
         "\\begin{center}\n\\begin{tabular}{cc}\n$\\begin{array}{c|ccccccc}"),
        ("\\end{array}\n\\]\n\nيمثّل الرسم منحنى \\(g\\) والمستقيم الأفقي \\(y=1\\).\n\n"
         "\\begin{LTR}\n\\begin{center}\n\\begin{tikzpicture}[x=1.15cm,y=0.95cm]",
         "\\end{array}$ &\n\\begin{LTR}\n\\begin{tikzpicture}[x=1.05cm,y=0.72cm,baseline=(current bounding box.center)]"),
        ("  \\node[below left] at (0,0) {$O$};\n\\end{tikzpicture}\n\\end{center}\n\\end{LTR}\n\n\\begin{enumerate}\n"
         "  \\item {\\small (\\(0{,}75\\) نقطة)} احسب \\(g'(x)\\)",
         "  \\node[below left] at (0,0) {$O$};\n\\end{tikzpicture}\n\\end{LTR}\n\\end{tabular}\n\\end{center}\n\n\\begin{enumerate}\n"
         "  \\item {\\small (\\(0{,}75\\) نقطة)} احسب \\(g'(x)\\)"),
        (r"\(]-2;-1[\) و\(]-1;0[\) و\(]1;2[\)", r"\(]{-2}\,;{-1}[\) و\(]{-1}\,;0[\) و\(]1\,;2[\)"),
        (r"إذا \(\lim_{x\to+\infty}f(x)=0\)", r"إذا كان \(\lim_{x\to+\infty}f(x)=0\)"),
        (r"\([0;1]\) وكان", r"\([0\,;1]\) وكان"),
        (r"حلاً في \([0;1]\)", r"حلاً في \([0\,;1]\)"),
        (r"مستمرة على \([-2;2]\) وتحقق", r"مستمرة على \([-2\,;2]\) وتحقق"),
        (r"حلاً وحيداً في \(]-2;2[\)", r"حلاً وحيداً في \(]{-2}\,;2[\)"),
        (r"على \([-2;2]\).", r"على \([-2\,;2]\)."),
        (r"تنتمي إلى \([-2;2]\)", r"تنتمي إلى \([-2\,;2]\)"),
        ("(2 نقطتان)", "(نقطتان)"),
        # في الحل: a و b مستعملان في التفكيك فلا يُعاد استعمالهما لجذري h
        ("  a=1-\\sqrt2,\\qquad b=1+\\sqrt2.", "  \\alpha=1-\\sqrt2,\\qquad \\beta=1+\\sqrt2."),
        (r"إشارتها موجبة خارج \([a;b]\)، وسالبة داخل \(]a;b[\)",
         r"إشارتها موجبة خارج \([\alpha\,;\beta]\)، وسالبة داخل \(]\alpha\,;\beta[\)"),
        ("  f(a)=2-2\\sqrt2,\n  \\qquad\n  f(b)=2+2\\sqrt2.", "  f(\\alpha)=2-2\\sqrt2,\n  \\qquad\n  f(\\beta)=2+2\\sqrt2."),
        (r"x & -\infty & & a & & 1^-\\", r"x & -\infty & & \alpha & & 1^-\\"),
        (r"x & 1^+ & & b & & +\infty\\", r"x & 1^+ & & \beta & & +\infty\\"),
    ]),
    "gemini-s06": ("v1", [
        # علامة U+200F الناقصة في خط الآلة الكاتبة مصدرها \thepage العربي
        (r"\setmainlanguage[numerals=maghrib]{arabic}", "\\setmainlanguage[numerals=maghrib]{arabic}\n\\setotherlanguage{english}"),
        (r"{DOSSIER // 3AS-SE-T1 // F-\thepage};", r"{\textenglish{\archmono DOSSIER // 3AS-SE-T1 // F-\the\value{page}}};"),
        (r"{FOLIO 0\thepage};", r"{\textenglish{\archmono FOLIO 0\the\value{page}}};"),
        (r"\LRE{\archmono PAGE \thepage}", r"\textenglish{\archmono PAGE \the\value{page}}"),
        (r"\LRE{\archmono [REF: #4]}", r"\textenglish{\archmono [REF: #4]}"),
        (r"\LRE{\archmono ARCHIVE CLASS: 3AS-SE // TERM-01 // DURATION: 120 MIN}", r"\textenglish{\archmono ARCHIVE CLASS: 3AS-SE // TERM-01 // DURATION: 120 MIN}"),
        (r"{CODE: BYN-T1-20};", r"{\textenglish{\archmono CODE: BYN-T1-20}};"),
        (r"\LRE{\archmono\scriptsize\textbf{FIN DOSSIER // 20 / 20}}", r"\textenglish{\archmono\scriptsize\bfseries FIN DOSSIER // 20 / 20}"),
        # رسم التمرين الأول: أكبر قليلاً وتسميتان بعيدتان عن محور التراتيب
        (r"width=7.55cm, height=4.05cm,", r"width=7.55cm, height=4.7cm,"),
        (r"at (axis cs:0.55, 2.35) {$E$};", r"at (axis cs:1.38, 1.62) {$E$};"),
        (r"at (axis cs:0.42, 1.50) {$(T)$};", r"at (axis cs:-1.6, -0.55) {$(T)$};"),
        (r"المجال $I = [4\,;+\infty[$.", r"المجال ${I = [4\,;{+\infty}[}$."),
        (r"منصّة البيان • ملفّ معتمد", r"منصّة البيان • ملفّ أرشيف"),
        (r" ومناقشة حلولها دون اللّجوء إلى اللّوغاريتم}", " ومناقشة حلولها}"),
        # مجالات كانت تنكسر بين سطرين
        (r"على $]-\infty\,;-2]$.", r"على ${]{-\infty}\,;{-2}]}$."),
        (r"من بين $]-\infty\,;-2]$ أو $[4\,;+\infty[$", r"من بين ${]{-\infty}\,;{-2}]}$ أو ${[4\,;{+\infty}[}$"),
    ]),
    "notion-s08": ("v1", [
        # التمرين الثالث وصل بالفرنسية: تعريب أمين لنص الأسئلة
        ("  \\item À partir du dessin, conjecture l'ordre des abscisses des\n  intersections des trois courbes avec l'axe des abscisses.\n"
         "  Puis prouve que, pour tout \\(n\\geq1\\), l'équation\n  \\(P_n(x)=0\\) admet une unique solution \\(u_n\\) dans \\(]0\\,;1[\\).",
         "  \\item انطلاقاً من الرسم، ضع تخميناً حول ترتيب فواصل نقط تقاطع\n  المنحنيات الثلاثة مع محور الفواصل. ثم أثبت أنه من أجل كل\n"
         "  \\(n\\geq1\\)، تقبل المعادلة \\(P_n(x)=0\\) حلاً وحيداً\n  \\(u_n\\) في \\(]0\\,;1[\\)."),
        (r"Calcule les valeurs exactes de \(u_1\) et de \(u_2\).",
         r"احسب القيمتين المضبوطتين للعددين \(u_1\) و\(u_2\)."),
        ("Détermine le signe de \\(P_{n+1}(u_n)\\), puis déduis-en\n  le sens de variation de la suite \\((u_n)\\).",
         "عيّن إشارة \\(P_{n+1}(u_n)\\)، ثم استنتج اتجاه تغيّر\n  المتتالية \\((u_n)\\)."),
        (r"En utilisant la factorisation de \(1-u_n^n\), démontre que",
         r"باستعمال تحليل العبارة \(1-u_n^n\)، بيّن أنّ"),
        ("Déduis-en, pour tout \\(n\\geq1\\), un encadrement de \\(u_n\\)\n  faisant intervenir \\(\\dfrac1{\\sqrt n}\\), puis détermine sa limite.",
         "استنتج، من أجل كل \\(n\\geq1\\)، حصراً للعدد \\(u_n\\)\n  يظهر فيه \\(\\dfrac1{\\sqrt n}\\)، ثم عيّن نهاية المتتالية \\((u_n)\\)."),
        ("Étudie, selon la parité de \\(n\\), le nombre total de solutions\n  réelles de \\(P_n(x)=0\\). Dans le cas où une solution négative existe,\n"
         "  situe-la entre deux entiers consécutifs.",
         "ادرس، حسب شفعية \\(n\\)، العدد الكلي للحلول الحقيقية للمعادلة\n  \\(P_n(x)=0\\). وفي حالة وجود حل سالب، احصره بين عددين\n  صحيحين متتاليين."),
        (r"\draw[white,line width=0.5pt] (8.25,1.29) -- (13.2,1.29);",
         r"\draw[white,line width=0.5pt] (9.2,1.29) -- (15.1,1.29);"),
        ("\\begin{tikzpicture}[x=1cm,y=1cm]\n  % شبكة خفيفة ومحاور.", "\\begin{tikzpicture}[x=1.25cm,y=1.25cm]\n  % شبكة خفيفة ومحاور."),
        # ورقة النقاط تُقرأ من اليمين: الأولى يميناً
        (r"\node[text=white] at (8.05,0.60) {\RL{الأولى: \(6\)}};", r"\node[text=white] at (11.93,0.60) {\RL{الأولى: \(6\)}};"),
        (r"\node[text=white] at (11.93,0.60) {\RL{الثالثة: \(8\)}};", r"\node[text=white] at (8.05,0.60) {\RL{الثالثة: \(8\)}};"),
        # توزيع أوسع في ورقة الموضوع فقط لملء الصفحتين
        ("\\begin{document}\n", "\\begin{document}\n\\ifdefined\\BayanSol\\else\n  \\setlist[enumerate]{label=\\arabic*.,itemsep=10pt,topsep=6pt}\n  \\linespread{1.16}\\selectfont\n\\fi\n"),
    ]),
    "gemini-s09": ("v1", [
        # لون العقدة كان يطغى على تعبئتها فتظهر تسميات سلّم التنقيط مستطيلات سوداء
        (r"font=\scriptsize\bfseries, obsink] at (14.4, -0.14)", r"font=\scriptsize\bfseries, text=obsink] at (14.4, -0.14)"),
        (r"font=\scriptsize\bfseries, obsink] at (8.85, -0.14)", r"font=\scriptsize\bfseries, text=obsink] at (8.85, -0.14)"),
        (r"font=\scriptsize\bfseries, obsink] at (3.3, -0.14)", r"font=\scriptsize\bfseries, text=obsink] at (3.3, -0.14)"),
        # «g' لا تغيّر إشارتها» وحدها لا تثبت الانعطاف: يُدرس تغيّر إشارة g''
        (r"بل تقبل \textbf{نقطة انعطاف} $I$ ترتيبها المضبوط:",
         "ثم إنّ $g''(x) = \\left(x - \\dfrac{1}{2}\\right)\\left(x - \\dfrac{5}{2}\\right)e^{-x}$ تنعدم عند $\\dfrac{1}{2}$ مغيّرةً إشارتها، فالمنحنى يقبل \\textbf{نقطة انعطاف} $I$ ترتيبها المضبوط:"),
        ("أسفله التسجيل البياني لسرعة المسبار", "المرفق التسجيل البياني لسرعة المسبار"),
        # الترويسة بعد ظهورها أطالت الصفحة الأولى: رسم وفواصل وشعار أقصر
        (r"width=12.4cm, height=4.75cm,", r"width=12.4cm, height=3.75cm,"),
        (r"""    \begin{center}
    \begin{LTR}
    \begin{tikzpicture}[x=1cm, y=1cm]
        \draw[chartgray, thin] (-5.2,0)""",
         r"""    {\centering
    \begin{LTR}
    \begin{tikzpicture}[x=1cm, y=1cm]
        \draw[chartgray, thin] (-5.2,0)"""),
        (r"""    \end{tikzpicture}
    \end{LTR}
    \end{center}
    \vspace{-0.10cm}%""",
         r"""    \end{tikzpicture}
    \end{LTR}\par}
    \vspace{-0.10cm}%"""),
        (r"""\begin{tikzpicture}[x=1cm, y=1cm]
                % شعار المدار""",
         r"""\begin{tikzpicture}[x=0.82cm, y=0.82cm]
                % شعار المدار"""),
    ]),
}

# خط أكبر في ورقة الموضوع فقط لملء فراغ الصفحتين في اختبار ملف الأرشيف
def spread(size, lead):
    return "\\ifdefined\\BayanSol\\else\\fontsize{%s}{%s}\\selectfont\\fi\n" % (size, lead)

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
        if name == "gemini-s06":
            key = "\\begin{multicols}{2}\n"
            parts = s.split(key)
            assert len(parts) == 3, len(parts)
            s = parts[0] + key + spread("11.4", "18.6") + parts[1] + key + spread("12.6", "22") + parts[2]
            # التصحيح بخط أصغر، والمجالات لا تنكسر بين سطرين
            assert s.count("\n%%SOL\n") == 3
            s = s.replace("\n%%SOL\n", "\n\\small\n%%SOL\n")
            s = s.replace("\\newcommand{\\ArchSolEnd}{%\n    \\par", "\\newcommand{\\ArchSolEnd}{%\n    \\par\\normalsize")
            s = s.replace("width=7.75cm, height=4.55cm,", "width=7.75cm, height=4.25cm,")
            s, k = re.subn(r"\]-\\infty\\,;(-?[0-9]|e\^\{-2\}|e\^2)([\[\]])", r"{]{-\\infty}\\,;{\1}\2}", s)
            assert k > 5, k
        if name == "gemini-s09":
            # طبقة النجوم فوق شريط السماء كانت تُزيح الترويسة خارج الصفحة
            i = s.index("overlay={%")
            j = s.index("}]", s.index("\\end{tikzpicture}%", i))
            s = s[:i].rstrip().rstrip(",") + s[j + 1:]
            key = "% شعار المدار الفلكي والنجوم الدقيقة داخل سماء الترويسة\n"
            stars = ("\\foreach \\px/\\py/\\r in {-2.3/0.75/0.028, -1.9/-0.55/0.022, -1.55/0.3/0.018, "
                     "1.75/-0.25/0.026, 2.15/0.55/0.02, -0.75/0.9/0.018, 1.7/-0.85/0.016, -2.45/-0.1/0.016}\n"
                     "                    {\\fill[white, opacity=0.8] (\\px,\\py) circle (\\r);}\n                ")
            assert key in s
            s = s.replace(key, key + "                " + stars)
        (HERE / f"{name}-final.tex").write_text(s, encoding="utf-8")
        print(name, len(fixes))
