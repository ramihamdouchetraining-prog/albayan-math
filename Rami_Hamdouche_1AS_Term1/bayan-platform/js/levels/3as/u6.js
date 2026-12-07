/* رحلة البكالوريا — الوحدة 6: التزايد المقارن (الدرس ص 92 • اختبر فهمك ص 99 • البنك ص 314) */
(() => {
  const B = window.BAYAN, J = B.journey, { T, pick } = J.lib;
  const U = J.units.u6 = {
    id: 'u6', no: 6, title: 'التزايد المقارن', icon: '🏁', weight: 2,
    pages: { lesson: 92, qcm: 99, bank: 314 },
    tagline: 'سباق الدوال: من يصل إلى اللانهاية أسرع؟',
    nodes: [
      {
        id: 'n1', type: 'idea', icon: '💡', title: 'السباق إلى اللانهاية', page: 93,
        items: [
          {
            id: 'u6-i1', k: 'slider',
            q: T`المنحنيان $y = e^{x}$ و $y = x^{3}$ يتقاطعان مرتين. حرّك $x$ إلى نقطة التقاطع **الثانية**، حيث تتجاوز الأسية القوة نهائياً.`,
            slider: {
              name: 'x', min: 0, max: 6.5, step: 0.02, start: 3, answer: 4.54,
              view: { x: [-0.3, 6.6], y: [-10, 160], h: 240, label: 'منحنيا الأسية والمكعب' },
              draw: v => ({ curves: [{ f: x => Math.exp(x), cls: 'c1' }, { f: x => x ** 3, cls: 'c2' }], points: [{ x: v, y: Math.exp(v) }, { x: v, y: v ** 3, cls: 'goal' }] }),
              read: v => `$x = ${v.toFixed(2).replace('.', '{,}')}$ · $e^{x} \\approx ${Math.exp(v).toFixed(1).replace('.', '{,}')}$ · $x^{3} \\approx ${(v ** 3).toFixed(1).replace('.', '{,}')}$`,
              goal: v => Math.abs(v - 4.536) < 0.06,
              trap: T`التقاطع الثاني قرب $x \approx 4{,}54$؛ بعده $e^{x} > x^{3}$ دائماً.`,
              hint: 'بين 1,86 و 4,54 تتقدم x³، ثم تلحق بها الأسية وتتجاوزها.',
            },
            ex: T`مهما كانت القوة $x^{n}$، تتجاوزها $e^{x}$ في النهاية: $\lim\limits_{x\to+\infty}\dfrac{e^{x}}{x^{n}} = +\infty$ (الدرس ص 93).`,
          },
          { id: 'u6-i2', k: 'tf', q: T`$\displaystyle\lim_{x\to+\infty}\frac{\ln x}{x} = 0$.`, a: true, trap: 'x تنمو أسرع من ln x.', ex: T`نتيجة أساسية: $x$ «تتغلب» على $\ln x$ عند $+\infty$.` },
          
        ],
      },
      {
        id: 'n2', type: 'practice', icon: '🧮', title: 'النهايات الأساسية', page: 93,
        items: [
          { ref: 'b6-04' }, { ref: 'b6-05' }, { ref: 'bx6-002' },
          {
            id: 'u6-p1', k: 'bins', q: 'افرز النهايات عند +∞:',
            bins: ['تساوي 0', 'تساوي +∞'],
            items: [[T`$\dfrac{x^{5}}{e^{x}}$`, 0], [T`$\dfrac{e^{x}}{x^{2}}$`, 1], [T`$\dfrac{\ln x}{\sqrt x}$`, 0], [T`$\dfrac{x}{\ln x}$`, 1], [T`$x^{2}e^{-x}$`, 0], [T`$x - \ln x$`, 1]],
            ex: T`الترتيب: $\ln x \ll x^{a} \ll e^{x}$ عند $+\infty$ (لكل $a > 0$). الأقوى في المقام يعطي $0$، وفي البسط $+\infty$.`,
          },
          {
            id: 'u6-p2', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
            gen: r => {
              const n = pick(r, [2, 3, 4]);
              return { q: T`احسب $\displaystyle\lim_{x\to+\infty} x^{${n}}e^{-x}$.`, a: '0', show: '0', traps: [['1', T`$x^{${n}}e^{-x} = \dfrac{x^{${n}}}{e^{x}}$ والأسية تتغلب.`]], chk: { limit: `x**${n}*exp(-x)`, at: 'oo', ans: '0' } };
            },
            ex: T`$x^{n}e^{-x} = \dfrac{x^{n}}{e^{x}} \to 0$: الأسية تتغلب على كل قوة.`,
          },
        ],
      },
      {
        id: 'n3', type: 'practice', icon: '🔁', title: 'تغيير المتغير', page: 94,
        items: [
          { ref: 'b6-06' }, { ref: 'b6-08' }, { ref: 'bx6-003' },
          {
            id: 'u6-e1', k: 'build', q: T`احسب $\displaystyle\lim_{x\to+\infty}\frac{\ln x}{\sqrt x}$.`,
            steps: [T`نضع $t = \sqrt x$، فـ $x = t^{2}$ و $t \to +\infty$`, T`$\dfrac{\ln x}{\sqrt x} = \dfrac{\ln\left(t^{2}\right)}{t} = 2\,\dfrac{\ln t}{t}$`, T`$\dfrac{\ln t}{t} \to 0$، إذن النهاية $0$`],
            decoys: [[T`$\dfrac{\infty}{\infty} = 1$`, T`$\frac\infty\infty$ حالة عدم تعيين.`], [T`$\ln\left(t^{2}\right) = \left(\ln t\right)^{2}$`, T`$\ln\left(t^{2}\right) = 2\ln t$.`]],
            chk: { limit: 'log(x)/sqrt(x)', at: 'oo', ans: '0' },
            ex: T`تغيير المتغير يعيدنا إلى نهاية مرجعية (كتابك ص 314).`,
          },
          {
            id: 'u6-e2', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =', q: T`احسب $\displaystyle\lim_{x\to0^{+}} x\ln x$.`, a: '0', show: '0',
            traps: [['-1', T`لا قيمة ثابتة تأتي من الحساب الحرفي هنا.`]], chk: { limit: 'x*log(x)', at: '0', dir: '+', ans: '0' },
            step: T`ضع $t = \dfrac1x \to +\infty$: $x\ln x = -\dfrac{\ln t}{t}$.`,
            ex: T`$x\ln x = -\dfrac{\ln t}{t} \to 0$ (من الجهة السالبة).`,
          },
          {
            id: 'u6-e3', k: 'order', q: 'رتّب الدوال من الأبطأ إلى الأسرع نمواً عند +∞:',
            steps: [T`$\ln x$`, T`$\sqrt x$`, T`$x$`, T`$x^{2}$`, T`$e^{x}$`],
            ex: T`$\ln x \ll \sqrt x \ll x \ll x^{2} \ll e^{x}$.`,
          },
        ],
      },
      {
        id: 'n4', type: 'practice', icon: '📈', title: 'تطبيق في دراسة الدوال', page: 93,
        items: [
          {
            id: 'u6-a1', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =',
            q: T`احسب $\displaystyle\lim_{x\to+\infty} \frac{x^{2} + 3x}{e^{x}}$.`, a: '0', show: '0',
            traps: [['1', T`$\frac\infty\infty$ ليست $1$: الأسية تتغلب.`]],
            chk: { limit: '(x**2+3*x)/exp(x)', at: 'oo', ans: '0' },
            ex: T`$\dfrac{x^{2}}{e^{x}} \to 0$ و $\dfrac{3x}{e^{x}} \to 0$، فالمجموع يؤول إلى $0$.`,
          },
          {
            id: 'u6-a2', k: 'why', q: T`$\displaystyle\lim_{x\to+\infty}\left(e^{x} - x^{2}\right)$ تساوي:`,
            o: [T`$+\infty$`, [T`$0$`, T`$\infty - \infty$ ليست صفراً.`], ['حالة عدم تعيين لا تزول', T`تزول بإخراج $e^{x}$ عاملاً مشتركاً.`], [T`$-\infty$`, 'الأسية هي الأقوى.']],
            ex: T`$e^{x}\left(1 - \dfrac{x^{2}}{e^{x}}\right)$: القوس $\to 1$ و $e^{x} \to +\infty$.`,
          },
          {
            id: 'u6-a3', k: 'why', q: T`عند $+\infty$، منحنى $f(x) = \dfrac{e^{x}}{x}$ يقبل:`,
            o: ['فرعاً شلجمياً باتجاه محور التراتيب', [T`مستقيماً مقارباً مائلاً`, T`$\dfrac{f(x)}{x} = \dfrac{e^{x}}{x^{2}} \to +\infty$.`], ['مستقيماً مقارباً أفقياً', 'النهاية غير منتهية.'], ['فرعاً شلجمياً باتجاه محور الفواصل', T`هذا لو $\dfrac{f(x)}{x} \to 0$.`]],
            chk: { limit: 'exp(x)/x**2', at: 'oo', ans: 'oo' },
            ex: T`$\lim f = +\infty$ و $\lim\dfrac{f(x)}{x} = +\infty$: فرع شلجمي باتجاه $(Oy)$.`,
          },
        ],
      },
      {
        id: 'n5', type: 'trap', icon: '⚠️', title: 'فخاخ التزايد المقارن', page: 93,
        items: [
          {
            id: 'u6-t1', k: 'spot', q: T`حساب $\displaystyle\lim_{x\to+\infty}\frac{e^{x}}{x}$:`,
            lines: [T`$\lim e^{x} = +\infty$ و $\lim x = +\infty$`, T`إذن النهاية $\dfrac{+\infty}{+\infty} = 1$`], bad: 1,
            fix: T`$\frac\infty\infty$ حالة عدم تعيين؛ بالتزايد المقارن $\dfrac{e^{x}}{x} \to +\infty$.`,
            ex: T`السرعة لا التساوي: الأسية تصل إلى اللانهاية «أسرع» بكثير.`,
          },
          {
            id: 'u6-t2', k: 'spot', q: T`حساب $\displaystyle\lim_{x\to0^{+}} x\ln x$:`,
            lines: [T`$\lim\limits_{x\to0^{+}} x = 0$ و $\lim\limits_{x\to0^{+}}\ln x = -\infty$`, T`إذن $0\times(-\infty) = -\infty$`], bad: 1,
            fix: T`$0\times\infty$ عدم تعيين، والنهاية الصحيحة $0$.`,
            ex: T`قرب الصفر، $x$ «يغلب» $\ln x$ أيضاً (كتابك ص 314).`,
          },
          {
            id: 'u6-t3', k: 'why', q: T`لماذا $\displaystyle\lim_{x\to+\infty}\frac{x^{3}}{e^{2x}} = 0$؟`,
            o: [T`بوضع $t = 2x$: $\dfrac{x^{3}}{e^{2x}} = \dfrac{t^{3}}{8e^{t}} \to 0$`, [T`لأن $2x > x$`, 'هذه ملاحظة لا برهان.'], [T`لأن $e^{2x} = 2e^{x}$`, T`$e^{2x} = \left(e^{x}\right)^{2}$.`], [T`لأن $\frac\infty\infty = 0$`, 'عدم تعيين.']],
            ex: T`تغيير المتغير يعيدنا إلى النهاية المرجعية $\dfrac{t^{n}}{e^{t}} \to 0$.`,
          },
        ],
      },
      {
        id: 'n6', type: 'book', icon: '📖', title: 'كنز الكتاب', page: 314,
        items: [
          {
            id: 'u6-b1', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =', book: { code: 'N06a', page: 314, title: 'من ينتصر: اللوغاريتم أم القوة؟' },
            q: T`افتح كتابك **ص 314**، التمرين **N06a**: احسب $\displaystyle\lim_{x\to+\infty}\frac{\ln x}{\sqrt x}$.`, a: '0', show: '0',
            traps: [['1', 'عدم التعيين لا يعني 1.']], chk: { limit: 'log(x)/sqrt(x)', at: 'oo', ans: '0' },
            ex: T`$t = \sqrt x$: $\dfrac{\ln x}{\sqrt x} = 2\dfrac{\ln t}{t} \to 0$.`,
          },
          {
            id: 'u6-b2', k: 'why', book: { code: 'N06b', page: 315, title: 'أسية وقوة ومعلمة' },
            q: T`في كتابك **ص 315**، التمرين **N06b**: من أجل $a = -1$، نهاية $x^{2}e^{-ax}$ عند $+\infty$ هي:`,
            o: [T`$+\infty$`, [T`$0$`, T`مع $a = -1$: $e^{-ax} = e^{x} \to +\infty$، لا تتناقص.`], ['1', 'لا.'], ['غير موجودة', 'موجودة.']],
            chk: { limit: 'x**2*exp(x)', at: 'oo', ans: 'oo' },
            ex: T`افحص إشارة المعلمة قبل تطبيق «الأسية تتغلب»: مع $a < 0$ الأسية تنمو، فالنتيجة $+\infty$.`,
          },
        ],
      },
      {
        id: 'n7', type: 'boss', icon: '🎓', title: 'تمرين البكالوريا', page: 314,
        ctx: T`نعتبر الدالة $f$ المعرّفة على $]0\,;+\infty[$ بـ $f(x) = \dfrac{\ln x}{x^{2}}$.`,
        items: [
          { id: 'u6-z1', k: 'mathin', pts: 2, noX: true, form: 'const', lhs: '\\lim =', q: T`**1)** احسب $\displaystyle\lim_{x\to+\infty} f(x)$.`, a: '0', show: '0', chk: { limit: 'log(x)/x**2', at: 'oo', ans: '0' }, ex: T`$\dfrac{\ln x}{x^{2}} = \dfrac{\ln x}{x}\times\dfrac1x \to 0\times 0 = 0$.` },
          {
            id: 'u6-z2', k: 'why', pts: 2, q: T`**2)** $\displaystyle\lim_{x\to0^{+}} f(x)$ تساوي:`,
            o: [T`$-\infty$`, [T`$0$`, T`لا عدم تعيين هنا: $\ln x \to -\infty$ و $\dfrac{1}{x^{2}} \to +\infty$.`], [T`$+\infty$`, 'انتبه لإشارة ln x قرب الصفر.'], ['حالة عدم تعيين', 'جداء −∞ في +∞ ليس عدم تعيين.']],
            chk: { limit: 'log(x)/x**2', at: '0', dir: '+', ans: '-oo' },
            ex: T`$f(x) = \ln x\times\dfrac{1}{x^{2}}$: $(-\infty)\times(+\infty) = -\infty$.`,
          },
          {
            id: 'u6-z3', k: 'mathin', pts: 2, lhs: "f'(x) =", q: T`**3)** احسب $f'(x)$.`, a: '(1-2ln(x))/x^3', show: '\\dfrac{1-2\\ln x}{x^{3}}',
            traps: [['(1-2ln(x))/x^4', 'بسّط: x في البسط تختزل مع x⁴.'], ['1/(2x^2)', 'لا تشتق البسط والمقام كلاً على حدة.']],
            chk: { deriv: 'log(x)/x**2', ans: '(1-2*log(x))/x**3' },
            step: T`$\left(\dfrac uv\right)' = \dfrac{u'v - uv'}{v^{2}}$ مع $u = \ln x$ و $v = x^{2}$.`,
            ex: T`$f'(x) = \dfrac{\frac1x x^{2} - 2x\ln x}{x^{4}} = \dfrac{1 - 2\ln x}{x^{3}}$.`,
          },
          {
            id: 'u6-z4', k: 'mathin', pts: 2, noX: true, form: 'const', lhs: 'x =', q: T`**4)** عند أي قيمة تبلغ $f$ قيمتها العظمى؟`, a: 'sqrt(e)', show: '\\sqrt e',
            traps: [['e', T`$1 - 2\ln x = 0 \iff \ln x = \frac12$.`], ['1/2', T`$\ln x = \frac12$ تعطي $x = e^{\frac12}$.`]],
            chk: { solve: '1-2*log(x)', sols: ['sqrt(E)'], ans: 'sqrt(E)' },
            ex: T`$f'(x) > 0 \iff \ln x < \frac12 \iff x < \sqrt e$: $f$ تتزايد ثم تتناقص، والعظمى عند $\sqrt e$ وقيمتها $\dfrac{1}{2e}$.`,
          },
        ],
      },
    ],
  };
  J.lib.figs(U);
})();
