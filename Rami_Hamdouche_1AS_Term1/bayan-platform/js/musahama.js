/* فضاء الأساتذة — «شارك موضوعك»: مُجهِّز المساهمة.
   الفكرة: لا نفرض صنفاً ولا محرّكاً. نقرأ ملفات الأستاذ في المتصفح (لا شيء يُرسل قبل الضغط على «إرسال»)،
   نستنتج الملف الرئيسي والمحرّك والتصحيح بنفس قواعد bayan-exams/tools/openbuild.py،
   ننبّه إلى ما قد يمنع التصريف، ثم نحزم الملفات كما هي مع بطاقة bayan.json.
   الإرسال: إيداع ZIP في حاوية Supabase الخاصة «contributions» (supabase/005_contributions.sql)،
   وإن تعذّر نعرض تحميل الحزمة. المراجِع يستقبلها بـ tools/intake.py. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k);
    return n;
  };
  const MAX = 20 * 1024 * 1024;
  const TEXT = /\.(tex|ltx|cls|sty|bib|bst|def|cfg|clo|fd|tikz|pgf|dat|csv|txt|md|json)$/i;
  const OK_EXT = /\.(tex|ltx|cls|sty|bib|bst|bbx|cbx|def|cfg|clo|fd|png|jpe?g|pdf|eps|tikz|pgf|dat|csv|txt|md|ttf|otf|json)$/i;
  const CORR_RX = /(corrig|correction|solution|\bsol\b|_sol|-sol|hall|tashih|reponse|حل|تصحيح)/i;
  const PRIORITY = ['sujet', 'main', 'exam', 'examen', 'devoir', 'test', 'serie', 'document'];
  const TOGGLES = { 'bayan-exam': '\\PassOptionsToClass{solution}{bayan-exam}', exam: '\\PassOptionsToClass{answers}{exam}' };
  // حزم يكفي وجودها في TeX Live/Overleaf: لا نطلب ملفها
  const strip = (s) => s.replace(/(^|[^\\])%.*$/gm, '$1');
  const dec = new TextDecoder();
  let files = [];            // [{name, data: Uint8Array}]
  const textOf = (f) => (f._t ??= dec.decode(f.data));
  const stem = (n) => n.split('/').pop().replace(/\.[^.]+$/, '');
  const status = (m, cls = '') => { const s = $('#ms-status'); s.textContent = m; s.className = 'ms-status ' + cls; };

  /* ------------------------------------------------ قراءة ZIP في المتصفح (stored + deflate) */
  async function inflate(data) {
    const ds = new DecompressionStream('deflate-raw');
    const out = new Response(new Blob([data]).stream().pipeThrough(ds));
    return new Uint8Array(await out.arrayBuffer());
  }
  async function unzip(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(buf);
    let e = u8.length - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('ملف ZIP غير صالح');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
    const out = [];
    for (let i = 0; i < n; i++) {
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
      const off = dv.getUint32(p + 42, true), flags = dv.getUint16(p + 8, true);
      const raw = u8.subarray(p + 46, p + 46 + nlen);
      const name = (flags & 0x800 ? new TextDecoder() : new TextDecoder('ibm866')).decode(raw);
      p += 46 + nlen + xlen + clen;
      if (name.endsWith('/')) continue;
      const lo = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
      const body = u8.subarray(lo, lo + csize);
      out.push({ name, data: method === 0 ? body.slice() : method === 8 ? await inflate(body) : null });
    }
    return out.filter((f) => f.data);
  }

  /* ------------------------------------------------ كتابة ZIP (تخزين دون ضغط) */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(list) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    for (const f of list) {
      const name = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
      h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, name.length, true);
      parts.push(new Uint8Array(h.buffer), name, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, name.length, true);
      c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + sz;
    }
    const csize = central.reduce((a, b) => a + b.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true);
    e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }

  /* ------------------------------------------------ استقبال الملفات */
  async function ingest(fileList) {
    status('');
    const added = [];
    for (const f of fileList) {
      const rel = (f.webkitRelativePath || f.name).replace(/\\/g, '/');
      const buf = await f.arrayBuffer();
      if (/\.zip$/i.test(f.name)) {
        try { added.push(...await unzip(buf)); } catch (e) { status(`${f.name}: ${e.message}`, 'bad'); }
      } else added.push({ name: rel, data: new Uint8Array(buf) });
    }
    // إزالة مجلد علوي مشترك وملفات النظام والمخلّفات
    let list = [...files, ...added].filter((f) => !/(^|\/)(__MACOSX|\.)/.test(f.name)
      && !/\.(aux|log|out|toc|synctex\.gz|fls|fdb_latexmk|xdv|bbl|blg)$/i.test(f.name) && f.name !== 'bayan.json');
    const tops = new Set(list.map((f) => f.name.split('/')[0]));
    if (tops.size === 1 && list.every((f) => f.name.includes('/'))) list = list.map((f) => ({ ...f, name: f.name.slice(f.name.indexOf('/') + 1) }));
    const seen = new Map(); list.forEach((f) => seen.set(f.name, f));
    files = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
    analyze();
  }

  /* ------------------------------------------------ الاستنتاج (نفس قواعد openbuild.py) */
  const isDoc = (f) => /\.(tex|ltx)$/i.test(f.name) && /\\documentclass/.test(strip(textOf(f))) && textOf(f).includes('\\begin{document}');
  const docClass = (t) => (strip(t).match(/\\documentclass\s*(\[[^\]]*\])?\s*\{([^}]+)\}/) || [])[2] || '?';
  function detectEngine(all) {
    const m = all.match(/%\s*!\s*TEX\s+(?:TS-)?program\s*=\s*(\w+)/i);
    if (m && ['pdflatex', 'xelatex', 'lualatex'].includes(m[1].toLowerCase())) return m[1].toLowerCase();
    const c = strip(all);
    if (/\\(usepackage|RequirePackage)(\[[^\]]*\])?\{[^}]*\b(luacode|luabidi|luatexja|lua-ul)\b/.test(c) || c.includes('\\directlua')) return 'lualatex';
    if (/\\(usepackage|RequirePackage)(\[[^\]]*\])?\{[^}]*\b(fontspec|polyglossia|bidi|arabxetex|xepersian|xunicode|unicode-math)\b/.test(c)
      || /\\documentclass(\[[^\]]*\])?\{bayan-exam\}/.test(c)) return 'xelatex';
    return 'pdflatex';
  }
  function pickMain(docs) {
    const plain = docs.filter((f) => !CORR_RX.test(stem(f.name))); const pool = plain.length ? plain : docs;
    for (const p of PRIORITY) { const f = pool.find((d) => stem(d.name).toLowerCase() === p); if (f) return f; }
    return pool.slice().sort((a, b) => b.data.length - a.data.length)[0];
  }

  function analyze() {
    const tree = $('#ms-tree');
    const total = files.reduce((a, f) => a + f.data.length, 0);
    tree.replaceChildren(...files.map((f) => el('li', { class: isDoc(f) ? 'doc' : '' }, f.name,
      el('small', {}, ` ${Math.max(1, Math.round(f.data.length / 1024))} ك.ب`))));
    const docs = files.filter(isDoc);
    $('#ms-step2').hidden = !docs.length;
    if (!files.length) return;
    if (!docs.length) { status('لم نجد ملف .tex فيه \\documentclass و \\begin{document}. أضف الملف الرئيسي.', 'bad'); return; }

    const main = pickMain(docs);
    const fill = (sel, list, val) => sel.replaceChildren(...list.map((f) => el('option', { value: f.name, selected: f.name === val }, f.name)));
    fill($('#ms-main'), docs, main.name);
    // ملف تصحيح: وثيقة مستقلة، أو غلاف قصير يستدعي الملف الرئيسي (\input{sujet}) بعد تفعيل الحلول
    const wraps = (f) => new RegExp('\\\\(input|include)\\s*\\{\\s*' + stem(main.name) + '(\\.tex)?\\s*\\}').test(strip(textOf(f)));
    const corrDoc = files.find((f) => f !== main && /\.(tex|ltx)$/i.test(f.name) && CORR_RX.test(stem(f.name)) && (isDoc(f) || wraps(f)));
    if (corrDoc && !docs.includes(corrDoc)) docs.push(corrDoc);
    fill($('#ms-corr-file'), docs.filter((f) => f !== main), corrDoc?.name);
    const cls = docClass(textOf(main));
    const hasSol = /\\begin\{(solution|solutionorbox|hall)/.test(textOf(main));
    $('#ms-corr-mode').value = corrDoc ? 'file' : (TOGGLES[cls] && hasSol ? 'toggle' : 'none');
    $('#ms-corr-toggle').value = TOGGLES[cls] || '';
    $('#ms-engine').value = detectEngine(files.filter((f) => /\.(tex|ltx|cls|sty)$/i.test(f.name)).map(textOf).join('\n'));
    syncCorr();
    checks(total);
  }
  function syncCorr() {
    const m = $('#ms-corr-mode').value;
    $('#ms-corr-file-l').hidden = m !== 'file';
    $('#ms-corr-toggle-l').hidden = m !== 'toggle';
  }

  /* ------------------------------------------------ فحوص ودّية (تنبيه لا منع) */
  function checks(total) {
    const main = files.find((f) => f.name === $('#ms-main').value);
    const engine = $('#ms-engine').value, cls = docClass(textOf(main));
    const names = new Set(files.map((f) => f.name));
    const dir = main.name.includes('/') ? main.name.slice(0, main.name.lastIndexOf('/') + 1) : '';
    const has = (ref, exts) => exts.some((x) => names.has(dir + ref + x) || names.has(ref + x));
    const items = [];
    const ok = (t) => items.push(el('li', { class: 'ok' }, '✓ ' + t));
    const warn = (t) => items.push(el('li', { class: 'warn' }, '⚠ ' + t));
    const bad = (t) => items.push(el('li', { class: 'bad' }, '✗ ' + t));
    $('#ms-class').textContent = `الصنف: ${cls} · المحرّك المستنتج: ${engine} · ${files.length} ملفاً (${(total / 1048576).toFixed(2)} م.ب)`;

    total > MAX ? bad('الحجم يتجاوز 20 م.ب: صغّر الصور (JPEG بدل PNG) أو احذف ملفات PDF الزائدة.') : ok('الحجم مقبول.');
    const odd = files.filter((f) => !OK_EXT.test(f.name));
    if (odd.length) bad('امتدادات لا نقبلها (ستُستبعد): ' + odd.map((f) => f.name).join('، '));
    const allTex = files.filter((f) => /\.(tex|ltx|sty|cls)$/i.test(f.name)).map((f) => strip(textOf(f))).join('\n');
    // الصور والملفات المستدعاة
    const missing = [];
    for (const m of allTex.matchAll(/\\includegraphics\s*(\[[^\]]*\])?\s*\{([^}]+)\}/g)) {
      const r = m[2].trim();
      if (!has(r, ['', '.png', '.jpg', '.jpeg', '.pdf', '.eps'])) missing.push(r);
    }
    for (const m of allTex.matchAll(/\\(input|include|subfile)\s*\{([^}]+)\}/g)) {
      const r = m[2].trim(); if (!has(r, ['', '.tex'])) missing.push(r);
    }
    for (const m of allTex.matchAll(/\\(usepackage|RequirePackage)(\[[^\]]*\])?\{([^}]+)\}/g))
      for (const p of m[3].split(',').map((s) => s.trim()))
        if (/^(mon|my|perso|prof|style|macros?|commandes)/i.test(p) && !has(p, ['.sty'])) missing.push(p + '.sty');
    if (cls !== '?' && !['article', 'exam', 'report', 'book', 'amsart', 'scrartcl', 'scrreprt', 'beamer', 'memoir', 'bayan-exam', 'standalone', 'letter', 'extarticle']
      .includes(cls) && !names.has(cls + '.cls') && !names.has(dir + cls + '.cls')) warn(`الصنف «${cls}» ليس من الأصناف الشائعة: أرفق ملف ${cls}.cls إن كان خاصاً بك.`);
    missing.length ? bad('ملفات مستدعاة غير موجودة: ' + [...new Set(missing)].join('، ')) : ok('كل الصور والملفات المستدعاة موجودة.');
    if (/(^|[\s{"'])[A-Z]:[\\/][\w.-]+[\\/]|[{\s]\/(Users|home)\/\w/.test(allTex)) warn('مسارات مطلقة من جهازك (مثل C:\\…): استعمل مسارات نسبية حتى يُصرَّف الملف عندنا.');
    if (/\\write18|\\immediate\\write18|shell-escape|\\usepackage(\[[^\]]*\])?\{(minted|svg|pythontex|gnuplottex)\}/.test(allTex))
      warn('وثيقتك تحتاج shell-escape (minted، svg…): نصرّف دونه لأسباب أمنية؛ حوّل الصور إلى PDF/PNG.');
    const fonts = [...allTex.matchAll(/\\(setmainfont|newfontfamily\\\w+|setsansfont|setmathfont)\s*(\[[^\]]*\])?\s*\{([^}]+)\}/g)].map((m) => m[3]);
    const common = /^(Amiri|Scheherazade|Noto|DejaVu|Latin Modern|TeX Gyre|Libertinus|Linux Libertine|FreeSerif|XITS|STIX|Times New Roman|Arial|Calibri)/i;
    const fontFiles = files.filter((f) => /\.(ttf|otf)$/i.test(f.name)).map((f) => stem(f.name));
    const rare = fonts.filter((f) => !common.test(f) && !fontFiles.some((x) => x.toLowerCase().startsWith(f.toLowerCase().split(' ')[0])));
    if (rare.length) warn('خطوط قد لا تكون في TeX Live/Overleaf: ' + rare.join('، ') + ' — أرفق ملفاتها (.ttf/.otf) إن كانت رخصتها تسمح، أو سنستبدلها بـ Amiri.');
    if (engine === 'pdflatex' && /[\u0600-\u06FF]/.test(textOf(main)) && !/arabtex|arabi/.test(allTex))
      warn('نص عربي مع pdfLaTeX دون arabtex/arabi: الأرجح أن المحرّك الصحيح XeLaTeX.');
    const mode = $('#ms-corr-mode').value;
    if (mode === 'none') warn('لا تصحيح: سيُنشر الموضوع وحده (مقبول، والتصحيح يزيد قيمته كثيراً).');
    else ok(mode === 'file' ? 'ملف تصحيح منفصل.' : 'الحلول في الملف نفسه تُظهَر بمفتاح.');
    $('#ms-checks').replaceChildren(...items);
  }

  /* ------------------------------------------------ البطاقة والحزمة */
  function card() {
    const f = Object.fromEntries(new FormData($('#ms-form')));
    const mode = $('#ms-corr-mode').value;
    return {
      schema: 1, title: (f.title || '').trim(), level: f.level, type: f.type, stream: (f.stream || '').trim(),
      term: +f.term, duration: (f.duration || '').trim(), lang: f.lang,
      chapters: (f.chapters || '').split(/[،,]/).map((s) => s.trim()).filter(Boolean),
      summary: (f.summary || '').trim(),
      author: { name: (f.name || '').trim(), school: (f.school || '').trim(), wilaya: (f.wilaya || '').trim(), contact: (f.contact || '').trim() },
      main: $('#ms-main').value, engine: $('#ms-engine').value,
      corrige: mode === 'file' ? $('#ms-corr-file').value : null,
      corrigeToggle: mode === 'toggle' ? $('#ms-corr-toggle').value.trim() : null,
      license: f.license, consent: !!f.consent, submitted: new Date().toISOString(),
    };
  }
  function validate() {
    const form = $('#ms-form');
    if (!files.some(isDoc)) { status('أضف ملفاتك أولاً.', 'bad'); return null; }
    if (!form.reportValidity()) { status('أكمل الحقول المطلوبة (*) ووافق على شروط النشر.', 'bad'); return null; }
    const c = card();
    if (c.corrigeToggle === '' ) { status('اكتب سطر التفعيل أو اختر نمط تصحيح آخر.', 'bad'); return null; }
    if (files.reduce((a, f) => a + f.data.length, 0) > MAX) { status('الحزمة أكبر من 20 م.ب.', 'bad'); return null; }
    try { localStorage.setItem('bayan.musahama.author', JSON.stringify(c.author)); } catch { /* */ }
    return c;
  }
  const pack = (c) => zip([...files.filter((f) => OK_EXT.test(f.name)),
    { name: 'bayan.json', data: new TextEncoder().encode(JSON.stringify(c, null, 2)) }]);
  const fileName = (c) => {
    const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const rand = Math.random().toString(36).slice(2, 8);
    return `${d}-${c.level.toLowerCase()}-${rand}.zip`;
  };
  function download(blob, name) {
    const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
  }

  async function send() {
    const c = validate(); if (!c) return;
    const blob = pack(c), name = fileName(c);
    const cfg = (window.BAYAN && BAYAN.config) || {};
    if (!cfg.supabaseUrl || !cfg.supabaseKey) { download(blob, name); status('الإرسال المباشر غير مفعّل: حُمّلت الحزمة، أرسلها إلى صاحب المنصة.', 'warn'); return; }
    $('#ms-send').disabled = true; status('جارٍ الإرسال…');
    try {
      const r = await fetch(`${cfg.supabaseUrl}/storage/v1/object/contributions/inbox/${name}`, {
        method: 'POST', body: blob,
        headers: { apikey: cfg.supabaseKey, Authorization: `Bearer ${cfg.supabaseKey}`, 'content-type': 'application/zip', 'x-upsert': 'false' },
      });
      if (!r.ok) throw new Error(r.status);
      status(`✓ وصلت مساهمتك (${name}). شكراً لك! ستظهر في المكتبة باسمك بعد التصريف والمراجعة.`, 'ok');
    } catch (e) {
      download(blob, name);
      status(`تعذّر الإرسال المباشر (${e.message}). حُمّلت الحزمة على جهازك: أرسلها إلى صاحب المنصة، أو أعد المحاولة لاحقاً.`, 'warn');
    } finally { $('#ms-send').disabled = false; }
  }

  /* تجربة التصريف في Overleaf: الملفات النصية فقط (Overleaf لا يقبل الصور مرمّزة في الطلب) */
  function overleaf() {
    if (!files.some(isDoc)) { status('أضف ملفاتك أولاً.', 'bad'); return; }
    const form = $('#ms-ol-form'); form.replaceChildren();
    const add = (n, v) => form.append(el('input', { type: 'hidden', name: n, value: v }));
    const main = $('#ms-main').value;
    const list = files.filter((f) => TEXT.test(f.name)).sort((a, b) => (a.name === main ? -1 : b.name === main ? 1 : 0));
    for (const f of list) { add('encoded_snip[]', encodeURIComponent(textOf(f))); add('snip_name[]', f.name); }
    add('engine', $('#ms-engine').value);
    form.submit();
    const imgs = files.length - list.length;
    status(imgs ? `فُتح مشروع في Overleaf بالملفات النصية؛ ارفع الصور (${imgs}) يدوياً هناك إن احتجتها.` : 'فُتح مشروع في Overleaf.', 'ok');
  }

  /* ------------------------------------------------ الربط */
  $('#ms-files').addEventListener('change', (e) => ingest(e.target.files));
  $('#ms-dir').addEventListener('change', (e) => ingest(e.target.files));
  $('#ms-pick-dir').addEventListener('click', (e) => { e.preventDefault(); $('#ms-dir').click(); });
  const drop = $('#ms-drop');
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('on'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, () => drop.classList.remove('on')));
  drop.addEventListener('drop', (e) => { e.preventDefault(); ingest(e.dataTransfer.files); });
  ['#ms-main', '#ms-engine', '#ms-corr-mode'].forEach((s) => $(s).addEventListener('change', () => {
    syncCorr(); checks(files.reduce((a, f) => a + f.data.length, 0)); }));
  $('#ms-send').addEventListener('click', send);
  $('#ms-download').addEventListener('click', () => { const c = validate(); if (c) { download(pack(c), fileName(c)); status('حُمّلت الحزمة.', 'ok'); } });
  $('#ms-overleaf').addEventListener('click', overleaf);
  $('#ms-wilayas').append(...((window.BAYAN && BAYAN.wilayas) || []).map((w) => el('option', { value: w })));
  try {
    const a = JSON.parse(localStorage.getItem('bayan.musahama.author') || 'null');
    if (a) for (const k of ['name', 'school', 'wilaya', 'contact']) if (a[k]) $('#ms-form').elements[k].value = a[k];
  } catch { /* */ }
})();
