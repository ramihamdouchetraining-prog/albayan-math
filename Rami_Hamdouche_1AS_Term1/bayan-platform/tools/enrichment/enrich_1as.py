# -*- coding: utf-8 -*-
"""
1AS (الأولى ثانوي) Curriculum Enrichment Bank (64 model exercises).
Covers:
- Literary Stream (جذع مشترك آداب - 24 exos):
  1. 1as-adab-fard: #4 to #13 (10 exos - النسب المئوية، المؤشرات والتطورات)
  2. 1as-t2-ikhtibar-adab: #4 to #13 (10 exos - الدوال التآلفية، المنطق والمجموعات)
  3. 1as-serie-ihsa-wasfi: #5 to #8 (4 exos - الإحصاء الوصفي للسلاسل الفئوية)
- Scientific Stream (جذع مشترك علوم وتكنولوجيا - 40 exos):
  4. 1as-serie-dawal-marjiya: #7 to #18 (12 exos - الدوال المرجعية والتحويلات)
  5. 1as-serie-hissab-mothallathat: #5 to #14 (10 exos - الدائرة المثلثية والزوايا المرفقة)
  6. 1as-serie-ashiaa: #17 to #26 (10 exos - الحساب الشعاعي ومعادلات المستقيمات)
  7. 1as-t3-ikhtibar-fada: #4 to #7 (4 exos - الهندسة الفضائية والمجسمات)
  8. 1as-t3-ikhtibar-tri-stat-fada: #4 to #7 (4 exos - التشتت والربيعيات ومخطط الصندوق)
"""

false = False
true = True

EXERCISES_1AS = [
    # ---------------- 1. 1as-adab-fard (#4 to #13 = 10 exos - Literary) ----------------
    {
        "doc": "1as-adab-fard",
        "n": 4,
        "points": "05",
        "title": "النسب المئوية والمعامل الضارب — حساب التطور والتخفيض والزيادة",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""\begin{enumerate}
\item أوجد المعامل الضارب $k$ المرافق لكل تطور من التطورات الآتية:
\begin{enumerate}
\item زيادة بنسبة $15\%$. \nuqta{0.75}
\item تخفيض بنسبة $30\%$. \nuqta{0.75}
\item زيادة بنسبة $2.5\%$. \nuqta{0.5}
\end{enumerate}
\item كان سعر سلعة $4\,500\text{ DA}$، ثم خُفّض سعرها بنسبة $20\%$. احسب السعر الجديد. \nuqta{1.5}
\item إذا كان المعامل الضارب لتطور ما هو $k = 1.085$، فما هي النسبة المئوية لهذا التطور وطبيعته؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المعامل الضارب:}
\tadhkir{$k = 1 + \dfrac{t}{100}$ في حالة الزيادة، و $k = 1 - \dfrac{t}{100}$ في حالة التخفيض.}
\begin{enumerate}
\item زيادة بـ $15\%$: $k = 1 + 0.15 = 1.15$. \leavevmode\radarnuqta{0.75}
\item تخفيض بـ $30\%$: $k = 1 - 0.30 = 0.70$. \leavevmode\radarnuqta{0.75}
\item زيادة بـ $2.5\%$: $k = 1 + 0.025 = 1.025$. \leavevmode\radarnuqta{0.5}
\end{enumerate}

\khatwa{2. السعر الجديد بعد التخفيض:}
المعامل الضارب للتخفيض بـ $20\%$ هو $k = 1 - 0.20 = 0.80$.
السعر الجديد:
\[
P_1 = P_0 \times k = 4\,500 \times 0.80 = 3\,600\text{ DA} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. طبيعة ونسبة التطور لمعامل $k = 1.085$:}
بما أن $k > 1$، فالتطور هو \textbf{زيادة}.
النسبة المئوية:
\[
t = (k - 1) \times 100 = (1.085 - 1) \times 100 = 0.085 \times 100 = 8.5\% \leavevmode\radarnuqta{1.5}
\]
الزيادة قدرها $8.5\%$.
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 5,
        "points": "05",
        "title": "التطورات المتعاقبة وحساب النسبة الإجمالية وتفنيد خطأ الجمع المباشر",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""ارتفع سعر منتوج استهلاكي بنسبة $10\%$ في شهر جانفي، ثم ارتفع ثانية بنسبة $20\%$ في شهر فيفري.
\begin{enumerate}
\item احسب المعاملين الضاربين الجزئيين $k_1$ و $k_2$. \nuqta{1}
\item استنتج المعامل الضارب الإجمالي $K$. \nuqta{1.5}
\item احسب النسبة المئوية الإجمالية للارتفاع. \nuqta{1.5}
\item هل صحيح أن السعر ارتفع إجمالاً بنسبة $30\%$؟ علّل بدقة. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. المعاملان الجزئيان:}
$k_1 = 1 + 0.10 = 1.10$. \leavevmode\radarnuqta{0.5}
$k_2 = 1 + 0.20 = 1.20$. \leavevmode\radarnuqta{0.5}

\khatwa{2. المعامل الضارب الإجمالي:}
\tadhkir{في التطورات المتعاقبة نضرب المعاملات الضاربة ولا نجمعها: $K = k_1 \times k_2$.}
\[
K = 1.10 \times 1.20 = 1.32 \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. النسبة المئوية الإجمالية:}
\[
T = (K - 1) \times 100 = (1.32 - 1) \times 100 = 0.32 \times 100 = 32\% \leavevmode\radarnuqta{1.5}
\]

\khatwa{4. التعليل والتنبيه من الفخ:}
\fakh{لا تُجمع النسب المئوية للتطورات المتعاقبة لأن الزيادة الثانية تُحسب على السعر الجديد وليس الأصلي!}
القول بأن السعر ارتفع بـ $30\%$ غير صحيح، فالنسبة الإجمالية الحقيقية هي $32\%$ لأن الارتفاع الثاني ($20\%$) طُبق على سعر ارتفع بالفعل بـ $10\%$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 6,
        "points": "05",
        "title": "التطور المعاكس — حساب السعر الأصلي قبل الزيادة أو التخفيض",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""\begin{enumerate}
\item بعد تخفيض بنسبة $15\%$، أصبح سعر حذاء رياضي هو $5\,100\text{ DA}$. ما هو سعره قبل التخفيض؟ \nuqta{2}
\item بعد زيادة بنسبة $8\%$ في راتب موظف، أصبح راتبه الشهري $45\,360\text{ DA}$. ما هو راتبه الأصلي؟ \nuqta{1.5}
\item أوجد النسبة المئوية المعاكسة $t'$ لزيادة قدرها $25\%$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. السعر الأصلي للحذاء:}
المعامل الضارب للتخفيض هو: $k = 1 - 0.15 = 0.85$.
ليكن $P_0$ السعر الأصلي:
\[
P_0 \times 0.85 = 5\,100 \implies P_0 = \frac{5\,100}{0.85} = 6\,000\text{ DA} \leavevmode\radarnuqta{2.0}
\]
السعر قبل التخفيض كان $6\,000\text{ DA}$.

\khatwa{2. الراتب الأصلي للموظف:}
معامل الزيادة هو: $k = 1 + 0.08 = 1.08$.
\[
S_0 = \frac{45\,360}{1.08} = 42\,000\text{ DA} \leavevmode\radarnuqta{1.5}
\]
الراتب الأصلي كان $42\,000\text{ DA}$.

\khatwa{3. النسبة المئوية المعاكسة لزيادة $25\%$:}
المعامل الضارب هو $k = 1.25$. المعامل المعاكس هو:
\[
k' = \frac{1}{k} = \frac{1}{1.25} = 0.80 \leavevmode\radarnuqta{0.75}
\]
النسبة المئوية المعاكسة هي:
\[
t' = (k' - 1) \times 100 = (0.80 - 1) \times 100 = -20\% \leavevmode\radarnuqta{0.75}
\]
لمحو زيادة قدرها $25\%$ يلزم تخفيض بنسبة $20\%$ وليس $25\%$.
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 7,
        "points": "05",
        "title": "المؤشرات الرقمية أساس 100 ومتابعة تطور الأسعار عبر السنوات",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""يمثل الجدول الآتي تطور سعر كيس الإسمنت (50 kg) بالدينار الجزائري بين سنتي 2020 و 2024:
\begin{center}
\begin{tabular}{|c|c|c|c|c|}
\hline
السنة & 2020 & 2021 & 2022 & 2024 \\
\hline
السعر (DA) & $600$ & $660$ & $720$ & $780$ \\
\hline
المؤشر (أساس 100 في 2020) & $100$ & $I_1$ & $I_2$ & $I_3$ \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item احسب المؤشرات $I_1$، $I_2$، و $I_3$. \nuqta{2}
\item استنتج النسبة المئوية لارتفاع السعر بين سنتي 2020 و 2024. \nuqta{1.5}
\item إذا كان مؤشر سنة 2025 هو $135$، فما هو السعر المتوقع لكيس الإسمنت في 2025؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المؤشرات (أساس 100 لسنة 2020 حيث $y_0 = 600$):}
\tadhkir{قانون المؤشر: $I = \dfrac{y}{y_0} \times 100$.}
\begin{itemize}
\item لسنة 2021: $I_1 = \dfrac{660}{600} \times 100 = 1.10 \times 100 = 110$. \leavevmode\radarnuqta{0.75}
\item لسنة 2022: $I_2 = \dfrac{720}{600} \times 100 = 1.20 \times 100 = 120$. \leavevmode\radarnuqta{0.75}
\item لسنة 2024: $I_3 = \dfrac{780}{600} \times 100 = 1.30 \times 100 = 130$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. نسبة الارتفاع بين 2020 و 2024:}
\[
T = I_3 - 100 = 130 - 100 = 30\% \leavevmode\radarnuqta{1.5}
\]
ارتفع السعر بنسبة $30\%$.

\khatwa{3. السعر المتوقع لسنة 2025 بمؤشر 135:}
\[
I = \frac{y_{2025}}{600} \times 100 = 135 \implies y_{2025} = \frac{135 \times 600}{100} = 135 \times 6 = 810\text{ DA} \leavevmode\radarnuqta{1.5}
\]
السعر المتوقع هو $810\text{ DA}$.
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 8,
        "points": "05",
        "title": "تطبيق النسب المئوية في الديموغرافيا والتركيبة السكانية",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""يبلغ عدد سكان إحدى البلديات $45\,000$ نسمة.
يمثل الأطفال دون 18 سنة $40\%$ من إجمالي السكان، بينما يمثل الشيوخ فوق 60 سنة $15\%$.
\begin{enumerate}
\item احسب عدد الأطفال دون 18 سنة في البلدية. \nuqta{1.5}
\item احسب عدد الشيوخ فوق 60 سنة. \nuqta{1}
\item احسب النسبة المئوية لفئة السكان النشطين (بين 18 و 60 سنة)، ثم استنتج عددهم. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. عدد الأطفال دون 18 سنة:}
\[
N_1 = 45\,000 \times \frac{40}{100} = 45\,000 \times 0.40 = 18\,000\text{ طفلاً} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. عدد الشيوخ:}
\[
N_2 = 45\,000 \times \frac{15}{100} = 45\,000 \times 0.15 = 6\,750\text{ مسناً} \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. فئة السكان النشطين:}
النسبة المئوية للنشطين هي:
\[
P = 100\% - (40\% + 15\%) = 100\% - 55\% = 45\% \leavevmode\radarnuqta{1.25}
\]
عددهم:
\[
N_3 = 45\,000 \times \frac{45}{100} = 20\,250\text{ نسمة} \leavevmode\radarnuqta{1.25}
\]
(أو $45\,000 - (18\,000 + 6\,750) = 20\,250$).
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 9,
        "points": "05",
        "title": "المقارنة بين النسب المئوية والكسور وحساب الفائدة البسيطة",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""أودع شخص مبلغاً قدره $250\,000\text{ DA}$ في صندوق توفير بفائدة سنوية بسيطة قدرها $4.5\%$.
\begin{enumerate}
\item احسب مقدار الفائدة المحققة بعد مرور سنة واحدة. \nuqta{1.5}
\item احسب الرصيد الإجمالي للشخص بعد مرور سنة واحدة. \nuqta{1.5}
\item ما هو الرصيد الإجمالي بعد مرور 3 سنوات بفائدة بسيطة؟ \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. مقدار الفائدة السنوية:}
\[
I_1 = 250\,000 \times \frac{4.5}{100} = 250\,000 \times 0.045 = 11\,250\text{ DA} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. الرصيد بعد سنة:}
\[
C_1 = C_0 + I_1 = 250\,000 + 11\,250 = 261\,250\text{ DA} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. الرصيد بعد 3 سنوات (فائدة بسيطة ثابته كل سنة):}
\tadhkir{في الفائدة البسيطة: $I_n = C_0 \times t \times n$.}
\[
I_3 = 11\,250 \times 3 = 33\,750\text{ DA} \leavevmode\radarnuqta{1.0}
\]
الرصيد الإجمالي:
\[
C_3 = 250\,000 + 33\,750 = 283\,750\text{ DA} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 10,
        "points": "05",
        "title": "تغيير أساس المؤشر والمقارنة بين سلسلتي أسعار",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""سلسلة مؤشرات أسعار مادة غذائية كانت معطاة بأساس 100 لسنة 2018 كما يلي:
$I_{2018} = 100$، $I_{2020} = 115$، $I_{2022} = 138$.
\begin{enumerate}
\item احسب النسبة المئوية للتطور بين سنتي 2018 و 2022. \nuqta{1.5}
\item حوّل هذه السلسلة لتصبح بأساس 100 لسنة 2020. \nuqta{2}
\item استنتج النسبة المئوية للزيادة بين 2020 و 2022. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. نسبة التطور بين 2018 و 2022:}
\[
T = 138 - 100 = 38\% \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. تغيير الأساس إلى سنة 2020 (حيث $I'_{2020} = 100$):}
\tadhkir{القاعدة لتحويل المؤشر إلى الأساس الجديد: $I' = \dfrac{I}{I_{\text{الأساس الجديد}}} \times 100$.}
\begin{itemize}
\item $I'_{2018} = \dfrac{100}{115} \times 100 \approx 86.96$. \leavevmode\radarnuqta{0.75}
\item $I'_{2020} = 100$. \leavevmode\radarnuqta{0.5}
\item $I'_{2022} = \dfrac{138}{115} \times 100 = 1.20 \times 100 = 120$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{3. نسبة الزيادة بين 2020 و 2022:}
\[
T' = I'_{2022} - 100 = 120 - 100 = 20\% \leavevmode\radarnuqta{1.5}
\]
ارتفع السعر بنسبة $20\%$ بين سنتي 2020 و 2022.
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 11,
        "points": "05",
        "title": "النسبة المئوية من نسبة مئوية (النسب المتداخلة)",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""في ثانوية معينة، تمثل نسبة الإناث $60\%$ من مجموع التلاميذ.
ومن بين الإناث، اختارت $35\%$ منهن شعبة الآداب وفلسفة.
\begin{enumerate}
\item ما هي النسبة المئوية لتلميذات الآداب وفلسفة بالنسبة إلى مجموع تلاميذ الثانوية؟ \nuqta{2}
\item إذا كان العدد الكلي لتلاميذ الثانوية هو $800$ تلميذ:
\begin{enumerate}
\item احسب عدد الإناث في الثانوية. \nuqta{1.5}
\item احسب عدد تلميذات شعبة الآداب وفلسفة. \nuqta{1.5}
\end{enumerate}
\end{enumerate}
\begin{solution}
\khatwa{1. النسبة المئوية المتداخلة:}
\tadhkir{نسبة الجزء من الكل: $p = p_1 \times p_2 = \dfrac{60}{100} \times \dfrac{35}{100}$.}
\[
p = 0.60 \times 0.35 = 0.21 = 21\% \leavevmode\radarnuqta{2.0}
\]
تلميذات شعبة الآداب يمثلن $21\%$ من إجمالي تلاميذ الثانوية.

\khatwa{2. حساب الأعداد من إجمالي 800 تلميذ:}
\begin{enumerate}
\item عدد الإناث:
\[
N_{\text{إناث}} = 800 \times 0.60 = 480\text{ تلميذة} \leavevmode\radarnuqta{1.5}
\]
\item عدد تلميذات شعبة الآداب:
\[
N_{\text{آداب}} = 480 \times 0.35 = 168\text{ تلميذة} \leavevmode\radarnuqta{1.5}
\]
(أو مباشرة: $800 \times 0.21 = 168$).
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 12,
        "points": "05",
        "title": "مسألة القدرة الشرائية وتأثير التضخم ومؤشر الأجر الحقيقي",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""خلال سنة واحدة، ارتفعت أسعار المواد الاستهلاكية بنسبة $8\%$، بينما ارتفع أجر عامل بنسبة $5\%$.
\begin{enumerate}
\item احسب مؤشر الأسعار ومؤشر الأجر الاسمي (أساس 100). \nuqta{1.5}
\item يُعرّف مؤشر القدرة الشرائية (الأجر الحقيقي) بـ: $I_r = \dfrac{I_{\text{الأجر}}}{I_{\text{الأسعار}}} \times 100$.
احسب مؤشر القدرة الشرائية للعامل مدوراً إلى جزء من مئة. \nuqta{2}
\item استنتج التغير المئوي في القدرة الشرائية لهذا العامل. هل تحسنت أم تراجعت؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المؤشرات:}
مؤشر الأسعار: $I_p = 100 + 8 = 108$. \leavevmode\radarnuqta{0.75}
مؤشر الأجر الاسمي: $I_s = 100 + 5 = 105$. \leavevmode\radarnuqta{0.75}

\khatwa{2. مؤشر القدرة الشرائية:}
\[
I_r = \frac{105}{108} \times 100 \approx 97.22 \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. التغير المئوي في القدرة الشرائية:}
\[
\Delta = I_r - 100 = 97.22 - 100 = -2.78\% \leavevmode\radarnuqta{1.0}
\]
\textbf{الاستنتاج:} تراجعت القدرة الشرائية للعامل بنسبة $2.78\%$ تقريباً لأن نسبة التضخم ($8\%$) فاقت نسبة الزيادة في الأجر ($5\%$). \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "1as-adab-fard",
        "n": 13,
        "points": "05",
        "title": "التناسبية وجداول التوزيع النسبي وحساب التكرارات",
        "fig": false,
        "kind": "",
        "chapters": ["النسب المئوية والمؤشرات"],
        "tex": r"""يوزع أب مبلغا قدره $120\,000\text{ DA}$ على أبنائه الثلاثة $A$، $B$، و $C$ بنسب متناسبة مع أعمارهم: 12 سنة، 16 سنة، و 20 سنة على الترتيب.
\begin{enumerate}
\item احسب مجموع الأعمار. \nuqta{1}
\item احسب معامل التناسبية (نصيب السنة الواحدة من العمر). \nuqta{1.5}
\item أوجد المبلغ الذي يأخذه كل ابن من الأبناء الثلاثة. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. مجموع الأعمار:}
\[
S = 12 + 16 + 20 = 48\text{ سنة} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. معامل التناسبية:}
\[
k = \frac{120\,000}{48} = 2\,500\text{ DA/سنة} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. نصيب كل ابن:}
\begin{itemize}
\item الابن الأول (12 سنة): $P_A = 12 \times 2\,500 = 30\,000\text{ DA}$. \leavevmode\radarnuqta{0.75}
\item الابن الثاني (16 سنة): $P_B = 16 \times 2\,500 = 40\,000\text{ DA}$. \leavevmode\radarnuqta{0.75}
\item الابن الثالث (20 سنة): $P_C = 20 \times 2\,500 = 50\,000\text{ DA}$. \leavevmode\radarnuqta{0.75}
\end{itemize}
التحقق: $30\,000 + 40\,000 + 50\,000 = 120\,000\text{ DA}$. \leavevmode\radarnuqta{0.25}
\end{solution}"""
    },

    # ---------------- 2. 1as-t2-ikhtibar-adab (#4 to #13 = 10 exos - Literary) ----------------
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 4,
        "points": "05",
        "title": "الدالة التآلفية — قراءة بيانية وتعيين العبارة وجدول التغيرات",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""المستقيم $(D)$ هو التمثيل البياني لدالة تآلفية $f$ في معلَم متعامد ومتجانس.
يمر المستقيم $(D)$ بالنقطتين $A(0, 3)$ و $B(2, 7)$.
\begin{enumerate}
\item عيّن معامل توجيه المستقيم $(D)$ والترتيبة إلى المبدأ. \nuqta{1.5}
\item استنتج العبارة الجبرية للدالة $f(x)$. \nuqta{1}
\item شكّل جدول تغيرات الدالة $f$ على $\R$ مع التعليل. \nuqta{1.5}
\item عيّن فاصلة نقطة تقاطع $(D)$ مع محور الفواصل. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. معامل التوجيه والترتيبة إلى المبدأ:}
الترتيبة إلى المبدأ هي $b = y_A = 3$ لأن $x_A = 0$.
معامل التوجيه:
\[
a = \frac{y_B - y_A}{x_B - x_A} = \frac{7 - 3}{2 - 0} = \frac{4}{2} = 2 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. العبارة الجبرية:}
$f(x) = 2x + 3$. \leavevmode\radarnuqta{1.0}

\khatwa{3. جدول التغيرات:}
بما أن $a = 2 > 0$، فالدالة $f$ متزايدة تماماً على $\R$:
\begin{center}
\begin{tabular}{|c|ccc|}
\hline
$x$ & $-\infty$ & & $+\infty$ \\
\hline
$f(x)$ & & \text{متزايدة تماماً} & \\
\hline
\end{tabular}
\end{center} \leavevmode\radarnuqta{1.5}

\khatwa{4. التقاطع مع محور الفواصل:}
$f(x) = 0 \implies 2x + 3 = 0 \implies x = -\dfrac{3}{2} = -1.5$.
النقطة هي $\left(-\dfrac{3}{2}; 0\right)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 5,
        "points": "05",
        "title": "حل معادلة ومتراجحة تآلفية في سياق عرضي اشتراك هاتف",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""تقترح شركة اتصالات عرضين للمكالمات:
\begin{itemize}
\item \textbf{العرض الأول:} $f(x) = 5x$.
\item \textbf{العرض الثاني:} $g(x) = 2x + 180$.
\end{itemize}
حيث $x$ يمثل عدد دقائق المكالمات شهرياً والمبالغ بالدينار الجزائري.
\begin{enumerate}
\item احسب تكلفة $50$ دقيقة و $100$ دقيقة بكل من العرضين. \nuqta{1.5}
\item حل المعادلة $f(x) = g(x)$ وفسّر النتيجة اقتصادياً. \nuqta{1.5}
\item حل المتراجحة $f(x) \le g(x)$ وبيّن متى يكون العرض الأول أفضل للمشترك. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب التكاليف:}
\begin{itemize}
\item من أجل $x = 50$: $f(50) = 250\text{ DA}$، $g(50) = 2(50) + 180 = 280\text{ DA}$. \leavevmode\radarnuqta{0.75}
\item من أجل $x = 100$: $f(100) = 500\text{ DA}$، $g(100) = 2(100) + 180 = 380\text{ DA}$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{2. حل المعادلة $f(x) = g(x)$:}
\[
5x = 2x + 180 \implies 3x = 180 \implies x = 60\text{ دقيقة} \leavevmode\radarnuqta{1.0}
\]
\textbf{التفسير الاقتصادي:} تتساوى تكلفة العرضين عند استهلاك $60$ دقيقة، وتكون التكلفة $300\text{ DA}$. \leavevmode\radarnuqta{0.5}

\khatwa{3. حل المتراجحة $f(x) \le g(x)$:}
\[
5x \le 2x + 180 \implies 3x \le 180 \implies x \le 60 \leavevmode\radarnuqta{1.0}
\]
يكون العرض الأول أفضل وأقل تكلفة للمشترك عندما يستهلك $60$ دقيقة أو أقل شهرياً ($x \in [0, 60]$). \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 6,
        "points": "05",
        "title": "المنطق الرياضي — العبارات ونفيها وجداول الحقيقة وروابط العطف والفصل",
        "fig": false,
        "kind": "",
        "chapters": ["المنطق ونظرية المجموعات"],
        "tex": r"""نعتبر القضيتين المنطقيتين الآتيتين:
$P$: «العدد 17 عدد أولي».
$Q$: «المثلث متساوي الأضلاع له زاوية قائمة».
\begin{enumerate}
\item عيّن قيمة حقيقة كل من القضيتين $P$ و $Q$ (صحيحة V أم خاطئة F). \nuqta{1}
\item اكتب نفي القضية $P$، ونفي القضية $Q$. \nuqta{1}
\item عيّن قيمة حقيقة كل قضية من القضايا المركبة الآتية:
\begin{enumerate}
\item $P \land Q$ ($P$ و $Q$). \nuqta{1}
\item $P \lor Q$ ($P$ أو $Q$). \nuqta{1}
\item $P \implies Q$ (إذا كان $P$ فإن $Q$). \nuqta{1}
\end{enumerate}
\end{enumerate}
\begin{solution}
\khatwa{1. قيم حقيقة $P$ و $Q$:}
\begin{itemize}
\item $P$: صحيحة ($V$) لأن 17 لا يقبل القسمة إلا على 1 وعلى نفسه. \leavevmode\radarnuqta{0.5}
\item $Q$: خاطئة ($F$) لأن كل زوايا المثلث متساوي الأضلاع قياسها $60^\circ$ ولا توجد زاوية قائمة ($90^\circ$). \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. نفي القضيتين:}
\begin{itemize}
\item $\neg P$: «العدد 17 ليس عدداً أولياً». \leavevmode\radarnuqta{0.5}
\item $\neg Q$: «المثلث متساوي الأضلاع ليس له أي زاوية قائمة». \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{3. قيم حقيقة القضايا المركبة:}
\begin{enumerate}
\item $P \land Q$: خاطئة ($F$) لأن وصل العطف لا يصدق إلا إذا صدقت القضيتان معاً. \leavevmode\radarnuqta{1.0}
\item $P \lor Q$: صحيحة ($V$) لأن فصل التخيير يصدق إذا صدقت إحدى القضيتين على الأقل. \leavevmode\radarnuqta{1.0}
\item $P \implies Q$: خاطئة ($F$) لأن الاستلزام يكون كاذباً في حالة واحدة فقط: إذا كان المقدم صادقاً والتالي كاذباً ($V \implies F$ هي $F$). \leavevmode\radarnuqta{1.0}
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 7,
        "points": "05",
        "title": "نظرية المجموعات — التقاطع والاتحاد والمجموعة المتممة ومخططات فين",
        "fig": false,
        "kind": "",
        "chapters": ["المنطق ونظرية المجموعات"],
        "tex": r"""لتكن المجموعة الشاملة $E = \{1, 2, 3, 4, 5, 6, 7, 8, 9, 10\}$.
نعتبر المجموعتين الجزئيتين من $E$:
$A$: مجموعة الأعداد الزوجية في $E$.
$B$: مجموعة قواسم العدد 12 في $E$.
\begin{enumerate}
\item اكتب المجموعتين $A$ و $B$ بذكر عناصرهما. \nuqta{1.5}
\item عيّن المجموعات الآتية:
\begin{enumerate}
\item $A \cap B$ (التقاطع). \nuqta{1}
\item $A \cup B$ (الاتحاد). \nuqta{1}
\item $\overline{A}$ (متممة $A$ في $E$). \nuqta{1}
\item $B \setminus A$ (العناصر التي تنتمي إلى $B$ ولا تنتمي إلى $A$). \nuqta{0.5}
\end{enumerate}
\end{enumerate}
\begin{solution}
\khatwa{1. كتابة عناصر $A$ و $B$:}
\begin{itemize}
\item $A = \{2, 4, 6, 8, 10\}$. \leavevmode\radarnuqta{0.75}
\item $B = \{1, 2, 3, 4, 6\}$ (قواسم 12 الموجودة في $E$). \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{2. تعيين المجموعات:}
\begin{enumerate}
\item التقاطع (العناصر المشتركة):
\[
A \cap B = \{2, 4, 6\} \leavevmode\radarnuqta{1.0}
\]
\item الاتحاد (جميع العناصر دون تكرار):
\[
A \cup B = \{1, 2, 3, 4, 6, 8, 10\} \leavevmode\radarnuqta{1.0}
\]
\item متممة $A$ في $E$ (الأعداد الفردية في $E$):
\[
\overline{A} = \{1, 3, 5, 7, 9\} \leavevmode\radarnuqta{1.0}
\]
\item الفرق $B \setminus A$:
\[
B \setminus A = \{1, 3\} \leavevmode\radarnuqta{0.5}
\]
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 8,
        "points": "05",
        "title": "دراسة دالة تآلفية خطوة بخطوة وتمثيلها البياني وحل متراجحة",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""نعتبر الدالة التآلفية $k$ المعرفة على $\R$ بـ: $k(x) = -\dfrac{3}{2}x + 3$.
\begin{enumerate}
\item احسب صور الأعداد: $-2$، $0$، و $4$ بالدالة $k$. \nuqta{1.5}
\item أوجد سابقة العدد $-6$ بالدالة $k$. \nuqta{1}
\item حل في $\R$ المتراجحة: $k(x) \ge 0$ ومثّل حلولها على مستقيم مدرج. \nuqta{1.5}
\item ارسم المستقيم الممثل للدالة $k$ في معلَم متعامد ومتجانس. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الصور:}
\begin{itemize}
\item $k(-2) = -\dfrac{3}{2}(-2) + 3 = 3 + 3 = 6$. \leavevmode\radarnuqta{0.5}
\item $k(0) = 3$. \leavevmode\radarnuqta{0.5}
\item $k(4) = -\dfrac{3}{2}(4) + 3 = -6 + 3 = -3$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. سابقة العدد $-6$:}
\[
-\frac{3}{2}x + 3 = -6 \implies -\frac{3}{2}x = -9 \implies x = \frac{-9 \times 2}{-3} = 6 \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. حل المتراجحة $k(x) \ge 0$:}
\[
-\frac{3}{2}x + 3 \ge 0 \implies -\frac{3}{2}x \ge -3 \implies x \le \frac{-3 \times 2}{-3} \implies x \le 2 \leavevmode\radarnuqta{1.0}
\]
مجموعة الحلول هي $S = ]-\infty; 2]$. \leavevmode\radarnuqta{0.5}

\khatwa{4. الرسم البياني:}
المستقيم يمر بالنقطتين $A(0, 3)$ و $B(2, 0)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 9,
        "points": "05",
        "title": "جملة معادلتين خطيتين في ترييض مشكلة أجرة عمال يومية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""في ورشة بناء، يعمل صنفان من العمال: عمال مؤهلون وعمال مساعدون.
في اليوم الأول، شغّل المقاول 4 عمال مؤهلين و 3 مساعدين ودفع لهم مبلغاً إجمالياً قدره $17\,000\text{ DA}$.
في اليوم الثاني، شغّل المقاول عاملين مؤهلين و 5 مساعدين ودفع لهم $15\,500\text{ DA}$.
\begin{enumerate}
\item صِغ هذه الوضعية في جملة معادلتين من الدرجة الأولى بمجهولين. \nuqta{1.5}
\item احسب الأجرة اليومية لكل عامل مؤهل، والأجرة اليومية لكل عامل مساعد. \nuqta{2.5}
\item كم يدفع المقاول في يوم يشغّل فيه 3 عمال مؤهلين و 4 مساعدين؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. صياغة الجملة:}
ليكن $x$ أجرة العامل المؤهل و $y$ أجرة المساعد:
\[
\begin{cases}
4x + 3y = 17\,000 \\
2x + 5y = 15\,500
\end{cases} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. حل الجملة:}
نضرب المعادلة الثانية في $-2$:
\[
-4x - 10y = -31\,000
\]
نجمع مع المعادلة الأولى:
\[
(4x - 4x) + (3y - 10y) = 17\,000 - 31\,000 \implies -7y = -14\,000 \implies y = 2\,000\text{ DA} \leavevmode\radarnuqta{1.5}
\]
نعوض في المعادلة الثانية:
\[
2x + 5(2\,000) = 15\,500 \implies 2x + 10\,000 = 15\,500 \implies 2x = 5\,500 \implies x = 2\,750\text{ DA} \leavevmode\radarnuqta{1.0}
\]
أجرة العامل المؤهل $2\,750\text{ DA}$، وأجرة العامل المساعد $2\,000\text{ DA}$.

\khatwa{3. تكلفة 3 عمال مؤهلين و 4 مساعدين:}
\[
S = 3(2\,750) + 4(2\,000) = 8\,250 + 8\,000 = 16\,250\text{ DA} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 10,
        "points": "05",
        "title": "الاستدلال المنطقي بالمثال المضاد ونفي العبارات المكممة",
        "fig": false,
        "kind": "",
        "chapters": ["المنطق ونظرية المجموعات"],
        "tex": r"""نعتبر القضايا الآتية:
\begin{itemize}
\item $P_1$: «مربع أي عدد حقيقي هو عدد موجب تماماً».
\item $P_2$: «كل عدد طبيعي يقبل القسمة على 2 يقبل القسمة على 4».
\item $P_3$: «مجموع أي عددين فرديين هو عدد زوجي».
\end{itemize}
\begin{enumerate}
\item انقض القضية $P_1$ بإعطاء مثال مضاد. \nuqta{1.5}
\item انقض القضية $P_2$ بإعطاء مثال مضاد. \nuqta{1.5}
\item هل القضية $P_3$ صحيحة؟ برهن ذلك جبرياً لكتابة عددين فرديين على الشكل $2k+1$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. مثال مضاد لنقض $P_1$:}
العدد $0$ عدد حقيقي، ومربعه هو $0^2 = 0$، وهو ليس موجباً تماماً ($0 \not> 0$). إذن القضية $P_1$ خاطئة. \leavevmode\radarnuqta{1.5}

\khatwa{2. مثال مضاد لنقض $P_2$:}
العدد 6 عدد طبيعي يقبل القسمة على 2 ($6 = 2 \times 3$)، ولكنه لا يقبل القسمة على 4. إذن القضية $P_2$ خاطئة. \leavevmode\radarnuqta{1.5}

\khatwa{3. البرهان الجبري لصحة $P_3$:}
ليكن $a$ و $b$ عددين فرديين. إذن يوجَد عددان طبيعيان $k$ و $k'$ بحيث:
$a = 2k + 1$ و $b = 2k' + 1$.
نحسب المجموع:
\[
a + b = (2k + 1) + (2k' + 1) = 2k + 2k' + 2 = 2(k + k' + 1) \leavevmode\radarnuqta{1.5}
\]
بوضع $K = k + k' + 1 \in \N$، نجد أن $a + b = 2K$، وهو عدد زوجي.
إذن القضية $P_3$ صحيحة دائماً. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 11,
        "points": "05",
        "title": "القراءة البيانية لحل معادلات ومتراجحات القيمة المطلقة بيانياً",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""\begin{enumerate}
\item على مستقيم مدرج، نعتبر النقطتين $A$ و $B$ ذات الفاصلتين $-3$ و $5$ على الترتيب.
\begin{enumerate}
\item احسب المسافة $AB$. \nuqta{1}
\item عيّن فاصلة النقطة $I$ منتصف القطعة $[AB]$. \nuqta{1}
\end{enumerate}
\item حل بيانياً على المستقيم المدرج المعادلة: $|x - 1| = 4$. \nuqta{1.5}
\item حل بيانياً المتراجحة: $|x - 1| \le 4$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المسافة ومنتصف القطعة:}
\begin{enumerate}
\item $AB = |x_B - x_A| = |5 - (-3)| = |8| = 8$. \leavevmode\radarnuqta{1.0}
\item فاصلة المنتصف: $x_I = \dfrac{x_A + x_B}{2} = \dfrac{-3 + 5}{2} = \dfrac{2}{2} = 1$. \leavevmode\radarnuqta{1.0}
\end{enumerate}

\khatwa{2. حل المعادلة $|x - 1| = 4$ بيانياً:}
\tadhkir{$|x - 1|$ يمثل المسافة بين النقطة $M(x)$ والنقطة $I(1)$ على المستقيم المدرج.}
البحث عن النقط $M(x)$ التي تبعد عن $I(1)$ بمسافة $4$:
\begin{itemize}
\item إما إلى اليمين: $x = 1 + 4 = 5$.
\item وإما إلى اليسار: $x = 1 - 4 = -3$.
\end{itemize}
إذن: $S = \{-3, 5\}$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حل المتراجحة $|x - 1| \le 4$ بيانياً:}
المسافة بين $M(x)$ و $I(1)$ أصغر من أو تساوي 4.
مجموعة الحلول هي المجال المغلق الممتد من $-3$ إلى $5$:
\[
S = [-3; 5] \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 12,
        "points": "05",
        "title": "حصر عبارة تآلفية انطلاقاً من حصر المتغير وتطبيقات الخطأ",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""ليكن $x$ عدداً حقيقياً محصوراً حيث: $2 \le x \le 5$.
\begin{enumerate}
\item أوجد حصراً لكل من العبارات الآتية:
\begin{enumerate}
\item $3x - 4$. \nuqta{1.5}
\item $-2x + 7$. \nuqta{1.5}
\item $\dfrac{1}{x}$. \nuqta{1}
\end{enumerate}
\item إذا كان $y$ محصوراً بحيث $-3 \le y \le -1$، فاحسب حصراً للمجموع $x + y$ وللفرق $x - y$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حصر العبارات من $2 \le x \le 5$:}
\begin{enumerate}
\item نضرب في 3 ونطرح 4:
\[
2 \times 3 \le 3x \le 5 \times 3 \implies 6 \le 3x \le 15 \implies 2 \le 3x - 4 \le 11 \leavevmode\radarnuqta{1.5}
\]
\item نضرب في $-2$ (نعكس اتجاه الترتيب) ونضيف 7:
\[
-2(5) \le -2x \le -2(2) \implies -10 \le -2x \le -4 \implies -3 \le -2x + 7 \le 3 \leavevmode\radarnuqta{1.5}
\]
\item المقلوب (أعداد موجبة تماماً تعكس الترتيب):
\[
\frac{1}{5} \le \frac{1}{x} \le \frac{1}{2} \leavevmode\radarnuqta{1.0}
\]
\end{enumerate}

\khatwa{2. حصر المجموع والفرق مع $-3 \le y \le -1$:}
\begin{itemize}
\item المجموع: $2 + (-3) \le x + y \le 5 + (-1) \implies -1 \le x + y \le 4$. \leavevmode\radarnuqta{0.5}
\item الفرق: $x - y = x + (-y)$. بما أن $1 \le -y \le 3$، فإن:
$2 + 1 \le x - y \le 5 + 3 \implies 3 \le x - y \le 8$. \leavevmode\radarnuqta{0.5}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "1as-t2-ikhtibar-adab",
        "n": 13,
        "points": "05",
        "title": "استخراج معلومات من جدول إحصائي ومخطط أعمدة ومقارنة الفئات",
        "fig": false,
        "kind": "",
        "chapters": ["المنطق ونظرية المجموعات"],
        "tex": r"""أُجري مسح إحصائي على عينة من 200 عائلة حول عدد الحواسيب الموجودة بالمنزل، وجُمعت النتائج في الجدول الآتي:
\begin{center}
\begin{tabular}{|c|c|c|c|c|}
\hline
عدد الحواسيب & $0$ & $1$ & $2$ & $3$ \\
\hline
التكرار (عدد العائلات) & $30$ & $80$ & $60$ & $30$ \\
\hline
التكرار النسبي (\%) & \dots & \dots & \dots & \dots \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item احسب النسبة المئوية (التكرار النسبي) لكل فئة وأكمل الجدول. \nuqta{1.5}
\item احسب المتوسط الحسابي لعدد الحواسيب لكل عائلة. \nuqta{1.5}
\item ما هو المنوال وما هو وسيط هذه السلسلة؟ \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. إكمال التكرار النسبي ($\frac{n_i}{N} \times 100$):}
المجموع الكلي $N = 200$.
\begin{itemize}
\item 0 حاسوب: $\dfrac{30}{200} \times 100 = 15\%$.
\item 1 حاسوب: $\dfrac{80}{200} \times 100 = 40\%$.
\item 2 حاسوب: $\dfrac{60}{200} \times 100 = 30\%$.
\item 3 حواسيب: $\dfrac{30}{200} \times 100 = 15\%$.
\end{itemize}
المجموع: $15 + 40 + 30 + 15 = 100\%$. \leavevmode\radarnuqta{1.5}

\khatwa{2. المتوسط الحسابي $\bar{x}$:}
\[
\bar{x} = \frac{(0 \times 30) + (1 \times 80) + (2 \times 60) + (3 \times 30)}{200} = \frac{0 + 80 + 120 + 90}{200} = \frac{290}{200} = 1.45\text{ حاسوب/عائلة} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. المنوال والوسيط:}
\begin{itemize}
\item \textbf{المنوال:} هو القيمة ذات أكبر تكرار (80)، إذن المنوال هو \textbf{1 حاسوب}. \leavevmode\radarnuqta{1.0}
\item \textbf{الوسيط:} رتبة الوسيط هي $\dfrac{200}{2} = 100$. التكرار المجمع الصاعد يصل إلى 30 عند القيمة 0، وإلى 110 عند القيمة 1.
بما أن الرتبة 100 تقع ضمن الفئة 1، فإن الوسيط هو $Me = 1$. \leavevmode\radarnuqta{1.0}
\end{itemize}
\end{solution}"""
    },

    # ---------------- 3. 1as-serie-ihsa-wasfi (#6 to #9 = 4 exos - Descriptive Stats) ----------------
    {
        "doc": "1as-serie-ihsa-wasfi",
        "n": 6,
        "points": "05",
        "title": "السلاسل الإحصائية المجمعة في فئات وحساب الوسط الحسابي المتوازن",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء الوصفي"],
        "tex": r"""يمثل الجدول الآتي علامات 40 تلميذاً في الفرض المحروس الأول لمادة الرياضيات:
\begin{center}
\begin{tabular}{|c|c|c|c|c|}
\hline
الفئات & $[0; 5[$ & $[5; 10[$ & $[10; 15[$ & $[15; 20]$ \\
\hline
التكرار & $4$ & $12$ & $16$ & $8$ \\
\hline
مراكز الفئات ($c_i$) & \dots & \dots & \dots & \dots \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item احسب مراكز الفئات وأكمل الجدول. \nuqta{1}
\item احسب الوسط الحسابي المتوازن $\bar{x}$ لهذه السلسلة. \nuqta{2}
\item ما هي الفئة المنوالية؟ \nuqta{1}
\item ما هي النسبة المئوية للتلاميذ الذين تحصلوا على علامة أكبر من أو تساوي 10؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. مراكز الفئات $c_i = \dfrac{a + b}{2}$:}
\begin{itemize}
\item $[0; 5[$: $c_1 = 2.5$.
\item $[5; 10[$: $c_2 = 7.5$.
\item $[10; 15[$: $c_3 = 12.5$.
\item $[15; 20]$: $c_4 = 17.5$.
\end{itemize} \leavevmode\radarnuqta{1.0}

\khatwa{2. الوسط الحسابي المتوازن:}
\[
\bar{x} = \frac{(2.5 \times 4) + (7.5 \times 12) + (12.5 \times 16) + (17.5 \times 8)}{40} = \frac{10 + 90 + 200 + 140}{40} = \frac{440}{40} = 11 \leavevmode\radarnuqta{2.0}
\]
المعدل الحسابي للفصل هو $11/20$.

\khatwa{3. الفئة المنوالية:}
الفئة ذات أكبر تكرار (16) هي $[10; 15[$. \leavevmode\radarnuqta{1.0}

\khatwa{4. نسبة التلاميذ الحاصلين على $\ge 10$:}
عدد التلاميذ: $16 + 8 = 24$ تلميذاً.
النسبة المئوية:
\[
P = \frac{24}{40} \times 100 = 60\% \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-serie-ihsa-wasfi",
        "n": 7,
        "points": "05",
        "title": "التكرارات المجمعة الصاعدة والنازلة والتعيين البياني للوسيط",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء الوصفي"],
        "tex": r"""إليك التوزيع التكراري لأعمار 50 عاملاً في مؤسسة:
\begin{center}
\begin{tabular}{|c|c|c|c|c|}
\hline
فئات الأعمار & $[20; 30[$ & $[30; 40[$ & $[40; 50[$ & $[50; 60]$ \\
\hline
التكرار & $10$ & $18$ & $14$ & $8$ \\
\hline
التكرار المجمع الصاعد & \dots & \dots & \dots & \dots \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item أكمل جدول التكرار المجمع الصاعد. \nuqta{1.5}
\item حدّد الفئة الوسيطية لعمر العمال. \nuqta{1.5}
\item أوجد قيمة تقريبية للوسيط $Me$ بالاستيفاء الخطي. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. التكرار المجمع الصاعد (ECC):}
\begin{itemize}
\item فئة $[20; 30[$: 10.
\item فئة $[30; 40[$: $10 + 18 = 28$.
\item فئة $[40; 50[$: $28 + 14 = 42$.
\item فئة $[50; 60]$: $42 + 8 = 50$.
\end{itemize} \leavevmode\radarnuqta{1.5}

\khatwa{2. الفئة الوسيطية:}
نصف المجموع الكلي هو $\dfrac{50}{2} = 25$.
الرتبة 25 تقع بين 10 و 28، إذن الفئة الوسيطية هي $[30; 40[$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حساب الوسيط بالاستيفاء الخطي:}
\[
\frac{Me - 30}{40 - 30} = \frac{25 - 10}{28 - 10} \implies \frac{Me - 30}{10} = \frac{15}{18} = \frac{5}{6}
\]
\[
Me - 30 = \frac{50}{6} \approx 8.33 \implies Me \approx 38.33\text{ سنة} \leavevmode\radarnuqta{2.0}
\]
وسيط أعمار العمال هو حوالي 38 سنة و 4 أشهر.
\end{solution}"""
    },
    {
        "doc": "1as-serie-ihsa-wasfi",
        "n": 8,
        "points": "05",
        "title": "حساب التباين والانحراف المعياري ومقارنة تجانس فوجين تربويين",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء الوصفي"],
        "tex": r"""في امتحان استدراكي، تحصل فوجان من التلاميذ على نفس المعدل الحسابي $\bar{x} = 10$.
كان الانحراف المعياري للفوج الأول هو $\sigma_1 = 1.8$، بينما الانحراف المعياري للفوج الثاني هو $\sigma_2 = 4.2$.
\begin{enumerate}
\item ما هو التباين $V_1$ للفوج الأول، والتباين $V_2$ للفوج الثاني؟ \nuqta{1.5}
\item ما هي الدلالة الإحصائية للانحراف المعياري؟ \nuqta{1.5}
\item أي الفوجين أكثر تجانساً وتقارباً في المستويات؟ برّر إجابتك. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب التباين $V = \sigma^2$:}
\begin{itemize}
\item الفوج الأول: $V_1 = \sigma_1^2 = 1.8^2 = 3.24$. \leavevmode\radarnuqta{0.75}
\item الفوج الثاني: $V_2 = \sigma_2^2 = 4.2^2 = 17.64$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{2. الدلالة الإحصائية للانحراف المعياري:}
الانحراف المعياري يقيس درجة تشتت وتباعد قيم السلسلة الإحصائية حول وسطها الحسابي. كلما كان أصغر دلّ على قرب العلامات من المعدل، وكلما كان أكبر دلّ على تشتت العلامات وتباعدها. \leavevmode\radarnuqta{1.5}

\khatwa{3. المقارنة والتجانس:}
بما أن $\sigma_1 = 1.8 < \sigma_2 = 4.2$، فإن \textbf{الفوج الأول أكثر تجانساً} من الفوج الثاني، وعلامات تلاميذه متقاربة جداً حول المعدل 10، بينما الفوج الثاني مشتت يضم علامات ضعيفة جداً وعلامات ممتازة في آن واحد. \leavevmode\radarnuqta{2.0}
\end{solution}"""
    },
    {
        "doc": "1as-serie-ihsa-wasfi",
        "n": 9,
        "points": "05",
        "title": "الربيعيات $Q_1$ و $Q_3$ والمدى الربيعي ومخطط الصندوق ذو العارضتين",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء الوصفي"],
        "tex": r"""إليك علامات 11 تلميذاً مرتبة تصاعدياً:
$4, \quad 6, \quad 7, \quad 9, \quad 10, \quad 11, \quad 12, \quad 14, \quad 15, \quad 17, \quad 19$.
\begin{enumerate}
\item عيّن القيمة الصغرى، القيمة الكبرى، والمدى $E$ لهذه السلسلة. \nuqta{1}
\item عيّن الوسيط $Me$. \nuqta{1}
\item عيّن الربيعي الأول $Q_1$ والربيعي الثالث $Q_3$. \nuqta{1.5}
\item احسب المدى الربيعي $IQR = Q_3 - Q_1$، واشرح كيفية رسم مخطط الصندوق. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. القيم القصوى والمدى:}
القيمة الصغرى: $x_{\min} = 4$. القيمة الكبرى: $x_{\max} = 19$.
المدى: $E = 19 - 4 = 15$. \leavevmode\radarnuqta{1.0}

\khatwa{2. الوسيط $Me$:}
عدد القيم فردي $N = 11$. رتبة الوسيط: $\dfrac{11 + 1}{2} = 6$.
القيمة السادسة هي: $Me = 11$. \leavevmode\radarnuqta{1.0}

\khatwa{3. الربيعيان $Q_1$ و $Q_3$:}
\begin{itemize}
\item رتبة $Q_1$: $\dfrac{11}{4} = 2.75 \implies$ نأخذ القيمة الثالثة: $Q_1 = 7$. \leavevmode\radarnuqta{0.75}
\item رتبة $Q_3$: $\dfrac{3 \times 11}{4} = 8.25 \implies$ نأخذ القيمة التاسعة: $Q_3 = 15$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{4. المدى الربيعي ومخطط الصندوق:}
المدى الربيعي:
\[
IQR = Q_3 - Q_1 = 15 - 7 = 8 \leavevmode\radarnuqta{0.75}
\]
\textbf{مخطط الصندوق (Boîte à moustaches):} يُرسم على محور مدرج مستطيل تمتد قاعدتاه من $Q_1 = 7$ إلى $Q_3 = 15$، ويُوضع خط عمودي داخل المستطيل عند الوسيط $Me = 11$. وتخرج عارضتان (شنبان) من طرفي المستطيل: الأولى تصل إلى $x_{\min} = 4$ والثانية تصل إلى $x_{\max} = 19$. \leavevmode\radarnuqta{0.75}
\end{solution}"""
    },

    # ---------------- 4. 1as-serie-dawal-marjiya (#7 to #18 = 12 exos - Scientific) ----------------
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 7,
        "points": "05",
        "title": "دالة المربع — دراسة التغيرات، المقارنة والشفعية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""لتكن $f$ دالة المربع المعرفة على $\R$ بـ: $f(x) = x^2$.
\begin{enumerate}
\item أثبت أن الدالة $f$ زوجية، وأعطِ التفسير الهندسي لذلك. \nuqta{1}
\item برهن أن $f$ متناقصة تماماً على $]-\infty; 0]$ ومتزايدة تماماً على $[0; +\infty[$. \nuqta{2}
\item رتّب تصاعدياً مع التعليل الأعداد الآتية: $(-3.14)^2$، $(-3.2)^2$، و $(\pi)^2$. \nuqta{1}
\item حل في $\R$ المتراجحة: $x^2 \le 9$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات أن دالة المربع زوجية:}
لكل $x \in \R$، لدينا $-x \in \R$ و:
\[
f(-x) = (-x)^2 = x^2 = f(x) \leavevmode\radarnuqta{0.5}
\]
الدالة $f$ زوجية. \textbf{التفسير الهندسي:} منحناها البياني (القطع المكافئ) متناظر بالنسبة إلى حامل محور التراتيب. \leavevmode\radarnuqta{0.5}

\khatwa{2. دراسة اتجاه التغير:}
ليكن $a$ و $b$ عددين من $[0; +\infty[$ بحيث $a < b$.
بما أن $a \ge 0$ و $b > 0$، فإن $a + b > 0$.
نحسب الفرق: $f(b) - f(a) = b^2 - a^2 = (b - a)(b + a)$.
بما أن $b - a > 0$ و $b + a > 0$، فإن $f(b) - f(a) > 0 \implies f(a) < f(b)$.
إذن $f$ متزايدة تماماً على $[0; +\infty[$.
وبالمثل (أو بالتناظر الزوجي)، $f$ متناقصة تماماً على $]-\infty; 0]$. \leavevmode\radarnuqta{2.0}

\khatwa{3. ترتيب الأعداد:}
لدينا $-3.2 < -3.14159 \dots < -3.14 < 0$.
بما أن دالة المربع متناقصة تماماً على الأعداد السالبة، فإنها تعكس الترتيب:
$(-3.14)^2 < (-\pi)^2 = \pi^2 < (-3.2)^2$. \leavevmode\radarnuqta{1.0}

\khatwa{4. حل المتراجحة $x^2 \le 9$:}
$x^2 \le 9 \iff |x| \le \sqrt{9} \iff |x| \le 3 \iff -3 \le x \le 3$.
مجموعة الحلول هي المجال المغلق: $S = [-3; 3]$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 8,
        "points": "05",
        "title": "دالة المقلوب — مجموعة التعريف، الشفعية، واتجاه التغير",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""لتكن $g$ دالة المقلوب المعرفة بـ: $g(x) = \dfrac{1}{x}$.
\begin{enumerate}
\item عيّن مجموعة تعريف الدالة $g$. \nuqta{0.5}
\item بيّن أن الدالة $g$ فردية، وماذا تستنتج بيانياً؟ \nuqta{1}
\item برهن أن $g$ متناقصة تماماً على المجال $]0; +\infty[$. \nuqta{1.5}
\item حل في $\R^*$ المعادلة والمتراجحة الآتيتين:
\begin{enumerate}
\item $\dfrac{1}{x} = 4$. \nuqta{1}
\item $\dfrac{1}{x} > 2$. \nuqta{1}
\end{enumerate}
\end{enumerate}
\begin{solution}
\khatwa{1. مجموعة التعريف:}
الكسر معرّف عندما يكون المقام غير معدوم: $D_g = \R^* = ]-\infty; 0[ \cup ]0; +\infty[$. \leavevmode\radarnuqta{0.5}

\khatwa{2. الشفعية والتفسير الهندسي:}
لكل $x \in \R^*$، لدينا $-x \in \R^*$ و:
\[
g(-x) = \frac{1}{-x} = -\frac{1}{x} = -g(x) \leavevmode\radarnuqta{0.5}
\]
الدالة فردية. \textbf{التفسير الهندسي:} منحناها البياني (القطع الزائد) متناظر بالنسبة إلى مبدأ المعلم $O$. \leavevmode\radarnuqta{0.5}

\khatwa{3. برهان اتجاه التغير على $]0; +\infty[$:}
ليكن $0 < a < b$. نحسب الفرق:
\[
g(b) - g(a) = \frac{1}{b} - \frac{1}{a} = \frac{a - b}{ab}
\]
بما أن $a < b \implies a - b < 0$ و $ab > 0$، فإن الكسر سالب: $g(b) - g(a) < 0 \implies g(a) > g(b)$.
إذن $g$ متناقصة تماماً على $]0; +\infty[$. \leavevmode\radarnuqta{1.5}

\khatwa{4. حل المعادلة والمتراجحة:}
\begin{enumerate}
\item $\dfrac{1}{x} = 4 \implies x = \dfrac{1}{4} = 0.25$. الحل هو $S = \{0.25\}$. \leavevmode\radarnuqta{1.0}
\item $\dfrac{1}{x} > 2 \iff \dfrac{1}{x} - 2 > 0 \iff \dfrac{1 - 2x}{x} > 0$.
البسط ينعدم عند $x = 0.5$، والمقام ينعدم عند $x = 0$.
الجداء $(1-2x)x > 0$ بين الجذرين $0$ و $0.5$:
$S = \left]0; \dfrac{1}{2}\right[$. \leavevmode\radarnuqta{1.0}
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 9,
        "points": "05",
        "title": "دالة الجذر التربيعي — الخواص ومقارنة المراتب $x$ و $x^2$ و $\sqrt{x}$",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""لتكن $h$ دالة الجذر التربيعي المعرفة على $[0; +\infty[$ بـ: $h(x) = \sqrt{x}$.
\begin{enumerate}
\item برهن باستعمال المرافق أن $h$ متزايدة تماماً على المجال $[0; +\infty[$. \nuqta{2}
\item رتّب تصاعدياً الأعداد الآتية دون حاسبة: $\sqrt{2.5}$، $\sqrt{3}$، و $1.5$. \nuqta{1}
\item قارن بين $x$ و $x^2$ و $\sqrt{x}$ في الحالتين:
\begin{enumerate}
\item لما $x \in ]0; 1[$. \nuqta{1}
\item لما $x \in ]1; +\infty[$. \nuqta{1}
\end{enumerate}
\end{enumerate}
\begin{solution}
\khatwa{1. برهان التزايد التام باستخدام المرافق:}
ليكن $0 \le a < b$. نحسب الفرق بالضرب في المرافق:
\[
h(b) - h(a) = \sqrt{b} - \sqrt{a} = \frac{(\sqrt{b} - \sqrt{a})(\sqrt{b} + \sqrt{a})}{\sqrt{b} + \sqrt{a}} = \frac{b - a}{\sqrt{b} + \sqrt{a}} \leavevmode\radarnuqta{1.0}
\]
بما أن $a < b \implies b - a > 0$ والمقام $\sqrt{b} + \sqrt{a} > 0$، فإن الفرق موجب تماماً: $h(b) - h(a) > 0 \implies h(a) < h(b)$.
إذن الدالة $h$ متزايدة تماماً على $[0; +\infty[$. \leavevmode\radarnuqta{1.0}

\khatwa{2. ترتيب الأعداد:}
نلاحظ أن $1.5 = \sqrt{1.5^2} = \sqrt{2.25}$.
بما أن $2.25 < 2.5 < 3$، وبما أن دالة الجذر التربيعي متزايدة تماماً:
\[
\sqrt{2.25} < \sqrt{2.5} < \sqrt{3} \implies 1.5 < \sqrt{2.5} < \sqrt{3} \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. مقارنة المراتب الشهيرة:}
\begin{enumerate}
\item إذا كان $x \in ]0; 1[$: نأخذ مثلاً $x = 0.25 \implies x^2 = 0.0625$ و $\sqrt{x} = 0.5$.
الترتيب هو: $x^2 < x < \sqrt{x}$. \leavevmode\radarnuqta{1.0}
\item إذا كان $x \in ]1; +\infty[$: نأخذ مثلاً $x = 4 \implies \sqrt{x} = 2$ و $x^2 = 16$.
الترتيب هو: $\sqrt{x} < x < x^2$. \leavevmode\radarnuqta{1.0}
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 10,
        "points": "05",
        "title": "دالة القيمة المطلقة — التفكيك إلى عبارتين وجدول التغيرات والرسم",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""نعتبر الدالة $k$ المعرفة على $\R$ بـ: $k(x) = |x - 2| + 1$.
\begin{enumerate}
\item اكتب عبارة $k(x)$ دون رمز القيمة المطلقة حسب مجالات $x$. \nuqta{1.5}
\item شكّل جدول تغيرات الدالة $k$ على $\R$. \nuqta{1.5}
\item ما هي القيمة الحدية الصغرى للدالة $k$ وعلى أي قيمة لـ $x$ تبلغها؟ \nuqta{1}
\item كيف يُستنتج منحنى $k$ انطلاقاً من منحنى الدالة المرجعية $y = |x|$؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. كتابة $k(x)$ دون رمز القيمة المطلقة:}
ندرس إشارة $x - 2$: ينعدم عند $x = 2$.
\begin{itemize}
\item إذا كان $x \ge 2$: $|x - 2| = x - 2 \implies k(x) = (x - 2) + 1 = x - 1$. \leavevmode\radarnuqta{0.75}
\item إذا كان $x < 2$: $|x - 2| = -(x - 2) = -x + 2 \implies k(x) = (-x + 2) + 1 = -x + 3$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{2. جدول التغيرات:}
الدالة عبارة عن نصف مستقيم ميله $-1$ (متناقصة) على $]-\infty; 2]$، ونصف مستقيم ميله $1$ (متزايدة) على $[2; +\infty[$:
\begin{center}
\begin{tabular}{|c|ccccc|}
\hline
$x$ & $-\infty$ & & $2$ & & $+\infty$ \\
\hline
$k(x)$ & $+\infty$ & $\searrow$ & $1$ & $\nearrow$ & $+\infty$ \\
\hline
\end{tabular}
\end{center} \leavevmode\radarnuqta{1.5}

\khatwa{3. القيمة الحدية الصغرى:}
تبلغ الدالة $k$ قيمتها الحدية الصغرى المطلقة وهي $1$ عند النقطة ذات الفاصلة $x = 2$. \leavevmode\radarnuqta{1.0}

\khatwa{4. الاستنتاج البياني بالانسحاب:}
منحنى الدالة $k$ يُستنتج من منحنى دالة القيمة المطلقة $y = |x|$ بواسطة انسحاب شعاعه:
\[
\vec{v} = 2\vec{i} + 1\vec{j} \quad (\vec{v}(2; 1)) \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 11,
        "points": "05",
        "title": "القطع المكافئ واستنتاج المنحنيات بالانسحاب $f(x) = (x - a)^2 + b$",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = x^2 - 6x + 5$.
\begin{enumerate}
\item بيّن أن الشكل النموذجي للدالة $f$ هو: $f(x) = (x - 3)^2 - 4$. \nuqta{1.5}
\item اشرح كيف يُستنتج منحنى $(C_f)$ انطلاقاً من منحنى دالة المربع $y = x^2$. \nuqta{1}
\item عيّن إحداثيتي ذروة القطع المكافئ ومعادلة محور تناظره. \nuqta{1.5}
\item أوجد إحداثيات نقط تقاطع $(C_f)$ مع حاملي محوري الإحداثيات. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الشكل النموذجي:}
\[
x^2 - 6x = x^2 - 2(3)x = (x - 3)^2 - 3^2 = (x - 3)^2 - 9
\]
إذن:
\[
f(x) = (x - 3)^2 - 9 + 5 = (x - 3)^2 - 4 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. الاستنتاج بالانسحاب:}
منحنى $(C_f)$ هو صورة منحنى دالة المربع بواسطة انسحاب شعاعه $\vec{V}(3; -4)$. \leavevmode\radarnuqta{1.0}

\khatwa{3. الذروة ومحور التناظر:}
\begin{itemize}
\item ذروة القطع المكافئ هي النقطة $S(3; -4)$. \leavevmode\radarnuqta{0.75}
\item محور التناظر هو المستقيم ذو المعادلة $x = 3$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{4. نقط التقاطع مع المحاور:}
\begin{itemize}
\item مع محور التراتيب ($x = 0$): $f(0) = 5 \implies (0, 5)$. \leavevmode\radarnuqta{0.5}
\item مع محور الفواصل ($f(x) = 0$): $(x - 3)^2 - 4 = 0 \implies (x - 3 - 2)(x - 3 + 2) = 0 \implies (x - 5)(x - 1) = 0$.
يقطع في النقطتين $(1, 0)$ و $(5, 0)$. \leavevmode\radarnuqta{0.5}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 12,
        "points": "05",
        "title": "الدالة التناظرية واستنتاجها بالانسحاب البياني لدالة المقلوب",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""نعتبر الدالة $g$ المعرفة على $\R \setminus \{1\}$ بـ: $g(x) = \dfrac{2x - 1}{x - 1}$.
\begin{enumerate}
\item عيّن العددين الحقيقيين $a$ و $b$ بحيث يكون لكل $x \ne 1$: $g(x) = a + \dfrac{b}{x - 1}$. \nuqta{1.5}
\item استنتج اتجاه تغير الدالة $g$ على كل من المجالين $]-\infty; 1[$ و $]1; +\infty[$. \nuqta{1.5}
\item عيّن شعاع الانسحاب الذي يسمح برسم $(C_g)$ انطلاقاً من منحنى الدالة $y = \dfrac{1}{x}$. \nuqta{1}
\item حدّد إحداثيتي مركز تناظر المنحنى $(C_g)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إيجاد $a$ و $b$ بالقسمة أو المطابقة:}
\[
g(x) = \frac{2(x - 1) + 1}{x - 1} = \frac{2(x - 1)}{x - 1} + \frac{1}{x - 1} = 2 + \frac{1}{x - 1} \leavevmode\radarnuqta{1.5}
\]
إذن: $a = 2$ و $b = 1$.

\khatwa{2. اتجاه التغير:}
بما أن $b = 1 > 0$، فإن الدالة $g$ لها نفس اتجاه تغير دالة المقلوب:
الدالة $g$ متناقصة تماماً على $]-\infty; 1[$ ومتناقصة تماماً على $]1; +\infty[$. \leavevmode\radarnuqta{1.5}

\khatwa{3. شعاع الانسحاب:}
منحنى $(C_g)$ يُستنتج من منحنى دالة المقلوب $y = \dfrac{1}{x}$ بانسحاب شعاعه:
\[
\vec{u} = 1\vec{i} + 2\vec{j} \quad (\vec{u}(1; 2)) \leavevmode\radarnuqta{1.0}
\]

\khatwa{4. مركز التناظر:}
مركز تناظر دالة المقلوب هو $O(0, 0)$، وصورته بالانسحاب هي النقطة $\Omega(1; 2)$.
إذن $\Omega(1; 2)$ هو مركز تناظر المنحنى $(C_g)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 13,
        "points": "05",
        "title": "دراسة اتجاه تغير مركب دالتين $f = u + k$ و $f = \lambda u$",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""نعتبر الدالتين $f_1$ و $f_2$ المعرفتين على $[0; +\infty[$ بـ:
$f_1(x) = -3\sqrt{x}$ و $f_2(x) = \sqrt{x} + 4$.
\begin{enumerate}
\item اذكر اتجاه تغير الدالة المرجعية $u(x) = \sqrt{x}$. \nuqta{0.5}
\item استنتج اتجاه تغير الدالة $f_1$ على $[0; +\infty[$ مع ذكر المبرهنة المعتمدة. \nuqta{1.5}
\item استنتج اتجاه تغير الدالة $f_2$ على $[0; +\infty[$. \nuqta{1.5}
\item اذكر اتجاه تغير الدالة $g(x) = -3\sqrt{x} + 4$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. اتجاه تغير الدالة المرجعية:}
الدالة $u(x) = \sqrt{x}$ متزايدة تماماً على المجال $[0; +\infty[$. \leavevmode\radarnuqta{0.5}

\khatwa{2. اتجاه تغير $f_1 = -3u$:}
\tadhkir{إذا كانت $u$ متزايدة تماماً و $\lambda < 0$، فإن الدالة $\lambda u$ تكون متناقصة تماماً.}
بما أن $\lambda = -3 < 0$ و $u$ متزايدة تماماً، فإن $f_1$ متناقصة تماماً على $[0; +\infty[$. \leavevmode\radarnuqta{1.5}

\khatwa{3. اتجاه تغير $f_2 = u + 4$:}
\tadhkir{إضافة ثابت $k$ لا يغير اتجاه تغير الدالة: للدالتين $u$ و $u + k$ نفس اتجاه التغير.}
إذن $f_2$ متزايدة تماماً على $[0; +\infty[$. \leavevmode\radarnuqta{1.5}

\khatwa{4. اتجاه تغير $g = f_1 + 4$:}
بما أن $g$ ناتجة عن إضافة الثابت 4 للدالة المتناقصة تماماً $f_1$، فإن $g$ متناقصة تماماً على $[0; +\infty[$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 14,
        "points": "05",
        "title": "حل معادلات ومتراجحات تتضمن القيمة المطلقة بيانياً وجبرياً",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""\begin{enumerate}
\item حل في $\R$ جبرياً المعادلات والمتراجحات الآتية:
\begin{enumerate}
\item $|2x - 3| = 7$. \nuqta{1.5}
\item $|x + 4| = |x - 2|$. \nuqta{1.5}
\item $|3x - 1| \le 5$. \nuqta{1}
\end{enumerate}
\item أعطِ التفسير الهندسي لحل المعادلة $|x + 4| = |x - 2|$ باستعمال المسافة بين نقطتين. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الحل الجبري:}
\begin{enumerate}
\item $|2x - 3| = 7 \implies 2x - 3 = 7$ أو $2x - 3 = -7$.
\begin{itemize}
\item $2x = 10 \implies x = 5$.
\item $2x = -4 \implies x = -2$.
\end{itemize}
إذن: $S = \{-2, 5\}$. \leavevmode\radarnuqta{1.5}
\item $|x - (-4)| = |x - 2| \implies x + 4 = x - 2$ (مستحيل) أو $x + 4 = -(x - 2)$.
$x + 4 = -x + 2 \implies 2x = -2 \implies x = -1$.
إذن: $S = \{-1\}$. \leavevmode\radarnuqta{1.5}
\item $|3x - 1| \le 5 \iff -5 \le 3x - 1 \le 5 \iff -4 \le 3x \le 6 \iff -\dfrac{4}{3} \le x \le 2$.
إذن: $S = \left[-\dfrac{4}{3}; 2\right]$. \leavevmode\radarnuqta{1.0}
\end{enumerate}

\khatwa{2. التفسير الهندسي:}
$|x - (-4)| = d(M, A)$ حيث $A(-4)$، و $|x - 2| = d(M, B)$ حيث $B(2)$.
المعادلة تعني $MA = MB$، أي أن $M$ متساوية المسافة عن النقطتين $A$ و $B$، وعليه $M$ هي منتصف القطعة $[AB]$:
\[
x_M = \frac{-4 + 2}{2} = -1 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 15,
        "points": "05",
        "title": "التقاطع بين قطع مكافئ ومستقيم ودراسة الوضع النسبي",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""نعتبر الدالة $f(x) = x^2 - 2x - 3$ والمستقيم $(D)$ ذو المعادلة: $y = x + 1$.
\begin{enumerate}
\item أوجد جبرياً إحداثيات نقط تقاطع المنحنى $(C_f)$ مع المستقيم $(D)$. \nuqta{2}
\item ادرس إشارة العبارة: $f(x) - (x + 1)$. \nuqta{1.5}
\item استنتج الوضع النسبي للمنحنى $(C_f)$ بالنسبة للمستقيم $(D)$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إيجاد نقط التقاطع:}
نحل المعادلة $f(x) = y \implies x^2 - 2x - 3 = x + 1$:
\[
x^2 - 3x - 4 = 0 \implies (x - 4)(x + 1) = 0 \leavevmode\radarnuqta{1.0}
\]
إذن $x = 4$ أو $x = -1$.
نعوض في معادلة المستقيم:
\begin{itemize}
\item $x = 4 \implies y = 4 + 1 = 5 \implies A(4; 5)$.
\item $x = -1 \implies y = -1 + 1 = 0 \implies B(-1; 0)$.
\end{itemize}
نقطتا التقاطع هما $A(4; 5)$ و $B(-1; 0)$. \leavevmode\radarnuqta{1.0}

\khatwa{2. دراسة إشارة الفرق:}
$f(x) - (x + 1) = x^2 - 3x - 4 = (x - 4)(x + 1)$.
الجذران هما $-1$ و $4$، ومعامل $x^2$ موجب ($1 > 0$):
\begin{center}
\begin{tabular}{|c|ccccccc|}
\hline
$x$ & $-\infty$ & & $-1$ & & $4$ & & $+\infty$ \\
\hline
إشارة الفرق & & $+$ & $0$ & $-$ & $0$ & $+$ & \\
\hline
\end{tabular}
\end{center} \leavevmode\radarnuqta{1.5}

\khatwa{3. الوضع النسبي:}
\begin{itemize}
\item على $]-\infty; -1[ \cup ]4; +\infty[$: الفرق موجب، إذن $(C_f)$ يقع \textbf{فوق} $(D)$.
\item على $]-1; 4[$: الفرق سالب، إذن $(C_f)$ يقع \textbf{تحت} $(D)$.
\item عند $x = -1$ و $x = 4$: المنحنى $(C_f)$ \textbf{يقطع} المستقيم $(D)$ في النقطتين $B$ و $A$.
\end{itemize} \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 16,
        "points": "05",
        "title": "حساب مساحة مستطيل محاط ومسألة أمثلية من الدرجة الثانية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""يريد فلاح تسييج قطعة أرض مستطيلة الشكل محيطها الإجمالي $80\text{ m}$.
نرمز بـ $x$ لطول أحد أضلاع المستطيل (حيث $0 < x < 40$).
\begin{enumerate}
\item عبّر عن طول الضلع الآخر بدلالة $x$. \nuqta{1}
\item بيّن أن مساحة المستطيل تُعطى بالدالة: $S(x) = -x^2 + 40x$. \nuqta{1}
\item اكتب العبارة $S(x)$ على الشكل النموذجي: $S(x) = -(x - 20)^2 + 400$. \nuqta{1.5}
\item استنتج أبعاد المستطيل التي تجعل مساحته أكبر ما يمكن، وما هي هذه المساحة العظمى؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. طول الضلع الآخر:}
نصف المحيط هو الطول + العرض $= \dfrac{80}{2} = 40\text{ m}$.
إذن طول الضلع الآخر هو: $40 - x$. \leavevmode\radarnuqta{1.0}

\khatwa{2. مساحة المستطيل:}
\[
S(x) = x(40 - x) = 40x - x^2 = -x^2 + 40x \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. الشكل النموذجي:}
\[
-x^2 + 40x = -(x^2 - 40x) = -[(x - 20)^2 - 400] = -(x - 20)^2 + 400 \leavevmode\radarnuqta{1.5}
\]

\khatwa{4. الأبعاد والمساحة العظمى:}
بما أن المربع $(x - 20)^2 \ge 0$ دائماً، فإن $-(x - 20)^2 \le 0$.
وبالتالي:
\[
S(x) = 400 - (x - 20)^2 \le 400
\]
وتبلغ المساحة قيمتها العظمى $400\text{ m}^2$ عندما ينعدم المربع:
\[
x - 20 = 0 \implies x = 20\text{ m}
\]
الضلع الآخر: $40 - 20 = 20\text{ m}$.
\textbf{النتيجة:} تكون المساحة عظمى عندما يكون المستطيل \textbf{مربعاً} طول ضلعه $20\text{ m}$، ومساحته العظمى هي $400\text{ m}^2$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 17,
        "points": "05",
        "title": "دراسة دالة القيمة المطلقة لثلاثي حدود $f(x) = |x^2 - 4|$",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = |x^2 - 4|$.
\begin{enumerate}
\item بيّن أن الدالة $f$ زوجية. \nuqta{1}
\item اكتب $f(x)$ دون رمز القيمة المطلقة حسب مجالات $x$. \nuqta{1.5}
\item ارسم شكلاً تقريبياً للمنحنى $(C_f)$ موضحاً الجزء المنعكس بالنسبة لمحور الفواصل. \nuqta{1.5}
\item ناقش بيانياً حسب قيم الوسيط الحقيقي $m$ عدد حلول المعادلة: $f(x) = m$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات أن $f$ زوجية:}
لكل $x \in \R$: $f(-x) = |(-x)^2 - 4| = |x^2 - 4| = f(x)$. الدالة زوجية. \leavevmode\radarnuqta{1.0}

\khatwa{2. كتابة $f(x)$ دون رمز القيمة المطلقة:}
إشارة $x^2 - 4$: تنعدم عند $-2$ و $2$.
\begin{itemize}
\item على $]-\infty; -2] \cup [2; +\infty[$: $x^2 - 4 \ge 0 \implies f(x) = x^2 - 4$. \leavevmode\radarnuqta{0.75}
\item على $[-2; 2]$: $x^2 - 4 \le 0 \implies f(x) = -(x^2 - 4) = 4 - x^2$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{3. رسم المنحنى:}
منحنى دالة $y = x^2 - 4$ يقع تحت محور الفواصل على $[-2; 2]$ حيث الذروة عند $(0, -4)$.
تطبيق القيمة المطلقة يعكس الجزء الواقع تحت محور الفواصل بالتناظر المحوري بالنسبة لمحور الفواصل ليصبح فوقه والذروة عند $(0, 4)$. \leavevmode\radarnuqta{1.5}

\khatwa{4. المناقشة البيانية لعدد حلول $f(x) = m$:}
عدد الحلول هو عدد نقط تقاطع $(C_f)$ مع المستقيم الأفقي $y = m$:
\begin{itemize}
\item إذا كان $m < 0$: لا توجد حلول ($0$ حل).
\item إذا كان $m = 0$: حلان هما $x = -2$ و $x = 2$.
\item إذا كان $0 < m < 4$: 4 حلول متمايزة.
\item إذا كان $m = 4$: 3 حلول (من بينها $x = 0$).
\item إذا كان $m > 4$: حلان متمايزان.
\end{itemize} \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-serie-dawal-marjiya",
        "n": 18,
        "points": "05",
        "title": "تركيب دالتين مرجعيتين وتعيين مجموعة التعريف واتجاه التغير",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال المرجعية"],
        "tex": r"""نعتبر الدالتين $u(x) = x - 3$ و $v(x) = x^2$.
لتكن الدالة $f = v \circ u$.
\begin{enumerate}
\item اكتب العبارة الجبرية للدالة $f(x)$ بدلالة $x$. \nuqta{1}
\item عيّن مجموعة تعريف الدالة $f$. \nuqta{1}
\item ادرس اتجاه تغير الدالة $f$ على المجالين $]-\infty; 3]$ و $[3; +\infty[$. \nuqta{2}
\item شكّل جدول تغيرات الدالة $f$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. العبارة الجبرية لمركب الدالتين:}
\[
f(x) = (v \circ u)(x) = v(u(x)) = v(x - 3) = (x - 3)^2 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. مجموعة التعريف:}
الدالتان $u$ و $v$ معرفتان على $\R$، إذن: $D_f = \R$. \leavevmode\radarnuqta{1.0}

\khatwa{3. اتجاه التغير:}
الدالة $u(x) = x - 3$ متزايدة تماماً على $\R$.
\begin{itemize}
\item على المجال $[3; +\infty[$: عندما $x \ge 3$ نجد $u(x) \ge 0$.
ودالة المربع $v$ متزايدة تماماً على $[0; +\infty[$.
بما أن $u$ و $v$ متزايدتان تماماً، فإن المركب $f = v \circ u$ متزايد تماماً على $[3; +\infty[$. \leavevmode\radarnuqta{1.0}
\item على المجال $]-\infty; 3]$: عندما $x \le 3$ نجد $u(x) \le 0$.
ودالة المربع $v$ متناقصة تماماً على $]-\infty; 0]$.
بما أن $u$ متزايدة و $v$ متناقصة، فإن المركب $f = v \circ u$ متناقص تماماً على $]-\infty; 3]$. \leavevmode\radarnuqta{1.0}
\end{itemize}

\khatwa{4. جدول التغيرات:}
\begin{center}
\begin{tabular}{|c|ccccc|}
\hline
$x$ & $-\infty$ & & $3$ & & $+\infty$ \\
\hline
$f(x)$ & $+\infty$ & $\searrow$ & $0$ & $\nearrow$ & $+\infty$ \\
\hline
\end{tabular}
\end{center} \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },

    # ---------------- 5. 1as-serie-hissab-mothallathat (#5 to #14 = 10 exos - Scientific) ----------------
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 6,
        "points": "04",
        "title": "التحويل بين الدرجات والراديان والقياس الرئيسي لزاوية موجهة",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""\begin{enumerate}
\item حوّل إلى الراديان أقياس الزوايا الآتية المعطاة بالدرجات: $30^\circ$، $45^\circ$، $120^\circ$، و $210^\circ$. \nuqta{1.5}
\item حوّل إلى الدرجات أقياس الزوايا الآتية: $\dfrac{\pi}{6}$، $\dfrac{3\pi}{4}$، و $\dfrac{5\pi}{3}$. \nuqta{1.5}
\item أوجد القياس الرئيسي للزوايا الموجهة الآتية المرفقة بـ:
$\alpha = \dfrac{25\pi}{4}$ و $\beta = -\dfrac{37\pi}{6}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. التحويل من الدرجات إلى الراديان ($\alpha_{\text{rad}} = \alpha^\circ \times \dfrac{\pi}{180}$):}
\begin{itemize}
\item $30^\circ = 30 \times \dfrac{\pi}{180} = \dfrac{\pi}{6}\text{ rad}$.
\item $45^\circ = 45 \times \dfrac{\pi}{180} = \dfrac{\pi}{4}\text{ rad}$.
\item $120^\circ = 120 \times \dfrac{\pi}{180} = \dfrac{2\pi}{3}\text{ rad}$.
\item $210^\circ = 210 \times \dfrac{\pi}{180} = \dfrac{7\pi}{6}\text{ rad}$.
\end{itemize} \leavevmode\radarnuqta{1.5}

\khatwa{2. التحويل من الراديان إلى الدرجات ($\alpha^\circ = \alpha_{\text{rad}} \times \dfrac{180}{\pi}$):}
\begin{itemize}
\item $\dfrac{\pi}{6} = 30^\circ$.
\item $\dfrac{3\pi}{4} = \dfrac{3 \times 180^\circ}{4} = 135^\circ$.
\item $\dfrac{5\pi}{3} = \dfrac{5 \times 180^\circ}{3} = 300^\circ$.
\end{itemize} \leavevmode\radarnuqta{1.5}

\khatwa{3. القياس الرئيسي (المحصور في المجال $]-\pi; \pi]$):}
\begin{itemize}
\item $\alpha = \dfrac{25\pi}{4} = \dfrac{24\pi + \pi}{4} = 6\pi + \dfrac{\pi}{4} = 3(2\pi) + \dfrac{\pi}{4}$.
القياس الرئيسي هو: $\theta_1 = \dfrac{\pi}{4}$. \leavevmode\radarnuqta{0.5}
\item $\beta = -\dfrac{37\pi}{6} = \dfrac{-36\pi - \pi}{6} = -6\pi - \dfrac{\pi}{6} = -3(2\pi) - \dfrac{\pi}{6}$.
القياس الرئيسي هو: $\theta_2 = -\dfrac{\pi}{6}$. \leavevmode\radarnuqta{0.5}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 7,
        "points": "04",
        "title": "تعليم نقط على الدائرة المثلثية وحساب قيم الجيب وجيب التمام",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""على الدائرة المثلثية الموجهة في الاتجاه المباشر:
\begin{enumerate}
\item علّم صور الأعداد الحقيقية الآتية:
$A\left(\dfrac{\pi}{3}\right)$، $B\left(\dfrac{2\pi}{3}\right)$، $C\left(-\dfrac{\pi}{4}\right)$، و $D\left(\dfrac{7\pi}{6}\right)$. \nuqta{2}
\item احسب القيمة المضبوطة لكل من: $\cos\left(\dfrac{2\pi}{3}\right)$ و $\sin\left(\dfrac{2\pi}{3}\right)$. \nuqta{1}
\item احسب القيمة المضبوطة لكل من: $\cos\left(\dfrac{7\pi}{6}\right)$ و $\sin\left(\dfrac{7\pi}{6}\right)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تعليم النقط على الدائرة المثلثية:}
\begin{itemize}
\item $A$: في الربع الأول عند زاوية $60^\circ$.
\item $B$: في الربع الثاني عند زاوية $120^\circ$ ($\pi - \pi/3$).
\item $C$: في الربع الرابع عند زاوية $-45^\circ$.
\item $D$: في الربع الثالث عند زاوية $210^\circ$ ($\pi + \pi/6$).
\end{itemize} \leavevmode\radarnuqta{2.0}

\khatwa{2. حساب نسب $\dfrac{2\pi}{3}$ باستعمال الزوايا المرفقة ($\pi - x$):}
\begin{itemize}
\item $\cos\left(\dfrac{2\pi}{3}\right) = \cos\left(\pi - \dfrac{\pi}{3}\right) = -\cos\left(\dfrac{\pi}{3}\right) = -\dfrac{1}{2}$. \leavevmode\radarnuqta{0.5}
\item $\sin\left(\dfrac{2\pi}{3}\right) = \sin\left(\pi - \dfrac{\pi}{3}\right) = \sin\left(\dfrac{\pi}{3}\right) = \dfrac{\sqrt{3}}{2}$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{3. حساب نسب $\dfrac{7\pi}{6}$ باستعمال الزوايا المرفقة ($\pi + x$):}
\begin{itemize}
\item $\cos\left(\dfrac{7\pi}{6}\right) = \cos\left(\pi + \dfrac{\pi}{6}\right) = -\cos\left(\dfrac{\pi}{6}\right) = -\dfrac{\sqrt{3}}{2}$. \leavevmode\radarnuqta{0.5}
\item $\sin\left(\dfrac{7\pi}{6}\right) = \sin\left(\pi + \dfrac{\pi}{6}\right) = -\sin\left(\dfrac{\pi}{6}\right) = -\dfrac{1}{2}$. \leavevmode\radarnuqta{0.5}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 8,
        "points": "04",
        "title": "تبسيط عبارات مثلثية باستعمال دساتير الزوايا المرفقة",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""بسّط العبارات الآتية حيث $x$ عدد حقيقي:
\begin{enumerate}
\item $A(x) = \cos(\pi - x) + \sin(\pi - x) + \cos(\pi + x) + \sin(-x)$. \nuqta{2}
\item $B(x) = \cos\left(\dfrac{\pi}{2} - x\right) + \sin\left(\dfrac{\pi}{2} - x\right) - \sin\left(\dfrac{\pi}{2} + x\right) + \cos\left(\dfrac{\pi}{2} + x\right)$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. تبسيط العبارة $A(x)$:}
نطبق دساتير الزوايا المرفقة:
\begin{itemize}
\item $\cos(\pi - x) = -\cos x$
\item $\sin(\pi - x) = \sin x$
\item $\cos(\pi + x) = -\cos x$
\item $\sin(-x) = -\sin x$
\end{itemize}
نعوض في $A(x)$:
\[
A(x) = (-\cos x) + \sin x + (-\cos x) + (-\sin x) = -2\cos x \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. تبسيط العبارة $B(x)$:}
نطبق دساتير الزوايا المتتامة:
\begin{itemize}
\item $\cos\left(\dfrac{\pi}{2} - x\right) = \sin x$
\item $\sin\left(\dfrac{\pi}{2} - x\right) = \cos x$
\item $\sin\left(\dfrac{\pi}{2} + x\right) = \cos x$
\item $\cos\left(\dfrac{\pi}{2} + x\right) = -\sin x$
\end{itemize}
نعوض في $B(x)$:
\[
B(x) = \sin x + \cos x - \cos x + (-\sin x) = 0 \leavevmode\radarnuqta{2.0}
\]
العبارة معدومة دائماً لكل $x$.
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 9,
        "points": "04",
        "title": "حل معادلات مثلثية بسيطة على مجال محدد بالاستعانة بالدائرة",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""\begin{enumerate}
\item حل في المجال $[0; 2\pi[$ المعادلة: $\cos x = \dfrac{1}{2}$. \nuqta{1.5}
\item حل في المجال $[-\pi; \pi]$ المعادلة: $\sin x = -\dfrac{\sqrt{2}}{2}$. \nuqta{1.5}
\item حل في $\R$ المعادلة: $2\cos x + \sqrt{3} = 0$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حل $\cos x = \dfrac{1}{2}$ على $[0; 2\pi[$:}
نعلم أن $\cos\left(\dfrac{\pi}{3}\right) = \dfrac{1}{2}$.
الحلان في دورة كاملة $[0; 2\pi[$ هما:
$x = \dfrac{\pi}{3}$ و $x = 2\pi - \dfrac{\pi}{3} = \dfrac{5\pi}{3}$.
إذن: $S = \left\{\dfrac{\pi}{3}, \dfrac{5\pi}{3}\right\}$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حل $\sin x = -\dfrac{\sqrt{2}}{2}$ على $[-\pi; \pi]$:}
نعلم أن $\sin\left(\dfrac{\pi}{4}\right) = \dfrac{\sqrt{2}}{2}$.
الجيب سالب في الربعين الثالث والرابع:
\begin{itemize}
\item في الربع الرابع: $x = -\dfrac{\pi}{4}$.
\item في الربع الثالث: $x = -\pi + \dfrac{\pi}{4} = -\dfrac{3\pi}{4}$.
\end{itemize}
إذن: $S = \left\{-\dfrac{3\pi}{4}, -\dfrac{\pi}{4}\right\}$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حل $2\cos x + \sqrt{3} = 0$ في $\R$:}
\[
\cos x = -\frac{\sqrt{3}}{2} = \cos\left(\pi - \frac{\pi}{6}\right) = \cos\left(\frac{5\pi}{6}\right)
\]
الحلول العامة هي:
\[
x = \frac{5\pi}{6} + 2k\pi \quad \text{أو} \quad x = -\frac{5\pi}{6} + 2k\pi \quad (k \in \Z) \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 10,
        "points": "04",
        "title": "إثبات متطابقات مثلثية شهيرة وتبسيط الكسور المثلثية",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""أثبت صحة المتطابقات الآتية لكل عدد حقيقي $x$ تكون فيه العبارات معرّفة:
\begin{enumerate}
\item $(\cos x + \sin x)^2 + (\cos x - \sin x)^2 = 2$. \nuqta{2}
\item $\cos^4 x - \sin^4 x = \cos^2 x - \sin^2 x = 2\cos^2 x - 1$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات المتطابقة الأولى:}
ننشر الطرف الأيسر بالمتطابقات الشهيرة:
\begin{align*}
(\cos x + \sin x)^2 &= \cos^2 x + 2\cos x \sin x + \sin^2 x \\
(\cos x - \sin x)^2 &= \cos^2 x - 2\cos x \sin x + \sin^2 x
\end{align*}
نجمع الطرفين:
\begin{align*}
(\cos x + \sin x)^2 + (\cos x - \sin x)^2 &= 2\cos^2 x + 2\sin^2 x \\
&= 2(\cos^2 x + \sin^2 x)
\end{align*}
بما أن $\cos^2 x + \sin^2 x = 1$، فإن:
\[
2(\cos^2 x + \sin^2 x) = 2(1) = 2 \leavevmode\radarnuqta{2.0}
\]
المتطابقة محققة.

\khatwa{2. إثبات المتطابقة الثانية:}
نحلل كفرق مربعي حدين:
\[
\cos^4 x - \sin^4 x = (\cos^2 x)^2 - (\sin^2 x)^2 = (\cos^2 x - \sin^2 x)(\cos^2 x + \sin^2 x)
\]
بما أن $\cos^2 x + \sin^2 x = 1$:
\[
= (\cos^2 x - \sin^2 x)(1) = \cos^2 x - \sin^2 x
\]
نعوض $\sin^2 x = 1 - \cos^2 x$:
\[
= \cos^2 x - (1 - \cos^2 x) = \cos^2 x - 1 + \cos^2 x = 2\cos^2 x - 1 \leavevmode\radarnuqta{2.0}
\]
المتطابقة محققة.
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 11,
        "points": "04",
        "title": "حساب قيم دقيقة لنسب مثلثية انطلاقاً من زاوية معلومة",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""علماً أن: $\cos\left(\dfrac{\pi}{12}\right) = \dfrac{\sqrt{6} + \sqrt{2}}{4}$.
\begin{enumerate}
\item احسب القيمة المضبوطة لـ $\sin\left(\dfrac{\pi}{12}\right)$. \nuqta{2}
\item احسب القيمة المضبوطة لـ $\tan\left(\dfrac{\pi}{12}\right)$ واكتبها دون جذر في المقام. \nuqta{1}
\item استنتج كلاً من: $\cos\left(\dfrac{11\pi}{12}\right)$ و $\sin\left(\dfrac{11\pi}{12}\right)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب $\sin\left(\dfrac{\pi}{12}\right)$:}
\[
\sin^2\left(\frac{\pi}{12}\right) = 1 - \cos^2\left(\frac{\pi}{12}\right) = 1 - \left(\frac{\sqrt{6} + \sqrt{2}}{4}\right)^2
\]
\[
\left(\frac{\sqrt{6} + \sqrt{2}}{4}\right)^2 = \frac{6 + 2\sqrt{12} + 2}{16} = \frac{8 + 4\sqrt{3}}{16} = \frac{2 + \sqrt{3}}{4}
\]
إذن:
\[
\sin^2\left(\frac{\pi}{12}\right) = 1 - \frac{2 + \sqrt{3}}{4} = \frac{2 - \sqrt{3}}{4} = \frac{8 - 4\sqrt{3}}{16} = \frac{(\sqrt{6} - \sqrt{2})^2}{16}
\]
بما أن $\dfrac{\pi}{12} \in \left]0; \dfrac{\pi}{2}\right[$ ($\sin > 0$):
\[
\sin\left(\frac{\pi}{12}\right) = \frac{\sqrt{6} - \sqrt{2}}{4} \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. حساب $\tan\left(\dfrac{\pi}{12}\right)$:}
\[
\tan\left(\frac{\pi}{12}\right) = \frac{\sqrt{6} - \sqrt{2}}{\sqrt{6} + \sqrt{2}} = \frac{(\sqrt{6} - \sqrt{2})^2}{6 - 2} = \frac{8 - 4\sqrt{3}}{4} = 2 - \sqrt{3} \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. استنتاج نسب $\dfrac{11\pi}{12} = \pi - \dfrac{\pi}{12}$:}
\begin{itemize}
\item $\cos\left(\dfrac{11\pi}{12}\right) = -\cos\left(\dfrac{\pi}{12}\right) = -\dfrac{\sqrt{6} + \sqrt{2}}{4}$. \leavevmode\radarnuqta{0.5}
\item $\sin\left(\dfrac{11\pi}{12}\right) = \sin\left(\dfrac{\pi}{12}\right) = \dfrac{\sqrt{6} - \sqrt{2}}{4}$. \leavevmode\radarnuqta{0.5}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 12,
        "points": "04",
        "title": "حل متراجحات مثلثية بسيطة على الدائرة المثلثية وتعيين الأقواس",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""\begin{enumerate}
\item حل في المجال $[0; 2\pi[$ المتراجحة: $\cos x \ge \dfrac{\sqrt{3}}{2}$. \nuqta{2}
\item حل في المجال $[-\pi; \pi]$ المتراجحة: $\sin x < \dfrac{1}{2}$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حل $\cos x \ge \dfrac{\sqrt{3}}{2}$ على $[0; 2\pi[$:}
المعادلة $\cos x = \dfrac{\sqrt{3}}{2}$ لها حلان هما: $x = \dfrac{\pi}{6}$ و $x = \dfrac{11\pi}{6}$.
على الدائرة المثلثية، قيم $\cos x$ تكون أكبر من أو تساوي $\dfrac{\sqrt{3}}{2}$ على القوس الممتد من $-\dfrac{\pi}{6}$ إلى $\dfrac{\pi}{6}$.
بالنسبة للمجال $[0; 2\pi[$:
\[
S = \left[0; \frac{\pi}{6}\right] \cup \left[\frac{11\pi}{6}; 2\pi\right[ \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. حل $\sin x < \dfrac{1}{2}$ على $[-\pi; \pi]$:}
المعادلة $\sin x = \dfrac{1}{2}$ لها حلان هما: $\dfrac{\pi}{6}$ و $\dfrac{5\pi}{6}$.
الجيب يكون أصغر تماماً من $\dfrac{1}{2}$ تحت الخط الأفقي $y = 0.5$:
\[
S = \left[-\pi; \frac{\pi}{6}\right[ \cup \left]\frac{5\pi}{6}; \pi\right] \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 13,
        "points": "04",
        "title": "حساب مجاميع مثلثية منتهية تعتمد على تناظر الزوايا المرفقة",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""احسب القيمة المضبوطة لكل من المجموعين الآتيين:
\begin{enumerate}
\item $S_1 = \cos^2\left(\dfrac{\pi}{8}\right) + \cos^2\left(\dfrac{3\pi}{8}\right) + \cos^2\left(\dfrac{5\pi}{8}\right) + \cos^2\left(\dfrac{7\pi}{8}\right)$. \nuqta{2}
\item $S_2 = \sin\left(\dfrac{\pi}{5}\right) + \sin\left(\dfrac{2\pi}{5}\right) + \sin\left(\dfrac{3\pi}{5}\right) + \sin\left(\dfrac{4\pi}{5}\right)$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المجموع $S_1$:}
نلاحظ علاقات التمام والتكامل:
\begin{itemize}
\item $\dfrac{7\pi}{8} = \pi - \dfrac{\pi}{8} \implies \cos\left(\dfrac{7\pi}{8}\right) = -\cos\left(\dfrac{\pi}{8}\right) \implies \cos^2\left(\dfrac{7\pi}{8}\right) = \cos^2\left(\dfrac{\pi}{8}\right)$.
\item $\dfrac{5\pi}{8} = \pi - \dfrac{3\pi}{8} \implies \cos^2\left(\dfrac{5\pi}{8}\right) = \cos^2\left(\dfrac{3\pi}{8}\right)$.
\end{itemize}
إذن: $S_1 = 2\left[\cos^2\left(\dfrac{\pi}{8}\right) + \cos^2\left(\dfrac{3\pi}{8}\right)\right]$.
ونلاحظ أن: $\dfrac{3\pi}{8} = \dfrac{\pi}{2} - \dfrac{\pi}{8} \implies \cos\left(\dfrac{3\pi}{8}\right) = \sin\left(\dfrac{\pi}{8}\right)$.
إذن:
\[
\cos^2\left(\frac{\pi}{8}\right) + \cos^2\left(\frac{3\pi}{8}\right) = \cos^2\left(\frac{\pi}{8}\right) + \sin^2\left(\frac{\pi}{8}\right) = 1
\]
وعليه:
\[
S_1 = 2 \times 1 = 2 \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. حساب المجموع $S_2$ بدلالة زوايا الربع الأول:}
\begin{itemize}
\item $\sin\left(\dfrac{4\pi}{5}\right) = \sin\left(\pi - \dfrac{\pi}{5}\right) = \sin\left(\dfrac{\pi}{5}\right)$.
\item $\sin\left(\dfrac{3\pi}{5}\right) = \sin\left(\pi - \dfrac{2\pi}{5}\right) = \sin\left(\dfrac{2\pi}{5}\right)$.
\end{itemize}
إذن:
\[
S_2 = 2\left[\sin\left(\frac{\pi}{5}\right) + \sin\left(\frac{2\pi}{5}\right)\right] \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 14,
        "points": "04",
        "title": "معادلة مثلثية تؤول إلى معادلة من الدرجة الثانية بتغيير المتغير",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""نعتبر المعادلة: $2\sin^2 x - 3\sin x + 1 = 0$ حيث $x \in [0; 2\pi[$.
\begin{enumerate}
\item بوضع $X = \sin x$، اكتب المعادلة بدلالة $X$ ثم حلّها. \nuqta{1.5}
\item استنتج حلول المعادلة الأصلية في المجال $[0; 2\pi[$. \nuqta{1.5}
\item علّم صور هذه الحلول على الدائرة المثلثية. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حل معادلة الدرجة الثانية $2X^2 - 3X + 1 = 0$:}
المميز: $\Delta = (-3)^2 - 4(2)(1) = 9 - 8 = 1$.
الجذران هما:
\[
X_1 = \frac{3 - 1}{4} = \frac{1}{2}, \quad X_2 = \frac{3 + 1}{4} = 1 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. استنتاج حلول المعادلة الأصلية في $[0; 2\pi[$:}
\begin{itemize}
\item $\sin x = 1 \implies x = \dfrac{\pi}{2}$. \leavevmode\radarnuqta{0.75}
\item $\sin x = \dfrac{1}{2} \implies x = \dfrac{\pi}{6}$ أو $x = \pi - \dfrac{\pi}{6} = \dfrac{5\pi}{6}$. \leavevmode\radarnuqta{0.75}
\end{itemize}
إذن للمعادلة ثلاثة حلول هي:
\[
S = \left\{\frac{\pi}{6}, \frac{\pi}{2}, \frac{5\pi}{6}\right\}
\]

\khatwa{3. التعليم على الدائرة المثلثية:}
النقاط الثلاث تقع جميعها في النصف العلوي للدائرة المثلثية (الربعان الأول والثاني). \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-serie-hissab-mothallathat",
        "n": 15,
        "points": "04",
        "title": "حساب مساحة مثلث بدلالة جيب زاوية محصورة بين ضلعين",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""$ABC$ مثلث بحيث $AB = 6\text{ cm}$، $AC = 8\text{ cm}$، والزاوية المحصورة بينهما $\widehat{BAC} = 60^\circ$.
\begin{enumerate}
\item احسب مساحة المثلث $ABC$ بالقانون: $S = \dfrac{1}{2} AB \times AC \times \sin \widehat{A}$. \nuqta{1.5}
\item احسب طول الارتفاع $[BH]$ المتعلق بالضلع $[AC]$. \nuqta{1.5}
\item احسب طول الضلع الثالث $BC$ بنظرية الكاشي (مبرهنة فيثاغورس المعممة): $BC^2 = AB^2 + AC^2 - 2AB \cdot AC \cos \widehat{A}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب مساحة المثلث:}
نعلم أن $\sin(60^\circ) = \dfrac{\sqrt{3}}{2}$:
\[
S = \frac{1}{2} \times 6 \times 8 \times \sin(60^\circ) = 24 \times \frac{\sqrt{3}}{2} = 12\sqrt{3}\text{ cm}^2 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. حساب الارتفاع $BH$:}
مساحة المثلث تُعطى أيضاً بـ: $S = \dfrac{AC \times BH}{2}$:
\[
12\sqrt{3} = \frac{8 \times BH}{2} = 4BH \implies BH = \frac{12\sqrt{3}}{4} = 3\sqrt{3}\text{ cm} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. حساب $BC$ بنظرية الكاشي:}
نعلم أن $\cos(60^\circ) = \dfrac{1}{2}$:
\[
BC^2 = 6^2 + 8^2 - 2(6)(8)\left(\frac{1}{2}\right) = 36 + 64 - 48 = 100 - 48 = 52
\]
\[
BC = \sqrt{52} = \sqrt{4 \times 13} = 2\sqrt{13}\text{ cm} \approx 7.21\text{ cm} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },

    # ---------------- 6. 1as-serie-ashiaa (#17 to #26 = 10 exos - Scientific) ----------------
    {
        "doc": "1as-serie-ashiaa",
        "n": 17,
        "points": "04",
        "title": "تعيين معادلة مستقيم معرف بنقطتين ومعامل توجيهه",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""في معلَم متعامد ومتجانس، نعتبر النقطتين $A(-1, 4)$ و $B(3, -2)$.
\begin{enumerate}
\item احسب معامل توجيه المستقيم $(AB)$. \nuqta{1}
\item أوجد المعادلة المختصرة للمستقيم $(AB)$. \nuqta{1.5}
\item اكتب المعادلة الديكارتية العامة للمستقيم $(AB)$ على الشكل $ax + by + c = 0$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب معامل التوجيه:}
\[
m = \frac{y_B - y_A}{x_B - x_A} = \frac{-2 - 4}{3 - (-1)} = \frac{-6}{4} = -\frac{3}{2} = -1.5 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. المعادلة المختصرة:}
المعادلة هي $y = -\dfrac{3}{2}x + p$.
نعوض إحداثيتي $A(-1, 4)$:
\[
4 = -\frac{3}{2}(-1) + p \implies 4 = \frac{3}{2} + p \implies p = 4 - 1.5 = 2.5 = \frac{5}{2} \leavevmode\radarnuqta{1.0}
\]
المعادلة المختصرة هي: $y = -\dfrac{3}{2}x + \dfrac{5}{2}$. \leavevmode\radarnuqta{0.5}

\khatwa{3. المعادلة الديكارتية العامة:}
نضرب في 2: $2y = -3x + 5 \implies 3x + 2y - 5 = 0$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 18,
        "points": "04",
        "title": "معادلة مستقيم يشمل نقطة ويوازي مستقيماً معلوماً وشعاع التوجيه",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""ليكن المستقيم $(\Delta)$ ذا المعادلة: $3x - 2y + 4 = 0$، والنقطة $C(2, -1)$.
\begin{enumerate}
\item عيّن شعاع توجيه $\vec{u}$ للمستقيم $(\Delta)$. \nuqta{1}
\item أوجد معادلة المستقيم $(D)$ الذي يشمل النقطة $C$ ويوازي المستقيم $(\Delta)$. \nuqta{2}
\item هل النقطة $K(4, 2)$ تنتمي إلى المستقيم $(D)$؟ علّل. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. شعاع التوجيه:}
\tadhkir{للمستقيم $ax + by + c = 0$ شعاع توجيه $\vec{u}(-b; a)$.}
هنا $a = 3$ و $b = -2$، إذن: $\vec{u}(-(-2); 3) = (2; 3)$. \leavevmode\radarnuqta{1.0}

\khatwa{2. معادلة المستقيم $(D)$ الموازي:}
بما أن $(D) \parallel (\Delta)$، فلهما نفس المعاملين $a$ و $b$:
معادلة $(D)$ من الشكل $3x - 2y + c' = 0$.
نعوض إحداثيتي $C(2, -1)$:
\[
3(2) - 2(-1) + c' = 0 \implies 6 + 2 + c' = 0 \implies c' = -8 \leavevmode\radarnuqta{1.5}
\]
إذن معادلة $(D)$ هي: $3x - 2y - 8 = 0$. \leavevmode\radarnuqta{0.5}

\khatwa{3. اختبار انتماء $K(4, 2)$:}
نعوض في المعادلة: $3(4) - 2(2) - 8 = 12 - 4 - 8 = 0$.
المساواة محققة، إذن النقطة $K(4, 2)$ تنتمي إلى المستقيم $(D)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 19,
        "points": "04",
        "title": "إحداثيات نقطة تقاطع مستقيمين بحل جملة معادلتين خطيتين",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""نعتبر المستقيمين:
$(D_1): 2x - y + 3 = 0$ و $(D_2): x + 2y - 6 = 0$.
\begin{enumerate}
\item بيّن أن المستقيمين $(D_1)$ و $(D_2)$ يتقاطعان. \nuqta{1.5}
\item احسب إحداثيتي نقطة تقاطعهما $I$. \nuqta{1.5}
\item بيّن أن شعاعي توجيه المستقيمين متعامدان. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات التقاطع بشرط عدم التوازي:}
شعاع توجيه $(D_1)$ هو $\vec{u_1}(1; 2)$.
شعاع توجيه $(D_2)$ هو $\vec{u_2}(-2; 1)$.
شرط الارتباط الخطي: $1(1) - 2(-2) = 1 + 4 = 5 \ne 0$.
الشعاعان غير مرتبطين خطياً، إذن المستقيمان غير متوازيين فهما متقاطعان. \leavevmode\radarnuqta{1.5}

\khatwa{2. إحداثيات نقطة التقاطع $I$:}
نحل الجملة:
\[
\begin{cases}
2x - y = -3 \implies y = 2x + 3 \\
x + 2y = 6
\end{cases}
\]
نعوض في الثانية:
\[
x + 2(2x + 3) = 6 \implies x + 4x + 6 = 6 \implies 5x = 0 \implies x = 0 \leavevmode\radarnuqta{1.0}
\]
إذن: $y = 2(0) + 3 = 3$.
نقطة التقاطع هي $I(0; 3)$. \leavevmode\radarnuqta{0.5}

\khatwa{3. تعامد شعاعي التوجيه:}
$\vec{u_1}(1; 2)$ و $\vec{u_2}(-2; 1)$.
الجداء السلمي: $X X' + Y Y' = 1(-2) + 2(1) = -2 + 2 = 0$.
إذن الشعاعان متعامدان والمستقيمان متعامدان في $I$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 20,
        "points": "04",
        "title": "التركيب الخطي للأشعة والتعبير عن شعاع بدلالة شعاعين أساسيين",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""في معلَم $(O; \vec{i}, \vec{j})$، نعتبر الأشعة:
$\vec{u} = 2\vec{i} + 3\vec{j}$، $\vec{v} = -\vec{i} + 4\vec{j}$، و $\vec{w} = 5\vec{i} + 2\vec{j}$.
\begin{enumerate}
\item احسب مركبات الشعاع $\vec{S} = 3\vec{u} - 2\vec{v}$. \nuqta{1.5}
\item أوجد العددين الحقيقيين $\alpha$ و $\beta$ بحيث يكون: $\vec{w} = \alpha \vec{u} + \beta \vec{v}$. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب مركبات $\vec{S}$:}
$\vec{u}(2; 3)$ و $\vec{v}(-1; 4)$:
\[
3\vec{u} = (6; 9), \quad -2\vec{v} = (2; -8)
\]
\[
\vec{S} = (6 + 2; 9 - 8) = (8; 1) \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. تعيين $\alpha$ و $\beta$:}
$\vec{w}(5; 2) = \alpha(2; 3) + \beta(-1; 4) = (2\alpha - \beta; 3\alpha + 4\beta)$.
نحصل على جملة معادلتين:
\[
\begin{cases}
2\alpha - \beta = 5 \implies \beta = 2\alpha - 5 \\
3\alpha + 4\beta = 2
\end{cases} \leavevmode\radarnuqta{1.0}
\]
نعوض $\beta$:
\[
3\alpha + 4(2\alpha - 5) = 2 \implies 3\alpha + 8\alpha - 20 = 2 \implies 11\alpha = 22 \implies \alpha = 2 \leavevmode\radarnuqta{1.0}
\]
إذن: $\beta = 2(2) - 5 = -1$.
النتيجة: $\vec{w} = 2\vec{u} - \vec{v}$. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 21,
        "points": "04",
        "title": "تعيين مجموعة النقط المعرفة بعلاقة مسافة وشعاع",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""نعتبر النقطتين $A(-2, 1)$ و $B(4, 3)$.
\begin{enumerate}
\item عيّن إحداثيتي النقطة $I$ منتصف القطعة $[AB]$. \nuqta{1}
\item ما هي طبيعة مجموعة النقط $M(x, y)$ التي تحقق: $MA = MB$؟ \nuqta{1}
\item أوجد معادلة ديكارتية لمحور القطعة $[AB]$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. إحداثيات منتصف $[AB]$:}
\[
x_I = \frac{-2 + 4}{2} = 1, \quad y_I = \frac{1 + 3}{2} = 2 \implies I(1; 2) \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. طبيعة مجموعة النقط:}
مجموعة النقط $M$ المتساوية المسافة عن طرفي القطعة $[AB]$ ($MA = MB$) هي \textbf{محور القطعة $[AB]$}. \leavevmode\radarnuqta{1.0}

\khatwa{3. معادلة محور القطعة $[AB]$:}
$MA^2 = MB^2$:
\[
(x + 2)^2 + (y - 1)^2 = (x - 4)^2 + (y - 3)^2
\]
\[
x^2 + 4x + 4 + y^2 - 2y + 1 = x^2 - 8x + 16 + y^2 - 6y + 9
\]
نبسط ونجمع الحدود:
\[
4x - 2y + 5 = -8x - 6y + 25 \implies 12x + 4y - 20 = 0 \implies 3x + y - 5 = 0 \leavevmode\radarnuqta{2.0}
\]
معادلة محور القطعة هي: $3x + y - 5 = 0$ (أو $y = -3x + 5$).
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 22,
        "points": "04",
        "title": "المستقيمات الخاصة في المثلث — معادلة المتوسط المتعلق بالضلع",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""في معلَم متعامد ومتجانس، نعتبر رؤوس المثلث: $A(1, 4)$، $B(-3, 0)$، و $C(5, -2)$.
\begin{enumerate}
\item احسب إحداثيتي النقطة $A'$ منتصف الضلع $[BC]$. \nuqta{1}
\item أوجد معادلة المستقيم $(AA')$ المتوسط المتعلق بالضلع $[BC]$ في المثلث $ABC$. \nuqta{2}
\item احسب إحداثيتي النقطة $G$ مركز ثقل المثلث $ABC$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إحداثيات منتصف $[BC]$:}
\[
x_{A'} = \frac{-3 + 5}{2} = 1, \quad y_{A'} = \frac{0 + (-2)}{2} = -1 \implies A'(1; -1) \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. معادلة المتوسط $(AA')$:}
نلاحظ أن $x_A = 1$ و $x_{A'} = 1$.
كلا النقطتين لهما نفس الفاصلة $1$، إذن المستقيم $(AA')$ موازٍ لمحور التراتيب.
معادلته هي ببساطة:
\[
x = 1 \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. مركز ثقل المثلث $G$:}
\tadhkir{$x_G = \dfrac{x_A + x_B + x_C}{3}$ و $y_G = \dfrac{y_A + y_B + y_C}{3}$.}
\[
x_G = \frac{1 + (-3) + 5}{3} = \frac{3}{3} = 1, \quad y_G = \frac{4 + 0 + (-2)}{3} = \frac{2}{3} \implies G\left(1; \frac{2}{3}\right) \leavevmode\radarnuqta{1.0}
\]
نلاحظ أن $G$ تنتمي إلى المتوسط $x = 1$.
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 23,
        "points": "04",
        "title": "توازي وتعامد المستقيمات في الهندسة التحليلية",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""نعتبر المستقيمات الثلاثة الآتية:
$(D_1): 4x - 6y + 1 = 0$، $(D_2): 2x - 3y + 5 = 0$، و $(D_3): 3x + 2y - 7 = 0$.
\begin{enumerate}
\item احسب ميل كل مستقيم من المستقيمات الثلاثة. \nuqta{1.5}
\item بيّن أن المستقيمين $(D_1)$ و $(D_2)$ متوازيان. \nuqta{1}
\item أثبت أن المستقيم $(D_3)$ عمودي على المستقيم $(D_1)$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الميول (معاملات التوجيه $m = -\dfrac{a}{b}$):}
\begin{itemize}
\item $(D_1)$: $6y = 4x + 1 \implies y = \dfrac{2}{3}x + \dfrac{1}{6} \implies m_1 = \dfrac{2}{3}$. \leavevmode\radarnuqta{0.5}
\item $(D_2)$: $3y = 2x + 5 \implies y = \dfrac{2}{3}x + \dfrac{5}{3} \implies m_2 = \dfrac{2}{3}$. \leavevmode\radarnuqta{0.5}
\item $(D_3)$: $2y = -3x + 7 \implies y = -\dfrac{3}{2}x + \dfrac{7}{2} \implies m_3 = -\dfrac{3}{2}$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. إثبات توازي $(D_1)$ و $(D_2)$:}
بما أن $m_1 = m_2 = \dfrac{2}{3}$، فإن المستقيمين $(D_1)$ و $(D_2)$ متوازيان منفصلان. \leavevmode\radarnuqta{1.0}

\khatwa{3. إثبات تعامد $(D_3)$ و $(D_1)$:}
\tadhkir{يتعامد مستقيمان غير موازيين للمحاور إذا وفقط إذا كان جداء ميليهما يساوي $-1$: $m \times m' = -1$.}
\[
m_1 \times m_3 = \left(\frac{2}{3}\right) \times \left(-\frac{3}{2}\right) = -1 \leavevmode\radarnuqta{1.0}
\]
إذن المستقيمان متعامدان. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 24,
        "points": "04",
        "title": "حساب مساحة مثلث في المعلم بإحداثيات الرؤوس",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""نعتبر النقط: $A(0, 2)$، $B(4, 0)$، و $C(2, 6)$.
\begin{enumerate}
\item احسب مركبات الشعاعين $\vec{AB}$ و $\vec{AC}$. \nuqta{1}
\item احسب محدد الشعاعين: $\det(\vec{AB}, \vec{AC})$. \nuqta{1.5}
\item استنتج مساحة المثلث $ABC$ بالقانون: $S = \dfrac{1}{2}|\det(\vec{AB}, \vec{AC})|$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. مركبات الشعاعين:}
\[
\vec{AB}(4 - 0; 0 - 2) = (4; -2), \quad \vec{AC}(2 - 0; 6 - 2) = (2; 4) \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. حساب محدد الشعاعين:}
\[
\det(\vec{AB}, \vec{AC}) = \begin{vmatrix} 4 & 2 \\ -2 & 4 \end{vmatrix} = (4)(4) - (-2)(2) = 16 - (-4) = 16 + 4 = 20 \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. مساحة المثلث $ABC$:}
\[
S = \frac{1}{2}|\det(\vec{AB}, \vec{AC})| = \frac{1}{2}|20| = 10\text{ وحدة مساحة} \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 25,
        "points": "04",
        "title": "نقطة تلاقي الارتفاعات في مثلث وتحقيق التعامد تحليلياً",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""نعتبر النقط: $A(2, 5)$، $B(-2, 1)$، و $C(4, -1)$.
\begin{enumerate}
\item احسب مركبات الشعاع $\vec{BC}$. \nuqta{1}
\item أوجد معادلة الارتفاع $(h_A)$ الصادر من $A$ والعمودي على $(BC)$. \nuqta{2}
\item أوجد معادلة الارتفاع $(h_B)$ الصادر من $B$ والعمودي على $(AC)$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. مركبات الشعاع $\vec{BC}$:}
\[
\vec{BC}(4 - (-2); -1 - 1) = (6; -2) \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. معادلة الارتفاع $(h_A)$:}
المستقيم $(h_A)$ عمودي على $(BC)$، إذن الشعاع $\vec{BC}(6; -2)$ ناظمي له (أو شعاع توجيهه $\vec{v}(2; 6) = (1; 3)$).
معادلة $(h_A)$: $6x - 2y + c = 0 \implies 3x - y + c' = 0$.
يشمل $A(2, 5)$:
\[
3(2) - 5 + c' = 0 \implies 6 - 5 + c' = 0 \implies c' = -1 \implies 3x - y - 1 = 0 \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. معادلة الارتفاع $(h_B)$:}
$\vec{AC}(4 - 2; -1 - 5) = (2; -6)$.
المستقيم عمودي على $(AC)$، إذن معادلته من الشكل $2x - 6y + c = 0 \implies x - 3y + c'' = 0$.
يشمل $B(-2, 1)$:
\[
-2 - 3(1) + c'' = 0 \implies c'' = 5 \implies x - 3y + 5 = 0 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-serie-ashiaa",
        "n": 26,
        "points": "04",
        "title": "حزمة مستقيمات بوسيط وتعيين النقطة الثابتة المشتركة",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الشعاعي والهندسة التحليلية"],
        "tex": r"""نعتبر عائلة المستقيمات $(D_m)$ المعرفة بالمعادلة:
$(2m + 1)x - (m - 1)y + 3m = 0$ حيث $m$ وسيط حقيقي.
\begin{enumerate}
\item اكتب معادلة المستقيم من أجل $m = 0$ ومن أجل $m = 1$. \nuqta{1}
\item أوجد إحداثيتي نقطة تقاطع المستقيمين $(D_0)$ و $(D_1)$. \nuqta{1.5}
\item أثبت أن جميع مستقيمات العائلة $(D_m)$ تمر بنقطة ثابتة $P$ يُطلب تعيين إحداثيتيها. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. معادلة المستقيم من أجل $m = 0$ و $m = 1$:}
\begin{itemize}
\item $m = 0$: $(1)x - (-1)y + 0 = 0 \implies x + y = 0$. \leavevmode\radarnuqta{0.5}
\item $m = 1$: $(3)x - (0)y + 3 = 0 \implies 3x + 3 = 0 \implies x = -1$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. تقاطع $(D_0)$ و $(D_1)$:}
من الثانية $x = -1$. نعوض في الأولى: $-1 + y = 0 \implies y = 1$.
النقطة هي $P(-1; 1)$. \leavevmode\radarnuqta{1.5}

\khatwa{3. إثبات أن جميع المستقيمات تمر بالنقطة $P(-1; 1)$:}
نعوض $x = -1$ و $y = 1$ في معادلة العائلة $(D_m)$ لكل $m$:
\[
(2m + 1)(-1) - (m - 1)(1) + 3m = -2m - 1 - m + 1 + 3m = (-2m - m + 3m) + (-1 + 1) = 0 \leavevmode\radarnuqta{1.5}
\]
المساواة محققة مهما كانت قيمة الوسيط $m$.
إذن جميع مستقيمات العائلة تمر بالنقطة الثابتة $P(-1; 1)$.
\end{solution}"""
    },

    # ---------------- 7. 1as-t3-ikhtibar-fada (#4 to #7 = 4 exos - Spatial Geometry) ----------------
    {
        "doc": "1as-t3-ikhtibar-fada",
        "n": 4,
        "points": "05",
        "title": "الأوضاع النسبية للمستقيمات والمستويات داخل مكعب وتعامد مستقيم ومستو",
        "fig": false,
        "kind": "",
        "chapters": ["الهندسة في الفضاء"],
        "tex": r"""$ABCDEFGH$ مكعب طول حرفه $a = 6\text{ cm}$.
\begin{enumerate}
\item حدّد الوضع النسبي للمستقيمين في كل حالة:
\begin{enumerate}
\item $(AB)$ و $(HG)$. \nuqta{0.75}
\item $(AB)$ و $(CG)$. \nuqta{0.75}
\item $(AC)$ و $(EG)$. \nuqta{0.75}
\end{enumerate}
\item بيّن أن المستقيم $(AE)$ عمودي على المستوي $(ABC)$. \nuqta{1.25}
\item احسب الطولين: قطر الوجه $AC$ وقطر المكعب $AG$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. الأوضاع النسبية للمستقيمات:}
\begin{enumerate}
\item $(AB)$ و $(HG)$: متوازيان لأنهما ضلعان متقابلان في المستطيل $ABGH$. \leavevmode\radarnuqta{0.75}
\item $(AB)$ و $(CG)$: متعامدان وغير متقاطعين (مستقيمان متخالفان متعامدان في الفضاء). \leavevmode\radarnuqta{0.75}
\item $(AC)$ و $(EG)$: متوازيان لأنهما قطران لوجهين متقابلين ومتوازيين ($ABCD$ و $EFGH$). \leavevmode\radarnuqta{0.75}
\end{enumerate}

\khatwa{2. إثبات تعامد $(AE)$ مع المستوي $(ABC)$:}
\tadhkir{يكون مستقيم عمودياً على مستو إذا كان عمودياً على مستقيمين متقاطعين من هذا المستوي.}
$(AE)$ عمودي على $(AB)$ (لأن $ABFE$ مربع).
$(AE)$ عمودي على $(AD)$ (لأن $ADHE$ مربع).
المستقيمان $(AB)$ و $(AD)$ متقاطعان في $A$ وينتميان إلى المستوي $(ABC)$.
إذن المستقيم $(AE)$ عمودي على المستوي $(ABC)$. \leavevmode\radarnuqta{1.25}

\khatwa{3. حساب الأقطار:}
\begin{itemize}
\item قطر الوجه المربع $AC$: بتطبيق فيثاغورس في $ABC$:
\[
AC = \sqrt{a^2 + a^2} = a\sqrt{2} = 6\sqrt{2}\text{ cm} \approx 8.49\text{ cm} \leavevmode\radarnuqta{0.75}
\]
\item قطر المكعب $AG$: بتطبيق فيثاغورس في المثلث القائم $ACG$:
\[
AG = \sqrt{AC^2 + CG^2} = \sqrt{(6\sqrt{2})^2 + 6^2} = \sqrt{72 + 36} = \sqrt{108} = 6\sqrt{3}\text{ cm} \approx 10.39\text{ cm} \leavevmode\radarnuqta{0.75}
\]
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "1as-t3-ikhtibar-fada",
        "n": 5,
        "points": "05",
        "title": "مقطع هرم منتظم بمستو موازٍ للقاعدة وحساب حجم الهرم المصغر",
        "fig": false,
        "kind": "",
        "chapters": ["الهندسة في الفضاء"],
        "tex": r"""$SABCD$ هرم منتظم قاعدته المربع $ABCD$ مركزه $O$ وارتفاعه $SO = 12\text{ cm}$.
طول ضلع القاعدة هو $AB = 8\text{ cm}$.
نقطع هذا الهرم بمستو موازٍ لقاعدته يمر بنقطة $O'$ من الارتفاع $[SO]$ بحيث $SO' = 3\text{ cm}$.
\begin{enumerate}
\item احسب حجم الهرم الأصلي $SABCD$. \nuqta{1.5}
\item احسب نسبة التصغير $k$. \nuqta{1}
\item احسب مساحة المربع $A'B'C'D'$ مقطع الهرم بالمستوي. \nuqta{1.25}
\item احسب حجم الهرم المصغر $SA'B'C'D'$. \nuqta{1.25}
\end{enumerate}
\begin{solution}
\khatwa{1. حجم الهرم الأصلي:}
مساحة القاعدة المربعة: $B = AB^2 = 8^2 = 64\text{ cm}^2$.
الحجم:
\[
V = \frac{1}{3} B \times h = \frac{1}{3} \times 64 \times 12 = 64 \times 4 = 256\text{ cm}^3 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. نسبة التصغير $k$:}
\[
k = \frac{SO'}{SO} = \frac{3}{12} = \frac{1}{4} = 0.25 \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. مساحة مقطع الهرم $A'B'C'D'$:}
\[
B' = k^2 \times B = \left(\frac{1}{4}\right)^2 \times 64 = \frac{1}{16} \times 64 = 4\text{ cm}^2 \leavevmode\radarnuqta{1.25}
\]

\khatwa{4. حجم الهرم المصغر:}
\[
V' = k^3 \times V = \left(\frac{1}{4}\right)^3 \times 256 = \frac{1}{64} \times 256 = 4\text{ cm}^3 \leavevmode\radarnuqta{1.25}
\]
\end{solution}"""
    },
    {
        "doc": "1as-t3-ikhtibar-fada",
        "n": 6,
        "points": "05",
        "title": "رباعي الوجوه المنتظم وحساب المساحة الجانبية والكلية",
        "fig": false,
        "kind": "",
        "chapters": ["الهندسة في الفضاء"],
        "tex": r"""$SABC$ رباعي وجوه منتظم طول كل حرف من أحرفه هو $a = 6\text{ cm}$ (جميع أوجهه مثلثات متقايسة الأضلاع).
\begin{enumerate}
\item احسب طول ارتفاع أحد الأوجه المثلثية. \nuqta{1.5}
\item احسب مساحة وجه واحد من أوجه رباعي الوجوه. \nuqta{1.5}
\item احسب المساحة الكلية لرباعي الوجوه $SABC$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. ارتفاع مثلث متقايس الأضلاع ضلعه $a = 6$:}
الارتفاع يقسم المثلث إلى مثلثين قائمين وتر كل منهما 6 ونصف القاعدة 3:
\[
h = \sqrt{a^2 - \left(\frac{a}{2}\right)^2} = \sqrt{6^2 - 3^2} = \sqrt{36 - 9} = \sqrt{27} = 3\sqrt{3}\text{ cm} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. مساحة وجه واحد:}
\[
s = \frac{a \times h}{2} = \frac{6 \times 3\sqrt{3}}{2} = 9\sqrt{3}\text{ cm}^2 \approx 15.59\text{ cm}^2 \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. المساحة الكلية لرباعي الوجوه:}
لرباعي الوجوه 4 أوجه متطابقة:
\[
S_T = 4 \times s = 4 \times 9\sqrt{3} = 36\sqrt{3}\text{ cm}^2 \approx 62.35\text{ cm}^2 \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-t3-ikhtibar-fada",
        "n": 7,
        "points": "05",
        "title": "مخروط الدوران وحساب المولد والمساحة الجانبية والحجم",
        "fig": false,
        "kind": "",
        "chapters": ["الهندسة في الفضاء"],
        "tex": r"""مخروط دوران نصف قطر قاعدته $R = 5\text{ cm}$ وارتفاعه $h = 12\text{ cm}$.
\begin{enumerate}
\item احسب طول مولد المخروط $L$ (الضلع المائل). \nuqta{1.5}
\item احسب المساحة الجانبية للمخروط بالقانون: $S_L = \pi R L$. \nuqta{1.5}
\item احسب حجم المخروط بالسنتيمتر المكعب (نأخذ $\pi \approx 3.14$). \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب طول المولد $L$ بنظرية فيثاغورس:}
المثلث المكون من الارتفاع ونصف القطر والمولد قائم في مركز القاعدة:
\[
L = \sqrt{R^2 + h^2} = \sqrt{5^2 + 12^2} = \sqrt{25 + 144} = \sqrt{169} = 13\text{ cm} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. المساحة الجانبية للمخروط:}
\[
S_L = \pi \times R \times L = \pi \times 5 \times 13 = 65\pi \approx 65 \times 3.14 \approx 204.1\text{ cm}^2 \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. حجم المخروط:}
\[
V = \frac{1}{3} \pi R^2 h = \frac{1}{3} \times \pi \times 5^2 \times 12 = 25 \times 4 \times \pi = 100\pi \approx 314\text{ cm}^3 \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },

    # ---------------- 8. 1as-t3-ikhtibar-tri-stat-fada (#4 to #7 = 4 exos - Dispersion & Boxplots) ----------------
    {
        "doc": "1as-t3-ikhtibar-tri-stat-fada",
        "n": 4,
        "points": "05",
        "title": "حساب مقاييس التشتت: المدى والتباين والانحراف المعياري لسلسلة مستمرة",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء الوصفي"],
        "tex": r"""إليك سلسلة إحصائية مجمعة في فئات تمثل رواتب 50 موظفاً (بآلاف الدنانير):
\begin{center}
\begin{tabular}{|c|c|c|c|c|}
\hline
الفئات & $[30; 40[$ & $[40; 50[$ & $[50; 60[$ & $[60; 70]$ \\
\hline
التكرار & $15$ & $20$ & $10$ & $5$ \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item احسب الوسط الحسابي $\bar{x}$ لهذه السلسلة. \nuqta{2}
\item احسب التباين $V$ لهذه السلسلة بتطبيق الصيغة: $V = \dfrac{\sum n_i c_i^2}{N} - \bar{x}^2$. \nuqta{2}
\item استنتج الانحراف المعياري $\sigma$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الوسط الحسابي ومراكز الفئات $c_i$:}
مراكز الفئات هي: $35$، $45$، $55$، $65$.
\[
\sum n_i c_i = (15 \times 35) + (20 \times 45) + (10 \times 55) + (5 \times 65) = 525 + 900 + 550 + 325 = 2\,300
\]
\[
\bar{x} = \frac{2\,300}{50} = 46\text{ ألف دينار} \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. حساب التباين $V$:}
نحسب $\sum n_i c_i^2$:
\begin{align*}
15 \times 35^2 &= 15 \times 1\,225 = 18\,375 \\
20 \times 45^2 &= 20 \times 2\,025 = 40\,500 \\
10 \times 55^2 &= 10 \times 3\,025 = 30\,250 \\
5 \times 65^2 &= 5 \times 4\,225 = 21\,125
\end{align*}
المجموع: $18\,375 + 40\,500 + 30\,250 + 21\,125 = 110\,250$.
\[
V = \frac{110\,250}{50} - 46^2 = 2\,205 - 2\,116 = 89 \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. الانحراف المعياري:}
\[
\sigma = \sqrt{V} = \sqrt{89} \approx 9.43\text{ ألف دينار} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "1as-t3-ikhtibar-tri-stat-fada",
        "n": 5,
        "points": "05",
        "title": "مخطط الصندوق والمقارنة بين سلسلتين إحصائيتين باستعمال الربيعيات",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء الوصفي"],
        "tex": r"""يمثل الجدول الآتي ملخص الربيعيات والقيم القصوى لعلامات مادتين في امتحان تجريبي:
\begin{center}
\begin{tabular}{|c|c|c|c|c|c|}
\hline
المادة & $x_{\min}$ & $Q_1$ & $Me$ & $Q_3$ & $x_{\max}$ \\
\hline
الرياضيات & $3$ & $8$ & $12$ & $15$ & $19$ \\
\hline
الفيزياء & $6$ & $9$ & $11$ & $13$ & $17$ \\
\hline
\end{tabular}
\end{center}
\begin{enumerate}
\item احسب المدى والمدى الربيعي لكل مادة. \nuqta{2}
\item اشرح ماذا تمثل نسبة الـ $50\%$ الوسطى من التلاميذ في كل مادة. \nuqta{1.5}
\item في أي المادتين كانت نتائج التلاميذ أكثر تشتتاً؟ علّل. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. المدى والمدى الربيعي:}
\begin{itemize}
\item الرياضيات:
المدى $E_1 = 19 - 3 = 16$.
المدى الربيعي $IQR_1 = Q_3 - Q_1 = 15 - 8 = 7$. \leavevmode\radarnuqta{1.0}
\item الفيزياء:
المدى $E_2 = 17 - 6 = 11$.
المدى الربيعي $IQR_2 = Q_3 - Q_1 = 13 - 9 = 4$. \leavevmode\radarnuqta{1.0}
\end{itemize}

\khatwa{2. تفسير نسبة الـ $50\%$ الوسطى:}
تمثل النسبة المحصورة بين $Q_1$ و $Q_3$:
\begin{itemize}
\item في الرياضيات: $50\%$ من التلاميذ علاماتهم محصورة بين $8$ و $15$.
\item في الفيزياء: $50\%$ من التلاميذ علاماتهم محصورة بين $9$ و $13$.
\end{itemize} \leavevmode\radarnuqta{1.5}

\khatwa{3. مقارنة التشتت:}
علامات مادة \textbf{الرياضيات أكثر تشتتاً} لأن مداها ($16 > 11$) ومداها الربيعي ($7 > 4$) أكبر بكثير من الفيزياء، مما يدل على وجود فوارق كبيرة بين التلاميذ في الرياضيات مقارنة بالفيزياء الأكثر تجانساً. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "1as-t3-ikhtibar-tri-stat-fada",
        "n": 6,
        "points": "05",
        "title": "الارتباط الخطي لمؤشرات السلاسل والتحويلات الخطية $y = ax + b$",
        "fig": false,
        "kind": "",
        "chapters": ["الإحصاء الوصفي"],
        "tex": r"""لتكن سلسلة إحصائية $X$ وسطها الحسابي $\bar{x} = 12$ وانحرافها المعياري $\sigma_x = 2.5$.
نحوّل قيم السلسلة بعلاقة خطية: $y_i = 1.2 x_i + 3$.
\begin{enumerate}
\item احسب الوسط الحسابي الجديد $\bar{y}$ للسلسلة $Y$. \nuqta{2}
\item احسب الانحراف المعياري الجديد $\sigma_y$ للسلسلة $Y$. \nuqta{2}
\item ما هو التباين $V_y$؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الوسط الحسابي الجديد:}
\tadhkir{إذا كانت $Y = aX + b$، فإن: $\bar{y} = a\bar{x} + b$.}
\[
\bar{y} = 1.2 \times 12 + 3 = 14.4 + 3 = 17.4 \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. الانحراف المعياري الجديد:}
\tadhkir{إذا كانت $Y = aX + b$، فإن: $\sigma_y = |a|\sigma_x$ (الثابت $b$ لا يؤثر على التشتت).}
\[
\sigma_y = |1.2| \times 2.5 = 1.2 \times 2.5 = 3 \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. التباين الجديد:}
\[
V_y = \sigma_y^2 = 3^2 = 9 \leavevmode\radarnuqta{1.0}
\]
(أو $V_y = a^2 V_x = 1.2^2 \times 2.5^2 = 1.44 \times 6.25 = 9$).
\end{solution}"""
    },
    {
        "doc": "1as-t3-ikhtibar-tri-stat-fada",
        "n": 7,
        "points": "05",
        "title": "تطبيق المثلثات والإحصاء في مسألة مشتركة شاملة",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب المثلثي"],
        "tex": r"""\begin{enumerate}
\item احسب القيمة المضبوطة للمجموع:
\[
A = \cos\left(\frac{\pi}{7}\right) + \cos\left(\frac{2\pi}{7}\right) + \cos\left(\frac{5\pi}{7}\right) + \cos\left(\frac{6\pi}{7}\right)
\] \nuqta{2.5}
\item حل في المجال $[-\pi; \pi]$ المعادلة: $2\sin\left(x - \dfrac{\pi}{4}\right) = 1$. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب المجموع $A$ بالزوايا المتكاملة:}
نلاحظ أن:
\begin{itemize}
\item $\dfrac{6\pi}{7} = \pi - \dfrac{\pi}{7} \implies \cos\left(\dfrac{6\pi}{7}\right) = -\cos\left(\dfrac{\pi}{7}\right)$.
\item $\dfrac{5\pi}{7} = \pi - \dfrac{2\pi}{7} \implies \cos\left(\dfrac{5\pi}{7}\right) = -\cos\left(\dfrac{2\pi}{7}\right)$.
\end{itemize}
نعوض في $A$:
\[
A = \cos\left(\frac{\pi}{7}\right) + \cos\left(\frac{2\pi}{7}\right) - \cos\left(\frac{2\pi}{7}\right) - \cos\left(\frac{\pi}{7}\right) = 0 \leavevmode\radarnuqta{2.5}
\]

\khatwa{2. حل المعادلة على $[-\pi; \pi]$:}
\[
\sin\left(x - \frac{\pi}{4}\right) = \frac{1}{2} = \sin\left(\frac{\pi}{6}\right)
\]
إذن:
\begin{enumerate}
\item $x - \dfrac{\pi}{4} = \dfrac{\pi}{6} \implies x = \dfrac{\pi}{6} + \dfrac{\pi}{4} = \dfrac{2\pi + 3\pi}{12} = \dfrac{5\pi}{12}$. \leavevmode\radarnuqta{1.25}
\item $x - \dfrac{\pi}{4} = \pi - \dfrac{\pi}{6} = \dfrac{5\pi}{6} \implies x = \dfrac{5\pi}{6} + \dfrac{\pi}{4} = \dfrac{10\pi + 3\pi}{12} = \dfrac{13\pi}{12}$.
بما أن $\dfrac{13\pi}{12} > \pi$، نطرح دورة: $\dfrac{13\pi}{12} - 2\pi = -\dfrac{11\pi}{12} \in [-\pi; \pi]$. \leavevmode\radarnuqta{1.25}
\end{enumerate}
إذن: $S = \left\{-\dfrac{11\pi}{12}, \dfrac{5\pi}{12}\right\}$.
\end{solution}"""
    }
]
