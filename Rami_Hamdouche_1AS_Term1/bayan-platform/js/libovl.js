/* =====================================================================
   منصة البيان — «طبقة التحرير» فوق مكتبة الأساتذة وبنك التمارين (libovl)
   المكتبة والبنك ملفّان ثابتان يولّدهما build.py (catalog.json و exercises.json).
   ما يعدّله المشرف من بوابة الإدارة يُحفظ في Supabase (الترحيل 008) ويُدمج هنا فوق الملفين
   لحظة فتح الصفحة: إخفاء، تعديل، أو إضافة مواضيع وتمارين جديدة — دون إعادة بناء ولا نشر.
   دون قاعدة بيانات (BAYAN_OFFLINE / الوضع المحلي) تُقرأ الطبقة من localStorage: bayan.lib.local
   ===================================================================== */
(function () {
  'use strict';
  const B = window.BAYAN || {}, CFG = B.config || {};
  const ONLINE = !!(CFG.supabaseUrl && CFG.supabaseKey);
  const LOCAL = 'bayan.lib.local', CACHE = 'bayan.lib.cache';
  const EMPTY = () => ({ docs: {}, exos: {} });
  const rd = (s, k) => { try { return JSON.parse(s.getItem(k) || 'null'); } catch { return null; } };
  const wr = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch { /* ممتلئ أو محظور */ } };

  /* قراءة الطبقة (تُخزَّن دقيقة واحدة في الجلسة؛ fresh=true يتجاوز التخزين) */
  async function load(fresh) {
    if (!ONLINE) return rd(localStorage, LOCAL) || EMPTY();
    const c = rd(sessionStorage, CACHE);
    if (!fresh && c && Date.now() - c.t < 60000) return c.o;
    try {
      const r = await fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/lib_overlay', {
        method: 'POST', headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + CFG.supabaseKey, 'Content-Type': 'application/json' }, body: '{}' });
      if (!r.ok) throw new Error(r.status);                    // الترحيل 008 لم يُنفَّذ بعد: لا طبقة
      const o = await r.json() || EMPTY();
      o.docs = o.docs || {}; o.exos = o.exos || {};
      wr(sessionStorage, CACHE, { t: Date.now(), o });
      return o;
    } catch { return (c && c.o) || EMPTY(); }
  }
  const forget = () => { try { sessionStorage.removeItem(CACHE); } catch { /* */ } };

  /* موضوع من الطبقة → بطاقة فهرس كاملة كالتي يولّدها build.py */
  function docCard(id, o, base) {
    const m = o.meta || {}, f = o.files || {};
    return {
      ...(base || {}), ...m, id,
      previews: f.previews || (base && base.previews) || { sujet: [], corrige: [] },
      zip: f.zip || (base && base.zip) || '', zipSize: f.zipSize || (base && base.zipSize) || 0,
      pages: f.pages || (base && base.pages) || { sujet: (f.previews || {}).sujet?.length || 1, corrige: (f.previews || {}).corrige?.length || 0 },
      base: f.base || (base && base.base) || '', urls: f.urls || null,
      pdf: f.pdf || (base && base.pdf) || null,
      verified: (base && base.verified) || { texlive: m.texlive || '—', date: (o.at || '').slice(0, 10) },
      engine: m.engine || (base && base.engine) || 'xelatex',
      hasCorrige: f.previews ? !!(f.previews.corrige || []).length : (base ? base.hasCorrige : false),
      admin: { status: o.status, origin: o.origin, at: o.at },
    };
  }
  /* فهرس المكتبة: إخفاء ما أُخفي، دمج التعديلات، إضافة المواضيع الجديدة (الأحدث أولاً) */
  function applyCatalog(templates, ov, keepHidden) {
    const D = (ov && ov.docs) || {};
    const out = [];
    for (const t of templates) {
      const o = D[t.id];
      if (!o) { out.push(t); continue; }
      if (o.status === 'hidden' && !keepHidden) continue;
      out.push(docCard(t.id, o, t));
    }
    const fresh = Object.entries(D).filter(([id, o]) => !templates.some((t) => t.id === id) && (keepHidden || o.status === 'published'))
      .sort((a, b) => String(b[1].at || '').localeCompare(String(a[1].at || '')))
      .map(([id, o]) => docCard(id, o, null));
    return [...fresh, ...out];
  }
  /* بنك المُركِّب: نفس المنطق للتمارين. تعديل النص يُسقط صورة المعاينة القديمة (تُعرض معاينة نصية) */
  function applyExercises(data, ov, keepHidden) {
    const E = (ov && ov.exos) || {}, D = (ov && ov.docs) || {};
    const docs = { ...data.docs };
    for (const [id, o] of Object.entries(D)) {
      if (o.status === 'hidden' && !keepHidden) { delete docs[id]; continue; }
      const m = o.meta || {};
      docs[id] = { ...(docs[id] || {}), ...['title', 'level', 'stream', 'term', 'type', 'design', 'difficulty'].reduce((a, k) => (m[k] != null ? { ...a, [k]: m[k] } : a), {}) };
    }
    const exercises = [];
    const hiddenDoc = (x) => D[x.doc] && D[x.doc].status === 'hidden' && !keepHidden;
    for (const x of data.exercises) {
      const o = E[x.id];
      if (hiddenDoc(x)) continue;
      if (!o) { exercises.push(x); continue; }
      if (o.status === 'hidden' && !keepHidden) continue;
      const d = o.data || {};
      const y = { ...x, ...d, admin: { status: o.status, origin: o.origin, at: o.at } };
      if (d.tex != null && d.tex !== x.tex) { y.img = d.img || null; y.imgS = d.imgS || null; y.imgH = d.imgH || x.imgH; y.edited = true; }
      exercises.push(y);
    }
    for (const [id, o] of Object.entries(E)) {
      if (data.exercises.some((x) => x.id === id) || (o.status !== 'published' && !keepHidden)) continue;
      const d = o.data || {};
      if (!docs[o.doc]) docs[o.doc] = { title: d.docTitle || 'بنك البيان — تمارين مضافة', level: d.level || '3AS', stream: d.stream || '', term: d.term || '', type: 'تمارين', macros: '' };
      exercises.push({ n: d.n || '', points: '', questions: '', chapters: [], hasSolution: /\\begin\{solution\}/.test(d.tex || ''), ...d, id, doc: o.doc, added: true, admin: { status: o.status, origin: o.origin, at: o.at } });
    }
    return { ...data, docs, exercises };
  }
  /* رابط ملف موضوع: ثابت (asatida/t/<id>/) أو من الحاوية (files.base) */
  const fileUrl = (t, name, BASE = 'asatida/') => (t.urls && t.urls[name] ? t.urls[name] : t.base ? t.base.replace(/\/?$/, '/') + name : `${BASE}t/${t.id}/${name}`);

  window.BayanLib = { ONLINE, LOCAL, load, forget, applyCatalog, applyExercises, docCard, fileUrl };
})();
