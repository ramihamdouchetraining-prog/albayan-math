// اختبار آلي لتحدّي «اصطد الخطأ» وطبقة تعديلات البوابة:  node tests/khata.test.js
// الأصل (khata-data.js) سليم، والدمج لا يغيّر شيئاً حين لا تعديلات، والتعديلات المعطوبة تُتجاهل،
// والجدولة والإخفاء يعملان، والتحقق يكشف الصيغ والسطر الخاطئ والمعرّف، ويبقى الأصل دون اتصال.
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..');
global.window = global; global.BAYAN = {};
const mem = {};
global.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
global.katex = require('../vendor/katex/katex.min.js');
require('../js/mathcheck.js'); require('../js/khata-data.js'); const K = require('../js/khata-content.js');
const CORE = global.BAYAN_KHATA, START = global.BAYAN_KHATA_START;
let bad = 0, n = 0; const fail = (...a) => { bad++; if (bad <= 40) console.log('FAIL', ...a); };
const ok = (c, ...m) => { n++; if (!c) fail(...m); };
const eq = (a, b, ...m) => ok(JSON.stringify(a) === JSON.stringify(b), ...m, '\n  got', JSON.stringify(a), '\n  want', JSON.stringify(b));

/* 1) الأصل: كل تحدٍّ سليم وفق قواعد المحرّر نفسها */
ok(CORE.length >= 10, 'core size', CORE.length);
const ids = CORE.map((c) => c.id); ok(new Set(ids).size === ids.length, 'duplicate core ids');
CORE.forEach((c) => {
  K.errors(c, { id: c.id, ids: [] }).forEach((e) => fail(c.id, e));
  const keys = Object.keys(c).sort().join(); ok(keys === 'fix,id,level,steps,task,topic,trap,why,wrong', c.id, 'fields', keys);
});
ok(K.validDate(START) && new Date(START + 'T00:00:00Z').getUTCDay() === 1, 'START must be a Monday');

/* 2) دون تعديلات: السلوك القديم تماماً (دوران ALL[w % len]) */
const m0 = K.merge(CORE, {}), vis0 = K.visible(m0.list, '2030-01-01');
eq(vis0.map((c) => c.id), ids, 'no overlay = core order');
for (let w = 0; w < 40; w++) ok(K.featured(vis0, START, w).id === CORE[w % CORE.length].id, 'rotation week', w);
eq(K.merge(CORE, null).list.length, CORE.length, 'null overlay');
eq(K.merge(CORE, undefined).broken, [], 'no broken');

/* 3) التحقق */
const good = () => ({ level: '3AS', topic: 'اختبار', trap: 'فخ', task: 'احسب $2+2$ ثم $3\\times 3$.', steps: ['$2+2=4$.', '$3\\times3=9$.', '$4+9=14$.'], wrong: 2, why: 'مجموع $4+9$ يساوي $13$.', fix: '$4+9=13$.' });
eq(K.errors(good(), { id: 'abc-1', ids: ['x'] }), [], 'good challenge');
ok(K.errors({ ...good(), id: 'x' }, { id: 'Bad Id', ids: [] }).some((e) => /المعرّف/.test(e)), 'id charset');
ok(K.errors(good(), { id: ids[0], ids }).some((e) => /مستعمل/.test(e)), 'id unique');
ok(K.errors({ ...good(), steps: ['a', 'b'] }).some((e) => /أسطر الحل/.test(e)), 'min steps');
ok(K.errors({ ...good(), steps: Array(7).fill(0).map((_, i) => 'سطر ' + i) }).some((e) => /أسطر الحل/.test(e)), 'max steps');
ok(K.errors({ ...good(), wrong: 3 }).some((e) => /السطر الخاطئ/.test(e)), 'wrong out of range');
ok(K.errors({ ...good(), wrong: -1 }).some((e) => /السطر الخاطئ/.test(e)), 'wrong negative');
ok(K.errors({ ...good(), wrong: NaN }).some((e) => /السطر الخاطئ/.test(e)), 'wrong NaN');
ok(K.errors({ ...good(), wrong: '' }).some((e) => /السطر الخاطئ/.test(e)), 'wrong empty');
ok(K.errors({ ...good(), steps: ['$2+2=4$.', '$2+2=4$.', '$x$ ثالث'] }).some((e) => /متطابقان/.test(e)), 'duplicate steps');
ok(K.errors({ ...good(), steps: ['$\\frac{1}{$', '$1$.', '$2$ ثالث'] }).some((e) => /السطر 1/.test(e)), 'bad katex');
ok(K.errors({ ...good(), task: 'عدد فردي $x' }).some((e) => /فردي/.test(e)), 'odd dollars');
ok(K.errors({ ...good(), level: 'XX' }).some((e) => /مستوى/.test(e)), 'level');
ok(K.errors({ ...good(), why: '' }).length > 0 && K.errors({ ...good(), fix: '' }).length > 0 && K.errors({ ...good(), trap: '' }).length > 0, 'empty fields');
ok(K.warnings({ ...good(), steps: ['$2+2=5$.', '$3\\times3=9$.', '$4+9=14$.'], wrong: 2 }).some((w) => /السطر 1/.test(w)), 'warn second wrong line');
eq(K.warnings(good()), [], 'no warning on good');

/* 4) تعديلات: تعديل أصلي، إخفاء، إضافة، معطوب */
const first = CORE[0], second = CORE[1];
const edited = { ...good(), topic: 'معدَّل' };
const ov = {
  [first.id]: { data: edited, enabled: true, publish_on: null },
  [second.id]: { data: null, enabled: false, publish_on: null },
  'new-one': { data: good(), enabled: true, publish_on: null },
  'broken-new': { data: { ...good(), wrong: 9 }, enabled: true, publish_on: null },
  [CORE[2].id]: { data: { ...good(), wrong: 9 }, enabled: true, publish_on: null },
  'orphan': { data: null, enabled: false, publish_on: null },
};
const m1 = K.merge(CORE, ov), byId = (l, id) => l.find((c) => c.id === id);
ok(byId(m1.list, first.id).topic === 'معدَّل' && byId(m1.list, first.id).edited && byId(m1.list, first.id).core, 'core edit applied');
ok(byId(m1.list, second.id).enabled === false, 'hide core');
ok(byId(m1.list, 'new-one') && !byId(m1.list, 'new-one').core, 'custom added');
ok(!byId(m1.list, 'broken-new') && !byId(m1.list, 'orphan'), 'broken/orphan not listed');
ok(m1.broken.map((b) => b.id).sort().join() === ['broken-new', CORE[2].id].sort().join(), 'broken reported', m1.broken.map((b) => b.id));
eq(byId(m1.list, CORE[2].id).steps, CORE[2].steps, 'broken core edit ignored → original');
const v1 = K.visible(m1.list, '2030-01-01');
ok(!byId(v1, second.id) && byId(v1, 'new-one'), 'visible honours hide');
ok(v1.length === CORE.length, 'count: -1 hidden +1 added');
ok(m1.list.length === CORE.length + 1, 'list includes hidden for admin');

/* 5) جدولة: المستقبل مخفي، والمجدول في أسبوعه هو تحدّي الأسبوع */
const wk = 5, mon = K.weekStart(START, wk), wed = K.addDays(mon, 2);
const ov2 = { 'sched-1': { data: good(), enabled: true, publish_on: wed } };
const m2 = K.merge(CORE, ov2);
ok(byId(m2.list, 'sched-1').publishOn === wed, 'publishOn kept');
ok(!byId(K.visible(m2.list, K.addDays(wed, -1)), 'sched-1'), 'not visible before date');
ok(byId(K.visible(m2.list, wed), 'sched-1'), 'visible on date');
const vis2 = K.visible(m2.list, wed);
ok(K.featured(vis2, START, wk).id === 'sched-1', 'scheduled is the week challenge');
ok(K.featured(vis2, START, wk + 1).id !== 'sched-1' && K.featured(vis2, START, wk - 1).id !== 'sched-1', 'neighbouring weeks unaffected');
ok(K.featured(vis2, START, 0).id === CORE[0].id && K.featured(vis2, START, 3).id === CORE[3].id, 'rotation excludes scheduled item');
const ov3 = { ...ov2, 'sched-2': { data: good(), enabled: true, publish_on: K.addDays(mon, 4) } };
ok(K.featured(K.visible(K.merge(CORE, ov3).list, K.addDays(mon, 6)), START, wk).id === 'sched-2', 'latest date wins in same week');
ok(K.merge(CORE, { [first.id]: { data: null, enabled: true, publish_on: wed } }).list[0].publishOn === null, 'core items are not schedulable');
ok(K.merge(CORE, { 'x-1': { data: good(), enabled: true, publish_on: 'not-a-date' } }).list.pop().publishOn === null, 'invalid date ignored');
ok(K.featured([], START, 0) === null, 'empty → null');
const allHidden = {}; CORE.forEach((c) => { allHidden[c.id] = { data: null, enabled: false, publish_on: null }; });
ok(K.featured(K.visible(K.merge(CORE, allHidden).list), START, 3) === null, 'everything hidden → nothing');

/* 6) الجلب: دون اتصال يبقى المخزَّن، ومع الاتصال يُخزَّن */
(async () => {
  BAYAN.config = { supabaseUrl: 'https://x.test', supabaseKey: 'k' };
  global.fetch = () => Promise.reject(new TypeError('offline'));
  ok((await K.load()) === null, 'offline → null');
  eq(K.cached(), {}, 'no cache yet');
  global.fetch = async () => ({ ok: true, json: async () => [{ id: 'new-one', data: good(), enabled: true, publish_on: null }, { id: first.id, data: null, enabled: false, publish_on: null }] });
  const o = await K.load();
  ok(o && o['new-one'] && o[first.id].enabled === false, 'online overlay');
  eq(K.cached(), o, 'cached after load');
  global.fetch = async () => ({ ok: false, status: 404, json: async () => ({}) });
  ok((await K.load()) === null && K.cached()['new-one'], 'table missing → null, cache kept');
  BAYAN.config = { supabaseUrl: '', supabaseKey: '' };
  mem[K.LS_LOCAL] = JSON.stringify({ loc: { data: good(), enabled: true, publish_on: null } });
  ok(K.cached().loc && (await K.load()).loc, 'local mode uses localStorage');

  /* 7) ربط الملفات */
  const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  const html = rd('khata.html'), adm = rd('admin.html'), sw = rd('sw.js');
  ok(/js\/khata-data\.js[\s\S]*js\/mathcheck\.js[\s\S]*js\/khata-content\.js[\s\S]*js\/khata\.js/.test(html), 'khata.html script order');
  ['js/khata-content.js', 'js/mathcheck.js', 'js/khata-data.js', 'js/khata.js'].forEach((f) => ok(sw.includes(`'${f}'`), 'sw caches', f));
  ['js/mathcheck.js', 'js/khata-data.js', 'js/khata-content.js', 'js/admin-khata.js'].forEach((f) => ok(adm.includes(`'${f}'`) && fs.existsSync(path.join(root, f)), 'admin.html loads', f));
  ok(/js\/khata-content\.js[\s\S]*js\/admin-khata\.js/.test(adm) && /js\/admin-khata\.js[\s\S]*js\/admin\.js'/.test(adm), 'admin load order');
  ok(/BayanAdminKhata/.test(rd('js/admin.js')), 'admin.js wires the tab');
  const sql = rd('supabase/014_admin_khata.sql');
  ok(/create table if not exists public\.khata_items/.test(sql) && /enable row level security/.test(sql) && /can_edit\(\)/.test(sql), 'migration 014 shape');
  ok(!/khata_votes|khata_stats/.test(sql.replace(/--.*$/gm, '')), 'migration 014 leaves votes/stats alone');
  ok(/khata_vote\(/.test(rd('supabase/006_waraqa_khata.sql')) && /W\.api\('khata_vote'/.test(rd('js/khata.js')), 'votes path intact');
  const ver = Number((sw.match(/bayan-v(\d+)/) || [])[1]); ok(ver >= 52, 'sw version', ver);

  console.log(`khata: ${n} checks, core=${CORE.length}${bad ? `, ${bad} FAILED` : ', all passed'}`);
  process.exit(bad ? 1 : 0);
})();
