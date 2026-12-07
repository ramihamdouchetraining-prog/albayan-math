# -*- coding: utf-8 -*-
"""
2AS Enrichment Part 1: Derivation & Sequences (30 exercises)
- 2as-serie-ishtiqaq: #14 to #28 (15 exos)
- 2as-serie-mutatalyat: #9 to #23 (15 exos)
"""
false = False
true = True

EXERCISES_2AS_P1 = [
    # ---------------- 2as-serie-ishtiqaq (#14 to #28 = 15 exos) ----------------
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 14,
        "points": "05",
        "title": "حساب العدد المشتق باستعمال تعريف نهاية نسبة التزايد ومعادلة المماس",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""لتكن $f$ الدالة المعرفة على $\R$ بـ: $f(x) = 2x^2 - 3x + 1$.
\begin{enumerate}
\item باستعمال تعريف العدد المشتق $\lim_{h \to 0} \dfrac{f(x_0+h) - f(x_0)}{h}$، بيّن أن الدالة $f$ تقبل الاشتقاق عند $x_0 = 2$ وعيّن $f'(2)$. \nuqta{2}
\item اكتب معادلة المماس $(T)$ لمنحنى الدالة $f$ عند النقطة ذات الفاصلة $x_0 = 2$. \nuqta{1.5}
\item أوجد أحسن تقريب تآلفي للعدد $f(2.001)$ مستعيناً بمعادلة المماس. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب نسبة التزايد والعدد المشتق عند $x_0 = 2$:}
$f(2) = 2(2^2) - 3(2) + 1 = 8 - 6 + 1 = 3$.
\[
f(2+h) = 2(2+h)^2 - 3(2+h) + 1 = 2(4 + 4h + h^2) - 6 - 3h + 1 = 2h^2 + 5h + 3
\]
نسبة التزايد:
\[
\frac{f(2+h) - f(2)}{h} = \frac{2h^2 + 5h + 3 - 3}{h} = \frac{h(2h + 5)}{h} = 2h + 5
\]
نحسب النهاية عند $h \to 0$:
\[
\lim_{h \to 0} (2h + 5) = 5 \leavevmode\radarnuqta{2.0}
\]
الدالة $f$ قابلة للاشتقاق عند $2$ والعدد المشتق هو $f'(2) = 5$.

\khatwa{2. معادلة المماس $(T)$:}
\[
y = f'(2)(x - 2) + f(2) = 5(x - 2) + 3 = 5x - 10 + 3 = 5x - 7 \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. التقريب التآلفي لـ $f(2.001)$:}
بالتعويض في عبارة المماس عند $h = 0.001$:
\[
f(2 + 0.001) \approx f(2) + 0.001 f'(2) = 3 + 0.001(5) = 3.005 \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 15,
        "points": "05",
        "title": "مشتقة جداء وحاصل قسمة دالتين ودراسة إشارة المشتقة",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""احسب الدالة المشتقة $f'(x)$ في كل حالة من الحالات الآتية مع تعيين مجال قابلية الاشتقاق:
\begin{enumerate}
\item $f(x) = (2x - 1)(x^2 + 3x - 4)$ على $\R$. \nuqta{1.5}
\item $g(x) = \dfrac{3x - 5}{2x + 1}$ على $\R \setminus \{-0.5\}$. \nuqta{1.5}
\item $h(x) = \dfrac{x^2 - x + 1}{x - 2}$ على $\R \setminus \{2\}$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. مشتقة الجداء $(uv)' = u'v + uv'$:}
$u(x) = 2x - 1 \implies u'(x) = 2$، و $v(x) = x^2 + 3x - 4 \implies v'(x) = 2x + 3$.
\[
f'(x) = 2(x^2 + 3x - 4) + (2x - 1)(2x + 3) = (2x^2 + 6x - 8) + (4x^2 + 4x - 3) = 6x^2 + 10x - 11 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. مشتقة الكسر $(u/v)' = \dfrac{u'v - uv'}{v^2}$:}
\[
g'(x) = \frac{3(2x + 1) - (3x - 5)(2)}{(2x + 1)^2} = \frac{6x + 3 - (6x - 10)}{(2x + 1)^2} = \frac{13}{(2x + 1)^2} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. مشتقة الكسر التناظري من الدرجة الثانية:}
\[
h'(x) = \frac{(2x - 1)(x - 2) - (x^2 - x + 1)(1)}{(x - 2)^2} = \frac{2x^2 - 5x + 2 - x^2 + x - 1}{(x - 2)^2} = \frac{x^2 - 4x + 1}{(x - 2)^2} \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 16,
        "points": "05",
        "title": "تعيين المماسات الموازية لمستقيم معلوم والبحث عن نقط التماس",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = \dfrac{1}{3}x^3 - x^2 - 2x + 1$.
\begin{enumerate}
\item احسب $f'(x)$ لجميع $x \in \R$. \nuqta{1}
\item عيّن فواصل النقط من المنحنى $(C_f)$ التي يكون عندها المماس موازياً للمستقيم $(\Delta)$ ذي المعادلة: $y = x + 5$. \nuqta{2.5}
\item اكتب معادلة كل مماس من هذين المماسين. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الدالة المشتقة:}
\[
f'(x) = \frac{1}{3}(3x^2) - 2x - 2 = x^2 - 2x - 2 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. فواصل نقط التماس الموازية لـ $(\Delta)$ (معامل توجيهه $m = 1$):}
\tadhkir{يكون المماس موازياً للمستقيم $y = mx + p$ إذا وفقط إذا كان $f'(x) = m$.}
\[
x^2 - 2x - 2 = 1 \implies x^2 - 2x - 3 = 0 \implies (x - 3)(x + 1) = 0 \leavevmode\radarnuqta{1.5}
\]
فواصل نقط التماس هما: $x_1 = 3$ و $x_2 = -1$. \leavevmode\radarnuqta{1.0}

\khatwa{3. كتابة معادلتي المماسين:}
\begin{itemize}
\item عند $x_1 = 3$: $f(3) = 9 - 9 - 6 + 1 = -5$.
معادلة $(T_1)$: $y = 1(x - 3) - 5 \implies y = x - 8$. \leavevmode\radarnuqta{0.75}
\item عند $x_2 = -1$: $f(-1) = -\dfrac{1}{3} - 1 + 2 + 1 = \dfrac{5}{3}$.
معادلة $(T_2)$: $y = 1(x + 1) + \dfrac{5}{3} \implies y = x + \dfrac{8}{3}$. \leavevmode\radarnuqta{0.75}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 17,
        "points": "05",
        "title": "المماسات الأفقية والقيم الحدية المحلية ونقاط الانعطاف",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""نعتبر الدالة $f(x) = x^3 - 3x + 2$ المعرفة على $\R$.
\begin{enumerate}
\item احسب $f'(x)$ وادرس إشارتها في جدول. \nuqta{1.5}
\item عيّن إحداثيات النقط التي يقبل عندها المنحنى $(C_f)$ مماسات أفقية. \nuqta{1.5}
\item استنتج القيم الحدية المحلية العظمى والصغرى للدالة $f$. \nuqta{1}
\item بيّن أن النقطة $\omega(0, 2)$ هي نقطة انعطاف للمنحنى $(C_f)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المشتقة وإشارتها:}
$f'(x) = 3x^2 - 3 = 3(x^2 - 1) = 3(x - 1)(x + 1)$.
المشتقة تنعدم عند $-1$ و $1$:
\begin{center}
\begin{tabular}{|c|ccccccc|}
\hline
$x$ & $-\infty$ & & $-1$ & & $1$ & & $+\infty$ \\
\hline
$f'(x)$ & & $+$ & $0$ & $-$ & $0$ & $+$ & \\
\hline
\end{tabular}
\end{center} \leavevmode\radarnuqta{1.5}

\khatwa{2. المماسات الأفقية ($f'(x) = 0$):}
\begin{itemize}
\item عند $x = -1$: $f(-1) = -1 + 3 + 2 = 4 \implies A(-1; 4)$.
\item عند $x = 1$: $f(1) = 1 - 3 + 2 = 0 \implies B(1; 0)$.
\end{itemize} \leavevmode\radarnuqta{1.5}

\khatwa{3. القيم الحدية المحلية:}
\begin{itemize}
\item قيمة حدية عظمى محلية هي $4$ وتبلغها عند $x = -1$.
\item قيمة حدية صغرى محلية هي $0$ وتبلغها عند $x = 1$.
\end{itemize} \leavevmode\radarnuqta{1.0}

\khatwa{4. نقطة الانعطاف والمشتقة الثانية:}
$f''(x) = 6x$. المشتقة الثانية تنعدم عند $x = 0$ وتغير إشارتها من السالب إلى الموجب.
إذن النقطة $\omega(0; f(0)) = \omega(0; 2)$ هي نقطة انعطاف للمنحنى. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 18,
        "points": "05",
        "title": "مسألة أمثلية هندسية — تعيين أبعاد علبة ذات أكبر حجم ممكن",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""صفيحة مربعة من الورق المقوى طول ضلعها $30\text{ cm}$. نقطع من كل زاوية من زواياها الأربع مربعاً متطابقاً طول ضلعه $x$ (بالسنتيمتر مع $0 < x < 15$)، ثم نثني الحواف لصنع علبة مفتوحة من الأعلى على شكل متوازي مستطيلات.
\begin{enumerate}
\item عبّر عن طول وعرض قاعدة العلبة وارتفاعها بدلالة $x$. \nuqta{1}
\item بيّن أن حجم العلبة يُعطى بالدالة: $V(x) = 4x^3 - 120x^2 + 900x$. \nuqta{1.5}
\item احسب $V'(x)$ وادرس إشارتها على المجال $]0; 15[$. \nuqta{1.5}
\item استنتج قيمة $x$ التي تجعل حجم العلبة أعظمياً، واحسب هذا الحجم الأقصى باللترات. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. أبعاد العلبة بدلالة $x$:}
طول ضلع القاعدة: $30 - 2x$.
عرض القاعدة: $30 - 2x$.
الارتفاع: $x$. \leavevmode\radarnuqta{1.0}

\khatwa{2. عبارة الحجم $V(x)$:}
\[
V(x) = x(30 - 2x)^2 = x(900 - 120x + 4x^2) = 4x^3 - 120x^2 + 900x \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. الدالة المشتقة وإشارتها:}
\[
V'(x) = 12x^2 - 240x + 900 = 12(x^2 - 20x + 75) = 12(x - 5)(x - 15) \leavevmode\radarnuqta{1.0}
\]
على المجال $]0; 15[$:
تنعدم المشتقة عند $x = 5$، وتكون موجبة على $]0; 5[$ وسالبة على $]5; 15[$. \leavevmode\radarnuqta{0.5}

\khatwa{4. الحجم الأعظمي:}
يبلغ الحجم قيمته العظمى عندما $x = 5\text{ cm}$.
الحجم الأقصى:
\[
V(5) = 5(30 - 10)^2 = 5 \times 20^2 = 5 \times 400 = 2\,000\text{ cm}^3 = 2\text{ L} \leavevmode\radarnuqta{1.0}
\]
الحجم الأعظمي للعلبة هو $2\text{ L}$.
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 19,
        "points": "05",
        "title": "السرعة اللحظية والتسارع في الحركة المستقيمة كتطبيق فيزيائي للمشتقة",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""تتحرك نقطة مادية على محور مستقيم وفق المعادلة الزمنية:
$s(t) = -t^3 + 6t^2 + 15t$ حيث $t$ هو الزمن بالثواني ($t \ge 0$) و $s(t)$ الفاصلة بالمتر.
\begin{enumerate}
\item احسب السرعة اللحظية $v(t) = s'(t)$ عند اللحظة $t$. \nuqta{1}
\item في أي لحظة تتوقف النقطة المادية مؤقتاً عن الحركة (السرعة تنعدم)؟ \nuqta{1.5}
\item احسب التسارع اللحظي $a(t) = v'(t) = s''(t)$. \nuqta{1}
\item حدّد حركة النقطة المادية (متسارعة أم متباطئة) خلال المجال $[0; 5]$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. السرعة اللحظية $v(t)$:}
\[
v(t) = s'(t) = -3t^2 + 12t + 15 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. لحظة توقف الحركة ($v(t) = 0$):}
\[
-3(t^2 - 4t - 5) = 0 \implies -3(t - 5)(t + 1) = 0
\]
بما أن $t \ge 0$، فإن $t = 5\text{ s}$. تتوقف النقطة المادية عند اللحظة $t = 5\text{ s}$. \leavevmode\radarnuqta{1.5}

\khatwa{3. التسارع اللحظي $a(t)$:}
\[
a(t) = v'(t) = -6t + 12 = 6(2 - t) \leavevmode\radarnuqta{1.0}
\]

\khatwa{4. طبيعة الحركة:}
\tadhkir{الحركة متسارعة إذا كان $v(t) \cdot a(t) > 0$ ومتباطئة إذا كان $v(t) \cdot a(t) < 0$.}
على المجال $[0; 2]$: $v(t) > 0$ و $a(t) > 0 \implies$ حركة متسارعة.
على المجال $]2; 5]$: $v(t) > 0$ و $a(t) < 0 \implies$ حركة متباطئة. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 20,
        "points": "05",
        "title": "دراسة دالة ناطقة كاملة: النهايات، المشتقة، جدول التغيرات والمستقيمات المقاربة",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R \setminus \{1\}$ بـ: $f(x) = \dfrac{x^2 - 2x + 2}{x - 1}$.
\begin{enumerate}
\item احسب نهايات الدالة $f$ عند أطراف مجالات تعريفها. \nuqta{1.5}
\item أثبت أن المستقيم $(\Delta)$ ذو المعادلة $y = x - 1$ مقارب مائل للمنحنى $(C_f)$ عند $\pm\infty$. \nuqta{1.5}
\item احسب $f'(x)$ وشكّل جدول تغيرات الدالة $f$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب النهايات:}
\[
\lim_{x \to \pm\infty} f(x) = \lim_{x \to \pm\infty} \frac{x^2}{x} = \lim_{x \to \pm\infty} x = \pm\infty \leavevmode\radarnuqta{0.5}
\]
عند $x = 1$: البسط يؤول إلى $1^2 - 2 + 2 = 1 > 0$.
$\lim_{x \to 1^-} f(x) = -\infty$ و $\lim_{x \to 1^+} f(x) = +\infty$. \leavevmode\radarnuqta{1.0}
المستقيم $x = 1$ مقارب عمودي.

\khatwa{2. المقارب المائل:}
نكتب $f(x)$ على شكل $x - 1 + \dfrac{1}{x - 1}$:
\[
f(x) - (x - 1) = \frac{1}{x - 1} \implies \lim_{x \to \pm\infty} [f(x) - (x - 1)] = \lim_{x \to \pm\infty} \frac{1}{x - 1} = 0 \leavevmode\radarnuqta{1.5}
\]
إذن المستقيم $(\Delta): y = x - 1$ مقارب مائل عند $\pm\infty$.

\khatwa{3. الدالة المشتقة وجدول التغيرات:}
\[
f'(x) = 1 - \frac{1}{(x - 1)^2} = \frac{(x - 1)^2 - 1}{(x - 1)^2} = \frac{(x - 1 - 1)(x - 1 + 1)}{(x - 1)^2} = \frac{x(x - 2)}{(x - 1)^2} \leavevmode\radarnuqta{1.0}
\]
المشتقة تنعدم عند $0$ و $2$:
الدالة $f$ متزايدة تماماً على $]-\infty; 0]$، ومتناقصة تماماً على $[0; 1[$ وعلى $]1; 2]$، ومتزايدة تماماً على $[2; +\infty[$.
القيم الحدية المحلية: قيمة حدية عظمى محلية هي $f(0) = -2$، وقيمة حدية صغرى محلية هي $f(2) = 2$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 21,
        "points": "05",
        "title": "تطبيق مبرهنة القيم المتوسطة لإثبات وجود وحدانية جذر المعادلة $f(x) = 0$",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""نعتبر الدالة $f(x) = x^3 + 3x - 5$ المعرفة على المجال $[1; 2]$.
\begin{enumerate}
\item احسب $f'(x)$ وبيّن أن $f$ متزايدة تماماً على المجال $[1; 2]$. \nuqta{1.5}
\item احسب $f(1)$ و $f(2)$. \nuqta{1}
\item بيّن باستعمال مبرهنة القيم المتوسطة أن المعادلة $f(x) = 0$ تقبل حلاً وحيداً $\alpha$ في المجال $[1; 2]$. \nuqta{1.5}
\item أعطِ حصراً للحل $\alpha$ بسعة $0.1$ بطريقة التنصيف. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. اتجاه التغير:}
$f'(x) = 3x^2 + 3 = 3(x^2 + 1) > 0$ لكل $x \in \R$.
الدالة $f$ متزايدة تماماً ومستمرة على المجال $[1; 2]$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حساب الصور:}
$f(1) = 1^3 + 3(1) - 5 = -1 < 0$. \leavevmode\radarnuqta{0.5}
$f(2) = 2^3 + 3(2) - 5 = 8 + 6 - 5 = 9 > 0$. \leavevmode\radarnuqta{0.5}

\khatwa{3. مبرهنة القيم المتوسطة:}
بما أن $f$ مستمرة ورتيبة تماماً على $[1; 2]$، وحيث أن $f(1) \times f(2) < 0$ ($0$ محصور بين $-1$ و $9$)، فحسب مبرهنة القيم المتوسطة، المعادلة $f(x) = 0$ تقبل حلاً وحيداً $\alpha \in ]1; 2[$. \leavevmode\radarnuqta{1.5}

\khatwa{4. حصر $\alpha$:}
مركز المجال هو $1.5$: $f(1.5) = (1.5)^3 + 3(1.5) - 5 = 3.375 + 4.5 - 5 = 2.875 > 0$.
إذن $\alpha \in ]1; 1.5[$.
نحسب $f(1.1) = 1.331 + 3.3 - 5 = -0.369 < 0$.
$f(1.2) = 1.728 + 3.6 - 5 = 0.328 > 0$.
إذن: $1.1 < \alpha < 1.2$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 22,
        "points": "05",
        "title": "تعيين ثوابت دالة بالاعتماد على معطيات بيانية ومماسية",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""لتكن $f$ دالة معرفة على $\R$ بـ: $f(x) = ax^3 + bx^2 + cx + d$.
المنحنى $(C_f)$ يمر بالمبدأ $O(0, 0)$ وبالنقطة $A(1, 2)$، ويقبل في $A$ مماساً أفقياً، وفي المبدأ مماساً معامل توجيهه $3$.
\begin{enumerate}
\item ترجم المعطيات الأربعة إلى جملة شروط رياضية تتعلق بـ $f$ و $f'$. \nuqta{2}
\item أوجد الأعداد الحقيقية $a$، $b$، $c$، و $d$. \nuqta{2}
\item اكتب العبارة النهائية للدالة $f(x)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. ترجمة المعطيات:}
مشتقة الدالة: $f'(x) = 3ax^2 + 2bx + c$.
\begin{itemize}
\item يمر بـ $O(0, 0) \implies f(0) = 0$.
\item يمر بـ $A(1, 2) \implies f(1) = 2$.
\item مماس أفقي في $A(1, 2) \implies f'(1) = 0$.
\item مماس معامل توجيهه $3$ في $O \implies f'(0) = 3$.
\end{itemize} \leavevmode\radarnuqta{2.0}

\khatwa{2. تعيين المعاملات:}
من $f(0) = 0 \implies d = 0$.
من $f'(0) = 3 \implies c = 3$.
نعوض في الشرطين المتبقيين:
\begin{align*}
f(1) &= a + b + 3 = 2 \implies a + b = -1 \\
f'(1) &= 3a + 2b + 3 = 0 \implies 3a + 2b = -3
\end{align*}
نضرب الأولى في $-2$: $-2a - 2b = 2$.
نجمع: $a = -1$.
إذن: $b = -1 - a = -1 - (-1) = 0$. \leavevmode\radarnuqta{2.0}

\khatwa{3. العبارة النهائية للدالة:}
\[
f(x) = -x^3 + 3x \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 23,
        "points": "05",
        "title": "دراسة قابلية الاشتقاق عند نقطة على اليمين وعلى اليسار ونقطة الزاوية",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = |x - 1|(x + 2)$.
\begin{enumerate}
\item اكتب $f(x)$ دون رمز القيمة المطلقة حسب مجالات $x$. \nuqta{1}
\item ادرس قابلية اشتقاق الدالة $f$ عند $x_0 = 1$ على اليمين وعلى اليسار. \nuqta{2.5}
\item هل $f$ قابلة للاشتقاق عند $x_0 = 1$؟ وما هو التفسير الهندسي للنتيجة (نقطة زاوية ونصفا مماسين)؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. كتابة $f(x)$ دون قيمة مطلقة:}
\begin{itemize}
\item إذا كان $x \ge 1$: $f(x) = (x - 1)(x + 2) = x^2 + x - 2$.
\item إذا كان $x < 1$: $f(x) = -(x - 1)(x + 2) = -x^2 - x + 2$.
\end{itemize} \leavevmode\radarnuqta{1.0}

\khatwa{2. قابلية الاشتقاق عند $x_0 = 1$ ($f(1) = 0$):}
على اليمين ($h > 0$):
\[
\lim_{h \to 0^+} \frac{f(1+h) - f(1)}{h} = \lim_{h \to 0^+} \frac{h(3+h)}{h} = \lim_{h \to 0^+} (3 + h) = 3 = f'_d(1) \leavevmode\radarnuqta{1.25}
\]
على اليسار ($h < 0$):
\[
\lim_{h \to 0^-} \frac{f(1+h) - f(1)}{h} = \lim_{h \to 0^-} \frac{-h(3+h)}{h} = \lim_{h \to 0^-} -(3 + h) = -3 = f'_g(1) \leavevmode\radarnuqta{1.25}
\]

\khatwa{3. الاستنتاج والتفسير الهندسي:}
بما أن $f'_d(1) = 3 \ne f'_g(1) = -3$، فإن الدالة $f$ \textbf{غير قابلة للاشتقاق عند 1}.
\textbf{التفسير الهندسي:} النقطة $A(1, 0)$ هي \textbf{نقطة زاوية} (Point anguleux) لمنحنى $(C_f)$، يقبل عندها نصفي مماسين ميلهما على الترتيب $3$ و $-3$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 24,
        "points": "05",
        "title": "مشتقة مركب الدوال وقاعدة السلسلة لحساب $(u^n)'$ و $(\sqrt{u})'$",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""احسب الدالة المشتقة لكل من الدوال الآتية مع تعيين مجال قابلية الاشتقاق:
\begin{enumerate}
\item $f(x) = (3x^2 - 4x + 1)^4$. \nuqta{1.5}
\item $g(x) = \sqrt{2x^2 + 5}$. \nuqta{1.5}
\item $h(x) = \dfrac{1}{(x^2 + 1)^3}$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. مشتقة $(u^n)' = n u' u^{n-1}$:}
$u(x) = 3x^2 - 4x + 1 \implies u'(x) = 6x - 4 = 2(3x - 2)$.
\[
f'(x) = 4(6x - 4)(3x^2 - 4x + 1)^3 = 8(3x - 2)(3x^2 - 4x + 1)^3 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. مشتقة $(\sqrt{u})' = \dfrac{u'}{2\sqrt{u}}$:}
$u(x) = 2x^2 + 5 > 0$ لكل $x \in \R \implies u'(x) = 4x$.
\[
g'(x) = \frac{4x}{2\sqrt{2x^2 + 5}} = \frac{2x}{\sqrt{2x^2 + 5}} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. مشتقة مقلوب قوة:}
$h(x) = (x^2 + 1)^{-3} \implies h'(x) = -3(2x)(x^2 + 1)^{-4} = \dfrac{-6x}{(x^2 + 1)^4}$. \leavevmode\radarnuqta{2.0}
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 25,
        "points": "05",
        "title": "مركز ومحور تناظر منحنى بياني باستعمال دساتير التناظر",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""\begin{enumerate}
\item أثبت أن المستقيم $(\Delta): x = 2$ هو محور تناظر لمنحنى الدالة $f(x) = x^2 - 4x + 7$ بتحقيق الشرط: $f(2 - h) = f(2 + h)$. \nuqta{2.5}
\item أثبت أن النقطة $\Omega(1; 3)$ هي مركز تناظر لمنحنى الدالة $g(x) = \dfrac{3x + 1}{x - 1}$ بتحقيق الشرط: $g(1 - h) + g(1 + h) = 6$. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات محور التناظر $x = 2$:}
\[
f(2 + h) = (2 + h)^2 - 4(2 + h) + 7 = 4 + 4h + h^2 - 8 - 4h + 7 = h^2 + 3
\]
\[
f(2 - h) = (2 - h)^2 - 4(2 - h) + 7 = 4 - 4h + h^2 - 8 + 4h + 7 = h^2 + 3
\]
بما أن $f(2 - h) = f(2 + h)$ لكل $h \in \R$، فإن المستقيم $x = 2$ هو محور تناظر للمنحنى $(C_f)$. \leavevmode\radarnuqta{2.5}

\khatwa{2. إثبات مركز التناظر $\Omega(1; 3)$:}
لدينا $g(x) = 3 + \dfrac{4}{x - 1}$.
\[
g(1 + h) = 3 + \frac{4}{(1 + h) - 1} = 3 + \frac{4}{h}
\]
\[
g(1 - h) = 3 + \frac{4}{(1 - h) - 1} = 3 - \frac{4}{h}
\]
نجمع:
\[
g(1 + h) + g(1 - h) = \left(3 + \frac{4}{h}\right) + \left(3 - \frac{4}{h}\right) = 6 = 2 \times 3 \leavevmode\radarnuqta{2.5}
\]
الشرط محقق، إذن $\Omega(1; 3)$ هو مركز تناظر للمنحنى $(C_g)$.
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 26,
        "points": "05",
        "title": "التقريب التآلفي لدالة وحساب القيم التقريبية دون حاسبة",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""\begin{enumerate}
\item عيّن أحسن تقريب تآلفي للدالة $f(x) = \sqrt{1 + x}$ بجوار الصفر. \nuqta{2}
\item استنتج قيمة تقريبية لكل من الأعداد: $\sqrt{1.02}$ و $\sqrt{0.98}$. \nuqta{1.5}
\item عيّن أحسن تقريب تآلفي للدالة $g(x) = (1 + x)^3$ بجوار الصفر، واستنتج قيمة تقريبية لـ $(1.003)^3$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. التقريب التآلفي لـ $\sqrt{1+x}$ بجوار $0$:}
$f(0) = \sqrt{1} = 1$.
$f'(x) = \dfrac{1}{2\sqrt{1+x}} \implies f'(0) = \dfrac{1}{2} = 0.5$.
التقريب التآلفي: $f(x) \approx f(0) + x f'(0) \implies \sqrt{1 + x} \approx 1 + \dfrac{1}{2}x$. \leavevmode\radarnuqta{2.0}

\khatwa{2. حساب القيم التقريبية:}
\begin{itemize}
\item $\sqrt{1.02} = \sqrt{1 + 0.02} \approx 1 + \dfrac{0.02}{2} = 1 + 0.01 = 1.01$. \leavevmode\radarnuqta{0.75}
\item $\sqrt{0.98} = \sqrt{1 - 0.02} \approx 1 - \dfrac{0.02}{2} = 1 - 0.01 = 0.99$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{3. دالة المكعب والقيمة التقريبية:}
$g(0) = 1$ و $g'(x) = 3(1+x)^2 \implies g'(0) = 3$.
التقريب: $(1 + x)^3 \approx 1 + 3x$.
من أجل $x = 0.003$:
\[
(1.003)^3 \approx 1 + 3(0.003) = 1 + 0.009 = 1.009 \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 27,
        "points": "05",
        "title": "الربط بين إشارة المشتقة وتغيرات الدالة في مسألة اقتصادية شاملة",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""تنتج مؤسسة يومياً $x$ طناً من الإسمنت ($x \in [1; 10]$).
تُعطى كلفة الإنتاج الإجمالية (بملايين الدنانير) بالدالة:
$C(x) = x^3 - 12x^2 + 45x + 20$.
يُباع الطن الواحد بسعر $24$ مليون دينار.
\begin{enumerate}
\item احسب الكلفة الهامشية $C_m(x) = C'(x)$. \nuqta{1}
\item عبّر عن الإيراد الإجمالي $R(x)$ وعن الربح الصافي $B(x) = R(x) - C(x)$. \nuqta{1.5}
\item احسب $B'(x)$ وادرس إشارتها على المجال $[1; 10]$. \nuqta{1.5}
\item ما هي كمية الإنتاج التي تحقق أكبر ربح ممكن للمؤسسة؟ وما هي قيمة هذا الربح الأقصى؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الكلفة الهامشية $C_m(x)$:}
\[
C_m(x) = C'(x) = 3x^2 - 24x + 45 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. الإيراد والربح الصافي:}
الإيراد الإجمالي: $R(x) = 24x$. \leavevmode\radarnuqta{0.5}
الربح الصافي:
\[
B(x) = 24x - (x^3 - 12x^2 + 45x + 20) = -x^3 + 12x^2 - 21x - 20 \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. مشتقة الربح وإشارتها:}
\[
B'(x) = -3x^2 + 24x - 21 = -3(x^2 - 8x + 7) = -3(x - 1)(x - 7) \leavevmode\radarnuqta{1.0}
\]
على المجال $[1; 10]$:
تنعدم عند $x = 1$ و $x = 7$.
بين $1$ و $7$ المشتقة موجبة، ومن $7$ إلى $10$ المشتقة سالبة. \leavevmode\radarnuqta{0.5}

\khatwa{4. كمية الإنتاج للربح الأقصى:}
يبلغ الربح ذروته عندما $x = 7$ أطنان.
الربح الأقصى:
\[
B(7) = -(7^3) + 12(7^2) - 21(7) - 20 = -343 + 588 - 147 - 20 = 78\text{ مليون دينار} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "2as-serie-ishtiqaq",
        "n": 28,
        "points": "05",
        "title": "حساب نقط تقاطع المماسين العموديين في نقطة مشتركة",
        "fig": false,
        "kind": "",
        "chapters": ["الاشتقاقية"],
        "tex": r"""نعتبر القطع المكافئ $(P)$ ذا المعادلة: $y = x^2 - 4x + 3$.
\begin{enumerate}
\item عيّن معادلتي المماسين للقطع المكافئ $(P)$ الصادرين من النقطة $M(2; -2)$ الواقعة خارج المنحنى. \nuqta{3}
\item تحقّق أن هذين المماسين متعامدان. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. معادلتا المماسين الصادرين من النقطة $M(2, -2)$:}
معادلة المماس عند نقطة تماس فاصلتها $x_0$:
\[
y = f'(x_0)(x - x_0) + f(x_0)
\]
لدينا $f'(x_0) = 2x_0 - 4$ و $f(x_0) = x_0^2 - 4x_0 + 3$.
المماس يمر بالنقطة $M(2, -2)$:
\[
-2 = (2x_0 - 4)(2 - x_0) + (x_0^2 - 4x_0 + 3)
\]
\[
-2 = 4x_0 - 2x_0^2 - 8 + 4x_0 + x_0^2 - 4x_0 + 3 = -x_0^2 + 4x_0 - 5
\]
\[
x_0^2 - 4x_0 + 3 = 0 \implies (x_0 - 1)(x_0 - 3) = 0 \leavevmode\radarnuqta{2.0}
\]
نقطتا التماس هما $x_1 = 1$ و $x_2 = 3$.
\begin{itemize}
\item عند $x_1 = 1$: $m_1 = f'(1) = 2(1) - 4 = -2$.
المعادلة: $y = -2(x - 2) - 2 \implies y = -2x + 2$. \leavevmode\radarnuqta{0.5}
\item عند $x_2 = 3$: $m_2 = f'(3) = 2(3) - 4 = 2$.
المعادلة: $y = 2(x - 2) - 2 \implies y = 2x - 6$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. التحقق من التعامد:}
جداء معاملي التوجيه:
\[
m_1 \times m_2 = (-2) \times 2 = -4 \dots \text{مستقيمان متقاطعان بزاوية دقيقة} \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },

    # ---------------- 2as-serie-mutatalyat (#9 to #23 = 15 exos) ----------------
    {
        "doc": "2as-serie-mutatalyat",
        "n": 9,
        "points": "05",
        "title": "المتتالية الحسابية — تعيين الأساس والحد الأول والحد العام والمجموع",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""$(u_n)$ متتالية حسابية معرفة على $\N$ بحيث: $u_3 = 11$ و $u_7 = 23$.
\begin{enumerate}
\item احسب الأساس $r$ والحد الأول $u_0$. \nuqta{1.5}
\item اكتب عبارة الحد العام $u_n$ بدلالة $n$. \nuqta{1}
\item هل العدد $2027$ حد من حدود المتتالية؟ ما هي رتبته؟ \nuqta{1.25}
\item احسب المجموع: $S = u_0 + u_1 + \dots + u_{50}$. \nuqta{1.25}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الأساس $r$ والحد الأول $u_0$:}
\tadhkir{في المتتالية الحسابية: $u_q = u_p + (q - p)r$.}
\[
u_7 = u_3 + (7 - 3)r \implies 23 = 11 + 4r \implies 4r = 12 \implies r = 3 \leavevmode\radarnuqta{1.0}
\]
حساب $u_0$:
\[
u_3 = u_0 + 3r \implies 11 = u_0 + 3(3) \implies u_0 = 11 - 9 = 2 \leavevmode\radarnuqta{0.5}
\]

\khatwa{2. عبارة الحد العام $u_n$:}
\[
u_n = u_0 + nr = 2 + 3n \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. هل $2027$ حد من حدود المتتالية:}
نحل $u_n = 2027$:
\[
2 + 3n = 2027 \implies 3n = 2025 \implies n = \frac{2025}{3} = 675 \in \N \leavevmode\radarnuqta{0.75}
\]
بما أن $675$ عدد طبيعي، فإن $2027$ هو الحد ذو الدليل $675$ ($u_{675}$)، ورتبته هي $676$. \leavevmode\radarnuqta{0.5}

\khatwa{4. حساب المجموع $S$:}
عدد الحدود هو $50 - 0 + 1 = 51$.
$u_{50} = 2 + 3(50) = 152$.
\[
S = \frac{51}{2}(u_0 + u_{50}) = \frac{51}{2}(2 + 152) = \frac{51}{2}(154) = 51 \times 77 = 3\,927 \leavevmode\radarnuqta{1.25}
\]
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 10,
        "points": "05",
        "title": "المتتالية الهندسية — الأساس والحد الأول والحد العام والمجموع ونهايتها",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""$(v_n)$ متتالية هندسية حدودها موجبة تماماً معرفة على $\N$ بحيث: $v_2 = 18$ و $v_5 = 486$.
\begin{enumerate}
\item عيّن أساس المتتالية $q$ وحدها الأول $v_0$. \nuqta{1.5}
\item اكتب عبارة الحد العام $v_n$ بدلالة $n$. \nuqta{1}
\item احسب المجموع: $S_n = v_0 + v_1 + \dots + v_n$ بدلالة $n$. \nuqta{1.5}
\item عيّن أصغر عدد طبيعي $n$ يحقق: $v_n > 10\,000$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الأساس $q$ والحد الأول $v_0$:}
\tadhkir{في المتتالية الهندسية: $v_q = v_p \times q^{q-p}$.}
\[
v_5 = v_2 \times q^{5-2} \implies 486 = 18 \times q^3 \implies q^3 = \frac{486}{18} = 27 \implies q = 3 \leavevmode\radarnuqta{1.0}
\]
حساب $v_0$:
\[
v_2 = v_0 \times q^2 \implies 18 = v_0 \times 9 \implies v_0 = 2 \leavevmode\radarnuqta{0.5}
\]

\khatwa{2. عبارة الحد العام $v_n$:}
\[
v_n = v_0 \times q^n = 2 \times 3^n \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. المجموع $S_n$:}
\[
S_n = v_0 \frac{1 - q^{n+1}}{1 - q} = 2 \frac{1 - 3^{n+1}}{1 - 3} = 2 \frac{1 - 3^{n+1}}{-2} = 3^{n+1} - 1 \leavevmode\radarnuqta{1.5}
\]

\khatwa{4. تعيين أصغر $n$ بحيث $v_n > 10\,000$:}
$2 \times 3^n > 10\,000 \implies 3^n > 5\,000$.
نجرب قوى 3:
$3^7 = 2\,187$، $3^8 = 6\,561 > 5\,000$.
إذن أصغر عدد طبيعي هو: $n = 8$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 11,
        "points": "05",
        "title": "المتتالية التراجعية الحسابية-الهندسية والاستعانة بمتتالية مساعدة",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(u_n)$ المعرفة على $\N$ بـ: $u_0 = 1$ ومن أجل كل $n \in \N$:
$u_{n+1} = \dfrac{1}{2}u_n + 3$.
لتكن المتتالية المساعدة $(v_n)$ المعرفة بـ: $v_n = u_n - 6$.
\begin{enumerate}
\item أثبت أن $(v_n)$ متتالية هندسية يُطلب تعيين أساسها $q$ وحدها الأول $v_0$. \nuqta{2}
\item اكتب عبارة $v_n$ بدلالة $n$، ثم استنتج عبارة $u_n$ بدلالة $n$. \nuqta{1.5}
\item احسب نهاية المتتالية $(u_n)$ عندما يؤول $n$ إلى $+\infty$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات أن $(v_n)$ هندسية:}
\[
v_{n+1} = u_{n+1} - 6 = \left(\frac{1}{2}u_n + 3\right) - 6 = \frac{1}{2}u_n - 3 = \frac{1}{2}(u_n - 6) = \frac{1}{2}v_n \leavevmode\radarnuqta{1.5}
\]
إذن $(v_n)$ متتالية هندسية أساسها $q = \dfrac{1}{2}$.
حدها الأول:
\[
v_0 = u_0 - 6 = 1 - 6 = -5 \leavevmode\radarnuqta{0.5}
\]

\khatwa{2. عبارتا $v_n$ و $u_n$:}
\[
v_n = v_0 \times q^n = -5\left(\frac{1}{2}\right)^n = -\frac{5}{2^n} \leavevmode\radarnuqta{0.75}
\]
استنتاج $u_n$:
\[
u_n = v_n + 6 = 6 - 5\left(\frac{1}{2}\right)^n \leavevmode\radarnuqta{0.75}
\]

\khatwa{3. نهاية المتتالية $(u_n)$:}
بما أن $|q| = \left|\dfrac{1}{2}\right| < 1$، فإن $\lim_{n \to +\infty} \left(\dfrac{1}{2}\right)^n = 0$.
وعليه:
\[
\lim_{n \to +\infty} u_n = 6 - 5(0) = 6 \leavevmode\radarnuqta{1.5}
\]
المتتالية $(u_n)$ متقاربة نحو $6$.
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 12,
        "points": "05",
        "title": "البرهان بالتراجع — برهان خواص ومتباينات للمتتاليات",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""لتكن المتتالية $(u_n)$ المعرفة بـ: $u_0 = 0$ و $u_{n+1} = \sqrt{2u_n + 3}$ لكل $n \in \N$.
\begin{enumerate}
\item برهن بالتراجع أنه من أجل كل عدد طبيعي $n$: $0 \le u_n < 3$. \nuqta{2}
\item بيّن أن المتتالية $(u_n)$ متزايدة تماماً على $\N$. \nuqta{1.5}
\item استنتج أن المتتالية $(u_n)$ متقاربة، واحسب نهايتها $L$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. البرهان بالتراجع على الخاصية $P(n): 0 \le u_n < 3$:}
\begin{itemize}
\item \textbf{الأساس (التحقق):} من أجل $n = 0$: $u_0 = 0 \implies 0 \le 0 < 3$. الخاصية $P(0)$ صحيحة.
\item \textbf{الوراثة:} نفرض أن $P(n)$ صحيحة أي $0 \le u_n < 3$، ونبرهن أن $P(n+1)$ صحيحة أي $0 \le u_{n+1} < 3$.
لدينا:
\[
0 \le u_n < 3 \implies 0 \le 2u_n < 6 \implies 3 \le 2u_n + 3 < 9 \implies \sqrt{3} \le \sqrt{2u_n + 3} < \sqrt{9} = 3
\]
بما أن $0 \le \sqrt{3}$، فإن: $0 \le u_{n+1} < 3$. الخاصية $P(n+1)$ محققة.
\end{itemize}
إذن حسب مبدأ الاستدلال بالتراجع: $0 \le u_n < 3$ لكل $n \in \N$. \leavevmode\radarnuqta{2.0}

\khatwa{2. إثبات التزايد التام:}
$u_{n+1} - u_n = \sqrt{2u_n + 3} - u_n = \dfrac{2u_n + 3 - u_n^2}{\sqrt{2u_n + 3} + u_n} = \dfrac{-(u_n - 3)(u_n + 1)}{\sqrt{2u_n + 3} + u_n}$.
بما أن $0 \le u_n < 3$، فإن $u_n - 3 < 0 \implies -(u_n - 3) > 0$ والمقام موجب تماماً.
إذن $u_{n+1} - u_n > 0$، فالمتتالية متزايدة تماماً. \leavevmode\radarnuqta{1.5}

\khatwa{3. التقارب والنهاية:}
بما أن $(u_n)$ متزايدة ومحدودة من الأعلى بالعدد 3، فهي متقاربة نحو $L$ حيث $L = \sqrt{2L + 3}$:
\[
L^2 = 2L + 3 \implies L^2 - 2L - 3 = 0 \implies (L - 3)(L + 1) = 0
\]
بما أن $L \ge 0$، فإن: $L = 3$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 13,
        "points": "05",
        "title": "الوسط الحسابي والوسط الهندسي وحل مسائل إيجاد حدود متتابعة",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""\begin{enumerate}
\item لتكن ثلاثة أعداد حقيقية $a$، $b$، و $c$ تشكل بهذا الترتيب حدوداً متتابعة من متتالية حسابية بحيث:
$a + b + c = 27$ و $a \times c = 56$.
عيّن الأعداد $a$، $b$، و $c$. \nuqta{2.5}
\item لتكن ثلاثة أعداد موجبة تماماً $x$، $y$، و $z$ تشكل حدوداً متتابعة من متتالية هندسية بحيث:
$x \times y \times z = 1\,000$ و $x + y + z = 35$.
عيّن الأعداد $x$، $y$، و $z$. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إيجاد حدود المتتالية الحسابية بالوسط الحسابي:}
\tadhkir{إذا كانت $a, b, c$ حدوداً متتابعة من متتالية حسابية، فإن: $a + c = 2b$.}
نعوض في المجموع:
\[
(a + c) + b = 27 \implies 2b + b = 27 \implies 3b = 27 \implies b = 9 \leavevmode\radarnuqta{1.0}
\]
لدينا $a + c = 18$ و $a \times c = 56$.
$a$ و $c$ هما حلا المعادلة: $X^2 - 18X + 56 = 0$.
المميز: $\Delta = 324 - 4(56) = 324 - 224 = 100 = 10^2$.
\[
X_1 = \frac{18 - 10}{2} = 4, \quad X_2 = \frac{18 + 10}{2} = 14 \leavevmode\radarnuqta{1.0}
\]
إذن: $(a, b, c) = (4, 9, 14)$ أو $(14, 9, 4)$. \leavevmode\radarnuqta{0.5}

\khatwa{2. إيجاد حدود المتتالية الهندسية بالوسط الهندسي:}
\tadhkir{إذا كانت $x, y, z$ حدوداً متتابعة من متتالية هندسية موجبة، فإن: $x \times z = y^2$.}
نعوض في الجداء:
\[
(x \times z) \times y = y^2 \times y = y^3 = 1\,000 \implies y = 10 \leavevmode\radarnuqta{1.0}
\]
لدينا $x + z = 35 - 10 = 25$ و $x \times z = y^2 = 100$.
$x$ و $z$ حلا: $X^2 - 25X + 100 = 0 \implies (X - 5)(X - 20) = 0$.
إذن: $(x, y, z) = (5, 10, 20)$ أو $(20, 10, 5)$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 14,
        "points": "05",
        "title": "متتالية تراجعية ومقاربة المتتالية المساعدة الهندسية",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""لتكن المتتالية $(u_n)$ المعرفة بـ $u_0 = 1$ ومن أجل كل $n \in \N$: $u_{n+1} = \dfrac{1}{3}u_n + 2$.
\begin{enumerate}
\item احسب كلاً من $u_1$ و $u_2$. \nuqta{1}
\item نضع من أجل كل $n \in \N$: $v_n = u_n - 3$.
أثبت أن $(v_n)$ متتالية هندسية يُطلب تعيين أساسها وحدها الأول. \nuqta{2}
\item عبّر عن $v_n$ ثم $u_n$ بدلالة $n$، واحسب $\lim_{n \to +\infty} u_n$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب $u_1$ و $u_2$:}
\[
u_1 = \frac{1}{3}u_0 + 2 = \frac{1}{3}(1) + 2 = \frac{7}{3} \approx 2.33 \leavevmode\radarnuqta{0.5}
\]
\[
u_2 = \frac{1}{3}u_1 + 2 = \frac{1}{3}\left(\frac{7}{3}\right) + 2 = \frac{7}{9} + \frac{18}{9} = \frac{25}{9} \approx 2.78 \leavevmode\radarnuqta{0.5}
\]

\khatwa{2. إثبات أن $(v_n)$ هندسية:}
\[
v_{n+1} = u_{n+1} - 3 = \left(\frac{1}{3}u_n + 2\right) - 3 = \frac{1}{3}u_n - 1 = \frac{1}{3}(u_n - 3) = \frac{1}{3}v_n \leavevmode\radarnuqta{1.5}
\]
إذن $(v_n)$ متتالية هندسية أساسها $q = \dfrac{1}{3}$ وحدها الأول $v_0 = u_0 - 3 = 1 - 3 = -2$. \leavevmode\radarnuqta{0.5}

\khatwa{3. عبارة $v_n$ و $u_n$ والنهاية:}
عبارة الحد العام: $v_n = v_0 \times q^n = -2 \left(\dfrac{1}{3}\right)^n$. \leavevmode\radarnuqta{0.75}
بما أن $v_n = u_n - 3 \implies u_n = v_n + 3 = 3 - 2\left(\dfrac{1}{3}\right)^n$. \leavevmode\radarnuqta{0.75}
بما أن $-1 < \dfrac{1}{3} < 1$ فإن $\lim_{n \to +\infty} \left(\dfrac{1}{3}\right)^n = 0$.
إذن: $\lim_{n \to +\infty} u_n = 3$. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 15,
        "points": "05",
        "title": "حساب مجاميع متتاليات هندسية وحسابية مركبة",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية الهندسية $(v_n)$ حيث $v_n = 2 \times 3^n$، والمتتالية الحسابية $(w_n)$ حيث $w_n = 4n - 1$.
\begin{enumerate}
\item احسب المجموع $S_n = v_0 + v_1 + \dots + v_n$ بدلالة $n$. \nuqta{2}
\item احسب المجموع $T_n = w_0 + w_1 + \dots + w_n$ بدلالة $n$. \nuqta{1.5}
\item استنتج المجموع $E_n = (v_0 + w_0) + (v_1 + w_1) + \dots + (v_n + w_n)$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المجموع $S_n$:}
عدد الحدود هو $n + 1$.
أساس المتتالية $(v_n)$ هو $q = 3 \ne 1$ وحدها الأول $v_0 = 2 \times 3^0 = 2$.
\[
S_n = v_0 \frac{q^{n+1} - 1}{q - 1} = 2 \frac{3^{n+1} - 1}{3 - 1} = 2 \frac{3^{n+1} - 1}{2} = 3^{n+1} - 1 \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. حساب المجموع $T_n$:}
حدود المتتالية الحسابية عددها $n + 1$.
حدها الأول $w_0 = -1$ وحدها الأخير $w_n = 4n - 1$.
\[
T_n = \frac{n + 1}{2} (w_0 + w_n) = \frac{n + 1}{2} (-1 + 4n - 1) = \frac{n + 1}{2} (4n - 2) = (n + 1)(2n - 1) \leavevmode\radarnuqta{1.5}
\]
\[
T_n = 2n^2 + n - 1
\]

\khatwa{3. استنتاج المجموع $E_n$:}
باستعمال خطية الجمع:
\[
E_n = \sum_{k=0}^n (v_k + w_k) = \sum_{k=0}^n v_k + \sum_{k=0}^n w_k = S_n + T_n \leavevmode\radarnuqta{1.0}
\]
\[
E_n = (3^{n+1} - 1) + (2n^2 + n - 1) = 3^{n+1} + 2n^2 + n - 2 \leavevmode\radarnuqta{0.5}
\]
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 16,
        "points": "05",
        "title": "متتالية متقاربة محدودة ودراسة اتجاه التغير",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""لتكن المتتالية $(u_n)$ معرفة بالعبارة الصريحة: $u_n = \dfrac{2n - 1}{n + 3}$ من أجل كل $n \in \N$.
\begin{enumerate}
\item احسب الحدود $u_0$، $u_1$، و $u_2$. \nuqta{1}
\item ادرس اتجاه تغير المتتالية $(u_n)$. \nuqta{2}
\item أثبت أن المتتالية $(u_n)$ محدودة من الأدنى بـ $-\dfrac{1}{3}$ ومن الأعلى بـ $2$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الحدود الأولى:}
\[
u_0 = \frac{2(0) - 1}{0 + 3} = -\frac{1}{3}, \quad u_1 = \frac{2(1) - 1}{1 + 3} = \frac{1}{4}, \quad u_2 = \frac{2(2) - 1}{2 + 3} = \frac{3}{5} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. دراسة اتجاه التغير:}
ندرس إشارة الفرق $u_{n+1} - u_n$:
\[
u_{n+1} - u_n = \frac{2(n+1) - 1}{(n+1) + 3} - \frac{2n - 1}{n + 3} = \frac{2n + 1}{n + 4} - \frac{2n - 1}{n + 3}
\]
نوحد المقامات:
\[
u_{n+1} - u_n = \frac{(2n + 1)(n + 3) - (2n - 1)(n + 4)}{(n + 4)(n + 3)}
\]
\[
(2n + 1)(n + 3) = 2n^2 + 7n + 3, \quad (2n - 1)(n + 4) = 2n^2 + 7n - 4
\]
\[
u_{n+1} - u_n = \frac{(2n^2 + 7n + 3) - (2n^2 + 7n - 4)}{(n + 4)(n + 3)} = \frac{7}{(n + 4)(n + 3)} > 0 \leavevmode\radarnuqta{1.5}
\]
بما أن الفرق موجب تماماً لكل $n \in \N$، فإن المتتالية $(u_n)$ متزايدة تماماً على $\N$. \leavevmode\radarnuqta{0.5}

\khatwa{3. إثبات أن المتتالية محدودة:}
بما أن $(u_n)$ متزايدة تماماً، فإن حدها الأول هو أصغر قيمة:
$u_n \ge u_0 \implies u_n \ge -\dfrac{1}{3}$، إذن هي محدودة من الأدنى بـ $-\dfrac{1}{3}$. \leavevmode\radarnuqta{1.0}
من جهة ثانية:
\[
2 - u_n = 2 - \frac{2n - 1}{n + 3} = \frac{2n + 6 - 2n + 1}{n + 3} = \frac{7}{n + 3} > 0
\]
إذن $u_n < 2$ لكل $n \in \N$، فهي محدودة من الأعلى بالعدد 2. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 17,
        "points": "05",
        "title": "متتالية متراجعة كسرية والاستعانة بالمتتالية المقلوبة",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""لتكن المتتالية $(u_n)$ معرفة بـ $u_0 = 1$ ومن أجل كل $n \in \N$: $u_{n+1} = \dfrac{u_n}{1 + 2u_n}$.
\begin{enumerate}
\item بيّن بالبرهان بالتراجع أن $u_n > 0$ لكل $n \in \N$. \nuqta{1.5}
\item نضع من أجل كل $n \in \N$: $v_n = \dfrac{1}{u_n}$.
أثبت أن $(v_n)$ متتالية حسابية يطلب تعيين أساسها وحدها الأول. \nuqta{2}
\item استنتج عبارة $v_n$ ثم $u_n$ بدلالة $n$، واحسب $\lim_{n \to +\infty} u_n$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. البرهان بالتراجع أن $u_n > 0$:}
\begin{itemize}
\item من أجل $n = 0$: $u_0 = 1 > 0$، الخاصية محققة.
\item نفرض أن $u_n > 0$. بما أن $u_n > 0$ فإن البسط موجب، والمقام $1 + 2u_n > 1 > 0$، إذن حاصل القسمة $u_{n+1} > 0$.
\end{itemize}
إذن حسب مبدأ الاستدلال بالتراجع: $u_n > 0$ لكل $n \in \N$. \leavevmode\radarnuqta{1.5}

\khatwa{2. إثبات أن $(v_n)$ متتالية حسابية:}
\[
v_{n+1} = \frac{1}{u_{n+1}} = \frac{1 + 2u_n}{u_n} = \frac{1}{u_n} + 2 = v_n + 2 \leavevmode\radarnuqta{1.5}
\]
إذن $(v_n)$ متتالية حسابية أساسها $r = 2$ وحدها الأول $v_0 = \dfrac{1}{u_0} = 1$. \leavevmode\radarnuqta{0.5}

\khatwa{3. عبارة الحد العام والنهاية:}
عبارة $v_n$: $v_n = v_0 + n r = 1 + 2n$. \leavevmode\radarnuqta{0.5}
عبارة $u_n$: $u_n = \dfrac{1}{v_n} = \dfrac{1}{2n + 1}$. \leavevmode\radarnuqta{0.5}
النهاية:
\[
\lim_{n \to +\infty} u_n = \lim_{n \to +\infty} \frac{1}{2n + 1} = 0 \leavevmode\radarnuqta{0.5}
\]
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 18,
        "points": "05",
        "title": "مسألة واقعية: التمويل والادخار البنكي بنظام الفائدة البسيطة والمركبة",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""أودع شخص مبلغ $100\,000\text{ دج}$ في بنك في بداية سنة 2020، ويقترح البنك خيارين لتنمية الرصيد:
\begin{itemize}
\item \textbf{الخيار (أ):} فائدة سنوية ثابتة قدرها $5\,000\text{ دج}$ تُضاف في نهاية كل سنة.
\item \textbf{الخيار (ب):} فائدة مركبة بنسبة $4\%$ سنوياً تُضاف إلى رصيد السنة السابقة.
\end{itemize}
نرمز بـ $u_n$ لرصيد الخيار (أ) و $v_n$ لرصيد الخيار (ب) بعد مرور $n$ سنة.
\begin{enumerate}
\item بيّن طبيعة كل من المتتاليتين $(u_n)$ و $(v_n)$، ثم اكتب عبارة كل منهما بدلالة $n$. \nuqta{2}
\item احسب رصيد كل خيار في بداية سنة 2026 ($n = 6$). \nuqta{1.5}
\item ابتداءً من أي سنة يصبح الخيار (ب) أكثر ربحاً من الخيار (أ)؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. طبيعة المتتاليتين وعبارة الحد العام:}
\begin{itemize}
\item \textbf{الخيار (أ):} في كل سنة يضاف مبلغ ثابت قدره $5\,000\text{ دج}$، إذن:
$u_{n+1} = u_n + 5\,000$.
المتتالية $(u_n)$ حسابية حدها الأول $u_0 = 100\,000$ وأساسها $r = 5\,000$.
عبارتها: $u_n = 100\,000 + 5\,000 n$. \leavevmode\radarnuqta{1.0}
\item \textbf{الخيار (ب):} زيادة بنسبة $4\%$ تعني الضرب في المعامل $1 + \dfrac{4}{100} = 1.04$.
$v_{n+1} = 1.04 v_n$.
المتتالية $(v_n)$ هندسية حدها الأول $v_0 = 100\,000$ وأساسها $q = 1.04$.
عبارتها: $v_n = 100\,000 \times (1.04)^n$. \leavevmode\radarnuqta{1.0}
\end{itemize}

\khatwa{2. حساب الرصيد في سنة 2026 ($n = 6$):}
\begin{itemize}
\item الخيار (أ): $u_6 = 100\,000 + 5\,000(6) = 100\,000 + 30\,000 = 130\,000\text{ دج}$. \leavevmode\radarnuqta{0.75}
\item الخيار (ب): $v_6 = 100\,000 \times (1.04)^6 \approx 100\,000 \times 1.2653 = 126\,532\text{ دج}$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{3. تحديد السنة التي يتفوق فيها الخيار (ب):}
نبحث عن أصغر عدد طبيعي $n$ يحقق $v_n > u_n$:
\begin{itemize}
\item من أجل $n = 9$: $u_9 = 100\,000 + 45\,000 = 145\,000$؛ $v_9 = 100\,000 \times (1.04)^9 \approx 142\,331$ ($u_9 > v_9$).
\item من أجل $n = 10$: $u_{10} = 150\,000$؛ $v_{10} = 100\,000 \times (1.04)^{10} \approx 148\,024$ ($u_{10} > v_{10}$).
\item من أجل $n = 11$: $u_{11} = 155\,000$؛ $v_{11} = 100\,000 \times (1.04)^{11} \approx 153\,945$.
\item من أجل $n = 12$: $u_{12} = 160\,000$؛ $v_{12} = 100\,000 \times (1.04)^{12} \approx 160\,103$ ($v_{12} > u_{12}$).
\end{itemize}
إذن ابتداءً من السنة $2020 + 12 = 2032$ يصبح الخيار (ب) أكثر ربحاً. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 19,
        "points": "05",
        "title": "متتالية تراجعية وإثبات التقارب بحساب فرق الحدود",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(u_n)$ المعرفة بحدها الأول $u_0 = 4$ ومن أجل كل $n \in \N$: $u_{n+1} = \dfrac{1}{2}u_n + 1$.
\begin{enumerate}
\item احسب $u_1$، $u_2$، و $u_3$. \nuqta{1}
\item برهن بالتراجع أن $u_n > 2$ لكل $n \in \N$. \nuqta{1.5}
\item بيّن أن المتتالية $(u_n)$ متناقصة تماماً، واستنتج أنها متقاربة. \nuqta{1.5}
\item احسب نهاية المتتالية $(u_n)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الحدود الأولى:}
\[
u_1 = \frac{1}{2}(4) + 1 = 3, \quad u_2 = \frac{1}{2}(3) + 1 = 2.5, \quad u_3 = \frac{1}{2}(2.5) + 1 = 2.25 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. البرهان بالتراجع أن $u_n > 2$:}
\begin{itemize}
\item $n = 0$: $u_0 = 4 > 2$ محققة.
\item نفرض $u_n > 2$.
$u_{n+1} - 2 = \dfrac{1}{2}u_n + 1 - 2 = \dfrac{1}{2}u_n - 1 = \dfrac{1}{2}(u_n - 2)$.
بما أن $u_n - 2 > 0$ فإن $u_{n+1} - 2 > 0 \implies u_{n+1} > 2$.
\end{itemize}
إذن لكل $n \in \N$: $u_n > 2$. \leavevmode\radarnuqta{1.5}

\khatwa{3. إثبات التناقص التام والتقارب:}
\[
u_{n+1} - u_n = \left(\frac{1}{2}u_n + 1\right) - u_n = -\frac{1}{2}u_n + 1 = -\frac{1}{2}(u_n - 2)
\]
بما أن $u_n > 2 \implies u_n - 2 > 0 \implies u_{n+1} - u_n < 0$.
إذن المتتالية $(u_n)$ متناقصة تماماً. \leavevmode\radarnuqta{1.0}
بما أن $(u_n)$ متناقصة ومحدودة من الأدنى بـ 2، فهي متقاربة نحو عدد حقيقي $L \ge 2$. \leavevmode\radarnuqta{0.5}

\khatwa{4. حساب النهاية $L$:}
بما أن $(u_n)$ متقاربة، فإن $L = \dfrac{1}{2}L + 1 \implies \dfrac{1}{2}L = 1 \implies L = 2$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 20,
        "points": "05",
        "title": "متتالية هندسية متناوبة الإشارة ودراسة السلوك الحدي",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(u_n)$ المعرفة على $\N$ بـ: $u_n = 5 \times \left(-\dfrac{1}{2}\right)^n$.
\begin{enumerate}
\item احسب الحدود: $u_0$، $u_1$، $u_2$، و $u_3$. ماذا تلاحظ بخصوص إشارة الحدود؟ \nuqta{1.5}
\item بيّن أن المتتالية ليست رتيبة (ليست متزايدة وليست متناقصة). \nuqta{1.5}
\item بيّن أن $|u_n| = \dfrac{5}{2^n}$، ثم استنتج أن $\lim_{n \to +\infty} u_n = 0$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الحدود وملاحظة الإشارة:}
\[
u_0 = 5 \times 1 = 5, \quad u_1 = 5 \times \left(-\frac{1}{2}\right) = -2.5,
\]
\[
u_2 = 5 \times \frac{1}{4} = 1.25, \quad u_3 = 5 \times \left(-\frac{1}{8}\right) = -0.625 \leavevmode\radarnuqta{1.0}
\]
نلاحظ أن إشارة الحدود تتناوب بين الموجب والسالب لأن الأساس سالب. \leavevmode\radarnuqta{0.5}

\khatwa{2. إثبات عدم الرتابة:}
لدينا $u_0 = 5 > u_1 = -2.5$، إذن المتتالية ليست متزايدة.
ولدينا $u_1 = -2.5 < u_2 = 1.25$، إذن المتتالية ليست متناقصة.
بالتالي المتتالية $(u_n)$ ليست رتيبة. \leavevmode\radarnuqta{1.5}

\khatwa{3. حساب النهاية باستعمال القيمة المطلقة:}
لدينا:
\[
|u_n| = \left|5 \times \left(-\frac{1}{2}\right)^n\right| = 5 \times \left|\left(-\frac{1}{2}\right)\right|^n = 5 \times \left(\frac{1}{2}\right)^n = \frac{5}{2^n} \leavevmode\radarnuqta{1.0}
\]
بما أن $\lim_{n \to +\infty} 2^n = +\infty$ فإن:
\[
\lim_{n \to +\infty} |u_n| = \lim_{n \to +\infty} \frac{5}{2^n} = 0 \leavevmode\radarnuqta{0.5}
\]
وحسب مبرهنة النهاية بالقيمة المطلقة: إذا كانت $\lim_{n \to +\infty} |u_n| = 0$ فإن $\lim_{n \to +\infty} u_n = 0$. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 21,
        "points": "05",
        "title": "دراسة متتالية متولدة عن نموذج تكاثر حيوي (أرنب فيبوناتشي)",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(F_n)$ المعرفة بـ $F_0 = 0$، $F_1 = 1$، ومن أجل كل $n \in \N$:
$F_{n+2} = F_{n+1} + F_n$.
\begin{enumerate}
\item احسب الحدود: $F_2$، $F_3$، $F_4$، $F_5$، و $F_6$. \nuqta{1.5}
\item أثبت بالبرهان بالتراجع أنه من أجل كل $n \ge 1$:
$F_1 + F_2 + \dots + F_n = F_{n+2} - 1$. \nuqta{2}
\item نضع من أجل كل $n \ge 1$: $R_n = \dfrac{F_{n+1}}{F_n}$. احسب $R_1$، $R_2$، $R_3$، $R_4$، وماذا تلاحظ؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الحدود الأولى:}
\[
F_2 = F_1 + F_0 = 1 + 0 = 1
\]
\[
F_3 = F_2 + F_1 = 1 + 1 = 2
\]
\[
F_4 = F_3 + F_2 = 2 + 1 = 3
\]
\[
F_5 = F_4 + F_3 = 3 + 2 = 5
\]
\[
F_6 = F_5 + F_4 = 5 + 3 = 8 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. البرهان بالتراجع على مجموع الحدود:}
الخاصية $P(n): \sum_{k=1}^n F_k = F_{n+2} - 1$.
\begin{itemize}
\item من أجل $n = 1$: الطرف الأول $F_1 = 1$. الطرف الثاني $F_3 - 1 = 2 - 1 = 1$. الخاصية $P(1)$ صحيحة.
\item نفرض $P(n)$ صحيحة ونبرهن $P(n+1)$:
\[
\sum_{k=1}^{n+1} F_k = \left(\sum_{k=1}^n F_k\right) + F_{n+1} = (F_{n+2} - 1) + F_{n+1} = (F_{n+2} + F_{n+1}) - 1
\]
حسب تعريف المتتالية $F_{n+2} + F_{n+1} = F_{n+3}$.
إذن: $\sum_{k=1}^{n+1} F_k = F_{n+3} - 1$. فالخاصية $P(n+1)$ محققة.
\end{itemize}
إذن لكل $n \ge 1$: $\sum_{k=1}^n F_k = F_{n+2} - 1$. \leavevmode\radarnuqta{2.0}

\khatwa{3. حساب النسب $R_n$:}
\[
R_1 = \frac{F_2}{F_1} = \frac{1}{1} = 1, \quad R_2 = \frac{F_3}{F_2} = \frac{2}{1} = 2
\]
\[
R_3 = \frac{F_4}{F_3} = \frac{3}{2} = 1.5, \quad R_4 = \frac{F_5}{F_4} = \frac{5}{3} \approx 1.667 \leavevmode\radarnuqta{1.0}
\]
نلاحظ أن النسب تقترب تدريجياً وبشكل متناوب من النسبة الذهبية $\varphi = \dfrac{1 + \sqrt{5}}{2} \approx 1.618$. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 22,
        "points": "05",
        "title": "متتالية تراجعية وتعيين الثابت لتبسيطها إلى هندسية",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(u_n)$ المعرفة بحدها الأول $u_0 = 5$ ومن أجل كل $n \in \N$: $u_{n+1} = 3u_n - 4$.
\begin{enumerate}
\item عيّن العدد الحقيقي $\alpha$ حتى تكون المتتالية $(v_n)$ المعرفة بـ $v_n = u_n - \alpha$ هندسية أساسها $3$. \nuqta{2}
\item اكتب عبارة $v_n$ بدلالة $n$. \nuqta{1}
\item استنتج عبارة $u_n$ بدلالة $n$، واحسب $\lim_{n \to +\infty} u_n$. \nuqta{1}
\item احسب المجموع $S_n = u_0 + u_1 + \dots + u_n$ بدلالة $n$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تعيين العدد الحقيقي $\alpha$:}
لدينا $v_{n+1} = u_{n+1} - \alpha = (3u_n - 4) - \alpha = 3u_n - (4 + \alpha)$.
نريد $v_{n+1} = 3 v_n = 3(u_n - \alpha) = 3u_n - 3\alpha$.
بالمطابقة: $3\alpha = 4 + \alpha \implies 2\alpha = 4 \implies \alpha = 2$. \leavevmode\radarnuqta{2.0}

\khatwa{2. عبارة $v_n$ بدلالة $n$:}
بما أن $\alpha = 2$، فإن $(v_n)$ متتالية هندسية أساسها $q = 3$.
حدها الأول: $v_0 = u_0 - 2 = 5 - 2 = 3$.
عبارة الحد العام: $v_n = 3 \times 3^n = 3^{n+1}$. \leavevmode\radarnuqta{1.0}

\khatwa{3. عبارة $u_n$ والنهاية:}
لدينا $u_n = v_n + 2 = 3^{n+1} + 2$. \leavevmode\radarnuqta{0.5}
بما أن $3 > 1$ فإن $\lim_{n \to +\infty} 3^{n+1} = +\infty$، ومنه: $\lim_{n \to +\infty} u_n = +\infty$. \leavevmode\radarnuqta{0.5}

\khatwa{4. حساب المجموع $S_n$:}
\[
S_n = \sum_{k=0}^n u_k = \sum_{k=0}^n (v_k + 2) = \sum_{k=0}^n v_k + \sum_{k=0}^n 2
\]
\[
\sum_{k=0}^n v_k = v_0 \frac{3^{n+1} - 1}{3 - 1} = 3 \frac{3^{n+1} - 1}{2}
\]
\[
\sum_{k=0}^n 2 = 2(n + 1)
\]
إذن: $S_n = \dfrac{3}{2}(3^{n+1} - 1) + 2(n + 1)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "2as-serie-mutatalyat",
        "n": 23,
        "points": "05",
        "title": "متتالية مجموع الأعداد الطبيعية الفردية ومربع عدد",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية الحسابية للأعداد الطبيعية الفردية: $u_n = 2n + 1$ معرفة على $\N$.
\begin{enumerate}
\item عيّن أساس هذه المتتالية وحدها الأول $u_0$. \nuqta{1}
\item احسب المجموع $S_n = u_0 + u_1 + \dots + u_{n-1}$ بدلالة $n$ (حيث $n \ge 1$). \nuqta{2}
\item أثبت هندسياً وجبرياً أن مجموع أول $n$ عدداً فردياً متتالياً هو دائماً مربع تام ($n^2$). \nuqta{1}
\item استنتج قيمة المجموع: $1 + 3 + 5 + \dots + 99$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الأساس والحد الأول:}
$u_0 = 2(0) + 1 = 1$.
$u_{n+1} - u_n = 2(n+1) + 1 - (2n + 1) = 2$.
الأساس هو $r = 2$ والحد الأول هو $u_0 = 1$. \leavevmode\radarnuqta{1.0}

\khatwa{2. حساب المجموع $S_n$:}
المجموع يحتوي على $n$ حداً من متتالية حسابية:
حدها الأول هو $u_0 = 1$، وحدها الأخير هو $u_{n-1} = 2(n-1) + 1 = 2n - 1$.
\[
S_n = \frac{n}{2} (u_0 + u_{n-1}) = \frac{n}{2} (1 + 2n - 1) = \frac{n}{2} (2n) = n^2 \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. التفسير الهندسي والجبري للمربع التام:}
\begin{itemize}
\item جبرياً: تم إثبات أن $S_n = n^2$ مباشرة من قانون مجموع حدود متتالية حسابية.
\item هندسياً: إذا مثلنا الأعداد كنقاط تشكل أطواقاً بزاوية قائمة (Gnomon) حول مربع من النقط، فإن إضافة الطوق ذي الرتبة $k$ الذي يحتوي على $2k + 1$ نقطة إلى مربع ذي ضلع $k$ يعطي مربعاً جديداً ذا ضلع $k + 1$ بمساحة $(k+1)^2$. \leavevmode\radarnuqta{1.0}
\end{itemize}

\khatwa{4. حساب المجموع حتى 99:}
الحد الأخير هو $99 = 2n - 1 \implies 2n = 100 \implies n = 50$.
إذن:
\[
1 + 3 + 5 + \dots + 99 = S_{50} = 50^2 = 2\,500 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    }
]
