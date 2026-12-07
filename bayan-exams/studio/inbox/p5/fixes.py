# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على تسليمات p5 (تُطبَّق على النسخة الخام فتنتج *-final.tex)."""
import pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
FIXES = {
    "gemini-s04": ("v1", [
        # «إذا كان» داخل cases كانت تُقرأ بعد الشرط
        (r"& \text{إذا كان } x \neq 1 \\ k & \text{إذا كان } x = 1", r"& x \neq 1 \\ k & x = 1"),
        (r"لأنّ النهاية عند $+\infty$ منتهية وغير معدومة التغيّر، فإنّ $a<0$",
         r"لأنّ للدالة نهاية منتهية عند $+\infty$ وهي غير ثابتة، فإنّ $a<0$"),
        # «عند 1.» كانت تقع أول السطر فتبدو ترقيماً زائفاً
        (r"مستمرّة عند $1$. ماذا يمثّل العدد $k$ هندسياً",
         r"مستمرّة عند العدد $1$، ثم بيّن ماذا يمثّل $k$ هندسياً"),
        (r"عند النقطة $(1\,;1)$؟", r"عند النقطة $(1\,;1)$."),
        # سلسلة تكافؤات أعرض من العمود في التصحيح
        (r"$$T'(t) = -5 \iff -\frac{1}{4}T(t) + 5 = -5 \iff \frac{1}{4}T(t) = 10 \iff T(t) = 40.$$",
         r"\begin{align*}T'(t) = -5 &\iff -\frac{1}{4}T(t) + 5 = -5\\ &\iff T(t) = 40.\end{align*}"),
        (r"$$L_1 = \lim_{x\to -\infty}\left(\sqrt{x^2 + 4x + 5} + x\right) \quad \text{و} \quad L_2 = \lim_{x\to +\infty}\frac{2x + \cos(x^2)}{x + 1}.$$",
         r"\begin{gather*}L_1 = \lim_{x\to -\infty}\left(\sqrt{x^2 + 4x + 5} + x\right)\\ L_2 = \lim_{x\to +\infty}\frac{2x + \cos(x^2)}{x + 1}\end{gather*}"),
        (r"\sqrt{x^2+4x+5}+x &= \frac{4x+5}{-x\sqrt{1+\frac{4}{x}+\frac{5}{x^2}}-x} \\",
         r"\sqrt{x^2+4x+5}+x &= \frac{4x+5}{-x\sqrt{1+\frac{4}{x}+\frac{5}{x^2}}-x} \\" ),
        (r"\xrightarrow[x\to-\infty]{} \frac{4}{-2} = -2.", r"\\ &\xrightarrow[x\to-\infty]{} \frac{4}{-2} = -2."),
        (r"$$\frac{2.19}{1.2} < f(\alpha) < \frac{2.36}{1.1} \implies 1.82 < f(\alpha) < 2.15 \quad (\text{القيمة } \approx 1.98). \quad \textbf{(0.5 ن)}$$",
         r"$$\frac{2.19}{1.2} < f(\alpha) < \frac{2.36}{1.1}$$" "\n" r"    ومنه $1.82 < f(\alpha) < 2.15$ (القيمة $\approx 1.98$). \textbf{(0.5 ن)}"),
        # تنبيه يذكر أدوات خارج المنهاج دون حاجة، وأمر خارج العقد داخل التمرين
        (r"، دون أيّ لجوء إلى قاعدة لوبيتال أو اللوغاريتم}", "}"),
        ("\\renewcommand{\\arraystretch}{1.15}\n", ""),
    ]),
    "notion-s05": ("v1", [
        # فاصل المجالات في الجزائر فاصلة منقوطة
        (r"]0,1[", r"]0\,;1["),
        (r"]-1,0[", r"]-1\,;0["),
        (r"]1,2[", r"]1\,;2["),
        (r"]-\infty,\gamma]", r"]-\infty\,;\gamma]"),
        (r"]-\infty,2]", r"]-\infty\,;2]"),
        (r"[2,+\infty[", r"[2\,;+\infty["),
        (r"[0,+\infty[", r"[0\,;+\infty["),
        ("2 نقطتان)", "نقطتان)"),
        (r"تقطع \(q\) المستوى \(1/m\) في عددين", r"تأخذ \(q\) القيمة \(1/m\) عند عددين"),
        # فاصل الصفحة القسري كان يترك في التصحيح صفحة شبه فارغة
        ("\\clearpage\n", "\\ifdefined\\BayanSol\\else\\clearpage\\fi\n"),
    ]),
}

# خط أكبر في الصفحة الثانية من اختبار الصحيفة (ورقة الموضوع فقط) لملء فراغها
SPREAD = r"\ifdefined\BayanSol\else\fontsize{12.6}{22.5}\selectfont\fi"

if __name__ == "__main__":
    for name, (ver, fixes) in FIXES.items():
        s = (HERE / f"{name}-{ver}.tex").read_text(encoding="utf-8")
        for old, new in fixes:
            if s.count(old) < 1:
                sys.exit(f"{name}: لم يُعثر على: {old[:60]}")
            s = s.replace(old, new)
        if name == "gemini-s04":
            i = s.index("\\BreakingBox{معطيات الرّصد")
            key = "\\begin{multicols}{2}\n"
            j = s.index(key, i) + len(key)
            s = s[:j] + SPREAD + "\n" + s[j:]
            # العلامات العشرية داخل نص عربي كانت تُطبع معكوسة
            s, k = re.subn(r"\((\d+)\.(\d+) ن\)", r"($\1{,}\2$ ن)", s)
            assert k > 20, k
        (HERE / f"{name}-final.tex").write_text(s, encoding="utf-8")
        print(name, len(fixes))
