/* بنك البيان داخل المحبرة: كل التمارين تتحوّل دون خطأ، والنص المحرَّر خالٍ من أوامر LaTeX خارج الصيغ،
   وورقة من تمارين البنك (محرَّرة وخام) تُصرَّف بـ XeLaTeX موضوعاً وتصحيحاً.
   node tests/mihbara-bank.test.js */
'use strict';
const assert = require('assert');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const B = require('../js/mihbara/bank.js');
const T = require('../js/mihbara/texgen.js');
const S = require('../js/mihbara/store.js');
const data = require('../asatida/data/exercises.json');

let editable = 0, raw = 0;
for (const e of data.exercises) {
  const r = B.convert(e);
  assert(r.blocks.length, e.id);
  if (r.raw) { raw++; assert.strictEqual(r.blocks[0].t, 'x'); continue; }
  editable++;
  for (const b of r.blocks) {
    if (b.t === 's') { assert(b.raw); continue; }
    const outside = b.text.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, '');
    assert(!/\\[a-zA-Z]/.test(outside), `${e.id}: أمر خارج الصيغة: ${outside.slice(0, 120)}`);
    assert.strictEqual((b.text.split('$').length - 1) % 2, 0, `${e.id}: $ غير مغلق`);
  }
}
assert(editable > 1200, 'التمارين القابلة للتعديل: ' + editable);
console.log(`✔ بنك البيان: ${editable} تمريناً قابلاً للتعديل و${raw} يبقى LaTeX كما هو`);

/* الأوامر الخطرة لا تمرّ حتى في الكتلة الخام */
assert(!/\\input|\\write18/.test(T.sujet(S.clean({ head: {}, exos: [{ blocks: [{ t: 'x', text: '\\input{/etc/passwd} \\write18{rm}' }, { t: 's', raw: true, text: '\\immediate\\write18{x}' }] }] }))));
/* نقاط الأسئلة: \pts ومجموعها للتمرين */
const tp = T.sujet(S.clean({ head: {}, exos: [{ blocks: [{ t: 'q', text: 'أ', pts: '1.5' }, { t: 'h', text: 'ب', pts: '2' }, { t: 'q', text: 'ج', pts: 'x' }] }] }));
assert(tp.includes('\\begin{exercice}[3.5]') && tp.includes('\\pts{1.5}') && tp.includes('\\pts{2}'), tp);

/* ورقة من البنك: تمرينان محرَّران وتمرين بشكل (خام) من كل مستوى */
const pick = [];
for (const lv of ['1AS', '2AS', '3AS', '4AM']) {
  const of = data.exercises.filter((e) => (data.docs[e.doc] || {}).level === lv);
  const ed = of.filter((e) => !B.convert(e).raw), rw = of.filter((e) => B.convert(e).raw && e.fig);
  pick.push(ed[3], ed[Math.floor(ed.length / 2)], rw[1]);
}
const doc = S.clean({
  head: { titre: 'اختبار من بنك البيان', niveau: 'مختلط', duree: 'ساعتان' },
  exos: pick.filter(Boolean).map((e) => ({ title: B.title(e), src: e.id, blocks: B.convert(e).blocks })),
});
assert(doc.exos.every((x) => x.src), 'المصدر محفوظ');
const out = path.join(__dirname, '..', 'lab', 'mihbara', 'out', 'bank');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'sujet.tex'), T.sujet(doc));
fs.writeFileSync(path.join(out, 'corrige.tex'), T.CORRIGE);
const cls = path.join(__dirname, '..', '..', '..', 'bayan-exams', 'latex');
for (const f of ['sujet.tex', 'corrige.tex']) {
  const r = cp.spawnSync('xelatex', ['-interaction=nonstopmode', '-halt-on-error', f], { cwd: out, env: { ...process.env, TEXINPUTS: '.;' + cls + '//;' + path.delimiter }, encoding: 'utf8' });
  if (r.error) { console.log('xelatex غير متوفر — تخطّي التصريف'); break; }
  assert.strictEqual(r.status, 0, f + '\n' + (r.stdout || '').split('\n').filter((l, i, a) => /^!/.test(l) || /^!/.test(a[i - 1] || '') || /^l\.\d/.test(l)).slice(0, 12).join('\n'));
}
console.log(`✔ ورقة من ${doc.exos.length} تمارين البنك صُرِّفت موضوعاً وتصحيحاً`);
