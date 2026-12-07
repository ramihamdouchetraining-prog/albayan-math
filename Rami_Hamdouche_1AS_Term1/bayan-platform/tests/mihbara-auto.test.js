/* جدول التغيرات وجدول الإشارة التلقائيان: 20 دالة نموذجية من البكالوريا.
   node tests/mihbara-auto.test.js */
'use strict';
const assert = require('assert');
const F = require('../js/mihbara/figures/lib.js');

const texts = (tpl, p) => F.build({ tpl, p: Object.assign(F.defaults(tpl), p, { d: '1' }) }).filter((it) => it.k === 'text').map((it) => it.s);
/* سطر x كما يظهر (بعد عناوين الأسطر) */
const xrow = (tpl, p) => { const t = texts(tpl, p), lab = tpl === 'varauto' ? 3 : 2; return t.slice(lab); };

// [f, قيم x المنتظرة في الجدول بالترتيب، قيم f المنتظرة (تظهر في الجدول)]
const CASES = [
  ['x^2-4x+1', ['-\\infty', '2', '+\\infty'], ['+\\infty', '-3']],
  ['x^3-3x', ['-\\infty', '-1', '1', '+\\infty'], ['2', '-2', '-\\infty', '+\\infty']],
  ['(2x-1)/(x+1)', ['-\\infty', '-1', '+\\infty'], ['2', '+\\infty', '-\\infty']],
  ['(x^2+1)/x', ['-\\infty', '-1', '0', '1', '+\\infty'], ['-2', '2']],
  ['x/(x^2+1)', ['-\\infty', '-1', '1', '+\\infty'], ['-\\frac{1}{2}', '\\frac{1}{2}', '0']],
  ['e^x(x-1)', ['-\\infty', '0', '+\\infty'], ['-1', '0']],
  ['x e^(-x)', ['-\\infty', '1', '+\\infty'], ['\\frac{1}{\\mathrm{e}}', '-\\infty']],
  ['ln(x)/x', ['0', '\\mathrm{e}', '+\\infty'], ['\\frac{1}{\\mathrm{e}}', '-\\infty']],
  ['x ln(x)', ['0', '\\frac{1}{\\mathrm{e}}', '+\\infty'], ['-\\frac{1}{\\mathrm{e}}', '+\\infty']],
  ['sqrt(x+1)', ['-1', '+\\infty'], ['0', '+\\infty']],
  ['x^4-2x^2', ['-\\infty', '-1', '0', '1', '+\\infty'], ['-1', '0']],
  ['(x^2-1)/(x^2+1)', ['-\\infty', '0', '+\\infty'], ['1', '-1']],
  ['e^x/(1+e^x)', ['-\\infty', '+\\infty'], ['0', '1']],
  ['(x-1)/(x-2)^2', ['-\\infty', '0', '2', '+\\infty'], ['-\\frac{1}{4}', '+\\infty']],
  ['1/(x^2-1)', ['-\\infty', '-1', '0', '1', '+\\infty'], ['-1', '0']],
  ['x^2 e^(-x)', ['-\\infty', '0', '2', '+\\infty'], ['4\\mathrm{e}^{-2}', '0', '+\\infty'].slice(1)],
  ['ln(x^2+1)', ['-\\infty', '0', '+\\infty'], ['0', '+\\infty']],
  ['x^3/(x^2-1)', ['-\\infty', '-\\sqrt{3}', '-1', '1', '\\sqrt{3}', '+\\infty'], ['-\\frac{3\\sqrt{3}}{2}', '\\frac{3\\sqrt{3}}{2}']],
  ['x^5-5x', ['-\\infty', '-1', '1', '+\\infty'], ['4', '-4']],
  ['(x^2-4)/(x-1)', ['-\\infty', '1', '+\\infty'], ['+\\infty', '-\\infty']],
];
let ok = 0;
const fails = [];
for (const [f, xs, vs] of CASES) {
  try {
    const t = xrow('varauto', { f });
    const got = t.slice(0, xs.length);
    assert.deepStrictEqual(got, xs, 'x');
    for (const v of vs) assert(t.includes(v), `القيمة ${v} غائبة: ${t.join(' | ')}`);
    ok++;
  } catch (e) { fails.push(f + ' → ' + e.message.split('\n')[0] + ' :: ' + (() => { try { return xrow('varauto', { f }).join(' | '); } catch (x) { return x.message; } })()); }
}
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log(`✔ جدول التغيرات التلقائي: ${ok}/${CASES.length}`);

/* جدول الإشارة */
const S = [
  ['(x-2)/(x+1)', ['-\\infty', '-1', '2', '+\\infty'], ['+', '||', '-', '0', '+']],
  ['x^2-4', ['-\\infty', '-2', '2', '+\\infty'], ['+', '0', '-', '0', '+']],
  ['(x-1)^2', ['-\\infty', '1', '+\\infty'], ['+', '0', '+']],
  ['ln(x)', ['0', '1', '+\\infty'], ['-', '0', '+']],
];
for (const [f, xs, sg] of S) {
  const t = xrow('signauto', { f });
  assert.deepStrictEqual(t.slice(0, xs.length), xs, f);
  assert.deepStrictEqual(t.slice(xs.length).filter((x) => ['+', '-', '0'].includes(x)), sg.filter((x) => x !== '||'), f + ': ' + t.join(' '));
}
/* المجال المحدد والأخطاء الواضحة */
assert.deepStrictEqual(xrow('varauto', { f: 'x^2', a: '-1', b: '2' }).slice(0, 3), ['-1', '0', '2']);
assert.throws(() => F.build({ tpl: 'varauto', p: { f: 'ln(x^2-1)', a: '-inf', b: '+inf', d: '1' } }), /متصل/);
assert.throws(() => F.build({ tpl: 'varauto', p: { f: 'x', a: '3', b: '1', d: '1' } }));
/* القالب اليدوي يقبل a||b عند القطب */
assert(F.svg({ tpl: 'variation', p: { x: '-inf ; 1 ; +inf', s: '- ; || ; -', v: '1 ; -inf||+inf ; 1' } }).includes('∞'));
console.log('✔ جدول الإشارة التلقائي والمجالات');
