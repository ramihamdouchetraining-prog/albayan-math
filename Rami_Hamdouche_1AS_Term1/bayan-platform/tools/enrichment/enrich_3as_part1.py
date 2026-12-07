# -*- coding: utf-8 -*-
"""3AS Curriculum Enrichment - Part 1: Management & Economics Stream (25 Exercises)."""

false = False
true = True

EXERCISES_3AS_P1 = [
    # --- 3as-gestion-fard (10 exercises: #4 to #13) ---
    {
        "doc": "3as-gestion-fard",
        "n": 4,
        "points": "05",
        "title": "المتتاليات الهندسية: حساب الفائدة المركبة والقيمة الحالية لسلسلة دفعات",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""يرغب مستثمر في تكوين رأس مال قدره $1\,500\,000\text{ دج}$ بعد 5 سنوات من الآن، بإيداع دفعة سنوية ثابتة $a$ في نهاية كل سنة في بنك بمعدل فائدة مركبة سنوية $i = 6\%$.
\begin{enumerate}
\item احسب القيمة المكتسبة بالدفعة الأولى والدفعة الثانية في نهاية السنة الخامسة. \nuqta{1.5}
\item أثبت أن القيمة المكتسبة الإجمالية للدفعات الخمس هي: $V_n = a \dfrac{(1+i)^n - 1}{i}$. \nuqta{2}
\item احسب قيمة الدفعة السنوية $a$ الواجب إيداعها سنوياً لتحقيق هذا الهدف. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. القيمة المكتسبة بالدفعات:}
تستثمر الدفعة الأولى المودعة في نهاية السنة الأولى لمدة 4 سنوات:
$V^{(1)} = a (1.06)^4$. \leavevmode\radarnuqta{0.75}
الدفعة الثانية تستثمر لمدة 3 سنوات:
$V^{(2)} = a (1.06)^3$. \leavevmode\radarnuqta{0.75}

\khatwa{2. إثبات مجموع القيم المكتسبة للدفعات:}
مجموع القيم المكتسبة يشكل مجموع متتالية هندسية حدها الأول $a$ وأساسها $1+i$:
\[
V_n = a + a(1+i) + a(1+i)^2 + \dots + a(1+i)^{n-1} = a \frac{(1+i)^n - 1}{(1+i) - 1} = a \frac{(1+i)^n - 1}{i} \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. حساب قيمة الدفعة السنوية $a$:}
لدينا $n = 5$ و $i = 0.06$ و $V_5 = 1\,500\,000$:
\[
a = V_5 \times \frac{i}{(1+i)^5 - 1} = 1\,500\,000 \times \frac{0.06}{(1.06)^5 - 1}
\]
$(1.06)^5 \approx 1.338226 \implies (1.06)^5 - 1 \approx 0.338226$.
\[
a = 1\,500\,000 \times \frac{0.06}{0.338226} = \frac{90\,000}{0.338226} \approx 266\,095\text{ دج} \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 5,
        "points": "05",
        "title": "المتتاليات الحسابية: استهلاك القروض بالأقساط المتناقصة",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""اقترضت شركة مبلغ $V_0 = 600\,000\text{ دج}$ يُسدد باستهلاكات ثابتة على 6 سنوات بمعدل فائدة سنوية $i = 7\%$.
\begin{enumerate}
\item احسب مبلغ الاستهلاك السنوي الثابت $A$. \nuqta{1}
\item احسب الفائدة $I_1$ ومبلغ الدفعة الأولى $a_1$. \nuqta{1.5}
\item أثبت أن الدفعات السنوية $(a_p)$ تشكل متتالية حسابية متناقصة أساسها $-i A$. \nuqta{1.5}
\item احسب المجموع الإجمالي للفوائد المدفوعة طيلة مدة القرض. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الاستهلاك السنوي الثابت $A$:}
بما أن الاستهلاكات متساوية:
\[
A = \frac{V_0}{n} = \frac{600\,000}{6} = 100\,000\text{ دج} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. الفائدة الأولى والدفعة الأولى:}
\[
I_1 = V_0 \times i = 600\,000 \times 0.07 = 42\,000\text{ دج} \leavevmode\radarnuqta{0.75}
\]
\[
a_1 = A + I_1 = 100\,000 + 42\,000 = 142\,000\text{ دج} \leavevmode\radarnuqta{0.75}
\]

\khatwa{3. طبيعة متتالية الدفعات:}
رأس المال المتبقي في بداية السنة $p$ هو $V_{p-1} = V_0 - (p - 1)A$.
الفائدة: $I_p = V_{p-1} \times i = [V_0 - (p - 1)A] i$.
الدفعة: $a_p = A + I_p$.
الفرق بين دفعتين متتاليتين:
\[
a_{p+1} - a_p = I_{p+1} - I_p = -i A = -(0.07 \times 100\,000) = -7\,000\text{ دج} \leavevmode\radarnuqta{1.5}
\]
إذن $(a_p)$ متتالية حسابية أساسها $r = -7\,000\text{ دج}$ وحدها الأول $a_1 = 142\,000\text{ دج}$.

\khatwa{4. المجموع الإجمالي للفوائد:}
مجموع الفوائد هو:
\[
I_{\text{total}} = \sum_{p=1}^6 I_p = \frac{6}{2} (I_1 + I_6)
\]
$I_6 = A \times i = 100\,000 \times 0.07 = 7\,000\text{ دج}$.
\[
I_{\text{total}} = 3 \times (42\,000 + 7\,000) = 3 \times 49\,000 = 147\,000\text{ دج} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 6,
        "points": "05",
        "title": "دراسة دالة لوغاريتمية وتطبيقها في مرونة الطلب وتكلفة الإنتاج",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال اللوغاريتمية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $]0; +\infty[$ بـ: $f(x) = 2x - 3 + \ln(x)$.
\begin{enumerate}
\item احسب نهايات الدالة $f$ عند $0$ وعند $+\infty$. \nuqta{1}
\item احسب مشتقة الدالة $f'(x)$ وادرس اتجاه تغير الدالة وشكّل جدول تغيراتها. \nuqta{1.5}
\item أثبت أن المعادلة $f(x) = 0$ تقبل حلاً وحيداً $\alpha$ على $]0; +\infty[$، ثم بيّن أن $1.2 < \alpha < 1.4$. \nuqta{1.5}
\item استنتج إشارة $f(x)$ على $]0; +\infty[$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. النهايات:}
\begin{itemize}
\item $\lim_{x \to 0^+} (2x - 3 + \ln x) = 0 - 3 - \infty = -\infty$. \leavevmode\radarnuqta{0.5}
\item $\lim_{x \to +\infty} (2x - 3 + \ln x) = +\infty + \infty = +\infty$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. المشتقة وجدول التغيرات:}
\[
f'(x) = 2 + \frac{1}{x} = \frac{2x + 1}{x} \leavevmode\radarnuqta{0.75}
\]
بما أن $x > 0$ فإن $f'(x) > 0$ دائماً على $]0; +\infty[$.
إذن الدالة $f$ متزايدة تماماً على مجال تعريفها. \leavevmode\radarnuqta{0.75}

\khatwa{3. مبرهنة القيم المتوسطة وحصر $\alpha$:}
الدالة $f$ مستمرة ومتزايدة تماماً على $]0; +\infty[$، وصورة المجال هي $\R$، إذن يوجد حل وحيد $\alpha$ بحيث $f(\alpha) = 0$. \leavevmode\radarnuqta{0.75}
نحسب:
\begin{itemize}
\item $f(1.2) = 2(1.2) - 3 + \ln(1.2) = 2.4 - 3 + 0.1823 = -0.4177 < 0$.
\item $f(1.4) = 2(1.4) - 3 + \ln(1.4) = 2.8 - 3 + 0.3365 = +0.1365 > 0$.
\end{itemize}
بما أن $f(1.2) \times f(1.4) < 0$، فإن: $1.2 < \alpha < 1.4$. \leavevmode\radarnuqta{0.75}

\khatwa{4. إشارة $f(x)$:}
بما أن الدالة متزايدة وتنعدم عند $\alpha$:
$f(x) < 0$ على $]0; \alpha[$ و $f(x) > 0$ على $]\alpha; +\infty[$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 7,
        "points": "05",
        "title": "دراسة دالة أسية ونموذج تشبع المبيعات في السوق",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الأسية"],
        "tex": r"""يمثل عدد المشتركين في منصة رقمية (بالآلاف) بعد مرور $t$ شهراً بالدالة:
$N(t) = \dfrac{100}{1 + 9e^{-0.5t}}$ حيث $t \ge 0$.
\begin{enumerate}
\item احسب عدد المشتركين الأولي عند إطلاق المنصة ($t = 0$). \nuqta{1}
\item احسب $\lim_{t \to +\infty} N(t)$ وفسّر النتيجة اقتصادياً (الحد الأقصى للسوق). \nuqta{1.5}
\item احسب $N'(t)$ وأثبت أن الدالة متزايدة تماماً على $[0; +\infty[$. \nuqta{1.5}
\item بعد كم شهراً يصل عدد المشتركين إلى $50$ ألف مشترك؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. عدد المشتركين الأولي:}
\[
N(0) = \frac{100}{1 + 9e^0} = \frac{100}{1 + 9} = \frac{100}{10} = 10\text{ آلاف مشترك} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. السلوك الحدي وتفسيره:}
بما أن $\lim_{t \to +\infty} e^{-0.5t} = 0$:
\[
\lim_{t \to +\infty} N(t) = \frac{100}{1 + 0} = 100\text{ ألف مشترك} \leavevmode\radarnuqta{1.0}
\]
تفسير: الطاقة الاستيعابية القصوى للسوق (نقطة التشبع) هي $100\,000$ مشترك. \leavevmode\radarnuqta{0.5}

\khatwa{3. حساب المشتقة واتجاه التغير:}
\[
N'(t) = 100 \times \frac{-(-0.5 \times 9e^{-0.5t})}{(1 + 9e^{-0.5t})^2} = \frac{450 e^{-0.5t}}{(1 + 9e^{-0.5t})^2} > 0 \leavevmode\radarnuqta{1.5}
\]
بما أن المشتقة موجبة تماماً لكل $t \ge 0$، فإن الدالة $N(t)$ متزايدة تماماً.

\khatwa{4. زمن بلوغ 50 ألف مشترك:}
\[
\frac{100}{1 + 9e^{-0.5t}} = 50 \implies 1 + 9e^{-0.5t} = 2 \implies 9e^{-0.5t} = 1 \implies e^{-0.5t} = \frac{1}{9}
\]
بإدخال اللوغاريتم النيبيري:
\[
-0.5t = \ln(\frac{1}{9}) = -\ln 9 \implies 0.5t = \ln 9 \implies t = 2 \ln 9 = 2 \ln(3^2) = 4 \ln 3 \approx 4(1.0986) \approx 4.39\text{ شهراً} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 8,
        "points": "05",
        "title": "التعديل الخطي بالمربعات الدنيا والتنبؤ بالمبيعات المستقبلية",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء"],
        "tex": r"""يلخص الجدول الآتي المبيعات السنوية $y_i$ (بملايين الدنانير) لمؤسسة خلال 5 سنوات:
\begin{center}
\begin{tabular}{|c|c|c|c|c|c|}
\hline
السنة $x_i$ & 1 & 2 & 3 & 4 & 5 \\
\hline
المبيعات $y_i$ & 12 & 16 & 19 & 25 & 28 \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item احسب إحداثيي النقطة المتوسطة $G(\overline{x}; \overline{y})$. \nuqta{1}
\item احسب التباين $V(x)$ والتباين المشترك $\text{Cov}(x, y)$. \nuqta{2}
\item اكتب معادلة مستقيم الانحدار الخطي لـ $y$ بدلالة $x$ بالمربعات الدنيا. \nuqta{1}
\item تنبأ بحجم مبيعات المؤسسة في السنة الثامنة ($x = 8$). \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إحداثيات النقطة المتوسطة $G$:}
$\overline{x} = \dfrac{1+2+3+4+5}{5} = \dfrac{15}{5} = 3$.
$\overline{y} = \dfrac{12+16+19+25+28}{5} = \dfrac{100}{5} = 20 \implies G(3; 20)$. \leavevmode\radarnuqta{1.0}

\khatwa{2. حساب التباين والتباين المشترك:}
\[
V(x) = \frac{1^2+2^2+3^2+4^2+5^2}{5} - (\overline{x})^2 = \frac{55}{5} - 9 = 11 - 9 = 2 \leavevmode\radarnuqta{1.0}
\]
\[
\overline{xy} = \frac{(1)(12) + (2)(16) + (3)(19) + (4)(25) + (5)(28)}{5} = \frac{12 + 32 + 57 + 100 + 140}{5} = \frac{341}{5} = 68.2
\]
\[
\text{Cov}(x, y) = \overline{xy} - \overline{x}\cdot\overline{y} = 68.2 - (3)(20) = 68.2 - 60 = 8.2 \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. معادلة مستقيم الانحدار بالمربعات الدنيا:}
معامل التوجيه: $a = \dfrac{\text{Cov}(x, y)}{V(x)} = \dfrac{8.2}{2} = 4.1$.
الثابت: $b = \overline{y} - a\overline{x} = 20 - 4.1(3) = 20 - 12.3 = 7.7$.
المعادلة: $y = 4.1x + 7.7$. \leavevmode\radarnuqta{1.0}

\khatwa{4. التنبؤ للسنة الثامنة ($x = 8$):}
\[
y_8 = 4.1(8) + 7.7 = 32.8 + 7.7 = 40.5\text{ مليون دج} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 9,
        "points": "05",
        "title": "الاحتمالات الشرطية وقانون الاحتمال الكلي في مراقبة الجودة",
        "fig": false,
        "kind": "",
        "chapters": ["الاحتمالات"],
        "tex": r"""تنتج ورشة قطع غيار باستعمال ثلاث آلات: $M_1$، $M_2$، و $M_3$.
تنتج الآلة $M_1$ ما نسبته $50\%$ من الإنتاج الإجمالي بنسبة عيب $2\%$.
تنتج الآلة $M_2$ ما نسبته $30\%$ من الإنتاج بنسبة عيب $3\%$.
تنتج الآلة $M_3$ ما نسبته $20\%$ من الإنتاج بنسبة عيب $5\%$.
نختار قطعة عشوائياً من الإنتاج الإجمالي، ونسمي $D$ حادثة "القطعة معيبة".
\begin{enumerate}
\item أنشئ شجرة احتمالات متوازنة تلخص هذه المعطيات. \nuqta{1.5}
\item احسب احتمال أن تكون القطعة المختارة معيبة $P(D)$. \nuqta{1.5}
\item إذا كانت القطعة المسحوبة معيبة، فما احتمال أنها صُنعت بواسطة الآلة $M_3$؟ \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. شجرة الاحتمالات:}
$P(M_1) = 0.50$، $P(M_2) = 0.30$، $P(M_3) = 0.20$.
$P_{M_1}(D) = 0.02$، $P_{M_2}(D) = 0.03$، $P_{M_3}(D) = 0.05$. \leavevmode\radarnuqta{1.5}

\khatwa{2. الاحتمال الكلي $P(D)$:}
حسب قانون الاحتمال الكلي:
\[
P(D) = P(M_1 \cap D) + P(M_2 \cap D) + P(M_3 \cap D)
\]
\[
P(D) = (0.50 \times 0.02) + (0.30 \times 0.03) + (0.20 \times 0.05)
\]
\[
P(D) = 0.010 + 0.009 + 0.010 = 0.029 \text{ (أي } 2.9\% \text{)} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. الاحتمال البعدي $P_D(M_3)$:}
حسب صيغة بيز:
\[
P_D(M_3) = \frac{P(M_3 \cap D)}{P(D)} = \frac{0.010}{0.029} = \frac{10}{29} \approx 0.3448 \text{ (أي } 34.48\% \text{)} \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 10,
        "points": "05",
        "title": "المتغير العشوائي والربح المتوقع لمشروع استثماري",
        "fig": false,
        "kind": "",
        "chapters": ["الاحتمالات"],
        "tex": r"""تدرس شركة إطلاق مشروع استثماري تختلف نتائجه المالية حسب حالة السوق:
\begin{itemize}
\item سوق منتعشة (باحتمال $0.3$): يحقق المشروع ربحاً صافياً قدره $800\,000\text{ دج}$.
\item سوق متوسطة (باحتمال $0.5$): يحقق المشروع ربحاً صافياً قدره $300\,000\text{ دج}$.
\item سوق راكدة (باحتمال $0.2$): يتكبد المشروع خسارة صافية قدرها $200\,000\text{ دج}$.
\end{itemize}
ليكن $X$ المتغير العشوائي الذي يمثل النتيجة المالية الصافية للمشروع بالدنانير.
\begin{enumerate}
\item عيّن قانون احتمال المتغير العشوائي $X$ في جدول. \nuqta{1.5}
\item احسب الأمل الرياضي $E(X)$، وهل يعتبر المشروع مجدياً اقتصادياً؟ \nuqta{1.5}
\item احسب التباين $V(X)$ والانحراف المعياري $\sigma(X)$ كمقياس للمخاطرة. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. قانون احتمال المتغير $X$:}
قيم $X$ بالآلاف: $800$, $300$, $-200$.
\begin{center}
\begin{tabular}{|c|c|c|c|}
\hline
$x_i$ & $800\,000$ & $300\,000$ & $-200\,000$ \\
\hline
$P(X = x_i)$ & $0.3$ & $0.5$ & $0.2$ \\
\hline
\end{tabular}
\end{center}
المجموع: $0.3 + 0.5 + 0.2 = 1.0$. \leavevmode\radarnuqta{1.5}

\khatwa{2. الأمل الرياضي والجدوى:}
\[
E(X) = (800\,000 \times 0.3) + (300\,000 \times 0.5) + (-200\,000 \times 0.2)
\]
\[
E(X) = 240\,000 + 150\,000 - 40\,000 = 350\,000\text{ دج} \leavevmode\radarnuqta{1.0}
\]
بما أن $E(X) > 0$ بقيمة معتبرة ($350\,000\text{ دج}$)، فالمشروع مجدٍ اقتصادياً ومربح في المتوسط. \leavevmode\radarnuqta{0.5}

\khatwa{3. التباين والانحراف المعياري:}
\[
E(X^2) = (800)^2(0.3) + (300)^2(0.5) + (-200)^2(0.2) \text{ (بملايين الدنانير)}
\]
\[
= (640\,000 \times 0.3) + (90\,000 \times 0.5) + (40\,000 \times 0.2) = 192\,000 + 45\,000 + 8\,000 = 245\,000
\]
\[
V(X) = E(X^2) - [E(X)]^2 = 245\,000 - (350)^2 = 245\,000 - 122\,500 = 122\,500\text{ (مليون دج)}^2 \leavevmode\radarnuqta{1.0}
\]
الانحراف المعياري:
\[
\sigma(X) = \sqrt{122\,500 \times 10^6} = 350\,000\text{ دج} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 11,
        "points": "05",
        "title": "حساب التكلفة الإجمالية من التكلفة الهامشية بالتكامل",
        "fig": false,
        "kind": "",
        "chapters": ["التكامل والحساب التكاملي"],
        "tex": r"""تعطى التكلفة الهامشية لإنتاج سلعة بالدالة: $C_m(q) = 6q^2 - 24q + 30$ حيث $q$ عدد الوحدات المنتجة بالمئات ($q \in [0; 6]$).
التكاليف الثابتة للمؤسسة تبلغ $C_0 = 50\text{ ألف دج}$ (تكلفة إنتاج 0 وحدة).
\begin{enumerate}
\item أثبت أن دالة التكلفة الإجمالية $C(q)$ هي الدالة الأصلية للدالة $C_m(q)$ والتي تحقق $C(0) = 50$. \nuqta{1.5}
\item عيّن عبارة التكلفة الإجمالية $C(q)$ بدلالة $q$. \nuqta{1.5}
\item احسب التكلفة الإضافية الناتجة عن زيادة الإنتاج من 2 إلى 5 مئات وحدات باستعمال التكامل: $\int_2^5 C_m(q) dq$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات العلاقة بالتكامل:}
التكلفة الهامشية هي مشتقة التكلفة الإجمالية: $C_m(q) = C'(q)$.
وبالتالي فإن دالة التكلفة الإجمالية هي الدالة الأصلية للتكلفة الهامشية التي تحقق شرط التكلفة الثابتة عند انعدام الإنتاج: $C(0) = C_0 = 50$. \leavevmode\radarnuqta{1.5}

\khatwa{2. تعيين عبارة $C(q)$:}
\[
C(q) = \int C_m(q) dq = 6\left(\frac{q^3}{3}\right) - 24\left(\frac{q^2}{2}\right) + 30q + K = 2q^3 - 12q^2 + 30q + K
\]
بما أن $C(0) = 50 \implies K = 50$.
إذن: $C(q) = 2q^3 - 12q^2 + 30q + 50$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حساب التكلفة الإضافية بالتكامل:}
\[
\int_2^5 C_m(q) dq = [C(q)]_2^5 = C(5) - C(2)
\]
$C(5) = 2(125) - 12(25) + 30(5) + 50 = 250 - 300 + 150 + 50 = 150$.
$C(2) = 2(8) - 12(4) + 30(2) + 50 = 16 - 48 + 60 + 50 = 78$.
\[
\int_2^5 C_m(q) dq = 150 - 78 = 72\text{ ألف دج} \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 12,
        "points": "05",
        "title": "البرمجة الخطية وحل مسألة تعظيم الأرباح لمؤسسة صناعية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""تنتج مؤسسة نوعين من الأسمدة الزراعية $F_1$ و $F_2$ انطلاقاً من مادتين أوليتين $M_1$ و $M_2$.
يتطلب إنتاج طن من $F_1$ طنين من $M_1$ وطناً واحداً من $M_2$.
يتطلب إنتاج طن من $F_2$ طناً واحداً من $M_1$ وثلاثة أطنان من $M_2$.
المخزون المتوفر هو 10 أطنان من $M_1$ و 15 طناً من $M_2$.
ربح الطن من $F_1$ هو $40\,000\text{ دج}$ ومن $F_2$ هو $50\,000\text{ دج}$.
\begin{enumerate}
\item اكتب البرنامج الخطي المقابل للوضعية. \nuqta{1.5}
\item مثّل بيانيا منطقة الحلول الممكنة وعيّن رؤوسها. \nuqta{2}
\item استنتج خطة الإنتاج المثلى التي تعظّم الربح الإجمالي، واحسب قيمته. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. صياغة البرنامج الخطي:}
ليكن $x$ عدد أطنان $F_1$ و $y$ عدد أطنان $F_2$.
قيود المواد الأولية:
\begin{itemize}
\item قيد المادة $M_1$: $2x + y \le 10$.
\item قيد المادة $M_2$: $x + 3y \le 15$.
\item عدم السالبية: $x \ge 0$ و $y \ge 0$.
\end{itemize}
دالة الهدف: تعظيم $Z = 40\,000x + 50\,000y$. \leavevmode\radarnuqta{1.5}

\khatwa{2. منطقة الحلول ورؤوسها:}
نقطة تقاطع المستقيمين $2x + y = 10$ و $x + 3y = 15$:
$y = 10 - 2x \implies x + 3(10 - 2x) = 15 \implies 30 - 5x = 15 \implies 5x = 15 \implies x = 3$.
نعوض: $y = 10 - 2(3) = 4$.
رؤوس منطقة الحلول هي:
$O(0; 0)$، $A(5; 0)$، $B(3; 4)$، و $C(0; 5)$. \leavevmode\radarnuqta{2.0}

\khatwa{3. خطة الإنتاج المثلى:}
\begin{itemize}
\item عند $O(0; 0)$: $Z = 0$.
\item عند $A(5; 0)$: $Z = 40\,000(5) = 200\,000\text{ دج}$.
\item عند $B(3; 4)$: $Z = 40\,000(3) + 50\,000(4) = 120\,000 + 200\,000 = 320\,000\text{ دج}$.
\item عند $C(0; 5)$: $Z = 50\,000(5) = 250\,000\text{ دج}$.
\end{itemize}
خطة الإنتاج المثلى: إنتاج 3 أطنان من $F_1$ و 4 أطنان من $F_2$ لتحقيق أقصى ربح قدره $320\,000\text{ دج}$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 13,
        "points": "05",
        "title": "دراسة دالة التكلفة المتوسطة وعتبة الإغلاق",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""تعطى التكلفة المتغيرة لإنتاج كمية $q$ بالدالة: $CV(q) = q^3 - 6q^2 + 15q$ حيث $q \in [1; 8]$.
\begin{enumerate}
\item اكتب عبارة التكلفة المتغيرة المتوسطة $CVM(q) = \dfrac{CV(q)}{q}$. \nuqta{1}
\item ادرس اتجاه تغير الدالة $CVM(q)$، وعيّن الكمية $q$ التي تجعلها دنيا. \nuqta{2}
\item استنتج عتبة الإغلاق (سعر الإغلاق) الذي إذا نزل سعر السوق تحته تضطر المؤسسة للتوقف الفوري عن الإنتاج لتفادي خسائر التكاليف المتغيرة. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. عبارة التكلفة المتغيرة المتوسطة:}
\[
CVM(q) = \frac{q^3 - 6q^2 + 15q}{q} = q^2 - 6q + 15 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. اتجاه التغير والحد الأدنى:}
\[
CVM'(q) = 2q - 6 = 2(q - 3) \leavevmode\radarnuqta{1.0}
\]
\begin{itemize}
\item من أجل $q \in [1; 3[$: $CVM'(q) < 0$ فالدالة متناقصة تماماً.
\item من أجل $q \in ]3; 8]$: $CVM'(q) > 0$ فالدالة متزايدة تماماً.
\end{itemize}
تبلغ التكلفة المتغيرة المتوسطة أدنى قيمة عند إنتاج $q = 3$ وحدات. \leavevmode\radarnuqta{1.0}

\khatwa{3. عتبة الإغلاق وتفسيرها:}
القيمة الدنيا للتكلفة المتغيرة المتوسطة:
\[
CVM(3) = 3^2 - 6(3) + 15 = 9 - 18 + 15 = 6\text{ دج/وحدة} \leavevmode\radarnuqta{1.0}
\]
عتبة الإغلاق هي $P = 6\text{ دج}$.
إذا انخفض سعر بيع الوحدة في السوق عن $6\text{ دج}$، فإن المؤسسة لا تغطي حتى مصاريفها المتغيرة، ويكون الاستمرار في الإنتاج مصدراً لمزيد من الخسائر، مما يفرض الإغلاق الفوري. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },

    # --- 3as-gestion-fard (continued: #14 to #21) ---
    {
        "doc": "3as-gestion-fard",
        "n": 14,
        "points": "05",
        "title": "مسألة متتالية تراجعية عددية مع متتالية مساعدة هندسية والمجموع",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(u_n)$ المعرفة بـ $u_0 = 2$ ومن أجل كل $n \in \N$: $u_{n+1} = \dfrac{1}{4}u_n + 3$.
\begin{enumerate}
\item برهن بالتراجع أن $u_n < 4$ من أجل كل عدد طبيعي $n$. \nuqta{1.5}
\item بيّن أن المتتالية $(u_n)$ متزايدة تماماً، واستنتج أنها متقاربة. \nuqta{1.5}
\item نضع $v_n = u_n - 4$. أثبت أن $(v_n)$ متتالية هندسية، واكتب عبارة $u_n$ بدلالة $n$. \nuqta{1}
\item احسب المجموع $S_n = u_0 + u_1 + \dots + u_n$ بدلالة $n$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. البرهان بالتراجع:}
الخاصية $P(n): u_n < 4$.
\begin{itemize}
\item $n = 0$: $u_0 = 2 < 4$ محققة.
\item نفرض $u_n < 4 \implies \dfrac{1}{4}u_n < 1 \implies \dfrac{1}{4}u_n + 3 < 4 \implies u_{n+1} < 4$.
\end{itemize}
إذن لكل $n \in \N$: $u_n < 4$. \leavevmode\radarnuqta{1.5}

\khatwa{2. التزايد التام والتقارب:}
\[
u_{n+1} - u_n = \frac{1}{4}u_n + 3 - u_n = -\frac{3}{4}u_n + 3 = -\frac{3}{4}(u_n - 4) = \frac{3}{4}(4 - u_n)
\]
بما أن $u_n < 4 \implies 4 - u_n > 0 \implies u_{n+1} - u_n > 0$.
المتتالية متزايدة تماماً ومحدودة من الأعلى بالعدد 4، فهي متقاربة نحو 4. \leavevmode\radarnuqta{1.5}

\khatwa{3. المتتالية الهندسية وعبارة الحد العام:}
$v_{n+1} = u_{n+1} - 4 = \dfrac{1}{4}u_n + 3 - 4 = \dfrac{1}{4}(u_n - 4) = \dfrac{1}{4}v_n$.
$(v_n)$ هندسية أساسها $q = \dfrac{1}{4}$ وحدها الأول $v_0 = 2 - 4 = -2$.
$v_n = -2\left(\dfrac{1}{4}\right)^n \implies u_n = 4 - 2\left(\dfrac{1}{4}\right)^n$. \leavevmode\radarnuqta{1.0}

\khatwa{4. حساب المجموع $S_n$:}
\[
S_n = \sum_{k=0}^n u_k = \sum_{k=0}^n (v_k + 4) = \sum_{k=0}^n v_k + 4(n+1)
\]
\[
\sum_{k=0}^n v_k = -2 \frac{1 - (\frac{1}{4})^{n+1}}{1 - \frac{1}{4}} = -2 \times \frac{4}{3}\left(1 - (\frac{1}{4})^{n+1}\right) = -\frac{8}{3}\left(1 - (\frac{1}{4})^{n+1}\right)
\]
إذن: $S_n = 4(n+1) - \dfrac{8}{3}\left(1 - (\frac{1}{4})^{n+1}\right)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 15,
        "points": "05",
        "title": "دراسة دالة كسرية ولوغاريتمية وحساب المساحة بتكامل بسيط",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال اللوغاريتمية", "التكامل والحساب التكاملي"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $]0; +\infty[$ بـ: $f(x) = \dfrac{1 + \ln(x)}{x}$.
\begin{enumerate}
\item احسب نهايات $f$ عند $0$ وعند $+\infty$، وفسّر النتائج هندسياً. \nuqta{1.5}
\item احسب $f'(x)$ وشكّل جدول تغيرات الدالة $f$. \nuqta{1.5}
\item احسب مساحة الحيز المستوي المحدد بالمنحنى $(C_f)$ ومحور الفواصل والمستقيمين $x = 1$ و $x = e$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. النهايات والتفسير الهندسي:}
\begin{itemize}
\item $\lim_{x \to 0^+} \dfrac{1 + \ln x}{x} = \dfrac{-\infty}{0^+} = -\infty \implies x = 0$ مستقيم مقارب عمودي. \leavevmode\radarnuqta{0.75}
\item $\lim_{x \to +\infty} \left(\dfrac{1}{x} + \dfrac{\ln x}{x}\right) = 0 + 0 = 0 \implies y = 0$ مستقيم مقارب أفقي بجوار $+\infty$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{2. المشتقة وجدول التغيرات:}
\[
f'(x) = \frac{(\frac{1}{x})x - (1 + \ln x)(1)}{x^2} = \frac{1 - 1 - \ln x}{x^2} = \frac{-\ln x}{x^2} \leavevmode\radarnuqta{1.0}
\]
إشارة $f'(x)$ من إشارة $-\ln x$:
تنعدم عند $x = 1$. موجبة على $]0; 1[$ وسالبة على $]1; +\infty[$.
الدالة متزايدة على $]0; 1]$ ومتناقصة على $[1; +\infty[$ وتبلغ قيمة حدية عظمى $f(1) = 1$. \leavevmode\radarnuqta{0.5}

\khatwa{3. حساب المساحة بالتكامل:}
على المجال $[1; e]$، $f(x) \ge 0$.
المساحة: $A = \int_1^e \dfrac{1 + \ln x}{x} dx$.
نلاحظ أن $\dfrac{1 + \ln x}{x} = (1 + \ln x) \times (\ln x)' = u(x) u'(x)$ حيث $u(x) = 1 + \ln x$.
\[
A = \left[\frac{(1 + \ln x)^2}{2}\right]_1^e = \frac{(1 + \ln e)^2}{2} - \frac{(1 + \ln 1)^2}{2} = \frac{(1 + 1)^2}{2} - \frac{1^2}{2} = \frac{4}{2} - \frac{1}{2} = \frac{3}{2} = 1.5\text{ وحدة مساحة} \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 16,
        "points": "05",
        "title": "التعديل الخطي بسلسلتين وتعيين معامل الارتباط الخطي",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء"],
        "tex": r"""نعتبر السلسلة الإحصائية المزدوجة الآتية لمؤسسة تجارية:
\begin{center}
\begin{tabular}{|c|c|c|c|c|}
\hline
$x_i$ & 1 & 2 & 3 & 4 \\
\hline
$y_i$ & 5 & 8 & 11 & 16 \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item احسب النقطة المتوسطة $G(\overline{x}; \overline{y})$ والتباينين $V(x)$ و $V(y)$. \nuqta{2}
\item احسب التباين المشترك $\text{Cov}(x, y)$. \nuqta{1}
\item احسب معامل الارتباط الخطي $r = \dfrac{\text{Cov}(x, y)}{\sigma_x \sigma_y}$، ماذا تستنتج؟ \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. الحسابات الإحصائية الأساسية:}
$\overline{x} = \dfrac{1+2+3+4}{4} = 2.5$.
$\overline{y} = \dfrac{5+8+11+16}{4} = \dfrac{40}{4} = 10 \implies G(2.5; 10)$. \leavevmode\radarnuqta{0.75}
$V(x) = \dfrac{1+4+9+16}{4} - (2.5)^2 = 7.5 - 6.25 = 1.25 \implies \sigma_x = \sqrt{1.25} \approx 1.118$. \leavevmode\radarnuqta{0.75}
$\overline{y^2} = \dfrac{25+64+121+256}{4} = \dfrac{466}{4} = 116.5 \implies V(y) = 116.5 - 100 = 16.5 \implies \sigma_y \approx 4.062$. \leavevmode\radarnuqta{0.5}

\khatwa{2. التباين المشترك:}
$\overline{xy} = \dfrac{(1)(5) + (2)(8) + (3)(11) + (4)(16)}{4} = \dfrac{5 + 16 + 33 + 64}{4} = \dfrac{118}{4} = 29.5$.
$\text{Cov}(x, y) = 29.5 - (2.5)(10) = 29.5 - 25 = 4.5$. \leavevmode\radarnuqta{1.0}

\khatwa{3. معامل الارتباط الخطي $r$ والاستنتاج:}
\[
r = \frac{4.5}{\sqrt{1.25} \times \sqrt{16.5}} = \frac{4.5}{\sqrt{20.625}} = \frac{4.5}{4.5415} \approx 0.9909 \leavevmode\radarnuqta{1.5}
\]
بما أن $r \approx 0.99 > 0.87$، فإن الارتباط الخطي بين $x$ و $y$ \textbf{قوي جداً وموجب}، والتعديل الخطي مبرر تماماً وذو موثوقية عالية. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 17,
        "points": "05",
        "title": "حساب استهلاك قرض بدفعات متتالية وتعيين المعدل",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""في جدول استهلاك قرض عادي يُسدد بدفعات سنوية متساوية، لدينا:
الاستهلاك الأول $A_1 = 80\,000\text{ دج}$ والاستهلاك الثالث $A_3 = 93\,312\text{ دج}$.
\begin{enumerate}
\item بيّن أن معدل الفائدة السنوي للقرض هو $i = 8\%$. \nuqta{2}
\item احسب الاستهلاك الثاني $A_2$. \nuqta{1}
\item إذا علمت أن مدة القرض هي $n = 5$ سنوات، احسب أصل القرض $V_0$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. تعيين معدل الفائدة $i$:}
بما أن الاستهلاكات تشكل متتالية هندسية أساسها $1 + i$:
$A_3 = A_1 (1 + i)^2$.
\[
(1 + i)^2 = \frac{A_3}{A_1} = \frac{93\,312}{80\,000} = 1.1664 \leavevmode\radarnuqta{1.0}
\]
\[
1 + i = \sqrt{1.1664} = 1.08 \implies i = 0.08 = 8\% \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. حساب $A_2$:}
\[
A_2 = A_1 (1 + i) = 80\,000 \times 1.08 = 86\,400\text{ دج} \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. حساب أصل القرض $V_0$:}
أصل القرض يساوي مجموع الاستهلاكات:
\[
V_0 = A_1 \frac{(1+i)^n - 1}{i} = 80\,000 \times \frac{(1.08)^5 - 1}{0.08}
\]
$(1.08)^5 \approx 1.469328 \implies \dfrac{0.469328}{0.08} = 5.8666$.
\[
V_0 = 80\,000 \times 5.8666 = 469\,328\text{ دج} \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 18,
        "points": "05",
        "title": "احتمالات مراقبة الجودة وسحب العينات بقانون ثنائي الحدين",
        "fig": false,
        "kind": "",
        "chapters": ["الاحتمالات"],
        "tex": r"""تنتج ورشة هواتف ذكية تكون فيها نسبة الهواتف التي تحتوي على عيب في البطارية هي $p = 0.05$.
تسحب مصلحة مراقبة الجودة عشوائياً عينة من 10 هواتف (السحب يُعتبر بإرجاع نظراً لكبر حجم الإنتاج).
ليكن $X$ المتغير العشوائي الذي يمثل عدد الهواتف المعيبة في العينة.
\begin{enumerate}
\item ما هو قانون احتمال المتغير $X$؟ حدد وسيطيه. \nuqta{1}
\item احسب احتمال عدم وجود أي هاتف معيب في العينة ($P(X = 0)$). \nuqta{1.5}
\item احسب احتمال وجود هاتف معيب واحد بالضبط ($P(X = 1)$). \nuqta{1.5}
\item احسب الأمل الرياضي $E(X)$، وفسّره. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. قانون الاحتمال والوسطاء:}
التجربة عبارة عن تكرار لنفس الاختبار البسيط (هاتف معيب أو سليم) 10 مرات مستقلة.
إذن $X$ يتبع قانون ثنائي الحدين $\mathcal{B}(n, p)$ حيث $n = 10$ و $p = 0.05$. \leavevmode\radarnuqta{1.0}

\khatwa{2. حساب $P(X = 0)$:}
\[
P(X = 0) = \binom{10}{0} (0.05)^0 (0.95)^{10} = (0.95)^{10} \approx 0.5987 \text{ (أي } 59.87\% \text{)} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. حساب $P(X = 1)$:}
\[
P(X = 1) = \binom{10}{1} (0.05)^1 (0.95)^9 = 10 \times 0.05 \times (0.95)^9 = 0.5 \times 0.6302 \approx 0.3151 \text{ (أي } 31.51\% \text{)} \leavevmode\radarnuqta{1.5}
\]

\khatwa{4. الأمل الرياضي وتفسيره:}
\[
E(X) = n \times p = 10 \times 0.05 = 0.5\text{ هاتف معيب} \leavevmode\radarnuqta{0.75}
\]
في المتوسط، في كل عينة من 10 هواتف، نتوقع وجود نصف هاتف معيب (أي هاتف معيب واحد في كل عينتين). \leavevmode\radarnuqta{0.25}
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 19,
        "points": "05",
        "title": "دراسة دالة أسية ذات فرع لانمطي ومستقيم مقارب مائل",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الأسية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = x - 2 + e^{-x}$.
\begin{enumerate}
\item احسب نهايتي $f$ عند $-\infty$ وعند $+\infty$. \nuqta{1}
\item أثبت أن المستقيم $(\Delta)$ ذا المعادلة $y = x - 2$ هو مستقيم مقارب مائل للمنحنى $(C_f)$ بجوار $+\infty$. \nuqta{1.5}
\item ادرس الوضع النسبي بين المنحنى $(C_f)$ والمستقيم $(\Delta)$. \nuqta{1}
\item ادرس اتجاه تغير الدالة $f$ وشكّل جدول تغيراتها. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. النهايات:}
\begin{itemize}
\item $\lim_{x \to -\infty} (x - 2 + e^{-x}) = -\infty + \infty$ (حالة عدم تعيين).
نخرج $e^{-x}$ كعامل مشترك: $\lim_{x \to -\infty} e^{-x}(x e^x - 2e^x + 1) = +\infty(0 - 0 + 1) = +\infty$. \leavevmode\radarnuqta{0.5}
\item $\lim_{x \to +\infty} (x - 2 + e^{-x}) = +\infty - 2 + 0 = +\infty$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. المستقيم المقارب المائل:}
\[
\lim_{x \to +\infty} [f(x) - (x - 2)] = \lim_{x \to +\infty} e^{-x} = 0 \leavevmode\radarnuqta{1.5}
\]
إذن $(\Delta): y = x - 2$ مستقيم مقارب مائل للمنحنى بجوار $+\infty$.

\khatwa{3. الوضع النسبي:}
$f(x) - (x - 2) = e^{-x} > 0$ تماماً لكل $x \in \R$.
إذن المنحنى $(C_f)$ يقع تماماً فوق المستقيم $(\Delta)$ على $\R$. \leavevmode\radarnuqta{1.0}

\khatwa{4. المشتقة وجدول التغيرات:}
$f'(x) = 1 - e^{-x}$.
تنعدم عند $1 - e^{-x} = 0 \implies e^{-x} = 1 \implies x = 0$.
\begin{itemize}
\item $x < 0 \implies -x > 0 \implies e^{-x} > 1 \implies f'(x) < 0$.
\item $x > 0 \implies -x < 0 \implies e^{-x} < 1 \implies f'(x) > 0$.
\end{itemize}
الدالة متناقصة على $]-\infty; 0]$ ومتزايدة على $[0; +\infty[$ وقيمتها الحدية الصغرى $f(0) = -1$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 20,
        "points": "05",
        "title": "مسألة شاملة: عتبة المردودية وهامش الأمان ومعدله لمؤسسة",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""حققت مؤسسة تجارية خلال سنة مالية رقم أعمال سنوي إجمالي قدره $\text{CA} = 5\,000\,000\text{ دج}$.
التكاليف المتغيرة الإجمالية بلغت $\text{CV} = 3\,000\,000\text{ دج}$ والتكاليف الثابتة $\text{CF} = 1\,200\,000\text{ دج}$.
\begin{enumerate}
\item احسب الهامش على التكلفة المتغيرة $\text{MCV}$ ومعدل الهامش $t_{\text{MCV}}$. \nuqta{1.5}
\item احسب عتبة المردودية برقم الأعمال $\text{SR}$. \nuqta{1.5}
\item احسب هامش الأمان $\text{MS}$ ومؤشر الأمان (معدل هامش الأمان) $I_{\text{S}}$. \nuqta{1.5}
\item عيّن تاريخ تحقيق عتبة المردودية (نقطة الصفر) بافتراض انتظام النشاط على مدار 360 يوماً. \nuqta{0.5}
\end{enumerate}
\begin{solution}
\khatwa{1. الهامش ومعدل الهامش على التكلفة المتغيرة:}
\[
\text{MCV} = \text{CA} - \text{CV} = 5\,000\,000 - 3\,000\,000 = 2\,000\,000\text{ دج} \leavevmode\radarnuqta{0.75}
\]
\[
t_{\text{MCV}} = \frac{\text{MCV}}{\text{CA}} = \frac{2\,000\,000}{5\,000\,000} = 0.40 = 40\% \leavevmode\radarnuqta{0.75}
\]

\khatwa{2. عتبة المردودية برقم الأعمال:}
\[
\text{SR} = \frac{\text{CF}}{t_{\text{MCV}}} = \frac{1\,200\,000}{0.40} = 3\,000\,000\text{ دج} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. هامش ومؤشر الأمان:}
\[
\text{MS} = \text{CA} - \text{SR} = 5\,000\,000 - 3\,000\,000 = 2\,000\,000\text{ دج} \leavevmode\radarnuqta{0.75}
\]
\[
I_{\text{S}} = \frac{\text{MS}}{\text{CA}} \times 100\% = \frac{2\,000\,000}{5\,000\,000} \times 100\% = 40\% \leavevmode\radarnuqta{0.75}
\]

\khatwa{4. تاريخ تحقيق عتبة المردودية (نقطة الصفر):}
\[
d = \frac{\text{SR}}{\text{CA}} \times 360 = \frac{3\,000\,000}{5\,000\,000} \times 360 = 0.6 \times 360 = 216\text{ يوماً} \leavevmode\radarnuqta{0.5}
\]
بما أن كل شهر يحسب بـ 30 يوماً: $216 = 7 \times 30 + 6$.
يتحقق ذلك بعد 7 أشهر و 6 أيام، أي في \textbf{6 أوت} من السنة.
\end{solution}"""
    },
    {
        "doc": "3as-gestion-fard",
        "n": 21,
        "points": "05",
        "title": "متتالية حسابية هندسية ونمو رصيد صندوق تقاعد",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""يحتوي صندوق تقاعد في بداية سنة 2020 على رصيد $u_0 = 100$ مليون دينار.
في كل سنة، تنمو أموال الصندوق بنسبة استثمار $5\%$ وتُضاف إليه مساهمات سنوية صافية قدرها $10$ ملايين دينار.
نرمز بـ $u_n$ لرصيد الصندوق بعد $n$ سنة.
\begin{enumerate}
\item اكتب العلاقة التراجعية بين $u_{n+1}$ و $u_n$. \nuqta{1}
\item نضع $v_n = u_n + 200$. أثبت أن $(v_n)$ متتالية هندسية أساسها $1.05$. \nuqta{1.5}
\item اكتب عبارة $u_n$ بدلالة $n$، ثم احسب رصيد الصندوق سنة 2030 ($n = 10$). \nuqta{1.5}
\item احسب $\lim_{n \to +\infty} u_n$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. العلاقة التراجعية:}
\[
u_{n+1} = 1.05 u_n + 10 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. إثبات أن $(v_n)$ هندسية:}
\[
v_{n+1} = u_{n+1} + 200 = 1.05 u_n + 10 + 200 = 1.05 u_n + 210 = 1.05(u_n + 200) = 1.05 v_n \leavevmode\radarnuqta{1.5}
\]
إذن $(v_n)$ متتالية هندسية أساسها $q = 1.05$ وحدها الأول $v_0 = u_0 + 200 = 300$ مليون دج.

\khatwa{3. عبارة الحد العام ورصيد سنة 2030:}
\[
v_n = 300 \times (1.05)^n \implies u_n = 300 \times (1.05)^n - 200 \leavevmode\radarnuqta{0.75}
\]
سنة 2030 ($n = 10$):
\[
u_{10} = 300 \times (1.05)^{10} - 200 \approx 300 \times 1.62889 - 200 \approx 488.67 - 200 = 288.67\text{ مليون دج} \leavevmode\radarnuqta{0.75}
\]

\khatwa{4. النهاية:}
بما أن $1.05 > 1$ فإن $\lim_{n \to +\infty} (1.05)^n = +\infty$.
إذن: $\lim_{n \to +\infty} u_n = +\infty$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },

    # --- 3as-bac-tajribi-gestion (#9 to #15) ---
    {
        "doc": "3as-bac-tajribi-gestion",
        "n": 9,
        "points": "05",
        "title": "دراسة دالة عددية ناطقة متضمنة دالة اللوغاريتم العشري",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال اللوغاريتمية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $]0; +\infty[$ بـ: $f(x) = \log(x) - \dfrac{1}{x}$ حيث $\log$ هو اللوغاريتم العشري ($\log(x) = \dfrac{\ln x}{\ln 10}$).
\begin{enumerate}
\item احسب نهايتي $f$ عند $0$ وعند $+\infty$. \nuqta{1.5}
\item احسب $f'(x)$ وأثبت أن $f$ متزايدة تماماً على مجال تعريفها. \nuqta{1.5}
\item أثبت أن المعادلة $f(x) = 0$ تقبل حلاً وحيداً $\alpha \in [1; 3]$. \nuqta{1}
\item استنتج إشارة $f(x)$ على $]0; +\infty[$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب النهايات:}
\begin{itemize}
\item $\lim_{x \to 0^+} \left(\log x - \dfrac{1}{x}\right) = -\infty - (+\infty) = -\infty$. \leavevmode\radarnuqta{0.75}
\item $\lim_{x \to +\infty} \left(\log x - \dfrac{1}{x}\right) = +\infty - 0 = +\infty$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{2. المشتقة واتجاه التغير:}
\[
f'(x) = \frac{1}{x \ln 10} - \left(-\frac{1}{x^2}\right) = \frac{1}{x \ln 10} + \frac{1}{x^2} \leavevmode\radarnuqta{1.0}
\]
بما أن $x > 0$ و $\ln 10 > 0$، فإن كلاً من الحدين موجب تماماً، وبالتالي $f'(x) > 0$ على $]0; +\infty[$.
الدالة $f$ متزايدة تماماً. \leavevmode\radarnuqta{0.5}

\khatwa{3. مبرهنة القيم المتوسطة وحصر $\alpha$:}
الدالة $f$ مستمرة ومتزايدة تماماً على $[1; 3]$:
$f(1) = \log(1) - 1 = 0 - 1 = -1 < 0$.
$f(3) = \log(3) - \dfrac{1}{3} \approx 0.4771 - 0.3333 = +0.1438 > 0$.
بما أن $f(1) \times f(3) < 0$، فالمعادلة $f(x) = 0$ تقبل حلاً وحيداً $\alpha \in [1; 3]$. \leavevmode\radarnuqta{1.0}

\khatwa{4. استنتاج الإشارة:}
$f(x) < 0$ على $]0; \alpha[$ و $f(x) > 0$ على $]\alpha; +\infty[$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-gestion",
        "n": 10,
        "points": "05",
        "title": "استهلاك الاستثمارات بطريقة الاهتلاك الخطي والاهتلاك المتناقص",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""اقتنت مؤسسة معدات صناعية بقيمة $M_0 = 1\,000\,000\text{ دج}$ مدة نفعها 5 سنوات.
\begin{enumerate}
\item احسب قسط الاهتلاك السنوي الخطي الثابت $a_{\text{lin}}$ ومعدل الاهتلاك الخطي. \nuqta{1.5}
\item في نظام الاهتلاك المتناقص (معامل التضخيم $2$ لمدة 5 سنوات)، احسب معدل الاهتلاك المتناقص $t_{\text{deg}}$. \nuqta{1}
\item احسب أقساط الاهتلاك المتناقص للسنتين الأولى والثانية. \nuqta{1.5}
\item ما هي الميزة الجبائية التي يوفرها الاهتلاك المتناقص للمؤسسة في السنوات الأولى؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الاهتلاك الخطي:}
معدل الاهتلاك الخطي: $t = \dfrac{100\%}{5} = 20\%$.
القسط السنوي: $a_{\text{lin}} = 1\,000\,000 \times 20\% = 200\,000\text{ دج}$. \leavevmode\radarnuqta{1.5}

\khatwa{2. معدل الاهتلاك المتناقص:}
$t_{\text{deg}} = t_{\text{lin}} \times \text{المعامل} = 20\% \times 2 = 40\%$. \leavevmode\radarnuqta{1.0}

\khatwa{3. أقساط الاهتلاك المتناقص:}
\begin{itemize}
\item قسط السنة الأولى: $a_1 = 1\,000\,000 \times 40\% = 400\,000\text{ دج}$.
القيمة المحاسبية الصافية في نهاية السنة 1: $\text{VNC}_1 = 1\,000\,000 - 400\,000 = 600\,000\text{ دج}$. \leavevmode\radarnuqta{0.75}
\item قسط السنة الثانية: $a_2 = 600\,000 \times 40\% = 240\,000\text{ دج}$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{4. الميزة الجبائية:}
تسجيل أقساط اهتلاك مرتفعة في السنوات الأولى يقلل من النتيجة المحاسبية الخاضعة للضريبة، مما يؤدي إلى خفض مبلغ الضريبة على أرباح الشركات ($\text{IBS}$) في بداية عمر المشروع، ويوفر للمؤسسة سيولة مالية إضافية وقدرة تمويل ذاتي أعلى. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-gestion",
        "n": 11,
        "points": "05",
        "title": "الإحصاء ثنائي البعد والتعديل الأسي بتغيير المتغير",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء"],
        "tex": r"""يبين الجدول الآتي نمو عدد مستعملي تطبيق ذكي $y_i$ (بالآلاف) خلال 4 سنوات:
\begin{center}
\begin{tabular}{|c|c|c|c|c|}
\hline
السنة $x_i$ & 1 & 2 & 3 & 4 \\
\hline
المستعملون $y_i$ & 2.7 & 7.4 & 20.1 & 54.6 \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item نضع $z_i = \ln(y_i)$. احسب قيم $z_i$ مقربة إلى $10^{-2}$. \nuqta{1.5}
\item عيّن معادلة مستقيم التعديل الخطي لـ $z$ بدلالة $x$ بالمربعات الدنيا: $z = ax + b$. \nuqta{2}
\item استنتج عبارة التعديل الأسي: $y = C \cdot e^{ax}$، وتنبأ بعدد المستعملين في السنة السادسة ($x = 6$). \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. قيم $z_i = \ln(y_i)$:}
$z_1 = \ln(2.7) \approx 0.99$.
$z_2 = \ln(7.4) \approx 2.00$.
$z_3 = \ln(20.1) \approx 3.00$.
$z_4 = \ln(54.6) \approx 4.00$. \leavevmode\radarnuqta{1.5}

\khatwa{2. معادلة التعديل الخطي بالمربعات الدنيا:}
السلسلة $(x_i, z_i)$ منتظمة جداً وتكاد تكون تآلفية:
$\overline{x} = 2.5$، $\overline{z} = \dfrac{0.99 + 2 + 3 + 4}{4} = \dfrac{9.99}{4} \approx 2.50$.
نلاحظ أن كل زيادة بـ 1 في $x$ تقابلها زيادة بـ 1 في $z$:
$a = 1.00$ و $b = \overline{z} - a\overline{x} = 2.50 - 1.00(2.5) = 0$.
إذن: $z = x$. \leavevmode\radarnuqta{2.0}

\khatwa{3. العبارة الأسية والتنبؤ:}
$z = \ln y \implies \ln y = x \implies y = e^x$.
(حيث $C = 1$).
في السنة السادسة ($x = 6$):
\[
y_6 = e^6 \approx 403.43\text{ ألف مستعمل} \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-gestion",
        "n": 12,
        "points": "05",
        "title": "الاحتمالات وتوزيع ذي الحدين في فحص عينات الشحن",
        "fig": false,
        "kind": "",
        "chapters": ["الاحتمالات"],
        "tex": r"""تستقبل مؤسسة شحنة كبيرة من المصابيح الكهربائية، وتحتوي الشحنة على نسبة $10\%$ من المصابيح المعيبة.
تسحب مصلحة الفحص عينة عشوائية من 5 مصابيح.
\begin{enumerate}
\item احسب احتمال أن تحتوي العينة على مصباح معيب واحد بالضبط. \nuqta{1.5}
\item احسب احتمال أن تحتوي العينة على مصباحين معيبين على الأكثر. \nuqta{2}
\item ما هو عدد المصابيح المعيبة المتوقع في العينة؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب احتمال مصباح معيب واحد ($k = 1$):}
المتغير $X \sim \mathcal{B}(5, 0.10)$:
\[
P(X = 1) = \binom{5}{1} (0.10)^1 (0.90)^4 = 5 \times 0.10 \times 0.6561 = 0.32805 \text{ (أي } 32.81\% \text{)} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. احتمال مصباحين على الأكثر ($P(X \le 2)$):}
\[
P(X \le 2) = P(X = 0) + P(X = 1) + P(X = 2)
\]
$P(X = 0) = (0.90)^5 = 0.59049$.
$P(X = 1) = 0.32805$.
$P(X = 2) = \binom{5}{2} (0.10)^2 (0.90)^3 = 10 \times 0.01 \times 0.729 = 0.0729$.
\[
P(X \le 2) = 0.59049 + 0.32805 + 0.0729 = 0.99144 \text{ (أي } 99.14\% \text{)} \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. العدد المتوقع للأمل الرياضي:}
\[
E(X) = n \times p = 5 \times 0.10 = 0.5\text{ مصباح معيب} \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-gestion",
        "n": 13,
        "points": "05",
        "title": "مسألة شاملة في تعظيم الربح الكلي وحساب مرونة الإنتاج",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""تعطى التكلفة الإجمالية لإنتاج $q$ وحدة بالدالة: $C(q) = q^3 - 12q^2 + 60q + 100$ ($q \in [1; 12]$).
يباع المنتوج بسعر تنافسي قدره $P = 45\text{ دج}$ للوحدة.
\begin{enumerate}
\item اكتب عبارة دالة الربح الإجمالي $B(q)$. \nuqta{1}
\item احسب $B'(q)$ وادرس إشارتها على $[1; 12]$. \nuqta{1.5}
\item عيّن كمية الإنتاج التي تحقق أقصى ربح، واحسب قيمته. \nuqta{1.5}
\item احسب التكلفة الهامشية عند هذا المستوى من الإنتاج وقارنها بسعر البيع. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. عبارة دالة الربح $B(q)$:}
\[
B(q) = R(q) - C(q) = 45q - (q^3 - 12q^2 + 60q + 100) = -q^3 + 12q^2 - 15q - 100 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. المشتقة ودراسة الإشارة:}
\[
B'(q) = -3q^2 + 24q - 15 = -3(q^2 - 8q + 5) \leavevmode\radarnuqta{0.75}
\]
جذور $q^2 - 8q + 5 = 0$: $\Delta' = 16 - 5 = 11$.
$q_1 = 4 - \sqrt{11} \approx 0.68 \notin [1; 12]$.
$q_2 = 4 + \sqrt{11} \approx 4 + 3.317 = 7.32 \in [1; 12]$.
المشتقة موجبة على $[1; 4+\sqrt{11}[$ وسالبة على $]4+\sqrt{11}; 12]$. \leavevmode\radarnuqta{0.75}

\khatwa{3. الإنتاج الأمثل وأقصى ربح:}
يتحقق أقصى ربح عند إنتاج حوالي $q \approx 7.32$ وحدة (أو 7 وحدات عدد صحيح).
قيمة الربح عند $q = 7$:
$B(7) = -(343) + 12(49) - 15(7) - 100 = -343 + 588 - 105 - 100 = 40\text{ دج}$. \leavevmode\radarnuqta{1.5}

\khatwa{4. التكلفة الهامشية وسعر البيع:}
عند نقطة تعظيم الربح: $B'(q) = 0 \implies R'(q) - C'(q) = 0 \implies C_m(q) = P$.
التكلفة الهامشية تساوي تماماً سعر البيع ($45\text{ دج}$)، وهي القاعدة الاقتصادية الأساسية للإنتاج الأمثل في سوق المنافسة التامة. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-gestion",
        "n": 14,
        "points": "05",
        "title": "دراسة متتالية مجاميع وقابلية التقارب",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(S_n)$ المعرفة من أجل كل $n \ge 1$ بـ:
$S_n = \dfrac{1}{1 \times 2} + \dfrac{1}{2 \times 3} + \dots + \dfrac{1}{n(n+1)}$.
\begin{enumerate}
\item تحقق أنه من أجل كل عدد طبيعي $k \ge 1$: $\dfrac{1}{k(k+1)} = \dfrac{1}{k} - \dfrac{1}{k+1}$. \nuqta{1.5}
\item استنتج عبارة مبسطة لـ $S_n$ بدلالة $n$. \nuqta{2}
\item أثبت أن المتتالية $(S_n)$ متزايدة تماماً ومتقاربة، ثم احسب نهايتها $\lim_{n \to +\infty} S_n$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. التحقق من التفكيك:}
\[
\frac{1}{k} - \frac{1}{k+1} = \frac{(k+1) - k}{k(k+1)} = \frac{1}{k(k+1)} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. المجموع التلسكوبي لـ $S_n$:}
\[
S_n = \left(1 - \frac{1}{2}\right) + \left(\frac{1}{2} - \frac{1}{3}\right) + \dots + \left(\frac{1}{n} - \frac{1}{n+1}\right)
\]
باختصار الحدود الوسيطية المتعاكسة:
\[
S_n = 1 - \frac{1}{n+1} = \frac{n}{n+1} \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. الرتابة والنهاية:}
\[
S_{n+1} - S_n = \frac{1}{(n+1)(n+2)} > 0
\]
فالمتتالية متزايدة تماماً على $\N^*$. \leavevmode\radarnuqta{0.75}
النهاية:
\[
\lim_{n \to +\infty} S_n = \lim_{n \to +\infty} \left(1 - \frac{1}{n+1}\right) = 1 - 0 = 1 \leavevmode\radarnuqta{0.75}
\]
المتتالية متقاربة نحو 1.
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-gestion",
        "n": 15,
        "points": "05",
        "title": "مناقشة بيانية أفقية لعدد حلول معادلة وسيطية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال اللوغاريتمية"],
        "tex": r"""نعتبر الدالة $f(x) = x - \ln(x)$ المعرفة على $]0; +\infty[$، وليكن $(C_f)$ منحناها البياني.
\begin{enumerate}
\item احسب نهايات $f$ عند $0$ وعند $+\infty$. \nuqta{1}
\item ادرس اتجاه تغير الدالة $f$ وشكّل جدول تغيراتها. \nuqta{1.5}
\item ناقش بيانياً حسب قيم الوسيط الحقيقي $m$ عدد وإشارة حلول المعادلة: $f(x) = m$. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. النهايات:}
\begin{itemize}
\item $\lim_{x \to 0^+} (x - \ln x) = 0 - (-\infty) = +\infty$. \leavevmode\radarnuqta{0.5}
\item $\lim_{x \to +\infty} x(1 - \frac{\ln x}{x}) = +\infty(1 - 0) = +\infty$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. المشتقة وجدول التغيرات:}
$f'(x) = 1 - \dfrac{1}{x} = \dfrac{x - 1}{x}$.
تنعدم عند $x = 1$. سالبة على $]0; 1[$ وموجبة على $]1; +\infty[$.
الدالة متناقصة على $]0; 1]$ ومتزايدة على $[1; +\infty[$، وتبلغ قيمة حدية صغرى مطلقة $f(1) = 1 - 0 = 1$. \leavevmode\radarnuqta{1.5}

\khatwa{3. المناقشة البيانية لـ $f(x) = m$:}
حلول المعادلة هي فواصل نقط تقاطع المنحنى $(C_f)$ مع المستقيم الأفقي $y = m$:
\begin{itemize}
\item إذا كان $m < 1$: لا يوجد أي حل للمعادلة (المستقيم أسفل المنحنى). \leavevmode\radarnuqta{0.75}
\item إذا كان $m = 1$: حل مضاعف وحيد موجب هو $x = 1$ (ذروة المنحنى). \leavevmode\radarnuqta{0.75}
\item إذا كان $m > 1$: حلان متمايزان موجبان تماماً أحدهما في $]0; 1[$ والآخر في $]1; +\infty[$. \leavevmode\radarnuqta{1.0}
\end{itemize}
\end{solution}"""
    }
]
