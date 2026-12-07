/* =====================================================================
   فضاء 4 متوسط — أشكال SVG: المعلم التفاعلي وأشكال الأسئلة
   كل الإحداثيات رياضية (y نحو الأعلى). الألوان من متغيرات CSS في 4am.css.
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN = window.BAYAN || {};
  const n = v => Math.round(v * 100) / 100;
  const txt = (x, y, s, cls = '', anchor = 'middle') => `<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" class="fg-t ${cls}">${s}</text>`;
  const line = (a, b, cls = '') => `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" class="fg-l ${cls}"/>`;
  const dot = (p, cls = '', r = 4) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" class="fg-d ${cls}"/>`;
  const wrap = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" class="fig" role="img" aria-label="${label || 'شكل هندسي'}" direction="ltr">${body}</svg>`;

  const F = {};

  /* ---------- المعلم: تحويل بين إحداثيات الرياضيات والبكسل ---------- */
  F.frame = board => {
    const [x0, x1] = board.x, [y0, y1] = board.y;
    const u = Math.min(40, 340 / (x1 - x0), 340 / (y1 - y0)), pad = 18;
    const w = (x1 - x0) * u + 2 * pad, h = (y1 - y0) * u + 2 * pad;
    const X = x => pad + (x - x0) * u, Y = y => pad + (y1 - y) * u;
    return { x0, x1, y0, y1, u, w, h, X, Y, P: p => [X(p[0]), Y(p[1])], inv: (px, py) => [x0 + (px - pad) / u, y1 - (py - pad) / u] };
  };

  F.axes = f => {
    let s = '';
    for (let x = Math.ceil(f.x0); x <= f.x1; x++) s += line([f.X(x), f.Y(f.y0)], [f.X(x), f.Y(f.y1)], x ? 'grid' : 'axis');
    for (let y = Math.ceil(f.y0); y <= f.y1; y++) s += line([f.X(f.x0), f.Y(y)], [f.X(f.x1), f.Y(y)], y ? 'grid' : 'axis');
    const step = (f.x1 - f.x0) > 12 || (f.y1 - f.y0) > 12 ? 2 : 1;
    for (let x = Math.ceil(f.x0); x <= f.x1; x++) if (x && x % step === 0) s += txt(f.X(x), f.Y(0) + 13, x, 'num');
    for (let y = Math.ceil(f.y0); y <= f.y1; y++) if (y && y % step === 0) s += txt(f.X(0) - 5, f.Y(y) + 3.5, y, 'num', 'end');
    s += txt(f.X(0) - 5, f.Y(0) + 13, 'O', 'num', 'end');
    s += txt(f.X(f.x1) + 8, f.Y(0) - 5, 'x', 'ax') + txt(f.X(0) + 9, f.Y(f.y1) - 6, 'y', 'ax');
    return s;
  };

  /* طرفا المستقيم y = ax + b داخل اللوحة */
  F.clip = (f, a, b) => {
    const pts = [];
    [f.x0, f.x1].forEach(x => { const y = a * x + b; if (y >= f.y0 - 1e-9 && y <= f.y1 + 1e-9) pts.push([x, y]); });
    if (a) [f.y0, f.y1].forEach(y => { const x = (y - b) / a; if (x > f.x0 && x < f.x1) pts.push([x, y]); });
    pts.sort((p, q) => p[0] - q[0]);
    return pts.length > 1 ? [pts[0], pts[pts.length - 1]] : null;
  };

  /* عناصر ثابتة فوق المعلم: pt, seg, vec, line */
  F.items = (f, items) => (items || []).map(it => {
    if (it.t === 'pt') {
      const p = f.P(it.p);
      return dot(p, it.c || '') + (it.l ? txt(p[0] + (it.dx != null ? it.dx : 9), p[1] + (it.dy != null ? it.dy : -8), it.l, 'lbl ' + (it.c || '')) : '');
    }
    if (it.t === 'seg') return line(f.P(it.a), f.P(it.b), 'seg ' + (it.c || ''));
    if (it.t === 'vec') {
      const a = f.P(it.a), b = f.P(it.b), th = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const head = [0.42, -0.42].map(d => [b[0] - 11 * Math.cos(th + d), b[1] - 11 * Math.sin(th + d)]);
      return line(a, b, 'vec ' + (it.c || '')) + `<polygon points="${[b, ...head].map(p => p.map(n).join(',')).join(' ')}" class="fg-h ${it.c || ''}"/>` +
        (it.l ? txt((a[0] + b[0]) / 2 + 10, (a[1] + b[1]) / 2 - 8, it.l, 'lbl ' + (it.c || '')) : '');
    }
    if (it.t === 'line') {
      const e = F.clip(f, it.a, it.b); if (!e) return '';
      const q = f.P(e[1]);
      /* التسمية عند الطرف الأيمن، مصطفّة نحو الداخل حتى لا تُقصّ */
      return line(f.P(e[0]), q, 'curve ' + (it.c || '')) + (it.l ? txt(Math.min(f.w - 3, q[0] + 4), Math.max(12, Math.min(f.h - 6, q[1] - 6)), it.l, 'lbl ' + (it.c || ''), 'end') : '');
    }
    return '';
  }).join('');

  F.board = (board, items, extra = '') => {
    const f = F.frame(board);
    return `<svg viewBox="0 0 ${n(f.w)} ${n(f.h)}" class="fig board" role="img" aria-label="معلم متعامد ومتجانس" direction="ltr">${F.axes(f)}${F.items(f, items)}<g class="user">${extra}</g></svg>`;
  };

  /* ---------- مثلث قائم: legs = [الأفقي، الرأسي]، الزاوية القائمة في الأسفل يساراً ---------- */
  F.rtri = ({ v = ['A', 'B', 'C'], h, w, hyp, ang, angLabel }) => {
    const A = [50, 170], Bp = [260, 170], C = [50, 40];
    let s = `<polygon points="${[A, Bp, C].map(p => p.join(',')).join(' ')}" class="fg-p"/>`;
    s += `<path d="M50 156 H64 V170" class="fg-l mark"/>`;
    s += txt(A[0] - 14, A[1] + 12, v[0], 'lbl') + txt(Bp[0] + 14, Bp[1] + 12, v[1], 'lbl') + txt(C[0] - 14, C[1] - 4, v[2], 'lbl');
    if (w) s += txt(155, 192, w, 'val');
    if (h) s += txt(40, 110, h, 'val', 'end');
    if (hyp) s += txt(172, 94, hyp, 'val', 'start');
    if (ang === 'B') s += `<path d="M220 170 A40 40 0 0 1 226 149" class="fg-l arc"/>` + (angLabel ? txt(205, 160, angLabel, 'val') : '');
    if (ang === 'C') s += `<path d="M50 74 A34 34 0 0 0 79 58" class="fg-l arc"/>` + (angLabel ? txt(76, 92, angLabel, 'val') : '');
    return wrap(310, 205, s, 'مثلث قائم');
  };

  /* ---------- وضعية طالس: مثلث رأسه A وقطعة موازية للقاعدة ---------- */
  F.thales = ({ v = ['A', 'B', 'C', 'E', 'F'], ae, ab, ef, bc, k = 0.52 }) => {
    const A = [160, 24], Bp = [40, 190], C = [290, 190];
    const E = [A[0] + (Bp[0] - A[0]) * k, A[1] + (Bp[1] - A[1]) * k], G = [A[0] + (C[0] - A[0]) * k, A[1] + (C[1] - A[1]) * k];
    let s = `<polygon points="${[A, Bp, C].map(p => p.join(',')).join(' ')}" class="fg-p"/>` + line(E, G, 'par');
    s += txt(A[0], A[1] - 8, v[0], 'lbl') + txt(Bp[0] - 12, Bp[1] + 8, v[1], 'lbl') + txt(C[0] + 12, C[1] + 8, v[2], 'lbl');
    s += txt(E[0] - 13, E[1] + 4, v[3], 'lbl') + txt(G[0] + 13, G[1] + 4, v[4], 'lbl');
    s += dot(E, '', 3) + dot(G, '', 3);
    if (ae) s += txt((A[0] + E[0]) / 2 - 12, (A[1] + E[1]) / 2, ae, 'val', 'end');
    if (ab) s += txt(26, 96, 'AB = ' + ab, 'val', 'start');
    if (ef) s += txt((E[0] + G[0]) / 2, E[1] - 7, ef, 'val');
    if (bc) s += txt(165, 210, bc, 'val');
    return wrap(330, 218, s, 'وضعية طالس');
  };

  /* ---------- وضعية الفراشة: C نقطة التقاطع ---------- */
  F.butterfly = ({ ca, cd, cb, ce }) => {
    const A = [40, 40], Bp = [40, 150], C = [140, 95];
    const D2 = [C[0] + (C[0] - A[0]) * 1.4, C[1] + (C[1] - A[1]) * 1.4], E2 = [C[0] + (C[0] - Bp[0]) * 1.4, C[1] + (C[1] - Bp[1]) * 1.4];
    let s = line(A, D2) + line(Bp, E2) + line(A, Bp, 'par') + line(D2, E2, 'par');
    s += txt(A[0] - 11, A[1], 'A', 'lbl') + txt(Bp[0] - 11, Bp[1] + 8, 'B', 'lbl') + txt(C[0], C[1] - 12, 'C', 'lbl') + txt(D2[0] + 11, D2[1] + 8, 'D', 'lbl') + txt(E2[0] + 11, E2[1], 'E', 'lbl');
    if (ca) s += txt((A[0] + C[0]) / 2 + 6, (A[1] + C[1]) / 2 - 6, ca, 'val');
    if (cb) s += txt((Bp[0] + C[0]) / 2 + 8, (Bp[1] + C[1]) / 2 + 16, cb, 'val');
    if (cd) s += txt((D2[0] + C[0]) / 2 - 8, (D2[1] + C[1]) / 2 + 16, cd, 'val');
    if (ce) s += txt((E2[0] + C[0]) / 2 - 8, (E2[1] + C[1]) / 2 - 6, ce, 'val');
    return wrap(330, 190, s, 'وضعية طالس: الفراشة');
  };

  /* ---------- زاوية مركزية ومحيطية ---------- */
  F.circle = ({ central, inscribed }) => {
    const O = [150, 105], R = 82, P = d => [O[0] + R * Math.cos(d * Math.PI / 180), O[1] - R * Math.sin(d * Math.PI / 180)];
    const A = P(215), Bp = P(325), C = P(100);
    let s = `<circle cx="150" cy="105" r="82" class="fg-c"/>` + line(C, A, 'seg') + line(C, Bp, 'seg') + line(O, A, 'par') + line(O, Bp, 'par') + dot(O, '', 3);
    s += txt(O[0], O[1] - 9, 'O', 'lbl') + txt(A[0] - 12, A[1] + 10, 'A', 'lbl') + txt(Bp[0] + 12, Bp[1] + 10, 'B', 'lbl') + txt(C[0] - 3, C[1] - 9, 'C', 'lbl');
    if (central) s += txt(O[0], O[1] + 30, central, 'val');
    if (inscribed) s += txt(C[0] + 6, C[1] + 34, inscribed, 'val');
    return wrap(300, 200, s, 'دائرة وزاويتان');
  };

  /* ---------- مخطط أعمدة ---------- */
  F.bars = ({ values, freq, xl = 'القيم' }) => {
    const m = Math.max(...freq), W = 300, H = 170, bw = 28, gap = (250 - values.length * bw) / (values.length + 1);
    let s = line([35, 140], [292, 140], 'axis') + line([35, 140], [35, 12], 'axis');
    for (let k = 1; k <= m; k++) { const y = 140 - k * 115 / m; s += line([35, y], [290, y], 'grid') + txt(29, y + 4, k, 'num', 'end'); }
    values.forEach((v, i) => {
      const x = 35 + gap + i * (bw + gap), hh = freq[i] * 115 / m;
      s += `<rect x="${n(x)}" y="${n(140 - hh)}" width="${bw}" height="${n(hh)}" rx="3" class="fg-bar"/>` + txt(x + bw / 2, 155, v, 'num');
    });
    s += txt(165, 169, xl, 'num');
    return wrap(W, H + 4, s, 'مخطط أعمدة');
  };

  /* ---------- كرة يقطعها مستوٍ ---------- */
  F.sphere = ({ R, OH, r }) => {
    const O = [150, 105], H = [150, 65];
    let s = `<circle cx="150" cy="105" r="82" class="fg-c"/><ellipse cx="150" cy="105" rx="82" ry="22" class="fg-l grid"/>`;
    s += `<ellipse cx="150" cy="65" rx="71" ry="17" class="fg-p"/>` + line(O, H, 'par') + line(O, [221, 65], 'seg') + line(H, [221, 65], 'seg');
    s += dot(O, '', 3) + dot(H, '', 3) + txt(138, 112, 'O', 'lbl') + txt(137, 62, 'H', 'lbl') + txt(231, 64, 'M', 'lbl');
    if (OH) s += txt(143, 89, OH, 'val', 'end');
    if (R) s += txt(194, 94, R, 'val', 'start');
    if (r) s += txt(186, 58, r, 'val');
    return wrap(300, 196, s, 'مقطع كرة');
  };

  B.fig = F;
})();
