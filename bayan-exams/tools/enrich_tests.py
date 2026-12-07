"""إثراء اختبارات 3AS: إعادة توزيع النقاط وإدراج تمرين رابع (اختيار من متعدد / صحيح أم خطأ / متتالية).

python tools/enrich_tests.py          (يعدّل القوالب مرة واحدة؛ يرفض التشغيل إن وُجد التمرين المُدرج)

لكل اختبار: قائمة النقاط الجديدة لكل تمرين قديم بالترتيب (تحلّ محل قيم \\pts{…} واحدة واحدة،
ويُحدَّث [نقاط] في رأس التمرين)، ثم نص التمرين الجديد الذي يُدرج قبل التمرين الأخير (المسألة).
"""
import re
import sys
from pathlib import Path

T = Path(__file__).resolve().parent.parent / "templates"
MARK = "%% ---- تمرين مُدرج (إثراء 2026-11)"

# ---------------------------------------------------------------- التمارين الجديدة
QCM_T1 = r"""
\begin{exercice}[4][اختيار من متعدد]
اختر الإجابة الصحيحة الوحيدة في كل حالة مع التعليل:
\begin{questions}
  \item $\lim\limits_{x\to+\infty}\left(\e^x-x\right)$ تساوي: \quad أ) $0$ \qquad ب) $+\infty$ \qquad ج) $-\infty$
  \item مجموعة حلول المعادلة $\e^{2x}-3\e^x+2=0$ هي: \quad أ) $\{0;\ln2\}$ \qquad ب) $\{1;2\}$ \qquad ج) $\{\ln2\}$
  \item الدالة $x\mapsto x\e^x$ مشتقتها: \quad أ) $\e^x$ \qquad ب) $(x+1)\e^x$ \qquad ج) $x\e^{x-1}$
  \item $g$ مستمرة ومتزايدة تماماً على $[0;2]$ مع $g(0)=-1$ و $g(2)=3$. المعادلة $g(x)=1$ تقبل في $[0;2]$:
        \quad أ) لا حلاً \qquad ب) حلاً وحيداً \qquad ج) حلين
\end{questions}
\begin{solution}
  ب): $\e^x-x=x\left(\frac{\e^x}x-1\right)$ و $\frac{\e^x}x\to+\infty$. \pts{1}
  أ): بوضع $X=\e^x$: $X^2-3X+2=0$ ، $X=1$ أو $X=2$ ، أي $x=0$ أو $x=\ln2$. \pts{1}
  ب): $(x\e^x)'=\e^x+x\e^x=(x+1)\e^x$. \pts{1}
  ب): مبرهنة القيم المتوسطة مع الرتابة التامة، و $1\in[-1;3]$. \pts{1}
\end{solution}
\end{exercice}
"""

VF_LOG = r"""
\begin{exercice}[4][صحيح أم خطأ]
أجب بـ«صحيح» أو «خطأ» مع التعليل:
\begin{questions}
  \item $\ln\left(\e^2\right)-\ln\left(\dfrac1\e\right)=3$.
  \item مجموعة تعريف الدالة $x\mapsto\ln\left(x^2-1\right)$ هي $]1;+\infty[$.
  \item $\lim\limits_{x\to0^+}x\ln x=-\infty$.
  \item مجموعة حلول المتراجحة $\ln(2x-1)\leqslant0$ هي $\left]\frac12;1\right]$.
\end{questions}
\begin{solution}
  صحيح: $2-(-1)=3$. \pts{1}
  خطأ: $x^2-1>0\iff x\in\,]-\infty;-1[\,\cup\,]1;+\infty[$. \pts{1}
  خطأ: $\lim\limits_{x\to0^+}x\ln x=0$. \pts{1}
  صحيح: $0<2x-1\leqslant1\iff\frac12<x\leqslant1$. \pts{1}
\end{solution}
\end{exercice}
"""

QCM_EXP = r"""
\begin{exercice}[4][اختيار من متعدد]
اختر الإجابة الصحيحة الوحيدة في كل حالة مع التعليل:
\begin{questions}
  \item العدد $\e^{\ln3+1}$ يساوي: \quad أ) $3+\e$ \qquad ب) $3\e$ \qquad ج) $\e^3$
  \item المتراجحة $\e^{2x+1}>1$ تكافئ: \quad أ) $x>-\frac12$ \qquad ب) $x>\frac12$ \qquad ج) $x<-\frac12$
  \item $(u_n)$ هندسية حدّها الأول $u_0=2$ وأساسها $\e^{-1}$. $\lim\limits_{n\to+\infty}u_n$ تساوي: \quad أ) $0$ \qquad ب) $2$ \qquad ج) $+\infty$
  \item مشتقة الدالة $x\mapsto\e^{-x^2}$ هي: \quad أ) $-2x\e^{-x^2}$ \qquad ب) $\e^{-2x}$ \qquad ج) $-x^2\e^{-x^2-1}$
\end{questions}
\begin{solution}
  ب): $\e^{\ln3}\times\e=3\e$. \pts{1}
  أ): $2x+1>0$. \pts{1}
  أ): $0<\e^{-1}<1$ ومنه $\left(\e^{-1}\right)^n\to0$. \pts{1}
  أ): $\left(\e^{u}\right)'=u'\e^u$ مع $u=-x^2$. \pts{1}
\end{solution}
\end{exercice}
"""

VF_T3 = r"""
\begin{exercice}[4][صحيح أم خطأ]
أجب بـ«صحيح» أو «خطأ» مع التعليل:
\begin{questions}
  \item $\displaystyle\int_0^1(2x+1)\dx=2$.
  \item $\displaystyle\int_1^{\e}\dfrac1x\dx=\e-1$.
  \item إذا كان $z=1-\im$ فإن $z^4=-4$.
  \item $X$ متغير عشوائي يتبع قانون ثنائي الحد $\mathcal B\left(4;\frac12\right)$ ، إذن $P(X=2)=\dfrac12$.
\end{questions}
\begin{solution}
  صحيح: $\left[x^2+x\right]_0^1=2$. \pts{1}
  خطأ: $\left[\ln x\right]_1^\e=1$. \pts{1}
  صحيح: $z^2=-2\im$ ومنه $z^4=(-2\im)^2=-4$. \pts{1}
  خطأ: $P(X=2)=\binom42\left(\frac12\right)^4=\dfrac6{16}=\dfrac38$. \pts{1}
\end{solution}
\end{exercice}
"""

SEQ_RIY = r"""
\begin{exercice}[4][متتالية بالتراجع]
$(u_n)$ المتتالية المعرّفة على $\N$ بـ: \ $u_0=0$ \ و \ $u_{n+1}=\sqrt{3u_n+4}$.
\begin{questions}
  \item برهن بالتراجع أنه من أجل كل $n\in\N$: \ $0\leqslant u_n<4$.
  \item بيّن أن $(u_n)$ متزايدة تماماً، واستنتج أنها متقاربة.
  \item بيّن أن: \ $4-u_{n+1}\leqslant\dfrac34\left(4-u_n\right)$ ، ثم أن: \ $0<4-u_n\leqslant4\left(\dfrac34\right)^n$.
  \item استنتج $\lim\limits_{n\to+\infty}u_n$.
\end{questions}
\begin{solution}
  $u_0=0$ ؛ إذا كان $0\leqslant u_n<4$ فإن $4\leqslant3u_n+4<16$ ومنه $2\leqslant u_{n+1}<4$. \pts{0.75}
  $u_{n+1}^2-u_n^2=-(u_n-4)(u_n+1)>0$ مع $u_n\geqslant0$: متزايدة تماماً، محدودة من الأعلى بـ $4$: متقاربة. \pts{1}
  $4-u_{n+1}=\dfrac{16-(3u_n+4)}{4+u_{n+1}}=\dfrac{3(4-u_n)}{4+u_{n+1}}\leqslant\dfrac34(4-u_n)$ ، وبالتراجع $4-u_n\leqslant4\left(\frac34\right)^n$. \pts{1.25}
  $\left(\frac34\right)^n\to0$ ومنه $\lim u_n=4$. \pts{1}
\end{solution}
\end{exercice}
"""

# الاختبار: (نقاط كل تمرين قديم بالترتيب، التمرين الجديد، التصميم الجديد أو None)
PLAN = {
    "3as-t1-ikhtibar-se": ([[0.5, 0.75, 0.75, 1.25, 0.75], [1, 1, 1], [1.25, 1.5, 1.25, 1.25, 1, 1.75, 1]], QCM_T1, None),
    "3as-t2-ikhtibar-log": ([[1, 1, 1, 1], [1.25, 1.25, 1, 0.5], [2, 1.25, 0.75, 0.75, 1.25, 0.75, 1.25]], VF_LOG, None),
    "3as-t2-ikhtibar-ousiya": ([[0.5, 0.5, 0.25, 0.25, 0.25, 0.5, 0.25, 0.5, 0.5, 0.25, 0.25],
                                [0.75, 0.75, 0.5, 0.5, 0.5, 0.5, 0.5],
                                [0.75, 0.75, 0.75, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.25, 0.25, 0.75, 1, 0.5]], QCM_EXP, "moderne"),
    "3as-t3-ikhtibar-se": ([[1, 1.5, 0.75, 0.75], [1.25, 0.75, 1.25, 0.75], [1.25, 1.25, 0.75, 1.25, 0.75, 1.25, 1.5]], VF_T3, "moderne"),
    "3as-t1-ikhtibar-riyadiyat": ([[0.5, 0.5, 0.75, 1, 0.75, 0.5], [0.5, 0.75, 0.5, 0.5, 1, 0.75],
                                   [1, 0.75, 1.25, 0.75, 1.25, 0.75, 0.75, 0.75, 0.75]], SEQ_RIY, None),
}


def fmt(x: float) -> str:
    return str(int(x)) if x == int(x) else str(x)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    for tid, (plan, new_exo, design) in PLAN.items():
        p = T / tid / "sujet.tex"
        s = p.read_text(encoding="utf-8")
        if MARK in s:
            print("skip (done)", tid)
            continue
        spans = [m.span() for m in re.finditer(r"\\begin\{exercice\}.*?\\end\{exercice\}", s, re.S)]
        assert len(spans) == len(plan), (tid, len(spans))
        out, last = [], 0
        for (a, b), pts in zip(spans, plan):
            block = s[a:b]
            old = re.findall(r"\\pts\{([\d.]+)\}", block)
            assert len(old) == len(pts), (tid, len(old), len(pts))
            it = iter(pts)
            block = re.sub(r"\\pts\{[\d.]+\}", lambda _: "\\pts{%s}" % fmt(next(it)), block)
            block = re.sub(r"^\\begin\{exercice\}\[[\d.]+\]", "\\\\begin{exercice}[%s]" % fmt(sum(pts)), block)
            out += [s[last:a], block]
            last = b
        out.append(s[last:])
        s = "".join(out)
        # إدراج التمرين الجديد قبل المسألة (آخر تمرين)
        k = s.rfind("\\begin{exercice}")
        k = s.rfind("\n%%", 0, k) if s.rfind("\n%%", 0, k) > s.rfind("\\end{exercice}", 0, k) else k
        s = s[:k] + "\n" + MARK + "\n" + new_exo.strip() + "\n" + s[k:]
        if design:
            s = re.sub(r"\\documentclass(\[[^\]]*\])?\{bayan-exam\}", "\\\\documentclass[%s]{bayan-exam}" % design, s, count=1)
        p.write_text(s, encoding="utf-8")
        tot = sum(map(sum, plan)) + 4
        print("ok", tid, "total =", tot)


if __name__ == "__main__":
    main()
