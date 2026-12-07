// اختبار آلي لبنك البكالوريا:  node tests/bac.test.js
// لكل سؤال: 4 خيارات مختلفة، حل مفصل، صعوبة 1–3، مهارة وشعب صالحة،
// وكل صيغة (في السؤال والخيارات والفخاخ والحل) تُعرض في KaTeX دون خطأ.
global.window = global; global.BAYAN = {};
require('../js/bac/book.js'); require('../js/bac/bank-a.js'); require('../js/bac/bank-b.js'); require('../js/bac/bank-c.js'); require('../js/bac/bank-x.js');
const katex = require('../vendor/katex/katex.min.js');
const B = global.BAYAN;
const M = { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\D': '\\mathbb{D}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}' };
let bad = 0; const fail = (...a) => { bad++; console.log(...a); };
const chk = (id, s) => {
  String(s).split('$$').forEach((blk, j) => {
    const r = (p, d) => { try { katex.renderToString(p, { throwOnError: true, displayMode: d, macros: { ...M } }); } catch (e) { fail(id, 'KATEX:', p.slice(0, 60), '→', e.message.slice(0, 90)); } };
    if (j % 2) return r(blk, true);
    const parts = blk.split('$'); if (parts.length % 2 === 0) fail(id, 'ODD $:', blk.slice(0, 80));
    parts.forEach((p, i) => { if (i % 2) r(p, false); });
  });
};
const ids = new Set(), perSkill = {}, perUnit = {};
const STREAMS = Object.keys(B.streams);
for (const q of B.bank) {
  if (ids.has(q.id)) fail('DUP ID', q.id); ids.add(q.id);
  const sk = B.book.skills[q.skill]; if (!sk) { fail(q.id, 'NO SKILL', q.skill); continue; }
  const u = 'u' + q.skill.slice(1).split('.')[0];
  if (!B.book.units[u]) fail(q.id, 'NO UNIT', u);
  if (![1, 2, 3].includes(q.d)) fail(q.id, 'BAD d', q.d);
  const st = q.st || sk.st || B.book.units[u].st;
  if (!st.every(s => STREAMS.includes(s))) fail(q.id, 'BAD STREAM', st);
  if (q.st && sk.st && !q.st.every(s => sk.st.includes(s))) fail(q.id, 'STREAM WIDER THAN SKILL');
  if (!q.ex || q.ex.length < 20) fail(q.id, 'NO/SHORT EXPLANATION');
  const opts = [q.o[0], ...q.o.slice(1).map(x => x[0])];
  if (opts.length !== 4 || new Set(opts).size !== 4) fail(q.id, 'OPTIONS', opts);
  [q.q, ...opts, ...q.o.slice(1).map(x => x[1] || ''), q.ex].forEach(s => chk(q.id, s));
  perSkill[q.skill] = (perSkill[q.skill] || 0) + 1;
  STREAMS.forEach(s => { if (st.includes(s)) (perUnit[u] = perUnit[u] || {})[s] = ((perUnit[u] || {})[s] || 0) + 1; });
}
const missing = Object.keys(B.book.skills).filter(s => !perSkill[s]);
if (missing.length) fail('SKILLS WITHOUT QUESTION:', missing.join(' '));
Object.entries(B.book.units).forEach(([u, x]) => x.st.forEach(s => { const n = (perUnit[u] || {})[s] || 0; if (n < 6) fail(`UNIT ${u} has only ${n} questions for stream ${s}`); }));
// تدرج: كل وحدة مسندة إلى فصل لكل شعبة تغطيها
STREAMS.forEach(s => Object.entries(B.book.units).filter(([, x]) => x.st.includes(s)).forEach(([u]) => {
  if (!B.progression.terms.some(t => (t.units[s] || []).includes(u))) fail(`UNIT ${u} not in any term for ${s}`);
}));
const byD = [1, 2, 3].map(d => B.bank.filter(q => q.d === d).length);
console.log(`bac questions=${B.bank.length} (d1/d2/d3 = ${byD.join('/')}) units=${Object.keys(perUnit).length} problems=${bad}`);
process.exit(bad ? 1 : 0);
