/* رحلة البكالوريا — الوحدة 1: النهايات والاستمرارية (الدرس ص 23 • اختبر فهمك ص 35 • البنك ص 223) */
(() => {
  const B = window.BAYAN, J = B.journey, { T, pick, frTex, fr } = J.lib;
  const U = J.units.u1 = {
    id: 'u1', no: 1, title: 'النهايات والاستمرارية', icon: '∞', weight: 2,
    pages: { lesson: 23, qcm: 35, bank: 223 },
    tagline: 'إلى أين تذهب الدالة حين يبتعد x؟',
    nodes: [
      {
        id: 'n1', type: 'idea', icon: '💡', title: 'المستقيم المقارب', page: 27,
        items: [
          {
            id: 'u1-i1', k: 'slider',
            q: T`للدالة $f(x) = \dfrac{2x + 1}{x - 3}$. حرّك $x$ نحو اليمين حتى يصير $f(x)$ على بُعد أقل من $0{,}2$ من العدد $2$.`,
            slider: {
              name: 'x', min: 4, max: 60, step: 1, start: 5, answer: 45,
              view: { x: [-2, 62], y: [-1, 12], label: 'منحنى يقترب من مستقيم أفقي' },
              draw: v => ({ curves: [{ f: t => (2 * t + 1) / (t - 3), cls: 'c1' }], hlines: [{ y: 2, cls: 'asy' }], points: [{ x: v, y: (2 * v + 1) / (v - 3) }] }),
              read: v => `$x = ${v}$ · $f(x) \\approx ${((2 * v + 1) / (v - 3)).toFixed(3).replace('.', '{,}')}$`,
              goal: v => Math.abs((2 * v + 1) / (v - 3) - 2) < 0.2,
              trap: T`$f(x) - 2 = \dfrac{7}{x - 3}$ يصير أصغر من $0{,}2$ عندما $x > 38$.`,
              hint: 'كلما كبر x اقتربت النقطة من الخط الأفقي y = 2.',
            },
            ex: T`$\lim\limits_{x\to+\infty} f(x) = 2$: المستقيم $y = 2$ مقارب أفقي. والفرق $f(x) - 2 = \dfrac{7}{x-3}$ يؤول إلى $0$ (الدرس ص 27).`,
          },
          { id: 'u1-i2', k: 'tf', q: T`إذا كانت $f$ مستمرة على $[a\,;b]$ و $f(a)\times f(b) < 0$ فإن المعادلة $f(x) = 0$ تقبل حلاً على الأقل في $]a\,;b[$.`, a: true, trap: 'هذه مبرهنة القيم المتوسطة: الاستمرار وتغيّر الإشارة يضمنان الوجود.', ex: T`مبرهنة القيم المتوسطة (الدرس ص 28). للوحدانية نحتاج أيضاً الرتابة التامة.` },
          
        ],
      },
      {
        id: 'n2', type: 'practice', icon: '🧮', title: 'العمليات على النهايات', page: 24,
        items: [
          { ref: 'b1-14' }, 
          {
            id: 'u1-p1', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
            gen: r => {
              const a = pick(r, [2, 3, 5, 6, 7]), b = pick(r, [1, 4, 8]), c = pick(r, [-5, -1, 2, 7]), d = pick(r, [-3, 1, 5]); // a ≠ b دائماً
              return { q: T`احسب $\displaystyle\lim_{x\to+\infty} \frac{${a}x^{2} ${c < 0 ? '-' : '+'} ${Math.abs(c)}x}{${b}x^{2} ${d < 0 ? '-' : '+'} ${Math.abs(d)}}$.`,
                a: `${a}/${b}`, show: frTex(a, b), traps: [['0', 'الدرجتان متساويتان: النهاية نسبة المعاملين الرئيسيين.'], [`${b}/${a}`, 'النسبة مقلوبة: البسط على المقام.']],
                chk: { limit: `(${a}*x**2+(${c})*x)/(${b}*x**2+(${d}))`, at: 'oo', ans: `${a}/${b}` } };
            },
            step: T`عند $\pm\infty$ نهاية دالة ناطقة هي نهاية حاصل قسمة الحدّين الأعلى درجة.`,
            ex: T`$\dfrac{ax^2 + \dots}{bx^2 + \dots} = \dfrac{a + \dots/x}{b + \dots/x^2} \to \dfrac ab$.`,
          },
          {
            id: 'u1-p2', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
            gen: r => {
              const a = pick(r, [1, 2, 3, 4, 5]);
              return { q: T`احسب $\displaystyle\lim_{x\to${a}} \frac{x^{2} - ${a * a}}{x - ${a}}$.`, a: `${2 * a}`, show: `${2 * a}`,
                traps: [['0', T`$\frac00$ حالة عدم تعيين: حلّل البسط أولاً.`], [`${a}`, T`بعد الاختزال تبقى $x + ${a}$.`]],
                chk: { limit: `(x**2-${a * a})/(x-${a})`, at: `${a}`, ans: `${2 * a}` } };
            },
            step: T`$x^2 - a^2 = (x - a)(x + a)$.`,
            ex: T`$\dfrac{x^2 - a^2}{x - a} = x + a$ لـ $x \ne a$، فالنهاية $2a$.`,
          },
        ],
      },
      {
        id: 'n3', type: 'practice', icon: '🧩', title: 'عدم التعيين والمقارنة', page: 25,
        items: [
          { ref: 'b1-04' }, { ref: 'b1-06' }, { ref: 'bx1-002' }, 
          {
            id: 'u1-e1', k: 'build', q: T`احسب $\displaystyle\lim_{x\to 0} \frac{\sqrt{x + 4} - 2}{x}$.`,
            steps: [T`حالة عدم تعيين $\frac00$: نضرب في المرافق $\sqrt{x+4} + 2$`, T`$= \dfrac{(x + 4) - 4}{x\left(\sqrt{x+4} + 2\right)}$`, T`$= \dfrac{1}{\sqrt{x+4} + 2}$ (لـ $x \ne 0$)`, T`النهاية $\dfrac{1}{4}$`],
            decoys: [[T`$\frac00 = 0$، فالنهاية $0$`, T`$\frac00$ ليست صفراً: هي حالة عدم تعيين يجب إزالتها.`], [T`$= \dfrac{x + 4 - 2}{x}$`, T`$(\sqrt{a} - 2)(\sqrt{a} + 2) = a - 4$، لا $a - 2$.`]],
            chk: { limit: '(sqrt(x+4)-2)/x', at: '0', ans: '1/4' },
            ex: T`المرافق يحوّل الفرق إلى $\left(\sqrt{x+4}\right)^2 - 2^2 = x$ فيختزل $x$.`,
          },
        ],
      },
      {
        id: 'n4', type: 'practice', icon: '📈', title: 'المقاربات والاستمرارية', page: 27,
        items: [
          { ref: 'b1-09' }, { ref: 'b1-10' }, { ref: 'b1-12' }, { ref: 'b1-15' }, { ref: 'bx1-004' }, { ref: 'bx1-005' },
          {
            id: 'u1-a1', k: 'match', q: 'صِل كل نهاية بما تعنيه هندسياً:',
            pairs: [[T`$\lim\limits_{x\to+\infty} f(x) = 3$`, T`$y = 3$ مقارب أفقي`], [T`$\lim\limits_{x\to 2^+} f(x) = +\infty$`, T`$x = 2$ مقارب عمودي`], [T`$\lim\limits_{x\to+\infty} \left[f(x) - (2x+1)\right] = 0$`, T`$y = 2x + 1$ مقارب مائل`], [T`$\lim\limits_{x\to+\infty} \dfrac{f(x)}{x} = +\infty$`, 'لا مقارب مائل (فرع شلجمي)']],
            ex: T`المقاربات الثلاثة في الدرس ص 27.`,
          },
        ],
      },
      {
        id: 'n5', type: 'trap', icon: '⚠️', title: 'فخاخ النهايات', page: 24,
        items: [
          {
            id: 'u1-t1', k: 'spot', q: T`تلميذ يحسب $\displaystyle\lim_{x\to+\infty}\left(x^{2} - x\right)$:`,
            lines: [T`$\lim\limits_{x\to+\infty} x^{2} = +\infty$ و $\lim\limits_{x\to+\infty} x = +\infty$`, T`إذن النهاية $(+\infty) - (+\infty) = 0$`], bad: 1,
            fix: T`$\infty - \infty$ حالة عدم تعيين: $x^2 - x = x(x - 1) \to +\infty$.`,
            ex: T`الحدود ذات الدرجة الأعلى تغلب: نهاية كثير الحدود عند $\pm\infty$ هي نهاية حدّه الأعلى درجة.`,
          },
          {
            id: 'u1-t2', k: 'spot', q: T`تلميذ يحسب $\displaystyle\lim_{x\to+\infty}\frac{\sin x}{x}$:`,
            lines: [T`نعلم أن $\lim\limits_{x\to 0}\dfrac{\sin x}{x} = 1$`, T`إذن $\lim\limits_{x\to+\infty}\dfrac{\sin x}{x} = 1$ أيضاً`, T`ومنه المستقيم $y = 1$ مقارب أفقي`], bad: 1,
            fix: T`النهاية الشهيرة عند $0$ فقط. عند $+\infty$: $-\dfrac1x \le \dfrac{\sin x}{x} \le \dfrac1x$، فالنهاية $0$ بمبرهنة الحصر.`,
            ex: T`انتبه للنقطة التي تحسب عندها النهاية: النهاية الشهيرة لا تنتقل إلى نقطة أخرى.`,
          },
          {
            id: 'u1-t3', k: 'why', q: T`$f(x) = x^{3} + x - 1$. لماذا للمعادلة $f(x) = 0$ حل **وحيد** في $[0\,;1]$؟`,
            o: [T`$f$ مستمرة ومتزايدة تماماً على $[0\,;1]$، و $f(0) = -1 < 0 < 1 = f(1)$`, [T`لأن $f(0)\times f(1) < 0$ فقط`, 'هذا يثبت الوجود لا الوحدانية.'], [T`لأن $f$ كثير حدود من الدرجة 3`, 'كثير حدود من الدرجة 3 قد يقبل ثلاثة حلول.'], [T`لأن $f$ متزايدة تماماً فقط`, 'الرتابة تمنع الحلين، لكن الوجود يحتاج تغيّر الإشارة.']],
            ex: T`$f'(x) = 3x^2 + 1 > 0$: متزايدة تماماً، ومستمرة، وتغيّر إشارتها: مبرهنة القيم المتوسطة + الرتابة = حل وحيد.`,
          },
        ],
      },
      {
        id: 'n6', type: 'book', icon: '📖', title: 'كنز الكتاب', page: 223,
        items: [
          {
            id: 'u1-b1', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =', book: { code: 'N01a', page: 223, title: 'إزالة عدم التعيين بالمرافق' },
            q: T`افتح كتابك **ص 223**، التمرين **N01a**: احسب $\displaystyle\lim_{x\to0}\frac{\sqrt{1+x}-1}{x}$.`,
            a: '1/2', show: '\\dfrac12', traps: [['0', T`$\frac00$ ليست $0$: اضرب في المرافق.`], ['1', T`بعد المرافق يبقى $\dfrac{1}{\sqrt{1+x}+1} \to \dfrac12$.`]],
            chk: { limit: '(sqrt(1+x)-1)/x', at: '0', ans: '1/2' },
            step: T`اضرب البسط والمقام في $\sqrt{1+x} + 1$.`,
            ex: T`$\dfrac{\sqrt{1+x}-1}{x} = \dfrac{1}{\sqrt{1+x}+1} \to \dfrac12$. وهي أيضاً العدد المشتق لـ $\sqrt{1+x}$ عند $0$.`,
          },
          {
            id: 'u1-b2', k: 'num', book: { code: 'N01b', page: 226, title: 'مبرهنة القيم المتوسطة والحصر العشري' },
            q: T`في كتابك **ص 226**، التمرين **N01b**: $\alpha$ الحل الوحيد لـ $x^{3} + x - 1 = 0$. أدخل الحد **الأدنى** لحصر $\alpha$ بسعة $0{,}01$.`,
            a: 0.68, traps: { 0.69: 'هذا الحد الأعلى.', 0.7: T`$f(0{,}69) > 0$: الحصر أدق من ذلك.` },
            chk: { bracket: 'x**3+x-1', lo: '0.68', hi: '0.69', ans: '0.68' },
            ex: T`$f(0{,}68) \approx -0{,}0056 < 0$ و $f(0{,}69) \approx 0{,}0185 > 0$، إذن $0{,}68 < \alpha < 0{,}69$.`,
          },
        ],
      },
      {
        id: 'n7', type: 'boss', icon: '🎓', title: 'تمرين البكالوريا', page: 223,
        ctx: T`نعتبر الدالة $f$ المعرّفة على $\R \setminus \{1\}$ بـ $f(x) = \dfrac{2x + 1}{x - 1}$.`,
        items: [
          { id: 'u1-z1', k: 'mathin', pts: 1, noX: true, form: 'const', lhs: '\\lim =', q: T`**1)** احسب $\displaystyle\lim_{x\to+\infty} f(x)$.`, a: '2', traps: [['1', 'نسبة المعاملين: $\\frac21$.']], chk: { limit: '(2*x+1)/(x-1)', at: 'oo', ans: '2' }, ex: T`نسبة الحدّين الأعلى درجة: $\dfrac{2x}{x} = 2$.` },
          {
            id: 'u1-z2', k: 'why', pts: 2, q: T`**2)** $\displaystyle\lim_{x\to1^{+}} f(x)$ تساوي:`,
            o: [T`$+\infty$`, [T`$-\infty$`, T`البسط $\to 3 > 0$ والمقام $\to 0^{+}$.`], [T`$3$`, T`المقام يؤول إلى $0$: النهاية غير منتهية.`], [T`$2$`, T`هذه النهاية عند $\pm\infty$.`]],
            chk: { limit: '(2*x+1)/(x-1)', at: '1', dir: '+', ans: 'oo' },
            ex: T`$2x + 1 \to 3$ و $x - 1 \to 0^{+}$، إذن $f(x) \to +\infty$.`,
          },
          {
            id: 'u1-z3', k: 'why', pts: 2, q: T`**3)** المستقيمان المقاربان لـ $(C_f)$ هما:`,
            o: [T`$x = 1$ و $y = 2$`, [T`$x = 2$ و $y = 1$`, 'المقارب العمودي عند قيمة انعدام المقام، والأفقي بقيمة النهاية.'], [T`$x = -\frac12$ و $y = 2$`, T`$-\frac12$ تعدم البسط لا المقام.`], [T`$y = 2x + 1$`, 'لا مقارب مائل: النهاية عند اللانهاية منتهية.']],
            ex: T`$\lim\limits_{x\to1} |f(x)| = +\infty$: $x = 1$ مقارب عمودي. $\lim\limits_{x\to\pm\infty} f(x) = 2$: $y = 2$ مقارب أفقي.`,
          },
          {
            id: 'u1-z4', k: 'mathin', pts: 3, lhs: "f'(x) =", q: T`**4)** احسب $f'(x)$.`, a: '-3/(x-1)^2', show: '\\dfrac{-3}{(x-1)^{2}}',
            traps: [['3/(x-1)^2', T`$(u/v)' = \dfrac{u'v - uv'}{v^2}$: $2(x-1) - (2x+1) = -3$.`], ['2', 'لا تشتق البسط والمقام كلاً على حدة.']],
            chk: { deriv: '(2*x+1)/(x-1)', ans: '-3/(x-1)**2' },
            step: T`$u = 2x + 1$ و $v = x - 1$: $f' = \dfrac{u'v - uv'}{v^2}$.`,
            ex: T`$f'(x) = \dfrac{2(x-1) - (2x+1)}{(x-1)^2} = \dfrac{-3}{(x-1)^2} < 0$: $f$ متناقصة تماماً على كل من المجالين.`,
          },
        ],
      },
    ],
  };
  J.lib.figs(U);
})();
