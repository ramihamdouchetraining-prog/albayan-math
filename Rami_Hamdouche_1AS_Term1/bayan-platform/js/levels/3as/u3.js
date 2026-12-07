/* رحلة البكالوريا — الوحدة 3: الجذر النوني والقوى ذات الأس الناطق (الدرس ص 60 • اختبر فهمك ص 65 • البنك ص 236) */
(() => {
  const B = window.BAYAN, J = B.journey, { T, pick } = J.lib;
  const U = J.units.u3 = {
    id: 'u3', no: 3, title: 'الجذر النوني والقوى', icon: '√', weight: 1,
    pages: { lesson: 60, qcm: 65, bank: 236 },
    tagline: 'من الجذر التربيعي إلى كل الجذور',
    nodes: [
      {
        id: 'n1', type: 'idea', icon: '💡', title: 'الجذر النوني على المنحنى', page: 60,
        items: [
          {
            id: 'u3-i1', k: 'slider',
            q: T`المستقيم $y = a$ يقطع منحنى $x \mapsto x^{3}$ في نقطة فاصلتها $\sqrt[3]{a}$. حرّك $a$ حتى تصبح هذه الفاصلة $2$.`,
            slider: {
              name: 'a', min: 0, max: 12, step: 0.1, start: 3, answer: 8,
              view: { x: [-0.5, 2.6], y: [-1, 13], label: 'منحنى x أس 3 ومستقيم أفقي' },
              draw: a => ({ curves: [{ f: x => x ** 3, cls: 'c1' }], hlines: [{ y: a }], points: [{ x: Math.cbrt(a), y: a }] }),
              read: a => `$a = ${a.toFixed(1).replace('.', '{,}')}$ · $\\sqrt[3]{a} \\approx ${Math.cbrt(a).toFixed(3).replace('.', '{,}')}$`,
              goal: a => Math.abs(a - 8) < 0.05,
              trap: T`$\sqrt[3]{a} = 2 \iff a = 2^{3} = 8$.`,
              hint: 'ما العدد الذي مكعّبه 8؟',
            },
            ex: T`$\sqrt[n]{a}$ ($a \ge 0$) هو العدد الموجب الوحيد $b$ الذي يحقق $b^{n} = a$ (الدرس ص 60).`,
          },
          { id: 'u3-i2', k: 'tf', q: T`من أجل $a \ge 0$ و $n \ge 2$: $\left(\sqrt[n]{a}\right)^{n} = a$.`, a: true, trap: 'هذا تعريف الجذر النوني.', ex: T`بالتعريف $b = \sqrt[n]{a}$ هو العدد غير السالب الذي $b^{n} = a$.` },
          { ref: 'b3-10' },
        ],
      },
      {
        id: 'n2', type: 'practice', icon: '🧮', title: 'الخواص والكتابة الأسية', page: 61,
        items: [
          { ref: 'b3-03' }, 
          {
            id: 'u3-p1', k: 'mathin', noX: true, form: 'const', lhs: '=',
            gen: r => {
              const b = pick(r, [2, 3, 5]), q = pick(r, [2, 3]), p = pick(r, [1, 2, 3].filter(v => v !== q)), base = b ** q;
              return { q: T`احسب $${base}^{\frac{${p}}{${q}}}$.`, a: `${b ** p}`, show: `${b ** p}`,
                traps: [[`${base * p / q}`, T`$a^{\frac pq}$ ليست $a\times\frac pq$: هي $\left(\sqrt[q]{a}\right)^{p}$.`], [`${base ** p}`, 'نسيتَ الجذر: المقام q يعني جذراً من الرتبة q.']].filter(([v]) => +v !== b ** p),
                chk: { expr: `Rational(${base})**Rational(${p},${q})`, ans: `${b ** p}` } };
            },
            step: T`$a^{\frac pq} = \left(\sqrt[q]{a}\right)^{p}$: ابدأ بالجذر.`,
            ex: T`$\left(b^{q}\right)^{\frac pq} = b^{p}$.`,
          },
        ],
      },
      {
        id: 'n3', type: 'practice', icon: '⚖️', title: 'معادلات القوى', page: 62,
        items: [
          { ref: 'b3-05' }, { ref: 'bx3-003' }, 
          {
            id: 'u3-e1', k: 'build', q: T`حل في $\R$ المعادلة $x^{4} = 81$.`,
            steps: [T`$x^{4} - 81 = 0 \iff (x^{2} - 9)(x^{2} + 9) = 0$`, T`$x^{2} + 9 > 0$، إذن $x^{2} = 9$`, T`$S = \{-3\,;3\}$`],
            decoys: [[T`$x = \sqrt[4]{81}$ فقط، أي $S = \{3\}$`, T`القوة الزوجية تقبل حلين متعاكسين: $(-3)^{4} = 81$ أيضاً.`], [T`$x^{2} = -9$ تعطي $x = \pm 3$`, T`$x^{2} = -9$ لا حل لها في $\R$.`]],
            chk: { solve: 'x**4-81', sols: ['-3', '3'] },
            ex: T`$n$ زوجي و $a > 0$: $x^{n} = a$ تقبل حلين $\pm\sqrt[n]{a}$ (الدرس ص 62).`,
          },
          {
            id: 'u3-e2', k: 'mathin', noX: true, form: 'const', lhs: 'x =',
            gen: r => {
              const k = pick(r, [2, 3, 4, 5]);
              return { q: T`حل في $\R$ المعادلة $x^{3} = ${k ** 3}$.`, a: `${k}`, show: `${k}`, traps: [[`${k ** 3 / 3}`, 'الجذر التكعيبي لا يقسم على 3.']], chk: { solve: `x**3-${k ** 3}`, sols: [`${k}`] } };
            },
            ex: T`$n$ فردي: $x^{n} = a$ حل وحيد $\sqrt[n]{a}$.`,
          },
        ],
      },
      {
        id: 'n4', type: 'practice', icon: '📈', title: 'الدالة جذر نوني', page: 63,
        items: [
          { ref: 'b3-07' }, { ref: 'bx3-004' }, { ref: 'bx3-005' }, { ref: 'b3-08' }, { ref: 'bx3-001' },
          {
            id: 'u3-d1', k: 'mathin', lhs: "f'(x) =", q: T`$f(x) = \sqrt[3]{x} = x^{\frac13}$ على $]0\,;+\infty[$. احسب $f'(x)$ (اكتبه بالأسس).`,
            a: '1/(3x^(2/3))', show: '\\dfrac{1}{3x^{\\frac23}}', traps: [['1/(3x^(1/3))', T`$\left(x^{\alpha}\right)' = \alpha x^{\alpha - 1}$ و $\frac13 - 1 = -\frac23$.`], ['3x^(2/3)', 'المعامل 1/3 لا 3.']],
            chk: { deriv: 'x**(Rational(1,3))', ans: '1/(3*x**(Rational(2,3)))' },
            step: T`$\left(x^{\alpha}\right)' = \alpha x^{\alpha - 1}$ مع $\alpha = \frac13$.`,
            ex: T`$f'(x) = \frac13 x^{-\frac23} = \dfrac{1}{3x^{\frac23}} = \dfrac{1}{3\sqrt[3]{x^{2}}}$.`,
          },
        ],
      },
      {
        id: 'n5', type: 'trap', icon: '⚠️', title: 'فخاخ الجذور', page: 61,
        items: [
          {
            id: 'u3-t1', k: 'spot', q: T`تبسيط $\sqrt{(x - 5)^{2}}$:`,
            lines: [T`$\sqrt{(x-5)^{2}} = x - 5$`, T`عند $x = 2$: $\sqrt{9} = 3$`], bad: 0,
            fix: T`$\sqrt{u^{2}} = |u|$: $\sqrt{(x-5)^{2}} = |x - 5|$. عند $x = 2$: $|{-3}| = 3$، لا $-3$.`,
            ex: T`الجذر الزوجي غير سالب دائماً: $\sqrt[n]{u^{n}} = |u|$ إذا كان $n$ زوجياً.`,
          },
          {
            id: 'u3-t2', k: 'spot', q: T`حل $\sqrt[4]{x - 1} = 2$:`,
            lines: [T`مجموعة التعريف: $x \ge 1$`, T`نرفع إلى القوة 4: $x - 1 = 8$`, T`$x = 9$`], bad: 1,
            fix: T`$2^{4} = 16$ لا $8$: $x - 1 = 16$، أي $x = 17$.`,
            ex: T`الرفع إلى القوة 4 يرفع الطرف الأيمن أيضاً: $2^{4} = 16$.`,
          },
          {
            id: 'u3-t3', k: 'why', q: T`لمقارنة $\sqrt[3]{3}$ و $\sqrt{2}$ نرفع العددين إلى القوة:`,
            o: ['6، لأنها المضاعف المشترك الأصغر لـ 3 و 2، والرفع إلى قوة يحفظ الترتيب بين الموجبات', ['5', T`$\left(\sqrt[3]{3}\right)^{5}$ ليس عدداً صحيحاً.`], ['2 فقط', T`$\left(\sqrt[3]{3}\right)^{2}$ يبقى بجذر.`], ['لا يمكن المقارنة دون آلة حاسبة', T`$\left(\sqrt[3]{3}\right)^{6} = 9 > 8 = \left(\sqrt2\right)^{6}$.`]],
            ex: T`$\left(\sqrt[3]{3}\right)^{6} = 3^{2} = 9$ و $\left(\sqrt{2}\right)^{6} = 2^{3} = 8$، إذن $\sqrt[3]{3} > \sqrt2$.`,
          },
        ],
      },
      {
        id: 'n6', type: 'book', icon: '📖', title: 'كنز الكتاب', page: 236,
        items: [
          {
            id: 'u3-b1', k: 'num', book: { code: 'N03a', page: 236, title: 'جذر نوني وحدود المجال' },
            q: T`افتح كتابك **ص 236**، التمرين **N03a**: حل $\sqrt[4]{x - 1} = 2$. أدخل الحل.`,
            a: 17, traps: { 9: T`$2^{4} = 16$ لا $8$.`, 5: T`نرفع إلى القوة 4 لا نضرب في 4.` },
            chk: { solve: '(x-1)**Rational(1,4)-2', sols: ['17'], ans: '17' },
            ex: T`$x \ge 1$، ثم $x - 1 = 2^{4} = 16$، أي $x = 17$.`,
          },
          {
            id: 'u3-b2', k: 'mathin', noX: true, form: 'const', lhs: '\\lim =', book: { code: 'N03b', page: 237, title: 'نهاية جذر تكعيبي دون اشتقاق' },
            q: T`في كتابك **ص 237**، التمرين **N03b**: احسب $\displaystyle\lim_{x\to1}\frac{\sqrt[3]{x} - 1}{x - 1}$.`,
            a: '1/3', show: '\\dfrac13', traps: [['1/2', T`هذه نتيجة الجذر التربيعي؛ مع التكعيبي نستعمل $a^{3} - b^{3}$.`], ['0', T`$\frac00$ حالة عدم تعيين.`]],
            chk: { limit: '(x**Rational(1,3)-1)/(x-1)', at: '1', ans: '1/3' },
            step: T`ضع $t = \sqrt[3]{x}$: $x - 1 = t^{3} - 1 = (t-1)(t^{2} + t + 1)$.`,
            ex: T`$\dfrac{t - 1}{t^{3} - 1} = \dfrac{1}{t^{2} + t + 1} \to \dfrac13$.`,
          },
        ],
      },
      {
        id: 'n7', type: 'boss', icon: '🎓', title: 'تمرين البكالوريا', page: 236,
        ctx: T`نعتبر العدد $A = \sqrt[3]{54}$ والدالة $g(x) = \sqrt[3]{x}$ على $]0\,;+\infty[$.`,
        items: [
          {
            id: 'u3-z1', k: 'why', pts: 2, q: T`**1)** $A$ يُكتب على الشكل:`,
            o: [T`$3\sqrt[3]{2}$`, [T`$2\sqrt[3]{3}$`, T`$54 = 27 \times 2$ لا $8 \times \dots$`], [T`$18$`, T`$54 / 3 = 18$: الجذر ليس قسمة.`], [T`$9\sqrt[3]{2}$`, T`$\sqrt[3]{27} = 3$ لا $9$.`]],
            chk: { expr: 'Rational(54)**Rational(1,3)', ans: '3*2**Rational(1,3)' },
            ex: T`$54 = 27 \times 2$، و $\sqrt[3]{27} = 3$: $A = 3\sqrt[3]{2}$.`,
          },
          {
            id: 'u3-z2', k: 'why', pts: 2, q: T`**2)** مقارنة $A$ بالعدد $4$:`,
            o: [T`$A < 4$ لأن $54 < 64 = 4^{3}$`, [T`$A > 4$ لأن $54 > 4$`, 'نقارن المكعبات: 4³ = 64.'], [T`$A = 4$`, T`$4^{3} = 64 \ne 54$.`], ['لا يمكن المقارنة', 'الدالة جذر تكعيبي متزايدة تماماً: نقارن المكعبات.']],
            ex: T`$x \mapsto \sqrt[3]{x}$ متزايدة تماماً و $54 < 64$، إذن $\sqrt[3]{54} < \sqrt[3]{64} = 4$.`,
          },
          {
            id: 'u3-z3', k: 'mathin', pts: 2, noX: true, form: 'const', lhs: "g'(8) =", q: T`**3)** احسب $g'(8)$.`, a: '1/12', show: '\\dfrac{1}{12}',
            traps: [['1/24', T`$8^{\frac23} = 4$ لا $8$.`], ['1/3', T`$g'(x) = \dfrac{1}{3x^{\frac23}}$: عوّض $x = 8$.`]],
            chk: { expr: '1/(3*8**Rational(2,3))', ans: '1/12' },
            ex: T`$g'(x) = \dfrac{1}{3x^{\frac23}}$ و $8^{\frac23} = \left(\sqrt[3]{8}\right)^{2} = 4$، إذن $g'(8) = \dfrac{1}{12}$.`,
          },
          {
            id: 'u3-z4', k: 'mathin', pts: 2, lhs: 'y =', q: T`**4)** معادلة المماس لمنحنى $g$ عند النقطة ذات الفاصلة $8$:`, a: 'x/12+4/3', show: '\\dfrac{x}{12}+\\dfrac43',
            traps: [['x/12+2', T`انشر: $\dfrac{1}{12}(x - 8) + 2 = \dfrac{x}{12} - \dfrac{8}{12} + 2$.`], ['x/12', 'لا تنسَ f(8) = 2.']],
            chk: { tangent: 'x**Rational(1,3)', at: '8', ans: 'x/12+Rational(4,3)' },
            ex: T`$y = \dfrac{1}{12}(x - 8) + 2 = \dfrac{x}{12} + \dfrac43$.`,
          },
        ],
      },
    ],
  };
  J.lib.figs(U);
})();
