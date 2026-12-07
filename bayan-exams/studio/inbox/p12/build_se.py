# -*- coding: utf-8 -*-
"""يركّب موضوع النخبة (علوم تجريبية): تمرينان جديدان من Notion (v2) + التفاعل والمقارب من v1،
في تصميم المنسّق studio/nukhba/head-se.tex، مع الإصلاحات وإدراج اسم الأستاذ."""
import pathlib
import re

from name import put

here = pathlib.Path(__file__).parent
root = here.parents[1]
new = (here / "notion-se-v2-ex12.tex").read_text(encoding="utf-8")
old = (here / "notion-se-v1.tex").read_text(encoding="utf-8")


def blocks(s):
    ex = re.findall(r"%%EXO.*?%%ENDEXO", s, re.S)
    so = re.findall(r"%%SOL.*?%%ENDSOL", s, re.S)
    return ex, so


ne, ns = blocks(new)
oe, os_ = blocks(old)
assert len(ne) == len(ns) == 2 and len(oe) == len(os_) == 4
exos = [ne[0], ne[1], oe[2], oe[3]]
sols = [ns[0], ns[1], os_[2], os_[3]]


def rep(i, which, a, b, count=1):
    lst = exos if which == "e" else sols
    assert a in lst[i], (i, a)
    lst[i] = lst[i].replace(a, b, count)


# التمرين الرابع: من 06 إلى 05 نقاط، دون إحالة إلى تمرين آخر
rep(3, "e", "points=06", "points=05")
rep(3, "e", "\\hfill \\(1{,}5\\) ن\n\n  يمكن استعمال إشارة", "\\hfill \\(1{,}25\\) ن\n\n  يمكن استعمال إشارة")
rep(3, "e", "\\hfill \\(1\\) ن\n\n  \\item\n  \\begin{enumerate}\n    \\item أثبت أن \\(f'(x)",
    "\\hfill \\(0{,}75\\) ن\n\n  \\item\n  \\begin{enumerate}\n    \\item أثبت أن \\(f'(x)")
rep(3, "e", "\\hfill \\(1{,}5\\) ن\n\n  \\item عيّن معادلة المماس", "\\hfill \\(1{,}25\\) ن\n\n  \\item عيّن معادلة المماس")
a = exos[3].index("  قارن أخيراً نتيجة")
b = exos[3].index("\\hfill", a)
exos[3] = exos[3][:a] + "  ثم فسّر ما يحدث عند \\(m=0\\): كيف يلتقي المنحنى مقاربه، وما وضع المستقيم هناك؟\n  " + exos[3][b:].replace("1{,}25", "1", 1)
rep(3, "s", "\\((0{,}75\\) ن\\()\\).\n  \\end{enumerate}\n\n  \\item عند \\(+\\infty\\)",
    "\\((0{,}5\\) ن\\()\\).\n  \\end{enumerate}\n\n  \\item عند \\(+\\infty\\)")
rep(3, "s", "يقع \\((C_f)\\) فوق \\((D)\\) ويلتقيه في المبدأ وحده\n  \\((0{,}5\\) ن\\()\\)",
    "يقع \\((C_f)\\) فوق \\((D)\\) ويلتقيه في المبدأ وحده\n  \\((0{,}25\\) ن\\()\\)")
rep(3, "s", "فيثبت الحصر \\((0{,}5\\) ن\\()\\)", "فيثبت الحصر \\((0{,}25\\) ن\\()\\)")
rep(3, "s", "d'(x)=x(2-x)\\mathrm e^{-x}.\n  \\]\n  \\((0{,}25\\) ن\\()\\)", "d'(x)=x(2-x)\\mathrm e^{-x}.\n  \\]")
a = sols[3].index("  في التمرين الأول لا يلتقي المنحنى")
b = sols[3].index("\\end{enumerate}", a)
sols[3] = sols[3][:a] + ("  عند \\(m=0\\) يلتقي \\((C_f)\\) مقاربه \\(y=x\\) في المبدأ وحده، والمستقيم نفسه\n"
                         "  مماس هناك دون أن يعبره المنحنى لأن \\(d(x)\\geq0\\).\n") + sols[3][b:]
# عبارة الفخ في التمرين الثالث
# علامات التنقيط في الحل: القوسان داخل النص كي لا ينقلبا
B = chr(92)
MARK = re.compile(re.escape(B + "((") + "([0-9{},]+)" + re.escape(B + ")") + r"\s*ن" + re.escape(B + "()" + B + ")"))
sols[:] = [MARK.sub(lambda g: B + "mbox{(" + B + "(" + g.group(1) + B + ") ن)}", x) for x in sols]
assert not any(B + "()" + B + ")" in x for x in sols)
HEADS = [("الأول", "قرائن لا تكفيها العين", "05", "قرائن واحدة ومنحنيان مختلفان."),
         ("الثاني", "نهاية ليست قيمة", "05", "برهان يبدو سليماً، وفيه قيمة لم تُبلَغ قط."),
         ("الثالث", "حركية في مفاعل", "05", "التغذية تقفز، فماذا يبقى مستمراً وماذا ينكسر؟"),
         ("الرابع", "مستقيم يؤدي دورين", "05", "مقارب ومماس في آن واحد، ومناقشة لا تُحسب فيها نقطة مرتين.")]


# أشكال أصغر قليلاً كي يتسع الموضوع في ثلاث صفحات
rep(0, "e", "[x=0.78cm,y=0.57cm,>=stealth]", "[x=0.68cm,y=0.44cm,>=stealth]")
rep(2, "e", "[x=1.22cm,y=1.00cm,>=stealth]", "[x=1.1cm,y=0.62cm,>=stealth]")


head = (root / "nukhba" / "head-se.tex").read_text(encoding="utf-8")
out = [head, "\\begin{document}\n\\Masthead\n"]
for i, (num, title, pts, bet) in enumerate(HEADS):
    out.append("\\ExoHead{%s}{%s}{%s}{%s}\n%s\n" % (num, title, pts, bet, exos[i]))
    out.append("\\ifdefined\\BayanSol\n\\SolHead{%s}{%s نقاط}\n%s\n\\fi\n\n" % (num, pts, sols[i]))
out.append("\\ifdefined\\BayanSol\\else\\EndPaper\\fi\n\\end{document}\n")
(here / "notion-se-final.tex").write_text(put("".join(out)), encoding="utf-8")
print("ok")
