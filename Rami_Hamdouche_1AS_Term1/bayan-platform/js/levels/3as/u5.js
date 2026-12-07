/* رحلة البكالوريا — الوحدة 5: الدالة اللوغاريتمية النيبيرية (الدرس ص 80 • اختبر فهمك ص 88 • البنك ص 274) */
(() => {
  const B = window.BAYAN, J = B.journey, { T, pick, frTex, fr, lin, linE } = J.lib;
  const U = J.units.u5 = {
    id: 'u5', no: 5, title: 'الدالة اللوغاريتمية', icon: 'ln', weight: 3,
    pages: { lesson: 80, qcm: 88, bank: 274 },
    tagline: 'الأسية تصف، واللوغاريتم يجيب: كم مرة؟',
    nodes: [
      {
        id: 'n1', type: 'idea', icon: '💡', title: 'اللوغاريتم يعكس الأسية', page: 80,
        items: [
          {
            id: 'u5-i1', k: 'slider',
            q: T`حرّك $a$ على منحنى $\ln$ حتى تصبح $\ln a = 1$.`,
            slider: {
              name: 'a', min: 0.3, max: 6, step: 0.01, start: 1.5, answer: 2.72,
              view: { x: [-0.5, 6.2], y: [-2.5, 2.5], label: 'منحنى اللوغاريتم ونقطة متحركة' },
              draw: a => ({ curves: [{ f: x => (x > 0 ? Math.log(x) : NaN), cls: 'c1' }], hlines: [{ y: 1 }], points: [{ x: a, y: Math.log(a) }] }),
              read: a => `$a = ${a.toFixed(2).replace('.', '{,}')}$ · $\\ln a \\approx ${Math.log(a).toFixed(3).replace('.', '{,}')}$`,
              goal: a => Math.abs(Math.log(a) - 1) < 0.01,
              trap: T`$\ln a = 1 \iff a = e^{1} = e \approx 2{,}718$.`,
              hint: 'اللوغاريتم يعكس الأسية: ln a = 1 يعني a = e¹.',
            },
            ex: T`$\ln$ هي الدالة العكسية للأسية: $\ln a = b \iff a = e^{b}$. لذلك $\ln e = 1$ و $\ln 1 = 0$ (الدرس ص 80).`,
          },
          { id: 'u5-i2', k: 'tf', q: T`من أجل $a > 0$ و $b > 0$: $\ln(a + b) = \ln a + \ln b$.`, a: false, trap: T`مثال مضاد: $a = b = 1$ يعطي $\ln 2 \ne 0$.`, ex: T`اللوغاريتم يحوّل **الجداء** إلى مجموع: $\ln(ab) = \ln a + \ln b$.` },
          
        ],
      },
      {
        id: 'n2', type: 'practice', icon: '🧮', title: 'الخواص الجبرية', page: 80,
        items: [
          { ref: 'b5-13' }, 
          {
            id: 'u5-p1', k: 'mathin', noX: true, form: 'ln', formMsg: T`جوابك صحيح عددياً، لكن المطلوب الشكل $\ln k$.`, lhs: '=',
            gen: r => {
              const a = pick(r, [2, 3, 6]), b = pick(r, [4, 5, 10]), c = pick(r, [2, 5].filter(v => (a * b) % v === 0));
              return { q: T`اكتب على الشكل $\ln k$: $\quad \ln ${a} + \ln ${b} - \ln ${c}$`, a: `ln(${a * b / c})`, show: `\\ln ${a * b / c}`,
                traps: [[`ln(${a + b - c})`, 'اللوغاريتم يحوّل الجداء إلى مجموع، لا المجموع إلى مجموع.'], [`ln(${a * b * c})`, 'الطرح يقابل القسمة.']].filter(([v]) => v !== `ln(${a * b / c})`),
                chk: { expr: `log(${a})+log(${b})-log(${c})`, ans: `log(${a * b / c})` } };
            },
            step: T`$\ln a + \ln b = \ln(ab)$ و $\ln a - \ln c = \ln\dfrac ac$.`,
            ex: T`$\ln a + \ln b - \ln c = \ln\dfrac{ab}{c}$.`,
          },
          {
            id: 'u5-p2', k: 'match', q: 'صِل كل عبارة بما يساويها ($a, b > 0$):',
            pairs: [[T`$\ln(ab)$`, T`$\ln a + \ln b$`], [T`$\ln\dfrac ab$`, T`$\ln a - \ln b$`], [T`$\ln\left(a^{n}\right)$`, T`$n\ln a$`], [T`$\ln\sqrt a$`, T`$\dfrac12\ln a$`], [T`$\ln e^{a}$`, T`$a$`]],
            ex: T`كلها تنتج من $\ln(ab) = \ln a + \ln b$ (الدرس ص 80).`,
          },
        ],
      },
      {
        id: 'n3', type: 'practice', icon: '⚖️', title: 'المعادلات والمتراجحات', page: 80,
        items: [
          { ref: 'b5-05' }, { ref: 'b5-11' }, { ref: 'b5-15' }, { ref: 'bx5-006' }, { ref: 'bx5-008' },
          {
            id: 'u5-e1', k: 'build', q: T`حل في $\R$ المعادلة $\ln(x + 3) = 2\ln(x + 1)$.`,
            steps: [T`شرط الوجود: $x + 3 > 0$ و $x + 1 > 0$، أي $x > -1$`, T`$\ln(x + 3) = \ln\left((x + 1)^{2}\right)$`, T`$x + 3 = x^{2} + 2x + 1 \iff x^{2} + x - 2 = 0$`, T`$x = 1$ أو $x = -2$؛ والشرط يترك $S = \{1\}$`],
            decoys: [[T`$S = \{1\,;-2\}$`, T`$-2$ لا يحقق $x > -1$: $\ln(-1)$ غير معرّف.`], [T`$2\ln(x+1) = \ln(2x + 2)$`, T`$2\ln u = \ln\left(u^{2}\right)$ لا $\ln(2u)$.`]],
            chk: { solve: 'log(x+3)-2*log(x+1)', sols: ['1'] },
            ex: T`المجال أولاً، ثم $\ln A = \ln B \iff A = B$ (لـ $A, B > 0$)، ثم نتحقق من انتماء الحلول للمجال.`,
          },
          {
            id: 'u5-e2', k: 'mathin', noX: true, form: 'const', lhs: 'x =',
            gen: r => {
              const a = pick(r, [2, 3, 4, -2]), b = pick(r, [-5, -3, 1, 3]);
              const [p, q] = fr(1 - b, a);
              return { q: T`حل المعادلة $\ln(${lin(a, b)}) = 0$.`, a: `(${1 - b})/(${a})`, show: frTex(1 - b, a),
                traps: [[`(${-b})/(${a})`, T`$\ln u = 0 \iff u = 1$، لا $u = 0$.`]], chk: { solve: `log(${linE(a, b)})`, sols: [`${p}/${q}`] } };
            },
            step: T`$\ln u = 0 \iff u = 1$.`,
            ex: T`$\ln(ax + b) = 0 \iff ax + b = 1$ (ويتحقق الشرط $ax + b > 0$ تلقائياً).`,
          },
        ],
      },
      {
        id: 'n4', type: 'practice', icon: '📈', title: 'الدراسة والنهايات', page: 81,
        items: [
          { ref: 'b5-07' }, { ref: 'bx5-002' }, { ref: 'bx5-003' }, { ref: 'bx5-005' },
          {
            id: 'u5-d1', k: 'mathin', lhs: "f'(x) =",
            gen: r => {
              const a = pick(r, [2, 3, 5]), b = pick(r, [-1, 1, 4]);
              return { q: T`$f(x) = \ln(${lin(a, b)})$. احسب $f'(x)$.`, a: `${a}/(${linE(a, b)})`, show: `\\dfrac{${a}}{${lin(a, b)}}`,
                traps: [[`1/(${linE(a, b)})`, T`$(\ln u)' = \dfrac{u'}{u}$: نسيتَ $u' = ${a}$.`]], chk: { deriv: `log(${linE(a, b)})`, ans: `${a}/(${linE(a, b)})` } };
            },
            step: T`$(\ln u)' = \dfrac{u'}{u}$.`,
            ex: T`$(\ln u)' = \dfrac{u'}{u}$ مع $u = ax + b$.`,
          },
          {
            id: 'u5-d2', k: 'vartable', q: T`أكمل جدول تغيرات $f(x) = x - \ln x$ على $]0\,;+\infty[$ علماً أن $f'(x) = \dfrac{x - 1}{x}$.`,
            vt: { xs: ['0', '1', '+\\infty'], zeros: [null, '0', null], signs: ['-', '+'], arrows: ['d', 'u'], vals: ['+\\infty', '1', '+\\infty'],
              blanks: { signs: [0, 1], arrows: [0, 1], vals: [0, 1, 2] }, choices: ['0', '1', 'e', '-\\infty', '+\\infty'], why: T`$x > 0$، فإشارة $f'$ إشارة $x - 1$.` },
            chk: { vt: 'x-log(x)', xs: ['0', '1', 'oo'], vals: ['oo', '1', 'oo'], signs: ['-', '+'] },
            ex: T`$\lim\limits_{x\to0^{+}}(x - \ln x) = +\infty$، $f(1) = 1$، و $x - \ln x = x\left(1 - \dfrac{\ln x}{x}\right) \to +\infty$.`,
          },
        ],
      },
      {
        id: 'n5', type: 'trap', icon: '⚠️', title: 'فخاخ اللوغاريتم', page: 80,
        items: [
          {
            id: 'u5-t1', k: 'spot', q: T`حل $\ln(x - 1) + \ln(x + 1) = \ln 3$:`,
            lines: [T`$\ln\left((x-1)(x+1)\right) = \ln 3$`, T`$x^{2} - 1 = 3$`, T`$x = 2$ أو $x = -2$، إذن $S = \{-2\,;2\}$`], bad: 2,
            fix: T`المجال $x > 1$ (الشرطان معاً): الحل $-2$ مرفوض، و $S = \{2\}$.`,
            ex: T`الشرط $x^2 - 1 > 0$ أوسع من مجال المعادلة الأصلية؛ ابدأ دائماً بشروط الوجود (كتابك ص 276).`,
          },
          {
            id: 'u5-t2', k: 'spot', q: T`حل المتراجحة $\ln(x) < \ln(4)$:`,
            lines: [T`$\ln$ متزايدة تماماً على $]0\,;+\infty[$`, T`إذن $x < 4$`, T`$S = \,]-\infty\,;4[$`], bad: 2,
            fix: T`لا ننسى المجال $x > 0$: $S = \,]0\,;4[$.`,
            ex: T`الحلول يجب أن تنتمي إلى مجموعة التعريف.`,
          },
          {
            id: 'u5-t3', k: 'why', q: T`لماذا $\ln x \le x - 1$ من أجل كل $x > 0$؟`,
            o: [T`$g(x) = x - 1 - \ln x$ تقبل قيمة حدية صغرى $g(1) = 0$`, [T`لأن $\ln$ متزايدة`, 'الرتابة وحدها لا تقارن دالتين.'], [T`لأن $\ln 1 = 0$`, 'التحقق عند نقطة لا يكفي.'], [T`لأن $\ln x < x$`, 'هذه متباينة أضعف، ولا تعطي x − 1.']],
            ex: T`$g'(x) = 1 - \dfrac1x = \dfrac{x - 1}{x}$: $g$ تتناقص ثم تتزايد، وأصغر قيمة $g(1) = 0$. هندسياً: منحنى $\ln$ تحت مماسه $y = x - 1$.`,
          },
        ],
      },
      {
        id: 'n6', type: 'book', icon: '📖', title: 'كنز الكتاب', page: 274,
        items: [
          {
            id: 'u5-b1', k: 'num', book: { code: 'N05a', page: 276, title: 'لوغاريتم: المجال قبل التجميع' },
            q: T`افتح كتابك **ص 276**، التمرين **N05a**: حل $\ln(x - 1) + \ln(x + 1) = \ln 3$. أدخل الحل.`,
            a: 2, traps: { '-2': T`$-2$ خارج المجال $x > 1$.` },
            chk: { solve: 'log(x-1)+log(x+1)-log(3)', sols: ['2'], ans: '2' },
            ex: T`المجال $x > 1$، ثم $x^{2} - 1 = 3$ أي $x = 2$. الحل في كتابك ص 276.`,
          },
          {
            id: 'u5-b2', k: 'mathin', noX: true, form: 'const', lhs: 'f(e) =', book: { code: 'N05b', page: 284, title: 'أقصى قيمة لدالة لوغاريتمية' },
            q: T`في كتابك **ص 284**، التمرين **N05b**: $f(x) = \dfrac{\ln x}{x}$. أدخل قيمتها العظمى.`,
            a: '1/e', show: '\\dfrac1e', traps: [['e', T`القيمة العظمى تُبلغ **عند** $e$، وقيمتها $f(e) = \dfrac1e$.`], ['1', T`$f(e) = \dfrac{\ln e}{e} = \dfrac1e$.`]],
            chk: { expr: 'log(E)/E', ans: 'exp(-1)' },
            step: T`$f'(x) = \dfrac{1 - \ln x}{x^{2}}$ تنعدم عند $x = e$.`,
            ex: T`$f$ متزايدة على $]0\,;e]$ ومتناقصة بعدها، فالقيمة العظمى $f(e) = \dfrac1e$.`,
          },
        ],
      },
      {
        id: 'n7', type: 'boss', icon: '🎓', title: 'تمرين البكالوريا', page: 274,
        ctx: T`نعتبر الدالة $f$ المعرّفة على $]0\,;+\infty[$ بـ $f(x) = x - 1 - \ln x$.`,
        items: [
          { id: 'u5-z1', k: 'mathin', pts: 2, lhs: "f'(x) =", q: T`**1)** احسب $f'(x)$.`, a: '1-1/x', show: '1-\\dfrac1x', traps: [['1-ln(x)', T`مشتقة $\ln x$ هي $\dfrac1x$.`], ['-1/x', 'مشتقة x هي 1.']], chk: { deriv: 'x-1-log(x)', ans: '1-1/x' }, ex: T`$f'(x) = 1 - \dfrac1x = \dfrac{x - 1}{x}$.` },
          {
            id: 'u5-z2', k: 'vartable', pts: 3, q: T`**2)** أكمل جدول تغيرات $f$.`,
            vt: { xs: ['0', '1', '+\\infty'], zeros: [null, '0', null], signs: ['-', '+'], arrows: ['d', 'u'], vals: ['+\\infty', '0', '+\\infty'],
              blanks: { signs: [0, 1], arrows: [0, 1], vals: [0, 1, 2] }, choices: ['-1', '0', '1', '-\\infty', '+\\infty'], why: T`إشارة $f'$ إشارة $x - 1$.` },
            chk: { vt: 'x-1-log(x)', xs: ['0', '1', 'oo'], vals: ['oo', '0', 'oo'], signs: ['-', '+'] },
            ex: T`$f(1) = 0$. عند $0^{+}$: $-\ln x \to +\infty$. عند $+\infty$: $x\left(1 - \frac1x - \frac{\ln x}{x}\right) \to +\infty$.`,
          },
          {
            id: 'u5-z3', k: 'why', pts: 2, q: T`**3)** نستنتج من الجدول أن، من أجل كل $x > 0$:`,
            o: [T`$\ln x \le x - 1$`, [T`$\ln x \ge x - 1$`, T`$f(x) \ge 0$ تعني $x - 1 - \ln x \ge 0$.`], [T`$\ln x \le x$ فقط`, 'هذه أضعف مما يعطيه الجدول.'], [T`$\ln x = x - 1$`, 'المساواة عند x = 1 فقط.']],
            ex: T`القيمة الصغرى لـ $f$ هي $0$، إذن $f(x) \ge 0$، أي $\ln x \le x - 1$، والمساواة عند $x = 1$ فقط.`,
          },
          {
            id: 'u5-z4', k: 'mathin', pts: 1, lhs: 'y =', q: T`**4)** معادلة مماس منحنى $\ln$ عند النقطة ذات الفاصلة $1$:`, a: 'x-1', show: 'x-1',
            traps: [['x', T`$\ln 1 = 0$: $y = 1\cdot(x - 1) + 0$.`]], chk: { tangent: 'log(x)', at: '1', ans: 'x-1' },
            ex: T`$\ln'(1) = 1$ و $\ln 1 = 0$: $y = x - 1$. فالسؤال 3 يقول إن منحنى $\ln$ تحت مماسه هذا.`,
          },
        ],
      },
    ],
  };
  J.lib.figs(U);
})();
