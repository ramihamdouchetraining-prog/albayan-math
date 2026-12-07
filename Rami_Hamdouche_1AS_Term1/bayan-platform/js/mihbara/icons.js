/* محبرة البيان — أيقوناتنا (مرسومة هنا): كل أداة ترسم معناها. اللون من currentColor، والعنصر المقصود بالذهبي. */
(function (root) {
  'use strict';
  const G = '#d08a12';
  const L = (a, b, c, d, x) => `<path d="M${a} ${b}L${c} ${d}" ${x || ''}/>`;
  const P = (d, x) => `<path d="${d}" ${x || ''}/>`;
  const C = (x, y, r, a) => `<circle cx="${x}" cy="${y}" r="${r}" ${a || ''}/>`;
  const D = (x, y, c) => C(x, y, 1.9, `fill="${c || 'currentColor'}" stroke="none"`);
  const g = `stroke="${G}"`, dash = 'stroke-dasharray="2.5 2"';
  const tri = P('M3 20L21 20L9 4Z');
  const txt = (s, x, y, size) => `<text x="${x}" y="${y}" font-size="${size || 10}" font-family="Cambria,serif" text-anchor="middle" fill="currentColor" stroke="none">${s}</text>`;

  const I = {
    /* اللوح */
    move: P('M6 3l12 9-6 1 3 6-3 1.5-3-6-3 4z'),
    point: D(12, 12, G) + C(12, 12, 6, dash),
    segment: L(5, 18, 19, 6) + D(5, 18) + D(19, 6),
    line: L(2, 20.5, 22, 3.5) + D(8, 15.4) + D(16, 8.6),
    ray: L(5, 18, 22, 3.5) + D(5, 18) + D(14, 10.4),
    vector: L(4, 19, 19, 6) + P('M20 5l-6 1.5 4.2 4.2z', `fill="${G}" ${g}`) + D(4, 19),
    polygon: P('M12 3l9 7-3.5 11h-11L3 10z') + D(12, 3, G) + D(21, 10, G) + D(3, 10, G),
    circle: C(12, 12, 9) + D(12, 12, G) + D(21, 12),
    mid: L(3, 19, 21, 5) + D(3, 19) + D(21, 5) + D(12, 12, G),
    inter: L(3, 5, 21, 19) + L(3, 18, 21, 6) + D(11.6, 11.7, G),
    perp: L(2, 18, 22, 18) + L(12, 3, 12, 18, g) + P('M12 14h4v4', g),
    para: L(2, 16, 20, 6) + L(5, 22, 23, 12, g),
    foot: L(2, 19, 22, 19) + L(9, 4, 9, 19, dash) + D(9, 4) + D(9, 19, G) + P('M9 15h4v4'),
    perpbis: L(4, 15, 20, 15) + D(4, 15) + D(20, 15) + L(12, 3, 12, 22, g) + L(7.5, 13, 7.5, 17) + L(16.5, 13, 16.5, 17),
    bisector: P('M21 4L4 19h18') + L(4, 19, 21, 12, g),
    reflect: L(12, 2, 12, 22, dash) + P('M9 7L3 17h6z') + P('M15 7l6 10h-6z', g),
    symm: D(12, 12, G) + D(4, 18) + D(20, 6) + L(4, 18, 20, 6, dash),
    altitudes: tri + L(9, 4, 9, 20, g) + P('M9 16h4v4', g),
    medians: tri + L(9, 4, 12, 20, g) + L(3, 20, 15, 12, g) + L(21, 20, 6, 12, g),
    circum: C(12, 12, 10, g) + P('M3.3 17h17.4L8 3z'),
    incircle: P('M2 21h20L9 3z') + C(10.2, 15, 5.6, g),
    nine: P('M2 21h20L9 3z') + C(11, 14.5, 6.2, g + ' ' + dash),
    euler: tri + L(1, 17, 23, 11, g + ' ' + dash) + D(8, 15.1, G) + D(12, 14, G) + D(16, 12.9, G),
    rightangle: P('M5 3v17h17') + P('M5 14h6v6', g),
    angle: P('M21 5L4 19h18') + P('M14 19c0-3-1.2-5.6-3-6.8', g),
    ticks: L(3, 17, 21, 7) + L(9, 10.5, 12, 16, g) + L(12, 9, 15, 14.5, g),
    /* الرسم الحر */
    rect: P('M4 6h16v12H4z') + D(20, 18, G),
    ellipse: '<ellipse cx="12" cy="12" rx="9.5" ry="6.5"/>' + D(21.5, 12, G),
    arrow: L(4, 19, 19, 6) + P('M12 6.5L19 6l-.5 7', g),
    text: P('M5 6V4h14v2M12 4v16M9 20h6'),
    shapes: P('M3 21l5.5-10 5.5 10z') + C(17.5, 7, 3.8, g) + P('M15 14h6v7h-6z'),
    dup: P('M8 8h12v12H8z') + P('M4 16V4h12') + L(14, 11, 14, 17, g) + L(11, 14, 17, 14, g),
    nofill: P('M4 4h16v16H4z') + L(4, 20, 20, 4, g),
    /* الأوامر */
    undo: P('M9 6L4 11l5 5') + P('M4 11h10a6 6 0 010 12h-3'),
    redo: P('M15 6l5 5-5 5') + P('M20 11H10a6 6 0 000 12h3'),
    zin: C(10, 10, 7) + L(15, 15, 21, 21) + L(7, 10, 13, 10) + L(10, 7, 10, 13),
    zout: C(10, 10, 7) + L(15, 15, 21, 21) + L(7, 10, 13, 10),
    fit: P('M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5') + C(12, 12, 3),
    grid: P('M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18'),
    magnet: P('M5 4v9a7 7 0 0014 0V4h-4v9a3 3 0 01-6 0V4z') + L(5, 8, 9, 8) + L(15, 8, 19, 8),
    eye: P('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z') + C(12, 12, 3),
    eyeoff: P('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z') + L(4, 21, 20, 3, g),
    trash: P('M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6'),
    code: P('M9 6l-6 6 6 6M15 6l6 6-6 6'),
    copy: P('M9 9h11v12H9z') + P('M5 15H4V3h11v2'),
    image: P('M3 4h18v16H3z') + C(8.5, 9.5, 1.8) + P('M3 17l6-5 4 4 3-3 5 5'),
    download: P('M12 3v12M7 11l5 5 5-5M4 20h16'),
    paste: P('M8 4h8v3H8zM8 5H5v16h14V5h-3') + P('M9 12h6M9 16h6'),
    plus: L(12, 4, 12, 20) + L(4, 12, 20, 12),
    star: P('M12 3l2.6 5.6 6 .7-4.5 4.2 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z'),
    menu: L(4, 6, 20, 6) + L(4, 12, 20, 12) + L(4, 18, 20, 18),
    folder: P('M3 6h6l2 3h10v10H3z'),
    print: P('M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z'),
    /* الإدراج */
    bank: P('M4 4h4v16H4zM10 4h4v16h-4z') + P('M16.5 4.6l3.8-1 4 15.5-3.8 1z', g) + L(4, 8, 8, 8) + L(10, 8, 14, 8),
    exo: P('M5 3h14v18H5z') + txt('1', 9, 12) + L(12, 9, 16, 9) + L(8, 16, 16, 16),
    q: txt('1)', 7, 16, 12) + L(13, 9, 21, 9, g) + L(13, 14, 19, 14, g),
    h: txt('أ)', 8, 16, 12) + L(13, 12, 21, 12, g),
    p: L(4, 6, 20, 6) + L(4, 10, 20, 10) + L(4, 14, 20, 14) + L(9, 18, 20, 18),
    m: txt('∑', 8, 17, 16) + txt('x²', 17, 15, 11),
    sum: txt('√x', 12, 16, 14),
    fig: P('M3 20l7-14 6 14z') + C(16.5, 8, 4.5, g),
    tab: P('M3 5h18v14H3zM3 10h18M9 5v14') + L(15, 10, 15, 19),
    n: P('M9 18h6M10 21h4') + P('M12 3a6 6 0 00-3.5 11c.6.6 1 1.4 1 2h5c0-.6.4-1.4 1-2A6 6 0 0012 3z', g),
    s: P('M4 12l5 6L20 5', `stroke="#1b7f79" stroke-width="2.6"`),
    br: P('M5 3v6h14V3M5 21v-6h14v6') + L(2, 12, 22, 12, dash + ' ' + g),
  };

  const svg = (name, size) => `<svg viewBox="0 0 24 24" width="${size || 22}" height="${size || 22}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || ''}</svg>`;
  /* يجعل زراً أيقونةً مع اسم يظهر عند المرور ويقرؤه قارئ الشاشة */
  function apply(button, name, label, caption) {
    button.innerHTML = svg(name) + (caption ? '<small></small>' : '');
    if (caption) button.lastChild.textContent = caption;
    button.title = label; button.setAttribute('aria-label', label);
    button.classList.add('ic');
  }
  const api = { svg, apply, has: (n) => !!I[n] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MihbaraIcons = api;
})(typeof window !== 'undefined' ? window : globalThis);
