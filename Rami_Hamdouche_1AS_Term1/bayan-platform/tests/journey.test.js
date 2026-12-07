// اختبار آلي لرحلة البيان (النموذج: وحدة الأسية):  node tests/journey.test.js
// 1) محلّل العبارات (mathx): القراءة، التكافؤ، LaTeX، الشكل.
// 2) كل عنصر: نوع معروف، بنية سليمة، شرح، وكل صيغة تُعرض في KaTeX دون خطأ (200 نسخة لكل عنصر مولَّد)؛
//    أجوبة mathin تُقرأ، والفخاخ لا تساوي الجواب؛ المراجع موجودة في بنك البكالوريا.
// (صحّة الأجوبة رياضياً يتحقق منها:  python tools/journey/verify.py)
'use strict';
const katex = require('../vendor/katex/katex.min.js');
const { load, instances, LEVELS } = require('../tools/journey/export.js');
const M = require('../js/journey/mathx.js');

let bad = 0, n = 0;
const fail = (...a) => { bad++; if (bad <= 60) console.log('✗', ...a); };
const MACROS = { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\C': '\\mathbb{C}', '\\D': '\\mathbb{D}', '\\Q': '\\mathbb{Q}' };
const tex = (id, s) => {
  if (/\\text\{[^}]*[؀-ۿ]/.test(String(s))) fail(id, 'ARABIC INSIDE \\text{} (KaTeX cannot shape it)');
  String(s == null ? '' : s).split('$$').forEach((blk, j) => {
    const r = (p, d) => { try { katex.renderToString(p, { throwOnError: true, displayMode: d, strict: 'ignore', macros: { ...MACROS } }); } catch (e) { fail(id, 'KATEX:', p.slice(0, 60), '→', e.message.slice(0, 90)); } };
    if (j % 2) return r(blk, true);
    const parts = blk.split('$'); if (parts.length % 2 === 0) fail(id, 'ODD $:', blk.slice(0, 80));
    parts.forEach((p, i) => { if (i % 2) r(p, false); });
  });
};
const raw = (id, s) => { try { katex.renderToString(s, { throwOnError: true, strict: 'ignore' }); } catch (e) { fail(id, 'KATEX raw:', s, e.message.slice(0, 80)); } };

/* ---------- 1) المحلّل ---------- */
const P = M.parse;
const same = (a, b) => M.same(P(a), P(b));
[['2x', 'x*2'], ['e^(2x+1)', '(e^(x))^2*e'], ['e^(x)^2', 'e^(x^2)'], ['(1-x)*e^(-x)', 'e^(-x)-x*e^(-x)'], ['ln(20)/2', 'ln(sqrt(20))'], ['(x^2+2x)e^x', 'x(x+2)e^(x)'],
  ['-x^2', '0-x*x'], ['e^-x*2', '2/e^x'], ['sqrt(4)', '2'], ['2pi', 'pi+pi'], ['3,5', '7/2'], ['ln(e^(3))', '3']]
  .forEach(([a, b]) => { if (!same(a, b)) fail('mathx same', a, b); });
[['x^2', '2x'], ['ln(2)', '0.693'], ['e^(x+1)', 'e^x+1'], ['(1+x)*e^(-x)', '(1-x)*e^(-x)'], ['2^3^2', '64']]
  .forEach(([a, b]) => { if (same(a, b)) fail('mathx differ', a, b); });
['', '2+', '(', 'x*', 'ln(', '2$'].forEach(s => { try { P(s); fail('mathx should reject', JSON.stringify(s)); } catch { /* ok */ } });
['2x', '(1-x)e^(-x', 'ln(20)/2', 'sqrt(2)', 'e^(2x+1)', '-3,5x^2', '2*3', 'pi'].forEach(s => raw('tex ' + s, M.tex(P(s))));
if (M.tex(P('2x')) !== '2x') fail('tex 2x →', M.tex(P('2x')));
if (!M.form(P('e^(2x+1)'), 'exp') || M.form(P('e^x*e^(x+1)'), 'exp') || !M.form(P('ln(2)'), 'const') || M.form(P('x'), 'const')) fail('mathx form');

/* ---------- 2) العناصر ---------- */
let totalUnits = 0, totalNodes = 0, totalIds = 0;
for (const level of Object.keys(LEVELS)) {
const { B, all } = load('u4', level);
const KINDS = new Set(['qcm', 'why', 'tf', 'num', 'order', 'match', 'bins', 'spot', 'plot', 'mathin', 'slider', 'vartable', 'build']);
const ids = new Set();
for (const U of Object.values(all)) {
totalNodes += U.nodes.length;
if (!B.book.units[U.id]) fail(U.id, 'UNIT NOT IN BOOK MAP');
if (U.nodes.map(x => x.type).join() !== 'idea,practice,practice,practice,trap,book,boss' && U.nodes.length < 6) fail(U.id, 'NODE PLAN');
U.nodes.forEach(nd => { if (!nd.items.length) fail(nd.id, 'EMPTY NODE'); nd.items.forEach(it => { const id = it.ref || it.id; if (ids.has(id)) fail(id, 'DUPLICATE ID'); ids.add(id); }); });
const boss = U.nodes.find(x => x.type === 'boss');
if (!boss || boss.items.some(it => !(it.pts > 0))) fail('boss: every item needs pts');
if (boss) tex(U.id + ' boss ctx', boss.ctx);

for (const { it, ref, node } of instances(B, U, 200)) {
  n++;
  if (!it) { fail(ref, 'REF NOT IN BAC BANK'); continue; }
  const id = it.id;
  if (!KINDS.has(it.k)) fail(id, 'UNKNOWN KIND', it.k);
  if (!it.q || it.q.length < 6) fail(id, 'NO QUESTION');
  if (!it.ex || it.ex.length < 10) fail(id, 'NO/SHORT EXPLANATION');
  [it.q, it.ex, it.step].forEach(s => tex(id, s));
  switch (it.k) {
    case 'qcm': case 'why':
      if (typeof it.o[0] !== 'string' || it.o.length < 3 || it.o.slice(1).some(o => !Array.isArray(o))) fail(id, 'QCM SHAPE');
      it.o.forEach(o => (Array.isArray(o) ? o : [o]).forEach(s => tex(id, s)));
      break;
    case 'tf': if (typeof it.a !== 'boolean') fail(id, 'TF a'); tex(id, it.trap); break;
    case 'num': if (!Number.isFinite(it.a)) fail(id, 'NUM a'); Object.values(it.traps || {}).forEach(s => tex(id, s)); break;
    case 'mathin': {
      let want;
      try { want = P(it.a); } catch { fail(id, 'ANSWER DOES NOT PARSE', it.a); break; }
      if (it.form && !M.form(want, it.form)) fail(id, 'ANSWER NOT IN REQUIRED FORM', it.a);
      if (it.noX && M.hasX(want)) fail(id, 'noX but answer has x');
      raw(id, it.show || M.tex(want)); if (it.lhs) raw(id, it.lhs);
      (it.traps || []).forEach(([t, msg]) => { try { if (M.same(P(t), want)) fail(id, 'TRAP EQUALS ANSWER', t); } catch { fail(id, 'TRAP DOES NOT PARSE', t); } tex(id, msg); });
      if (it.formMsg) tex(id, it.formMsg);
      break;
    }
    case 'slider': {
      const S = it.slider;
      if (!S.goal(S.answer) || S.goal(S.min) || S.goal(S.start)) fail(id, 'SLIDER GOAL', S.answer, S.min, S.start);
      if (S.answer < S.min || S.answer > S.max) fail(id, 'SLIDER ANSWER OUT OF RANGE');
      [S.trap, S.hint, S.read(S.start), S.read(S.answer)].forEach(s => tex(id, s)); raw(id, S.name);
      const d = S.draw(S.answer);
      if (!(d.curves || []).every(c => Number.isFinite(c.f(S.view.x[0] + 0.37 * (S.view.x[1] - S.view.x[0])))) || !((d.curves || []).length + (d.points || []).length)) fail(id, 'SLIDER DRAW');
      break;
    }
    case 'vartable': {
      const T = it.vt, m = T.xs.length;
      if (T.signs.length !== m - 1 || T.arrows.length !== m - 1 || T.vals.length !== m) fail(id, 'VT LENGTHS');
      T.signs.forEach((s, i) => { if (!['+', '-'].includes(s)) fail(id, 'VT SIGN'); if ((s === '+') !== (T.arrows[i] === 'u')) fail(id, 'VT SIGN/ARROW MISMATCH', i); });
      (T.blanks.vals || []).forEach(i => { if (!T.choices.includes(T.vals[i])) fail(id, 'VT VALUE NOT IN CHOICES', T.vals[i]); });
      [...T.xs, ...T.vals, ...T.choices, ...(T.zeros || []).filter(Boolean)].forEach(s => raw(id, s)); tex(id, T.why);
      break;
    }
    case 'build':
      if (it.steps.length < 3) fail(id, 'BUILD: too few steps');
      [...it.steps, ...(it.decoys || []).flat()].forEach(s => tex(id, s));
      if (!(it.decoys || []).length) fail(id, 'BUILD: no decoy');
      break;
    case 'match': if (it.pairs.length < 3) fail(id, 'MATCH SHAPE'); it.pairs.flat().forEach(s => tex(id, s)); break;
    case 'bins': if (it.bins.length < 2 || it.items.some(([, b]) => !(b >= 0 && b < it.bins.length))) fail(id, 'BINS SHAPE'); it.items.forEach(([s]) => tex(id, s)); break;
    case 'spot': if (!(it.bad >= 0 && it.bad < it.lines.length)) fail(id, 'SPOT bad'); [...it.lines, it.fix].forEach(s => tex(id, s)); break;
    default: break;
  }
  if (it.book && !(it.book.page > 0 && it.book.code)) fail(id, 'BOOK REF');
  if (node === 'n6' && !it.book) fail(id, 'treasure item without book reference');
}
}

/* كل عقدة تبقى قابلة للعب في كل شعبة تُعرض لها الوحدة (عناصر الرياضيات/التقني رياضي تُخفى عن العلوم التجريبية) */
const bankById = new Map(B.bank.map(q => [q.id, q]));
for (const U of Object.values(all)) {
  const ust = B.book.units[U.id].st || ['se', 'm', 'tm'];
  for (const s of ust) for (const nd of U.nodes) {
    const ok = nd.items.filter(it => { const q = it.ref ? bankById.get(it.ref) : it; if (!q) return false; const st = q.st || (q.skill && (B.book.skills[q.skill] || {}).st); return !st || st.includes(s); });
    if (ok.length < (nd.type === 'boss' ? nd.items.length : 2)) fail(U.id, nd.id, 'TOO FEW ITEMS FOR STREAM', s, ok.length);
  }
}
/* حكاية الوحدة وكلمات الافتتاح: شخصيات معروفة، وصيغ تُعرض، ولكل وحدة حكاية */
const CAST = new Set(['zaid', 'reem', 'idris']), MOODS = new Set(['idle', 'happy', 'think']);
for (const U of Object.values(all)) {
  const lines = (B.journey.story || {})[U.id];
  if (!lines || lines.length < 2) { fail(U.id, 'NO STORY'); continue; }
  lines.forEach(([who, mood, t], i) => { if (!CAST.has(who) || !MOODS.has(mood)) fail(U.id, 'STORY CAST', i, who, mood); tex(U.id + ' story', t); });
}
(B.journey.openers || []).forEach(([who, mood, t]) => { if (!CAST.has(who) || !MOODS.has(mood) || !t) fail('opener', who, mood); });
const order = Object.keys(B.book.units).filter(u => !all[u]);
if (order.length) fail('units without journey content:', order.join(','));
totalUnits += Object.keys(all).length; totalIds += ids.size;
}

console.log(`journey levels=${Object.keys(LEVELS).length} units=${totalUnits} nodes=${totalNodes} items=${totalIds} instances=${n} problems=${bad}`);
process.exit(bad ? 1 : 0);
