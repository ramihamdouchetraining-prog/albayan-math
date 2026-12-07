/* =====================================================================
   فضاء 4 متوسط — طبقة «تعديلات المشرف» فوق المحتوى الأصلي (اللعبة + البوابة)
   ---------------------------------------------------------------------
   المحتوى الأصلي في book.js و bank-*.js. البوابة تحفظ فوقه (جدولا questions و settings بمستوى 4am):
     questions[id] = { skill, enabled, data: null | { k, d, q, ex, حقول النوع, fig? } }
     book     = { regions, series, skills, games }      (الحقول المعدَّلة فقط)
     settings = { bemCount, bemMinutes, missionSize, hearts, powers, heavy, rankingOpen,
                  announcement, tracks, badges, xpTitles }
     ranks    = [{ min, title, icon }]
   القاعدة: أي تعديل معطوب يُتجاهل، فتبقى اللعبة تعمل بالأصل.
   يُحمَّل بعد book.js و figs.js والبنوك وقبل store.js.
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN = window.BAYAN || {};
  const A = B.am = {};
  const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const fin = Number.isFinite;
  const str = v => (typeof v === 'string' ? v.trim() : '');
  /* نصوص قصيرة تدخل قوالب HTML/SVG مباشرة: بلا رموز وسوم */
  const safe = (v, max = 200) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/"/g, '”').replace(/&/g, '＆').trim().slice(0, max);
  const clampInt = (v, [a, b], d) => { const n = Math.round(Number(v)); return v !== '' && v != null && fin(n) ? Math.min(b, Math.max(a, n)) : d; };
  const uniq = a => new Set(a).size === a.length;
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  A.rng = rng;

  A.KINDS = ['qcm', 'tf', 'num', 'order', 'match', 'bins', 'spot', 'plot'];
  A.FIELDS = { qcm: ['o'], tf: ['a', 'trap'], num: ['a', 'unit', 'traps'], order: ['steps'], match: ['pairs'], bins: ['bins', 'items'], spot: ['lines', 'bad', 'fix'], plot: ['board', 'show', 'goal'] };
  A.LIMITS = { bemCount: [10, 30], bemMinutes: [10, 90], missionSize: [4, 12], hearts: [1, 5], power: [0, 5] };
  /* روابط رموز QR المطبوعة في الكتاب (لا تتغير بعد الطبع) */
  A.QR_BASE = 'https://albayan-math.vercel.app/4am.html';
  A.PRINTED_GAMES = ['euclid', 'balance', 'rope', 'treasure'];
  A.BOOK_PAGES = 200;

  const DEF = { tracks: clone(B.tracks), badges: clone(B.badges), xpTitles: clone(B.xpTitles) };
  A.defaults = DEF;

  /* =====================================================================
     الأشكال: وصف بيانات بدل SVG خام
     ===================================================================== */
  const lab = v => safe(v, 24);
  const pt = p => Array.isArray(p) && p.length === 2 && p.every(fin);
  const inBoard = (bd, p) => pt(p) && p[0] >= bd.x[0] && p[0] <= bd.x[1] && p[1] >= bd.y[0] && p[1] <= bd.y[1];
  const boardOk = bd => isObj(bd) && [bd.x, bd.y].every(r => Array.isArray(r) && r.length === 2 && r.every(Number.isInteger) && r[0] < r[1] && r[1] - r[0] <= 40 && r[0] <= 0 && r[1] >= 0);
  const cleanItems = (bd, items) => {
    const out = [], bad = [];
    (Array.isArray(items) ? items : []).forEach((it, i) => {
      if (!isObj(it)) return bad.push(i);
      const o = { t: it.t };
      if (it.c) o.c = String(it.c).replace(/[^a-z ]/g, '').slice(0, 20);
      if (it.l != null && it.l !== '') o.l = lab(it.l);
      ['dx', 'dy'].forEach(k => { if (fin(it[k])) o[k] = it[k]; });
      if (it.t === 'pt' && inBoard(bd, it.p)) o.p = it.p;
      else if ((it.t === 'seg' || it.t === 'vec') && inBoard(bd, it.a) && inBoard(bd, it.b)) { o.a = it.a; o.b = it.b; }
      else if (it.t === 'line' && fin(it.a) && fin(it.b)) { o.a = it.a; o.b = it.b; }
      else return bad.push(i);
      out.push(o);
    });
    return { items: out, bad };
  };
  const labs = (s, keys) => Object.fromEntries(keys.filter(k => s[k] != null && s[k] !== '').map(k => [k, lab(s[k])]));
  const letters = (v, n) => (Array.isArray(v) && v.length === n && v.every(x => str(x)) ? v.map(lab) : undefined);
  A.FIG_TYPES = ['rtri', 'thales', 'butterfly', 'circle', 'sphere', 'bars', 'board'];
  /* يعيد { svg } أو { error }. core: التحدي الأصلي (لإبقاء شكله حين لا يوجد وصف) */
  A.figure = (spec, core, coreBank) => {
    if (spec == null) return { svg: core && core.fig };
    if (!isObj(spec)) return { error: 'وصف الشكل غير صالح.' };
    const F = B.fig;
    try {
      switch (spec.t) {
        case 'none': return { svg: undefined };
        case 'copy': {
          const q = (coreBank || B.coreBank || []).find(x => x.id === spec.from);
          const src = q && (q.gen ? q.gen(rng(Number(spec.seed) || 1)) : q);
          return src && src.fig ? { svg: src.fig } : { error: 'التحدي الذي يُنسخ منه الشكل لا شكل له.' };
        }
        case 'rtri': { const o = labs(spec, ['h', 'w', 'hyp', 'angLabel']); if (spec.ang === 'B' || spec.ang === 'C') o.ang = spec.ang; const v = letters(spec.v, 3); if (v) o.v = v; return { svg: F.rtri(o) }; }
        case 'thales': { const o = labs(spec, ['ae', 'ab', 'ef', 'bc']); const k = Number(spec.k); if (k > 0.1 && k < 0.9) o.k = k; const v = letters(spec.v, 5); if (v) o.v = v; return { svg: F.thales(o) }; }
        case 'butterfly': return { svg: F.butterfly(labs(spec, ['ca', 'cd', 'cb', 'ce'])) };
        case 'circle': return { svg: F.circle(labs(spec, ['central', 'inscribed'])) };
        case 'sphere': return { svg: F.sphere(labs(spec, ['R', 'OH', 'r'])) };
        case 'bars': {
          const v = spec.values, f = spec.freq;
          if (!Array.isArray(v) || !Array.isArray(f) || v.length < 1 || v.length > 8 || v.length !== f.length || !f.every(x => Number.isInteger(x) && x >= 0 && x <= 40) || !f.some(x => x > 0)) return { error: 'مخطط الأعمدة: من 1 إلى 8 قيم، ولكل قيمة تكرار صحيح بين 0 و40.' };
          return { svg: F.bars({ values: v.map(lab), freq: f, xl: spec.xl ? lab(spec.xl) : undefined }) };
        }
        case 'board': {
          if (!boardOk(spec.board)) return { error: 'حدود المعلم في الشكل غير صالحة.' };
          const c = cleanItems(spec.board, spec.items);
          return c.bad.length ? { error: `عنصر في الشكل خارج المعلم أو ناقص (رقم ${c.bad[0] + 1}).` } : { svg: F.board(spec.board, c.items) };
        }
        default: return { error: 'نوع الشكل غير معروف.' };
      }
    } catch { return { error: 'تعذّر رسم الشكل.' }; }
  };

  /* =====================================================================
     التحقق البنيوي من تحدٍّ: قائمة أخطاء تمنع الحفظ (وتجعل اللعبة تتجاهل التعديل)
     ===================================================================== */
  A.typeable = v => fin(v) && Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-6 && /^-?\d+(\.\d+)?$/.test(String(v)) && String(Math.abs(v)).replace('.', '').length <= 7;
  A.errors = c => {
    const e = [], list = (v, a, b) => Array.isArray(v) && v.length >= a && v.length <= b;
    if (!A.KINDS.includes(c.k)) return ['نوع التحدي غير معروف.'];
    if (![1, 2, 3].includes(c.d)) e.push('اختر المسار (1 أو 2 أو 3).');
    if (str(c.q).length < 4) e.push('نص السؤال فارغ أو قصير جداً.');
    if (str(c.ex).length < 10) e.push('الشرح مطلوب (10 أحرف على الأقل): هو ما يتعلّم منه التلميذ.');
    switch (c.k) {
      case 'qcm': {
        const o = c.o;
        if (!Array.isArray(o) || o.length !== 4 || !str(o[0]) || !o.slice(1).every(x => Array.isArray(x) && str(x[0]))) { e.push('املأ الإجابة الصحيحة والخيارات الخاطئة الثلاثة.'); break; }
        if (!uniq([o[0], ...o.slice(1).map(x => x[0])].map(str))) e.push('الخيارات الأربعة يجب أن تكون مختلفة.');
        if (!o.slice(1).every(x => str(x[1]))) e.push('اكتب لكل خيار خاطئ تفسير الفخ.');
        break;
      }
      case 'tf': if (typeof c.a !== 'boolean') e.push('حدّد: العبارة صحيحة أم خاطئة؟'); if (!str(c.trap)) e.push('اكتب تفسير الفخ.'); break;
      case 'num': {
        if (!A.typeable(c.a)) { e.push('الإجابة عدد يمكن كتابته على لوحة اللعبة: 7 أرقام على الأكثر، و3 بعد الفاصلة.'); break; }
        if (c.traps != null && !isObj(c.traps)) e.push('قائمة الأخطاء الشائعة غير صالحة.');
        Object.entries(c.traps || {}).forEach(([k, v]) => { if (!fin(Number(k))) e.push(`خطأ شائع ليس عدداً: «${k}».`); else if (Math.abs(Number(k) - c.a) < 1e-9) e.push('لا يمكن أن يكون الخطأ الشائع مساوياً للإجابة الصحيحة.'); if (!str(v)) e.push(`اكتب تفسير الخطأ الشائع «${k}».`); });
        break;
      }
      case 'order': if (!list(c.steps, 3, 6) || !c.steps.every(str)) e.push('الخطوات: من 3 إلى 6 أسطر غير فارغة.'); else if (!uniq(c.steps.map(str))) e.push('خطوتان متطابقتان.'); break;
      case 'match': if (!list(c.pairs, 3, 5) || !c.pairs.every(p => Array.isArray(p) && str(p[0]) && str(p[1]))) e.push('الأزواج: من 3 إلى 5، وكل زوج بطرفيه.'); else if (!uniq(c.pairs.map(p => str(p[0]))) || !uniq(c.pairs.map(p => str(p[1])))) e.push('لا يتكرر طرف في الأزواج (وإلا تعددت الأجوبة الصحيحة).'); break;
      case 'bins': {
        if (!list(c.bins, 2, 3) || !c.bins.every(str) || !uniq(c.bins.map(str))) { e.push('السلال: اثنتان أو ثلاث بأسماء مختلفة.'); break; }
        if (!list(c.items, 4, 12) || !c.items.every(i => Array.isArray(i) && str(i[0]) && Number.isInteger(i[1]) && i[1] >= 0 && i[1] < c.bins.length)) e.push('العناصر: من 4 إلى 12، ولكل عنصر سلّته.');
        else if (new Set(c.items.map(i => i[1])).size < 2) e.push('وزّع العناصر على سلّتين على الأقل.');
        else if (!uniq(c.items.map(i => str(i[0])))) e.push('عنصران متطابقان.');
        break;
      }
      case 'spot': if (!list(c.lines, 3, 6) || !c.lines.every(str)) e.push('أسطر الحل: من 3 إلى 6.'); else if (!Number.isInteger(c.bad) || c.bad < 0 || c.bad >= c.lines.length) e.push('حدّد رقم السطر الخاطئ.'); if (!str(c.fix)) e.push('اكتب تصحيح السطر الخاطئ.'); break;
      case 'plot': {
        const bd = c.board, g = c.goal;
        if (!boardOk(bd)) { e.push('حدود المعلم: أعداد صحيحة تشمل الصفر، وعرض كل محور 40 على الأكثر.'); break; }
        if (!isObj(g) || (!g.pt && !g.line)) { e.push('حدّد المطلوب: نقطة أو مستقيم.'); break; }
        if (g.pt && !(inBoard(bd, g.pt) && g.pt.every(Number.isInteger))) e.push('النقطة المطلوبة يجب أن تكون بإحداثيين صحيحين داخل المعلم.');
        if (g.line) {
          if (!pt(g.line)) { e.push('المستقيم المطلوب: عددان a و b.'); break; }
          const [a, b] = g.line; let n = 0;
          for (let x = bd.x[0]; x <= bd.x[1]; x++) { const y = a * x + b; if (Math.abs(y - Math.round(y)) < 1e-9 && y >= bd.y[0] - 1e-9 && y <= bd.y[1] + 1e-9) n++; }
          if (n < 2) e.push('المستقيم المطلوب لا يمرّ بنقطتين صحيحتي الإحداثيات داخل المعلم، فلا يمكن للتلميذ رسمه.');
        }
        const it = cleanItems(bd, c.show); if (it.bad.length) e.push(`عنصر مرسوم خارج المعلم أو ناقص (رقم ${it.bad[0] + 1}).`);
        break;
      }
    }
    return [...new Set(e)];
  };

  /* كل نصوص التحدي (للتحقق من الصيغ) مع اسم موضعها */
  A.texts = c => {
    const t = [['نص السؤال', c.q], ['الشرح', c.ex]];
    if (c.k === 'qcm') (c.o || []).forEach((x, i) => { if (i) t.push([`الخيار الخاطئ ${i}`, x[0]], [`فخ الخيار ${i}`, x[1]]); else t.push(['الإجابة الصحيحة', x]); });
    if (c.k === 'tf') t.push(['تفسير الفخ', c.trap]);
    if (c.k === 'num') Object.entries(c.traps || {}).forEach(([k, v]) => t.push([`الخطأ الشائع ${k}`, v]));
    if (c.k === 'order') (c.steps || []).forEach((x, i) => t.push([`الخطوة ${i + 1}`, x]));
    if (c.k === 'match') (c.pairs || []).forEach((p, i) => t.push([`الزوج ${i + 1}`, p[0]], [`الزوج ${i + 1}`, p[1]]));
    if (c.k === 'bins') (c.items || []).forEach((x, i) => t.push([`العنصر ${i + 1}`, x[0]]));
    if (c.k === 'spot') { (c.lines || []).forEach((x, i) => t.push([`السطر ${i + 1}`, x])); t.push(['التصحيح', c.fix]); }
    return t.filter(x => x[1] != null && x[1] !== '');
  };

  /* التدقيق الحسابي: js/mathcheck.js (مشترك مع «اصطد الخطأ») */
  const M = B.mathcheck;
  A.evalTex = M.evalTex; A.falseEqualities = M.falseEqualities;
  const mathParts = M.mathParts;
  const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

  /* ملاحظات لا تمنع الحفظ لكنها تستحق نظرة: حسابات خاطئة، خيارات متكافئة، إجابة لا يذكرها الشرح */
  A.warnings = c => {
    const w = [], eqs = (label, s) => A.falseEqualities(s).forEach(x => w.push(`${label}: المساواة «${x}» لا تصحّ حسابياً.`));
    eqs('الشرح', c.ex);
    if (c.k === 'qcm' && Array.isArray(c.o)) {
      eqs('الإجابة الصحيحة', c.o[0]);
      const val = s => { const p = mathParts(s); return p.length === 1 && String(s).trim().replace(/^\$+|\$+$/g, '') === p[0] ? A.evalTex(p[0]) : null; };
      const right = val(c.o[0]);
      if (right != null) c.o.slice(1).forEach((x, i) => { const v = val(x[0]); if (v != null && same(v, right)) w.push(`الخيار الخاطئ ${i + 1} يساوي عددياً الإجابة الصحيحة: تأكّد أن ذلك مقصود (كسؤال عن الكتابة المختزلة).`); });
    }
    if (c.k === 'num' && fin(c.a)) {
      const digits = String(Math.abs(c.a)), flat = String(c.ex || '').replace(/\{,\}|,/g, '.').replace(/\\[,;!]/g, '');
      if (!new RegExp(`(^|[^\\d.])${digits.replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(flat)) w.push(`الإجابة ${String(c.a).replace('.', ',')} لا تظهر في الشرح: تأكّد من صحتها.`);
    }
    if (c.k === 'tf') { const p = mathParts(c.q); if (p.length === 1 && p[0].includes('=')) { const bad = A.falseEqualities(c.q).length > 0, sides = p[0].split('=').map(A.evalTex); if (sides.every(v => v != null) && c.a === bad) w.push(`العبارة ${bad ? 'خاطئة' : 'صحيحة'} حسابياً، لكنك حدّدت «${c.a ? 'صحيح' : 'خطأ'}».`); } }
    if (c.k === 'order') (c.steps || []).forEach((x, i) => eqs(`الخطوة ${i + 1}`, x));
    if (c.k === 'match') (c.pairs || []).forEach((p, i) => { eqs(`الزوج ${i + 1}`, p[0]); eqs(`الزوج ${i + 1}`, p[1]); });
    if (c.k === 'spot') { (c.lines || []).forEach((x, i) => { if (i !== c.bad) A.falseEqualities(x).forEach(q => w.push(`السطر ${i + 1} غير معلَّم كخاطئ لكنه يحوي «${q}» وهي لا تصحّ.`)); }); eqs('التصحيح', c.fix); }
    return w;
  };

  /* =====================================================================
     الدمج
     ===================================================================== */
  /* تحدٍّ كامل من سطر محفوظ. يعيد { item, errors } */
  A.build = (id, skill, data, core) => {
    if (!isObj(data)) return { errors: ['لا محتوى.'] };
    const item = { id, skill, d: Number(data.d), k: data.k, q: data.q, ex: data.ex };
    (A.FIELDS[data.k] || []).forEach(f => { if (data[f] !== undefined) item[f] = clone(data[f]); });
    if (item.k === 'num') { if (item.unit != null) item.unit = String(item.unit); item.traps = isObj(item.traps) ? item.traps : {}; }
    const errors = A.errors(item);
    if (!B.book.skills[skill]) errors.push('المهارة غير موجودة.');
    if (!errors.length && item.k === 'plot') item.show = cleanItems(item.board, item.show).items;
    if (data.fig !== undefined) item.figSpec = clone(data.fig);
    const f = A.figure(data.fig, core);
    if (f.error) errors.push(f.error); else if (f.svg) item.fig = f.svg;
    return { item, errors };
  };

  const mergeBook = (def, o) => {
    const bk = clone(def); o = isObj(o) ? o : {};
    const text = (t, s, keys, max) => keys.forEach(k => { const v = safe(s[k], max); if (v) t[k] = v; });
    Object.entries(bk.regions).forEach(([id, r]) => { const s = (o.regions || {})[id]; if (!isObj(s)) return; text(r, s, ['name', 'note'], 80); if (/^#[0-9a-fA-F]{6}$/.test(s.color)) r.color = s.color; });
    bk.series.forEach(x => {
      const s = (o.series || {})[x.id]; if (!isObj(s)) return;
      text(x, s, ['name', 'short'], 80); text(x, s, ['icon'], 8);
      if (bk.regions[s.r]) x.r = s.r;
      if (Array.isArray(s.p) && s.p.length === 3 && s.p.every(n => Number.isInteger(n) && n > 0 && n < 2000)) x.p = s.p.slice();
    });
    Object.entries(o.skills || {}).forEach(([id, s]) => {
      if (!isObj(s)) return;
      const m = id.match(/^(s\d\d)\.[a-z0-9]{1,12}$/);
      if (!bk.skills[id]) { if (!m || !bk.series.some(x => x.id === m[1]) || !safe(s.name)) return; bk.skills[id] = { name: '', tip: '', trap: '', s: m[1] }; }
      text(bk.skills[id], s, ['name'], 80); text(bk.skills[id], s, ['tip', 'trap'], 300);
    });
    bk.games.forEach(g => {
      const s = (o.games || {})[g.id]; if (!isObj(s)) return;
      text(g, s, ['name'], 60); text(g, s, ['desc'], 200); text(g, s, ['icon'], 8);
      if (bk.series.some(x => x.id === s.after)) g.after = s.after;
      if (bk.skills[s.skill]) g.skill = s.skill;
      ['rest', 'p'].forEach(k => { if (Number.isInteger(s[k]) && s[k] > 0 && s[k] < 2000) g[k] = s[k]; });
      if (s.enabled === false) g.enabled = false;
    });
    return bk;
  };
  const mergeSettings = (def, o) => {
    const s = clone(def); o = isObj(o) ? o : {};
    ['bemCount', 'bemMinutes', 'missionSize', 'hearts'].forEach(k => { s[k] = clampInt(o[k], A.LIMITS[k], s[k]); });
    Object.keys(s.powers || {}).forEach(k => { s.powers[k] = clampInt((o.powers || {})[k], A.LIMITS.power, s.powers[k]); });
    if (Array.isArray(o.heavy)) s.heavy = o.heavy.filter(x => /^s\d\d$/.test(x)).slice(0, 14);
    if (o.rankingOpen != null) s.rankingOpen = o.rankingOpen !== false;
    if (typeof o.announcement === 'string') s.announcement = o.announcement.slice(0, 200);
    return s;
  };
  const ladder = (list, dir) => {
    if (!Array.isArray(list)) return null;
    const out = list.filter(x => isObj(x) && fin(Number(x.min)) && safe(x.title)).map(x => ({ min: Number(x.min), title: safe(x.title, 60), icon: safe(x.icon, 8) || '⭐' }));
    return out.some(x => x.min === 0) ? out.sort((a, b) => dir * (a.min - b.min)) : null;
  };
  const overText = (def, o, keys) => {
    const out = clone(def);
    Object.keys(out).forEach(id => { const s = isObj(o) ? o[id] : null; if (isObj(s)) keys.forEach(([k, max]) => { const v = safe(s[k], max); if (v) out[id][k] = v; }); });
    return out;
  };

  /* يستدعيها store.js بدل الدمج العام: c = تعديلات المشرف (قد تكون فارغة) */
  B.contentAdapter = c => {
    c = isObj(c) ? c : {};
    B.content = { questions: {}, ...clone(c) };
    const st = isObj(c.settings) ? c.settings : {};
    B.book = mergeBook(B.defaults.book, c.book);
    B.settings = mergeSettings(B.defaults.settings, st);
    B.progression = null;
    B.ranks = ladder(c.ranks, -1) || clone(B.defaults.ranks);
    B.xpTitles = ladder(st.xpTitles, 1) || clone(DEF.xpTitles);
    B.tracks = overText(DEF.tracks, st.tracks, [['name', 40], ['goal', 60]]);
    B.badges = overText(DEF.badges, st.badges, [['name', 40], ['hint', 100], ['icon', 8]]);
    const rows = isObj(B.content.questions) ? B.content.questions : {};
    A.broken = [];
    const bank = B.coreBank.map(q => {
      const r = rows[q.id], x = { ...q, enabled: true, custom: false, edited: false };
      if (!r) return x;
      if (r.enabled === false) x.enabled = false;
      if (!r.data || q.gen) return x;
      const b = A.build(q.id, r.skill || q.skill, r.data, q);
      if (b.errors.length) { A.broken.push({ id: q.id, skill: r.skill, data: r.data, errors: b.errors, core: true }); return x; }
      return { ...b.item, enabled: x.enabled, custom: false, edited: true };
    });
    Object.entries(rows).forEach(([id, r]) => {
      if (B.coreIds.has(id) || !r || !r.data) return;
      const b = A.build(id, r.skill, r.data, null);
      if (b.errors.length) A.broken.push({ id, skill: r.skill, data: r.data, errors: b.errors, core: false });
      else bank.push({ ...b.item, enabled: r.enabled !== false, custom: true, edited: false });
    });
    B.bank = bank;
  };

  /* الحقول المختلفة عن الأصل فقط (حتى تبقى بقية الحقول تتبع تحديثات الملفات) */
  A.diff = (def, cur) => {
    if (!isObj(cur)) return JSON.stringify(def) === JSON.stringify(cur) ? undefined : cur;
    const out = {};
    Object.entries(cur).forEach(([k, v]) => { const d = isObj(def) ? def[k] : undefined, x = A.diff(d, v); if (x !== undefined) out[k] = x; });
    return Object.keys(out).length ? out : undefined;
  };
})();
