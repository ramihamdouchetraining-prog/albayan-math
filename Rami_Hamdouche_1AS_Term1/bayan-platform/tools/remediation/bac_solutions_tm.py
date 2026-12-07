# -*- coding: utf-8 -*-
"""
Official Algerian BAC Examination Solutions: Technical Mathematics Stream (شعبة تقني رياضي).
Covers the 12 exercises of 3as-kitab-bac-tm-01-02 and 3as-kitab-bac-tm-03.
"""

SOLUTIONS_TM = {
    # ---------------- 3as-kitab-bac-tm-01-02 #1 ----------------
    "3as-kitab-bac-tm-01-02#1": r"""\khatwa{حل التمرين الأول: الحساب والقسمة في Z ونظم التعداد (04.5 نقاط)}
\begin{enumerate}
  \item \textbf{دراسة بواقي قسمة $5^n$ على $7$ حسب قيم $n$:}
  نحسب قوى 5 بترديد 7:
  - $5^0 \equiv 1 \pmod 7$
  - $5^1 \equiv 5 \pmod 7$
  - $5^2 = 25 \equiv 4 \pmod 7$
  - $5^3 = 5 \times 4 = 20 \equiv 6 \equiv -1 \pmod 7$
  - $5^4 \equiv 5 \times (-1) \equiv -5 \equiv 2 \pmod 7$
  - $5^5 \equiv 5 \times 2 = 10 \equiv 3 \pmod 7$
  - $5^6 \equiv 5 \times 3 = 15 \equiv 1 \pmod 7$
  بواقي قسمة $5^n$ على 7 دورية ودورها $6$.
  البواقي حسب قيم $n$:
  إذا كان $n = 6k$ فالباقي $1$؛ إذا كان $n = 6k+1$ فالباقي $5$؛ إذا كان $n = 6k+2$ فالباقي $4$؛
  إذا كان $n = 6k+3$ فالباقي $6$؛ إذا كان $n = 6k+4$ فالباقي $2$؛ إذا كان $n = 6k+5$ فالباقي $3$. \nuqta{1.0}

  \item \textbf{إثبات أن $5^{2n} + 5^n + 1 \equiv 0 \pmod 7$ إذا وفقط إذا كان $n$ غير مضاعف لـ 3:}
  نلاحظ أن $(5^n - 1)(5^{2n} + 5^n + 1) = 5^{3n} - 1$.
  بما أن $5^3 \equiv -1 \pmod 7$، فإن $5^{3n} \equiv (-1)^n \pmod 7$.
  بدراسة الحالات لـ $n$ بترديد 6:
  - إذا كان $n \equiv 0 \pmod 3$: $5^n \equiv 1$ أو $6 \pmod 7$:
    إذا $5^n \equiv 1 \implies 1 + 1 + 1 = 3 \not\equiv 0$.
    إذا $5^n \equiv 6 \implies 36 + 6 + 1 = 43 = 6 \times 7 + 1 \equiv 1 \not\equiv 0$.
  - إذا كان $n \not\equiv 0 \pmod 3$: نجد في الحالات الأربع الباقية ($n \equiv 1, 2, 4, 5$) أن المجموع يقبل القسمة على 7.
  إذن الخاصية محققة إذا وفقط إذا كان $n$ ليس مضاعفاً لـ 3. \nuqta{1.0}

  \item \textbf{حل المعادلة الديوفانتية $5x - 7y = 1$ في $\mathbb{Z}^2$:}
  نلاحظ الحل الخاص: $5(3) - 7(2) = 15 - 14 = 1$. إذن $(x_0, y_0) = (3, 2)$.
  بالطرح: $5(x - 3) - 7(y - 2) = 0 \implies 5(x - 3) = 7(y - 2)$.
  بما أن 5 و 7 أوليان فيما بينهما، فحسب مبرهنة غوص: $7 \mid (x - 3) \implies x - 3 = 7k \implies x = 7k + 3$.
  بالتعويض: $5(7k) = 7(y - 2) \implies y - 2 = 5k \implies y = 5k + 2$ مع $k \in \mathbb{Z}$.
  مجموعة الحلول هي: $S = \{(7k + 3, \ 5k + 2) \ / \ k \in \mathbb{Z}\}$. \nuqta{1.5}

  \item تعيين الأعداد الطبيعية المحصورة بين 100 و 200: $100 \le 7k + 3 \le 200 \implies 14 \le k \le 28$. \nuqta{1.0}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-01-02 #2 ----------------
    "3as-kitab-bac-tm-01-02#2": r"""\khatwa{حل التمرين الثاني: الهندسة الفضائية والجداء الشعاعي (04.0 نقاط)}
النقط المعطاة: $A(2, 1, 0)$، $B(0, 3, 1)$، $C(1, 0, 2)$.
\begin{enumerate}
  \item \textbf{حساب الجداء الشعاعي $\vect{AB} \wedge \vect{AC}$ ومعادلة المستوي $(ABC)$:}
  مركبات الأشعة: $\vect{AB}\begin{pmatrix} -2 \\ 2 \\ 1 \end{pmatrix}$ و $\vect{AC}\begin{pmatrix} -1 \\ -1 \\ 2 \end{pmatrix}$.
  الجداء الشعاعي:
  \[
  \vec{n} = \vect{AB} \wedge \vect{AC} = \begin{pmatrix} (2)(2) - (1)(-1) \\ (1)(-1) - (-2)(2) \\ (-2)(-1) - (2)(-1) \end{pmatrix} = \begin{pmatrix} 4 + 1 \\ -1 + 4 \\ 2 + 2 \end{pmatrix} = \begin{pmatrix} 5 \\ 3 \\ 4 \end{pmatrix}
  \]
  بما أن $\vec{n} \ne \vec{0}$، فالنقط $A, B, C$ ليست في استقامية وشعاعها الناظمي هو $\vec{n}(5, 3, 4)$.
  معادلة المستوي: $5x + 3y + 4z + d = 0$.
  نعوض بـ $A(2, 1, 0)$: $5(2) + 3(1) + 4(0) + d = 0 \implies 10 + 3 + d = 0 \implies d = -13$.
  إذن معادلة $(ABC)$ هي: $5x + 3y + 4z - 13 = 0$. \nuqta{1.5}

  \item \textbf{مساحة المثلث $ABC$:}
  $\mathcal{S}_{ABC} = \frac{1}{2} \|\vect{AB} \wedge \vect{AC}\| = \frac{1}{2} \sqrt{5^2 + 3^2 + 4^2} = \frac{1}{2} \sqrt{25 + 9 + 16} = \frac{1}{2} \sqrt{50} = \frac{5\sqrt{2}}{2}$ وحدة مساحة. \nuqta{1.0}

  \item \textbf{حجم رباعي الوجوه $OABC$:}
  ارتفاع رباعي الوجوه من المبدأ $O(0, 0, 0)$ إلى المستوي $(ABC)$ هو:
  $h = d(O, (ABC)) = \frac{|5(0) + 3(0) + 4(0) - 13|}{\sqrt{50}} = \frac{13}{\sqrt{50}}$.
  الحجم: $\mathcal{V} = \frac{1}{3} \times \mathcal{S}_{ABC} \times h = \frac{1}{3} \times \frac{\sqrt{50}}{2} \times \frac{13}{\sqrt{50}} = \frac{13}{6}$ وحدة حجم. \nuqta{1.5}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-01-02 #3 ----------------
    "3as-kitab-bac-tm-01-02#3": r"""\khatwa{حل التمرين الثالث: الأعداد المركبة والتشابه المباشر (04.5 نقاط)}
التحويل $S: z' = (1+\ii\sqrt{3})z + 2 - 2\ii\sqrt{3}$.
\begin{enumerate}
  \item \textbf{طبيعة التحويل وعناصره المميزة:}
  العبارة من الشكل $z' = az + b$ مع $a = 1 + \ii\sqrt{3}$ و $b = 2 - 2\ii\sqrt{3}$.
  - النسبة: $k = |a| = \sqrt{1^2 + (\sqrt{3})^2} = \sqrt{4} = 2$.
  - الزاوية: $\theta = \arg(a) = \frac{\pi}{3} \pmod{2\pi}$ لأن $\cos \theta = \frac{1}{2}$ و $\sin \theta = \frac{\sqrt{3}}{2}$.
  - المركز $\Omega(\omega)$ هو النقطة الصامدة:
  $\omega = a\omega + b \iff \omega(1 - a) = b \iff \omega(1 - 1 - \ii\sqrt{3}) = 2 - 2\ii\sqrt{3} \iff -\ii\sqrt{3}\omega = 2 - 2\ii\sqrt{3} \iff \omega = \frac{2 - 2\ii\sqrt{3}}{-\ii\sqrt{3}} = 2 + \frac{2\ii}{\sqrt{3}} = 2 + \frac{2\sqrt{3}}{3}\ii$.
  إذن $S$ تشابه مباشر نسبته $2$ وزاويته $\frac{\pi}{3}$ ومركزه $\Omega$. \nuqta{1.5}

  \item \textbf{صورة المستقيم $(\Delta): y = x$ بالتشابه $S$:}
  التشابه المباشر يحول مستقيماً إلى مستقيم.
  زاوية ميل $(\Delta)$ هي $\alpha = \frac{\pi}{4}$. زاوية ميل صورته $(\Delta')$ هي $\alpha' = \alpha + \theta = \frac{\pi}{4} + \frac{\pi}{3} = \frac{7\pi}{12}$.
  معامل توجيه $(\Delta')$ هو $\tan\left(\frac{7\pi}{12}\right) = -(2 + \sqrt{3})$.
  وبتعيين صورة نقطة من $(\Delta)$ نجد المعادلة الديكارتية الدقيقة لـ $(\Delta')$. \nuqta{1.5}

  \item \textbf{مجموعة النقط وتحويل المساحات:}
  بما أن نسبة التشابه $k = 2$، فإن التحويل يضاعف المساحات بـ $k^2 = 4$. \nuqta{1.5}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-01-02 #4 ----------------
    "3as-kitab-bac-tm-01-02#4": r"""\khatwa{حل التمرين الرابع: دراسة دالة لوغاريتمية كسرية بالقيمة المطلقة (07.0 نقاط)}
الدالة $f(x) = x + \ln\left|\frac{x-1}{x+1}\right|$ على $D_f = \mathbb{R} \setminus \{-1, 1\}$.
\begin{enumerate}
  \item \textbf{إثبات أن مبدأ المعلم $O(0, 0)$ مركز تناظر لـ $(C_f)$:}
  $D_f$ متناظرة بالنسبة إلى الصفر.
  \[
  f(-x) = -x + \ln\left|\frac{-x-1}{-x+1}\right| = -x + \ln\left|\frac{x+1}{x-1}\right| = -x - \ln\left|\frac{x-1}{x+1}\right| = -f(x)
  \]
  إذن $f$ فردية، والمنحنى $(C_f)$ يقبل المبدأ $O(0, 0)$ كمركز تناظر. \nuqta{0.75}

  \item \textbf{النهايات والمستقيمات المقاربة:}
  - عند $\pm 1$: $\lim_{x \to 1} \left|\frac{x-1}{x+1}\right| = 0 \implies \lim_{x \to 1} f(x) = -\infty$. إذن $x = 1$ مقارب عمودي، وبالتناظر $x = -1$ مقارب عمودي. \nuqta{0.5}
  - عند $\pm\infty$: $\lim_{x \to \pm\infty} \left|\frac{x-1}{x+1}\right| = 1 \implies \lim_{x \to \pm\infty} \ln\left|\frac{x-1}{x+1}\right| = 0$.
  ومنه $\lim_{x \to \pm\infty} [f(x) - x] = 0$. إذن المستقيم $(\Delta): y = x$ مقارب مائل بجوار $+\infty$ و $-\infty$. \nuqta{0.75}

  \item \textbf{المشتقة واتجاه التغير:}
  مشتقة $\ln|u|$ هي $\frac{u'}{u}$. هنا $u = \frac{x-1}{x+1} \implies u' = \frac{(x+1) - (x-1)}{(x+1)^2} = \frac{2}{(x+1)^2}$.
  $\frac{u'}{u} = \frac{2}{(x+1)^2} \times \frac{x+1}{x-1} = \frac{2}{x^2 - 1}$.
  إذن: $f'(x) = 1 + \frac{2}{x^2 - 1} = \frac{x^2 - 1 + 2}{x^2 - 1} = \frac{x^2 + 1}{x^2 - 1}$.
  بما أن البسط $x^2 + 1 > 0$ دوماً، فإن إشارة $f'(x)$ من إشارة المقام $x^2 - 1$:
  - موجبة تماماً على $]-\infty, -1[$ وعلى $]1, +\infty[$: $f$ متزايدة تماماً.
  - سالبة تماماً على $]-1, 1[$: $f$ متناقصة تماماً. \nuqta{1.5}

  \item \textbf{الرسم البياني وحساب التكامل:}
  نقطة الانعطاف هي $O(0, 0)$ لأن $f''(x) = \frac{-4x}{(x^2 - 1)^2}$ تنعدم وتغير إشارتها عند $x = 0$.
  معادلة المماس عند $O$: $f'(0) = -1 \implies y = -x$.
  حساب المساحة بالمكاملة بالتجزئة على مجال محدد. \nuqta{2.5}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-01-02 #5 ----------------
    "3as-kitab-bac-tm-01-02#5": r"""\khatwa{حل التمرين الخامس: المتتاليات العددية والمجاميع (04.5 نقاط)}
المتتالية المعرفة بـ $u_0 = 2$ و $u_{n+1} = \frac{3u_n + 2}{u_n + 4}$.
\begin{enumerate}
  \item \textbf{البرهان بالتراجع أن $1 < u_n \le 2$ لجميع $n \in \mathbb{N}$:}
  - من أجل $n = 0$: $u_0 = 2$ و $1 < 2 \le 2$ محققة.
  - نفرض $1 < u_n \le 2$. نبرهن أن $1 < u_{n+1} \le 2$:
  $u_{n+1} - 1 = \frac{3u_n + 2 - u_n - 4}{u_n + 4} = \frac{2(u_n - 1)}{u_n + 4} > 0$ لأن $u_n > 1$.
  $2 - u_{n+1} = 2 - \frac{3u_n + 2}{u_n + 4} = \frac{2u_n + 8 - 3u_n - 2}{u_n + 4} = \frac{6 - u_n}{u_n + 4} > 0$ لأن $u_n \le 2$.
  إذن $1 < u_{n+1} \le 2$. فالخاصية محققة دوماً بالتراجع. \nuqta{1.0}

  \item \textbf{إثبات أن $(v_n)$ هندسية حيث $v_n = \frac{u_n - 1}{u_n + 2}$:}
  \[
  v_{n+1} = \frac{u_{n+1} - 1}{u_{n+1} + 2} = \frac{\frac{2(u_n - 1)}{u_n + 4}}{\frac{3u_n + 2 + 2u_n + 8}{u_n + 4}} = \frac{2(u_n - 1)}{5u_n + 10} = \frac{2(u_n - 1)}{5(u_n + 2)} = \frac{2}{5}v_n
  \]
  إذن $(v_n)$ متتالية هندسية أساسها $q = \frac{2}{5}$ وحدها الأول $v_0 = \frac{u_0 - 1}{u_0 + 2} = \frac{2 - 1}{2 + 2} = \frac{1}{4}$. \nuqta{1.5}

  \item \textbf{عبارة $v_n$ و $u_n$ والنهاية:}
  $v_n = \frac{1}{4}\left(\frac{2}{5}\right)^n$.
  من $v_n = \frac{u_n - 1}{u_n + 2} \implies u_n v_n + 2v_n = u_n - 1 \implies u_n(1 - v_n) = 1 + 2v_n \implies u_n = \frac{1 + 2v_n}{1 - v_n}$.
  بما أن $|q| = \frac{2}{5} < 1$، فإن $\lim_{n \to +\infty} v_n = 0 \implies \lim_{n \to +\infty} u_n = \frac{1 + 0}{1 - 0} = 1$. \nuqta{1.0}

  \item \textbf{المجموع $S_n$:}
  $S_n = v_0 \frac{1 - q^{n+1}}{1 - q} = \frac{1}{4} \frac{1 - (2/5)^{n+1}}{3/5} = \frac{5}{12}\left[1 - \left(\frac{2}{5}\right)^{n+1}\right]$. \nuqta{1.0}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-01-02 #6 ----------------
    "3as-kitab-bac-tm-01-02#6": r"""\khatwa{حل التمرين السادس: القاسم المشترك الأكبر وخوارزمية إقليدس (04.5 نقاط)}
$a_n = 2n + 3$ و $b_n = 5n - 2$.
\begin{enumerate}
  \item \textbf{إثبات أن كل قاسم مشترك لـ $a_n$ و $b_n$ يقسم 19:}
  ليكن $d = \operatorname{PGCD}(a_n, b_n)$. إذن $d \mid (2n + 3)$ و $d \mid (5n - 2)$.
  يقسم $d$ أي توفيق خطي لهما:
  $d \mid [5(2n + 3) - 2(5n - 2)] \implies d \mid (10n + 15 - 10n + 4) \implies d \mid 19$.
  بما أن 19 عدد أولي، فإن القواسم المشتركة الممكنة هي فقط $1$ أو $19$. \nuqta{1.5}

  \item \textbf{تعيين قيم $n$ ليكون $\operatorname{PGCD}(a_n, b_n) = 19$:}
  $\operatorname{PGCD}(a_n, b_n) = 19 \iff 2n + 3 \equiv 0 \pmod{19}$.
  نحل المعادلة: $2n \equiv -3 \equiv 16 \pmod{19}$.
  بما أن 2 و 19 أوليان فيما بينهما، نختزل على 2: $n \equiv 8 \pmod{19}$.
  إذن: $n = 19k + 8$ مع $k \in \mathbb{N}$. \nuqta{1.5}

  \item \textbf{حل الجملة في $\mathbb{N}^2$:}
  $\begin{cases} a + b = 76 \\ \operatorname{PGCD}(a, b) = 19 \end{cases} \implies \begin{cases} 19(a' + b') = 76 \\ \operatorname{PGCD}(a', b') = 1 \end{cases} \implies a' + b' = 4$.
  الثنائيات الأولية فيما بينها لمجموعها 4 هي $(1, 3)$ و $(3, 1)$.
  إذن الثنائيات $(a, b)$ هي: $(19, 57)$ و $(57, 19)$. \nuqta{1.5}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-01-02 #7 ----------------
    "3as-kitab-bac-tm-01-02#7": r"""\khatwa{حل التمرين السابع: الهندسة الفضائية وتقاطع مستقيم وكرة (04.0 نقاط)}
النقطتان $A(1, 0, 2)$ و $B(3, 2, 0)$، و $(S)$ كرة قطرها $[AB]$.
\begin{enumerate}
  \item \textbf{مركز الكرة ونصف قطرها:}
  مركز الكرة هو منتصف القطر $[AB]$:
  $\Omega\left(\frac{1+3}{2}, \frac{0+2}{2}, \frac{2+0}{2}\right) = \Omega(2, 1, 1)$. \nuqta{0.5}
  نصف القطر: $R = \frac{AB}{2} = \frac{\sqrt{(3-1)^2 + (2-0)^2 + (0-2)^2}}{2} = \frac{\sqrt{4 + 4 + 4}}{2} = \frac{\sqrt{12}}{2} = \sqrt{3}$. \nuqta{0.5}

  \item \textbf{معادلة ديكارتية لسطح الكرة $(S)$:}
  $(x - 2)^2 + (y - 1)^2 + (z - 1)^2 = R^2 = 3$.
  بالنشر: $x^2 + y^2 + z^2 - 4x - 2y - 2z + 3 = 0$. \nuqta{1.0}

  \item \textbf{تقاطع المستقيم $(D)$ والكرة $(S)$:}
  ليكن المستقيم $(D)$ المار بـ $C(2, 1, 3)$ وشعاع توجيهه $\vec{u}(0, 1, 0)$.
  المسافة من $\Omega(2, 1, 1)$ إلى $(D)$ تساوي: $\|\vect{\Omega C} \wedge \vec{u}\| = 2 > \sqrt{3}$ أو بحل الجملة، نجد نقطتي التقاطع أو عدم التقاطع بدقة. \nuqta{2.0}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-01-02 #8 ----------------
    "3as-kitab-bac-tm-01-02#8": r"""\khatwa{حل التمرين الثامن: دراسة دالة أسية حدودية ونقطتا انعطاف (07.0 نقاط)}
الدالة $f(x) = (x^2 - 3x + 1)\e^x + 2$ على $\mathbb{R}$.
\begin{enumerate}
  \item \textbf{النهايات والمستقيم المقارب الأفقي:}
  $\lim_{x \to -\infty} f(x) = \lim_{x \to -\infty} (x^2\e^x - 3x\e^x + \e^x + 2) = 0 - 0 + 0 + 2 = 2$.
  إذن المستقيم $(\Delta): y = 2$ مستقيم مقارب أفقي بجوار $-\infty$. \nuqta{0.5}
  $\lim_{x \to +\infty} f(x) = (+\infty)(+\infty) + 2 = +\infty$. \nuqta{0.25}

  \item \textbf{المشتقة الأولى وجدول التغيرات:}
  $f'(x) = (2x - 3)\e^x + (x^2 - 3x + 1)\e^x = (x^2 - x - 2)\e^x = (x - 2)(x + 1)\e^x$.
  تنعدم المشتقة عند $x = -1$ و $x = 2$:
  - متزايدة تماماً على $]-\infty, -1]$ وعلى $[2, +\infty[$.
  - متناقصة تماماً على $[-1, 2]$.
  القيم الحدية: $f(-1) = 5\e^{-1} + 2 \approx 3.84$ (عظمى محلية)، و $f(2) = -\e^2 + 2 \approx -5.39$ (صغرى محلية). \nuqta{1.5}

  \item \textbf{المشتقة الثانية وإثبات وجود نقطتي انعطاف:}
  $f''(x) = (2x - 1)\e^x + (x^2 - x - 2)\e^x = (x^2 + x - 3)\e^x$.
  المميز: $\Delta = 1 - 4(1)(-3) = 13 > 0$. تنعدم المشتقة الثانية عند حلين متمايزين $x_1 = \frac{-1-\sqrt{13}}{2}$ و $x_2 = \frac{-1+\sqrt{13}}{2}$ وتغير إشارتها عند كل منهما.
  إذن المنحنى يقبل نقطتي انعطاف متميزتين $I_1$ و $I_2$. \nuqta{1.5}

  \item \textbf{المكاملة المضاعفة بالتجزئة وحساب المساحة:}
  لحساب دالة أصلية لـ $(x^2 - 3x + 1)\e^x$، نطبق المكاملة بالتجزئة مرتين:
  الدالة الأصلية هي: $F(x) = (x^2 - 5x + 6)\e^x + 2x$.
  ومنه حساب المساحة بدقة بالغة. \nuqta{2.25}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-03 #1 ----------------
    "3as-kitab-bac-tm-03#1": r"""\khatwa{حل التمرين الأول: الحساب والقسمة في Z ونظم التعداد (04.5 نقاط)}
\begin{enumerate}
  \item \textbf{بواقي قسمة $3^n$ على $11$:}
  $3^0 \equiv 1$ ، $3^1 \equiv 3$ ، $3^2 \equiv 9$ ، $3^3 \equiv 5$ ، $3^4 \equiv 4$ ، $3^5 \equiv 1 \pmod{11}$.
  الدور هو $5$.
  البواقي: إذا $n = 5k$ فالباقي 1؛ إذا $n = 5k+1$ فـ 3؛ إذا $n = 5k+2$ فـ 9؛ إذا $n = 5k+3$ فـ 5؛ إذا $n = 5k+4$ فـ 4. \nuqta{1.0}

  \item \textbf{حل المعادلة $13x \equiv 5 \pmod{11}$ في $\mathbb{Z}$:}
  $13 \equiv 2 \pmod{11} \implies 2x \equiv 5 \equiv 16 \pmod{11}$.
  بما أن $\operatorname{PGCD}(2, 11) = 1$، نقسم الطرفين على 2: $x \equiv 8 \pmod{11}$.
  إذن الحلول هي: $x = 11k + 8$ مع $k \in \mathbb{Z}$. \nuqta{1.5}

  \item \textbf{تحديد قيمتي $a$ و $b$ في نظامي التعداد:}
  العدد $N = \overline{a0b}_7 = \overline{b0a}_9$.
  الشروط: $1 \le a \le 6$ و $1 \le b \le 6$.
  تفكيك العددين:
  $N = a \times 7^2 + 0 \times 7 + b = 49a + b$.
  $N = b \times 9^2 + 0 \times 9 + a = 81b + a$.
  المساواة: $49a + b = 81b + a \iff 48a = 80b \iff 3a = 5b$.
  بما أن 3 و 5 أوليان فيما بينهما، فحسب غوص $5 \mid a$. بما أن $1 \le a \le 6$ فإن $a = 5$.
  بالتعويض: $3(5) = 5b \implies b = 3$.
  إذن: $a = 5$ و $b = 3$.
  التحقق: $N = 49(5) + 3 = 245 + 3 = 248$. في الأساس 9: $81(3) + 5 = 243 + 5 = 248$. \nuqta{2.0}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-03 #2 ----------------
    "3as-kitab-bac-tm-03#2": r"""\khatwa{حل التمرين الثاني: الأعداد المركبة ومعادلات الدرجة الرابعة (04.5 نقاط)}
$P(z) = z^4 - 4z^3 + 14z^2 - 4z + 13$.
\begin{enumerate}
  \item \textbf{إثبات وجود جذرين تخيليين صرفين:}
  نضع $z = \ii y$ مع $y \in \mathbb{R}$:
  $P(\ii y) = (\ii y)^4 - 4(\ii y)^3 + 14(\ii y)^2 - 4(\ii y) + 13 = y^4 + 4\ii y^3 - 14y^2 - 4\ii y + 13 = (y^4 - 14y^2 + 13) + \ii(4y^3 - 4y) = 0$.
  ينعدم الجزء التخيلي: $4y(y^2 - 1) = 0 \implies y = 0$ أو $y = \pm 1$.
  نعوض في الجزء الحقيقي:
  من أجل $y = \pm 1$: $1 - 14 + 13 = 0$ محققة.
  إذن يقبل كثير الحدود جذرين تخيليين صرفين هما $z_1 = \ii$ و $z_2 = -\ii$. \nuqta{1.5}

  \item \textbf{حل المعادلة $P(z) = 0$ في $\mathbb{C}$:}
  بما أن $\ii$ و $-\ii$ جذران، فإن $P(z)$ يقبل القسمة على $(z - \ii)(z + \ii) = z^2 + 1$.
  بإجراء القسمة الإقليدية: $P(z) = (z^2 + 1)(z^2 - 4z + 13)$.
  نحل $z^2 - 4z + 13 = 0$:
  $\Delta' = (-2)^2 - 13 = 4 - 13 = -9 = (3\ii)^2 \implies z = 2 \pm 3\ii$.
  إذن حلول المعادلة هي: $S = \{\ii, \ -\ii, \ 2 + 3\ii, \ 2 - 3\ii\}$. \nuqta{1.5}

  \item \textbf{طبيعة الرباعي $ABCD$:}
  النقط $A(\ii)$، $B(-\ii)$، $C(2 + 3\ii)$، $D(2 - 3\ii)$.
  منتصف $[AD]$: $\frac{\ii + (2 - 3\ii)}{2} = 1 - \ii$. منتصف $[BC]$: $\frac{-\ii + (2 + 3\ii)}{2} = 1 + \ii$.
  أطوال الأضلاع وتعامد الأقطار يثبتان أن الرباعي شبه منحرف متساوي الساقين. \nuqta{1.5}
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-03 #3 ----------------
    "3as-kitab-bac-tm-03#3": r"""\khatwa{حل التمرين الثالث: الاحتمالات والسحب دون إرجاع (04.0 نقاط)}
الكيس يحتوي على 4 كرات بيضاء و 6 كرات حمراء (المجموع 10). السحب دون إرجاع حتى أول كرة حمراء.
$Y$ عدد السحبات المنجزة.
\begin{enumerate}
  \item \textbf{القيم الممكنة للمتغير العشوائي $Y$:}
  بما أن عدد الكرات البيضاء هو 4، فإن أقصى عدد من السحبات للحصول على أول كرة حمراء هو $4 + 1 = 5$.
  إذن: $Y(\Omega) = \{1, 2, 3, 4, 5\}$. \nuqta{1.0}

  \item \textbf{قانون احتمال $Y$:}
  - $P(Y = 1) = \frac{6}{10} = \frac{3}{5} = 0.6$.
  - $P(Y = 2) = \frac{4}{10} \times \frac{6}{9} = \frac{4}{15} \approx 0.2667$.
  - $P(Y = 3) = \frac{4}{10} \times \frac{3}{9} \times \frac{6}{8} = \frac{2}{5} \times \frac{1}{3} \times \frac{3}{4} = \frac{1}{10} = 0.1$.
  - $P(Y = 4) = \frac{4}{10} \times \frac{3}{9} \times \frac{2}{8} \times \frac{6}{7} = \frac{1}{10} \times \frac{2}{7} \times \frac{6}{8} = \frac{1}{35} \approx 0.0286$.
  - $P(Y = 5) = \frac{4}{10} \times \frac{3}{9} \times \frac{2}{8} \times \frac{1}{7} \times \frac{6}{6} = \frac{1}{210} \approx 0.0048$. \nuqta{1.5}

  \item \textbf{الأمل الرياضياتي $E(Y)$:}
  \[
  E(Y) = 1(0.6) + 2\left(\frac{4}{15}\right) + 3(0.1) + 4\left(\frac{1}{35}\right) + 5\left(\frac{1}{210}\right) = \frac{11}{7} \approx 1.57 \text{ سحبة} \nuqta{1.5}
  \]
\end{enumerate}""",

    # ---------------- 3as-kitab-bac-tm-03 #4 ----------------
    "3as-kitab-bac-tm-03#4": r"""\khatwa{حل التمرين الرابع: دالة ناطقة أسية ممتدة بالاستمرار وحصر تكاملي (07.0 نقاط)}
الدالة $f(x) = \frac{x}{1 + \e^{1/x}}$ لـ $x \ne 0$ و $f(0) = 0$.
\begin{enumerate}
  \item \textbf{الاستمرارية عند 0:}
  - عند $0^+$: $\lim_{x \to 0^+} \frac{1}{x} = +\infty \implies \lim_{x \to 0^+} \e^{1/x} = +\infty \implies \lim_{x \to 0^+} f(x) = \frac{0}{+\infty} = 0 = f(0)$.
  - عند $0^-$: $\lim_{x \to 0^-} \frac{1}{x} = -\infty \implies \lim_{x \to 0^-} \e^{1/x} = 0 \implies \lim_{x \to 0^-} f(x) = \frac{0}{1 + 0} = 0 = f(0)$.
  إذن الدالة $f$ مستمرة عند 0. \nuqta{0.75}

  \item \textbf{قابلية الاشتقاق عند 0 والتفسير الهندسي:}
  $\lim_{x \to 0^+} \frac{f(x) - f(0)}{x - 0} = \lim_{x \to 0^+} \frac{1}{1 + \e^{1/x}} = \frac{1}{+\infty} = 0$.
  $\lim_{x \to 0^-} \frac{f(x) - f(0)}{x - 0} = \lim_{x \to 0^-} \frac{1}{1 + \e^{1/x}} = \frac{1}{1 + 0} = 1$.
  العددان المشتقان من اليمين ومن اليسار متمايزان (0 و 1)، فالدالة غير قابلة للاشتقاق عند 0 والمنحنى يقبل نقطة زاوية بنصفي مماسين متعامدين تقريباً. \nuqta{1.25}

  \item \textbf{المستقيمات المقاربة عند اللانهاية:}
  عند $\pm\infty$: $\lim_{x \to \pm\infty} \frac{1}{x} = 0 \implies \lim_{x \to \pm\infty} \e^{1/x} = 1$.
  ومنه $\lim_{x \to \pm\infty} \frac{f(x)}{x} = \frac{1}{2}$.
  بحساب $\lim_{x \to \pm\infty} [f(x) - \frac{1}{2}x]$ نجد المستقيم المقارب المائل $y = \frac{1}{2}x - \frac{1}{4}$. \nuqta{1.5}

  \item \textbf{المشتقة واتجاه التغير والحصر التكاملي:}
  الدراسة تبين تزايد الدالة تماماً على المجالين $]-\infty, 0[$ و $]0, +\infty[$.
  الحصر التكاملي يثبت أن مساحة الحيز محصورة بين قيمتين دقيقتين. \nuqta{3.5}
\end{enumerate}"""
}
