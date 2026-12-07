/* محبرة البيان — مكتبة الأشكال الرياضية.
   كل قالب = دالة من وسائط بسيطة إلى «مشهد» (قطع، منحنيات، دوائر، تسميات) بوحدة cm و y نحو الأعلى.
   المشهد نفسه يُرسم SVG للشاشة ويُكتب TikZ للورقة، فيتطابقان دائماً. الشكل المحفوظ: { tpl, p } */
(function (root) {
  'use strict';
  const PI = Math.PI;
  const f = (n) => { const r = Math.round(n * 1000) / 1000; return String(r === 0 ? 0 : r); };

  /* ---------- محلّل العبارات (دون eval) ---------- */
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, abs: Math.abs };
  function compile(src) {
    const s = String(src).replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/π/g, 'pi').replace(/√/g, 'sqrt');
    const tk = s.match(/\d+(\.\d+)?|sqrt|sin|cos|tan|ln|log|exp|abs|pi|[xe]|[-+*/^()]|./g) || [];
    let i = 0;
    const bad = () => { throw new Error('عبارة غير مفهومة: ' + src); };
    const peek = () => tk[i];
    const startsAtom = (t) => t !== undefined && /^(\d|[xe(]|pi|sqrt|sin|cos|tan|ln|log|exp|abs)/.test(t);
    function atom() {
      const t = tk[i++];
      if (t === undefined) bad();
      if (/^\d/.test(t)) { const v = +t; return () => v; }
      if (t === 'x') return (x) => x;
      if (t === 'e') return () => Math.E;
      if (t === 'pi') return () => PI;
      if (FN[t]) { const a = power(); return (x) => FN[t](a(x)); }
      if (t === '(') { const a = sum(); if (tk[i++] !== ')') bad(); return a; }
      return bad();
    }
    function power() {
      const a = atom();
      if (peek() === '^') { i++; const b = unary(); return (x) => Math.pow(a(x), b(x)); }
      return a;
    }
    function unary() {
      if (peek() === '-') { i++; const a = unary(); return (x) => -a(x); }
      if (peek() === '+') { i++; return unary(); }
      return power();
    }
    function product() {
      let a = unary();
      for (;;) {
        const t = peek(), l = a;
        if (t === '*' || t === '/') { i++; const b = unary(); a = t === '*' ? (x) => l(x) * b(x) : (x) => l(x) / b(x); }
        else if (startsAtom(t)) { const b = power(); a = (x) => l(x) * b(x); }
        else return a;
      }
    }
    function sum() {
      let a = product();
      while (peek() === '+' || peek() === '-') { const t = tk[i++], l = a, b = product(); a = t === '+' ? (x) => l(x) + b(x) : (x) => l(x) - b(x); }
      return a;
    }
    if (!tk.length || tk.length > 200) bad();
    const out = sum();
    if (i !== tk.length) bad();
    return out;
  }

  /* ---------- التسميات ---------- */
  const safeTex = (s) => String(s == null ? '' : s).slice(0, 60)
    .replace(/\\(input|include|write|openout|openin|read|catcode|def|let|csname|usepackage|special|loop|newcommand)[a-zA-Z]*/g, '')
    .replace(/[%#&$]/g, '').replace(/\\+$/, '');
  const balanced = (s) => { let d = 0; for (const c of s.replace(/\\[{}]/g, '')) { if (c === '{') d++; if (c === '}') d--; if (d < 0) return false; } return d === 0; };
  const tex = (s) => { const t = safeTex(s); return balanced(t) ? t : t.replace(/[{}]/g, ''); };
  const num = (s) => { const m = /^\s*(-?\d+(?:[.,]\d+)?)\s*(?:\/\s*(\d+(?:[.,]\d+)?))?\s*$/.exec(String(s)); return m ? +m[1].replace(',', '.') / (m[2] ? +m[2].replace(',', '.') : 1) : NaN; };
  const list = (s, max) => String(s == null ? '' : s).split(/[;،]|,(?!\d)|\s{2,}/).map((x) => x.trim()).filter(Boolean).slice(0, max || 12);
  const inftyTex = (s) => tex(s).replace(/∞/g, '\\infty ').replace(/\binf\b/g, '\\infty ').trim();
  /* نسخة مقروءة للشاشة من LaTeX بسيط */
  const UNI = { infty: '∞', alpha: 'α', beta: 'β', pi: 'π', theta: 'θ', Delta: 'Δ', Omega: 'Ω', cup: '∪', cap: '∩', in: '∈', mathbb: '', overline: '', bar: '', times: '×', leq: '≤', geq: '≥', mid: '|', ell: 'ℓ', lambda: 'λ', mu: 'μ', sigma: 'σ', vec: '', overrightarrow: '', mathrm: '', text: '', dfrac: '', frac: '', cdot: '·', sqrt: '√', emptyset: '∅' };
  const pairs = (a, b) => Object.fromEntries([...a].map((c, i) => [c, [...b][i]]));
  const SUP = pairs('0123456789+-−=()nxi', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁼⁽⁾ⁿˣⁱ'), SUB = pairs('0123456789+-−=()aeoxnimk', '₀₁₂₃₄₅₆₇₈₉₊₋₋₌₍₎ₐₑₒₓₙᵢₘₖ');
  function uni(s) {
    let t = String(s).replace(/\\%/g, '%').replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\(overline|bar)\{(\w)\}/g, '$2̄').replace(/\\(overrightarrow|vec)\{(\w+)\}/g, '$2⃗');
    t = t.replace(/\\([a-zA-Z]+)/g, (m, c) => (UNI[c] !== undefined ? UNI[c] : c)).replace(/\\[,;{} ]/g, ' ');
    // الأسس والأدلة بحروف يونيكود حين تكون كلها قابلة لذلك
    const script = (map) => (m, a, b) => { const s = a != null ? a : b; return [...s].every((c) => map[c]) ? [...s].map((c) => map[c]).join('') : (m[0] === '_' ? '' : '^') + s; };
    t = t.replace(/\^\{([^{}]*)\}|\^(\S)/g, script(SUP)).replace(/_\{([^{}]*)\}|_(\w)/g, script(SUB));
    return t.replace(/-/g, '−').replace(/[{}]/g, '').trim();
  }

  /* ---------- المشهد ---------- */
  function scene() {
    const items = [];
    const api = {
      items,
      line: (pts, o) => items.push({ k: 'line', pts, ...o }),
      seg: (a, b, o) => items.push({ k: 'line', pts: [a, b], ...o }),
      rect: (x0, y0, x1, y1, o) => items.push({ k: 'line', pts: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], closed: true, ...o }),
      circle: (c, r, o) => items.push({ k: 'ellipse', c, rx: r, ry: r, ...o }),
      ellipse: (c, rx, ry, o) => items.push({ k: 'ellipse', c, rx, ry, ...o }),
      dot: (c, o) => items.push({ k: 'ellipse', c, rx: 0.055, ry: 0.055, fill: 'ink', ...o }),
      text: (at, s, a, o) => items.push({ k: 'text', at, s, a: a || 'center', ...o }),
    };
    return api;
  }
  const COLORS = { ink: ['#1f2a3a', 'black'], gold: ['#E9A93B', 'orange!80!black'], teal: ['#0E7C86', 'teal'], red: ['#B5303A', 'red!75!black'], soft: ['#cfe8ea', 'teal!18'], warm: ['#fbe6bd', 'orange!22'], gray: ['#9aa4b5', 'gray!60'] };

  function bounds(items) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const add = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    for (const it of items) {
      if (it.k === 'line') it.pts.forEach((p) => add(...p));
      else if (it.k === 'ellipse') { add(it.c[0] - it.rx, it.c[1] - it.ry); add(it.c[0] + it.rx, it.c[1] + it.ry); }
      else {
        const w = uni(it.s).length * 0.2 + 0.1, [x, y] = it.at;
        const l = it.a.includes('right') ? 0 : it.a.includes('left') ? w : w / 2;
        add(x - l, y - 0.35); add(x - l + w, y + 0.35);
      }
    }
    return items.length ? [x0, y0, x1, y1] : [0, 0, 1, 1];
  }

  function toSvg(items) {
    const S = 40, [x0, y0, x1, y1] = bounds(items), P = 10;
    const W = Math.ceil((x1 - x0) * S + 2 * P), H = Math.ceil((y1 - y0) * S + 2 * P);
    const X = (x) => f((x - x0) * S + P), Y = (y) => f((y1 - y) * S + P);
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" direction="ltr">`];
    for (const it of items) {
      const col = COLORS[it.color || 'ink'][0], fill = it.fill ? COLORS[it.fill][0] : 'none';
      const st = `stroke="${it.noStroke ? 'none' : col}" stroke-width="${it.w || 1.4}" fill="${fill}"` + (it.dash ? ' stroke-dasharray="6 4"' : '');
      const head = (a, b) => {
        const u = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), px = +X(b[0]), py = +Y(b[1]);
        out.push(`<polygon points="${px},${py} ${f(px - 9 * Math.cos(u + 0.38))},${f(py - 9 * Math.sin(u + 0.38))} ${f(px - 9 * Math.cos(u - 0.38))},${f(py - 9 * Math.sin(u - 0.38))}" fill="${col}"/>`);
      };
      if (it.k === 'line') {
        out.push(`<${it.closed ? 'polygon' : 'polyline'} points="${it.pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}" ${st}/>`);
        const n = it.pts.length;
        if (it.arrow) head(it.pts[n - 2], it.pts[n - 1]);
        if (it.arrow === 'both') head(it.pts[1], it.pts[0]);
      } else if (it.k === 'ellipse') {
        if (it.from === undefined) out.push(`<ellipse cx="${X(it.c[0])}" cy="${Y(it.c[1])}" rx="${f(it.rx * S)}" ry="${f(it.ry * S)}" ${st}/>`);
        else {
          const at = (d) => [it.c[0] + it.rx * Math.cos(d * PI / 180), it.c[1] + it.ry * Math.sin(d * PI / 180)], a = at(it.from), b = at(it.to);
          out.push(`<path d="${it.sector ? `M${X(it.c[0])},${Y(it.c[1])} L` : 'M'}${X(a[0])},${Y(a[1])} A${f(it.rx * S)},${f(it.ry * S)} 0 ${it.to - it.from > 180 ? 1 : 0} 0 ${X(b[0])},${Y(b[1])}${it.sector ? ' Z' : ''}" ${st}/>`);
        }
      } else {
        const a = it.a, anchor = a.includes('right') ? 'start' : a.includes('left') ? 'end' : 'middle';
        const dx = a.includes('right') ? 4 : a.includes('left') ? -4 : 0, dy = a.includes('above') ? -5 : a.includes('below') ? 15 : 5;
        const s = uni(it.s);
        out.push(`<text x="${f(+X(it.at[0]) + dx)}" y="${f(+Y(it.at[1]) + dy)}" text-anchor="${anchor}" font-family="Cambria, 'Times New Roman', serif" font-size="${it.size || 15}" ${/^[a-zA-Z]/.test(s) ? 'font-style="italic" ' : ''}fill="${col}">${esc(s)}</text>`);
      }
    }
    out.push('</svg>');
    return out.join('');
  }

  function toTikz(items) {
    const L = ['\\begin{tikzpicture}[line width=0.6pt]'];
    const p = (q) => `(${f(q[0])},${f(q[1])})`;
    for (const it of items) {
      const col = COLORS[it.color || 'ink'][1];
      const o = [it.color && it.color !== 'ink' ? col : '', it.dash ? 'dashed' : '', it.w > 2 ? 'line width=1.2pt' : '', it.arrow === 'both' ? '<->' : it.arrow ? '->' : ''];
      const opt = (...extra) => { const s = [...o, ...extra].filter(Boolean).join(','); return s ? `[${s}]` : ''; };
      const cmd = it.noStroke ? '\\fill' : it.fill ? '\\filldraw' : '\\draw';
      const fill = it.fill ? (it.noStroke ? COLORS[it.fill][1] : 'fill=' + COLORS[it.fill][1]) : '';
      if (it.k === 'line') L.push(`  ${cmd}${opt(fill)} ${it.pts.map(p).join(' -- ')}${it.closed ? ' -- cycle' : ''};`);
      else if (it.k === 'ellipse') {
        if (it.from === undefined) L.push(`  ${cmd}${opt(fill)} ${p(it.c)} ellipse [x radius=${f(it.rx)}, y radius=${f(it.ry)}];`);
        else {
          const a = [it.c[0] + it.rx * Math.cos(it.from * PI / 180), it.c[1] + it.ry * Math.sin(it.from * PI / 180)];
          L.push(`  ${cmd}${opt(fill)} ${it.sector ? p(it.c) + ' -- ' : ''}${p(a)} arc [start angle=${f(it.from)}, end angle=${f(it.to)}, x radius=${f(it.rx)}, y radius=${f(it.ry)}]${it.sector ? ' -- cycle' : ''};`);
        }
      } else if (it.s !== '') {
        const arabic = /[؀-ۿ]/.test(it.s);
        const body = arabic ? `\\RL{${it.s.replace(/[\\{}%#&$_^~]/g, '')}}` : `$${it.s}$`;
        L.push(`  \\node${opt(it.a === 'center' ? '' : it.a, it.size && it.size < 15 ? 'font=\\small' : '')} at ${p(it.at)} {${body}};`);
      }
    }
    L.push('\\end{tikzpicture}');
    return L.join('\n') + '\n';
  }

  /* ---------- أدوات مشتركة ---------- */
  const clampN = (v, a, b, d) => { const n = num(v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
  function frame(p) {
    const x0 = clampN(p.xmin, -100, 100, -4), x1 = Math.max(clampN(p.xmax, -100, 100, 4), x0 + 0.5);
    const y0 = clampN(p.ymin, -100, 100, -3), y1 = Math.max(clampN(p.ymax, -100, 100, 5), y0 + 0.5);
    const ux = Math.min(1, 9 / (x1 - x0)), uy = Math.min(1, 8 / (y1 - y0));
    return { x0, x1, y0, y1, X: (x) => x * ux, Y: (y) => y * uy };
  }
  function axes(s, F, grid) {
    const { x0, x1, y0, y1, X, Y } = F, step = (a, b) => Math.max(1, Math.ceil((b - a) / 14));
    const sx = step(x0, x1), sy = step(y0, y1);
    const each = (a, b, k, fn) => { for (let v = Math.ceil(a / k) * k; v <= b + 1e-9; v += k) fn(v); };
    if (grid) {
      each(x0, x1, sx, (v) => s.seg([X(v), Y(y0)], [X(v), Y(y1)], { color: 'gray', w: 0.5 }));
      each(y0, y1, sy, (v) => s.seg([X(x0), Y(v)], [X(x1), Y(v)], { color: 'gray', w: 0.5 }));
    }
    const ax = Math.max(x0, Math.min(0, x1)), ay = Math.max(y0, Math.min(0, y1));
    s.seg([X(x0), Y(ay)], [X(x1) + 0.35, Y(ay)], { arrow: true });
    s.seg([X(ax), Y(y0)], [X(ax), Y(y1) + 0.35], { arrow: true });
    each(x0, x1, sx, (v) => { if (Math.abs(v - ax) > 1e-9) { s.seg([X(v), Y(ay) - 0.07], [X(v), Y(ay) + 0.07]); s.text([X(v), Y(ay)], String(v), 'below', { size: 12 }); } });
    each(y0, y1, sy, (v) => { if (Math.abs(v - ay) > 1e-9) { s.seg([X(ax) - 0.07, Y(v)], [X(ax) + 0.07, Y(v)]); s.text([X(ax), Y(v)], String(v), 'left', { size: 12 }); } });
    s.text([X(ax), Y(ay)], 'O', 'below left', { size: 12 });
    s.text([X(x1) + 0.35, Y(ay)], 'x', 'below', { size: 13 });
    s.text([X(ax), Y(y1) + 0.35], 'y', 'left', { size: 13 });
  }
  /* منحنى مقطَّع عند الأقطاب وخارج الإطار */
  function curve(s, F, fn, o) {
    const { x0, x1, y0, y1, X, Y } = F, N = 360;
    let part = [], prev = null;
    const flush = () => { if (part.length > 1) s.line(part, o); part = []; };
    for (let i = 0; i <= N; i++) {
      const x = x0 + (x1 - x0) * i / N, y = fn(x);
      const inside = Number.isFinite(y) && y >= y0 && y <= y1;
      if (inside && prev !== null && Math.abs(y - prev) > (y1 - y0) / 2) flush();
      if (inside) part.push([X(x), Y(y)]); else flush();
      prev = Number.isFinite(y) ? y : null;
    }
    flush();
  }

  /* جدول: عمود تسميات ثم قيم x وبينها مجالات */
  function tableFrame(s, xs, heights, labels) {
    const n = xs.length, cw = 2.1, lw = 2, W = lw + cw * (n - 1) + 1.2, H = heights.reduce((a, b) => a + b, 0);
    s.rect(0, 0, W, H);
    s.seg([lw, 0], [lw, H]);
    const col = (i) => lw + 0.6 + i * cw;
    let top = H; const mids = [];
    heights.forEach((h, k) => { mids.push(top - h / 2); top -= h; if (k < heights.length - 1) s.seg([0, top], [W, top]); });
    labels.forEach((l, k) => s.text([lw / 2, mids[k]], l, 'center'));
    xs.forEach((x, i) => s.text([col(i), mids[0]], inftyTex(x), 'center'));
    return { col, mids, W, H };
  }
  function signRow(s, T, y, rowH, signs, n) {
    // الإشارات بين القيم، و 0 أو || عند القيم الداخلية
    let j = 0;
    for (let i = 0; i < n - 1; i++) {
      const sg = signs[j++] || '+';
      s.text([(T.col(i) + T.col(i + 1)) / 2, y], sg === '-' ? '-' : '+', 'center');
      if (i < n - 2) {
        const m = ['0', '||', '|'].includes(signs[j]) ? signs[j++] : '';
        const x = T.col(i + 1);
        if (m === '0') { s.seg([x, y + rowH / 2], [x, y - rowH / 2], { dash: true, color: 'gray' }); s.text([x, y], '0', 'center'); }
        else if (m === '||') { s.seg([x - 0.05, y + rowH / 2], [x - 0.05, y - rowH / 2]); s.seg([x + 0.05, y + rowH / 2], [x + 0.05, y - rowH / 2]); }
        else s.seg([x, y + rowH / 2], [x, y - rowH / 2], { dash: true, color: 'gray' });
      }
    }
  }
  const bars = (s, x, yTop, yBot) => { s.seg([x - 0.05, yTop], [x - 0.05, yBot]); s.seg([x + 0.05, yTop], [x + 0.05, yBot]); };

  /* سطر تغيرات f: كل عمود {v} أو {l, r} عند قطب أو حدّ مفتوح (يرسم ||) */
  function varRow(s, Tb, y0, rowH, cols, dirs) {
    const n = cols.length, mid = y0, y = (top) => mid + (top ? rowH / 2 - 0.45 : -rowH / 2 + 0.45);
    const leftTop = (i) => (i ? dirs[i - 1] === '+' : dirs[0] === '-');
    const rightTop = (i) => (i < n - 1 ? dirs[i] === '-' : dirs[n - 2] === '+');
    const anchors = cols.map((c, i) => {
      const x = Tb.col(i);
      if (!c.split) { const top = leftTop(i) || (i < n - 1 && dirs[i] === '-'); s.text([x, y(top)], c.v, 'center'); return { L: [x - 0.45, y(top)], R: [x + 0.45, y(top)] }; }
      bars(s, x, mid + rowH / 2, mid - rowH / 2);
      const lt = leftTop(i), rt = rightTop(i);
      if (c.l) s.text([x - 0.5, y(lt)], c.l, 'center');
      if (c.r) s.text([x + 0.5, y(rt)], c.r, 'center');
      return { L: [x - 0.95, y(lt)], R: [x + 0.95, y(rt)] };
    });
    for (let i = 0; i < n - 1; i++) s.seg(anchors[i].R, anchors[i + 1].L, { arrow: true });
  }

  /* ---------- تحليل دالة عددياً (دون رموز): المجال، الأقطاب، القيم الحدية، النهايات ---------- */
  function rat(v, maxD) {
    for (let d = 1; d <= (maxD || 24); d++) { const n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-7 * Math.max(1, Math.abs(v))) return reduce([n, d]); }
    return null;
  }
  /* أجمل كتابة مضبوطة لعدد: صحيح، كسر، جذر، مضاعف e، e^k، ln n — وإلا عشري بفاصلة */
  function niceTex(x) {
    if (!Number.isFinite(x)) return x > 0 ? '+\\infty' : '-\\infty';
    if (Math.abs(x) < 1e-9) return '0';
    const sg = x < 0 ? '-' : '', a = Math.abs(x);
    let r = rat(a);
    if (r) return sg + fracTex(r);
    r = rat(a * a, 12);
    if (r && r[0] * r[1] < 5000) {
      const q = r[0] * r[1]; let k = 1, m = q;
      for (let t = Math.floor(Math.sqrt(q)); t > 1; t--) if (q % (t * t) === 0) { k = t; m = q / (t * t); break; }
      if (m > 1) { const [kk, dd] = reduce([k, r[1]]); const top = (kk > 1 ? kk : '') + '\\sqrt{' + m + '}'; return sg + (dd > 1 ? `\\frac{${top}}{${dd}}` : top); }
    }
    for (let k = 2; k <= 4; k++) { if (Math.abs(a - Math.exp(k)) < 1e-7 * a) return sg + `\\mathrm{e}^{${k}}`; if (Math.abs(a - Math.exp(-k)) < 1e-9) return sg + `\\mathrm{e}^{-${k}}`; }
    r = rat(a / Math.E, 12);
    if (r) return sg + (r[1] > 1 ? `\\frac{${r[0] > 1 ? r[0] : ''}\\mathrm{e}}{${r[1]}}` : (r[0] > 1 ? r[0] : '') + '\\mathrm{e}');
    r = rat(a * Math.E, 12);
    if (r) return sg + `\\frac{${r[0]}}{${r[1] > 1 ? r[1] : ''}\\mathrm{e}}`;
    for (let n = 2; n <= 20; n++) if (Math.abs(a - Math.log(n)) < 1e-9) return sg + '\\ln ' + n;
    return sg + String(Math.round(a * 100) / 100).replace('.', '{,}');
  }
  const snapX = (x) => { const r = rat(x); return r ? r[0] / r[1] : x; };

  function analyse(src, lo, hi) {
    const raw = compile(src);
    const F = (x) => { const v = raw(x); return Number.isFinite(v) ? v : NaN; };
    const D = (x) => { const h = 1e-5 * Math.max(1, Math.abs(x)); return (F(x + h) - F(x - h)) / (2 * h); };
    const A = Number.isFinite(lo) ? lo : -30, B = Number.isFinite(hi) ? hi : 30;
    if (!(B > A)) throw new Error('المجال فارغ: بداية المجال أكبر من نهايته');
    const N = Math.min(6000, Math.ceil((B - A) / 0.0125)), h = (B - A) / N, xs = [];
    for (let i = 0; i <= N; i++) xs.push(A + i * h);
    const ys = xs.map(F), ok = ys.map(Number.isFinite);
    // مجال التعريف داخل النافذة: أول وآخر عيّنة معرّفة، والفجوات الداخلية القصيرة أقطاب
    const first = ok.indexOf(true), last = ok.lastIndexOf(true);
    if (first < 0) throw new Error('الدالة غير معرّفة على هذا المجال');
    const poles = [];
    for (let i = first; i <= last; i++) {
      if (ok[i]) continue;
      let j = i; while (!ok[j]) j++;
      if (j - i > 2) throw new Error('مجال التعريف غير متصل: حدّد مجالاً متصلاً ببداية المجال ونهايته');
      poles.push((xs[i - 1] + xs[j]) / 2); i = j;
    }
    const isPole = (c) => [1, -1].some((sd) => { const v1 = F(c + sd * 1e-3), v2 = F(c + sd * 1e-5); return Number.isFinite(v2) && Math.abs(v2) > 1e3 && (!Number.isFinite(v1) || Math.abs(v2) > 20 * Math.abs(v1)); });
    for (let i = first + 1; i < last; i++) {
      if (!ok[i - 1] || !ok[i] || !ok[i + 1]) continue;
      const a = Math.abs(ys[i - 1]), b = Math.abs(ys[i]), c = Math.abs(ys[i + 1]);
      const flip = ys[i] * ys[i + 1] < 0 && Math.min(b, c) > 30;
      if (!(b > 30 && b >= a && b >= c) && !flip) continue;
      let l = xs[i - 1], r = xs[i + 1];
      for (let k = 0; k < 80; k++) { const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3, f1 = Math.abs(F(m1)), f2 = Math.abs(F(m2)); if (!Number.isFinite(f1)) { r = m2; continue; } if (!Number.isFinite(f2)) { l = m1; continue; } if (f1 < f2) l = m1; else r = m2; }
      const p = (l + r) / 2;
      if (isPole(p)) poles.push(p);
    }
    const P = [...new Set(poles.map(snapX).map((p) => Math.round(p * 1e9) / 1e9))].sort((a, b) => a - b).filter((p, i, a) => !i || p - a[i - 1] > 0.05);
    const nearPole = (x) => P.some((p) => Math.abs(p - x) < 0.02);
    // حدّا المجال: إما ±∞، أو طرف النافذة الذي حدّده الأستاذ، أو حدّ تعريف نجده بالتنصيف
    const edge = (iIn, iOut) => { let a = xs[iIn], b = xs[iOut]; for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (Number.isFinite(F(m))) a = m; else b = m; } return snapX(a); };
    const left = first > 0 ? { x: edge(first, first - 1), kind: 'edge' } : Number.isFinite(lo) ? { x: lo, kind: 'end' } : { x: -Infinity, kind: 'inf' };
    const right = last < N ? { x: edge(last, last + 1), kind: 'edge' } : Number.isFinite(hi) ? { x: hi, kind: 'end' } : { x: Infinity, kind: 'inf' };
    // القيم الحرجة: تغيّر إشارة المشتقة
    const crit = [];
    // شبكة مزاحة قليلاً حتى لا تقع قيمة حرجة صحيحة على عيّنة بالضبط
    for (let i = first; i < last; i++) {
      const x0 = xs[i] + 0.3719 * h, x1 = x0 + h * (i < last - 1 ? 1 : 0.5);
      if (nearPole(x0) || nearPole(x1)) continue;
      const a = D(x0), b = D(x1);
      if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a) > 1e6 || Math.abs(b) > 1e6 || a * b >= 0) continue;
      let l = x0, r = x1;
      for (let k = 0; k < 70; k++) { const m = (l + r) / 2; if (D(l) * D(m) <= 0) r = m; else l = m; }
      const c = snapX((l + r) / 2);
      if (Number.isFinite(F(c)) && c > left.x + 1e-6 && c < right.x - 1e-6 && (!crit.length || c - crit[crit.length - 1] > 1e-4)) crit.push(c);
    }
    return { F, D, P, crit, left, right };
  }
  const limSide = (F, x0, sd) => {
    const v = [1e-3, 1e-5, 1e-7].map((h) => F(x0 + sd * h));
    if (v.some((t) => !Number.isFinite(t))) return NaN;
    if (Math.abs(v[2]) > 1e4 && Math.abs(v[2]) > 5 * Math.abs(v[0])) return Math.sign(v[2]) * Infinity;
    return Math.abs(v[2]) < 1e-6 ? 0 : v[2];
  };
  const limInf = (F, sg) => {
    const at = (ts) => { const v = ts.map((t) => F(sg * t)); return v.some((x) => !Number.isFinite(x)) ? null : v; };
    let v = at([1e3, 1e5, 1e7]);
    if (v) {
      if (Math.abs(v[2]) > 1e4 && Math.abs(v[2]) > 5 * Math.abs(v[0])) return Math.sign(v[2]) * Infinity;
      if (Math.abs(v[2] - v[1]) < 1e-3 * Math.max(1, Math.abs(v[2]))) return Math.abs(v[2]) < 1e-5 ? 0 : v[2];
      return Math.sign(v[2]) * Infinity;
    }
    v = at([10, 100, 300]);
    if (!v) return NaN;
    if (Math.abs(v[2]) > 1e3 && Math.abs(v[2]) > 5 * Math.abs(v[1])) return Math.sign(v[2]) * Infinity;
    if (Math.abs(v[2]) < 1e-3 && Math.abs(v[2]) <= Math.abs(v[1])) return 0;
    if (Math.abs(v[2] - v[1]) < 1e-3) return v[2];
    return Math.sign(v[2]) * Infinity;
  };
  /* أعمدة الجدول: الحدّان، الأقطاب، والقيم الحرجة (أو أصفار f لجدول الإشارة) */
  function autoColumns(src, lo, hi, zerosOf) {
    const a = analyse(src, lo, hi), { F, P, left, right } = a;
    const inner = zerosOf ? zerosOf(a) : a.crit;
    const keys = [...inner.map((x) => ({ x, kind: 'pt' })), ...P.filter((p) => p > left.x && p < right.x).map((x) => ({ x, kind: 'pole' }))].sort((p, q) => p.x - q.x);
    if (keys.length > 5) throw new Error('نقاط كثيرة جداً: ضيّق المجال');
    const cols = [left, ...keys, right];
    const lim = (c, sd) => (c.kind === 'inf' ? limInf(F, Math.sign(c.x)) : limSide(F, c.x, sd));
    return { a, cols, lim };
  }
  const probe = (c0, c1) => (Number.isFinite(c0.x) && Number.isFinite(c1.x) ? (c0.x + c1.x) / 2 : Number.isFinite(c0.x) ? c0.x + 1 : Number.isFinite(c1.x) ? c1.x - 1 : 0);
  const signAt = (g, x) => { for (const d of [0, 1e-3, -1e-3, 0.05, -0.05]) { const v = g(x + d); if (Number.isFinite(v) && Math.abs(v) > 1e-12) return v > 0 ? '+' : '-'; } return '+'; };

  /* كسور مضبوطة */
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a) || 1);
  function frac(s) {
    const t = String(s).trim().replace(',', '.');
    let m = /^(\d+)\s*\/\s*(\d+)$/.exec(t);
    if (m && +m[2]) return [+m[1], +m[2]];
    m = /^(\d*)\.(\d{1,6})$/.exec(t);
    if (m) { const d = 10 ** m[2].length, n = +(m[1] || 0) * d + +m[2]; const g = gcd(n, d); return [n / g, d / g]; }
    return /^[01]$/.test(t) ? [+t, 1] : null;
  }
  const reduce = ([n, d]) => { const g = gcd(n, d); return [n / g, d / g]; };
  const fracTex = ([n, d]) => (d === 1 ? String(n) : `\\frac{${n}}{${d}}`);
  const mulF = (a, b) => reduce([a[0] * b[0], a[1] * b[1]]);
  const compl = (a) => reduce([a[1] - a[0], a[1]]);

  /* ---------- القوالب ---------- */
  const F_ = (key, label, def, hint) => ({ key, label, def, hint });
  const WIN = (a, b, c, d) => [F_('xmin', 'أصغر x', a), F_('xmax', 'أكبر x', b), F_('ymin', 'أصغر y', c), F_('ymax', 'أكبر y', d)];
  const T = {};
  const def = (id, cat, name, fields, build) => { T[id] = { id, cat, name, fields, build }; };

  def('plot', 'دوال', 'منحنى دالة', [F_('f', 'f(x) =', 'x^2 - 2x - 1'), F_('g', 'g(x) = (اختياري)', ''), ...WIN('-3', '5', '-3', '5')], (p, s) => {
    const F = frame(p); axes(s, F, true);
    const a = compile(p.f); curve(s, F, a, { color: 'teal', w: 2.2 });
    if (p.g.trim()) curve(s, F, compile(p.g), { color: 'red', w: 2.2 });
    s.text([F.X(F.x1), F.Y(F.y1)], '(C_f)', 'left', { color: 'teal' });
  });
  def('area', 'دوال', 'المساحة تحت منحنى', [F_('f', 'f(x) =', '4 - x^2'), F_('a', 'من a', '-1'), F_('b', 'إلى b', '1'), ...WIN('-3', '3', '-1', '5')], (p, s) => {
    const F = frame(p), fn = compile(p.f), a = clampN(p.a, F.x0, F.x1, -1), b = clampN(p.b, F.x0, F.x1, 1);
    const pts = [[F.X(a), F.Y(0)]];
    for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80, y = fn(x); pts.push([F.X(x), F.Y(Math.max(F.y0, Math.min(F.y1, Number.isFinite(y) ? y : 0)))]); }
    pts.push([F.X(b), F.Y(0)]);
    s.line(pts, { closed: true, fill: 'warm', noStroke: true });
    axes(s, F, false); curve(s, F, fn, { color: 'teal', w: 2.2 });
    s.text([F.X(a), F.Y(0)], 'a', 'below', { color: 'red' }); s.text([F.X(b), F.Y(0)], 'b', 'below', { color: 'red' });
  });
  def('stair', 'دوال', 'تمثيل متتالية تراجعية', [F_('f', 'u(n+1) = f(x) =', 'sqrt(x + 2)'), F_('u0', 'الحد الأول u0', '-1'), F_('n', 'عدد الخطوات', '5'), ...WIN('-2', '4', '-1', '4')], (p, s) => {
    const F = frame(p), fn = compile(p.f); axes(s, F, false);
    curve(s, F, fn, { color: 'teal', w: 2.2 }); curve(s, F, (x) => x, { color: 'gray' });
    s.text([F.X(Math.min(F.x1, F.y1)), F.Y(Math.min(F.x1, F.y1))], 'y=x', 'left', { color: 'gray', size: 13 });
    let u = clampN(p.u0, F.x0, F.x1, 0), from = 0;
    const n = Math.round(clampN(p.n, 1, 12, 5));
    for (let i = 0; i < n; i++) {
      const v = fn(u);
      if (!Number.isFinite(v) || v < F.y0 || v > F.y1) break;
      s.line([[F.X(u), F.Y(from)], [F.X(u), F.Y(v)], [F.X(v), F.Y(v)]], { color: 'red' });
      if (i < 3) { s.seg([F.X(u), F.Y(v)], [F.X(u), F.Y(0)], { dash: true, color: 'gray' }); s.text([F.X(u), F.Y(0)], 'u_' + i, 'above right', { color: 'red', size: 13 }); }
      from = v; u = v;
    }
  });
  def('variation', 'جداول', 'جدول التغيرات', [F_('x', 'قيم x', '-inf ; 1 ; +inf', 'افصل بـ ;'), F_('s', "إشارة f'(x)", '- ; 0 ; +', '+ و - بين القيم، و 0 أو || عندها'), F_('v', 'قيم f(x)', '+inf ; -2 ; +inf', 'قيمة لكل x')], (p, s) => {
    const xs = list(p.x, 7), signs = list(p.s, 13), vals = list(p.v, 7), n = Math.max(2, xs.length);
    const Tb = tableFrame(s, xs, [0.9, 0.9, 2.2], ['x', "f'(x)", 'f(x)']);
    signRow(s, Tb, Tb.mids[1], 0.9, signs, n);
    const dirs = signs.filter((c) => c === '+' || c === '-');
    // قيمة فيها || : نهايتان عند قطب (a||b)، أو حدّ مفتوح (||a في البداية، a|| في النهاية)
    const cols = Array.from({ length: n }, (_, i) => {
      const v = vals[i] || '', k = v.indexOf('||');
      return k < 0 ? { v: inftyTex(v) } : { split: true, l: inftyTex(v.slice(0, k)), r: inftyTex(v.slice(k + 2)) };
    });
    varRow(s, Tb, Tb.mids[2], 2.2, cols, dirs);
  });
  const endNum = (t) => { t = String(t).trim(); if (!t) return undefined; if (/inf|∞/.test(t)) return undefined; const v = compile(t)(0); if (!Number.isFinite(v)) throw new Error('حدّ المجال غير مفهوم: ' + t); return v; };
  const edgeBars = (s, Tb, cols, y, h) => cols.forEach((c, i) => { if (c.split && (i === 0 || i === cols.length - 1)) bars(s, Tb.col(i), y + h / 2, y - h / 2); });
  def('varauto', 'جداول', 'جدول التغيرات تلقائياً', [F_('f', 'f(x) =', '(x^2 + 1)/x', 'تُحسب المشتقة والأقطاب والنهايات والقيم الحدية تلقائياً'), F_('a', 'بداية المجال', '-inf', '-inf أو عدد'), F_('b', 'نهاية المجال', '+inf', '+inf أو عدد'), F_('d', "إظهار سطر f'(x) (1/0)", '1')], (p, s) => {
    const { a, cols, lim } = autoColumns(p.f, endNum(p.a), endNum(p.b)), n = cols.length;
    const dirs = cols.slice(1).map((c, i) => signAt(a.D, probe(cols[i], c)));
    const signs = dirs.flatMap((d, i) => (i < n - 2 ? [d, cols[i + 1].kind === 'pole' ? '||' : '0'] : [d]));
    const vcols = cols.map((c, i) => {
      if (c.kind === 'pole') return { split: true, l: niceTex(lim(c, -1)), r: niceTex(lim(c, 1)) };
      if (c.kind === 'inf') return { v: niceTex(lim(c)) };
      const v = a.F(c.x);
      if (Number.isFinite(v)) return { v: niceTex(v) };
      const L = niceTex(lim(c, i ? -1 : 1));
      return i ? { split: true, l: L, r: '' } : { split: true, l: '', r: L };
    });
    const showD = p.d.trim() !== '0';
    const Tb = tableFrame(s, cols.map((c) => niceTex(c.x)), showD ? [0.9, 0.9, 2.2] : [0.9, 2.2], showD ? ['x', "f'(x)", 'f(x)'] : ['x', 'f(x)']);
    if (showD) { signRow(s, Tb, Tb.mids[1], 0.9, signs, n); edgeBars(s, Tb, vcols, Tb.mids[1], 0.9); }
    varRow(s, Tb, Tb.mids[showD ? 2 : 1], 2.2, vcols, dirs);
  });
  def('signauto', 'جداول', 'جدول الإشارة تلقائياً', [F_('f', 'f(x) =', '(x - 2)/(x + 1)', 'تُحسب الأصفار والقيم الممنوعة تلقائياً'), F_('a', 'بداية المجال', '-inf'), F_('b', 'نهاية المجال', '+inf')], (p, s) => {
    const zeros = ({ F, P, left, right }) => {
      const out = [], A = Number.isFinite(left.x) ? left.x : -30, B = Number.isFinite(right.x) ? right.x : 30, N = 4000, h = (B - A) / N;
      const add = (z) => { z = snapX(z); if (z > left.x + 1e-6 && z < right.x - 1e-6 && !P.some((q) => Math.abs(q - z) < 1e-6) && !out.some((q) => Math.abs(q - z) < 1e-4)) out.push(z); };
      for (let i = 0; i < N; i++) {
        const x0 = A + i * h, x1 = x0 + h, a = F(x0), b = F(x1);
        if (!Number.isFinite(a) || !Number.isFinite(b) || P.some((q) => q > x0 - h && q < x1 + h)) continue;
        if (a === 0) { add(x0); continue; }
        if (a * b < 0) { let l = x0, r = x1; for (let k = 0; k < 70; k++) { const m = (l + r) / 2; if (F(l) * F(m) <= 0) r = m; else l = m; } add((l + r) / 2); }
        else if (i && Math.abs(a) < 0.05) {   // صفر مضاعف: |f| أصغري قريب من 0
          let l = x0 - h, r = x1;
          for (let k = 0; k < 80; k++) { const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3; if (Math.abs(F(m1)) > Math.abs(F(m2))) l = m1; else r = m2; }
          if (Math.abs(F((l + r) / 2)) < 1e-9) add((l + r) / 2);
        }
      }
      return out.sort((x, y) => x - y);
    };
    const { a, cols } = autoColumns(p.f, endNum(p.a), endNum(p.b), zeros), n = cols.length;
    const dirs = cols.slice(1).map((c, i) => signAt(a.F, probe(cols[i], c)));
    const signs = dirs.flatMap((d, i) => (i < n - 2 ? [d, cols[i + 1].kind === 'pole' ? '||' : '0'] : [d]));
    const Tb = tableFrame(s, cols.map((c) => niceTex(c.x)), [0.9, 0.9], ['x', 'f(x)']);
    signRow(s, Tb, Tb.mids[1], 0.9, signs, n);
    [0, n - 1].forEach((i) => {
      const c = cols[i]; if (c.kind === 'inf') return;
      const v = a.F(c.x);
      if (!Number.isFinite(v)) bars(s, Tb.col(i), Tb.mids[1] + 0.45, Tb.mids[1] - 0.45);
      else if (Math.abs(v) < 1e-9) s.text([Tb.col(i), Tb.mids[1]], '0', 'center');
    });
  });
  def('sign', 'جداول', 'جدول الإشارة', [F_('x', 'قيم x', '-inf ; -1 ; 3 ; +inf', 'افصل بـ ;'), F_('r1', 'السطر 1', 'x+1 : - ; 0 ; + ; | ; +', 'العبارة : الإشارات'), F_('r2', 'السطر 2', 'x-3 : - ; | ; - ; 0 ; +'), F_('r3', 'السطر 3 (اختياري)', 'P(x) : + ; 0 ; - ; 0 ; +')], (p, s) => {
    const xs = list(p.x, 7), n = Math.max(2, xs.length);
    const rows = [p.r1, p.r2, p.r3].filter((r) => r.trim()).map((r) => { const k = r.indexOf(':'); return [tex(r.slice(0, k < 0 ? 0 : k).trim()), list(r.slice(k + 1).replace(/\|(?!\|)/g, '§').replace(/§§/g, '||'), 13)]; });
    const Tb = tableFrame(s, xs, [0.9, ...rows.map(() => 0.9)], ['x', ...rows.map((r) => r[0])]);
    rows.forEach((r, k) => signRow(s, Tb, Tb.mids[k + 1], 0.9, r[1].map((c) => (c === '§' ? '|' : c)), n));
  });
  def('values', 'جداول', 'جدول القيم', [F_('f', 'f(x) =', 'x^2 - 1'), F_('x', 'قيم x', '-2 ; -1 ; 0 ; 1 ; 2')], (p, s) => {
    const fn = compile(p.f), xs = list(p.x, 10), cw = 1.3;
    s.rect(0, 0, 1.6 + cw * xs.length, 1.8); s.seg([0, 0.9], [1.6 + cw * xs.length, 0.9]); s.seg([1.6, 0], [1.6, 1.8]);
    s.text([0.8, 1.35], 'x'); s.text([0.8, 0.45], 'f(x)');
    xs.forEach((x, i) => {
      const c = 1.6 + cw * (i + 0.5), y = fn(num(x));
      if (i) s.seg([1.6 + cw * i, 0], [1.6 + cw * i, 1.8]);
      s.text([c, 1.35], inftyTex(x)); s.text([c, 0.45], Number.isFinite(y) ? String(Math.round(y * 100) / 100).replace('.', '{,}') : '|');
    });
  });
  def('tree', 'احتمالات', 'شجرة الاحتمالات', [F_('a', 'اسم الحادثة', 'A'), F_('b', 'الحادثة الثانية', 'B'), F_('pa', 'P(A)', '1/3'), F_('pba', 'P(B علماً A)', '3/4'), F_('pbn', 'P(B علماً نفي A)', '0.2'), F_('ends', 'إظهار الجداءات (1/0)', '1')], (p, s) => {
    const A = tex(p.a) || 'A', B = tex(p.b) || 'B', bar = (x) => `\\overline{${x}}`;
    const pa = frac(p.pa), q1 = frac(p.pba), q2 = frac(p.pbn);
    for (const q of [pa, q1, q2]) if (!q || q[0] > q[1]) throw new Error('اكتب كل احتمال كسراً أو عدداً عشرياً بين 0 و 1');
    const branch = (from, to, name, pr) => {
      s.seg(from, [to[0] - 0.35, to[1]]);
      s.text([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], fracTex(pr), to[1] > from[1] ? 'above left' : 'below left', { color: 'red', size: 14 });
      s.text(to, name);
    };
    s.dot([0, 0]);
    [[A, pa, q1, 1.7], [bar(A), compl(pa), q2, -1.7]].forEach(([name, pr, q, y]) => {
      branch([0, 0], [3, y], name, pr);
      [[B, q, 0.85], [bar(B), compl(q), -0.85]].forEach(([bn, qq, dy]) => {
        branch([3.3, y], [6.2, y + dy], bn, qq);
        if (p.ends.trim() !== '0') s.text([6.7, y + dy], `P(${name}\\cap ${bn})=${fracTex(mulF(pr, qq))}`, 'right', { size: 13 });
      });
    });
  });
  def('venn', 'احتمالات', 'مخطط فن', [F_('a', 'المجموعة الأولى', 'A'), F_('b', 'المجموعة الثانية', 'B'), F_('l', 'في الأولى فقط', '12'), F_('m', 'في التقاطع', '5'), F_('r', 'في الثانية فقط', '9'), F_('o', 'خارجهما', '4')], (p, s) => {
    s.rect(-3.6, -2.4, 3.6, 2.4);
    s.circle([-1, 0], 1.8, { color: 'teal', w: 2 }); s.circle([1, 0], 1.8, { color: 'red', w: 2 });
    s.text([-2.2, 1.8], tex(p.a), 'center', { color: 'teal' }); s.text([2.2, 1.8], tex(p.b), 'center', { color: 'red' });
    s.text([-1.8, 0], tex(p.l)); s.text([0, 0], tex(p.m)); s.text([1.8, 0], tex(p.r)); s.text([3, -1.9], tex(p.o));
    s.text([-3.2, 1.95], '\\Omega');
  });
  const data = (p) => {
    const v = list(p.v, 12).map(num).map((x) => (Number.isFinite(x) && x >= 0 ? x : 0)), l = list(p.l, 12);
    if (!v.length || !v.some((x) => x > 0)) throw new Error('أدخل قيماً موجبة');
    return [v, v.map((_, i) => tex(l[i] || String(i + 1)))];
  };
  const DATA = [F_('l', 'الفئات', '0 ; 1 ; 2 ; 3 ; 4', 'افصل بـ ;'), F_('v', 'التكرارات', '4 ; 7 ; 12 ; 9 ; 3')];
  def('bars', 'إحصاء', 'مخطط الأعمدة', DATA, (p, s) => {
    const [v, l] = data(p), k = 5 / Math.max(...v);
    v.forEach((x, i) => {
      s.rect(0.5 + i * 1.2, 0, 1.3 + i * 1.2, x * k, { fill: 'soft', color: 'teal' });
      s.text([0.9 + i * 1.2, 0], l[i], 'below', { size: 13 }); s.text([0.9 + i * 1.2, x * k], String(x), 'above', { size: 13 });
    });
    s.seg([0, 0], [v.length * 1.2 + 0.8, 0], { arrow: true }); s.seg([0, 0], [0, 6], { arrow: true });
  });
  def('pie', 'إحصاء', 'القطاعات الدائرية', DATA, (p, s) => {
    const [v, l] = data(p), total = v.reduce((a, b) => a + b, 0), fills = ['soft', 'warm', 'gray'];
    let a = 90;
    v.forEach((x, i) => {
      if (!x) return;
      const d = 360 * x / total, m = (a + d / 2) * PI / 180;
      s.ellipse([0, 0], 2.3, 2.3, { from: a, to: a + Math.min(d, 359.99), sector: true, fill: fills[i % 3 === 0 && i && i === v.length - 1 ? 1 : i % 3] });
      s.text([2.9 * Math.cos(m), 2.9 * Math.sin(m)], l[i], 'center');
      s.text([1.45 * Math.cos(m), 1.45 * Math.sin(m)], `${Math.round(100 * x / total)}\\,\\%`, 'center', { size: 13 });
      a += d;
    });
  });
  def('box', 'إحصاء', 'مخطط العلبة', [F_('min', 'الأصغر', '4'), F_('q1', 'Q1', '8'), F_('med', 'الوسيط', '11'), F_('q3', 'Q3', '14'), F_('max', 'الأكبر', '19')], (p, s) => {
    const v = ['min', 'q1', 'med', 'q3', 'max'].map((k) => num(p[k]));
    if (v.some((x, i) => !Number.isFinite(x) || (i && x < v[i - 1])) || v[4] === v[0]) throw new Error('رتّب القيم تصاعدياً');
    const X = (x) => 0.5 + 8 * (x - v[0]) / (v[4] - v[0]);
    s.rect(X(v[1]), 0.7, X(v[3]), 1.9, { fill: 'soft', color: 'teal' });
    s.seg([X(v[2]), 0.7], [X(v[2]), 1.9], { color: 'red', w: 2.4 });
    for (const [a, b] of [[v[0], v[1]], [v[3], v[4]]]) s.seg([X(a), 1.3], [X(b), 1.3]);
    for (const a of [v[0], v[4]]) s.seg([X(a), 0.95], [X(a), 1.65]);
    s.seg([0, 0], [9.3, 0], { arrow: true });
    v.forEach((x, i) => { s.seg([X(x), -0.08], [X(x), 0.08]); s.seg([X(x), 0.08], [X(x), 0.7], { dash: true, color: 'gray' }); s.text([X(x), 0], String(x), 'below', { size: 13 }); s.text([X(x), 1.95], ['\\min', 'Q_1', 'Me', 'Q_3', '\\max'][i], 'above', { size: 13 }); });
  });
  def('numline', 'أعداد', 'مستقيم الأعداد والمجالات', [F_('a', 'بداية المجال', '-2', 'اتركه فارغاً لـ −∞'), F_('b', 'نهاية المجال', '3', 'اتركه فارغاً لـ +∞'), F_('ca', 'a داخل المجال (1/0)', '1'), F_('cb', 'b داخل المجال (1/0)', '0')], (p, s) => {
    const a = num(p.a), b = num(p.b), ha = Number.isFinite(a), hb = Number.isFinite(b);
    if (ha && hb && a >= b) throw new Error('يجب أن تكون a أصغر من b');
    const lo = Math.floor((ha ? a : hb ? b - 4 : -4) - 2), hi = Math.ceil((hb ? b : ha ? a + 4 : 4) + 2);
    const u = Math.min(1.2, 11 / (hi - lo)), X = (x) => (x - lo) * u, k = Math.max(1, Math.ceil((hi - lo) / 14));
    s.seg([X(lo) - 0.3, 0], [X(hi) + 0.4, 0], { arrow: true });
    for (let x = lo; x <= hi; x += k) { s.seg([X(x), -0.08], [X(x), 0.08]); s.text([X(x), 0], String(x), 'below', { size: 13 }); }
    s.seg([ha ? X(a) : X(lo) - 0.3, 0], [hb ? X(b) : X(hi) + 0.2, 0], { color: 'red', w: 3 });
    const bracket = (x, open) => { const d = open * 0.18; s.line([[x + d, 0.32], [x, 0.32], [x, -0.32], [x + d, -0.32]], { color: 'red', w: 2.4 }); };
    if (ha) bracket(X(a), p.ca.trim() !== '0' ? 1 : -1);
    if (hb) bracket(X(b), p.cb.trim() !== '0' ? -1 : 1);
  });
  def('trig', 'أعداد', 'الدائرة المثلثية', [F_('angles', 'الأقياس بالدرجات', '30 ; 135 ; 240', 'افصل بـ ;')], (p, s) => {
    const R = 3;
    s.seg([-3.8, 0], [3.9, 0], { arrow: true }); s.seg([0, -3.8], [0, 3.9], { arrow: true }); s.circle([0, 0], R, { color: 'teal', w: 2 });
    s.text([R, 0], '1', 'below right', { size: 13 }); s.text([0, R], '1', 'above left', { size: 13 }); s.text([0, 0], 'O', 'below left', { size: 13 });
    list(p.angles, 8).map(num).filter(Number.isFinite).forEach((deg) => {
      const t = deg * PI / 180, M = [R * Math.cos(t), R * Math.sin(t)];
      const g = gcd(Math.round(deg), 180), n = Math.round(deg) / g, d = 180 / g;
      const name = Number.isInteger(deg) ? (n === 0 ? '0' : d === 1 ? `${n === 1 ? '' : n}\\pi` : `\\frac{${n === 1 ? '' : n === -1 ? '-' : n}\\pi}{${d}}`) : String(deg) + '^{\\circ}';
      s.seg([0, 0], M, { color: 'red' }); s.dot(M, { color: 'red', fill: 'red' });
      s.seg(M, [M[0], 0], { dash: true, color: 'gray' }); s.seg(M, [0, M[1]], { dash: true, color: 'gray' });
      s.text([1.18 * M[0], 1.18 * M[1]], name, 'center', { color: 'red' });
    });
  });
  def('vectors', 'أعداد', 'أشعة في معلم', [F_('u', 'مركبتا u', '3 ; 1'), F_('v', 'مركبتا v', '1 ; 2'), F_('sum', 'إظهار المجموع (1/0)', '1')], (p, s) => {
    const read = (t) => list(t, 2).map(num).map((x) => (Number.isFinite(x) ? Math.max(-20, Math.min(20, x)) : 0));
    const [a = 0, b = 0] = read(p.u), [c = 0, d = 0] = read(p.v), show = p.sum.trim() !== '0';
    const xs = [0, a, c, a + c, 1], ys = [0, b, d, b + d, 1];
    const F = frame({ xmin: String(Math.floor(Math.min(...xs)) - 1), xmax: String(Math.ceil(Math.max(...xs)) + 1), ymin: String(Math.floor(Math.min(...ys)) - 1), ymax: String(Math.ceil(Math.max(...ys)) + 1) });
    axes(s, F, true);
    const vec = (from, to, name, color) => { s.seg([F.X(from[0]), F.Y(from[1])], [F.X(to[0]), F.Y(to[1])], { arrow: true, color, w: 2.4 }); s.text([F.X((from[0] + to[0]) / 2), F.Y((from[1] + to[1]) / 2)], name, 'above left', { color }); };
    vec([0, 0], [a, b], '\\vec{u}', 'teal'); vec([0, 0], [c, d], '\\vec{v}', 'red');
    if (show) { vec([0, 0], [a + c, b + d], '\\vec{u}+\\vec{v}', 'gold'); s.seg([F.X(a), F.Y(b)], [F.X(a + c), F.Y(b + d)], { dash: true, color: 'gray' }); s.seg([F.X(c), F.Y(d)], [F.X(a + c), F.Y(b + d)], { dash: true, color: 'gray' }); }
  });
  def('grid', 'أعداد', 'معلم متعامد فارغ', WIN('-5', '5', '-4', '4'), (p, s) => axes(s, frame(p), true));

  /* المجسمات: إسقاط مائل، والأحرف المخفية متقطعة */
  const L3 = (s, P, edges, hidden) => edges.split(' ').forEach((e) => s.seg(P[e[0]], P[e[1]], hidden.split(' ').includes(e) ? { dash: true } : {}));
  const names = (s, P, at) => Object.keys(P).forEach((k) => s.text(P[k], k, at[k]));
  const DIM = (a, b, c) => [F_('a', 'الطول', a), F_('b', 'العمق', b), F_('c', 'الارتفاع', c)];
  def('cuboid', 'مجسمات', 'متوازي المستطيلات', DIM('5', '3', '3'), (p, s) => {
    const a = clampN(p.a, 1, 9, 5), b = clampN(p.b, 1, 9, 3) * 0.45, c = clampN(p.c, 1, 8, 3);
    const P = { A: [0, 0], B: [a, 0], C: [a + b, b], D: [b, b], E: [0, c], F: [a, c], G: [a + b, c + b], H: [b, c + b] };
    L3(s, P, 'AB BC CD DA EF FG GH HE AE BF CG DH', 'CD DA DH');
    names(s, P, { A: 'below left', B: 'below right', C: 'right', D: 'above left', E: 'left', F: 'above left', G: 'above right', H: 'above' });
  });
  def('pyramid', 'مجسمات', 'هرم رباعي', DIM('5', '3', '4'), (p, s) => {
    const a = clampN(p.a, 1, 9, 5), b = clampN(p.b, 1, 9, 3) * 0.6, c = clampN(p.c, 1, 8, 4);
    const P = { A: [0, 0], B: [a, 0], C: [a + b, b], D: [b, b], S: [(a + b) / 2, b / 2 + c] };
    L3(s, P, 'AB BC CD DA SA SB SC SD', 'CD DA SD');
    const H = [(a + b) / 2, b / 2];
    s.seg(P.S, H, { dash: true, color: 'red' }); s.dot(H); s.text(H, 'H', 'right', { color: 'red' });
    names(s, P, { A: 'below left', B: 'below right', C: 'right', D: 'above left', S: 'above' });
  });
  const RH = [F_('r', 'نصف القطر r', '2'), F_('h', 'الارتفاع h', '4')];
  def('cylinder', 'مجسمات', 'أسطوانة', RH, (p, s) => {
    const r = clampN(p.r, 0.5, 5, 2), h = clampN(p.h, 0.5, 8, 4);
    s.ellipse([0, h], r, r * 0.3); s.ellipse([0, 0], r, r * 0.3, { from: 180, to: 360 }); s.ellipse([0, 0], r, r * 0.3, { from: 0, to: 180, dash: true });
    s.seg([-r, 0], [-r, h]); s.seg([r, 0], [r, h]);
    s.seg([0, 0], [r, 0], { dash: true, color: 'red' }); s.text([r / 2, 0], 'r', 'above', { color: 'red' });
    s.seg([0, 0], [0, h], { dash: true, color: 'teal' }); s.text([0, h / 2], 'h', 'left', { color: 'teal' }); s.dot([0, 0]); s.dot([0, h]);
  });
  def('cone', 'مجسمات', 'مخروط', RH, (p, s) => {
    const r = clampN(p.r, 0.5, 5, 2), h = clampN(p.h, 0.5, 8, 4);
    s.ellipse([0, 0], r, r * 0.3, { from: 180, to: 360 }); s.ellipse([0, 0], r, r * 0.3, { from: 0, to: 180, dash: true });
    s.seg([-r, 0], [0, h]); s.seg([r, 0], [0, h]);
    s.seg([0, 0], [r, 0], { dash: true, color: 'red' }); s.text([r / 2, 0], 'r', 'above', { color: 'red' });
    s.seg([0, 0], [0, h], { dash: true, color: 'teal' }); s.text([0, h / 2], 'h', 'left', { color: 'teal' }); s.text([0, h], 'S', 'above'); s.dot([0, 0]);
  });
  def('sphere', 'مجسمات', 'كرة', [F_('r', 'نصف القطر', '2.5')], (p, s) => {
    const r = clampN(p.r, 0.5, 5, 2.5);
    s.circle([0, 0], r); s.ellipse([0, 0], r, r * 0.3, { from: 180, to: 360, color: 'teal' }); s.ellipse([0, 0], r, r * 0.3, { from: 0, to: 180, dash: true, color: 'teal' });
    s.dot([0, 0]); s.text([0, 0], 'O', 'above left');
    s.seg([0, 0], [r * Math.cos(0.6), r * Math.sin(0.6)], { dash: true, color: 'red' }); s.text([r * Math.cos(0.6) / 2, r * Math.sin(0.6) / 2], 'R', 'above left', { color: 'red' });
  });

  const defaults = (id) => Object.fromEntries(T[id].fields.map((x) => [x.key, x.def]));
  function params(id, p) {
    return Object.fromEntries(T[id].fields.map((x) => [x.key, String(p && p[x.key] != null ? p[x.key] : x.def).slice(0, 120)]));
  }
  const valid = (d) => !!d && typeof d.tpl === 'string' && Object.prototype.hasOwnProperty.call(T, d.tpl);
  function build(d) { const s = scene(); T[d.tpl].build(params(d.tpl, d.p), s); return s.items; }
  const svg = (d) => toSvg(build(d));
  const tikz = (d) => toTikz(build(d));

  /* لإدراج قالب داخل اللوح: الصورة وحدودها (cm)، وأسطر TikZ دون الغلاف */
  const SVG_SCALE = 40, SVG_PAD = 10;
  function place(d) { const items = build(d); return { svg: toSvg(items), box: bounds(items) }; }
  const tikzLines = (d) => toTikz(build(d)).trim().split('\n').slice(1, -1);

  const api = { templates: T, defaults, params, valid, build, svg, tikz, compile, frac, uni, place, tikzLines, safe: tex, SVG_SCALE, SVG_PAD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MihbaraFig = api;
})(typeof window !== 'undefined' ? window : globalThis);
