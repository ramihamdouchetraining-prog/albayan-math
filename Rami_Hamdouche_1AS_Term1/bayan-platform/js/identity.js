/* =====================================================================
   منصة البيان — «مفتاح الحساب الشخصي»: المزامنة بين الأجهزة دون أي معلومة شخصية
   التصميم: V12/plans/hawiya-wa-idara.md  •  الخادم: supabase/012_accounts.sql
   ---------------------------------------------------------------------
   - المفتاح (16 حرفاً = 80 بت) يولَّد على الجهاز ولا يغادره إلا برمز QR أو كتابةً.
     الخادم يرى فقط رمز إثبات A = SHA-256("bayan-auth:" + المفتاح).
   - «محلي أولاً»: التطبيقات تقرأ وتكتب localStorage كما هي؛ هذا الملف يزامنها في الخلفية.
   - الدمج لا يُضيّع تقدّماً: الأرقام أكبرها، والسجلات اتحادها، والتفضيلات والأخطاء المعالَجة
     بآخر تغيير (دمج ثلاثي)، حتى لو كتبت صفحةٌ قديمةٌ بياناتها فوق الأحدث.
   الواجهة في js/account.js. يعمل في Node أيضاً (للاختبار).
   ===================================================================== */
(function (root) {
  'use strict';

  const APPS = {                       // اسم التطبيق في الخادم → مفتاح التخزين المحلي
    profile: 'bayan.profile', bac: 'bayan.bac.v1', '1as': 'bayan.v1', am4: 'bayan.4am.v1',
    rihla: 'bayan.rihla.v1', rihla1: 'bayan.rihla1.v1', khata: 'bayan.khata.v1',
  };
  // خاصة بالجهاز: لا تُرسل أبداً (معرّف الجهاز، نتائج بانتظار الإرسال، ترتيب محلي، كتم الصوت…)
  const LOCAL_ONLY = ['device', 'pending', 'board', 'mute', 'guest', 'keyLock'];
  // آخر تغيير يفوز (يمكن أن تنقص أو تُحذف): دمج ثلاثي
  const THREEWAY = ['profile', 'stream', 'hero', 'goal', 'ink', 'fridayRest', 'mastery', 'studied', 'notebook', 'mistakes'];
  // كائن «الأحدث تاريخاً»: السلسلة وسؤال اليوم والمهام
  const BYDATE = ['streak', 'daily', 'quests'];
  const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';     // Crockford: بلا I L O U

  /* ---------------- المفتاح ---------------- */
  const normalizeKey = (s) => {
    let t = String(s || '').toUpperCase().replace(/^.*#K=/, '').replace(/[^0-9A-Z]/g, '');
    if (t.startsWith('BYN') && t.length === 19) t = t.slice(3);
    t = t.replace(/O/g, '0').replace(/[IL]/g, '1');
    return t.length === 16 && [...t].every((c) => ALPHA.includes(c)) ? t : null;
  };
  const formatKey = (k) => 'BYN-' + k.match(/.{4}/g).join('-');

  /* ---------------- الدمج ---------------- */
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const stable = (v) => (Array.isArray(v) ? '[' + v.map(stable).join(',') + ']'
    : isObj(v) ? '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}'
      : JSON.stringify(v === undefined ? null : v));
  const eq = (a, b) => stable(a) === stable(b);
  const keys = (...objs) => [...new Set(objs.filter(isObj).flatMap((o) => Object.keys(o)))];
  const empty = (v) => v === undefined || v === null || v === '';

  // دمج «يكبر فقط»
  function grow(l, r, preferLocal) {
    if (empty(l)) return r === undefined ? l : r;
    if (empty(r)) return l;
    if (typeof l === 'number' && typeof r === 'number') return Math.max(l, r);
    if (typeof l === 'boolean' && typeof r === 'boolean') return l || r;
    if (Array.isArray(l) && Array.isArray(r)) {
      const seen = new Set(), out = [];
      for (const x of [...r, ...l]) { const s = stable(x); if (!seen.has(s)) { seen.add(s); out.push(x); } }
      return out.slice(-300);
    }
    if (isObj(l) && isObj(r)) {
      const d = ['date', 'last'].find((k) => typeof l[k] === 'string' && typeof r[k] === 'string' && l[k] !== r[k]);
      if (d) return l[d] > r[d] ? l : r;
      const o = {};
      for (const k of keys(r, l)) o[k] = grow(l[k], r[k], preferLocal);
      return o;
    }
    if (typeof l === 'string' && typeof r === 'string' && /^\d{4}-\d\d-\d\d/.test(l) && /^\d{4}-\d\d-\d\d/.test(r)) return l > r ? l : r;
    return preferLocal ? l : r;
  }

  // دمج ثلاثي: من غيّر وحده يفوز (ومن ضمنه الحذف). بلا أساس (جهاز جديد): الحساب أولى.
  function threeway(base, l, r, hasBase, depth) {
    if (eq(l, r)) return l;
    if (hasBase) {
      if (eq(l, base)) return r;
      if (eq(r, base)) return l;
    }
    if (empty(l)) return r;
    if (empty(r)) return l;
    if (depth > 0 && isObj(l) && isObj(r)) {
      const o = {};
      for (const k of keys(r, l)) {
        const v = threeway(isObj(base) ? base[k] : undefined, l[k], r[k], hasBase, depth - 1);
        if (v !== undefined) o[k] = v;
      }
      return o;
    }
    return hasBase ? l : r;
  }

  const byDate = (l, r, hasBase) => {
    if (!isObj(l) || !Object.keys(l).length) return r === undefined ? l : r;
    if (!isObj(r) || !Object.keys(r).length) return l;
    for (const k of ['last', 'date', 'd', 'day']) {
      if (typeof l[k] === 'string' && typeof r[k] === 'string') {
        if (l[k] !== r[k]) return l[k] > r[k] ? l : r;
        return grow(l, r, hasBase);
      }
    }
    return grow(l, r, hasBase);           // خريطة بالتواريخ: اتحاد
  };

  const strip = (s) => {
    if (!isObj(s)) return s;
    const o = {};
    for (const [k, v] of Object.entries(s)) if (!LOCAL_ONLY.includes(k) && v !== undefined) o[k] = v;
    return o;
  };

  function mergeState(app, base, local, remote) {
    const hasBase = base !== undefined && base !== null;
    if (remote === undefined || remote === null) return strip(local);
    if (local === undefined || local === null) return strip(remote);
    if (app === 'profile') return threeway(base, local, remote, hasBase, 0);
    const l = strip(local), r = strip(remote), o = {};
    for (const k of keys(r, l)) {
      const bk = hasBase ? base[k] : undefined;
      const v = THREEWAY.includes(k) ? threeway(bk, l[k], r[k], hasBase, k === 'profile' ? 0 : 1)
        : BYDATE.includes(k) ? byDate(l[k], r[k], hasBase)
          : grow(l[k], r[k], hasBase);
      if (v !== undefined) o[k] = v;
    }
    return o;
  }

  // هل بدأ التلميذ تقدّماً حقيقياً؟ (قبلها لا يُنشأ أي شيء على الخادم)
  const nk = (o) => (isObj(o) ? Object.keys(o).length : Array.isArray(o) ? o.length : 0);
  function hasProgress(app, s) {
    if (!isObj(s)) return false;
    if (app === 'profile') return !!s.name;
    if (app === 'khata') return nk(s.done) > 0;
    if (app === 'rihla' || app === 'rihla1') return nk(s.nodes) > 0 || s.xp > 0;
    return nk(s.best) > 0 || nk(s.ranked) > 0 || nk(s.stars) > 0 || s.xp > 0 || nk(s.mastery) > 0 || !!s.profile;
  }

  /* ---------------- المحرّك ---------------- */
  function createIdentity({ storage, rpc, sha256, random, now = Date.now }) {
    const META = 'bayan.id';
    const read = (k) => { try { return JSON.parse(storage.getItem(k) || 'null'); } catch { return null; } };
    const write = (k, v) => { try { storage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
    const meta = () => Object.assign({ key: null, registered: false, base: {}, pending: {}, epoch: {}, ver: {} }, read(META) || {});
    const patch = (p) => { const m = Object.assign(meta(), p); write(META, m); return m; };
    const auth = (k) => sha256('bayan-auth:' + k);
    const listeners = [];
    const emit = (e) => listeners.forEach((f) => { try { f(e); } catch { /* */ } });

    const newKey = () => { const b = random(16); return [...b].map((x) => ALPHA[x & 31]).join(''); };
    const ensureKey = () => { const m = meta(); if (m.key) return m.key; const k = newKey(); patch({ key: k, registered: false, createdAt: now() }); return k; };
    const progressed = () => Object.entries(APPS).some(([a, k]) => hasProgress(a, read(k)));

    async function call(fn, args) {
      const r = await rpc(fn, args);
      if (r && r.unavailable) patch({ unavailableAt: now() }); else if (meta().unavailableAt) patch({ unavailableAt: 0 });
      return r;
    }

    async function register(force) {
      const m = meta();
      if (m.registered) return { ok: true };
      if (m.off && !force) return { off: true };
      if (!force && !progressed()) return { idle: true };
      const k = ensureKey();
      const r = await call('acc_register', { p_auth: await auth(k) });
      if (r && r.ok) { patch({ registered: true, off: false, revoked: false }); emit({ type: 'registered' }); }
      return r;
    }

    function confirmPending(m) {   // ما كتبناه سابقاً وقرأته الصفحات فعلاً يصير «الأساس»
      for (const [app, p] of Object.entries(m.pending)) {
        if (eq(strip(read(APPS[app])), p)) { m.base[app] = p; delete m.pending[app]; }
      }
    }

    let running = null;
    function sync() {
      if (!running) running = doSync(0).finally(() => { running = null; });
      return running;
    }
    async function doSync(attempt) {
      const first = meta();
      if (first.revoked || first.off) return { skipped: true };
      if (!first.registered) {
        const r = await register(false);
        if (!r || !r.ok) return r || { skipped: true };
      }
      const k = meta().key;
      const got = await call('vault_get', { p_auth: await auth(k) });
      if (!got || got.unavailable) return got || { error: 'net' };
      if (got.error === 'unknown') { patch({ revoked: true }); emit({ type: 'revoked' }); return got; }
      if (!got.ok) return got;

      const m = meta();
      if (m.key !== k) return { skipped: true };   // تغيّر المفتاح أثناء الطلب
      confirmPending(m);
      const changed = [];
      let conflict = false;
      for (const [app, key] of Object.entries(APPS)) {
        const raw = read(key), rem = got.v[app];
        const remState = rem && rem.d ? rem.d.s : undefined, remEpoch = (rem && rem.d && rem.d.e) || 0;
        const locEpoch = m.epoch[app] || 0;
        if (raw === null && remState === undefined && !locEpoch) continue;
        let merged, epoch = Math.max(locEpoch, remEpoch);
        if (locEpoch > remEpoch) {              // صُفِّر التقدّم على هذا الجهاز: المحلي يفوز (ما عدا «محاولة الترتيب»)
          merged = strip(raw) || {};
          if (remState && remState.ranked) merged = { ...merged, ranked: grow(merged.ranked, remState.ranked, true) };
        } else if (remEpoch > locEpoch) {       // صُفِّر على جهاز آخر
          merged = strip(remState) || {};
          if (raw && raw.ranked) merged = { ...merged, ranked: grow(raw.ranked, merged.ranked, false) };
          delete m.base[app];
        } else merged = mergeState(app, m.base[app], raw === null ? undefined : raw, remState);
        if (merged === undefined || merged === null) continue;
        m.epoch[app] = epoch;

        const localStripped = strip(raw);
        if (!eq(merged, localStripped)) {
          if (app === 'profile') write(key, merged);
          else {
            const keep = {};
            if (isObj(raw)) for (const f of LOCAL_ONLY) if (raw[f] !== undefined) keep[f] = raw[f];
            write(key, { ...merged, ...keep });
          }
          m.pending[app] = merged;
          changed.push(key);
        } else { m.base[app] = merged; delete m.pending[app]; }

        if (!eq(merged, remState) || epoch !== remEpoch) {
          const put = await call('vault_put', { p_auth: await auth(k), p_app: app, p_data: { e: epoch, s: merged }, p_base: rem ? rem.v : 0 });
          if (put && put.error === 'conflict') conflict = true;
          else if (put && put.error === 'unknown') { patch({ revoked: true }); emit({ type: 'revoked' }); return put; }
          else if (!put || !put.ok) { write(META, Object.assign(meta(), { base: m.base, pending: m.pending, epoch: m.epoch })); if (changed.length) emit({ type: 'changed', keys: changed }); return put || { error: 'net' }; }
        }
      }
      write(META, Object.assign(meta(), { base: m.base, pending: m.pending, epoch: m.epoch, last: now() }));
      if (changed.length) emit({ type: 'changed', keys: changed });
      if (conflict && attempt < 3) { const again = await doSync(attempt + 1); return { ...again, changed: [...new Set([...changed, ...(again.changed || [])])] }; }
      emit({ type: 'synced' });
      return { ok: true, changed, conflict };
    }

    /* ---------- ربط جهاز بحساب موجود ---------- */
    async function peek(code) {
      const k = normalizeKey(code);
      if (!k) return { error: 'format' };
      const r = await call('vault_get', { p_auth: await auth(k) });
      if (!r || r.unavailable) return r || { error: 'net' };
      if (!r.ok) return r;
      const prof = r.v.profile && r.v.profile.d && r.v.profile.d.s;
      return { ok: true, key: k, name: (prof && prof.name) || '', same: meta().key === k };
    }
    async function link(code, { keepLocal = true } = {}) {
      const p = await peek(code);
      if (!p.ok) return p;
      if (p.same && !meta().revoked) { await sync(); return { ok: true, same: true }; }
      const m = meta();
      const backup = {};
      for (const [a, k] of Object.entries(APPS)) { const v = read(k); if (v !== null) backup[a] = v; }
      write('bayan.id.backup', { at: now(), key: m.key, data: backup });
      if (!keepLocal) for (const k of Object.values(APPS)) storage.removeItem(k);
      write(META, { ...m, key: p.key, prevKey: m.key, registered: true, revoked: false, off: false, base: {}, pending: {}, epoch: {}, savedKey: true });
      const r = await sync();
      emit({ type: 'linked' });
      return r && r.error ? r : { ok: true, changed: (r && r.changed) || [] };
    }
    async function rotate() {
      const m = meta();
      if (!m.registered) { patch({ key: newKey() }); return { ok: true }; }
      const next = newKey();
      const r = await call('acc_rotate', { p_auth: await auth(m.key), p_new: await auth(next) });
      if (r && r.ok) { patch({ key: next, prevKey: null, savedKey: false }); emit({ type: 'rotated', unlinked: r.unlinked || 0 }); }
      return r;
    }
    async function destroy() {
      const m = meta();
      if (m.registered) {
        const r = await call('acc_delete', { p_auth: await auth(m.key) });
        if (!r || (!r.ok && r.error !== 'unknown')) return r || { error: 'net' };
      }
      write(META, { off: true, key: null, registered: false, base: {}, pending: {}, epoch: {}, ver: {} });
      emit({ type: 'deleted' });
      return { ok: true };
    }
    // «أخرج من هذا الجهاز» (حاسوب مشترك): لا يمحو شيئاً قبل التأكد من وصول كل التقدّم إلى الحساب
    async function signOut() {
      if (!meta().registered) return { error: 'net' };
      await sync();                                   // قد تكون مزامنة أقدم جارية
      const r = await sync();                         // ثم مزامنة تشمل آخر تغيير
      if (!r || !r.ok || r.conflict) return r && r.error ? r : { error: 'net' };
      for (const k of Object.values(APPS)) storage.removeItem(k);
      storage.removeItem('bayan.id.backup');
      storage.removeItem(META);
      emit({ type: 'signedout' });
      return { ok: true };
    }
    /* ---------- الاسترجاع الاختياري (supabase/015_recovery.sql): لا نحفظ البريد ولا معرّف Telegram ---------- */
    const REC = 'bayan.id.recover';                 // مفتاح ينتظر تأكيد الخادم (لو انقطع الاتصال بعد قبوله)
    async function recConfig(force) {
      const c = meta().rec;
      if (!force && c && now() - c.at < 3600e3) return c;
      const r = await rpc('rec_config', {});
      if (r && r.unavailable) { const n = { at: now(), tg: null, mail: false }; patch({ rec: n }); return n; }
      if (!r || !r.ok) return c || { at: 0, tg: null, mail: false };
      const n = { at: now(), tg: /^[A-Za-z0-9_]{3,40}$/.test(r.tg || '') ? r.tg : null, mail: r.mail === true };
      patch({ rec: n });
      return n;
    }
    async function withAuth(fn, args) {
      const reg = await register(true);
      if (!reg || !reg.ok) return reg || { error: 'net' };
      return call(fn, { p_auth: await auth(meta().key), ...args });
    }
    const recList = () => withAuth('rec_list', {});
    const recLinkTg = (code) => withAuth('rec_link_tg', { p_code: String(code || '') });
    const recMailLink = (email) => withAuth('rec_mail_send', { p_email: String(email || '') });
    const recLinkMail = (email, code) => withAuth('rec_link_mail', { p_email: String(email || ''), p_code: String(code || '') });
    const recUnlink = (kind) => withAuth('rec_unlink', { p_kind: kind });
    const recMailRecover = (email) => call('rec_mail_send', { p_email: String(email || '') });
    async function adopt(k) {                       // ربط هذا الجهاز بالمفتاح الجديد بعد قبوله
      const r = await link(k, { keepLocal: true });
      if (r && r.ok) { storage.removeItem(REC); patch({ savedKey: false }); }
      return r;
    }
    async function recover(kind, code, email) {
      const waiting = read(REC);
      if (waiting) { const p = await peek(waiting); if (p.ok) return adopt(waiting); }
      const k = newKey();
      write(REC, k);
      const r = await call('rec_claim', { p_kind: kind, p_code: String(code || ''), p_new: await auth(k), p_email: email || null });
      if (r && r.ok) return adopt(k);
      if (r && (r.error === 'code' || r.error === 'nolink')) storage.removeItem(REC);
      else { const p = await peek(k); if (p.ok) return adopt(k); }
      return r || { error: 'net' };
    }
    function reset(storageKey) {          // يستدعيه كل تطبيق عند «تصفير تقدّمي»
      const app = Object.keys(APPS).find((a) => APPS[a] === storageKey);
      if (!app) return;
      const m = meta();
      m.epoch[app] = now(); delete m.base[app]; delete m.pending[app];
      write(META, m);
    }
    const fingerprint = () => Object.values(APPS).map((k) => stable(strip(read(k)))).join('|');
    return { meta, patch, ensureKey, register, sync, peek, link, rotate, destroy, signOut, reset, recConfig, recList, recLinkTg, recMailLink, recLinkMail, recUnlink, recMailRecover, recover, progressed, fingerprint, on: (f) => listeners.push(f) };
  }

  const core = { APPS, LOCAL_ONLY, normalizeKey, formatKey, mergeState, hasProgress, createIdentity };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return; }

  /* ===================== في المتصفح ===================== */
  const B = (root.BAYAN = root.BAYAN || {});
  const CFG = B.config || {};
  const localHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let url = CFG.supabaseUrl, apiKey = CFG.supabaseKey;
  // للتجربة على الحاسوب فقط: خادم اختبار محلي (لا يعمل على الموقع المنشور)
  try { const d = localHost && localStorage.getItem('bayan.id.dev'); if (d) { url = d; apiKey = 'dev'; } } catch { /* */ }
  const enabled = !!(url && apiKey && root.crypto && root.crypto.subtle);
  const rpc = async (fn, args) => {
    let r;
    try {
      r = await fetch(url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
        method: 'POST', keepalive: document.visibilityState === 'hidden' && JSON.stringify(args).length < 60000,
        headers: { apikey: apiKey, Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' }, body: JSON.stringify(args),
      });
    } catch { return { error: 'net' }; }
    if (r.status === 404) return { unavailable: true };
    if (r.status === 429) return { error: 'rate' };
    if (!r.ok) return { error: 'server', status: r.status };
    try { return await r.json(); } catch { return { error: 'server' }; }
  };
  const sha256 = async (s) => [...new Uint8Array(await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, '0')).join('');
  const id = createIdentity({ storage: root.localStorage, rpc, sha256, random: (n) => root.crypto.getRandomValues(new Uint8Array(n)) });
  root.BayanID = Object.assign(id, { enabled, normalizeKey, formatKey });
  if (!enabled) return;

  let lastPrint = '', timer = 0;
  const unavailableRecently = () => Date.now() - (id.meta().unavailableAt || 0) < 3 * 3600e3;
  const run = async () => {
    if (unavailableRecently() || !navigator.onLine) return;
    try { await id.sync(); lastPrint = id.fingerprint(); } catch { /* المزامنة لا تُعطّل الصفحة أبداً */ }
  };
  const soon = (ms = 1200) => { clearTimeout(timer); timer = setTimeout(run, ms); };
  const start = () => {
    soon(500);
    document.addEventListener('visibilitychange', () => soon(document.hidden ? 0 : 400));
    root.addEventListener('online', () => soon(800));
    root.addEventListener('pagehide', () => { if (id.fingerprint() !== lastPrint) run(); });
    setInterval(() => { if (!document.hidden && id.fingerprint() !== lastPrint) soon(0); }, 15000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : globalThis);
