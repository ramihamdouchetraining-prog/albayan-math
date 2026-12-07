// اختبار آلي لبنك الرابعة متوسط:  node tests/am.test.js
// لكل تحدٍّ: معرّف فريد، مهارة صالحة، مسار 1–3، بنية سليمة حسب النوع، شرح،
// وكل صيغة تُعرض في KaTeX دون خطأ (400 نسخة لكل تحدٍّ مولَّد)؛ وكل سلسلة تكفي لثلاثة مسارات.
// (صحّة الأجوبة رياضياً يتحقق منها:  python tools/4am/verify.py)
const path = require('path'), fs = require('fs');
global.window = global; global.BAYAN = {};
['book', 'figs', 'bank-a', 'bank-b', 'bank-c'].forEach(f => require('../js/4am/' + f + '.js'));
const katex = require('../vendor/katex/katex.min.js');
const B = global.BAYAN;
let bad = 0, n = 0; const fail = (...a) => { bad++; if (bad <= 60) console.log(...a); };
const chk = (id, s) => {
  String(s).split('$$').forEach((blk, j) => {
    const r = (p, d) => { try { katex.renderToString(p, { throwOnError: true, displayMode: d, strict: 'ignore' }); } catch (e) { fail(id, 'KATEX:', p.slice(0, 60), '→', e.message.slice(0, 90)); } };
    if (j % 2) return r(blk, true);
    const parts = blk.split('$'); if (parts.length % 2 === 0) fail(id, 'ODD $:', blk.slice(0, 80));
    parts.forEach((p, i) => { if (i % 2) r(p, false); });
  });
};
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const inBoard = (bd, p) => Array.isArray(p) && p.every(Number.isFinite) && p[0] >= bd.x[0] && p[0] <= bd.x[1] && p[1] >= bd.y[0] && p[1] <= bd.y[1];
const uniq = a => new Set(a).size === a.length;

function shape(q, d) {
  const id = q.id;
  if (!d.q || d.q.length < 6) fail(id, 'NO QUESTION');
  if (!d.ex || d.ex.length < 10) fail(id, 'NO/SHORT EXPLANATION');
  const texts = [d.q, d.ex];
  switch (q.k) {
    case 'qcm': {
      const o = [d.o[0], ...d.o.slice(1).map(x => x[0])];
      if (o.length !== 4 || !uniq(o)) fail(id, 'OPTIONS', o);
      d.o.slice(1).forEach(x => { if (!x[1]) fail(id, 'DISTRACTOR WITHOUT FEEDBACK'); });
      texts.push(...o, ...d.o.slice(1).map(x => x[1])); break;
    }
    case 'tf': if (typeof d.a !== 'boolean' || !d.trap) fail(id, 'TF'); texts.push(d.trap || ''); break;
    case 'num': {
      if (!Number.isFinite(d.a)) fail(id, 'NUM', d.a);
      if (Math.abs(d.a * 1000 - Math.round(d.a * 1000)) > 1e-6 || Math.abs(d.a) >= 1e7) fail(id, 'NUM not typeable', d.a);
      Object.entries(d.traps || {}).forEach(([k, v]) => { if (!Number.isFinite(Number(k)) || Number(k) === d.a) fail(id, 'TRAP KEY', k); texts.push(v); }); break;
    }
    case 'order': if (!(d.steps.length >= 3 && d.steps.length <= 6) || !uniq(d.steps)) fail(id, 'ORDER'); texts.push(...d.steps); break;
    case 'match': if (!(d.pairs.length >= 3 && d.pairs.length <= 5) || !uniq(d.pairs.map(p => p[0])) || !uniq(d.pairs.map(p => p[1]))) fail(id, 'MATCH'); texts.push(...d.pairs.flat()); break;
    case 'bins': if (!(d.bins.length >= 2 && d.bins.length <= 3) || d.items.length < 4 || d.items.some(i => !(i[1] >= 0 && i[1] < d.bins.length)) || new Set(d.items.map(i => i[1])).size < 2) fail(id, 'BINS'); texts.push(...d.items.map(i => i[0])); break;
    case 'spot': if (!(d.lines.length >= 3 && d.lines.length <= 6) || !(d.bad >= 0 && d.bad < d.lines.length) || !d.fix) fail(id, 'SPOT'); texts.push(...d.lines, d.fix || ''); break;
    case 'plot': {
      const bd = d.board;
      if (!bd || !d.goal) { fail(id, 'PLOT'); break; }
      if (d.goal.pt && (!inBoard(bd, d.goal.pt) || !d.goal.pt.every(Number.isInteger))) fail(id, 'GOAL OUTSIDE', d.goal.pt);
      if (d.goal.line) { const [a, b] = d.goal.line; let c = 0; for (let x = bd.x[0]; x <= bd.x[1]; x++) { const y = a * x + b; if (Number.isInteger(y) && y >= bd.y[0] && y <= bd.y[1]) c++; } if (c < 2) fail(id, 'LINE NOT PLOTTABLE'); }
      (d.show || []).forEach(it => ['p', 'a', 'b'].forEach(k => { if (Array.isArray(it[k]) && !inBoard(bd, it[k])) fail(id, 'SHOWN OUTSIDE', it[k]); }));
      const svg = B.fig.board(bd, d.show); if (!svg.startsWith('<svg') || /NaN|undefined/.test(svg)) fail(id, 'BOARD SVG'); break;
    }
    default: fail(id, 'KIND', q.k);
  }
  if (d.fig && (!d.fig.startsWith('<svg') || /NaN|undefined/.test(d.fig))) fail(id, 'FIG SVG');
  texts.forEach(s => { if (/undefined|NaN|\[object/.test(String(s))) fail(id, 'BROKEN TEXT', s); chk(id, s); });
  if (texts.some(s => /\+ -|- -(?!\d*[a-z])/.test(String(s)))) fail(id, 'SIGN CLASH', texts.find(s => /\+ -|- -/.test(String(s))));
}

const ids = new Set(), perSkill = {}, perSeries = {}, kinds = {};
for (const q of B.bank) {
  if (ids.has(q.id)) fail('DUP ID', q.id); ids.add(q.id);
  const sk = B.book.skills[q.skill]; if (!sk) { fail(q.id, 'NO SKILL', q.skill); continue; }
  if (![1, 2, 3].includes(q.d)) fail(q.id, 'BAD d', q.d);
  if (!B.book.series.some(s => s.id === sk.s)) fail(q.id, 'NO SERIES');
  perSkill[q.skill] = (perSkill[q.skill] || 0) + 1; kinds[q.k] = (kinds[q.k] || 0) + 1;
  const P = perSeries[sk.s] = perSeries[sk.s] || { 1: 0, 2: 0, 3: 0, kinds: new Set(), all: 0 };
  P[q.d]++; P.all++; P.kinds.add(q.k);
  for (let s = 1; s <= (q.gen ? 400 : 1); s++) { const d = q.gen ? { ...q, ...q.gen(rng(s * 7919)) } : q; n++; shape(q, d); }
}
const missing = Object.keys(B.book.skills).filter(s => !perSkill[s]);
if (missing.length) fail('SKILLS WITHOUT CHALLENGE:', missing.join(' '));
B.book.series.forEach(s => {
  const P = perSeries[s.id] || { all: 0, kinds: new Set() };
  if (P.all < 14) fail(s.id, 'only', P.all, 'challenges');
  [1, 2, 3].forEach(d => { if (!(P[d] >= 4)) fail(s.id, 'track', d, 'has only', P[d]); });
  if (P.kinds.size < 4) fail(s.id, 'only', P.kinds.size, 'kinds');
  if (!(s.p[0] <= s.p[1] && s.p[1] <= s.p[2])) fail(s.id, 'PAGES', s.p);
});
B.book.games.forEach(g => { if (!B.book.skills[g.skill] || !B.book.series.some(s => s.id === g.after)) fail('GAME', g.id); });

// الصفحة وملفاتها
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, '4am.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
[...html.matchAll(/(?:src|href)="((?:js|css|vendor|icons)\/[^"]+)"/g)].map(m => m[1]).forEach(f => { if (!fs.existsSync(path.join(root, f))) fail('MISSING FILE', f); });
['4am.html', 'css/4am.css', 'js/4am/book.js', 'js/4am/figs.js', 'js/4am/bank-a.js', 'js/4am/bank-b.js', 'js/4am/bank-c.js', 'js/4am/heroes.js', 'js/4am/play.js', 'js/4am/games.js', 'js/4am/app.js'].forEach(f => { if (!sw.includes(`'${f}'`)) fail('NOT CACHED IN sw.js', f); });
const am = Number((sw.match(/bayan-v(\d+)/) || [])[1]); if (!(am >= 39)) fail('sw version', am);

// روابط رموز QR في الكتاب (إن وُجد بجوار المنصة) تقابل أقساماً موجودة
const book = path.join(root, '../../Rami_Hamdouche_4AM_BEM');
if (fs.existsSync(path.join(book, 'preamble/platform_qr.tex'))) {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.tex') ? [path.join(d, e.name)] : []));
  const tex = walk(path.join(book, 'chapters')).map(f => fs.readFileSync(f, 'utf8')).join('\n');
  const q = [...tex.matchAll(/\\bayanSeriesQR(?:Mini)?\{(\d\d)\}/g)].map(m => 's' + m[1]), g = [...tex.matchAll(/\\bayanRestQR\{([a-z]+)\}/g)].map(m => m[1]);
  B.book.series.forEach(s => { if (q.filter(x => x === s.id).length !== 1) fail('BOOK QR for', s.id, q.filter(x => x === s.id).length); });
  q.forEach(x => { if (!B.book.series.some(s => s.id === x)) fail('BOOK QR unknown series', x); });
  g.forEach(x => { if (!B.book.games.some(a => a.id === x)) fail('BOOK QR unknown game', x); });
  console.log(`book QR links: series=${q.length} games=${g.length}`);
}
// أبطال البيان: كل مزاج وأداة ينتج SVG سليماً، وكل تدرّج مستعمل معرَّف
require('../js/4am/heroes.js');
Object.keys(B.heroNames).forEach(who => ['idle', 'happy', 'sad', 'think'].forEach(mood => [{}, { bust: true }, ...['bulb', 'lens', 'plan', 'shield', 'star'].map(prop => ({ prop }))].forEach(opt => {
  const s = B.hero(who, mood, opt), id = `${who}/${mood}/${opt.prop || (opt.bust ? 'bust' : '')}`;
  if (!s.startsWith('<svg') || !s.endsWith('</svg>') || /undefined|NaN|\[object/.test(s)) fail('HERO SVG', id);
  if ((s.match(/<g[ >]/g) || []).length !== (s.match(/<\/g>/g) || []).length) fail('HERO GROUPS', id);
  [...s.matchAll(/url\(#(bh-[\w-]+)\)/g)].forEach(m => { if (!B.heroDefs.includes(`id="${m[1]}"`)) fail('HERO GRADIENT', id, m[1]); });
})));

/* ---------------- تعديلات المشرف (content.js): الدمج والتحقق ---------------- */
async function adminLayer() {
  require('../js/mathcheck.js');
  require('../js/4am/content.js');
  const mem = {};
  global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  const snapshot = () => JSON.stringify([B.book, B.ranks, B.tracks, B.badges, B.xpTitles]);
  const pristine = JSON.parse(JSON.stringify([B.book, B.ranks, B.tracks, B.badges, B.xpTitles]));
  pristine[0].keys = pristine[0].keys || [];
  global.BAYAN_LEVEL = '4am';
  require('../js/store.js');
  const A = B.am, ok = (c, ...m) => { if (!c) fail('ADMIN', ...m); };
  const get = id => B.bank.find(q => q.id === id);
  const R = String.raw;
  /* بلا تعديلات: اللعبة كما هي */
  const untouched = what => {
    ok(B.bank.length === B.coreBank.length && B.activeBank().length === B.coreBank.length, what, 'bank');
    ok(snapshot() === JSON.stringify(pristine), what, 'book/ranks');
    ok(B.settings.bemCount === 20 && B.settings.bemMinutes === 25 && B.settings.missionSize === 7 && B.settings.hearts === 3 && B.settings.heavy.join() === 's01,s03,s05,s06,s10,s02', what, 'settings');
    ok(B.coreBank.every(q => q.gen || get(q.id).fig === q.fig), what, 'figures');
  };
  untouched('empty content');
  /* المدقّق يقبل كل البنك الأصلي، ولا يتهم حساباً صحيحاً (التنبيه الوحيد المقصود: سؤال الكتابة المختزلة) */
  const warned = new Set();
  B.coreBank.forEach(q => { for (let s = 1; s <= (q.gen ? 200 : 1); s++) { const d = q.gen ? { ...q, ...q.gen(rng(s * 7919)) } : q; ok(!A.errors(d).length, q.id, A.errors(d)); if (A.warnings(d).length) warned.add(q.id); } });
  ok([...warned].join() === 'q01-07', 'unexpected warnings', [...warned]);
  [R`$2 + 2 = 5$`, R`$$3\times 4 = 12{,}5$$`, R`ثم $\dfrac{84}{126}=\dfrac{3}{4}$`, R`$\sqrt{9+16}=3+4$`, R`$x = 1$ و $5^2 = 10$`].forEach(s => ok(A.falseEqualities(s).length === 1, 'missed', s));
  [R`$\sqrt{50}=5\sqrt{2}$`, R`$360 = 150 \times 2 + 60$`, R`$\dfrac{1}{3} \approx 0{,}34$`, R`$12\text{ m} = 1200\text{ cm}$`, R`$\mathrm{PGCD}(48\,;\,36) = 12$`, R`$-3^2 = -9$`, R`$90\,000 \div 3600 = 25$`].forEach(s => ok(!A.falseEqualities(s).length, 'false alarm', s));
  /* أخطاء تمنع الحفظ */
  const num = { k: 'num', d: 1, q: 'احسب العدد.', ex: 'لأن الجواب هو 12 هنا.', a: 12, traps: {} };
  ok(!A.errors(num).length, 'valid num');
  [{ a: 'x' }, { a: 1.23456 }, { a: 123456789 }, { traps: { 12: 'نفسه' } }, { ex: '' }, { d: 4 }].forEach(x => ok(A.errors({ ...num, ...x }).length, 'invalid num accepted', x));
  const base = { d: 1, q: 'سؤال للتجربة', ex: 'شرح كافٍ للتحدي.' };
  ok(A.errors({ ...base, k: 'plot', board: { x: [-3, 3], y: [-3, 3] }, goal: { pt: [9, 0] } }).length, 'point outside board accepted');
  ok(A.errors({ ...base, k: 'plot', board: { x: [-3, 3], y: [-3, 3] }, goal: { line: [0.17, 0.5] } }).length, 'unplottable line accepted');
  ok(A.errors({ ...base, k: 'qcm', o: ['a', ['a', 't'], ['b', 't'], ['c', 't']] }).length, 'duplicate options accepted');
  ok(A.warnings({ ...num, a: 13 }).length, 'answer missing from explanation not flagged');
  ok(A.warnings({ ...base, k: 'tf', q: R`$2+3=6$`, a: true, trap: 'x' }).length, 'wrong truth value not flagged');
  /* الدمج */
  B.applyContent({
    questions: {
      'q01-01': { skill: 's01.div', enabled: false, data: null },
      'q02-01': { skill: 's02.pyth', enabled: true, data: { ...num, d: 2 } },
      'q02-02': { skill: 's02.pyth', enabled: true, data: { k: 'num', d: 1, q: 'مكسور' } },
      'g01': { skill: 's01.pgcd', enabled: false, data: { ...num } },
      'am-ok': { skill: 's01.extra', enabled: true, data: { ...num, fig: { t: 'rtri', w: '<script>', hyp: '5' } } },
      'am-bad': { skill: 'zz', enabled: true, data: num },
      'am-null': null,
    },
    book: { series: { s01: { short: 'جديد <b>', p: [20, 21, 22] }, s02: { p: ['x'] } }, skills: { 's01.extra': { name: 'مهارة', tip: 't', trap: 'p' }, evil: { name: 'x' } }, games: { lines: { enabled: false } }, regions: { r1: { color: 'red;x' } } },
    settings: { bemCount: 99, hearts: 'x', missionSize: 5, powers: { nuha: 0 }, announcement: 'إعلان', tracks: { 1: { name: 'مسار جديد' } } },
    ranks: [{ min: 5, title: 'بلا صفر' }],
  });
  ok(get('q01-01').enabled === false && get('g01').enabled === false && get('g01').gen, 'disable');
  ok(get('q02-01').edited && get('q02-01').a === 12 && get('q02-01').fig === B.coreBank.find(q => q.id === 'q02-01').fig, 'edit keeps core figure');
  ok(!get('q02-02').edited && get('q02-02').fig, 'broken edit falls back to core');
  ok(get('am-ok') && get('am-ok').custom && get('am-ok').fig.startsWith('<svg') && !get('am-ok').fig.includes('<script'), 'custom with figure, labels sanitised');
  ok(!get('am-bad') && A.broken.map(x => x.id).sort().join() === 'am-bad,q02-02', 'broken list', A.broken.map(x => x.id));
  ok(B.book.series[0].short === 'جديد b' && B.book.series[0].p[0] === 20 && B.book.series[1].p[0] === 28, 'series merge');
  ok(B.book.skills['s01.extra'].s === 's01' && !B.book.skills.evil && B.book.regions.r1.color === '#2bb3a3', 'skills/regions merge');
  ok(B.book.games.find(g => g.id === 'lines').enabled === false, 'game disabled');
  ok(B.settings.bemCount === 30 && B.settings.hearts === 3 && B.settings.missionSize === 5 && B.settings.powers.nuha === 0 && B.settings.powers.labib === 1, 'settings clamp');
  ok(B.tracks[1].name === 'مسار جديد' && B.tracks[1].goal && B.ranks.some(r => r.min === 0), 'tracks/ranks');
  B.applyContent({});
  untouched('after reset');
  /* السحابة: التعديلات تصل عبر REST، وعند انقطاع الشبكة تبقى اللعبة على آخر محتوى */
  B.online = true;
  B.rest = async p => (p.includes('/questions?level=eq.4am') ? [{ id: 'q01-02', skill: 's01.pgcd', data: null, enabled: false }] : p.includes('/settings?level=eq.4am') ? [{ key: 'settings', value: { bemMinutes: 40 } }] : []);
  ok((await B.refresh()) === true && B.settings.bemMinutes === 40 && get('q01-02').enabled === false, 'cloud refresh');
  B.rest = async () => { throw new Error('offline'); };
  ok((await B.refresh()) === false && B.settings.bemMinutes === 40, 'offline keeps content');
}

const adminHtml = fs.readFileSync(path.join(root, 'admin.html'), 'utf8');
['js/4am/content.js', 'js/4am/play.js', 'js/admin-4am.js'].forEach(f => { if (!adminHtml.includes(`'${f}'`) || !fs.existsSync(path.join(root, f))) fail('admin.html misses', f); });
if (!/js\/4am\/content\.js[\s\S]*js\/store\.js/.test(html)) fail('content.js must load before store.js');
if (!sw.includes("'js/4am/content.js'")) fail('NOT CACHED IN sw.js', 'js/4am/content.js');
if (!sw.includes("'js/mathcheck.js'") || !/js\/mathcheck\.js[\s\S]*js\/4am\/content\.js/.test(html) || !adminHtml.includes("'js/mathcheck.js'")) fail('mathcheck.js must be loaded before content.js and cached');

const byD = [1, 2, 3].map(d => B.bank.filter(q => q.d === d).length);
adminLayer().catch(e => fail('ADMIN LAYER', e.stack)).then(() => {
console.log(`4am challenges=${B.bank.length} instances=${n} (d1/d2/d3 = ${byD.join('/')}) kinds=${Object.entries(kinds).map(([k, v]) => k + ':' + v).join(' ')} problems=${bad}`);
process.exit(bad ? 1 : 0);
});
