/* =====================================================================
   مُركِّب المواضيع (الإصدار 2) — فضاء الأساتذة، منصة البيان
   ---------------------------------------------------------------------
   البيانات: asatida/data/exercises.json (يولّده bayan-exams/tools/build.py)
     • لكل تمرين صورة معاينة حقيقية مصرَّفة بـ XeLaTeX (img، و imgS مع الحل) بعرض نص A4،
       دون عنوان التمرين: المعاينة الحية ترسم العنوان بترقيمها ونقاطها وتصميمها.
     • imgH = نسبة الارتفاع إلى العرض: تسمح بتقدير عدد الصفحات ورصّ التمارين بمقياس واحد.
   الواجهة:
     1) القالب: نوع الورقة (فرض/اختبار، سلسلة، بكالوريا تجريبية) + التصميم بصور حقيقية من المكتبة،
        أو الانطلاق من موضوع جاهز.
     2) الترويسة: ملف الأستاذ محفوظ (المؤسسة، الاسم)، عنوان يُولَّد آلياً من النوع والرقم والفصل.
     3) البنك: تصفية احترافية (المستوى، الشعبة، الفصل، المحاور، النوع، الصعوبة، الخصائص)، ترتيب،
        معاينة كل تمرين قبل اختياره، واقتراح موضوع متوازن مجموعه 20.
     4) المعاينة الحية + التصدير (ZIP، Overleaf، الورقة الذكية، الكود).
   كل شيء يُحفظ في localStorage. لا خادم: ZIP يُولَّد في المتصفح (js/ziptools.js).
   ===================================================================== */
(() => {
  'use strict';
  const BASE = 'asatida/';
  const KEY = 'bayan.murakkib.v2', PROF = 'bayan.prof.v1';
  const PAGE = 24;
  const LEVELS = { '4AM': 'الرابعة متوسط', '1AS': 'الأولى ثانوي', '2AS': 'الثانية ثانوي', '3AS': 'الثالثة ثانوي' };
  const TERMS = { 1: 'الأول', 2: 'الثاني', 3: 'الثالث' };
  const ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
  const DIFF = { 1: 'سهل', 2: 'متوسط', 3: 'متقدّم' };
  const KINDS = { '': 'كل الأنواع', c: 'تمرين كلاسيكي', qcm: 'اختيار من متعدد', vf: 'صحيح أم خطأ' };
  const DESIGNS = [
    ['classique', 'كلاسيكي', 'جدول رسمي بالأبيض والأسود'], ['couleur', 'ملوّن', 'ترويسة ملونة وبطاقات'],
    ['cadre', 'مؤطّر', 'إطارات للطباعة'], ['moderne', 'عصري', 'شريط وأقراص وشارات'], ['colonnes', 'عمودان', 'يوفّر الورق'],
  ];
  const TYPES = [['exam', 'فرض / اختبار'], ['serie', 'سلسلة تمارين'], ['bac', 'بكالوريا تجريبية']];
  const KIND_TITLES = ['فرض', 'اختبار', 'واجب منزلي', 'فرض محروس'];
  const LEVEL_OPTS = ['4 متوسط', '1 ج م علوم وتكنولوجيا', '1 ج م آداب', '2 علوم تجريبية', '2 رياضيات', '2 تقني رياضي', '2 تسيير واقتصاد',
    '2 آداب وفلسفة', '2 لغات أجنبية', '3 علوم تجريبية', '3 رياضيات', '3 تقني رياضي', '3 تسيير واقتصاد', '3 آداب وفلسفة', '3 لغات أجنبية'];
  const DURATIONS = ['ساعة واحدة', 'ساعة ونصف', 'ساعتان', '3 ساعات', '03 سا و30 د', '04 سا و30 د'];
  const COLORS = ['#14365d', '#0e7c86', '#7a1f3d', '#1b5e20', '#5e548e', '#b5302a'];
  // نسب تقديرية (بوحدة «عرض النص»): ارتفاع صفحة A4 المفيد، الترويسة، وعنوان التمرين
  const PAGE_H = 1.47, HEAD_H = { classique: 0.2, couleur: 0.23, cadre: 0.22, moderne: 0.21, colonnes: 0.2, bac: 0.33 }, TITLE_H = 0.045;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k === 'html') n.innerHTML = v; else if (k === 'style') n.style.cssText = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) n.append(k);
    return n;
  };
  const norm = (s) => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const num = (p) => parseFloat(String(p || '').replace(',', '.')) || 0;
  const fmt = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  const pts2 = (p) => { const n = num(p); return n < 10 ? '0' + fmt(n) : fmt(n); };
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } } };

  /* ------------------------------------------------ الحالة */
  let data = { docs: {}, exercises: [] }, catalog = [];
  const year = (() => { const d = new Date(), y = d.getFullYear(); return d.getMonth() >= 7 ? `${y + 1}/${y}` : `${y}/${y - 1}`; })();
  const DEF_FORM = { type: 'exam', design: 'classique', color: COLORS[0], kind: 'فرض', num: 1, term: 1, niveau: '3 علوم تجريبية',
    duree: 'ساعة واحدة', titre: '', customTitle: false, axe: '', session: 'جوان 2026', unique: true, titles: 'short' };
  const saved = store.get(KEY, {});
  const state = {
    sel: saved.sel || [],                                   // [{id, points}]
    form: { ...DEF_FORM, ...(saved.form || {}) },
    prof: { etab: '', ens: '', ...store.get(PROF, {}) },
    f: { q: '', level: '', stream: '', term: '', chap: [], kind: '', diff: '', solved: false, fig: false, src: '', sort: '', ...(saved.f || {}) },
    shown: PAGE, order: null,
  };
  state.f.q = '';
  // ?demo: موضوع مثال جاهز (للعرض والصور التعريفية) دون المساس بموضوع الأستاذ المحفوظ
  const DEMO_MODE = /[?&]demo(?:&|=|$)/.test(location.search);
  const save = () => { if (DEMO_MODE) return; store.set(KEY, { sel: state.sel, form: state.form, f: { ...state.f, q: '' } }); store.set(PROF, state.prof); };
  const byId = (id) => data.exercises.find((x) => x.id === id);
  const docOf = (x) => data.docs[x.doc] || {};
  const isSel = (id) => state.sel.some((s) => s.id === id);
  // عنوان التمرين في الموضوع: ما كتبه الأستاذ، وإلا القصير الآلي (أو الكامل، أو لا عنوان)
  const NORM = window.BayanNorm;
  const exTitle = (s, x) => {
    if (typeof s.title === 'string') return s.title;
    const t = state.form.titles;
    return t === 'none' ? '' : t === 'full' ? (NORM ? NORM.fixEscapes(x.title) : x.title || '') : (NORM ? NORM.shortTitle(x.title) : x.title || '');
  };

  /* ------------------------------------------------ العنوان الآلي */
  function autoTitle() {
    const f = state.form;
    if (f.type === 'serie') return f.axe ? `سلسلة تمارين: ${f.axe}` : 'سلسلة تمارين في مادة الرياضيات';
    if (f.type === 'bac') return 'اختبار في مادة: الرياضيات';
    if (f.kind === 'اختبار') return `اختبار الفصل ${TERMS[f.term]} في مادة الرياضيات`;
    if (f.kind === 'واجب منزلي') return `الواجب المنزلي ${ORD[f.num]} في مادة الرياضيات`;
    return `${f.kind === 'فرض محروس' ? 'الفرض المحروس' : 'الفرض'} ${ORD[f.num]} للفصل ${TERMS[f.term]} في مادة الرياضيات`;
  }
  const title = () => (state.form.customTitle && state.form.titre ? state.form.titre : autoTitle());

  /* ------------------------------------------------ 1. القالب */
  function thumbFor(design) {
    const t = catalog.find((c) => c.design === design && /اختبار|فرض/.test(c.type)) || catalog.find((c) => c.design === design);
    return t ? `${BASE}t/${t.id}/${t.previews.sujet[0]}` : '';
  }
  function renderTemplates() {
    const f = state.form;
    $('#mk-types').replaceChildren(...TYPES.map(([v, l]) => el('button', { type: 'button', role: 'radio', 'aria-checked': String(f.type === v),
      onclick: () => { f.type = v; if (v === 'bac') f.duree = '03 سا و30 د'; refresh(); } }, l)));
    const list = f.type === 'bac' ? [['bac', 'نمط البكالوريا', 'إطار، ترويسة رسمية، (04 نقاط)']] : DESIGNS;
    $('#mk-tpl-cur').textContent = `${TYPES.find(([v]) => v === f.type)[1]} · ${f.type === 'bac' ? 'نمط البكالوريا' : DESIGNS.find(([v]) => v === f.design)[1]}`;
    $('#mk-designs').replaceChildren(...list.map(([v, l, d]) => el('button', {
      type: 'button', role: 'radio', class: 'mk2-design', 'aria-checked': String((f.type === 'bac' ? 'bac' : f.design) === v),
      onclick: () => { if (v !== 'bac') f.design = v; refresh(); } },
      el('span', { class: 'mk2-dimg' }, thumbFor(v) ? el('img', { src: thumbFor(v), alt: '', loading: 'lazy' }) : null),
      el('b', {}, l), el('small', {}, d))));
  }
  function fillFrom() {
    const sel = $('#mk-from');
    const docs = Object.entries(data.docs).filter(([id]) => data.exercises.some((x) => x.doc === id));
    const groups = Object.keys(LEVELS).map((lv) => el('optgroup', { label: LEVELS[lv] },
      docs.filter(([, d]) => d.level === lv).sort((a, b) => a[1].title.localeCompare(b[1].title, 'ar'))
        .map(([id, d]) => el('option', { value: id }, d.title))));
    sel.append(...groups.filter((g) => g.children.length));
    sel.addEventListener('change', () => {
      const id = sel.value; if (!id) return;
      if (state.sel.length && !confirm('سيُستبدل موضوعك الحالي بتمارين هذا الموضوع. هل تتابع؟')) { sel.value = ''; return; }
      const d = data.docs[id];
      state.sel = data.exercises.filter((x) => x.doc === id).map((x) => ({ id: x.id, points: x.points || '' }));
      const f = state.form;
      f.type = /سلسلة/.test(d.type) ? 'serie' : /تجريبي/.test(d.type) ? 'bac' : 'exam';
      if (d.design && DESIGNS.some(([v]) => v === d.design)) f.design = d.design;
      f.term = d.term || f.term; f.kind = /اختبار/.test(d.type) ? 'اختبار' : 'فرض';
      sel.value = ''; refresh(); toast(`أُضيف ${state.sel.length} تمارين من «${d.title}»`); mob('sheet');
    });
  }

  /* ------------------------------------------------ 2. الترويسة */
  function renderHead() {
    const f = state.form, p = state.prof;
    const seg = (key, opts, cb) => el('div', { class: 'mk2-seg', role: 'radiogroup' }, opts.map(([v, l]) =>
      el('button', { type: 'button', role: 'radio', 'aria-checked': String(String(f[key]) === String(v)), onclick: () => { f[key] = v; cb && cb(); refresh(); } }, l)));
    const inp = (obj, key, attrs = {}) => el('input', { value: obj[key] || '', ...attrs, oninput: (e) => { obj[key] = e.target.value; save(); paintSheet(); generate(); } });
    const chips = (key, vals) => el('div', { class: 'mk2-chips' }, vals.map((v) => el('button', { type: 'button', class: 'ax-chip', 'aria-pressed': String(f[key] === v),
      onclick: () => { f[key] = v; refresh(); } }, v)));
    const isBac = f.type === 'bac', isSerie = f.type === 'serie';
    $('#mk-pane-head').replaceChildren(
      el('fieldset', {}, el('legend', {}, '👤 ملفّي (يُحفظ على هذا الجهاز)'),
        el('label', {}, 'المؤسسة', inp(p, 'etab', { placeholder: 'ثانوية الشهيد …', autocomplete: 'organization' })),
        el('label', {}, 'الأستاذ(ة)', inp(p, 'ens', { placeholder: 'الاسم كما يظهر في الورقة', autocomplete: 'name' })),
        el('p', { class: 'mk2-hint' }, `السنة الدراسية تُحسب آلياً: ${year}`)),
      el('fieldset', {}, el('legend', {}, '📄 الورقة'),
        !isBac && !isSerie ? el('div', { class: 'mk2-row' }, el('span', {}, 'النوع'), chips('kind', KIND_TITLES)) : null,
        !isBac && !isSerie && f.kind !== 'اختبار' ? el('div', { class: 'mk2-row' }, el('span', {}, 'الرقم'), seg('num', [[1, 'الأول'], [2, 'الثاني'], [3, 'الثالث']])) : null,
        !isBac ? el('div', { class: 'mk2-row' }, el('span', {}, 'الفصل'), seg('term', [[1, 'الأول'], [2, 'الثاني'], [3, 'الثالث']])) : null,
        isSerie ? el('label', {}, 'المحور', inp(f, 'axe', { placeholder: 'الدالة الأسية' })) : null,
        el('label', {}, isBac ? 'الشعبة' : 'المستوى / الشعبة',
          el('input', { list: 'mk-levels-dl', value: f.niveau, oninput: (e) => { f.niveau = e.target.value; save(); paintSheet(); generate(); } }),
          el('datalist', { id: 'mk-levels-dl' }, LEVEL_OPTS.map((v) => el('option', { value: isBac ? v.replace(/^\d\s/, '') : v })))),
        !isSerie ? el('div', { class: 'mk2-row' }, el('span', {}, 'المدة'), chips('duree', isBac ? DURATIONS.slice(3) : DURATIONS.slice(0, 4))) : null,
        isBac ? el('label', {}, 'الدورة', inp(f, 'session')) : null,
        isBac ? el('label', { class: 'mk2-check' }, el('input', { type: 'checkbox', checked: !f.unique, onchange: (e) => { f.unique = !e.target.checked; refresh(); } }),
          'موضوعان للاختيار (تُقسَّم التمارين نصفين)') : null,
        el('label', {}, el('span', {}, 'العنوان ', el('small', {}, f.customTitle ? '(مخصّص)' : '(يُولَّد آلياً)')),
          el('input', { value: title(), oninput: (e) => { f.titre = e.target.value; f.customTitle = true; save(); paintSheet(); generate(); } })),
        f.customTitle ? el('button', { type: 'button', class: 'mk2-link', onclick: () => { f.customTitle = false; f.titre = ''; refresh(); } }, '↺ العنوان الآلي') : null,
        el('div', { class: 'mk2-row' }, el('span', {}, 'عناوين التمارين'),
          seg('titles', [['short', 'قصيرة'], ['full', 'كاملة'], ['none', 'بلا عنوان']], () => state.sel.forEach((s) => delete s.title))),
        el('p', { class: 'mk2-hint' }, 'يمكنك أيضاً إعادة تسمية أي تمرين من خانة «العنوان» فوقه في الورقة.')),
      !isBac ? el('fieldset', {}, el('legend', {}, '🎨 اللون الرئيسي'),
        el('div', { class: 'mk2-swatches' }, COLORS.map((c) => el('button', { type: 'button', class: 'mk2-sw', style: `background:${c}`, 'aria-label': c,
          'aria-pressed': String(f.color === c), onclick: () => { f.color = c; refresh(); } })),
          el('input', { type: 'color', value: f.color, 'aria-label': 'لون مخصّص', oninput: (e) => { f.color = e.target.value; save(); paintSheet(); generate(); } })),
        el('p', { class: 'mk2-hint' }, f.design === 'classique' || f.design === 'cadre' ? 'في التصميمين الكلاسيكي والمؤطّر يظهر اللون في العنوان فقط.' : '')) : null);
  }

  /* ------------------------------------------------ 3. التصفية */
  const streamsOf = (x) => (docOf(x).stream || '').split('/').map((s) => s.trim()).filter(Boolean);
  function pass(x, skip) {
    const f = state.f, d = docOf(x);
    if (skip !== 'level' && f.level && d.level !== f.level) return false;
    if (skip !== 'stream' && f.stream && !streamsOf(x).includes(f.stream)) return false;
    if (skip !== 'term' && f.term && String(d.term) !== f.term) return false;
    if (skip !== 'chap' && f.chap.length && !f.chap.some((c) => (x.chapters || []).includes(c))) return false;
    if (f.kind && (f.kind === 'c' ? x.kind : x.kind !== f.kind)) return false;
    if (f.diff && String(d.difficulty || 2) !== f.diff) return false;
    if (f.solved && !x.hasSolution) return false;
    if (f.fig && !x.fig) return false;
    if (f.src === 'book' && !d.book) return false;
    if (f.src === 'lib' && d.book) return false;
    if (f.q) { const hay = norm([x.title, d.title, ...(x.chapters || []), ...(x.tags || []), x.tex.slice(0, 400)].join(' ')); if (!norm(f.q).split(/\s+/).every((w) => hay.includes(w))) return false; }
    return true;
  }
  function filtered() {
    const list = data.exercises.filter((x) => pass(x));
    const s = state.f.sort;
    if (s === 'mix') { state.order ||= shuffle(data.exercises.map((x) => x.id)); const rank = new Map(state.order.map((id, i) => [id, i])); list.sort((a, b) => rank.get(a.id) - rank.get(b.id)); }
    else if (s === 'pdesc') list.sort((a, b) => num(b.points) - num(a.points));
    else if (s === 'pasc') list.sort((a, b) => num(a.points) - num(b.points));
    else if (s === 'q') list.sort((a, b) => (b.questions || 0) - (a.questions || 0));
    return list;
  }
  function renderFilters() {
    const f = state.f;
    const count = (skip, test) => data.exercises.filter((x) => pass(x, skip) && test(x)).length;
    const group = (label, kids) => el('div', { class: 'mk2-fg' }, el('p', { class: 'mk2-fl' }, label), kids);
    const chip = (key, v, l, n) => el('button', { type: 'button', class: 'ax-chip', 'aria-pressed': String(f[key] === v), disabled: n === 0 && f[key] !== v,
      onclick: () => { f[key] = f[key] === v && v !== '' ? '' : v; if (key === 'level') { f.stream = ''; f.chap = []; } state.shown = PAGE; refresh(); } },
      l, n != null ? el('small', {}, ` ${n}`) : null);
    const levels = Object.keys(LEVELS).filter((lv) => Object.values(data.docs).some((d) => d.level === lv));
    const streams = [...new Set(data.exercises.filter((x) => pass(x, 'stream')).flatMap(streamsOf))].sort((a, b) => a.localeCompare(b, 'ar'));
    const chapCount = new Map();
    data.exercises.filter((x) => pass(x, 'chap')).forEach((x) => (x.chapters || []).forEach((c) => chapCount.set(c, (chapCount.get(c) || 0) + 1)));
    const chaps = [...chapCount.entries()].sort((a, b) => b[1] - a[1]);
    const showAll = renderFilters.allChaps;
    const tog = (key, l) => el('label', { class: 'mk2-check' }, el('input', { type: 'checkbox', checked: f[key], onchange: (e) => { f[key] = e.target.checked; state.shown = PAGE; refresh(); } }), l);
    $('#mk-fbody').replaceChildren(
      group('المستوى', el('div', { class: 'mk2-chips' }, chip('level', '', 'الكل'), levels.map((lv) => chip('level', lv, LEVELS[lv], count('level', (x) => docOf(x).level === lv))))),
      streams.length > 1 ? group('الشعبة', el('div', { class: 'mk2-chips' }, chip('stream', '', 'الكل'), streams.map((s) => chip('stream', s, s, count('stream', (x) => streamsOf(x).includes(s)))))) : '',
      group('الفصل', el('div', { class: 'mk2-chips' }, chip('term', '', 'الكل'), ['1', '2', '3'].map((t) => chip('term', t, TERMS[t], count('term', (x) => String(docOf(x).term) === t))))),
      chaps.length ? group('المحاور', el('div', { class: 'mk2-chips' },
        (showAll ? chaps : chaps.slice(0, 14)).map(([c, n]) => el('button', { type: 'button', class: 'ax-chip', 'aria-pressed': String(f.chap.includes(c)),
          onclick: () => { f.chap = f.chap.includes(c) ? f.chap.filter((x) => x !== c) : [...f.chap, c]; state.shown = PAGE; refresh(); } }, c, el('small', {}, ` ${n}`))),
        chaps.length > 14 ? el('button', { type: 'button', class: 'mk2-link', onclick: () => { renderFilters.allChaps = !showAll; renderFilters(); } }, showAll ? 'أقل' : `+ ${chaps.length - 14} محوراً`) : null)) : '',
      group('نوع التمرين', el('div', { class: 'mk2-chips' }, Object.entries(KINDS).map(([v, l]) => chip('kind', v, l)))),
      group('الصعوبة', el('div', { class: 'mk2-chips' }, chip('diff', '', 'الكل'), Object.entries(DIFF).map(([v, l]) => chip('diff', v, l)))),
      group('المصدر', el('div', { class: 'mk2-chips' }, chip('src', '', 'الكل'), chip('src', 'book', 'كتب البيان'), chip('src', 'lib', 'مواضيع المكتبة'))),
      group('خصائص', el('div', { class: 'mk2-toggles' }, tog('solved', 'محلول (فيه تصحيح وسلّم)'), tog('fig', 'فيه شكل أو جدول أو منحنى'))));
    // الحبوب: ملخص التصفية النشطة
    const pills = [];
    const pill = (l, off) => pills.push(el('button', { type: 'button', class: 'mk2-pill', onclick: () => { off(); state.shown = PAGE; refresh(); } }, l, ' ✕'));
    if (f.level) pill(LEVELS[f.level], () => { f.level = ''; f.stream = ''; f.chap = []; });
    if (f.stream) pill(f.stream, () => { f.stream = ''; });
    if (f.term) pill('الفصل ' + TERMS[f.term], () => { f.term = ''; });
    f.chap.forEach((c) => pill(c, () => { f.chap = f.chap.filter((x) => x !== c); }));
    if (f.kind) pill(KINDS[f.kind], () => { f.kind = ''; });
    if (f.diff) pill(DIFF[f.diff], () => { f.diff = ''; });
    if (f.src) pill(f.src === 'book' ? 'كتب البيان' : 'المكتبة', () => { f.src = ''; });
    if (f.solved) pill('محلول', () => { f.solved = false; });
    if (f.fig) pill('بشكل', () => { f.fig = false; });
    $('#mk-pills').replaceChildren(...pills);
    $('#mk-fn').textContent = pills.length ? `(${pills.length})` : '';
  }

  /* ------------------------------------------------ 3. البنك */
  function card(x) {
    const d = docOf(x), picked = isSel(x.id);
    return el('article', { class: 'mk2-card' + (picked ? ' picked' : '') },
      el('button', { type: 'button', class: 'mk2-thumb', onclick: () => preview(x.id), 'aria-label': 'معاينة التمرين' },
        x.img ? el('img', { src: BASE + x.img, alt: '', loading: 'lazy', decoding: 'async' }) : el('span', { class: 'mk2-noimg' }, 'معاينة نصية'),
        el('span', { class: 'mk2-eye' }, '👁 معاينة')),
      el('div', { class: 'mk2-cbody' },
        el('p', { class: 'ax-kick' }, [LEVELS[d.level], d.term ? 'الفصل ' + TERMS[d.term] : '', (x.chapters || [])[0]].filter(Boolean).join(' · ')),
        el('h3', {}, x.title || (x.chapters || [])[0] || `تمرين ${x.n}`),
        el('p', { class: 'mk-src' }, d.title),
        el('div', { class: 'ax-tagrow' },
          x.points ? el('i', {}, `${x.points} ن`) : null, x.questions ? el('i', {}, `${x.questions} أسئلة`) : null,
          x.hasSolution ? el('i', { class: 'ok' }, 'محلول') : null, x.fig ? el('i', {}, 'شكل') : null,
          x.kind ? el('i', {}, x.kind === 'qcm' ? 'اختيار من متعدد' : 'صحيح/خطأ') : null)),
      el('button', { type: 'button', class: 'btn mk2-add ' + (picked ? '' : 'teal'), onclick: () => (picked ? remove(x.id) : add(x.id)) }, picked ? '✓ مضاف' : '＋ أضف'));
  }
  function renderBank() {
    const list = filtered();
    renderBank.list = list;
    $('#mk-list').replaceChildren(...list.slice(0, state.shown).map(card));
    $('#mk-count').textContent = list.length ? `${list.length} تمريناً مطابقاً` : 'لا تمارين مطابقة: خفّف التصفية.';
    $('#mk-more').hidden = list.length <= state.shown;
  }

  /* ------------------------------------------------ معاينة تمرين */
  let dIdx = -1, dView = 's', dId = null;
  function preview(id) {
    const list = renderBank.list || [];
    dIdx = list.findIndex((x) => x.id === id);
    paintDlg(id);
    const dlg = $('#mk-dlg'); if (!dlg.open) dlg.showModal();
  }
  function paintDlg(id) {
    const x = byId(id), d = docOf(x);
    dId = id;
    $('#mk-d-kick').textContent = [LEVELS[d.level], d.stream, d.term ? 'الفصل ' + TERMS[d.term] : '', (x.chapters || []).join('، ')].filter(Boolean).join(' · ');
    $('#mk-d-title').textContent = x.title || `التمرين ${x.n} — ${d.title}`;
    $('#mk-d-tags').replaceChildren(...[x.points && `${x.points} نقاط`, x.questions && `${x.questions} أسئلة`, DIFF[d.difficulty] && 'صعوبة: ' + DIFF[d.difficulty], `من: ${d.title}`]
      .filter(Boolean).map((t) => el('i', {}, t)));
    const solOk = x.imgS || (!x.img && x.hasSolution);
    $$('#mk-dlg [data-v]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.v === (solOk ? dView : 's'))); b.disabled = b.dataset.v === 'c' && !solOk; });
    const src = dView === 'c' && x.imgS ? x.imgS : x.img;
    // دون صورة مصرَّفة (تمرين معدَّل أو جديد من بوابة الإدارة): معاينة نصية بالقوائم والصيغ
    $('#mk-d-body').replaceChildren(src ? el('img', { src: BASE + src, alt: 'معاينة التمرين' })
      : el('div', { class: 'mk2-texprev', html: window.BayanTex ? BayanTex.html(NORM ? NORM.normalize(x.tex).tex : x.tex, { solution: dView === 'c' })
        : (window.BayanWaraqa ? BayanWaraqa.render(x.tex.replace(/\\begin\{solution\}[\s\S]*?\\end\{solution\}/g, '')) : '') }));
    $('#mk-d-src').href = `asatida.html#${x.doc}`;
    const picked = isSel(id), btn = $('#mk-d-add');
    btn.textContent = picked ? '✓ في موضوعك — إزالة' : '＋ أضف إلى موضوعي';
    btn.className = 'btn ' + (picked ? '' : 'teal');
    btn.onclick = () => { picked ? remove(id) : add(id); paintDlg(id); };
    const list = renderBank.list || [];
    $('#mk-d-prev').disabled = dIdx <= 0; $('#mk-d-next').disabled = dIdx < 0 || dIdx >= list.length - 1;
    $('#mk-d-body').scrollTop = 0;
  }
  const step = (k) => { const list = renderBank.list || []; if (dIdx < 0) return; dIdx = Math.max(0, Math.min(list.length - 1, dIdx + k)); if (list[dIdx]) paintDlg(list[dIdx].id); };

  /* ------------------------------------------------ الموضوع */
  function add(id) { if (isSel(id)) return; const x = byId(id); state.sel.push({ id, points: x.points || '' }); update(); toast('أُضيف إلى موضوعك'); }
  function remove(id) { state.sel = state.sel.filter((s) => s.id !== id); update(); }
  function move(i, d) { const j = i + d; if (j < 0 || j >= state.sel.length) return; [state.sel[i], state.sel[j]] = [state.sel[j], state.sel[i]]; update(); }
  const total = () => state.sel.reduce((a, s) => a + num(s.points), 0);

  /* المعاينة الحية: ترويسة بتصميم الورقة + التمارين بصورها الحقيقية + فواصل صفحات تقديرية */
  function paintSheet() {
    const f = state.form, p = state.prof, design = f.type === 'bac' ? 'bac' : f.design;
    const paper = $('#mk-paper');
    paper.className = 'mk2-paper d-' + design;
    paper.style.setProperty('--c', f.color);
    const dots = '……………';
    const info = [['المؤسسة', p.etab || dots], ['الأستاذ(ة)', p.ens || dots], ['السنة الدراسية', year],
      ['المستوى', f.niveau || dots], f.type === 'serie' ? ['المحور', f.axe || dots] : ['المدة', f.duree], ['التاريخ', '……']];
    const table = el('div', { class: 'pp-info' }, info.map(([k, v]) => el('span', {}, el('b', {}, k + ': '), v)));
    let head;
    if (design === 'bac') {
      head = el('div', { class: 'pp-head' }, el('p', { class: 'pp-rep' }, 'الجمهورية الجزائرية الديمقراطية الشعبية'),
        el('div', { class: 'pp-bac' }, el('span', {}, el('b', {}, 'وزارة التربية الوطنية')), el('span', {}, el('b', {}, 'المؤسسة: '), p.etab || dots),
          el('span', {}, el('b', {}, 'امتحان البكالوريا التجريبي')), el('span', {}, el('b', {}, 'دورة: '), f.session),
          el('span', {}, el('b', {}, 'الشعبة: '), f.niveau), el('span', {}, el('b', {}, 'المدة: '), f.duree)),
        el('h3', {}, title()), !f.unique ? el('p', { class: 'pp-choose' }, 'على المترشح أن يختار أحد الموضوعين الآتيين:') : null);
    } else if (design === 'couleur') {
      head = el('div', { class: 'pp-head' }, el('div', { class: 'pp-band' }, el('small', {}, 'الجمهورية الجزائرية الديمقراطية الشعبية — وزارة التربية الوطنية'), el('h3', {}, title())), table);
    } else if (design === 'moderne') {
      head = el('div', { class: 'pp-head' }, el('div', { class: 'pp-mtop' }, el('small', {}, 'الجمهورية الجزائرية الديمقراطية الشعبية'), el('small', {}, 'وزارة التربية الوطنية')), el('h3', {}, title()), table);
    } else {
      head = el('div', { class: 'pp-head' }, el('p', { class: 'pp-rep' }, 'الجمهورية الجزائرية الديمقراطية الشعبية'), el('p', { class: 'pp-min' }, 'وزارة التربية الوطنية'), table, el('h3', {}, title()));
    }
    const kids = [head], body = [];
    let used = HEAD_H[design] || 0.2, page = 1;
    const colScale = design === 'colonnes' ? 0.48 : 1, cap = PAGE_H * (design === 'colonnes' ? 2 : 1);
    const half = f.type === 'bac' && !f.unique ? Math.ceil(state.sel.length / 2) : 0;
    state.sel.forEach((s, i) => {
      const x = byId(s.id); if (!x) return;
      if (half && i === half) { body.push(el('div', { class: 'pp-pbreak' }, '— الموضوع الثاني (صفحة جديدة) —')); used = 0; page++; }
      if (half && (i === 0 || i === half)) body.push(el('p', { class: 'pp-subj' }, i === 0 ? 'الموضوع الأول' : 'الموضوع الثاني'));
      const h = TITLE_H + (x.imgH || 0.35) * colScale;
      if (used + h > cap && used > 0.3) { page++; used = 0; body.push(el('div', { class: 'pp-pbreak' }, `— الصفحة ${page} —`)); }
      used += h;
      const n = half && i >= half ? i - half + 1 : i + 1;
      const ptxt = f.type === 'serie' || !s.points ? '' : f.type === 'bac' ? `(${pts2(s.points)} نقاط)` : `(${s.points} ن)`;
      const label = f.type === 'serie' ? `التمرين ${n}` : `التمرين ${ORD[n] || n}`;
      const ttl = exTitle(s, x);
      body.push(el('section', { class: 'pp-ex' },
        el('div', { class: 'pp-ctl' },
          el('span', { class: 'pp-grip' }, `${i + 1}`),
          f.type !== 'serie' ? el('label', {}, 'النقاط', el('input', { class: 'mk-pts', inputmode: 'decimal', value: s.points, 'aria-label': 'النقاط',
            onchange: (e) => { s.points = e.target.value.trim(); update(); } })) : null,
          f.type !== 'bac' ? el('label', { class: 'mk-ttl-l' }, 'العنوان', el('input', { class: 'mk-ttl', value: ttl, maxlength: 60, placeholder: 'بلا عنوان', 'aria-label': 'عنوان التمرين',
            title: x.title ? `العنوان الأصلي: ${x.title}` : '', onchange: (e) => { s.title = e.target.value.trim(); update(); } })) : null,
          el('button', { type: 'button', title: 'معاينة', onclick: () => preview(s.id) }, '👁'),
          el('button', { type: 'button', title: 'إلى الأعلى', onclick: () => move(i, -1), disabled: i === 0 }, '▲'),
          el('button', { type: 'button', title: 'إلى الأسفل', onclick: () => move(i, 1), disabled: i === state.sel.length - 1 }, '▼'),
          el('button', { type: 'button', title: 'إزالة', class: 'rm', onclick: () => remove(s.id) }, '✕')),
        el('div', { class: 'pp-title' }, design === 'moderne' ? [el('em', {}, label), ptxt ? el('i', {}, ptxt.replace(/[()]/g, '')) : null, ttl ? el('span', {}, ttl) : null]
          : `${label}${design === 'bac' ? ': ' : ' '}${ptxt}${ttl && design !== 'bac' ? ': ' + ttl : ''}`),
        x.img ? el('img', { src: BASE + x.img, alt: '' }) : el('p', { class: 'pp-noimg' }, x.title || 'تمرين')));
    });
    if (!state.sel.length) body.push(el('div', { class: 'pp-empty' }, el('b', {}, 'ورقتك فارغة'), el('p', {}, 'أضف تمارين من البنك، أو اضغط «🎲 اقترح موضوعاً»، أو انطلق من موضوع جاهز في الخطوة 1.')));
    else body.push(el('p', { class: 'pp-end' }, f.type === 'serie' ? 'بالتوفيق في العمل' : 'انتهى الموضوع — بالتوفيق'));
    kids.push(el('div', { class: 'pp-body' }, body));
    paper.replaceChildren(...kids);
    // العدّاد
    const t = total(), isSerie = f.type === 'serie', target = f.type === 'bac' && !f.unique ? 40 : 20;
    $('#mk-tot').textContent = state.sel.length ? `(${state.sel.length})` : '';
    $('#mk-mobn').textContent = state.sel.length;
    $('#mk-meter').replaceChildren(...(state.sel.length ? [
      el('span', {}, `${state.sel.length} تمارين`),
      !isSerie ? el('span', { class: t === target ? 'ok' : 'warn' }, `${fmt(t)} / ${target} نقطة`) : '',
      el('span', {}, page === 1 ? '≈ صفحة واحدة' : page === 2 ? '≈ صفحتان' : `≈ ${page} صفحات`),
      el('span', {}, `${state.sel.filter((s) => byId(s.id)?.hasSolution).length} محلولة`),
      el('button', { type: 'button', class: 'mk2-zoom', onclick: () => { document.body.classList.toggle('mk2-big'); paintSheet(); } },
        document.body.classList.contains('mk2-big') ? '↙ عودة إلى البنك' : '⤢ تكبير المعاينة')] : [el('span', {}, 'لم تضف تمارين بعد')]));
    const warn = $('#mk-warn');
    warn.hidden = isSerie || !state.sel.length || t === target;
    warn.textContent = `مجموع النقاط ${fmt(t)} وليس ${target}: عدّل النقاط في خانات التمارين.`;
    ['#mk-zip', '#mk-ol', '#mk-copy', '#mk-waraqa', '#mk-clear'].forEach((b) => ($(b).disabled = !state.sel.length));
  }

  /* ------------------------------------------------ اقتراح موضوع متوازن */
  function suggest() {
    const pool = filtered().filter((x) => num(x.points) > 0 && x.img);
    if (pool.length < 3) { toast('نتائج التصفية قليلة: اختر مستوى أو محوراً أوسع.'); return; }
    const target = state.form.type === 'bac' && !state.form.unique ? 40 : 20;
    let best = null;
    for (let t = 0; t < 600; t++) {
      const k = target === 40 ? 8 : (Math.random() < 0.5 ? 3 : 4), pick = [], docs = new Set(), chaps = new Set();
      for (const x of shuffle(pool)) {
        if (pick.length === k) break;
        const c0 = (x.chapters || [])[0];
        if (docs.has(x.doc) || (c0 && chaps.has(c0) && pool.length > 20)) continue;
        pick.push(x); docs.add(x.doc); if (c0) chaps.add(c0);
      }
      const sum = pick.reduce((a, x) => a + num(x.points), 0), score = Math.abs(sum - target) + (pick.length < k ? 50 : 0);
      if (!best || score < best.score) best = { pick, score };
      if (score === 0) break;
    }
    if (state.sel.length && !confirm('سيُستبدل موضوعك الحالي باقتراح جديد. هل تتابع؟')) return;
    state.sel = best.pick.sort((a, b) => num(a.points) - num(b.points)).map((x) => ({ id: x.id, points: x.points }));
    update(); mob('sheet');
    toast(best.score === 0 ? `اقتراح متوازن: ${best.pick.length} تمارين مجموعها ${target}. اضغط مرة أخرى لاقتراح آخر.` : 'اقتراح قريب: عدّل النقاط لتبلغ المجموع المطلوب.');
  }

  /* ------------------------------------------------ توليد LaTeX */
  const texSafe = (s) => String(s || '').replace(/[{}\\%#&$^_~]/g, '');
  function generate() {
    const f = state.form, p = state.prof;
    // murakkab: فراغ أوضح بين التمارين، لا تمرين يبدأ في ذيل صفحة، وسطر الختام لا يبقى وحده
    const opts = (f.type === 'bac' ? ['bac'] : [f.design].concat(f.type === 'serie' ? ['serie'] : [])).concat('murakkab');
    const docs = [...new Set(state.sel.map((s) => byId(s.id)?.doc).filter(Boolean))];
    const macros = docs.map((d) => data.docs[d].macros).filter(Boolean).map((m) => m.replace(/\\newcommand/g, '\\providecommand')).join('\n');
    const half = f.type === 'bac' && !f.unique ? Math.ceil(state.sel.length / 2) : 0;
    const L = [
      `% ${'='.repeat(66)}`, `%  مُركَّب في منصة البيان — فضاء الأساتذة (${new Date().toLocaleDateString('ar-DZ')})`,
      '%  صرّف بـ XeLaTeX. لإظهار الحلول وسلّم التنقيط: صرّف الملف corrige.tex', `%  مصادر التمارين: ${docs.join('، ')}`, `% ${'='.repeat(66)}`,
      `\\documentclass[${opts.join(',')}]{bayan-exam}`,
      f.type !== 'bac' && f.color.toLowerCase() !== COLORS[0] ? `\\theme{${f.color.replace('#', '').toUpperCase()}}` : null, '',
      `\\etablissement{${texSafe(p.etab) || '...................................'}}`, `\\enseignant{${texSafe(p.ens) || '.............................'}}`,
      `\\anneescolaire{${year}}`, `\\niveau{${texSafe(f.niveau)}}`,
      f.type === 'serie' ? `\\axe{${texSafe(f.axe || title())}}` : `\\duree{${texSafe(f.duree)}}`, `\\titre{${texSafe(title())}}`,
      f.type === 'bac' ? `\\session{${texSafe(f.session)}}` + (f.unique ? '\n\\sujetunique' : '') : null,
      macros ? `\n% ---- أوامر تحتاجها بعض التمارين (منقولة من وثائقها الأصلية)\n${macros}` : null,
      '', '\\begin{document}', '\\entete', '',
    ].filter((l) => l !== null);
    state.sel.forEach((s, i) => {
      const x = byId(s.id); if (!x) return;
      if (half && i === 0) L.push('\\sujetbac{الأول}', '');
      if (half && i === half) L.push('\\finsujetbac{الأول}', '\\sujetbac{الثاني}', '');
      const pts = f.type === 'serie' ? '' : String(s.points || '').replace(',', '.');
      // التمرين بعد توحيد كتابته (js/normexo.js): ترقيم حقيقي، أشكال لا تتجاوز العرض، بلا أسطر بيانات
      const body = NORM ? NORM.normalize(x.tex).tex.trimEnd() : x.tex;
      const ttl = f.type === 'bac' ? '' : exTitle(s, x).replace(/[\[\]%]/g, '');
      L.push(`% ---- التمرين ${i + 1} — من: ${data.docs[x.doc].title}`, `\\begin{exercice}[${pts}]${ttl ? `[${ttl}]` : ''}`, body, '\\end{exercice}', '');
    });
    L.push(half ? '\\finsujetbac[]{الثاني}' : '\\finsujet', '\\end{document}', '');
    const out = L.join('\n');
    $('#mk-src').textContent = out;
    return out;
  }
  const CORRIGE = '% التصحيح: يصرّف الموضوع نفسه مع إظهار الحلول وسلّم التنقيط\n% في Overleaf: Menu > Main document > corrige.tex\n\\PassOptionsToClass{solution}{bayan-exam}\n\\input{sujet}\n';
  const README = 'موضوع مُركَّب في منصة البيان — فضاء الأساتذة\n\nsujet.tex  : الموضوع (عدّل الترويسة والنقاط كما تشاء)\ncorrige.tex: التصحيح (التمارين المحلولة فقط تظهر حلولها)\n'
    + 'bayan-exam.cls: الصنف الموحّد\n\nالمحرّك: XeLaTeX (إلزامي). في Overleaf: Menu > Compiler > XeLaTeX\n';
  let clsText = null;
  const getCls = async () => (clsText ??= await (await fetch(BASE + 'bayan-exam.cls')).text());
  const files = async () => [['sujet.tex', generate()], ['corrige.tex', CORRIGE], ['bayan-exam.cls', await getCls()], ['README.txt', README]]
    .map(([name, t]) => ({ name, data: new TextEncoder().encode(t) }));
  const slug = () => (title().replace(/[^\u0600-\u06FFa-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'mawdou');
  async function downloadZip() { BayanZip.download(BayanZip.zip(await files()), `${slug()}.zip`); toast('حُمّل الملف: صرّف sujet.tex و corrige.tex بـ XeLaTeX.'); }
  async function openOverleaf() {
    const form = el('form', { method: 'POST', action: 'https://www.overleaf.com/docs', target: '_blank' });
    for (const fl of (await files()).slice(0, 3)) form.append(el('input', { type: 'hidden', name: 'encoded_snip[]', value: encodeURIComponent(new TextDecoder().decode(fl.data)) }),
      el('input', { type: 'hidden', name: 'snip_name[]', value: fl.name }));
    form.append(el('input', { type: 'hidden', name: 'engine', value: 'xelatex' }), el('input', { type: 'hidden', name: 'main_document', value: 'sujet.tex' }));
    document.body.append(form); form.submit(); form.remove();
  }

  /* ------------------------------------------------ الواجهة العامة */
  const toast = (m) => { let t = $('#mk-toast'); if (!t) { t = el('p', { id: 'mk-toast', class: 'mk2-toast', role: 'status' }); document.body.append(t); }
    t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); };
  // على الهاتف: ثلاث شاشات (التمارين / موضوعي / الترويسة)؛ على الحاسوب: تبويبا اللوحة الجانبية
  function mob(v) {
    document.body.dataset.mob = v;
    $$('.mk2-mob [data-mob]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mob === v)));
    if (v !== 'bank') {
      $$('.mk2-tabs [role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === v)));
      $('#mk-pane-sheet').hidden = v !== 'sheet'; $('#mk-pane-head').hidden = v !== 'head';
    }
  }
  function update() { save(); renderBank(); paintSheet(); generate(); }
  function refresh() { save(); renderTemplates(); renderHead(); renderFilters(); renderBank(); paintSheet(); generate(); }

  function wire() {
    $('#mk-q').addEventListener('input', (e) => { state.f.q = e.target.value.trim(); state.shown = PAGE; renderFilters(); renderBank(); });
    $('#mk-sort').value = state.f.sort;
    $('#mk-sort').addEventListener('change', (e) => { state.f.sort = e.target.value; state.order = null; renderBank(); save(); });
    $('#mk-more').addEventListener('click', () => { state.shown += PAGE; renderBank(); });
    $('#mk-reset').addEventListener('click', () => { Object.assign(state.f, { level: '', stream: '', term: '', chap: [], kind: '', diff: '', solved: false, fig: false, src: '' }); state.shown = PAGE; refresh(); });
    $('#mk-ffab').addEventListener('click', () => document.body.classList.toggle('mk2-fopen'));
    $('#mk-suggest').addEventListener('click', suggest);
    $$('.mk2-tabs [role=tab]').forEach((b) => b.addEventListener('click', () => mob(b.dataset.tab)));
    $$('.mk2-mob [data-mob]').forEach((b) => b.addEventListener('click', () => { mob(b.dataset.mob); scrollTo({ top: 0 }); }));
    $$('.mk2-steps [data-go]').forEach((b) => b.addEventListener('click', () => {
      const g = b.dataset.go;
      if (g === 'tpl') { $('#mk-tpl').open = true; $('#mk-tpl').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (g === 'bank') { mob('bank'); $('#mk-bank').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      mob(g === 'head' ? 'head' : 'sheet');
      (g === 'export' ? $('#mk-export') : $('#mk-side')).scrollIntoView({ behavior: 'smooth', block: g === 'export' ? 'end' : 'start' });
    }));
    $('#mk-zip').addEventListener('click', downloadZip);
    $('#mk-ol').addEventListener('click', openOverleaf);
    $('#mk-clear').addEventListener('click', () => { if (confirm('إفراغ الموضوع من كل التمارين؟')) { state.sel = []; update(); } });
    $('#mk-copy').addEventListener('click', async (e) => {
      try { await navigator.clipboard.writeText(generate()); e.target.textContent = 'تم النسخ ✓'; } catch { e.target.textContent = 'تعذّر النسخ'; }
      setTimeout(() => (e.target.textContent = 'نسخ sujet.tex'), 1500);
    });
    // الورقة الذكية: رمز QR لقسم الأستاذ (تصحيح ذاتي + تقرير مجهول الهوية) — js/waraqa-core.js
    $('#mk-waraqa').addEventListener('click', () => window.BayanWaraqa && BayanWaraqa.make({
      title: title(), source: 'murakkib:' + state.sel.map((x) => x.id).join(',').slice(0, 380), tex: generate(), files }));
    const dlg = $('#mk-dlg');
    $('#mk-d-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    $('#mk-d-prev').addEventListener('click', () => step(-1));
    $('#mk-d-next').addEventListener('click', () => step(1));
    $$('#mk-dlg [data-v]').forEach((b) => b.addEventListener('click', () => { dView = b.dataset.v; if (dId) paintDlg(dId); }));
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(1); if (e.key === 'ArrowRight') step(-1); });
  }

  Promise.all([fetch(BASE + 'data/exercises.json').then((r) => r.json()), fetch(BASE + 'data/catalog.json').then((r) => r.json()).catch(() => ({ templates: [] })),
    window.BayanLib ? BayanLib.load() : null])
    .then(([d0, c, ov]) => {
      // طبقة التحرير من بوابة الإدارة: تمارين مخفية/معدَّلة/جديدة فوق البنك الثابت
      const d = ov ? BayanLib.applyExercises(d0, ov) : d0;
      data = d; catalog = ov ? BayanLib.applyCatalog(c.templates || [], ov) : (c.templates || []);
      state.sel = state.sel.filter((s) => byId(s.id));
      if (DEMO_MODE) {
        state.sel = data.exercises.filter((x) => x.doc === '3as-t2-ikhtibar-ousiya').map((x) => ({ id: x.id, points: x.points }));
        state.prof = { etab: 'ثانوية النجاح', ens: 'الأستاذ رامي حمدوش' };
        Object.assign(state.form, { type: 'exam', design: 'moderne', color: '#0e7c86', kind: 'اختبار', term: 2, niveau: '3 علوم تجريبية', duree: 'ساعتان', customTitle: false });
        Object.assign(state.f, { level: '3AS', chap: [], stream: '', term: '' });
      }
      const stat = (n, l) => el('div', {}, el('b', {}, String(n)), el('small', {}, l));
      $('#mk-stats').replaceChildren(stat(d.exercises.length, 'تمريناً'), stat(d.exercises.filter((x) => x.hasSolution).length, 'محلولاً'),
        stat(d.exercises.filter((x) => x.img).length || '…', 'بمعاينة حقيقية'));
      $('#mk-tpl').open = !state.sel.length;          // القالب مطويّ متى بدأ الأستاذ موضوعه
      fillFrom(); wire(); refresh(); mob(new URLSearchParams(location.search).get('mob') || (innerWidth < 1100 ? 'bank' : 'sheet'));
    })
    .catch(() => { $('#mk-count').textContent = 'تعذّر تحميل بنك التمارين.'; });
})();
