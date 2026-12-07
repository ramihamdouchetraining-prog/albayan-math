/* رحلة البكالوريا — الوحدة 9: الأعداد المركبة (الدرس ص 128 • اختبر فهمك ص 146 • البنك ص 396) */
(() => {
  const B = window.BAYAN, J = B.journey, { T, pick } = J.lib;
  const U = J.units.u9 = {
    id: 'u9', no: 9, title: 'الأعداد المركبة', icon: 'ℂ', weight: 3,
    pages: { lesson: 128, qcm: 146, bank: 396 },
    tagline: 'الضرب في عدد مركب: تكبير ودوران',
    nodes: [
      {
        id: 'n1', type: 'idea', icon: '💡', title: 'الضرب دوران', page: 131,
        items: [
          {
            id: 'u9-i1', k: 'slider',
            q: T`النقطة $M$ لاحقتها $2e^{i\theta}$. حرّك $\theta$ حتى تصل $M$ إلى النقطة ذات اللاحقة $2i$.`,
            slider: {
              name: '\\theta', min: 0, max: 3.15, step: 0.01, start: 0.3, answer: 1.57,
              view: { x: [-2.6, 2.6], y: [-2.6, 2.6], equal: true, label: 'دائرة نصف قطرها 2 ونقطة تدور' },
              draw: t => ({ circles: [{ cx: 0, cy: 0, r: 2 }], lines: [], points: [{ x: 2, y: 0 }, { x: 0, y: 2, cls: 'goal' }, { x: 2 * Math.cos(t), y: 2 * Math.sin(t) }] }),
              read: t => `$\\theta \\approx ${t.toFixed(2).replace('.', '{,}')}$ · $M\\left(${(2 * Math.cos(t)).toFixed(2).replace('.', '{,}')}\\,;\\,${(2 * Math.sin(t)).toFixed(2).replace('.', '{,}')}\\right)$`,
              goal: t => Math.abs(t - Math.PI / 2) < 0.02,
              trap: T`$2e^{i\frac{\pi}{2}} = 2i$: الزاوية $\dfrac{\pi}{2} \approx 1{,}57$ (ربع دورة).`,
              hint: 'ربع دورة = π/2 ≈ 1,57.',
            },
            ex: T`$e^{i\theta} = \cos\theta + i\sin\theta$. الضرب في $e^{i\theta}$ دوران بزاوية $\theta$ حول المبدأ، والضرب في $i = e^{i\frac\pi2}$ ربع دورة (الدرس ص 131).`,
          },
          { id: 'u9-i2', k: 'tf', q: T`من أجل كل عددين مركبين: $|z_{1}z_{2}| = |z_{1}|\times|z_{2}|$.`, a: true, trap: 'الطويلة تحفظ الجداء.', ex: T`وكذلك $\arg(z_{1}z_{2}) = \arg z_{1} + \arg z_{2}$ (بترديد $2\pi$). أما المجموع فلا: $|z_{1} + z_{2}| \le |z_{1}| + |z_{2}|$.` },
          
        ],
      },
      {
        id: 'n2', type: 'practice', icon: '🧮', title: 'الشكل الجبري', page: 128,
        items: [
          { ref: 'b9-04' }, 
          {
            id: 'u9-p1', k: 'num',
            gen: r => {
              const [a, b, m] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), s1 = pick(r, [1, -1]), s2 = pick(r, [1, -1]);
              return { q: T`احسب طويلة العدد $z = ${s1 * a} ${s2 < 0 ? '-' : '+'} ${b}i$.`, a: m, traps: { [a + b]: T`$|a + ib| = \sqrt{a^{2} + b^{2}}$ لا $a + b$.`, [a * a + b * b]: 'لا تنسَ الجذر.' },
                chk: { expr: `Abs(${s1 * a}+(${s2 * b})*I)`, ans: `${m}` } };
            },
            ex: T`$|a + ib| = \sqrt{a^{2} + b^{2}}$.`,
          },
          {
            id: 'u9-p2', k: 'num',
            gen: r => {
              const a = pick(r, [1, 2, 3]), b = pick(r, [1, 2, 4]), c = pick(r, [-1, 2, 3]), d = pick(r, [1, -2, 5]);
              return { q: T`$z = (${a} + ${b}i)(${c} ${d < 0 ? '-' : '+'} ${Math.abs(d)}i)$. أدخل الجزء **الحقيقي** لـ $z$.`, a: a * c - b * d, traps: { [a * c + b * d]: T`$i^{2} = -1$: الحد $bi\times di = -bd$.`, [a * c]: 'لا تنسَ الحد bi × di.' },
                chk: { expr: `re((${a}+${b}*I)*(${c}+(${d})*I))`, ans: `${a * c - b * d}` } };
            },
            ex: T`$(a + bi)(c + di) = (ac - bd) + (ad + bc)i$ لأن $i^{2} = -1$.`,
          },
        ],
      },
      {
        id: 'n3', type: 'practice', icon: '🧭', title: 'الطويلة والعمدة والأشكال', page: 130,
        items: [
          { ref: 'b9-07' }, { ref: 'b9-09' }, { ref: 'bx9-003' }, { ref: 'bx9-004' }, { ref: 'bx9-009' },
          {
            id: 'u9-f1', k: 'match', q: 'صِل كل عدد بشكله الأسي:',
            pairs: [[T`$2i$`, T`$2e^{i\frac{\pi}{2}}$`], [T`$-3$`, T`$3e^{i\pi}$`], [T`$1 + i$`, T`$\sqrt2\,e^{i\frac{\pi}{4}}$`], [T`$1 - i\sqrt3$`, T`$2e^{-i\frac{\pi}{3}}$`]],
            ex: T`الطويلة أولاً، ثم العمدة من $\cos\theta = \frac ar$ و $\sin\theta = \frac br$ (الدرس ص 131).`,
          },
          {
            id: 'u9-f2', k: 'mathin', noX: true, form: 'const', lhs: '\\arg z =', q: T`عيّن عمدة للعدد $z = -1 + i$ (بالراديان).`, a: '3pi/4', show: '\\dfrac{3\\pi}{4}',
            traps: [['-pi/4', T`$\tan\theta = -1$ لكن الجزء الحقيقي سالب: الربع الثاني.`], ['pi/4', 'هذه عمدة 1 + i.']],
            chk: { expr: 'arg(-1+I)', ans: '3*pi/4' },
            step: T`$|z| = \sqrt2$، $\cos\theta = -\frac{1}{\sqrt2}$ و $\sin\theta = \frac{1}{\sqrt2}$.`,
            ex: T`$\cos\theta < 0$ و $\sin\theta > 0$: الربع الثاني، $\theta = \dfrac{3\pi}{4}$.`,
          },
        ],
      },
      {
        id: 'n4', type: 'practice', icon: '📍', title: 'المعادلات والهندسة والتحويلات', page: 132,
        items: [
          { ref: 'b9-11' }, { ref: 'bx9-005' }, { ref: 'b9-13' }, { ref: 'b9-14' }, { ref: 'b9-15' }, { ref: 'bx9-002' }, { ref: 'bx9-006' }, { ref: 'b9-18' }, { ref: 'bx9-007' }, { ref: 'bx9-010' }, { ref: 'bx9-011' }, { ref: 'bx9-012' },
          {
            id: 'u9-g1', k: 'build', q: T`حل في $\mathbb{C}$ المعادلة $z^{2} - 4z + 13 = 0$.`,
            steps: [T`$\Delta = 16 - 52 = -36$`, T`$\Delta = (6i)^{2}$`, T`$z = \dfrac{4 \pm 6i}{2}$`, T`$S = \{2 - 3i\,;2 + 3i\}$`],
            decoys: [[T`$\Delta < 0$، إذن لا حلول`, T`لا حلول **حقيقية**؛ في $\mathbb{C}$ حلان مترافقان.`], [T`$\sqrt{\Delta} = 6$`, T`$\sqrt{-36}$ ليس $6$: نكتب $\Delta = (6i)^{2}$.`]],
            chk: { expr: '(2+3*I)**2-4*(2+3*I)+13', ans: '0' },
            ex: T`$\Delta < 0$: الحلان $\dfrac{-b \pm i\sqrt{-\Delta}}{2a}$ مترافقان.`,
          },
        ],
      },
      {
        id: 'n5', type: 'trap', icon: '⚠️', title: 'فخاخ المركبة', page: 130,
        items: [
          {
            id: 'u9-t1', k: 'spot', q: T`عمدة $z = -\sqrt3 - i$:`,
            lines: [T`$|z| = \sqrt{3 + 1} = 2$`, T`$\cos\theta = -\dfrac{\sqrt3}{2}$ و $\sin\theta = -\dfrac12$`, T`إذن $\theta = \dfrac{\pi}{6}$`], bad: 2,
            fix: T`الجيب وجيب التمام سالبان: الربع الثالث، $\theta = -\dfrac{5\pi}{6}$ (أو $\dfrac{7\pi}{6}$).`,
            ex: T`حدّد الربع من إشارتي الجزأين قبل اختيار الزاوية.`,
          },
          {
            id: 'u9-t2', k: 'spot', q: T`التحويل $z' = iz + 1 - i$:`,
            lines: [T`معامل $z$ هو $i = e^{i\frac{\pi}{2}}$: دوران زاويته $\dfrac{\pi}{2}$`, T`مركزه النقطة ذات اللاحقة $1 - i$`], bad: 1,
            fix: T`المركز هو النقطة الصامدة: $\omega = i\omega + 1 - i \iff \omega = 1$.`,
            ex: T`الحد الثابت ليس المركز؛ نحل $\omega = a\omega + b$ (كتابك ص 404).`,
          },
          {
            id: 'u9-t3', k: 'why', q: T`لماذا للمعادلة $z^{2} + 4 = 0$ حلان في $\mathbb{C}$ ولا حل في $\R$؟`,
            o: [T`$z^{2} = -4 = (2i)^{2}$، و $i^{2} = -1$ غير ممكن لعدد حقيقي`, [T`لأن $-4 < 0$`, 'هذا يفسر غياب الحلول الحقيقية فقط.'], [T`لأن $z = \pm 2$`, T`$(\pm 2)^{2} = 4 \ne -4$.`], ['لأن كل معادلة من الدرجة 2 لها حلان حقيقيان', 'خطأ.']],
            ex: T`$z^{2} + 4 = (z - 2i)(z + 2i)$: الحلان $\pm 2i$.`,
          },
        ],
      },
      {
        id: 'n6', type: 'book', icon: '📖', title: 'كنز الكتاب', page: 396,
        items: [
          {
            id: 'u9-b1', k: 'num', book: { code: 'N09a', page: 397, title: 'معادلة مركبة وشكل مثلثي' },
            q: T`افتح كتابك **ص 397**، التمرين **N09a**: حلّا $z^{2} - 2z + 4 = 0$. احسب $z^{3}$ لأحدهما.`,
            a: -8, traps: { 8: T`$z = 2e^{\pm i\frac\pi3}$ و $z^{3} = 8e^{\pm i\pi} = -8$.`, 2: 'هذه الطويلة.' },
            chk: { expr: '(1+I*sqrt(3))**3', ans: '-8' },
            ex: T`$z = 1 \pm i\sqrt3 = 2e^{\pm i\frac\pi3}$، إذن $z^{3} = 8e^{\pm i\pi} = -8$. أو من المعادلة: $z^{3} = 2z^{2} - 4z = -8$.`,
          },
          {
            id: 'u9-b2', k: 'num', book: { code: 'N09b', page: 404, title: 'دوران أم انسحاب؟' },
            q: T`في كتابك **ص 404**، التمرين **N09b**: $z' = iz + 1 - i$. صورة النقطة ذات اللاحقة $2$ لاحقتها $a + bi$. أدخل $b$.`,
            a: 1, traps: { '-1': T`$z' = 2i + 1 - i = 1 + i$.`, 2: 'احسب كاملاً.' },
            chk: { expr: 'im(I*2+1-I)', ans: '1' },
            ex: T`$z' = i\times 2 + 1 - i = 1 + i$: الجزء التخيلي $1$.`,
          },
        ],
      },
      {
        id: 'n7', type: 'boss', icon: '🎓', title: 'تمرين البكالوريا', page: 396,
        ctx: T`نعتبر في $\mathbb{C}$ المعادلة $(E): z^{2} - 2z + 2 = 0$.`,
        items: [
          {
            id: 'u9-z1', k: 'why', pts: 2, q: T`**1)** حلول $(E)$:`,
            o: [T`$1 + i$ و $1 - i$`, [T`$-1 + i$ و $-1 - i$`, T`مجموع الحلين $2$ لا $-2$.`], [T`$2 + i$ و $2 - i$`, T`$\Delta = 4 - 8 = -4$: $z = \frac{2 \pm 2i}{2}$.`], ['لا حلول', 'في ℂ حلان.']],
            chk: { expr: '(1+I)**2-2*(1+I)+2', ans: '0' }, ex: T`$\Delta = -4 = (2i)^{2}$: $z = 1 \pm i$.`,
          },
          { id: 'u9-z2', k: 'mathin', pts: 2, noX: true, form: 'const', lhs: '|1+i| =', q: T`**2)** احسب طويلة $1 + i$.`, a: 'sqrt(2)', show: '\\sqrt2', traps: [['2', 'لا تنسَ الجذر: √(1² + 1²).']], chk: { expr: 'Abs(1+I)', ans: 'sqrt(2)' }, ex: T`$|1 + i| = \sqrt{1 + 1} = \sqrt2$.` },
          { id: 'u9-z3', k: 'mathin', pts: 2, noX: true, form: 'const', lhs: '\\arg(1+i) =', q: T`**3)** عيّن عمدة لـ $1 + i$.`, a: 'pi/4', show: '\\dfrac\\pi4', traps: [['pi/2', 'هذه عمدة i.']], chk: { expr: 'arg(1+I)', ans: 'pi/4' }, ex: T`$\cos\theta = \sin\theta = \dfrac{\sqrt2}{2}$: $\theta = \dfrac\pi4$.` },
          { id: 'u9-z4', k: 'num', pts: 2, q: T`**4)** احسب $(1 + i)^{4}$.`, a: -4, traps: { 4: T`$\left(\sqrt2\right)^{4} = 4$ والعمدة $4\times\frac\pi4 = \pi$: $4e^{i\pi} = -4$.`, '-2': 'احسب كاملاً.' }, chk: { expr: '(1+I)**4', ans: '-4' }, ex: T`$(1 + i)^{4} = \left(\sqrt2 e^{i\frac\pi4}\right)^{4} = 4e^{i\pi} = -4$. أو: $(1+i)^{2} = 2i$ و $(2i)^{2} = -4$.` },
        ],
      },
    ],
  };
  J.lib.figs(U);
})();
