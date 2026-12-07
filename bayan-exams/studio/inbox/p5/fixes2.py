# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على خريطة الاشتقاقية وملخص الجذر النوني (p5)."""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
FIXES = {
    "notion-carte-der": ("v1", [
        # التحدّب والتقعّر ليسا من المنهاج الجزائري: يُستبدلان بمعنى f'' على f'
        (r"\RL{التحدّب يحدّد موقع المنحنى بالنسبة إلى المماس}", r"\RL{عند نقطة الانعطاف يخترق المماسُ المنحنى}"),
        (r"\RL{إذا $f''>0$ فالمنحنى يمثّل دالة \Slot{8}{1.20cm}{محدّبة}.}\par",
         r"\RL{إذا $f''>0$ على مجال فالدالة $f'$ \Slot{8}{2.00cm}{متزايدة تماماً}.}\par"),
        (r"\RL{إذا $f''<0$ فهي مقعّرة. وفي حالة التحدّب يقع المنحنى فوق مماساته.}\par",
         r"\RL{وإذا $f''<0$ على مجال فالدالة $f'$ متناقصة تماماً.}\par"),
        (r"تحدّب \(\rightarrow\) موقع المماس", r"المنحنى \(\rightarrow\) المماس"),
        ("8: محدّبة؛", "8: متزايدة تماماً؛"),
        # نص البطاقة 4 كان يخرج من إطاره
        ("\\RL{لكن $f''(a)=0$ وحده لا يكفي: المثال المضاد}\\par\n", ""),
        (r"\MathLine{f(x)=\MSlot{9}{1.10cm}{x^4}}",
         r"\RL{لكن $f''(a)=0$ وحده لا يكفي، مثال مضاد: $f(x)=\MSlot{9}{1.10cm}{x^4}$}\par"),
        (r"\RL{عند $a=0$، لا تتغير إشارة المشتقة الثانية.}\par",
         r"\RL{فعند $0$ لا تتغير إشارة مشتقتها الثانية.}\par"),
        ("(0.15,1.60) rectangle (9.50,5.45)", "(0.15,1.30) rectangle (9.50,5.45)"),
        ("(18.90,1.60) rectangle (28.25,5.45)", "(18.90,1.30) rectangle (28.25,5.45)"),
        ("(9.20,1.60) -- (9.20,0.72)", "(9.20,1.30) -- (9.20,0.72)"),
        ("(19.20,0.72) -- (19.20,1.60)", "(19.20,0.72) -- (19.20,1.30)"),
        # فاصل المجالات
        (r"$[a,b]$", r"$[a\,;b]$"),
        # مفتاح الأجوبة كان يقع في صفحة ثالثة: الصندوقان جنباً إلى جنب
        ("\\begin{tcolorbox}[\n  colback=washE,colframe=rayE,boxrule=0.5pt,arc=0pt,",
         "\\noindent\\begin{minipage}[t]{0.49\\linewidth}\\vspace{0pt}\n\\begin{tcolorbox}[\n  colback=washE,colframe=rayE,boxrule=0.5pt,arc=0pt,"),
        ("حدّد عدد حلول \\(f(x)=0\\).\n\\end{tcolorbox}",
         "حدّد عدد حلول \\(f(x)=0\\).\n\\end{tcolorbox}\n\\end{minipage}\\hfill\\begin{minipage}[t]{0.495\\linewidth}\\vspace{0pt}"),
        ("ولا حل للمعادلة.\n\\end{tcolorbox}", "ولا حل للمعادلة.\n\\end{tcolorbox}\n\\end{minipage}"),
    ]),
    "gemini-jidr": ("v1", [
        (" (دون لوبيتال)}}", "}}"),
        # ثلاث صيغ أعرض من العمود
        (r"$$x^{\frac{p}{q}} = \sqrt[q]{x^p} = \big(\sqrt[q]{x}\big)^p \quad (p>0) \qquad \text{و} \qquad x^{-\frac{p}{q}} = \frac{1}{\sqrt[q]{x^p}}\;\;(x>0).$$",
         r"\begin{gather*}x^{\frac{p}{q}} = \sqrt[q]{x^p} = \big(\sqrt[q]{x}\big)^p \quad (p>0)\\ x^{-\frac{p}{q}} = \frac{1}{\sqrt[q]{x^p}}\quad (x>0)\end{gather*}"),
        (r"$$\frac{t^3-1}{t^4-1} = \frac{(t-1)(t^2+t+1)}{(t-1)(t+1)(t^2+1)} = \frac{t^2+t+1}{(t+1)(t^2+1)} \xrightarrow[t\to 1]{} \mathbf{\frac{3}{4}}.$$",
         r"\begin{align*}\frac{t^3-1}{t^4-1} &= \frac{(t-1)(t^2+t+1)}{(t-1)(t+1)(t^2+1)}\\ &= \frac{t^2+t+1}{(t+1)(t^2+1)} \xrightarrow[t\to 1]{} \mathbf{\frac{3}{4}}.\end{align*}"),
        (r"$$\frac{12+\frac{1}{x^2}}{\sqrt[3]{\left(8+\frac{12}{x}+\frac{1}{x^3}\right)^2} + 2\sqrt[3]{8+\frac{12}{x}+\frac{1}{x^3}} + 4} \xrightarrow[x\to+\infty]{} \frac{12}{4+4+4}=\mathbf{1}.$$",
         "نضع $w=8+\\dfrac{12}{x}+\\dfrac{1}{x^3}$ (و$w\\to 8$)، فنجد:\n" r"    $$\frac{12+\frac{1}{x^2}}{\sqrt[3]{w^2} + 2\sqrt[3]{w} + 4} \xrightarrow[x\to+\infty]{} \frac{12}{4+4+4}=\mathbf{1}.$$"),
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
