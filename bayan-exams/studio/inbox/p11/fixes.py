# -*- coding: utf-8 -*-
"""تصحيحات المنسّق على تسليمي p11 (علوم تجريبية): يقرأ v1 ويكتب ‎*-final.tex‎."""
import pathlib, re

HERE = pathlib.Path(__file__).resolve().parent


class Doc:
    def __init__(self, name):
        self.s = (HERE / name).read_text(encoding="utf-8").replace("\r\n", "\n")

    def rep(self, old, new, n=1):
        c = self.s.count(old)
        assert c >= 1 and (n == 0 or c == n), (old, c)
        self.s = self.s.replace(old, new)

    def sub(self, pattern, new, n=1):
        self.s, c = re.subn(pattern, lambda m: new, self.s)
        assert c == n, (pattern, c)

    def save(self, name):
        (HERE / name).write_text(self.s, encoding="utf-8")


# ---------------------------------------------------------------- الموضوع الثاني (Notion، سُلّم أولاً)
b = Doc("notion-b-v1.tex")
b.rep('title="صحيح أم خاطئ"', 'title="صحيح أم خاطئ مع التبرير"')
b.rep('title="قراءة بيانية"', 'title="قراءة بيانية وتعيين دالة أسية"')
b.rep('title="دالة ناطقة وتحويل"', 'title="دالة ناطقة ومنحنى الدالة المرفقة"')
b.rep('title="دالة أسية ومقاربات"', 'title="مسألة: مقاربان مائلان ومركز تناظر"')
# الحرفان a وb مستعملان في السؤال الأول لمعنى آخر
b.rep(r"""تنعدم المشتقة عند \(a=1-\sqrt2\) و\(b=1+\sqrt2\)،
  وتكون موجبة خارج \([a\,;b]\) وسالبة داخله، مع استثناء""",
      r"""تنعدم المشتقة عند \(x_1=1-\sqrt2\) و\(x_2=1+\sqrt2\)،
  وتكون موجبة خارج \([x_1\,;x_2]\) وسالبة داخله، مع استثناء""")
b.rep(r"""\(f\) متزايدة على \(]-\infty\,;a]\) و\([b\,;+\infty[\)،
  ومتناقصة على \([a\,;1[\) و\(]1\,;b]\)، حيث
  \(f(a)=2-2\sqrt2\) و\(f(b)=2+2\sqrt2\).""",
      r"""\(f\) متزايدة على \(]-\infty\,;x_1]\) و\([x_2\,;+\infty[\)،
  ومتناقصة على \([x_1\,;1[\) و\(]1\,;x_2]\)، حيث
  \(f(x_1)=2-2\sqrt2\) و\(f(x_2)=2+2\sqrt2\).""")
# جدول تغيرات حقيقي بدل الجدول النصي
b.sub(r"\\begin\{tabular\}\{c\|ccccc\}[\s\S]*?\\end\{tabular\}", r"""\begin{tikzpicture}
  \tkzTabInit[lgt=1.3,espcl=1.9]{$x$/0.7,$f'(x)$/0.7,$f(x)$/1.5}{$-\infty$,$x_1$,$1$,$x_2$,$+\infty$}
  \tkzTabLine{,+,z,-,d,-,z,+,}
  \tkzTabVar{-/$-\infty$,+/$2-2\sqrt2$,-D+/$-\infty$/$+\infty$,-/$2+2\sqrt2$,+/$+\infty$}
\end{tikzpicture}""")
b.rep("ومحـصوراً", "ومحصوراً")
# الرسم: تسميتا التدريجين 1 و2 كانت تخترقهما الخطوط، وتكبير طفيف
b.rep(r"\begin{tikzpicture}[x=0.75cm,y=0.75cm]", r"\begin{tikzpicture}[x=0.95cm,y=0.9cm]")
b.rep(r"\fill[black] (-1,0) circle (1.5pt);",
      r"\node[left,fill=white,inner sep=1pt] at (-0.09,2) {\(2\)};" + "\n    "
      + r"\node[left,fill=white,inner sep=1pt] at (-0.09,1) {\(1\)};" + "\n    "
      + r"\fill[black] (-1,0) circle (1.5pt);")
b.save("notion-b-final.tex")

# ---------------------------------------------------------------- الموضوع الأول (Notion)
a = Doc("notion-a-v1.tex")


def options(m):
    v = [x.strip() for x in m.group(1).split(r"\qquad")]
    assert len(v) == 3, v
    return "\n  \\par " + " \\qquad ".join("\\textbf{%s} \\(%s\\)" % (l, x) for l, x in zip(["أ)", "ب)", "جـ)"], v)) + "\n"


a.s, c = re.subn(r"\n  \\\(((?:(?!\\\)).)*?\\qquad(?:(?!\\\)).)*)\\\)\n", options, a.s, flags=re.S)
assert c == 4, c
a.rep('title="اختيار من متعدد"', 'title="اختيار من متعدد: نهاية ومماس وحلول"')
a.rep('title="درجة حرارة فرن"', 'title="فرن الخزف: تسخين وتبريد"')
a.rep('title="دالة جذرية"', 'title="دالة جذرية: نصف مماس ومقارب"')
a.rep('title="دالة أسية ومناقشة"', 'title="مسألة: دالة أسية ومناقشة بيانية"')
a.rep(r"نعتبر الدالة \(f\) المعرفة على جزء من \([0\,;+\infty[\) بـ:",
      r"نعتبر الدالة العددية \(f\) ذات المتغير الحقيقي الموجب \(x\) حيث:")
# المطلوب جدول تغيرات: يُضاف إلى الحل
a.rep(r"""  \(-\infty\) إلى \(+\infty\). \bacmark{0,25}\par""",
      r"""  \(-\infty\) إلى \(+\infty\). \bacmark{0,25}
  \begin{center}
  \begin{LTR}
  \begin{tikzpicture}
    \tkzTabInit[lgt=1.3,espcl=4]{$x$/0.7,$f'(x)$/0.7,$f(x)$/1.3}{$-\infty$,$+\infty$}
    \tkzTabLine{,+,}
    \tkzTabVar{-/$-\infty$,+/$+\infty$}
  \end{tikzpicture}
  \end{LTR}
  \end{center}""")
a.save("notion-a-final.tex")
print("ok")
