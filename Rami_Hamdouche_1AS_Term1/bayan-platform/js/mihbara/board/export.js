/* محبرة البيان — المصدِّرات: دوال نقية من النموذج.
   tkz(doc)  : tkz-euclide يقرؤه الأستاذ  |  tikz(doc): TikZ خام بالنقاط المسمّاة
   كلاهما ينتهي بسطر %mihbara:v1:… يحمل النموذج، فيعود الكود رسماً (fromCode). */
(function (root) {
  'use strict';
  const G = typeof module !== 'undefined' && module.exports ? require('./core.js') : root.MihbaraGeo;
  const f = (n) => { const r = Math.round(n * 10000) / 10000; return String(r === 0 ? 0 : r); };
  const texName = (id) => '$' + id.replace(/^([A-Za-z]+)(\d+)/, '$1_{$2}').replace(/_(?!\{)([A-Za-z0-9]+)/, '_{$1}') + '$';

  const b64 = (s) => { const u = new TextEncoder().encode(s); let b = ''; for (let i = 0; i < u.length; i++) b += String.fromCharCode(u[i]); return btoa(b); };
  const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
  const embed = (doc) => '%mihbara:v1:' + b64(JSON.stringify(doc));
  function fromCode(code) {
    const m = /%\s*mihbara:v1:([A-Za-z0-9+/=]+)/.exec(String(code));
    return m ? G.validate(JSON.parse(unb64(m[1]))) : null;
  }

  const TKZ_COLOR = (o) => (o.color ? 'color={rgb,255:red,' + parseInt(o.color.slice(1, 3), 16) + ';green,' + parseInt(o.color.slice(3, 5), 16) + ';blue,' + parseInt(o.color.slice(5, 7), 16) + '}' : '');
  const opt = (...a) => { const s = a.filter(Boolean).join(','); return s ? '[' + s + ']' : ''; };
  const rgb = (c) => '{rgb,255:red,' + parseInt(c.slice(1, 3), 16) + ';green,' + parseInt(c.slice(3, 5), 16) + ';blue,' + parseInt(c.slice(5, 7), 16) + '}';
  const style = (o) => [o.dash ? 'dashed' : '', TKZ_COLOR(o), o.fill ? 'fill=' + rgb(o.fill) : '', o.width ? 'line width=' + f(o.width * 0.6) + 'pt' : ''];
  const lib = () => (typeof module !== 'undefined' && module.exports ? require('../figures/lib.js') : root.MihbaraFig);

  /* وثيقة مستقلة: pdflatex، أو XeLaTeX بخط Amiri إذا كان فيها نص عربي */
  function standalone(pkg, body) {
    const ar = body.includes('\\RL{');
    return (ar ? '% يُصرَّف بـ XeLaTeX (فيه نص عربي)\n' : '') + '\\documentclass[border=4pt]{standalone}\n\\usepackage{' + pkg + '}\n' +
      (ar ? '\\usepackage{fontspec}\n\\newfontfamily\\arabicfont[Script=Arabic]{Amiri}\n\\TeXXeTstate=1\n\\providecommand{\\RL}[1]{{\\arabicfont\\beginR #1\\endR}}\n' : '') +
      '\\begin{document}\n' + body + '\\end{document}\n';
  }
  /* نص التسمية: $…$ رياضيات، والعربي بـ \RL، وغير ذلك رياضيات */
  function labelTex(text) {
    const plain = (t) => t.replace(/[{}\\^_~%#&$]/g, '');
    const prose = (t) => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t); return !m[2] ? t : m[1] + (/[؀-ۿ]/.test(t) ? '\\RL{' + plain(m[2]) + '}' : plain(m[2])) + m[3]; };
    const parts = String(text || '').slice(0, 200).split('$');
    if (parts.length > 2) return parts.map((part, i) => (i % 2 && i < parts.length - 1 ? '$' + lib().safe(part) + '$' : prose(part))).join('');
    return /[؀-ۿ]/.test(text || '') ? prose(text) : '$' + lib().safe(text) + '$';
  }
  /* الأشكال الحرة وقوالب المكتبة: TikZ عادي يصلح في الوضعين */
  function shapeLines(o, v) {
    const s = style(o);
    if (v.type === 'rect') return [`  \\draw${opt(...s)} (${f(v.x)},${f(v.y)}) rectangle (${f(v.x + v.w)},${f(v.y + v.h)});`];
    if (v.type === 'ellipse') return [`  \\draw${opt(...s)} (${f(v.x + v.w / 2)},${f(v.y + v.h / 2)}) ellipse [x radius=${f(v.w / 2)}, y radius=${f(v.h / 2)}];`];
    if (v.type === 'arrow') { const h = o.heads || '>'; return [`  \\draw${opt(h === '<>' ? '<->' : h === '>' ? '->' : '', ...s)} (${f(v.p.x)},${f(v.p.y)}) -- (${f(v.q.x)},${f(v.q.y)});`]; }
    if (v.type === 'label') return [`  \\node${opt(TKZ_COLOR(o) ? TKZ_COLOR(o).replace('color=', 'text=') : '')} at (${f(v.x)},${f(v.y)}) {${labelTex(o.text)}};`];
    if (v.type === 'fig') {
      const d = { tpl: o.tpl, p: o.p };
      if (!lib().valid(d)) return [];
      try { return [`  \\begin{scope}[shift={(${f(v.x)},${f(v.y)})}, scale=${f(v.k)}, every node/.append style={transform shape}]  % ${lib().templates[o.tpl].name}`, ...lib().tikzLines(d).map((l) => '  ' + l), '  \\end{scope}']; }
      catch (e) { return ['  % قالب ببيانات غير صالحة']; }
    }
    return null;
  }

  /* ترتيب (a,o,b) بحيث تُرسم الزاوية عكس عقارب الساعة وتكون ناتئة */
  const ccw = (o, v) => (G.cross(G.sub(v.a, v.o), G.sub(v.b, v.o)) >= 0 ? [o.def[1], o.def[2], o.def[3]] : [o.def[3], o.def[2], o.def[1]]);
  const TICK = (n) => '|'.repeat(Math.min(3, Math.max(1, Math.round(n))));

  function prep(doc) {
    G.validate(doc);
    const val = G.evaluate(doc);
    const live = doc.objects.filter((o) => val.get(o.id));
    const pts = live.filter((o) => G.kindOf(o) === 'point');
    const shownPts = pts.filter((o) => !o.hidden);
    return { val, live, pts, shownPts, dirs: G.labelDirs(doc, val), vis: G.visiblePoints(doc, val) };
  }

  /* اسم نقطة موجودة مطابقة لموضع معيّن (لنكتب (A,B) بدل إحداثيات) */
  function nameAt(P, ctx) { const o = ctx.pts.find((q) => G.dist(ctx.val.get(q.id), P) < 1e-9); return o && o.id; }

  function tkz(doc, opts) {
    const ctx = prep(doc), { val, live } = ctx, L = [];
    let aux = 0;
    const endName = (P) => { const n = nameAt(P, ctx); if (n) return n; const id = 'aux' + ++aux; L.push(`  \\tkzDefPoint(${f(P.x)},${f(P.y)}){${id}}`); return id; };
    const CENTER = { circumcenter: 'circum', orthocenter: 'ortho', centroid: 'centroid', incenter: 'in', ninecenter: 'euler' };

    L.push('\\begin{tikzpicture}');
    const free = ctx.pts.filter((o) => o.def[0] === 'free');
    if (free.length) L.push('  \\tkzDefPoints{' + free.map((o) => `${f(o.def[1])}/${f(o.def[2])}/${o.id}`).join(', ') + '}');
    for (const o of ctx.pts) {
      const [op, a, b, c] = o.def, id = o.id, P = val.get(id), get = ` \\tkzGetPoint{${id}}`;
      const lineNames = (r) => { const v = val.get(r); return [endName(v.p), endName(v.q)]; };
      if (op === 'free') continue;
      else if (CENTER[op]) L.push(`  \\tkzDefTriangleCenter[${CENTER[op]}](${a},${b},${c})${get}`);
      else if (op === 'mid') L.push(`  \\tkzDefMidPoint(${a},${b})${get}`);
      else if (op === 'foot') L.push(`  \\tkzDefPointBy[projection=onto ${b}--${c}](${a})${get}`);
      else if (op === 'reflect') L.push(`  \\tkzDefPointBy[reflection=over ${b}--${c}](${a})${get}`);
      else if (op === 'symm') L.push(`  \\tkzDefPointBy[symmetry=center ${b}](${a})${get}`);
      else if (op === 'rotate') L.push(`  \\tkzDefPointBy[rotation=center ${b} angle ${f(c)}](${a})${get}`);
      else if (op === 'translate') L.push(`  \\tkzDefPointBy[translation=from ${b} to ${c}](${a})${get}`);
      else if (op === 'inter') { const [p, q] = lineNames(a), [r, s] = lineNames(b); L.push(`  \\tkzInterLL(${p},${q})(${r},${s})${get}`); }
      else L.push(`  \\tkzDefPoint(${f(P.x)},${f(P.y)}){${id}}`);   // نقطة على كائن، وتقاطعات الدوائر: إحداثيات محسوبة
    }
    const draw = [];
    const emit = (s) => draw.push(s);
    for (const o of live) {
      if (o.hidden) continue;
      const v = val.get(o.id), s = style(o), sh = shapeLines(o, v);
      if (sh) { draw.push(...sh); continue; }
      if (v.type === 'polygon') emit(`  \\tkzDrawPolygon${opt(...s)}(${o.def.slice(1).join(',')})`);
      else if (v.type === 'line') {
        const named = ['line', 'segment', 'ray', 'vector'].includes(o.def[0]);
        const n1 = named ? o.def[1] : endName(v.p), n2 = named ? o.def[2] : endName(v.q);
        if (v.kind === 'segment') emit(`  \\tkzDrawSegment${opt(...s)}(${n1},${n2})`);
        else if (v.kind === 'vector') emit(`  \\tkzDrawSegment${opt('-latex', ...s)}(${n1},${n2})`);
        else { const [t0, t1] = G.extent(v, ctx.vis); emit(`  \\tkzDrawLine${opt(`add=${f(-t0)} and ${f(t1 - 1)}`, ...s)}(${n1},${n2})`); }
      } else if (v.type === 'circle') {
        const through = o.def[0] === 'circle' ? [o.def[1], o.def[2]] : null;
        if (through) emit(`  \\tkzDrawCircle${opt(...s)}(${through[0]},${through[1]})`);
        else {
          const center = endName(v.c);
          const on = ctx.pts.find((q) => Math.abs(G.dist(val.get(q.id), v.c) - v.r) < 1e-9);
          const edge = on ? on.id : endName({ x: v.c.x + v.r, y: v.c.y });
          emit(`  \\tkzDrawCircle${opt(...s)}(${center},${edge})`);
        }
      } else if (v.type === 'rightangle') emit(`  \\tkzMarkRightAngle${opt('size=0.25', TKZ_COLOR(o))}(${o.def.slice(1).join(',')})`);
      else if (v.type === 'angle') emit(`  \\tkzMarkAngle${opt('size=0.6', TKZ_COLOR(o))}(${ccw(o, v).join(',')})`);
      else if (v.type === 'ticks') emit(`  \\tkzMarkSegment${opt('mark=' + TICK(v.n), TKZ_COLOR(o))}(${o.def[1]},${o.def[2]})`);
    }
    L.push(...draw);
    if (ctx.shownPts.length) L.push(`  \\tkzDrawPoints(${ctx.shownPts.map((o) => o.id).join(',')})`);
    for (const d of G.DIRS) {
      const g = ctx.shownPts.filter((o) => ctx.dirs.get(o.id) === d);
      for (const o of g) L.push(`  \\tkzLabelPoint[${d}](${o.id}){${texName(o.id)}}`);
    }
    L.push('\\end{tikzpicture}');
    if (!(opts && opts.noEmbed)) L.push(embed(doc));
    const body = L.join('\n') + '\n';
    return opts && opts.full ? standalone('tkz-euclide', body) : body;
  }

  const WHY = { orthocenter: 'تلاقي الارتفاعات', circumcenter: 'مركز الدائرة المحيطة', centroid: 'مركز الثقل', incenter: 'مركز الدائرة المحاطة', ninecenter: 'مركز دائرة النقاط التسع', mid: 'منتصف', foot: 'المسقط العمودي', inter: 'تقاطع' };

  function tikz(doc, opts) {
    const ctx = prep(doc), { val, live } = ctx, L = ['\\begin{tikzpicture}[line width=0.6pt]'];
    const at = (P) => { const n = nameAt(P, ctx); return n ? `(${n})` : `(${f(P.x)},${f(P.y)})`; };
    for (const o of ctx.pts) {
      const P = val.get(o.id), why = WHY[o.def[0]];
      L.push(`  \\coordinate (${o.id}) at (${f(P.x)},${f(P.y)});` + (why ? `  % ${why} (${o.def.slice(1).join(', ')})` : ''));
    }
    for (const o of live) {
      if (o.hidden) continue;
      const v = val.get(o.id), s = style(o), sh = shapeLines(o, v);
      if (sh) { L.push(...sh); continue; }
      if (v.type === 'polygon') L.push(`  \\draw${opt(...s)} ${v.pts.map(at).join(' -- ')} -- cycle;`);
      else if (v.type === 'line') {
        const [t0, t1] = G.extent(v, ctx.vis), d = G.sub(v.q, v.p);
        L.push(`  \\draw${opt(v.kind === 'vector' ? '-latex' : '', ...s)} ${at(G.add(v.p, G.mul(d, t0)))} -- ${at(G.add(v.p, G.mul(d, t1)))};`);
      } else if (v.type === 'circle') L.push(`  \\draw${opt(...s)} ${at(v.c)} circle [radius=${f(v.r)}];`);
      else if (v.type === 'rightangle' || v.type === 'angle') {
        const m = v.type === 'angle' ? ccw(o, v).map((id) => val.get(id)) : [v.a, v.o, v.b];
        const [A, O, B] = m, u = G.sub(A, O), w = G.sub(B, O), c = TKZ_COLOR(o);
        if (v.type === 'rightangle') {
          const p = G.add(O, G.mul(u, 0.25 / G.len(u))), q = G.add(O, G.mul(w, 0.25 / G.len(w)));
          L.push(`  \\draw${opt(c)} ${at(p)} -- ${at(G.sub(G.add(p, q), O))} -- ${at(q)};`);
        } else {
          const a0 = Math.atan2(u.y, u.x) * 180 / Math.PI; let a1 = Math.atan2(w.y, w.x) * 180 / Math.PI;
          while (a1 < a0) a1 += 360;
          L.push(`  \\draw${opt(c)} ([shift=(${f(a0)}:0.6)]${nameAt(O, ctx) || f(O.x) + ',' + f(O.y)}) arc [start angle=${f(a0)}, end angle=${f(a1)}, radius=0.6];`);
        }
      } else if (v.type === 'ticks') {
        const d = G.sub(v.b, v.a), u = G.mul(d, 1 / G.len(d)), n = { x: -u.y, y: u.x }, k = TICK(v.n).length;
        for (let i = 0; i < k; i++) {
          const c = G.add(G.mid(v.a, v.b), G.mul(u, (i - (k - 1) / 2) * 0.09));
          L.push(`  \\draw${opt(TKZ_COLOR(o))} ${at(G.add(c, G.mul(n, 0.12)))} -- ${at(G.sub(c, G.mul(n, 0.12)))};`);
        }
      }
    }
    for (const o of ctx.shownPts) L.push(`  \\fill (${o.id}) circle [radius=1.4pt] node [${ctx.dirs.get(o.id)}] {${texName(o.id)}};`);
    L.push('\\end{tikzpicture}');
    if (!(opts && opts.noEmbed)) L.push(embed(doc));
    const body = L.join('\n') + '\n';
    return opts && opts.full ? standalone('tikz', body) : body;
  }

  const api = { tkz, tikz, embed, fromCode, texName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MihbaraExport = api;
})(typeof window !== 'undefined' ? window : globalThis);
