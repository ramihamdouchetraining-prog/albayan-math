// اختبار «مفتاح الحساب» والمزامنة بين جهازين (خادم محاكى بنفس دلالات supabase/012_accounts.sql)
const crypto = require('crypto');
const I = require('../js/identity.js');

let failed = 0, passed = 0;
const ok = (cond, label) => { if (cond) passed++; else { failed++; console.log('FAIL', label); } };

function server() {
  const accounts = new Map();            // auth → { vaults }
  const S = { accounts, online: true, installed: true };
  S.rpc = async (fn, a) => {
    if (!S.online) return { error: 'net' };
    if (!S.installed) return { unavailable: true };
    a = JSON.parse(JSON.stringify(a));
    if (fn === 'acc_register') { if (!accounts.has(a.p_auth)) accounts.set(a.p_auth, {}); return { ok: true }; }
    const v = accounts.get(a.p_auth);
    if (!v) return { error: 'unknown' };
    if (fn === 'vault_get') return { ok: true, v: JSON.parse(JSON.stringify(v)) };
    if (fn === 'vault_put') {
      const cur = v[a.p_app] ? v[a.p_app].v : 0;
      if (cur !== a.p_base) return { error: 'conflict' };
      v[a.p_app] = { d: a.p_data, v: cur + 1 };
      return { ok: true, version: cur + 1 };
    }
    if (fn === 'acc_rotate') { accounts.delete(a.p_auth); accounts.set(a.p_new, v); return { ok: true }; }
    if (fn === 'acc_delete') { accounts.delete(a.p_auth); return { ok: true }; }
    return { unavailable: true };
  };
  return S;
}
function device(S, rpcWrap) {
  const m = new Map();
  const storage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const id = I.createIdentity({ storage, rpc: rpcWrap || S.rpc, sha256: async (s) => crypto.createHash('sha256').update(s).digest('hex'), random: (n) => crypto.randomBytes(n) });
  const get = (k) => JSON.parse(storage.getItem(k) || 'null');
  const set = (k, v) => storage.setItem(k, JSON.stringify(v));
  return { id, storage, get, set };
}
const BAC = 'bayan.bac.v1', AM = 'bayan.4am.v1', RJ = 'bayan.rihla.v1', PR = 'bayan.profile', KH = 'bayan.khata.v1';

(async () => {
  /* المفتاح */
  const raw = 'A1B2C3D4E5F6G7H8';
  ok(I.normalizeKey(I.formatKey(raw)) === raw, 'format/normalize round trip');
  ok(I.normalizeKey('byn a1b2 c3d4 e5f6 g7h8') === raw, 'lowercase and spaces');
  ok(I.normalizeKey('https://x/#k=BYN-A1B2-C3D4-E5F6-G7H8') === raw, 'from link');
  ok(I.normalizeKey('BYN-AIB2-C3D4-E5F6-G7HO') === 'A1B2C3D4E5F6G7H0', 'I and O are read as 1 and 0');
  ok(I.normalizeKey('BYN-123') === null && I.normalizeKey('') === null, 'rejects short keys');

  /* لا حساب قبل أي تقدّم */
  const S = server(), A = device(S);
  await A.id.sync();
  ok(S.accounts.size === 0 && !A.id.meta().key, 'no account and no key before progress');

  /* الجهاز الأول يبدأ */
  A.set(BAC, { device: 'dev-A', pending: [{ name: 'x' }], board: [1], mute: true, stream: 'm', best: { u1: 12 }, xp: 5, notebook: { q1: 1, q2: 1 }, ranked: { u1: true }, streak: { last: '2026-12-01', n: 3 } });
  A.set(PR, { name: 'زيد', wilaya: 'سطيف' });
  await A.id.sync();
  const keyA = A.id.meta().key;
  ok(S.accounts.size === 1 && /^[0-9A-Z]{16}$/.test(keyA), 'account created after first progress');
  const vault = [...S.accounts.values()][0];
  ok(!JSON.stringify(vault).includes('dev-A') && !('pending' in vault.bac.d.s) && !('mute' in vault.bac.d.s), 'device-only fields never leave the device');
  ok(![...S.accounts.keys()].some((k) => k.includes(keyA)), 'server never sees the key itself');

  /* الربط بجهاز ثانٍ جديد */
  const B = device(S);
  const pk = await B.id.peek(I.formatKey(keyA));
  ok(pk.ok && pk.name === 'زيد', 'peek shows the account nickname');
  ok((await B.id.link('BYN-0000-0000-0000-0000')).error === 'unknown', 'wrong key is refused');
  await B.id.link(keyA);
  ok(B.get(BAC).best.u1 === 12 && B.get(BAC).stream === 'm' && B.get(PR).name === 'زيد', 'second device receives all progress');
  ok(!B.get(BAC).device, 'second device keeps its own device id');

  /* لعب على الجهازين دون اتصال ثم دمج */
  await A.id.sync(); await B.id.sync();
  S.online = false;
  const a = A.get(BAC); a.best.u1 = 15; a.best.u2 = 9; delete a.notebook.q1; a.streak = { last: '2026-12-02', n: 4 }; A.set(BAC, a);
  const b = B.get(BAC); b.best.u3 = 18; b.xp = 40; b.notebook.q3 = 1; B.set(BAC, b);
  B.set(AM, { stars: { s01: 3 }, xp: 25 });
  await A.id.sync();
  S.online = true;
  await A.id.sync(); await B.id.sync(); await A.id.sync();
  for (const [n, D] of [['A', A], ['B', B]]) {
    const s = D.get(BAC);
    ok(s.best.u1 === 15 && s.best.u2 === 9 && s.best.u3 === 18 && s.xp === 40, n + ': union of progress, highest scores');
    ok(!('q1' in s.notebook) && s.notebook.q2 && s.notebook.q3, n + ': healed mistake stays healed, new one added');
    ok(s.streak.n === 4 && s.streak.last === '2026-12-02', n + ': newest streak');
    ok(D.get(AM).stars.s01 === 3, n + ': other level synced too');
  }

  /* صفحة قديمة تكتب فوق الأحدث: لا يضيع شيء */
  const stale = A.get(BAC);
  const b2 = B.get(BAC); b2.best.u4 = 20; delete b2.notebook.q2; b2.stream = 'se'; B.set(BAC, b2);
  await B.id.sync(); await A.id.sync();
  ok(A.get(BAC).best.u4 === 20, 'A pulled new progress');
  A.set(BAC, stale);                              // الصفحة المفتوحة منذ قبل تحفظ ذاكرتها القديمة
  await A.id.sync(); await B.id.sync();
  ok(A.get(BAC).best.u4 === 20 && B.get(BAC).best.u4 === 20, 'stale write cannot erase progress');
  ok(A.get(BAC).stream === 'se' && B.get(BAC).stream === 'se', 'stale write cannot revert a newer preference');
  ok(!('q2' in B.get(BAC).notebook), 'stale write cannot resurrect a healed mistake');

  /* تفضيل يتغيّر على جهاز واحد */
  const a3 = A.get(BAC); a3.stream = 'tm'; A.set(BAC, a3);
  await A.id.sync(); await B.id.sync();
  ok(B.get(BAC).stream === 'tm', 'latest change wins for preferences');
  B.set(PR, { name: 'زيد ب', wilaya: 'وهران' }); await B.id.sync(); await A.id.sync();
  ok(A.get(PR).name === 'زيد ب', 'profile edit propagates');

  /* التعارض: كتابة سبقتنا أثناء المزامنة */
  let injected = false;
  const C = device(S, async (fn, args) => {
    if (fn === 'vault_put' && args.p_app === 'khata' && !injected) { injected = true; const k = A.get(KH) || { done: {} }; k.done.w9 = { ok: true }; A.set(KH, k); await A.id.sync(); }
    return S.rpc(fn, args);
  });
  await C.id.link(keyA);
  C.set(KH, { done: { w1: { ok: true } } });
  await C.id.sync(); await A.id.sync();
  ok(injected && C.get(KH).done.w9 && C.get(KH).done.w1 && A.get(KH).done.w1, 'conflict is merged and retried, both kept');

  /* تصفير التقدّم لا يعود من الخادم، ويبقى أثر محاولة الترتيب */
  const r = A.get(BAC); r.best = {}; r.notebook = {}; r.ranked = {}; A.set(BAC, r); A.id.reset(BAC);
  await A.id.sync(); await B.id.sync(); await A.id.sync();
  ok(Object.keys(A.get(BAC).best).length === 0 && Object.keys(B.get(BAC).best).length === 0, 'reset propagates and does not come back');
  ok(A.get(BAC).ranked.u1 === true, 'ranked attempt is remembered after a reset');
  A.storage.removeItem(AM); A.id.reset(AM); await A.id.sync(); await B.id.sync();
  ok(!(B.get(AM).stars || {}).s01, '4AM reset (key removed) propagates');

  /* ربط جهاز عليه تقدّم: دمج أو عدم دمج */
  const D = device(S); D.set(RJ, { nodes: { n1: 1 }, xp: 7 });
  await D.id.sync();                                   // له حساب خاص
  const keyD = D.id.meta().key;
  await D.id.link(keyA);
  ok(D.get(RJ).nodes.n1 === 1 && D.get(BAC).xp === 40 && D.id.meta().prevKey === keyD, 'linking merges this device progress by default');
  const E = device(S); E.set(RJ, { nodes: { other: 1 }, xp: 1 });
  await E.id.link(keyA, { keepLocal: false });
  ok(!E.get(RJ).nodes.other && E.get('bayan.id.backup').data.rihla.nodes.other, 'without merge: local progress replaced, backup kept');

  /* تغيير المفتاح */
  await A.id.rotate();
  const keyNew = A.id.meta().key;
  ok(keyNew !== keyA, 'rotate gives a new key');
  await B.id.sync();
  ok(B.id.meta().revoked === true && B.get(BAC).xp === 40, 'old device is signed out, keeps local progress');
  ok((await device(S).id.link(keyA)).error === 'unknown', 'old key no longer works');
  await B.id.link(keyNew);
  ok(!B.id.meta().revoked, 'device rejoins with the new key');

  /* الخروج من جهاز مشترك */
  const G = device(S); await G.id.link(keyNew);
  const g = G.get(BAC); g.best.u7 = 11; G.set(BAC, g);
  S.online = false;
  ok((await G.id.signOut()).error === 'net' && G.get(BAC).best.u7 === 11 && G.id.meta().key === keyNew, 'sign out offline erases nothing');
  S.online = true;
  ok((await G.id.signOut()).ok && G.get(BAC) === null && G.get(PR) === null && !G.id.meta().key && G.get('bayan.id.backup') === null, 'sign out wipes this device');
  const n0 = S.accounts.size; await G.id.sync();
  ok(S.accounts.size === n0 && !G.id.meta().key, 'signed-out device creates nothing');
  await B.id.sync();
  ok(B.get(BAC).best.u7 === 11, 'last progress reached the account before the wipe');

  /* حذف الحساب */
  const before = S.accounts.size;
  await A.id.destroy();
  ok(S.accounts.size === before - 1 && A.id.meta().off && A.get(BAC).xp === 40, 'delete removes server data, keeps local');
  await A.id.sync();
  ok(S.accounts.size === before - 1, 'deleted account is not silently recreated');

  /* الاسترجاع الاختياري */
  const SR = server(); const base = SR.rpc; const linked = new Map(); let lose = false;
  SR.rpc = async (fn, a) => {
    if (fn === 'rec_config') return { ok: true, tg: 'BayanTestBot', mail: false };
    if (fn === 'rec_link_tg') { linked.set('555', a.p_auth); return { ok: true }; }
    if (fn === 'rec_claim') {
      if (a.p_code !== 'GOOD') return { error: 'code' };
      const old = linked.get('555'); const v = SR.accounts.get(old); SR.accounts.delete(old); SR.accounts.set(a.p_new, v); linked.set('555', a.p_new);
      return lose ? { error: 'net' } : { ok: true };
    }
    return base(fn, a);
  };
  const H = device(SR); H.set(BAC, { best: { u1: 19 }, xp: 3 }); await H.id.sync();
  ok((await H.id.recConfig(true)).tg === 'BayanTestBot' && (await H.id.recLinkTg('X')).ok, 'link recovery method');
  const I2 = device(SR); I2.set(KH, { done: { z1: { ok: true } } });
  ok((await I2.id.recover('tg', 'BAD')).error === 'code' && !I2.get('bayan.id.recover'), 'wrong recovery code changes nothing');
  ok((await I2.id.recover('tg', 'GOOD')).ok && I2.get(BAC).best.u1 === 19 && I2.get(KH).done.z1, 'recovery brings progress and keeps local');
  await H.id.sync();
  ok(H.id.meta().revoked === true, 'old device is signed out after recovery');
  const J = device(SR); lose = true;
  ok((await J.id.recover('tg', 'GOOD')).ok && J.get(BAC).best.u1 === 19, 'reply lost after server accepted: still recovered');

  /* الخادم غير مفعّل بعد */
  const S2 = server(); S2.installed = false; const F = device(S2); F.set(PR, { name: 'ريم' });
  await F.id.sync();
  ok(F.id.meta().unavailableAt > 0 && !F.id.meta().registered && F.get(PR).name === 'ريم', 'server not ready: nothing breaks');

  console.log(`identity: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
