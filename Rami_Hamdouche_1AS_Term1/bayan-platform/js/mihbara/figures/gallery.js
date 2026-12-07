/* محبرة البيان — معرض الأشكال (نختار بالصورة) ومحرّر القالب (حقول قليلة ومعاينة حية) */
(function () {
  'use strict';
  const F = window.MihbaraFig, I = window.MihbaraIcons;
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v); }
    kids.flat().forEach((c) => c != null && c !== false && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  };
  const dataUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  /* أشكال هندسية جاهزة تُفتح في اللوح التفاعلي */
  const o = (id, ...def) => ({ id, def });
  const tri = () => [o('A', 'free', 0, 0), o('B', 'free', 8, 0), o('C', 'free', 2.25, 6), o('t', 'polygon', 'A', 'B', 'C')];
  const PRESETS = [
    ['رسم حر (لوح فارغ)', 'plus', []],
    ['مثلث', 'polygon', tri()],
    ['مثلث وارتفاعاته', 'altitudes', [...tri(), o('H', 'orthocenter', 'A', 'B', 'C'), ...[['A', 'B', 'C', 'a'], ['B', 'C', 'A', 'b'], ['C', 'A', 'B', 'c']].flatMap(([p, q, r, k]) => [o('H_' + k, 'foot', p, q, r), o('s' + k, 'segment', p, 'H_' + k), o('r' + k, 'rightangle', p, 'H_' + k, r)])]],
    ['الدائرة المحيطة', 'circum', [...tri(), o('O', 'circumcenter', 'A', 'B', 'C'), o('c', 'circumcircle', 'A', 'B', 'C')]],
    ['نظرية طاليس', 'para', [o('A', 'free', 2.5, 6), o('B', 'free', 0, 0), o('C', 'free', 8, 0), o('t', 'polygon', 'A', 'B', 'C'), o('ab', 'segment', 'A', 'B'), o('M', 'on', 'ab', 0.6), o('d', 'para', 'M', 'B', 'C'), o('ac', 'segment', 'A', 'C'), o('N', 'inter', 'd', 'ac'), o('mn', 'segment', 'M', 'N')]],
    ['متوازي الأضلاع', 'polygon', [o('A', 'free', 0, 0), o('B', 'free', 6, 0), o('D', 'free', 2, 3.5), o('C', 'translate', 'B', 'A', 'D'), o('p', 'polygon', 'A', 'B', 'C', 'D'), o('ac', 'segment', 'A', 'C'), o('bd', 'segment', 'B', 'D'), o('I', 'mid', 'A', 'C')]],
    ['دائرة ومماس', 'circle', [o('O', 'free', 3, 3), o('M', 'free', 6, 3), o('c', 'circle', 'O', 'M'), o('om', 'segment', 'O', 'M'), o('t', 'perp', 'M', 'O', 'M'), o('T', 'rotate', 'O', 'M', -90), o('r', 'rightangle', 'O', 'M', 'T')].map((x) => (x.id === 'T' ? Object.assign(x, { hidden: true }) : x))],
  ];

  function dialog(cls, title, ...body) {
    const d = el('dialog', { class: 'fg ' + cls },
      el('header', {}, el('b', {}, title), el('button', { type: 'button', class: 'fg-x', 'aria-label': 'إغلاق', onclick: () => d.close() }, '✕')),
      ...body);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal();
    return d;
  }

  function open({ onBoard, onFigure }) {
    const cats = ['هندسة', ...new Set(Object.values(F.templates).map((t) => t.cat))];
    const grid = el('div', { class: 'fg-grid' }), tabs = el('nav', { class: 'fg-tabs' });
    const d = dialog('fg-gallery', 'اختر شكلاً', tabs, grid);
    const card = (name, pic, onclick) => el('button', { type: 'button', class: 'fg-card', onclick }, el('span', { class: 'fg-pic' }, pic), el('span', {}, name));
    function show(cat) {
      [...tabs.children].forEach((b) => b.setAttribute('aria-selected', b.textContent === cat));
      const all = cat === 'الكل';
      const items = [];
      if (all || cat === 'هندسة') {
        for (const [name, icon, objects] of PRESETS) {
          const pic = el('span'); pic.innerHTML = I.svg(icon, 56);
          items.push(card(name, pic, () => { d.close(); onBoard({ v: 1, objects: JSON.parse(JSON.stringify(objects)) }); }));
        }
      }
      for (const t of Object.values(F.templates)) {
        if (!all && t.cat !== cat) continue;
        items.push(card(t.name, el('img', { src: dataUrl(F.svg({ tpl: t.id, p: F.defaults(t.id) })), alt: '' }), () => { d.close(); edit({ tpl: t.id, p: F.defaults(t.id) }, onFigure, 'إدراج'); }));
      }
      grid.replaceChildren(...items);
      grid.scrollTop = 0;
    }
    tabs.append(...['الكل', ...cats].map((c) => el('button', { type: 'button', onclick: () => show(c) }, c)));
    show('الكل');
  }

  function edit(fig, onSave, action) {
    const t = F.templates[fig.tpl], p = F.params(fig.tpl, fig.p);
    const img = el('img', { alt: 'معاينة الشكل' }), err = el('p', { class: 'fg-err', role: 'alert' });
    let svg = '';
    const paint = () => {
      try { svg = F.svg({ tpl: t.id, p }); img.src = dataUrl(svg); err.textContent = ''; ok.disabled = false; copy.disabled = false; img.style.opacity = 1; }
      catch (e) { err.textContent = e.message; ok.disabled = true; copy.disabled = true; img.style.opacity = 0.3; }
    };
    const ok = el('button', { type: 'button', class: 'fg-ok', onclick: () => { d.close(); onSave({ tpl: t.id, p }, svg); } }, action || 'حفظ');
    const copy = el('button', { type: 'button', onclick: async () => {
      try { await navigator.clipboard.writeText(F.tikz({ tpl: t.id, p })); copy.textContent = 'نُسخ الكود ✓'; } catch (e) { code.textContent = F.tikz({ tpl: t.id, p }); code.hidden = false; }
      setTimeout(() => { copy.textContent = 'نسخ كود TikZ'; }, 1800);
    } }, 'نسخ كود TikZ');
    const code = el('pre', { class: 'fg-code', hidden: true });
    const form = el('form', { class: 'fg-form', onsubmit: (e) => { e.preventDefault(); if (!ok.disabled) ok.click(); } },
      t.fields.map((fl) => el('label', {}, el('span', {}, fl.label), el('input', { value: p[fl.key], dir: 'ltr', title: fl.hint || '', oninput: (e) => { p[fl.key] = e.target.value; paint(); } }), fl.hint ? el('small', {}, fl.hint) : null)),
      el('button', { type: 'submit', hidden: true }));
    const d = dialog('fg-edit', t.name, el('div', { class: 'fg-body' }, form, el('div', { class: 'fg-view' }, img, err, code)), el('footer', {}, copy, el('span', { class: 'sp' }), ok));
    paint();
  }

  window.MihbaraGallery = { open, edit, PRESETS };
})();
