# -*- coding: utf-8 -*-
"""تصحيحات المنسّق على تسليمي p9: يقرأ v1/v2 ويكتب ‎*-final.tex‎."""
import pathlib, re

HERE = pathlib.Path(__file__).resolve().parent


class Doc:
    def __init__(self, name):
        self.s = (HERE / name).read_text(encoding="utf-8").replace("\r\n", "\n")

    def rep(self, old, new, n=1):
        c = self.s.count(old)
        assert c >= 1 and (n == 0 or c == n), (old, c)
        self.s = self.s.replace(old, new)

    def sub(self, pattern, new):
        self.s, c = re.subn(pattern, lambda m: new, self.s)
        assert c == 1, (pattern, c)

    def save(self, name):
        (HERE / name).write_text(self.s, encoding="utf-8")


# ---------------------------------------------------------------- الموضوع الأول (Gemini)
a = Doc("gemini-a-v1.tex")


def inline_options(m):
    items = re.findall(r"\\item (.*)", m.group(1))
    assert len(items) == 3, items
    letters = ["أ)", "ب)", "جـ)"]
    return "\\par " + " \\qquad ".join("\\textbf{%s} %s" % (l, v.strip()) for l, v in zip(letters, items))


# خيارات الأسئلة الثلاثة الأولى على سطر واحد، كما في أوراق البكالوريا
head, tail = a.s.split("%%ENDEXO", 1)
blocks = re.compile(r"\n    \\begin\{enumerate\}\n((?:        \\item .*\n){3})    \\end\{enumerate\}")
found = list(blocks.finditer(head))
assert len(found) == 4, len(found)
for m in reversed(found[:3]):
    head = head[:m.start()] + "\n    " + inline_options(m) + head[m.end():]
a.s = head + "%%ENDEXO" + tail
a.rep("تكون المكثّفة فارغة في البداية ($u(0) = 0$)", "تكون المكثّفة فارغة في البداية (${u(0) = 0}$)")
# تقريب u(8) و u(4): القيم المضبوطة 1,40 و 10,38
a.rep(r"(لأنّ $12(1 - e^{-2}) \approx 10{,}32 > 3$)", r"(لأنّ $12(1 - e^{-2}) > 3$)")
a.rep(r"\approx 1{,}44 < 3$", r"\approx 1{,}4 < 3$")
a.save("gemini-a-final.tex")

# ---------------------------------------------------------------- الموضوع الثاني (Notion)
b = Doc("notion-b-v2.tex")
# التقعر كما يُقال في المنهاج بدل «محدب/مقعر» الملتبسين
b.sub(r"\\\(\(C_f\)\\\) محدب على[\s\S]*?(?=\\bacmark)",
      r"تقعّر \((C_f)\) موجّه نحو الأعلى على \(]-\infty\,;0]\)، ونحو الأسفل على \([0\,;+\infty[\). ")
b.sub(r"\\item\s*\\\[\s*\\lim_\{x\\to-\\infty\}[\s\S]*?=\\mathrm e\.\s*\\\]",
      r"\item \(\displaystyle\lim_{x\to-\infty}\mathrm e^{\frac{1}{1+\mathrm e^x}}=\mathrm e\).")
b.rep(r"\(]-\infty\,;-1[\).", r"\({]-\infty\,;-1[}\).")
b.s = b.s.replace('%%EXO points=05', '%%PAGE\n%%EXO points=05', 1)
# عناوين أدق لبنك التمارين
b.rep('title="صحيح أم خاطئ"', 'title="صحيح أم خاطئ: نهاية وتناظر ومعادلات"')
b.rep('title="الجذر النوني"', 'title="الجذر النوني: معادلات ودالة جذرية"')
b.rep('title="دالة أسية وتحويلات"', 'title="مسألة: دالة أسية وتحويلات منحناها"')
# سهم الفرع الأيسر يغطي تدريجة -4
b.sub(r"\\draw\[->,black,line width=1\.1pt\]\s*\(-4\.0,[\s\S]*?;\s*(?=\\draw)", "")
b.save("notion-b-final.tex")
print("ok")
