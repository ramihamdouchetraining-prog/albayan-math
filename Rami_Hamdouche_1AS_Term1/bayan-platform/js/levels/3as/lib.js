/* =====================================================================
   رحلة البكالوريا — أدوات مشتركة لملفات الوحدات (تُحمَّل قبلها)
   ===================================================================== */
window.BAYAN = window.BAYAN || {};
(() => {
  const B = window.BAYAN;
  const J = B.journey = B.journey || { units: {} };
  const gcd = (u, v) => (v ? gcd(v, u % v) : Math.abs(u));
  J.lib = {
    T: String.raw,
    ri: (r, a, b) => a + Math.floor(r() * (b - a + 1)),
    pick: (r, arr) => arr[Math.floor(r() * arr.length)],
    gcd,
    /* كسر مختزل [p, q] مع q > 0 */
    fr: (p, q) => { const d = gcd(p, q) * Math.sign(q); return [p / d, q / d]; },
    frTex: (p, q) => { const d = gcd(p, q) * Math.sign(q), a = p / d, b = q / d; return b === 1 ? String(a) : `${a < 0 ? '-' : ''}\\dfrac{${Math.abs(a)}}{${b}}`; },
    /* ax+b: نص LaTeX، ونص للمحلّل */
    lin: (a, b) => `${a === 1 ? '' : a === -1 ? '-' : a}x${b ? (b > 0 ? '+' : '') + b : ''}`,
    linE: (a, b) => `${a}*x${b ? (b > 0 ? '+' : '') + b : ''}`,
    /* حدّ بإشارته: +3 ، -2 */
    sg: v => (v < 0 ? String(v) : '+' + v),
    /* بعد تحميل الشكل: يرسم الأشكال المؤجلة figFn */
    figs: U => U.nodes.forEach(n => n.items.forEach(it => { if (it.figFn && B.jplot) it.fig = it.figFn(); })),
  };
})();
