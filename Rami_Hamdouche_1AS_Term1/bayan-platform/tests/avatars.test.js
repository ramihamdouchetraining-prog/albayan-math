// اختبار صور الملف الشخصي:  node tests/avatars.test.js
// القائمة متوافقة مع الملفات الفعلية، المعرّفات صالحة، الصور صغيرة، وحقل avatar يُزامَن مع الملف الشخصي.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = require('../js/avatars.js');
const I = require('../js/identity.js');
let failed = 0, passed = 0;
const ok = (c, l) => { if (c) passed++; else { failed++; console.log('FAIL', l); } };

const dir = path.join(__dirname, '..', 'img', 'avatars');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.webp')).sort();
ok(A.LIST.length >= 40, 'at least 40 avatars');
ok(files.length === A.LIST.length, 'every listed avatar has a file and vice versa');
A.LIST.forEach(a => {
  ok(/^[sthdrmf]\d\d$/.test(a.id), 'id shape ' + a.id);
  ok(files.includes(a.id + '.webp'), 'file exists ' + a.id);
  ok(a.name && a.name.length < 24, 'name ' + a.id);
  const st = fs.statSync(path.join(dir, a.id + '.webp'));
  ok(st.size > 1000 && st.size < 20000, 'phone-friendly size ' + a.id + ' ' + st.size);
});
ok(new Set(A.LIST.map(a => a.id)).size === A.LIST.length, 'ids unique');
ok(A.GROUPS.length === 4, 'four categories only');
ok(A.picker('').split('class="avp-g"').length === 5, 'picker renders the four categories');
ok(!A.valid('zz1') && !A.valid('') && !A.valid(null) && !A.valid('../x') && !A.valid('s99'), 'invalid ids rejected');
ok(A.valid(A.LIST[0].id), 'valid id accepted');
ok(!/<script/i.test(A.img('<script>', '<b>x</b>', 30)) && A.img('bad', 'محمد').includes('م'), 'img escapes and falls back to initial');
ok(A.picker(A.LIST[3].id).includes('aria-pressed="true"'), 'picker marks current');
const p = A.withAvatar({ name: 'أمين', wilaya: 'سطيف', avatar: 's01' }, '');
ok(!('avatar' in p), 'withAvatar clears');
ok(A.withAvatar({ name: 'x' }, 't01').avatar === 't01' && A.withAvatar({ name: 'x' }, 'bogus').avatar === undefined, 'withAvatar sets only valid');

// «حسابي» يتيح اختيار الصورة من أي صفحة، والتطبيقات تقرأ الصورة من الملف المشترك
const acc = fs.readFileSync(path.join(__dirname, '..', 'js', 'account.js'), 'utf8');
ok(/viewAvatar/.test(acc) && /js\/avatars\.js/.test(acc) && /bayan\.profile/.test(acc), 'account panel offers avatar choice');
['app.js', '4am/app.js', 'bac/app.js'].forEach(f => ok(/sp\.avatar/.test(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')), 'app reads shared avatar ' + f));

// المزامنة بين جهازين: الملف الشخصي يحمل avatar ويصل ويتحدّث (خادم محاكى بدلالات 012_accounts.sql)
function server() {
  const accounts = new Map();
  const S = { accounts };
  S.rpc = async (fn, a) => {
    a = JSON.parse(JSON.stringify(a));
    if (fn === 'acc_register') { if (!accounts.has(a.p_auth)) accounts.set(a.p_auth, {}); return { ok: true }; }
    const v = accounts.get(a.p_auth); if (!v) return { error: 'unknown' };
    if (fn === 'vault_get') return { ok: true, v: JSON.parse(JSON.stringify(v)) };
    if (fn === 'vault_put') { const cur = v[a.p_app] ? v[a.p_app].v : 0; if (cur !== a.p_base) return { error: 'conflict' }; v[a.p_app] = { d: a.p_data, v: cur + 1 }; return { ok: true, version: cur + 1 }; }
    return { unavailable: true };
  };
  return S;
}
function device(S) {
  const m = new Map();
  const storage = { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
  const id = I.createIdentity({ storage, rpc: S.rpc, sha256: async s => crypto.createHash('sha256').update(s).digest('hex'), random: n => crypto.randomBytes(n) });
  return { id, get: k => JSON.parse(storage.getItem(k) || 'null'), set: (k, v) => storage.setItem(k, JSON.stringify(v)) };
}
(async () => {
  const S = server(), X = device(S), Y = device(S);
  X.set('bayan.bac.v1', { best: { u1: 12 }, xp: 5 });
  X.set('bayan.profile', { name: 'سلمى', wilaya: 'وهران', avatar: 's02' });
  await X.id.sync();
  const key = X.id.meta().key;
  ok(!!key, 'account key created');
  await Y.id.link(key);
  ok((Y.get('bayan.profile') || {}).avatar === 's02', 'avatar reaches the second device');
  X.set('bayan.profile', { name: 'سلمى', wilaya: 'وهران', avatar: 't06' });
  await X.id.sync(); await Y.id.sync();
  ok((Y.get('bayan.profile') || {}).avatar === 't06', 'changed avatar propagates');
  Y.set('bayan.profile', { name: 'سلمى', wilaya: 'وهران' });   // الجهاز الثاني يزيلها
  await Y.id.sync(); await X.id.sync();
  ok(!(X.get('bayan.profile') || {}).avatar, 'removing the avatar propagates');
  console.log(failed ? `FAILED ${failed} (passed ${passed})` : `OK ${passed} checks`);
  process.exit(failed ? 1 : 0);
})();
