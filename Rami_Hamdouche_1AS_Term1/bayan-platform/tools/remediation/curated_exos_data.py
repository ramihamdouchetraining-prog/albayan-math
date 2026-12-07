# -*- coding: utf-8 -*-
"""
Pedagogical enrichment and curation for the superficial / very short exercises (<250 chars or <=1 question).
Transforms brief 1-line flashcards into multi-step, comprehensive exam-ready exercises aligned with the Algerian curriculum.
"""

CURATED_EXERCISES = {
    # ---------------- 1AS: الأشعة والهندسة التحليلية ----------------
    "1as-serie-ashiaa#1": {
        "title": "تبسيط المجموع الشعاعي وعلاقة شال",
        "points": "4",
        "tex": r"""\begin{questions}
  \item بسّط المجاميع الشعاعية التالية باستعمال علاقة شال وخواص متوازي الأضلاع:
  \begin{enumerate}
    \item $\vec{u} = \vect{AB} + \vect{CA} + \vect{BC}$. \nuqta{0.75}
    \item $\vec{v} = \vect{MN} - \vect{PN} + \vect{PM}$. \nuqta{0.75}
  \end{enumerate}
  \item ليكن $ABCD$ متوازي أضلاع مركزه $O$.
  \begin{enumerate}
    \item أثبت أن: $\vect{OA} + \vect{OB} + \vect{OC} + \vect{OD} = \vec{0}$. \nuqta{1.0}
    \item بيّن أنه من أجل أية نقطة $M$ من المستوي: $\vect{MA} + \vect{MC} = \vect{MB} + \vect{MD}$. \nuqta{1.0}
    \item عيّن مجموعة النقط $M$ من المستوي بحيث: $\|\vect{MA} + \vect{MC}\| = \|\vect{MB} + \vect{MD}\|$. \nuqta{0.5}
  \end{enumerate}
\end{questions}
\begin{solution}
\tadhkir{علاقة شال: من أجل كل ثلاث نقط $A$، $B$، $C$ في المستوي: $\vect{AB} + \vect{BC} = \vect{AC}$. معاكس شعاع هو: $-\vect{PN} = \vect{NP}$.}
\khatwa{1. تبسيط المجاميع الشعاعية:}
\begin{enumerate}
  \item $\vec{u} = \vect{AB} + \vect{BC} + \vect{CA} = \vect{AC} + \vect{CA} = \vect{AA} = \vec{0}$. \nuqta{0.75}
  \item $\vec{v} = \vect{MN} + \vect{NP} + \vect{PM} = \vect{MP} + \vect{PM} = \vect{MM} = \vec{0}$. \nuqta{0.75}
\end{enumerate}
\khatwa{2. خواص مركز متوازي الأضلاع ومجموعة النقط:}
\begin{enumerate}
  \item بما أن $O$ مركز متوازي الأضلاع $ABCD$ فإن $O$ منتصف القطرين $[AC]$ و $[BD]$. إذن: $\vect{OA} + \vect{OC} = \vec{0}$ و $\vect{OB} + \vect{OD} = \vec{0}$. بالجمع نجد: $\vect{OA} + \vect{OB} + \vect{OC} + \vect{OD} = \vec{0}$. \nuqta{1.0}
  \item باستعمال علاقة شال بإدخال النقطة $O$:
  $\vect{MA} + \vect{MC} = (\vect{MO} + \vect{OA}) + (\vect{MO} + \vect{OC}) = 2\vect{MO} + (\vect{OA} + \vect{OC}) = 2\vect{MO}$.
  وبالمثل: $\vect{MB} + \vect{MD} = 2\vect{MO} + (\vect{OB} + \vect{OD}) = 2\vect{MO}$. إذن: $\vect{MA} + \vect{MC} = \vect{MB} + \vect{MD}$. \nuqta{1.0}
  \item المساواة محققة من أجل أية نقطة $M$ من المستوي، إذن مجموعة النقط $M$ هي كامل المستوي. \nuqta{0.5}
\end{enumerate}
\end{solution}"""
    },

    "1as-serie-ashiaa#4": {
        "title": "مركز ثقل مثلث وإحداثياته التحليلية",
        "points": "4",
        "tex": r"""في المستوي المنسوب إلى معلم متعامد ومتجانس $(O; \vec{\imath}, \vec{\jmath})$، نعتبر النقط $A(-2, 1)$، $B(3, 4)$، و $C(1, -2)$.
\begin{questions}
  \item احسب إحداثيي النقطة $G$ المعرفة بالعلاقة: $\vect{GA} + \vect{GB} + \vect{GC} = \vec{0}$، وبيّن أنها مركز ثقل المثلث $ABC$. \nuqta{1.5}
  \item لتكن النقطة $A'$ منتصف الضلع $[BC]$.
  \begin{enumerate}
    \item احسب إحداثيي النقطة $A'$. \nuqta{0.75}
    \item أثبت تحليلياً وشعاعياً أن النقط $A$، $G$، و $A'$ في استقامية، وأن $\vect{AG} = \frac{2}{3}\vect{AA'}$. \nuqta{1.0}
  \end{enumerate}
  \item عيّن إحداثيي النقطة $D$ بحيث يكون الرباعي $ABDC$ متوازي أضلاع. \nuqta{0.75}
\end{questions}
\begin{solution}
\tadhkir{مركز ثقل المثلث $ABC$ ذي الرؤوس $(x_A, y_A)$، $(x_B, y_B)$، $(x_C, y_C)$ يحقق: $x_G = \frac{x_A + x_B + x_C}{3}$ و $y_G = \frac{y_A + y_B + y_C}{3}$.}
\khatwa{1. تعيين إحداثيي $G$:}
$x_G = \frac{-2 + 3 + 1}{3} = \frac{2}{3}$ ، $y_G = \frac{1 + 4 - 2}{3} = \frac{3}{3} = 1$. إذن $G\left(\frac{2}{3}, 1\right)$. \nuqta{1.5}
\khatwa{2. منتصف القطعة والاستقامية:}
\begin{enumerate}
  \item $A'$ منتصف $[BC]$: $x_{A'} = \frac{3 + 1}{2} = 2$ ، $y_{A'} = \frac{4 - 2}{2} = 1$. إذن $A'(2, 1)$. \nuqta{0.75}
  \item مركبات الأشعة: $\vect{AA'}\begin{pmatrix} 2 - (-2) \\ 1 - 1 \end{pmatrix} = \begin{pmatrix} 4 \\ 0 \end{pmatrix}$ ، $\vect{AG}\begin{pmatrix} \frac{2}{3} - (-2) \\ 1 - 1 \end{pmatrix} = \begin{pmatrix} \frac{8}{3} \\ 0 \end{pmatrix}$.
  نلاحظ أن $\vect{AG} = \frac{2}{3}\vect{AA'}$، فالشعان مرتبطان خطياً والنقط $A, G, A'$ على استقامة واحدة. \nuqta{1.0}
\end{enumerate}
\khatwa{3. تعيين النقطة $D$:}
$ABDC$ متوازي أضلاع يكافئ $\vect{AB} = \vect{CD}$.
$\vect{AB}\begin{pmatrix} 5 \\ 3 \end{pmatrix}$ ، $\vect{CD}\begin{pmatrix} x_D - 1 \\ y_D + 2 \end{pmatrix} \implies x_D = 6$ و $y_D = 1$. إذن $D(6, 1)$. \nuqta{0.75}
\end{solution}"""
    },

    "1as-serie-ashiaa#5": {
        "title": "الإنشاء الشعاعي ومتوازي الأضلاع",
        "points": "4",
        "tex": r"""ليكن $ABC$ مثلثاً كيفياً في المستوي.
\begin{questions}
  \item أنشئ النقطتين $M$ و $N$ المعرفتين بالعلاقتين الشعاعيتين:
  \[
  \vect{AM} = \vect{AB} + \vect{AC} \quad \text{و} \quad \vect{AN} = \vect{AB} - \vect{AC}
  \] \nuqta{1.5}
  \item بيّن طبيعة كل من الرباعيين $ABMC$ و $ABCN$. \nuqta{1.5}
  \item أثبت أن النقطة $B$ هي منتصف القطعة المستقيمة $[MN]$. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{قاعدة متوازي الأضلاع: $\vect{AB} + \vect{AC} = \vect{AM}$ تعني أن $M$ هي الرأس الرابع لمتوازي الأضلاع $ABMC$.}
\khatwa{1. الإنشاء الهندسي:}
ننشئ $M$ بإكمال متوازي الأضلاع الذي ضلعاه $[AB]$ و $[AC]$.
ننشئ $N$ بإضافة معاكس $\vect{AC}$ إلى $\vect{AB}$، أي $\vect{AN} = \vect{AB} + \vect{CA}$. \nuqta{1.5}
\khatwa{2. طبيعة الرباعيين:}
- $\vect{AM} = \vect{AB} + \vect{AC} \iff \vect{AM} - \vect{AB} = \vect{AC} \iff \vect{BM} = \vect{AC}$. إذن الرباعي $ABMC$ متوازي أضلاع. \nuqta{0.75}
- $\vect{AN} = \vect{AB} - \vect{AC} \iff \vect{AN} + \vect{AC} = \vect{AB} \iff \vect{CN} = \vect{AB}$ (أو $\vect{NC} = \vect{BA}$). إذن الرباعي $NCBA$ متوازي أضلاع. \nuqta{0.75}
\khatwa{3. إثبات أن $B$ منتصف $[MN]$:}
لدينا: $\vect{BM} = \vect{AC}$ و $\vect{NB} = \vect{AC}$ (من توازي أضلاع $NCBA$).
ومنه: $\vect{NB} = \vect{BM}$، مما يثبت مباشرة أن النقطة $B$ هي منتصف القطعة $[MN]$. \nuqta{1.0}
\end{solution}"""
    },

    # ---------------- 2AS: الاشتقاقية وتطبيقاتها ----------------
    "2as-serie-ishtiqaq#2": {
        "title": "معادلة المماس والوضع النسبي لمنحنى",
        "points": "4",
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\mathbb{R}$ بـ: $f(x) = x^2 - 3x + 2$، وليكن $(C_f)$ تمثيلها البياني في معلم متعامد ومتجانس $(O; \vec{\imath}, \vec{\jmath})$.
\begin{questions}
  \item احسب العدد المشتق $f'(1)$ باستعمال تعريف النسبة التزايدية $\lim_{h \to 0} \frac{f(1+h)-f(1)}{h}$. \nuqta{1.0}
  \item اكتب معادلة ديكارتية دقيقة للمماس $(T)$ للمنحنى $(C_f)$ عند النقطة ذات الفاصلة $x_0 = 1$. \nuqta{1.0}
  \item ادرس الوضع النسبي للمنحنى $(C_f)$ بالنسبة للمماس $(T)$. \nuqta{1.0}
  \item هل توجد مماسات أخرى للمنحنى $(C_f)$ توازي المستقيم ذي المعادلة $y = 3x - 5$؟ عيّن معادلة هذا المماس إن وُجد. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{معادلة مماس المنحنى $(C_f)$ عند $x_0$ هي: $y = f'(x_0)(x - x_0) + f(x_0)$. شرط توازي مستقيمين هو تساوي معاملي توجيههما.}
\khatwa{1. حساب العدد المشتق بالتعريف:}
$f(1) = 1 - 3 + 2 = 0$.
$f(1+h) = (1+h)^2 - 3(1+h) + 2 = 1 + 2h + h^2 - 3 - 3h + 2 = h^2 - h$.
$\lim_{h \to 0} \frac{f(1+h) - f(1)}{h} = \lim_{h \to 0} \frac{h(h - 1)}{h} = \lim_{h \to 0} (h - 1) = -1$. إذن $f'(1) = -1$. \nuqta{1.0}
\khatwa{2. معادلة المماس $(T)$:}
$y = f'(1)(x - 1) + f(1) = -1(x - 1) + 0 \implies y = -x + 1$. \nuqta{1.0}
\khatwa{3. الوضع النسبي:}
ندرس إشارة الفرق $d(x) = f(x) - (-x + 1) = x^2 - 3x + 2 + x - 1 = x^2 - 2x + 1 = (x - 1)^2$.
بما أن $(x - 1)^2 \ge 0$ لجميع $x \in \mathbb{R}$، فإن المنحنى $(C_f)$ يقع دوماً فوق المماس $(T)$ ويمسه عند النقطة $(1, 0)$. \nuqta{1.0}
\khatwa{4. المماس الموازي:}
معامل توجيه المستقيم هو $3$. نحل المعادلة $f'(x) = 3 \iff 2x - 3 = 3 \iff 2x = 6 \iff x = 3$.
معادلة المماس عند $x = 3$: $f(3) = 9 - 9 + 2 = 2$، إذن $y = 3(x - 3) + 2 \implies y = 3x - 7$. \nuqta{1.0}
\end{solution}"""
    },

    "2as-serie-ishtiqaq#3": {
        "title": "التقريب التآلفي وحساب القيم المقربة",
        "points": "4",
        "tex": r"""\begin{questions}
  \item نعتبر الدالة $f(x) = \sqrt{x}$.
  \begin{enumerate}
    \item بيّن أن الدالة $f$ تقبل الاشتقاق عند $x_0 = 4$ وعيّن $f'(4)$. \nuqta{1.0}
    \item استنتج أحسن تقريب تآلفي للعبارة $\sqrt{4 + h}$ بجوار $0$. \nuqta{1.0}
  \end{enumerate}
  \item باستعمال التقريب التآلفي، احسب قيمة مقربة لكل من: $\sqrt{4.02}$ و $\sqrt{3.96}$. \nuqta{1.0}
  \item قارن القيمة المقربة لـ $\sqrt{4.02}$ مع القيمة المعطاة بالآلة الحاسبة، وقدّر الخطأ المرتكب. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{التقريب التآلفي لدالة $f$ بجوار $x_0$: من أجل $h$ قريب من $0$: $f(x_0 + h) \approx f(x_0) + f'(x_0)h$.}
\khatwa{1. الاشتقاق والتقريب التآلفي:}
\begin{enumerate}
  \item $f'(x) = \frac{1}{2\sqrt{x}}$، ومنه $f'(4) = \frac{1}{2\sqrt{4}} = \frac{1}{4} = 0.25$. \nuqta{1.0}
  \item $f(4 + h) \approx f(4) + f'(4)h = 2 + \frac{1}{4}h = 2 + 0.25h$. إذن $\sqrt{4 + h} \approx 2 + \frac{h}{4}$. \nuqta{1.0}
\end{enumerate}
\khatwa{2. حساب القيم المقربة:}
- لـ $\sqrt{4.02}$: نضع $h = 0.02$: $\sqrt{4.02} \approx 2 + \frac{0.02}{4} = 2 + 0.005 = 2.005$. \nuqta{0.5}
- لـ $\sqrt{3.96}$: نضع $h = -0.04$: $\sqrt{3.96} \approx 2 + \frac{-0.04}{4} = 2 - 0.01 = 1.99$. \nuqta{0.5}
\khatwa{3. تقدير الخطأ:}
بالحاسبة: $\sqrt{4.02} \approx 2.00499376$.
الخطأ المطلق: $|2.005 - 2.00499376| \approx 6.2 \times 10^{-6}$، وهو خطأ ضئيل جداً يبرز دقة التقريب التآلفي. \nuqta{1.0}
\end{solution}"""
    },

    "2as-serie-ishtiqaq#4": {
        "title": "دراسة اتجاه التغير ونقط الانعطاف لكثير حدود",
        "points": "4",
        "tex": r"""نعتبر الدالة العددية $f$ المعرفة على $\mathbb{R}$ بـ: $f(x) = x^3 - 12x + 1$.
\begin{questions}
  \item احسب مشتقة الدالة $f$ وادرس إشارتها على $\mathbb{R}$. \nuqta{1.0}
  \item شكل جدول تغيرات الدالة $f$ محدداً القيم الحدية المحلية ونوعها. \nuqta{1.0}
  \item احسب المشتقة الثانية $f''(x)$، واستنتج أن المنحنى $(C_f)$ يقبل نقطة انعطاف وحيدة $\omega$ يطلب تعيين إحداثياتها. \nuqta{1.0}
  \item اكتب معادلة المماس $(T_\omega)$ عند نقطة الانعطاف. \nuqta{1.0}
\end{questions}
\begin{solution}
\khatwa{1. حساب المشتقة وإشارتها:}
$f'(x) = 3x^2 - 12 = 3(x^2 - 4) = 3(x - 2)(x + 2)$.
تنعدم المشتقة عند $x = -2$ و $x = 2$.
إشارة $f'(x)$: موجبة على $]-\infty, -2] \cup [2, +\infty[$ وسالبة على $[-2, 2]$. \nuqta{1.0}
\khatwa{2. جدول التغيرات والقيم الحدية:}
- الدالة $f$ متزايدة تماماً على $]-\infty, -2]$ وعلى $[2, +\infty[$، ومتناقصة تماماً على $[-2, 2]$.
- $f(-2) = (-2)^3 - 12(-2) + 1 = -8 + 24 + 1 = 17$ (قيمة حدية عظمى محلية).
- $f(2) = 2^3 - 12(2) + 1 = 8 - 24 + 1 = -15$ (قيمة حدية صغرى محلية). \nuqta{1.0}
\khatwa{3. نقطة الانعطاف:}
$f''(x) = 6x$. تنعدم المشتقة الثانية عند $x = 0$ وتغير إشارتها (سالبة قبل $0$ وموجبة بعده).
إذن يقبل المنحنى نقطة انعطاف وحيدة $\omega(0, f(0)) = \omega(0, 1)$. \nuqta{1.0}
\khatwa{4. معادلة المماس عند نقطة الانعطاف:}
$f'(0) = -12$. المعادلة هي: $y = f'(0)(x - 0) + f(0) \implies y = -12x + 1$. \nuqta{1.0}
\end{solution}"""
    },

    # ---------------- 2AS: المتتاليات العددية ----------------
    "2as-serie-mutatalyat#1": {
        "title": "دراسة متتالية حسابية وحساب مجاميعها",
        "points": "4",
        "tex": r"""نعتبر المتتالية العددية $(u_n)$ المعرفة على $\mathbb{N}$ بـ: $u_n = 3n - 1$.
\begin{questions}
  \item أثبت أن المتتالية $(u_n)$ حسابية، وعيّن أساسها $r$ وحدها الأول $u_0$. \nuqta{1.0}
  \item ادرس اتجاه تغير المتتالية $(u_n)$ وبرر تقاربها أو تباعدها. \nuqta{1.0}
  \item احسب قيمة الحد ذي الرتبة 11 (أي $u_{10}$)، ثم احسب المجموع: $S = u_0 + u_1 + \dots + u_{10}$. \nuqta{1.0}
  \item عيّن أصغر عدد طبيعي $n$ يحقق: $u_n > 2026$. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{تكون $(u_n)$ حسابية إذا وفقط إذا كان الفرق $u_{n+1} - u_n$ عدداً ثابتاً $r$. مجموع $n+1$ حداً هو: $S = \frac{n+1}{2}(u_0 + u_n)$.}
\khatwa{1. إثبات المتتالية الحسابية:}
$u_{n+1} - u_n = [3(n+1) - 1] - (3n - 1) = 3n + 2 - 3n + 1 = 3$.
إذن المتتالية حسابية أساسها $r = 3$ وحدها الأول $u_0 = 3(0) - 1 = -1$. \nuqta{1.0}
\khatwa{2. اتجاه التغير والتقارب:}
بما أن الأساس $r = 3 > 0$، فإن المتتالية $(u_n)$ متزايدة تماماً على $\mathbb{N}$.
بما أن $\lim_{n \to +\infty} u_n = \lim_{n \to +\infty} (3n - 1) = +\infty$، فإن المتتالية متباعدة. \nuqta{1.0}
\khatwa{3. حساب الحد والمجموع:}
$u_{10} = 3(10) - 1 = 29$.
عدد الحدود هو $10 - 0 + 1 = 11$.
$S = \frac{11}{2}(u_0 + u_{10}) = \frac{11}{2}(-1 + 29) = \frac{11 \times 28}{2} = 11 \times 14 = 154$. \nuqta{1.0}
\khatwa{4. حل المتراجحة:}
$u_n > 2026 \iff 3n - 1 > 2026 \iff 3n > 2027 \iff n > \frac{2027}{3} \approx 675.67$.
إذن أصغر عدد طبيعي هو $n = 676$. \nuqta{1.0}
\end{solution}"""
    },

    "2as-serie-mutatalyat#2": {
        "title": "دراسة متتالية هندسية وسلوكها التقاربي",
        "points": "4",
        "tex": r"""نعتبر المتتالية الهندسية $(v_n)$ المعرفة على $\mathbb{N}$ بحدها الأول $v_0 = 5$ وأساسها $q = 2$.
\begin{questions}
  \item اكتب عبارة الحد العام $v_n$ بدلالة $n$، ثم احسب الحد $v_6$. \nuqta{1.0}
  \item احسب بدلالة $n$ المجموع: $S_n = v_0 + v_1 + \dots + v_n$. ثم استنتج قيمة $S_6$. \nuqta{1.5}
  \item نضع من أجل كل $n \in \mathbb{N}$: $w_n = \ln(v_n)$.
  أثبت أن $(w_n)$ متتالية حسابية يطلب تعيين أساسها وحدها الأول. \nuqta{1.5}
\end{questions}
\begin{solution}
\tadhkir{عبارة الحد العام لمتتالية هندسية: $v_n = v_0 \times q^n$. مجموع حدود متتابعة: $S_n = v_0 \frac{1 - q^{n+1}}{1 - q}$.}
\khatwa{1. عبارة الحد العام وحساب $v_6$:}
$v_n = 5 \times 2^n$.
$v_6 = 5 \times 2^6 = 5 \times 64 = 320$. \nuqta{1.0}
\khatwa{2. حساب المجموع:}
$S_n = v_0 \frac{1 - q^{n+1}}{1 - q} = 5 \frac{1 - 2^{n+1}}{1 - 2} = 5(2^{n+1} - 1)$.
من أجل $n = 6$: $S_6 = 5(2^7 - 1) = 5(128 - 1) = 5 \times 127 = 635$. \nuqta{1.5}
\khatwa{3. دراسة المتتالية $(w_n)$:}
$w_n = \ln(5 \times 2^n) = \ln 5 + \ln(2^n) = \ln 5 + n\ln 2$.
$w_{n+1} - w_n = [\ln 5 + (n+1)\ln 2] - (\ln 5 + n\ln 2) = \ln 2$.
إذن $(w_n)$ متتالية حسابية أساسها $r = \ln 2$ وحدها الأول $w_0 = \ln 5$. \nuqta{1.5}
\end{solution}"""
    },

    "2as-serie-mutatalyat#3": {
        "title": "التخمين والبرهان بالتراجع لمتتالية تربيعية",
        "points": "4",
        "tex": r"""نعتبر المتتالية العددية $(u_n)$ المعرفة بـ $u_0 = 0$ ومن أجل كل $n \in \mathbb{N}$:
\[
u_{n+1} = u_n + 2n + 1
\]
\begin{questions}
  \item احسب الحدود: $u_1$، $u_2$، $u_3$، و $u_4$. \nuqta{1.0}
  \item ضع تخميناً لعبارة الحد العام $u_n$ بدلالة $n$. \nuqta{1.0}
  \item برهن صحة تخمينك باستعمال الاستدلال بالتراجع. \nuqta{1.0}
  \item استنتج قيمة المجموع: $T_n = \sum_{k=0}^n (2k + 1)$ بدلالة $n$. \nuqta{1.0}
\end{questions}
\begin{solution}
\khatwa{1. حساب الحدود الأولى:}
- $u_1 = u_0 + 2(0) + 1 = 0 + 1 = 1$.
- $u_2 = u_1 + 2(1) + 1 = 1 + 3 = 4$.
- $u_3 = u_2 + 2(2) + 1 = 4 + 5 = 9$.
- $u_4 = u_3 + 2(3) + 1 = 9 + 7 = 16$. \nuqta{1.0}
\khatwa{2. التخمين:}
نلاحظ أن: $u_0 = 0^2$، $u_1 = 1^2$، $u_2 = 2^2$، $u_3 = 3^2$، $u_4 = 4^2$.
نخمن أن: من أجل كل $n \in \mathbb{N}$، $u_n = n^2$. \nuqta{1.0}
\khatwa{3. البرهان بالتراجع:}
- من أجل $n = 0$: $u_0 = 0 = 0^2$، الخاصية محققة.
- نفرض صحة الخاصية من أجل عدد طبيعي $n$ (أي $u_n = n^2$)، ونبرهن صحتها من أجل $n+1$ (أي $u_{n+1} = (n+1)^2$).
لدينا من المعطيات: $u_{n+1} = u_n + 2n + 1 = n^2 + 2n + 1 = (n+1)^2$.
الخاصية وراثية، إذن من أجل كل $n \in \mathbb{N}$: $u_n = n^2$. \nuqta{1.0}
\khatwa{4. استنتاج مجموع الأعداد الفردية:}
نجمع طرفاً لطرف المساواة $u_{k+1} - u_k = 2k + 1$ من $k=0$ إلى $n-1$:
$\sum_{k=0}^{n-1} (u_{k+1} - u_k) = u_n - u_0 = n^2$.
إذن: $T_n = \sum_{k=0}^n (2k + 1) = (n+1)^2$. \nuqta{1.0}
\end{solution}"""
    },

    "2as-serie-mutatalyat#4": {
        "title": "دراسة اتجاه التغير والمحدودية لمتتالية كسرية",
        "points": "4",
        "tex": r"""نعتبر المتتالية العددية $(u_n)$ المعرفة على $\mathbb{N}$ بـ: $u_n = \frac{n}{n + 1}$.
\begin{questions}
  \item ادرس اتجاه تغير المتتالية $(u_n)$ باستعمال الفرق $u_{n+1} - u_n$. \nuqta{1.0}
  \item أثبت أنه من أجل كل $n \in \mathbb{N}$: $0 \le u_n < 1$. ما ذا تستنتج بخصوص محدودية المتتالية؟ \nuqta{1.5}
  \item بين أن المتتالية $(u_n)$ متقاربة، واحسب نهايتها عند $+\infty$. \nuqta{1.5}
\end{questions}
\begin{solution}
\tadhkir{كل متتالية متزايدة ومحدودة من الأعلى هي متتالية متقاربة.}
\khatwa{1. اتجاه التغير:}
$u_{n+1} - u_n = \frac{n+1}{n+2} - \frac{n}{n+1} = \frac{(n+1)^2 - n(n+2)}{(n+1)(n+2)} = \frac{n^2 + 2n + 1 - n^2 - 2n}{(n+1)(n+2)} = \frac{1}{(n+1)(n+2)}$.
بما أن $n \ge 0$ فإن المقام موجب تماماً، ومنه $u_{n+1} - u_n > 0$.
إذن المتتالية $(u_n)$ متزايدة تماماً على $\mathbb{N}$. \nuqta{1.0}
\khatwa{2. المحدودية:}
- بما أن $n \ge 0$ و $n+1 > 0$ فإن $u_n \ge 0$.
- $1 - u_n = 1 - \frac{n}{n+1} = \frac{1}{n+1} > 0 \implies u_n < 1$.
إذن: $0 \le u_n < 1$. نستنتج أن المتتالية محدودة من الأسفل بـ 0 ومن الأعلى بالعدد 1. \nuqta{1.5}
\khatwa{3. التقارب والنهاية:}
بما أن المتتالية متزايدة تماماً ومحدودة من الأعلى بالعدد $1$ فإنها متقاربة.
نهايتها: $\lim_{n \to +\infty} u_n = \lim_{n \to +\infty} \frac{n}{n(1 + 1/n)} = \lim_{n \to +\infty} \frac{1}{1 + 1/n} = 1$. \nuqta{1.5}
\end{solution}"""
    },

    # ---------------- 3AS: الأعداد المركبة ----------------
    "3as-serie-mourakkaba#1": {
        "title": "الشكل الجبري والمثلثي وحساب القوى",
        "points": "4",
        "tex": r"""\begin{questions}
  \item اكتب الأعداد المركبة التالية على الشكل الجبري $a + \ii b$:
  \[
  z_1 = (2 + 3\ii)(1 - \ii) \quad ، \quad z_2 = \frac{1 + \ii}{1 - \ii} \quad ، \quad z_3 = \frac{1}{1 + 2\ii}
  \] \nuqta{1.5}
  \item اكتب العدد المركب $Z = 1 + \ii\sqrt{3}$ على الشكل المثلثي ثم على الشكل الأسي. \nuqta{1.0}
  \item احسب $Z^{2026}$ بدستور موافر، وبيّن طبيعته (حقيقي أم تخيلي صرف). \nuqta{1.5}
\end{questions}
\begin{solution}
\tadhkir{دستور موافر: $(\cos \theta + \ii\sin \theta)^n = \cos(n\theta) + \ii\sin(n\theta)$. مرافق $a+ib$ هو $a-ib$.}
\khatwa{1. الشكل الجبري:}
- $z_1 = (2 + 3\ii)(1 - \ii) = 2 - 2\ii + 3\ii - 3\ii^2 = 2 + \ii + 3 = 5 + \ii$. \nuqta{0.5}
- $z_2 = \frac{(1+\ii)^2}{1^2 - \ii^2} = \frac{1 + 2\ii - 1}{2} = \frac{2\ii}{2} = \ii$. \nuqta{0.5}
- $z_3 = \frac{1 - 2\ii}{(1+2\ii)(1-2\ii)} = \frac{1 - 2\ii}{1 - 4\ii^2} = \frac{1 - 2\ii}{5} = \frac{1}{5} - \frac{2}{5}\ii$. \nuqta{0.5}
\khatwa{2. الشكل المثلثي والأسي لـ $Z$:}
$|Z| = \sqrt{1^2 + (\sqrt{3})^2} = \sqrt{4} = 2$.
$\cos \theta = \frac{1}{2}$ و $\sin \theta = \frac{\sqrt{3}}{2} \implies \theta = \frac{\pi}{3} \pmod{2\pi}$.
إذن: $Z = 2\left(\cos\frac{\pi}{3} + \ii\sin\frac{\pi}{3}\right) = 2\e^{\ii\pi/3}$. \nuqta{1.0}
\khatwa{3. حساب $Z^{2026}$:}
$Z^{2026} = \left(2\e^{\ii\pi/3}\right)^{2026} = 2^{2026}\e^{\ii\frac{2026\pi}{3}}$.
نقسم $2026$ على $3$: $2026 = 3 \times 675 + 1 \implies \frac{2026\pi}{3} = 675\pi + \frac{\pi}{3} = 674\pi + \pi + \frac{\pi}{3} \equiv \frac{4\pi}{3} \equiv -\frac{2\pi}{3} \pmod{2\pi}$.
إذن: $Z^{2026} = 2^{2026}\left(\cos\frac{4\pi}{3} + \ii\sin\frac{4\pi}{3}\right) = 2^{2026}\left(-\frac{1}{2} - \ii\frac{\sqrt{3}}{2}\right) = -2^{2025} - \ii 2^{2025}\sqrt{3}$. \nuqta{1.5}
\end{solution}"""
    },

    "3as-serie-mourakkaba#3": {
        "title": "المعادلات في C والتفسير الهندسي للجذور",
        "points": "4",
        "tex": r"""نعتبر في مجموعة الأعداد المركبة $\mathbb{C}$ المعادلة: $(E): \ z^2 + 2z + 5 = 0$.
\begin{questions}
  \item حل في $\mathbb{C}$ المعادلة $(E)$، وسمِّ $z_1$ الحل ذا الجزء التخيلي الموجب و $z_2$ الحل الآخر. \nuqta{1.0}
  \item اكتب كلاً من $z_1$ و $z_2$ على الشكل المثلثي. \nuqta{1.0}
  \item في المستوي المركب المنسوب إلى معلم متعامد ومتجانس $(O; \vec{u}, \vec{v})$، نعتبر النقطتين $A$ و $B$ لاحقتيهما $z_1$ و $z_2$ على الترتيب.
  \begin{enumerate}
    \item احسب النسبة $\frac{z_1}{z_2}$، واستنتج طويلة وعمدة هذا الكسر. \nuqta{1.0}
    \item بيّن طبيعة المثلث $OAB$. \nuqta{1.0}
  \end{enumerate}
\end{questions}
\begin{solution}
\tadhkir{المميز $\Delta = b^2 - 4ac$. إذا كان $\Delta < 0$ فإن جذريه التربيعيين هما $\pm\ii\sqrt{-\Delta}$.}
\khatwa{1. حل المعادلة $(E)$:}
$\Delta = 2^2 - 4(1)(5) = 4 - 20 = -16 = (4\ii)^2$.
الحلان هما: $z = \frac{-2 \pm 4\ii}{2} = -1 \pm 2\ii$.
إذن $z_1 = -1 + 2\ii$ و $z_2 = -1 - 2\ii = \overline{z_1}$. \nuqta{1.0}
\khatwa{2. الشكل المثلثي:}
$|z_1| = \sqrt{(-1)^2 + 2^2} = \sqrt{5}$.
$\cos \theta_1 = -\frac{1}{\sqrt{5}}$ و $\sin \theta_1 = \frac{2}{\sqrt{5}}$. نضع $\theta_1 = \pi - \arctan(2)$.
$z_1 = \sqrt{5}(\cos \theta_1 + \ii\sin \theta_1)$ و $z_2 = \sqrt{5}(\cos(-\theta_1) + \ii\sin(-\theta_1))$. \nuqta{1.0}
\khatwa{3. دراسة النسبة والمثلث:}
\begin{enumerate}
  \item $\frac{z_1}{z_2} = \frac{-1+2\ii}{-1-2\ii} = \frac{(-1+2\ii)^2}{(-1)^2 - (2\ii)^2} = \frac{1 - 4\ii - 4}{5} = -\frac{3}{5} - \frac{4}{5}\ii$.
  $\left|\frac{z_1}{z_2}\right| = \frac{|z_1|}{|z_2|} = \frac{\sqrt{5}}{\sqrt{5}} = 1$. \nuqta{1.0}
  \item بما أن $\left|\frac{z_1}{z_2}\right| = 1 \implies \frac{OA}{OB} = 1 \implies OA = OB$. إذن المثلث $OAB$ متساوي الساقين رأسه $O$. \nuqta{1.0}
\end{enumerate}
\end{solution}"""
    },

    "3as-serie-mourakkaba#5": {
        "title": "التحويل النقطي والدوران في المستوي المركب",
        "points": "4",
        "tex": r"""في المستوي المركب المنسوب إلى معلم متعامد ومتجانس $(O; \vec{u}, \vec{v})$، نعتبر التحويل النقطي $R$ الذي يرفق بكل نقطة $M(z)$ النقطة $M'(z')$ حيث:
\[
z' = \ii z + 1 - \ii
\]
\begin{questions}
  \item بيّن أن التحويل $R$ هو دوران يُطلب تعيين زاويته $\theta$ ولاحقة مركزه $\Omega$. \nuqta{1.5}
  \item عيّن لاحقة النقطة $A'$ صورة النقطة $A(3 + 2\ii)$ بالدوران $R$. \nuqta{1.0}
  \item لتكن $(\mathcal{D})$ المستقيم ذو المعادلة $y = x$. عيّن معادلة المستقيم $(\mathcal{D}')$ صورة $(\mathcal{D})$ بالدوران $R$. \nuqta{1.5}
\end{questions}
\begin{solution}
\tadhkir{العبارة المركبة للدوران ذي المركز $\Omega(\omega)$ والزاوية $\theta$ هي: $z' - \omega = \e^{\ii\theta}(z - \omega)$، أي $z' = az + b$ حيث $|a| = 1$ و $\arg a = \theta$.}
\khatwa{1. إثبات أن التحويل دوران وتعيين عناصره:}
العبارة من الشكل $z' = az + b$ مع $a = \ii$ و $b = 1 - \ii$.
- $|a| = |\ii| = 1$.
- الزاوية: $\theta = \arg(a) = \arg(\ii) = \frac{\pi}{2} \pmod{2\pi}$.
- المركز $\Omega(\omega)$ هو النقطة الصامدة: $\omega = \ii\omega + 1 - \ii \iff \omega(1 - \ii) = 1 - \ii \iff \omega = 1$.
إذن $R$ دوران زاويته $\frac{\pi}{2}$ ومركزه $\Omega(1, 0)$. \nuqta{1.5}
\khatwa{2. صورة النقطة $A$:}
$z_{A'} = \ii(3 + 2\ii) + 1 - \ii = 3\ii - 2 + 1 - \ii = -1 + 2\ii$. إذن $A'(-1, 2)$. \nuqta{1.0}
\khatwa{3. صورة المستقيم $(\mathcal{D})$:}
المستقيم $(\mathcal{D})$ يشمل $\Omega(1, 0)$ لأن $0 \ne 1$؟ لا! المستقيم $(\mathcal{D}): y = x$، إذن النقطة $O(0,0) \in (\mathcal{D})$ والنقطة $B(1,1) \in (\mathcal{D})$.
- صورة $O$: $z_{O'} = \ii(0) + 1 - \ii = 1 - \ii \implies O'(1, -1)$.
- صورة $B$: $z_{B'} = \ii(1 + \ii) + 1 - \ii = \ii - 1 + 1 - \ii = 0 \implies B'(0, 0)$.
المستقيم $(\mathcal{D}')$ يشمل $B'(0, 0)$ و $O'(1, -1)$، فمعامل توجيهه هو $\frac{-1 - 0}{1 - 0} = -1$.
ومعادلته هي: $y = -x$. (وهي النتيجة المتوقعة لأن الدوران بـ $\frac{\pi}{2}$ يحول مستقيماً معامل توجيهه $1$ إلى مستقيم عمودي عليه معامل توجيهه $-1$). \nuqta{1.5}
\end{solution}"""
    },

    # ---------------- 3AS: الدوال الأسية واللوغاريتمية ----------------
    "3as-serie-ousiya-log#1": {
        "title": "الخواص الجبرية والتبسيط للأسية واللوغاريتم",
        "points": "4",
        "tex": r"""\begin{questions}
  \item بسّط العبارات الآتية موضحاً مراحل الحساب والخواص الجبرية المستعملة:
  \begin{enumerate}
    \item $A(x) = \dfrac{\e^{2x} \times \e^{-x+1}}{\e^x}$. \nuqta{1.0}
    \item $B = \ln(\e^3) + \ln\left(\dfrac{1}{\e}\right) - \ln(\sqrt{\e})$. \nuqta{1.0}
    \item $C = \ln(8) - 2\ln(2) + \ln(5) - \ln(10)$. \nuqta{1.0}
  \end{enumerate}
  \item بيّن أنه من أجل كل $x \in \mathbb{R}$: $\dfrac{\e^x - 1}{\e^x + 1} = \dfrac{1 - \e^{-x}}{1 + \e^{-x}}$. \nuqta{1.0}
\end{questions}
\begin{solution}
\khatwa{1. التبسيط باستعمال الخواص:}
\begin{enumerate}
  \item $A(x) = \frac{\e^{2x + (-x+1)}}{\e^x} = \frac{\e^{x+1}}{\e^x} = \e^{(x+1) - x} = \e^1 = \e$. \nuqta{1.0}
  \item $B = 3\ln \e - \ln \e - \frac{1}{2}\ln \e = 3 - 1 - 0.5 = 1.5 = \frac{3}{2}$. \nuqta{1.0}
  \item $C = \ln(2^3) - 2\ln 2 + \ln 5 - \ln(2 \times 5) = 3\ln 2 - 2\ln 2 + \ln 5 - \ln 2 - \ln 5 = 0$. \nuqta{1.0}
\end{enumerate}
\khatwa{2. إثبات المساواة:}
نضرب بسط ومقام الطرف الأيسر في $\e^{-x}$:
$\frac{\e^x - 1}{\e^x + 1} = \frac{\e^{-x}(\e^x - 1)}{\e^{-x}(\e^x + 1)} = \frac{1 - \e^{-x}}{1 + \e^{-x}}$. وهو المطلوب. \nuqta{1.0}
\end{solution}"""
    },

    "3as-serie-ousiya-log#2": {
        "title": "حل المعادلات والمتراجحات الأسية واللوغاريتمية",
        "points": "4",
        "tex": r"""حل في $\mathbb{R}$ المعادلات والمتراجحات الآتية:
\begin{questions}
  \item $\e^{2x} - 4\e^x + 3 = 0$. \nuqta{1.0}
  \item $\ln(x) + \ln(x + 2) = \ln(3)$. \nuqta{1.0}
  \item $\e^{3x-1} \le 5$. \nuqta{1.0}
  \item $\ln(2x - 1) \ge 0$. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{مجموعة تعريف معادلة لوغاريتمية تتطلب أن تكون كل ما بداخل اللوغاريتم موجباً تماماً.}
\khatwa{1. حل المعادلة $\e^{2x} - 4\e^x + 3 = 0$:}
نضع $X = \e^x > 0$. تصبح المعادلة: $X^2 - 4X + 3 = 0$.
المميز: $\Delta = 16 - 12 = 4 \implies X_1 = 1$ أو $X_2 = 3$.
- $\e^x = 1 \iff x = 0$.
- $\e^x = 3 \iff x = \ln 3$.
مجموعة الحلول: $S = \{0, \ln 3\}$. \nuqta{1.0}
\khatwa{2. حل المعادلة $\ln(x) + \ln(x + 2) = \ln(3)$:}
مجموعة التعريف: $x > 0$ و $x > -2 \implies D = ]0, +\infty[$.
على $D$: $\ln(x(x+2)) = \ln 3 \iff x^2 + 2x = 3 \iff x^2 + 2x - 3 = 0$.
الحلان هما $x = 1$ و $x = -3$. بما أن $-3 \notin D$، فإن الحل المقبول هو $x = 1$.
إذن: $S = \{1\}$. \nuqta{1.0}
\khatwa{3. حل المتراجحة $\e^{3x-1} \le 5$:}
بما أن الدالة $\ln$ متزايدة تماماً على $]0, +\infty[$:
$3x - 1 \le \ln 5 \iff 3x \le 1 + \ln 5 \iff x \le \frac{1 + \ln 5}{3}$.
إذن: $\left.S = \left]-\infty, \frac{1+\ln 5}{3}\right.\right]$. \nuqta{1.0}
\khatwa{4. حل المتراجحة $\ln(2x - 1) \ge 0$:}
مجموعة الصلاحية: $2x - 1 > 0 \iff x > \frac{1}{2}$.
$\ln(2x - 1) \ge \ln 1 \iff 2x - 1 \ge 1 \iff 2x \ge 2 \iff x \ge 1$.
بتقاطع المجالين نجد: $S = [1, +\infty[$. \nuqta{1.0}
\end{solution}"""
    },

    "3as-serie-ousiya-log#3": {
        "title": "حساب النهايات الشهيرة وإزالة حالات عدم التعيين",
        "points": "4",
        "tex": r"""احسب النهايات الآتية مع تبرير إزالة حالات عدم التعيين بالاعتماد على النهايات الشهيرة والتزايد المقارن:
\begin{questions}
  \item $\lim_{x \to +\infty} (x - \ln x)$. \nuqta{1.0}
  \item $\lim_{x \to 0^+} x\ln x$. \nuqta{1.0}
  \item $\lim_{x \to +\infty} \dfrac{\e^x}{x^2}$. \nuqta{1.0}
  \item $\lim_{x \to 0} \dfrac{\ln(1 + x)}{x}$ و $\lim_{x \to 0} \dfrac{\e^x - 1}{x}$. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{التزايد المقارن: عند $+\infty$ تتغلب الدالة الأسية على قوى $x$، وتتغلب قوى $x$ على اللوغاريتم.}
\khatwa{1. حساب $\lim_{x \to +\infty} (x - \ln x)$:}
حالة عدم تعيين من الشكل $+\infty - \infty$. نخرج $x$ كعامل مشترك:
$x - \ln x = x\left(1 - \frac{\ln x}{x}\right)$.
بما أن $\lim_{x \to +\infty} \frac{\ln x}{x} = 0$، فإن $\lim_{x \to +\infty} \left(1 - \frac{\ln x}{x}\right) = 1$.
إذن: $\lim_{x \to +\infty} x\left(1 - \frac{\ln x}{x}\right) = +\infty \times 1 = +\infty$. \nuqta{1.0}
\khatwa{2. حساب $\lim_{x \to 0^+} x\ln x$:}
هذه نهاية شهيرة ناتجة عن التزايد المقارن عند الصفر بقيم كبرى: $\lim_{x \to 0^+} x\ln x = 0$. \nuqta{1.0}
\khatwa{3. حساب $\lim_{x \to +\infty} \frac{\e^x}{x^2}$:}
حالة عدم تعيين من الشكل $\frac{+\infty}{+\infty}$.
بالتزايد المقارن، نمو الدالة الأسية أسرع من أي دالة قوى عند $+\infty$: $\lim_{x \to +\infty} \frac{\e^x}{x^2} = +\infty$. \nuqta{1.0}
\khatwa{4. نهايات العدد المشتق عند الصفر:}
- $\lim_{x \to 0} \frac{\ln(1+x)}{x} = \lim_{x \to 0} \frac{\ln(1+x) - \ln(1)}{x - 0} = (\ln)'(1) = \frac{1}{1} = 1$. \nuqta{0.5}
- $\lim_{x \to 0} \frac{\e^x - 1}{x} = \lim_{x \to 0} \frac{\e^x - \e^0}{x - 0} = (\e^x)'(0) = \e^0 = 1$. \nuqta{0.5}
\end{solution}"""
    },

    "3as-serie-ousiya-log#4": {
        "title": "حساب مشتقات الدوال المركبة الأسية واللوغاريتمية",
        "points": "4",
        "tex": r"""عيّن مجموعة قابلية الاشتقاق واحسب الدالة المشتقة $f'(x)$ في كل حالة من الحالات الآتية:
\begin{questions}
  \item $f(x) = x\e^x$. \nuqta{1.0}
  \item $f(x) = \ln(x^2 + 1)$. \nuqta{1.0}
  \item $f(x) = \e^{-x^2}$. \nuqta{1.0}
  \item $f(x) = \dfrac{\ln x}{x}$. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{مشتقة الجداء: $(uv)' = u'v + uv'$. مشتقة الحاصل: $\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$. مشتق مركب: $[\ln(u)]' = \frac{u'}{u}$ و $[\e^u]' = u'\e^u$.}
\khatwa{1. مشتقة $f(x) = x\e^x$ على $\mathbb{R}$:}
$f'(x) = (1)\e^x + x(\e^x) = (x + 1)\e^x$. \nuqta{1.0}
\khatwa{2. مشتقة $f(x) = \ln(x^2 + 1)$ على $\mathbb{R}$:}
بما أن $x^2 + 1 > 0$ دوماً، فإن $f'(x) = \frac{(x^2 + 1)'}{x^2 + 1} = \frac{2x}{x^2 + 1}$. \nuqta{1.0}
\khatwa{3. مشتقة $f(x) = \e^{-x^2}$ على $\mathbb{R}$:}
$f'(x) = (-x^2)'\e^{-x^2} = -2x\e^{-x^2}$. \nuqta{1.0}
\khatwa{4. مشتقة $f(x) = \frac{\ln x}{x}$ على $]0, +\infty[$:}
$f'(x) = \frac{(\frac{1}{x})(x) - (\ln x)(1)}{x^2} = \frac{1 - \ln x}{x^2}$. \nuqta{1.0}
\end{solution}"""
    },

    # ---------------- 4AM: الهندسة وحساب المثلثات ----------------
    "4am-serie-pythagore-thales#1": {
        "title": "الخاصية العكسية لفيثاغورس وحساب المثلثات",
        "points": "3.5",
        "tex": r"""$ABC$ مثلث أطوال أضلاعه: $AB = 5\text{ cm}$، $AC = 12\text{ cm}$، و $BC = 13\text{ cm}$.
\begin{questions}
  \item بيّن أن المثلث $ABC$ قائم، وعيّن رأس زاويته القائمة ووتره. \nuqta{1.5}
  \item احسب القيمة الدقيقة لـ $\cos(\widehat{ABC})$ و $\sin(\widehat{ABC})$، ثم استنتج قيس الزاوية $\widehat{ABC}$ بالتدوير إلى الدرجة. \nuqta{1.0}
  \item احسب مساحة المثلث $ABC$ بالسنتيمتر المربع. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{الخاصية العكسية لفيثاغورس: إذا كان $BC^2 = AB^2 + AC^2$ فإن المثلث قائم في $A$ وتره $[BC]$.}
\khatwa{1. إثبات أن المثلث قائم:}
أطول الأضلاع هو الوتر المفترض $BC = 13$:
$BC^2 = 13^2 = 169$. \nuqta{0.5}
$AB^2 + AC^2 = 5^2 + 12^2 = 25 + 144 = 169$. \nuqta{0.5}
بما أن $BC^2 = AB^2 + AC^2$، فحسب الخاصية العكسية لفيثاغورس، المثلث $ABC$ قائم في الرأس $A$ ووتره $[BC]$. \nuqta{0.5}
\khatwa{2. حساب النسب المثلثية والزاوية:}
$\cos(\widehat{ABC}) = \frac{\text{المجاور}}{\text{الوتر}} = \frac{AB}{BC} = \frac{5}{13} \approx 0.3846$. \nuqta{0.5}
$\sin(\widehat{ABC}) = \frac{\text{المقابل}}{\text{الوتر}} = \frac{AC}{BC} = \frac{12}{13} \approx 0.9231$.
بالحاسبة: $\widehat{ABC} = \arccos(5/13) \approx 67.38^\circ \approx 67^\circ$. \nuqta{0.5}
\khatwa{3. حساب مساحة المثلث:}
$\mathcal{S} = \frac{AB \times AC}{2} = \frac{5 \times 12}{2} = \frac{60}{2} = 30\text{ cm}^2$. \nuqta{1.0}
\end{solution}"""
    },

    "4am-serie-pythagore-thales#4": {
        "title": "الخاصية العكسية لطاليس وإثبات التوازي",
        "points": "3.5",
        "tex": r"""في الشكل المقابل، النقط $A$، $M$، $B$ في استقامية وفي نفس الترتيب مع النقط $A$، $N$، $C$.
معطيات الأطوال بالسنتيمتر: $AM = 3$، $AB = 5$، $AN = 4.5$، $AC = 7.5$، و $BC = 8$.
\begin{questions}
  \item قارن بين النسبتين $\frac{AM}{AB}$ و $\frac{AN}{AC}$. \nuqta{1.0}
  \item استنتج أن المستقيمين $(MN)$ و $(BC)$ متوازيان. \nuqta{1.0}
  \item احسب الطول $MN$. \nuqta{1.5}
\end{questions}
\begin{solution}
\tadhkir{الخاصية العكسية لطاليس تتطلب شرطين: تساوي النسبتين وترتيب النقط في نفس الاستقامية.}
\khatwa{1. حساب ومقارنة النسبتين:}
$\frac{AM}{AB} = \frac{3}{5} = 0.6$. \nuqta{0.5}
$\frac{AN}{AC} = \frac{4.5}{7.5} = \frac{45}{75} = \frac{3}{5} = 0.6$. \nuqta{0.5}
إذن: $\frac{AM}{AB} = \frac{AN}{AC}$.
\khatwa{2. إثبات التوازي:}
بما أن النقط $A, M, B$ والنقط $A, N, C$ على استقامة واحدة وبنفس الترتيب، والنسبتان متساويتان $\frac{AM}{AB} = \frac{AN}{AC} = 0.6$، فحسب الخاصية العكسية لطاليس فإن المستقيمين $(MN)$ و $(BC)$ متوازيان: $(MN) \parallel (BC)$. \nuqta{1.0}
\khatwa{3. حساب الطول $MN$:}
بما أن $(MN) \parallel (BC)$، فحسب خاصية طاليس:
$\frac{AM}{AB} = \frac{AN}{AC} = \frac{MN}{BC} \implies \frac{MN}{8} = 0.6 \implies MN = 8 \times 0.6 = 4.8\text{ cm}$. \nuqta{1.5}
\end{solution}"""
    },

    "4am-serie-pythagore-thales#2": {
        "title": "مسألة السلّم وتطبيقات فيثاغورس وحساب المثلثات",
        "points": "3.5",
        "tex": r"""\begin{center}\begin{LTR}\begin{tikzpicture}[scale=0.55]
  \fill[gray!25] (-0.4,0) rectangle (0,5.3); \draw[thick] (0,0)--(0,5.3); \draw[thick] (-0.4,0)--(3,0);
  \draw[very thick,bxmain] (1.4,0)--(0,4.8); \draw (0,0.3)--(0.3,0.3)--(0.3,0);
  \node[below,font=\scriptsize] at (0.7,0){$1{,}4$}; \node[right,font=\scriptsize] at (0.8,2.6){$5$};
\end{tikzpicture}\end{LTR}\end{center}
سلّم طوله $5\,\mathrm{m}$ مسنود إلى جدار عمودي، وقاعدته على بعد $1.4\,\mathrm{m}$ من أسفل الجدار على أرضية أفقية.
\begin{questions}
  \item احسب الارتفاع $h$ الذي يصل إليه أعلى السلّم على الجدار بالمتر. \nuqta{1.5}
  \item احسب قيس الزاوية $\alpha$ التي يصنعها السلّم مع الأرض بالتدوير إلى الدرجة. \nuqta{1.0}
  \item إذا انزلق أسفل السلّم مبتعداً عن الجدار ليصبح على بعد $2.0\,\mathrm{m}$، احسب الارتفاع الجديد $h'$ الذي يبلغه السلّم. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{خاصية فيثاغورس في المثلث القائم: مربع طول الوتر يساوي مجموع مربعي طولي الضلعين القائمين.}
\khatwa{1. حساب الارتفاع $h$:}
المثلث المشكل من الجدار والأرض والسلّم قائم. حسب فيثاغورس:
$h^2 + 1.4^2 = 5^2 \implies h^2 + 1.96 = 25 \implies h^2 = 25 - 1.96 = 23.04$.
$h = \sqrt{23.04} = 4.8\,\mathrm{m}$. \nuqta{1.5}
\khatwa{2. حساب زاوية ميل السلّم مع الأرض:}
$\cos \alpha = \frac{\text{المجاور}}{\text{الوتر}} = \frac{1.4}{5} = 0.28$.
باستعمال الحاسبة: $\alpha = \arccos(0.28) \approx 73.74^\circ \approx 74^\circ$. \nuqta{1.0}
\khatwa{3. الارتفاع الجديد بعد الانزلاق:}
$h'^2 + 2.0^2 = 5^2 \implies h'^2 + 4 = 25 \implies h'^2 = 21 \implies h' = \sqrt{21} \approx 4.58\,\mathrm{m}$. \nuqta{1.0}
\end{solution}"""
    },

    "4am-serie-pythagore-thales#3": {
        "title": "خاصية طاليس وحساب الأطوال والمساحات",
        "points": "3.5",
        "tex": r"""في المثلث $ABC$، النقطة $M \in [AB]$ والنقطة $N \in [AC]$ بحيث $(MN) \parallel (BC)$.
المعطيات بالأطوال: $AM = 4\text{ cm}$، $AB = 10\text{ cm}$، $BC = 7.5\text{ cm}$، و $AN = 3.2\text{ cm}$.
\begin{questions}
  \item بتطبيق خاصية طاليس، احسب الطولين $MN$ و $AC$. \nuqta{1.5}
  \item بيّن أن النسبة بين مساحتي المثلثين $AMN$ و $ABC$ تساوي $0.16$. \nuqta{1.0}
  \item إذا علمت أن مساحة المثلث $ABC$ هي $25\text{ cm}^2$، استنتج مساحة شبه المنحرف $BMNC$. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{خاصية طاليس: إذا كان $(MN) \parallel (BC)$ فإن $\frac{AM}{AB} = \frac{AN}{AC} = \frac{MN}{BC} = k$. نسبة المساحات تساوي $k^2$.}
\khatwa{1. حساب $MN$ و $AC$:}
نسبة التصغير: $k = \frac{AM}{AB} = \frac{4}{10} = 0.4$.
- $\frac{MN}{BC} = 0.4 \implies MN = 0.4 \times 7.5 = 3\text{ cm}$. \nuqta{0.75}
- $\frac{AN}{AC} = 0.4 \implies AC = \frac{AN}{0.4} = \frac{3.2}{0.4} = 8\text{ cm}$. \nuqta{0.75}
\khatwa{2. نسبة المساحات:}
المثلث $AMN$ هو تصغير للمثلث $ABC$ بنسبة $k = 0.4$.
نسبة المساحات هي: $\frac{\mathcal{S}_{AMN}}{\mathcal{S}_{ABC}} = k^2 = (0.4)^2 = 0.16$. \nuqta{1.0}
\khatwa{3. مساحة شبه المنحرف:}
$\mathcal{S}_{AMN} = 0.16 \times 25 = 4\text{ cm}^2$.
مساحة شبه المنحرف هي: $\mathcal{S}_{BMNC} = \mathcal{S}_{ABC} - \mathcal{S}_{AMN} = 25 - 4 = 21\text{ cm}^2$. \nuqta{1.0}
\end{solution}"""
    },

    "4am-serie-pythagore-thales#5": {
        "title": "حساب المثلثات في المثلث القائم والارتفاع المتعلق بالوتر",
        "points": "3.5",
        "tex": r"""$ABC$ مثلث قائم في $A$ طول وتره $BC = 10\,\mathrm{cm}$ وقيس الزاوية $\widehat{ABC} = 30^\circ$.
\begin{questions}
  \item احسب الطولين $AC$ و $AB$ بالسنتيمتر بدقة (استعمل القيم المضبوطة للنسب المثلثية). \nuqta{1.5}
  \item احسب مساحة المثلث $ABC$ بالسنتمتر المربع. \nuqta{1.0}
  \item ليكن $[AH]$ الارتفاع المتعلق بالضلع $[BC]$. احسب الطول $AH$. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{$\sin 30^\circ = \frac{1}{2}$، $\cos 30^\circ = \frac{\sqrt{3}}{2}$. مساحة المثلث القائم: $\mathcal{S} = \frac{AB \times AC}{2} = \frac{BC \times AH}{2}$.}
\khatwa{1. حساب طولي الضلعين القائمين:}
- $\sin(\widehat{B}) = \frac{AC}{BC} \implies AC = BC \times \sin 30^\circ = 10 \times \frac{1}{2} = 5\,\mathrm{cm}$. \nuqta{0.75}
- $\cos(\widehat{B}) = \frac{AB}{BC} \implies AB = BC \times \cos 30^\circ = 10 \times \frac{\sqrt{3}}{2} = 5\sqrt{3} \approx 8.66\,\mathrm{cm}$. \nuqta{0.75}
\khatwa{2. حساب المساحة:}
$\mathcal{S} = \frac{AB \times AC}{2} = \frac{5\sqrt{3} \times 5}{2} = \frac{25\sqrt{3}}{2} \approx 21.65\,\mathrm{cm}^2$. \nuqta{1.0}
\khatwa{3. حساب الارتفاع $AH$:}
لدينا: $\mathcal{S} = \frac{BC \times AH}{2} \implies \frac{25\sqrt{3}}{2} = \frac{10 \times AH}{2} \implies 10 AH = 25\sqrt{3} \implies AH = \frac{25\sqrt{3}}{10} = \frac{5\sqrt{3}}{2} = 2.5\sqrt{3} \approx 4.33\,\mathrm{cm}$. \nuqta{1.0}
\end{solution}"""
    },

    "4am-serie-pythagore-thales#6": {
        "title": "مسألة ارتفاع الشجرة وتشابه المثلثات",
        "points": "3.5",
        "tex": r"""\begin{center}\begin{LTR}\begin{tikzpicture}[scale=0.42]
  \draw[thick] (0,0)--(12,0);
  \draw[very thick,brown!70!black] (12,0)--(12,9); \fill[green!50!black] (12,9.6) circle (1.4);
  \draw[very thick] (2,0)--(2,1.5);
  \draw[dashed,orange!80!black] (0,0)--(12,9);
  \node[below,font=\scriptsize] at (1,0){$2$}; \node[below,font=\scriptsize] at (6,0){$12$};
  \node[left,font=\scriptsize] at (2,0.8){$1{,}5$}; \node[right,font=\scriptsize] at (12,4.5){$h$};
\end{tikzpicture}\end{LTR}\end{center}
في لحظة معينة من النهار، ثبتت عصا عمودية طولها $1.5\,\mathrm{m}$ فكان طول ظلها على الأرض الأفقية $2.0\,\mathrm{m}$، وفي نفس اللحظة كان طول ظل شجرة عمودية مجاورة $12.0\,\mathrm{m}$.
\begin{questions}
  \item بيّن باستعمال خاصية طاليس أو تشابه المثلثات أن ارتفاع الشجرة هو $h = 9\,\mathrm{m}$. \nuqta{1.5}
  \item في نفس اللحظة، يقف تلميذ طوله $1.65\,\mathrm{m}$ في ساحة المدرسة. ما هو طول ظله بالسنتيمتر؟ \nuqta{1.0}
  \item احسب قيس زاوية سقوط أشعة الشمس مع سطح الأرض بالتدوير إلى الدرجة. \nuqta{1.0}
\end{questions}
\begin{solution}
\tadhkir{أشعة الشمس متوازية في نفس اللحظة، مما يشكل مثلثات قائمة متشابهة ذات نسب طاليس متطابقة.}
\khatwa{1. حساب ارتفاع الشجرة:}
بما أن العصا والشجرة عموديتان على الأرض، وأشعة الشمس متوازية:
$\frac{h}{1.5} = \frac{12}{2} = 6 \implies h = 6 \times 1.5 = 9\,\mathrm{m}$. \nuqta{1.5}
\khatwa{2. حساب ظل التلميذ:}
نسبة الارتفاع إلى الظل ثابتة: $\frac{\text{الارتفاع}}{\text{الظل}} = \frac{1.5}{2} = 0.75$.
إذن: $\frac{1.65}{L} = 0.75 \implies L = \frac{1.65}{0.75} = 2.2\,\mathrm{m} = 220\,\mathrm{cm}$. \nuqta{1.0}
\khatwa{3. زاوية سقوط أشعة الشمس:}
$\tan \theta = \frac{\text{الارتفاع}}{\text{الظل}} = \frac{1.5}{2} = 0.75$.
$\theta = \arctan(0.75) \approx 36.87^\circ \approx 37^\circ$. \nuqta{1.0}
\end{solution}"""
    },

    "4am-bem-tajribi#3": {
        "title": "الحساب الحرفي، النشر والتحليل وحل المعادلات",
        "points": "3",
        "tex": r"""نعتبر العبارة الجبرية: $E = (x - 3)^2 - 16$.
\begin{questions}
  \item انشر وبسّط العبارة $E$. \nuqta{1.0}
  \item حلّل العبارة $E$ إلى جداء عاملين من الدرجة الأولى. \nuqta{1.0}
  \item حلّ في $\mathbb{R}$ المعادلة: $(x - 7)(x + 1) = 0$. \nuqta{1.0}
\end{questions}
\begin{solution}
\khatwa{1. نشر وتبسيط $E$:}
$E = (x^2 - 6x + 9) - 16 = x^2 - 6x - 7$. \nuqta{1.0}
\khatwa{2. تحليل $E$ بالمتطابقة الشهيرة الثالثة $a^2 - b^2 = (a-b)(a+b)$:}
$E = (x - 3)^2 - 4^2 = [(x - 3) - 4][(x - 3) + 4] = (x - 7)(x + 1)$. \nuqta{1.0}
\khatwa{3. حل المعادلة $(x - 7)(x + 1) = 0$:}
معادلة جداء معدوم:
$x - 7 = 0 \implies x = 7$ أو $x + 1 = 0 \implies x = -1$.
مجموعة الحلول هي: $S = \{-1, 7\}$. \nuqta{1.0}
\end{solution}"""
    }
}
