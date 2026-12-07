/* =====================================================================
   منصة البيان — طبقة البيانات المشتركة (المنصات + بوابة الإدارة)
   ---------------------------------------------------------------------
   كل مستوى (1as / 3as) له «محتوى أصلي» في ملفاته، و«تعديلات المشرف» فوقه:
     { questions: { [id]: { skill?, data?: {q, o, ex?, d?, st?}, enabled } },
       book?, ranks?, settings?, progression? }
   • الوضع السحابي: الجدولان questions و settings (مفلترة حسب level).
   • الوضع المحلي: localStorage (للمعاينة على الجهاز نفسه).
   ===================================================================== */
window.BAYAN = window.BAYAN || {};
(() => {
  'use strict';
  const B = window.BAYAN, CFG = B.config || {};
  const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));

  B.level = B.level || window.BAYAN_LEVEL || '1as';
  B.LEVELS = {
    '1as': { name: 'السنة الأولى ثانوي', short: '1 ثانوي', page: '1as.html' },
    '3as': { name: 'السنة الثالثة ثانوي — البكالوريا', short: 'البكالوريا', page: 'bac.html' },
    '4am': { name: 'السنة الرابعة متوسط', short: '4 متوسط', page: '4am.html' },
  };

  /* ---------------- القيم الافتراضية ---------------- */
  B.settings = Object.assign({ quizLength: 10, speedMinutes: 10, fastSeconds: 2, rankingOpen: true, announcement: '' }, B.levelSettings || {});
  B.progression = B.progression || null;
  B.defaults = { book: clone(B.book), ranks: clone(B.ranks), settings: clone(B.settings), progression: clone(B.progression) };
  B.coreBank = (B.bank || []).slice();
  B.coreIds = new Set(B.coreBank.map(q => q.id));
  B.online = !!(CFG.supabaseUrl && CFG.supabaseKey);

  /* ---------------- عرض الرياضيات ---------------- */
  const MACROS = { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\D': '\\mathbb{D}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}' };
  B.MACROS = MACROS;
  B.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const km = (p, display) => (window.katex ? katex.renderToString(p, { throwOnError: false, displayMode: !!display, macros: { ...MACROS } }) : B.esc(p));
  /* $…$ مضمَّن، و $$…$$ في سطر مستقل؛ وسطر جديد في النص = فقرة */
  B.tex = s => String(s == null ? '' : s).split('$$').map((blk, j) => j % 2
    ? `<div class="mb" dir="ltr">${km(blk, true)}</div>`
    : blk.split('$').map((p, i) => i % 2 ? `<span class="m" dir="ltr">${km(p)}</span>` : B.esc(p).replace(/\n/g, '<br>')).join('')).join('');
  B.texErrors = s => {
    const errs = [], str = String(s == null ? '' : s);
    str.split('$$').forEach((blk, j) => {
      const chk = (p, d) => { if (window.katex) try { katex.renderToString(p, { throwOnError: true, displayMode: d, macros: { ...MACROS } }); } catch (e) { errs.push(`صيغة غير صالحة «${p.slice(0, 40)}»: ${e.message.replace(/^KaTeX parse error: /, '')}`); } };
      if (j % 2) return chk(blk, true);
      const parts = blk.split('$');
      if (parts.length % 2 === 0) errs.push('عدد علامات $ فردي: صيغة غير مغلقة.');
      parts.forEach((p, i) => { if (i % 2) chk(p, false); });
    });
    return errs;
  };

  /* ---------------- تطبيق المحتوى ---------------- */
  B.content = { questions: {} };
  B.applyContent = c => {
    if (B.contentAdapter) return B.contentAdapter(c);   // الرابعة متوسط: js/4am/content.js
    c = c || {}; B.content = { questions: {}, ...clone(c) };
    const db = clone(B.defaults.book) || {}, cb = c.book || {};
    B.book = {
      ...db, ...cb,
      units: { ...(db.units || {}), ...(cb.units || {}) },
      skills: { ...(db.skills || {}), ...(cb.skills || {}) },
      keys: Array.isArray(cb.keys) && cb.keys.length ? cb.keys : db.keys,
    };
    B.ranks = (Array.isArray(c.ranks) && c.ranks.length ? c.ranks : clone(B.defaults.ranks) || []).slice().sort((a, b) => b.min - a.min);
    B.settings = { ...B.defaults.settings, ...(c.settings || {}) };
    B.progression = c.progression ? { ...(clone(B.defaults.progression) || {}), ...c.progression } : clone(B.defaults.progression);
    const rows = c.questions || {};
    const bank = B.coreBank.map(q => {
      const r = rows[q.id], x = { ...q, enabled: true, custom: false, edited: false };
      if (!r) return x;
      if (r.enabled === false) x.enabled = false;
      if (r.data && !q.gen) { Object.assign(x, pickData(r.data)); x.skill = r.skill || q.skill; x.edited = true; }
      return x;
    });
    Object.entries(rows).forEach(([id, r]) => {
      if (B.coreIds.has(id) || !r.data) return;
      bank.push({ id, skill: r.skill, ...pickData(r.data), enabled: r.enabled !== false, custom: true, edited: false });
    });
    B.bank = bank;
  };
  const pickData = d => { const o = { q: d.q, o: d.o }; ['ex', 'd', 'st'].forEach(k => { if (d[k] != null && d[k] !== '') o[k] = d[k]; }); return o; };
  B.activeBank = () => B.bank.filter(q => q.enabled !== false && B.book.skills[q.skill]);

  /* ---------------- REST (Supabase) ---------------- */
  /* fetch يعيد المحاولة عند خطأ شبكة (تبدّل Wi-Fi/4G، قطع الاتصال…) — للطلبات الآمنة إعادتها فقط */
  const NET_MSG = 'انقطع الاتصال بالخادم أو تغيّرت الشبكة. تحقّق من اتصالك ثم أعد المحاولة.';
  B.fetchRetry = async (url, opt = {}, tries = 3) => {
    for (let i = 0; ; i++) {
      try { return await fetch(url, opt); }
      catch (e) {
        if (i >= tries - 1 || (e && e.name === 'AbortError')) { const x = new Error(NET_MSG); x.network = true; throw x; }
        if (navigator.onLine === false) await new Promise(r => { addEventListener('online', r, { once: true }); setTimeout(r, 8000); });
        else await new Promise(r => setTimeout(r, 700 * (i + 1)));
      }
    }
  };
  B.rest = async (path, { method = 'GET', body, token, prefer, raw } = {}) => {
    const h = { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + (token || CFG.supabaseKey), 'Content-Type': 'application/json' };
    if (prefer) h.Prefer = prefer;
    const opt = { method, headers: h, body: body == null ? undefined : JSON.stringify(body) };
    const url = CFG.supabaseUrl.replace(/\/$/, '') + path;
    // القراءة تُعاد تلقائياً؛ الكتابة لا تُعاد (قد تكون وصلت فعلاً) لكن رسالتها تصبح واضحة
    const r = method === 'GET' ? await B.fetchRetry(url, opt) : await B.fetchRetry(url, opt, 1);
    if (raw) return r;
    const t = await r.text();
    if (!r.ok) { let m = t; try { const j = JSON.parse(t); m = j.message || j.msg || j.error_description || t; } catch { /* نص */ } const e = new Error(m || ('HTTP ' + r.status)); e.status = r.status; throw e; }
    return t ? JSON.parse(t) : null;
  };
  /* إرسال نتيجة إلى قائمة الأوائل عبر الدالة المحمية submit_score (supabase/011_scores_guard.sql).
     يعيد 'ok' أو 'dup' (المحاولة الأولى مسجلة مسبقاً) أو 'rejected' (رفضها الخادم: لا فائدة من إعادتها).
     أي خطأ آخر (شبكة، حدّ الإرسال) يُرمى فتبقى النتيجة في قائمة الانتظار وتُعاد لاحقاً. */
  B.submitScore = async (row) => {
    try {
      const r = await B.rest('/rest/v1/rpc/submit_score', { method: 'POST', body: { p: row } });
      return r === 'dup' ? 'dup' : 'ok';
    } catch (e) {
      if (e.status === 404) {   // الترحيل 011 لم يُنفَّذ بعد: الطريق القديم
        try { await B.rest('/rest/v1/scores', { method: 'POST', prefer: 'return=minimal', body: row }); return 'ok'; }
        catch (e2) { if (e2.status === 409) return 'dup'; throw e2; }
      }
      if (e.status === 409) return 'dup';
      if (e.status === 400) return 'rejected';
      throw e;
    }
  };
  B.fetchContent = async () => {
    const L = encodeURIComponent(B.level);
    const [qs, st] = await Promise.all([
      B.rest(`/rest/v1/questions?level=eq.${L}&select=id,skill,data,enabled`),
      B.rest(`/rest/v1/settings?level=eq.${L}&select=key,value`),
    ]);
    const c = { questions: {} };
    (qs || []).forEach(r => { c.questions[r.id] = { skill: r.skill, data: r.data, enabled: r.enabled }; });
    (st || []).forEach(r => { if (['book', 'ranks', 'settings', 'progression'].includes(r.key)) c[r.key] = r.value; });
    return c;
  };

  /* ---------------- التخزين المحلي ---------------- */
  const sfx = B.level === '1as' ? '' : '.' + B.level;   // توافق مع النسخة السابقة لـ 1AS
  const LOCAL = 'bayan.admin.local' + sfx, CACHE = 'bayan.content' + sfx;
  const rd = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ممتلئ أو محظور */ } };
  B.localContent = () => rd(LOCAL) || { questions: {} };
  B.saveLocalContent = c => wr(LOCAL, c);
  B.cacheContent = c => wr(CACHE, { at: Date.now(), c });

  B.applyContent(B.online ? ((rd(CACHE) || {}).c || {}) : B.localContent());

  B.refresh = async () => {
    if (!B.online) return false;
    try {
      const c = await B.fetchContent();
      const changed = JSON.stringify(c) !== JSON.stringify((rd(CACHE) || {}).c || {});
      B.cacheContent(c); B.applyContent(c);
      return changed;
    } catch { return false; }
  };

  /* ---------------- الملف الشخصي المشترك بين المستويات ---------------- */
  B.sharedProfile = {
    get() { const p = rd('bayan.profile'); if (p) return p; const old = rd('bayan.v1'); return old && old.profile ? old.profile : null; },
    set(p) { wr('bayan.profile', p); },
  };
})();
