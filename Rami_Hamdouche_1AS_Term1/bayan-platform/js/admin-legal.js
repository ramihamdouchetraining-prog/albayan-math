/* =====================================================================
   منصة البيان — بوابة الإدارة: الصفحات القانونية ورسائل «اتصل بنا» (admin-legal)
     ⚖️ الصفحات القانونية : تحرير العنوان والنص وتاريخ «آخر تحديث» والنشر أو الإخفاء لكل صفحة،
                             بمعاينة حية، واسترجاع النص الافتراضي المدمج (js/legal.js) بنقرة.
     ✉️ رسائل الاتصال      : قراءة رسائل النموذج، تعليمها «عولجت»، وحذفها.
   التخزين: Supabase (الترحيل 009: legal_pages و contact_msgs) أو localStorage في الوضع المحلي.
   يُحمَّل قبل admin.js (التبويبات تُقرأ عند الإقلاع) وبعد js/legal.js.
   ===================================================================== */
(function () {
  'use strict';
  const LG = window.BayanLegal;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = LG.esc;
  let C = null;
  const ctx = () => (C ||= window.BayanAdminCtx);
  const today = () => new Date().toISOString().slice(0, 10);
  const SLUGS = Object.keys(LG.PAGES);
  const LMSG = 'bayan.contact.local';
  const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch { return d; } };
  const wr = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const need009 = (e) => (/legal_pages|contact_msgs|relation|404|PGRST205|schema cache/.test(String(e && e.message || e)) ? 'الجدول غير موجود بعد: نفّذ الملف supabase/009_legal_pages.sql في Supabase (SQL Editor).' : String(e && e.message || e));

  /* =================================================================== التخزين */
  const api = {
    get cloud() { return ctx().cloud; },
    async pages() {
      if (!this.cloud) { const o = rd(LG.LOCAL, {}); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { ...v, slug: k }])); }
      const rows = await ctx().w('/rest/v1/legal_pages?select=*&lang=eq.ar') || [];
      return Object.fromEntries(rows.map((r) => [r.slug, { slug: r.slug, title: r.title, body: r.body, updated_on: r.updated_on, status: r.status, at: r.updated_at, by: r.updated_by }]));
    },
    async put(slug, row) {
      if (!this.cloud) { const o = rd(LG.LOCAL, {}); o[slug] = { ...row, at: new Date().toISOString() }; wr(LG.LOCAL, o); return; }
      await ctx().w('/rest/v1/legal_pages?on_conflict=slug,lang', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
        body: [{ slug, lang: 'ar', title: row.title, body: row.body, updated_on: row.updated_on, status: row.status }] });
    },
    async drop(slug) {
      if (!this.cloud) { const o = rd(LG.LOCAL, {}); delete o[slug]; wr(LG.LOCAL, o); return; }
      await ctx().w(`/rest/v1/legal_pages?slug=eq.${encodeURIComponent(slug)}&lang=eq.ar`, { method: 'DELETE' });
    },
    async msgs() {
      if (!this.cloud) return rd(LMSG, []);
      return await ctx().w('/rest/v1/contact_msgs?select=*&order=created_at.desc&limit=500') || [];
    },
    async markMsg(id, status) {
      if (!this.cloud) { wr(LMSG, rd(LMSG, []).map((m) => (String(m.id) === String(id) ? { ...m, status } : m))); return; }
      await ctx().w(`/rest/v1/contact_msgs?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', prefer: 'return=minimal', body: { status } });
    },
    async dropMsg(id) {
      if (!this.cloud) { wr(LMSG, rd(LMSG, []).filter((m) => String(m.id) !== String(id))); return; }
      await ctx().w(`/rest/v1/contact_msgs?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  };
  const run = (fn, ok) => ctx().run(fn, ok);
  const canEdit = () => ctx().canEdit();
  const dateAr = (d) => (d ? LG.fmtDate(d) : '—');

  /* =================================================================== ⚖️ قائمة الصفحات */
  async function list() {
    ctx().frame('<div class="skeleton"></div>');
    let ov;
    try { ov = await api.pages(); } catch (e) { return ctx().frame(`<p class="note warn">${esc(need009(e))}</p>${intro()}`); }
    const n = (f) => SLUGS.filter(f).length;
    ctx().frame(`${intro()}
      <div class="kpis">
        <div class="kpi"><b>${SLUGS.length}</b><small>صفحات قانونية</small></div>
        <div class="kpi"><b>${n((s) => ov[s] && ov[s].status === 'published')}</b><small>بنص معدَّل منشور</small></div>
        <div class="kpi"><b>${n((s) => !ov[s])}</b><small>بالنص الافتراضي</small></div>
        <div class="kpi"><b>${n((s) => ov[s] && ov[s].status === 'hidden')}</b><small>مخفية عن الزوار</small></div>
      </div>
      <div class="lgp-list">${SLUGS.map((s) => {
        const o = ov[s], meta = LG.PAGES[s];
        const st = !o ? '<span class="badge">النص الافتراضي</span>' : o.status === 'hidden' ? '<span class="badge off">مخفية</span>' : '<span class="badge gen">منشورة (معدَّلة)</span>';
        return `<article class="panel lgp-card ${o && o.status === 'hidden' ? 'off' : ''}">
          <div class="lgp-h"><h3>${esc(o ? o.title : meta.title)}</h3>${st}</div>
          <p class="small-muted"><code dir="ltr">${esc(meta.file)}</code> · آخر تحديث ظاهر للقارئ: <b>${esc(dateAr(o ? o.updated_on : LG.DEFAULT_DATE))}</b>${o && o.by ? ` · عدّلها ${esc(o.by)} ${esc(ctx().when(o.at))}` : ''}</p>
          <div class="acts">
            ${canEdit() ? `<button data-gact="edit" data-s="${s}">✏️ تحرير</button>
              <button data-gact="hide" data-s="${s}" data-h="${o && o.status === 'hidden' ? 0 : 1}">${o && o.status === 'hidden' ? '✅ نشر' : '⏸ إخفاء'}</button>
              ${o ? `<button class="danger" data-gact="revert" data-s="${s}">↩ النص الافتراضي</button>` : ''}` : ''}
            <a class="sm" href="${meta.file}" target="_blank" rel="noopener">↗ فتح الصفحة</a>
          </div></article>`;
      }).join('')}</div>`, '<button class="btn ghost" data-gact="msgs">✉️ رسائل الاتصال</button>');
  }
  const intro = () => `<p class="muted">هذه الصفحات تظهر في تذييل كل صفحات المنصة. ما تنشره هنا يظهر فوراً للزوار؛ وإن لم يوجد نص معدَّل أو تعذّر الاتصال، تعرض الصفحة النص الافتراضي المدمج في <code dir="ltr">js/legal.js</code>. «الإخفاء» يعرض للزائر إشعار «قيد المراجعة» بدل النص.</p>`;

  /* =================================================================== ✏️ المحرّر */
  async function editor(slug) {
    ctx().frame('<div class="skeleton"></div>');
    let ov = {};
    try { ov = await api.pages(); } catch (e) { ctx().toast(need009(e), true); }
    const o = ov[slug], meta = LG.PAGES[slug];
    const d = o || { title: meta.title, body: LG.DEFAULTS[slug], updated_on: LG.DEFAULT_DATE, status: 'published' };
    ctx().frame(`<section class="panel lgp-ed">
      <h2>تحرير «${esc(meta.title)}» <small><code dir="ltr">${esc(meta.file)}</code>${o ? '' : ' — تعرض الآن النص الافتراضي؛ الحفظ ينشئ نسخة معدَّلة'}</small></h2>
      <div class="lgp-grid">
        <label class="lgp-wide">العنوان *<input id="lgTitle" value="${esc(d.title)}" maxlength="160" required></label>
        <label>تاريخ «آخر تحديث»<span class="lgp-date"><input id="lgDate" type="date" value="${esc(d.updated_on)}"><button class="sm" type="button" data-gact="today">اليوم</button></span></label>
        <label>الحالة<select id="lgStatus"><option value="published" ${d.status !== 'hidden' ? 'selected' : ''}>منشورة</option><option value="hidden" ${d.status === 'hidden' ? 'selected' : ''}>مخفية (إشعار «قيد المراجعة»)</option></select></label>
        <label class="lgp-chk lgp-wide"><input type="checkbox" id="lgBump" ${o ? 'checked' : ''}> عند تغيير النص، اجعل تاريخ «آخر تحديث» تاريخ اليوم تلقائياً</label>
      </div>
      <details class="lgp-help"><summary>التنسيق المتاح</summary>
        <p><code>## عنوان</code> · <code>### عنوان فرعي</code> · <code>- عنصر قائمة</code> · <code>1. قائمة مرقّمة</code> · <code>&gt; ملاحظة مؤطّرة</code> · <code>**غامق**</code> · <code>[نص](privacy.html)</code> أو <code>[نص](https://…)</code> أو <code>[بريدنا](mailto:…)</code>. سطر فارغ يفصل الفقرات. لا يُقبل HTML.</p></details>
      <div class="lgp-split">
        <label class="lgp-src">النص<textarea id="lgBody" rows="24" maxlength="60000" spellcheck="true">${esc(d.body)}</textarea><small class="small-muted" id="lgCount"></small></label>
        <div class="lgp-pv"><b class="small-muted">معاينة</b><div class="lg-body" id="lgPv"></div></div>
      </div>
      <div class="sticky-save"><button class="btn gold" data-gact="save" data-s="${slug}">💾 حفظ ونشر <small>Ctrl+S</small></button>
        <button class="btn ghost" data-gact="fillDefault" data-s="${slug}">⎘ إدراج النص الافتراضي</button>
        <button class="btn ghost" data-gact="list">إلغاء</button></div>
    </section>`, `<a class="btn ghost" href="${meta.file}" target="_blank" rel="noopener">↗ الصفحة العامة</a>`);
    const ta = $('#lgBody'), pv = $('#lgPv'), cnt = $('#lgCount');
    editor.orig = { title: d.title, body: d.body, date: d.updated_on };
    const paint = () => { pv.innerHTML = `<h1 class="lgp-pvt">${esc($('#lgTitle').value)}</h1>` + LG.render(ta.value); cnt.textContent = `${ta.value.length.toLocaleString('ar-DZ')} / 60000 حرف`; };
    ta.addEventListener('input', () => { clearTimeout(paint.t); paint.t = setTimeout(paint, 150); });
    $('#lgTitle').addEventListener('input', paint);
    paint();
  }
  async function save(el) {
    const slug = el.dataset.s, title = $('#lgTitle').value.trim(), body = $('#lgBody').value.replace(/\r/g, '').trim();
    let date = $('#lgDate').value || today();
    const status = $('#lgStatus').value;
    if (title.length < 2) return ctx().toast('العنوان قصير جداً.', true);
    if (!body) return ctx().toast('النص فارغ. لاستعمال النص الافتراضي اضغط «↩ النص الافتراضي» في القائمة.', true);
    const changed = body !== editor.orig.body.trim() || title !== editor.orig.title;
    if (changed && $('#lgBump').checked && date === editor.orig.date) { date = today(); $('#lgDate').value = date; }
    const ok = await run(() => api.put(slug, { title, body, updated_on: date, status }), status === 'hidden' ? 'حُفظت الصفحة (مخفية عن الزوار)' : 'حُفظت الصفحة ونُشرت ✔');
    if (ok) list();
  }

  /* =================================================================== ✉️ الرسائل */
  const MF = { st: 'new' };
  async function msgs() {
    ctx().frame('<div class="skeleton"></div>');
    let all;
    try { all = await api.msgs(); } catch (e) { return ctx().frame(`<p class="note warn">${esc(need009(e))}</p>`); }
    const shown = all.filter((m) => !MF.st || m.status === MF.st);
    const n = (s) => all.filter((m) => m.status === s).length;
    ctx().frame(`<p class="muted">رسائل نموذج <a href="contact.html" target="_blank" rel="noopener">اتصل بنا</a>. لا تُنشر ولا يراها إلا فريق الإدارة؛ ووعدنا الزوار بحذفها بعد 12 شهراً على الأكثر. الطلبات المتعلقة بالمعطيات الشخصية والحقوق لها الأولوية.</p>
      <div class="tabs alt">${[['new', `جديدة (${n('new')})`], ['done', `عولجت (${n('done')})`], ['', `الكل (${all.length})`]].map(([k, t]) => `<button class="${MF.st === k ? 'on' : ''}" data-gact="mf" data-st="${k}">${t}</button>`).join('')}</div>
      ${shown.length ? shown.map((m) => `<article class="panel lgm ${m.status === 'done' ? 'off' : ''}">
        <div class="lgm-h"><span class="badge ${m.topic === 'privacy' || m.topic === 'rights' ? 'ed' : ''}">${esc(LG.TOPICS[m.topic] || m.topic)}</span>
          ${m.role ? `<span class="badge cu">${esc(LG.ROLES[m.role] || m.role)}</span>` : ''}
          <b>${esc(m.name || 'دون اسم')}</b>${m.reply_to ? ` · <span dir="ltr">${esc(m.reply_to)}</span>` : ' · <span class="small-muted">دون وسيلة رد</span>'}
          <small class="small-muted lgm-t">${esc(ctx().when(m.created_at))}</small></div>
        <p class="lgm-m" dir="auto">${esc(m.message)}</p>
        ${m.page ? `<p class="small-muted">من الصفحة: <span dir="ltr">${esc(m.page)}</span></p>` : ''}
        <div class="acts">
          <button data-gact="mark" data-id="${esc(m.id)}" data-st="${m.status === 'done' ? 'new' : 'done'}">${m.status === 'done' ? '↺ إرجاع إلى الجديدة' : '✔ عولجت'}</button>
          ${m.reply_to ? `<button data-gact="copy" data-v="${esc(m.reply_to)}">📋 نسخ وسيلة الرد</button>` : ''}
          ${canEdit() ? `<button class="danger" data-gact="delMsg" data-id="${esc(m.id)}">🗑 حذف</button>` : ''}
        </div></article>`).join('') : '<p class="muted">لا رسائل هنا.</p>'}`, '<button class="btn ghost" data-gact="list">⚖️ الصفحات القانونية</button>');
  }

  /* =================================================================== الأحداث */
  const ACT = {
    list: () => ctx().show('legal'),
    msgs: () => ctx().show('msgs'),
    edit: (el) => editor(el.dataset.s),
    save,
    today: () => { $('#lgDate').value = today(); },
    fillDefault: (el) => {
      if (!confirm('استبدال النص في المحرّر بالنص الافتراضي؟ (لا يُحفظ شيء قبل «حفظ ونشر»)')) return;
      $('#lgBody').value = LG.DEFAULTS[el.dataset.s]; $('#lgTitle').value = LG.PAGES[el.dataset.s].title; $('#lgBody').dispatchEvent(new Event('input'));
    },
    hide: async (el) => {
      const s = el.dataset.s, h = el.dataset.h === '1', ov = await api.pages().catch(() => ({}));
      const o = ov[s] || { title: LG.PAGES[s].title, body: LG.DEFAULTS[s], updated_on: LG.DEFAULT_DATE };
      await run(() => api.put(s, { ...o, status: h ? 'hidden' : 'published' }), h ? 'أُخفيت الصفحة عن الزوار' : 'نُشرت الصفحة ✔');
      list();
    },
    revert: async (el) => {
      if (!confirm('حذف النسخة المعدَّلة والرجوع إلى النص الافتراضي المدمج؟')) return;
      await run(() => api.drop(el.dataset.s), 'عادت الصفحة إلى النص الافتراضي ✔'); list();
    },
    mf: (el) => { MF.st = el.dataset.st; msgs(); },
    mark: async (el) => { await run(() => api.markMsg(el.dataset.id, el.dataset.st)); msgs(); },
    copy: async (el) => { try { await navigator.clipboard.writeText(el.dataset.v); ctx().toast('نُسخت ✔'); } catch { prompt('انسخ:', el.dataset.v); } },
    delMsg: async (el) => { if (!confirm('حذف هذه الرسالة نهائياً؟')) return; await run(() => api.dropMsg(el.dataset.id), 'حُذفت الرسالة'); msgs(); },
  };
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-gact]'); if (!el || el.disabled) return; const f = ACT[el.dataset.gact]; if (f) { e.preventDefault(); f(el); } });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { const b = document.querySelector('[data-gact="save"]'); if (b) { e.preventDefault(); save(b); } } });

  window.BayanAdminLegal = {
    TABS: [['legal', 'الصفحات القانونية', 'الموقع'], ['msgs', 'رسائل الاتصال', 'الموقع']],
    ICONS: {
      legal: '<path d="M12 3v18M7 21h10"/><path d="M5 7h14"/><path d="m5 7-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
      msgs: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    },
    render(tab) { return ({ legal: list, msgs })[tab](); },
  };
})();
