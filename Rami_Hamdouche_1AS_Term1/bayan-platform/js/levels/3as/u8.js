/* رحلة البكالوريا — الوحدة 8: الدوال الأصلية والحساب التكاملي (الدرس ص 116 • اختبر فهمك ص 124 • البنك ص 369) */
(() => {
  const B = window.BAYAN, J = B.journey, { T, pick, frTex, sg } = J.lib;
  const U = J.units.u8 = {
    id: 'u8', no: 8, title: 'الدوال الأصلية والتكامل', icon: '∫', weight: 2,
    pages: { lesson: 116, qcm: 124, bank: 369 },
    tagline: 'المساحة تحت المنحنى: من التقريب إلى الحساب الدقيق',
    nodes: [
      {
        id: 'n1', type: 'idea', icon: '💡', title: 'المساحة تتراكم', page: 118,
        items: [
          {
            id: 'u8-i1', k: 'slider',
            q: T`حرّك الحد $b$ حتى تصير المساحة تحت منحنى $f(x) = x^{2}$ بين $0$ و $b$ مساوية $9$ وحدات مساحة.`,
            slider: {
              name: 'b', min: 0.5, max: 4, step: 0.05, start: 1.5, answer: 3,
              view: { x: [-0.5, 4.2], y: [-1, 17], label: 'المساحة تحت قطع مكافئ' },
              draw: b => ({ curves: [{ f: x => x * x, cls: 'c1' }], areas: [{ f: x => x * x, a: 0, b }], points: [{ x: b, y: b * b }, { x: b, y: 0, cls: 'goal' }] }),
              read: b => `$b = ${b.toFixed(2).replace('.', '{,}')}$ · $\\displaystyle\\int_0^{b} x^{2}\\,dx = \\frac{b^{3}}{3} \\approx ${(b ** 3 / 3).toFixed(2).replace('.', '{,}')}$`,
              goal: b => Math.abs(b ** 3 / 3 - 9) < 0.25,
              trap: T`$\dfrac{b^{3}}{3} = 9 \iff b^{3} = 27 \iff b = 3$.`,
              hint: 'المساحة تساوي b³/3: متى تساوي 9؟',
            },
            ex: T`$x \mapsto \dfrac{x^{3}}{3}$ دالة أصلية لـ $x^{2}$، و $\displaystyle\int_0^{b} x^{2}\,dx = \left[\frac{x^{3}}{3}\right]_0^{b} = \frac{b^{3}}{3}$ (الدرس ص 118).`,
          },
          
          { id: 'u8-i2', k: 'tf', q: T`إذا كانت $F$ و $G$ دالتين أصليتين لـ $f$ على مجال، فإن $F - G$ ثابتة.`, a: true, trap: T`$(F - G)' = f - f = 0$.`, ex: T`لذلك تكتب الدوال الأصلية $F(x) + C$، ويحدّد شرطٌ (مثل $F(0) = 0$) دالة وحيدة.` },
        ],
      },
      {
        id: 'n2', type: 'practice', icon: '🧮', title: 'الدوال الأصلية', page: 116,
        items: [
          { ref: 'b8-04' }, { ref: 'b8-05' },
          {
            id: 'u8-p1', k: 'mathin', lhs: 'F(x) =',
            gen: r => {
              const a = pick(r, [3, 6, 9]), b = pick(r, [-4, 2, 6]), c = pick(r, [-5, 1, 3]);
              return { q: T`عيّن الدالة الأصلية $F$ للدالة $f(x) = ${a}x^{2} ${sg(b)}x ${sg(c)}$ التي تحقق $F(0) = 0$.`, a: `${a / 3}x^3+(${b / 2})x^2+(${c})x`, show: `${a / 3}x^{3} ${sg(b / 2)}x^{2} ${sg(c)}x`,
                traps: [[`${2 * a}x+(${b})`, 'هذه المشتقة لا الدالة الأصلية.'], [`${a}x^3+(${b})x^2+(${c})x`, T`$x^{n}$ أصليتها $\dfrac{x^{n+1}}{n+1}$: لا تنسَ القسمة.`]],
                chk: { antideriv: `${a}*x**2+(${b})*x+(${c})`, ans: `${a / 3}*x**3+(${b / 2})*x**2+(${c})*x` } };
            },
            step: T`أصلية $x^{n}$ هي $\dfrac{x^{n+1}}{n+1}$، والشرط $F(0) = 0$ يجعل الثابت معدوماً.`,
            ex: T`نجد أصلية كل حد، والثابت $C = 0$ لأن $F(0) = 0$.`,
          },
          {
            id: 'u8-p2', k: 'match', q: 'صِل كل دالة بدالة أصلية لها:',
            pairs: [[T`$\dfrac{u'}{u}$ ($u > 0$)`, T`$\ln u$`], [T`$u'e^{u}$`, T`$e^{u}$`], [T`$u'u^{n}$`, T`$\dfrac{u^{n+1}}{n+1}$`], [T`$\dfrac{u'}{2\sqrt u}$`, T`$\sqrt u$`], [T`$\dfrac{1}{x^{2}}$`, T`$-\dfrac1x$`]],
            ex: T`كل سطر هو قاعدة اشتقاق مقروءة بالعكس (الدرس ص 116).`,
          },
        ],
      },
      {
        id: 'n3', type: 'practice', icon: '📐', title: 'حساب التكامل', page: 118,
        items: [
          { ref: 'b8-11' }, { ref: 'b8-12' }, { ref: 'b8-14' },
          {
            id: 'u8-c1', k: 'mathin', noX: true, form: 'const', lhs: 'I =',
            gen: r => {
              const k = pick(r, [1, 2, 3]), a = pick(r, [-1, 1, 3]);
              return { q: T`احسب $I = \displaystyle\int_0^{${k}} (2x ${sg(a)})\,dx$.`, a: `${k * k + a * k}`, show: `${k * k + a * k}`,
                traps: [[`${2 * k + a}`, 'هذه قيمة الدالة عند الحد الأعلى، لا التكامل.']].filter(([v]) => +v !== k * k + a * k),
                chk: { integral: `2*x+(${a})`, a: '0', b: `${k}`, ans: `${k * k + a * k}` } };
            },
            step: T`$\displaystyle\int_a^{b} f(x)\,dx = F(b) - F(a)$ مع $F(x) = x^{2} + ax$.`,
            ex: T`$\left[x^{2} + ax\right]_0^{k} = k^{2} + ak$.`,
          },
        ],
      },
      {
        id: 'n4', type: 'practice', icon: '🗺️', title: 'المساحات والحجوم', page: 120,
        items: [
          { ref: 'bx8-002' }, { ref: 'bx8-003' }, { ref: 'b8-13' }, { ref: 'bx8-005' }, { ref: 'bx8-006' },
          {
            id: 'u8-a1', k: 'build', q: T`احسب مساحة الحيز بين $y = x$ و $y = x^{2}$ على $[0\,;1]$.`,
            steps: [T`على $[0\,;1]$: $x^{2} \le x$، فالمنحنى الأعلى هو $y = x$`, T`$\mathcal A = \displaystyle\int_0^{1}\left(x - x^{2}\right)dx$`, T`$= \left[\dfrac{x^{2}}{2} - \dfrac{x^{3}}{3}\right]_0^{1}$`, T`$= \dfrac16$ وحدة مساحة`],
            decoys: [[T`$\mathcal A = \displaystyle\int_0^{1}\left(x^{2} - x\right)dx = -\frac16$`, 'المساحة موجبة: نكامل الأعلى ناقص الأسفل.'], [T`$\mathcal A = \dfrac12 + \dfrac13$`, 'نطرح التكاملين لا نجمعهما.']],
            chk: { integral: 'x-x**2', a: '0', b: '1', ans: '1/6' },
            ex: T`المساحة بين منحنيين = تكامل (الأعلى − الأسفل) على المجال.`,
          },
        ],
      },
      {
        id: 'n5', type: 'trap', icon: '⚠️', title: 'فخاخ التكامل', page: 120,
        items: [
          {
            id: 'u8-t1', k: 'spot', q: T`مساحة الحيز بين منحنى $f(x) = x^{2} - 1$ ومحور الفواصل على $[-1\,;2]$:`,
            lines: [T`$\displaystyle\int_{-1}^{2}\left(x^{2} - 1\right)dx = \left[\frac{x^{3}}{3} - x\right]_{-1}^{2}$`, T`$= \dfrac23 - \dfrac23 = 0$`, T`إذن المساحة $0$`], bad: 2,
            fix: T`$f < 0$ على $]-1\,;1[$: المساحة $\displaystyle\int_{-1}^{2}|x^{2} - 1|\,dx = \frac43 + \frac43 = \frac83$.`,
            ex: T`التكامل الموقّع يطرح المساحات تحت المحور؛ المساحة الهندسية تجمعها (كتابك ص 375).`,
          },
          {
            id: 'u8-t2', k: 'spot', q: T`أصلية $f(x) = \dfrac{1}{x^{2}}$ على $]0\,;+\infty[$:`,
            lines: [T`$\dfrac{1}{x^{2}} = x^{-2}$`, T`أصليتها $\dfrac{x^{-1}}{-1} = -\dfrac1x$`, T`ومنه $\displaystyle\int_1^{2}\frac{dx}{x^{2}} = -\frac12 - 1 = -\frac32$`], bad: 2,
            fix: T`$F(2) - F(1) = -\dfrac12 - (-1) = \dfrac12$.`,
            ex: T`انتبه للإشارات في $F(b) - F(a)$؛ وتكامل دالة موجبة موجب.`,
          },
          {
            id: 'u8-t3', k: 'why', q: T`القيمة المتوسطة لـ $f$ على $[a\,;b]$ هي:`,
            o: [T`$\dfrac{1}{b - a}\displaystyle\int_a^{b} f(x)\,dx$`, [T`$\dfrac{f(a) + f(b)}{2}$`, 'هذا متوسط قيمتين فقط.'], [T`$\displaystyle\int_a^{b} f(x)\,dx$`, 'نقسم على طول المجال.'], [T`$f\left(\dfrac{a + b}{2}\right)$`, 'صحيح للدوال التآلفية فقط.']],
            ex: T`القيمة المتوسطة: ارتفاع المستطيل الذي له مساحة المنحنى نفسها على $[a\,;b]$.`,
          },
        ],
      },
      {
        id: 'n6', type: 'book', icon: '📖', title: 'كنز الكتاب', page: 369,
        items: [
          {
            id: 'u8-b1', k: 'num', book: { code: 'N08a', page: 374, title: 'تكامل بالتجزئة ومساحة' },
            q: T`افتح كتابك **ص 374**، التمرين **N08a**: احسب $I = \displaystyle\int_0^{1} x\,e^{x}\,dx$.`,
            a: 1, traps: { 0: 'لا: [x eˣ]₀¹ − ∫eˣ = e − (e − 1).' },
            chk: { integral: 'x*exp(x)', a: '0', b: '1', ans: '1' },
            ex: T`بالتجزئة: $u = x$، $v' = e^{x}$: $I = \left[xe^{x}\right]_0^{1} - \displaystyle\int_0^{1} e^{x}dx = e - (e - 1) = 1$.`,
          },
          {
            id: 'u8-b2', k: 'mathin', noX: true, form: 'const', lhs: '\\mathcal A =', book: { code: 'N08b', page: 375, title: 'المساحة ليست التكامل الموقّع' },
            q: T`في كتابك **ص 375**، التمرين **N08b**: احسب $\displaystyle\int_{-1}^{2}|x^{2} - 1|\,dx$.`,
            a: '8/3', show: '\\dfrac83', traps: [['0', 'هذا التكامل الموقّع.'], ['4/3', 'هذا جزء واحد فقط.']],
            chk: { integral: 'Abs(x**2-1)', a: '-1', b: '2', ans: '8/3' },
            ex: T`$\displaystyle\int_{-1}^{1}(1 - x^{2})dx + \int_1^{2}(x^{2} - 1)dx = \frac43 + \frac43 = \frac83$.`,
          },
        ],
      },
      {
        id: 'n7', type: 'boss', icon: '🎓', title: 'تمرين البكالوريا', page: 369,
        ctx: T`نعتبر الدالة $f(x) = 2x - x^{2}$ و $(C_f)$ منحناها.`,
        items: [
          {
            id: 'u8-z1', k: 'why', pts: 1, q: T`**1)** $(C_f)$ يقطع محور الفواصل عند:`,
            o: [T`$x = 0$ و $x = 2$`, [T`$x = 0$ و $x = -2$`, T`$x(2 - x) = 0$.`], [T`$x = 1$ فقط`, 'هذه فاصلة القمة.'], [T`$x = 2$ فقط`, 'لا تنسَ x = 0.']],
            chk: { solve: '2*x-x**2', sols: ['0', '2'] }, ex: T`$2x - x^{2} = x(2 - x) = 0 \iff x = 0$ أو $x = 2$.`,
          },
          { id: 'u8-z2', k: 'mathin', pts: 2, lhs: 'F(x) =', q: T`**2)** عيّن الدالة الأصلية $F$ لـ $f$ التي تنعدم عند $0$.`, a: 'x^2-x^3/3', show: 'x^{2}-\\dfrac{x^{3}}{3}', traps: [['2-2x', 'هذه المشتقة.'], ['x^2-x^3', 'أصلية x² هي x³/3.']], chk: { antideriv: '2*x-x**2', ans: 'x**2-x**3/3' }, ex: T`$F(x) = x^{2} - \dfrac{x^{3}}{3}$ و $F(0) = 0$.` },
          { id: 'u8-z3', k: 'mathin', pts: 3, noX: true, form: 'const', lhs: '\\mathcal A =', q: T`**3)** احسب مساحة الحيز بين $(C_f)$ ومحور الفواصل.`, a: '4/3', show: '\\dfrac43', traps: [['8/3', T`$F(2) = 4 - \frac83 = \frac43$.`], ['2', 'هذا طول المجال.']], chk: { integral: '2*x-x**2', a: '0', b: '2', ans: '4/3' }, ex: T`$f \ge 0$ على $[0\,;2]$: $\mathcal A = F(2) - F(0) = 4 - \dfrac83 = \dfrac43$.` },
          { id: 'u8-z4', k: 'mathin', pts: 2, noX: true, form: 'const', lhs: '\\mu =', q: T`**4)** القيمة المتوسطة لـ $f$ على $[0\,;2]$:`, a: '2/3', show: '\\dfrac23', traps: [['4/3', 'اقسم على طول المجال 2.']], chk: { expr: 'Rational(4,3)/2', ans: '2/3' }, ex: T`$\mu = \dfrac{1}{2}\times\dfrac43 = \dfrac23$.` },
        ],
      },
    ],
  };
  J.lib.figs(U);
})();
