/* فضاء الأساتذة — معرض مكتبة البيان للمواضيع.
   الفهرس asatida/data/catalog.json يولّده bayan-exams/tools/build.py (تصريف + تحقق + معاينات + ZIP). */
(() => {
  'use strict';
  const BASE = 'asatida/';
  const LEVELS = { '4AM': 'الرابعة متوسط', '1AS': 'الأولى ثانوي', '2AS': 'الثانية ثانوي', '3AS': 'الثالثة ثانوي' };
  const TERMS = { 1: 'الفصل الأول', 2: 'الفصل الثاني', 3: 'الفصل الثالث' };
  const DESIGNS = { classique: 'كلاسيكي', couleur: 'ملوّن', cadre: 'مؤطّر', colonnes: 'عمودان', bac: 'نمط البكالوريا', moderne: 'عصري', libre: 'صنف حر' };
  // شارة على المصغّرة حسب نوع الوثيقة
  const TYPE_FLAG = { 'سلسلة تمارين': 'سلسلة', 'ملخص درس': 'ملخص', 'كتيّب': 'كتيّب', 'بحث': 'بحث', 'امتحان تجريبي': 'تجريبي', 'موضوع رسمي': 'رسمي' };
  const ENGINES = { xelatex: 'XeLaTeX', lualatex: 'LuaLaTeX', pdflatex: 'pdfLaTeX' };
  const BRANCH_ORDER = ['التعليم المتوسط', 'جذع مشترك علوم', 'جذع مشترك آداب', 'علوم تجريبية', 'رياضيات',
    'تقني رياضي', 'تسيير واقتصاد', 'آداب وفلسفة', 'لغات أجنبية', 'كل الشعب'];
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k);
    return n;
  };
  const isLocal = location.protocol === 'file:' || /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(location.hostname);
  const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' م.ب' : Math.round(n / 1024) + ' ك.ب');
  const branches = (t) => (t.stream || '').split('/').map((s) => s.trim()).filter(Boolean)
    .map((s) => (s.startsWith('جذع') ? (s.includes('آداب') ? 'جذع مشترك آداب' : 'جذع مشترك علوم') : s));
  const isSerie = (t) => t.type.includes('سلسلة');

  const PER_PAGE = 12;
  let all = [];
  let texlive = '';
  const state = { q: '', level: '', type: '', branch: '', term: '', design: '', page: 1 };
  const getters = {
    level: (t) => [t.level], type: (t) => [t.type], branch: branches,
    term: (t) => [String(t.term)], design: (t) => [t.design || 'classique'],
  };
  const labels = {
    level: (v) => LEVELS[v] || v, type: (v) => v, branch: (v) => v,
    term: (v) => TERMS[v] || v, design: (v) => DESIGNS[v] || v,
  };

  /* ------------------------------------------------ التصفية */
  function chips(box) {
    const key = box.dataset.key;
    let values = [...new Set(all.flatMap(getters[key]))];
    if (key === 'level') values = Object.keys(LEVELS).filter((l) => values.includes(l));
    else if (key === 'branch') values.sort((a, b) => BRANCH_ORDER.indexOf(a) - BRANCH_ORDER.indexOf(b));
    else values.sort();
    if (values.length < 2) { box.hidden = true; return; }
    const paint = () => box.replaceChildren(
      el('span', {}, box.getAttribute('aria-label') + ':'),
      ...[['', 'الكل'], ...values.map((v) => [v, labels[key](v)])].map(([v, l]) =>
        el('button', { class: 'ax-chip', type: 'button', 'aria-pressed': String(state[key] === v),
          onclick: () => { state[key] = v; state.page = 1; paint(); render(); } }, l)));
    paint();
  }
  const norm = (s) => s.toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  function matches(t) {
    for (const k of Object.keys(getters)) if (state[k] && !getters[k](t).includes(state[k])) return false;
    if (!state.q) return true;
    const hay = norm([t.title, t.summary, t.stream, t.type, byline(t), t.cls || '', ...(t.chapters || [])].join(' '));
    return norm(state.q).split(/\s+/).every((w) => hay.includes(w));
  }

  /* ------------------------------------------------ البطاقات */
  const compat = (t) => [
    el('span', { class: 'ax-badge ok', title: 'يُفتح ويُصرَّف في Overleaf' }, 'Overleaf'),
    el('span', { class: 'ax-badge ok', title: 'تم التحقق من التصريف آلياً' }, 'TeX Live ' + t.verified.texlive),
    el('span', { class: 'ax-badge', title: 'المحرّك المطلوب' }, ENGINES[t.engine] || t.engine),
    // مساهمة بصنف حرّ: نُظهر الصنف كما كتبه صاحبه
    t.open && t.cls && t.cls !== 'bayan-exam' ? el('span', { class: 'ax-badge', title: 'الصنف المستعمل' }, t.cls) : null,
  ].filter(Boolean);
  const byline = (t) => (t.author && t.author.name
    ? [t.author.name, t.author.school, t.author.wilaya].filter(Boolean).join(' · ') : '');
  function card(t) {
    return el('button', { class: 'ax-card', type: 'button', onclick: () => open(t.id), 'aria-label': t.title },
      el('div', { class: 'ax-thumb' },
        el('img', { src: fileOf(t, t.previews.sujet[0]), alt: '', loading: 'lazy', decoding: 'async' }),
        el('div', { class: 'ax-flag' },
          TYPE_FLAG[t.type] ? el('span', { class: 'serie' }, TYPE_FLAG[t.type]) : null,
          t.lang === 'fr' ? el('span', { class: 'fr' }, 'FR') : null)),
      el('div', { class: 'ax-cbody' },
        el('p', { class: 'ax-kick' }, [LEVELS[t.level], branches(t).join(' / '), TERMS[t.term]].filter(Boolean).join(' · ')),
        el('h3', {}, t.title),
        el('p', { class: 'ax-kick' }, [t.type, t.duration, DESIGNS[t.design] ? 'تصميم ' + DESIGNS[t.design] : ''].filter(Boolean).join(' · ')),
        // كثافة المحتوى: عدد التمارين والأسئلة (يحسبها خط البناء) ومصدر الوثيقة
        t.stats ? el('p', { class: 'ax-kick' }, `${t.stats.exercises} تمارين · ${t.stats.questions} سؤالاً`
          + (t.source && !t.author ? ' · ' + t.source.replace(/ —.*/, '') : '')) : null,
        byline(t) ? el('p', { class: 'ax-kick ax-author' }, '✍ مساهمة: ' + byline(t)) : null,
        el('div', { class: 'ax-tagrow' }, (t.chapters || []).slice(0, 3).map((c) => el('i', {}, c))),
        el('div', { class: 'ax-compat' }, compat(t))));
  }
  function pageList(page, total) {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
    if (page <= 3) { pages.add(2); pages.add(3); pages.add(4); }
    if (page >= total - 2) { pages.add(total - 3); pages.add(total - 2); pages.add(total - 1); }
    const sorted = [...pages].sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i] - sorted[i - 1] === 2) out.push(sorted[i] - 1);
      else if (i > 0 && sorted[i] - sorted[i - 1] > 2) out.push('…');
      out.push(sorted[i]);
    }
    return out;
  }
  function syncPageUrl() {
    if (dlg.open) return;
    try {
      const u = new URL(location.href);
      if (state.page > 1) u.searchParams.set('page', String(state.page));
      else u.searchParams.delete('page');
      const next = u.pathname + u.search + u.hash;
      if (next !== location.pathname + location.search + location.hash) history.replaceState(null, '', next);
    } catch { /* */ }
  }
  function goPage(p, scroll = false) {
    state.page = p;
    render();
    if (scroll) {
      const target = $('.ax-tools') || $('#ax-count');
      if (target) target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function renderPager(totalPages) {
    const pager = $('#ax-pager'), mini = $('#ax-mini-pager');
    const show = totalPages > 1;
    pager.hidden = !show;
    mini.hidden = !show;
    if (!show) { pager.replaceChildren(); mini.replaceChildren(); return; }
    const navBtn = (label, target, disabled, ariaLabel, scroll) =>
      el('button', { class: 'ax-pg', type: 'button', disabled, 'aria-label': ariaLabel, onclick: () => goPage(target, scroll) }, label);
    mini.replaceChildren(
      navBtn('→', state.page - 1, state.page <= 1, 'الصفحة السابقة', false),
      el('span', {}, `صفحة ${state.page} من ${totalPages}`),
      navBtn('←', state.page + 1, state.page >= totalPages, 'الصفحة التالية', false));
    pager.replaceChildren(
      navBtn('→ السابق', state.page - 1, state.page <= 1, 'الصفحة السابقة', true),
      ...pageList(state.page, totalPages).map((item) => item === '…'
        ? el('span', { class: 'ax-pg-dots', 'aria-hidden': 'true' }, '…')
        : el('button', {
            class: 'ax-pg', type: 'button',
            'aria-current': item === state.page ? 'page' : null,
            'aria-label': `الصفحة ${item}`,
            onclick: item === state.page ? null : () => goPage(item, true),
          }, String(item))),
      navBtn('التالي ←', state.page + 1, state.page >= totalPages, 'الصفحة التالية', true));
  }
  function render() {
    const list = all.filter(matches);
    const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    state.page = Math.max(1, Math.min(state.page, totalPages));
    const start = (state.page - 1) * PER_PAGE;
    const slice = list.slice(start, start + PER_PAGE);
    $('#ax-grid').replaceChildren(...slice.map(card));
    $('#ax-empty').hidden = list.length > 0;
    const baseCount = list.length === all.length ? `${all.length} وثيقة` : `${list.length} من ${all.length}`;
    $('#ax-count').textContent = totalPages > 1 ? `${baseCount} · الصفحة ${state.page} من ${totalPages}` : baseCount;
    renderPager(totalPages);
    syncPageUrl();
  }

  /* ------------------------------------------------ المعاينة */
  const dlg = $('#ax-viewer');
  let current = null;
  const absolute = (p) => new URL(p, location.href).href;
  // ملفات الموضوع: ثابتة في asatida/t/<id>/ أو في حاوية Supabase لمواضيع أُضيفت من بوابة الإدارة
  const fileOf = (t, name) => (t.urls && t.urls[name] ? t.urls[name] : t.base ? t.base.replace(/\/?$/, '/') + name : `${BASE}t/${t.id}/${name}`);
  const zipOf = (t) => (t.base || t.urls ? fileOf(t, t.zip) : BASE + t.zip);
  const overleaf = (zip, name, engine = 'xelatex') =>
    'https://www.overleaf.com/docs?' + new URLSearchParams({ snip_uri: absolute(zip), engine, snip_name: name });

  /* ------------------------------------------------ وضع التدرّب (للتلميذ)
     يُقفل التصحيح والكود حتى يكشفه التلميذ بنفسه، مع مؤقت بمدة الموضوع. */
  const practice = { on: false, revealed: false, end: 0, tick: null };
  function minutesOf(t) {            // «ساعتان» → 120 ، «03 سا و30 د» → 210 ، «ساعة ونصف» → 90
    const d = t.duration || '';
    let m = 0;
    const h = d.match(/(\d+)\s*(سا|ساعات|ساعة)/);
    if (h) m = +h[1] * 60; else if (d.includes('ساعتان')) m = 120; else if (d.includes('ساعة')) m = 60;
    if (/ونصف|و\s*30/.test(d)) m += 30;
    return m || 45;                   // السلاسل والملخصات: 45 دقيقة افتراضياً
  }
  function paintTimer() {
    const left = Math.max(0, practice.end - Date.now());
    const mm = Math.floor(left / 60000), ss = Math.floor(left / 1000) % 60;
    $('#ax-v-timer').textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    if (!left) { clearInterval(practice.tick); practice.tick = null; }
  }
  function startTimer() {
    clearInterval(practice.tick);
    practice.end = Date.now() + minutesOf(current) * 60000;
    $('#ax-v-timer').hidden = false; paintTimer();
    practice.tick = setInterval(paintTimer, 1000);
  }
  function resetPractice() {
    clearInterval(practice.tick); practice.tick = null; practice.revealed = false;
    $('#ax-v-timer').hidden = true;
    $('#ax-v-practice').setAttribute('aria-pressed', String(practice.on));
  }
  function lockPanel() {
    return el('div', { class: 'ax-lock' },
      el('b', {}, 'التصحيح مقفل في وضع التدرّب'),
      el('p', {}, `حلّ الموضوع على ورقة في ${minutesOf(current)} دقيقة دون النظر إلى الحل، ثم اكشف التصحيح وقيّم نفسك بسلّم التنقيط.`),
      el('div', { class: 'row' },
        el('button', { class: 'btn teal', type: 'button', onclick: startTimer }, '⏱ ابدأ المؤقت'),
        el('button', { class: 'btn gold', type: 'button', onclick: () => { practice.revealed = true; showTab('corrige'); } }, 'أنهيت: اكشف التصحيح')));
  }

  function showTab(name) {
    dlg.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    const locked = practice.on && !practice.revealed && name !== 'sujet';
    const code = name === 'code' && !locked;
    $('#ax-v-pages').hidden = code;
    $('#ax-v-code').hidden = !code;
    if (locked) { $('#ax-v-pages').replaceChildren(lockPanel()); return; }
    if (code) return loadCode();
    const t = current;
    const n = t.previews[name].length;
    $('#ax-v-pages').replaceChildren(...t.previews[name].map((f, i) =>
      el('figure', {},
        el('img', { src: fileOf(t, f), alt: `${name === 'sujet' ? 'الموضوع' : 'التصحيح'} — الصفحة ${i + 1}`, loading: i ? 'lazy' : 'eager' }),
        el('figcaption', {}, `الصفحة ${i + 1} من ${n}`))));
    $('#ax-v-pages').scrollTop = 0;
  }
  async function loadCode() {
    const box = $('#ax-v-src');
    if (box.dataset.id === current.id) return;
    box.textContent = '…';
    try {
      const r = await fetch(fileOf(current, 'sujet.tex'));
      if (!r.ok) throw new Error(r.status);
      box.textContent = await r.text();
      box.dataset.id = current.id;
    } catch { box.textContent = 'تعذّر تحميل الكود.'; }
  }
  function open(id, push = true) {
    const t = all.find((x) => x.id === id);
    if (!t) return;
    current = t;
    $('#ax-v-kicker').textContent = [LEVELS[t.level], t.stream, TERMS[t.term], t.type].filter(Boolean).join(' · ');
    $('#ax-v-title').textContent = t.title;
    const zip = zipOf(t);
    $('#ax-v-zip').href = zip;
    $('#ax-v-zip').setAttribute('download', `${t.id}.zip`);
    $('#ax-v-zipsize').textContent = `(${kb(t.zipSize)})`;
    // موضوع أُضيف من البوابة دون حزمة المصدر: لا ZIP ولا Overleaf
    $('#ax-v-zip').hidden = $('#ax-v-overleaf').hidden = !t.zip;
    $('#ax-v-overleaf').href = overleaf(zip, t.title, t.engine);
    $('#ax-v-localnote').hidden = !isLocal;
    $('#ax-v-pdf-s').href = fileOf(t, 'sujet.pdf');
    $('#ax-v-pdf-c').href = fileOf(t, 'corrige.pdf');
    // مساهمة دون تصحيح: نخفي تبويب التصحيح وزرّه
    const noCorr = t.hasCorrige === false || !t.previews.corrige.length;
    $('#ax-v-pdf-c').hidden = noCorr;
    dlg.querySelector('[data-tab=corrige]').hidden = noCorr;
    $('#ax-v-practice').hidden = noCorr;
    // الورقة الذكية: للمواضيع المكتوبة بالصنف الموحّد والمرفقة بسلّم تنقيط
    $('#ax-v-waraqa').hidden = noCorr || !!t.open || !window.BayanWaraqa || ['ملخص درس', 'كتيّب', 'بحث'].includes(t.type);
    const rows = [
      ['المستوى', LEVELS[t.level]], ['الشعبة', t.stream], ['الفصل', TERMS[t.term]], ['النوع', t.type],
      [isSerie(t) ? 'المحتوى' : 'المدة', t.duration], ['التصميم', DESIGNS[t.design] || 'كلاسيكي'],
      ['الصفحات', noCorr ? `الموضوع ${t.pages.sujet} (دون تصحيح)` : `الموضوع ${t.pages.sujet} · التصحيح ${t.pages.corrige}`],
      ...(byline(t) ? [['المؤلف', byline(t)]] : []),
      ...(t.open ? [['المصدر', `صنف ${t.cls || 'حر'} · الملف الرئيسي ${t.main || ''}` + (t.license ? ' · ' + t.license : '')]] : []),
      ['اللغة', t.lang === 'fr' ? 'الفرنسية' : 'العربية'], ['المحاور', (t.chapters || []).join('، ')],
      ['تحقّق', `TeX Live ${t.verified.texlive} · ${t.verified.date}`],
    ];
    $('#ax-v-meta').replaceChildren(...rows.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
    $('#ax-v-compat').replaceChildren(...compat(t));
    $('#ax-v-summary').textContent = t.summary || '';
    $('#ax-v-src').dataset.id = '';
    resetPractice();
    showTab('sujet');
    if (!dlg.open) dlg.showModal();
    if (push) history.replaceState(null, '', '#' + t.id);
  }
  dlg.addEventListener('close', () => { clearInterval(practice.tick); history.replaceState(null, '', location.pathname + location.search); });
  $('#ax-v-practice').addEventListener('click', () => {
    practice.on = !practice.on; resetPractice(); showTab('sujet');
    try { localStorage.setItem('bayan.asatida.practice', practice.on ? '1' : ''); } catch { /* */ }
  });
  try { practice.on = localStorage.getItem('bayan.asatida.practice') === '1'; } catch { /* */ }
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  $('#ax-v-close').addEventListener('click', () => dlg.close());
  dlg.querySelectorAll('[role=tab]').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  $('#ax-v-waraqa').addEventListener('click', async () => {
    const t = current;
    try {
      const tex = await (await fetch(fileOf(t, 'sujet.tex'))).text();
      BayanWaraqa.make({
        title: t.title, source: t.id, tex, engine: t.engine,
        // ملفات الموضوع كما هي، مع أحدث نسخة من الصنف (فيها \waraqa)
        files: async () => {
          const [files, cls] = await Promise.all([
            fetch(zipOf(t)).then((r) => r.arrayBuffer()).then(BayanZip.unzip),
            fetch(BASE + 'bayan-exam.cls').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b))]);
          return [...files.filter((f) => f.name !== 'bayan-exam.cls'), { name: 'bayan-exam.cls', data: cls }];
        },
      });
    } catch { alert('تعذّر تحميل الموضوع.'); }
  });
  $('#ax-v-copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('#ax-v-src').textContent); b.textContent = 'تم النسخ ✓'; }
    catch { b.textContent = 'تعذّر النسخ'; }
    setTimeout(() => (b.textContent = 'نسخ الكود'), 1600);
  });

  /* ------------------------------------------------ الإقلاع */
  $('#ax-starter-ol').href = overleaf(BASE + 't/bayan-exam-starter.zip', 'bayan-exam');
  fetch(BASE + 'data/catalog.json')
    .then((r) => r.json())
    .then(async (data) => {
      // طبقة التحرير من بوابة الإدارة (إخفاء/تعديل/مواضيع جديدة) فوق الفهرس الثابت
      all = window.BayanLib ? BayanLib.applyCatalog(data.templates, await BayanLib.load()) : data.templates;
      texlive = data.texlive;
      const count = (...types) => all.filter((t) => types.includes(t.type)).length;
      const stat = (n, l) => el('div', {}, el('b', {}, String(n)), el('small', {}, l));
      $('#ax-stats').replaceChildren(
        stat(count('فرض', 'اختبار', 'امتحان تجريبي', 'موضوع رسمي'), 'فرضاً واختباراً'), stat(count('سلسلة تمارين'), 'سلسلة تمارين'),
        stat(count('ملخص درس', 'كتيّب'), 'ملخصاً وكتيّباً'), stat(count('بحث'), 'بحوث مصوّرة'),
        stat(new Set(all.map((t) => t.level)).size, 'مستويات'));
      document.querySelectorAll('.ax-chips').forEach(chips);
      const urlPage = parseInt(new URLSearchParams(location.search).get('page'), 10);
      if (urlPage > 0) state.page = urlPage;
      $('#ax-q').addEventListener('input', (e) => { state.q = e.target.value.trim(); state.page = 1; render(); });
      render();
      const id = decodeURIComponent(location.hash.slice(1));
      if (id && all.some((t) => t.id === id)) open(id, false);
    })
    .catch(() => { $('#ax-count').textContent = 'تعذّر تحميل الفهرس.'; });
})();
