# -*- coding: utf-8 -*-
"""تصحيحات المنسّق على تسليمي p10: يقرأ v1 ويكتب ‎*-final.tex‎."""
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
        self.s, c = re.subn(pattern, new if callable(new) else (lambda m: new), self.s)
        assert c == n, (pattern, c)

    def save(self, name):
        (HERE / name).write_text(self.s, encoding="utf-8")


# ---------------------------------------------------------------- الموضوع الأول (Notion)
a = Doc("notion-a-v1.tex")


def options(m):
    v = [x.strip() for x in m.group(1).split(r"\qquad")]
    assert len(v) == 3, v
    return "  \\par " + " \\qquad ".join("\\textbf{%s} \\(%s\\)" % (l, x) for l, x in zip(["أ)", "ب)", "جـ)"], v))


a.sub(r"\n  \\\(((?:(?!\\\)).)*\\qquad(?:(?!\\\)).)*)\\\)\n", lambda m: "\n" + options(m) + "\n", 4)
# جدول تغيرات حقيقي بدل الجدول النصي
TAB = r"""\begin{tikzpicture}
  \tkzTabInit[lgt=1.3,espcl=1.9]{$x$/0.7,$f'(x)$/0.7,$f(x)$/1.5}{$-\infty$,$0$,$1$,$2$,$+\infty$}
  \tkzTabLine{,+,z,-,d,-,z,+,}
  \tkzTabVar{-/$-\infty$,+/$0$,-D+/$-\infty$/$+\infty$,-/$4$,+/$+\infty$}
\end{tikzpicture}"""
a.sub(r"\\begin\{tabular\}\{c\|ccccc\}[\s\S]*?\\end\{tabular\}", TAB)
# سطران بالفرنسية في الحل
a.rep(r"Si \(m<0\) ou \(m>4\)، يوجد حلان.", r"إذا \(m<0\) أو \(m>4\)، يوجد حلان.")
a.rep(r"Si \(m=0\) أو", r"إذا \(m=0\) أو")
a.rep('title="اختيار من متعدد"', 'title="اختيار من متعدد: متتاليات وفوائد ونهاية"')
a.rep('title="قرض بنكي"', 'title="قرض بنكي بأقساط ثابتة ومقارنة عرضين"')
a.rep('title="دالة ناطقة"', 'title="مسألة: دالة ناطقة ومقاربان ومناقشة"')
# الجدول يُقرأ من اليسار كما في البكالوريا
a.sub(r"\\begin\{tabular\}\{\|c\|c\|c\|c\|\}[\s\S]*?\\end\{tabular\}", lambda m: "\\begin{LTR}\n" + m.group(0) + "\n\\end{LTR}")
# سطر المقارب المائل: صيغة نهاية صريحة
a.rep(r"لأن \(f(x)-(x+1)=1/(x-1)\to0\).", r"لأن" + "\n" + r"  \(\displaystyle\lim_{x\to\pm\infty}\bigl[f(x)-(x+1)\bigr]=\lim_{x\to\pm\infty}\dfrac{1}{x-1}=0\).")
# صياغة تضبط محور تمرين القرض في الفهرس (متتاليات لا نهايات)
a.rep(r"يزداد الدين في نهاية كل سنة", r"يزداد الدين في آخر كل سنة")
a.rep(r"أثبت أن \((w_n)\) هندسية", r"أثبت أن المتتالية \((w_n)\) هندسية")
a.save("notion-a-final.tex")

# ---------------------------------------------------------------- الموضوع الثاني (Gemini)
b = Doc("gemini-b-v1.tex")
# إثبات ناقص: الرتب من 1 إلى 5 لم تكن مبرّرة
b.rep(r"نحسب باستعمال الجدول: $u_6 = 800$",
      r"نضع $d_n = v_n - u_n$. الفرق $d_{n+1} - d_n = 0{,}08 v_n - 50$ متزايد تماماً، و$d_0 = 0$ و$d_6 < 0$، إذن $d_n < 0$ من أجل $1 \le n \le 6$. باستعمال الجدول: $u_6 = 800$")
b.rep(r"(لأنّ $0{,}08 v_n > 68 > 50$)", r"(لأنّ $0{,}08 v_n - 50 > 18 > 0$)")
b.rep(r"(يُقبل كلّ تقريب سليم حول $]2\,;8{,}5[$)", r"(يُقبل كلّ تقريب سليم)")
b.rep(r"تشكيل جدول تغيّرات الدالّة $C_M$ الصحيح على $]0\,;10]$.", r"صحّة جدول تغيّرات الدالّة $C_M$ على $]0\,;10]$.")
b.rep(r"تشكيل جدول تغيّرات الدالّة $B$ الصحيح على $[0\,;10]$.", r"صحّة جدول تغيّرات الدالّة $B$ على $[0\,;10]$.")
b.rep(r"أي $166\,000\text{ DA}$", r"أي $166\,000$ دج")
b.rep(r"$$C_T(x) = 2x^3 - 18x^2 + 60x + 50.$$", r"\[C_T(x) = 2x^3 - 18x^2 + 60x + 50.\]")
b.rep(r"$$C_M'(x) = \frac{2(x - 5)(2x^2 + x + 5)}{x^2}.$$", r"\[C_M'(x) = \frac{2(x - 5)(2x^2 + x + 5)}{x^2}.\]")
# أمر خاص بالوثيقة يرفضه المستورد
b.sub(r"[ \t]*\\renewcommand\{\\arraystretch\}\{1\.15\}\n", "", 2)
b.save("gemini-b-final.tex")
print("ok")
