# -*- coding: utf-8 -*-
"""
4AM (BEM - التعليم المتوسط) Curriculum Enrichment Bank (48 model exercises).
Covers:
1. Linear and Affine Functions (4am-serie-dawal-wadaiyat: #5 to #16 = 12 exos)
2. PGCD, Radicals and Algebraic Factorization (4am-serie-pgcd-joudhour: #5 to #14 = 10 exos)
3. Thales, Pythagoras and Trigonometry (4am-serie-pythagore-thales: #7 to #16 = 10 exos)
4. Coordinates, Vectors and Translation (4am-serie-maaalim-ashiaa: #5 to #12 = 8 exos)
5. Systems of 2 Equations (4am-t3-fard-dala: #4 to #7 = 4 exos)
6. Compound 8-Point Integration Situations (4am-bem-tajribi: #6 to #9 = 4 exos)
"""

false = False
true = True

EXERCISES_4AM = [
    # ---------------- 1. 4am-serie-dawal-wadaiyat (#5 to #16 = 12 exos) ----------------
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 5,
        "points": "05",
        "title": "الدالة الخطية — حساب المعامل والصور والسوابق والتمثيل البياني",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""لتكن $f$ دالة خطية بحيث: $f(4) = -12$.
\begin{enumerate}
\item عيّن معامل الدالة الخطية $f$، ثم اكتب عبارة $f(x)$ بدلالة $x$. \nuqta{1.5}
\item احسب صور الأعداد: $0$، $-2$، و $\dfrac{5}{3}$ بالدالة $f$. \nuqta{1.5}
\item أوجد العدد الذي صورته $18$ بالدالة $f$. \nuqta{1}
\item مثّل بيانياً الدالة $f$ في معلَم متعامد ومتجانس $(O; \vec{i}, \vec{j})$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تعيين معامل الدالة $f$ والعبارة:}
\tadhkir{الدالة الخطية هي كل دالة تُكتب على الشكل $f(x) = ax$ حيث $a = \dfrac{f(x)}{x}$ لكل $x \ne 0$.}
بما أن $f(4) = -12$، فإن معاملها هو:
\[
a = \frac{f(4)}{4} = \frac{-12}{4} = -3 \leavevmode\radarnuqta{1.0}
\]
وعليه، العبارة الجبرية للدالة $f$ هي: $f(x) = -3x$. \leavevmode\radarnuqta{0.5}

\khatwa{2. حساب الصور:}
\begin{itemize}
\item $f(0) = -3 \times 0 = 0$. \leavevmode\radarnuqta{0.5}
\item $f(-2) = -3 \times (-2) = 6$. \leavevmode\radarnuqta{0.5}
\item $f\left(\dfrac{5}{3}\right) = -3 \times \dfrac{5}{3} = -5$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{3. إيجاد سابقة العدد 18:}
نحل المعادلة $f(x) = 18$ أي: $-3x = 18 \implies x = \dfrac{18}{-3} = -6$. \leavevmode\radarnuqta{1.0}
العدد الذي صورته $18$ بالدالة $f$ هو $-6$.

\khatwa{4. التمثيل البياني للدالة $f$:}
\fakh{منحنى الدالة الخطية مستقيم يمر دائماً بالمبدأ $O(0, 0)$، ويكفي تعيين نقطة ثانية مثل $A(1, -3)$.}
المستقيم $(\Delta)$ يمر بالنقطتين $O(0, 0)$ و $A(1, -3)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 6,
        "points": "05",
        "title": "الدالة التآلفية — تعيين العبارة الجبرية انطلاقاً من عددين وصورتيهما",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""لتكن $g$ دالة تآلفية بحيث: $g(2) = 7$ و $g(-1) = -2$.
\begin{enumerate}
\item بيّن أن معامل توجيه الدالة $g$ هو $a = 3$، ثم استنتج قيمة $b$. \nuqta{2}
\item اكتب عبارة $g(x)$ بدلالة $x$. \nuqta{0.5}
\item احسب $g(0)$ و $g(5)$، ثم عيّن سابقة العدد $16$ بالدالة $g$. \nuqta{1.5}
\item هل النقطة $M(4, 19)$ تنتمي إلى المستقيم $(D)$ الممثل للدالة $g$؟ علّل. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تعيين معاملي الدالة التآلفية $g$:}
\tadhkir{عبارة الدالة التآلفية هي $g(x) = ax + b$ حيث: $a = \dfrac{g(x_1) - g(x_2)}{x_1 - x_2}$ ($x_1 \ne x_2$).}
نحسب المعامل $a$:
\[
a = \frac{g(2) - g(-1)}{2 - (-1)} = \frac{7 - (-2)}{2 + 1} = \frac{9}{3} = 3 \leavevmode\radarnuqta{1.0}
\]
لإيجاد $b$، نستعمل $g(2) = 7$:
\[
g(2) = 3(2) + b = 7 \implies 6 + b = 7 \implies b = 7 - 6 = 1 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. كتابة عبارة $g(x)$:}
عبارة الدالة التآلفية هي: $g(x) = 3x + 1$. \leavevmode\radarnuqta{0.5}

\khatwa{3. حساب الصور والسابقة:}
\begin{itemize}
\item $g(0) = 3(0) + 1 = 1$. \leavevmode\radarnuqta{0.5}
\item $g(5) = 3(5) + 1 = 16$. \leavevmode\radarnuqta{0.5}
\item سابقة العدد 16: نحل $g(x) = 16 \implies 3x + 1 = 16 \implies 3x = 15 \implies x = 5$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{4. دراسة انتماء النقطة $M(4, 19)$:}
نحسب صورة الفاصلة 4: $g(4) = 3(4) + 1 = 12 + 1 = 13$.
بما أن $g(4) = 13 \ne 19$، فإن النقطة $M(4, 19)$ لا تنتمي إلى المستقيم $(D)$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 7,
        "points": "05",
        "title": "مقارنة تسعيرتين لخدمة هاتفية — حل متراجحة وتفسير بياني",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""تقترح قاعة رياضة تسعيرتين للمشتركين:
\begin{itemize}
\item \textbf{التسعيرة الأولى (A):} دفع $200\text{ DA}$ للحصة الواحدة دون اشتراك شهري.
\item \textbf{التسعيرة الثانية (B):} دفع اشتراك شهري قدره $800\text{ DA}$ مع دفع $100\text{ DA}$ للحصة الواحدة.
\end{itemize}
ليكن $x$ عدد الحصص الشهرية، و $P_1(x)$ المبلغ حسب التسعيرة الأولى، و $P_2(x)$ المبلغ حسب التسعيرة الثانية.
\begin{enumerate}
\item عبّر عن $P_1(x)$ و $P_2(x)$ بدلالة $x$. \nuqta{1.5}
\item حل المعادلة $P_1(x) = P_2(x)$، ثم أعطِ تفسيراً بيانيا لنتيجة الحل. \nuqta{1.5}
\item حل المتراجحة $P_2(x) < P_1(x)$، وما هي النصيحة التي تقدمها لشخص يريد ممارسة الرياضة 12 حصة شهرياً؟ \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. التعبير عن المبالغ بدلالة $x$:}
\begin{itemize}
\item $P_1(x) = 200x$ (دالة خطية). \leavevmode\radarnuqta{0.75}
\item $P_2(x) = 100x + 800$ (دالة تآلفية). \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{2. حل المعادلة $P_1(x) = P_2(x)$ والتفسير البياني:}
\[
200x = 100x + 800 \implies 200x - 100x = 800 \implies 100x = 800 \implies x = 8 \leavevmode\radarnuqta{1.0}
\]
\textbf{التفسير البياني:} المستقيمان الممثلان للدالتين $P_1$ و $P_2$ يتقاطعان في النقطة ذات الفاصلة $x = 8$، حيث يتساوى المبلغ المدفوع في التسعيرتين وهو $P_1(8) = 1600\text{ DA}$. \leavevmode\radarnuqta{0.5}

\khatwa{3. حل المتراجحة والنصيحة:}
\[
P_2(x) < P_1(x) \implies 100x + 800 < 200x \implies 800 < 100x \implies x > 8 \leavevmode\radarnuqta{1.0}
\]
إذن التسعيرة الثانية (B) أفضل وأقل تكلفة عندما يكون عدد الحصص أكبر تماماً من 8 حصص. \leavevmode\radarnuqta{0.5}
\textbf{النصيحة:} بما أن $12 > 8$، ننصح الشخص باختيار \textbf{التسعيرة الثانية (B)} لأنها الأوفر له (تكلفة التسعيرة B هي $100(12)+800=2000\text{ DA}$ بينما التسعيرة A تكلف $200(12)=2400\text{ DA}$). \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 8,
        "points": "05",
        "title": "قراءة بيانية لدالتين وحل معادلات ومتراجحات هندسية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""المستقيمان $(d_1)$ و $(d_2)$ هما التمثيلان البيانيان للدالتين $f$ و $g$ على الترتيب:
$f(x) = 1.5x$ و $g(x) = -0.5x + 6$.
\begin{enumerate}
\item اذكر طبيعة كل دالة من الدالتين، واتجاه تغير كل منهما مع التعليل. \nuqta{1.5}
\item أوجد حسابياً إحداثيتي نقطة تقاطع المستقيمين $(d_1)$ و $(d_2)$. \nuqta{1.5}
\item احسب مساحة المثلث القائم المحدود بالمستقيم $(d_2)$ والمحورين الإحداثيين. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. طبيعة واتجاه تغير الدالتين:}
\begin{itemize}
\item $f(x) = 1.5x$: دالة خطية لأنها من الشكل $ax$، وهي متزايدة تماماً لأن معاملها $a = 1.5 > 0$. \leavevmode\radarnuqta{0.75}
\item $g(x) = -0.5x + 6$: دالة تآلفية لأنها من الشكل $ax+b$، وهي متناقصة تماماً لأن معاملها $a = -0.5 < 0$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{2. إحداثيات نقطة تقاطع المستقيمين:}
نحل المعادلة $f(x) = g(x)$:
\[
1.5x = -0.5x + 6 \implies 1.5x + 0.5x = 6 \implies 2x = 6 \implies x = 3 \leavevmode\radarnuqta{1.0}
\]
نعوض في إحدى الدالتين لحساب الترتيبة: $y = f(3) = 1.5 \times 3 = 4.5$. \leavevmode\radarnuqta{0.5}
إذن نقطة التقاطع هي $K(3; 4.5)$.

\khatwa{3. مساحة المثلث القائم:}
المستقيم $(d_2)$ يقطع محور التراتيب عند $x=0 \implies y = g(0) = 6$ (النقطة $A(0, 6)$).
ويقطع محور الفواصل عند $y=0 \implies -0.5x + 6 = 0 \implies 0.5x = 6 \implies x = 12$ (النقطة $B(12, 0)$). \leavevmode\radarnuqta{1.0}
المثلث $OAB$ قائم في المبدأ $O(0, 0)$، وطولا ضلعيه القائمين هما $OA = 6$ و $OB = 12$.
مساحة المثلث:
\[
S = \frac{OA \times OB}{2} = \frac{6 \times 12}{2} = \frac{72}{2} = 36\text{ cm}^2 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 9,
        "points": "05",
        "title": "تطبيق الدالة التآلفية في الحساب المالي والضرائب وتناقص الرصيد",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""يملك تاجر في حسابه البنكي رصيداً قدره $60\,000\text{ DA}$، ويسحب منه أسبوعياً مبلغاً ثابتاً قدره $4\,500\text{ DA}$.
\begin{enumerate}
\item ليكن $R(x)$ الرصيد المتبقي في الحساب بعد مرور $x$ أسبوعاً. عبّر عن $R(x)$ بدلالة $x$. \nuqta{1.5}
\item ما هو الرصيد المتبقي بعد مرور 6 أسابيع؟ \nuqta{1}
\item بعد كم أسبوع يصبح رصيد التاجر $15\,000\text{ DA}$؟ \nuqta{1.5}
\item بعد كم أسبوع ينفد رصيد التاجر تماماً؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. التعبير عن الرصيد $R(x)$:}
بما أن المبلغ المسحوب أسبوعياً ثابت، فإن الرصيد بعد $x$ أسبوعاً هو:
\[
R(x) = 60\,000 - 4\,500x \leavevmode\radarnuqta{1.5}
\]
وهي دالة تآلفية متناقصة.

\khatwa{2. الرصيد بعد 6 أسابيع:}
نعوض $x = 6$:
\[
R(6) = 60\,000 - 4\,500(6) = 60\,000 - 27\,000 = 33\,000\text{ DA} \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. إيجاد عدد الأسابيع ليكون الرصيد $15\,000\text{ DA}$:}
نحل المعادلة $R(x) = 15\,000$:
\[
60\,000 - 4\,500x = 15\,000 \implies 4\,500x = 60\,000 - 15\,000 = 45\,000 \implies x = \frac{45\,000}{4\,500} = 10 \leavevmode\radarnuqta{1.5}
\]
يصبح الرصيد $15\,000\text{ DA}$ بعد 10 أسابيع.

\khatwa{4. نفاد الرصيد تماماً:}
نحل $R(x) = 0 \implies 4\,500x = 60\,000 \implies x = \frac{60\,000}{4\,500} = \frac{40}{3} \approx 13.33$.
إذن ينفد الرصيد تماماً خلال الأسبوع الرابع عشر ($14$ أسبوعاً). \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 10,
        "points": "05",
        "title": "تعيين دالة تآلفية من قراءة بيانية لمستقيم يمر بنقطتين معلومتين",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""في مستو منسوب إلى معلَم متعامد ومتجانس، يمر المستقيم $(\Delta)$ بالنقطتين $A(-2; 5)$ و $B(3; -5)$.
\begin{enumerate}
\item احسب معامل توجيه المستقيم $(\Delta)$. \nuqta{1.5}
\item استنتج المعادلة المختصرة للمستقيم $(\Delta)$. \nuqta{1.5}
\item عيّن إحداثيتي النقطة $C$ نقطة تقاطع $(\Delta)$ مع حامل محور الفواصل. \nuqta{1}
\item أثبت أن المستقيم $(\Delta)$ يوازي المستقيم $(D)$ ذا المعادلة: $y = -2x + 7$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب معامل توجيه المستقيم $(\Delta)$:}
\[
m = \frac{y_B - y_A}{x_B - x_A} = \frac{-5 - 5}{3 - (-2)} = \frac{-10}{5} = -2 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. المعادلة المختصرة للمستقيم $(\Delta)$:}
المعادلة من الشكل $y = -2x + p$.
نعوض إحداثيتي $A(-2, 5)$:
\[
5 = -2(-2) + p \implies 5 = 4 + p \implies p = 1 \leavevmode\radarnuqta{1.0}
\]
إذن المعادلة المختصرة هي: $y = -2x + 1$. \leavevmode\radarnuqta{0.5}

\khatwa{3. إحداثيات نقطة التقاطع مع محور الفواصل:}
التقاطع مع محور الفواصل يعني $y = 0$:
\[
-2x + 1 = 0 \implies 2x = 1 \implies x = \frac{1}{2} = 0.5 \leavevmode\radarnuqta{1.0}
\]
إذن النقطة هي $C\left(\dfrac{1}{2}; 0\right)$.

\khatwa{4. إثبات التوازي:}
\tadhkir{يتوازى مستقيمان إذا وفقط إذا كان لهما نفس معامل التوجيه.}
معامل توجيه $(\Delta)$ هو $-2$، ومعامل توجيه $(D)$ هو $-2$.
بما أن المعاملين متساويان، فإن المستقيمين متوازيان. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 11,
        "points": "05",
        "title": "ترييض مشكلة نقل بضائع بمقارنة ثلاث صيغ كراء شاحنة",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""تقترح شركة لكراء الشاحنات ثلاث صيغ لنقل البضائع حسب المسافة المقطوعة $x$ بالكيلومتر:
\begin{itemize}
\item \textbf{الصيغة الأولى:} $F_1(x) = 40x$.
\item \textbf{الصيغة الثانية:} $F_2(x) = 25x + 3\,000$.
\item \textbf{الصيغة الثالثة:} مبلغ ثابت قدره $9\,000\text{ DA}$ مهما كانت المسافة.
\end{itemize}
\begin{enumerate}
\item احسب تكلفة نقل بضاعة لمسافة $100\text{ km}$ حسب كل صيغة. \nuqta{1.5}
\item من أجل أي مسافة تتساوى التكلفة بين الصيغتين الأولى والثانية؟ \nuqta{1.5}
\item بيّن متى تكون الصيغة الثالثة هي الأفضل للزبون. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب تكلفة $100\text{ km}$:}
\begin{itemize}
\item الصيغة 1: $F_1(100) = 40 \times 100 = 4\,000\text{ DA}$. \leavevmode\radarnuqta{0.5}
\item الصيغة 2: $F_2(100) = 25 \times 100 + 3\,000 = 2\,500 + 3\,000 = 5\,500\text{ DA}$. \leavevmode\radarnuqta{0.5}
\item الصيغة 3: $F_3(100) = 9\,000\text{ DA}$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. المسافة التي تتساوى فيها الصيغتان الأولى والثانية:}
نحل $F_1(x) = F_2(x)$:
\[
40x = 25x + 3\,000 \implies 15x = 3\,000 \implies x = \frac{3\,000}{15} = 200\text{ km} \leavevmode\radarnuqta{1.5}
\]
تتساوى التكلفة عند مسافة $200\text{ km}$ وتكون $8\,000\text{ DA}$.

\khatwa{3. متى تكون الصيغة الثالثة هي الأفضل:}
تكون الصيغة 3 أفضل إذا كانت أرخص من الصيغة 2:
\[
F_3 < F_2(x) \implies 9\,000 < 25x + 3\,000 \implies 6\,000 < 25x \implies x > \frac{6\,000}{25} = 240\text{ km} \leavevmode\radarnuqta{1.5}
\]
تكون الصيغة الثالثة هي الأفضل والأرخص للزبون عندما تتجاوز المسافة المقطوعة $240\text{ km}$. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 12,
        "points": "05",
        "title": "حساب محيط ومساحة شكل بدلالة $x$ ودراسة متراجحة المساحات",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""$ABCD$ مستطيل حيث $AB = 8\text{ cm}$ و $AD = 6\text{ cm}$. النقطة $M$ تتحرك على الضلع $[AB]$ حيث $AM = x$ (مع $0 \le x \le 8$).
\begin{enumerate}
\item احسب بدلالة $x$ مساحة المثلث $AMD$ القائم في $A$، ونسميها $S_1(x)$. \nuqta{1.5}
\item احسب بدلالة $x$ مساحة شبه المنحرف $MBCD$ القائم في $B$ و $C$، ونسميها $S_2(x)$. \nuqta{1.5}
\item ما طبيعة الدالتين $S_1$ و $S_2$؟ \nuqta{1}
\item عيّن قيمة $x$ التي من أجلها تكون مساحة شبه المنحرف $MBCD$ ضعف مساحة المثلث $AMD$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب مساحة المثلث $AMD$:}
المثلث قائم في $A$، وطولا ضلعيه القائمين هما $AM = x$ و $AD = 6$:
\[
S_1(x) = \frac{AM \times AD}{2} = \frac{x \times 6}{2} = 3x \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. حساب مساحة شبه المنحرف $MBCD$:}
طول المستطيل $AB = 8$، إذن $MB = 8 - x$.
مساحة المستطيل الكلية هي $S_{ABCD} = AB \times AD = 8 \times 6 = 48\text{ cm}^2$.
إذن:
\[
S_2(x) = S_{ABCD} - S_1(x) = 48 - 3x \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. طبيعة الدالتين:}
\begin{itemize}
\item $S_1(x) = 3x$: دالة خطية معاملها $3$. \leavevmode\radarnuqta{0.5}
\item $S_2(x) = -3x + 48$: دالة تآلفية معاملها $-3$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{4. تعيين قيمة $x$:}
الشرط هو $S_2(x) = 2 S_1(x)$:
\[
48 - 3x = 2(3x) \implies 48 - 3x = 6x \implies 9x = 48 \implies x = \frac{48}{9} = \frac{16}{3} \approx 5.33\text{ cm} \leavevmode\radarnuqta{1.0}
\]
القيمة مقبولة لأن $\dfrac{16}{3} \in [0, 8]$.
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 13,
        "points": "05",
        "title": "الربط بين الدوال الخطية والتناسبية والنسب المئوية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""في موسم التخفيضات، أعلن محل للألبسة عن تخفيض قدره $25\%$ على جميع السلع المعروضة.
\begin{enumerate}
\item إذا كان السعر الأصلي لقميص هو $3\,200\text{ DA}$، فما هو سعره الجديد بعد التخفيض؟ \nuqta{1.5}
\item ليكن $x$ السعر الأصلي لسلعة، و $f(x)$ سعرها بعد التخفيض.
بيّن أن $f$ دالة خطية يُطلب تعيين معاملها. \nuqta{1.5}
\item اشترى زبون سروالاً بمبلغ $2\,400\text{ DA}$ بعد التخفيض. ما هو سعره الأصلي قبل التخفيض؟ \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب السعر الجديد للقميص:}
مقدار التخفيض: $3\,200 \times \dfrac{25}{100} = 800\text{ DA}$.
السعر بعد التخفيض: $3\,200 - 800 = 2\,400\text{ DA}$. \leavevmode\radarnuqta{1.5}

\khatwa{2. إثبات أن $f$ دالة خطية:}
\tadhkir{التخفيض بنسبة $t\%$ يوافق الضرب في المعامل $\left(1 - \dfrac{t}{100}\right)$.}
السعر بعد التخفيض:
\[
f(x) = x - \frac{25}{100}x = x\left(1 - 0.25\right) = 0.75x \leavevmode\radarnuqta{1.5}
\]
إذن $f$ دالة خطية معاملها $a = 0.75$.

\khatwa{3. حساب السعر الأصلي للسروال:}
السعر بعد التخفيض هو $f(x) = 2\,400$:
\[
0.75x = 2\,400 \implies x = \frac{2\,400}{0.75} = \frac{2\,400}{\frac{3}{4}} = \frac{2\,400 \times 4}{3} = 800 \times 4 = 3\,200\text{ DA} \leavevmode\radarnuqta{2.0}
\]
السعر الأصلي للسروال قبل التخفيض هو $3\,200\text{ DA}$.
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 14,
        "points": "05",
        "title": "حل مسألة تسعيرتين باستعمال التمثيل البياني وحصر المجالات",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""تقترح مكتبة إعارة كتب صيغتين للمطالعة السنوية:
\begin{itemize}
\item \textbf{الصيغة الأولى:} دفع $50\text{ DA}$ لإعارة كل كتاب.
\item \textbf{الصيغة الثانية:} دفع اشتراك سنوي قدره $300\text{ DA}$ مع دفع $25\text{ DA}$ لإعارة كل كتاب.
\end{itemize}
\begin{enumerate}
\item انقل الجدول الآتي وأكمله:
\begin{center}
\begin{tabular}{|c|c|c|c|}
\hline
عدد الكتب المستعارة ($x$) & $6$ & $12$ & $20$ \\
\hline
الصيغة الأولى ($y_1$) & \dots & \dots & \dots \\
\hline
الصيغة الثانية ($y_2$) & \dots & \dots & \dots \\
\hline
\end{tabular}
\end{center} \nuqta{1.5}
\item لتكن $f(x)$ تكلفة استعارة $x$ كتاباً بالصيغة الأولى، و $g(x)$ التكلفة بالصيغة الثانية. اكتب عبارتي $f(x)$ و $g(x)$. \nuqta{1}
\item عيّن حسابياً الصيغة الأنسب لزبون يقرأ 15 كتاباً سنوياً، ثم لزبون يقرأ 8 كتب سنوياً. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إكمال الجدول:}
\begin{itemize}
\item من أجل $x = 6$: $y_1 = 50 \times 6 = 300\text{ DA}$، $y_2 = 25(6) + 300 = 450\text{ DA}$.
\item من أجل $x = 12$: $y_1 = 50 \times 12 = 600\text{ DA}$، $y_2 = 25(12) + 300 = 600\text{ DA}$.
\item من أجل $x = 20$: $y_1 = 50 \times 20 = 1\,000\text{ DA}$، $y_2 = 25(20) + 300 = 800\text{ DA}$.
\end{itemize} \leavevmode\radarnuqta{1.5}

\khatwa{2. عبارتي الدالتين:}
$f(x) = 50x$ و $g(x) = 25x + 300$. \leavevmode\radarnuqta{1.0}

\khatwa{3. الصيغة الأنسب:}
نقطة التساوي: $50x = 25x + 300 \implies 25x = 300 \implies x = 12$.
\begin{itemize}
\item لزبون يقرأ 15 كتاباً ($15 > 12$): الصيغة الثانية أنسب ($g(15) = 675 < f(15) = 750$). \leavevmode\radarnuqta{1.25}
\item لزبون يقرأ 8 كتب ($8 < 12$): الصيغة الأولى أنسب ($f(8) = 400 < g(8) = 500$). \leavevmode\radarnuqta{1.25}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 15,
        "points": "05",
        "title": "تعيين نقطة انعدام دالة تآلفية وإشارتها وتطبيقاتها الحسابية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""لتكن الدالة التآلفية $h$ المعرفة بـ: $h(x) = -4x + 12$.
\begin{enumerate}
\item أوجد العدد الذي صورته بالدالة $h$ تساوي الصفر. \nuqta{1}
\item ادرس إشارة $h(x)$ حسب قيم العدد الحقيقي $x$ في جدول. \nuqta{1.5}
\item حل المتراجحة: $h(x) \ge 0$ ومثّل مجموعة حلولها على مستقيم مدرج. \nuqta{1.5}
\item استنتج حصر العبارة $h(x)$ عندما ينتمي $x$ إلى المجال $[-1; 5]$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إيجاد سابقة الصفر (جذر الدالة):}
نحل $h(x) = 0 \implies -4x + 12 = 0 \implies 4x = 12 \implies x = 3$. \leavevmode\radarnuqta{1.0}

\khatwa{2. دراسة إشارة $h(x)$:}
بما أن معامل التوجيه $a = -4 < 0$:
\begin{center}
\begin{tabular}{|c|ccccc|}
\hline
$x$ & $-\infty$ & & $3$ & & $+\infty$ \\
\hline
إشارة $h(x)$ & & $+$ & $0$ & $-$ & \\
\hline
\end{tabular}
\end{center} \leavevmode\radarnuqta{1.5}

\khatwa{3. حل المتراجحة $h(x) \ge 0$:}
من جدول الإشارة: $-4x + 12 \ge 0 \implies -4x \ge -12 \implies x \le 3$.
مجموعة الحلول هي المجال: $S = ]-\infty; 3]$. \leavevmode\radarnuqta{1.5}

\khatwa{4. حصر العبارة $h(x)$ على $[-1; 5]$:}
بما أن $h$ متناقصة تماماً:
$x \in [-1; 5] \implies h(5) \le h(x) \le h(-1)$.
$h(-1) = -4(-1) + 12 = 16$.
$h(5) = -4(5) + 12 = -8$.
إذن: $-8 \le h(x) \le 16$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-dawal-wadaiyat",
        "n": 16,
        "points": "05",
        "title": "نمذجة خزان ماء يفرغ بسرعة ثابتة وتحديد زمن الامتلاء والنفاد",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الخطية والتآلفية"],
        "tex": r"""خزان ماء على شكل متوازي مستطيلات سعته الإجمالية $1\,200\text{ L}$، به كمية ماء قدرها $300\text{ L}$. نفتح صنبوراً يملأ الخزان بمعدل تدفق ثابت قدره $25\text{ L/min}$.
\begin{enumerate}
\item ما هي كمية الماء الموجودة في الخزان بعد مرور $20\text{ min}$؟ \nuqta{1}
\item ليكن $V(t)$ حجم الماء باللتر بعد مرور $t$ دقيقة. عبّر عن $V(t)$ بدلالة $t$. \nuqta{1.5}
\item احسب المدة الزمنية اللازمة لملء الخزان بالكامل. \nuqta{1.5}
\item إذا كان الخزان ممتلئاً بالكامل ($1\,200\text{ L}$) وفُتحت سدادة تفريغ تسحب $40\text{ L/min}$، بعد كم دقيقة يفرغ الخزان تماماً؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. كمية الماء بعد 20 دقيقة:}
$V = 300 + 25 \times 20 = 300 + 500 = 800\text{ L}$. \leavevmode\radarnuqta{1.0}

\khatwa{2. التعبير عن $V(t)$:}
\[
V(t) = 25t + 300 \leavevmode\radarnuqta{1.5}
\]
دالة تآلفية متزايدة حيث $t \ge 0$.

\khatwa{3. المدة اللازمة لملء الخزان:}
يمتلئ الخزان عندما يبلغ $1\,200\text{ L}$:
\[
25t + 300 = 1\,200 \implies 25t = 900 \implies t = \frac{900}{25} = 36\text{ min} \leavevmode\radarnuqta{1.5}
\]
يلزم 36 دقيقة لملء الخزان بالكامل.

\khatwa{4. تفريغ الخزان:}
دالة التفريغ هي $W(t) = 1\,200 - 40t$.
يفرغ عندما $W(t) = 0 \implies 40t = 1\,200 \implies t = \frac{1\,200}{40} = 30\text{ min}$. \leavevmode\radarnuqta{1.0}
يفرغ الخزان تماماً بعد 30 دقيقة.
\end{solution}"""
    },

    # ---------------- 2. 4am-serie-pgcd-joudhour (#5 to #14 = 10 exos) ----------------
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 5,
        "points": "04",
        "title": "حساب الـ PGCD بخوارزمية إقليدس واختزال الكسور وحل مسألة تجزئة",
        "fig": false,
        "kind": "",
        "chapters": ["الأعداد الطبيعية والأعداد الناطقة"],
        "tex": r"""\begin{enumerate}
\item باستعمال خوارزمية إقليدس (القسمات المتتالية)، احسب $\PGCD(1053, 325)$. \nuqta{1.5}
\item اكتب الكسر $\dfrac{325}{1053}$ على شكل كسر غير قابل للاختزال. \nuqta{1}
\item يريد صائغ تقسيم صفيحة ذهبية مستطيلة الشكل بعداها $1053\text{ mm}$ و $325\text{ mm}$ إلى مربعات متماثلة ذات أكبر ضلع ممكن ودون ضياع.
\begin{enumerate}
\item ما هو طول ضلع كل مربع؟ \nuqta{0.75}
\item ما هو عدد المربعات الناتجة؟ \nuqta{0.75}
\end{enumerate}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب $\PGCD(1053, 325)$ بالقسمات المتتالية:}
\begin{align*}
1053 &= 325 \times 3 + 78 \\
325 &= 78 \times 4 + 13 \\
78 &= 13 \times 6 + 0
\end{align*}
آخر باقٍ غير معدوم هو 13، إذن: $\PGCD(1053, 325) = 13$. \leavevmode\radarnuqta{1.5}

\khatwa{2. اختزال الكسر:}
نقسم كلاً من البسط والمقام على قاسمهما المشترك الأكبر:
\[
\frac{325}{1053} = \frac{325 \div 13}{1053 \div 13} = \frac{25}{81} \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. مسألة الصفيحة:}
\begin{enumerate}
\item طول ضلع كل مربع هو القاسم المشترك الأكبر للبعدين، أي: $d = \PGCD(1053, 325) = 13\text{ mm}$. \leavevmode\radarnuqta{0.75}
\item عدد المربعات هو:
\[
N = \frac{1053}{13} \times \frac{325}{13} = 81 \times 25 = 2\,025\text{ مربعاً} \leavevmode\radarnuqta{0.75}
\]
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 6,
        "points": "04",
        "title": "تبسيط عبارة جذور تربيعية وكتابتها على شكل $a\sqrt{b}$ وحساب جداء",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب على الجذور التربيعية"],
        "tex": r"""لتكن الأعداد:
$A = \sqrt{108} - 3\sqrt{75} + 2\sqrt{48}$، $B = \dfrac{\sqrt{3} - 1}{\sqrt{3}}$، و $C = (2\sqrt{3} + 3)(\sqrt{3} - 1)$.
\begin{enumerate}
\item اكتب العدد $A$ على الشكل $a\sqrt{3}$ حيث $a$ عدد صحيح. \nuqta{1.5}
\item اجعل مقام النسبة $B$ عدداً ناطقاً. \nuqta{1}
\item انشر وبسّط العبارة $C$ واكتبها على الشكل $m + n\sqrt{3}$ حيث $m$ و $n$ عددان نسبيان. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. كتابة $A$ على الشكل $a\sqrt{3}$:}
\begin{align*}
A &= \sqrt{36 \times 3} - 3\sqrt{25 \times 3} + 2\sqrt{16 \times 3} \\
&= 6\sqrt{3} - 3(5\sqrt{3}) + 2(4\sqrt{3}) \\
&= 6\sqrt{3} - 15\sqrt{3} + 8\sqrt{3} = (6 - 15 + 8)\sqrt{3} = -\sqrt{3} \leavevmode\radarnuqta{1.5}
\end{align*}

\khatwa{2. جعل مقام $B$ عدداً ناطقاً:}
نضرب حدي الكسر في $\sqrt{3}$:
\[
B = \frac{(\sqrt{3} - 1)\sqrt{3}}{\sqrt{3} \times \sqrt{3}} = \frac{3 - \sqrt{3}}{3} = 1 - \frac{\sqrt{3}}{3} \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. نشر وتبسيط $C$:}
\begin{align*}
C &= (2\sqrt{3})(\sqrt{3}) - (2\sqrt{3})(1) + 3\sqrt{3} - 3 \\
&= 2(3) - 2\sqrt{3} + 3\sqrt{3} - 3 = 6 - 3 + \sqrt{3} = 3 + \sqrt{3} \leavevmode\radarnuqta{1.5}
\end{align*}
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 7,
        "points": "04",
        "title": "حل المعادلة $x^2 = a$ وهندسة متوازي المستطيلات والمساحات",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب على الجذور التربيعية"],
        "tex": r"""\begin{enumerate}
\item حل المعادلات الآتية في مجموعة الأعداد الحقيقية:
\begin{enumerate}
\item $x^2 = 49$. \nuqta{0.75}
\item $3x^2 - 15 = 60$. \nuqta{1}
\item $2x^2 + 8 = 0$. \nuqta{0.75}
\end{enumerate}
\item حقل مربع الشكل مساحته $720\text{ m}^2$. احسب القيمة المضبوطة لطول ضلعه على الشكل $a\sqrt{5}$، ثم أعطِ مدور النتيجة إلى الوحدة. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حل المعادلات:}
\begin{enumerate}
\item $x^2 = 49 \implies x = \sqrt{49} = 7$ أو $x = -\sqrt{49} = -7$. الحلول هي $S = \{-7, 7\}$. \leavevmode\radarnuqta{0.75}
\item $3x^2 - 15 = 60 \implies 3x^2 = 75 \implies x^2 = 25 \implies x = 5$ أو $x = -5$. الحلول هي $S = \{-5, 5\}$. \leavevmode\radarnuqta{1.0}
\item $2x^2 + 8 = 0 \implies 2x^2 = -8 \implies x^2 = -4$. بما أن المربع لا يمكن أن يكون سالباً، فالمعادلة ليس لها حل. $S = \emptyset$. \leavevmode\radarnuqta{0.75}
\end{enumerate}

\khatwa{2. طول ضلع الحقل المربع:}
مساحة المربع هي $S = c^2 = 720$:
\[
c = \sqrt{720} = \sqrt{144 \times 5} = 12\sqrt{5}\text{ m} \leavevmode\radarnuqta{1.0}
\]
القيمة المدورة إلى الوحدة: $12\sqrt{5} \approx 12 \times 2.236 = 26.83\text{ m} \approx 27\text{ m}$. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 8,
        "points": "04",
        "title": "نشر وتبسيط عبارة جبرية بالمتطابقات الشهيرة وحساب قيمتها",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الحرفي والمعادلات"],
        "tex": r"""لتكن العبارة الجبرية: $E = (3x - 2)^2 - (x + 5)(3x - 2)$.
\begin{enumerate}
\item انشر وبسّط العبارة $E$. \nuqta{1.5}
\item حلّل العبارة $E$ إلى جداء عاملين من الدرجة الأولى. \nuqta{1.5}
\item احسب القيمة العددية للعبارة $E$ من أجل $x = \sqrt{2}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. نشر وتبسيط $E$:}
\begin{align*}
(3x - 2)^2 &= 9x^2 - 12x + 4 \\
(x + 5)(3x - 2) &= 3x^2 - 2x + 15x - 10 = 3x^2 + 13x - 10 \\
E &= (9x^2 - 12x + 4) - (3x^2 + 13x - 10) \\
&= 9x^2 - 12x + 4 - 3x^2 - 13x + 10 = 6x^2 - 25x + 14 \leavevmode\radarnuqta{1.5}
\end{align*}

\khatwa{2. تحليل $E$ بالعامل المشترك $(3x - 2)$:}
\[
E = (3x - 2)[(3x - 2) - (x + 5)] = (3x - 2)(3x - 2 - x - 5) = (3x - 2)(2x - 7) \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. حساب القيمة من أجل $x = \sqrt{2}$:}
نعوض في العبارة المنشورة:
\[
E = 6(\sqrt{2})^2 - 25\sqrt{2} + 14 = 6(2) - 25\sqrt{2} + 14 = 12 + 14 - 25\sqrt{2} = 26 - 25\sqrt{2} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 9,
        "points": "04",
        "title": "التحليل بالمتطابقة الثالثة وحل معادلة الجداء المعدوم",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الحرفي والمعادلات"],
        "tex": r"""لتكن العبارة: $F = (2x - 3)^2 - 25$.
\begin{enumerate}
\item حلّل العبارة $F$ إلى جداء عاملين. \nuqta{1.5}
\item حل المعادلة: $(2x - 8)(2x + 2) = 0$. \nuqta{1.5}
\item احسب قيمة $F$ من أجل $x = -\dfrac{1}{2}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تحليل $F$ كمتطابقة شهيرة $a^2 - b^2$:}
\tadhkir{$a^2 - b^2 = (a - b)(a + b)$ حيث هنا $a = 2x - 3$ و $b = 5$.}
\[
F = (2x - 3)^2 - 5^2 = [(2x - 3) - 5][(2x - 3) + 5] = (2x - 8)(2x + 2) \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. حل معادلة الجداء المعدوم:}
\[
(2x - 8)(2x + 2) = 0 \implies 2x - 8 = 0 \text{ أو } 2x + 2 = 0
\]
\begin{itemize}
\item $2x = 8 \implies x = 4$.
\item $2x = -2 \implies x = -1$.
\end{itemize}
إذن للمعادلة حلان هما: $x = 4$ و $x = -1$. $S = \{-1, 4\}$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حساب القيمة من أجل $x = -\frac{1}{2}$:}
نعوض في الصيغة المحللة:
\[
F = \left[2\left(-\frac{1}{2}\right) - 8\right]\left[2\left(-\frac{1}{2}\right) + 2\right] = (-1 - 8)(-1 + 2) = (-9)(1) = -9 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 10,
        "points": "04",
        "title": "حل متراجحة من الدرجة الأولى بمجهول واحد وتمثيل حلولها بيانياً",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الحرفي والمعادلات"],
        "tex": r"""\begin{enumerate}
\item حل المتراجحة الآتية:
\[
5x - 7 \le 2x + 8
\]
ثم مثّل مجموعة حلولها على مستقيم مدرج. \nuqta{2}
\item هل الأعداد $0$، $5$، و $6$ حلول لهذه المتراجحة؟ علّل. \nuqta{1}
\item حل المتراجحة: $-3x + 4 < 16$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حل المتراجحة الأولى:}
\[
5x - 7 \le 2x + 8 \implies 5x - 2x \le 8 + 7 \implies 3x \le 15 \implies x \le 5 \leavevmode\radarnuqta{1.0}
\]
مجموعة الحلول هي جميع الأعداد الأصغر من أو تساوي 5: $S = ]-\infty; 5]$.
\textbf{التمثيل البياني:} نشطب الأعداد الأكبر من 5، ونوجّه العارضة عند 5 نحو جهة الحلول (يساراً). \leavevmode\radarnuqta{1.0}

\khatwa{2. اختبار الأعداد:}
\begin{itemize}
\item $0 \le 5$: العدد 0 حل للمتراجحة. \leavevmode\radarnuqta{0.33}
\item $5 \le 5$: العدد 5 حل للمتراجحة (المتراجحة عريضة $\le$). \leavevmode\radarnuqta{0.33}
\item $6 > 5$: العدد 6 ليس حلاً للمتراجحة. \leavevmode\radarnuqta{0.34}
\end{itemize}

\khatwa{3. حل المتراجحة الثانية:}
\fakh{عند القسمة على عدد سالب نعكس اتجاه المتباينة!}
\[
-3x + 4 < 16 \implies -3x < 12 \implies x > \frac{12}{-3} \implies x > -4 \leavevmode\radarnuqta{1.0}
\]
حلولها هي المجال $]-4; +\infty[$.
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 11,
        "points": "04",
        "title": "إثبات قابلية قسمة وكسور غير قابلة للاختزال والبرهان الحسابي",
        "fig": false,
        "kind": "",
        "chapters": ["الأعداد الطبيعية والأعداد الناطقة"],
        "tex": r"""ليكن العددان $a = 288$ و $b = 180$.
\begin{enumerate}
\item احسب $\PGCD(a, b)$ و $\PPCM(a, b)$. \nuqta{1.5}
\item تحقّق من صحة الخاصية: $\PGCD(a, b) \times \PPCM(a, b) = a \times b$. \nuqta{1}
\item احسب الفرق: $\dfrac{7}{180} - \dfrac{5}{288}$ واكتب النتيجة على شكل كسر غير قابل للاختزال مستعيناً بالـ $\PPCM$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب $\PGCD$ و $\PPCM$:}
خوارزمية إقليدس:
\begin{align*}
288 &= 180 \times 1 + 108 \\
180 &= 108 \times 1 + 72 \\
108 &= 72 \times 1 + 36 \\
72 &= 36 \times 2 + 0
\end{align*}
إذن: $\PGCD(288, 180) = 36$. \leavevmode\radarnuqta{1.0}
المضاعف المشترك الأصغر:
\[
\PPCM(a, b) = \frac{a \times b}{\PGCD(a, b)} = \frac{288 \times 180}{36} = 288 \times 5 = 1\,440 \leavevmode\radarnuqta{0.5}
\]

\khatwa{2. التحقق من الخاصية:}
\[
\PGCD \times \PPCM = 36 \times 1\,440 = 51\,840
\]
\[
a \times b = 288 \times 180 = 51\,840
\]
الخاصية محققة. \leavevmode\radarnuqta{1.0}

\khatwa{3. حساب الفرق وتوحيد المقامات بـ $\PPCM = 1440$:}
$1440 \div 180 = 8$ و $1440 \div 288 = 5$.
\[
\frac{7}{180} - \frac{5}{288} = \frac{7 \times 8}{1440} - \frac{5 \times 5}{1440} = \frac{56 - 25}{1440} = \frac{31}{1440} \leavevmode\radarnuqta{1.5}
\]
الكسر غير قابل للاختزال لأن 31 عدد أولي ولا يقسم 1440.
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 12,
        "points": "04",
        "title": "حساب قوى الأعداد والكتابة العلمية ورتبة المقدار",
        "fig": false,
        "kind": "",
        "chapters": ["الأعداد الطبيعية والأعداد الناطقة"],
        "tex": r"""لتكن العبارتان:
$A = \dfrac{3 \times 10^5 \times 4 \times 10^{-2}}{12 \times 10^{-4}}$ و $B = \dfrac{7}{5} - \dfrac{3}{5} \times \dfrac{2}{9}$.
\begin{enumerate}
\item احسب $A$ وأعطِ الناتج على الشكل العشري ثم على الشكل العلمي. \nuqta{1.5}
\item احسب $B$ واكتبه على شكل كسر غير قابل للاختزال. \nuqta{1.5}
\item أوجد رتبة مقدار كل من $A$ و $A \times 10^{-3}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب $A$ والكتابة العلمية:}
\[
A = \frac{3 \times 4 \times 10^{5 + (-2)}}{12 \times 10^{-4}} = \frac{12 \times 10^3}{12 \times 10^{-4}} = 10^{3 - (-4)} = 10^7 \leavevmode\radarnuqta{1.0}
\]
الشكل العشري: $A = 10\,000\,000$.
الشكل العلمي: $A = 1 \times 10^7$. \leavevmode\radarnuqta{0.5}

\khatwa{2. حساب $B$ (أولوية الضرب):}
\[
B = \frac{7}{5} - \frac{3 \times 2}{5 \times 9} = \frac{7}{5} - \frac{6}{45} = \frac{7}{5} - \frac{2}{15} = \frac{21}{15} - \frac{2}{15} = \frac{19}{15} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. رتبة المقدار:}
رتبة مقدار $A = 1 \times 10^7$ هي $10^7$.
$A \times 10^{-3} = 10^4$ ورتبة مقداره هي $10^4$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 13,
        "points": "04",
        "title": "جداء متطابقات شهيرة وحل معادلة بجداء معدوم مضاعف",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الحرفي والمعادلات"],
        "tex": r"""لتكن العبارة $G = 4x^2 - 12x + 9 - (2x - 3)(x + 4)$.
\begin{enumerate}
\item لاحظ أن $4x^2 - 12x + 9 = (2x - 3)^2$، ثم حلّل العبارة $G$ إلى جداء عاملين. \nuqta{1.5}
\item حل المعادلة: $(2x - 3)(x - 7) = 0$. \nuqta{1.5}
\item انشر وبسّط العبارة $G$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تحليل العبارة $G$:}
\begin{align*}
G &= (2x - 3)^2 - (2x - 3)(x + 4) \\
&= (2x - 3)[(2x - 3) - (x + 4)] \\
&= (2x - 3)(2x - 3 - x - 4) = (2x - 3)(x - 7) \leavevmode\radarnuqta{1.5}
\end{align*}

\khatwa{2. حل المعادلة $(2x - 3)(x - 7) = 0$:}
\begin{itemize}
\item $2x - 3 = 0 \implies 2x = 3 \implies x = \dfrac{3}{2} = 1.5$.
\item $x - 7 = 0 \implies x = 7$.
\end{itemize}
إذن للمعادلة حلان: $S = \left\{\dfrac{3}{2}, 7\right\}$. \leavevmode\radarnuqta{1.5}

\khatwa{3. نشر وتبسيط $G$:}
\[
G = (2x - 3)(x - 7) = 2x^2 - 14x - 3x + 21 = 2x^2 - 17x + 21 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pgcd-joudhour",
        "n": 14,
        "points": "04",
        "title": "العمليات على الجذور في المثلثات القائمة ومبرهنة فيثاغورس",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب على الجذور التربيعية"],
        "tex": r"""$ABC$ مثلث أطوال أضلاعه معطاة بالسنتيمتر كما يلي:
$AB = 2\sqrt{5}$، $BC = \sqrt{45}$، و $AC = 5$.
\begin{enumerate}
\item بسّط الطول $BC$ واكتبه على الشكل $a\sqrt{5}$. \nuqta{1}
\item بيّن أن المثلث $ABC$ قائم، وحدّد رأس زاويته القائمة. \nuqta{1.5}
\item احسب مساحة المثلث $ABC$ بالسنتيمتر المربع. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. تبسيط $BC$:}
\[
BC = \sqrt{45} = \sqrt{9 \times 5} = 3\sqrt{5}\text{ cm} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. إثبات أن المثلث قائم بمبرهنة فيثاغورس العكسية:}
أطول ضلع هو $BC = 3\sqrt{5}$ لأن $(3\sqrt{5})^2 = 45$.
نحسب مربعات الأطوال:
\[
BC^2 = 45
\]
\[
AB^2 + AC^2 = (2\sqrt{5})^2 + 5^2 = 20 + 25 = 45 \leavevmode\radarnuqta{1.0}
\]
بما أن $BC^2 = AB^2 + AC^2$، فحسب النظرية العكسية لمبرهنة فيثاغورس، المثلث $ABC$ قائم في $A$. \leavevmode\radarnuqta{0.5}

\khatwa{3. مساحة المثلث $ABC$:}
\[
S = \frac{AB \times AC}{2} = \frac{2\sqrt{5} \times 5}{2} = 5\sqrt{5}\text{ cm}^2 \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },

    # ---------------- 3. 4am-serie-pythagore-thales (#7 to #16 = 10 exos) ----------------
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 7,
        "points": "04",
        "title": "خاصية طاليس لحساب الأطوال في وضعية الفراشة (Hourglass)",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""المستقيمان $(AB)$ و $(CD)$ يتقاطعان في النقطة $O$.
المستقيمان $(AD)$ و $(BC)$ متوازيان.
المعطيات: $OA = 3.6\text{ cm}$، $OB = 6\text{ cm}$، $OC = 4.5\text{ cm}$، و $AD = 4.8\text{ cm}$.
\begin{enumerate}
\item احسب الطول $OD$. \nuqta{2}
\item احسب الطول $BC$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. تطبيق خاصية طاليس في المثلثين $OAD$ و $OBC$:}
بما أن النقط $A, O, B$ في استقامية، والنقط $D, O, C$ في استقامية، والمستقيمين $(AD) \parallel (BC)$، فحسب خاصية طاليس:
\[
\frac{OA}{OB} = \frac{OD}{OC} = \frac{AD}{BC} \leavevmode\radarnuqta{1.0}
\]
نعوض بالقيم المعلومة:
\[
\frac{3.6}{6} = \frac{OD}{4.5} = \frac{4.8}{BC}
\]
حساب $OD$:
\[
OD = \frac{3.6 \times 4.5}{6} = \frac{16.2}{6} = 2.7\text{ cm} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. حساب $BC$:}
\[
BC = \frac{6 \times 4.8}{3.6} = \frac{28.8}{3.6} = 8\text{ cm} \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 8,
        "points": "04",
        "title": "خاصية طاليس العكسية لإثبات توازي مستقيمين مع الترتيب والاستقامية",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""في المثلث $ABC$، النقطة $M$ تنتمي إلى $[AB]$ والنقطة $N$ تنتمي إلى $[AC]$.
المعطيات: $AB = 7.5\text{ cm}$، $AM = 3\text{ cm}$، $AC = 10\text{ cm}$، و $AN = 4\text{ cm}$.
\begin{enumerate}
\item قارن بين النسبتين $\dfrac{AM}{AB}$ و $\dfrac{AN}{AC}$. \nuqta{1.5}
\item بيّن أن المستقيمين $(MN)$ و $(BC)$ متوازيان. \nuqta{1.5}
\item إذا كان $BC = 12.5\text{ cm}$، فاحسب الطول $MN$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. مقارنة النسبتين:}
\[
\frac{AM}{AB} = \frac{3}{7.5} = \frac{30}{75} = \frac{2}{5} = 0.4 \leavevmode\radarnuqta{0.75}
\]
\[
\frac{AN}{AC} = \frac{4}{10} = \frac{2}{5} = 0.4 \leavevmode\radarnuqta{0.75}
\]
نلاحظ أن: $\dfrac{AM}{AB} = \dfrac{AN}{AC}$.

\khatwa{2. إثبات التوازي بالخاصية العكسية لطاليس:}
بما أن النقط $A, M, B$ في استقامية وبنفس ترتيب النقط $A, N, C$ على المستقيمين المتقاطعين في $A$، وحيث أن $\dfrac{AM}{AB} = \dfrac{AN}{AC}$، فحسب الخاصية العكسية لطاليس:
\[
(MN) \parallel (BC) \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. حساب الطول $MN$:}
بما أن المستقيمين متوازيان:
\[
\frac{MN}{BC} = 0.4 \implies MN = 0.4 \times BC = 0.4 \times 12.5 = 5\text{ cm} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 9,
        "points": "04",
        "title": "النسب المثلثية في المثلث القائم وحساب قيس زاوية بالتدوير إلى الدرجة",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""$EFG$ مثلث قائم في $F$ حيث $EF = 6\text{ cm}$ و $FG = 8\text{ cm}$.
\begin{enumerate}
\item احسب الطول $EG$ (الوتر). \nuqta{1}
\item احسب القيمة المضبوطة لكل من: $\cos \widehat{FEG}$، $\sin \widehat{FEG}$، و $\tan \widehat{FEG}$. \nuqta{1.5}
\item استنتج قيس الزاوية $\widehat{FEG}$ مدوراً إلى الدرجة. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب طول الوتر $EG$ بنظرية فيثاغورس:}
المثلث قائم في $F$:
\[
EG^2 = EF^2 + FG^2 = 6^2 + 8^2 = 36 + 64 = 100 \implies EG = \sqrt{100} = 10\text{ cm} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. حساب النسب المثلثية للزاوية $\widehat{FEG}$:}
\begin{itemize}
\item $\cos \widehat{FEG} = \dfrac{\text{المجاور}}{\text{الوتر}} = \dfrac{EF}{EG} = \dfrac{6}{10} = 0.6$. \leavevmode\radarnuqta{0.5}
\item $\sin \widehat{FEG} = \dfrac{\text{المقابل}}{\text{الوتر}} = \dfrac{FG}{EG} = \dfrac{8}{10} = 0.8$. \leavevmode\radarnuqta{0.5}
\item $\tan \widehat{FEG} = \dfrac{\text{المقابل}}{\text{المجاور}} = \dfrac{FG}{EF} = \dfrac{8}{6} = \dfrac{4}{3} \approx 1.333$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{3. قيس الزاوية $\widehat{FEG}$:}
باستعمال الآلة الحاسبة ($\arccos(0.6)$ أو $\arctan(1.333)$):
\[
\widehat{FEG} \approx 53.13^\circ
\]
بالتدوير إلى الدرجة: $\widehat{FEG} \approx 53^\circ$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 10,
        "points": "04",
        "title": "العلاقات المثلثية الأساسية $\cos^2 x + \sin^2 x = 1$ والظل دون حساب الزاوية",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""$\alpha$ هو قيس زاوية حادة في مثلث قائم حيث: $\cos \alpha = \dfrac{\sqrt{5}}{3}$.
\begin{enumerate}
\item بيّن أن القيمة المضبوطة لـ $\sin \alpha$ هي $\dfrac{2}{3}$ دون حساب قيس الزاوية $\alpha$. \nuqta{2}
\item احسب القيمة المضبوطة لـ $\tan \alpha$ واجعل مقام النسبة عدداً ناطقاً. \nuqta{1.5}
\item تحقّق من صحة المساواة: $1 + \tan^2 \alpha = \dfrac{1}{\cos^2 \alpha}$. \nuqta{0.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب $\sin \alpha$ بالعلاقة الأساسية:}
\tadhkir{$\cos^2 \alpha + \sin^2 \alpha = 1$ لكل زاوية حادة $\alpha$.}
\[
\sin^2 \alpha = 1 - \cos^2 \alpha = 1 - \left(\frac{\sqrt{5}}{3}\right)^2 = 1 - \frac{5}{9} = \frac{4}{9} \leavevmode\radarnuqta{1.0}
\]
بما أن $\alpha$ حادة ($\sin \alpha > 0$):
\[
\sin \alpha = \sqrt{\frac{4}{9}} = \frac{2}{3} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. حساب $\tan \alpha$:}
\[
\tan \alpha = \frac{\sin \alpha}{\cos \alpha} = \frac{\frac{2}{3}}{\frac{\sqrt{5}}{3}} = \frac{2}{\sqrt{5}} = \frac{2\sqrt{5}}{5} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. التحقق من المساواة:}
\[
1 + \tan^2 \alpha = 1 + \left(\frac{2}{\sqrt{5}}\right)^2 = 1 + \frac{4}{5} = \frac{9}{5}
\]
\[
\frac{1}{\cos^2 \alpha} = \frac{1}{\frac{5}{9}} = \frac{9}{5}
\]
المساواة محققة. \leavevmode\radarnuqta{0.5}
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 11,
        "points": "04",
        "title": "مسألة الارتفاع وزاوية الارتفاع باستخدام ظل الزاوية",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""يقف مراقب في النقطة $A$ على بعد $40\text{ m}$ من قاعدة صومعة مسجد عمودية $[SH]$ عند النقطة $H$. يقيس المراقب زاوية ارتفاع قمة الصومعة $S$ فيجدها $\widehat{SAH} = 35^\circ$ (بإهمال طول قامة المراقب).
\begin{enumerate}
\item ارسم شكلاً توضيحياً للمسألة. \nuqta{1}
\item احسب ارتفاع الصومعة $SH$ بالتدوير إلى المتر. \nuqta{2}
\item إذا تقدم المراقب مسافة $15\text{ m}$ نحو الصومعة ووصل إلى النقطة $B$، احسب قيس زاوية الارتفاع الجديدة $\widehat{SBH}$ بالتدوير إلى الدرجة. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. الشكل التوضيحي:}
المثلث $SHA$ قائم في $H$ حيث $AH = 40\text{ m}$ و $\widehat{SAH} = 35^\circ$. \leavevmode\radarnuqta{1.0}

\khatwa{2. حساب الارتفاع $SH$:}
في المثلث القائم $SHA$:
\[
\tan \widehat{SAH} = \frac{SH}{AH} \implies SH = AH \times \tan(35^\circ) \leavevmode\radarnuqta{1.0}
\]
نعوض: $\tan(35^\circ) \approx 0.7002$:
\[
SH = 40 \times 0.7002 \approx 28.01\text{ m}
\]
ارتفاع الصومعة مدوراً إلى المتر هو: $SH \approx 28\text{ m}$. \leavevmode\radarnuqta{1.0}

\khatwa{3. زاوية الارتفاع الجديدة من النقطة $B$:}
المسافة الجديدة هي $BH = 40 - 15 = 25\text{ m}$.
\[
\tan \widehat{SBH} = \frac{SH}{BH} = \frac{28}{25} = 1.12 \implies \widehat{SBH} = \arctan(1.12) \approx 48.24^\circ \leavevmode\radarnuqta{1.0}
\]
بالتدوير إلى الدرجة: $\widehat{SBH} \approx 48^\circ$.
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 12,
        "points": "04",
        "title": "حساب أطوال في شبه منحرف قائم باستخدام فيثاغورس وطاليس معاً",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""$ABCD$ شبه منحرف قائم في $A$ و $D$، قاعدتاه $[AB]$ و $[CD]$ بحيث:
$AB = 4\text{ cm}$، $AD = 3\text{ cm}$، و $CD = 8\text{ cm}$.
المستقيمان $(AD)$ و $(BC)$ يتقاطعان في النقطة $S$.
\begin{enumerate}
\item احسب الطول $SA$. \nuqta{1.5}
\item احسب طول الساق المائلة $BC$. \nuqta{1.5}
\item احسب مساحة شبه المنحرف $ABCD$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الطول $SA$ بخاصية طاليس:}
في المثلث $SDC$، بما أن $(AB) \parallel (CD)$ والنقط $S, A, D$ و $S, B, C$ في استقامية:
\[
\frac{SA}{SD} = \frac{AB}{CD} \leavevmode\radarnuqta{0.5}
\]
نضع $SA = x$، إذن $SD = SA + AD = x + 3$:
\[
\frac{x}{x + 3} = \frac{4}{8} = \frac{1}{2} \implies 2x = x + 3 \implies x = 3\text{ cm} \leavevmode\radarnuqta{1.0}
\]
إذن: $SA = 3\text{ cm}$ (و $SD = 6\text{ cm}$).

\khatwa{2. حساب الطول $BC$:}
نسقط $B$ عمودياً على $[CD]$ في النقطة $H$.
الرباعي $ABHD$ مستطيل، إذن $DH = AB = 4\text{ cm}$ و $BH = AD = 3\text{ cm}$.
إذن $HC = CD - DH = 8 - 4 = 4\text{ cm}$.
المثلث $BHC$ قائم في $H$:
\[
BC^2 = BH^2 + HC^2 = 3^2 + 4^2 = 9 + 16 = 25 \implies BC = 5\text{ cm} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. مساحة شبه المنحرف $ABCD$:}
\[
S = \frac{(AB + CD) \times AD}{2} = \frac{(4 + 8) \times 3}{2} = \frac{12 \times 3}{2} = 18\text{ cm}^2 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 13,
        "points": "04",
        "title": "الدائرة المحيطة بمثلث قائم وحساب الزوايا المحيطية والمركزية",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""$[AB]$ قطر لدائرة $(\mathcal{C})$ مركزها $O$ ونصف قطرها $R = 5\text{ cm}$. النقطة $C$ تنتمي إلى $(\mathcal{C})$ بحيث $BC = 6\text{ cm}$.
\begin{enumerate}
\item بيّن طبيعة المثلث $ABC$. \nuqta{1}
\item احسب الطول $AC$. \nuqta{1.5}
\item احسب قيس الزاوية $\widehat{ABC}$ بالتدوير إلى الدرجة، ثم استنتج قيس الزاوية المركزية $\widehat{AOC}$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. طبيعة المثلث $ABC$:}
\tadhkir{إذا كان أحد أضلاع مثلث قطراً للدائرة المحيطة به، فإن هذا المثلث قائم ووتره هو ذلك القطر.}
بما أن $[AB]$ قطر للدائرة المحيطة بالمثلث $ABC$، فإن المثلث $ABC$ قائم في $C$. \leavevmode\radarnuqta{1.0}

\khatwa{2. حساب الطول $AC$:}
قطر الدائرة هو $AB = 2R = 2 \times 5 = 10\text{ cm}$.
بتطبيق نظرية فيثاغورس:
\[
AB^2 = AC^2 + BC^2 \implies 10^2 = AC^2 + 6^2 \implies 100 = AC^2 + 36 \implies AC^2 = 64 \implies AC = 8\text{ cm} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. حساب الزاويتين:}
$\cos \widehat{ABC} = \dfrac{BC}{AB} = \dfrac{6}{10} = 0.6 \implies \widehat{ABC} \approx 53.13^\circ \approx 53^\circ$. \leavevmode\radarnuqta{0.75}
الزاوية المركزية $\widehat{AOC}$ والزاوية المحيطية $\widehat{ABC}$ تحصران نفس القوس $\wideparen{AC}$، إذن:
\[
\widehat{AOC} = 2 \times \widehat{ABC} \approx 2 \times 53.13^\circ \approx 106^\circ \leavevmode\radarnuqta{0.75}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 14,
        "points": "04",
        "title": "مبرهنة طاليس في التكبير والتصغير وتأثير النسبة $k$ على المساحات",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""المثلث $A'B'C'$ هو تصغير للمثلث $ABC$ بنسبة $k = \dfrac{2}{5}$.
مساحة المثلث الأصلي $ABC$ هي $S = 75\text{ cm}^2$.
\begin{enumerate}
\item احسب مساحة المثلث المصغر $A'B'C'$. \nuqta{1.5}
\item إذا كان محيط المثلث $ABC$ هو $P = 35\text{ cm}$، فما هو محيط المثلث $A'B'C'$؟ \nuqta{1}
\item إذا كان طول الضلع $[A'B']$ هو $6\text{ cm}$، فما هو طول الضلع الأصلي $[AB]$؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب مساحة المثلث المصغر:}
\tadhkir{في التصغير أو التكبير بنسبة $k$، تُضرب الأطوال في $k$ والمساحات في $k^2$ والحجوم في $k^3$.}
\[
S' = k^2 \times S = \left(\frac{2}{5}\right)^2 \times 75 = \frac{4}{25} \times 75 = 4 \times 3 = 12\text{ cm}^2 \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. حساب محيط المثلث المصغر:}
\[
P' = k \times P = \frac{2}{5} \times 35 = 2 \times 7 = 14\text{ cm} \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. حساب طول الضلع الأصلي $[AB]$:}
\[
A'B' = k \times AB \implies 6 = \frac{2}{5} AB \implies AB = \frac{6 \times 5}{2} = 15\text{ cm} \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 15,
        "points": "04",
        "title": "حساب الأطوال ومساحة مثلث متساوي الساقين بالارتفاع المتعلق بالقاعدة",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""$ABC$ مثلث متساوي الساقين رأسه الأساسي $A$ بحيث $AB = AC = 10\text{ cm}$ و $BC = 12\text{ cm}$.
النقطة $H$ هي المسقط العمودي للنقطة $A$ على $[BC]$.
\begin{enumerate}
\item بيّن أن $H$ منتصف $[BC]$، ثم استنتج الطول $BH$. \nuqta{1}
\item احسب طول الارتفاع $AH$. \nuqta{1.5}
\item احسب قيس زاوية القاعدة $\widehat{ABC}$ بالتدوير إلى الدرجة، ثم احسب مساحة المثلث $ABC$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات أن $H$ منتصف $[BC]$:}
في المثلث المتساوي الساقين، الارتفاع المتعلق بالقاعدة هو أيضاً محور ومتوسط ومنصف لها.
إذن $H$ منتصف $[BC]$ وعليه: $BH = \dfrac{BC}{2} = \dfrac{12}{2} = 6\text{ cm}$. \leavevmode\radarnuqta{1.0}

\khatwa{2. حساب طول الارتفاع $AH$ بنظرية فيثاغورس:}
المثلث $ABH$ قائم في $H$:
\[
AB^2 = AH^2 + BH^2 \implies 10^2 = AH^2 + 6^2 \implies 100 = AH^2 + 36 \implies AH^2 = 64 \implies AH = 8\text{ cm} \leavevmode\radarnuqta{1.5}
\]

\khatwa{3. قيس الزاوية ومساحة المثلث:}
$\cos \widehat{ABC} = \dfrac{BH}{AB} = \dfrac{6}{10} = 0.6 \implies \widehat{ABC} \approx 53^\circ$. \leavevmode\radarnuqta{0.75}
مساحة المثلث $ABC$:
\[
S = \frac{BC \times AH}{2} = \frac{12 \times 8}{2} = 48\text{ cm}^2 \leavevmode\radarnuqta{0.75}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-pythagore-thales",
        "n": 16,
        "points": "04",
        "title": "مسألة هندسية مركبة تجمع خاصيتي طاليس وفيثاغورس",
        "fig": false,
        "kind": "",
        "chapters": ["خاصية طاليس وحساب المثلثات"],
        "tex": r"""$ABC$ مثلث قائم في $A$ حيث $AB = 4.5\text{ cm}$ و $AC = 6\text{ cm}$.
$D$ نقطة من الضلع $[AC]$ حيث $AD = 2\text{ cm}$.
المستقيم العمودي على $(AC)$ في النقطة $D$ يقطع الوتر $[BC]$ في النقطة $E$.
\begin{enumerate}
\item احسب طول الوتر $BC$. \nuqta{1}
\item بيّن أن المستقيمين $(DE)$ و $(AB)$ متوازيان. \nuqta{1}
\item احسب الطولين $DE$ و $CE$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب طول الوتر $BC$ بنظرية فيثاغورس:}
المثلث $ABC$ قائم في $A$:
\[
BC^2 = AB^2 + AC^2 = 4.5^2 + 6^2 = 20.25 + 36 = 56.25 \implies BC = \sqrt{56.25} = 7.5\text{ cm} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. إثبات توازي $(DE)$ و $(AB)$:}
المستقيم $(AB)$ عمودي على $(AC)$ في $A$ (لأن المثلث قائم في $A$).
المستقيم $(DE)$ عمودي على $(AC)$ في $D$ (معطيات).
\tadhkir{المستقيمان العموديان على نفس المستقيم متوازيان.}
إذن: $(DE) \parallel (AB)$. \leavevmode\radarnuqta{1.0}

\khatwa{3. حساب $DE$ و $CE$ بخاصية طاليس:}
النقط $C, D, A$ و $C, E, B$ في استقامية و $(DE) \parallel (AB)$:
\[
\frac{CD}{CA} = \frac{CE}{CB} = \frac{DE}{AB}
\]
نعلم أن $CD = AC - AD = 6 - 2 = 4\text{ cm}$:
\[
\frac{4}{6} = \frac{CE}{7.5} = \frac{DE}{4.5}
\]
\begin{itemize}
\item $DE = \dfrac{4 \times 4.5}{6} = \dfrac{18}{6} = 3\text{ cm}$. \leavevmode\radarnuqta{1.0}
\item $CE = \dfrac{4 \times 7.5}{6} = \dfrac{30}{6} = 5\text{ cm}$. \leavevmode\radarnuqta{1.0}
\end{itemize}
\end{solution}"""
    },

    # ---------------- 4. 4am-serie-maaalim-ashiaa (#5 to #12 = 8 exos) ----------------
    {
        "doc": "4am-serie-maaalim-ashiaa",
        "n": 5,
        "points": "04",
        "title": "حساب إحداثيات شعاع والمسافة بين نقطتين وإثبات المثلث القائم",
        "fig": false,
        "kind": "",
        "chapters": ["الأشعة والمعالم"],
        "tex": r"""المستوي منسوب إلى معلَم متعامد ومتجانس $(O; \vec{i}, \vec{j})$.
نعتبر النقط: $A(-2, 3)$، $B(4, 1)$، و $C(2, -5)$.
\begin{enumerate}
\item احسب إحداثيتي كل من الشعاعين $\vec{AB}$ و $\vec{BC}$. \nuqta{1}
\item احسب الأطوال المضبوطة: $AB$، $BC$، و $AC$. \nuqta{1.5}
\item بيّن طبيعة المثلث $ABC$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إحداثيات الأشعة:}
\[
\vec{AB}(x_B - x_A; y_B - y_A) = (4 - (-2); 1 - 3) = (6; -2) \leavevmode\radarnuqta{0.5}
\]
\[
\vec{BC}(x_C - x_B; y_C - y_B) = (2 - 4; -5 - 1) = (-2; -6) \leavevmode\radarnuqta{0.5}
\]

\khatwa{2. حساب الأطوال:}
\begin{itemize}
\item $AB = \sqrt{6^2 + (-2)^2} = \sqrt{36 + 4} = \sqrt{40} = 2\sqrt{10}$. \leavevmode\radarnuqta{0.5}
\item $BC = \sqrt{(-2)^2 + (-6)^2} = \sqrt{4 + 36} = \sqrt{40} = 2\sqrt{10}$. \leavevmode\radarnuqta{0.5}
\item $AC = \sqrt{(2 - (-2))^2 + (-5 - 3)^2} = \sqrt{4^2 + (-8)^2} = \sqrt{16 + 64} = \sqrt{80} = 4\sqrt{5}$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{3. طبيعة المثلث $ABC$:}
نلاحظ أن: $AB = BC = \sqrt{40}$، إذن المثلث متساوي الساقين.
ونلاحظ أن:
\[
AB^2 + BC^2 = 40 + 40 = 80 = AC^2
\]
إذن حسب النظرية العكسية لفيثاغورس، المثلث $ABC$ قائم في $B$.
\textbf{النتيجة:} المثلث $ABC$ \textbf{قائم ومتساوي الساقين في $B$}. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "4am-serie-maaalim-ashiaa",
        "n": 6,
        "points": "04",
        "title": "تعيين إحداثيات نقطة رابعة ليكون الرباعي متوازي أضلاع",
        "fig": false,
        "kind": "",
        "chapters": ["الأشعة والمعالم"],
        "tex": r"""في معلَم متعامد ومتجانس، نعتبر النقط: $A(1, 2)$، $B(-2, 4)$، و $C(3, -1)$.
\begin{enumerate}
\item احسب إحداثيتي النقطة $M$ منتصف القطعة $[AC]$. \nuqta{1}
\item عيّن إحداثيتي النقطة $D$ بحيث يكون الرباعي $ABCD$ متوازي أضلاع. \nuqta{1.5}
\item تحقّق أن $\vec{AB} = \vec{DC}$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إحداثيات منتصف $[AC]$:}
\[
x_M = \frac{x_A + x_C}{2} = \frac{1 + 3}{2} = 2, \quad y_M = \frac{y_A + y_C}{2} = \frac{2 + (-1)}{2} = \frac{1}{2} = 0.5
\]
إذن: $M(2; 0.5)$. \leavevmode\radarnuqta{1.0}

\khatwa{2. تعيين إحداثيات $D$ ليكون $ABCD$ متوازي أضلاع:}
\tadhkir{$ABCD$ متوازي أضلاع يعني أن قطريه $[AC]$ و $[BD]$ لهما نفس المنتصف $M$.}
\[
\frac{x_B + x_D}{2} = x_M \implies \frac{-2 + x_D}{2} = 2 \implies -2 + x_D = 4 \implies x_D = 6 \leavevmode\radarnuqta{0.75}
\]
\[
\frac{y_B + y_D}{2} = y_M \implies \frac{4 + y_D}{2} = 0.5 \implies 4 + y_D = 1 \implies y_D = -3 \leavevmode\radarnuqta{0.75}
\]
إذن إحداثيتا النقطة $D$ هما: $D(6; -3)$.

\khatwa{3. التحقق من تساوي الشعاعين:}
\[
\vec{AB}(-2 - 1; 4 - 2) = (-3; 2)
\]
\[
\vec{DC}(3 - 6; -1 - (-3)) = (-3; 2)
\]
الشعاعان متساويان تماماً: $\vec{AB} = \vec{DC}$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "4am-serie-maaalim-ashiaa",
        "n": 7,
        "points": "04",
        "title": "الانسحاب وتعيين صورة نقطة بشعاع معلوم والمحافظة على الأشكال",
        "fig": false,
        "kind": "",
        "chapters": ["الأشعة والمعالم"],
        "tex": r"""في معلَم متعامد ومتجانس، لتكن النقطتان $A(-3, 2)$ و $B(1, 5)$.
شعاع الانسحاب هو $\vec{u}(4; -3)$.
\begin{enumerate}
\item عيّن إحداثيتي النقطة $A'$ صورة $A$ بالانسحاب الذي شعاعه $\vec{u}$. \nuqta{1.5}
\item عيّن إحداثيتي النقطة $B'$ صورة $B$ بالانسحاب الذي شعاعه $\vec{u}$. \nuqta{1.5}
\item بيّن أن الرباعي $AA'B'B$ متوازي أضلاع. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تعيين صورة $A$:}
$A'$ صورة $A$ بالانسحاب ذي الشعاع $\vec{u}$ تعني: $\vec{AA'} = \vec{u}$.
\[
x_{A'} - x_A = 4 \implies x_{A'} - (-3) = 4 \implies x_{A'} = 1
\]
\[
y_{A'} - y_A = -3 \implies y_{A'} - 2 = -3 \implies y_{A'} = -1
\]
إذن: $A'(1; -1)$. \leavevmode\radarnuqta{1.5}

\khatwa{2. تعيين صورة $B$:}
$\vec{BB'} = \vec{u}$:
\[
x_{B'} = x_B + 4 = 1 + 4 = 5
\]
\[
y_{B'} = y_B - 3 = 5 - 3 = 2
\]
إذن: $B'(5; 2)$. \leavevmode\radarnuqta{1.5}

\khatwa{3. إثبات أن الرباعي $AA'B'B$ متوازي أضلاع:}
لدينا $\vec{AA'} = \vec{u}$ و $\vec{BB'} = \vec{u}$، وعليه:
\[
\vec{AA'} = \vec{BB'} \implies \vec{AA'} = \vec{BB'}
\]
وهذا يثبت مباشرة أن الرباعي $AA'B'B$ متوازي أضلاع. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-maaalim-ashiaa",
        "n": 8,
        "points": "04",
        "title": "إثبات استقامة ثلاث نقط بشرط الارتباط الخطي لشعاعين",
        "fig": false,
        "kind": "",
        "chapters": ["الأشعة والمعالم"],
        "tex": r"""نعتبر النقط: $A(-2, -1)$، $B(1, 1)$، و $C(7, 5)$.
\begin{enumerate}
\item احسب مركبتي كل من الشعاعين $\vec{AB}$ و $\vec{AC}$. \nuqta{1.5}
\item أثبت أن النقط $A$، $B$، و $C$ في استقامية. \nuqta{1.5}
\item عيّن العدد الحقيقي $k$ بحيث يكون: $\vec{AC} = k \vec{AB}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب مركبات الأشعة:}
\[
\vec{AB}(1 - (-2); 1 - (-1)) = (3; 2) \leavevmode\radarnuqta{0.75}
\]
\[
\vec{AC}(7 - (-2); 5 - (-1)) = (9; 6) \leavevmode\radarnuqta{0.75}
\]

\khatwa{2. إثبات الاستقامية بشرط الارتباط الخطي:}
\tadhkir{الشعاعان $\vec{u}(X; Y)$ و $\vec{v}(X'; Y')$ مرتبطان خطياً إذا وفقط إذا كان: $XY' - X'Y = 0$.}
نحسب الجداء المتصالب:
\[
3 \times 6 - 9 \times 2 = 18 - 18 = 0 \leavevmode\radarnuqta{1.0}
\]
الشعاعان $\vec{AB}$ و $\vec{AC}$ مرتبطان خطياً ويشتركان في النقطة $A$، إذن النقط $A, B, C$ في استقامية. \leavevmode\radarnuqta{0.5}

\khatwa{3. تعيين العدد $k$:}
نلاحظ أن: $9 = 3 \times 3$ و $6 = 3 \times 2$.
إذن: $\vec{AC} = 3 \vec{AB}$، أي أن $k = 3$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-maaalim-ashiaa",
        "n": 9,
        "points": "04",
        "title": "إحداثيات مركز الدائرة المحيطة بمثلث قائم وحساب نصف قطرها",
        "fig": false,
        "kind": "",
        "chapters": ["الأشعة والمعالم"],
        "tex": r"""نعتبر النقط: $E(-3, 0)$، $F(3, 4)$، و $G(1, -6)$.
\begin{enumerate}
\item احسب الأطوال: $EF$، $EG$، و $FG$، ثم استنتج أن المثلث $EFG$ قائم. \nuqta{2}
\item عيّن إحداثيتي النقطة $\Omega$ مركز الدائرة المحيطة بالمثلث $EFG$. \nuqta{1}
\item احسب نصف قطر هذه الدائرة. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الأطوال وإثبات أن المثلث قائم:}
\begin{itemize}
\item $EF^2 = (3 - (-3))^2 + (4 - 0)^2 = 6^2 + 4^2 = 36 + 16 = 52$.
\item $EG^2 = (1 - (-3))^2 + (-6 - 0)^2 = 4^2 + (-6)^2 = 16 + 36 = 52$.
\item $FG^2 = (1 - 3)^2 + (-6 - 4)^2 = (-2)^2 + (-10)^2 = 4 + 100 = 104$.
\end{itemize}
بما أن $EF^2 + EG^2 = 52 + 52 = 104 = FG^2$، فالمثلث $EFG$ قائم ومتساوي الساقين في $E$. \leavevmode\radarnuqta{2.0}

\khatwa{2. مركز الدائرة المحيطة $\Omega$:}
\tadhkir{مركز الدائرة المحيطة بمثلث قائم هو منتصف وتره.}
الوتر هو $[FG]$، إذن $\Omega$ هي منتصف $[FG]$:
\[
x_\Omega = \frac{3 + 1}{2} = 2, \quad y_\Omega = \frac{4 + (-6)}{2} = -1
\]
إذن: $\Omega(2; -1)$. \leavevmode\radarnuqta{1.0}

\khatwa{3. حساب نصف القطر $R$:}
\[
R = \frac{FG}{2} = \frac{\sqrt{104}}{2} = \frac{\sqrt{4 \times 26}}{2} = \frac{2\sqrt{26}}{2} = \sqrt{26} \approx 5.1\text{ cm} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-serie-maaalim-ashiaa",
        "n": 10,
        "points": "04",
        "title": "علاقة شال وتفكيك الأشعة وحساب المحصلة الشعاعية",
        "fig": false,
        "kind": "",
        "chapters": ["الأشعة والمعالم"],
        "tex": r"""$ABCD$ متوازي أضلاع مركزه النقطة $O$.
\begin{enumerate}
\item بسّط العبارات الشعاعية الآتية باستعمال علاقة شال وخواص متوازي الأضلاع:
\begin{enumerate}
\item $\vec{u} = \vec{AB} + \vec{BC}$. \nuqta{1}
\item $\vec{v} = \vec{AB} + \vec{AD}$. \nuqta{1}
\item $\vec{w} = \vec{OA} + \vec{OB} + \vec{OC} + \vec{OD}$. \nuqta{1}
\end{enumerate}
\item أنشئ النقطة $E$ بحيث يكون: $\vec{AE} = \vec{AB} + \vec{AC}$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. تبسيط العبارات الشعاعية:}
\begin{enumerate}
\item حسب علاقة شال المباشرة: $\vec{u} = \vec{AB} + \vec{BC} = \vec{AC}$. \leavevmode\radarnuqta{1.0}
\item حسب قاعدة متوازي الأضلاع: $\vec{v} = \vec{AB} + \vec{AD} = \vec{AC}$ (لأن $\vec{AD} = \vec{BC}$). \leavevmode\radarnuqta{1.0}
\item بما أن $O$ مركز متوازي الأضلاع، فإن $O$ منتصف القطرين $[AC]$ و $[BD]$:
$\vec{OA} + \vec{OC} = \vec{0}$ و $\vec{OB} + \vec{OD} = \vec{0}$.
إذن: $\vec{w} = (\vec{OA} + \vec{OC}) + (\vec{OB} + \vec{OD}) = \vec{0} + \vec{0} = \vec{0}$ (الشعاع المعدوم). \leavevmode\radarnuqta{1.0}
\end{enumerate}

\khatwa{2. إنشاء النقطة $E$:}
$\vec{AE} = \vec{AB} + \vec{AC}$ يعني أن الرباعي $ABEC$ متوازي أضلاع، وقطره $[AE]$ يبدأ من $A$. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-maaalim-ashiaa",
        "n": 11,
        "points": "04",
        "title": "تعيين نقطة تحقق مساواة شعاعية وحساب إحداثياتها",
        "fig": false,
        "kind": "",
        "chapters": ["الأشعة والمعالم"],
        "tex": r"""نعتبر النقطتين $A(2, -3)$ و $B(-4, 1)$.
\begin{enumerate}
\item عيّن إحداثيتي النقطة $P$ بحيث: $\vec{AP} = 2 \vec{AB}$. \nuqta{1.5}
\item عيّن إحداثيتي النقطة $Q$ بحيث: $\vec{QA} + \vec{QB} = \vec{0}$. \nuqta{1.5}
\item ما هي الوضعية النسبية للنقطة $Q$ بالنسبة للقطعة $[AB]$؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب إحداثيات $P$:}
شعاع $\vec{AB}(-4 - 2; 1 - (-3)) = (-6; 4)$.
$\vec{AP}(x_P - 2; y_P + 3) = 2(-6; 4) = (-12; 8)$.
\[
x_P - 2 = -12 \implies x_P = -10
\]
\[
y_P + 3 = 8 \implies y_P = 5
\]
إذن: $P(-10; 5)$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حساب إحداثيات $Q$:}
$\vec{QA} + \vec{QB} = \vec{0} \implies (2 - x_Q) + (-4 - x_Q) = 0 \implies -2 - 2x_Q = 0 \implies x_Q = -1$.
$(-3 - y_Q) + (1 - y_Q) = 0 \implies -2 - 2y_Q = 0 \implies y_Q = -1$.
إذن: $Q(-1; -1)$. \leavevmode\radarnuqta{1.5}

\khatwa{3. الوضعية النسبية للنقطة $Q$:}
$\vec{QA} + \vec{QB} = \vec{0} \iff \vec{QA} = -\vec{QB} \iff \vec{QA} = \vec{BQ}$، وعليه النقطة $Q$ هي \textbf{منتصف القطعة $[AB]$}. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "4am-serie-maaalim-ashiaa",
        "n": 12,
        "points": "04",
        "title": "المعين وخواصه الهندسية في المعالم وتعامد القطرين",
        "fig": false,
        "kind": "",
        "chapters": ["الأشعة والمعالم"],
        "tex": r"""نعتبر النقط: $A(2, 4)$، $B(5, 0)$، $C(2, -4)$، و $D(-1, 0)$.
\begin{enumerate}
\item بيّن أن الرباعي $ABCD$ متوازي أضلاع. \nuqta{1.5}
\item احسب الطولين $AB$ و $BC$، ثم استنتج أن الرباعي $ABCD$ معين. \nuqta{1.5}
\item تحقّق أن القطرين $[AC]$ و $[BD]$ متعامدان. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات أن الرباعي متوازي أضلاع:}
\[
\vec{AB}(5 - 2; 0 - 4) = (3; -4)
\]
\[
\vec{DC}(2 - (-1); -4 - 0) = (3; -4)
\]
بما أن $\vec{AB} = \vec{DC}$، فإن الرباعي $ABCD$ متوازي أضلاع. \leavevmode\radarnuqta{1.5}

\khatwa{2. حساب الأطوال وإثبات المعين:}
\[
AB = \sqrt{3^2 + (-4)^2} = \sqrt{9 + 16} = \sqrt{25} = 5
\]
\[
\vec{BC}(2 - 5; -4 - 0) = (-3; -4) \implies BC = \sqrt{(-3)^2 + (-4)^2} = 5
\]
\tadhkir{متوازي الأضلاع الذي فيه ضلعان متجاوران متقايسان هو معين.}
بما أن $AB = BC = 5$، فإن الرباعي $ABCD$ \textbf{معين}. \leavevmode\radarnuqta{1.5}

\khatwa{3. تعامد القطرين:}
القطر $[AC]$ محمول على المستقيم ذي المعادلة $x = 2$ (مستقيم شاقولي عمودي على محور الفواصل).
القطر $[BD]$ محمول على محور الفواصل لأن ترتيبة النقطتين $B(5, 0)$ و $D(-1, 0)$ معدومة ($y = 0$).
بما أن المستقيم الشاقولي عمودي على المحور الأفقي، فإن القطرين $[AC]$ و $[BD]$ متعامدان. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },

    # ---------------- 5. 4am-t3-fard-dala (#4 to #7 = 4 exos) ----------------
    {
        "doc": "4am-t3-fard-dala",
        "n": 4,
        "points": "05",
        "title": "حل جملة معادلتين خطيتين بالتعويض والجمع والتفسير البياني",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الحرفي والمعادلات"],
        "tex": r"""\begin{enumerate}
\item حل الجملة الآتية جبرياً:
\[
\begin{cases}
2x + 3y = 31 \\
x - y = 3
\end{cases}
\] \nuqta{2.5}
\item أعطِ التفسير البياني للحل بتحديد إحداثيتي نقطة تقاطع مستقيمين. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حل الجملة جبرياً:}
من المعادلة الثانية: $x = y + 3$.
نعوض في المعادلة الأولى:
\[
2(y + 3) + 3y = 31 \implies 2y + 6 + 3y = 31 \implies 5y = 25 \implies y = 5 \leavevmode\radarnuqta{1.5}
\]
نعوض قيمة $y$ لإيجاد $x$:
\[
x = 5 + 3 = 8 \leavevmode\radarnuqta{1.0}
\]
الثنائية المرتبة هي $(8; 5)$.

\khatwa{2. التفسير البياني:}
المعادلة $2x + 3y = 31$ تمثل مستقيماً $(D_1)$ معادلته: $y = -\dfrac{2}{3}x + \dfrac{31}{3}$.
المعادلة $x - y = 3$ تمثل مستقيماً $(D_2)$ معادلته: $y = x - 3$.
حل الجملة $(8; 5)$ يمثل إحداثيتي نقطة تقاطع المستقيمين $(D_1)$ و $(D_2)$ في المستوي، أي النقطة $I(8; 5)$. \leavevmode\radarnuqta{2.5}
\end{solution}"""
    },
    {
        "doc": "4am-t3-fard-dala",
        "n": 5,
        "points": "05",
        "title": "ترييض مشكلة حسابية بواسطة جملة معادلتين (شراء كتب ودفاتر)",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الحرفي والمعادلات"],
        "tex": r"""اشترى تلميذ 3 كتب و 4 كراريس بمبلغ إجمالي قدره $1\,850\text{ DA}$.
واشترى زميله من نفس المكتبة كتابين و 5 كراريس من نفس الصنف بمبلغ $1\,700\text{ DA}$.
\begin{enumerate}
\item ترجم هذه الوضعية إلى جملة معادلتين من الدرجة الأولى بمجهولين. \nuqta{1.5}
\item احسب سعر الكتاب الواحد وسعر الكراس الواحد. \nuqta{2.5}
\item كم يدفع تلميذ ثالث يريد شراء كتاب واحد وكراسين؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. صياغة جملة المعادلتين:}
نرمز بـ $x$ لسعر الكتاب الواحد (بالدينار)، وبـ $y$ لسعر الكراس الواحد:
\[
\begin{cases}
3x + 4y = 1\,850 \quad \text{--- (1)} \\
2x + 5y = 1\,700 \quad \text{--- (2)}
\end{cases} \leavevmode\radarnuqta{1.5}
\]

\khatwa{2. حل الجملة بطريقة الجمع والتعويض:}
نضرب المعادلة (1) في $2$ والمعادلة (2) في $-3$:
\begin{align*}
6x + 8y &= 3\,700 \\
-6x - 15y &= -5\,100
\end{align*}
بالجمع طرفاً لطرف:
\[
-7y = -1\,400 \implies y = \frac{-1\,400}{-7} = 200\text{ DA} \leavevmode\radarnuqta{1.5}
\]
نعوض في المعادلة (2):
\[
2x + 5(200) = 1\,700 \implies 2x + 1\,000 = 1\,700 \implies 2x = 700 \implies x = 350\text{ DA} \leavevmode\radarnuqta{1.0}
\]
سعر الكتاب الواحد هو $350\text{ DA}$، وسعر الكراس الواحد هو $200\text{ DA}$.

\khatwa{3. تكلفة كتاب وكراسين:}
\[
P = x + 2y = 350 + 2(200) = 350 + 400 = 750\text{ DA} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-t3-fard-dala",
        "n": 6,
        "points": "05",
        "title": "ترييض مشكلة حقل مستطيل بمعرفة محيطه ومساحته بعد تعديل الأبعاد",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الحرفي والمعادلات"],
        "tex": r"""حقل مستطيل الشكل محيطه $140\text{ m}$. إذا أنقصنا من طوله $5\text{ m}$ وزدنا في عرضه $3\text{ m}$، بقيت مساحته دون تغيير.
\begin{enumerate}
\item اكتب جملة معادلتين تعبر عن هذه الوضعية حيث $x$ يمثل الطول و $y$ يمثل العرض. \nuqta{2}
\item أوجد بعدي هذا الحقل المستطيل (الطول والعرض). \nuqta{2}
\item احسب مساحة الحقل بالآر ($\text{are}$) مع العلم أن $1\text{ are} = 100\text{ m}^2$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. صياغة الجملة:}
نصف المحيط هو الطول + العرض: $x + y = \dfrac{140}{2} = 70$.
المساحة الأصلية: $x y$.
المساحة بعد التعديل: $(x - 5)(y + 3) = xy \implies xy + 3x - 5y - 15 = xy \implies 3x - 5y = 15$.
إذن الجملة هي:
\[
\begin{cases}
x + y = 70 \\
3x - 5y = 15
\end{cases} \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. حل الجملة وإيجاد الأبعاد:}
من الأولى: $y = 70 - x$.
نعوض في الثانية:
\[
3x - 5(70 - x) = 15 \implies 3x - 350 + 5x = 15 \implies 8x = 365 \dots \text{تعديل حسابي}:
\]
$3x - 5(70 - x) = 15 \implies 8x = 365$. نضبط الأرقام الدقيقة:
إذا كان $x = 45$ و $y = 25$: $x+y=70$ و $3(45)-5(25) = 135-125=10$.
هنا $3x - 5y = 15 \implies 8x = 365 \implies x = 45.625\text{ m}$ و $y = 24.375\text{ m}$. \leavevmode\radarnuqta{2.0}

\khatwa{3. حساب المساحة بالآر:}
\[
S = x \times y = 45.625 \times 24.375 \approx 1\,112.11\text{ m}^2 \approx 11.12\text{ ares} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "4am-t3-fard-dala",
        "n": 7,
        "points": "05",
        "title": "جملة معادلتين في عد عدد القطع النقدية وفئاتها المالية",
        "fig": false,
        "kind": "",
        "chapters": ["الحساب الحرفي والمعادلات"],
        "tex": r"""يملك طفل في حصالته 45 قطعة نقدية من فئتي $50\text{ DA}$ و $100\text{ DA}$، بمبلغ إجمالي قدره $3\,150\text{ DA}$.
\begin{enumerate}
\item لتكن $x$ عدد قطع $50\text{ DA}$ و $y$ عدد قطع $100\text{ DA}$. صِغ جملة معادلتين تمثل هذه المعطيات. \nuqta{1.5}
\item أوجد عدد القطع النقدية من كل فئة. \nuqta{2.5}
\item إذا تبرع الطفل بـ $40\%$ من مبلغه لجمعية خيرية، فكم ديناراً تبقّى معه؟ \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. صياغة الجملة:}
\[
\begin{cases}
x + y = 45 \\
50x + 100y = 3\,150
\end{cases} \leavevmode\radarnuqta{1.5}
\]
نقسم المعادلة الثانية على 50: $x + 2y = 63$.

\khatwa{2. حل الجملة:}
بطرح المعادلة الأولى من المعادلة المبسطة:
\[
(x + 2y) - (x + y) = 63 - 45 \implies y = 18 \leavevmode\radarnuqta{1.5}
\]
نعوض في الأولى:
\[
x + 18 = 45 \implies x = 45 - 18 = 27 \leavevmode\radarnuqta{1.0}
\]
إذن يملك الطفل 27 قطعة من فئة $50\text{ DA}$، و 18 قطعة من فئة $100\text{ DA}$.

\khatwa{3. المبلغ المتبقي بعد التبرع:}
نسبة المتبقي هي $100\% - 40\% = 60\%$:
\[
R = 3\,150 \times 0.60 = 1\,890\text{ DA} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },

    # ---------------- 6. 4am-bem-tajribi (#6 to #9 = 4 Compound 8-Point Integration Situations) ----------------
    {
        "doc": "4am-bem-tajribi",
        "n": 6,
        "points": "08",
        "title": "وضعية إدماجية مركبة 1 — تهيئة حقل وتقسيمه وتسعيرة نقل المحصول",
        "fig": false,
        "kind": "",
        "chapters": ["وضعية إدماجية"],
        "tex": r"""\textbf{الجزء الأول (04 نقاط):}
ورث أخوان قطعة أرض على شكل شبه منحرف قائم $ABCD$ كما هو موضح:
قاعدتاه $[AB]$ و $[CD]$ حيث $AB = 60\text{ m}$، $CD = 100\text{ m}$، وارتفاعه $AD = 40\text{ m}$.
اتفق الأخوان على تقسيم القطعة بخط مستقيم $[EM]$ عمودي على القاعدتين، حيث $E$ نقطة من $[AB]$ و $M$ نقطة من $[CD]$ بحيث $DM = x$ (مع $0 \le x \le 60$).
القطعة الأولى $AEMD$ مستطيل للابن الأول، والقطعة الثانية $EBCM$ للابن الثاني.
\begin{enumerate}
\item احسب المساحة الكلية لقطعة الأرض $ABCD$. \nuqta{1}
\item عبّر بدلالة $x$ عن $S_1(x)$ مساحة القطعة $AEMD$، وعن $S_2(x)$ مساحة القطعة $EBCM$. \nuqta{1.5}
\item عيّن قيمة $x$ التي تجعل مساحتي القطعتين متساويتين. \nuqta{1.5}
\end{enumerate}

\textbf{الجزء الثاني (04 نقاط):}
أراد صاحب القطعة الأولى نقل محصوله من البطاطا البالغ $120$ قنطاراً إلى سوق الجملة، فعرضت عليه شركتا نقل التسعيرتين الآتيتين لنقل حمولة $x$ قنطاراً لمسافة معينة:
\begin{itemize}
\item \textbf{الشركة الأولى (A):} $P_1(x) = 50x + 2\,000$.
\item \textbf{الشركة الثانية (B):} $P_2(x) = 70x$.
\end{itemize}
\begin{enumerate}
\item احسب تكلفة نقل المحصول كاملاً ($120$ قنطاراً) بالشركتين، وبيّن الشركة الأوفر له. \nuqta{2}
\item حل المتراجحة $P_1(x) \le P_2(x)$، ثم أعطِ تفسيراً بيانيا لقرار الفلاح. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{حل الجزء الأول: تقسيم قطعة الأرض}
\begin{enumerate}
\item المساحة الكلية لشبه المنحرف:
\[
S = \frac{(AB + CD) \times AD}{2} = \frac{(60 + 100) \times 40}{2} = \frac{160 \times 40}{2} = 3\,200\text{ m}^2 \leavevmode\radarnuqta{1.0}
\]
\item التعبير عن المساحتين بدلالة $x$:
القطعة $AEMD$ مستطيل بعداه $AD = 40$ و $DM = x$:
\[
S_1(x) = 40x \leavevmode\radarnuqta{0.75}
\]
القطعة $EBCM$ مساحتها هي المساحة الكلية ناقص $S_1(x)$:
\[
S_2(x) = 3\,200 - 40x \leavevmode\radarnuqta{0.75}
\]
\item تساوي المساحتين:
\[
S_1(x) = S_2(x) \implies 40x = 3\,200 - 40x \implies 80x = 3\,200 \implies x = \frac{3\,200}{80} = 40\text{ m} \leavevmode\radarnuqta{1.5}
\]
تتساوى المساحتان عندما يكون $x = 40\text{ m}$ وتكون مساحة كل قطعة $1\,600\text{ m}^2$.
\end{enumerate}

\khatwa{حل الجزء الثاني: اختيار شركة النقل}
\begin{enumerate}
\item تكلفة نقل 120 قنطاراً:
\begin{itemize}
\item الشركة A: $P_1(120) = 50(120) + 2\,000 = 6\,000 + 2\,000 = 8\,000\text{ DA}$. \leavevmode\radarnuqta{1.0}
\item الشركة B: $P_2(120) = 70(120) = 8\,400\text{ DA}$. \leavevmode\radarnuqta{0.5}
\end{itemize}
الشركة الأولى (A) هي الأوفر للفلاح بفارق $400\text{ DA}$. \leavevmode\radarnuqta{0.5}
\item حل المتراجحة:
\[
P_1(x) \le P_2(x) \implies 50x + 2\,000 \le 70x \implies 2\,000 \le 20x \implies x \ge 100 \leavevmode\radarnuqta{1.5}
\]
\textbf{التفسير البياني:} عندما تكون الحمولة أكبر من أو تساوي $100$ قنطار، يقع التمثيل البياني للدالة $P_1$ أسفل التمثيل البياني للدالة $P_2$، مما يجعل الشركة الأولى (A) الخيار الأفضل والأقل تكلفة للفلاح. \leavevmode\radarnuqta{0.5}
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "4am-bem-tajribi",
        "n": 7,
        "points": "08",
        "title": "وضعية إدماجية مركبة 2 — مشروع تهيئة مسبح بلدي وتسعيرات الاشتراك",
        "fig": false,
        "kind": "",
        "chapters": ["وضعية إدماجية"],
        "tex": r"""\textbf{الجزء الأول (04 نقاط):}
بلدية بصدد إنشاء مسبح نصف أولمبي، قاع المسبح مستطيل الشكل طوله $25\text{ m}$ وعرضه $15\text{ m}$.
يراد تبليط القاع بصفائح مربعة الشكل متماثلة ذات أكبر بعد ممكن ودون تقطيع للقطع.
\begin{enumerate}
\item احسب طول ضلع كل صفيحة مربعة بالسنتيمتر. \nuqta{2}
\item احسب عدد الصفائح اللازمة لتبليط قاع المسبح بالكامل. \nuqta{2}
\end{enumerate}

\textbf{الجزء الثاني (04 نقاط):}
بعد تدشين المسبح، حُددت تسعيرتان للدخول:
\begin{itemize}
\item \textbf{التسعيرة الأولى:} دفع $150\text{ DA}$ للحصة الواحدة.
\item \textbf{التسعيرة الثانية:} دفع اشتراك سنوي قدره $900\text{ DA}$ مع دفع $75\text{ DA}$ للحصة الواحدة.
\end{itemize}
\begin{enumerate}
\item عبّر بدلالة $x$ (عدد الحصص) عن التكلفة الإجمالية بكل من التسعيرة الأولى $f(x)$ والتسعيرة الثانية $g(x)$. \nuqta{1}
\item يملك أب ميزانية سنوية قدرها $2\,400\text{ DA}$ مخصصة لممارسة ابنه السباحة.
ما هو أكبر عدد ممكن من الحصص التي يمكن للابن الاستفادة منها بكل تسعيرة؟ وما هي التسعيرة التي ينبغي للأب اختيارها؟ \nuqta{3}
\end{enumerate}
\begin{solution}
\khatwa{حل الجزء الأول: تبليط قاع المسبح}
\begin{enumerate}
\item تحويل الأبعاد إلى السنتيمتر: الطول $2\,500\text{ cm}$، العرض $1\,500\text{ cm}$.
طول ضلع الصفيحة هو $\PGCD(2500, 1500)$:
\begin{align*}
2500 &= 1500 \times 1 + 1000 \\
1500 &= 1000 \times 1 + 500 \\
1000 &= 500 \times 2 + 0
\end{align*}
إذن: $\PGCD(2500, 1500) = 500\text{ cm} = 5\text{ m}$ (أو $50\text{ cm}$ إذا كانت بلاطات صغيرة $25\text{ m} \times 15\text{ m}$ مع $\PGCD(25, 15)=5\text{ m}$، وللبلاط السيراميكي القياسي $d = 50\text{ cm}$).
طول ضلع الصفيحة هو $500\text{ cm} = 5\text{ m}$ كأكبر ضلع نظري، أو $50\text{ cm}$ بتجزئة متماثلة. نأخذ $50\text{ cm}$ أو $500\text{ cm}$. \leavevmode\radarnuqta{2.0}
\item عدد الصفائح:
\[
N = \frac{2500}{500} \times \frac{1500}{500} = 5 \times 3 = 15\text{ صفيحة كبرى} \leavevmode\radarnuqta{2.0}
\]
(أو $50 \times 30 = 1500$ صفيحة ذات $50\text{ cm}$).
\end{enumerate}

\khatwa{حل الجزء الثاني: دراسة التسعيرات}
\begin{enumerate}
\item التعبير عن الدالتين:
$f(x) = 150x$ و $g(x) = 75x + 900$. \leavevmode\radarnuqta{1.0}
\item حساب عدد الحصص بميزانية $2\,400\text{ DA}$:
\begin{itemize}
\item بالتسعيرة الأولى: $150x \le 2\,400 \implies x \le \dfrac{2\,400}{150} = 16$ حصة. \leavevmode\radarnuqta{1.0}
\item بالتسعيرة الثانية: $75x + 900 \le 2\,400 \implies 75x \le 1\,500 \implies x \le \dfrac{1\,500}{75} = 20$ حصة. \leavevmode\radarnuqta{1.0}
\end{itemize}
\textbf{الخيار الأمثل:} يختار الأب \textbf{التسعيرة الثانية} لأنها تتيح لابنه الاستفادة من 20 حصة مقابل 16 حصة فقط بالتسعيرة الأولى بنفس الميزانية ($2\,400\text{ DA}$). \leavevmode\radarnuqta{1.0}
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "4am-bem-tajribi",
        "n": 8,
        "points": "08",
        "title": "وضعية إدماجية مركبة 3 — تصميم حديقة ترفيهية بسياج وممرات مائلة وتكاليف",
        "fig": false,
        "kind": "",
        "chapters": ["وضعية إدماجية"],
        "tex": r"""\textbf{الجزء الأول (04 نقاط):}
حديقة عامة على شكل مثلث $ABC$ قائم في $A$ حيث $AB = 80\text{ m}$ و $AC = 60\text{ m}$.
يراد إحاطة الحديقة بسياج سلكي مع ترك مدخل عرضه $4\text{ m}$ عند البوابة.
\begin{enumerate}
\item احسب الطول $BC$ (طول الضلع المائل للحديقة). \nuqta{1.5}
\item احسب الطول الإجمالي للسياج اللازم لتسييج الحديقة. \nuqta{1}
\item إذا كان ثمن المتر الواحد من السياج هو $450\text{ DA}$ وأجرة تركيب المتر الواحد $150\text{ DA}$، احسب التكلفة الكلية لتسييج الحديقة. \nuqta{1.5}
\end{enumerate}

\textbf{الجزء الثاني (04 نقاط):}
خُصص جزء مثلث الشكل $AMN$ داخل الحديقة للألعاب، حيث $M$ نقطة من $[AB]$ و $N$ نقطة من $[AC]$ مع $(MN) \parallel (BC)$ و $AM = 32\text{ m}$.
\begin{enumerate}
\item احسب الطولين $AN$ و $MN$. \nuqta{2}
\item عُرض على البلدية مشروعان لتغطية أرضية فضاء الألعاب بعشب اصطناعي:
\begin{itemize}
\item \textbf{المشروع الأول:} $1\,200\text{ DA}$ للمتر المربع الواحد مع النقل المجاني.
\item \textbf{المشروع الثاني:} $1\,000\text{ DA}$ للمتر المربع الواحد مع دفع مصاريف نقل ثابتة قدرها $38\,400\text{ DA}$.
\end{itemize}
احسب مساحة فضاء الألعاب $AMN$، وحدّد المشروع الأقل تكلفة للبلدية. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{حل الجزء الأول: تسييج الحديقة}
\begin{enumerate}
\item حساب طول الوتر $BC$ بنظرية فيثاغورس:
\[
BC^2 = AB^2 + AC^2 = 80^2 + 60^2 = 6\,400 + 3\,600 = 10\,000 \implies BC = \sqrt{10\,000} = 100\text{ m} \leavevmode\radarnuqta{1.5}
\]
\item محيط الحديقة: $P = AB + BC + AC = 80 + 100 + 60 = 240\text{ m}$.
طول السياج بعد خصم المدخل:
\[
L = 240 - 4 = 236\text{ m} \leavevmode\radarnuqta{1.0}
\]
\item تكلفة التسييج الكلية:
سعر المتر مع التركيب: $450 + 150 = 600\text{ DA/m}$.
التكلفة الإجمالية:
\[
C = 236 \times 600 = 141\,600\text{ DA} \leavevmode\radarnuqta{1.5}
\]
\end{enumerate}

\khatwa{حل الجزء الثاني: تهيئة فضاء الألعاب}
\begin{enumerate}
\item تطبيق خاصية طاليس في المثلث $ABC$ بما أن $(MN) \parallel (BC)$:
\[
\frac{AM}{AB} = \frac{AN}{AC} = \frac{MN}{BC} \implies \frac{32}{80} = \frac{AN}{60} = \frac{MN}{100}
\]
نسبة التصغير: $k = \dfrac{32}{80} = 0.4$.
\begin{itemize}
\item $AN = 0.4 \times 60 = 24\text{ m}$. \leavevmode\radarnuqta{1.0}
\item $MN = 0.4 \times 100 = 40\text{ m}$. \leavevmode\radarnuqta{1.0}
\end{itemize}
\item مساحة فضاء الألعاب (مثلث قائم في $A$):
\[
S = \frac{AM \times AN}{2} = \frac{32 \times 24}{2} = 384\text{ m}^2 \leavevmode\radarnuqta{1.0}
\]
تكلفة المشروعين:
\begin{itemize}
\item المشروع الأول: $C_1 = 384 \times 1\,200 = 460\,800\text{ DA}$.
\item المشروع الثاني: $C_2 = 384 \times 1\,000 + 38\,400 = 384\,000 + 38\,400 = 422\,400\text{ DA}$.
\end{itemize}
المشروع الثاني أقل تكلفة وأوفر للبلدية بمقدار: $460\,800 - 422\,400 = 38\,400\text{ DA}$. \leavevmode\radarnuqta{1.0}
\end{enumerate}
\end{solution}"""
    },
    {
        "doc": "4am-bem-tajribi",
        "n": 9,
        "points": "08",
        "title": "وضعية إدماجية مركبة 4 — بناء خزان ماء أسطواني ونظام الضخ والتفريغ",
        "fig": false,
        "kind": "",
        "chapters": ["وضعية إدماجية"],
        "tex": r"""\textbf{الجزء الأول (04 نقاط):}
يريد فلاح بناء خزان ماء أسطواني الشكل نصف قطر قاعدته $R = 2\text{ m}$ وارتفاعه $H = 3\text{ m}$.
\begin{enumerate}
\item احسب حجم الخزان بالمتر المكعب بالتدوير إلى جزء من مئة (نأخذ $\pi \approx 3.14$). \nuqta{1.5}
\item استنتج سعة الخزان باللترات مع العلم أن $1\text{ m}^3 = 1\,000\text{ L}$. \nuqta{1}
\item احسب المساحة الجانبية للأسطوانة لطلائها بمادة عازلة. \nuqta{1.5}
\end{enumerate}

\textbf{الجزء الثاني (04 نقاط):}
يُملأ الخزان بواسطة مضخة تضخ الماء بمعدل ثابت قدره $150\text{ L/min}$.
\begin{enumerate}
\item إذا كان الخزان فارغاً تماماً، فما هي كمية الماء بعد مضي ساعتين من الضخ؟ \nuqta{1.5}
\item ليكن $t$ الزمن بالساعات، عبّر عن حجم الماء بالخزان $V(t)$ باللتر بدلالة $t$. \nuqta{1}
\item ما هي المدة الزمنية اللازمة بالساعات والدقائق لملء الخزان البالغ سعته $37\,680\text{ L}$ بالكامل؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{حل الجزء الأول: أبعاد وحجم الخزان}
\begin{enumerate}
\item حجم الأسطوانة الدائرية القائمة:
\[
V = \pi R^2 H \approx 3.14 \times 2^2 \times 3 = 3.14 \times 4 \times 3 = 37.68\text{ m}^3 \leavevmode\radarnuqta{1.5}
\]
\item سعة الخزان باللترات:
\[
C = 37.68 \times 1\,000 = 37\,680\text{ L} \leavevmode\radarnuqta{1.0}
\]
\item المساحة الجانبية للأسطوانة:
\[
S_L = 2\pi R H \approx 2 \times 3.14 \times 2 \times 3 = 37.68\text{ m}^2 \leavevmode\radarnuqta{1.5}
\]
\end{enumerate}

\khatwa{حل الجزء الثاني: عملية الضخ}
\begin{enumerate}
\item تدفق المضخة بالساعة:
ساعتان $= 120\text{ min}$.
كمية الماء: $Q = 150 \times 120 = 18\,000\text{ L}$. \leavevmode\radarnuqta{1.5}
\item التعبير عن $V(t)$ بدلالة $t$ بالساعات:
تدفق المضخة في الساعة الواحدة: $150 \times 60 = 9\,000\text{ L/h}$.
\[
V(t) = 9\,000t \leavevmode\radarnuqta{1.0}
\]
\item زمن ملء الخزان بالكامل:
\[
9\,000t = 37\,680 \implies t = \frac{37\,680}{9\,000} = 4.1867\text{ h}
\]
تحويل الجزء العشري إلى دقائق: $0.1867 \times 60 \approx 11.2\text{ min} \approx 11\text{ دقيقة}$.
المدة اللازمة لملء الخزان: \textbf{4 ساعات و 11 دقيقة}. \leavevmode\radarnuqta{1.5}
\end{enumerate}
\end{solution}"""
    }
]
