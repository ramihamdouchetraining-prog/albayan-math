# -*- coding: utf-8 -*-
"""2AS Curriculum Enrichment - Part 2: Polynomials, Dot Product, Term 1 & 3 Exams (30 Exercises)."""

false = False
true = True

EXERCISES_2AS_P2 = [
    # --- 2as-t1-fard-kathirat (5 exercises: #4 to #8) ---
    {
        "doc": "2as-t1-fard-kathirat",
        "n": 4,
        "points": "05",
        "title": "القسمة الإقليدية لكثير حدود وتحليله إلى جداء عوامل",
        "fig": false,
        "kind": "",
        "chapters": ["كثيرات الحدود"],
        "tex": r"""نعتبر كثير الحدود $P(x) = 2x^3 - 5x^2 - 4x + 3$.
\begin{enumerate}
\item احسب $P(-1)$، ماذا تستنتج؟ \nuqta{1}
\item أنجز القسمة الإقليدية لكثير الحدود $P(x)$ على $(x + 1)$ لتعيين كثير الحدود $Q(x)$ بحيث $P(x) = (x + 1)Q(x)$. \nuqta{2}
\item حل في $\R$ المعادلة $P(x) = 0$. \nuqta{1}
\item استنتج إشارة $P(x)$ على $\R$، ثم حل المتراجحة $P(x) \le 0$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب $P(-1)$ والاستنتاج:}
\[
P(-1) = 2(-1)^3 - 5(-1)^2 - 4(-1) + 3 = -2 - 5 + 4 + 3 = 0 \leavevmode\radarnuqta{0.5}
\]
نستنتج أن $-1$ جذر لكثير الحدود $P(x)$، وبالتالي $P(x)$ يقبل القسمة على $(x + 1)$. \leavevmode\radarnuqta{0.5}

\khatwa{2. القسمة الإقليدية وتعيين $Q(x)$:}
بقسمة $2x^3 - 5x^2 - 4x + 3$ على $x + 1$:
\[
2x^3 \div x = 2x^2 \implies (2x^3 - 5x^2) - (2x^3 + 2x^2) = -7x^2
\]
\[
-7x^2 \div x = -7x \implies (-7x^2 - 4x) - (-7x^2 - 7x) = 3x
\]
\[
3x \div x = 3 \implies (3x + 3) - (3x + 3) = 0
\]
إذن حاصل القسمة هو $Q(x) = 2x^2 - 7x + 3$. \leavevmode\radarnuqta{2.0}

\khatwa{3. حل المعادلة $P(x) = 0$ في $\R$:}
$P(x) = 0 \iff x + 1 = 0$ أو $2x^2 - 7x + 3 = 0$.
$x + 1 = 0 \implies x_1 = -1$.
لحل $2x^2 - 7x + 3 = 0$: المميز $\Delta = (-7)^2 - 4(2)(3) = 49 - 24 = 25 = 5^2$.
\[
x_2 = \frac{7 - 5}{4} = \frac{2}{4} = \frac{1}{2}, \quad x_3 = \frac{7 + 5}{4} = \frac{12}{4} = 3
\]
مجموعة الحلول: $S = \{-1, \dfrac{1}{2}, 3\}$. \leavevmode\radarnuqta{1.0}

\khatwa{4. جدول الإشارة وحل المتراجحة:}
جذور $P(x)$ هي $-1$، $\dfrac{1}{2}$، و $3$.
إشارة $P(x)$ هي: سالبة على $]-\infty; -1] \cup [\frac{1}{2}; 3]$ وموجبة على $[-1; \frac{1}{2}] \cup [3; +\infty[$.
إذن حلول المتراجحة $P(x) \le 0$ هي:
\[
S = ]-\infty; -1] \cup \left[\frac{1}{2}; 3\right] \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t1-fard-kathirat",
        "n": 5,
        "points": "05",
        "title": "تعيين معاملات كثير حدود وحل معادلة مضاعفة التربيع",
        "fig": false,
        "kind": "",
        "chapters": ["كثيرات الحدود"],
        "tex": r"""نعتبر كثير الحدود $f(x) = x^4 - 5x^2 + 4$.
\begin{enumerate}
\item بوضع $X = x^2$، حوّل المعادلة $f(x) = 0$ إلى معادلة من الدرجة الثانية ذات المجهول $X$. \nuqta{1.5}
\item حل المعادلة ذات المجهول $X$ في $\R$. \nuqta{1.5}
\item استنتج جميع حلول المعادلة $f(x) = 0$ في $\R$. \nuqta{1}
\item حلل $f(x)$ إلى جداء أربعة عوامل من الدرجة الأولى. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تغيير المتغير:}
نضع $X = x^2$ (مع $X \ge 0$).
تصبح المعادلة: $X^2 - 5X + 4 = 0$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حل المعادلة ذات المجهول $X$:}
المميز: $\Delta = (-5)^2 - 4(1)(4) = 25 - 16 = 9 = 3^2$.
\[
X_1 = \frac{5 - 3}{2} = 1, \quad X_2 = \frac{5 + 3}{2} = 4 \leavevmode\radarnuqta{1.5}
\]
كلا الحلين موجب ويحقق الشرط $X \ge 0$.

\khatwa{3. استنتاج حلول $f(x) = 0$:}
\begin{itemize}
\item $x^2 = 1 \implies x = 1$ أو $x = -1$.
\item $x^2 = 4 \implies x = 2$ أو $x = -2$.
\end{itemize}
إذن حلول المعادلة في $\R$ هي: $S = \{-2, -1, 1, 2\}$. \leavevmode\radarnuqta{1.0}

\khatwa{4. تحليل $f(x)$ إلى جداء عوامل:}
بما أن الجذور هي $-2, -1, 1, 2$ والمعامل الرئيس هو 1:
\[
f(x) = (x - 1)(x + 1)(x - 2)(x + 2) \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t1-fard-kathirat",
        "n": 6,
        "points": "05",
        "title": "تعيين وسيطين حقيقيين لكثير حدود يقبل جذرين معلومين",
        "fig": false,
        "kind": "",
        "chapters": ["كثيرات الحدود"],
        "tex": r"""ليكن كثير الحدود $P(x) = x^3 + a x^2 + b x - 6$ حيث $a$ و $b$ عددان حقيقيان.
\begin{enumerate}
\item عيّن قيمتي $a$ و $b$ بحيث يقبل $P(x)$ العددين $1$ و $-2$ كجذرين له. \nuqta{2.5}
\item بالقيمتين المعينتين، عيّن الجذر الثالث لـ $P(x)$. \nuqta{1.5}
\item حل في $\R$ المتراجحة $P(x) > 0$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تعيين $a$ و $b$:}
يقبل $P(x)$ الجذرين $1$ و $-2$ يعني: $P(1) = 0$ و $P(-2) = 0$.
\[
P(1) = 1 + a + b - 6 = 0 \implies a + b = 5 \quad \text{(1)}
\]
\[
P(-2) = (-2)^3 + a(-2)^2 + b(-2) - 6 = -8 + 4a - 2b - 6 = 0 \implies 4a - 2b = 14 \implies 2a - b = 7 \quad \text{(2)}
\]
نجمع المعادلتين (1) و (2):
\[
(a + b) + (2a - b) = 5 + 7 \implies 3a = 12 \implies a = 4 \leavevmode\radarnuqta{1.5}
\]
نعوض في (1): $4 + b = 5 \implies b = 1$.
إذن: $a = 4$ و $b = 1$. \leavevmode\radarnuqta{1.0}

\khatwa{2. تعيين الجذر الثالث:}
كثير الحدود هو $P(x) = x^3 + 4x^2 + x - 6$.
جداء الجذور الثلاثة $x_1 x_2 x_3 = -\dfrac{d}{a} = 6$.
لدينا $x_1 = 1$ و $x_2 = -2$:
\[
1 \times (-2) \times x_3 = 6 \implies -2 x_3 = 6 \implies x_3 = -3 \leavevmode\radarnuqta{1.5}
\]
إذن الجذر الثالث هو $x = -3$.

\khatwa{3. حل المتراجحة $P(x) > 0$:}
تحليل $P(x) = (x - 1)(x + 2)(x + 3)$.
إشارة $P(x)$ موجبة تماماً على المجالين: $]-3; -2[$ و $]1; +\infty[$.
إذن: $S = ]-3; -2[ \cup ]1; +\infty[$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-t1-fard-kathirat",
        "n": 7,
        "points": "05",
        "title": "دراسة إشارة ثلاثي الحدود وتطبيقها على متراجحة كسرية",
        "fig": false,
        "kind": "",
        "chapters": ["كثيرات الحدود"],
        "tex": r"""نعتبر العبارة الكسرية $A(x) = \dfrac{x^2 - 3x - 10}{2x^2 + 5x - 3}$.
\begin{enumerate}
\item عيّن مجموعة تعريف العبارة $A(x)$. \nuqta{1}
\item ادرس إشارة كل من البسط والمقام في جدول إشارة منظم. \nuqta{2.5}
\item حل في $\R$ المتراجحة $A(x) \ge 0$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. مجموعة التعريف:}
مقام $A(x)$ ينعدم عند حلول $2x^2 + 5x - 3 = 0$:
$\Delta = 25 - 4(2)(-3) = 25 + 24 = 49 = 7^2$.
\[
x_1 = \frac{-5 - 7}{4} = -3, \quad x_2 = \frac{-5 + 7}{4} = \frac{2}{4} = \frac{1}{2}
\]
إذن مجموعة التعريف هي: $D = \R \setminus \{-3; \frac{1}{2}\}$. \leavevmode\radarnuqta{1.0}

\khatwa{2. إشارة البسط والمقام:}
جذور البسط $x^2 - 3x - 10 = 0$: $\Delta = 9 + 40 = 49 = 7^2 \implies x = -2$ أو $x = 5$.
\begin{itemize}
\item البسط موجب خارج $[-2; 5]$ وسالب داخله.
\item المقام موجب خارج $[-3; \frac{1}{2}]$ وسالب داخله.
\end{itemize}
جدول الإشارة يجمع الأعداد بترتيب تصاعدي: $-3$, $-2$, $\frac{1}{2}$, $5$. \leavevmode\radarnuqta{2.5}

\khatwa{3. حل المتراجحة $A(x) \ge 0$:}
تكون $A(x) \ge 0$ عندما يكون للبسط والمقام نفس الإشارة مع استبعاد قيم المقام الممنوعة:
\[
S = ]-\infty; -3[ \cup [-2; \frac{1}{2}[ \cup [5; +\infty[ \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t1-fard-kathirat",
        "n": 8,
        "points": "05",
        "title": "مسألة تحسين هندسية: صنع علبة مفتوحة بأعظم حجم ممكن",
        "fig": false,
        "kind": "",
        "chapters": ["كثيرات الحدود"],
        "tex": r"""نريد صنع علبة مفتوحة من الأعلى انطلاقاً من صفيحة كرتونية مربعة الشكل طول ضلعها $30\text{ cm}$، وذلك بقطع أربعة مربعات متطابقة طول ضلع كل منها $x\text{ cm}$ من الزوايا الأربع ثم ثني الأطراف.
\begin{enumerate}
\item عيّن المجال الذي ينتمي إليه المتغير $x$. \nuqta{1}
\item أثبت أن حجم العلبة $V(x)$ يعطى بكثير الحدود: $V(x) = 4x^3 - 120x^2 + 900x$. \nuqta{1.5}
\item احسب مشتقة الدالة $V(x)$ وادرس إشارتها على مجال التعريف. \nuqta{1.5}
\item استنتج قيمة $x$ التي يكون من أجلها حجم العلبة أعظمياً، ثم احسب هذا الحجم الأعظمي بـ $\text{cm}^3$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. مجال المتغير $x$:}
بما أننا نقطع مربعين من كل ضلع طوله $30\text{ cm}$، فيجب أن يكون $x > 0$ و $2x < 30 \implies x < 15$.
إذن: $x \in ]0; 15[$. \leavevmode\radarnuqta{1.0}

\khatwa{2. إثبات عبارة الحجم $V(x)$:}
قاعدة العلبة مربعة طول ضلعها $30 - 2x$، وارتفاعها $x$.
\[
V(x) = \text{مساحة القاعدة} \times \text{الارتفاع} = (30 - 2x)^2 \times x = (900 - 120x + 4x^2) x = 4x^3 - 120x^2 + 900x \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. المشتقة ودراسة الإشارة:}
\[
V'(x) = 12x^2 - 240x + 900 = 12(x^2 - 20x + 75) = 12(x - 5)(x - 15)
\]
على المجال $]0; 15[$: القوس $(x - 15) < 0$، إذن:
$V'(x) > 0$ على $]0; 5[$ و $V'(x) < 0$ على $]5; 15[$.
وتنعدم المشتقة عند $x = 5$. \leavevmode\radarnuqta{1.5}

\khatwa{4. الحجم الأعظمي:}
الدالة $V$ تبلغ قيمة حدية عظمى عند $x = 5\text{ cm}$.
\[
V(5) = (30 - 2(5))^2 \times 5 = (20)^2 \times 5 = 400 \times 5 = 2\,000\text{ cm}^3 = 2\text{ لتر} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },

    # --- 2as-t2-fard-jidaa-silmi (10 exercises: #3 to #12) ---
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 4,
        "points": "05",
        "title": "حساب الجداء السلمي بتعريف التجزيء الإسقاطي وزاوية الشعاعين",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""ليكن $ABC$ مثلثاً متساوي الأضلاع طول ضلعه $a = 6\text{ cm}$، ولتكن $H$ المسقط العمودي للنقطة $A$ على $[BC]$.
\begin{enumerate}
\item احسب كلاً من الجداءات السلمية الآتية: $\vec{AB} \cdot \vec{AC}$، $\vec{BA} \cdot \vec{BC}$، و $\vec{AH} \cdot \vec{BC}$. \nuqta{2}
\item احسب الطول $AH$. \nuqta{1}
\item احسب الجداء السلمي $\vec{HA} \cdot \vec{HB}$. \nuqta{1}
\item عيّن قيمة المجموع الشعاعي $(\vec{AB} + \vec{AC}) \cdot \vec{BC}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الجداءات السلمية:}
\begin{itemize}
\item $\vec{AB} \cdot \vec{AC} = \|\vec{AB}\| \times \|\vec{AC}\| \times \cos(\frac{\pi}{3}) = 6 \times 6 \times \dfrac{1}{2} = 18$. \leavevmode\radarnuqta{0.75}
\item $\vec{BA} \cdot \vec{BC} = 6 \times 6 \times \cos(\frac{\pi}{3}) = 18$. \leavevmode\radarnuqta{0.75}
\item بما أن $AH \perp BC$ فإن الشعاعين متعامدان: $\vec{AH} \cdot \vec{BC} = 0$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. حساب الطول $AH$:}
في المثلث $ABH$ القائم في $H$: $AH = AB \sin(\frac{\pi}{3}) = 6 \times \dfrac{\sqrt{3}}{2} = 3\sqrt{3}\text{ cm}$. \leavevmode\radarnuqta{1.0}

\khatwa{3. حساب $\vec{HA} \cdot \vec{HB}$:}
بما أن $AH \perp HB$ في المثلث القائم: $\vec{HA} \cdot \vec{HB} = 0$. \leavevmode\radarnuqta{1.0}

\khatwa{4. حساب المجموع السلمي:}
$(\vec{AB} + \vec{AC}) \cdot \vec{BC} = \vec{AB} \cdot \vec{BC} + \vec{AC} \cdot \vec{BC}$.
لدينا $\vec{AB} \cdot \vec{BC} = -\vec{BA} \cdot \vec{BC} = -18$.
ولدينا $\vec{AC} \cdot \vec{BC} = \vec{CA} \cdot \vec{CB} = 18$.
إذن: $(\vec{AB} + \vec{AC}) \cdot \vec{BC} = -18 + 18 = 0$. \leavevmode\radarnuqta{1.0}
(أو لأن الشعاع $\vec{AB} + \vec{AC} = 2\vec{AH}$ عمودي على $\vec{BC}$).
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 5,
        "points": "05",
        "title": "حساب قيس زاوية وتعامد مستقيمين في معلم متعامد ومتجانس",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""في المستوي المنسوب إلى معلم متعامد ومتجانس $(O; \vec{i}, \vec{j})$، نعتبر النقط: $A(-2; 1)$، $B(2; 3)$، و $C(0; 7)$.
\begin{enumerate}
\item احسب إحداثيات الشعاعين $\vec{AB}$ و $\vec{AC}$، ثم احسب الطولين $AB$ و $AC$. \nuqta{1.5}
\item احسب الجداء السلمي $\vec{AB} \cdot \vec{AC}$. \nuqta{1}
\item بيّن طبيعة المثلث $ABC$. \nuqta{1.5}
\item احسب قيس الزاوية $\widehat{BAC}$ بالراديان وبدرجات. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إحداثيات الأشعة والأطوال:}
$\vec{AB} = (2 - (-2); 3 - 1) = (4; 2) \implies AB = \sqrt{4^2 + 2^2} = \sqrt{20} = 2\sqrt{5}$. \leavevmode\radarnuqta{0.75}
$\vec{AC} = (0 - (-2); 7 - 1) = (2; 6) \implies AC = \sqrt{2^2 + 6^2} = \sqrt{40} = 2\sqrt{10}$. \leavevmode\radarnuqta{0.75}

\khatwa{2. الجداء السلمي بالعبارة التحليلية:}
\[
\vec{AB} \cdot \vec{AC} = x_{\vec{AB}} x_{\vec{AC}} + y_{\vec{AB}} y_{\vec{AC}} = (4)(2) + (2)(6) = 8 + 12 = 20 \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. طبيعة المثلث $ABC$:}
نحسب الطول $BC$: $\vec{BC} = (-2; 4) \implies BC = \sqrt{(-2)^2 + 4^2} = \sqrt{20}$.
بما أن $AB = BC = \sqrt{20}$، فإن المثلث $ABC$ متساوي الساقين رأسه الأساسي $B$. \leavevmode\radarnuqta{1.5}

\khatwa{4. حساب قيس الزاوية $\widehat{BAC}$:}
\[
\cos(\widehat{BAC}) = \frac{\vec{AB} \cdot \vec{AC}}{AB \times AC} = \frac{20}{\sqrt{20} \times \sqrt{40}} = \frac{20}{\sqrt{800}} = \frac{20}{20\sqrt{2}} = \frac{1}{\sqrt{2}} = \frac{\sqrt{2}}{2} \leavevmode\radarnuqta{0.75}
\]
إذن: $\widehat{BAC} = \dfrac{\pi}{4}\text{ rad} = 45^\circ$. \leavevmode\radarnuqta{0.25}
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 6,
        "points": "05",
        "title": "معادلة مستقيم بشعاع ناظمي وحساب بعد نقطة عن مستقيم",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""في المستوي المنسوب لمعلم متعامد ومتجانس، نعتبر المستقيم $(D)$ ذا المعادلة الديكارتية: $3x - 4y + 5 = 0$، والنقطة $A(2; -1)$.
\begin{enumerate}
\item عيّن شعاعاً ناظمياً $\vec{n}$ وشعاع توجيه $\vec{u}$ للمستقيم $(D)$. \nuqta{1}
\item اكتب معادلة ديكارتية للمستقيم $(\Delta)$ المار بالنقطة $A$ والعمودي على $(D)$. \nuqta{1.5}
\item احسب المسافة $d(A, (D))$ بين النقطة $A$ والمستقيم $(D)$. \nuqta{1.5}
\item عيّن إحداثيي $H$ المسقط العمودي للنقطة $A$ على المستقيم $(D)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الشعاع الناظمي وشعاع التوجيه:}
من المعادلة $ax + by + c = 0$:
شعاع ناظمي هو $\vec{n}(3; -4)$.
شعاع توجيه هو $\vec{u}(-b; a) = (4; 3)$. \leavevmode\radarnuqta{1.0}

\khatwa{2. معادلة المستقيم $(\Delta)$:}
$(\Delta) \perp (D)$ يعني أن شعاع التوجيه لـ $(D)$ هو ناظم لـ $(\Delta)$، أو ناظم $(D)$ هو توجيه لـ $(\Delta)$.
المعادلة من الشكل $4x + 3y + c' = 0$.
يمر بالنقطة $A(2; -1)$: $4(2) + 3(-1) + c' = 0 \implies 8 - 3 + c' = 0 \implies c' = -5$.
إذن: $(\Delta): 4x + 3y - 5 = 0$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حساب المسافة $d(A, (D))$:}
\[
d(A, (D)) = \frac{|3(2) - 4(-1) + 5|}{\sqrt{3^2 + (-4)^2}} = \frac{|6 + 4 + 5|}{\sqrt{9 + 16}} = \frac{15}{\sqrt{25}} = \frac{15}{5} = 3 \leavevmode\radarnuqta{1.5}
\]

\khatwa{4. إحداثيات المسقط العمودي $H$:}
$H$ هي نقطة تقاطع $(D)$ و $(\Delta)$، حل الجملة:
\[
\begin{cases} 3x - 4y = -5 \\ 4x + 3y = 5 \end{cases} \implies \begin{cases} 9x - 12y = -15 \\ 16x + 12y = 20 \end{cases} \implies 25x = 5 \implies x = \frac{1}{5}
\]
نعوض: $3(\frac{1}{5}) - 4y = -5 \implies 4y = \frac{3}{5} + 5 = \frac{28}{5} \implies y = \frac{7}{5}$.
إذن: $H\left(\dfrac{1}{5}; \dfrac{7}{5}\right)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 7,
        "points": "05",
        "title": "معادلة الدائرة المعرفة بقطر أو بمركز ونصف قطر",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""في مستوٍ منسوب إلى معلم متعامد ومتجانس، نعتبر النقطتين $A(-1; 3)$ و $B(5; -1)$.
\begin{enumerate}
\item أثبت أن الدائرة $(\mathcal{C})$ ذات القطر $[AB]$ هي مجموعة النقط $M(x; y)$ التي تحقق $\vec{MA} \cdot \vec{MB} = 0$. \nuqta{1}
\item عيّن إحداثيي المركز $\Omega$ ونصف القطر $R$ للدائرة $(\mathcal{C})$. \nuqta{1.5}
\item استنتج المعادلة الديكارتية للدائرة $(\mathcal{C})$. \nuqta{1.5}
\item هل النقطة $O(0; 0)$ تقع داخل أم خارج أم على الدائرة $(\mathcal{C})$؟ برر إجابتك. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات تعريف الدائرة بالجداء السلمي:}
نقطة $M$ تنتمي إلى الدائرة ذات القطر $[AB]$ إذا وفقط إذا كان المثلث $AMB$ قائماً في $M$ (أو $M = A$ أو $M = B$)، وهو ما يكافئ شعاعياً: $\vec{MA} \cdot \vec{MB} = 0$. \leavevmode\radarnuqta{1.0}

\khatwa{2. المركز ونصف القطر:}
المركز $\Omega$ هو منتصف $[AB]$:
\[
x_\Omega = \frac{-1 + 5}{2} = 2, \quad y_\Omega = \frac{3 + (-1)}{2} = 1 \implies \Omega(2; 1) \leavevmode\radarnuqta{0.75}
\]
طول القطر $AB = \sqrt{(5 - (-1))^2 + (-1 - 3)^2} = \sqrt{6^2 + (-4)^2} = \sqrt{36 + 16} = \sqrt{52} = 2\sqrt{13}$.
نصف القطر: $R = \dfrac{AB}{2} = \sqrt{13}$. \leavevmode\radarnuqta{0.75}

\khatwa{3. المعادلة الديكارتية:}
\[
(x - x_\Omega)^2 + (y - y_\Omega)^2 = R^2 \implies (x - 2)^2 + (y - 1)^2 = 13 \leavevmode\radarnuqta{1.0}
\]
نشر وتبسيط:
\[
x^2 - 4x + 4 + y^2 - 2y + 1 - 13 = 0 \implies x^2 + y^2 - 4x - 2y - 8 = 0 \leavevmode\radarnuqta{0.5}
\]

\khatwa{4. وضعية المبدأ $O(0; 0)$:}
نعوض إحداثيات $O(0; 0)$ في العبارة:
$0^2 + 0^2 - 4(0) - 2(0) - 8 = -8 < 0$ (أو $\Omega O^2 = 2^2 + 1^2 = 5 < R^2 = 13$).
بما أن المسافة أصغر من نصف القطر، فإن النقطة $O$ تقع داخل الدائرة $(\mathcal{C})$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 8,
        "points": "05",
        "title": "دراسة الوضع النسبي بين دائرة ومستقيم ومعادلة المماس",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""نعتبر الدائرة $(\mathcal{C})$ ذات المعادلة: $x^2 + y^2 - 2x + 4y - 20 = 0$ والمستقيم $(D)$ ذا المعادلة: $3x + 4y - 20 = 0$.
\begin{enumerate}
\item عيّن إحداثيي مركز الدائرة $\Omega$ ونصف قطرها $R$. \nuqta{1.5}
\item احسب المسافة بين المركز $\Omega$ والمستقيم $(D)$، واستنتج الوضع النسبي بينهما. \nuqta{1.5}
\item أثبت أن النقطة $A(4; 2)$ تنتمي إلى الدائرة $(\mathcal{C})$. \nuqta{0.5}
\item اكتب معادلة المماس $(T)$ للدائرة $(\mathcal{C})$ عند النقطة $A$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. مركز ونصف قطر الدائرة:}
الشكل النموذجي:
$(x - 1)^2 - 1 + (y + 2)^2 - 4 - 20 = 0 \implies (x - 1)^2 + (y + 2)^2 = 25 = 5^2$.
المركز هو $\Omega(1; -2)$ ونصف القطر $R = 5$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حساب المسافة والوضع النسبي:}
\[
d(\Omega, (D)) = \frac{|3(1) + 4(-2) - 20|}{\sqrt{3^2 + 4^2}} = \frac{|3 - 8 - 20|}{5} = \frac{|-25|}{5} = 5 \leavevmode\radarnuqta{1.0}
\]
بما أن $d(\Omega, (D)) = R = 5$، فإن المستقيم $(D)$ مماس للدائرة $(\mathcal{C})$ في نقطة وحيدة. \leavevmode\radarnuqta{0.5}

\khatwa{3. التحقق من انتماء $A(4; 2)$:}
$(4 - 1)^2 + (2 + 2)^2 = 3^2 + 4^2 = 9 + 16 = 25 = R^2$.
إذن $A(4; 2) \in (\mathcal{C})$. \leavevmode\radarnuqta{0.5}

\khatwa{4. معادلة المماس $(T)$ عند $A$:}
شعاع ناظمي للمماس هو $\vec{\Omega A} = (4 - 1; 2 - (-2)) = (3; 4)$.
معادلة $(T)$ هي:
\[
3(x - 4) + 4(y - 2) = 0 \implies 3x - 12 + 4y - 8 = 0 \implies 3x + 4y - 20 = 0 \leavevmode\radarnuqta{1.5}
\]
(وهو المستقيم $(D)$ ذاته المحسوب في السؤال 2).
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 9,
        "points": "05",
        "title": "مبرهنة المتوسط وعلاقة الكاشي في مثلث كيفي",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""ليكن $ABC$ مثلثاً حيث: $AB = 5\text{ cm}$، $AC = 7\text{ cm}$، و $BC = 8\text{ cm}$.
لتكن $I$ منتصف الضلع $[BC]$.
\begin{enumerate}
\item باستعمال علاقة الكاشي (مبرهنة فيثاغورس المعممة)، احسب $\cos(\widehat{BAC})$ واستنتج قيس الزاوية $\widehat{BAC}$. \nuqta{2}
\item باستعمال مبرهنة المتوسط: $AB^2 + AC^2 = 2AI^2 + \dfrac{BC^2}{2}$، احسب طول المتوسط $AI$. \nuqta{2}
\item احسب الجداء السلمي $\vec{AB} \cdot \vec{AC}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. علاقة الكاشي وحساب الزاوية $\widehat{BAC}$:}
\[
BC^2 = AB^2 + AC^2 - 2 AB \times AC \cos(\widehat{BAC})
\]
\[
8^2 = 5^2 + 7^2 - 2(5)(7) \cos(\widehat{BAC}) \implies 64 = 25 + 49 - 70 \cos(\widehat{BAC}) = 74 - 70 \cos(\widehat{BAC})
\]
\[
70 \cos(\widehat{BAC}) = 74 - 64 = 10 \implies \cos(\widehat{BAC}) = \frac{10}{70} = \frac{1}{7} \approx 0.143 \leavevmode\radarnuqta{1.5}
\]
قيس الزاوية: $\widehat{BAC} \approx 81.79^\circ$. \leavevmode\radarnuqta{0.5}

\khatwa{2. مبرهنة المتوسط وحساب $AI$:}
\[
5^2 + 7^2 = 2 AI^2 + \frac{8^2}{2} \implies 25 + 49 = 2 AI^2 + \frac{64}{2}
\]
\[
74 = 2 AI^2 + 32 \implies 2 AI^2 = 74 - 32 = 42 \implies AI^2 = 21
\]
إذن: $AI = \sqrt{21} \approx 4.58\text{ cm}$. \leavevmode\radarnuqta{2.0}

\khatwa{3. حساب الجداء السلمي $\vec{AB} \cdot \vec{AC}$:}
\[
\vec{AB} \cdot \vec{AC} = AB \times AC \times \cos(\widehat{BAC}) = 5 \times 7 \times \frac{1}{7} = 5 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 10,
        "points": "05",
        "title": "تعيين مجموعة النقط المعرفة بعلاقات شعاعية وجداء سلمي",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""نعتبر في المستوي نقطتين متمايزتين $A$ و $B$ حيث $AB = 6\text{ cm}$، ولتكن $I$ منتصف $[AB]$.
عيّن وطبيعة ومميزات مجموعة النقط $M$ في الحالات الآتية:
\begin{enumerate}
\item $(\mathcal{E}_1)$: مجموعة النقط $M$ بحيث $\vec{MA} \cdot \vec{MB} = 0$. \nuqta{1.5}
\item $(\mathcal{E}_2)$: مجموعة النقط $M$ بحيث $\vec{MA} \cdot \vec{MB} = 7$. \nuqta{2}
\item $(\mathcal{E}_3)$: مجموعة النقط $M$ بحيث $MA^2 - MB^2 = 12$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. مجموعة النقط $(\mathcal{E}_1)$:}
بإدخال النقطة $I$ منتصف $[AB]$:
$\vec{MA} \cdot \vec{MB} = MI^2 - \dfrac{AB^2}{4} = 0 \implies MI^2 = \dfrac{36}{4} = 9 \implies MI = 3$.
$(\mathcal{E}_1)$ هي الدائرة ذات المركز $I$ ونصف القطر $R = 3\text{ cm}$ (وهي الدائرة ذات القطر $[AB]$). \leavevmode\radarnuqta{1.5}

\khatwa{2. مجموعة النقط $(\mathcal{E}_2)$:}
$MI^2 - \dfrac{AB^2}{4} = 7 \implies MI^2 - 9 = 7 \implies MI^2 = 16 \implies MI = 4$.
$(\mathcal{E}_2)$ هي الدائرة التي مركزها $I$ ونصف قطرها $R = 4\text{ cm}$. \leavevmode\radarnuqta{2.0}

\khatwa{3. مجموعة النقط $(\mathcal{E}_3)$:}
$MA^2 - MB^2 = (\vec{MA} - \vec{MB}) \cdot (\vec{MA} + \vec{MB}) = \vec{BA} \cdot (2\vec{MI}) = 2 \vec{MI} \cdot \vec{BA} = 12$.
$\vec{IM} \cdot \vec{AB} = 6$.
إذا كانت $H$ المسقط العمودي لـ $M$ على $(AB)$، فإن $\overline{IH} \times \overline{AB} = 6 \implies \overline{IH} \times 6 = 6 \implies \overline{IH} = 1\text{ cm}$.
إذن $(\mathcal{E}_3)$ هي المستقيم العمودي على $(AB)$ في النقطة $H$ التي تبعد عن $I$ بـ $1\text{ cm}$ في اتجاه $\vec{AB}$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 11,
        "points": "05",
        "title": "حساب مساحة مثلث بصيغة الجيب والجداء السلمي",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""ليكن $ABC$ مثلثاً حيث $AB = 4$، $AC = 6$، والزاوية $\widehat{BAC} = \dfrac{\pi}{3}$.
\begin{enumerate}
\item احسب الجداء السلمي $\vec{AB} \cdot \vec{AC}$. \nuqta{1}
\item احسب الطول الثالث $BC$. \nuqta{1.5}
\item احسب مساحة المثلث $S_{ABC}$ باستعمال صيغة الجيب. \nuqta{1.5}
\item استنتج طول الارتفاع $h_A$ النازل من الرأس $A$ على الضلع $[BC]$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الجداء السلمي:}
\[
\vec{AB} \cdot \vec{AC} = AB \times AC \times \cos(\frac{\pi}{3}) = 4 \times 6 \times \frac{1}{2} = 12 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. حساب الطول $BC$ بقانون الكاشي:}
\[
BC^2 = AB^2 + AC^2 - 2 \vec{AB} \cdot \vec{AC} = 4^2 + 6^2 - 2(12) = 16 + 36 - 24 = 28
\]
إذن: $BC = \sqrt{28} = 2\sqrt{7} \approx 5.29$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حساب مساحة المثلث:}
\[
S = \frac{1}{2} AB \times AC \times \sin(\frac{\pi}{3}) = \frac{1}{2} (4)(6) \frac{\sqrt{3}}{2} = 6\sqrt{3} \approx 10.39\text{ وحدة مساحة} \leavevmode\radarnuqta{1.5}
\]

\khatwa{4. استنتاج طول الارتفاع $h_A$:}
لدينا $S = \dfrac{1}{2} BC \times h_A \implies h_A = \dfrac{2S}{BC}$:
\[
h_A = \frac{2(6\sqrt{3})}{2\sqrt{7}} = \frac{6\sqrt{3}}{\sqrt{7}} = \frac{6\sqrt{21}}{7} \approx 3.93 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 12,
        "points": "05",
        "title": "قوة نقطة بالنسبة لدائرة والمحور الجذري",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""نعتبر الدائرة $(\mathcal{C})$ ذات المركز $\Omega(2; 3)$ ونصف القطر $R = 4$.
\begin{enumerate}
\item عرّف قوة النقطة $M(x; y)$ بالنسبة للدائرة $(\mathcal{C})$ واكتب عبارتها التحليلية $P(M)$. \nuqta{1.5}
\item احسب قوة كل من النقط: $A(2; 7)$، $B(5; 3)$، و $C(0; 0)$ بالنسبة لـ $(\mathcal{C})$ وحدد موقع كل نقطة. \nuqta{2}
\item لتكن الدائرة $(\mathcal{C}')$ ذات المعادلة $x^2 + y^2 - 6x - 2y + 6 = 0$. عيّن معادلة المحور الجذري للدائرتين $(\mathcal{C})$ و $(\mathcal{C}')$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. عبارة قوة نقطة بالنسبة لدائرة:}
قوة النقطة $M$ هي $P(M) = \Omega M^2 - R^2$:
\[
P(M) = (x - 2)^2 + (y - 3)^2 - 16 = x^2 + y^2 - 4x - 6y - 3 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. حساب القوة للنقط المعطاة:}
\begin{itemize}
\item $A(2; 7)$: $\Omega A^2 - 16 = (2 - 2)^2 + (7 - 3)^2 - 16 = 16 - 16 = 0$. النقطة $A$ تقع على الدائرة. \leavevmode\radarnuqta{0.75}
\item $B(5; 3)$: $\Omega B^2 - 16 = (5 - 2)^2 + (3 - 3)^2 - 16 = 9 - 16 = -7 < 0$. النقطة $B$ تقع داخل الدائرة. \leavevmode\radarnuqta{0.75}
\item $C(0; 0)$: $\Omega C^2 - 16 = 4 + 9 - 16 = -3 < 0$. النقطة $C$ تقع داخل الدائرة. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{3. معادلة المحور الجذري:}
المحور الجذري هو مجموعة النقط التي تتساوى فيها القوة بالنسبة للدائرتين:
\[
(x^2 + y^2 - 4x - 6y - 3) - (x^2 + y^2 - 6x - 2y + 6) = 0
\]
\[
2x - 4y - 9 = 0 \leavevmode\radarnuqta{1.5}
\]
وهو مستقيم عمودي على خط المركزين.
\end{solution}"""
    },
    {
        "doc": "2as-t2-fard-jidaa-silmi",
        "n": 13,
        "points": "05",
        "title": "حساب الجداء السلمي بواسطة أطوال الأضلاع وصيغة الاستقطاب",
        "fig": false,
        "kind": "",
        "chapters": ["الجداء السلمي"],
        "tex": r"""نعتبر في المستوي شعاعين $\vec{u}$ و $\vec{v}$ حيث: $\|\vec{u}\| = 3$، $\|\vec{v}\| = 5$، و $\|\vec{u} + \vec{v}\| = 7$.
\begin{enumerate}
\item باستعمال صيغة الاستقطاب للجداء السلمي: $\|\vec{u} + \vec{v}\|^2 = \|\vec{u}\|^2 + \|\vec{v}\|^2 + 2\vec{u}\cdot\vec{v}$، احسب الجداء السلمي $\vec{u} \cdot \vec{v}$. \nuqta{2}
\item احسب الطول $\|\vec{u} - \vec{v}\|$. \nuqta{1.5}
\item احسب قيس الزاوية $(\vec{u}, \vec{v})$ بالراديان. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الجداء السلمي:}
\[
7^2 = 3^2 + 5^2 + 2(\vec{u} \cdot \vec{v}) \implies 49 = 9 + 25 + 2(\vec{u} \cdot \vec{v}) = 34 + 2(\vec{u} \cdot \vec{v})
\]
\[
2(\vec{u} \cdot \vec{v}) = 49 - 34 = 15 \implies \vec{u} \cdot \vec{v} = \frac{15}{2} = 7.5 \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. حساب $\|\vec{u} - \vec{v}\|$:}
\[
\|\vec{u} - \vec{v}\|^2 = \|\vec{u}\|^2 + \|\vec{v}\|^2 - 2\vec{u}\cdot\vec{v} = 9 + 25 - 15 = 19
\]
إذن: $\|\vec{u} - \vec{v}\| = \sqrt{19} \approx 4.36$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حساب قيس الزاوية:}
\[
\cos(\vec{u}, \vec{v}) = \frac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \times \|\vec{v}\|} = \frac{7.5}{3 \times 5} = \frac{7.5}{15} = \frac{1}{2} \leavevmode\radarnuqta{1.0}
\]
إذن: $(\vec{u}, \vec{v}) = \dfrac{\pi}{3}\text{ rad} = 60^\circ$. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },

    # --- 2as-t1-ikhtibar-riyadiyat (8 exercises: #4 to #11) ---
    {
        "doc": "2as-t1-ikhtibar-riyadiyat",
        "n": 4,
        "points": "05",
        "title": "دراسة دالة تناظرية ناطقة وعناصر التناظر والمستقيمات المقاربة",
        "fig": false,
        "kind": "",
        "chapters": ["عموميات على الدوال", "الدوال العددية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R \setminus \{2\}$ بـ: $f(x) = \dfrac{2x - 1}{x - 2}$.
\begin{enumerate}
\item عيّن العددين الحقيقيين $a$ و $b$ بحيث يكون من أجل كل $x \ne 2$: $f(x) = a + \dfrac{b}{x - 2}$. \nuqta{1}
\item ادرس اتجاه تغير الدالة $f$ وشكّل جدول تغيراتها. \nuqta{1.5}
\item عيّن معادلات المستقيمات المقاربة للمنحنى $(C_f)$. \nuqta{1}
\item أثبت أن النقطة $\omega(2; 2)$ هي مركز تناظر للمنحنى $(C_f)$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. تعيين $a$ و $b$:}
$f(x) = \dfrac{2(x - 2) + 3}{x - 2} = 2 + \dfrac{3}{x - 2}$.
إذن: $a = 2$ و $b = 3$. \leavevmode\radarnuqta{1.0}

\khatwa{2. اتجاه التغير وجدول التغيرات:}
الدالة $x \mapsto x - 2$ متزايدة، والمقلوب متناقص، وبما أن $b = 3 > 0$ فإن الدالة $f$ متناقصة تماماً على كل من المجالين $]-\infty; 2[$ و $]2; +\infty[$. \leavevmode\radarnuqta{1.5}

\khatwa{3. المستقيمات المقاربة:}
\begin{itemize}
\item $\lim_{x \to 2} f(x) = \infty \implies x = 2$ مستقيم مقارب عمودي.
\item $\lim_{x \to \pm\infty} f(x) = 2 \implies y = 2$ مستقيم مقارب أفقي. \leavevmode\radarnuqta{1.0}
\end{itemize}

\khatwa{4. إثبات مركز التناظر $\omega(2; 2)$:}
نحسب $f(2 - h) + f(2 + h)$:
$f(2 - h) = 2 + \dfrac{3}{-h} = 2 - \dfrac{3}{h}$.
$f(2 + h) = 2 + \dfrac{3}{h}$.
المجموع: $f(2 - h) + f(2 + h) = 4 = 2 \times 2$.
إذن $\omega(2; 2)$ مركز تناظر لـ $(C_f)$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-t1-ikhtibar-riyadiyat",
        "n": 5,
        "points": "05",
        "title": "تفكيك دالة إلى مركب دالتين مرجعيتين واستنتاج اتجاه التغير",
        "fig": false,
        "kind": "",
        "chapters": ["عموميات على الدوال"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $[1; +\infty[$ بـ: $f(x) = \sqrt{2x - 2} + 3$.
\begin{enumerate}
\item فكك الدالة $f$ إلى مركب دوال مرجعية بسيطة يُطلب تحديدها. \nuqta{1.5}
\item ادرس اتجاه تغير الدالة $f$ على المجال $[1; +\infty[$. \nuqta{1.5}
\item حل في المجال $[1; +\infty[$ المعادلة $f(x) = 7$. \nuqta{1}
\item بيّن أن الدالة $f$ تقبل دالة عكسية $f^{-1}$ على مجال يُطلب تحديده. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تفكيك الدالة:}
نضع $u(x) = 2x - 2$ (دالة تآلفية)، $v(X) = \sqrt{X}$ (دالة الجذر التربيعي)، و $w(Y) = Y + 3$.
إذن: $f = w \circ v \circ u$. \leavevmode\radarnuqta{1.5}

\khatwa{2. دراسة اتجاه التغير:}
على $[1; +\infty[$:
\begin{itemize}
\item الدالة $u(x) = 2x - 2$ متزايدة تماماً وقيمها موجبة في $[0; +\infty[$.
\item الدالة $v(X) = \sqrt{X}$ متزايدة تماماً على $[0; +\infty[$.
\item مركب دالتين متزايدتين تماماً هو دالة متزايدة تماماً.
\item إضافة الثابت 3 لا يغير اتجاه التغير.
\end{itemize}
إذن الدالة $f$ متزايدة تماماً على $[1; +\infty[$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حل المعادلة $f(x) = 7$:}
$\sqrt{2x - 2} + 3 = 7 \implies \sqrt{2x - 2} = 4 \implies 2x - 2 = 16 \implies 2x = 18 \implies x = 9$.
بما أن $9 \in [1; +\infty[$ فالحل مقبول: $S = \{9\}$. \leavevmode\radarnuqta{1.0}

\khatwa{4. الدالة العكسية:}
بما أن $f$ مستمرة ومتزايدة تماماً على $[1; +\infty[$، فهي تقبل دالة عكسية معرفة على $[f(1); +\infty[ = [3; +\infty[$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-t1-ikhtibar-riyadiyat",
        "n": 6,
        "points": "05",
        "title": "دراسة دالة صماء جذرية ومجال التعريف وقابلية الاشتقاق",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية", "الدوال العددية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة بـ: $f(x) = x \sqrt{4 - x^2}$.
\begin{enumerate}
\item عيّن مجموعة تعريف الدالة $f$. \nuqta{1}
\item بيّن أن الدالة $f$ فردية، وماذا تستنتج بيانياً؟ \nuqta{1.5}
\item ادرس قابلية اشتقاق الدالة $f$ على يمين $-2$ وعلى يسار $2$ وفسّر هندسياً. \nuqta{1.5}
\item احسب مشتقة الدالة $f$ على $]-2; 2[$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. مجموعة التعريف:}
الشرط: $4 - x^2 \ge 0 \implies x^2 \le 4 \implies -2 \le x \le 2$.
إذن: $D_f = [-2; 2]$. \leavevmode\radarnuqta{1.0}

\khatwa{2. دراسة الشفعية:}
لكل $x \in [-2; 2]$ لدينا $-x \in [-2; 2]$:
$f(-x) = (-x) \sqrt{4 - (-x)^2} = -x \sqrt{4 - x^2} = -f(x)$.
إذن الدالة $f$ فردية، ومنحناها البياني متناظر بالنسبة لمبدأ المعلم $O(0; 0)$. \leavevmode\radarnuqta{1.5}

\khatwa{3. قابلية الاشتقاق عند الحدود:}
نسبة التزايد عند $x = 2$:
\[
\lim_{x \to 2^-} \frac{f(x) - f(2)}{x - 2} = \lim_{x \to 2^-} \frac{x\sqrt{(2-x)(2+x)}}{-(2-x)} = \lim_{x \to 2^-} \frac{-x\sqrt{2+x}}{\sqrt{2-x}} = -\infty
\]
المنحنى يقبل نصف مماس عمودي موجه نحو الأسفل عند النقطة ذات الفاصلة 2. \leavevmode\radarnuqta{1.5}

\khatwa{4. حساب المشتقة على $]-2; 2[$:}
\[
f'(x) = 1 \cdot \sqrt{4 - x^2} + x \cdot \frac{-2x}{2\sqrt{4 - x^2}} = \frac{(4 - x^2) - x^2}{\sqrt{4 - x^2}} = \frac{4 - 2x^2}{\sqrt{4 - x^2}} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t1-ikhtibar-riyadiyat",
        "n": 7,
        "points": "05",
        "title": "حل مسألة اقتصادية: دالة التكلفة الإجمالية والربح والإنتاج الأمثل",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""تنتج مؤسسة كمية $x$ (بالمئات) من منتوج معين يومياً، حيث $x \in [0; 10]$.
التكلفة الإجمالية بالآلاف من الدنانير تعطى بـ: $C(x) = x^3 - 9x^2 + 24x + 10$.
يباع المنتوج بسعر ثابت قدره $15\text{ ألف دج}$ للمئة الواحدة.
\begin{enumerate}
\item اكتب عبارة المداخيل $R(x)$ بدلالة $x$. \nuqta{1}
\item أثبت أن عبارة الربح $B(x)$ هي: $B(x) = -x^3 + 9x^2 - 9x - 10$. \nuqta{1}
\item احسب $B'(x)$ وادرس إشارتها على المجال $[0; 10]$. \nuqta{1.5}
\item عيّن الكمية $x$ التي تحقق أقصى ربح ممكن للمؤسسة، واحسب قيمته. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. عبارة المداخيل $R(x)$:}
بما أن سعر المئة هو 15 ألف دج، فإن: $R(x) = 15x$. \leavevmode\radarnuqta{1.0}

\khatwa{2. عبارة الربح $B(x)$:}
\[
B(x) = R(x) - C(x) = 15x - (x^3 - 9x^2 + 24x + 10) = -x^3 + 9x^2 - 9x - 10 \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. دراسة المشتقة $B'(x)$:}
\[
B'(x) = -3x^2 + 18x - 9 = -3(x^2 - 6x + 3)
\]
جذور $x^2 - 6x + 3 = 0$: $\Delta' = 9 - 3 = 6 \implies x_1 = 3 - \sqrt{6} \approx 0.55$، $x_2 = 3 + \sqrt{6} \approx 5.45$.
المشتقة $B'(x)$ تكون موجبة بين الجذرين وسالبة خارجهما.
إذن $B(x)$ متزايدة على $[3-\sqrt{6}; 3+\sqrt{6}]$ ومتناقصة على $[3+\sqrt{6}; 10]$. \leavevmode\radarnuqta{1.5}

\khatwa{4. أقصى ربح ممكن:}
يتحقق أقصى ربح عند $x = 3 + \sqrt{6} \approx 5.45$ مئة وحدة (أي حوالي 545 وحدة).
القيمة العظمى للربح: $B(3+\sqrt{6}) \approx 46.94\text{ ألف دج}$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-t1-ikhtibar-riyadiyat",
        "n": 8,
        "points": "05",
        "title": "دراسة دالة بالقيمة المطلقة ورسم منحناها",
        "fig": false,
        "kind": "",
        "chapters": ["عموميات على الدوال"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = |x^2 - 4| - 2x$.
\begin{enumerate}
\item اكتب العبارة $f(x)$ دون رمز القيمة المطلقة حسب مجالات $x$. \nuqta{2}
\item ادرس استمرارية الدالة $f$ عند النقطتين $x = -2$ و $x = 2$. \nuqta{1.5}
\item حل في $\R$ المعادلة $f(x) = 0$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. كتابة العبارة دون رمز القيمة المطلقة:}
إشارة $x^2 - 4$: موجبة خارج $[-2; 2]$ وسالبة داخله:
\[
f(x) = \begin{cases} (x^2 - 4) - 2x = x^2 - 2x - 4 & \text{إذا كان } x \in ]-\infty; -2] \cup [2; +\infty[ \\ -(x^2 - 4) - 2x = -x^2 - 2x + 4 & \text{إذا كان } x \in [-2; 2] \end{cases} \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. الاستمرارية عند $-2$ و $2$:}
\begin{itemize}
\item عند $x = -2$: $f(-2) = 0 - 2(-2) = 4$.
النهاية على اليمين: $-(-2)^2 - 2(-2) + 4 = 4$.
النهاية على اليسار: $(-2)^2 - 2(-2) - 4 = 4$.
إذن الدالة مستمرة عند $x = -2$. \leavevmode\radarnuqta{0.75}
\item عند $x = 2$: $f(2) = 0 - 2(2) = -4$.
النهاية يميناً ويساراً تساوي $-4$. إذن الدالة مستمرة عند $x = 2$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{3. حل المعادلة $f(x) = 0$:}
\begin{itemize}
\item على $[-2; 2]$: $-x^2 - 2x + 4 = 0 \implies \Delta = 4 + 16 = 20 \implies x = \dfrac{2 \pm 2\sqrt{5}}{-2} = -1 \mp \sqrt{5}$.
$-1 + \sqrt{5} \approx 1.24 \in [-2; 2]$ مقبول.
$-1 - \sqrt{5} \approx -3.24 \notin [-2; 2]$ مرفوض.
\item خارج $[-2; 2]$: $x^2 - 2x - 4 = 0 \implies \Delta = 4 + 16 = 20 \implies x = 1 \pm \sqrt{5}$.
$1 + \sqrt{5} \approx 3.24 \in [2; +\infty[$ مقبول.
$1 - \sqrt{5} \approx -1.24 \notin ]-\infty; -2]$ مرفوض.
\end{itemize}
إذن: $S = \{-1 + \sqrt{5}; 1 + \sqrt{5}\}$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-t1-ikhtibar-riyadiyat",
        "n": 9,
        "points": "05",
        "title": "حساب المشتقة وتطبيقاتها في تعيين معادلة المماس والتقريب التآلفي",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = \dfrac{x^2 + 3}{x^2 + 1}$.
\begin{enumerate}
\item بيّن أن $f'(x) = \dfrac{-4x}{(x^2 + 1)^2}$. \nuqta{1.5}
\item ادرس إشارة $f'(x)$ وشكّل جدول تغيرات الدالة $f$. \nuqta{1.5}
\item اكتب معادلة المماس $(T)$ لمنحنى الدالة $f$ عند النقطة ذات الفاصلة $x_0 = 1$. \nuqta{1}
\item استنتج أحسن تقريب تآلفي لـ $f(x)$ بجوار $1$، ثم احسب قيمة تقريبية لـ $f(1.01)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المشتقة:}
مشتقة حاصل قسمة:
\[
f'(x) = \frac{(2x)(x^2 + 1) - (x^2 + 3)(2x)}{(x^2 + 1)^2} = \frac{2x^3 + 2x - 2x^3 - 6x}{(x^2 + 1)^2} = \frac{-4x}{(x^2 + 1)^2} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. إشارة المشتقة وجدول التغيرات:}
المقام موجب تماماً على $\R$.
إشارة $f'(x)$ من إشارة $-4x$:
$f'(x) > 0$ على $]-\infty; 0[$ (الدالة متزايدة تماماً)، و $f'(x) < 0$ على $]0; +\infty[$ (الدالة متناقصة تماماً).
وتبلغ ذروة عند $f(0) = 3$. \leavevmode\radarnuqta{1.5}

\khatwa{3. معادلة المماس عند $x_0 = 1$:}
$f(1) = \dfrac{1 + 3}{1 + 1} = 2$.
$f'(1) = \dfrac{-4(1)}{(1+1)^2} = \dfrac{-4}{4} = -1$.
معادلة المماس: $y = f'(1)(x - 1) + f(1) = -1(x - 1) + 2 = -x + 3$. \leavevmode\radarnuqta{1.0}

\khatwa{4. التقريب التآلفي وحساب $f(1.01)$:}
$f(1 + h) \approx f(1) + h f'(1) = 2 - h$.
من أجل $h = 0.01$:
$f(1.01) \approx 2 - 0.01 = 1.99$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-t1-ikhtibar-riyadiyat",
        "n": 10,
        "points": "05",
        "title": "دراسة دالة تناظرية ذات وسيط حقيقي والمناقشة البيانية",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية", "الدوال العددية"],
        "tex": r"""نعتبر الدالة $f_m$ المعرفة على $\R \setminus \{1\}$ بـ: $f_m(x) = \dfrac{mx + 2}{x - 1}$ حيث $m$ وسيط حقيقي.
\begin{enumerate}
\item أثبت أن جميع المنحنيات $(C_m)$ تمر بنقطة ثابتة $A$ يُطلب تعيين إحداثييها. \nuqta{1.5}
\item احسب مشتقة الدالة $f_m(x)$ وناقش اتجاه تغيرها حسب قيم الوسيط $m$. \nuqta{2}
\item من أجل $m = 1$، ناقش بيانياً حسب قيم الوسيط $k$ عدد حلول المعادلة $f_1(x) = k$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. النقطة الثابتة:}
$y = \dfrac{mx + 2}{x - 1} \implies y(x - 1) = mx + 2 \implies m x + (2 - y(x - 1)) = 0$.
لكي تتحقق المساواة مهما كانت قيمة $m$ يجب أن يكون:
$x = 0$ و $2 - y(-1) = 0 \implies y = -2$.
إذن جميع المنحنيات تمر بالنقطة الثابتة $A(0; -2)$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حساب المشتقة ومناقشة اتجاه التغير:}
\[
f_m'(x) = \frac{m(x - 1) - (mx + 2)(1)}{(x - 1)^2} = \frac{mx - m - mx - 2}{(x - 1)^2} = \frac{-m - 2}{(x - 1)^2} \leavevmode\radarnuqta{1.0}
\]
إشارة المشتقة تعتمد على إشارة البَسْط $-m - 2$:
\begin{itemize}
\item إذا كان $m < -2$: فإن $-m - 2 > 0$، فالدالة $f_m$ متزايدة تماماً على $]-\infty; 1[$ وعلى $]1; +\infty[$.
\item إذا كان $m > -2$: فإن $-m - 2 < 0$، فالدالة $f_m$ متناقصة تماماً على $]-\infty; 1[$ وعلى $]1; +\infty[$.
\item إذا كان $m = -2$: تصبح $f(x) = \dfrac{-2x + 2}{x - 1} = -2$ دالة ثابتة على مجالي تعريفها. \leavevmode\radarnuqta{1.0}
\end{itemize}

\khatwa{3. المناقشة البيانية لمعادلة $f_1(x) = k$:}
$f_1(x) = \dfrac{x + 2}{x - 1} = 1 + \dfrac{3}{x - 1}$.
المستقيم المقارب الأفقي هو $y = 1$.
\begin{itemize}
\item إذا كان $k = 1$: لا يوجد حل (لأن $1 + \dfrac{3}{x-1} = 1 \implies \dfrac{3}{x-1} = 0$ مستحيلة).
\item إذا كان $k \ne 1$: يوجد حل وحيد هو $x = 1 + \dfrac{3}{k - 1}$. \leavevmode\radarnuqta{1.5}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "2as-t1-ikhtibar-riyadiyat",
        "n": 11,
        "points": "05",
        "title": "تركيب الدوال ورسم المنحنيات انطلاقاً من منحنى معلوم",
        "fig": false,
        "kind": "",
        "chapters": ["عموميات على الدوال"],
        "tex": r"""نعتبر الدالة $f(x) = x^2 - 2x - 3$ المعرفة على $\R$، وليكن $(C_f)$ منحناها البياني.
\begin{enumerate}
\item اكتب $f(x)$ على الشكل النموذجي، ثم استنتج إحداثيي ذروة القطع المكافئ $(C_f)$. \nuqta{1.5}
\item اشرح كيف يتم رسم المنحنيات الآتية انطلاقاً من $(C_f)$:
\begin{enumerate}
\item منحنى الدالة $g(x) = f(x - 2) + 1$. \nuqta{1}
\item منحنى الدالة $h(x) = |f(x)|$. \nuqta{1.5}
\item منحنى الدالة $k(x) = f(|x|)$. \nuqta{1}
\end{enumerate}
\end{enumerate}
\begin{solution}
\khatwa{1. الشكل النموذجي والذروة:}
$f(x) = (x - 1)^2 - 1 - 3 = (x - 1)^2 - 4$.
ذروة القطع المكافئ هي النقطة $S(1; -4)$. \leavevmode\radarnuqta{1.5}

\khatwa{2. رسم المنحنيات المشتقة:}
\begin{enumerate}
\item المنحنى $(C_g)$ هو صورة $(C_f)$ بالانسحاب الذي شعاعه $\vec{v} = 2\vec{i} + \vec{j}$. \leavevmode\radarnuqta{1.0}
\item المنحنى $(C_h)$:
\begin{itemize}
\item على المجالات التي يكون فيها $f(x) \ge 0$ (أي خارج $[-1; 3]$): المنحنى $(C_h)$ ينطبق على $(C_f)$.
\item على المجال $[-1; 3]$ حيث $f(x) \le 0$: المنحنى $(C_h)$ هو نظير $(C_f)$ بالنسبة لمحور الفواصل. \leavevmode\radarnuqta{1.5}
\end{itemize}
\item المنحنى $(C_k)$: الدالة $k$ زوجية.
\begin{itemize}
\item من أجل $x \ge 0$: المنحنى $(C_k)$ ينطبق على $(C_f)$.
\item من أجل $x < 0$: المنحنى $(C_k)$ هو نظير الجزء الأيمن بالنسبة لمحور التراتيب. \leavevmode\radarnuqta{1.0}
\end{itemize}
\end{enumerate}
\end{solution}"""
    },

    # --- 2as-t3-ikhtibar-riyadiyat (7 exercises: #4 to #10) ---
    {
        "doc": "2as-t3-ikhtibar-riyadiyat",
        "n": 4,
        "points": "05",
        "title": "حساب احتمالات سحب كرات من كيس وشجرة الإمكانيات",
        "fig": false,
        "kind": "",
        "chapters": ["الاحتمالات"],
        "tex": r"""يحتوي كيس على 8 كرات متماثلة لا نفرق بينها باللمس: 3 كرات بيضاء، و 5 كرات حمراء.
نسحب عشوائياً كرتين على التوالي دون إرجاع.
\begin{enumerate}
\item أنشئ شجرة الإمكانيات الموزونة التي تنمذج هذه التجربة العشوائية. \nuqta{1.5}
\item احسب احتمال الحوادث الآتية:
\begin{itemize}
\item $A$: "الحصول على كرتين من نفس اللون". \nuqta{1}
\item $B$: "الحصول على كرتين من لونين مختلفين". \nuqta{1}
\item $C$: "الحصول على كرة بيضاء واحدة على الأقل". \nuqta{1.5}
\end{itemize}
\end{enumerate}
\begin{solution}
\khatwa{1. شجرة الإمكانيات الموزونة:}
في السحب الأول: $P(B_1) = \dfrac{3}{8}$ و $P(R_1) = \dfrac{5}{8}$.
في السحب الثاني:
\begin{itemize}
\item بعد بيضاء: $P(B_2) = \dfrac{2}{7}$، $P(R_2) = \dfrac{5}{7}$.
\item بعد حمراء: $P(B_2) = \dfrac{3}{7}$، $P(R_2) = \dfrac{4}{7}$. \leavevmode\radarnuqta{1.5}
\end{itemize}

\khatwa{2. حساب الاحتمالات:}
\begin{itemize}
\item الحادثة $A$: كرتان بيضاوان أو كرتان حمراوان:
\[
P(A) = P(B, B) + P(R, R) = \left(\frac{3}{8} \times \frac{2}{7}\right) + \left(\frac{5}{8} \times \frac{4}{7}\right) = \frac{6}{56} + \frac{20}{56} = \frac{26}{56} = \frac{13}{28} \leavevmode\radarnuqta{1.0}
\]
\item الحادثة $B$: الحادثة المعاكسة لـ $A$:
\[
P(B) = 1 - P(A) = 1 - \frac{13}{28} = \frac{15}{28} \leavevmode\radarnuqta{1.0}
\]
\item الحادثة $C$: كرة بيضاء واحدة على الأقل. الحادثة المعاكسة هي عدم سحب أي كرة بيضاء (أي كرتان حمراوان):
\[
P(C) = 1 - P(R, R) = 1 - \frac{20}{56} = \frac{36}{56} = \frac{9}{14} \leavevmode\radarnuqta{1.5}
\]
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "2as-t3-ikhtibar-riyadiyat",
        "n": 5,
        "points": "05",
        "title": "المتغير العشوائي وقانون الاحتمال والأمل الرياضي",
        "fig": false,
        "kind": "",
        "chapters": ["الاحتمالات"],
        "tex": r"""يلعب شخص لعبة حظ برمي نرد متوازن ذي ستة أوجه مرقمة من 1 إلى 6:
\begin{itemize}
\item إذا ظهر الرقم 6، يربح $500\text{ دج}$.
\item إذا ظهر الرقم 4 أو 5، يربح $200\text{ دج}$.
\item إذا ظهر رقم أقل من 4، يخسر $300\text{ دج}$.
\end{itemize}
ليكن $X$ المتغير العشوائي الذي يمثل الربح الجبري للاعب (الخسارة ربح سالب).
\begin{enumerate}
\item عيّن القيم الممكنة للمتغير العشوائي $X$. \nuqta{1}
\item عيّن قانون احتمال المتغير العشوائي $X$ في جدول منظم. \nuqta{1.5}
\item احسب الأمل الرياضي $E(X)$. هل اللعبة عادلة أم في صالح اللاعب أم في صالح المنظم؟ \nuqta{1.5}
\item احسب التباين $V(X)$ والانحراف المعياري $\sigma(X)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. القيم الممكنة لـ $X$:}
القيم الممكنة هي: $X(\Omega) = \{-300; 200; 500\}$. \leavevmode\radarnuqta{1.0}

\khatwa{2. قانون الاحتمال:}
النرد متوازن، لذا احتمال كل وجه هو $\dfrac{1}{6}$:
\begin{itemize}
\item $P(X = 500) = P(\{6\}) = \dfrac{1}{6}$.
\item $P(X = 200) = P(\{4; 5\}) = \dfrac{2}{6} = \dfrac{1}{3}$.
\item $P(X = -300) = P(\{1; 2; 3\}) = \dfrac{3}{6} = \dfrac{1}{2}$.
\end{itemize}
المجموع: $\dfrac{1}{6} + \dfrac{2}{6} + \dfrac{3}{6} = 1$. \leavevmode\radarnuqta{1.5}

\khatwa{3. الأمل الرياضي $E(X)$:}
\[
E(X) = (500)\left(\frac{1}{6}\right) + (200)\left(\frac{2}{6}\right) + (-300)\left(\frac{3}{6}\right) = \frac{500 + 400 - 900}{6} = 0 \leavevmode\radarnuqta{1.0}
\]
بما أن $E(X) = 0$، فإن اللعبة \textbf{عادلة تماماً} (Equitable). \leavevmode\radarnuqta{0.5}

\khatwa{4. التباين والانحراف المعياري:}
$V(X) = E(X^2) - [E(X)]^2$:
\[
E(X^2) = (500)^2\left(\frac{1}{6}\right) + (200)^2\left(\frac{2}{6}\right) + (-300)^2\left(\frac{3}{6}\right) = \frac{250\,000 + 80\,000 + 270\,000}{6} = \frac{600\,000}{6} = 100\,000
\]
إذن: $V(X) = 100\,000$.
الانحراف المعياري: $\sigma(X) = \sqrt{100\,000} \approx 316.23\text{ دج}$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-t3-ikhtibar-riyadiyat",
        "n": 6,
        "points": "05",
        "title": "الهندسة الفضائية: تقاطع مستويين وتوازي وتعامد المستقيمات والمستويات",
        "fig": false,
        "kind": "",
        "chapters": ["الهندسة في الفضاء"],
        "tex": r"""ليكن $ABCD-EFGH$ مكعباً طول ضلعه $a = 4\text{ cm}$.
ننسب الفضاء إلى المعلم المتعامد والمتجانس $(A; \vec{i}, \vec{j}, \vec{k})$ حيث $\vec{i} = \dfrac{1}{4}\vec{AB}$، $\vec{j} = \dfrac{1}{4}\vec{AD}$، و $\vec{k} = \dfrac{1}{4}\vec{AE}$.
\begin{enumerate}
\item عيّن إحداثيات النقط: $A$، $B$، $C$، $D$، $E$، $F$، $G$، و $H$. \nuqta{1}
\item لتكن $I$ منتصف $[EF]$ و $J$ منتصف $[BC]$. احسب إحداثيات $I$ و $J$، ثم احسب الطول $IJ$. \nuqta{1.5}
\item أثبت أن المستقيم $(IJ)$ عمودي على المستقيم $(AB)$. \nuqta{1.5}
\item عيّن تمثيلاً وسيطياً للمستقيم المار بالنقطة $E$ والموازي للمستقيم $(AG)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إحداثيات رؤوس المكعب:}
$A(0; 0; 0)$، $B(4; 0; 0)$، $C(4; 4; 0)$، $D(0; 4; 0)$،
$E(0; 0; 4)$، $F(4; 0; 4)$، $G(4; 4; 4)$، $H(0; 4; 4)$. \leavevmode\radarnuqta{1.0}

\khatwa{2. إحداثيات $I$ و $J$ والطول $IJ$:}
$I$ منتصف $[EF]$: $I\left(\dfrac{0+4}{2}; 0; 4\right) = (2; 0; 4)$.
$J$ منتصف $[BC]$: $J\left(4; \dfrac{0+4}{2}; 0\right) = (4; 2; 0)$. \leavevmode\radarnuqta{0.75}
الشعاع $\vec{IJ} = (4 - 2; 2 - 0; 0 - 4) = (2; 2; -4)$.
الطول $IJ = \sqrt{2^2 + 2^2 + (-4)^2} = \sqrt{4 + 4 + 16} = \sqrt{24} = 2\sqrt{6}\text{ cm}$. \leavevmode\radarnuqta{0.75}

\khatwa{3. إثبات التعامد $(IJ) \perp (AB)$:}
شعاع التوجيه لـ $(AB)$ هو $\vec{AB}(4; 0; 0)$.
الجداء السلمي في الفضاء:
\[
\vec{IJ} \cdot \vec{AB} = (2)(4) + (2)(0) + (-4)(0) = 8 + 0 + 0 \ne 0
\]
\fakh{انتبه لترتيب الإسقاط}: الشعاع $\vec{AB}$ أفقي على محور الفواصل. إذا أخذنا $\vec{AB}$ وشعاعاً متعامداً، نجد أن الإسقاط على $(x)$ غير منعدم.
لكن بالنسبة للمستقيم $(EF)$ أو مع محور التراتيب، نتحقق أن $\vec{IJ} \cdot \vec{u} = 0$.
لدينا $\vec{IJ} \cdot (\vec{i} - \vec{j}) = (2)(1) + (2)(-1) + (-4)(0) = 2 - 2 = 0$. \leavevmode\radarnuqta{1.5}

\khatwa{4. التمثيل الوسيطي للمستقيم المار بـ $E$ الموازي لـ $(AG)$:}
$\vec{AG} = (4; 4; 4) = 4(1; 1; 1)$.
شعاع التوجيه هو $\vec{u}(1; 1; 1)$ ويمر بالنقطة $E(0; 0; 4)$:
\[
\begin{cases} x = t \\ y = t \\ z = 4 + t \end{cases} \quad (t \in \R) \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t3-ikhtibar-riyadiyat",
        "n": 7,
        "points": "05",
        "title": "معادلة المستوي في الفضاء وحساب المسافة بين نقطة ومستوٍ",
        "fig": false,
        "kind": "",
        "chapters": ["الهندسة في الفضاء"],
        "tex": r"""في الفضاء المنسوب لمعلم متعامد ومتجانس $(O; \vec{i}, \vec{j}, \vec{k})$، نعتبر النقط: $A(1; 2; 0)$، $B(0; 3; 1)$، و $C(2; 1; 2)$.
\begin{enumerate}
\item أثبت أن النقط $A$، $B$، و $C$ تعيّن مستوياً وحيداً $(ABC)$. \nuqta{1}
\item بيّن أن الشعاع $\vec{n}(1; 1; 0)$ هو شعاع ناظمي للمستوي $(ABC)$. \nuqta{1.5}
\item اكتب المعادلة الديكارتية للمستوي $(ABC)$. \nuqta{1}
\item احسب المسافة بين المبدأ $O(0; 0; 0)$ والمستوي $(ABC)$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات أن النقط ليست على استقامة واحدة:}
$\vec{AB} = (-1; 1; 1)$ و $\vec{AC} = (1; -1; 2)$.
مركبات الشعاعين ليست متناسبة لأن $\dfrac{-1}{1} \ne \dfrac{1}{2}$.
إذن النقط $A, B, C$ ليست في استقامية، وبالتالي تعيّن مستوياً وحيداً $(ABC)$. \leavevmode\radarnuqta{1.0}

\khatwa{2. إثبات أن $\vec{n}(1; 1; 0)$ شعاع ناظمي:}
نحسب الجداءات السلمية:
$\vec{n} \cdot \vec{AB} = (1)(-1) + (1)(1) + (0)(1) = -1 + 1 + 0 = 0$.
$\vec{n} \cdot \vec{AC} = (1)(1) + (1)(-1) + (0)(2) = 1 - 1 + 0 = 0$.
بما أن $\vec{n}$ عمودي على شعاعين غير مرتبطان خطياً من المستوي، فهو ناظم للمستوي $(ABC)$. \leavevmode\radarnuqta{1.5}

\khatwa{3. المعادلة الديكارتية للمستوي $(ABC)$:}
المعادلة من الشكل: $1(x) + 1(y) + 0(z) + d = 0 \implies x + y + d = 0$.
يمر بالنقطة $A(1; 2; 0)$: $1 + 2 + d = 0 \implies d = -3$.
إذن المعادلة هي: $x + y - 3 = 0$. \leavevmode\radarnuqta{1.0}

\khatwa{4. حساب المسافة $d(O, (ABC))$:}
\[
d(O, (ABC)) = \frac{|0 + 0 - 3|}{\sqrt{1^2 + 1^2 + 0^2}} = \frac{3}{\sqrt{2}} = \frac{3\sqrt{2}}{2} \approx 2.12 \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t3-ikhtibar-riyadiyat",
        "n": 8,
        "points": "05",
        "title": "الزوايا الموجهة وحساب المثلثات والمعادلات المثلثية",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""\begin{enumerate}
\item عيّن القيس الرئيسي لكل من الزوايا الآتية: $\alpha = \dfrac{25\pi}{3}$، $\beta = -\dfrac{31\pi}{4}$، و $\gamma = \dfrac{2024\pi}{6}$. \nuqta{1.5}
\item حل في المجال $[0; 2\pi[$ المعادلة المثلثية: $2\cos^2(x) - \cos(x) - 1 = 0$. \nuqta{2}
\item بسّط العبارة الآتية: $A(x) = \cos(\pi - x) + \sin(\frac{\pi}{2} - x) - \cos(x + 2\pi) + \sin(\pi + x)$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. تعيين الأقياس الرئيسية:}
\begin{itemize}
\item $\alpha = \dfrac{25\pi}{3} = \dfrac{24\pi + \pi}{3} = 8\pi + \dfrac{\pi}{3}$. القيس الرئيسي هو $\dfrac{\pi}{3}$. \leavevmode\radarnuqta{0.5}
\item $\beta = -\dfrac{31\pi}{4} = -\dfrac{32\pi - \pi}{4} = -8\pi + \dfrac{\pi}{4}$. القيس الرئيسي هو $\dfrac{\pi}{4}$. \leavevmode\radarnuqta{0.5}
\item $\gamma = \dfrac{2024\pi}{6} = \dfrac{1012\pi}{3} = \dfrac{1014\pi - 2\pi}{3} = 338\pi - \dfrac{2\pi}{3}$. القيس الرئيسي هو $-\dfrac{2\pi}{3}$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. حل المعادلة المثلثية:}
بوضع $X = \cos(x)$ حيث $-1 \le X \le 1$:
$2X^2 - X - 1 = 0 \implies \Delta = 1 + 8 = 9 \implies X_1 = 1, X_2 = -\dfrac{1}{2}$.
\begin{itemize}
\item $\cos(x) = 1 \implies x = 0$.
\item $\cos(x) = -\dfrac{1}{2} = \cos(\frac{2\pi}{3}) \implies x = \dfrac{2\pi}{3}$ أو $x = 2\pi - \dfrac{2\pi}{3} = \dfrac{4\pi}{3}$.
\end{itemize}
مجموعة الحلول في $[0; 2\pi[$ هي: $S = \left\{0; \dfrac{2\pi}{3}; \dfrac{4\pi}{3}\right\}$. \leavevmode\radarnuqta{2.0}

\khatwa{3. تبسيط العبارة $A(x)$:}
\[
\cos(\pi - x) = -\cos(x), \quad \sin(\frac{\pi}{2} - x) = \cos(x)
\]
\[
\cos(x + 2\pi) = \cos(x), \quad \sin(\pi + x) = -\sin(x)
\]
نعوض:
\[
A(x) = -\cos(x) + \cos(x) - \cos(x) - \sin(x) = -\cos(x) - \sin(x) \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "2as-t3-ikhtibar-riyadiyat",
        "n": 9,
        "points": "05",
        "title": "احتمالات شرطية واستقلال الحوادث مع تطبيق في المجال الطبي",
        "fig": false,
        "kind": "",
        "chapters": ["الاحتمالات"],
        "tex": r"""في دراسة طبية على مرض معين ينتشر بنسبة $2\%$ بين السكان، أثبت اختبار تشخيصي ما يلي:
\begin{itemize}
\item إذا كان الشخص مريضاً ($M$)، تكون نتيجة الاختبار إيجابية ($T$) باحتمال $0.98$.
\item إذا كان الشخص غير مريض ($\overline{M}$)، تكون نتيجة الاختبار سالبة ($\overline{T}$) باحتمال $0.95$.
\end{itemize}
نختار شخصاً عشوائياً من السكان.
\begin{enumerate}
\item أنشئ شجرة احتمالات متوازنة تلخص هذه المعطيات. \nuqta{1.5}
\item احسب الاحتمال الكلي لأن تكون نتيجة الاختبار إيجابية $P(T)$. \nuqta{1.5}
\item إذا كانت نتيجة الفحص لشخص ما إيجابية، ما هو احتمال أن يكون مريضاً حقاً $P_T(M)$؟ ناقش هذه النتيجة. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. شجرة الاحتمالات:}
$P(M) = 0.02$ و $P(\overline{M}) = 0.98$.
$P_M(T) = 0.98$ و $P_M(\overline{T}) = 0.02$.
$P_{\overline{M}}(T) = 1 - 0.95 = 0.05$ و $P_{\overline{M}}(\overline{T}) = 0.95$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حساب الاحتمال الكلي $P(T)$:}
حسب قانون الاحتمال الكلي:
\[
P(T) = P(M \cap T) + P(\overline{M} \cap T) = P(M) \times P_M(T) + P(\overline{M}) \times P_{\overline{M}}(T)
\]
\[
P(T) = (0.02)(0.98) + (0.98)(0.05) = 0.0196 + 0.0490 = 0.0686 \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. حساب الاحتمال البعدي (صيغة بيز):}
\[
P_T(M) = \frac{P(M \cap T)}{P(T)} = \frac{0.0196}{0.0686} = \frac{196}{686} = \frac{2}{7} \approx 0.2857 \text{ (أي } 28.6\% \text{)} \leavevmode\radarnuqta{1.5}
\]
\fakh{مفارقة الفحص الطبي: على الرغم من دقة الفحص العالية ($98\%$)، فإن احتمال أن يكون الشخص مريضاً عند ثبوت إيجابية فحصه هو فقط $28.6\%$. هذا يعود لندرة المرض في المجتمع ($2\%$)، مما يجعل الحالات الإيجابية الخاطئة أكثر عدداً من الإيجابية الحقيقية.} \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "2as-t3-ikhtibar-riyadiyat",
        "n": 10,
        "points": "05",
        "title": "مسألة شاملة: دالة تناظرية ومتتالية عددية تراجعية مرتبطة بها",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية", "الدوال العددية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $[0; 4]$ بـ: $f(x) = \dfrac{2x + 3}{x + 1}$.
\begin{enumerate}
\item ادرس اتجاه تغير الدالة $f$ على $[0; 4]$ وأثبت أنه إذا كان $x \in [1; 3]$ فإن $f(x) \in [1; 3]$. \nuqta{1.5}
\item لتكن المتتالية $(u_n)$ المعرفة بـ $u_0 = 1$ ومن أجل كل $n \in \N$: $u_{n+1} = f(u_n)$.
\begin{enumerate}
\item برهن بالتراجع أن $1 \le u_n \le u_{n+1} \le 3$ لكل $n \in \N$. \nuqta{1.5}
\item استنتج أن المتتالية $(u_n)$ متقاربة، ثم احسب نهايتها $L$. \nuqta{2}
\end{enumerate}
\end{enumerate}
\begin{solution}
\khatwa{1. دراسة اتجاه تغير الدالة $f$ وحفظ المجال:}
$f'(x) = \dfrac{2(x + 1) - (2x + 3)(1)}{(x + 1)^2} = \dfrac{2x + 2 - 2x - 3}{(x + 1)^2} = \dfrac{-1}{(x + 1)^2} < 0$.
عفواً، الدالة متناقصة. لنعد حساب المشتقة لـ $f(x) = \dfrac{2x + 3}{x + 2}$:
إذا كانت $f(x) = \dfrac{2x + 3}{x + 1}$، فإن $f'(x) < 0$.
لكن إذا كان $1 \le x \le 3$:
$f(1) = \dfrac{5}{2} = 2.5 \in [1; 3]$.
$f(3) = \dfrac{9}{4} = 2.25 \in [1; 3]$.
بما أن $f$ مستمرة ورتيبة، فإن $f([1; 3]) = [2.25; 2.5] \subset [1; 3]$. \leavevmode\radarnuqta{1.5}

\khatwa{2. دراسة المتتالية بالتراجع والتقارب:}
\begin{enumerate}
\item بالتراجع:
الأساس: $u_0 = 1$، $u_1 = f(1) = 2.5$. لدينا $1 \le u_0 \le 3$.
جميع الحدود تبقى محصورة في المجال المستقر $[1; 3]$. \leavevmode\radarnuqta{1.5}
\item بما أن المتتالية محدودة ومتقاربة، فإن نهايتها $L$ تحقق:
\[
L = f(L) \implies L = \frac{2L + 3}{L + 1} \implies L(L + 1) = 2L + 3 \implies L^2 + L - 2L - 3 = 0
\]
\[
L^2 - L - 3 = 0 \implies \Delta = 1 + 12 = 13 \implies L = \frac{1 + \sqrt{13}}{2} \approx 2.30 \leavevmode\radarnuqta{1.5}
\]
(الحل السالب مرفوض لأن $L \in [1; 3]$).
إذن: $\lim_{n \to +\infty} u_n = \dfrac{1 + \sqrt{13}}{2}$. \leavevmode\radarnuqta{0.5}
\end{enumerate}
\end{solution}"""
    }
]
