/* محبرة البيان — واجهة اللوح (SVG). النموذج في core.js والمصدِّرات في export.js
   لوح واحد لكل شيء: رسم حر بالسحب (مستطيل، قطع ناقص، سهم، نص)، أشكال المكتبة، والهندسة الحية.
   كل كائن يُحدَّد بنقرة، يُسحب، يُكبَّر من مقابضه، ويُلوَّن من شريط السياق. */
(function () {
  'use strict';
  const G = window.MihbaraGeo, X = window.MihbaraExport, F = window.MihbaraFig, GAL = window.MihbaraGallery;
  const $ = (id) => document.getElementById(id);
  const svg = $('bd-svg'), NS = 'http://www.w3.org/2000/svg';
  const KEY = 'mihbara.board.v1';
  // داخل وثيقة (iframe): الشكل يأتي من الصفحة الأم ويعود إليها، ولا يُحفظ محلياً
  const EMBED = new URLSearchParams(location.search).has('embed') && window.parent !== window;
  let doc = { v: 1, objects: [] }, val = new Map();
  let view = { s: 55, ox: 120, oy: 420 };
  let tool = 'move', picks = [], sel = null, drag = null;
  let undo = [], redo = [];

  /* ---------- الأدوات ---------- */
  const T = (id, label, need, make, hint) => ({ id, label, need, make, hint });
  const tri = (fn) => (a) => fn(...a);
  const GROUPS = [
    ['رسم حر', [
      T('move', 'تحديد وتحريك', '', null, 'انقر كائناً لتحديده واسحبه، واسحب مقابضه لتكبيره. نقرتان على شكل المكتبة لتعديله. اسحب الفراغ لتحريك اللوح.'),
      T('rect', 'مستطيل', 'drag', null, 'اسحب لرسم مستطيل (أو انقر لمستطيل جاهز).'),
      T('ellipse', 'قطع ناقص / دائرة حرة', 'drag', null, 'اسحب لرسم قطع ناقص.'),
      T('arrow', 'سهم', 'drag', null, 'اسحب من البداية إلى النهاية.'),
      T('text', 'نص أو صيغة', 'text', null, 'انقر مكان النص ثم اكتبه. ضع الصيغ بين $…$ مثل $f(x)=x^2$.'),
    ]],
    ['هندسة', [
      T('point', 'نقطة', 'p', () => {}, 'انقر في الفراغ، أو على خط، أو على تقاطع.'),
      T('segment', 'قطعة', 'pp', (a) => put(['segment', ...a])),
      T('line', 'مستقيم', 'pp', (a) => put(['line', ...a])),
      T('ray', 'نصف مستقيم', 'pp', (a) => put(['ray', ...a])),
      T('vector', 'شعاع', 'pp', (a) => put(['vector', ...a])),
      T('polygon', 'مضلع', '*', (a) => put(['polygon', ...a]), 'انقر الرؤوس ثم انقر الرأس الأول لإغلاقه.'),
      T('circle', 'دائرة (مركز، نقطة)', 'pp', (a) => put(['circle', ...a])),
    ]],
    ['إنشاءات', [
      T('mid', 'منتصف', 'pp', (a) => point(['mid', ...a], 'M')),
      T('inter', 'تقاطع', 'oo', (a, at) => crossing(a[0], a[1], at), 'انقر مستقيمين أو دائرتين، أو مستقيماً ودائرة.'),
      T('perp', 'عمودي', 'ppp', (a) => put(['perp', ...a]), 'النقطة التي يمر منها، ثم نقطتان من المستقيم.'),
      T('para', 'موازٍ', 'ppp', (a) => put(['para', ...a]), 'النقطة التي يمر منها، ثم نقطتان من المستقيم.'),
      T('foot', 'المسقط العمودي', 'ppp', (a) => { const h = point(['foot', ...a], 'H'); put(['segment', a[0], h]); put(['rightangle', a[0], h, farther(h, a[1], a[2])]); }, 'النقطة، ثم نقطتان من المستقيم.'),
      T('perpbis', 'محور قطعة', 'pp', (a) => put(['perpbis', ...a])),
      T('bisector', 'منصف زاوية', 'ppp', (a) => put(['bisector', ...a]), 'نقطة، ثم رأس الزاوية، ثم نقطة.'),
      T('reflect', 'نظيرة بمحور', 'ppp', (a) => point(['reflect', ...a], a[0] + "'"), 'النقطة، ثم نقطتان من المحور.'),
      T('symm', 'نظيرة بمركز', 'pp', (a) => point(['symm', ...a], a[0] + "'"), 'النقطة، ثم المركز.'),
    ]],
    ['المثلث (انقر المثلث أو رؤوسه)', [
      T('altitudes', 'الارتفاعات', 'tri', tri((A, B, C) => {
        point(['orthocenter', A, B, C], 'H');
        [[A, B, C], [B, C, A], [C, A, B]].forEach(([p, q, r]) => { const h = point(['foot', p, q, r], 'H_' + p.toLowerCase()); put(['segment', p, h]); put(['rightangle', p, h, farther(h, q, r)]); });
      })),
      T('medians', 'المتوسطات', 'tri', tri((A, B, C) => {
        [[A, B, C], [B, C, A], [C, A, B]].forEach(([p, q, r]) => { const m = point(['mid', q, r], 'M_' + p.toLowerCase()); put(['segment', p, m]); });
        point(['centroid', A, B, C], 'G');
      })),
      T('circum', 'الدائرة المحيطة', 'tri', tri((A, B, C) => { point(['circumcenter', A, B, C], 'O'); put(['circumcircle', A, B, C]); })),
      T('incircle', 'الدائرة المحاطة', 'tri', tri((A, B, C) => { point(['incenter', A, B, C], 'I'); put(['incircle', A, B, C]); })),
      T('nine', 'دائرة النقاط التسع', 'tri', tri((A, B, C) => { point(['ninecenter', A, B, C], 'N'); put(['ninecircle', A, B, C]); })),
      T('euler', 'مستقيم أويلر', 'tri', tri((A, B, C) => {
        const o = point(['circumcenter', A, B, C], 'O'); point(['centroid', A, B, C], 'G'); const h = point(['orthocenter', A, B, C], 'H');
        put(['line', o, h], { dash: true, color: '#B5303A' });
      })),
    ]],
    ['علامات', [
      T('rightangle', 'زاوية قائمة', 'ppp', (a) => put(['rightangle', ...a]), 'نقطة، ثم الرأس، ثم نقطة.'),
      T('angle', 'قوس زاوية', 'ppp', (a) => put(['angle', ...a]), 'نقطة، ثم الرأس، ثم نقطة.'),
      T('ticks', 'تساوي قطعتين', 'pp', (a) => put(['ticks', ...a, +$('bd-ticks').value])),
    ]],
  ];
  const TOOLS = new Map(GROUPS.flatMap((g) => g[1]).map((t) => [t.id, t]));
  const COLORS = ['#1f2a3a', '#B5303A', '#0E7C86', '#2457a6', '#d08a12', '#5b8c2a'];
  const FILLS = ['#fbe6bd', '#cfe8ea', '#dbe6f7', '#f6d6d8', '#e3efd3', '#eceef2'];
  const WIDTHS = [[1, 'رفيع'], [0, 'عادي'], [3, 'سميك']];

  /* ---------- النموذج ---------- */
  const byId = (id) => doc.objects.find((o) => o.id === id);
  function newName(pref) {
    const free = (n) => !byId(n);
    if (pref) { let n = pref; while (!free(n)) n += "'"; return n.slice(0, 12); }
    const abc = 'ABCDEFJKLMPQRSTUVWXYZ';
    for (let k = 0; ; k++) for (const c of abc) { const n = c + (k || ''); if (free(n)) return n; }
  }
  const objName = () => { let k = 1; while (byId('o' + k)) k++; return 'o' + k; };
  const same = (def) => doc.objects.find((o) => JSON.stringify(o.def) === JSON.stringify(def));
  function push(o) { doc.objects.push(o); val = G.evaluate(doc); return o.id; }
  function put(def, extra) { const s = same(def); if (s) { delete s.hidden; return s.id; } return push(Object.assign({ id: objName(), def }, extra)); }
  function point(def, pref) { const s = def[0] !== 'free' && same(def); if (s) { delete s.hidden; return s.id; } return push({ id: newName(pref), def }); }
  const farther = (h, q, r) => (G.dist(val.get(h), val.get(q)) > G.dist(val.get(h), val.get(r)) ? q : r);
  function crossing(a, b, at) {
    const va = val.get(a), vb = val.get(b);
    if (va.type === 'line' && vb.type === 'line') return point(['inter', a, b]);
    const [x, y, op] = va.type === 'circle' && vb.type === 'circle' ? [a, b, 'interCC'] : va.type === 'line' ? [a, b, 'interLC'] : [b, a, 'interLC'];
    const cand = [0, 1].map((k) => ({ k, v: G.OPS[op][2](val.get(x), val.get(y), k) })).filter((c) => c.v);
    if (!cand.length) return say('لا يتقاطعان');
    cand.sort((m, n) => G.dist(m.v, at) - G.dist(n.v, at));
    return point([op, x, y, cand[0].k]);
  }
  const isShape = (o) => o && G.kindOf(o) === 'shape';
  const r2 = (n) => Math.round(n * 100) / 100;

  function commit(before) {
    if (before === JSON.stringify(doc)) return;
    undo.push(before); if (undo.length > 200) undo.shift(); redo = [];
    save();
  }
  function save() { if (EMBED) return; try { localStorage.setItem(KEY, JSON.stringify(doc)); } catch (e) { say('تعذّر الحفظ في المتصفح'); } }
  function load(d) { doc = G.validate(d); val = G.evaluate(doc); sel = null; picks = []; }
  function change(fn) { const b = JSON.stringify(doc); fn(); val = G.evaluate(doc); commit(b); render(); }
  function step(from, to) { if (!from.length) return; to.push(JSON.stringify(doc)); load(JSON.parse(from.pop())); save(); render(); }

  /* ---------- أشكال المكتبة: صورة مخزّنة حسب بياناتها ---------- */
  const figCache = new Map();
  function figPic(o) {
    const k = o.tpl + JSON.stringify(o.p);
    if (!figCache.has(k)) {
      let r = null;
      try {
        const { svg: s, box } = F.place({ tpl: o.tpl, p: o.p });
        r = { url: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s), box, W: +/width="(\d+)"/.exec(s)[1], H: +/height="(\d+)"/.exec(s)[1] };
      } catch (e) { r = null; }
      if (figCache.size > 60) figCache.clear();
      figCache.set(k, r);
    }
    return figCache.get(k);
  }
  /* صندوق الكائن الحر بالسنتيمتر: [x0,y0,x1,y1] */
  function boxOf(o) {
    const v = val.get(o.id);
    if (!v) return null;
    if (v.type === 'rect' || v.type === 'ellipse') return [v.x, v.y, v.x + v.w, v.y + v.h];
    if (v.type === 'arrow') return [Math.min(v.p.x, v.q.x), Math.min(v.p.y, v.q.y), Math.max(v.p.x, v.q.x), Math.max(v.p.y, v.q.y)];
    if (v.type === 'label') { const w = Math.max(1, labelText(o.text).length) * 0.21 + 0.2; return [v.x - w / 2, v.y - 0.3, v.x + w / 2, v.y + 0.3]; }
    if (v.type === 'fig') { const p = figPic(o), b = p ? p.box : [0, 0, 1, 1]; return [v.x + v.k * b[0], v.y + v.k * b[1], v.x + v.k * b[2], v.y + v.k * b[3]]; }
    return null;
  }
  /* النص المعروض على الشاشة: ما بين $…$ يصير رموزاً */
  const labelText = (t) => String(t || '').split('$').map((s, i) => (i % 2 ? F.uni(s) : s)).join('');

  /* ---------- الإحداثيات والالتقاط ---------- */
  const toS = (p) => ({ x: view.ox + p.x * view.s, y: view.oy - p.y * view.s });
  const toW = (p) => ({ x: (p.x - view.ox) / view.s, y: (view.oy - p.y) / view.s });
  const mouse = (e) => { const r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const visible = () => doc.objects.filter((o) => !o.hidden && val.get(o.id));
  const R = () => 10 / view.s;
  function nearPoint(w) {
    let best = null, d = R() * 1.2;
    for (const o of visible()) if (G.kindOf(o) === 'point') { const q = G.dist(val.get(o.id), w); if (q < d) { d = q; best = o.id; } }
    return best;
  }
  const segDist = (w, a, b, t0 = 0, t1 = 1) => {
    const d = G.sub(b, a), n = G.dot(d, d), t = Math.max(t0, Math.min(t1, n ? G.dot(G.sub(w, a), d) / n : 0));
    return G.dist(w, G.add(a, G.mul(d, t)));
  };
  /* المستقيمات والدوائر (وأضلاع المضلعات) تحت المؤشر */
  function curves(w) {
    const out = [], vis = G.visiblePoints(doc, val);
    for (const o of visible()) {
      const v = val.get(o.id);
      if (v.type === 'line') { const d = segDist(w, v.p, v.q, ...G.extent(v, vis)); if (d < R()) out.push({ d, id: o.id, type: 'line' }); }
      else if (v.type === 'circle') { const d = Math.abs(G.dist(w, v.c) - v.r); if (d < R()) out.push({ d, id: o.id, type: 'circle' }); }
      else if (v.type === 'polygon') v.pts.forEach((p, i) => {
        const d = segDist(w, p, v.pts[(i + 1) % v.pts.length]);
        if (d < R()) out.push({ d, id: o.id, type: 'line', edge: [o.def[1 + i], o.def[1 + ((i + 1) % v.pts.length)]] });
      });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  /* أعلى شكل حر تحت المؤشر */
  function shapeAt(w) {
    const list = visible().filter(isShape).reverse();
    for (const o of list) {
      const v = val.get(o.id), b = boxOf(o);
      if (v.type === 'arrow') { if (segDist(w, v.p, v.q) < R() * 1.2) return o.id; continue; }
      if (v.type === 'ellipse') { const cx = v.x + v.w / 2, cy = v.y + v.h / 2, a = v.w / 2 + R(), c = v.h / 2 + R(); if (((w.x - cx) / a) ** 2 + ((w.y - cy) / c) ** 2 <= 1) return o.id; continue; }
      if (w.x >= b[0] - R() && w.x <= b[2] + R() && w.y >= b[1] - R() && w.y <= b[3] + R()) return o.id;
    }
    return null;
  }
  function inPolygon(w, pts) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a.y > w.y) !== (b.y > w.y) && w.x < ((b.x - a.x) * (w.y - a.y)) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  }
  const polygonAt = (w) => visible().filter((o) => o.def[0] === 'polygon').reverse().find((o) => inPolygon(w, val.get(o.id).pts));
  /* ضلع المضلع يصير قطعة مخفية حين يُبنى عليه */
  function curveId(c) {
    if (!c.edge) return c.id;
    const [a, b] = c.edge, s = doc.objects.find((o) => ['segment', 'line'].includes(o.def[0]) && o.def.slice(1).sort().join() === [a, b].sort().join());
    return s ? s.id : push({ id: objName(), def: ['segment', a, b], hidden: true });
  }
  function pickPoint(w) {
    const p = nearPoint(w);
    if (p) return p;
    const c = curves(w);
    if (c.length > 1) {
      const n = doc.objects.length, id = crossing(curveId(c[0]), curveId(c[1]), w);
      if (id && G.dist(val.get(id) || { x: 1e9, y: 1e9 }, w) < R() * 1.5) return id;
      doc.objects.length = n; val = G.evaluate(doc);
    }
    if (c.length) {
      const id = curveId(c[0]), v = val.get(id);
      const t = v.type === 'circle' ? Math.atan2(w.y - v.c.y, w.x - v.c.x) * 180 / Math.PI : G.dot(G.sub(w, v.p), G.sub(v.q, v.p)) / G.dot(G.sub(v.q, v.p), G.sub(v.q, v.p));
      return point(['on', id, Math.round(t * 1e4) / 1e4]);
    }
    return point(['free', ...snap(w)]);
  }
  const snap = (w) => { const k = $('bd-snap').checked ? 4 : 100; return [Math.round(w.x * k) / k, Math.round(w.y * k) / k]; };
  function triangleAt(w) {
    const inside = (pts) => { const s = pts.map((p, i) => Math.sign(G.cross(G.sub(pts[(i + 1) % 3], p), G.sub(w, p)))); return s.every((x) => x >= 0) || s.every((x) => x <= 0); };
    const t = visible().filter((o) => o.def[0] === 'polygon' && o.def.length === 4).reverse().find((o) => inside(val.get(o.id).pts) || curves(w).some((c) => c.id === o.id));
    return t && t.def.slice(1);
  }

  /* ---------- النقر بأدوات الهندسة ---------- */
  function click(w) {
    const t = TOOLS.get(tool), before = JSON.stringify(doc);
    if (t.need === 'tri') {
      let abc = !picks.length && !nearPoint(w) && triangleAt(w);
      if (!abc) { const p = pickPoint(w); if (!picks.includes(p)) picks.push(p); if (picks.length === 3) abc = picks; }
      if (abc) { t.make(abc); picks = []; }
    } else if (t.need === '*') {
      const p = nearPoint(w);
      if (p && p === picks[0] && picks.length >= 3) { t.make(picks); picks = []; }
      else { const q = pickPoint(w); if (!picks.includes(q)) picks.push(q); }
    } else if (t.need === 'oo') {
      const c = curves(w).find((x) => x.edge || !picks.includes(x.id));
      if (!c) return say('انقر مستقيماً أو دائرة');
      const id = curveId(c); if (!picks.includes(id)) picks.push(id);
      if (picks.length === 2) { t.make(picks, w); picks = []; }
    } else {
      const p = pickPoint(w); if (!picks.includes(p)) picks.push(p);
      if (picks.length === t.need.length) { t.make(picks); picks = []; }
    }
    val = G.evaluate(doc); commit(before); render();
  }

  /* ---------- الرسم ---------- */
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const f = (n) => Math.round(n * 100) / 100;
  const xy = (p) => { const q = toS(p); return `${f(q.x)},${f(q.y)}`; };
  const OFF = { right: [9, 5, 'start'], 'above right': [6, -7, 'start'], above: [0, -10, 'middle'], 'above left': [-6, -7, 'end'], left: [-9, 5, 'end'], 'below left': [-6, 17, 'end'], below: [0, 20, 'middle'], 'below right': [6, 17, 'start'] };
  const head = (g, a, b, col, size) => {
    const u = Math.atan2(b.y - a.y, b.x - a.x), s = size || 12, h = [0.4, -0.4].map((k) => `${f(b.x - s * Math.cos(u + k))},${f(b.y - s * Math.sin(u + k))}`);
    el('polygon', { points: `${f(b.x)},${f(b.y)} ${h.join(' ')}`, fill: col }, g);
  };

  function label(g, id, p, dir) {
    const s = toS(p), [dx, dy, anchor] = OFF[dir];
    const t = el('text', { x: f(s.x + dx), y: f(s.y + dy), 'text-anchor': anchor, 'font-family': 'Cambria, Times New Roman, serif', 'font-style': 'italic', 'font-size': 18, fill: '#0B2545' }, g);
    const m = /^([A-Za-z]+?)_?(\d+|_[A-Za-z0-9]+)?('*)$/.exec(id.replace(/_(?=\d)/, ''));
    if (!m) { t.textContent = id; return; }
    t.textContent = m[1] + m[3].replace(/'/g, '′');
    if (m[2]) { const sub = el('tspan', { 'font-size': 12, dy: 4 }, t); sub.textContent = m[2].replace('_', ''); }
  }

  function drawShape(g, o, v, st) {
    if (v.type === 'rect') { const a = toS({ x: v.x, y: v.y + v.h }); el('rect', Object.assign({ x: f(a.x), y: f(a.y), width: f(v.w * view.s), height: f(v.h * view.s) }, st), g); }
    else if (v.type === 'ellipse') { const c = toS({ x: v.x + v.w / 2, y: v.y + v.h / 2 }); el('ellipse', Object.assign({ cx: f(c.x), cy: f(c.y), rx: f(v.w / 2 * view.s), ry: f(v.h / 2 * view.s) }, st), g); }
    else if (v.type === 'arrow') {
      const a = toS(v.p), b = toS(v.q), h = o.heads || '>', size = 8 + 2.5 * (o.width || 1.4);
      el('line', Object.assign({ x1: f(a.x), y1: f(a.y), x2: f(b.x), y2: f(b.y) }, st, { fill: 'none' }), g);
      if (h !== '-') head(g, a, b, st.stroke, size);
      if (h === '<>') head(g, b, a, st.stroke, size);
    } else if (v.type === 'label') {
      const s = toS(v), arabic = /[؀-ۿ]/.test(o.text || '');
      const t = el('text', { x: f(s.x), y: f(s.y + 0.16 * view.s), 'text-anchor': 'middle', 'font-family': arabic ? 'Amiri, Noto Naskh Arabic, serif' : 'Cambria, Times New Roman, serif', 'font-size': f(0.42 * view.s), fill: o.color || '#1f2a3a', direction: arabic ? 'rtl' : 'ltr' }, g);
      t.textContent = labelText(o.text) || 'نص';
      if (!o.text) t.setAttribute('opacity', 0.4);
    } else if (v.type === 'fig') {
      const p = figPic(o);
      if (!p) { const b = toS(v); const t = el('text', { x: f(b.x), y: f(b.y), fill: '#B5303A', 'font-size': 14 }, g); t.textContent = 'شكل ببيانات غير صالحة'; return; }
      const a = toS({ x: v.x + v.k * (p.box[0] - 0.25), y: v.y + v.k * (p.box[3] + 0.25) });
      el('image', { href: p.url, x: f(a.x), y: f(a.y), width: f(v.k * p.W / 40 * view.s), height: f(v.k * p.H / 40 * view.s), preserveAspectRatio: 'none' }, g);
    }
  }

  function drawFigure(g, live) {
    const vis = G.visiblePoints(doc, val), dirs = G.labelDirs(doc, val);
    const pointsG = el('g', {});
    for (const o of visible()) {
      const v = val.get(o.id), on = live && (sel === o.id || picks.includes(o.id)), shape = isShape(o);
      const col = o.color || '#1f2a3a';
      const st = { fill: o.fill || 'none', stroke: on && !shape ? '#E9A93B' : col, 'stroke-width': f((o.width || 1) * 1.4 + (on && !shape ? 1.6 : 0)) };
      if (o.dash) st['stroke-dasharray'] = '7 5';
      if (shape) { drawShape(g, o, v, st); continue; }
      if (v.type === 'polygon') el('polygon', Object.assign({ points: v.pts.map(xy).join(' ') }, st), g);
      else if (v.type === 'line') {
        const [t0, t1] = G.extent(v, vis), d = G.sub(v.q, v.p), a = toS(G.add(v.p, G.mul(d, t0))), b = toS(G.add(v.p, G.mul(d, t1)));
        el('line', Object.assign({ x1: f(a.x), y1: f(a.y), x2: f(b.x), y2: f(b.y) }, st), g);
        if (v.kind === 'vector') head(g, a, b, st.stroke);
      } else if (v.type === 'circle') { const c = toS(v.c); el('circle', Object.assign({ cx: f(c.x), cy: f(c.y), r: f(v.r * view.s) }, st), g); }
      else if (v.type === 'rightangle' || v.type === 'angle') {
        const u = G.sub(v.a, v.o), w = G.sub(v.b, v.o), lu = G.len(u), lw = G.len(w);
        if (!lu || !lw) continue;
        st.fill = 'none';
        if (v.type === 'rightangle') {
          const p = G.add(v.o, G.mul(u, 0.25 / lu)), q = G.add(v.o, G.mul(w, 0.25 / lw));
          el('polyline', Object.assign({ points: [p, G.sub(G.add(p, q), v.o), q].map(xy).join(' ') }, st), g);
        } else {
          const a = toS(G.add(v.o, G.mul(u, 0.6 / lu))), b = toS(G.add(v.o, G.mul(w, 0.6 / lw))), r = f(0.6 * view.s);
          el('path', Object.assign({ d: `M${f(a.x)},${f(a.y)} A${r},${r} 0 0 ${G.cross(u, w) >= 0 ? 0 : 1} ${f(b.x)},${f(b.y)}` }, st), g);
        }
      } else if (v.type === 'ticks') {
        const d = G.sub(v.b, v.a), u = G.mul(d, 1 / (G.len(d) || 1)), n = { x: -u.y, y: u.x }, k = Math.min(3, Math.max(1, v.n));
        for (let i = 0; i < k; i++) {
          const c = G.add(G.mid(v.a, v.b), G.mul(u, (i - (k - 1) / 2) * 0.09)), a = toS(G.add(c, G.mul(n, 0.12))), b = toS(G.sub(c, G.mul(n, 0.12)));
          el('line', Object.assign({ x1: f(a.x), y1: f(a.y), x2: f(b.x), y2: f(b.y) }, st), g);
        }
      } else if (v.type === 'point') {
        const s = toS(v), movable = o.def[0] === 'free' || o.def[0] === 'on';
        el('circle', { cx: f(s.x), cy: f(s.y), r: on ? 6 : 3.4, fill: on ? '#E9A93B' : movable ? '#0E7C86' : '#1f2a3a' }, pointsG);
        label(pointsG, o.id, v, dirs.get(o.id));
      }
    }
    g.appendChild(pointsG);
  }

  /* مقابض الكائن الحر المحدد (بإحداثيات الشاشة) */
  function handles(o) {
    const v = val.get(o.id);
    if (!v) return [];
    if (v.type === 'arrow') return [toS(v.p), toS(v.q)];
    if (v.type === 'label') return [];
    const b = boxOf(o);
    return [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(([x, y]) => toS({ x, y }));
  }
  function drawSelection() {
    const o = sel && byId(sel);
    if (!isShape(o) || !val.get(o.id)) return;
    const g = el('g', { 'pointer-events': 'none' }, svg), b = boxOf(o), a = toS({ x: b[0], y: b[3] }), c = toS({ x: b[2], y: b[1] });
    el('rect', { x: f(a.x - 5), y: f(a.y - 5), width: f(c.x - a.x + 10), height: f(c.y - a.y + 10), fill: 'none', stroke: '#E9A93B', 'stroke-dasharray': '5 4', 'stroke-width': 1.3 }, g);
    for (const h of handles(o)) el('rect', { x: f(h.x - 5), y: f(h.y - 5), width: 10, height: 10, rx: 2, fill: '#fff', stroke: '#d08a12', 'stroke-width': 1.6 }, g);
  }

  function drawGrid() {
    const { width: w, height: h } = svg.getBoundingClientRect();
    const g = el('g', { stroke: '#e6e9ef', 'stroke-width': 1 }, svg);
    for (let x = ((view.ox % view.s) + view.s) % view.s; x < w; x += view.s) el('line', { x1: f(x), y1: 0, x2: f(x), y2: h }, g);
    for (let y = ((view.oy % view.s) + view.s) % view.s; y < h; y += view.s) el('line', { x1: 0, y1: f(y), x2: w, y2: f(y) }, g);
  }

  const KIND_NAME = { rect: 'مستطيل', ellipse: 'قطع ناقص', arrow: 'سهم', label: 'نص', fig: 'شكل', polygon: 'مضلع', circle: 'دائرة', segment: 'قطعة', line: 'مستقيم', ray: 'نصف مستقيم', vector: 'شعاع' };
  function render() {
    svg.textContent = '';
    if ($('bd-grid').checked) drawGrid();
    drawFigure(el('g', {}, svg), true);
    drawSelection();
    const t = TOOLS.get(tool);
    $('bd-hint').textContent = t.label + ' — ' + (t.hint || (t.need === 'tri' ? 'انقر داخل المثلث، أو انقر رؤوسه الثلاثة.' : 'انقر ' + t.need.length + ' نقاط (تُنشأ إن لم توجد).')) + (picks.length ? ' — المحدد: ' + picks.length : '');
    document.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === tool));
    svg.style.cursor = tool === 'move' ? 'default' : tool === 'text' ? 'text' : 'crosshair';
    props();
    $('bd-undo').disabled = !undo.length; $('bd-redo').disabled = !redo.length;
    code();
  }

  /* شريط السياق: يظهر فوق الكائن المحدد بما يناسبه فقط */
  function props() {
    const o = sel && byId(sel);
    $('bd-props').hidden = !o;
    if (!o) return;
    const kind = G.kindOf(o), op = o.def[0], isPoint = kind === 'point';
    $('bd-sel').textContent = isPoint ? 'نقطة ' + o.id : KIND_NAME[op] || 'كائن';
    $('bd-rename-row').hidden = !isPoint;
    if (document.activeElement !== $('bd-name')) $('bd-name').value = o.id;
    $('bd-text-row').hidden = op !== 'label';
    if (document.activeElement !== $('bd-text')) $('bd-text').value = o.text || '';
    $('bd-fills').hidden = !['rect', 'ellipse', 'polygon', 'circle'].includes(op) && !(kind === 'circle');
    $('bd-heads').hidden = op !== 'arrow';
    $('bd-figedit').hidden = op !== 'fig';
    $('bd-widths').hidden = isPoint || op === 'label' || op === 'fig';
    $('bd-dashrow').hidden = isPoint || op === 'label' || op === 'fig';
    $('bd-colors').hidden = op === 'fig';
    $('bd-dash').checked = !!o.dash;
    $('bd-color').value = o.color || '#1f2a3a';
    const mark = (box, attr, cur) => box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset[attr] === String(cur)));
    mark($('bd-colors'), 'c', o.color || '#1f2a3a');
    mark($('bd-fills'), 'c', o.fill || '');
    mark($('bd-widths'), 'w', o.width || 0);
    mark($('bd-heads'), 'h', o.heads || '>');
  }

  /* ---------- التصدير ---------- */
  function exportCode() { return X[$('bd-mode').value](doc, { full: $('bd-full').checked }); }
  function code() {
    if (drag || !document.body.classList.contains('bd-showcode')) return;
    try { $('bd-code').value = doc.objects.length ? exportCode() : ''; } catch (e) { $('bd-code').value = '% ' + e.message; }
  }
  let toastT;
  function say(m) { const t = $('bd-toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2500); }
  const download = (name, blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };

  /* صورة مقصوصة على حدود الشكل، بلا شبكة */
  function figureSvg() {
    const s = el('svg', { xmlns: NS, direction: 'ltr' }), g = el('g', {}, s);
    drawFigure(g, false);
    document.body.appendChild(s); const b = g.getBBox(); s.remove();
    const p = 10, w = Math.ceil(b.width + 2 * p), h = Math.ceil(b.height + 2 * p);
    s.setAttribute('viewBox', `${f(b.x - p)} ${f(b.y - p)} ${w} ${h}`); s.setAttribute('width', w); s.setAttribute('height', h);
    return { text: new XMLSerializer().serializeToString(s), w, h };
  }
  function png() {
    const { text, w, h } = figureSvg(), img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = w * 3; c.height = h * 3;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => download('figure.png', b));
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
  }

  /* توسيط الشكل */
  function fit() {
    const pts = [];
    for (const o of visible()) {
      const v = val.get(o.id);
      if (v.type === 'point') pts.push(v);
      else if (v.type === 'circle') pts.push({ x: v.c.x - v.r, y: v.c.y - v.r }, { x: v.c.x + v.r, y: v.c.y + v.r });
      else if (isShape(o)) { const b = boxOf(o); pts.push({ x: b[0], y: b[1] }, { x: b[2], y: b[3] }); }
    }
    const { width: w, height: h } = svg.getBoundingClientRect();
    if (!pts.length) view = { s: 55, ox: w * 0.2, oy: h * 0.75 };
    else {
      const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const s = Math.max(15, Math.min(90, (w - 80) / (x1 - x0 || 1), (h - 80) / (y1 - y0 || 1)));
      view = { s, ox: w / 2 - ((x0 + x1) / 2) * s, oy: h / 2 + ((y0 + y1) / 2) * s };
    }
    render();
  }
  function zoom(k, at) {
    const s = Math.max(12, Math.min(300, view.s * k)), r = s / view.s;
    view = { s, ox: at.x - (at.x - view.ox) * r, oy: at.y - (at.y - view.oy) * r };
    render();
  }
  const center = () => { const r = svg.getBoundingClientRect(); return { x: r.width / 2, y: r.height / 2 }; };

  /* ---------- إدراج من المكتبة ---------- */
  function insertFigure(fig) {
    const p = figPic({ tpl: fig.tpl, p: fig.p });
    if (!p) return say('تعذّر رسم الشكل');
    const c = toW(center()), r = svg.getBoundingClientRect(), bw = p.box[2] - p.box[0], bh = p.box[3] - p.box[1];
    const k = r2(Math.max(0.3, Math.min(1, (r.width * 0.55) / view.s / (bw || 1), (r.height * 0.6) / view.s / (bh || 1))));
    change(() => {
      const id = objName();
      push({ id, def: ['fig', r2(c.x - k * (p.box[0] + bw / 2)), r2(c.y - k * (p.box[1] + bh / 2)), k], tpl: fig.tpl, p: Object.assign({}, fig.p) });
      sel = id; tool = 'move';
    });
  }
  function openGallery() {
    GAL.open({
      onFigure: (fig) => insertFigure(fig),
      onBoard: (d) => {
        if (!d.objects.length) { change(() => { doc.objects = []; sel = null; }); tool = 'move'; render(); return; }
        const had = doc.objects.length;
        change(() => load(d)); tool = 'move'; fit();
        if (had) say('استُبدل اللوح — «تراجع» يعيد ما كان');
      },
    });
  }
  function editFigure(o) {
    GAL.edit({ tpl: o.tpl, p: o.p }, (fig) => change(() => { o.p = Object.assign({}, fig.p); }), 'تطبيق');
  }

  /* ---------- السحب ---------- */
  const DRAW_DEF = {
    rect: (a, b) => ['rect', a[0], a[1], r2(b[0] - a[0]), r2(b[1] - a[1])],
    ellipse: (a, b) => ['ellipse', a[0], a[1], r2(b[0] - a[0]), r2(b[1] - a[1])],
    arrow: (a, b) => ['arrow', a[0], a[1], b[0], b[1]],
  };
  function moveShape(o, d0, dx, dy) {
    const s = snap({ x: d0[1] + dx, y: d0[2] + dy }), ex = s[0] - d0[1], ey = s[1] - d0[2];
    o.def = d0.slice();
    o.def[1] = s[0]; o.def[2] = s[1];
    if (d0[0] === 'arrow') { o.def[3] = r2(d0[3] + ex); o.def[4] = r2(d0[4] + ey); }
  }
  function resize(o, d0, box0, h, w) {
    const op = d0[0];
    if (op === 'arrow') { const s = snap(w); o.def = d0.slice(); o.def[h ? 3 : 1] = s[0]; o.def[h ? 4 : 2] = s[1]; return; }
    const corners = [[box0[0], box0[1]], [box0[2], box0[1]], [box0[2], box0[3]], [box0[0], box0[3]]], A = corners[(h + 2) % 4], C = corners[h];
    if (op === 'rect' || op === 'ellipse') { const s = snap(w); o.def = [op, A[0], A[1], r2(s[0] - A[0]), r2(s[1] - A[1])]; return; }
    if (op === 'fig') {
      const p = figPic(o); if (!p) return;
      const d = [C[0] - A[0], C[1] - A[1]], n = d[0] * d[0] + d[1] * d[1];
      const ratio = n ? ((w.x - A[0]) * d[0] + (w.y - A[1]) * d[1]) / n : 1;
      const k = r2(Math.max(0.15, Math.min(5, d0[3] * ratio)));
      const at = [[p.box[0], p.box[1]], [p.box[2], p.box[1]], [p.box[2], p.box[3]], [p.box[0], p.box[3]]][(h + 2) % 4];
      o.def = ['fig', r2(A[0] - k * at[0]), r2(A[1] - k * at[1]), k];
    }
  }

  svg.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const m = mouse(e), w = toW(m), before = JSON.stringify(doc);
    svg.setPointerCapture(e.pointerId);
    const t = TOOLS.get(tool);
    if (t.need === 'drag') {
      const a = snap(w), id = objName();
      push({ id, def: DRAW_DEF[tool](a, a) });
      drag = { mode: 'draw', id, a, before, from: m };
      sel = id; render(); return;
    }
    if (t.need === 'text') {
      const s = snap(w), id = objName();
      change(() => { push({ id, def: ['label', s[0], s[1]], text: '' }); sel = id; tool = 'move'; });
      $('bd-text').focus();
      return;
    }
    if (tool !== 'move') return click(w);
    // 1) مقبض الكائن المحدد
    const cur = sel && byId(sel);
    if (isShape(cur)) {
      const h = handles(cur).findIndex((p) => Math.abs(p.x - m.x) <= 8 && Math.abs(p.y - m.y) <= 8);
      if (h >= 0) { drag = { mode: 'handle', id: cur.id, h, d0: cur.def.slice(), box0: boxOf(cur), before }; return; }
    }
    // 2) نقطة، 3) خط أو دائرة، 4) شكل حر، 5) علامة، 6) داخل مضلع، 7) الفراغ
    const p = nearPoint(w), po = p && byId(p);
    if (p) { sel = p; drag = { mode: 'point', id: po.def[0] === 'free' || po.def[0] === 'on' ? p : null, before }; return render(); }
    const c = curves(w)[0];
    if (c) { sel = c.id; drag = { mode: 'none', before }; return render(); }
    const s = shapeAt(w);
    if (s) { sel = s; drag = { mode: 'shape', id: s, w0: w, d0: byId(s).def.slice(), before }; return render(); }
    const mark = visible().find((q) => { const v = val.get(q.id); return G.kindOf(q) === 'mark' && G.dist(v.o || G.mid(v.a, v.b), w) < R() * 2.5; });
    if (mark) { sel = mark.id; drag = { mode: 'none', before }; return render(); }
    const poly = polygonAt(w);
    if (poly) {
      sel = poly.id;
      const free = [...new Set(poly.def.slice(1))].map(byId).filter((q) => q.def[0] === 'free');
      drag = { mode: 'poly', w0: w, pts: free.map((q) => [q, q.def.slice()]), before };
      return render();
    }
    sel = null;
    drag = { mode: 'pan', from: m, ox: view.ox, oy: view.oy, before };
    render();
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const m = mouse(e), w = toW(m), o = drag.id && byId(drag.id);
    if (drag.mode === 'pan') { view.ox = drag.ox + m.x - drag.from.x; view.oy = drag.oy + m.y - drag.from.y; return render(); }
    if (drag.mode === 'draw') { o.def = DRAW_DEF[o.def[0]](drag.a, snap(w)); drag.moved = true; }
    else if (drag.mode === 'shape') moveShape(o, drag.d0, w.x - drag.w0.x, w.y - drag.w0.y);
    else if (drag.mode === 'handle') resize(o, drag.d0, drag.box0, drag.h, w);
    else if (drag.mode === 'poly') {
      const d = snap({ x: w.x - drag.w0.x, y: w.y - drag.w0.y });
      for (const [q, d0] of drag.pts) q.def = ['free', r2(d0[1] + d[0]), r2(d0[2] + d[1])];
    } else if (drag.mode === 'point' && o) {
      if (o.def[0] === 'free') o.def = ['free', ...snap(w)];
      else {
        const v = val.get(o.def[1]); if (!v) return;
        const d = v.type === 'line' && G.sub(v.q, v.p);
        o.def = ['on', o.def[1], Math.round((d ? G.dot(G.sub(w, v.p), d) / G.dot(d, d) : Math.atan2(w.y - v.c.y, w.x - v.c.x) * 180 / Math.PI) * 1e4) / 1e4];
      }
    } else return;
    val = G.evaluate(doc); render();
  });
  const end = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.mode === 'draw') {
      const o = byId(d.id), b = boxOf(o) || [0, 0, 0, 0];
      // نقرة بلا سحب: شكل بحجم معقول
      if (b[2] - b[0] < 0.3 && b[3] - b[1] < 0.3) o.def = DRAW_DEF[o.def[0]](d.a, [d.a[0] + 3, d.a[1] + (o.def[0] === 'arrow' ? 0 : 2)]);
      val = G.evaluate(doc); tool = 'move'; sel = d.id;
    }
    commit(d.before); render();
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('dblclick', (e) => {
    const w = toW(mouse(e)), s = shapeAt(w), o = s && byId(s);
    if (!o) return;
    if (o.def[0] === 'fig') editFigure(o);
    else if (o.def[0] === 'label') { sel = s; render(); $('bd-text').focus(); $('bd-text').select(); }
  });
  svg.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, mouse(e)); }, { passive: false });

  /* ---------- الأزرار ---------- */
  const libBtn = document.createElement('button');
  libBtn.type = 'button'; libBtn.className = 'bd-libbtn gold'; libBtn.onclick = openGallery;
  window.MihbaraIcons.apply(libBtn, 'shapes', 'مكتبة الأشكال: دوال، جداول، احتمالات، إحصاء، مجسمات…', 'مكتبة الأشكال');
  $('bd-lib').appendChild(libBtn);
  for (const [title, tools] of GROUPS) {
    const d = document.createElement('details'); d.open = true;
    d.innerHTML = '<summary></summary><div class="bd-tools"></div>';
    d.firstChild.textContent = title;
    for (const t of tools) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.tool = t.id;
      window.MihbaraIcons.apply(b, t.id, t.label);
      b.onclick = () => { tool = t.id; picks = []; if (t.id !== 'move') sel = null; render(); };
      d.lastChild.appendChild(b);
    }
    $('bd-lib').appendChild(d);
  }

  document.querySelectorAll('[data-ic]').forEach((b) => window.MihbaraIcons.apply(b, b.dataset.ic, b.title, b.dataset.cap));
  $('bd-codebtn').onclick = () => {
    const open = document.body.classList.toggle('bd-showcode');
    $('bd-codebtn').setAttribute('aria-pressed', open);
    render();
  };
  $('bd-gallery').onclick = openGallery;
  $('bd-undo').onclick = () => step(undo, redo);
  $('bd-redo').onclick = () => step(redo, undo);
  $('bd-zin').onclick = () => zoom(1.2, center());
  $('bd-zout').onclick = () => zoom(1 / 1.2, center());
  $('bd-fit').onclick = fit;
  $('bd-grid').onchange = render;
  $('bd-mode').onchange = code; $('bd-full').onchange = code;
  $('bd-clear').onclick = () => { if (doc.objects.length) { change(() => { doc.objects = []; sel = null; picks = []; }); say('أُفرغ اللوح — «تراجع» يعيده'); } };
  $('bd-example').onclick = () => {
    change(() => {
      doc.objects = []; sel = null; picks = []; val = new Map();
      const A = point(['free', 0, 0]), B = point(['free', 8, 0]), C = point(['free', 2.25, 6.5]);
      put(['polygon', A, B, C]);
      for (const id of ['altitudes', 'circum', 'nine', 'euler']) TOOLS.get(id).make([A, B, C]);
      tool = 'move';
    });
    fit();
  };
  $('bd-copy').onclick = () => navigator.clipboard.writeText($('bd-code').value).then(() => say('نُسخ الكود'), () => { $('bd-code').select(); say('حدّدنا الكود: انسخه بـ Ctrl+C'); });
  $('bd-tex').onclick = () => download('figure.tex', new Blob([X[$('bd-mode').value](doc, { full: true })], { type: 'text/plain' }));
  $('bd-svgdl').onclick = () => download('figure.svg', new Blob([figureSvg().text], { type: 'image/svg+xml' }));
  $('bd-png').onclick = png;
  $('bd-import').onclick = () => { $('bd-paste').value = ''; $('bd-dlg').showModal(); };
  $('bd-dlg').addEventListener('close', () => {
    if ($('bd-dlg').returnValue !== 'ok') return;
    try {
      const d = X.fromCode($('bd-paste').value);
      if (!d) return say('لا يوجد في الكود سطر %mihbara');
      change(() => load(d)); fit();
    } catch (e) { say('تعذّرت قراءة الكود: ' + e.message); }
  });

  /* شريط السياق */
  const edit = (fn) => { const o = sel && byId(sel); if (o) change(() => fn(o)); };
  const swatch = (box, list, attr, title, apply) => {
    for (const [v, name] of list) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'bd-sw'; b.dataset[attr] = v; b.title = name; b.setAttribute('aria-label', name);
      if (attr === 'c' && v) b.style.setProperty('--sw', v);
      if (!v && attr === 'c') b.innerHTML = window.MihbaraIcons.svg('nofill', 18);
      if (attr === 'w') b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 12h18" stroke="currentColor" stroke-width="${[1, 2, 4][list.findIndex((x) => x[0] === v)]}"/></svg>`;
      if (attr === 'h') b.textContent = name;
      b.onclick = () => edit((o) => apply(o, v));
      box.appendChild(b);
    }
  };
  swatch($('bd-colors'), COLORS.map((c, i) => [c, ['أسود', 'أحمر', 'أخضر مزرق', 'أزرق', 'ذهبي', 'أخضر'][i]]), 'c', 'اللون', (o, v) => { if (v === '#1f2a3a') delete o.color; else o.color = v; });
  $('bd-colors').appendChild($('bd-color'));
  swatch($('bd-fills'), [['', 'بلا تعبئة'], ...FILLS.map((c) => [c, 'تعبئة'])], 'c', 'التعبئة', (o, v) => { if (v) o.fill = v; else delete o.fill; });
  swatch($('bd-widths'), WIDTHS, 'w', 'السمك', (o, v) => { if (v) o.width = v; else delete o.width; });
  swatch($('bd-heads'), [['>', '⟶'], ['<>', '⟷'], ['-', '—']], 'h', 'الرأس', (o, v) => { if (v === '>') delete o.heads; else o.heads = v; });
  $('bd-dash').onchange = (e) => edit((o) => { if (e.target.checked) o.dash = true; else delete o.dash; });
  $('bd-color').onchange = (e) => edit((o) => { o.color = e.target.value; });
  $('bd-text').oninput = (e) => { const o = sel && byId(sel); if (o && o.def[0] === 'label') { o.text = e.target.value.slice(0, 200); render(); } };
  $('bd-text').onfocus = () => { $('bd-text').dataset.before = JSON.stringify(doc); };
  $('bd-text').onchange = () => { commit($('bd-text').dataset.before || ''); render(); };
  $('bd-text').onkeydown = (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); $('bd-text').blur(); } };
  $('bd-figedit').onclick = () => { const o = sel && byId(sel); if (o && o.def[0] === 'fig') editFigure(o); };
  $('bd-hide').onclick = () => edit((o) => { o.hidden = true; sel = null; });
  $('bd-del').onclick = () => edit((o) => { doc = G.remove(doc, o.id); sel = null; });
  $('bd-dup').onclick = duplicate;
  $('bd-showall').onclick = () => change(() => doc.objects.forEach((o) => delete o.hidden));
  $('bd-name').onchange = (e) => edit((o) => {
    const n = e.target.value.trim(), old = o.id;
    if (n === old) return;
    if (!/^[A-Za-z][A-Za-z0-9_']{0,11}$/.test(n) || byId(n)) return say('اسم غير صالح أو مستعمل (حروف لاتينية)');
    for (const q of doc.objects) q.def = q.def.map((a, i) => (i && a === old ? n : a));
    o.id = n; sel = n;
  });

  function duplicate() {
    const o = sel && byId(sel);
    if (!o) return;
    const op = o.def[0];
    if (!isShape(o) && op !== 'free') return say('النسخ للأشكال الحرة والنقاط الحرة');
    change(() => {
      const c = JSON.parse(JSON.stringify(o));
      c.id = isShape(o) ? objName() : newName();
      c.def[1] = r2(c.def[1] + 0.5); c.def[2] = r2(c.def[2] - 0.5);
      if (op === 'arrow') { c.def[3] = r2(c.def[3] + 0.5); c.def[4] = r2(c.def[4] - 0.5); }
      push(c); sel = c.id;
    });
  }
  function nudge(dx, dy) {
    const o = sel && byId(sel);
    if (!o || !(isShape(o) || o.def[0] === 'free')) return;
    change(() => {
      o.def[1] = r2(o.def[1] + dx); o.def[2] = r2(o.def[2] + dy);
      if (o.def[0] === 'arrow') { o.def[3] = r2(o.def[3] + dx); o.def[4] = r2(o.def[4] + dy); }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey, st = e.shiftKey ? 1 : 0.25;
    if (mod && k === 'z') { e.preventDefault(); step(e.shiftKey ? redo : undo, e.shiftKey ? undo : redo); }
    else if (mod && k === 'y') { e.preventDefault(); step(redo, undo); }
    else if (mod && k === 'd') { e.preventDefault(); duplicate(); }
    else if (k === 'delete' || k === 'backspace') { e.preventDefault(); $('bd-del').click(); }
    else if (k === 'escape') { tool = 'move'; picks = []; sel = null; render(); }
    else if (k.startsWith('arrow') && sel) { e.preventDefault(); nudge(k === 'arrowleft' ? -st : k === 'arrowright' ? st : 0, k === 'arrowup' ? st : k === 'arrowdown' ? -st : 0); }
    else if (!mod && !e.altKey) {
      const short = { v: 'move', r: 'rect', o: 'ellipse', a: 'arrow', t: 'text', p: 'point', s: 'segment', l: 'line', c: 'circle', g: 'polygon' }[k];
      if (short) { tool = short; picks = []; render(); }
    }
  });
  window.addEventListener('resize', render);

  if (EMBED) {
    const send = (m) => window.parent.postMessage(m, location.origin);
    $('bd-embed').hidden = false; $('bd-brand').hidden = true;
    $('bd-done').onclick = () => send({ mihbara: 'save', doc, svg: visible().length ? figureSvg().text : '' });
    $('bd-cancel').onclick = () => send({ mihbara: 'close' });
    window.addEventListener('message', (e) => {
      if (e.origin !== location.origin || e.source !== window.parent || !e.data || e.data.mihbara !== 'load') return;
      try { load(e.data.doc || { v: 1, objects: [] }); } catch (err) { say('تعذّرت قراءة الشكل'); }
      undo = []; redo = []; tool = 'move'; fit();
    });
    fit(); send({ mihbara: 'ready' });
    return;
  }
  try { const s = localStorage.getItem(KEY); if (s) load(JSON.parse(s)); } catch (e) { say('تعذّرت قراءة الشكل المحفوظ'); }
  fit();
})();
