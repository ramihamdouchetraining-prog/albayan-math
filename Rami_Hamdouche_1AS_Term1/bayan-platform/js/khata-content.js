/* =====================================================================
   «اصطد الخطأ» — طبقة «تعديلات المشرف» فوق التحديات الأصلية (khata-data.js)
   ---------------------------------------------------------------------
   الأصل: window.BAYAN_KHATA (ملف ثابت، يبقى احتياطاً دائماً: دون اتصال، أو حين لا تعديلات).
   التعديلات: جدول khata_items في Supabase (supabase/014_admin_khata.sql)،
     overlay[id] = { data: null | {level, topic, trap, task, steps, wrong, why, fix},
                     enabled: bool, publish_on: null | 'YYYY-MM-DD' }
     • id موجود في الأصل  → data (إن وُجدت) تحلّ محل الأصل، وenabled=false يُخفيه. لا جدولة للأصلي.
     • id جديد            → تحدٍّ أضافه المشرف؛ publish_on = أول يوم يظهر فيه.
   القاعدة: أي تعديل معطوب يُتجاهل (يبقى الأصل، أو لا يظهر التحدي الجديد) فلا ينكسر اللعب أبداً.
   تحدّي الأسبوع: إن وُجد تحدٍّ مجدول يقع تاريخه ضمن الأسبوع فهو تحدّي الأسبوع، وإلا الدوران المعتاد
   على التحديات غير المجدولة (فيبقى السلوك كما كان تماماً حين لا تعديلات).
   BAYAN_KHATA_API = { LEVELS, errors, warnings, texErrors, clean, merge, visible, featured, weekStart,
                       cached, load, localKey, ... }
   ===================================================================== */
(() => {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const K = {};
  const DAY = 864e5;
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

  K.LEVELS = { '4AM': 'الرابعة متوسط', '1AS': 'الأولى ثانوي', '2AS': 'الثانية ثانوي', '3AS': 'البكالوريا' };
  K.ID_RE = /^[a-z0-9][a-z0-9-]{1,59}$/;
  K.DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  K.STEPS = [3, 6];
  K.LS_CACHE = 'bayan.khata.overlay';   // آخر تعديلات جُلبت من الخادم (للعمل دون اتصال)
  K.LS_LOCAL = 'bayan.khata.local';     // وضع المعاينة المحلي للبوابة (دون قاعدة بيانات)
  K.LS_DRAFT = 'bayan.khata.draft';     // مسودة المحرّر لمعاينتها في khata.html?draft=1
  K.TEXT_FIELDS = ['task', 'trap', 'why', 'fix'];

  /* ---------------- التاريخ (بتوقيت UTC كما في الخادم current_date) ---------------- */
  const ymd = (ms) => new Date(ms).toISOString().slice(0, 10);
  K.today = (now = Date.now()) => ymd(now);
  K.validDate = (s) => K.DATE_RE.test(s || '') && ymd(Date.parse(s + 'T00:00:00Z')) === s;
  K.weekStart = (start, w) => ymd(Date.parse(start + 'T00:00:00Z') + w * 7 * DAY);
  K.weekNo = (start, now = Date.now()) => Math.max(0, Math.floor((now - Date.parse(start + 'T00:00:00Z')) / (7 * DAY)));
  K.addDays = (d, n) => ymd(Date.parse(d + 'T00:00:00Z') + n * DAY);

  /* ---------------- KaTeX ---------------- */
  /* أخطاء الصيغ داخل نص واحد: $…$ مضمَّنة و $$…$$ مستقلة (نفس تقسيم العرض في khata.js) */
  K.texErrors = (s) => {
    const errs = [], text = String(s == null ? '' : s), kx = root.katex;
    text.split('$$').forEach((blk, j) => {
      const chk = (p, d) => {
        if (!kx) return;
        try { kx.renderToString(p, { throwOnError: true, displayMode: d, strict: 'ignore' }); }
        catch (e) { errs.push(`صيغة غير صالحة «${p.slice(0, 40)}»: ${String(e.message).replace(/^KaTeX parse error: /, '').slice(0, 90)}`); }
      };
      if (j % 2) return chk(blk, true);
      const parts = blk.split('$');
      if (parts.length % 2 === 0) errs.push('عدد علامات $ فردي: صيغة غير مغلقة.');
      parts.forEach((p, i) => { if (i % 2) chk(p, false); });
    });
    return errs;
  };

  /* ---------------- تنظيف وتحقق ---------------- */
  /* الشكل القانوني للتحدي (يُحفظ هذا فقط) */
  K.clean = (c) => {
    c = isObj(c) ? c : {};
    return {
      level: str(c.level), topic: str(c.topic), trap: str(c.trap), task: str(c.task),
      steps: Array.isArray(c.steps) ? c.steps.map((s) => (typeof s === 'string' ? s.trim() : '')) : [],
      wrong: Number.isInteger(c.wrong) ? c.wrong : (c.wrong === '' || c.wrong == null ? NaN : Number(c.wrong)),
      why: str(c.why), fix: str(c.fix),
    };
  };
  const NAME = { task: 'نص المسألة', trap: 'الفخّ', why: 'لماذا؟', fix: 'الصواب', topic: 'الموضوع' };
  /* أخطاء تمنع الحفظ (وتجعل الصفحة تتجاهل التعديل). opts.ids: معرّفات أخرى موجودة، opts.id: معرّف هذا التحدي */
  K.errors = (raw, opts = {}) => {
    const c = K.clean(raw), e = [];
    if (opts.id !== undefined) {
      if (!K.ID_RE.test(opts.id || '')) e.push('المعرّف: حروف لاتينية صغيرة وأرقام وشرطات فقط (2 إلى 60)، ويبدأ بحرف أو رقم.');
      else if ((opts.ids || []).includes(opts.id)) e.push('هذا المعرّف مستعمل في تحدٍّ آخر: اختر معرّفاً فريداً.');
    }
    if (!K.LEVELS[c.level]) e.push('اختر مستوى التحدي.');
    if (c.topic.length < 2 || c.topic.length > 60) e.push('الموضوع: من 2 إلى 60 حرفاً.');
    if (c.task.length < 8) e.push('نص المسألة فارغ أو قصير جداً.');
    const n = c.steps.length;
    if (n < K.STEPS[0] || n > K.STEPS[1]) e.push(`أسطر الحل: من ${K.STEPS[0]} إلى ${K.STEPS[1]} أسطر (لديك ${n}).`);
    else if (c.steps.some((s) => s.length < 2)) e.push('يوجد سطر فارغ في الحل.');
    else if (new Set(c.steps).size !== n) e.push('سطران متطابقان في الحل: لا يمكن للتلميذ التمييز بينهما.');
    if (!Number.isInteger(c.wrong) || c.wrong < 0 || c.wrong >= Math.max(n, 1)) e.push('حدّد السطر الخاطئ (سطر واحد فقط، ورقمه ضمن أسطر الحل).');
    if (c.trap.length < 2) e.push('اكتب «الفخّ» (الخطأ الشائع الذي يقع فيه التلميذ).');
    if (c.why.length < 8) e.push('اكتب «لماذا؟»: شرح الخطأ (8 أحرف على الأقل).');
    if (c.fix.length < 2) e.push('اكتب «الصواب»: تصحيح السطر الخاطئ.');
    if (!e.length) {
      [['task', c.task], ['trap', c.trap], ['why', c.why], ['fix', c.fix], ...c.steps.map((s, i) => [`السطر ${i + 1}`, s])]
        .forEach(([k, v]) => { if (String(v).length > 700) e.push(`${NAME[k] || k}: طويل جداً (700 حرف على الأكثر).`); });
      [['نص المسألة', c.task], ...c.steps.map((s, i) => [`السطر ${i + 1}`, s]), ['الفخّ', c.trap], ['لماذا؟', c.why], ['الصواب', c.fix]]
        .forEach(([k, v]) => K.texErrors(v).forEach((m) => e.push(`${k}: ${m}`)));
    }
    return [...new Set(e)];
  };
  /* ملاحظات لا تمنع الحفظ لكنها تستحق نظرة: سطر آخر يحوي مساواة عددية خاطئة (فيتعدد الخطأ) */
  K.warnings = (raw) => {
    const c = K.clean(raw), w = [], M = root.BAYAN && root.BAYAN.mathcheck;
    if (!M) return w;
    c.steps.forEach((s, i) => {
      if (i !== c.wrong) M.falseEqualities(s).forEach((q) => w.push(`السطر ${i + 1} غير معلَّم كخاطئ لكنه يحوي «${q}» وهي لا تصحّ حسابياً: قد يصبح في الحل أكثر من خطأ.`));
    });
    M.falseEqualities(c.fix).forEach((q) => w.push(`«الصواب» يحوي «${q}» وهي لا تصحّ حسابياً.`));
    if (Number.isInteger(c.wrong) && c.steps[c.wrong] != null && /\$/.test(c.steps[c.wrong]) && c.steps[c.wrong].trim() === c.fix) w.push('«الصواب» مطابق للسطر الخاطئ نفسه.');
    return w;
  };

  /* ---------------- الدمج ---------------- */
  /* core: مصفوفة الأصل. overlay: { id: {data, enabled, publish_on} }.
     يعيد { list, broken }:  list = كل التحديات (للمشرف) بترتيب: الأصل ثم المضافة،
       وكل عنصر { ...حقول التحدي, id, core, edited, enabled, publishOn }.  */
  K.merge = (core, overlay) => {
    const ov = isObj(overlay) ? overlay : {};
    const coreIds = new Set((core || []).map((c) => c.id)), list = [], broken = [];
    const row = (c, r, isCore) => {
      const o = { ...clone(c), id: c.id, core: isCore, edited: false, enabled: true, publishOn: null };
      if (isObj(r)) {
        if (r.enabled === false) o.enabled = false;
        if (!isCore && K.validDate(r.publish_on)) o.publishOn = r.publish_on;
      }
      return o;
    };
    (core || []).forEach((c) => {
      const r = ov[c.id], o = row(c, r, true);
      if (isObj(r) && isObj(r.data)) {
        const errs = K.errors(r.data);
        if (errs.length) broken.push({ id: c.id, core: true, errors: errs, data: r.data });
        else { Object.assign(o, K.clean(r.data)); o.edited = true; }
      }
      list.push(o);
    });
    Object.entries(ov).forEach(([id, r]) => {
      if (coreIds.has(id) || !isObj(r) || !isObj(r.data)) return;
      const errs = K.errors(r.data, { id });
      if (errs.length) { broken.push({ id, core: false, errors: errs, data: r.data }); return; }
      list.push({ ...row({ id }, r, false), ...K.clean(r.data) });
    });
    return { list, broken };
  };
  /* ما يراه التلميذ الآن: مفعّل وحان موعده */
  K.visible = (list, today = K.today()) => list.filter((c) => c.enabled !== false && (!c.publishOn || c.publishOn <= today));
  /* تحدّي الأسبوع رقم w (0 = أسبوع START). vis: نتيجة visible */
  K.featured = (vis, start, w) => {
    if (!vis.length) return null;
    const a = K.weekStart(start, w), b = K.weekStart(start, w + 1);
    const sched = vis.filter((c) => c.publishOn && c.publishOn >= a && c.publishOn < b).sort((x, y) => (x.publishOn < y.publishOn ? 1 : -1));
    if (sched.length) return sched[0];
    const pool = vis.filter((c) => !c.publishOn);
    if (pool.length) return pool[w % pool.length];
    return vis.slice().sort((x, y) => (x.publishOn < y.publishOn ? 1 : -1))[0];
  };

  /* ---------------- القراءة: ذاكرة محلية ثم الخادم ---------------- */
  const rd = (k) => { try { return JSON.parse(root.localStorage.getItem(k) || 'null'); } catch { return null; } };
  const wr = (k, v) => { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } };
  const cfg = () => (root.BAYAN && root.BAYAN.config) || {};
  K.online = () => !!(cfg().supabaseUrl && cfg().supabaseKey);
  /* لا حاجة للشبكة: التعديلات المحفوظة آخر مرة (أو المحلية في وضع المعاينة) */
  K.cached = () => { const o = K.online() ? (rd(K.LS_CACHE) || {}).o : rd(K.LS_LOCAL); return isObj(o) ? o : {}; };
  K.rows2overlay = (rows) => { const o = {}; (rows || []).forEach((r) => { if (r && typeof r.id === 'string') o[r.id] = { data: r.data || null, enabled: r.enabled !== false, publish_on: r.publish_on || null }; }); return o; };
  /* يجلب التعديلات المنشورة (الخادم يُخفي المجدولة المستقبلية عن غير المشرفين). يعيد overlay أو null عند الفشل */
  K.load = async (token) => {
    if (!K.online()) return K.cached();
    try {
      const c = cfg(), fetcher = root.fetch;
      const r = await fetcher(c.supabaseUrl.replace(/\/$/, '') + '/rest/v1/khata_items?select=id,data,enabled,publish_on&order=created_at.asc',
        { headers: { apikey: c.supabaseKey, Authorization: 'Bearer ' + (token || c.supabaseKey) } });
      if (!r.ok) return null;                        // 404: الترحيل 014 لم يُنفَّذ بعد → الأصل فقط
      const o = K.rows2overlay(await r.json());
      wr(K.LS_CACHE, { at: Date.now(), o });
      return o;
    } catch { return null; }
  };

  root.BAYAN_KHATA_API = K;
  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})();
