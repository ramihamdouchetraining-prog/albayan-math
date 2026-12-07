#!/usr/bin/env node
/* =====================================================================
   منصة البيان — مدقّق الأسئلة الجديدة (bank-x)
   ---------------------------------------------------------------------
   node tools/check_questions.js            ⟸ يفحص المستويين
   node tools/check_questions.js --level bac | 1as
   node tools/check_questions.js --online   ⟸ يقارن أيضاً بالأسئلة المضافة من بوابة الإدارة (Supabase، قراءة فقط)
   node tools/check_questions.js --strict   ⟸ التحذيرات تُفشل الفحص أيضاً

   «جديد» = كل سؤال معرّفه يبدأ بـ bx (البكالوريا) أو ax (السنة الأولى).
   أخطاء (تمنع الدمج): مخطط غير صالح، مهارة غير موجودة، صيغة KaTeX معطوبة،
     خيارات مكررة، فخ أو حل مفصّل ناقص، عبارات ممنوعة، سؤال مكرر أو شبه مكرر.
   تحذيرات (للمراجعة): تشابه متوسط، الإجابة الصحيحة أطول بوضوح، فاصلة عشرية
     بنقطة، رموز ASCII داخل الصيغ، حروف عربية داخل الصيغ، توازن الصعوبة.
   ===================================================================== */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2), has = f => args.includes(f);
const LEVEL = (args.includes('--level') ? args[args.indexOf('--level') + 1] || 'all' : 'all').toLowerCase();
if (!['all', 'bac', '1as'].includes(LEVEL)) { console.error('--level bac | 1as'); process.exit(2); }
const katex = require(path.join(ROOT, 'vendor/katex/katex.min.js'));
const MACROS = { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\D': '\\mathbb{D}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}' };

/* ---------- تحميل بنك كل مستوى في سياق معزول ---------- */
const load = files => { const ctx = { BAYAN: {} }; ctx.window = ctx; vm.createContext(ctx); files.forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f })); return ctx.BAYAN; };
const LEVELS = {
  bac: { files: ['js/bac/book.js', 'js/bac/bank-a.js', 'js/bac/bank-b.js', 'js/bac/bank-c.js', 'js/bac/bank-x.js'], prefix: 'bx', idRe: /^bx(\d{1,2})-\d{3}$/, file: 'js/bac/bank-x.js',
    unitOf: s => 'u' + String(s).slice(1).split('.')[0] },
  '1as': { files: ['js/bank.js', 'js/bank-plus.js', 'js/bank-x.js'], prefix: 'ax', idRe: /^ax([1-3])-\d{3}$/, file: 'js/bank-x.js',
    unitOf: s => String(s).split('.')[0] },
};
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ---------- التطبيع والتشابه ---------- */
const norm = s => String(s || '')
  .replace(/\\(dfrac|tfrac)/g, '\\frac').replace(/\\(displaystyle|left|right|,|;|!|quad|qquad)/g, '').replace(/\{,\}/g, ',')
  .replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .replace(/[\s$.,،:؛;؟?!«»"'()\[\]…\-–—]/g, '').toLowerCase();
const grams = s => { const g = new Set(); for (let i = 0; i < s.length - 2; i++) g.add(s.slice(i, i + 3)); return g; };
const jacc = (a, b) => { if (!a.size || !b.size) return 0; let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i); };
const mathParts = s => { const out = []; String(s || '').split('$$').forEach((blk, j) => { if (j % 2) out.push(blk); else blk.split('$').forEach((p, i) => { if (i % 2) out.push(p); }); }); return out; };

/* ---------- القواعد ---------- */
const BANNED = /(كل|جميع) ما سبق|لا شيء مما سبق|ليس مما سبق|كلها صحيحة|كل الإجابات/;
const issues = { err: [], warn: [] };
const E = (id, m) => issues.err.push(`✘ ${id}: ${m}`), Wn = (id, m) => issues.warn.push(`⚠ ${id}: ${m}`);
const katexCheck = (id, s, where) => {
  String(s || '').split('$$').forEach((blk, j) => {
    const r = (p, d) => { try { katex.renderToString(p, { throwOnError: true, displayMode: d, macros: { ...MACROS } }); } catch (e) { E(id, `صيغة معطوبة في ${where}: «${p.slice(0, 50)}» → ${e.message.replace(/^KaTeX parse error: /, '').slice(0, 80)}`); } };
    if (j % 2) return r(blk, true);
    const parts = blk.split('$'); if (parts.length % 2 === 0) E(id, `عدد علامات $ فردي في ${where}`);
    parts.forEach((p, i) => { if (i % 2) r(p, false); });
  });
};
const sample = q => (q.gen ? q.gen(rng(7919)) : q);

async function online() {
  const cfg = fs.readFileSync(path.join(ROOT, 'js/config.js'), 'utf8');
  const url = (cfg.match(/supabaseUrl:\s*'([^']+)'/) || [])[1], key = (cfg.match(/supabaseKey:\s*'([^']+)'/) || [])[1];
  if (!url || !key) { console.log('ℹ لا إعداد Supabase: تخطّي المقارنة السحابية.'); return []; }
  const r = await fetch(url.replace(/\/$/, '') + '/rest/v1/questions?select=id,level,skill,data&data=not.is.null', { headers: { apikey: key, Authorization: 'Bearer ' + key } });
  if (!r.ok) { console.log('ℹ تعذّرت قراءة أسئلة البوابة:', r.status); return []; }
  return (await r.json()).map(x => ({ id: x.id, level: x.level === '3as' ? 'bac' : '1as', skill: x.skill, q: x.data.q, o: x.data.o, cloud: true }));
}

(async () => {
  const levels = LEVEL === 'all' ? ['bac', '1as'] : [LEVEL];
  const cloud = has('--online') ? await online() : [];
  const allIds = new Map();
  const report = [];
  for (const lv of levels) {
    const L = LEVELS[lv]; let B;
    try { B = load(L.files); } catch (e) { E(L.file, 'تعذّر تحميل الملف (خطأ JavaScript): ' + e.message); continue; }
    const bank = B.bank || [], fresh = bank.filter(q => String(q.id).startsWith(L.prefix)), old = bank.filter(q => !String(q.id).startsWith(L.prefix));
    const pool = [...old.map(q => ({ ...sample(q), id: q.id, skill: q.skill })), ...cloud.filter(c => c.level === lv && !bank.some(b => b.id === c.id))];
    bank.forEach(q => { if (allIds.has(q.id)) E(q.id, `معرّف مكرر (يظهر أيضاً في ${allIds.get(q.id)})`); allIds.set(q.id, lv); });

    const seen = [];
    for (const q of fresh) {
      const id = q.id, m = L.idRe.exec(id);
      if (!m) { E(id, `صيغة المعرّف: ${L.prefix}<الوحدة>-<3 أرقام> (مثال ${L.prefix}${lv === 'bac' ? 3 : 2}-001)`); }
      const sk = B.book.skills[q.skill];
      if (!sk) { E(id, `المهارة «${q.skill}» غير موجودة في خريطة الكتاب`); continue; }
      const u = L.unitOf(q.skill);
      if (m && 'u' + m[1] !== u && m[1] !== u.slice(1)) E(id, `رقم الوحدة في المعرّف لا يطابق المهارة (${q.skill} ⟸ ${u})`);
      if (q.gen) E(id, 'الأسئلة المولَّدة (gen) غير مسموحة في bank-x');
      if (lv === 'bac') {
        if (![1, 2, 3].includes(q.d)) E(id, 'الصعوبة d يجب أن تكون 1 أو 2 أو 3');
        const unitSt = (B.book.units[u] || {}).st || [], skSt = sk.st || unitSt;
        if (q.st && (!Array.isArray(q.st) || !q.st.every(s => skSt.includes(s)))) E(id, `الشعب st أوسع من شعب المهارة (${skSt.join('/')})`);
      } else if (q.d != null || q.st != null) Wn(id, 'الحقلان d و st لا يُستعملان في السنة الأولى');
      if (!q.q || String(q.q).trim().length < 8) E(id, 'نص السؤال فارغ أو قصير جداً');
      if (!Array.isArray(q.o) || q.o.length !== 4 || q.o.slice(1).some(x => !Array.isArray(x))) { E(id, 'o يجب أن يكون [الصحيح, [مشتت, فخ], [مشتت, فخ], [مشتت, فخ]]'); continue; }
      const opts = [q.o[0], ...q.o.slice(1).map(x => x[0])];
      if (opts.some(x => !String(x || '').trim())) E(id, 'خيار فارغ');
      /* تطابق الخيارات: تطبيع خفيف يحافظ على الإشارات (2 و −2 خياران مختلفان) */
      const light = s => String(s || '').replace(/\\(dfrac|tfrac)/g, '\\frac').replace(/\\(displaystyle|left|right|,|;|!)/g, '').replace(/[\s$]/g, '');
      if (new Set(opts.map(light)).size !== 4) E(id, 'خياران متطابقان (بعد التطبيع)');
      q.o.slice(1).forEach((x, i) => { if (!x[1] || String(x[1]).trim().length < 10) E(id, `الفخ ناقص أو قصير للمشتّت ${i + 1}: اشرح لماذا يختاره التلميذ`); });
      if (!q.ex || String(q.ex).trim().length < 60) E(id, 'الحل المفصّل ex ناقص أو قصير (60 حرفاً على الأقل، خطوة بخطوة)');
      if ([q.q, ...opts].some(s => BANNED.test(s))) E(id, 'عبارة ممنوعة (كل ما سبق / لا شيء مما سبق…)');
      const lens = opts.map(s => norm(s).length), others = Math.max(...lens.slice(1));
      if (lens[0] > 24 && lens[0] > 1.6 * others) Wn(id, 'الإجابة الصحيحة أطول بوضوح من المشتتات: تفضح نفسها');
      [['السؤال', q.q], ...opts.map((s, i) => [i ? `المشتت ${i}` : 'الإجابة', s]), ...q.o.slice(1).map((x, i) => [`الفخ ${i + 1}`, x[1]]), ['الحل', q.ex]].forEach(([w, s]) => {
        katexCheck(id, s, w);
        mathParts(s).forEach(p => {
          if (/\d\.\d/.test(p)) Wn(id, `${w}: فاصلة عشرية بنقطة «${p.slice(0, 30)}» ⟸ استعمل 2{,}5`);
          if (/<=|>=|!=|\*/.test(p)) Wn(id, `${w}: رمز ASCII في الصيغة «${p.slice(0, 30)}» ⟸ \\le \\ge \\neq \\times`);
          if (/[؀-ۿ]/.test(p)) Wn(id, `${w}: حروف عربية داخل الصيغة «${p.slice(0, 30)}» (KaTeX لا يعرض العربية جيداً ولو داخل \\text{}: ضع النص خارج $…$)`);
        });
      });
      /* التكرار: نص السؤال + الإجابة الصحيحة */
      const key = norm(q.q) + '|' + norm(q.o[0]), g = grams(norm(q.q) + ' ' + norm(q.o[0]));
      for (const o of [...pool, ...seen]) {
        const ok = norm(o.q) + '|' + norm((o.o || [])[0]);
        if (ok === key) { E(id, `مكرر حرفياً مع ${o.id}${o.cloud ? ' (بوابة الإدارة)' : ''}`); continue; }
        if (norm(o.q) === norm(q.q) && norm(q.q).length > 25) { E(id, `نفس نص السؤال الموجود في ${o.id} (غيّر الفكرة لا الأرقام فقط)`); continue; }
        const s = jacc(g, grams(norm(o.q) + ' ' + norm((o.o || [])[0])));
        if (s >= 0.82) E(id, `شبه مكرر مع ${o.id} (تشابه ${Math.round(s * 100)}%)`);
        else if (s >= 0.66) Wn(id, `قريب من ${o.id} (تشابه ${Math.round(s * 100)}%): تأكد أنه يقيس شيئاً مختلفاً`);
      }
      seen.push({ id, q: q.q, o: q.o });
    }
    /* ملخص التغطية */
    const per = {}; fresh.forEach(q => { per[q.skill] = (per[q.skill] || 0) + 1; });
    const total = {}; bank.forEach(q => { total[q.skill] = (total[q.skill] || 0) + 1; });
    const dmix = lv === 'bac' ? [1, 2, 3].map(d => fresh.filter(q => q.d === d).length) : null;
    if (dmix && fresh.length >= 20 && dmix[2] < fresh.length * 0.15) Wn(L.file, `أسئلة «متقدّم» قليلة (${dmix[2]} من ${fresh.length}); المستهدف 20% تقريباً`);
    report.push(`\n■ ${lv === 'bac' ? 'البكالوريا' : 'السنة الأولى'}: ${bank.length} سؤالاً، منها ${fresh.length} جديداً في ${L.file}${dmix ? ` (سهل/متوسط/متقدّم = ${dmix.join('/')})` : ''}`);
    const thin = Object.keys(B.book.skills).filter(k => (total[k] || 0) < 4);
    if (thin.length) report.push(`  مهارات فقيرة (أقل من 4 أسئلة) — أولوية للإثراء: ${thin.map(k => `${k}(${total[k] || 0})`).join('، ')}`);
    if (fresh.length) report.push('  الجديد حسب المهارة: ' + Object.entries(per).map(([k, n]) => `${k}:${n}`).join('  '));
  }
  console.log(report.join('\n'));
  if (issues.warn.length) console.log('\nتحذيرات (' + issues.warn.length + '):\n' + issues.warn.join('\n'));
  if (issues.err.length) console.log('\nأخطاء (' + issues.err.length + '):\n' + issues.err.join('\n'));
  const fail = issues.err.length || (has('--strict') && issues.warn.length);
  console.log(`\n${fail ? '✘ الفحص فشل' : '✔ الفحص نجح'} — أخطاء ${issues.err.length}، تحذيرات ${issues.warn.length}`);
  process.exit(fail ? 1 : 0);
})();
