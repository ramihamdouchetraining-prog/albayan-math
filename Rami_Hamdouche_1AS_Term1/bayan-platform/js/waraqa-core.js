/* =====================================================================
   «الورقة الذكية» — النواة المشتركة (المكتبة، المُركِّب، صفحة الورقة)
   ---------------------------------------------------------------------
   الفكرة: كل موضوع يطبعه الأستاذ يحمل رمز QR خاصاً بقسمه (\waraqa في الصنف).
   بعد الامتحان يفتح الأستاذ التصحيح، فيصحّح كل تلميذ ورقته بنفسه بسلّم التنقيط
   (عناصر \pts في الحلول)، ويستلم الأستاذ تقريراً مجهول الهوية عن قسمه.

   BayanWaraqa.bareme(tex)        → [{title, points, s, items:[{t, p}]}]  من sujet.tex بالصنف الموحّد
   BayanWaraqa.api(fn, body)      → استدعاء دوال Supabase (supabase/006_waraqa_khata.sql)
                                    وعلى localhost: محاكاة في localStorage (لا تلمس البيانات الحقيقية)
   BayanWaraqa.render(text)       → HTML بصيغ KaTeX
   BayanWaraqa.qr(el, text, size) → رمز QR (مكتبة qrcode-generator من cdnjs)
   BayanWaraqa.make({...})        → نافذة «ورقة ذكية لقسمي» (إنشاء + ZIP/Overleaf بالرمز)
   ===================================================================== */
(() => {
  'use strict';
  const SITE = 'https://albayan-math.vercel.app';
  const cfg = (window.BAYAN && window.BAYAN.config) || {};
  const isLocal = location.protocol === 'file:' || /^(localhost|127\.|\[::1\])/.test(location.hostname);
  const MOCK = isLocal && !/[?&]live\b/.test(location.search);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k);
    return n;
  };
  const device = () => {
    try {
      let d = localStorage.getItem('bayan.device');
      if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : 'd' + Date.now() + Math.random().toString(16).slice(2)); localStorage.setItem('bayan.device', d); }
      return d;
    } catch { return 'd' + Date.now(); }
  };

  /* ------------------------------------------------ شبكة التصحيح من LaTeX */
  const MARK = /\\(?:pts|nuqta|radarnuqta)\{\s*([\d.,]+)\s*\}/;
  function cleanText(t) {
    t = t.replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$').replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$');
    t = t.replace(/\\begin\{(figltr|tikzpicture|shakl|LTR|axis)\}[\s\S]*?\\end\{\1\}/g, ' (شكل) ');
    t = t.replace(/\\begin\{(center|minipage|tcolorbox|masyada|maaloma|nasiha|encadre|questions|enumerate|itemize)\}(\[[^\]]*\])?(\{[^}]*\})?/g, ' ')
      .replace(/\\end\{[a-zA-Z*]+\}/g, ' ');
    // داخل الصيغ نحتفظ بكل شيء؛ خارجها نزيل أوامر التنسيق
    return t.split('$').map((p, i) => (i % 2 ? p : p
      .replace(/\\\\(\[[^\]]*\])?/g, ' ').replace(/\\(par|noindent|medskip|smallskip|bigskip|hfill|quad|qquad|newline|item)\b/g, ' ')
      .replace(/\\(vspace|hspace)\*?\{[^}]*\}/g, ' ')
      .replace(/\\(textbf|textit|emph|LR|RL|ltr|text|mbox|khatwa|vstep|tadhkir|limadha|tariqaukhra|tahaqquq|fakh|underline|textcolor\{[^}]*\})\{/g, '{')
      .replace(/\\[a-zA-Z@]+\*?/g, ' ').replace(/[{}~]/g, ' ').replace(/\\ /g, ' ')))
      .join('$').replace(/\s+/g, ' ').trim().slice(0, 600);
  }
  function bareme(tex) {
    const at = tex.indexOf('\\begin{document}');
    const body = at >= 0 ? tex.slice(at) : tex;
    // البكالوريا: موضوعان، والتلميذ يصحّح الموضوع الذي اختاره فقط
    const subjects = [...body.matchAll(/\\sujetbac\{([^}]*)\}/g)].map((m) => ({ at: m.index, name: 'الموضوع ' + m[1] }));
    const out = [];
    for (const m of body.matchAll(/\\begin\{exercice\}(?:\[([^\]]*)\])?(?:\[([^\]]*)\])?([\s\S]*?)\\end\{exercice\}/g)) {
      const sol = [...m[3].matchAll(/\\begin\{(solution|hall)\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{\1\}/g)].map((x) => x[2]).join('\n');
      const items = [];
      const take = (txt, lastItemOnly) => {
        const parts = txt.split(MARK);
        for (let i = 0; i + 1 < parts.length; i += 2) {
          const p = parseFloat(parts[i + 1].replace(',', '.'));
          let t = parts[i];
          if (lastItemOnly && t.includes('\\item')) t = t.slice(t.lastIndexOf('\\item') + 5);   // نص السؤال نفسه
          if (p > 0) items.push({ t: cleanText(t) || '—', p });
        }
      };
      take(sol, false);
      // صيغة كتب «البيان»: العلامات على الأسئلة نفسها (\nuqta) والحل المفصّل في hall بعد التمارين
      if (!items.length) take(m[3].replace(/\\begin\{(solution|hall)\}[\s\S]*?\\end\{\1\}/g, ''), true);
      if (!items.length) continue;
      let s = 0; subjects.forEach((x, k) => { if (x.at < m.index) s = k; });
      out.push({ title: cleanText(m[2] || ''), points: parseFloat((m[1] || '').replace(',', '.')) || items.reduce((a, b) => a + b.p, 0),
        s, sname: subjects[s] ? subjects[s].name : '', items });
    }
    return out;
  }
  const totalOf = (exs) => exs.reduce((a, e) => a + e.items.reduce((b, it) => b + it.p, 0), 0);

  /* ------------------------------------------------ عرض الرياضيات */
  const MACROS = { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}', '\\D': '\\mathbb{D}',
    '\\CC': '\\mathbb{C}', '\\e': '\\mathrm{e}', '\\im': '\\mathrm{i}', '\\ii': '\\mathrm{i}', '\\dx': '\\,\\mathrm{d}x', '\\dd': '\\,\\mathrm{d}',
    '\\vect': '\\overrightarrow{#1}', '\\repere': '(O;\\vec\\imath,\\vec\\jmath)', '\\repereortho': '(O;\\vec u,\\vec v)',
    '\\vi': '\\vec\\imath', '\\vj': '\\vec\\jmath', '\\abs': '\\left|#1\\right|', '\\limx': '\\lim\\limits_{x\\to #1}', '\\PGCD': '\\operatorname{PGCD}',
    '\\Cnp': 'C_{#1}^{#2}', '\\xy': '(#1\\,;\\,#2)', '\\pts': '' };
  const km = (p, d) => (window.katex ? katex.renderToString(p, { throwOnError: false, displayMode: d, macros: { ...MACROS } }) : esc(p));
  const render = (s) => String(s || '').split('$$').map((b, j) => (j % 2 ? `<div class="mb" dir="ltr">${km(b, true)}</div>`
    : b.split('$').map((p, i) => (i % 2 ? `<span class="m" dir="ltr">${km(p, false)}</span>` : esc(p))).join(''))).join('');

  /* ------------------------------------------------ رمز QR */
  let qrLib = null;
  const loadQr = () => qrLib || (qrLib = new Promise((res, rej) => {
    if (window.qrcode) return res(window.qrcode);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    s.onload = () => res(window.qrcode); s.onerror = rej; document.head.append(s);
  }));
  async function qr(box, text, size = 220) {
    try {
      const q = (await loadQr())(0, 'M'); q.addData(text); q.make();
      const cell = Math.max(2, Math.floor(size / (q.getModuleCount() + 8)));
      box.innerHTML = q.createSvgTag({ cellSize: cell, margin: cell * 4, scalable: true });
      const svg = box.querySelector('svg'); if (svg) { svg.setAttribute('width', size); svg.setAttribute('height', size); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'رمز QR'); }
    } catch { box.textContent = text; }
  }

  /* ------------------------------------------------ الخادم (أو محاكاة محلية) */
  const ERR = {
    BAYAN_PAPER_NOT_FOUND: 'لا توجد ورقة بهذا الرمز. تحقّق منه.', BAYAN_LOCKED: 'التصحيح مقفل: يفتحه أستاذك بعد جمع الأوراق.',
    BAYAN_BAD_KEY: 'رابط الأستاذ غير صحيح.', BAYAN_BAD_PAPER: 'لم نجد سلّم تنقيط صالحاً في هذا الموضوع.',
    BAYAN_BAD_MARKS: 'علامات غير صالحة.', BAYAN_BUSY: 'ضغط كبير الآن، أعد المحاولة بعد دقيقة.',
  };
  const message = (e) => {
    const m = String((e && e.message) || e); const k = Object.keys(ERR).find((x) => m.includes(x));
    if (k) return ERR[k];
    if (/Could not find the function|schema cache|PGRST202|404/.test(m)) return 'الميزة قيد التفعيل على الخادم، أعد المحاولة لاحقاً.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'تعذّر الاتصال. تحقّق من الإنترنت.';
    return m;
  };
  /* ورقة المثال DEMO26: تقرير قسم ببيانات افتراضية (معلَنة) ليرى الأستاذ ما سيحصل عليه قبل أن يجرّب.
     البنية من موضوع حقيقي في المكتبة، والعلامات مولَّدة بقانون ثابت (لا تمثّل تلاميذ حقيقيين). */
  const DEMO = 'DEMO26';
  let demoCache = null;
  async function demo(fn, b) {
    if (!demoCache) {
      const tex = await (await fetch((location.pathname.startsWith('/w/') ? '/' : '') + 'asatida/t/3as-t2-ikhtibar-ousiya/sujet.tex')).text();
      const structure = bareme(tex), items = structure.flatMap((e) => e.items);
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const hard = new Set([4, 5, 9, 17, 18, 27, 30]);                // عناصر «صعبة» في المثال
      const results = Array.from({ length: 28 }, () => {
        const lvl = 0.35 + rnd() * 0.6;
        return items.map((it, k) => { const pr = hard.has(k) ? lvl * 0.45 : lvl; const r = rnd(); return r < pr ? it.p : r < pr + 0.15 && it.p >= 0.5 ? it.p / 2 : 0; });
      });
      demoCache = { structure, items, results, total: items.reduce((a, x) => a + x.p, 0) };
    }
    const D = demoCache, now = new Date().toISOString(), scores = D.results.map((m) => m.reduce((a, x) => a + x, 0));
    const avg = Math.round(scores.reduce((a, x) => a + x, 0) / scores.length * 100) / 100;
    const base = { code: DEMO, title: 'مثال توضيحي — اختبار الفصل الثاني (المتتاليات والدالة الأسية)', label: 'قسم افتراضي · بيانات توضيحية', total: D.total, opens_at: now, now };
    if (fn === 'waraqa_get') return { ...base, n_items: D.items.length, open: true, structure: D.structure, n: scores.length };
    if (fn === 'waraqa_submit') return { score: b.p_marks.reduce((a, m) => a + (m || 0), 0), total: D.total, n: scores.length + 1, avg };
    if (fn === 'waraqa_report') return { ...base, structure: D.structure, n: scores.length, avg, scores: scores.slice().sort((a, c) => a - c),
      item_sums: D.items.map((_, k) => D.results.reduce((a, m) => a + m[k], 0)), item_counts: D.items.map(() => scores.length) };
    if (fn === 'waraqa_open') return { opens_at: now, now };
    throw new Error('BAYAN_PAPER_NOT_FOUND');
  }
  async function rpc(fn, body) {
    if (body && String(body.p_code || '').toUpperCase() === DEMO) return demo(fn, body);
    if (MOCK) return mock(fn, body);
    const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
      method: 'POST', body: JSON.stringify(body),
      headers: { apikey: cfg.supabaseKey, Authorization: 'Bearer ' + cfg.supabaseKey, 'Content-Type': 'application/json' },
    });
    const t = await r.text();
    if (!r.ok) { let m = t; try { const j = JSON.parse(t); m = j.message || j.code || t; } catch { /* */ } throw new Error(m || 'HTTP ' + r.status); }
    return t ? JSON.parse(t) : null;
  }
  // محاكاة محلية لنفس الدوال (للتجربة على localhost فقط)
  function mock(fn, b) {
    const K = 'bayan.waraqa.mockdb';
    const db = JSON.parse(localStorage.getItem(K) || '{"papers":{},"results":{},"khata":{}}');
    const save = () => localStorage.setItem(K, JSON.stringify(db));
    const now = new Date().toISOString();
    const P = (c) => { const p = db.papers[String(c).toUpperCase()]; if (!p) throw new Error('BAYAN_PAPER_NOT_FOUND'); return p; };
    const isOpen = (p) => !!p.opens_at && p.opens_at <= now;
    const res = (c) => Object.values(db.results[c] || {});
    const avg = (c) => { const r = res(c); return r.length ? Math.round(r.reduce((a, x) => a + x.score, 0) / r.length * 100) / 100 : null; };
    if (fn === 'waraqa_create') {
      const code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
      const key = Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2);
      const items = b.p_structure.flatMap((e) => e.items);
      db.papers[code] = { code, key, title: b.p_title, label: b.p_label, structure: b.p_structure, n_items: items.length, total: items.reduce((a, x) => a + x.p, 0), opens_at: null };
      save(); return { code, key, n_items: items.length, total: db.papers[code].total };
    }
    if (fn === 'waraqa_get') { const p = P(b.p_code); return { code: p.code, title: p.title, label: p.label, total: p.total, n_items: p.n_items, open: isOpen(p), opens_at: p.opens_at, now, structure: isOpen(p) ? p.structure : null, n: res(p.code).length }; }
    if (fn === 'waraqa_submit') {
      const p = P(b.p_code); if (!isOpen(p)) throw new Error('BAYAN_LOCKED');
      const score = b.p_marks.reduce((a, m) => a + (m == null ? 0 : m), 0);
      (db.results[p.code] ||= {})[b.p_device] = { marks: b.p_marks, score }; save();
      return { score, total: p.total, n: res(p.code).length, avg: avg(p.code) };
    }
    if (fn === 'waraqa_open') { const p = P(b.p_code); if (p.key !== b.p_key) throw new Error('BAYAN_BAD_KEY'); p.opens_at = b.p_at; save(); return { opens_at: b.p_at, now }; }
    if (fn === 'waraqa_report') {
      const p = P(b.p_code); if (p.key !== b.p_key) throw new Error('BAYAN_BAD_KEY');
      const r = res(p.code);
      const sums = Array.from({ length: p.n_items }, (_, i) => r.reduce((a, x) => a + (x.marks[i] == null ? 0 : x.marks[i]), 0));
      const counts = Array.from({ length: p.n_items }, (_, i) => r.filter((x) => x.marks[i] != null).length);
      return { code: p.code, title: p.title, label: p.label, total: p.total, opens_at: p.opens_at, now, structure: p.structure, n: r.length, avg: avg(p.code), scores: r.map((x) => x.score).sort((a, c) => a - c), item_sums: sums, item_counts: counts };
    }
    if (fn === 'khata_vote' || fn === 'khata_stats') {
      const v = (db.khata[b.p_challenge] ||= {});
      if (fn === 'khata_vote' && !(b.p_device in v)) { v[b.p_device] = { line: b.p_line, correct: b.p_correct }; save(); }
      const all = Object.values(v), lines = {};
      all.forEach((x) => { lines[x.line] = (lines[x.line] || 0) + 1; });
      return { n: all.length, found: all.filter((x) => x.correct).length, lines };
    }
    throw new Error('mock: ' + fn);
  }

  /* ------------------------------------------------ أوراقي (على جهاز الأستاذ) */
  const MINE = 'bayan.waraqa.mine';
  const mine = () => { try { return JSON.parse(localStorage.getItem(MINE) || '[]'); } catch { return []; } };
  const remember = (p) => { try { localStorage.setItem(MINE, JSON.stringify([p, ...mine().filter((x) => x.code !== p.code)].slice(0, 60))); } catch { /* */ } };
  const studentUrl = (code) => `${SITE}/w/${code}`;
  const teacherUrl = (code, key) => `${SITE}/w/${code}#k=${key}`;
  const localUrl = (code, key) => `waraqa.html?c=${code}${key ? '#k=' + key : ''}`;
  const pageUrl = (code, key) => (isLocal ? localUrl(code, key) : (key ? teacherUrl(code, key) : studentUrl(code)));
  const texLine = (code) => `\\waraqa{${studentUrl(code)}}{${code}}`;
  function inject(tex, code) {
    const line = texLine(code);
    if (tex.includes('\\waraqa{')) return tex.replace(/\\waraqa\{[^}]*\}\{[^}]*\}/, line);
    const m = tex.match(/^\\documentclass.*$/m);
    return m ? tex.slice(0, m.index + m[0].length) + '\n' + line + tex.slice(m.index + m[0].length) : line + '\n' + tex;
  }

  /* ------------------------------------------------ نافذة «ورقة ذكية لقسمي» */
  // opts: { title, source, tex (sujet.tex), files: async () => [{name, data}] , engine }
  async function make(opts) {
    const exs = bareme(opts.tex || '');
    const dlg = el('dialog', { class: 'wq-dlg', 'aria-label': 'ورقة ذكية' });
    const close = () => { dlg.close(); dlg.remove(); };
    const head = el('div', { class: 'wq-dhead' }, el('b', {}, '📱 ورقة ذكية لقسمي'),
      el('button', { class: 'iconbtn', type: 'button', 'aria-label': 'إغلاق', onclick: close }, '✕'));
    const body = el('div', { class: 'wq-dbody' });
    dlg.append(head, body); document.body.append(dlg); dlg.showModal();
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    if (!exs.length) {
      body.append(el('p', {}, 'هذا الموضوع لا يحوي سلّم تنقيط (\\pts) في حلوله، فلا يمكن تصحيحه ذاتياً. اختر موضوعاً بتصحيح نموذجي.'));
      return;
    }
    const nItems = exs.reduce((a, e) => a + e.items.length, 0);
    const subj = [...new Set(exs.map((e) => e.sname).filter(Boolean))];
    body.append(
      el('p', { class: 'wq-lead' }, 'يُضاف إلى آخر الموضوع رمز QR خاص بقسمك. بعد الامتحان تفتح التصحيح بنقرة، فيصحّح كل تلميذ ورقته بنفسه بسلّم التنقيط، وتستلم ',
        el('b', {}, 'تقريراً مجهول الهوية'), ': متوسط القسم، توزيع العلامات، والعناصر التي أخفق فيها أغلب التلاميذ.'),
      el('p', { class: 'wq-meta' }, `${exs.length} تمارين · ${nItems} عنصر تنقيط · المجموع ${totalOf(exs)}${subj.length > 1 ? ' (موضوعان، يصحّح التلميذ الذي اختاره)' : ''}`),
    );
    const label = el('input', { maxlength: 60, placeholder: 'مثال: 3 ع ت 2 — ثانوية ابن خلدون' });
    const go = el('button', { class: 'btn gold', type: 'button' }, 'أنشئ الورقة');
    const out = el('div', { class: 'wq-out' });
    body.append(el('label', { class: 'wq-label' }, 'القسم (يظهر للتلاميذ وفي تقريرك)', label), go, out,
      el('a', { class: 'small', href: pageUrl('DEMO26'), target: '_blank', rel: 'noopener' }, '📊 شاهد مثالاً للتقرير الذي يصلك'));
    go.addEventListener('click', async () => {
      go.disabled = true; out.textContent = 'جارٍ الإنشاء…';
      try {
        const r = await rpc('waraqa_create', { p_title: opts.title.slice(0, 160), p_label: label.value.trim(), p_source: opts.source || '', p_structure: exs });
        remember({ code: r.code, key: r.key, title: opts.title, label: label.value.trim(), created: new Date().toISOString() });
        go.hidden = true; label.disabled = true;
        out.replaceChildren(created(r, opts));
      } catch (e) { out.textContent = message(e); go.disabled = false; }
    });
  }
  function created(r, opts) {
    const box = el('div', { class: 'wq-created' });
    const qrBox = el('div', { class: 'wq-qr' });
    qr(qrBox, studentUrl(r.code), 150);
    const copy = (txt, b) => async () => { try { await navigator.clipboard.writeText(txt); b.textContent = 'نُسخ ✓'; } catch { b.textContent = 'تعذّر النسخ'; } };
    const line = texLine(r.code);
    const cBtn = el('button', { class: 'btn', type: 'button' }, 'نسخ السطر');
    cBtn.addEventListener('click', copy(line, cBtn));
    const zipBtn = el('button', { class: 'btn gold', type: 'button' }, 'تحميل ZIP بالرمز');
    const olBtn = el('button', { class: 'btn ax-overleaf', type: 'button' }, 'فتح في Overleaf');
    zipBtn.addEventListener('click', async () => {
      zipBtn.disabled = true;
      try {
        const files = (await opts.files()).map((f) => (f.name === 'sujet.tex' ? { name: f.name, data: inject(new TextDecoder().decode(f.data), r.code) } : f));
        BayanZip.download(BayanZip.zip(files), `waraqa-${r.code}.zip`);
      } catch (e) { zipBtn.textContent = 'تعذّر: ' + e.message; } finally { zipBtn.disabled = false; }
    });
    olBtn.addEventListener('click', async () => {
      const files = await opts.files();
      const form = el('form', { method: 'POST', action: 'https://www.overleaf.com/docs', target: '_blank' });
      let skipped = 0;
      for (const f of files) {
        if (!/\.(tex|cls|sty|txt|bib)$/i.test(f.name)) { skipped++; continue; }
        let t = new TextDecoder().decode(f.data);
        if (f.name === 'sujet.tex') t = inject(t, r.code);
        form.append(el('input', { type: 'hidden', name: 'encoded_snip[]', value: encodeURIComponent(t) }),
          el('input', { type: 'hidden', name: 'snip_name[]', value: f.name }));
      }
      form.append(el('input', { type: 'hidden', name: 'engine', value: opts.engine || 'xelatex' }),
        el('input', { type: 'hidden', name: 'main_document', value: 'sujet.tex' }));
      document.body.append(form); form.submit(); form.remove();
      if (skipped) olBtn.textContent = `فُتح (ارفع ${skipped} صورة يدوياً)`;
    });
    box.append(
      el('div', { class: 'wq-code' }, el('small', {}, 'رمز الورقة'), el('b', { dir: 'ltr' }, r.code), qrBox),
      el('div', { class: 'wq-steps' },
        el('p', {}, el('b', {}, '1. اطبع الموضوع بالرمز: '), 'حمّل ZIP أو افتحه في Overleaf (الرمز يظهر آخر الورقة).'),
        el('div', { class: 'row' }, zipBtn, olBtn),
        el('p', { class: 'small' }, 'أو أضف بنفسك هذا السطر بعد \\documentclass في أي موضوع بالصنف الموحّد:'),
        el('div', { class: 'wq-line' }, el('code', { dir: 'ltr' }, line), cBtn),
        el('p', {}, el('b', {}, '2. بعد الامتحان: '), 'افتح لوحة القسم واضغط «افتح التصحيح».'),
        el('a', { class: 'btn teal', href: pageUrl(r.code, r.key), target: '_blank', rel: 'noopener' }, '📊 لوحة القسم'),
        el('p', { class: 'wq-warn' }, '🔑 احفظ رابط اللوحة: هو مفتاحك (حُفظ أيضاً على هذا الجهاز في «أوراقي»).')));
    return box;
  }

  window.BayanWaraqa = { bareme, totalOf, render, qr, api: rpc, message, device, mine, remember, studentUrl, teacherUrl, pageUrl, texLine, inject, make, isLocal, MOCK, el, esc };
})();
