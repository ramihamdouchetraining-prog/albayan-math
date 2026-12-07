/* يصدّر عناصر وحدة من رحلة البيان (مع نسخ مولَّدة بعدة بذور) بصيغة JSON لأداة التحقق verify.py
     node tools/journey/export.js [u4] [عدد البذور]
   ويُستعمل أيضاً من tests/journey.test.js عبر require. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '../..');

/* لكل مستوى: ملفات البنك وملفات الرحلة بترتيب تحميل الصفحة */
const LEVELS = {
  '3as': () => {
    const dir = fs.readdirSync(path.join(ROOT, 'js/levels/3as'));
    return ['js/bac/book.js', 'js/bac/bank-a.js', 'js/bac/bank-b.js', 'js/bac/bank-c.js', 'js/bac/bank-x.js', 'js/journey/mathx.js',
      'js/levels/3as/lib.js',
      ...dir.filter(f => /^u\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10)).map(f => 'js/levels/3as/' + f),
      /* محطات «بمستوى البكالوريا» تُدرج بعد تحميل الوحدات */
      ...dir.filter(f => /^elite-[a-z]\.js$/.test(f)).sort().map(f => 'js/levels/3as/' + f),
      'js/levels/3as/story.js'];
  },
  '1as': () => ['js/bank.js', 'js/bank-plus.js', 'js/bank-x.js', 'js/journey/mathx.js', 'js/levels/3as/lib.js', 'js/levels/1as/cfg.js',
    'js/levels/1as/u1.js', 'js/levels/1as/u2.js', 'js/levels/1as/u3.js'],
};

function load(unit = 'u4', level = '3as') {
  const ctx = { console, Math };
  ctx.window = ctx; // window.BAYAN === BAYAN كما في المتصفح
  vm.createContext(ctx);
  for (const f of LEVELS[level]()) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return { B: ctx.BAYAN, U: ctx.BAYAN.journey.units[unit], all: ctx.BAYAN.journey.units };
}

const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* كل عنصر (والنسخ المولَّدة) بعد حل المراجع إلى بنك البكالوريا */
function instances(B, U, seeds = 40) {
  const bank = new Map(B.bank.map(q => [q.id, q]));
  const out = [];
  for (const n of U.nodes) {
    for (const it of n.items) {
      if (it.ref) {
        const q = bank.get(it.ref);
        if (!q) { out.push({ node: n.id, ref: it.ref, it: null }); continue; }
        const sk = (B.book.skills || {})[q.skill] || {};
        const base = { ex: sk.name ? `راجع «${sk.name}» في كتابك ص ${sk.page}.` : '', ...q, k: 'qcm', id: q.id };
        if (!q.gen) { out.push({ node: n.id, ref: it.ref, it: base }); continue; }
        for (let s = 1; s <= seeds; s++) out.push({ node: n.id, ref: it.ref, seed: s, it: { ...base, ...q.gen(rng(s * 7919)) } });
        continue;
      }
      if (!it.gen) { out.push({ node: n.id, it }); continue; }
      for (let s = 1; s <= seeds; s++) out.push({ node: n.id, seed: s, it: { ...it, ...it.gen(rng(s * 7919)) } });
    }
  }
  return out;
}

module.exports = { load, instances, rng, LEVELS };

if (require.main === module) {
  const unit = process.argv[2] || 'all', seeds = +(process.argv[3] || 40);
  const rows = Object.keys(LEVELS).flatMap(level => {
    const { B, all } = load('u4', level);
    const list = unit === 'all' ? Object.values(all) : [all[unit]].filter(Boolean);
    return list.flatMap(U => instances(B, U, seeds).map(r => ({ ...r, unit: level + ':' + U.id })));
  }).filter(x => x.it && x.it.chk).map(x => {
    const it = x.it;
    return { id: it.id, unit: x.unit, node: x.node, seed: x.seed || 0, k: it.k, a: it.a, chk: it.chk, vt: it.vt || null, traps: (it.traps && Array.isArray(it.traps)) ? it.traps.map(t => t[0]) : [] };
  });
  process.stdout.write(JSON.stringify(rows));
}
