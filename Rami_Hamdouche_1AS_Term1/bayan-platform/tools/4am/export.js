// يصدّر بنك 4 متوسط إلى JSON (مع نسخ من الأسئلة المولَّدة) ليتحقق منه verify.py
//   node tools/4am/export.js <ملف.json> [عدد النسخ لكل مولّد]
const fs = require('fs'), path = require('path');
global.window = global; global.BAYAN = {};
['book', 'figs', 'bank-a', 'bank-b', 'bank-c'].forEach(f => require(path.join(__dirname, '../../js/4am', f + '.js')));
const B = global.BAYAN;
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const N = Number(process.argv[3] || 300);
const out = [];
for (const q of B.bank) {
  if (!q.gen) { const { fig, ...x } = q; out.push(x); continue; }
  for (let s = 1; s <= N; s++) { const { fig, ...d } = q.gen(rng(s * 7919)); out.push({ id: q.id, skill: q.skill, d: q.d, k: q.k, generated: true, seed: s, ...d }); }
}
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(`exported ${out.length} instances from ${B.bank.length} challenges`);
