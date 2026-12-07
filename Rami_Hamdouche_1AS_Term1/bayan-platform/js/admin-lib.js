/* =====================================================================
   منصة البيان — بوابة الإدارة: فضاء الأساتذة (admin-lib)
   ثلاثة أقسام تتحكم في كل ما يراه الأساتذة، دون إعادة بناء ولا نشر:
     📚 المواضيع          : كل وثائق المكتبة (الثابتة + المضافة) — تعديل البيانات، إخفاء، حذف، إضافة موضوع جديد
                            بملفاته (PDF → صور المعاينة تُولَّد في المتصفح)، واسترجاع الأصل.
     📥 صندوق المساهمات   : حزم الأساتذة المتطوعين — فتحها في المتصفح، قراءة ملفاتها، فحصها، فتحها في Overleaf،
                            قبولها أو رفضها بملاحظة، ونشرها في المكتبة بنقرة (البطاقة الخاصة لا تُنشر).
     🧩 بنك التمارين       : تمارين المُركِّب — تحرير LaTeX بمعاينة حية وتقرير «التوحيد»، إخفاء، نسخ، إضافة، حذف.
   التخزين: Supabase (الترحيل 008) أو localStorage في الوضع المحلي. القراءة العامة عبر js/libovl.js.
   ===================================================================== */
(function () {
  'use strict';
  const B = window.BAYAN, CFG = B.config || {}, L = window.BayanLib, TV = window.BayanTex, NM = window.BayanNorm;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BASE = 'asatida/';
  const LEVELS = { '4AM': 'الرابعة متوسط', '1AS': 'الأولى ثانوي', '2AS': 'الثانية ثانوي', '3AS': 'الثالثة ثانوي' };
  const TYPES = ['فرض', 'اختبار', 'امتحان تجريبي', 'موضوع رسمي', 'سلسلة تمارين', 'ملخص درس', 'كتيّب', 'بحث'];
  const DESIGNS = { classique: 'كلاسيكي', couleur: 'ملوّن', cadre: 'مؤطّر', colonnes: 'عمودان', bac: 'نمط البكالوريا', moderne: 'عصري', libre: 'صنف حر' };
  const KB = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' م.ب' : Math.max(1, Math.round(n / 1024)) + ' ك.ب');
  const now = () => new Date().toISOString();
  const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  let C = null;                                  // سياق البوابة (admin.js)
  const ctx = () => (C ||= window.BayanAdminCtx);

  /* =================================================================== التخزين */
  const api = {
    get cloud() { return ctx().cloud; },
    local() { try { return JSON.parse(localStorage.getItem(L.LOCAL) || 'null') || { docs: {}, exos: {} }; } catch { return { docs: {}, exos: {} }; } },
    saveLocal(o) { localStorage.setItem(L.LOCAL, JSON.stringify(o)); },
    /* الطبقة كاملة للمشرف (بما فيها المسودات) */
    async overlay() {
      if (!this.cloud) return this.local();
      const [docs, exos] = await Promise.all([ctx().w('/rest/v1/lib_docs?select=*'), ctx().w('/rest/v1/lib_exos?select=*')]);
      const o = { docs: {}, exos: {} };
      (docs || []).forEach((r) => { o.docs[r.id] = { status: r.status, origin: r.origin, meta: r.meta || {}, files: r.files || {}, note: r.note, at: r.updated_at, by: r.updated_by }; });
      (exos || []).forEach((r) => { o.exos[r.id] = { doc: r.doc, status: r.status, origin: r.origin, data: r.data || {}, at: r.updated_at, by: r.updated_by }; });
      return o;
    },
    async putDoc(id, row) {
      if (!this.cloud) { const o = this.local(); o.docs[id] = { ...row, at: now() }; this.saveLocal(o); return; }
      await ctx().w('/rest/v1/lib_docs?on_conflict=id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: [{ id, origin: row.origin, status: row.status, meta: row.meta || {}, files: row.files || {}, note: row.note || null }] });
    },
    async dropDoc(id) {
      if (!this.cloud) { const o = this.local(); delete o.docs[id]; this.saveLocal(o); return; }
      await ctx().w(`/rest/v1/lib_docs?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
    async putExo(id, row) {
      if (!this.cloud) { const o = this.local(); o.exos[id] = { ...row, at: now() }; this.saveLocal(o); return; }
      await ctx().w('/rest/v1/lib_exos?on_conflict=id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: [{ id, doc: row.doc, origin: row.origin, status: row.status, data: row.data || {} }] });
    },
    async dropExo(id) {
      if (!this.cloud) { const o = this.local(); delete o.exos[id]; this.saveLocal(o); return; }
      await ctx().w(`/rest/v1/lib_exos?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
    /* ملفات المواضيع الجديدة: الحاوية العامة library (أو data: URL في الوضع المحلي) */
    async upload(path, blob, type) {
      if (!this.cloud) return await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
      const r = await fetch(`${CFG.supabaseUrl}/storage/v1/object/library/${path}`, {
        method: 'POST', headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + await ctx().token(), 'Content-Type': type || blob.type || 'application/octet-stream', 'x-upsert': 'true' }, body: blob });
      if (!r.ok) throw new Error(`رفع ${path}: ${r.status} ${(await r.text()).slice(0, 120)}`);
      return `${CFG.supabaseUrl}/storage/v1/object/public/library/${path}`;
    },
    async removeFiles(id, names) {
      if (!this.cloud || !names.length) return;
      await fetch(`${CFG.supabaseUrl}/storage/v1/object/library`, { method: 'DELETE', headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + await ctx().token(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefixes: names.map((n) => `docs/${id}/${n}`) }) }).catch(() => {});
    },
    /* صندوق المساهمات (الترحيل 005): القائمة، التنزيل، رابط موقَّت، الحذف، حالة المراجعة */
    async inbox() {
      const t = await ctx().token();
      const r = await window.BAYAN.fetchRetry(`${CFG.supabaseUrl}/storage/v1/object/list/contributions`, { method: 'POST',
        headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefix: 'inbox/', limit: 500, offset: 0, sortBy: { column: 'created_at', order: 'desc' } }) });
      if (!r.ok) throw new Error(r.status === 400 || r.status === 404 ? 'حاوية المساهمات غير موجودة: نفّذ الترحيل 005 في Supabase.' : `تعذّرت قراءة الصندوق (${r.status}).`);
      const files = (await r.json()).filter((f) => /\.zip$/.test(f.name));
      let st = [];
      try { st = await ctx().w('/rest/v1/lib_contribs?select=*') || []; } catch { /* الترحيل 008 لم يُنفَّذ */ }
      const S = Object.fromEntries(st.map((x) => [x.name, x]));
      return files.map((f) => ({ name: 'inbox/' + f.name, size: (f.metadata || {}).size || 0, at: f.created_at, ...(S['inbox/' + f.name] || { status: 'new' }) }));
    },
    async fetchZip(name) {
      const r = await fetch(`${CFG.supabaseUrl}/storage/v1/object/authenticated/contributions/${name}`, { headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + await ctx().token() } });
      if (!r.ok) throw new Error(`تعذّر تنزيل الحزمة (${r.status}).`);
      return r.arrayBuffer();
    },
    async signed(name, secs = 3600) {
      const r = await ctx().w(`/storage/v1/object/sign/contributions/${name}`, { method: 'POST', body: { expiresIn: secs } });
      return `${CFG.supabaseUrl}/storage/v1${r.signedURL || r.signedUrl}`;
    },
    async dropZip(name) {
      const r = await fetch(`${CFG.supabaseUrl}/storage/v1/object/contributions/${name}`, { method: 'DELETE', headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + await ctx().token() } });
      if (!r.ok) throw new Error(`تعذّر الحذف (${r.status}).`);
      try { await ctx().w(`/rest/v1/lib_contribs?name=eq.${encodeURIComponent(name)}`, { method: 'DELETE' }); } catch { /* */ }
    },
    async mark(name, status, note, docId) {
      await ctx().w('/rest/v1/lib_contribs?on_conflict=name', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: [{ name, status, note: note || null, doc_id: docId || null }] });
    },
  };

  /* البيانات الثابتة (تُحمَّل مرة) */
  let STATIC = null;
  async function statics() {
    if (STATIC) return STATIC;
    const [cat, ex] = await Promise.all([fetch(BASE + 'data/catalog.json').then((r) => r.json()), fetch(BASE + 'data/exercises.json').then((r) => r.json())]);
    STATIC = { cat: cat.templates || [], ex };
    return STATIC;
  }
  const run = (fn, ok) => ctx().run(fn, ok);
  const toast = (m, bad) => ctx().toast(m, bad);
  const canEdit = () => ctx().canEdit();
  const modeNote = () => '';                                   // شريط الوضع المحلي تعرضه البوابة نفسها
  const badge = (o, isStatic) => {
    if (!o) return '';
    const b = [];
    if (o.status === 'hidden') b.push('<span class="badge off">مخفي</span>');
    if (o.status === 'draft') b.push('<span class="badge">مسودة</span>');
    if (isStatic) b.push('<span class="badge ed">معدَّل</span>'); else b.push(`<span class="badge cu">${o.origin === 'contribution' ? 'مساهمة' : 'مضاف'}</span>`);
    return b.join('');
  };

  /* =================================================================== 📚 المواضيع */
  const DF = { q: '', level: '', status: '', type: '' };
  async function docs() {
    ctx().frame('<div class="skeleton"></div>');
    let st, ov;
    try { [st, ov] = await Promise.all([statics(), api.overlay()]); } catch (e) { return ctx().frame(`<p class="err">${esc(e.message)}</p>`); }
    const all = L.applyCatalog(st.cat, ov, true);
    const isStatic = (id) => st.cat.some((t) => t.id === id);
    const n = (f) => all.filter(f).length;
    const list = all.filter((t) => {
      const o = ov.docs[t.id];
      if (DF.level && t.level !== DF.level) return false;
      if (DF.type && t.type !== DF.type) return false;
      if (DF.status === 'hidden' && !(o && o.status === 'hidden')) return false;
      if (DF.status === 'edited' && !(o && isStatic(t.id))) return false;
      if (DF.status === 'added' && isStatic(t.id)) return false;
      if (DF.q) { const h = [t.id, t.title, t.summary, t.stream, ...(t.chapters || []), t.author && t.author.name].join(' '); if (!h.includes(DF.q)) return false; }
      return true;
    });
    const thumb = (t) => (t.previews && t.previews.sujet && t.previews.sujet[0] ? L.fileUrl(t, t.previews.sujet[0], BASE) : '');
    ctx().frame(`${modeNote()}
      <div class="kpis">
        <div class="kpi"><b>${all.length}</b><small>وثيقة في المكتبة</small></div>
        <div class="kpi"><b>${n((t) => !isStatic(t.id))}</b><small>أضفتها من البوابة</small></div>
        <div class="kpi"><b>${n((t) => ov.docs[t.id] && isStatic(t.id))}</b><small>عُدّلت أو أُخفيت</small></div>
        <div class="kpi"><b>${n((t) => ov.docs[t.id] && ov.docs[t.id].status === 'hidden')}</b><small>مخفية عن الأساتذة</small></div>
      </div>
      <div class="toolbar">
        <label class="grow">بحث<input id="ldQ" value="${esc(DF.q)}" placeholder="عنوان، محور، مؤلف، معرّف…"></label>
        <label>المستوى<select id="ldL"><option value="">الكل</option>${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${DF.level === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>النوع<select id="ldT"><option value="">الكل</option>${TYPES.map((v) => `<option ${DF.type === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>الحالة<select id="ldS">${[['', 'الكل'], ['edited', 'معدَّلة'], ['added', 'مضافة'], ['hidden', 'مخفية']].map(([v, l]) => `<option value="${v}" ${DF.status === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      <p class="small-muted">${list.length} وثيقة مطابقة.</p>
      <div class="ll-grid">${list.slice(0, 120).map((t) => {
        const o = ov.docs[t.id], stc = isStatic(t.id);
        return `<article class="ll-card ${o && o.status === 'hidden' ? 'off' : ''}">
          <a class="ll-th" href="asatida.html#${encodeURIComponent(t.id)}" target="_blank" rel="noopener">${thumb(t) ? `<img src="${esc(thumb(t))}" alt="" loading="lazy">` : '<span>بلا معاينة</span>'}</a>
          <div class="ll-b"><p class="small-muted">${esc([LEVELS[t.level], t.type, t.stream].filter(Boolean).join(' · '))}</p>
            <h3>${esc(t.title)}</h3>
            <p class="ll-badges"><code dir="ltr">${esc(t.id)}</code>${badge(o, stc)}${t.author && t.author.name ? `<span class="badge">✍ ${esc(t.author.name)}</span>` : ''}</p>
            ${canEdit() ? `<div class="acts">
              <button data-lact="docEdit" data-id="${esc(t.id)}">✏️ تعديل</button>
              <button data-lact="docHide" data-id="${esc(t.id)}" data-h="${o && o.status === 'hidden' ? 0 : 1}">${o && o.status === 'hidden' ? '✅ إظهار' : '⏸ إخفاء'}</button>
              ${stc && o ? `<button data-lact="docRevert" data-id="${esc(t.id)}">↩ الأصل</button>` : ''}
              ${!stc ? `<button class="danger" data-lact="docDel" data-id="${esc(t.id)}">🗑 حذف</button>` : ''}
              <button data-lact="exosOf" data-id="${esc(t.id)}">🧩 تمارينه</button>
            </div>` : ''}</div></article>`;
      }).join('')}</div>
      ${list.length > 120 ? '<p class="small-muted">تظهر أول 120 نتيجة: ضيّق البحث.</p>' : ''}`,
    canEdit() ? '<button class="btn ghost" data-lact="exportOv">⬇ تصدير التعديلات</button><button class="btn gold" data-lact="docNew">＋ موضوع جديد</button>' : '');
    const re = () => docs();
    $('#ldQ').addEventListener('input', (e) => { DF.q = e.target.value.trim(); clearTimeout(docs.t); docs.t = setTimeout(async () => { await re(); const i = $('#ldQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 300); });
    $('#ldL').addEventListener('change', (e) => { DF.level = e.target.value; re(); });
    $('#ldT').addEventListener('change', (e) => { DF.type = e.target.value; re(); });
    $('#ldS').addEventListener('change', (e) => { DF.status = e.target.value; re(); });
  }

  /* --- نموذج موضوع: بيانات البطاقة + (للمضاف) الملفات */
  const FILES = {};                                            // ملفات مختارة في النموذج الحالي
  async function docForm(id, preset) {
    const [st, ov] = await Promise.all([statics(), api.overlay()]);
    const base = st.cat.find((t) => t.id === id);
    const o = id ? ov.docs[id] : null;
    const t = preset || (id ? L.applyCatalog(base ? [base] : [], { docs: o ? { [id]: o } : {} }, true).find((x) => x.id === id) || L.docCard(id, o || {}, null) : {});
    const isNew = !id, stc = !!base;
    Object.keys(FILES).forEach((k) => delete FILES[k]);
    if (preset && preset._files) Object.assign(FILES, preset._files);
    const a = t.author || {};
    const fileRow = (k, label, accept, hint) => `<label class="lf-file">${label}<input type="file" data-file="${k}" accept="${accept}"><small class="small-muted" id="lf-${k}">${FILES[k] ? '✓ ' + esc(FILES[k].name) + ' (' + KB(FILES[k].size) + ')' : esc(hint)}</small></label>`;
    ctx().frame(`${modeNote()}<section class="panel">
      <h2>${isNew ? (preset ? 'نشر مساهمة في المكتبة' : 'موضوع جديد في المكتبة') : 'تعديل بيانات الوثيقة'} ${id ? `<small><code dir="ltr">${esc(id)}</code>${stc ? ' — وثيقة من البناء: التعديل طبقة فوقها ويمكن استرجاع الأصل دائماً' : ''}</small>` : ''}</h2>
      <div class="lf-grid">
        <label class="span2">العنوان *<input id="lfTitle" value="${esc(t.title || '')}" maxlength="160" required></label>
        ${isNew ? `<label>المعرّف (حروف إنجليزية صغيرة) *<input id="lfId" dir="ltr" value="${esc(preset && preset.id || '')}" placeholder="3as-t2-fard-ousiya-2" maxlength="80"></label>` : ''}
        <label>المستوى<select id="lfLevel">${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${t.level === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>النوع<select id="lfType">${TYPES.map((v) => `<option ${t.type === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>الشعبة<input id="lfStream" value="${esc(t.stream || '')}" placeholder="علوم تجريبية / رياضيات"></label>
        <label>الفصل<select id="lfTerm">${[['', '—'], [1, 'الأول'], [2, 'الثاني'], [3, 'الثالث']].map(([v, l]) => `<option value="${v}" ${String(t.term || '') === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>المدة / المحتوى<input id="lfDur" value="${esc(t.duration || '')}" placeholder="ساعتان"></label>
        <label>التصميم<select id="lfDesign">${Object.entries(DESIGNS).map(([k, v]) => `<option value="${k}" ${(t.design || (isNew ? 'libre' : 'classique')) === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>الصعوبة<select id="lfDiff">${[['', '—'], [1, 'سهل'], [2, 'متوسط'], [3, 'متقدّم']].map(([v, l]) => `<option value="${v}" ${String(t.difficulty || '') === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>اللغة<select id="lfLang"><option value="ar">العربية</option><option value="fr" ${t.lang === 'fr' ? 'selected' : ''}>الفرنسية</option></select></label>
        <label class="span2">المحاور (مفصولة بـ ؛)<input id="lfChap" value="${esc((t.chapters || []).join('؛ '))}"></label>
        <label class="span2">الملخص<textarea id="lfSum" rows="3" maxlength="600">${esc(t.summary || '')}</textarea></label>
        <label>المؤلف (يظهر في البطاقة)<input id="lfAName" value="${esc(a.name || '')}"></label>
        <label>المؤسسة<input id="lfASchool" value="${esc(a.school || '')}"></label>
        <label>الولاية<input id="lfAWil" value="${esc(a.wilaya || '')}"></label>
        <label>المصدر<input id="lfSrc" value="${esc(t.source || '')}" placeholder="اختياري"></label>
        <label>الحالة<select id="lfStatus">${[['published', 'منشور'], ['hidden', 'مخفي'], ['draft', 'مسودة (لا يراه أحد)']].map(([v, l]) => `<option value="${v}" ${(o ? o.status : 'published') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      ${!stc ? `<h3>الملفات</h3><p class="small-muted">PDF الموضوع إلزامي. صور المعاينة تُولَّد هنا في المتصفح من كل صفحة. الحزمة ZIP (المصدر) تُعرض للأساتذة للتحميل والفتح في Overleaf.</p>
        <div class="lf-files">${fileRow('sujet', '📄 PDF الموضوع *', 'application/pdf', t.previews && t.previews.sujet.length ? `الحالي: ${t.previews.sujet.length} صفحات` : 'لم يُختر بعد')}
          ${fileRow('corrige', '✅ PDF التصحيح', 'application/pdf', t.previews && t.previews.corrige.length ? `الحالي: ${t.previews.corrige.length} صفحات` : 'اختياري')}
          ${fileRow('zip', '🗜 المصدر ZIP', '.zip,application/zip', t.zip ? `الحالي: ${t.zip}` : 'اختياري (موصى به)')}
          ${fileRow('tex', '⌨ الملف الرئيسي .tex', '.tex,text/plain', 'اختياري: يظهر في تبويب «الكود»')}</div>` : ''}
      <div id="lfProg"></div>
      <div class="sticky-save"><button class="btn gold" data-lact="docSave" data-id="${esc(id || '')}" data-origin="${esc(preset ? 'contribution' : (stc ? 'static' : 'admin'))}" data-contrib="${esc(preset && preset._contrib || '')}">💾 ${isNew ? 'نشر في المكتبة' : 'حفظ'}</button><button class="btn ghost" data-lact="docs">إلغاء</button></div>
    </section>`);
    $$('[data-file]').forEach((i) => i.addEventListener('change', () => { const f = i.files[0]; if (!f) return; FILES[i.dataset.file] = f; $(`#lf-${i.dataset.file}`).textContent = `✓ ${f.name} (${KB(f.size)})`; }));
    if ($('#lfId') && !$('#lfId').value) $('#lfTitle').addEventListener('change', () => { if (!$('#lfId').value) $('#lfId').value = autoId(); });
  }
  function autoId() {
    const lv = $('#lfLevel').value.toLowerCase(), ty = { 'فرض': 'fard', 'اختبار': 'ikhtibar', 'امتحان تجريبي': 'bac-tajribi', 'موضوع رسمي': 'rasmi', 'سلسلة تمارين': 'serie', 'ملخص درس': 'fiche', 'كتيّب': 'kutayib', 'بحث': 'bahth' }[$('#lfType').value] || 'doc';
    return `${lv}-${ty}-${Date.now().toString(36).slice(-5)}`;
  }

  /* --- pdf.js (من cdnjs) لتحويل صفحات PDF إلى صور معاينة JPEG */
  let PDFJS = null;
  const pdfjs = () => (PDFJS ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    // العامل (worker) يجب أن يكون من أصل الصفحة: نلفّه في blob يستورد ملف cdnjs
    s.onload = () => {
      const w = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(w)});`], { type: 'text/javascript' }));
      res(window.pdfjsLib);
    };
    s.onerror = () => rej(new Error('تعذّر تحميل قارئ PDF (تحقّق من الاتصال).'));
    document.head.appendChild(s);
  }));
  async function pdfPages(file, onPage) {
    const lib = await pdfjs();
    // disableFontFace + intent print: الرسم لا ينتظر تحميل الخطوط ولا إطارات العرض (يعمل حتى في تبويب خلفي)
    const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), disableFontFace: true, isOffscreenCanvasSupported: false }).promise;
    const out = [];
    for (let p = 1; p <= Math.min(doc.numPages, 40); p++) {
      const page = await doc.getPage(p), v = page.getViewport({ scale: 1 }), scale = 1100 / v.width, vp = page.getViewport({ scale });
      const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
      await page.render({ canvasContext: g, viewport: vp, intent: 'print' }).promise;
      const url = cv.toDataURL('image/jpeg', 0.84);              // toDataURL متزامن (toBlob قد يتأخر في تبويب خلفي)
      out.push(await (await fetch(url)).blob());
      onPage && onPage(p, doc.numPages);
    }
    return out;
  }

  async function docSave(btn) {
    const id0 = btn.dataset.id, isNew = !id0, origin = btn.dataset.origin, contrib = btn.dataset.contrib;
    const id = isNew ? slug($('#lfId').value) : id0;
    const title = $('#lfTitle').value.trim();
    if (title.length < 4) return toast('اكتب عنواناً واضحاً.', true);
    if (!/^[a-z0-9][a-z0-9-]{2,80}$/.test(id)) return toast('المعرّف: حروف إنجليزية صغيرة وأرقام و- (3 أحرف على الأقل).', true);
    const [st, ov] = await Promise.all([statics(), api.overlay()]);
    if (isNew && (st.cat.some((t) => t.id === id) || ov.docs[id])) return toast('هذا المعرّف مستعمل: اختر غيره.', true);
    const stc = st.cat.some((t) => t.id === id);
    const meta = {
      title, level: $('#lfLevel').value, type: $('#lfType').value, stream: $('#lfStream').value.trim(), term: +$('#lfTerm').value || '',
      duration: $('#lfDur').value.trim(), design: $('#lfDesign').value, difficulty: +$('#lfDiff').value || '', lang: $('#lfLang').value,
      chapters: $('#lfChap').value.split(/[؛;\n]/).map((s) => s.trim()).filter(Boolean), summary: $('#lfSum').value.trim(), source: $('#lfSrc').value.trim(),
    };
    const an = $('#lfAName').value.trim();
    meta.author = an ? { name: an, school: $('#lfASchool').value.trim(), wilaya: $('#lfAWil').value.trim() } : null;
    if (stc) {                                                   // وثيقة ثابتة: نحفظ ما تغيّر فقط
      const base = st.cat.find((t) => t.id === id);
      const norm = (v) => (Array.isArray(v) ? v.join('،') : v && typeof v === 'object' ? [v.name, v.school, v.wilaya].filter(Boolean).join('|') : String(v ?? ''));
      Object.keys(meta).forEach((k) => { if (norm(meta[k]) === norm(base[k])) delete meta[k]; });
    }
    const status = $('#lfStatus').value;
    let files = (ov.docs[id] && ov.docs[id].files) || {};
    if (!stc) {
      if (isNew && !FILES.sujet) return toast('اختر PDF الموضوع.', true);
      btn.disabled = true;
      const prog = (m) => { $('#lfProg').innerHTML = `<p class="note">${esc(m)}</p>`; };
      try {
        files = { ...files, base: api.cloud ? `${CFG.supabaseUrl}/storage/v1/object/public/library/docs/${id}/` : '' };
        const urls = { ...(files.urls || {}) };
        const put = async (name, blob, type) => { const u = await api.upload(`docs/${id}/${name}`, blob, type); urls[name] = u; return u; };
        for (const k of ['sujet', 'corrige']) {
          if (!FILES[k]) continue;
          prog(`تحويل صفحات ${k === 'sujet' ? 'الموضوع' : 'التصحيح'} إلى صور…`);
          const pages = await pdfPages(FILES[k], (p, n) => prog(`صفحة ${p} من ${n} (${k === 'sujet' ? 'الموضوع' : 'التصحيح'})…`));
          prog('رفع الملفات…');
          await put(`${k}.pdf`, FILES[k], 'application/pdf');
          const names = [];
          for (let i = 0; i < pages.length; i++) { const nm = `${k}-${i + 1}.jpg`; await put(nm, pages[i], 'image/jpeg'); names.push(nm); }
          files.previews = { ...(files.previews || { sujet: [], corrige: [] }), [k]: names };
          files.pages = { ...(files.pages || {}), [k]: names.length };
        }
        if (FILES.zip) { await put(`${id}.zip`, FILES.zip, 'application/zip'); files.zip = `${id}.zip`; files.zipSize = FILES.zip.size; }
        if (FILES.tex) await put('sujet.tex', FILES.tex, 'text/plain');
        if (!api.cloud) files.urls = urls;                     // الوضع المحلي: الروابط data:
        files.previews = files.previews || { sujet: [], corrige: [] };
      } catch (e) { btn.disabled = false; $('#lfProg').innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
    }
    const ok = await run(() => api.putDoc(id, { origin: stc ? 'static' : origin === 'static' ? 'admin' : origin, status, meta, files }), isNew ? 'نُشر الموضوع في المكتبة ✔' : 'حُفظ ✔');
    if (ok && contrib && api.cloud) { try { await api.mark(contrib, 'published', null, id); } catch { /* */ } }
    if (ok) { L.forget(); show('lib'); } else btn.disabled = false;
  }

  /* =================================================================== 📥 صندوق المساهمات */
  const STATUS = { new: ['جديدة', ''], review: ['قيد المراجعة', 'gen'], accepted: ['مقبولة', 'cu'], rejected: ['مرفوضة', 'off'], published: ['منشورة', 'ed'] };
  async function inbox() {
    ctx().frame('<div class="skeleton"></div>');
    let items = [], err = '';
    if (api.cloud) { try { items = await api.inbox(); } catch (e) { err = e.message; } }
    const cnt = (s) => items.filter((x) => (x.status || 'new') === s).length;
    ctx().frame(`
      ${api.cloud ? `<div class="kpis">${Object.entries(STATUS).map(([k, [l]]) => `<div class="kpi"><b>${cnt(k)}</b><small>${l}</small></div>`).join('')}</div>`
        : '<p class="note warn">🧪 الوضع المحلي: صندوق المساهمات السحابي غير متاح، لكن يمكنك فحص أي حزمة من جهازك بالأسفل.</p>'}
      ${err ? `<p class="err">${esc(err)}</p>` : ''}
      <section class="panel"><h2>الحزم الواردة</h2>
        <p class="muted">كل حزمة أرسلها أستاذ من صفحة «شارك موضوعك». افتحها لترى ملفاتها وبطاقتها، ثم انشرها في المكتبة أو ارفضها بملاحظة. البريد والهاتف في البطاقة لا يُنشران أبداً.</p>
        ${items.length ? `<div class="ib-list">${items.map((x) => `<div class="ib-row">
            <span class="badge ${STATUS[x.status || 'new'][1]}">${STATUS[x.status || 'new'][0]}</span>
            <code dir="ltr">${esc(x.name.replace('inbox/', ''))}</code>
            <span class="small-muted">${esc(ctx().when(x.at))} · ${KB(x.size)}</span>
            ${x.note ? `<span class="small-muted">📝 ${esc(x.note)}</span>` : ''}
            ${x.doc_id ? `<a href="asatida.html#${encodeURIComponent(x.doc_id)}" target="_blank" rel="noopener">↗ في المكتبة</a>` : ''}
            <span class="acts"><button class="btn sm teal" data-lact="ibOpen" data-name="${esc(x.name)}">📂 افتح</button></span></div>`).join('')}</div>`
          : `<p class="muted">${api.cloud && !err ? 'الصندوق فارغ حالياً.' : '—'}</p>`}
      </section>
      <section class="panel"><h2>فحص حزمة من جهازك</h2><p class="muted">حزمة ZIP وصلتك بالبريد أو حمّلتها: تُفتح هنا في المتصفح دون رفعها.</p>
        <label>ملف ZIP<input type="file" id="ibLocal" accept=".zip,application/zip"></label></section>`,
    api.cloud ? '<button class="btn ghost" data-lact="inbox">⟳ تحديث</button>' : '');
    $('#ibLocal').addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) openPack(f.name, await f.arrayBuffer(), null); });
  }

  const TEXT = /\.(tex|cls|sty|bib|txt|md|json|csv|dat)$/i, IMG = /\.(png|jpe?g|svg|gif)$/i;
  const PACK = {};                                             // الحزمة المفتوحة حالياً
  async function openPack(label, buf, name) {
    let files;
    try { files = await BayanZip.unzip(buf); } catch (e) { return toast('الملف ليس حزمة ZIP صالحة.', true); }
    files = files.filter((f) => !/\/$/.test(f.name) && !/^__MACOSX\//.test(f.name));
    const dec = (f) => new TextDecoder().decode(f.data);
    const cardF = files.find((f) => /(^|\/)bayan\.json$/.test(f.name));
    let card = {};
    try { card = cardF ? JSON.parse(dec(cardF)) : {}; } catch { card = {}; }
    const texs = files.filter((f) => /\.tex$/i.test(f.name));
    const main = files.find((f) => f.name === card.main) || texs.find((f) => /\\documentclass/.test(dec(f)) && !/\\PassOptionsToClass\{solution\}/.test(dec(f))) || texs[0];
    const mainTxt = main ? dec(main) : '';
    const cls = (mainTxt.match(/\\documentclass(?:\[[^\]]*\])?\{([^}]+)\}/) || [])[1] || '—';
    const exos = (mainTxt.match(/\\begin\{exercice\}/g) || []).length;
    const pdfs = files.filter((f) => /\.pdf$/i.test(f.name));
    const checks = [
      [!!main, main ? `الملف الرئيسي: ${main.name}` : 'لا يوجد ملف ‎.tex‎ رئيسي'],
      [cls !== '—', `الصنف: ${cls}${cls === 'bayan-exam' ? ' (الموحّد ✓)' : ' (صنف حر)'}`],
      [true, `المحرّك: ${card.engine || (/fontspec|polyglossia|bidi|arabxetex/.test(mainTxt) ? 'xelatex (مُستنتج)' : 'غير محدد')}`],
      [!!(card.corrige || card.corrigeToggle || /\\begin\{solution\}/.test(mainTxt)), card.corrige ? `التصحيح: ملف ${card.corrige}` : card.corrigeToggle ? 'التصحيح: سطر تفعيل' : /\\begin\{solution\}/.test(mainTxt) ? 'التصحيح: بيئات solution داخل الموضوع' : 'لا تصحيح'],
      [card.consent !== false, card.consent ? `موافقة على النشر ✓ (${card.license || 'رخصة غير محددة'})` : 'لا موافقة مسجّلة على النشر'],
      [pdfs.length > 0, pdfs.length ? `ملفات PDF جاهزة: ${pdfs.map((f) => f.name).join('، ')}` : 'لا PDF في الحزمة: صرّفها في Overleaf ثم ارفع PDF عند النشر'],
      [!/\\(write18|immediate\\write|openout|ShellEscape)/.test(mainTxt), /\\(write18|openout)/.test(mainTxt) ? '⚠ أوامر كتابة/تنفيذ في الملف: راجعها' : 'لا أوامر خطرة'],
    ];
    Object.assign(PACK, { label, name, buf, files, card, main, mainTxt });
    const a = card.author || {};
    ctx().frame(`<section class="panel ib-pack">
      <h2>${esc(card.title || label)} <small><code dir="ltr">${esc(label.replace('inbox/', ''))}</code></small></h2>
      <div class="ib-cols">
        <div>
          <h3>بطاقة المساهمة</h3>
          <dl class="ib-card">${[['المستوى', LEVELS[card.level] || card.level], ['النوع', card.type], ['الشعبة', card.stream], ['الفصل', card.term], ['المدة', card.duration], ['المحاور', (card.chapters || []).join('، ')],
            ['المؤلف', [a.name, a.school, a.wilaya].filter(Boolean).join(' · ')], ['للتواصل (خاص)', a.contact ? `🔒 ${a.contact}` : '—'], ['أُرسلت', card.submitted ? ctx().when(card.submitted) : '—'], ['الملخص', card.summary]]
            .filter(([, v]) => v).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
          <h3>الفحص</h3><ul class="ib-checks">${checks.map(([ok, t]) => `<li class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${esc(t)}</li>`).join('')}</ul>
          ${exos ? `<p class="small-muted">${exos} تمارين بالصنف الموحّد: يمكن إضافتها إلى بنك المُركِّب بعد النشر.</p>` : ''}
          <h3>الملفات (${files.length})</h3>
          <ul class="ib-files">${files.map((f, i) => `<li><button class="sm" data-lact="ibFile" data-i="${i}">${IMG.test(f.name) ? '🖼' : /\.pdf$/i.test(f.name) ? '📄' : TEXT.test(f.name) ? '⌨' : '•'} <span dir="ltr">${esc(f.name)}</span></button> <small class="small-muted">${KB(f.data.length)}</small></li>`).join('')}</ul>
        </div>
        <div><div class="ib-view" id="ibView">${main ? `<div class="pv-bar"><b dir="ltr">${esc(main.name)}</b><span><button class="sm" data-lact="ibPrev">👁 معاينة نصية</button></span></div><pre class="ib-src" dir="ltr">${esc(mainTxt)}</pre>` : '<p class="muted">اختر ملفاً لعرضه.</p>'}</div></div>
      </div>
      ${canEdit() ? `<div class="ib-actions">
        <label class="grow">ملاحظة (تُحفظ مع الحالة)<input id="ibNote" value="${esc((name && PACK.note) || '')}" placeholder="مثال: ينقص سلّم التنقيط في التمرين 3"></label>
        ${name ? `<button class="btn" data-lact="ibMark" data-s="review">🔎 قيد المراجعة</button><button class="btn" data-lact="ibMark" data-s="accepted">👍 مقبولة</button><button class="btn danger" data-lact="ibMark" data-s="rejected">✋ مرفوضة</button>` : ''}
      </div>
      <div class="sticky-save">
        <button class="btn gold" data-lact="ibPublish">📚 انشر في المكتبة</button>
        ${name ? '<button class="btn teal" data-lact="ibOverleaf">↗ افتح في Overleaf</button>' : '<button class="btn teal" data-lact="ibOverleafLocal">↗ افتح في Overleaf</button>'}
        <button class="btn ghost" data-lact="ibDownload">⬇ تنزيل</button>
        ${name ? '<button class="btn ghost danger" data-lact="ibDelete">🗑 حذف الحزمة</button>' : ''}
        <button class="btn ghost" data-lact="inbox">← الصندوق</button>
      </div>` : ''}
    </section>`);
  }
  function showFile(i) {
    const f = PACK.files[+i]; if (!f) return;
    const box = $('#ibView');
    if (/\.pdf$/i.test(f.name)) { const u = URL.createObjectURL(new Blob([f.data], { type: 'application/pdf' })); box.innerHTML = `<div class="pv-bar"><b dir="ltr">${esc(f.name)}</b></div><iframe class="ib-pdf" src="${u}" title="PDF"></iframe>`; return; }
    if (IMG.test(f.name)) { const u = URL.createObjectURL(new Blob([f.data], { type: /svg$/i.test(f.name) ? 'image/svg+xml' : 'image/' + f.name.split('.').pop().replace('jpg', 'jpeg') })); box.innerHTML = `<div class="pv-bar"><b dir="ltr">${esc(f.name)}</b></div><img class="ib-img" src="${u}" alt="">`; return; }
    if (TEXT.test(f.name)) {
      const t = new TextDecoder().decode(f.data);
      box.innerHTML = `<div class="pv-bar"><b dir="ltr">${esc(f.name)}</b>${/\.tex$/i.test(f.name) ? `<span><button class="sm" data-lact="ibPrev" data-i="${i}">👁 معاينة نصية</button></span>` : ''}</div><pre class="ib-src" dir="ltr">${esc(f.name === 'bayan.json' ? t.replace(/"contact":\s*"[^"]*"/, '"contact": "🔒 (خاص)"') : t)}</pre>`;
      return;
    }
    box.innerHTML = `<p class="muted">لا معاينة لهذا النوع (${esc(f.name)}).</p>`;
  }
  /* الحزمة كما تُنشر: دون البطاقة الخاصة bayan.json */
  const publicZip = () => new Blob([BayanZip.zip(PACK.files.filter((f) => !/(^|\/)bayan\.json$/.test(f.name)))], { type: 'application/zip' });
  function publishPack() {
    const c = PACK.card || {}, a = c.author || {};
    const pdf = (re) => PACK.files.find((f) => /\.pdf$/i.test(f.name) && re.test(f.name));
    const fileOf = (f, type) => (f ? new File([f.data], f.name.split('/').pop(), { type }) : null);
    const sujet = pdf(/sujet|main|exam|mawdou|موضوع/i) || PACK.files.find((f) => /\.pdf$/i.test(f.name) && !/corr|solution|تصحيح/i.test(f.name));
    const corr = pdf(/corr|solution|tashih|تصحيح/i);
    const zip = new File([publicZip()], 'source.zip', { type: 'application/zip' });
    const _files = { zip };
    if (sujet) _files.sujet = fileOf(sujet, 'application/pdf');
    if (corr && corr !== sujet) _files.corrige = fileOf(corr, 'application/pdf');
    if (PACK.main) _files.tex = fileOf(PACK.main, 'text/plain');
    const lv = String(c.level || '3AS').toUpperCase();
    docForm(null, {
      id: `${lv.toLowerCase()}-musahama-${slug(a.name || 'ustadh').slice(0, 20) || 'ustadh'}-${Date.now().toString(36).slice(-4)}`,
      title: c.title, level: lv, type: c.type, stream: c.stream, term: c.term, duration: c.duration, lang: c.lang, chapters: c.chapters, summary: c.summary,
      design: 'libre', author: { name: a.name, school: a.school, wilaya: a.wilaya }, source: 'مساهمة أستاذ متطوع', _files, _contrib: PACK.name || '',
    });
  }

  /* =================================================================== 🧩 بنك التمارين */
  const XF = { q: '', level: '', doc: '', status: '', page: 0 };
  const XPER = 30;
  async function exos() {
    ctx().frame('<div class="skeleton"></div>');
    let st, ov;
    try { [st, ov] = await Promise.all([statics(), api.overlay()]); } catch (e) { return ctx().frame(`<p class="err">${esc(e.message)}</p>`); }
    const data = L.applyExercises(st.ex, ov, true);
    const isStatic = (id) => st.ex.exercises.some((x) => x.id === id);
    const lvl = (x) => (data.docs[x.doc] || {}).level || x.level;
    const docsOfLevel = Object.entries(data.docs).filter(([id, d]) => (!XF.level || d.level === XF.level) && data.exercises.some((x) => x.doc === id));
    const list = data.exercises.filter((x) => {
      const o = ov.exos[x.id];
      if (XF.level && lvl(x) !== XF.level) return false;
      if (XF.doc && x.doc !== XF.doc) return false;
      if (XF.status === 'hidden' && !(o && o.status === 'hidden')) return false;
      if (XF.status === 'edited' && !(o && isStatic(x.id))) return false;
      if (XF.status === 'added' && isStatic(x.id)) return false;
      if (XF.status === 'noimg' && x.img) return false;
      if (XF.q) { const h = [x.id, x.title, ...(x.chapters || []), ...(x.tags || []), x.tex].join(' '); if (!h.includes(XF.q)) return false; }
      return true;
    });
    const pages = Math.max(1, Math.ceil(list.length / XPER)); XF.page = Math.min(XF.page, pages - 1);
    const rows = list.slice(XF.page * XPER, XF.page * XPER + XPER).map((x) => {
      const o = ov.exos[x.id], stc = isStatic(x.id), d = data.docs[x.doc] || {};
      return `<article class="xr ${o && o.status === 'hidden' ? 'off' : ''}">
        <button class="xr-th" data-lact="exoView" data-id="${esc(x.id)}" title="معاينة">${x.img ? `<img src="${BASE + esc(x.img)}" alt="" loading="lazy">` : `<div class="xr-tv">${TV.html(x.tex)}</div>`}</button>
        <div class="xr-b"><p class="small-muted">${esc([LEVELS[d.level], d.title].filter(Boolean).join(' · '))}</p>
          <h3>${esc(x.title || (x.chapters || [])[0] || 'تمرين ' + (x.n || ''))}</h3>
          <p class="ll-badges"><code dir="ltr">${esc(x.id)}</code>${x.points ? `<span class="badge">${esc(x.points)} ن</span>` : ''}${x.hasSolution ? '<span class="badge gen">محلول</span>' : ''}${badge(o, stc)}${x.edited ? '<span class="badge">معاينة نصية حتى البناء القادم</span>' : ''}</p>
          ${canEdit() ? `<div class="acts"><button data-lact="exoEdit" data-id="${esc(x.id)}">✏️ تحرير</button>
            <button data-lact="exoHide" data-id="${esc(x.id)}" data-h="${o && o.status === 'hidden' ? 0 : 1}">${o && o.status === 'hidden' ? '✅ إظهار' : '⏸ إخفاء'}</button>
            <button data-lact="exoDup" data-id="${esc(x.id)}">⧉ نسخة جديدة</button>
            ${stc && o ? `<button data-lact="exoRevert" data-id="${esc(x.id)}">↩ الأصل</button>` : ''}
            ${!stc ? `<button class="danger" data-lact="exoDel" data-id="${esc(x.id)}">🗑 حذف</button>` : ''}</div>` : ''}
        </div></article>`;
    }).join('');
    ctx().frame(`${modeNote()}
      <div class="kpis"><div class="kpi"><b>${data.exercises.length}</b><small>تمريناً في البنك</small></div>
        <div class="kpi"><b>${data.exercises.filter((x) => !isStatic(x.id)).length}</b><small>أضفتها</small></div>
        <div class="kpi"><b>${Object.keys(ov.exos).filter(isStatic).length}</b><small>عُدّلت أو أُخفيت</small></div>
        <div class="kpi"><b>${data.exercises.filter((x) => x.hasSolution).length}</b><small>محلولاً</small></div></div>
      <div class="toolbar">
        <label class="grow">بحث<input id="xQ" value="${esc(XF.q)}" placeholder="عنوان، محور، نص LaTeX، معرّف…"></label>
        <label>المستوى<select id="xL"><option value="">الكل</option>${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${XF.level === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>الوثيقة<select id="xD"><option value="">الكل</option>${docsOfLevel.sort((a, b) => a[1].title.localeCompare(b[1].title, 'ar')).map(([id, d]) => `<option value="${esc(id)}" ${XF.doc === id ? 'selected' : ''}>${esc(d.title.slice(0, 70))}</option>`).join('')}</select></label>
        <label>الحالة<select id="xS">${[['', 'الكل'], ['edited', 'معدَّلة'], ['added', 'مضافة'], ['hidden', 'مخفية'], ['noimg', 'بلا صورة']].map(([v, l]) => `<option value="${v}" ${XF.status === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      <p class="small-muted">${list.length} تمريناً مطابقاً.</p>
      <div class="xlist">${rows || '<p class="muted">لا تمارين مطابقة.</p>'}</div>
      ${pages > 1 ? `<div class="pager">${Array.from({ length: pages }, (_, i) => `<button class="sm ${i === XF.page ? 'on' : ''}" data-lact="xPage" data-p="${i}">${i + 1}</button>`).join('')}</div>` : ''}`,
    canEdit() ? '<a class="btn ghost" href="asatida-murakkib.html" target="_blank" rel="noopener">↗ المُركِّب</a><button class="btn gold" data-lact="exoNew">＋ تمرين جديد</button>' : '');
    const re = () => { XF.page = 0; exos(); };
    $('#xQ').addEventListener('input', (e) => { XF.q = e.target.value.trim(); clearTimeout(exos.t); exos.t = setTimeout(async () => { XF.page = 0; await exos(); const i = $('#xQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 350); });
    $('#xL').addEventListener('change', (e) => { XF.level = e.target.value; XF.doc = ''; re(); });
    $('#xD').addEventListener('change', (e) => { XF.doc = e.target.value; re(); });
    $('#xS').addEventListener('change', (e) => { XF.status = e.target.value; re(); });
  }

  /* --- محرّر التمرين: حقول + LaTeX + معاينة حية + تقرير التوحيد */
  const SNIP = [
    ['1) 2) أسئلة', '\\begin{questions}\n  \\item \n  \\item \n\\end{questions}\n'],
    ['أ) ب) فرعية', '\\begin{harfs}\n  \\item \n  \\item \n\\end{harfs}\n'],
    ['$x$ صيغة', '$ $'], ['\\[ \\] سطرية', '\\[\n\n\\]\n'],
    ['الحل', '\\begin{solution}\n\n\\end{solution}\n'], ['[0.5] علامة', '\\pts{0.5}'],
    ['شكل', '\\begin{center}\n\\begin{tikzpicture}[scale=0.8]\n  \\bxrepere{-3}{3}{-2}{3}\n\\end{tikzpicture}\n\\end{center}\n'],
  ];
  async function exoEditor(id, copy) {
    const [st, ov] = await Promise.all([statics(), api.overlay()]);
    const data = L.applyExercises(st.ex, ov, true);
    const x = id ? data.exercises.find((e) => e.id === id) : null;
    const isNew = !x || copy, base = x && st.ex.exercises.find((e) => e.id === x.id);
    const newId = isNew ? `adm-${Date.now().toString(36)}#1` : x.id;
    const o = isNew ? null : ov.exos[x.id];
    const docsAll = Object.entries(data.docs).sort((a, b) => a[1].title.localeCompare(b[1].title, 'ar'));
    const curDoc = x ? x.doc : (XF.doc || 'bayan-bank');
    ctx().frame(`${modeNote()}<section class="panel xe">
      <h2>${isNew ? (copy ? 'نسخة جديدة من تمرين' : 'تمرين جديد في بنك المُركِّب') : 'تحرير تمرين'} <small><code dir="ltr">${esc(newId)}</code>${base && !isNew ? ' — تمرين من البناء: يمكن دائماً استرجاع أصله' : ''}</small></h2>
      <div class="lf-grid">
        <label class="span2">العنوان<input id="xeTitle" value="${esc(x ? x.title || '' : '')}" maxlength="120"><small class="small-muted" id="xeShort"></small></label>
        <label>النقاط<input id="xePts" inputmode="decimal" value="${esc(x ? x.points || '' : '')}"></label>
        <label>عدد الأسئلة<input id="xeQn" inputmode="numeric" value="${esc(x ? x.questions || '' : '')}"></label>
        <label class="span2">الوثيقة<select id="xeDoc" ${!isNew && base ? 'disabled' : ''}>
          <option value="bayan-bank" ${curDoc === 'bayan-bank' ? 'selected' : ''}>بنك البيان — تمارين مضافة من البوابة</option>
          ${docsAll.map(([k, d]) => `<option value="${esc(k)}" ${curDoc === k ? 'selected' : ''}>${esc((LEVELS[d.level] || '') + ' · ' + d.title.slice(0, 80))}</option>`).join('')}</select></label>
        <label>المستوى (للتمارين المضافة)<select id="xeLevel">${Object.entries(LEVELS).map(([k, v]) => `<option value="${k}" ${((x && (data.docs[x.doc] || {}).level) || XF.level || '3AS') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>النوع<select id="xeKind">${[['', 'عادي'], ['qcm', 'اختيار من متعدد'], ['vf', 'صحيح/خطأ']].map(([v, l]) => `<option value="${v}" ${(x && x.kind || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="span2">المحاور (مفصولة بـ ؛)<input id="xeChap" value="${esc(x ? (x.chapters || []).join('؛ ') : '')}"></label>
        <label>الحالة<select id="xeStatus">${[['published', 'منشور'], ['hidden', 'مخفي'], ['draft', 'مسودة']].map(([v, l]) => `<option value="${v}" ${(o ? o.status : 'published') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      <div class="xe-ed">
        <div class="xe-src">
          <div class="xe-tools">${SNIP.map(([l], i) => `<button type="button" class="sm" data-lact="xeSnip" data-i="${i}">${esc(l)}</button>`).join('')}</div>
          <textarea id="xeTex" dir="ltr" spellcheck="false" rows="22">${esc(x ? x.tex : '% نص التمرين: الأسئلة في questions، والحل في solution\n\\begin{questions}\n  \\item \n\\end{questions}\n\\begin{solution}\n\n\\end{solution}\n')}</textarea>
          <div id="xeChk"></div>
        </div>
        <aside class="xe-pv"><div class="pv-bar"><b>المعاينة الحية</b><span><label class="check"><input type="checkbox" id="xeSol"> الحل</label></span></div>
          <div id="xePv" class="xe-pvbox"></div>
          ${x && x.img && !isNew ? `<details><summary>الصورة المصرَّفة الحالية</summary><img src="${BASE + esc(x.img)}" alt="" style="width:100%"></details>` : ''}</aside>
      </div>
      <div class="sticky-save"><button class="btn gold" data-lact="exoSave" data-id="${esc(newId)}" data-new="${isNew ? 1 : 0}" data-static="${base && !isNew ? 1 : 0}">💾 حفظ <small>Ctrl+S</small></button><button class="btn ghost" data-lact="exos">إلغاء</button></div>
    </section>`);
    const paint = () => {
      const t = $('#xeTex').value, r = NM ? NM.normalize(t) : { tex: t, notes: [] };
      $('#xePv').innerHTML = TV.html(r.tex, { solution: $('#xeSol').checked });
      const errs = checkTex(t);
      const NOTE = { meta: 'أسطر بيانات (المصدر…) ستُحذف من الموضوع', numbering: 'ترقيم يدوي سيتحول إلى قائمة', lists: 'القوائم ستوحَّد', fit: 'الأشكال ستُضبط على عرض السطر' };
      $('#xeChk').innerHTML = (errs.length ? `<div class="errs"><b>تحقق:</b><ul>${errs.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>` : '<p class="note ok">✓ البنية سليمة (أقواس وبيئات وصيغ)</p>')
        + (r.notes.length ? `<p class="small-muted">عند التركيب: ${r.notes.map((n) => NOTE[n] || n).join('، ')}.</p>` : '');
      $('#xeShort').textContent = NM && $('#xeTitle').value ? `في الموضوع (قصير): ${NM.shortTitle($('#xeTitle').value)}` : '';
    };
    $('#xeTex').addEventListener('input', () => { clearTimeout(paint.t); paint.t = setTimeout(paint, 250); });
    $('#xeSol').addEventListener('change', paint);
    $('#xeTitle').addEventListener('input', paint);
    $('#xeTex').addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { e.preventDefault(); const ta = e.target, s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); $('[data-lact=exoSave]').click(); }
    });
    paint();
  }
  function checkTex(t) {
    const e = [], s = t.replace(/\\[{}$%]/g, '').replace(/(^|[^\\])%[^\n]*/g, '$1');
    let d = 0; for (const c of s) { if (c === '{') d++; else if (c === '}') d--; if (d < 0) break; }
    if (d !== 0) e.push(d > 0 ? `قوس { غير مغلق (${d})` : 'قوس } زائد');
    const st = [];
    for (const m of s.matchAll(/\\(begin|end)\{([^}]+)\}/g)) {
      if (m[1] === 'begin') st.push(m[2]);
      else if (st.pop() !== m[2]) { e.push(`\\end{${m[2]}} لا يقابل آخر \\begin مفتوح`); break; }
    }
    if (st.length) e.push(`بيئات غير مغلقة: ${st.join('، ')}`);
    if ((s.replace(/\$\$/g, '').match(/\$/g) || []).length % 2) e.push('عدد علامات $ فردي: صيغة غير مغلقة');
    if (/\\(input|include|write18|openout)\b/.test(s)) e.push('أوامر \\input أو كتابة ملفات غير مسموحة في تمرين');
    if (/\\documentclass|\\begin\{document\}/.test(s)) e.push('اكتب نص التمرين فقط (دون \\documentclass ولا document)');
    if (window.katex) for (const m of s.matchAll(/\$([^$]+)\$/g)) { try { katex.renderToString(m[1], { throwOnError: true, macros: { ...TV.MACROS }, strict: 'ignore' }); } catch (er) { if (!/Undefined control sequence/.test(er.message)) { e.push(`صيغة: «${m[1].slice(0, 30)}» — ${er.message.replace(/^KaTeX parse error: /, '').slice(0, 80)}`); break; } } }
    return e;
  }
  async function exoSave(btn) {
    const id = btn.dataset.id, isNew = btn.dataset.new === '1', isStatic = btn.dataset.static === '1';
    const tex = $('#xeTex').value.replace(/\s+$/, '') + '\n';
    const errs = checkTex(tex).filter((m) => !/^صيغة/.test(m));
    if (errs.length && !confirm(`في النص ملاحظات:\n• ${errs.join('\n• ')}\nالحفظ رغم ذلك؟`)) return;
    if (!/\S/.test(tex.replace(/%[^\n]*/g, ''))) return toast('النص فارغ.', true);
    const st = await statics();
    const doc = isStatic ? st.ex.exercises.find((x) => x.id === id).doc : $('#xeDoc').value;
    const d = {
      title: $('#xeTitle').value.trim(), points: $('#xePts').value.trim().replace(',', '.'), questions: $('#xeQn').value.trim(),
      chapters: $('#xeChap').value.split(/[؛;\n]/).map((s) => s.trim()).filter(Boolean), kind: $('#xeKind').value || null, tex,
      hasSolution: /\\begin\{solution\}/.test(tex), fig: /tikzpicture|tkzTab|\\bxrepere/.test(tex),
    };
    if (!isStatic) { d.level = $('#xeLevel').value; if (doc === 'bayan-bank') d.docTitle = 'بنك البيان — تمارين مضافة'; }
    if (isStatic) {                                              // نحفظ الفروق فقط
      const base = st.ex.exercises.find((x) => x.id === id);
      const same = (k) => (k === 'chapters' ? (d[k] || []).join('،') === (base[k] || []).join('،')
        : k === 'tex' ? d.tex.trim() === String(base.tex || '').trim() : String(d[k] ?? '') === String(base[k] ?? ''));
      Object.keys(d).forEach((k) => { if (same(k)) delete d[k]; });
      if (d.tex == null) { delete d.hasSolution; delete d.fig; }       // مشتقّان من النص: لا يُحفظان إلا معه
    }
    btn.disabled = true;
    const ok = await run(() => api.putExo(id, { doc, origin: isStatic ? 'static' : 'admin', status: $('#xeStatus').value, data: d }), isNew ? 'أُضيف التمرين إلى بنك المُركِّب ✔' : 'حُفظ التمرين ✔');
    if (ok) { L.forget(); show('exos'); } else btn.disabled = false;
  }
  async function exoView(id) {
    const [st, ov] = await Promise.all([statics(), api.overlay()]);
    const x = L.applyExercises(st.ex, ov, true).exercises.find((e) => e.id === id); if (!x) return;
    const dlg = document.createElement('dialog'); dlg.className = 'xe-dlg';
    dlg.innerHTML = `<div class="pv-bar"><b>${esc(x.title || x.id)}</b><button class="sm" data-close>✕</button></div>
      ${x.img ? `<img src="${BASE + esc(x.img)}" alt="" style="width:100%">${x.imgS ? `<details><summary>مع الحل</summary><img src="${BASE + esc(x.imgS)}" alt="" style="width:100%"></details>` : ''}` : TV.html(NM ? NM.normalize(x.tex).tex : x.tex, { solution: true })}`;
    document.body.append(dlg); dlg.showModal();
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) { dlg.close(); dlg.remove(); } });
  }

  /* =================================================================== الأحداث */
  const show = (t) => ctx().show(t);
  const confirmTyped = (msg, word) => prompt(`${msg}\nللتأكيد اكتب: ${word}`) === word;
  const ACT = {
    docs: () => show('lib'), inbox: () => show('inbox'), exos: () => show('exos'),
    docNew: () => docForm(null), docEdit: (el) => docForm(el.dataset.id), docSave,
    docHide: async (el) => {
      const id = el.dataset.id, h = el.dataset.h === '1', [st, ov] = await Promise.all([statics(), api.overlay()]);
      const o = ov.docs[id] || { origin: 'static', meta: {}, files: {} };
      if (!h && o.origin === 'static' && !Object.keys(o.meta || {}).length) { await run(() => api.dropDoc(id), 'أُظهرت الوثيقة ✔'); }
      else await run(() => api.putDoc(id, { ...o, origin: st.cat.some((t) => t.id === id) ? 'static' : o.origin, status: h ? 'hidden' : 'published' }), h ? 'أُخفيت الوثيقة عن الأساتذة' : 'أُظهرت الوثيقة ✔');
      L.forget(); docs();
    },
    docRevert: async (el) => { if (!confirm('إلغاء كل تعديلاتك على هذه الوثيقة والرجوع إلى أصلها؟')) return; await run(() => api.dropDoc(el.dataset.id), 'استُرجع الأصل ✔'); L.forget(); docs(); },
    docDel: async (el) => {
      const id = el.dataset.id; if (!confirmTyped(`حذف «${id}» وملفاته نهائياً من المكتبة؟ لا يمكن التراجع.`, 'حذف')) return;
      const ov = await api.overlay(), f = (ov.docs[id] || {}).files || {};
      const names = [...((f.previews || {}).sujet || []), ...((f.previews || {}).corrige || []), 'sujet.pdf', 'corrige.pdf', 'sujet.tex', f.zip].filter(Boolean);
      await run(async () => { await api.removeFiles(id, names); await api.dropDoc(id); }, 'حُذفت الوثيقة'); L.forget(); docs();
    },
    exosOf: (el) => { XF.doc = el.dataset.id; XF.level = ''; XF.page = 0; show('exos'); },
    exportOv: async () => {
      const o = await api.overlay();
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' }));
      a.download = `bayan-library-overlay-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      toast(`صُدّرت ${Object.keys(o.docs).length} وثيقة و${Object.keys(o.exos).length} تمريناً.`);
    },
    ibOpen: async (el) => {
      const name = el.dataset.name; el.disabled = true;
      try { const buf = await api.fetchZip(name); const items = await api.inbox().catch(() => []); PACK.note = (items.find((x) => x.name === name) || {}).note || ''; await openPack(name, buf, name); }
      catch (e) { toast(e.message, true); el.disabled = false; }
    },
    ibFile: (el) => showFile(el.dataset.i),
    ibPrev: (el) => {
      const f = el.dataset.i != null ? PACK.files[+el.dataset.i] : PACK.main; if (!f) return;
      const t = new TextDecoder().decode(f.data), m = t.match(/\\begin\{document\}([\s\S]*?)(\\end\{document\}|$)/);
      $('#ibView').innerHTML = `<div class="pv-bar"><b>معاينة نصية تقريبية</b><span><button class="sm" data-lact="ibFile" data-i="${PACK.files.indexOf(f)}">⌨ المصدر</button></span></div><div class="xe-pvbox">${TV.html((m ? m[1] : t).replace(/\\(entete|finsujet|maketitle)\b/g, ''), { solution: true })}</div>`;
    },
    ibMark: async (el) => { if (!PACK.name) return; await run(() => api.mark(PACK.name, el.dataset.s, $('#ibNote').value.trim()), `الحالة: ${STATUS[el.dataset.s][0]} ✔`); PACK.note = $('#ibNote').value.trim(); },
    ibPublish: publishPack,
    ibOverleaf: async () => {
      try { const u = await api.signed(PACK.name, 3600); window.open('https://www.overleaf.com/docs?' + new URLSearchParams({ snip_uri: u, engine: (PACK.card.engine || 'xelatex'), snip_name: PACK.card.title || 'musahama' }), '_blank', 'noopener'); }
      catch (e) { toast('تعذّر إنشاء رابط مؤقت: ' + e.message, true); }
    },
    ibOverleafLocal: () => {                                   // حزمة من الجهاز: نرسل الملفات النصية مباشرة
      const form = document.createElement('form'); form.method = 'POST'; form.action = 'https://www.overleaf.com/docs'; form.target = '_blank';
      const add = (n, v) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; form.append(i); };
      PACK.files.filter((f) => TEXT.test(f.name) && !/bayan\.json$/.test(f.name)).slice(0, 30).forEach((f) => { add('encoded_snip[]', encodeURIComponent(new TextDecoder().decode(f.data))); add('snip_name[]', f.name); });
      add('engine', PACK.card.engine || 'xelatex'); if (PACK.main) add('main_document', PACK.main.name);
      document.body.append(form); form.submit(); form.remove();
    },
    ibDownload: () => BayanZip.download(publicZip(), (PACK.label || 'musahama.zip').replace('inbox/', '')),
    ibDelete: async () => { if (!confirmTyped('حذف هذه الحزمة نهائياً من الصندوق؟', 'حذف')) return; await run(() => api.dropZip(PACK.name), 'حُذفت الحزمة'); show('inbox'); },
    xPage: (el) => { XF.page = +el.dataset.p; exos(); window.scrollTo(0, 0); },
    exoNew: () => exoEditor(null), exoEdit: (el) => exoEditor(el.dataset.id), exoDup: (el) => exoEditor(el.dataset.id, true), exoSave, exoView: (el) => exoView(el.dataset.id),
    xeSnip: (el) => { const ta = $('#xeTex'), s = SNIP[+el.dataset.i][1]; ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.focus(); ta.dispatchEvent(new Event('input')); },
    exoHide: async (el) => {
      const id = el.dataset.id, h = el.dataset.h === '1', [st, ov] = await Promise.all([statics(), api.overlay()]);
      const stc = st.ex.exercises.find((x) => x.id === id), o = ov.exos[id] || { doc: stc && stc.doc, origin: 'static', data: {} };
      if (!h && stc && !Object.keys(o.data || {}).length) await run(() => api.dropExo(id), 'أُظهر التمرين ✔');
      else await run(() => api.putExo(id, { ...o, status: h ? 'hidden' : 'published' }), h ? 'أُخفي التمرين من المُركِّب' : 'أُظهر التمرين ✔');
      L.forget(); exos();
    },
    exoRevert: async (el) => { if (!confirm('استرجاع النص والبيانات الأصلية لهذا التمرين؟')) return; await run(() => api.dropExo(el.dataset.id), 'استُرجع الأصل ✔'); L.forget(); exos(); },
    exoDel: async (el) => { if (!confirm('حذف هذا التمرين نهائياً من البنك؟')) return; await run(() => api.dropExo(el.dataset.id), 'حُذف التمرين'); L.forget(); exos(); },
  };
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-lact]'); if (!el || el.disabled) return; const f = ACT[el.dataset.lact]; if (f) { e.preventDefault(); f(el); } });

  window.BayanAdminLib = {
    TABS: [['lib', 'مكتبة المواضيع', 'فضاء الأساتذة'], ['inbox', 'صندوق المساهمات', 'فضاء الأساتذة'], ['exos', 'بنك تمارين المُركِّب', 'فضاء الأساتذة']],
    ICONS: {
      lib: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16.5 5 3.8-1 3 15.4-3.8 1z" transform="translate(-2.4 .5) scale(.92)"/>',
      inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6H3v-6z"/>',
      exos: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 13v8M13 17h8"/>',
    },
    render(tab) { return ({ lib: docs, inbox, exos })[tab](); },
  };
})();
