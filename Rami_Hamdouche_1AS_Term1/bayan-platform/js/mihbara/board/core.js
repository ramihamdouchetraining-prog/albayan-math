/* محبرة البيان — النموذج البنّاء: كل كائن معرَّف بإنشائه، والإحداثيات مشتقة.
   الوثيقة: { v:1, objects:[ {id, def:[op, ...args], hidden?, dash?, color?} ] }  — الوحدة cm و y نحو الأعلى.
   الكائن لا يشير إلا إلى كائنات تسبقه، فالقائمة مرتّبة طوبولوجياً دائماً. */
(function (root) {
  'use strict';
  const EPS = 1e-9, R2D = 180 / Math.PI;
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
  const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
  const mul = (a, k) => ({ x: a.x * k, y: a.y * k });
  const dot = (a, b) => a.x * b.x + a.y * b.y;
  const cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = (a) => Math.hypot(a.x, a.y);
  const dist = (a, b) => len(sub(a, b));
  const unit = (a) => { const l = len(a); return l < EPS ? null : mul(a, 1 / l); };
  const mid = (a, b) => mul(add(a, b), 0.5);

  const pt = (p) => (p ? { type: 'point', x: p.x, y: p.y } : null);
  const ln = (p, q, kind) => (p && q && dist(p, q) > EPS ? { type: 'line', kind: kind || 'line', p: { x: p.x, y: p.y }, q: { x: q.x, y: q.y } } : null);
  const circ = (c, r) => (c && r > EPS ? { type: 'circle', c: { x: c.x, y: c.y }, r } : null);

  const project = (p, a, b) => { const d = sub(b, a), n = dot(d, d); return n < EPS ? null : add(a, mul(d, dot(sub(p, a), d) / n)); };
  function interLL(a, b, c, d) {
    const r = sub(b, a), s = sub(d, c), den = cross(r, s);
    if (Math.abs(den) < EPS * len(r) * len(s) || !den) return null;
    return add(a, mul(r, cross(sub(c, a), s) / den));
  }
  function interLC(l, c, k) {
    const d = unit(sub(l.q, l.p)), f = project(c.c, l.p, l.q), h = c.r * c.r - dot(sub(f, c.c), sub(f, c.c));
    if (h < -1e-7) return null;
    return add(f, mul(d, (k ? 1 : -1) * Math.sqrt(Math.max(0, h))));
  }
  function interCC(a, b, k) {
    const d = dist(a.c, b.c);
    if (d < EPS) return null;
    const x = (d * d + a.r * a.r - b.r * b.r) / (2 * d), h = a.r * a.r - x * x;
    if (h < -1e-7) return null;
    const u = unit(sub(b.c, a.c)), m = add(a.c, mul(u, x)), y = Math.sqrt(Math.max(0, h)) * (k ? 1 : -1);
    return add(m, { x: -u.y * y, y: u.x * y });
  }
  const flat = (A, B, C) => Math.abs(cross(sub(B, A), sub(C, A))) < 1e-7;
  function circumcenter(A, B, C) {
    if (flat(A, B, C)) return null;
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const a = dot(A, A), b = dot(B, B), c = dot(C, C);
    return { x: (a * (B.y - C.y) + b * (C.y - A.y) + c * (A.y - B.y)) / d, y: (a * (C.x - B.x) + b * (A.x - C.x) + c * (B.x - A.x)) / d };
  }
  const centroid = (A, B, C) => mul(add(add(A, B), C), 1 / 3);
  function orthocenter(A, B, C) { const O = circumcenter(A, B, C); return O && sub(add(add(A, B), C), mul(O, 2)); }
  function incenter(A, B, C) {
    if (flat(A, B, C)) return null;
    const a = dist(B, C), b = dist(A, C), c = dist(A, B);
    return mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / (a + b + c));
  }
  const ninecenter = (A, B, C) => { const O = circumcenter(A, B, C); return O && mid(O, orthocenter(A, B, C)); };
  const rotate = (p, o, deg) => { const t = deg / R2D, v = sub(p, o); return add(o, { x: v.x * Math.cos(t) - v.y * Math.sin(t), y: v.x * Math.sin(t) + v.y * Math.cos(t) }); };

  /* sig: نوع كل وسيط — p نقطة، l مستقيم/قطعة، c دائرة، n عدد */
  const OPS = {
    free: ['point', 'nn', (x, y) => pt({ x, y })],
    on: ['point', 'on', (o, t) => pt(o.type === 'circle' ? add(o.c, { x: o.r * Math.cos(t / R2D), y: o.r * Math.sin(t / R2D) }) : add(o.p, mul(sub(o.q, o.p), t)))],
    mid: ['point', 'pp', (a, b) => pt(mid(a, b))],
    foot: ['point', 'ppp', (p, a, b) => pt(project(p, a, b))],
    inter: ['point', 'll', (l, m) => pt(interLL(l.p, l.q, m.p, m.q))],
    interLC: ['point', 'lcn', (l, c, k) => pt(interLC(l, c, k))],
    interCC: ['point', 'ccn', (a, b, k) => pt(interCC(a, b, k))],
    centroid: ['point', 'ppp', (a, b, c) => pt(centroid(a, b, c))],
    circumcenter: ['point', 'ppp', (a, b, c) => pt(circumcenter(a, b, c))],
    orthocenter: ['point', 'ppp', (a, b, c) => pt(orthocenter(a, b, c))],
    incenter: ['point', 'ppp', (a, b, c) => pt(incenter(a, b, c))],
    ninecenter: ['point', 'ppp', (a, b, c) => pt(ninecenter(a, b, c))],
    reflect: ['point', 'ppp', (p, a, b) => { const f = project(p, a, b); return pt(f && sub(mul(f, 2), p)); }],
    symm: ['point', 'pp', (p, o) => pt(sub(mul(o, 2), p))],
    rotate: ['point', 'ppn', (p, o, d) => pt(rotate(p, o, d))],
    translate: ['point', 'ppp', (p, a, b) => pt(add(p, sub(b, a)))],

    line: ['line', 'pp', (a, b) => ln(a, b)],
    segment: ['line', 'pp', (a, b) => ln(a, b, 'segment')],
    ray: ['line', 'pp', (a, b) => ln(a, b, 'ray')],
    vector: ['line', 'pp', (a, b) => ln(a, b, 'vector')],
    perp: ['line', 'ppp', (p, a, b) => ln(p, add(p, { x: -(b.y - a.y), y: b.x - a.x }))],
    para: ['line', 'ppp', (p, a, b) => ln(p, add(p, sub(b, a)))],
    bisector: ['line', 'ppp', (a, o, b) => { const u = unit(sub(a, o)), v = unit(sub(b, o)); if (!u || !v) return null; let w = add(u, v); if (len(w) < 1e-7) w = { x: -u.y, y: u.x }; return ln(o, add(o, mul(unit(w), Math.min(dist(a, o), dist(b, o)))), 'ray'); }],
    perpbis: ['line', 'pp', (a, b) => { const m = mid(a, b), v = mul({ x: -(b.y - a.y), y: b.x - a.x }, 0.5); return ln(sub(m, v), add(m, v)); }],

    circle: ['circle', 'pp', (o, a) => circ(o, dist(o, a))],
    circleR: ['circle', 'pn', (o, r) => circ(o, r)],
    circumcircle: ['circle', 'ppp', (a, b, c) => { const O = circumcenter(a, b, c); return O && circ(O, dist(O, a)); }],
    incircle: ['circle', 'ppp', (a, b, c) => { const I = incenter(a, b, c); return I && circ(I, dist(I, project(I, a, b))); }],
    ninecircle: ['circle', 'ppp', (a, b, c) => { const N = ninecenter(a, b, c); return N && circ(N, dist(N, mid(a, b))); }],

    /* أشكال حرة (لا تتبع نقاطاً): صندوق بالركن والعرض والارتفاع */
    rect: ['shape', 'nnnn', (x, y, w, h) => ({ type: 'rect', x: Math.min(x, x + w), y: Math.min(y, y + h), w: Math.abs(w), h: Math.abs(h) })],
    ellipse: ['shape', 'nnnn', (x, y, w, h) => ({ type: 'ellipse', x: Math.min(x, x + w), y: Math.min(y, y + h), w: Math.abs(w), h: Math.abs(h) })],
    arrow: ['shape', 'nnnn', (x1, y1, x2, y2) => (Math.hypot(x2 - x1, y2 - y1) > EPS ? { type: 'arrow', p: { x: x1, y: y1 }, q: { x: x2, y: y2 } } : null)],
    label: ['shape', 'nn', (x, y) => ({ type: 'label', x, y })],
    fig: ['shape', 'nnn', (x, y, k) => ({ type: 'fig', x, y, k: Math.max(0.15, Math.min(5, k)) })],

    polygon: ['polygon', '*', (...p) => ({ type: 'polygon', pts: p.map((q) => ({ x: q.x, y: q.y })) })],
    rightangle: ['mark', 'ppp', (a, o, b) => ({ type: 'rightangle', a, o, b })],
    angle: ['mark', 'ppp', (a, o, b) => ({ type: 'angle', a, o, b })],
    ticks: ['mark', 'ppn', (a, b, n) => ({ type: 'ticks', a, b, n })],
  };

  const ID = /^[A-Za-z][A-Za-z0-9_']{0,11}$/;
  /* الوسائط التي هي إشارات إلى كائنات */
  function refs(def) {
    const spec = OPS[def[0]];
    return def.slice(1).filter((a, i) => spec[1] === '*' || spec[1][i] !== 'n');
  }

  function validate(doc) {
    if (!doc || doc.v !== 1 || !Array.isArray(doc.objects)) throw new Error('وثيقة غير صالحة');
    if (doc.objects.length > 2000) throw new Error('عدد الكائنات كبير جداً');
    const seen = new Map();
    for (const o of doc.objects) {
      if (!o || typeof o.id !== 'string' || !ID.test(o.id) || seen.has(o.id)) throw new Error('معرّف غير صالح: ' + (o && o.id));
      const def = o.def, spec = Array.isArray(def) && Object.prototype.hasOwnProperty.call(OPS, def[0]) && OPS[def[0]];
      if (!spec) throw new Error('إنشاء غير معروف في ' + o.id);
      const args = def.slice(1), sig = spec[1];
      if (sig === '*' ? args.length < 3 || args.length > 40 : args.length !== sig.length) throw new Error('عدد الوسائط خاطئ في ' + o.id);
      args.forEach((a, i) => {
        const k = sig === '*' ? 'p' : sig[i];
        if (k === 'n') { if (!Number.isFinite(a) || Math.abs(a) > 1e5) throw new Error('عدد غير صالح في ' + o.id); return; }
        const t = seen.get(a);
        const ok = k === 'p' ? t === 'point' : k === 'l' ? t === 'line' : k === 'c' ? t === 'circle' : t === 'line' || t === 'circle';
        if (!ok) throw new Error('إشارة خاطئة في ' + o.id + ': ' + a);
      });
      if (o.color != null && !/^#[0-9a-fA-F]{6}$/.test(o.color)) throw new Error('لون غير صالح في ' + o.id);
      if (o.fill != null && !/^#[0-9a-fA-F]{6}$/.test(o.fill)) throw new Error('تعبئة غير صالحة في ' + o.id);
      if (o.width != null && !(Number.isFinite(o.width) && o.width >= 0.2 && o.width <= 5)) throw new Error('سُمك غير صالح في ' + o.id);
      if (o.heads != null && !['>', '<>', '-'].includes(o.heads)) throw new Error('رأس سهم غير صالح في ' + o.id);
      if (o.text != null && (typeof o.text !== 'string' || o.text.length > 200)) throw new Error('نص غير صالح في ' + o.id);
      if (def[0] === 'fig') {
        if (typeof o.tpl !== 'string' || !/^[a-z]{2,12}$/.test(o.tpl)) throw new Error('قالب غير صالح في ' + o.id);
        if (!o.p || typeof o.p !== 'object' || Array.isArray(o.p) || Object.keys(o.p).length > 16 || Object.entries(o.p).some(([k, v]) => !/^[a-z0-9]{1,8}$/.test(k) || typeof v !== 'string' || v.length > 120)) throw new Error('وسائط غير صالحة في ' + o.id);
      }
      seen.set(o.id, spec[0]);
    }
    return doc;
  }

  /* يحسب كل الكائنات. القيمة null = غير معرَّف (مستقيمان متوازيان مثلاً) وما يتبعه كذلك. */
  function evaluate(doc) {
    const val = new Map();
    for (const o of doc.objects) {
      const spec = OPS[o.def[0]], sig = spec[1];
      const args = o.def.slice(1).map((a, i) => (sig !== '*' && sig[i] === 'n' ? a : val.get(a)));
      val.set(o.id, args.some((a) => a == null) ? null : spec[2](...args));
    }
    return val;
  }

  /* حذف كائن مع كل ما يتبعه */
  function remove(doc, id) {
    const dead = new Set([id]);
    for (const o of doc.objects) if (refs(o.def).some((r) => dead.has(r))) dead.add(o.id);
    return { v: 1, objects: doc.objects.filter((o) => !dead.has(o.id)) };
  }

  const kindOf = (o) => OPS[o.def[0]][0];

  /* المجال [t0,t1] (بوحدة pq) الذي يُرسم من مستقيم: يغطي نقاطه المسمّاة مع هامش */
  function extent(v, points) {
    if (v.kind === 'segment' || v.kind === 'vector') return [0, 1];
    const d = sub(v.q, v.p), n = dot(d, d), L = Math.sqrt(n), m = 0.7 / L;
    let lo = 0, hi = 1;
    for (const p of points) {
      const t = dot(sub(p, v.p), d) / n;
      if (Math.abs(cross(sub(p, v.p), d)) / L < 1e-6) { lo = Math.min(lo, t); hi = Math.max(hi, t); }
    }
    return [v.kind === 'ray' ? 0 : lo - m, hi + m];
  }
  const visiblePoints = (doc, val) => doc.objects.filter((o) => !o.hidden && kindOf(o) === 'point' && val.get(o.id)).map((o) => val.get(o.id));

  /* تموضع التسمية: نختار من ثمانية اتجاهات الأبعد زاويّاً عن الخطوط والنقاط المارّة بالنقطة */
  const DIRS = ['right', 'above right', 'above', 'above left', 'left', 'below left', 'below', 'below right'];
  function labelDirs(doc, val) {
    const lines = [], circles = [], out = new Map();
    const shown = doc.objects.filter((o) => !o.hidden && val.get(o.id));
    for (const o of shown) {
      const v = val.get(o.id);
      if (v.type === 'line') { const [t0, t1] = extent(v, visiblePoints(doc, val)), d = sub(v.q, v.p); lines.push([add(v.p, mul(d, t0)), add(v.p, mul(d, t1))]); }
      else if (v.type === 'polygon') v.pts.forEach((p, i) => lines.push([p, v.pts[(i + 1) % v.pts.length]]));
      else if (v.type === 'circle') circles.push(v);
    }
    const pts = shown.filter((o) => kindOf(o) === 'point');
    for (const o of pts) {
      const P = val.get(o.id), busy = [];
      const push = (v, w) => busy.push([Math.atan2(v.y, v.x) * R2D, w]);
      for (const [a, b] of lines) {
        const f = project(P, a, b);
        if (!f || dist(f, P) > 1e-6 || dot(sub(P, a), sub(P, b)) > 1e-6) continue;
        for (const e of [a, b]) if (dist(e, P) > 1e-6) push(sub(e, P), 1);
      }
      for (const c of circles) if (Math.abs(dist(c.c, P) - c.r) < 1e-6) { const r = sub(P, c.c); push({ x: -r.y, y: r.x }, 0.6); push({ x: r.y, y: -r.x }, 0.6); push(mul(r, -1), 0.25); }
      for (const q of pts) { const Q = val.get(q.id), d = dist(P, Q); if (q !== o && d > 1e-6 && d < 1.6) push(sub(Q, P), 1.2); }
      // الأفضل للخارج: نبتعد قليلاً عن مركز الشكل
      const g = pts.reduce((s, q) => add(s, mul(val.get(q.id), 1 / pts.length)), { x: 0, y: 0 });
      const away = Math.atan2(P.y - g.y, P.x - g.x) * R2D;
      const gap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
      let best = 0, score = -1e9;
      DIRS.forEach((_, i) => {
        const a = i * 45;
        const s = Math.min(90, ...busy.map(([b, w]) => gap(a, b) / w)) - gap(a, away) * 0.12 - (i % 2) * 0.5;
        if (s > score) { score = s; best = i; }
      });
      out.set(o.id, DIRS[best]);
    }
    return out;
  }

  const api = { OPS, DIRS, evaluate, validate, remove, refs, kindOf, extent, visiblePoints, labelDirs, project, interLL, dist, sub, add, mul, dot, cross, len, mid };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MihbaraGeo = api;
})(typeof window !== 'undefined' ? window : globalThis);
