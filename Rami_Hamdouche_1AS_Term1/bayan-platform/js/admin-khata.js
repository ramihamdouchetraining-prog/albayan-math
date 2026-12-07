/* =====================================================================
   بوابة الإدارة — «اصطد الخطأ» (التحدي الأسبوعي)
   إضافة تحدٍّ وتعديله وإخفاؤه وجدولة نشره، بمعاينة حية كما يراها التلميذ (khata.html?draft=1)،
   وتحقق تلقائي: صيغ KaTeX، سطر خاطئ واحد ورقمه صحيح، معرّف فريد، مساواة عددية خاطئة في بقية الأسطر.
   الأصل يبقى في js/khata-data.js احتياطاً (دون اتصال أو دون تعديلات)، والتعديلات في الجدول khata_items
   (supabase/014_admin_khata.sql) أو في localStorage في وضع المعاينة المحلي.
   المنطق المشترك مع الصفحة العامة في js/khata-content.js. يُحمَّل قبل admin.js.
   ===================================================================== */
(() => {
  'use strict';
  const K = window.BAYAN_KHATA_API, CORE = window.BAYAN_KHATA || [], START = window.BAYAN_KHATA_START;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, el = document) => el.querySelector(s);
  const C = () => window.BayanAdminCtx;
  const TABS = [['khata', 'اصطد الخطأ', 'المحتوى']];
  const ICONS = { khata: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>' };
  const need014 = (e) => (/khata_items|relation|PGRST205|schema cache|404/.test(String((e && e.message) || e))
    ? 'الجدول غير موجود بعد: نفّذ الملف supabase/014_admin_khata.sql في Supabase (SQL Editor).' : C().msg(e));
  const fmtDay = (d) => (d ? new Date(d + 'T00:00:00Z').toLocaleDateString('ar-DZ', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) : '—');

  /* ------------------------------------------------ الحالة */
  let overlay = {}, loaded = false, F = { st: '', lv: '', q: '' }, E = null, err = '';
  const merged = () => K.merge(CORE, overlay);
  const idsOf = () => merged().list.map((c) => c.id).concat(merged().broken.map((b) => b.id));

  /* ------------------------------------------------ التخزين */
  const api = {
    async load() {
      if (!C().cloud) { overlay = K.cached(); return; }
      const rows = await C().w('/rest/v1/khata_items?select=id,data,enabled,publish_on&order=created_at.asc');
      overlay = K.rows2overlay(rows);
    },
    async put(id, row) {
      const rec = { id, data: row.data || null, enabled: row.enabled !== false, publish_on: row.publish_on || null };
      if (C().cloud) await C().w('/rest/v1/khata_items?on_conflict=id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: [rec] });
      else { const o = K.cached(); o[id] = { data: rec.data, enabled: rec.enabled, publish_on: rec.publish_on }; localStorage.setItem(K.LS_LOCAL, JSON.stringify(o)); }
      overlay[id] = { data: rec.data, enabled: rec.enabled, publish_on: rec.publish_on };
    },
    async drop(id) {
      if (C().cloud) await C().w(`/rest/v1/khata_items?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
      else { const o = K.cached(); delete o[id]; localStorage.setItem(K.LS_LOCAL, JSON.stringify(o)); }
      delete overlay[id];
    },
  };
  const run = (fn, ok) => C().run(async () => { try { await fn(); } catch (e) { throw new Error(need014(e)); } }, ok);

  /* ------------------------------------------------ القائمة */
  const statusOf = (c, today) => {
    if (c.enabled === false) return ['off', '🚫 مخفي'];
    if (c.publishOn && c.publishOn > today) return ['sch', `⏰ مجدول ${c.publishOn}`];
    return ['on', '🟢 منشور'];
  };
  const matches = (c, today) => {
    const st = statusOf(c, today)[0];
    if (F.lv && c.level !== F.lv) return false;
    if (F.st === 'on' && st !== 'on') return false;
    if (F.st === 'sch' && st !== 'sch') return false;
    if (F.st === 'off' && st !== 'off') return false;
    if (F.st === 'custom' && c.core) return false;
    if (F.st === 'edited' && !c.edited) return false;
    if (F.q && ![c.id, c.topic, c.trap, c.task, ...c.steps].join(' ').toLowerCase().includes(F.q.toLowerCase())) return false;
    return true;
  };
  async function list() {
    C().frame('<div class="skeleton"></div>');
    if (!loaded) { try { await api.load(); loaded = true; err = ''; } catch (e) { err = need014(e); overlay = {}; } }
    const today = K.today(), m = merged(), vis = K.visible(m.list, today), w = K.weekNo(START);
    const cur = K.featured(vis, START, w), nextSch = m.list.filter((c) => c.enabled !== false && c.publishOn && c.publishOn > today).sort((a, b) => (a.publishOn < b.publishOn ? -1 : 1));
    const can = C().canEdit(), rows = m.list.filter((c) => matches(c, today));
    const n = (f) => m.list.filter(f).length;
    const html = rows.map((c) => {
      const [cls, label] = statusOf(c, today);
      return `<article class="qrow ${cls === 'off' ? 'off' : c.core ? (c.edited ? 'edited' : '') : 'custom'}">
        <div class="qhead"><code>${esc(c.id)}</code><span class="badge">${esc(K.LEVELS[c.level] || c.level)}</span><span>${esc(c.topic)}</span>
          <span class="badge ${cls === 'on' ? 'cu' : cls === 'sch' ? 'ed' : 'off'}">${label}</span>${cur && cur.id === c.id ? '<span class="badge gen">🎯 تحدّي هذا الأسبوع</span>' : ''}
          ${c.core ? '<span class="badge">أصلي</span>' : '<span class="badge cu">مضاف</span>'}${c.edited ? '<span class="badge ed">معدَّل</span>' : ''}</div>
        <div class="qbody">${window.BAYAN.tex(c.task)}</div>
        <p class="small-muted">الفخ: ${window.BAYAN.tex(c.trap)} — الخطأ في السطر ${c.wrong + 1} من ${c.steps.length}</p>
        <div class="acts">
          <button data-kh="preview" data-id="${esc(c.id)}">👁 معاينة</button>
          ${can ? `<button data-kh="edit" data-id="${esc(c.id)}">✏️ تعديل</button><button data-kh="dup" data-id="${esc(c.id)}">⧉ نسخ كتحدٍّ جديد</button>
            <button data-kh="toggle" data-id="${esc(c.id)}">${c.enabled === false ? '✅ إظهار' : '⏸ إخفاء'}</button>
            ${c.edited ? `<button data-kh="revert" data-id="${esc(c.id)}">↩ استرجاع الأصل</button>` : ''}
            ${c.core ? '' : `<button class="danger" data-kh="del" data-id="${esc(c.id)}">🗑 حذف</button>`}` : ''}
        </div></article>`;
    }).join('');
    const sel = (v, t, cur_) => `<option value="${esc(v)}" ${v === cur_ ? 'selected' : ''}>${esc(t)}</option>`;
    C().frame(`${C().readOnly()}
      ${err ? `<p class="note warn">${esc(err)} إلى ذلك الحين تُعرض التحديات الأصلية فقط.</p>` : ''}
      <div class="kpis">
        <div class="kpi"><b>${m.list.length}</b><small>تحدياً في البنك</small></div>
        <div class="kpi"><b>${vis.length}</b><small>منشوراً الآن</small></div>
        <div class="kpi"><b>${n((c) => c.enabled !== false && c.publishOn && c.publishOn > today)}</b><small>مجدولاً</small></div>
        <div class="kpi"><b>${n((c) => c.enabled === false)}</b><small>مخفياً</small></div>
        <div class="kpi"><b>${n((c) => !c.core)}</b><small>أضفته أنت</small></div>
        <div class="kpi"><b>${n((c) => c.edited)}</b><small>أصلياً عدّلته</small></div>
      </div>
      <section class="panel"><h2>🎯 تحدّي هذا الأسبوع</h2>
        ${cur ? `<p><b>${esc(cur.topic)}</b> <code>${esc(cur.id)}</code> — ${esc(K.LEVELS[cur.level] || '')}. ${cur.publishOn ? `مجدول لهذا الأسبوع (من ${esc(fmtDay(cur.publishOn))}).` : 'من الدوران الأسبوعي على التحديات غير المجدولة.'}</p>` : '<p class="muted">لا تحدٍّ منشور: أضف تحدياً أو أظهر مخفياً.</p>'}
        ${nextSch.length ? `<p class="small-muted">التالي المجدول: <b>${esc(nextSch[0].topic)}</b> يظهر ${esc(fmtDay(nextSch[0].publishOn))}.</p>` : '<p class="small-muted">لا تحدٍّ مجدول. جدولة تحدٍّ بتاريخ تجعله تحدّي ذلك الأسبوع بدل الدوران.</p>'}
        <p class="small-muted">الأسبوع يبدأ كل إثنين. بلا جدولة يدور التحدي الأسبوعي على التحديات المنشورة غير المجدولة بالترتيب.</p>
      </section>
      ${m.broken.length ? `<section class="panel"><h2>⚠ تعديلات معطوبة (${m.broken.length})</h2><p class="muted">الصفحة تتجاهلها (وتعرض الأصل إن وُجد) حتى تُصلحها.</p>${m.broken.map((x) => `<p class="err"><code dir="ltr">${esc(x.id)}</code> — ${esc(x.errors.join(' • '))} ${can ? `<button class="sm" data-kh="fixbad" data-id="${esc(x.id)}">إصلاح</button>` : ''}</p>`).join('')}</section>` : ''}
      <div class="toolbar">
        <label class="grow">بحث<input id="khQ" value="${esc(F.q)}" placeholder="موضوع، معرّف، نص…"></label>
        <label>المستوى<select id="khL">${sel('', 'الكل', F.lv)}${Object.entries(K.LEVELS).map(([k, v]) => sel(k, v, F.lv)).join('')}</select></label>
        <label>الحالة<select id="khS">${[['', 'الكل'], ['on', 'منشور'], ['sch', 'مجدول'], ['off', 'مخفي'], ['custom', 'مضاف'], ['edited', 'معدَّل']].map(([v, t]) => sel(v, t, F.st)).join('')}</select></label>
        <button class="sm" data-kh="export">⬇ تصدير JSON</button>
      </div>
      <p class="small-muted">${rows.length} تحدياً مطابقاً من أصل ${m.list.length}.</p>
      <div class="qlist">${html || '<p class="muted">لا توجد تحديات مطابقة.</p>'}</div>`,
    can ? '<button class="btn gold" data-kh="new">＋ تحدٍّ جديد</button>' : '');
    $('#khQ').addEventListener('input', (e) => { F.q = e.target.value; clearTimeout(list.t); list.t = setTimeout(() => { if (!$('#khQ')) return; list(); }, 300); });
    $('#khL').addEventListener('change', (e) => { F.lv = e.target.value; list(); });
    $('#khS').addEventListener('change', (e) => { F.st = e.target.value; list(); });
  }

  /* ------------------------------------------------ المحرّر (نافذة بمعاينة حية) */
  const blank = () => ({ level: '3AS', topic: '', trap: '', task: '', steps: ['', '', ''], wrong: 0, why: '', fix: '' });
  const field = (k, label, val, rows = 2, hint = '') => `<label class="qe-field">${label}<textarea data-kf="${k}" rows="${rows}" spellcheck="false" dir="auto">${esc(val)}</textarea>${hint ? `<small class="small-muted">${hint}</small>` : ''}</label>`;
  const stepsHtml = () => E.d.steps.map((s, i) => `<div class="kh-ed-step" data-i="${i}">
      <label class="kh-ed-bad" title="هذا هو السطر الخاطئ"><input type="radio" name="khWrong" value="${i}" ${E.d.wrong === i ? 'checked' : ''}> <span>${E.d.wrong === i ? '❌ الخاطئ' : `سطر ${i + 1}`}</span></label>
      <textarea data-ks="${i}" rows="2" spellcheck="false" dir="auto" aria-label="السطر ${i + 1}">${esc(s)}</textarea>
      <span class="kh-ed-mv"><button type="button" class="sm" data-kh="up" data-i="${i}" aria-label="أعلى">↑</button><button type="button" class="sm" data-kh="down" data-i="${i}" aria-label="أسفل">↓</button><button type="button" class="sm danger" data-kh="rmstep" data-i="${i}" aria-label="حذف">✕</button></span>
    </div>`).join('');
  function openEditor(id, base, mode) {
    // mode: 'new' | 'edit'
    const row = id && overlay[id] ? overlay[id] : null;
    E = { mode, id: id || '', core: !!id && CORE.some((c) => c.id === id), d: K.clean(base), enabled: row ? row.enabled !== false : true,
      publishOn: row && !CORE.some((c) => c.id === id) ? row.publish_on || '' : '', sched: !!(row && row.publish_on && !CORE.some((c) => c.id === id)), ack: false };
    if (!Number.isInteger(E.d.wrong)) E.d.wrong = 0;
    const d = document.createElement('dialog'); d.className = 'xe-dlg am-dlg kh-dlg';
    d.innerHTML = `<div class="pv-bar"><b>${mode === 'new' ? 'تحدٍّ جديد' : `تعديل <code dir="ltr">${esc(E.id)}</code>`}</b><span><button class="sm" data-kh="close">✕ إغلاق</button></span></div>
      <div class="kh-ed">
        <form class="kh-form" autocomplete="off" onsubmit="return false">
          ${mode === 'new' ? `<label class="qe-field">المعرّف (لاتيني صغير، أرقام، شرطات — يُستعمل في رابط المشاركة ولا يتغيّر بعد الحفظ)<input type="text" id="khId" value="${esc(E.id)}" dir="ltr" spellcheck="false" placeholder="ln-domaine"></label>` : ''}
          <div class="grid2"><label>المستوى<select data-kf="level">${Object.entries(K.LEVELS).map(([k, v]) => `<option value="${k}" ${E.d.level === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
          <label>الموضوع<input type="text" data-kf="topic" value="${esc(E.d.topic)}" placeholder="الدالة اللوغاريتمية" dir="auto"></label></div>
          ${field('task', 'المسألة', E.d.task, 3, 'الصيغ بين $…$ (KaTeX)، مثل <code dir="ltr">$\\ln(x-1)$</code>')}
          <fieldset class="kh-steps-ed"><legend>أسطر الحل (3 إلى 6) — حدّد بالزر الدائري <b>السطر الخاطئ الوحيد</b></legend><div id="khSteps">${stepsHtml()}</div>
            <button type="button" class="sm" data-kh="addstep">＋ سطر</button></fieldset>
          ${field('trap', 'الفخّ (الخطأ الشائع)', E.d.trap, 1)}
          ${field('why', 'لماذا هو خاطئ؟', E.d.why, 2)}
          ${field('fix', 'الصواب', E.d.fix, 2)}
          <fieldset class="kh-pub"><legend>النشر</legend>
            <label class="chk"><input type="checkbox" id="khEn" ${E.enabled ? 'checked' : ''}> منشور (أزل العلامة لإخفائه عن التلاميذ)</label>
            ${E.core ? '<p class="small-muted">تحدٍّ أصلي: يدخل الدوران الأسبوعي. للجدولة انسخه كتحدٍّ جديد.</p>' : `
            <label class="chk"><input type="radio" name="khSch" value="0" ${E.sched ? '' : 'checked'}> يدخل الدوران الأسبوعي فور نشره</label>
            <label class="chk"><input type="radio" name="khSch" value="1" ${E.sched ? 'checked' : ''}> جدولة: يظهر في تاريخ <input type="date" id="khDate" value="${esc(E.publishOn)}"></label>
            <p class="small-muted" id="khSchNote"></p>`}
          </fieldset>
          <div id="khMsgs"></div>
          <div class="acts"><button type="button" class="btn gold" id="khSave" data-kh="save">💾 حفظ</button><button type="button" data-kh="close">إلغاء</button></div>
        </form>
        <aside class="kh-pv"><p class="small-muted">👁 معاينة حية كما يراها التلميذ (جرّب الضغط على الأسطر؛ لا شيء يُحتسب):</p>
          <iframe id="khFrame" title="معاينة" src="khata.html?draft=1" loading="eager"></iframe></aside>
      </div>`;
    document.body.appendChild(d);
    d.addEventListener('close', () => { E = null; d.remove(); try { localStorage.removeItem(K.LS_DRAFT); } catch { /* */ } });
    d.addEventListener('cancel', (e) => { if (!confirm('إغلاق المحرّر دون حفظ؟')) e.preventDefault(); });
    d.addEventListener('input', onInput);
    d.addEventListener('change', onInput);
    d.showModal(); check(true);
  }
  const readForm = (d) => {
    $$('[data-kf]', d).forEach((el) => { E.d[el.dataset.kf] = el.value; });
    E.d.steps = $$('[data-ks]', d).map((el) => el.value);
    const r = $('input[name="khWrong"]:checked', d); E.d.wrong = r ? Number(r.value) : NaN;
    const id = $('#khId', d); if (id) E.id = id.value.trim();
    E.enabled = $('#khEn', d).checked;
    const sr = $('input[name="khSch"]:checked', d); E.sched = !!sr && sr.value === '1';
    const dt = $('#khDate', d); E.publishOn = dt ? dt.value : '';
    const ack = $('#khAck', d); E.ack = ack ? ack.checked : false;
  };
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const dlg = () => $('.kh-dlg');
  let tm = 0;
  function onInput(ev) {
    const d = dlg(); if (!d || !E) return;
    if (ev && ev.target && ev.target.name === 'khWrong') { readForm(d); $$('.kh-ed-bad span', d).forEach((s, i) => { s.textContent = E.d.wrong === i ? '❌ الخاطئ' : `سطر ${i + 1}`; }); }
    else readForm(d);
    clearTimeout(tm); tm = setTimeout(() => check(false), 350);
  }
  /* أخطاء وملاحظات المحرّر الحالي */
  function problems() {
    const c = K.clean(E.d), errors = K.errors(c, E.mode === 'new' ? { id: E.id, ids: idsOf() } : {}), warns = K.warnings(c);
    if (!E.core && E.sched) {
      if (!K.validDate(E.publishOn)) errors.push('اختر تاريخ النشر للجدولة.');
    }
    return { c, errors, warns };
  }
  function check(first) {
    const d = dlg(); if (!d || !E) return;
    const { c, errors, warns } = problems();
    const wk = !E.core && E.sched && K.validDate(E.publishOn) ? K.weekStart(START, Math.max(0, Math.floor((Date.parse(E.publishOn + 'T00:00:00Z') - Date.parse(START + 'T00:00:00Z')) / (7 * 864e5)))) : '';
    const note = $('#khSchNote', d);
    if (note) {
      if (!wk) note.textContent = '';
      else {
        const wn = Math.floor((Date.parse(E.publishOn + 'T00:00:00Z') - Date.parse(START + 'T00:00:00Z')) / (7 * 864e5)), end = K.addDays(wk, 7);
        const others = merged().list.filter((x) => x.id !== E.id && x.enabled !== false && x.publishOn && x.publishOn >= wk && x.publishOn < end);
        note.textContent = wn < 0 ? 'التاريخ قبل بداية العدّ الأسبوعي: سيُعتبر في الأسبوع الأول.' : `سيكون تحدّي أسبوع الإثنين ${wk}${E.publishOn < K.today() ? ' (التاريخ في الماضي: يظهر فور الحفظ)' : ''}.${others.length ? ` تنبيه: «${others.map((x) => x.topic).join('»، «')}» مجدول في الأسبوع نفسه، وسيُعرض الأحدث تاريخاً.` : ''}`;
      }
    }
    const box = $('#khMsgs', d);
    box.innerHTML = `${errors.length ? `<div class="errs"><b>لا يمكن الحفظ بعد:</b><ul>${errors.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div>`
      : '<p class="note ok">✓ البنية سليمة: صيغ KaTeX صحيحة، وسطر خاطئ واحد رقمه ' + (c.wrong + 1) + '.</p>'}
      ${warns.length ? `<div class="note warn"><b>تنبيه:</b><ul>${warns.map((m) => `<li>${esc(m)}</li>`).join('')}</ul><label class="chk"><input type="checkbox" id="khAck" ${E.ack ? 'checked' : ''}> راجعتُها: السطر المحدَّد وحده هو الخاطئ</label></div>` : ''}`;
    $('#khSave', d).disabled = !!errors.length || (warns.length > 0 && !E.ack);
    // المعاينة: المسودة في التخزين المحلي ثم إعادة تحميل الإطار (نفس الأصل، فنفس التخزين)
    const fr = $('#khFrame', d);
    try {
      if (!errors.length) {
        localStorage.setItem(K.LS_DRAFT, JSON.stringify(c));
        if (!first && fr.contentWindow) fr.contentWindow.location.reload();
      } else if (!first) localStorage.removeItem(K.LS_DRAFT);
    } catch { /* */ }
  }
  /* يُستدعى من زر «حفظ» */
  async function save() {
    const d = dlg(); if (!d || !E) return;
    readForm(d);
    const { c, errors, warns } = problems();
    if (errors.length || (warns.length && !E.ack)) return check(false);
    const id = E.id, row = { data: c, enabled: E.enabled, publish_on: !E.core && E.sched ? E.publishOn : null };
    if (E.core && JSON.stringify(c) === JSON.stringify(K.clean(CORE.find((x) => x.id === id)))) row.data = null;   // مطابق للأصل: لا نخزّن نسخة
    const ok = await run(() => api.put(id, row), 'حُفظ التحدي ✔');
    if (ok) { d.close(); list(); }
  }

  /* ------------------------------------------------ معاينة سريعة لتحدٍّ قائم */
  function previewDialog(c) {
    try { localStorage.setItem(K.LS_DRAFT, JSON.stringify(K.clean(c))); } catch { /* */ }
    const d = document.createElement('dialog'); d.className = 'xe-dlg am-dlg';
    d.innerHTML = `<div class="pv-bar"><b>معاينة <code dir="ltr">${esc(c.id)}</code> كما يراها التلميذ</b><button class="sm" data-kh="close">✕ إغلاق</button></div><iframe class="kh-pvf" src="khata.html?draft=1" title="معاينة"></iframe>`;
    document.body.appendChild(d);
    d.addEventListener('close', () => { d.remove(); try { localStorage.removeItem(K.LS_DRAFT); } catch { /* */ } });
    d.showModal();
  }

  /* ------------------------------------------------ الإجراءات */
  const byId = (id) => merged().list.find((c) => c.id === id);
  const uniqueId = (base) => { let i = 2, id = base.slice(0, 54) + '-copie'; const ids = idsOf(); while (ids.includes(id)) id = `${base.slice(0, 50)}-copie${i++}`; return id; };
  const ACT = {
    new: () => openEditor('', blank(), 'new'),
    edit: (el) => { const c = byId(el.dataset.id); if (c) openEditor(c.id, c, 'edit'); },
    fixbad: (el) => { const b = merged().broken.find((x) => x.id === el.dataset.id); if (b) openEditor(b.id, { ...blank(), ...b.data }, 'edit'); },
    dup: (el) => { const c = byId(el.dataset.id); if (!c) return; openEditor('', { ...c, topic: c.topic }, 'new'); const i = $('#khId'); if (i) { i.value = uniqueId(c.id); E.id = i.value; check(false); } },
    preview: (el) => { const c = byId(el.dataset.id); if (c) previewDialog(c); },
    toggle: async (el) => {
      const c = byId(el.dataset.id); if (!c) return;
      const r = overlay[c.id];
      if (c.enabled !== false && !confirm(`إخفاء «${c.topic}» عن التلاميذ؟ (يمكن إظهاره لاحقاً)`)) return;
      await run(() => api.put(c.id, { data: r ? r.data : null, enabled: c.enabled === false, publish_on: r ? r.publish_on : null }), c.enabled === false ? 'أُظهر التحدي' : 'أُخفي التحدي');
      list();
    },
    revert: async (el) => {
      const c = byId(el.dataset.id), r = overlay[c.id];
      if (!confirm(`استرجاع النص الأصلي لـ «${c.topic}»؟ تُلغى تعديلاتك عليه.`)) return;
      await run(() => (r && r.enabled === false ? api.put(c.id, { data: null, enabled: false, publish_on: null }) : api.drop(c.id)), 'عاد التحدي إلى أصله');
      list();
    },
    del: async (el) => {
      const c = byId(el.dataset.id);
      if (prompt(`سيُحذف «${c.topic}» نهائياً (أصوات التلاميذ عليه تبقى في الإحصاءات). للتأكيد اكتب: حذف`) !== 'حذف') return;
      await run(() => api.drop(c.id), 'حُذف التحدي'); list();
    },
    export: () => C().download(`bayan-khata-${C().stamp()}.json`, { overlay, challenges: merged().list.map((c) => ({ ...K.clean(c), id: c.id, enabled: c.enabled, publish_on: c.publishOn, core: c.core })) }),
    addstep: () => { if (!E || E.d.steps.length >= K.STEPS[1]) return; readForm(dlg()); E.d.steps.push(''); $('#khSteps', dlg()).innerHTML = stepsHtml(); check(false); },
    rmstep: (el) => { if (!E || E.d.steps.length <= 1) return; readForm(dlg()); const i = +el.dataset.i; E.d.steps.splice(i, 1); if (E.d.wrong === i) E.d.wrong = NaN; else if (E.d.wrong > i) E.d.wrong--; $('#khSteps', dlg()).innerHTML = stepsHtml(); check(false); },
    up: (el) => move(+el.dataset.i, -1), down: (el) => move(+el.dataset.i, 1),
    save, close: (el) => { const d = el.closest('dialog'); if (d === dlg() && E && !confirm('إغلاق المحرّر دون حفظ؟')) return; d.close(); },
  };
  function move(i, dir) {
    if (!E) return; readForm(dlg());
    const j = i + dir, s = E.d.steps; if (j < 0 || j >= s.length) return;
    [s[i], s[j]] = [s[j], s[i]];
    if (E.d.wrong === i) E.d.wrong = j; else if (E.d.wrong === j) E.d.wrong = i;
    $('#khSteps', dlg()).innerHTML = stepsHtml(); check(false);
  }
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-kh]'); if (!el || el.disabled) return; const f = ACT[el.dataset.kh]; if (f) { e.preventDefault(); f(el); } });

  window.BayanAdminKhata = { TABS, ICONS, render: () => { loaded = false; list(); }, _problems: problems };
})();
