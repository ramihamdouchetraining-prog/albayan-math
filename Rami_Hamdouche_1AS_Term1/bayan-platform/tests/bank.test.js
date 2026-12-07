// اختبار آلي لبنك الأسئلة:  node tests/bank.test.js
// يتحقق أن لكل سؤال 4 خيارات مختلفة، وأن كل صيغة رياضية تُعرض بلا خطأ
// (400 نسخة عشوائية لكل سؤال مولَّد)، وأن كل مهارة في خريطة الكتاب لها سؤال.
global.window = global; global.BAYAN = {};
require('../js/bank.js'); require('../js/bank-plus.js'); require('../js/bank-x.js');
const katex = require('../vendor/katex/katex.min.js');
const B = global.BAYAN;
const M = { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\D': '\\mathbb{D}', '\\Q': '\\mathbb{Q}' };
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
let bad = 0, n = 0; const perSkill = {}, ids = new Set();
const chk = s => {
  const parts = String(s).split('$');
  if (parts.length % 2 === 0) { bad++; console.log('ODD $:', s); }
  parts.forEach((p, i) => { if (i % 2) try { katex.renderToString(p, { throwOnError: true, macros: M }); } catch (e) { bad++; console.log('KATEX:', p, e.message); } });
};
for (const q of B.bank) {
  if (ids.has(q.id)) { bad++; console.log('DUP ID', q.id); } ids.add(q.id);
  if (!B.book.skills[q.skill]) { bad++; console.log('NO SKILL', q.id); }
  perSkill[q.skill] = (perSkill[q.skill] || 0) + 1;
  for (let s = 1; s <= (q.gen ? 400 : 1); s++) {
    const d = q.gen ? q.gen(rng(s * 7919)) : q; n++;
    const texts = [d.o[0], ...d.o.slice(1).map(x => x[0])];
    if (texts.length !== 4 || new Set(texts).size !== 4) { bad++; console.log('DUP/len', q.id, texts); }
    chk(d.q); texts.forEach(chk); d.o.slice(1).forEach(x => x[1] && chk(x[1]));
  }
}
const missing = Object.keys(B.book.skills).filter(s => !perSkill[s]);
console.log(`questions=${B.bank.length} instances=${n} problems=${bad} skillsWithoutQuestion=${missing.length}`);
process.exit(bad || missing.length ? 1 : 0);
