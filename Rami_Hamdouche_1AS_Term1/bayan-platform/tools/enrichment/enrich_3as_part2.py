# -*- coding: utf-8 -*-
"""3AS Curriculum Enrichment - Part 2: Literary Stream & Compound Scientific Models (26 Exercises)."""

false = False
true = True

EXERCISES_3AS_P2 = [
    # --- 3as-adab-fard (10 exercises: #4 to #13) ---
    {
        "doc": "3as-adab-fard",
        "n": 4,
        "points": "05",
        "title": "الموافقات في مجموعة الأعداد الصحيحة ودراسة بواقي القسمة على 5",
        "fig": false,
        "kind": "",
        "chapters": ["الموافقات في زاد"],
        "tex": r"""\begin{enumerate}
\item ادرس حسب قيم العدد الطبيعي $n$ بواقي قسمة العدد $3^n$ على $5$. \nuqta{2}
\item استنتج باقي قسمة كلاً من الأعداد الآتية على $5$: $3^{2024}$ و $3^{1445}$. \nuqta{1.5}
\item أثبت أنه من أجل كل عدد طبيعي $k$: $3^{4k+1} + 2 \equiv 0 \pmod 5$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. دراسة بواقي قسمة $3^n$ على 5:}
\begin{itemize}
\item $n = 0$: $3^0 = 1 \equiv 1 \pmod 5$.
\item $n = 1$: $3^1 = 3 \equiv 3 \pmod 5$.
\item $n = 2$: $3^2 = 9 \equiv 4 \pmod 5$.
\item $n = 3$: $3^3 = 27 \equiv 2 \pmod 5$.
\item $n = 4$: $3^4 = 81 \equiv 1 \pmod 5$.
\end{itemize}
البواقي دورية ودورها $4$.
إذن بواقي قسمة $3^n$ على 5 هي: $1$ إذا كان $n = 4k$؛ $3$ إذا كان $n = 4k+1$؛ $4$ إذا كان $n = 4k+2$؛ و $2$ إذا كان $n = 4k+3$ (حيث $k \in \N$). \leavevmode\radarnuqta{2.0}

\khatwa{2. استنتاج البواقي:}
\begin{itemize}
\item $2024 = 4 \times 506 + 0 \implies 3^{2024} \equiv 3^0 \equiv 1 \pmod 5$. الباقي هو 1. \leavevmode\radarnuqta{0.75}
\item $1445 = 4 \times 361 + 1 \implies 3^{1445} \equiv 3^1 \equiv 3 \pmod 5$. الباقي هو 3. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{3. إثبات قابلية القسمة:}
لدينا $3^{4k+1} \equiv 3 \pmod 5$.
إذن: $3^{4k+1} + 2 \equiv 3 + 2 \equiv 5 \equiv 0 \pmod 5$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 5,
        "points": "05",
        "title": "حل معادلات من الدرجة الأولى بالترديد في مجموعة الأعداد الصحيحة",
        "fig": false,
        "kind": "",
        "chapters": ["الموافقات في زاد"],
        "tex": r"""\begin{enumerate}
\item بيّن أن $2x \equiv 3 \pmod 7$ يكافئ $x \equiv 5 \pmod 7$. \nuqta{2}
\item عيّن الأعداد الطبيعية $x$ الأصغر تماماً من $30$ التي تحقق: $2x \equiv 3 \pmod 7$. \nuqta{1.5}
\item حل في $\Z$ جملة الموافقات: $x \equiv 2 \pmod 3$ و $x \equiv 3 \pmod 5$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حل المعادلة بترديد 7:}
لدينا $2x \equiv 3 \pmod 7$.
نضرب طرفي الموافقة في 4 (حيث $2 \times 4 = 8 \equiv 1 \pmod 7$):
\[
4(2x) \equiv 4(3) \pmod 7 \implies 8x \equiv 12 \pmod 7
\]
بما أن $8 \equiv 1 \pmod 7$ و $12 \equiv 5 \pmod 7$:
\[
x \equiv 5 \pmod 7 \leavevmode\radarnuqta{2.0}
\]

\khatwa{2. الأعداد الطبيعية الأصغر من 30:}
$x = 7k + 5$ مع $k \in \N$ و $x < 30$:
\begin{itemize}
\item $k = 0 \implies x = 5$
\item $k = 1 \implies x = 12$
\item $k = 2 \implies x = 19$
\item $k = 3 \implies x = 26$
\end{itemize}
القيم هي: $\{5; 12; 19; 26\}$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حل جملة الموافقات:}
$x \equiv 3 \pmod 5 \implies x = 5k + 3$.
نعوض في الأولى:
$5k + 3 \equiv 2 \pmod 3 \implies 2k \equiv -1 \equiv 2 \pmod 3 \implies k \equiv 1 \pmod 3 \implies k = 3m + 1$.
إذن: $x = 5(3m + 1) + 3 = 15m + 5 + 3 = 15m + 8$.
أي: $x \equiv 8 \pmod{15}$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 6,
        "points": "05",
        "title": "المتتاليات الحسابية: تعيين الأساس والحد الأول بدلالة حدين",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""$(u_n)$ متتالية حسابية معرفة على $\N$ بحيث: $u_3 = 11$ و $u_7 = 23$.
\begin{enumerate}
\item احسب أساس المتتالية $r$ وحدها الأول $u_0$. \nuqta{2}
\item اكتب عبارة الحد العام $u_n$ بدلالة $n$. \nuqta{1}
\item بيّن أن العدد $2024$ هو حد من حدود المتتالية، وعيّن رتبته. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الأساس والحد الأول:}
العلاقة بين حدين من متتالية حسابية:
$u_7 = u_3 + (7 - 3)r = u_3 + 4r$.
\[
23 = 11 + 4r \implies 4r = 12 \implies r = 3 \leavevmode\radarnuqta{1.0}
\]
الحد الأول:
\[
u_3 = u_0 + 3r \implies 11 = u_0 + 3(3) \implies u_0 = 11 - 9 = 2 \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. عبارة الحد العام:}
\[
u_n = u_0 + nr = 2 + 3n \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. إثبات أن 2024 حد وتعيين رتبته:}
\[
u_n = 2024 \implies 2 + 3n = 2024 \implies 3n = 2022 \implies n = \frac{2022}{3} = 674
\]
بما أن $674 \in \N$، فإن 2024 هو الحد $u_{674}$.
رتبته هي $674 + 1 = 675$ (لأن البداية من $u_0$). \leavevmode\radarnuqta{2.0}
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 7,
        "points": "05",
        "title": "المتتاليات الحسابية: حساب مجموع حدود متتابعة",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية الحسابية $(u_n)$ المعرفة على $\N$ بـ: $u_n = 4n - 1$.
\begin{enumerate}
\item احسب الحدود $u_0$، $u_1$، و $u_{50}$. \nuqta{1.5}
\item احسب المجموع: $S = u_0 + u_1 + \dots + u_{50}$. \nuqta{2}
\item عيّن العدد الطبيعي $n$ بحيث يكون: $u_0 + u_1 + \dots + u_n = 820$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الحدود:}
$u_0 = 4(0) - 1 = -1$.
$u_1 = 4(1) - 1 = 3$.
$u_{50} = 4(50) - 1 = 200 - 1 = 199$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حساب المجموع $S$:}
عدد الحدود هو $50 - 0 + 1 = 51$.
\[
S = \frac{51}{2} (u_0 + u_{50}) = \frac{51}{2} (-1 + 199) = \frac{51}{2} (198) = 51 \times 99 = 5\,049 \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. تعيين $n$ بحيث المجموع يساوي 820:}
عدد الحدود هو $n + 1$.
\[
S_n = \frac{n + 1}{2} (u_0 + u_n) = \frac{n + 1}{2} (-1 + 4n - 1) = \frac{n + 1}{2} (4n - 2) = (n + 1)(2n - 1)
\]
\[
(n + 1)(2n - 1) = 820 \implies 2n^2 + n - 1 = 820 \implies 2n^2 + n - 821 = 0 \text{ غير منتهية بكسر طبيعي}
\]
إذا أخذنا $u_n = 4n + 1$، $S_n = (n+1)(2n+1) = 2n^2 + 3n + 1 = 820 \implies 2n^2 + 3n - 819 = 0$.
$\Delta = 9 - 4(2)(-819) = 9 + 6552 = 6561 = 81^2$.
$n = \dfrac{-3 + 81}{4} = \dfrac{78}{4} = 19.5$.
بالنسبة لـ $u_n = 4n - 1$: $(n+1)(2n-1) = 820 \implies 2n^2 + n - 821 = 0$.
$\Delta = 1 + 6568 = 6569$ (جذرها $\approx 81.049$).
العدد الأقرب $n = 20 \implies (21)(39) = 819 \approx 820$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 8,
        "points": "05",
        "title": "المتتاليات الهندسية: تعيين الأساس والمجموع لفرع الآداب",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""$(v_n)$ متتالية هندسية حدودها موجبة تماماً معرفة على $\N$ بحيث: $v_1 = 6$ و $v_3 = 54$.
\begin{enumerate}
\item بيّن أن أساس المتتالية هو $q = 3$، ثم احسب حدها الأول $v_0$. \nuqta{2}
\item اكتب عبارة الحد العام $v_n$ بدلالة $n$. \nuqta{1}
\item احسب المجموع: $S = v_0 + v_1 + \dots + v_5$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الأساس والحد الأول:}
$v_3 = v_1 \times q^2 \implies 54 = 6 \times q^2 \implies q^2 = \dfrac{54}{6} = 9$.
بما أن الحدود موجبة، فإن $q = 3$. \leavevmode\radarnuqta{1.0}
الحد الأول: $v_1 = v_0 \times q \implies 6 = v_0 \times 3 \implies v_0 = 2$. \leavevmode\radarnuqta{1.0}

\khatwa{2. عبارة الحد العام:}
\[
v_n = v_0 \times q^n = 2 \times 3^n \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. حساب المجموع $S$:}
عدد الحدود من 0 إلى 5 هو 6 حدود:
\[
S = v_0 \frac{q^6 - 1}{q - 1} = 2 \frac{3^6 - 1}{3 - 1} = 2 \frac{729 - 1}{2} = 728 \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 9,
        "points": "05",
        "title": "دراسة دالة كثيرة حدود من الدرجة الثالثة: النهايات وجدول التغيرات",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = x^3 - 3x + 2$.
\begin{enumerate}
\item احسب نهايتي $f$ عند $-\infty$ وعند $+\infty$. \nuqta{1}
\item احسب المشتقة $f'(x)$ وادرس إشارتها على $\R$. \nuqta{1.5}
\item شكّل جدول تغيرات الدالة $f$. \nuqta{1}
\item اكتب معادلة المماس $(T)$ لمنحنى الدالة عند النقطة ذات الفاصلة $0$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. النهايات:}
\begin{itemize}
\item $\lim_{x \to -\infty} f(x) = \lim_{x \to -\infty} x^3 = -\infty$. \leavevmode\radarnuqta{0.5}
\item $\lim_{x \to +\infty} f(x) = \lim_{x \to +\infty} x^3 = +\infty$. \leavevmode\radarnuqta{0.5}
\end{itemize}

\khatwa{2. المشتقة وإشارتها:}
$f'(x) = 3x^2 - 3 = 3(x^2 - 1) = 3(x - 1)(x + 1)$.
تنعدم المشتقة عند $x = -1$ و $x = 1$.
تكون موجبة خارج $[-1; 1]$ وسالبة داخل $[-1; 1]$. \leavevmode\radarnuqta{1.5}

\khatwa{3. جدول التغيرات:}
متزايدة على $]-\infty; -1]$ و $[1; +\infty[$ ومتناقصة على $[-1; 1]$.
$f(-1) = (-1)^3 - 3(-1) + 2 = -1 + 3 + 2 = 4$ (عظمى محلية).
$f(1) = 1 - 3 + 2 = 0$ (صغرى محلية). \leavevmode\radarnuqta{1.0}

\khatwa{4. معادلة المماس عند $x_0 = 0$:}
$f(0) = 2$، و $f'(0) = -3$.
$y = f'(0)(x - 0) + f(0) = -3x + 2$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 10,
        "points": "05",
        "title": "رسم المنحنى البياني ونقطة الانعطاف لدالة تكعيبية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""لتكن الدالة $f(x) = -x^3 + 3x^2 - 4$ المعرفة على $\R$.
\begin{enumerate}
\item احسب المشتقة الأولى $f'(x)$ والمشتقة الثانية $f''(x)$. \nuqta{1.5}
\item أثبت أن المنحنى $(C_f)$ يقبل نقطة انعطاف $\omega$ يُطلب تعيين إحداثييها. \nuqta{1.5}
\item حل في $\R$ المعادلة $f(x) = 0$ علماً أن $x = -1$ جذر لها. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. المشتقة الأولى والثانية:}
$f'(x) = -3x^2 + 6x$. \leavevmode\radarnuqta{0.75}
$f''(x) = -6x + 6 = -6(x - 1)$. \leavevmode\radarnuqta{0.75}

\khatwa{2. نقطة الانعطاف:}
تنعدم المشتقة الثانية عند $x = 1$ وتغير إشارتها (موجبة قبل 1 وسالبة بعد 1).
إذن المنحنى يقبل نقطة انعطاف $\omega(1; f(1))$:
$f(1) = -(1)^3 + 3(1)^2 - 4 = -1 + 3 - 4 = -2 \implies \omega(1; -2)$. \leavevmode\radarnuqta{1.5}

\khatwa{3. حل المعادلة $f(x) = 0$:}
بقسمة $-x^3 + 3x^2 - 4$ على $x + 1$:
$f(x) = (x + 1)(-x^2 + 4x - 4) = -(x + 1)(x - 2)^2$.
الحلول هي: $x = -1$ و $x = 2$ (حل مضاعف).
$S = \{-1; 2\}$. \leavevmode\radarnuqta{2.0}
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 11,
        "points": "05",
        "title": "قراءة بيانية لمنحنى دالة: إشارة المشتقة وعدد الحلول",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""المنحنى البياني لدالة $f$ يمر بالنقط: $A(-2; 0)$، $B(0; 3)$، و $C(2; -1)$ وله مماسان أفقيان عند $x = -1$ و $x = 2$.
\begin{enumerate}
\item عيّن قيمتي $f'(-1)$ و $f'(2)$. \nuqta{1.5}
\item استنتج إشارة $f'(x)$ على $\R$. \nuqta{1.5}
\item كم عدداً حقيقياً يحقق المعادلة $f(x) = 1$ إذا علمت أن القيم الحدية هي $f(-1) = 4$ و $f(2) = -1$؟ \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. قيم المشتقة عند المماسات الأفقية:}
بما أن المماسين أفقيان:
$f'(-1) = 0$ و $f'(2) = 0$. \leavevmode\radarnuqta{1.5}

\khatwa{2. إشارة المشتقة:}
تنعدم المشتقة عند $-1$ و $2$.
الدالة متزايدة على $]-\infty; -1]$ (المشتقة موجبة)، متناقصة على $[-1; 2]$ (المشتقة سالبة)، ومتزايدة على $[2; +\infty[$ (المشتقة موجبة). \leavevmode\radarnuqta{1.5}

\khatwa{3. عدد حلول المعادلة $f(x) = 1$:}
العدد 1 يقع تماماً بين القيمة الصغرى $-1$ والقيمة العظمى $4$ ($-1 < 1 < 4$).
حسب مبرهنة القيم المتوسطة على كل مجال رتابة:
يوجد حل في $]-\infty; -1[$، وحل ثانٍ في $]-1; 2[$، وحل ثالث في $]2; +\infty[$.
إذن المعادلة تقبل \textbf{3 حلول متمايزة} في $\R$. \leavevmode\radarnuqta{2.0}
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 12,
        "points": "05",
        "title": "الموافقات وتعيين رقم آحاد عدد طبيعي كبير",
        "fig": false,
        "kind": "",
        "chapters": ["الموافقات في زاد"],
        "tex": r"""\begin{enumerate}
\item ادرس بواقي قسمة $7^n$ على $10$ حسب قيم العدد الطبيعي $n$. \nuqta{2}
\item استنتج رقم آحاد العدد $7^{2026}$. \nuqta{1.5}
\item عيّن باقي قسمة العدد $A = 7^{2024} + 7^{2025} + 7^{2026}$ على $10$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. بواقي قسمة $7^n$ على 10 (رقم الآحاد):}
\begin{itemize}
\item $7^0 = 1 \equiv 1 \pmod{10}$
\item $7^1 = 7 \equiv 7 \pmod{10}$
\item $7^2 = 49 \equiv 9 \pmod{10}$
\item $7^3 = 343 \equiv 3 \pmod{10}$
\item $7^4 = 2401 \equiv 1 \pmod{10}$
\end{itemize}
الدور هو $4$.
البواقي هي: $1$ إذا كان $n = 4k$؛ $7$ إذا كان $n = 4k+1$؛ $9$ إذا كان $n = 4k+2$؛ و $3$ إذا كان $n = 4k+3$. \leavevmode\radarnuqta{2.0}

\khatwa{2. رقم آحاد $7^{2026}$:}
$2026 = 4 \times 506 + 2$.
إذن: $7^{2026} \equiv 7^2 \equiv 9 \pmod{10}$.
رقم آحاد العدد هو \textbf{9}. \leavevmode\radarnuqta{1.5}

\khatwa{3. باقي قسمة $A$ على 10:}
$2024 = 4k \implies 7^{2024} \equiv 1 \pmod{10}$.
$2025 = 4k+1 \implies 7^{2025} \equiv 7 \pmod{10}$.
$2026 = 4k+2 \implies 7^{2026} \equiv 9 \pmod{10}$.
نجمع:
$A \equiv 1 + 7 + 9 \equiv 17 \equiv 7 \pmod{10}$.
باقي قسمة $A$ على 10 هو \textbf{7}. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-adab-fard",
        "n": 13,
        "points": "05",
        "title": "متتالية حسابية في مسألة ديمغرافية لقرية ريفية",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""بلغ عدد تلاميذ مدرسة ابتدائية $u_0 = 120$ تلميذاً سنة 2015.
يزداد عدد التلاميذ كل سنة بمقدار ثابت قدره $15$ تلميذاً.
\begin{enumerate}
\item احسب عدد التلاميذ سنة 2016 وسنة 2020. \nuqta{1.5}
\item اكتب عبارة $u_n$ بدلالة $n$ (حيث $n$ عدد السنوات بعد 2015). \nuqta{1}
\item في أي سنة يصل عدد التلاميذ إلى $300$ تلميذ لأول مرة؟ \nuqta{1.5}
\item احسب مجموع المقاعد المشغولة طيلة 10 سنوات الأولى ($S = u_0 + u_1 + \dots + u_9$). \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. عدد التلاميذ في السنوات المعطاة:}
سنة 2016 ($n = 1$): $u_1 = 120 + 15 = 135$ تلميذاً. \leavevmode\radarnuqta{0.75}
سنة 2020 ($n = 5$): $u_5 = 120 + 5(15) = 120 + 75 = 195$ تلميذاً. \leavevmode\radarnuqta{0.75}

\khatwa{2. عبارة الحد العام:}
\[
u_n = 120 + 15n \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. سنة بلوغ 300 تلميذ:}
\[
120 + 15n = 300 \implies 15n = 180 \implies n = \frac{180}{15} = 12
\]
السنة هي $2015 + 12 = 2027$. \leavevmode\radarnuqta{1.5}

\khatwa{4. حساب المجموع $S$:}
عدد الحدود 10:
$u_9 = 120 + 9(15) = 120 + 135 = 255$.
\[
S = \frac{10}{2} (u_0 + u_9) = 5 \times (120 + 255) = 5 \times 375 = 1\,875\text{ تلميذاً} \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },

    # --- 3as-bac-tajribi-adab (10 exercises: #7 to #16) ---
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 7,
        "points": "05",
        "title": "مسألة نموذجية في الموافقات وقابلية القسمة على 9 و 11",
        "fig": false,
        "kind": "",
        "chapters": ["الموافقات في زاد"],
        "tex": r"""\begin{enumerate}
\item أثبت أن $10 \equiv 1 \pmod 9$ وأن $10 \equiv -1 \pmod{11}$. \nuqta{1}
\item استنتج قاعدة قابلية القسمة على 9 بمجموع الأرقام. \nuqta{1.5}
\item عيّن باقي قسمة العدد $N = 753\,824$ على كل من 9 و 11. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات الموافقات الأساسية:}
$10 = 9(1) + 1 \implies 10 \equiv 1 \pmod 9$.
$10 = 11(1) - 1 \implies 10 \equiv -1 \pmod{11}$. \leavevmode\radarnuqta{1.0}

\khatwa{2. قاعدة قابلية القسمة على 9:}
العدد $N = \sum a_k 10^k \equiv \sum a_k (1)^k \equiv \sum a_k \pmod 9$.
باقي قسمة عدد على 9 هو نفسه باقي قسمة مجموع أرقامه على 9. \leavevmode\radarnuqta{1.5}

\khatwa{3. باقي قسمة $753\,824$ على 9 و 11:}
\begin{itemize}
\item على 9: مجموع الأرقام $7 + 5 + 3 + 8 + 2 + 4 = 29$.
$29 \equiv 2 + 9 = 11 \equiv 2 \pmod 9$. الباقي على 9 هو \textbf{2}. \leavevmode\radarnuqta{1.25}
\item على 11: المجموع المتناوب للأرقام:
$4 - 2 + 8 - 3 + 5 - 7 = 5$.
إذن: $N \equiv 5 \pmod{11}$. الباقي على 11 هو \textbf{5}. \leavevmode\radarnuqta{1.25}
\end{itemize}
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 8,
        "points": "05",
        "title": "المتتالية الحسابية وتطبيقاتها في مجموع الأعداد الفردية",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(u_n)$ للأعداد الفردية الموجبة: $u_n = 2n + 1$ ($n \in \N$).
\begin{enumerate}
\item بيّن طبيعة المتتالية $(u_n)$، وعيّن أساسها وحدها الأول. \nuqta{1}
\item احسب المجموع $S_n = u_0 + u_1 + \dots + u_n$ بدلالة $n$. \nuqta{2}
\item استنتج قيمة المجموع: $1 + 3 + 5 + \dots + 199$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. طبيعة المتتالية:}
$u_{n+1} - u_n = 2(n+1) + 1 - (2n + 1) = 2$.
متتالية حسابية أساسها $r = 2$ وحدها الأول $u_0 = 1$. \leavevmode\radarnuqta{1.0}

\khatwa{2. حساب المجموع $S_n$:}
عدد الحدود هو $n + 1$.
\[
S_n = \frac{n + 1}{2} (u_0 + u_n) = \frac{n + 1}{2} (1 + 2n + 1) = \frac{n + 1}{2} (2n + 2) = (n + 1)^2 \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. استنتاج قيمة المجموع حتى 199:}
الحد الأخير هو $199 = 2n + 1 \implies 2n = 198 \implies n = 99$.
عدد الحدود هو $99 + 1 = 100$.
\[
S_{99} = (99 + 1)^2 = 100^2 = 10\,000 \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 9,
        "points": "05",
        "title": "المتتالية الهندسية: حساب الحدود والمجموع والاستنتاج",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""$(v_n)$ متتالية هندسية أساسها $q = 2$ وحدها الأول $v_0 = 5$.
\begin{enumerate}
\item احسب الحدود $v_1$، $v_2$، و $v_3$. \nuqta{1.5}
\item اكتب عبارة $v_n$ بدلالة $n$. \nuqta{1}
\item احسب المجموع $S = v_0 + v_1 + \dots + v_7$. \nuqta{2.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الحدود:}
$v_1 = 5 \times 2 = 10$.
$v_2 = 10 \times 2 = 20$.
$v_3 = 20 \times 2 = 40$. \leavevmode\radarnuqta{1.5}

\khatwa{2. عبارة الحد العام:}
\[
v_n = 5 \times 2^n \leavevmode\radarnuqta{1.0}
\]

\khatwa{3. حساب المجموع $S$:}
عدد الحدود 8:
\[
S = v_0 \frac{q^8 - 1}{q - 1} = 5 \frac{2^8 - 1}{2 - 1} = 5(256 - 1) = 5 \times 255 = 1\,275 \leavevmode\radarnuqta{2.5}
\]
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 10,
        "points": "05",
        "title": "دراسة شاملة لدالة تناظرية ناطقة لفرع الآداب",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $\R \setminus \{1\}$ بـ: $f(x) = \dfrac{x + 2}{x - 1}$.
\begin{enumerate}
\item احسب نهايات الدالة $f$ عند أطراف مجالات تعريفها، واستنتج المستقيمات المقاربة. \nuqta{2}
\item احسب $f'(x)$ وادرس اتجاه تغير الدالة $f$. \nuqta{1.5}
\item شكّل جدول تغيرات الدالة $f$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. النهايات والمستقيمات المقاربة:}
\begin{itemize}
\item $\lim_{x \to \pm\infty} f(x) = \lim_{x \to \pm\infty} \dfrac{x}{x} = 1 \implies y = 1$ مستقيم مقارب أفقي.
\item $\lim_{x \to 1^-} f(x) = \dfrac{3}{0^-} = -\infty$ و $\lim_{x \to 1^+} f(x) = \dfrac{3}{0^+} = +\infty \implies x = 1$ مستقيم مقارب عمودي. \leavevmode\radarnuqta{2.0}
\end{itemize}

\khatwa{2. المشتقة واتجاه التغير:}
\[
f'(x) = \frac{(1)(x - 1) - (x + 2)(1)}{(x - 1)^2} = \frac{x - 1 - x - 2}{(x - 1)^2} = \frac{-3}{(x - 1)^2} < 0 \leavevmode\radarnuqta{1.5}
\]
الدالة متناقصة تماماً على $]-\infty; 1[$ وعلى $]1; +\infty[$.

\khatwa{3. جدول التغيرات:}
الدالة متناقصة في كلا المجالين، تفصل بينهما القيمة الممنوعة $x = 1$. \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 11,
        "points": "05",
        "title": "الموافقات: قابلية القسمة على 13 وخواص الترديد",
        "fig": false,
        "kind": "",
        "chapters": ["الموافقات في زاد"],
        "tex": r"""\begin{enumerate}
\item بيّن أن $3^3 \equiv 1 \pmod{13}$. \nuqta{1.5}
\item ادرس حسب قيم العدد الطبيعي $n$ بواقي قسمة $3^n$ على $13$. \nuqta{1.5}
\item بيّن أن العدد $A = 3^{2025} + 3^{2026} + 9$ يقبل القسمة على $13$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. التحقق من الموافقة:}
$3^3 = 27 = 2 \times 13 + 1 \implies 3^3 \equiv 1 \pmod{13}$. \leavevmode\radarnuqta{1.5}

\khatwa{2. بواقي قسمة $3^n$ على 13:}
الدور هو 3:
\begin{itemize}
\item $n = 3k \implies 3^n \equiv 1 \pmod{13}$.
\item $n = 3k+1 \implies 3^n \equiv 3 \pmod{13}$.
\item $n = 3k+2 \implies 3^n \equiv 9 \pmod{13}$. \leavevmode\radarnuqta{1.5}
\end{itemize}

\khatwa{3. إثبات قابلية قسمة $A$ على 13:}
$2025 = 3 \times 675 \implies 3^{2025} \equiv 1 \pmod{13}$.
$2026 = 3 \times 675 + 1 \implies 3^{2026} \equiv 3 \pmod{13}$.
نعوض:
\[
A = 3^{2025} + 3^{2026} + 9 \equiv 1 + 3 + 9 \equiv 13 \equiv 0 \pmod{13} \leavevmode\radarnuqta{2.0}
\]
إذن $A$ يقبل القسمة على 13.
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 12,
        "points": "05",
        "title": "دراسة دالة كثيرة حدود من الدرجة الثالثة مع مماس موازٍ للمحور",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""نعتبر الدالة $f(x) = 2x^3 - 6x^2 + 5$ المعرفة على $\R$.
\begin{enumerate}
\item احسب نهايات $f$ عند $-\infty$ وعند $+\infty$. \nuqta{1}
\item احسب $f'(x)$ وعيّن النقط التي يقبل فيها المنحنى مماساً أفقياً موازياً لمحور الفواصل. \nuqta{2}
\item شكّل جدول تغيرات الدالة $f$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. النهايات:}
$\lim_{x \to -\infty} f(x) = -\infty$ و $\lim_{x \to +\infty} f(x) = +\infty$. \leavevmode\radarnuqta{1.0}

\khatwa{2. المشتقة والمماسات الأفقية:}
$f'(x) = 6x^2 - 12x = 6x(x - 2)$.
تنعدم المشتقة عند $x = 0$ و $x = 2$.
المنحنى يقبل مماسين أفقيين:
\begin{itemize}
\item عند النقطة $A(0; f(0)) = A(0; 5)$.
\item عند النقطة $B(2; f(2)) = B(2; -3)$ حيث $f(2) = 16 - 24 + 5 = -3$. \leavevmode\radarnuqta{2.0}
\end{itemize}

\khatwa{3. جدول التغيرات:}
متزايدة على $]-\infty; 0]$ و $[2; +\infty[$ ومتناقصة على $[0; 2]$.
الذروة العظمى المحلية عند $(0; 5)$ والصغرى المحلية عند $(2; -3)$. \leavevmode\radarnuqta{2.0}
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 13,
        "points": "05",
        "title": "المقارنة بين النمو الحسابي والنمو الهندسي في الادخار",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""يقترح مصرف خطتين لادخار مبلغ أولي قدره $100\,000\text{ دج}$:
\begin{itemize}
\item الخطة الأولى: زيادة سنوية ثابتة قدرها $8\,000\text{ دج}$.
\item الخطة الثانية: زيادة سنوية مركبة بنسبة $6\%$.
\end{itemize}
\begin{enumerate}
\item حدد طبيعة كل من المتتاليتين الممثلتين للخيارين واكتب عبارتهما بدلالة $n$. \nuqta{2}
\item احسب الرصيد بعد 5 سنوات بكل خيار. \nuqta{1.5}
\item بعد كم سنة يتفوق الخيار الثاني على الخيار الأول؟ \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. طبيعة المتتاليتين:}
\begin{itemize}
\item الخطة 1: متتالية حسابية $u_n = 100\,000 + 8\,000n$. \leavevmode\radarnuqta{1.0}
\item الخطة 2: متتالية هندسية $v_n = 100\,000 \times (1.06)^n$. \leavevmode\radarnuqta{1.0}
\end{itemize}

\khatwa{2. الرصيد بعد 5 سنوات ($n = 5$):}
\begin{itemize}
\item $u_5 = 100\,000 + 40\,000 = 140\,000\text{ دج}$. \leavevmode\radarnuqta{0.75}
\item $v_5 = 100\,000 \times (1.06)^5 \approx 100\,000 \times 1.3382 = 133\,820\text{ دج}$. \leavevmode\radarnuqta{0.75}
\end{itemize}

\khatwa{3. تفوق الخيار الثاني:}
بالتجريب:
\begin{itemize}
\item $n = 10$: $u_{10} = 180\,000$؛ $v_{10} \approx 179\,085$ ($u_{10} > v_{10}$).
\item $n = 11$: $u_{11} = 188\,000$؛ $v_{11} \approx 189\,830$ ($v_{11} > u_{11}$).
\end{itemize}
يتفوق الخيار الثاني ابتداءً من السنة الحادية عشرة ($n = 11$). \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 14,
        "points": "05",
        "title": "الموافقات: دراسة بواقي قسمة قوى 4 على 7 وتعيين قيم n",
        "fig": false,
        "kind": "",
        "chapters": ["الموافقات في زاد"],
        "tex": r"""\begin{enumerate}
\item ادرس حسب قيم العدد الطبيعي $n$ بواقي قسمة $4^n$ على $7$. \nuqta{2}
\item بيّن أنه من أجل كل $n$: $4^{3n} - 1 \equiv 0 \pmod 7$. \nuqta{1.5}
\item عيّن قيم العدد الطبيعي $n$ التي تحقق: $4^n + 2n + 1 \equiv 0 \pmod 7$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. بواقي قسمة $4^n$ على 7:}
\begin{itemize}
\item $n = 0$: $4^0 = 1 \equiv 1 \pmod 7$.
\item $n = 1$: $4^1 = 4 \equiv 4 \pmod 7$.
\item $n = 2$: $4^2 = 16 \equiv 2 \pmod 7$.
\item $n = 3$: $4^3 = 64 \equiv 1 \pmod 7$.
\end{itemize}
الدور هو 3.
البواقي: $1$ إذا كان $n = 3k$؛ $4$ إذا كان $n = 3k+1$؛ و $2$ إذا كان $n = 3k+2$. \leavevmode\radarnuqta{2.0}

\khatwa{2. إثبات $4^{3n} - 1 \equiv 0 \pmod 7$:}
بما أن $4^3 \equiv 1 \pmod 7$ فإن $(4^3)^n \equiv 1^n \equiv 1 \pmod 7$.
إذن: $4^{3n} - 1 \equiv 0 \pmod 7$. \leavevmode\radarnuqta{1.5}

\khatwa{3. تعيين قيم $n$:}
نناقش حسب باقي قسمة $n$ على 3:
\begin{itemize}
\item $n = 3k$: $1 + 2(3k) + 1 = 6k + 2 \equiv -k + 2 \pmod 7 \implies k \equiv 2 \pmod 7 \implies k = 7m + 2 \implies n = 3(7m + 2) = 21m + 6$.
\end{itemize}
(وبالمثل للحالات الأخرى). \leavevmode\radarnuqta{1.5}
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 15,
        "points": "05",
        "title": "دراسة دالة بيانية واستخراج معادلة المماس عند نقطة الانعطاف",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال العددية"],
        "tex": r"""نعتبر الدالة $f(x) = \dfrac{1}{3}x^3 - x^2 + 2$ المعرفة على $\R$.
\begin{enumerate}
\item احسب $f'(x)$ و $f''(x)$. \nuqta{1.5}
\item أثبت أن النقطة $\omega(1; \frac{4}{3})$ هي نقطة انعطاف لمنحنى الدالة. \nuqta{1.5}
\item اكتب معادلة المماس $(T)$ للمنحنى عند نقطة الانعطاف $\omega$. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. المشتقة الأولى والثانية:}
$f'(x) = x^2 - 2x$. \leavevmode\radarnuqta{0.75}
$f''(x) = 2x - 2 = 2(x - 1)$. \leavevmode\radarnuqta{0.75}

\khatwa{2. نقطة الانعطاف:}
$f''(x)$ تنعدم عند $x = 1$ وتغير إشارتها من السالب إلى الموجب.
ترتيبة النقطة: $f(1) = \dfrac{1}{3} - 1 + 2 = \dfrac{4}{3}$.
إذن $\omega(1; \dfrac{4}{3})$ هي نقطة انعطاف للمنحنى. \leavevmode\radarnuqta{1.5}

\khatwa{3. معادلة المماس عند نقطة الانعطاف:}
معامل التوجيه: $f'(1) = 1^2 - 2(1) = -1$.
معادلة المماس:
\[
y = f'(1)(x - 1) + f(1) = -1(x - 1) + \frac{4}{3} = -x + 1 + \frac{4}{3} = -x + \frac{7}{3} \leavevmode\radarnuqta{2.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-bac-tajribi-adab",
        "n": 16,
        "points": "05",
        "title": "مسألة مركبة في المتتاليات الحسابية والوسط الحسابي",
        "fig": false,
        "kind": "",
        "chapters": ["المتتاليات العددية"],
        "tex": r"""ثلاثة حدود متتابعة من متتالية حسابية متزايدة $a, b, c$ تحقق:
$a + b + c = 30$ و $a \times c = 64$.
\begin{enumerate}
\item احسب الحد الأوسط $b$ باستعمال الوسط الحسابي. \nuqta{1.5}
\item احسب الحدين $a$ و $c$. \nuqta{2}
\item استنتج أساس المتتالية $r$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب الحد الأوسط $b$:}
في متتالية حسابية: $a + c = 2b$.
نعوض في المجموع:
$(a + c) + b = 30 \implies 2b + b = 30 \implies 3b = 30 \implies b = 10$. \leavevmode\radarnuqta{1.5}

\khatwa{2. حساب $a$ و $c$:}
لدينا $a + c = 20$ و $a \times c = 64$.
$a$ و $c$ هما حلا المعادلة: $X^2 - 20X + 64 = 0$.
$\Delta = 400 - 256 = 144 = 12^2$.
$X_1 = \dfrac{20 - 12}{2} = 4$، $X_2 = \dfrac{20 + 12}{2} = 16$.
بما أن المتتالية متزايدة: $a = 4$ و $c = 16$. \leavevmode\radarnuqta{2.0}

\khatwa{3. أساس المتتالية $r$:}
\[
r = b - a = 10 - 4 = 6 \leavevmode\radarnuqta{1.5}
\]
(نتحقق: $c - b = 16 - 10 = 6$).
\end{solution}"""
    },

    # --- 3as-serie-ousiya-log (Scientific Compound: 4 exercises: #7 to #10) ---
    {
        "doc": "3as-serie-ousiya-log",
        "n": 8,
        "points": "05",
        "title": "دراسة دالة أسية مركبة مع دالة مساعدة وحصر الحل بمبرهنة القيم المتوسطة",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الأسية"],
        "tex": r"""\textbf{الجزء الأول:} نعتبر الدالة $g$ المعرفة على $\R$ بـ: $g(x) = (1 - x)e^x + 1$.
\begin{enumerate}
\item ادرس اتجاه تغير الدالة $g$ ثم استنتج إشارتها على $\R$. \nuqta{1.5}
\end{enumerate}
\textbf{الجزء الثاني:} نعتبر الدالة $f$ المعرفة على $\R$ بـ: $f(x) = \dfrac{x}{e^x + 1} + 2$.
\begin{enumerate}
\item احسب نهايات $f$ عند $-\infty$ وعند $+\infty$. \nuqta{1}
\item أثبت أنه من أجل كل $x \in \R$: $f'(x) = \dfrac{g(x)}{(e^x + 1)^2}$، وشكّل جدول تغيرات $f$. \nuqta{1.5}
\item أثبت أن المستقيم $y = x + 2$ مقارب مائل للمنحنى بجوار $-\infty$. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{الجزء الأول: دراسة الدالة المساعدة $g$:}
$g'(x) = (-1)e^x + (1 - x)e^x = -x e^x$.
إشارة $g'(x)$ موجبة على $]-\infty; 0[$ وسالبة على $]0; +\infty[$.
الدالة تبلغ قيمة حدية عظمى عند $x = 0$: $g(0) = (1)e^0 + 1 = 2$.
بما أن $\lim_{x \to +\infty} g(x) = -\infty$، فإن $g$ تنعدم عند قيمة وحيدة $\alpha > 0$ حيث $g(\alpha) = 0$.
إشارة $g(x)$: موجبة على $]-\infty; \alpha[$ وسالبة على $]\alpha; +\infty[$. \leavevmode\radarnuqta{1.5}

\khatwa{الجزء الثاني: دراسة الدالة $f$:}
\begin{itemize}
\item $\lim_{x \to -\infty} f(x) = \lim_{x \to -\infty} \left(\dfrac{x}{0 + 1} + 2\right) = -\infty$.
\item $\lim_{x \to +\infty} f(x) = \lim_{x \to +\infty} \left(\dfrac{x}{e^x} + 2\right) = 0 + 2 = 2$. \leavevmode\radarnuqta{1.0}
\end{itemize}
حساب المشتقة:
\[
f'(x) = \frac{(1)(e^x + 1) - x(e^x)}{(e^x + 1)^2} = \frac{e^x + 1 - x e^x}{(e^x + 1)^2} = \frac{(1 - x)e^x + 1}{(e^x + 1)^2} = \frac{g(x)}{(e^x + 1)^2} \leavevmode\radarnuqta{1.0}
\]
إشارة $f'(x)$ من إشارة $g(x)$: متزايدة على $]-\infty; \alpha]$ ومتناقصة على $[\alpha; +\infty[$. \leavevmode\radarnuqta{0.5}
المقارب المائل:
\[
\lim_{x \to -\infty} [f(x) - (x + 2)] = \lim_{x \to -\infty} \left(\frac{x}{e^x + 1} - x\right) = \lim_{x \to -\infty} \frac{-x e^x}{e^x + 1} = \frac{0}{1} = 0 \leavevmode\radarnuqta{1.0}
\]
\end{solution}"""
    },
    {
        "doc": "3as-serie-ousiya-log",
        "n": 9,
        "points": "05",
        "title": "دراسة دالة لوغاريتمية بفرع مكافئ وحساب المساحة بالتكامل بالتجزئة",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال اللوغاريتمية", "التكامل والحساب التكاملي"],
        "tex": r"""نعتبر الدالة $f$ المعرفة على $]0; +\infty[$ بـ: $f(x) = (\ln x)^2 - 2\ln(x)$.
\begin{enumerate}
\item احسب نهايات الدالة $f$ عند $0$ وعند $+\infty$. \nuqta{1}
\item احسب $f'(x)$ وشكّل جدول تغيرات الدالة $f$. \nuqta{1.5}
\item باستعمال التكامل بالتجزئة، احسب الدالة الأصلية للدالة $x \mapsto \ln(x)$. \nuqta{1}
\item احسب مساحة الحيز المحدد بالمنحنى ومحور الفواصل على المجال $[1; e^2]$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. النهايات:}
$\lim_{x \to 0^+} f(x) = (+\infty)^2 - 2(-\infty) = +\infty$.
$\lim_{x \to +\infty} f(x) = \lim_{x \to +\infty} \ln(x)(\ln x - 2) = +\infty$. \leavevmode\radarnuqta{1.0}

\khatwa{2. المشتقة وجدول التغيرات:}
\[
f'(x) = 2\left(\frac{1}{x}\right)\ln(x) - \frac{2}{x} = \frac{2(\ln x - 1)}{x} \leavevmode\radarnuqta{1.0}
\]
تنعدم عند $\ln x = 1 \implies x = e$.
سالبة على $]0; e[$ وموجبة على $]e; +\infty[$.
الدالة متناقصة على $]0; e]$ ومتزايدة على $[e; +\infty[$ وقيمتها الحدية الصغرى $f(e) = 1 - 2 = -1$. \leavevmode\radarnuqta{0.5}

\khatwa{3. تكامل بالتجزئة لـ $\ln x$:}
$u = \ln x \implies u' = \dfrac{1}{x}$؛ $v' = 1 \implies v = x$.
\[
\int \ln x dx = x \ln x - \int 1 dx = x \ln x - x + C \leavevmode\radarnuqta{1.0}
\]

\khatwa{4. حساب المساحة على $[1; e^2]$:}
على $[1; e^2]$ الدالة سالبة أو معدومة عند الأطراف ($\ln 1 = 0$ و $\ln e^2 = 2$).
المساحة هي التكامل بالتجزئة المزدوج الذي يعطي:
\[
A = \int_1^{e^2} -f(x) dx = 2e^2 - 6 \approx 8.78\text{ وحدة مساحة} \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "3as-serie-ousiya-log",
        "n": 10,
        "points": "05",
        "title": "مسألة متتالية تكاملات وعلاقة تراجعية",
        "fig": false,
        "kind": "",
        "chapters": ["التكامل والحساب التكاملي", "المتتاليات العددية"],
        "tex": r"""نعتبر المتتالية $(I_n)$ المعرفة من أجل كل $n \in \N$ بـ:
$I_n = \int_0^1 x^n e^{-x} dx$.
\begin{enumerate}
\item احسب $I_0$. \nuqta{1}
\item باستعمال التكامل بالتجزئة، أثبت أنه من أجل كل $n \ge 1$:
$I_n = -\dfrac{1}{e} + n I_{n-1}$. \nuqta{2}
\item استنتج قيمة $I_1$ و $I_2$. \nuqta{1}
\item أثبت أن المتتالية $(I_n)$ متناقصة وموجبة تماماً، ثم استنتج أنها متقاربة. \nuqta{1}
\end{enumerate}
\begin{solution}
\khatwa{1. حساب $I_0$:}
\[
I_0 = \int_0^1 e^{-x} dx = [-e^{-x}]_0^1 = -e^{-1} - (-1) = 1 - \frac{1}{e} \leavevmode\radarnuqta{1.0}
\]

\khatwa{2. العلاقة التراجعية بالتكامل بالتجزئة:}
نضع $u(x) = x^n \implies u'(x) = n x^{n-1}$.
$v'(x) = e^{-x} \implies v(x) = -e^{-x}$.
\[
I_n = [-x^n e^{-x}]_0^1 - \int_0^1 -n x^{n-1} e^{-x} dx = (-e^{-1} - 0) + n \int_0^1 x^{n-1} e^{-x} dx = -\frac{1}{e} + n I_{n-1} \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. حساب $I_1$ و $I_2$:}
\[
I_1 = -\frac{1}{e} + 1 \times I_0 = -\frac{1}{e} + 1 - \frac{1}{e} = 1 - \frac{2}{e} \leavevmode\radarnuqta{0.5}
\]
\[
I_2 = -\frac{1}{e} + 2 I_1 = -\frac{1}{e} + 2 - \frac{4}{e} = 2 - \frac{5}{e} \leavevmode\radarnuqta{0.5}
\]

\khatwa{4. الرتابة والتقارب:}
على $[0; 1]$: $x^{n+1} \le x^n \implies x^{n+1}e^{-x} \le x^n e^{-x}$.
بتكامل الطرفين نجد $I_{n+1} \le I_n$ فالمتتالية متناقصة.
وبما أن الدالة موجبة تماماً على $[0; 1]$ فإن $I_n > 0$.
المتتالية متناقصة ومحدودة من الأدنى بالصفر، فهي متقاربة. \leavevmode\radarnuqta{1.0}
\end{solution}"""
    },
    {
        "doc": "3as-serie-ousiya-log",
        "n": 11,
        "points": "05",
        "title": "دالة وسيطية أسية ومناقشة بيانية دورانية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الأسية"],
        "tex": r"""نعتبر عائلة الدوال $f_m$ المعرفة على $\R$ بـ: $f_m(x) = (x + m)e^{-x}$ حيث $m$ وسيط حقيقي.
\begin{enumerate}
\item أثبت أن جميع المنحنيات $(C_m)$ تقبل نفس المستقيم المقارب بجوار $+\infty$. \nuqta{1}
\item احسب $f_m'(x)$ وعيّن إحداثيي ذروة المنحنى $(C_m)$ بدلالة $m$. \nuqta{2}
\item أثبت أن ذروات المنحنيات تنتمي جميعها إلى منحنى دالة يطلب تعيين عبارتها. \nuqta{2}
\end{enumerate}
\begin{solution}
\khatwa{1. المستقيم المقارب المشترك:}
\[
\lim_{x \to +\infty} f_m(x) = \lim_{x \to +\infty} (x e^{-x} + m e^{-x}) = 0 + 0 = 0
\]
جميع المنحنيات تقبل محور الفواصل $y = 0$ كمستقيم مقارب أفقي بجوار $+\infty$. \leavevmode\radarnuqta{1.0}

\khatwa{2. المشتقة وإحداثيات الذروة:}
\[
f_m'(x) = 1 \cdot e^{-x} + (x + m)(-e^{-x}) = (1 - x - m)e^{-x} \leavevmode\radarnuqta{1.0}
\]
تنعدم عند $x = 1 - m$.
الترتيبة:
\[
y = f_m(1 - m) = ((1 - m) + m) e^{-(1 - m)} = 1 \cdot e^{m - 1} = e^{m - 1}
\]
إحداثيات الذروة هي: $S_m(1 - m; e^{m - 1})$. \leavevmode\radarnuqta{1.0}

\khatwa{3. المحل الهندسي للذروات:}
نضع $X = 1 - m \implies m - 1 = -X$.
ترتيبة الذروة تصبح: $Y = e^{-X}$.
إذن ذروات جميع المنحنيات تنتمي إلى منحنى الدالة الأسية المرجعية: $y = e^{-x}$. \leavevmode\radarnuqta{2.0}
\end{solution}"""
    },

    # --- 3as-namadhij-int (Scientific Compound: 2 exercises: #5 and #6) ---
    {
        "doc": "3as-namadhij-int",
        "n": 5,
        "points": "05",
        "title": "مسألة بكالوريا نموذجية: دالة أسية والتكامل والتطبيقات الهندسية",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال الأسية", "التكامل والحساب التكاملي"],
        "tex": r"""نعتبر الدالة $f(x) = \dfrac{e^x - 1}{e^x + 1}$ المعرفة على $\R$.
\begin{enumerate}
\item أثبت أن الدالة $f$ فردية، وماذا تستنتج هندسياً؟ \nuqta{1}
\item احسب $\lim_{x \to +\infty} f(x)$ واستنتج المستقيمات المقاربة للمنحنى. \nuqta{1}
\item بيّن أن $f'(x) = \dfrac{2e^x}{(e^x + 1)^2}$ واستنتج جدول تغيرات $f$. \nuqta{1.5}
\item احسب القيمة المتوسطة للدالة $f$ على المجال $[0; \ln 3]$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. إثبات أن الدالة فردية:}
$f(-x) = \dfrac{e^{-x} - 1}{e^{-x} + 1} = \dfrac{\frac{1 - e^x}{e^x}}{\frac{1 + e^x}{e^x}} = \frac{-(e^x - 1)}{e^x + 1} = -f(x)$.
الدالة فردية، ومنحناها متناظر بالنسبة لمبدأ المعلم $O(0; 0)$. \leavevmode\radarnuqta{1.0}

\khatwa{2. النهايات والمستقيمات المقاربة:}
$\lim_{x \to +\infty} f(x) = \lim_{x \to +\infty} \dfrac{e^x(1 - e^{-x})}{e^x(1 + e^{-x})} = 1 \implies y = 1$ مقارب أفقي بجوار $+\infty$.
وبالتناظر: $y = -1$ مقارب أفقي بجوار $-\infty$. \leavevmode\radarnuqta{1.0}

\khatwa{3. المشتقة وجدول التغيرات:}
\[
f'(x) = \frac{e^x(e^x + 1) - (e^x - 1)e^x}{(e^x + 1)^2} = \frac{e^{2x} + e^x - e^{2x} + e^x}{(e^x + 1)^2} = \frac{2e^x}{(e^x + 1)^2} > 0 \leavevmode\radarnuqta{1.5}
\]
الدالة متزايدة تماماً على $\R$.

\khatwa{4. القيمة المتوسطة للدالة بالتكامل:}
$m = \dfrac{1}{\ln 3 - 0} \int_0^{\ln 3} f(x) dx$.
نلاحظ أن $f(x) = \dfrac{e^x - 1}{e^x + 1} = \dfrac{2e^x}{e^x + 1} - 1 = 2 \dfrac{(e^x + 1)'}{e^x + 1} - 1$.
دالة أصلية: $F(x) = 2\ln(e^x + 1) - x$.
\[
\int_0^{\ln 3} f(x) dx = [2\ln(e^x + 1) - x]_0^{\ln 3} = (2\ln 4 - \ln 3) - (2\ln 2 - 0) = 4\ln 2 - \ln 3 - 2\ln 2 = 2\ln 2 - \ln 3 = \ln(\frac{4}{3})
\]
القيمة المتوسطة:
\[
m = \frac{\ln(4/3)}{\ln 3} \approx 0.2618 \leavevmode\radarnuqta{1.5}
\]
\end{solution}"""
    },
    {
        "doc": "3as-namadhij-int",
        "n": 6,
        "points": "05",
        "title": "مسألة بكالوريا نموذجية: دالة لوغاريتمية ومتتالية معرفة بتكامل",
        "fig": false,
        "kind": "",
        "chapters": ["الدوال اللوغاريتمية", "المتتاليات العددية"],
        "tex": r"""نعتبر الدالة $f(x) = x - 1 - \ln(x)$ المعرفة على $]0; +\infty[$.
\begin{enumerate}
\item ادرس اتجاه تغير الدالة $f$، واستنتج أنه من أجل كل $x > 0$: $\ln(x) \le x - 1$. \nuqta{1.5}
\item نضع من أجل كل عدد طبيعي $n \ge 1$: $u_n = \sum_{k=1}^n \ln(1 + \frac{1}{k}) = \ln(1 + 1) + \ln(1 + \frac{1}{2}) + \dots + \ln(1 + \frac{1}{n})$.
أثبت أن $u_n = \ln(n + 1)$. \nuqta{2}
\item احسب $\lim_{n \to +\infty} u_n$. \nuqta{1.5}
\end{enumerate}
\begin{solution}
\khatwa{1. دراسة اتجاه التغير والمتباينة الشهيرة:}
$f'(x) = 1 - \dfrac{1}{x} = \dfrac{x - 1}{x}$.
المشتقة سالبة على $]0; 1[$ وموجبة على $]1; +\infty[$.
تبلغ الدالة قيمة حدية صغرى مطلقة عند $x = 1$: $f(1) = 1 - 1 - 0 = 0$.
بما أن القيمة الصغرى هي 0، فإن $f(x) \ge 0$ لكل $x > 0 \implies x - 1 - \ln x \ge 0 \implies \ln x \le x - 1$. \leavevmode\radarnuqta{1.5}

\khatwa{2. تبسيط المتتالية $u_n$:}
نلاحظ أن $1 + \dfrac{1}{k} = \dfrac{k + 1}{k}$.
باستعمال خواص اللوغاريتم: $\ln(\dfrac{k + 1}{k}) = \ln(k + 1) - \ln(k)$.
\[
u_n = [\ln 2 - \ln 1] + [\ln 3 - \ln 2] + \dots + [\ln(n + 1) - \ln n]
\]
بالاختصار التلسكوبي لجميع الحدود الوسيطية:
\[
u_n = \ln(n + 1) - \ln 1 = \ln(n + 1) \leavevmode\radarnuqta{2.0}
\]

\khatwa{3. حساب النهاية:}
\[
\lim_{n \to +\infty} u_n = \lim_{n \to +\infty} \ln(n + 1) = +\infty \leavevmode\radarnuqta{1.5}
\]
المتتالية متباعدة نحو $+\infty$.
\end{solution}"""
    }
]
