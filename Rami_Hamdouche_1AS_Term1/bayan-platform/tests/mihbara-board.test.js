/* اختبار اللوح: دقة عددية، ذهاب وإياب كود ↔ رسم، وتصريف كل مخرج ومطابقة نقاط LaTeX للحساب.
   node tests/mihbara-board.test.js   (التصريف يتطلب pdflatex مع tkz-euclide) */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const G = require('../js/mihbara/board/core.js');
const X = require('../js/mihbara/board/export.js');

const o = (id, ...def) => ({ id, def });
const hide = (x) => Object.assign(x, { hidden: true });
const near = (a, b, e = 1e-9) => assert(Math.abs(a - b) < e, `${a} ≠ ${b}`);

/* شكل التجربة: مثلث + ارتفاعات + أويلر + دائرة النقاط التسع */
const euler = {
  v: 1, objects: [
    o('A', 'free', 0, 0), o('B', 'free', 8, 0), o('C', 'free', 2.25, 6.5),
    o('t', 'polygon', 'A', 'B', 'C'),
    o('H', 'orthocenter', 'A', 'B', 'C'), o('O', 'circumcenter', 'A', 'B', 'C'), o('N', 'ninecenter', 'A', 'B', 'C'),
    o('H_a', 'foot', 'A', 'B', 'C'), o('H_b', 'foot', 'B', 'A', 'C'), o('H_c', 'foot', 'C', 'A', 'B'),
    o('s1', 'segment', 'A', 'H_a'), o('s2', 'segment', 'B', 'H_b'), o('s3', 'segment', 'C', 'H_c'),
    o('c1', 'circumcircle', 'A', 'B', 'C'), o('c9', 'ninecircle', 'A', 'B', 'C'),
    Object.assign(o('e', 'line', 'O', 'H'), { dash: true, color: '#B5303A' }),
    o('r1', 'rightangle', 'A', 'H_a', 'C'),
  ],
};
/* كل الإنشاءات الأخرى */
const all = {
  v: 1, objects: [
    o('A', 'free', 0, 0), o('B', 'free', 6, 1), o('C', 'free', 2, 5),
    o('M', 'mid', 'A', 'B'), o('G', 'centroid', 'A', 'B', 'C'), o('I', 'incenter', 'A', 'B', 'C'),
    o('R', 'reflect', 'C', 'A', 'B'), o('S', 'symm', 'C', 'M'), o('T', 'rotate', 'B', 'A', 40), o('U', 'translate', 'C', 'A', 'B'),
    o('l1', 'line', 'A', 'B'), o('p', 'perp', 'C', 'A', 'B'), o('q', 'para', 'C', 'A', 'B'), o('b', 'bisector', 'B', 'A', 'C'),
    o('m', 'perpbis', 'A', 'C'), o('l2', 'ray', 'B', 'C'), o('K', 'inter', 'b', 'l2'), o('J', 'inter', 'p', 'l1'),
    o('k1', 'circle', 'M', 'A'), o('k2', 'circleR', 'C', 2), o('k3', 'incircle', 'A', 'B', 'C'),
    o('P', 'interLC', 'q', 'k2', 1), o('Q', 'interCC', 'k1', 'k2', 0), o('W', 'on', 'k1', 70), o('V', 'on', 'l1', 1.2),
    o('v', 'vector', 'A', 'M'), o('a', 'angle', 'C', 'A', 'B'), o('d1', 'ticks', 'A', 'M', 2), o('d2', 'ticks', 'M', 'B', 2),
    hide(o('hid', 'mid', 'A', 'C')),
  ],
};

let v = G.evaluate(G.validate(euler));
const P = (id) => v.get(id);
const perp = (a, b, c, d) => near(G.dot(G.sub(b, a), G.sub(d, c)), 0, 1e-8);
perp(P('A'), P('H'), P('B'), P('C')); perp(P('B'), P('H'), P('A'), P('C')); perp(P('C'), P('H'), P('A'), P('B'));
for (const id of ['H_a', 'H_b', 'H_c']) near(G.dist(P(id), P('N')), P('c9').r);
near(G.cross(G.sub(P('H'), P('O')), G.sub(P('N'), P('O'))), 0, 1e-8);   // أويلر

/* السحب: كل العلاقات تبقى */
for (let k = 0; k < 200; k++) {
  const d = JSON.parse(JSON.stringify(euler));
  d.objects[2].def = ['free', Math.cos(k) * 7 + 3, 1 + Math.abs(Math.sin(k * 1.7)) * 6];
  v = G.evaluate(d);
  for (const id of ['H_a', 'H_b', 'H_c']) near(G.dist(v.get(id), v.get('N')), v.get('c9').r, 1e-7);
}

/* توازٍ ← غير معرَّف دون انهيار */
const par = { v: 1, objects: [o('A', 'free', 0, 0), o('B', 'free', 1, 0), o('C', 'free', 0, 1), o('a', 'line', 'A', 'B'), o('b', 'para', 'C', 'A', 'B'), o('X', 'inter', 'a', 'b'), o('Y', 'mid', 'X', 'A')] };
v = G.evaluate(G.validate(par)); assert(v.get('X') === null && v.get('Y') === null);
assert(!X.tkz(par, { noEmbed: true }).includes('{X}'));

/* الحذف يتبعه كل ما بُني عليه */
assert.deepStrictEqual(G.remove(euler, 'H').objects.map((x) => x.id).filter((i) => i === 'H' || i === 'e'), []);

/* التحقق يرفض الدخيل */
for (const bad of [[o('A', 'free', 0, '1')], [o('A', 'mid', 'B', 'C')], [o('A', 'constructor', 1)], [o('A}\\input{x', 'free', 0, 0)], [Object.assign(o('A', 'free', 0, 0), { color: 'red}' })]]) {
  assert.throws(() => G.validate({ v: 1, objects: bad }));
}

/* ذهاب وإياب */
for (const d of [euler, all, par]) for (const fn of [X.tkz, X.tikz]) assert.deepStrictEqual(X.fromCode(fn(d, { full: true })), d);
assert.strictEqual(X.fromCode('\\draw (0,0);'), null);

/* التصريف + مطابقة إحداثيات LaTeX */
const out = path.join(__dirname, '..', 'lab', 'mihbara', 'out', 'board');
fs.mkdirSync(out, { recursive: true });
let compiled = 0, checked = 0;
for (const [name, doc] of [['euler', euler], ['all', all]]) {
  const val = G.evaluate(doc);
  const ids = doc.objects.filter((x) => G.kindOf(x) === 'point' && val.get(x.id)).map((x) => x.id);
  for (const [mode, fn] of [['tkz', X.tkz], ['tikz', X.tikz]]) {
    const probe = ids.map((id) => `\\path let \\p1=(${id}) in \\pgfextra{\\typeout{PT ${id} \\x1 \\space\\y1}};`).join('\n') + '\n\\end{tikzpicture}';
    const tex = fn(doc, { full: true }).replace('\\usepackage{' + (mode === 'tkz' ? 'tkz-euclide' : 'tikz') + '}', (m) => m + '\n\\usetikzlibrary{calc}').replace('\\end{tikzpicture}', () => probe);
    const file = `${name}-${mode}.tex`;
    fs.writeFileSync(path.join(out, file), tex);
    try { execFileSync('pdflatex', ['-interaction=nonstopmode', '-halt-on-error', file], { cwd: out, stdio: 'pipe' }); }
    catch (e) {
      if (e.code === 'ENOENT') { console.log('pdflatex غير متوفر: تخطّينا التصريف'); process.exit(0); }
      console.error(fs.readFileSync(path.join(out, file.replace('.tex', '.log')), 'utf8').split('\n').filter((l, i, a) => l.startsWith('!') || (a[i - 1] || '').startsWith('!')).join('\n'));
      throw new Error('فشل تصريف ' + file);
    }
    compiled++;
    const log = fs.readFileSync(path.join(out, file.replace('.tex', '.log')), 'utf8');
    for (const id of ids) {
      const m = new RegExp(`PT ${id.replace(/'/g, "\\'")} (-?[\\d.]+)pt\\s+(-?[\\d.]+)pt`).exec(log);
      assert(m, `لا إحداثيات للنقطة ${id} في ${file}`);
      const x = m[1] / 28.4527559, y = m[2] / 28.4527559, w = val.get(id);
      assert(Math.hypot(x - w.x, y - w.y) < 0.01, `${file}: ${id} في LaTeX (${x.toFixed(3)},${y.toFixed(3)}) ≠ (${w.x.toFixed(3)},${w.y.toFixed(3)})`);
      checked++;
    }
  }
}
/* الأشكال الحرة وأشكال المكتبة على اللوح نفسه: ذهاب وإياب + تصريف XeLaTeX في الوضعين */
const F = require('../js/mihbara/figures/lib.js');
const free = { v: 1, objects: [
  o('A', 'free', 0, 0), o('B', 'free', 4, 0), o('s', 'segment', 'A', 'B'),
  Object.assign(o('r', 'rect', 0, 1, 4, -3), { fill: '#fbe6bd', width: 3 }),
  Object.assign(o('e', 'ellipse', 5, 0, 3, 2), { dash: true, color: '#B5303A' }),
  Object.assign(o('a', 'arrow', 0, 3, 3, 4), { heads: '<>' }),
  Object.assign(o('t', 'label', 2, 5), { text: 'الشكل $f(x)=x^2$ \\input{x} }' }),
  Object.assign(o('u', 'label', 6, 5), { text: '\\frac{1}{2}' }),
  Object.assign(o('f', 'fig', 9, 0, 0.6), { tpl: 'plot', p: F.defaults('plot') }),
  Object.assign(o('g', 'fig', 9, -6, 0.5), { tpl: 'variation', p: F.defaults('variation') }),
] };
assert.throws(() => G.validate({ v: 1, objects: [Object.assign(o('f', 'fig', 0, 0, 1), { tpl: 'plot', p: { 'a}': '1' } })] }));
assert.throws(() => G.validate({ v: 1, objects: [Object.assign(o('f', 'rect', 0, 0, 1, 1), { fill: 'red' })] }));
for (const [mode, fn] of [['tkz', X.tkz], ['tikz', X.tikz]]) {
  const tex = fn(free, { full: true });
  assert.deepStrictEqual(X.fromCode(tex), free);
  assert(!/\\input/.test(tex.split('%mihbara')[0]), 'تسرّب أمر خطر');
  const file = `free-${mode}.tex`;
  fs.writeFileSync(path.join(out, file), tex);
  try { execFileSync('xelatex', ['-interaction=nonstopmode', '-halt-on-error', file], { cwd: out, stdio: 'pipe' }); }
  catch (e) {
    if (e.code === 'ENOENT') break;
    console.error(fs.readFileSync(path.join(out, file.replace('.tex', '.log')), 'utf8').split('\n').filter((l, i, a) => l.startsWith('!') || (a[i - 1] || '').startsWith('!')).join('\n'));
    throw new Error('فشل تصريف ' + file);
  }
  compiled++;
}
console.log(`✔ اللوح: عددياً + ذهاب وإياب + ${compiled} ملفات صُرِّفت + ${checked} نقطة متطابقة`);
