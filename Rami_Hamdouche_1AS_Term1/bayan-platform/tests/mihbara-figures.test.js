/* مكتبة الأشكال: المحلّل، الكسور، الرفض الآمن، وتصريف كل القوالب بـ XeLaTeX داخل صنف البيان.
   node tests/mihbara-figures.test.js */
'use strict';
const assert = require('assert');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const F = require('../js/mihbara/figures/lib.js');
const T = require('../js/mihbara/texgen.js');
const S = require('../js/mihbara/store.js');

const near = (a, b) => assert(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
near(F.compile('x^2 - 2x - 1')(3), 2);
near(F.compile('-x^2')(3), -9);
near(F.compile('2(x+1)(x-1)')(2), 6);
near(F.compile('sqrt(x+2)')(7), 3);
near(F.compile('e^x + ln(e) + 2pi')(0), 2 + 2 * Math.PI);
near(F.compile('1/(x-1)')(3), 0.5);
for (const bad of ['', 'x+', 'constructor', 'window.alert(1)', '(x', 'x)', '2**']) assert.throws(() => F.compile(bad), undefined, bad);
assert.deepStrictEqual(F.frac('0.2'), [1, 5]);
assert.strictEqual(F.frac('abc'), null);
assert(F.tikz({ tpl: 'tree', p: F.defaults('tree') }).includes('\\frac{1}{4}'), 'P(A∩B) = 1/3 × 3/4');
assert.throws(() => F.tikz({ tpl: 'tree', p: { pa: '3/2' } }));
const evil = F.tikz({ tpl: 'venn', p: { a: '\\input{x}', b: '\\write18{rm}', l: '}}$', m: '%', r: '<script>', o: '1' } });
assert(!/\\input|\\write18/.test(evil), evil);
assert(!F.svg({ tpl: 'venn', p: { r: '<script>' } }).includes('<script>'));
assert(!F.valid({ tpl: 'toString' }));

const ids = Object.keys(F.templates);
const figs = ids.map((id) => ({ t: 'fig', text: '', fig: { tpl: id, p: F.defaults(id) } }));
const doc = S.clean({ head: { titre: 'كل الأشكال' }, exos: [{ title: 'المكتبة', blocks: figs.flatMap((b, i) => (i && i % 3 === 0 ? [{ t: 'br' }, b] : [b])) }] });
assert.strictEqual(doc.exos[0].blocks.filter((b) => b.t === 'fig' && b.fig.tpl).length, ids.length, 'المخزن يحفظ القوالب');
const src = T.sujet(doc);
assert.strictEqual((src.match(/\\begin\{tikzpicture\}/g) || []).length, ids.length);

const out = path.join(__dirname, '..', 'lab', 'mihbara', 'out');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'figures.tex'), src);
const cls = path.join(__dirname, '..', '..', '..', 'bayan-exams', 'latex');
const r = cp.spawnSync('xelatex', ['-interaction=nonstopmode', '-halt-on-error', '-output-directory=' + out, path.join(out, 'figures.tex')],
  { env: { ...process.env, TEXINPUTS: cls + '//;' + path.delimiter }, encoding: 'utf8' });
if (r.error) console.log('xelatex غير متوفر — تخطّي التصريف');
else assert.strictEqual(r.status, 0, (r.stdout || '').split('\n').filter((l, i, a) => /^!/.test(l) || /^!/.test(a[i - 1] || '')).slice(0, 8).join('\n'));
console.log(`✔ مكتبة الأشكال: ${ids.length} قالباً`);

/* أشكال المعرض الهندسية صالحة وكل كائناتها معرَّفة */
const G = require('../js/mihbara/board/core.js');
const ctx = { window: { MihbaraFig: F, MihbaraIcons: require('../js/mihbara/icons.js') } };
require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'mihbara', 'figures', 'gallery.js'), 'utf8'), ctx);
for (const [name, icon, objects] of ctx.window.MihbaraGallery.PRESETS) {
  const d = JSON.parse(JSON.stringify({ v: 1, objects }));
  const val = G.evaluate(G.validate(d));
  assert(d.objects.every((x) => val.get(x.id)), name);
  assert(ctx.window.MihbaraIcons.has(icon), icon);
}
console.log('✔ أشكال المعرض الهندسية');
