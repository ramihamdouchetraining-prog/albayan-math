/* =====================================================================
   رحلة البكالوريا — محطة «بمستوى البكالوريا» (الوحدات 0 إلى 6)
   أسئلة متعددة الخطوات بمستوى مواضيع البكالوريا للشعب العلمية،
   تُدرج في كل وحدة قبل محطة الفخاخ. الصحة الرياضية: python tools/journey/verify.py
   ===================================================================== */
(() => {
  const B = window.BAYAN, J = B.journey, { T, pick } = J.lib;
  J.elite = (uid, items) => {
    const U = J.units[uid]; if (!U) return;
    const at = U.nodes.findIndex(n => n.type === 'trap');
    U.nodes.splice(at < 0 ? U.nodes.length - 2 : at, 0, { id: 'n8', type: 'practice', icon: '🎯', title: 'بمستوى البكالوريا', page: (U.pages || {}).bank || (U.pages || {}).lesson, items });
    J.lib.figs(U);
  };

  /* ---------- 0) الأساسيات ---------- */
  J.elite('u0', [
    {
      id: 'u0-x1', k: 'why', q: T`عيّن قيم الوسيط الحقيقي $m$ التي تقبل من أجلها المعادلة $x^{2} - 2mx + m + 6 = 0$ حلين متمايزين.`,
      o: [T`$m \in \,]-\infty\,;-2[\,\cup\,]3\,;+\infty[$`, [T`$m \in \,]-2\,;3[$`, T`هذا مجال $\Delta' < 0$: لا حلول.`], [T`$m \in \,]3\,;+\infty[$ فقط`, T`$\Delta' = (m - 3)(m + 2) > 0$ يتحقق أيضاً لـ $m < -2$.`], [T`$m \ne 3$ و $m \ne -2$`, T`عند غير هاتين القيمتين قد يكون $\Delta' < 0$.`]],
      ex: T`$\Delta' = m^{2} - (m + 6) = m^{2} - m - 6 = (m - 3)(m + 2)$. حلان متمايزان $\iff \Delta' > 0 \iff m < -2$ أو $m > 3$.`,
    },
    {
      id: 'u0-x2', k: 'build', q: T`حل في $\R$ المتراجحة $|2x - 1| \le x + 1$.`,
      steps: [T`إذا كان $x \ge \tfrac12$: $2x - 1 \le x + 1 \iff x \le 2$، أي $x \in \left[\tfrac12\,;2\right]$`, T`إذا كان $x < \tfrac12$: $1 - 2x \le x + 1 \iff x \ge 0$، أي $x \in \left[0\,;\tfrac12\right[$`, T`الاتحاد: $S = [0\,;2]$`],
      decoys: [[T`$-(x + 1) \le 2x - 1$ فقط`, 'هذا نصف الشرط فقط: |A| ≤ B يعني −B ≤ A ≤ B.'], [T`$S = [0\,;2] \cup \,]-\infty\,;-1]$`, T`لـ $x < -1$ الطرف الأيمن سالب، و $|2x - 1| \ge 0$.`]],
      chk: { ineq: 'Abs(2*x-1)-(x+1)', set: '[0,2]' },
      ex: T`نفصل حسب إشارة $2x - 1$، أو نكتب $-(x + 1) \le 2x - 1 \le x + 1$ مع $x + 1 \ge 0$.`,
    },
    {
      id: 'u0-x3', k: 'num', q: T`حل في $\R$ المعادلة $\sqrt{x + 3} = x - 3$. أدخل الحل.`, a: 6,
      traps: { 1: T`$x = 1$ يحقق المعادلة المربّعة فقط: $\sqrt4 = 2 \ne -2$.` },
      chk: { solve: 'sqrt(x+3)-(x-3)', sols: ['6'] },
      step: T`الشرط $x - 3 \ge 0$، ثم التربيع: $x + 3 = (x - 3)^{2}$.`,
      ex: T`بشرط $x \ge 3$: $x^{2} - 7x + 6 = 0$، أي $x = 1$ أو $x = 6$. الشرط يترك $S = \{6\}$.`,
    },
    {
      id: 'u0-x4', k: 'why', q: T`لإثبات أن $n^{3} - n$ يقبل القسمة على $6$ من أجل كل عدد طبيعي $n$، الحجة الأنسب:`,
      o: [T`$n^{3} - n = (n - 1)n(n + 1)$ جداء ثلاثة أعداد متتابعة: أحدها زوجي وأحدها مضاعف لـ $3$`, [T`التحقق من أجل $n = 0, 1, 2, 3$`, 'أمثلة محدودة لا تُثبت خاصية عامة.'], [T`$n^{3}$ و $n$ لهما نفس الإشارة`, 'الإشارة لا علاقة لها بقابلية القسمة.'], [T`$n^{3} - n$ زوجي دائماً`, 'هذا يعطي القسمة على 2 فقط.']],
      ex: T`من بين ثلاثة أعداد متتابعة يوجد مضاعف لـ $2$ ومضاعف لـ $3$، و $2$ و $3$ أوليان فيما بينهما، إذن $6 \mid n^{3} - n$.`,
    },
    {
      id: 'u0-x5', k: 'num', q: T`كم عدد حلول المعادلة $2\cos^{2}x - \cos x - 1 = 0$ في المجال $]-\pi\,;\pi]$؟`, a: 3,
      traps: { 2: T`$\cos x = -\dfrac12$ يعطي حلين: $\pm\dfrac{2\pi}{3}$، و $\cos x = 1$ يعطي $0$.`, 4: T`$\cos x = 1$ يعطي حلاً واحداً في $]-\pi\,;\pi]$.` },
      step: T`ضع $X = \cos x$: $2X^{2} - X - 1 = 0$.`,
      ex: T`$X = 1$ أو $X = -\dfrac12$. إذن $x = 0$ أو $x = \pm\dfrac{2\pi}{3}$: ثلاثة حلول.`,
    },
  ]);

  /* ---------- 1) النهايات والاستمرارية ---------- */
  J.elite('u1', [
    {
      id: 'u1-x1', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
      q: T`احسب $\displaystyle\lim_{x\to+\infty}\left(\sqrt{x^{2} + 3x} - x\right)$.`, a: '3/2', show: '\\dfrac32',
      traps: [['0', T`$\infty - \infty$ شكل غير محدد: اضرب في المرافق.`], ['3', T`بعد المرافق: $\dfrac{3x}{\sqrt{x^{2} + 3x} + x} \to \dfrac{3}{2}$.`]],
      chk: { limit: 'sqrt(x**2+3*x)-x', at: 'oo', ans: '3/2' },
      step: T`$\sqrt{x^{2} + 3x} - x = \dfrac{3x}{\sqrt{x^{2} + 3x} + x} = \dfrac{3}{\sqrt{1 + \frac3x} + 1}$.`,
      ex: T`نضرب في المرافق ثم نُخرج $x$ عاملاً مشتركاً: النهاية $\dfrac{3}{1 + 1} = \dfrac32$.`,
    },
    {
      id: 'u1-x2', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
      q: T`احسب $\displaystyle\lim_{x\to-\infty}\left(\sqrt{x^{2} + 3x} + x\right)$.`, a: '-3/2', show: '-\\dfrac32',
      traps: [['3/2', T`عند $-\infty$: $\sqrt{x^{2}} = |x| = -x$، فتتغير الإشارة.`], ['0', 'شكل غير محدد ∞ − ∞: المرافق.']],
      chk: { limit: 'sqrt(x**2+3*x)+x', at: '-oo', ans: '-3/2' },
      step: T`$\sqrt{x^{2} + 3x} + x = \dfrac{3x}{\sqrt{x^{2} + 3x} - x}$ و $\sqrt{x^{2} + 3x} = -x\sqrt{1 + \frac3x}$.`,
      ex: T`$\dfrac{3x}{-x\sqrt{1 + \frac3x} - x} = \dfrac{-3}{\sqrt{1 + \frac3x} + 1} \to -\dfrac32$. الخطأ الشائع: $\sqrt{x^{2}} = x$.`,
    },
    {
      id: 'u1-x3', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
      q: T`احسب $\displaystyle\lim_{x\to2}\dfrac{\sqrt{x + 2} - 2}{x - 2}$.`, a: '1/4', show: '\\dfrac14',
      traps: [['0', 'الشكل 0/0 غير محدد.'], ['1/2', T`$\dfrac{1}{\sqrt{x + 2} + 2} \to \dfrac{1}{4}$ لا $\dfrac12$.`]],
      chk: { limit: '(sqrt(x+2)-2)/(x-2)', at: '2', ans: '1/4' },
      step: T`هي العدد المشتق لـ $\sqrt{x + 2}$ عند $2$، أو المرافق.`,
      ex: T`$\dfrac{\sqrt{x + 2} - 2}{x - 2} = \dfrac{1}{\sqrt{x + 2} + 2} \to \dfrac14$.`,
    },
    {
      id: 'u1-x4', k: 'mathin', lhs: 'y =',
      q: T`$f(x) = \dfrac{x^{2} + x - 1}{x - 1}$. أدخل معادلة المستقيم المقارب المائل لـ $(C_f)$ عند $\pm\infty$.`, a: 'x+2', show: 'x+2',
      traps: [['x', T`القسمة الإقليدية: $x^{2} + x - 1 = (x - 1)(x + 2) + 1$.`], ['x+1', T`أعد القسمة: الحاصل $x + 2$.`]],
      chk: { expr: '(x**2+x-1)/(x-1) - 1/(x-1)', ans: 'x+2' },
      step: T`اكتب $f(x) = ax + b + \dfrac{c}{x - 1}$.`,
      ex: T`$f(x) = x + 2 + \dfrac{1}{x - 1}$ و $\dfrac{1}{x - 1} \to 0$، إذن $y = x + 2$ مقارب مائل.`,
    },
    {
      id: 'u1-x5', k: 'num', q: T`كم عدد حلول المعادلة $x^{3} - 3x + 1 = 0$ في $\R$؟`, a: 3,
      traps: { 1: T`$f(-1) = 3 > 0$ و $f(1) = -1 < 0$: تغيّر الإشارة ثلاث مرات.` },
      chk: { roots: 'x**3-3*x+1', count: 3 },
      step: T`$f'(x) = 3(x - 1)(x + 1)$: ادرس الرتابة على كل مجال ثم طبّق مبرهنة القيم المتوسطة.`,
      ex: T`$f$ متزايدة على $]-\infty\,;-1]$ من $-\infty$ إلى $3$، متناقصة على $[-1\,;1]$ من $3$ إلى $-1$، متزايدة بعدها إلى $+\infty$: حل في كل مجال، أي ثلاثة.`,
    },
  ]);

  /* ---------- 2) الاشتقاقية ---------- */
  J.elite('u2', [
    {
      id: 'u2-x1', k: 'mathin', lhs: "f'(x) =",
      q: T`$f(x) = x\sqrt{x + 3}$ على $]-3\,;+\infty[$. احسب $f'(x)$.`, a: '(3x+6)/(2sqrt(x+3))', show: '\\dfrac{3x + 6}{2\\sqrt{x + 3}}',
      traps: [['x/(2sqrt(x+3))', T`$(uv)' = u'v + uv'$: نسيت $u'v = \sqrt{x + 3}$.`], ['1/(2sqrt(x+3))', 'هذه مشتقة الجذر وحده.']],
      chk: { deriv: 'x*sqrt(x+3)', ans: '(3*x+6)/(2*sqrt(x+3))' },
      step: T`$f'(x) = \sqrt{x + 3} + \dfrac{x}{2\sqrt{x + 3}}$، ثم وحّد المقامات.`,
      ex: T`$f'(x) = \dfrac{2(x + 3) + x}{2\sqrt{x + 3}} = \dfrac{3x + 6}{2\sqrt{x + 3}}$.`,
    },
    {
      id: 'u2-x2', k: 'why', q: T`$f(x) = x^{3} - 3x^{2} + 1$. ما فواصل نقط $(C_f)$ التي يكون فيها المماس موازياً للمستقيم $y = 9x$؟`,
      o: [T`$-1$ و $3$`, [T`$0$ و $2$`, 'هذه فواصل المماسات الأفقية (الميل 0).'], [T`$3$ فقط`, T`$x^{2} - 2x - 3 = 0$ لها حلان.`], [T`$1$ و $-3$`, 'أعد حل المعادلة: (x − 3)(x + 1) = 0.']],
      ex: T`التوازي يعني $f'(x) = 9$: $3x^{2} - 6x = 9 \iff x^{2} - 2x - 3 = 0 \iff x = -1$ أو $x = 3$.`,
    },
    {
      id: 'u2-x3', k: 'vartable', q: T`أكمل جدول تغيرات $f(x) = x + \dfrac{4}{x^{2}}$ على $]0\,;+\infty[$.`,
      vt: { xs: ['0', '2', '+\\infty'], zeros: [null, '0', null], signs: ['-', '+'], arrows: ['d', 'u'], vals: ['+\\infty', '3', '+\\infty'],
        blanks: { signs: [0, 1], arrows: [0, 1], vals: [0, 1, 2] }, choices: ['0', '2', '3', '4', '-\\infty', '+\\infty'], why: T`$f'(x) = 1 - \dfrac{8}{x^{3}} = \dfrac{x^{3} - 8}{x^{3}}$، وعلى $]0\,;+\infty[$ إشارته إشارة $x - 2$.` },
      chk: { vt: 'x+4/x**2', xs: ['0', '2', 'oo'], vals: ['oo', '3', 'oo'], signs: ['-', '+'] },
      ex: T`عند $0^{+}$: $\dfrac{4}{x^{2}} \to +\infty$. $f(2) = 2 + 1 = 3$ قيمة حدية صغرى. عند $+\infty$: $f(x) \to +\infty$، و $y = x$ مقارب مائل.`,
    },
    {
      id: 'u2-x4', k: 'mathin', lhs: 'f(x) =',
      q: T`$f(x) = \dfrac{ax + b}{x + 1}$. يمر $(C_f)$ بالنقطة $A(0\,;1)$ ومماسه عند $A$ ميله $3$. أدخل $f(x)$.`, a: '(4x+1)/(x+1)', show: '\\dfrac{4x + 1}{x + 1}',
      traps: [['(3x+1)/(x+1)', T`$f'(x) = \dfrac{a - b}{(x + 1)^{2}}$، فالشرط $a - b = 3$ لا $a = 3$.`], ['(4x-1)/(x+1)', T`$f(0) = b = 1$.`]],
      step: T`$f(0) = b$ و $f'(x) = \dfrac{a - b}{(x + 1)^{2}}$، أي $f'(0) = a - b$.`,
      ex: T`$b = 1$ و $a - b = 3$، إذن $a = 4$: $f(x) = \dfrac{4x + 1}{x + 1}$.`,
    },
    {
      id: 'u2-x5', k: 'build', q: T`بيّن أن من أجل كل $x > 0$: $x + \dfrac1x \ge 2$.`,
      steps: [T`$x + \dfrac1x - 2 = \dfrac{x^{2} - 2x + 1}{x}$`, T`$= \dfrac{(x - 1)^{2}}{x}$`, T`$(x - 1)^{2} \ge 0$ و $x > 0$، إذن الفرق موجب، والمساواة عند $x = 1$`],
      decoys: [[T`$x + \dfrac1x \ge 2$ لأن $x \ge 1$`, T`$x$ قد يكون أصغر من $1$.`], [T`$= \dfrac{(x + 1)^{2}}{x}$`, 'انشر: (x + 1)² = x² + 2x + 1.']],
      chk: { expr: 'x+1/x-2', ans: '(x-1)**2/x' },
      ex: T`ندرس إشارة الفرق. طريقة أخرى: $g(x) = x + \dfrac1x$ تبلغ أصغر قيمة $g(1) = 2$.`,
    },
  ]);

  /* ---------- 3) الجذر النوني والقوى ---------- */
  J.elite('u3', [
    {
      id: 'u3-x1', k: 'mathin', noX: true, lhs: '=',
      q: T`بسّط $\sqrt[3]{54} - \sqrt[3]{16}$.`, a: '2^(1/3)', show: '\\sqrt[3]{2}',
      traps: [['38^(1/3)', T`الجذر لا يتوزع على الطرح: $\sqrt[3]{54} - \sqrt[3]{16} \ne \sqrt[3]{38}$.`], ['5*2^(1/3)', T`$\sqrt[3]{54} = 3\sqrt[3]{2}$ و $\sqrt[3]{16} = 2\sqrt[3]{2}$: الفرق لا المجموع.`]],
      chk: { expr: '54**Rational(1,3)-16**Rational(1,3)', ans: '2**Rational(1,3)' },
      step: T`$54 = 27 \times 2$ و $16 = 8 \times 2$.`,
      ex: T`$\sqrt[3]{54} - \sqrt[3]{16} = 3\sqrt[3]{2} - 2\sqrt[3]{2} = \sqrt[3]{2}$. (اكتب $2^{1/3}$ بلوحة المفاتيح.)`,
    },
    {
      id: 'u3-x2', k: 'num', q: T`حل في $]0\,;+\infty[$ المعادلة $x^{\frac23} = 4$.`, a: 8,
      traps: { 64: T`$x = 4^{\frac32}$ لا $4^{3}$.`, 2: T`$x = 4^{\frac32} = \left(\sqrt4\right)^{3}$.` },
      chk: { expr: '4**Rational(3,2)', ans: '8' },
      ex: T`نرفع الطرفين إلى القوة $\dfrac32$: $x = 4^{\frac32} = 2^{3} = 8$.`,
    },
    {
      id: 'u3-x3', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
      q: T`احسب $\displaystyle\lim_{x\to+\infty}\left(\sqrt[3]{x^{3} + x^{2}} - x\right)$.`, a: '1/3', show: '\\dfrac13',
      traps: [['0', 'شكل ∞ − ∞ غير محدد.'], ['1/2', T`المرافق هنا مكعّب: $a^{3} - b^{3} = (a - b)(a^{2} + ab + b^{2})$، فالمقام $\sim 3x^{2}$.`]],
      chk: { limit: '(x**3+x**2)**Rational(1,3)-x', at: 'oo', ans: '1/3' },
      step: T`$\sqrt[3]{x^{3} + x^{2}} = x\left(1 + \dfrac1x\right)^{\frac13}$.`,
      ex: T`$a - b = \dfrac{a^{3} - b^{3}}{a^{2} + ab + b^{2}} = \dfrac{x^{2}}{a^{2} + ab + x^{2}} \to \dfrac13$ لأن $a \sim x$.`,
    },
    {
      id: 'u3-x4', k: 'mathin', lhs: "f'(x) =",
      q: T`$f(x) = \sqrt[3]{x^{2} + 1}$. احسب $f'(x)$.`, a: '2x/(3(x^2+1)^(2/3))', show: '\\dfrac{2x}{3\\sqrt[3]{(x^{2}+1)^{2}}}',
      traps: [['1/(3(x^2+1)^(2/3))', T`$\left(u^{\frac13}\right)' = \dfrac13u'u^{-\frac23}$: نسيت $u' = 2x$.`], ['2x/(3(x^2+1)^(1/3))', T`الأس يصبح $\dfrac13 - 1 = -\dfrac23$.`]],
      chk: { deriv: '(x**2+1)**Rational(1,3)', ans: '2*x/(3*(x**2+1)**Rational(2,3))' },
      step: T`$f(x) = (x^{2} + 1)^{\frac13}$.`,
      ex: T`$f'(x) = \dfrac13 \cdot 2x\,(x^{2} + 1)^{-\frac23}$.`,
    },
    {
      id: 'u3-x5', k: 'why', q: T`قارن العددين $\sqrt2$ و $\sqrt[3]{3}$:`,
      o: [T`$\sqrt[3]{3} > \sqrt2$ لأن $\left(\sqrt[3]{3}\right)^{6} = 9 > 8 = \left(\sqrt2\right)^{6}$`, [T`$\sqrt2 > \sqrt[3]{3}$ لأن الجذر التربيعي أكبر`, 'رتبة الجذر وحدها لا تكفي للمقارنة.'], [T`متساويان`, '8 ≠ 9.'], [T`$\sqrt[3]{3} > \sqrt2$ لأن $3 > 2$`, 'الحجة ناقصة: يجب توحيد رتبة الجذر.']],
      ex: T`نرفع إلى القوة $6$ (المضاعف المشترك للرتبتين)؛ الدالة $t \mapsto t^{6}$ متزايدة تماماً على $[0\,;+\infty[$.`,
    },
  ]);

  /* ---------- 4) الدالة الأسية ---------- */
  J.elite('u4', [
    {
      id: 'u4-x1', k: 'build', q: T`حل في $\R$ المعادلة $e^{2x} - 3e^{x} + 2 = 0$.`,
      steps: [T`نضع $X = e^{x}$ مع $X > 0$: $X^{2} - 3X + 2 = 0$`, T`$X = 1$ أو $X = 2$، وكلاهما موجب`, T`$e^{x} = 1 \iff x = 0$ و $e^{x} = 2 \iff x = \ln2$`, T`$S = \{0\,;\ln2\}$`],
      decoys: [[T`$S = \{1\,;2\}$`, T`هذه قيم $X = e^{x}$ لا قيم $x$.`], [T`$e^{2x} = 2e^{x}$`, T`$e^{2x} = \left(e^{x}\right)^{2}$.`]],
      chk: { solve: 'exp(2*x)-3*exp(x)+2', sols: ['0', 'log(2)'] },
      ex: T`تغيير المتغير $X = e^{x}$ يحوّل المعادلة إلى معادلة من الدرجة الثانية؛ نرفض كل حل $X \le 0$.`,
    },
    {
      id: 'u4-x2', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
      gen: r => {
        const a = pick(r, [2, 3, -2, 5]);
        return { q: T`احسب $\displaystyle\lim_{x\to0}\dfrac{e^{${a}x} - 1}{x}$.`, a: String(a), show: String(a),
          traps: [['1', T`$\dfrac{e^{${a}x} - 1}{x} = ${a}\cdot\dfrac{e^{${a}x} - 1}{${a}x}$.`], ['0', 'شكل 0/0 غير محدد.']].filter(([v]) => v !== String(a)),
          chk: { limit: `(exp(${a}*x)-1)/x`, at: '0', ans: String(a) } };
      },
      step: T`$\displaystyle\lim_{t\to0}\dfrac{e^{t} - 1}{t} = 1$.`,
      ex: T`نضع $t = ax$ فنجد $a \cdot \dfrac{e^{t} - 1}{t} \to a$ (أو: العدد المشتق لـ $e^{ax}$ عند $0$).`,
    },
    {
      id: 'u4-x3', k: 'vartable', q: T`أكمل جدول تغيرات $f(x) = (x + 1)e^{-x}$ على $\R$.`,
      vt: { xs: ['-\\infty', '0', '+\\infty'], zeros: [null, '0', null], signs: ['+', '-'], arrows: ['u', 'd'], vals: ['-\\infty', '1', '0'],
        blanks: { signs: [0, 1], arrows: [0, 1], vals: [0, 1, 2] }, choices: ['-\\infty', '0', '1', 'e', '+\\infty'], why: T`$f'(x) = e^{-x} - (x + 1)e^{-x} = -x\,e^{-x}$، وإشارته عكس إشارة $x$.` },
      chk: { vt: '(x+1)*exp(-x)', xs: ['-oo', '0', 'oo'], vals: ['-oo', '1', '0'], signs: ['+', '-'] },
      ex: T`عند $-\infty$: $(x + 1) \to -\infty$ و $e^{-x} \to +\infty$. عند $+\infty$: $\dfrac{x}{e^{x}} \to 0$ (التزايد المقارن).`,
    },
    {
      id: 'u4-x4', k: 'mathin', lhs: 'F(x) =',
      q: T`عيّن العددين $a$ و $b$ حتى تكون $F(x) = (ax + b)e^{x}$ دالة أصلية لـ $f(x) = x\,e^{x}$ على $\R$. أدخل $F(x)$.`, a: '(x-1)e^x', show: '(x - 1)e^{x}',
      traps: [['(x+1)e^x', T`$\left((x + 1)e^{x}\right)' = (x + 2)e^{x}$.`], ['x*e^x', T`$\left(x e^{x}\right)' = (x + 1)e^{x}$.`]],
      chk: { antideriv: 'x*exp(x)', ans: '(x-1)*exp(x)' },
      step: T`$F'(x) = (ax + a + b)e^{x}$، ونطابق مع $x\,e^{x}$.`,
      ex: T`$a = 1$ و $a + b = 0$، إذن $b = -1$: $F(x) = (x - 1)e^{x}$.`,
    },
    {
      id: 'u4-x5', k: 'num', q: T`المعادلة $e^{x} + x = 0$ تقبل حلاً وحيداً $\alpha$. أدخل الحد **الأدنى** لحصر $\alpha$ بسعة $0{,}01$.`, a: -0.57,
      traps: { '-0.56': 'هذا الحد الأعلى.', '-0.6': 'الحصر المطلوب بسعة 0,01.' },
      chk: { bracket: 'exp(x)+x', lo: '-0.57', hi: '-0.56', ans: '-0.57' },
      step: T`$g(x) = e^{x} + x$ متزايدة تماماً. احسب $g(-0{,}57)$ و $g(-0{,}56)$.`,
      ex: T`$g(-0{,}57) \approx -0{,}0045 < 0$ و $g(-0{,}56) \approx 0{,}011 > 0$، إذن $-0{,}57 < \alpha < -0{,}56$.`,
    },
  ]);

  /* ---------- 5) الدالة اللوغاريتمية ---------- */
  J.elite('u5', [
    {
      id: 'u5-x1', k: 'build', q: T`حل في $]0\,;+\infty[$ المعادلة $(\ln x)^{2} - \ln x - 2 = 0$.`,
      steps: [T`نضع $X = \ln x$: $X^{2} - X - 2 = 0$`, T`$X = 2$ أو $X = -1$`, T`$\ln x = 2 \iff x = e^{2}$ و $\ln x = -1 \iff x = \dfrac1e$`, T`$S = \left\{\dfrac1e\,;e^{2}\right\}$`],
      decoys: [[T`$S = \{-1\,;2\}$`, T`هذه قيم $X = \ln x$.`], [T`نرفض $X = -1$ لأنه سالب`, T`$\ln x$ يأخذ كل القيم الحقيقية، فلا نرفض شيئاً هنا.`]],
      chk: { solve: 'log(x)**2-log(x)-2', sols: ['exp(2)', 'exp(-1)'] },
      ex: T`بخلاف $X = e^{x}$، المتغير $X = \ln x$ لا يشترط إشارة.`,
    },
    {
      id: 'u5-x2', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
      q: T`احسب $\displaystyle\lim_{x\to+\infty} x\ln\left(1 + \dfrac1x\right)$.`, a: '1', show: '1',
      traps: [['0', T`$+\infty \times 0$ شكل غير محدد: ضع $t = \dfrac1x$.`]],
      chk: { limit: 'x*log(1+1/x)', at: 'oo', ans: '1' },
      step: T`بوضع $t = \dfrac1x$: $\dfrac{\ln(1 + t)}{t}$ و $t \to 0^{+}$.`,
      ex: T`$\displaystyle\lim_{t\to0}\dfrac{\ln(1 + t)}{t} = 1$ (العدد المشتق لـ $\ln$ عند $1$).`,
    },
    {
      id: 'u5-x3', k: 'build', q: T`$g(x) = x^{2} - 1 + \ln x$ و $f(x) = x - \dfrac{\ln x}{x}$ على $]0\,;+\infty[$. ادرس اتجاه تغير $f$.`,
      steps: [T`$f'(x) = 1 - \dfrac{1 - \ln x}{x^{2}} = \dfrac{x^{2} - 1 + \ln x}{x^{2}} = \dfrac{g(x)}{x^{2}}$`, T`$g$ متزايدة تماماً (مجموع دالتين متزايدتين) و $g(1) = 0$`, T`إذن $g(x) < 0$ على $]0\,;1[$ و $g(x) > 0$ على $]1\,;+\infty[$`, T`$f$ متناقصة على $]0\,;1]$ ومتزايدة على $[1\,;+\infty[$، وقيمتها الصغرى $f(1) = 1$`],
      decoys: [[T`$\left(\dfrac{\ln x}{x}\right)' = \dfrac{\ln x - 1}{x^{2}}$`, T`$\left(\dfrac uv\right)' = \dfrac{u'v - uv'}{v^{2}} = \dfrac{1 - \ln x}{x^{2}}$.`], [T`$g$ متناقصة لأن $-1 < 0$`, 'الثابت لا يؤثر في الرتابة.']],
      chk: { deriv: 'x-log(x)/x', ans: '(x**2-1+log(x))/x**2' },
      ex: T`هذا هو المخطط النموذجي في البكالوريا: دالة مساعدة $g$، إشارتها، ثم إشارة $f'$.`,
    },
    {
      id: 'u5-x4', k: 'why', q: T`حل في $\R$ المتراجحة $\ln(2x - 1) \le \ln(x + 3)$.`,
      o: [T`$S = \left]\dfrac12\,;4\right]$`, [T`$S = \,]-\infty\,;4]$`, 'نسيت شرطي الوجود.'], [T`$S = \,]-3\,;4]$`, T`الشرط الأقوى $2x - 1 > 0$، أي $x > \dfrac12$.`], [T`$S = [4\,;+\infty[$`, T`$\ln$ متزايدة فتحفظ الترتيب: $2x - 1 \le x + 3$.`]],
      ex: T`الشرطان: $x > \dfrac12$ و $x > -3$، أي $x > \dfrac12$. ثم $2x - 1 \le x + 3 \iff x \le 4$.`,
    },
    {
      id: 'u5-x5', k: 'num', q: T`ما أصغر عدد طبيعي $n$ يحقق $1 - (0{,}8)^{n} \ge 0{,}99$؟`, a: 21,
      traps: { 20: T`$n \ge \dfrac{\ln 0{,}01}{\ln 0{,}8} \approx 20{,}6$، فأصغر طبيعي هو $21$.`, 2: 'استعمل ln، لا تقريب الأس.' },
      chk: { expr: 'ceiling(log(Rational(1,100))/log(Rational(4,5)))', ans: '21' },
      step: T`$(0{,}8)^{n} \le 0{,}01 \iff n\ln0{,}8 \le \ln0{,}01$، و $\ln0{,}8 < 0$ يقلب المتراجحة.`,
      ex: T`$n \ge \dfrac{\ln0{,}01}{\ln0{,}8} \approx 20{,}64$، إذن $n = 21$.`,
    },
  ]);

  /* ---------- 6) التزايد المقارن ---------- */
  J.elite('u6', [
    {
      id: 'u6-x1', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
      q: T`احسب $\displaystyle\lim_{x\to+\infty}\dfrac{e^{x} - x^{3}}{e^{x} + x}$.`, a: '1', show: '1',
      traps: [['-1', T`$e^{x}$ يتغلب على $x^{3}$.`], ['0', T`أخرج $e^{x}$ من البسط والمقام.`]],
      chk: { limit: '(exp(x)-x**3)/(exp(x)+x)', at: 'oo', ans: '1' },
      step: T`$\dfrac{e^{x}\left(1 - \frac{x^{3}}{e^{x}}\right)}{e^{x}\left(1 + \frac{x}{e^{x}}\right)}$.`,
      ex: T`$\dfrac{x^{3}}{e^{x}} \to 0$ و $\dfrac{x}{e^{x}} \to 0$، فالنهاية $\dfrac{1 - 0}{1 + 0} = 1$.`,
    },
    {
      id: 'u6-x2', k: 'why', q: T`$\displaystyle\lim_{x\to0^{+}} x(\ln x)^{2}$ تساوي:`,
      o: [T`$0$، بوضع $X = \sqrt x$: $x(\ln x)^{2} = 4\left(X\ln X\right)^{2}$`, [T`$+\infty$ لأن $(\ln x)^{2} \to +\infty$`, 'شكل 0 × ∞ غير محدد.'], [T`$1$`, 'لا مبرر لهذه القيمة.'], [T`غير موجودة`, 'النهاية موجودة وتساوي 0.']],
      chk: { limit: 'x*log(x)**2', at: '0', dir: '+', ans: '0' },
      ex: T`$\ln x = 2\ln X$، إذن $x(\ln x)^{2} = X^{2} \cdot 4(\ln X)^{2} = 4(X\ln X)^{2}$ و $X\ln X \to 0$ عند $0^{+}$.`,
    },
    {
      id: 'u6-x3', k: 'mathin', lhs: 'y =',
      q: T`$f(x) = \ln\left(e^{x} + 1\right)$. أدخل معادلة المستقيم المقارب لـ $(C_f)$ عند $+\infty$.`, a: 'x', show: 'x',
      traps: [['x+1', T`$f(x) - x = \ln\left(1 + e^{-x}\right) \to 0$.`], ['0', T`هذا المقارب عند $-\infty$.`]],
      step: T`$e^{x} + 1 = e^{x}\left(1 + e^{-x}\right)$.`,
      ex: T`$f(x) = x + \ln\left(1 + e^{-x}\right)$ و $\ln\left(1 + e^{-x}\right) \to 0$: المستقيم $y = x$ مقارب مائل، و $(C_f)$ فوقه.`,
    },
    {
      id: 'u6-x4', k: 'vartable', q: T`أكمل جدول تغيرات $f(x) = \dfrac{\ln x}{x^{2}}$ على $]0\,;+\infty[$.`,
      vt: { xs: ['0', '\\sqrt e', '+\\infty'], zeros: [null, '0', null], signs: ['+', '-'], arrows: ['u', 'd'], vals: ['-\\infty', '\\dfrac{1}{2e}', '0'],
        blanks: { signs: [0, 1], arrows: [0, 1], vals: [0, 1, 2] }, choices: ['-\\infty', '0', '\\dfrac{1}{2e}', '\\dfrac1e', '+\\infty'], why: T`$f'(x) = \dfrac{x - 2x\ln x}{x^{4}} = \dfrac{1 - 2\ln x}{x^{3}}$، ينعدم عند $x = \sqrt e$.` },
      chk: { vt: 'log(x)/x**2', xs: ['0', 'exp(Rational(1,2))', 'oo'], vals: ['-oo', '1/(2*E)', '0'], signs: ['+', '-'] },
      ex: T`$f\left(\sqrt e\right) = \dfrac{\frac12}{e} = \dfrac{1}{2e}$. عند $0^{+}$: $\ln x \to -\infty$ و $\dfrac{1}{x^{2}} \to +\infty$. عند $+\infty$: التزايد المقارن.`,
    },
    {
      id: 'u6-x5', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
      q: T`احسب $\displaystyle\lim_{x\to+\infty}\dfrac{\ln\left(x^{2} + 1\right)}{x}$.`, a: '0', show: '0',
      traps: [['2', T`$\ln\left(x^{2} + 1\right) \sim 2\ln x$، و $\dfrac{2\ln x}{x} \to 0$.`]],
      chk: { limit: 'log(x**2+1)/x', at: 'oo', ans: '0' },
      step: T`$\ln\left(x^{2} + 1\right) = 2\ln x + \ln\left(1 + \dfrac{1}{x^{2}}\right)$.`,
      ex: T`$\dfrac{\ln\left(x^{2} + 1\right)}{x} = 2\dfrac{\ln x}{x} + \dfrac{\ln\left(1 + \frac{1}{x^{2}}\right)}{x} \to 0 + 0$.`,
    },
  ]);
})();
