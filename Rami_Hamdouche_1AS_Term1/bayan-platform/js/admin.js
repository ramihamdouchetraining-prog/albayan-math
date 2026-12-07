/* =====================================================================
   منصة البيان — بوابة الإدارة (1AS و BAC هنا، ومحتوى 4AM في js/admin-4am.js)
   التبويبات: لوحة القيادة • بنك الأسئلة • خريطة الكتاب • الإعدادات والتدرج •
              قائمة الأوائل • المشرفون • السجل • النسخ الاحتياطي
   الأدوار: مالك (كل شيء) • محرر (المحتوى + الإشراف) • مشرف ترتيب (الإشراف فقط)
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const view = $('#view'), esc = B.esc, tex = B.tex;
  const cloud = B.online, LEVEL = B.level, IS_BAC = LEVEL === '3as';
  /* الرابعة متوسط: محتواها من نوع آخر (تحديات وسلاسل)، فأقسامه في js/admin-4am.js */
  const IS_AM = LEVEL === '4am', HOME = 'dash';
  const unitOf = s => (IS_BAC ? 'u' + String(s).slice(1).split('.')[0] : String(s).split('.')[0]);
  const UNITS = Object.keys(B.book.units || {}).sort((a, b) => +a.slice(1) - +b.slice(1));
  const QUIZZES = IS_AM ? { bem: 'قلعة الشهادة' } : IS_BAC ? { sim: 'محاكي البكالوريا', ...Object.fromEntries(UNITS.map(u => [u, B.book.units[u].short])) } : { u1: 'الوحدة 1', u2: 'الوحدة 2', u3: 'الوحدة 3', speed: 'السباق' };
  const STREAMS = B.streams || {};
  const ROLES = { owner: 'مالك', editor: 'محرر محتوى', moderator: 'مشرف ترتيب' };
  const ROLE_HINT = { owner: 'كل الصلاحيات، بما فيها إدارة المشرفين', editor: 'الأسئلة، خريطة الكتاب، الإعدادات، والإشراف على الترتيب', moderator: 'إخفاء وحذف نتائج الترتيب فقط' };
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const toast = (m, bad) => { const t = $('#toast'); t.textContent = m; t.style.background = bad ? 'var(--red)' : ''; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 4500); };
  const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
  const download = (name, obj) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
  const stamp = () => new Date().toISOString().slice(0, 10);
  const when = t => (t ? new Date(t).toLocaleString('ar-DZ', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
  const ERR = {
    BAYAN_INVITE_INVALID: 'رمز التفعيل غير صحيح أو منتهي الصلاحية، أو البريد غير مدعوّ.', BAYAN_WEAK_PASSWORD: 'كلمة المرور قصيرة: 8 أحرف على الأقل.',
    BAYAN_FORBIDDEN: 'هذه العملية للمالك فقط.', BAYAN_BAD_EMAIL: 'البريد الإلكتروني غير صالح.', BAYAN_BAD_ROLE: 'الدور غير صالح.',
    BAYAN_SELF: 'لا يمكنك تطبيق هذه العملية على حسابك.', BAYAN_LAST_OWNER: 'لا يمكن خفض دور آخر مالك.',
    khata_items: 'إدارة «اصطد الخطأ» تتطلب تنفيذ ملف الترحيل supabase/014_admin_khata.sql في Supabase.',
    questions_level_check: 'حفظ محتوى المتوسط يتطلب تنفيذ ملف الترحيل supabase/013_admin_4am.sql في Supabase.',
    settings_level_check: 'حفظ محتوى المتوسط يتطلب تنفيذ ملف الترحيل supabase/013_admin_4am.sql في Supabase.',
  };
  const msg = e => { const m = String(e && e.message || e); const k = Object.keys(ERR).find(x => m.includes(x)); return k ? ERR[k] : (/Could not find the function|404/.test(m) ? 'هذه الميزة تتطلب تنفيذ ملف الترحيل 003 في Supabase.' : m); };

  /* ---------------- الجلسة ---------------- */
  const SESS = 'bayan.admin.session';
  let session = null, role = cloud ? null : 'owner';
  try { session = JSON.parse(sessionStorage.getItem(SESS) || 'null'); } catch { session = null; }
  const keep = s => { session = s; try { s ? sessionStorage.setItem(SESS, JSON.stringify(s)) : sessionStorage.removeItem(SESS); } catch { /* */ } };
  const auth = (grant, body) => B.rest(`/auth/v1/token?grant_type=${grant}`, { method: 'POST', body });
  const token = async () => {
    if (!session) throw new Error('انتهت الجلسة');
    if (Date.now() / 1000 > (session.expires_at || 0) - 60) {
      const s = await auth('refresh_token', { refresh_token: session.refresh_token });
      keep({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + s.expires_in, email: (s.user || {}).email || session.email });
    }
    return session.access_token;
  };
  const w = async (path, opt = {}) => B.rest(path, { ...opt, token: await token() });
  const rpc = (fn, body = {}) => w(`/rest/v1/rpc/${fn}`, { method: 'POST', body });
  const canEdit = () => role === 'owner' || role === 'editor';
  const isOwner = () => role === 'owner';

  /* ---------------- عمليات الكتابة ---------------- */
  const L = encodeURIComponent(LEVEL);
  const ops = {
    async reload() { if (cloud) { const c = await B.fetchContent(); B.cacheContent(c); B.applyContent(c); } else B.applyContent(B.localContent()); },
    async putQuestions(list) {
      if (!list.length) return;
      if (cloud) for (let i = 0; i < list.length; i += 200) await w('/rest/v1/questions?on_conflict=id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: list.slice(i, i + 200).map(r => ({ id: r.id, level: LEVEL, skill: r.skill, data: r.data || null, enabled: r.enabled !== false })) });
      else { const c = B.localContent(); c.questions = c.questions || {}; list.forEach(r => { c.questions[r.id] = { skill: r.skill, data: r.data || null, enabled: r.enabled !== false }; }); B.saveLocalContent(c); }
      await this.reload();
    },
    async putQuestion(id, row) { await this.putQuestions([{ id, ...row }]); },
    async dropQuestion(id) {
      if (cloud) await w(`/rest/v1/questions?id=eq.${encodeURIComponent(id)}&level=eq.${L}`, { method: 'DELETE' });
      else { const c = B.localContent(); delete (c.questions || {})[id]; B.saveLocalContent(c); }
      await this.reload();
    },
    async putSetting(key, value) {
      if (cloud) await w('/rest/v1/settings?on_conflict=level,key', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: [{ level: LEVEL, key, value }] });
      else { const c = B.localContent(); c[key] = value; B.saveLocalContent(c); }
      await this.reload();
    },
    async dropSetting(key) {
      if (cloud) await w(`/rest/v1/settings?level=eq.${L}&key=eq.${key}`, { method: 'DELETE' });
      else { const c = B.localContent(); delete c[key]; B.saveLocalContent(c); }
      await this.reload();
    },
    async resetAll() {
      if (cloud) { await w(`/rest/v1/questions?level=eq.${L}`, { method: 'DELETE' }); await w(`/rest/v1/settings?level=eq.${L}`, { method: 'DELETE' }); }
      else B.saveLocalContent({ questions: {} });
      await this.reload();
    },
  };
  const run = async (fn, okMsg) => { try { await fn(); if (okMsg) toast(okMsg); return true; } catch (e) { toast('تعذّرت العملية: ' + msg(e), true); return false; } };

  /* ---------------- الإطار ---------------- */
  const IC = {
    dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    bank: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1 1-1.1 1.8"/><path d="M12 16.8h.01"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v14"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    board: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1.5A3 3 0 0 0 8 10.4M16 6h3v1.5a3 3 0 0 1-3 2.9"/><path d="M12 13v3M8.5 20h7M10 16h4l.5 4h-5z"/>',
    admins: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.3c2.9.4 5 2.8 5 5.7"/>',
    events: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="m9.5 15 2 2 3.5-4"/>',
    log: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 20h1"/>',
    backup: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  };
  const ALL_TABS = [['dash', 'لوحة القيادة', 'نظرة عامة'], ['bank', IS_AM ? 'بنك التحديات' : 'بنك الأسئلة', 'المحتوى'], ['book', IS_AM ? 'السلاسل والكتاب' : 'خريطة الكتاب', 'المحتوى'], ...(IS_AM ? [['qr', 'رموز QR', 'المحتوى']] : []), ['settings', IS_BAC ? 'الإعدادات والتدرج' : 'الإعدادات', 'المحتوى'],
    ...((window.BayanAdminLib || {}).TABS || []),
    ['board', 'قائمة الأوائل', 'المجتمع'], ...(IS_BAC ? [['events', 'الباك الأبيض الوطني', 'المجتمع']] : []), ['admins', 'فريق الإدارة', 'المجتمع'],
    ...((window.BayanAdminKhata || {}).TABS || []),
    ...((window.BayanAdminLegal || {}).TABS || []), ['log', 'سجل النشاط', 'النظام'], ['backup', 'النسخ الاحتياطي', 'النظام']]
    .filter(([id]) => !IS_AM || ['dash', 'bank', 'book', 'qr', 'settings', 'khata', 'board', 'admins', 'log', 'backup'].includes(id));
  Object.assign(IC, (window.BayanAdminLib || {}).ICONS || {}, (window.BayanAdminLegal || {}).ICONS || {}, (window.BayanAdminKhata || {}).ICONS || {});
  const tabLabel = id => (ALL_TABS.find(t => t[0] === id) || [])[1] || '';
  const allowed = id => (role === 'moderator' ? ['dash', 'board', 'events', 'log'].includes(id) : (id === 'admins' ? true : true));
  let tab = (location.hash.match(/^#(\w+)/) || [])[1] || HOME;
  const lvlNav = () => {
    $('#lvl').innerHTML = Object.entries(B.LEVELS).map(([k, x]) => `<a class="${k === LEVEL ? 'on' : ''}" href="admin.html${k === '1as' ? '' : '?level=' + k}#${tab}">${esc(x.short)}</a>`).join('');
  };
  const modeBox = () => cloud
    ? `<div class="mode cloud">☁️ <span><b>${esc(B.LEVELS[LEVEL].name)}</b> — كل تعديل يظهر فوراً لجميع التلاميذ. دورك: <b>${esc(ROLES[role] || '—')}</b> (${esc(ROLE_HINT[role] || '')}).</span></div>`
    : `<div class="mode local">🧪 <span><b>وضع المعاينة المحلي (${esc(B.LEVELS[LEVEL].short)}):</b> قاعدة البيانات غير مربوطة، فالتعديلات تُحفظ في هذا المتصفح فقط. صدّرها من «النسخ الاحتياطي».${IS_AM ? ' والإشراف على الترتيب لا يعمل إلا بعد ربطها.' : ''}</span></div>`;
  const counts = () => ({ bank: B.bank.length, backup: '', dash: '', book: IS_AM ? B.book.series.length : Object.keys(B.book.skills).length });
  const frame = (html, actions = '') => {
    document.body.classList.remove('auth', 'side-open');
    $('#logout').hidden = !cloud; lvlNav();
    const email = cloud ? (session ? session.email : '') : 'وضع المعاينة المحلي';
    $('#who').innerHTML = `<span class="av">${esc((email[0] || 'م').toUpperCase())}</span><span class="wt"><b dir="auto">${esc(email)}</b><small>${esc(cloud ? (ROLES[role] || '') : 'مالك (محلي)')}</small></span>`;
    const c = counts(); let g = '';
    $('#tabs').innerHTML = ALL_TABS.filter(([id]) => allowed(id)).map(([id, t, grp]) => {
      const head = grp !== g ? `<div class="ngroup">${esc(grp)}</div>` : ''; g = grp;
      return `${head}<button class="nitem ${id === tab ? 'on' : ''}" data-act="tab" data-t="${id}" data-tip="${esc(t)}" ${id === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24">${IC[id]}</svg><span class="lbl">${esc(t)}</span>${c[id] ? `<i class="cnt">${c[id]}</i>` : ''}</button>`;
    }).join('');
    $('#ptitle').textContent = tabLabel(tab);
    $('#pcrumb').textContent = `بوابة الإدارة › ${B.LEVELS[LEVEL].name}`;
    $('#pactions').innerHTML = actions;
    document.title = `${tabLabel(tab)} — بوابة الإدارة`;
    view.innerHTML = modeBox() + html;
  };
  const show = t => {
    if (t) { tab = t; history.replaceState(null, '', location.search + '#' + t); }
    if (!ALL_TABS.some(x => x[0] === tab) || !allowed(tab)) tab = HOME;
    dropTurnstile();
    window.scrollTo(0, 0);
    if (IS_AM && BayanAdmin4am.VIEWS[tab]) return BayanAdmin4am.render(tab);
    if (window.BayanAdminLib && ['lib', 'inbox', 'exos'].includes(tab)) return BayanAdminLib.render(tab);
    if (window.BayanAdminKhata && tab === 'khata') return BayanAdminKhata.render();
    if (window.BayanAdminLegal && ['legal', 'msgs'].includes(tab)) return BayanAdminLegal.render(tab);
    ({ dash, bank, book, settings, board, events, admins, log, backup })[tab]();
  };
  const readOnly = () => (canEdit() ? '' : '<p class="note warn">صلاحياتك لا تسمح بتعديل هذا القسم (عرض فقط).</p>');

  /* =====================================================================
     الدخول وتفعيل الحساب (محمي بـ Cloudflare Turnstile)
     ===================================================================== */
  const TS_KEY = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? '1x00000000000000000000AA' : ((B.config || {}).turnstileSiteKey || '');
  let tsId = null, tsToken = '';
  const loadTurnstile = () => new Promise(res => {
    if (!TS_KEY) return res(false);
    if (window.turnstile) return res(true);
    const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s);
  });
  /* يُزال الودجت قبل استبدال محتوى الصفحة، وإلا بقي مؤقّته الداخلي يبحث عنه («Cannot find Widget») */
  const dropTurnstile = () => { tsToken = ''; try { if (window.turnstile && tsId != null) turnstile.remove(tsId); } catch { /* */ } tsId = null; };
  const mountTurnstile = async () => {
    dropTurnstile(); const el = $('#ts'); if (!el) return;
    if (!(await loadTurnstile()) || !window.turnstile) { el.innerHTML = '<p class="small-muted">تعذّر تحميل التحقق من Cloudflare؛ تحقّق من اتصالك.</p>'; return; }
    tsId = turnstile.render(el, { sitekey: TS_KEY, language: 'ar', theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'auto',
      callback: t => { tsToken = t; }, 'expired-callback': () => { tsToken = ''; }, 'error-callback': () => { tsToken = ''; } });
  };
  const resetTurnstile = () => { tsToken = ''; try { if (window.turnstile && tsId != null) turnstile.reset(tsId); } catch { /* */ } };
  function login(m, mode = 'in') {
    document.body.classList.add('auth'); $('#logout').hidden = true; lvlNav();
    const act = mode === 'act';
    view.innerHTML = `<section class="panel login">
      <div class="login-logo"><span class="logo">${document.querySelector('.sbrand .logo').innerHTML}</span><span><b>البيان</b><small>بوابة الإدارة — ${esc(B.LEVELS[LEVEL].short)}</small></span></div>
      <div class="tabs"><button class="${act ? '' : 'on'}" data-act="loginMode" data-m="in">🔐 دخول</button><button class="${act ? 'on' : ''}" data-act="loginMode" data-m="act">✨ تفعيل حساب مشرف جديد</button></div>
      ${act ? `<p class="muted">تلقّيت رمز تفعيل من مالك المنصة؟ أدخل بريدك والرمز واختر كلمة مرورك. الرمز يُستعمل مرة واحدة وصالح 7 أيام.</p>` : '<p class="muted">ادخل بحساب المشرف.</p>'}
      <form id="lf">
        <label>البريد الإلكتروني<input id="lEmail" type="email" autocomplete="username" required dir="ltr"></label>
        ${act ? `<label>رمز التفعيل<input id="lCode" required dir="ltr" autocomplete="one-time-code" placeholder="مثال: 3F9A0C21B7DE" style="letter-spacing:2px;text-transform:uppercase"></label>
        <label>اسمك (يظهر لبقية المشرفين)<input id="lName" maxlength="40"></label>` : ''}
        <label>كلمة المرور${act ? ' (8 أحرف على الأقل)' : ''}<input id="lPass" type="password" autocomplete="${act ? 'new-password' : 'current-password'}" required minlength="${act ? 8 : 1}" dir="ltr"></label>
        ${act ? '<label>تأكيد كلمة المرور<input id="lPass2" type="password" autocomplete="new-password" required dir="ltr"></label>' : ''}
        ${TS_KEY ? '<div id="ts" class="ts-box"></div>' : ''}
        ${m ? `<p class="err">${esc(m)}</p>` : ''}
        <div class="row"><button class="btn gold" type="submit">${act ? 'فعّل حسابي وادخل' : 'دخول'}</button><a class="btn ghost" href="./">العودة للمنصة</a></div>
      </form>
      ${act ? '' : '<p class="small-muted">نسيت كلمة المرور؟ اطلب من مالك المنصة «إعادة تعيين» حسابك من تبويب المشرفين، فيصلك رمز تفعيل جديد.</p>'}
    </section>`;
    mountTurnstile();
    $('#lf').addEventListener('submit', async e => {
      e.preventDefault();
      if (TS_KEY && !tsToken) { toast('انتظر اكتمال التحقق الأمني (Cloudflare) ثم أعد المحاولة.', true); return; }
      const btn = $('#lf .btn.gold'); btn.disabled = true;
      const email = $('#lEmail').value.trim().toLowerCase(), pass = $('#lPass').value;
      try {
        if (act) {
          if (pass !== $('#lPass2').value) { btn.disabled = false; return login('كلمتا المرور غير متطابقتين.', 'act'); }
          await B.rest('/rest/v1/rpc/activate_admin', { method: 'POST', body: { p_email: email, p_code: $('#lCode').value.trim().toUpperCase(), p_password: pass, p_name: $('#lName').value.trim() } });
        }
        const s = await auth('password', { email, password: pass, gotrue_meta_security: { captcha_token: tsToken } });
        keep({ access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + s.expires_in, email: (s.user || {}).email });
        await boot();
        if (act) toast('تم تفعيل حسابك ✔ مرحباً بك');
      } catch (err) { keep(null); resetTurnstile(); login(/invalid.*credentials|Invalid login/i.test(err.message) ? 'البريد أو كلمة المرور غير صحيحة.' : (/captcha/i.test(err.message) ? 'فشل التحقق الأمني من Cloudflare، أعد المحاولة.' : msg(err)), mode); }
    });
  }

  /* =====================================================================
     1) لوحة القيادة
     ===================================================================== */
  const countRows = async path => { const r = await B.rest(path, { raw: true, token: cloud && session ? await token() : undefined, prefer: 'count=exact' }); return num((r.headers.get('content-range') || '').split('/')[1], 0); };
  async function dash() {
    const all = B.bank, act = B.activeBank(), n = f => all.filter(f).length;
    const per = {}; act.forEach(q => { per[q.skill] = (per[q.skill] || 0) + 1; });
    const maxc = Math.max(1, ...Object.values(per));
    const bars = UNITS.map(u => { const x = B.book.units[u] || {}; const ks = Object.entries(B.book.skills).filter(([id]) => unitOf(id) === u); if (!ks.length) return '';
      return `<h3>${esc(x.icon || '')} ${esc(x.name || u)}${IS_BAC ? ` <small class="small-muted">${(x.st || []).map(s => esc((STREAMS[s] || {}).short || s)).join(' • ')}</small>` : ''}</h3><div class="bars">${ks.map(([id, s]) => { const c = per[id] || 0; return `<div class="bar ${c < 3 ? 'low' : ''}"><span>${esc(s.name)}</span><span class="track"><i style="width:${(c / maxc) * 100}%"></i></span><em>${c}</em></div>`; }).join('')}</div>`; }).join('');
    frame(`
      <div class="kpis">
        <div class="kpi"><b>${all.length}</b><small>سؤالاً في البنك</small></div>
        <div class="kpi"><b>${act.length}</b><small>مفعّلاً</small></div>
        ${IS_BAC ? `<div class="kpi"><b>${n(q => q.ex)}</b><small>بحلّ مفصّل</small></div>` : `<div class="kpi"><b>${n(q => q.gen)}</b><small>مولَّداً بأعداد متغيرة</small></div>`}
        <div class="kpi"><b>${n(q => q.custom)}</b><small>أضفته أنت</small></div>
        <div class="kpi"><b>${n(q => q.edited)}</b><small>أصلياً عدّلته</small></div>
        <div class="kpi"><b>${n(q => q.enabled === false)}</b><small>معطّلاً</small></div>
      </div>
      <section class="panel"><h2>النشاط</h2><div id="activity"><div class="skeleton"></div></div></section>
      <section class="panel"><h2>الأسئلة المفعّلة حسب المهارة</h2><p class="muted">المهارة التي فيها أقل من 3 أسئلة تظهر بالأحمر: تحتاج إثراء.</p>${bars}</section>`);
    const el = $('#activity');
    if (!cloud) { el.innerHTML = '<p class="muted">إحصاءات النشاط الوطني تظهر بعد ربط قاعدة البيانات.</p>'; return; }
    try {
      const ids = new Set(B.bank.map(q => q.id));
      const [scores, answers, stats] = await Promise.all([countRows(`/rest/v1/scores?level=eq.${L}&select=id&limit=1`), countRows(`/rest/v1/answers?level=eq.${L}&select=id&limit=1`), w('/rest/v1/question_stats?select=question_id,n,ok_rate,hes_rate&n=gte.5&order=ok_rate.asc&limit=200')]);
      const st = (stats || []).filter(s => ids.has(s.question_id)).slice(0, 12);
      el.innerHTML = `<div class="kpis"><div class="kpi"><b>${scores}</b><small>محاولة في الترتيب</small></div><div class="kpi"><b>${answers}</b><small>إجابة محلَّلة</small></div></div>
        <h3>الأسئلة الأصعب (5 إجابات على الأقل)</h3>
        ${st.length ? `<table class="stats"><thead><tr><th>السؤال</th><th>المهارة</th><th>الإجابات</th><th>النجاح</th><th>التردد</th></tr></thead><tbody>${st.map(s => { const q = B.bank.find(x => x.id === s.question_id);
          return `<tr><td><button class="sm" data-act="editQ" data-id="${esc(s.question_id)}">${esc(s.question_id)}</button></td><td>${esc(q ? (B.book.skills[q.skill] || {}).name || q.skill : '—')}</td><td class="n">${s.n}</td><td class="n">${Math.round(s.ok_rate * 100)}%</td><td class="n">${Math.round(s.hes_rate * 100)}%</td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">لا توجد بيانات كافية بعد.</p>'}`;
    } catch (e) { el.innerHTML = `<p class="err">${esc(msg(e))}</p>`; }
  }

  /* =====================================================================
     2) بنك الأسئلة
     ===================================================================== */
  const F = { unit: '', skill: '', status: '', stream: '', q: '', page: 0 };
  const PER = 25;
  const sample = (q, seed = 1) => (q.gen ? q.gen(rng(seed)) : q);
  const qStreams = q => q.st || (B.book.skills[q.skill] || {}).st || (B.book.units[unitOf(q.skill)] || {}).st || [];
  const skillOptions = (sel, withAll) => (withAll ? '<option value="">كل المهارات</option>' : '') + UNITS.map(u => { const ks = Object.entries(B.book.skills).filter(([id]) => unitOf(id) === u && (!withAll || !F.unit || u === F.unit)); return ks.length ? `<optgroup label="${esc((B.book.units[u] || {}).short || u)}">${ks.map(([id, s]) => `<option value="${esc(id)}" ${id === sel ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</optgroup>` : ''; }).join('');
  const filtered = () => B.bank.filter(q => {
    if (F.unit && unitOf(q.skill) !== F.unit) return false;
    if (F.skill && q.skill !== F.skill) return false;
    if (F.stream && !qStreams(q).includes(F.stream)) return false;
    const st = F.status;
    if (st === 'on' && q.enabled === false) return false; if (st === 'off' && q.enabled !== false) return false;
    if (st === 'gen' && !q.gen) return false; if (st === 'custom' && !q.custom) return false; if (st === 'edited' && !q.edited) return false;
    if (st === 'noex' && q.ex) return false; if (/^d[123]$/.test(st) && (q.d || 1) !== +st[1]) return false;
    if (F.q) { const d = sample(q); const hay = [q.id, d.q, d.o[0], d.ex || '', ...d.o.slice(1).map(x => x[0] + ' ' + (x[1] || ''))].join(' ').toLowerCase(); if (!hay.includes(F.q.toLowerCase())) return false; }
    return true;
  });
  function bank() {
    const list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER)); F.page = Math.min(F.page, pages - 1);
    const rows = list.slice(F.page * PER, F.page * PER + PER).map(q => {
      const d = sample(q), sk = B.book.skills[q.skill];
      const cls = q.enabled === false ? 'off' : (q.custom ? 'custom' : (q.edited ? 'edited' : ''));
      return `<article class="qrow ${cls}">
        <div class="qhead"><code>${esc(q.id)}</code><span>${esc(sk ? sk.name : q.skill + ' (مهارة غير موجودة!)')}</span>
          ${q.d ? `<span class="badge d${q.d}">${['', 'سهل', 'متوسط', 'متقدّم'][q.d]}</span>` : ''}
          ${IS_BAC ? qStreams(q).map(s => `<span class="badge">${esc((STREAMS[s] || {}).short || s)}</span>`).join('') : ''}
          ${q.gen ? '<span class="badge gen">🎲 مولَّد</span>' : ''}${q.ex ? '<span class="badge gen">🧮 حل</span>' : ''}${q.custom ? '<span class="badge cu">مضاف</span>' : ''}${q.edited ? '<span class="badge ed">معدَّل</span>' : ''}${q.enabled === false ? '<span class="badge off">معطَّل</span>' : ''}</div>
        <div class="qbody">${tex(d.q)}</div>
        <div class="qans">✔ ${tex(d.o[0])}</div>
        ${canEdit() ? `<div class="acts">
          ${q.gen ? `<button data-act="genCopy" data-id="${esc(q.id)}">📋 تحويل نسخة إلى سؤال ثابت</button>` : `<button data-act="editQ" data-id="${esc(q.id)}">✏️ تعديل</button><button data-act="dupQ" data-id="${esc(q.id)}">⧉ نسخ</button>`}
          <button data-act="toggleQ" data-id="${esc(q.id)}">${q.enabled === false ? '✅ تفعيل' : '⏸ تعطيل'}</button>
          ${q.edited ? `<button data-act="revertQ" data-id="${esc(q.id)}">↩ استرجاع الأصل</button>` : ''}
          ${q.custom ? `<button class="danger" data-act="delQ" data-id="${esc(q.id)}">🗑 حذف</button>` : ''}
        </div>` : ''}
      </article>`;
    }).join('');
    const statusOpts = [['', 'الكل'], ['on', 'مفعّل'], ['off', 'معطّل'], ['custom', 'مضاف'], ['edited', 'معدَّل'], ...(IS_BAC ? [['noex', 'بلا حل مفصل'], ['d1', 'سهل'], ['d2', 'متوسط'], ['d3', 'متقدّم']] : [['gen', 'مولَّد']])];
    frame(`${readOnly()}
      <div class="toolbar">
        <label class="grow">بحث<input id="fQ" value="${esc(F.q)}" placeholder="نص، صيغة، معرّف…"></label>
        <label>الوحدة<select id="fU"><option value="">الكل</option>${UNITS.map(u => `<option value="${u}" ${F.unit === u ? 'selected' : ''}>${esc((B.book.units[u] || {}).short || u)}</option>`).join('')}</select></label>
        <label>المهارة<select id="fS">${skillOptions(F.skill, true)}</select></label>
        ${IS_BAC ? `<label>الشعبة<select id="fSt"><option value="">الكل</option>${Object.entries(STREAMS).map(([k, s]) => `<option value="${k}" ${F.stream === k ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>` : ''}
        <label>الحالة<select id="fT">${statusOpts.map(([v, t]) => `<option value="${v}" ${F.status === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      </div>
      <p class="small-muted">${list.length} سؤالاً مطابقاً من أصل ${B.bank.length}.</p>
      <div class="qlist">${rows || '<p class="muted">لا توجد أسئلة مطابقة.</p>'}</div>
      ${pages > 1 ? `<div class="pager">${Array.from({ length: pages }, (_, i) => `<button class="sm ${i === F.page ? 'on' : ''}" data-act="page" data-p="${i}">${i + 1}</button>`).join('')}</div>` : ''}`, canEdit() ? '<button class="btn gold" data-act="newQ">＋ سؤال جديد</button>' : '');
    const re = () => { F.page = 0; bank(); };
    $('#fQ').addEventListener('input', e => { F.q = e.target.value; clearTimeout(bank.t); bank.t = setTimeout(() => { re(); const i = $('#fQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); });
    $('#fU').addEventListener('change', e => { F.unit = e.target.value; F.skill = ''; re(); });
    $('#fS').addEventListener('change', e => { F.skill = e.target.value; re(); });
    $('#fT').addEventListener('change', e => { F.status = e.target.value; re(); });
    if ($('#fSt')) $('#fSt').addEventListener('change', e => { F.stream = e.target.value; re(); });
  }

  /* ---------------- محرّر السؤال (الأدوات في js/qeditor.js) ---------------- */
  let QE = null;
  function editor(q, fresh) {
    const d = q ? { q: q.q, o: q.o, ex: q.ex || '', d: q.d || '', st: q.st || null } : { q: '', o: ['', ['', ''], ['', ''], ['', '']], ex: '', d: IS_BAC ? 1 : '', st: null };
    const id = q && !fresh ? q.id : `c-${Date.now().toString(36)}`;
    const skill = q ? q.skill : (F.skill || Object.keys(B.book.skills)[0]);
    const enabled = q ? q.enabled !== false : true;
    const X = window.BayanQE;
    frame(`<section class="panel qe" id="qe">
      <div class="qe-head">
        <h2>${q && !fresh ? 'تعديل السؤال' : 'سؤال جديد'} <small><code>${esc(id)}</code>${q && !q.custom && !fresh ? ' — سؤال أصلي: يمكن دائماً استرجاع نصه الأصلي' : ''}</small></h2>
        <div class="qe-headtools">
          <div class="seg" role="tablist" aria-label="طريقة الكتابة"><button type="button" class="on" data-qe="mode" data-m="fields">🧩 الحقول</button><button type="button" data-qe="mode" data-m="src">⌨ مصدر LaTeX</button></div>
          <button type="button" class="sm" data-qe="dir" title="اتجاه الكتابة في الحقول">⇄ الاتجاه</button>
          <button type="button" class="sm" data-qe="help" title="اختصارات لوحة المفاتيح">⌨ الاختصارات</button>
          <span class="qe-draft" id="qeDraft"></span>
        </div>
        <div class="qe-help" id="qeHelp" hidden></div>
      </div>
      <div id="qeRestore"></div>
      <div class="qe-meta">
        <label>المهارة <small>(تحدد صفحة خطة المراجعة)</small><select id="eSkill">${skillOptions(skill, false)}</select></label>
        ${IS_BAC ? `<label>الصعوبة<select id="eD">${[1, 2, 3].map(k => `<option value="${k}" ${+d.d === k ? 'selected' : ''}>${['', 'سهل', 'متوسط', 'متقدّم'][k]}</option>`).join('')}</select></label>
          <div><span class="small-muted">الشعب (اتركها كلها لتتبع الدرس)</span><div class="checks">${Object.entries(STREAMS).map(([k, s]) => `<label class="check"><input type="checkbox" class="eSt" value="${k}" ${!d.st || d.st.includes(k) ? 'checked' : ''}> ${esc(s.name)}</label>`).join('')}</div></div>` : ''}
        <label class="check"><input type="checkbox" id="eOn" ${enabled ? 'checked' : ''}> سؤال مفعّل</label>
      </div>
      <div class="editor">
        <div class="qe-main">${X.toolbox()}${X.fields(d, IS_BAC)}</div>
        <aside class="preview">
          <div class="pv-bar"><b>المعاينة الحية</b><span><button type="button" class="sm" data-qe="device">📱 هاتف</button><button type="button" class="sm" data-qe="shuffle" title="اخلط الخيارات كما في الاختبار">🔀 خلط</button></span></div>
          <div class="pv-device" id="pvDev"><div class="qcard" id="pv"></div></div>
          <div id="qeQ"></div>
          <button type="button" class="btn sm" id="qeFixAll" data-qe="fixAll" hidden></button>
          <div id="eErr"></div>
        </aside>
      </div>
      <div class="sticky-save"><button class="btn gold" data-act="saveQ" data-id="${esc(id)}">💾 حفظ <small>Ctrl+S</small></button><button class="btn ghost" data-act="tab" data-t="bank">إلغاء</button></div>
    </section>`);
    QE = X.mount({ root: $('#qe'), isBac: IS_BAC, id, draftKey: `bayan.qe.draft.${LEVEL}.${id}`, others: () => B.bank, toast, onChange: showErrors });
    $('#eSkill').addEventListener('change', showErrors);
    $('#eQ').focus();
  }
  const readForm = () => {
    const data = { q: $('#eQ').value.trim(), o: [$('#eA').value.trim(), ...[1, 2, 3].map(i => [$(`#eD${i}`).value.trim(), $(`#eT${i}`).value.trim() || null])] };
    const ex = $('#eEx').value.trim(); if (ex) data.ex = ex;
    if (IS_BAC) { data.d = num($('#eD').value, 1); const st = $$('.eSt').filter(c => c.checked).map(c => c.value); if (st.length && st.length < Object.keys(STREAMS).length) data.st = st; }
    return { skill: $('#eSkill').value, enabled: $('#eOn').checked, data };
  };
  const validate = (row, id) => {
    const e = [], d = row.data;
    if (!B.book.skills[row.skill]) e.push('اختر مهارة موجودة.');
    if (!d.q) e.push('نص السؤال فارغ.');
    const opts = [d.o[0], ...d.o.slice(1).map(x => x[0])];
    if (opts.some(x => !x)) e.push('املأ الإجابة الصحيحة والخيارات الخاطئة الثلاثة.');
    if (new Set(opts).size !== opts.length) e.push('الخيارات الأربعة يجب أن تكون مختلفة.');
    if (IS_BAC && !d.ex) e.push('الحل المفصّل مطلوب في أسئلة البكالوريا.');
    if (IS_BAC && d.st) { const sk = B.book.skills[row.skill] || {}; if (sk.st && d.st.some(s => !sk.st.includes(s))) e.push('هذه المهارة غير مقرّرة في بعض الشعب المختارة.'); }
    [d.q, ...opts, ...d.o.slice(1).map(x => x[1] || ''), d.ex || ''].forEach(s => B.texErrors(s).forEach(m => e.push(m)));
    if (id && !/^[\w.-]{2,40}$/.test(id)) e.push('معرّف غير صالح.');
    return [...new Set(e)];
  };
  function showErrors() {
    const el = $('#eErr'); if (!el) return;
    const errs = validate(readForm());
    el.innerHTML = errs.length ? `<div class="errs"><b>قبل الحفظ:</b><ul>${errs.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : '<p class="note ok">✓ السؤال جاهز للحفظ</p>';
  }
  const preview = showErrors;

  /* =====================================================================
     3) خريطة الكتاب
     ===================================================================== */
  function book() {
    const bk = B.book, uKeys = IS_BAC ? ['lesson', 'bank', 'qcm'] : ['lesson', 'bank', 'qcm', 'map'];
    const uLbl = { lesson: 'صفحة الدرس', bank: 'بنك التمارين', qcm: IS_BAC ? 'اختبر فهمك' : 'QCM الكتاب', map: 'الخريطة الذهنية' };
    const gpages = IS_BAC ? [['examsPage', 'أول موضوع تجريبي'], ['keysPage', 'مفاتيح «اختبر فهمك»'], ['checklistPage', 'قائمة التحقق قبل البكالوريا']] : [['tracksPage', 'نظام المسارات الثلاثة'], ['examsPage', 'أول موضوع تجريبي']];
    frame(`${readOnly()}<section class="panel">
      <h2>خريطة كتاب ${esc(B.LEVELS[LEVEL].short)}</h2><p class="muted">هذه الأرقام تظهر في خطة مراجعة التلميذ. حدّثها كلما تغيّر ترقيم صفحات الكتاب.</p>
      <div class="trow h" style="--cols:${gpages.length}">${gpages.map(g => `<span>${g[1]}</span>`).join('')}</div>
      <div class="trow" style="--cols:${gpages.length}">${gpages.map(g => `<input type="number" min="1" data-g="${g[0]}" value="${num(bk[g[0]])}">`).join('')}</div>
      <h3>الوحدات</h3>
      <div class="trow h" style="--cols:${3 + uKeys.length + (IS_BAC ? 1 : 0)}"><span>الوحدة</span><span>الاسم الكامل</span><span>المختصر</span>${uKeys.map(k => `<span>${uLbl[k]}</span>`).join('')}${IS_BAC ? '<span>الوزن في الباك (0–3)</span>' : ''}</div>
      ${UNITS.map(u => { const x = bk.units[u] || {}; return `<div class="trow" style="--cols:${3 + uKeys.length + (IS_BAC ? 1 : 0)}" data-unit="${u}"><b>${esc(x.icon || '')} ${u}</b><input data-k="name" value="${esc(x.name || '')}"><input data-k="short" value="${esc(x.short || '')}">${uKeys.map(k => `<input type="number" min="1" data-k="${k}" value="${num(x[k])}">`).join('')}${IS_BAC ? `<input type="number" min="0" max="3" data-k="w" value="${num(x.w, 1)}">` : ''}</div>`; }).join('')}
      <h3>المهارات (المفاهيم)</h3>
      <div class="trow h" style="--cols:4"><span>المعرّف</span><span>اسم المهارة</span><span>صفحة الدرس</span><span>الصندوق المذكور في خطة المراجعة (اختياري)</span></div>
      <div id="skRows">${Object.entries(bk.skills).map(([id, s]) => `<div class="trow" style="--cols:4" data-skill="${esc(id)}"><code dir="ltr">${esc(id)}${s.st ? ' 🔒' + s.st.join('/') : ''}</code><input data-k="name" value="${esc(s.name)}"><input type="number" min="1" data-k="page" value="${num(s.page)}"><input data-k="box" value="${esc(s.box || '')}"></div>`).join('')}</div>
      <div class="toolbar" style="margin-top:8px"><label>إضافة مهارة إلى<select id="nsU">${UNITS.map(u => `<option value="${u}">${u}</option>`).join('')}</select></label><label>معرّف قصير (رقم أو حروف إنجليزية)<input id="nsId" dir="ltr" placeholder="${IS_BAC ? '9' : 'vectors'}"></label><button class="btn" data-act="addSkill">＋ إضافة</button></div>
      <h3>أسئلة «مفتاح البيان»</h3><p class="small-muted">صفحة من الكتاب + جواب لا يعرفه إلا من فتحها (بطل صفحة الاستراحة مثلاً). 4 أسئلة على الأقل.</p>
      <div id="kRows">${(bk.keys || []).map(k => keyRow(k)).join('')}</div>
      <button class="btn" data-act="addKey" style="margin-top:8px">＋ سؤال مفتاح</button>
      ${canEdit() ? '<div class="sticky-save"><button class="btn gold" data-act="saveBook">💾 حفظ خريطة الكتاب</button><button class="btn ghost danger" data-act="resetBook">↩ استرجاع الخريطة الأصلية</button></div>' : ''}
    </section>`);
  }
  const keyRow = k => `<div class="trow" style="--cols:3" data-key><input type="number" min="1" data-k="page" value="${num(k.page) || ''}"><input data-k="a" value="${esc(k.a || '')}"><button class="sm danger" data-act="rmKey">حذف</button></div>`;
  const readBook = () => {
    const out = { ...B.book, units: {}, skills: {}, keys: [] };
    $$('[data-g]').forEach(i => { out[i.dataset.g] = num(i.value, B.book[i.dataset.g]); });
    $$('[data-unit]').forEach(r => { const u = r.dataset.unit, base = B.book.units[u] || {}; out.units[u] = { ...base }; $$('[data-k]', r).forEach(i => { out.units[u][i.dataset.k] = i.type === 'number' ? num(i.value, base[i.dataset.k]) : i.value.trim(); }); });
    $$('[data-skill]').forEach(r => { const id = r.dataset.skill, base = B.book.skills[id] || {}, o = { ...base }; $$('[data-k]', r).forEach(i => { o[i.dataset.k] = i.type === 'number' ? num(i.value, 1) : i.value.trim(); }); if (!o.box) delete o.box; out.skills[id] = o; });
    $$('[data-key]').forEach(r => { const p = num($('[data-k=page]', r).value), a = $('[data-k=a]', r).value.trim(); if (p && a) out.keys.push({ page: p, a }); });
    return out;
  };

  /* =====================================================================
     4) الإعدادات (+ التدرج للبكالوريا)
     ===================================================================== */
  const rankRow = r => `<div class="trow" style="--cols:5" data-rank><input type="number" min="0" max="20" step="0.5" data-k="min" value="${num(r.min)}"><input data-k="icon" value="${esc(r.icon || '')}" maxlength="4"><input data-k="title" value="${esc(r.title || '')}"><input data-k="note" value="${esc(r.note || '')}"><button class="sm danger" data-act="rmRank">حذف</button></div>`;
  function settings() {
    const s = B.settings, pg = B.progression;
    frame(`${readOnly()}<section class="panel"><h2>إعدادات الاختبارات</h2>
      <div class="trow h" style="--cols:${IS_BAC ? 4 : 3}"><span>أسئلة التشخيص (5–20)</span>${IS_BAC ? '<span>أسئلة المحاكي (10–40)</span>' : ''}<span>${IS_BAC ? 'مدة المحاكي' : 'مدة السباق'} بالدقائق</span><span>عتبة الإجابة المتسرّعة (ثوانٍ)</span></div>
      <div class="trow" style="--cols:${IS_BAC ? 4 : 3}"><input type="number" id="sN" min="5" max="20" value="${num(s.quizLength, 10)}">${IS_BAC ? `<input type="number" id="sSim" min="10" max="40" value="${num(s.simLength, 20)}">` : ''}<input type="number" id="sSp" min="2" max="90" value="${num(s.speedMinutes, 10)}"><input type="number" id="sFa" min="0.5" max="8" step="0.5" value="${num(s.fastSeconds, 2)}"></div>
      <label class="check"><input type="checkbox" id="sRk" ${s.rankingOpen !== false ? 'checked' : ''}> الترتيب مفتوح</label>
      <label>إعلان أعلى الصفحة الرئيسية (فارغ = مخفي)<input id="sAn" maxlength="200" value="${esc(s.announcement || '')}"></label></section>
      ${IS_BAC && pg ? `<section class="panel"><h2>التدرج السنوي والفصلي</h2>
        <p class="muted">لكل فصل: تاريخا البداية والنهاية (شهر-يوم) والوحدات المبرمجة لكل شعبة بالترتيب. التلميذ يرى وحداته «مدروسة / جارية / قادمة» حسب هذا التدرج، والمحاكي يسأل في المدروسة فقط.</p>
        <label>تاريخ البكالوريا (تقديري)<input type="date" id="pBac" value="${esc(pg.bacDate || '')}" dir="ltr"></label>
        ${pg.terms.map((t, ti) => `<div class="term-ed" data-term="${ti}"><div class="trow" style="--cols:3"><input data-k="name" value="${esc(t.name)}"><input data-k="start" value="${esc(t.start)}" dir="ltr" placeholder="09-07"><input data-k="end" value="${esc(t.end)}" dir="ltr" placeholder="12-10"></div>
          ${Object.entries(STREAMS).map(([sk, sv]) => `<div class="umatrix"><b>${esc(sv.name)}</b>${UNITS.filter(u => (B.book.units[u].st || []).includes(sk)).map(u => `<label class="check"><input type="checkbox" data-st="${sk}" value="${u}" ${(t.units[sk] || []).includes(u) ? 'checked' : ''}> ${esc(B.book.units[u].short)}</label>`).join('')}</div>`).join('')}</div>`).join('')}
      </section>` : ''}
      <section class="panel"><h2>سُلّم الألقاب</h2><p class="muted">العلامة الدنيا (من 20) لكل لقب؛ يجب أن يبدأ أحدها من 0.</p>
        <div class="trow h" style="--cols:5"><span>من العلامة</span><span>الرمز</span><span>اللقب</span><span>عبارة تشجيعية</span><span></span></div>
        <div id="rRows">${B.ranks.map(rankRow).join('')}</div><button class="btn" data-act="addRank" style="margin-top:8px">＋ لقب</button></section>
      ${canEdit() ? '<div class="sticky-save"><button class="btn gold" data-act="saveSettings">💾 حفظ الإعدادات</button><button class="btn ghost danger" data-act="resetSettings">↩ استرجاع الأصل</button></div>' : ''}`);
  }

  /* =====================================================================
     5) الترتيب (إشراف)
     ===================================================================== */
  let bq = Object.keys(QUIZZES)[0], bst = IS_BAC ? 'se' : null, bseq = 0;
  async function board() {
    const my = ++bseq;
    frame(`<section class="panel"><h2>إشراف قائمة الأوائل</h2><p class="muted">أخفِ الأسماء غير اللائقة أو النتائج المشبوهة. الإخفاء قابل للتراجع، والحذف نهائي.</p>
      ${IS_AM && B.settings.rankingOpen === false ? '<p class="note warn">ترتيب القلعة مغلق حالياً من «الإعدادات».</p>' : ''}
      ${IS_BAC ? `<div class="tabs">${Object.entries(STREAMS).map(([k, s]) => `<button class="${k === bst ? 'on' : ''}" data-act="bst" data-s="${k}">${esc(s.name)}</button>`).join('')}</div>` : ''}
      <div class="tabs alt">${Object.entries(QUIZZES).map(([id, t]) => `<button class="${id === bq ? 'on' : ''}" data-act="bq" data-q="${id}">${esc(t)}</button>`).join('')}</div>
      <div id="lbA" class="lbadmin" style="margin-top:12px"><div class="skeleton"></div></div>
      ${canEdit() ? `<div class="row"><button class="btn danger" data-act="resetBoard">🗑 تصفير ترتيب «${esc(QUIZZES[bq])}»${IS_BAC ? ' — ' + esc(STREAMS[bst].name) : ''}</button></div>` : ''}</section>`);
    let rows = [];
    try {
      if (cloud) rows = await w(`/rest/v1/scores?level=eq.${L}${IS_BAC ? `&stream=eq.${bst}` : ''}&quiz=eq.${bq}&select=id,name,wilaya,points,score20,duration_s,verified,hidden,created_at&order=points.desc,duration_s.asc&limit=300`) || [];
      else rows = [];
    } catch (e) { if (my === bseq) $('#lbA').innerHTML = `<p class="err">${esc(msg(e))}</p>`; return; }
    if (my !== bseq || !$('#lbA')) return;
    $('#lbA').innerHTML = !cloud ? '<p class="muted">الإشراف على الترتيب متاح في الوضع السحابي.</p>' : rows.length ? `<div class="trow h"><span>الاسم</span><span>الولاية</span><span>النقاط</span><span>العلامة • المدة</span><span>الحالة</span><span>إجراء</span></div>` + rows.map(r => `<div class="trow ${r.hidden ? 'off' : ''}"><b>${esc(r.name)}${r.verified ? ' ✓' : ''}</b><span>${esc(r.wilaya)}</span><span>${r.points}</span><span>${r.score20}/20 • ${Math.floor(r.duration_s / 60)}:${String(r.duration_s % 60).padStart(2, '0')}</span><span>${r.hidden ? '<span class="badge off">مخفي</span>' : '<span class="badge">ظاهر</span>'}</span>
      <span class="acts"><button data-act="hideScore" data-id="${r.id}" data-h="${r.hidden ? 0 : 1}">${r.hidden ? 'إظهار' : 'إخفاء'}</button><button class="danger" data-act="delScore" data-id="${r.id}">حذف</button></span></div>`).join('') : IS_AM ? '<p class="muted">لا نتائج بعد. ترتيب المتوسط يستقبل النتائج بعد تنفيذ <code dir="ltr">supabase/010_level_4am.sql</code> في Supabase.</p>' : '<p class="muted">لا نتائج في هذا الاختبار.</p>';
  }

  /* =====================================================================
     6) المشرفون
     ===================================================================== */
  let lastInvite = null;
  async function admins() {
    if (!cloud) return frame('<section class="panel"><h2>المشرفون</h2><p class="muted">إدارة المشرفين متاحة بعد ربط قاعدة البيانات.</p></section>');
    frame(`<section class="panel"><h2>فريق الإدارة</h2>
      <p class="muted">كل مشرف يدخل بحسابه الخاص. الأدوار: <b>مالك</b> (${ROLE_HINT.owner}) • <b>محرر محتوى</b> (${ROLE_HINT.editor}) • <b>مشرف ترتيب</b> (${ROLE_HINT.moderator}).</p>
      <div id="adList"><div class="skeleton"></div></div></section>
      ${lastInvite ? inviteCard(lastInvite) : ''}
      ${isOwner() ? `<section class="panel"><h2>دعوة مشرف جديد</h2>
        <p class="muted">أدخل بريده واختر دوره: يظهر لك <b>رمز تفعيل</b> صالح 7 أيام ولمرة واحدة. أرسله إليه، فيفعّل حسابه بنفسه ويختار كلمة مروره من صفحة «تفعيل حساب مشرف جديد». لا حاجة للدخول إلى Supabase.</p>
        <div class="toolbar"><label class="grow">البريد الإلكتروني<input id="iEmail" type="email" dir="ltr" placeholder="name@example.com"></label>
          <label>الدور<select id="iRole">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${k === 'editor' ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
          <button class="btn gold" data-act="invite">إنشاء رمز الدعوة</button></div></section>` : '<p class="note">إدارة الفريق للمالك فقط.</p>'}`);
    try {
      const list = await rpc('admin_list') || [];
      if (!$('#adList')) return;
      $('#adList').innerHTML = `<div class="trow h" style="--cols:5"><span>المشرف</span><span>الدور</span><span>الحالة</span><span>أضافه</span><span>إجراءات</span></div>` + list.map(a => {
        const me = session && a.email === session.email, pending = !a.activated_at;
        return `<div class="trow" style="--cols:5"><span><b>${esc(a.display_name || a.email.split('@')[0])}</b>${me ? ' <span class="badge">أنت</span>' : ''}<br><small class="small-muted" dir="ltr">${esc(a.email)}</small></span>
          <span>${isOwner() && !me ? `<select data-act-change="role" data-email="${esc(a.email)}">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}" ${k === a.role ? 'selected' : ''}>${v}</option>`).join('')}</select>` : esc(ROLES[a.role] || a.role)}</span>
          <span>${pending ? `<span class="badge ed">بانتظار التفعيل</span><br><small class="small-muted">${a.invite_expires ? 'ينتهي ' + when(a.invite_expires) : 'الرمز منتهٍ'}</small>` : `<span class="badge gen">مفعّل</span><br><small class="small-muted">${when(a.activated_at)}</small>`}</span>
          <span><small>${esc(a.added_by || '—')}</small><br><small class="small-muted">${when(a.added_at)}</small></span>
          <span class="acts">${isOwner() && !me ? `<button data-act="reinvite" data-email="${esc(a.email)}" data-role="${a.role}">🔁 ${pending ? 'رمز جديد' : 'إعادة تعيين'}</button><button class="danger" data-act="removeAdmin" data-email="${esc(a.email)}">إزالة</button>` : ''}</span></div>`;
      }).join('');
      $$('[data-act-change=role]').forEach(s => s.addEventListener('change', async e => {
        const el = e.target; await run(() => rpc('admin_set_role', { p_email: el.dataset.email, p_role: el.value }), 'تم تغيير الدور ✔'); admins();
      }));
    } catch (e) { if ($('#adList')) $('#adList').innerHTML = `<p class="err">${esc(msg(e))}</p>`; }
  }
  const inviteCard = v => {
    const link = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}admin.html`;
    const text = `السلام عليكم، دعوتك مشرفاً (${ROLES[v.role]}) في منصة البيان.\n1) افتح: ${link}\n2) اختر «تفعيل حساب مشرف جديد»\n3) بريدك: ${v.email}\n4) رمز التفعيل: ${v.code}\n(الرمز صالح 7 أيام ولمرة واحدة)`;
    return `<section class="panel invite"><h2>رمز التفعيل لـ <span dir="ltr">${esc(v.email)}</span></h2>
      <p class="code" dir="ltr">${esc(v.code)}</p>
      <p class="muted">انسخه الآن: لن يظهر مرة أخرى (يُخزَّن مشفّراً). أرسله عبر قناة خاصة.</p>
      <textarea readonly rows="6" id="invText">${esc(text)}</textarea>
      <div class="row"><button class="btn gold" data-act="copyInvite">📋 نسخ الرسالة</button>${navigator.share ? '<button class="btn" data-act="shareInvite">↗ مشاركة</button>' : ''}<button class="btn ghost" data-act="closeInvite">تم</button></div></section>`;
  };

  /* =====================================================================
     7) السجل
     ===================================================================== */
  /* =====================================================================
     الباك الأبيض الوطني (المواعيد المباشرة) — للبكالوريا
     ===================================================================== */
  const ALG = 3600000;  // الجزائر: UTC+1 دون توقيت صيفي
  const toLocalInput = t => new Date(Date.parse(t) + ALG).toISOString().slice(0, 16);
  const fromLocalInput = v => new Date(Date.parse(v + ':00Z') - ALG).toISOString();
  const evEnd = e => Date.parse(e.starts_at) + e.duration_min * 60000;
  const evState = e => (Date.now() < Date.parse(e.starts_at) ? 'soon' : Date.now() < evEnd(e) ? 'live' : 'ended');
  const EVST = { soon: ['قادم', ''], live: ['● مباشر', 'ed'], ended: ['انتهى', 'gen'] };
  const MOCK = () => window.BayanLiveMock && window.BayanLiveMock.admin;
  const evOps = {
    async list() { return cloud ? (await w(`/rest/v1/events?level=eq.${L}&select=*&order=starts_at.desc`)) || [] : MOCK().events(); },
    async counts() { try { const r = cloud ? await B.rest('/rest/v1/rpc/event_list', { method: 'POST', body: { p_level: LEVEL } }) : await window.BayanLiveMock.call('event_list', { p_level: LEVEL }); return Object.fromEntries((r.events || []).map(e => [e.id, e])); } catch { return {}; } },
    async save(ev, isNew) { if (cloud) await w(`/rest/v1/events${isNew ? '' : '?id=eq.' + encodeURIComponent(ev.id)}`, { method: isNew ? 'POST' : 'PATCH', prefer: 'return=minimal', body: ev }); else MOCK().saveEvent(ev); },
    async drop(id) { if (cloud) await w(`/rest/v1/events?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }); else MOCK().dropEvent(id); },
    async entries(id) { return cloud ? (await w(`/rest/v1/event_entries?event_id=eq.${encodeURIComponent(id)}&select=id,name,wilaya,school,stream,score20,correct,n,duration_s,registered_at,joined_at,finished_at,hidden&order=score20.desc.nullslast,duration_s.asc&limit=5000`)) || [] : MOCK().entries(id); },
    async hide(id, h) { if (cloud) await w(`/rest/v1/event_entries?id=eq.${num(id)}`, { method: 'PATCH', prefer: 'return=minimal', body: { hidden: h } }); else MOCK().patchEntries(x => x.id === num(id), { hidden: h }); },
    async dropEntry(id) { if (cloud) await w(`/rest/v1/event_entries?id=eq.${num(id)}`, { method: 'DELETE' }); else MOCK().dropEntry(num(id)); },
    async mergeSchool(wil, from, to) { if (cloud) await w(`/rest/v1/event_entries?wilaya=eq.${encodeURIComponent(wil)}&school=eq.${encodeURIComponent(from)}`, { method: 'PATCH', prefer: 'return=minimal', body: { school: to } }); else MOCK().patchEntries(x => x.wilaya === wil && x.school === from, { school: to }); },
  };
  const needMock = () => (cloud || window.BayanLiveMock ? Promise.resolve() : new Promise(r => { const s = document.createElement('script'); s.src = 'js/live-mock.js'; s.onload = r; s.onerror = r; document.head.appendChild(s); }));
  const evErr = e => (/relation .*events|event_entries|Could not find|schema cache|404/.test(String(e && e.message)) ? 'هذه الميزة تتطلب تنفيذ ملف الترحيل supabase/004_live_events.sql في Supabase.' : msg(e));

  /* الوحدات المدروسة عند تاريخ معيّن (حسب التدرج) */
  const studiedAt = (st, date) => {
    const prog = B.progression || { terms: [] }, ys = date.getMonth() >= 7 ? date.getFullYear() : date.getFullYear() - 1;
    const md = s => { const [m, d] = String(s).split('-').map(Number); return new Date(m >= 8 ? ys : ys + 1, m - 1, d); };
    const out = [];
    prog.terms.forEach(t => { const us = (t.units[st] || []).filter(u => ((B.book.units[u] || {}).st || []).includes(st)), a = md(t.start), len = (md(t.end) - a) / Math.max(1, us.length); us.forEach((u, i) => { if (+a + i * len <= +date) out.push(u); }); });
    return out;
  };
  const poolSize = (units, st) => window.BayanPaper ? B.activeBank().filter(q => units.includes(BayanPaper.unitOfSkill(q.skill)) && (q.st || (B.book.skills[q.skill] || {}).st || (B.book.units[BayanPaper.unitOfSkill(q.skill)] || {}).st || []).includes(st)).length : 0;

  let EVL = [], evSeq = 0;
  async function events() {
    const my = ++evSeq;
    frame(`<section class="panel"><h2>الباك الأبيض الوطني</h2>
      <p class="muted">موعد واحد لكل الجزائر: الورقة تُفتح وتُغلق للجميع بساعة الخادم، والترتيب ودوري الثانويات وتقارير الأساتذة تظهر لحظة الإغلاق. الصفحة العامة: <a href="live.html" target="_blank">live.html</a></p>
      <div id="evList"><div class="skeleton"></div></div></section>`, canEdit() ? '<button class="btn gold" data-act="evNew">＋ موعد جديد</button>' : '');
    try {
      await needMock();
      const [list, cnt] = await Promise.all([evOps.list(), evOps.counts()]);
      if (my !== evSeq) return; EVL = list;
      $('#evList').innerHTML = list.length ? `<div class="trow h" style="--cols:6"><span>الموعد</span><span>التوقيت (الجزائر)</span><span>الورقة</span><span>الحالة</span><span>المشاركة</span><span>إجراء</span></div>` + list.map(e => {
        const s = evState(e), c = cnt[e.id] || {};
        return `<div class="trow" style="--cols:6"><span><b>${esc(e.title)}</b><br><code>${esc(e.id)}</code></span><span>${esc(when(e.starts_at))}</span><span>${e.n_questions} سؤالاً • ${e.duration_min} د</span>
          <span>${e.published ? `<span class="badge ${EVST[s][1]}">${EVST[s][0]}</span>` : '<span class="badge off">مسودة (غير منشور)</span>'}</span>
          <span>${e.published ? `${c.registered || 0} مسجّل • ${c.finished || 0} سلّم • ${c.schools || 0} ثانوية` : '—'}</span>
          <span class="acts">${canEdit() ? `<button data-act="evEdit" data-id="${esc(e.id)}">تعديل</button><button data-act="evPub" data-id="${esc(e.id)}" data-p="${e.published ? 0 : 1}">${e.published ? 'إلغاء النشر' : 'نشر'}</button>` : ''}<button data-act="evEntries" data-id="${esc(e.id)}">المشاركون</button>${canEdit() ? `<button class="danger" data-act="evDel" data-id="${esc(e.id)}">حذف</button>` : ''}</span></div>`;
      }).join('') : '<p class="muted">لا مواعيد بعد. أنشئ أول «باك أبيض» وانشره قبل أسبوعين على الأقل ليتسنى للتلاميذ التسجيل ودعوة زملائهم.</p>';
    } catch (e) { if (my === evSeq) $('#evList').innerHTML = `<p class="err">${esc(evErr(e))}</p>`; }
  }

  function eventForm(ev) {
    const isNew = !ev;
    const nextFri = (() => { const d = new Date(Date.now() + ALG); d.setUTCDate(d.getUTCDate() + ((5 - d.getUTCDay() + 7) % 7 || 7) + 14); d.setUTCHours(20, 0, 0, 0); return new Date(+d - ALG).toISOString(); })();
    const e = ev || { id: '', title: 'الباك الأبيض الوطني — ' + new Date(nextFri).toLocaleDateString('ar-DZ', { month: 'long', timeZone: 'Africa/Algiers' }), note: '', starts_at: nextFri, duration_min: 60, n_questions: 20, units: {}, published: false };
    if (isNew) { const d = new Date(Date.parse(e.starts_at) + ALG); e.id = `bac-${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`; Object.keys(STREAMS).forEach(s => { e.units[s] = studiedAt(s, new Date(e.starts_at)); }); }
    const unitBoxes = s => UNITS.filter(u => ((B.book.units[u] || {}).st || []).includes(s)).map(u => `<label class="check"><input type="checkbox" data-eu="${s}" value="${u}" ${((e.units || {})[s] || []).includes(u) ? 'checked' : ''}> ${esc(B.book.units[u].short)}</label>`).join('');
    frame(`<section class="panel"><h2>${isNew ? 'موعد جديد' : 'تعديل الموعد'} <small>${isNew ? '' : `<code>${esc(e.id)}</code>`}</small></h2>
      ${!isNew && evState(e) !== 'soon' && e.published ? '<p class="note warn">⚠ الموعد بدأ أو انتهى: تغيير الوحدات أو عدد الأسئلة الآن يغيّر الورقة لمن يدخل بعد التعديل. لا تفعل ذلك إلا لسبب قاهر.</p>' : ''}
      <div class="grid2">
        <label>العنوان<input id="evT" maxlength="80" value="${esc(e.title)}"></label>
        <label>المعرّف في الرابط <small class="small-muted">(حروف إنجليزية صغيرة وأرقام و -)</small><input id="evId" dir="ltr" maxlength="40" value="${esc(e.id)}" ${isNew ? '' : 'disabled'}></label>
        <label>البداية (بتوقيت الجزائر)<input id="evS" type="datetime-local" value="${toLocalInput(e.starts_at)}"></label>
        <label>المدة (دقيقة)<input id="evD" type="number" min="10" max="240" value="${e.duration_min}"></label>
        <label>عدد الأسئلة<input id="evN" type="number" min="5" max="40" value="${e.n_questions}"></label>
        <label class="check" style="align-self:end"><input type="checkbox" id="evP" ${e.published ? 'checked' : ''}> منشور (يظهر للتلاميذ ويقبل التسجيل)</label>
      </div>
      <label>ملاحظة للتلاميذ <small class="small-muted">(اختيارية)</small><textarea id="evNote" maxlength="400" rows="2">${esc(e.note || '')}</textarea></label>
      <h3>الوحدات المعنية حسب الشعبة <button class="sm" data-act="evAuto">↻ حسب التدرج في تاريخ الموعد</button></h3>
      ${Object.entries(STREAMS).map(([s, x]) => `<div class="evst"><b>${esc(x.name)}</b> <small class="small-muted" id="evPool-${s}"></small><div class="checks">${unitBoxes(s)}</div></div>`).join('')}
      ${!isNew ? `<h3>معاينة الورقة <small class="small-muted">(الترتيب المرجعي؛ كل تلميذ يرى ترتيباً مختلفاً)</small></h3><div class="tabs">${Object.entries(STREAMS).map(([s, x]) => `<button data-act="evPrev" data-s="${s}">${esc(x.name)}</button>`).join('')}</div><div id="evPaper"></div>` : '<p class="small-muted">احفظ الموعد لمعاينة ورقته.</p>'}
      <div class="sticky-save"><button class="btn gold" data-act="evSave" data-new="${isNew ? 1 : 0}" data-id="${esc(e.id)}">💾 حفظ الموعد</button><button class="btn ghost" data-act="tab" data-t="events">إلغاء</button></div>
    </section>`);
    EVF = e;
    const upd = () => { if (!$('#evN')) return; Object.keys(STREAMS).forEach(s => { const us = $$(`[data-eu=${s}]`).filter(c => c.checked).map(c => c.value), n = poolSize(us, s), want = num($('#evN').value, 20), el = $('#evPool-' + s); if (el) { el.textContent = `— ${n} سؤالاً متاحاً${n < want ? ' ⚠ أقل من عدد الأسئلة المطلوب' : ''}`; el.style.color = n < want ? 'var(--bad-ink)' : ''; } }); };
    view.addEventListener('change', upd); $('#evN').addEventListener('input', upd); upd();
  }
  let EVF = null;
  const readEvent = () => {
    const units = Object.fromEntries(Object.keys(STREAMS).map(s => [s, $$(`[data-eu=${s}]`).filter(c => c.checked).map(c => c.value)]));
    return { id: $('#evId').value.trim().toLowerCase(), level: LEVEL, title: $('#evT').value.trim(), note: $('#evNote').value.trim() || null, starts_at: fromLocalInput($('#evS').value),
      duration_min: Math.round(num($('#evD').value, 60)), n_questions: Math.round(num($('#evN').value, 20)), units, published: $('#evP').checked };
  };

  async function eventEntries(id) {
    const e = EVL.find(x => x.id === id) || { id, title: id };
    frame(`<section class="panel"><h2>المشاركون — ${esc(e.title)}</h2><p class="muted">أخفِ الأسماء غير اللائقة أو الأوراق المشبوهة (الإخفاء يُخرجها من الترتيب والتقارير ويمكن التراجع عنه).</p>
      <div id="enOut"><div class="skeleton"></div></div></section>
      <section class="panel"><h2>توحيد أسماء الثانويات</h2><p class="muted">التلاميذ يكتبون أسماء ثانوياتهم بأنفسهم؛ وحّد الأسماء المختلفة للثانوية نفسها حتى تجتمع نقاطها (يُطبَّق على كل المواعيد).</p>
        <div id="schOut"></div></section>`, '<button class="btn ghost" data-act="tab" data-t="events">← المواعيد</button>');
    let rows;
    try { rows = await evOps.entries(id); } catch (err) { $('#enOut').innerHTML = `<p class="err">${esc(evErr(err))}</p>`; return; }
    const fin = rows.filter(r => r.finished_at), sch = {};
    rows.forEach(r => { const k = r.wilaya + '|' + r.school; (sch[k] = sch[k] || { wilaya: r.wilaya, school: r.school, n: 0 }).n++; });
    $('#enOut').innerHTML = `<div class="kpis"><div class="kpi"><b>${rows.length}</b><small>مسجّلاً</small></div><div class="kpi"><b>${rows.filter(r => r.joined_at).length}</b><small>دخلوا</small></div><div class="kpi"><b>${fin.length}</b><small>سلّموا</small></div><div class="kpi"><b>${fin.length ? (fin.reduce((a, r) => a + +r.score20, 0) / fin.length).toFixed(2) : '—'}</b><small>المعدل /20</small></div></div>
      ${rows.length ? `<div class="trow h" style="--cols:6;margin-top:12px"><span>الاسم</span><span>الثانوية • الولاية</span><span>الشعبة</span><span>العلامة • المدة</span><span>الحالة</span><span>إجراء</span></div>` + rows.slice(0, 600).map(r => `<div class="trow ${r.hidden ? 'off' : ''}" style="--cols:6"><b>${esc(r.name)}</b><span>${esc(r.school)} • ${esc(r.wilaya)}</span><span>${esc((STREAMS[r.stream] || {}).name || '—')}</span>
        <span>${r.finished_at ? `${r.score20}/20 • ${Math.floor(r.duration_s / 60)}:${String(r.duration_s % 60).padStart(2, '0')}` : (r.joined_at ? 'لم يسلّم' : 'مسجّل فقط')}</span><span>${r.hidden ? '<span class="badge off">مخفي</span>' : '<span class="badge">ظاهر</span>'}</span>
        <span class="acts"><button data-act="enHide" data-id="${r.id}" data-h="${r.hidden ? 0 : 1}" data-ev="${esc(id)}">${r.hidden ? 'إظهار' : 'إخفاء'}</button>${canEdit() ? `<button class="danger" data-act="enDel" data-id="${r.id}" data-ev="${esc(id)}">حذف</button>` : ''}</span></div>`).join('') : '<p class="muted">لا مشاركين بعد.</p>'}`;
    const list = Object.values(sch).sort((a, b) => a.wilaya.localeCompare(b.wilaya, 'ar') || b.n - a.n);
    $('#schOut').innerHTML = list.length ? `<div class="trow h" style="--cols:4"><span>الولاية</span><span>الاسم كما كُتب</span><span>المشاركون</span><span>توحيد مع…</span></div>` + list.map(s => `<div class="trow" style="--cols:4"><span>${esc(s.wilaya)}</span><b>${esc(s.school)}</b><span>${s.n}</span>
      <span class="acts"><select data-merge="${esc(s.wilaya)}" data-from="${esc(s.school)}"><option value="">—</option>${list.filter(o => o.wilaya === s.wilaya && o.school !== s.school).map(o => `<option value="${esc(o.school)}">${esc(o.school)}</option>`).join('')}<option value="*">اسم آخر…</option></select><button data-act="enMerge" data-ev="${esc(id)}">توحيد</button></span></div>`).join('') : '<p class="muted">—</p>';
  }

  const ACTION = { 'questions:insert': 'إضافة/تعديل سؤال', 'questions:update': 'تعديل سؤال', 'questions:delete': 'استرجاع/حذف سؤال', 'settings:insert': 'حفظ إعدادات', 'settings:update': 'حفظ إعدادات', 'settings:delete': 'استرجاع إعدادات', 'admins:insert': 'دعوة مشرف', 'admins:update': 'تعديل مشرف', 'admins:delete': 'إزالة مشرف', 'scores:update': 'إخفاء/إظهار نتيجة', 'scores:delete': 'حذف نتيجة' };
  async function log() {
    if (!cloud) return frame('<section class="panel"><h2>السجل</h2><p class="muted">سجل النشاط متاح بعد ربط قاعدة البيانات.</p></section>');
    frame('<section class="panel"><h2>سجل نشاط المشرفين</h2><p class="muted">آخر 150 عملية: من فعل ماذا ومتى.</p><div id="lg"><div class="skeleton"></div></div></section>');
    try {
      const rows = await w('/rest/v1/admin_log?select=at,actor,action,target,details&order=at.desc&limit=150') || [];
      $('#lg').innerHTML = rows.length ? `<table class="stats"><thead><tr><th>الوقت</th><th>المشرف</th><th>العملية</th><th>العنصر</th></tr></thead><tbody>${rows.map(r => `<tr><td class="n">${esc(when(r.at))}</td><td dir="ltr">${esc(r.actor || '')}</td><td>${esc(ACTION[r.action] || r.action)}</td><td dir="ltr"><code>${esc(r.target || '')}</code>${r.details && r.details.level ? ` <small>${esc(r.details.level)}</small>` : ''}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">لا نشاط بعد.</p>';
    } catch (e) { $('#lg').innerHTML = `<p class="err">${esc(msg(e))}</p>`; }
  }

  /* =====================================================================
     8) النسخ الاحتياطي
     ===================================================================== */
  function backup() {
    frame(`${readOnly()}<section class="panel"><h2>التصدير (${esc(B.LEVELS[LEVEL].short)})</h2>
        <div class="row"><button class="btn gold" data-act="expContent">تصدير تعديلاتي</button><button class="btn" data-act="expBank">تصدير البنك كاملاً</button></div></section>
      ${canEdit() ? `<section class="panel"><h2>الاستيراد</h2><label>ملف JSON<input type="file" id="impF" accept="application/json,.json"></label>
        <p class="small-muted">ملف محتوى صدّرته من هنا (يُدمج)، أو قائمة أسئلة جديدة:</p>
        <pre dir="ltr" class="small-muted" style="white-space:pre-wrap">[{ "skill": "${esc(Object.keys(B.book.skills)[3])}",${IS_BAC ? ' "d": 2, "st": ["m","tm"],' : ''} "q": "…$…$", "o": ["الصحيح", ["خطأ 1", "الفخ"], ["خطأ 2", null], ["خطأ 3", null]]${IS_BAC ? ', "ex": "الحل المفصّل…"' : ''} }]</pre><div id="impR"></div></section>
      <section class="panel"><h2>منطقة الخطر</h2><p class="muted">إلغاء كل تعديلات هذا المستوى والرجوع إلى المحتوى الأصلي. لا يمس الترتيب.</p><button class="btn danger" data-act="resetAll">↩ إلغاء كل التعديلات</button></section>` : ''}`);
    if ($('#impF')) $('#impF').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; let data; try { data = JSON.parse(await f.text()); } catch { $('#impR').innerHTML = '<p class="err">الملف ليس JSON صالحاً.</p>'; return; } await importData(data); e.target.value = ''; });
  }
  async function importData(data) {
    const out = $('#impR'), errs = [], rows = [];
    if (Array.isArray(data)) {
      data.forEach((x, i) => {
        const id = x.id && !B.coreIds.has(x.id) ? String(x.id) : `c-${Date.now().toString(36)}-${i}`;
        const o = Array.isArray(x.o) ? [String(x.o[0] || ''), ...[1, 2, 3].map(k => Array.isArray(x.o[k]) ? [String(x.o[k][0] || ''), x.o[k][1] ? String(x.o[k][1]) : null] : [String(x.o[k] || ''), null])] : ['', ['', null], ['', null], ['', null]];
        const dd = { q: String(x.q || ''), o }; if (x.ex) dd.ex = String(x.ex); if (x.d) dd.d = num(x.d, 1); if (Array.isArray(x.st)) dd.st = x.st;
        const row = { skill: x.skill, enabled: x.enabled !== false, data: dd };
        const e = validate(row, id); if (e.length) errs.push(`السؤال ${i + 1}: ${e.join(' • ')}`); else rows.push({ id, ...row });
      });
      if (!rows.length) { out.innerHTML = `<div class="errs"><ul>${errs.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>`; return; }
      if (!confirm(`سيُضاف ${rows.length} سؤالاً${errs.length ? ` (ويُتجاهَل ${errs.length})` : ''}. متابعة؟`)) return;
      if (await run(() => ops.putQuestions(rows), `أُضيف ${rows.length} سؤالاً ✔`)) out.innerHTML = errs.length ? `<div class="errs"><b>لم تُستورد:</b><ul>${errs.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : '<p class="note ok">تم الاستيراد.</p>';
      return;
    }
    if (data && typeof data === 'object' && (data.questions || data.book || data.settings || data.ranks || data.progression)) {
      const qs = Object.entries(data.questions || {}).map(([id, r]) => ({ id, skill: r.skill, data: r.data || null, enabled: r.enabled !== false }));
      if (!confirm(`دمج ملف المحتوى: ${qs.length} تعديل على الأسئلة. متابعة؟`)) return;
      await run(async () => { for (const k of ['book', 'settings', 'ranks', 'progression']) if (data[k]) await ops.putSetting(k, data[k]); await ops.putQuestions(qs); }, 'تم الدمج ✔');
      return;
    }
    out.innerHTML = '<p class="err">صيغة الملف غير معروفة.</p>';
  }

  /* =====================================================================
     الأحداث
     ===================================================================== */
  const byId = id => B.bank.find(q => q.id === id);
  const ACT = {
    tab: el => { document.body.classList.remove('side-open'); show(el.dataset.t); },
    collapse: () => { const on = document.documentElement.classList.toggle('side-collapsed'); try { localStorage.setItem('bayan.admin.collapsed', on ? '1' : '0'); } catch { /* */ } },
    openSide: () => document.body.classList.add('side-open'),
    closeSide: () => document.body.classList.remove('side-open'),
    loginMode: el => login('', el.dataset.m),
    logout: () => { keep(null); role = null; login(); },
    page: el => { F.page = num(el.dataset.p); bank(); window.scrollTo(0, 0); },
    newQ: () => { tab = 'bank'; editor(null, true); },
    editQ: el => { const q = byId(el.dataset.id); if (!q) return toast('السؤال غير موجود في هذا المستوى.', true); if (q.gen) { F.q = q.id; return show('bank'); } tab = 'bank'; editor(q, false); },
    dupQ: el => { const q = byId(el.dataset.id); if (q) { tab = 'bank'; editor({ ...q, enabled: true }, true); } },
    genCopy: el => { const q = byId(el.dataset.id); if (!q) return; const d = q.gen(rng(Math.floor(Math.random() * 1e9))); tab = 'bank'; editor({ skill: q.skill, q: d.q, o: d.o, enabled: true }, true); toast('نسخة جديدة من السؤال المولَّد: راجعها ثم احفظها.'); },
    saveQ: async el => { const row = readForm(), id = el.dataset.id, errs = validate(row, id); if (errs.length) { preview(); return toast('صحّح الأخطاء المشار إليها قبل الحفظ.', true); } el.disabled = true; if (await run(() => ops.putQuestion(id, row), 'حُفظ السؤال ✔')) { if (QE) QE.clearDraft(); show('bank'); } else el.disabled = false; },
    toggleQ: async el => {
      const q = byId(el.dataset.id); if (!q) return; const cur = (B.content.questions || {})[q.id] || {};
      const row = { skill: cur.skill || q.skill, data: cur.data || null, enabled: q.enabled === false };
      if (!q.gen && !q.custom && !cur.data && row.enabled) { await run(() => ops.dropQuestion(q.id), 'فُعِّل السؤال ✔'); return bank(); }
      await run(() => ops.putQuestion(q.id, row), row.enabled ? 'فُعِّل السؤال ✔' : 'عُطِّل السؤال'); bank();
    },
    revertQ: async el => { if (!confirm('استرجاع النص الأصلي لهذا السؤال؟')) return; await run(() => ops.dropQuestion(el.dataset.id), 'استُرجع الأصل ✔'); bank(); },
    delQ: async el => { if (!confirm('حذف هذا السؤال نهائياً؟')) return; await run(() => ops.dropQuestion(el.dataset.id), 'حُذف السؤال'); bank(); },
    addSkill: () => {
      const u = $('#nsU').value, s = $('#nsId').value.trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9-]{0,20}$/.test(s)) return toast('المعرّف: أرقام أو حروف إنجليزية صغيرة.', true);
      const id = IS_BAC ? `b${u.slice(1)}.${s}` : `${u}.${s}`; if ($(`[data-skill="${id}"]`) || B.book.skills[id]) return toast('المهارة موجودة.', true);
      $('#skRows').insertAdjacentHTML('beforeend', `<div class="trow" style="--cols:4" data-skill="${esc(id)}"><code dir="ltr">${esc(id)}</code><input data-k="name" placeholder="اسم المهارة"><input type="number" min="1" data-k="page" value="${num((B.book.units[u] || {}).lesson, 1)}"><input data-k="box"></div>`);
      $('#nsId').value = ''; $(`[data-skill="${id}"] [data-k=name]`).focus();
    },
    addKey: () => $('#kRows').insertAdjacentHTML('beforeend', keyRow({})),
    rmKey: el => el.closest('[data-key]').remove(),
    saveBook: async () => {
      const bk = readBook();
      if (Object.values(bk.skills).some(s => !s.name)) return toast('لكل مهارة اسم.', true);
      if (bk.keys.length < 4 || new Set(bk.keys.map(k => k.a)).size < 4) return toast('يلزم 4 أسئلة مفتاح بأجوبة مختلفة على الأقل.', true);
      await run(() => ops.putSetting('book', bk), 'حُفظت خريطة الكتاب ✔'); book();
    },
    resetBook: async () => { if (!confirm('استرجاع الخريطة الأصلية؟')) return; await run(() => ops.dropSetting('book'), 'استُرجعت الخريطة الأصلية'); book(); },
    addRank: () => $('#rRows').insertAdjacentHTML('beforeend', rankRow({ min: 0, icon: '⭐', title: '', note: '' })),
    rmRank: el => el.closest('[data-rank]').remove(),
    saveSettings: async () => {
      const st = { ...B.settings, quizLength: Math.round(Math.min(20, Math.max(5, num($('#sN').value, 10)))), speedMinutes: Math.round(Math.min(90, Math.max(2, num($('#sSp').value, 10)))), fastSeconds: Math.min(8, Math.max(0.5, num($('#sFa').value, 2))), rankingOpen: $('#sRk').checked, announcement: $('#sAn').value.trim().slice(0, 200) };
      if ($('#sSim')) st.simLength = Math.round(Math.min(40, Math.max(10, num($('#sSim').value, 20))));
      const ranks = $$('[data-rank]').map(r => ({ min: Math.min(20, Math.max(0, num($('[data-k=min]', r).value))), icon: $('[data-k=icon]', r).value.trim(), title: $('[data-k=title]', r).value.trim(), note: $('[data-k=note]', r).value.trim() })).filter(r => r.title);
      if (!ranks.some(r => r.min === 0)) return toast('يجب أن يبدأ أحد الألقاب من العلامة 0.', true);
      let prog = null;
      if (IS_BAC && $('#pBac')) {
        prog = { bacDate: $('#pBac').value, terms: $$('[data-term]').map(t => ({ name: $('[data-k=name]', t).value.trim(), start: $('[data-k=start]', t).value.trim(), end: $('[data-k=end]', t).value.trim(), units: Object.fromEntries(Object.keys(STREAMS).map(s => [s, $$(`[data-st=${s}]`, t).filter(c => c.checked).map(c => c.value)])) })) };
        if (prog.terms.some(t => !/^\d{2}-\d{2}$/.test(t.start) || !/^\d{2}-\d{2}$/.test(t.end))) return toast('صيغة التواريخ: شهر-يوم مثل 09-07.', true);
      }
      await run(async () => { await ops.putSetting('settings', st); await ops.putSetting('ranks', ranks); if (prog) await ops.putSetting('progression', prog); }, 'حُفظت الإعدادات ✔'); settings();
    },
    resetSettings: async () => { if (!confirm('استرجاع الإعدادات والألقاب والتدرج الأصلية؟')) return; await run(async () => { await ops.dropSetting('settings'); await ops.dropSetting('ranks'); if (IS_BAC) await ops.dropSetting('progression'); }, 'استُرجع الأصل'); settings(); },
    bq: el => { bq = el.dataset.q; board(); },
    bst: el => { bst = el.dataset.s; board(); },
    evNew: () => eventForm(null),
    evEdit: el => eventForm(EVL.find(e => e.id === el.dataset.id)),
    evAuto: () => { const v = $('#evS').value; if (!v) return; const d = new Date(fromLocalInput(v)); Object.keys(STREAMS).forEach(s => { const us = studiedAt(s, d); $$(`[data-eu=${s}]`).forEach(c => { c.checked = us.includes(c.value); }); }); view.dispatchEvent(new Event('change', { bubbles: true })); toast('حُدّدت الوحدات المدروسة في تاريخ الموعد حسب التدرج.'); },
    evPrev: el => {
      const s = el.dataset.s; $$('[data-act=evPrev]').forEach(b => b.classList.toggle('on', b === el));
      const e = readEvent(), items = window.BayanPaper ? BayanPaper.build(B, { seed: EVF.seed, units: e.units[s] || [], n: e.n_questions, stream: s, personal: false }) : [];
      $('#evPaper').innerHTML = items.length ? `<ol class="evpaper">${items.map(it => `<li><span class="badge d${it.d}">${['', 'سهل', 'متوسط', 'متقدّم'][it.d]}</span> ${tex(it.q)} <small class="small-muted">— ${esc((B.book.skills[it.skill] || {}).name || it.skill)}</small></li>`).join('')}</ol>` : '<p class="err">لا أسئلة لهذه الشعبة بالوحدات المختارة.</p>';
    },
    evSave: async el => {
      const isNew = el.dataset.new === '1', e = readEvent(); if (!isNew) e.id = el.dataset.id;
      const bad = !/^[a-z0-9][a-z0-9-]{2,39}$/.test(e.id) ? 'المعرّف: 3–40 حرفاً إنجليزياً صغيراً أو رقماً أو -.' : (e.title.length < 3 ? 'اكتب عنواناً.' : (isNaN(Date.parse(e.starts_at)) ? 'حدّد تاريخ البداية وساعتها.' : (e.duration_min < 10 || e.duration_min > 240 ? 'المدة بين 10 و240 دقيقة.' : (e.n_questions < 5 || e.n_questions > 40 ? 'عدد الأسئلة بين 5 و40.' : (Object.values(e.units).some(u => !u.length) ? 'اختر وحدة واحدة على الأقل لكل شعبة.' : (isNew && EVL.some(x => x.id === e.id) ? 'المعرّف مستعمل في موعد آخر.' : ''))))));
      if (bad) return toast(bad, true);
      const short = Object.keys(STREAMS).filter(s => poolSize(e.units[s], s) < e.n_questions);
      if (short.length && !confirm(`الأسئلة المتاحة أقل من ${e.n_questions} في: ${short.map(s => STREAMS[s].name).join('، ')}. ستكون الورقة أقصر لهذه الشعب. متابعة؟`)) return;
      if (e.published && isNew && Date.parse(e.starts_at) < Date.now() + 86400000 && !confirm('الموعد بعد أقل من يوم: لن يجد التلاميذ وقتاً للتسجيل ودعوة زملائهم. متابعة؟')) return;
      el.disabled = true;
      if (await run(() => evOps.save(e, isNew), e.published ? 'حُفظ الموعد ونُشر ✔' : 'حُفظ الموعد كمسودة ✔')) show('events'); else el.disabled = false;
    },
    evPub: async el => { const p = el.dataset.p === '1'; if (!confirm(p ? 'نشر الموعد؟ سيظهر لكل التلاميذ ويقبل التسجيل.' : 'إلغاء النشر؟ يختفي الموعد عن التلاميذ (تبقى المشاركات محفوظة).')) return; await run(() => evOps.save({ id: el.dataset.id, published: p }, false), p ? 'نُشر الموعد ✔' : 'أُلغي النشر'); events(); },
    evDel: async el => { if (prompt('سيُحذف الموعد وكل مشاركاته نهائياً. للتأكيد اكتب: حذف') !== 'حذف') return; await run(() => evOps.drop(el.dataset.id), 'حُذف الموعد'); events(); },
    evEntries: el => eventEntries(el.dataset.id),
    enHide: async el => { const h = el.dataset.h === '1'; await run(() => evOps.hide(el.dataset.id, h), h ? 'أُخفيت المشاركة' : 'أُظهرت المشاركة'); eventEntries(el.dataset.ev); },
    enDel: async el => { if (!confirm('حذف هذه المشاركة نهائياً؟')) return; await run(() => evOps.dropEntry(el.dataset.id), 'حُذفت المشاركة'); eventEntries(el.dataset.ev); },
    enMerge: async el => {
      const sel = el.parentElement.querySelector('select'); let to = sel.value;
      if (!to) return toast('اختر الاسم الصحيح من القائمة.', true);
      if (to === '*') { to = (prompt('الاسم الموحَّد للثانوية:', sel.dataset.from) || '').trim().replace(/\s+/g, ' '); if (to.length < 3 || to === sel.dataset.from) return; }
      if (!confirm(`توحيد «${sel.dataset.from}» ← «${to}» في ولاية ${sel.dataset.merge} (كل المواعيد)؟`)) return;
      await run(() => evOps.mergeSchool(sel.dataset.merge, sel.dataset.from, to), 'وُحّد اسم الثانوية ✔'); eventEntries(el.dataset.ev);
    },
    hideScore: async el => { const h = el.dataset.h === '1'; await run(() => w(`/rest/v1/scores?id=eq.${num(el.dataset.id)}`, { method: 'PATCH', prefer: 'return=minimal', body: { hidden: h } }), h ? 'أُخفيت النتيجة' : 'أُظهرت النتيجة'); board(); },
    delScore: async el => { if (!confirm('حذف هذه النتيجة نهائياً؟')) return; await run(() => w(`/rest/v1/scores?id=eq.${num(el.dataset.id)}`, { method: 'DELETE' }), 'حُذفت النتيجة'); board(); },
    resetBoard: async () => { if (prompt(`لتصفير ترتيب «${QUIZZES[bq]}» نهائياً اكتب: تصفير`) !== 'تصفير') return; await run(() => w(`/rest/v1/scores?level=eq.${L}${IS_BAC ? `&stream=eq.${bst}` : ''}&quiz=eq.${bq}`, { method: 'DELETE' }), 'صُفِّر الترتيب'); board(); },
    invite: async () => {
      const email = $('#iEmail').value.trim().toLowerCase(), r = $('#iRole').value;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast('البريد الإلكتروني غير صالح.', true);
      try { const code = await rpc('admin_invite', { p_email: email, p_role: r }); lastInvite = { email, role: r, code }; admins(); } catch (e) { toast(msg(e), true); }
    },
    reinvite: async el => {
      if (!confirm(`إصدار رمز تفعيل جديد لـ ${el.dataset.email}؟ إن كان حسابه مفعّلاً فستُلغى كلمة مروره الحالية حتى يعيد التفعيل.`)) return;
      try { const code = await rpc('admin_invite', { p_email: el.dataset.email, p_role: el.dataset.role }); lastInvite = { email: el.dataset.email, role: el.dataset.role, code }; admins(); } catch (e) { toast(msg(e), true); }
    },
    removeAdmin: async el => { if (!confirm(`إزالة ${el.dataset.email} من فريق الإدارة وحذف حسابه؟`)) return; await run(() => rpc('admin_remove', { p_email: el.dataset.email }), 'أُزيل المشرف'); admins(); },
    copyInvite: async () => { try { await navigator.clipboard.writeText($('#invText').value); toast('نُسخت الرسالة ✔'); } catch { $('#invText').select(); toast('حدّد النص وانسخه يدوياً.'); } },
    shareInvite: async () => { try { await navigator.share({ title: 'دعوة إلى إدارة منصة البيان', text: $('#invText').value }); } catch { /* */ } },
    closeInvite: () => { lastInvite = null; admins(); },
    expContent: () => download(`bayan-${LEVEL}-content-${stamp()}.json`, cloud ? B.content : B.localContent()),
    expBank: () => download(`bayan-${LEVEL}-bank-${stamp()}.json`, B.bank.map(q => q.gen ? { id: q.id, skill: q.skill, generated: true, enabled: q.enabled !== false } : { id: q.id, skill: q.skill, d: q.d, st: q.st, q: q.q, o: q.o, ex: q.ex, enabled: q.enabled !== false })),
    resetAll: async () => { if (prompt('سيُلغى كل تعديل على هذا المستوى. للتأكيد اكتب: إلغاء') !== 'إلغاء') return; await run(() => ops.resetAll(), 'عاد المستوى إلى محتواه الأصلي'); backup(); },
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el); } });

  // سياق مشترك لأقسام «فضاء الأساتذة» (js/admin-lib.js)
  window.BayanAdminCtx = { frame, toast, cloud, token, w, run, canEdit, when, show: t => show(t), ops, readOnly, countRows: p => countRows(p), download, stamp, msg };

  /* ---------------- الإقلاع ---------------- */
  async function boot() {
    if (!cloud) { role = 'owner'; return show(); }
    role = await rpc('admin_role');
    if (!role) { keep(null); return login('هذا الحساب ليس ضمن فريق الإدارة (أو لم يُفعَّل بعد).'); }
    await ops.reload(); show();
  }
  (async () => {
    lvlNav();
    if (!cloud) return boot();
    if (!session) return login();
    try { await boot(); } catch { keep(null); login('انتهت الجلسة، سجّل الدخول مجدداً.'); }
  })();
})();
