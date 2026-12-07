/* محبرة البيان — الهيكل ومحرّر الورقة: الصفحة هي المحرّر. تُعرض الكتلة مصوَّرة، وبالنقر تصير قابلة للكتابة. */
import './texgen.js';
const T = window.MihbaraTex, S = window.MihbaraStore, X = window.MihbaraExport;
const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v); }
  kids.flat().forEach((c) => c != null && c !== false && n.append(c.nodeType ? c : document.createTextNode(c)));
  return n;
};

const BLOCKS = { p: 'فقرة', q: 'سؤال 1)', h: 'فرع أ)', m: 'معادلة', tab: 'جدول', fig: 'شكل', n: 'تلميح', s: 'حل', br: 'فاصل صفحة', x: 'LaTeX' };
const PHRASES = ['احسب', 'بيّن أن', 'استنتج', 'حلّ المعادلة', 'ادرس إشارة', 'شكّل جدول تغيّرات', 'أثبت أن', 'علّل جوابك'];
const ABJAD = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي'];

let store;
try { store = S.open(localStorage); } catch (e) { store = S.open({ getItem: () => null, setItem: () => { throw e; } }); }
let doc = store.current().doc;
let editing = null;      // الكتلة المفتوحة للكتابة
let cur = null;          // آخر كتلة لُمست: {x, i}
let undo = [], redo = [], snap = JSON.stringify(doc);
let ML = null, saveT = 0;

/* ---------------------------------------------------------- الحفظ والتراجع */
function persist() {
  clearTimeout(saveT);
  saveT = setTimeout(flush, 300);
}
function flush() {
  clearTimeout(saveT);
  try { store.save(); $('#mh-saved').textContent = 'محفوظ'; } catch (e) { $('#mh-saved').textContent = 'تعذّر الحفظ'; }
}
const touch = () => { store.current().updated = Date.now(); $('#mh-saved').textContent = '…'; persist(); status(); };
/* يسجّل خطوة تراجع */
function mark() {
  const now = JSON.stringify(doc);
  if (now === snap) return;
  undo.push(snap); if (undo.length > 100) undo.shift(); redo = []; snap = now;
  touch();
}
function change(fn) { fn(); mark(); render(); }
function step(from, to) {
  mark();
  if (!from.length) return;
  to.push(snap); snap = from.pop();
  doc = store.current().doc = JSON.parse(snap); editing = cur = null; touch(); render();
}
function switchTo(id) {
  mark(); flush(); store.active = id; doc = store.current().doc; editing = cur = null; undo = []; redo = []; snap = JSON.stringify(doc);
  try { store.save(); } catch (e) { toast('تعذّر الحفظ'); }
  render(); side(); document.body.classList.remove('side-open');
}

/* ---------------------------------------------------------- الرياضيات */
async function loadMath() {
  if (ML) return ML;
  const m = await import('../../vendor/mathlive/mathlive.min.js');
  m.MathfieldElement.fontsDirectory = new URL('../../vendor/mathlive/fonts', import.meta.url).href;
  m.MathfieldElement.soundsDirectory = null;
  return (ML = m.MathfieldElement);
}
function mathField(value, onInput) {
  const f = document.createElement('math-field');
  f.className = 'mh-mf'; f.setAttribute('dir', 'ltr'); f.textContent = value || '';
  f.addEventListener('mount', () => {
    f.mathVirtualKeyboardPolicy = 'manual'; f.smartFence = true;
    f.inlineShortcuts = { ...f.inlineShortcuts, lim: '\\lim_{x\\to #?}', vec: '\\overrightarrow{#?}', 'R*': '\\mathbb{R}^*', cmb: '\\binom{#?}{#?}', abs: '\\left|#?\\right|', int: '\\int_{#?}^{#?}' };
  });
  f.addEventListener('input', () => onInput(f.getValue('latex')));
  loadMath();
  return f;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* أوامر صنف البيان التي لا يعرفها KaTeX */
const KMACROS = { '\\repere': '\\left(O;\\vec{\\imath},\\vec{\\jmath}\\right)', '\\repereortho': '\\left(O;\\vec{u},\\vec{v}\\right)', '\\reperespace': '\\left(O;\\vec{\\imath},\\vec{\\jmath},\\vec{k}\\right)', '\\im': '\\mathrm{i}', '\\ii': '\\mathrm{i}', '\\CC': '\\mathbb{C}', '\\vi': '\\vec{\\imath}', '\\vj': '\\vec{\\jmath}', '\\vzero': '\\vec{0}', '\\xy': '(#1\\,;\\,#2)', '\\dist': '\\operatorname{d}', '\\Cnp': 'C_{#1}^{#2}', '\\Anp': 'A_{#1}^{#2}', '\\norm': '\\left\\Vert#1\\right\\Vert', '\\limx': '\\lim\\limits_{x\\to #1}', '\\wideparen': '\\overset{\\frown}{#1}', '\\ltr': '#1', '\\nuqta': '\\mathbf{[#1]}', '\\radarnuqta': '\\mathbf{[#1]}', '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}', '\\D': '\\mathbb{D}', '\\PGCD': '\\operatorname{PGCD}', '\\PPCM': '\\operatorname{PPCM}', '\\e': '\\mathrm{e}', '\\dx': '\\,\\mathrm{d}x', '\\dd': '\\,\\mathrm{d}','\\Card': '\\operatorname{Card}', '\\vect': '\\overrightarrow{#1}', '\\norme': '\\left\\|#1\\right\\|', '\\abs': '\\left|#1\\right|' };
const kx = (tex, display) => { try { return window.katex.renderToString(tex, { displayMode: display, throwOnError: false, output: 'html', macros: { ...KMACROS } }); } catch (e) { return '<code>' + esc(tex) + '</code>'; } };
/* معاينة تقريبية لـ LaTeX صنف البيان (الحل الخام): الأوامر الشائعة تصير نصاً منسقاً، والباقي يُحذف */
function texPreview(src) {
  let t = String(src || '').replace(/(^|[^\\])%[^\n]*/g, '$1')
    // أوامر تنسيق الطباعة لا يعرفها KaTeX داخل الصيغ
    .replace(/\\(leavevmode|noindent|hfill)(?![a-zA-Z])/g, '')
    // الأشكال والجداول لا تُعاين نصاً: علامة مكانها، وتظهر كاملة في ملف التصحيح
    .replace(/\\begin\{(tikzpicture|tabular|tabularx|array)\}[\s\S]*?\\end\{\1\}/g, (m, e) => '\n[' + (e === 'tikzpicture' ? 'شكل' : 'جدول') + ' — يظهر في ملف التصحيح]\n')
    .replace(/^\s*\\tkz[A-Za-z]+.*$/gm, '')
    .replace(/\\\[([\s\S]*?)\\\]/g, (m, a) => '$$' + a.trim() + '$$')
    .replace(/\\\(([\s\S]*?)\\\)/g, (m, a) => '$' + a.trim() + '$')
    .replace(/\\(khatwa|textbf|section\*?|subsection\*?)\{([^{}]*(\{[^{}]*\}[^{}]*)*)\}/g, '\n◂ $2\n')
    .replace(/\\(nuqta|pts|radarnuqta)\{([\d.,]+)\}/g, ' ($2 ن)')
    .replace(/\\begin\{(masyada|tadhkir|fakh|remarque|hall)\}(\[[^\]]*\])?/g, '\n— ').replace(/\\end\{(masyada|tadhkir|fakh|remarque|hall)\}/g, '\n')
    .replace(/\\begin\{[a-zA-Z*]+\}(\[[^\]]*\])?|\\end\{[a-zA-Z*]+\}/g, '\n').replace(/\\item(\[[^\]]*\])?/g, '\n• ')
    .replace(/\\\\/g, '\n').replace(/\\(text[a-z]*|tadhkir|LR|RL|emph|underline)\{([^{}]*)\}/g, '$2');
  // خارج الصيغ: نحذف ما بقي من أوامر
  t = t.replace(/(\$\$[\s\S]*?\$\$|\$[^$]*\$)|([^$]+)/g, (m, math, txt) => math || txt.replace(/\\([%&#_])/g, '$1').replace(/\\[a-zA-Z@]+\*?(\[[^\]]*\])?/g, '').replace(/[{}]/g, ''));
  return rich(t.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').replace(/•\s*\n\s*/g, '• ').replace(/\n•\s*$/, '').trim());
}
function rich(text) {
  let out = '', last = 0, m; const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  while ((m = re.exec(text))) { out += esc(text.slice(last, m.index)).replace(/\n/g, '<br>') + (m[1] != null ? kx(m[1], true) : kx(m[2], false)); last = m.index + m[0].length; }
  return out + esc(text.slice(last)).replace(/\n/g, '<br>');
}

async function formulaDialog(onInsert) {
  await loadMath();
  const dlg = el('dialog', { class: 'mh-dlg' });
  let val = '';
  const f = mathField('', (v) => { val = v; });
  const quick = [['كسر', '\\frac{#?}{#?}'], ['جذر', '\\sqrt{#?}'], ['قوة', '#@^{#?}'], ['نهاية', '\\lim_{x\\to #?}'], ['∞', '\\infty'], ['تكامل', '\\int_{#?}^{#?}'], ['مجموع', '\\sum_{k=1}^{n}'], ['شعاع', '\\overrightarrow{#?}'], ['≤', '\\leq'], ['≥', '\\geq'], ['∈', '\\in'], ['ℝ', '\\mathbb{R}'], ['⇒', '\\Rightarrow'], ['⇔', '\\Leftrightarrow']];
  dlg.append(el('h3', {}, 'أدرج صيغة'),
    el('div', { class: 'mh-quick' }, quick.map(([l, t]) => el('button', { type: 'button', class: 'mh-chip', onclick: () => { f.executeCommand(['insert', t]); f.focus(); } }, l))),
    f,
    el('p', { class: 'mh-hint' }, 'اكتب مباشرة: x^2 للأس، / للكسر، sqrt للجذر. اختصارات: lim، vec، R*، abs.'),
    el('div', { class: 'mh-row' },
      el('button', { type: 'button', class: 'btn gold', onclick: () => { if (val.trim()) onInsert(val.trim()); dlg.close(); } }, 'إدراج'),
      el('button', { type: 'button', class: 'btn ghost', onclick: () => dlg.close() }, 'إلغاء')));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal(); setTimeout(() => f.focus(), 50);
}

/* ---------------------------------------------------------- اللوح */
let board = null;
function openBoard(block, isNew) {
  const frame = el('iframe', { src: 'mihbara-board.html?embed=1', title: 'لوح الأشكال' });
  const over = el('div', { class: 'mh-board', role: 'dialog', 'aria-modal': 'true' }, frame);
  board = { frame, over, block, isNew };
  document.body.append(over);
}
function closeBoard() {
  const b = board; board = null; b.over.remove();
  if (b.isNew && !(b.block.fig.objects || []).length) doc.exos.forEach((x) => { x.blocks = x.blocks.filter((q) => q !== b.block); });
  change(() => {});
}
window.addEventListener('message', (e) => {
  if (!board || e.origin !== location.origin || e.source !== board.frame.contentWindow || !e.data) return;
  if (e.data.mihbara === 'ready') board.frame.contentWindow.postMessage({ mihbara: 'load', doc: board.block.fig }, location.origin);
  else if (e.data.mihbara === 'save') { board.block.fig = e.data.doc; board.block.svg = e.data.svg; closeBoard(); }
  else if (e.data.mihbara === 'close') closeBoard();
});

/* ---------------------------------------------------------- عمليات الكتل */
function insert(t) {
  mark();
  let x = cur && doc.exos.includes(cur.x) ? cur.x : doc.exos[doc.exos.length - 1];
  const at = cur && cur.x === x && cur.i < x.blocks.length ? cur.i + 1 : x.blocks.length;
  const b = { t, text: '' };
  x.blocks.splice(at, 0, b);
  cur = { x, i: at };
  editing = t === 'br' ? null : b;
  render();
  mark();
}
/* الشكل: نختار من المعرض أولاً، ولا تُنشأ الكتلة إلا بعد الاختيار */
function addFigure(replace) {
  const place = (b) => {
    mark();
    if (replace) { Object.assign(replace, b); editing = null; return replace; }
    const x = cur && doc.exos.includes(cur.x) ? cur.x : doc.exos[doc.exos.length - 1];
    const at = cur && cur.x === x && cur.i < x.blocks.length ? cur.i + 1 : x.blocks.length;
    x.blocks.splice(at, 0, b); cur = { x, i: at }; editing = null;
    return b;
  };
  window.MihbaraGallery.open({
    onBoard: (fig) => { const b = place({ t: 'fig', text: '', fig, svg: '' }); render(); openBoard(b, true); },
    onFigure: (fig, svg) => { place({ t: 'fig', text: '', fig, svg }); mark(); render(); },
  });
}
function editFigure(b) {
  if (b.fig.tpl) window.MihbaraGallery.edit(b.fig, (fig, svg) => change(() => { b.fig = fig; b.svg = svg; }), 'حفظ');
  else openBoard(b, false);
}
function addExo() { change(() => { const x = S.exo(); doc.exos.push(x); cur = { x, i: 0 }; editing = x.blocks[0]; }); }

function slashMenu(b, anchor) {
  const dlg = el('dialog', { class: 'mh-dlg mh-slash' });
  dlg.append(el('h3', {}, 'نوع الكتلة'), el('div', { class: 'mh-quick' }, Object.entries(BLOCKS).map(([k, v]) => el('button', { type: 'button', class: 'mh-chip', onclick: () => {
    dlg.close();
    if (k === 'fig') return addFigure(b);
    change(() => { b.t = k; editing = k === 'br' ? null : b; });
  } }, v))));
  dlg.addEventListener('close', () => dlg.remove());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg); dlg.showModal();
}

/* ---------------------------------------------------------- اقتراح الرموز بعد \ */
// [الاسم اللاتيني، TeX (# مكان المؤشر)، كلمات عربية للبحث، الصنف]
const SYMS = [
  ['frac', '\\frac{#}{}', 'كسر قسمة', 'بنى'], ['sqrt', '\\sqrt{#}', 'جذر', 'بنى'], ['root', '\\sqrt[#]{}', 'جذر نوني', 'بنى'],
  ['pow', '^{#}', 'أس قوة', 'بنى'], ['sub', '_{#}', 'دليل', 'بنى'], ['lim', '\\lim_{x\\to #}', 'نهاية', 'بنى'],
  ['liminf', '\\lim_{x\\to +\\infty}', 'نهاية لانهاية', 'بنى'], ['sum', '\\sum_{k=0}^{#}', 'مجموع', 'بنى'], ['prod', '\\prod_{k=1}^{#}', 'جداء', 'بنى'],
  ['int', '\\int_{#}^{} f(x)\\,\\mathrm{d}x', 'تكامل', 'بنى'], ['vec', '\\overrightarrow{#}', 'شعاع', 'بنى'], ['bar', '\\overline{#}', 'خط عكس حادثة', 'بنى'],
  ['abs', '\\left|#\\right|', 'قيمة مطلقة', 'بنى'], ['norm', '\\left\\|#\\right\\|', 'طويلة', 'بنى'], ['binom', '\\binom{#}{}', 'توفيقة', 'بنى'],
  ['hat', '\\widehat{#}', 'زاوية', 'بنى'], ['sys', '\\begin{cases} # \\\\  \\end{cases}', 'جملة معادلات', 'بنى'], ['paren', '\\left(#\\right)', 'قوسان', 'بنى'],
  ['exp', '\\mathrm{e}^{#}', 'أسية', 'دوال'], ['ln', '\\ln ', 'لوغاريتم', 'دوال'], ['log', '\\log ', 'لوغاريتم عشري', 'دوال'],
  ['sin', '\\sin ', 'جيب', 'دوال'], ['cos', '\\cos ', 'جيب تمام', 'دوال'], ['tan', '\\tan ', 'ظل', 'دوال'], ['fx', 'f(x)', 'دالة', 'دوال'], ['fprime', "f'(x)", 'مشتقة', 'دوال'],
  ['infty', '+\\infty', 'لانهاية', 'رموز'], ['minfty', '-\\infty', 'ناقص لانهاية', 'رموز'], ['to', '\\to ', 'يؤول سهم', 'رموز'], ['times', '\\times ', 'ضرب', 'رموز'],
  ['div', '\\div ', 'قسمة', 'رموز'], ['pm', '\\pm ', 'زائد ناقص', 'رموز'], ['cdot', '\\cdot ', 'جداء سلمي نقطة', 'رموز'], ['leq', '\\leq ', 'أصغر أو يساوي', 'رموز'],
  ['geq', '\\geq ', 'أكبر أو يساوي', 'رموز'], ['neq', '\\neq ', 'لا يساوي', 'رموز'], ['approx', '\\approx ', 'تقريباً', 'رموز'], ['equiv', '\\equiv ', 'موافقة', 'رموز'],
  ['in', '\\in ', 'ينتمي', 'رموز'], ['notin', '\\notin ', 'لا ينتمي', 'رموز'], ['subset', '\\subset ', 'محتواة', 'رموز'], ['cup', '\\cup ', 'اتحاد', 'رموز'],
  ['cap', '\\cap ', 'تقاطع', 'رموز'], ['empty', '\\emptyset ', 'خالية', 'رموز'], ['forall', '\\forall ', 'مهما يكن', 'رموز'], ['exists', '\\exists ', 'يوجد', 'رموز'],
  ['implies', '\\Rightarrow ', 'يستلزم', 'رموز'], ['iff', '\\Leftrightarrow ', 'تكافؤ', 'رموز'], ['perp', '\\perp ', 'عمودي', 'رموز'], ['parallel', '\\parallel ', 'يوازي', 'رموز'],
  ['R', '\\mathbb{R}', 'الأعداد الحقيقية', 'رموز'], ['N', '\\mathbb{N}', 'الطبيعية', 'رموز'], ['Z', '\\mathbb{Z}', 'الصحيحة', 'رموز'], ['Q', '\\mathbb{Q}', 'الناطقة', 'رموز'], ['C', '\\mathbb{C}', 'المركبة', 'رموز'],
  ['interval', '\\left]#;\\right[', 'مجال مفتوح', 'رموز'], ['deg', '^{\\circ}', 'درجة', 'رموز'],
  ['alpha', '\\alpha ', 'ألفا', 'إغريقية'], ['beta', '\\beta ', 'بيتا', 'إغريقية'], ['gamma', '\\gamma ', 'غاما', 'إغريقية'], ['delta', '\\delta ', 'دلتا', 'إغريقية'],
  ['Delta', '\\Delta ', 'دلتا مميز', 'إغريقية'], ['epsilon', '\\varepsilon ', 'إبسيلون', 'إغريقية'], ['theta', '\\theta ', 'ثيتا', 'إغريقية'], ['lambda', '\\lambda ', 'لامدا', 'إغريقية'],
  ['mu', '\\mu ', 'ميو', 'إغريقية'], ['pi', '\\pi ', 'باي', 'إغريقية'], ['sigma', '\\sigma ', 'سيغما', 'إغريقية'], ['phi', '\\varphi ', 'فاي', 'إغريقية'],
  ['omega', '\\omega ', 'أوميغا', 'إغريقية'], ['Omega', '\\Omega ', 'أوميغا كبيرة', 'إغريقية'],
];
function symbolSuggest(ta) {
  let box = null, items = [], at = 0, start = -1;
  const close = () => { if (box) box.remove(); box = null; start = -1; };
  const inMath = (pos) => (ta.value.slice(0, pos).replace(/\\\$/g, '').match(/\$/g) || []).length % 2 === 1;
  function pick(s) {
    const pos = ta.selectionStart, raw = s[1], math = inMath(start);
    const tex = math ? raw : '$' + raw + '$', k = tex.indexOf('#');
    const clean = tex.replace('#', '');
    ta.value = ta.value.slice(0, start) + clean + ta.value.slice(pos);
    const caret = start + (k < 0 ? clean.length : k);
    ta.selectionStart = ta.selectionEnd = caret;
    close();
    ta.dispatchEvent(new Event('input'));
    ta.focus();
  }
  function paint() {
    box.replaceChildren(...items.map((s, i) => {
      const k = el('span', { class: 'mh-sug-k' });
      k.innerHTML = kx(s[1].replace('#', '\\square').replace(/\{\}/g, '{\\square}'), false);
      return el('button', { type: 'button', role: 'option', class: 'mh-sug-i', 'aria-selected': String(i === at), onmousedown: (e) => { e.preventDefault(); pick(s); } },
        k, el('b', { dir: 'ltr' }, '\\' + s[0]), el('small', {}, s[2]));
    }));
    const a = box.children[at]; if (a) a.scrollIntoView({ block: 'nearest' });
  }
  function update() {
    const pos = ta.selectionStart, m = /\\([^\s\\$]{0,20})$/.exec(ta.value.slice(0, pos));
    if (!m || ta.selectionStart !== ta.selectionEnd) return close();
    const q = m[1].toLowerCase();
    items = SYMS.filter((s) => !q || s[0].toLowerCase().startsWith(q) || s[2].includes(m[1])).sort((p, r) => (p[0].toLowerCase() === q ? -1 : r[0].toLowerCase() === q ? 1 : 0)).slice(0, 40);
    if (!items.length) return close();
    start = pos - m[0].length;
    if (!box) { box = el('div', { class: 'mh-sug', role: 'listbox', 'aria-label': 'رموز مقترحة' }); document.body.append(box); }
    at = Math.min(at, items.length - 1);
    const r = ta.getBoundingClientRect();
    box.style.top = Math.min(r.bottom + 4, innerHeight - 280) + 'px';
    box.style.right = Math.max(8, innerWidth - r.right) + 'px';
    paint();
  }
  ta.addEventListener('input', () => { at = 0; update(); });
  ta.addEventListener('blur', () => setTimeout(close, 120));
  ta.addEventListener('keydown', (e) => {
    // Tab داخل صيغة: إلى الخانة الفارغة التالية {…}، ثم إلى ما بعد $
    if (!box && e.key === 'Tab' && !e.shiftKey && inMath(ta.selectionStart)) {
      const pos = ta.selectionStart, end = ta.value.indexOf('$', pos), rest = ta.value.slice(pos, end < 0 ? undefined : end);
      const k = rest.search(/\{\}|\}\{|\]\{/);
      e.preventDefault();
      ta.selectionStart = ta.selectionEnd = k >= 0 ? pos + k + (rest[k] === '{' ? 1 : 2) : end < 0 ? ta.value.length : end + 1;
      return;
    }
    if (!box) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; paint(); }
    else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); pick(items[at]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  });
}

const PLACE = {
  tab: 'صف في كل سطر، والخلايا مفصولة بـ |',
  q: 'السؤال… (Enter سؤال جديد، Tab يجعله فرعاً، \\ للرموز)',
  h: 'الفرع… (Shift+Tab يعيده سؤالاً، Enter في سطر فارغ يخرج)',
  p: 'اكتب هنا… الصيغ بين $ و $، و«1) » تبدأ سؤالاً، و\\ للرموز',
};
/* الكتابة: معاينة حية للصيغ تحت السطر، وتنسيق تلقائي على نهج المحررات الكبرى */
function textEditor(x, b) {
  const ta = el('textarea', { rows: 1, dir: 'rtl', 'aria-label': BLOCKS[b.t], placeholder: PLACE[b.t] || PLACE.p });
  const live = el('div', { class: 'mh-live', dir: 'rtl', 'aria-hidden': 'true' });
  ta.value = b.text;
  const grow = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
  const preview = () => { const has = /\$/.test(ta.value) && b.t !== 'tab'; live.hidden = !has; if (has) live.innerHTML = rich(ta.value); };
  const retype = (t, text) => { b.t = t; b.text = text; editing = b; mark(); render(); };
  ta.addEventListener('input', () => {
    // «1) » أو «1. » في أول فقرة تصير سؤالاً، و«أ) » فرعاً (كما في Google Docs وNotion)
    if (b.t === 'p' || b.t === 'q' || b.t === 'h') {
      const q = /^\s*\d{1,2}\s*[).]\s/.exec(ta.value), h = /^\s*(أ|ب|ج|جـ|د|هـ|و)\s*\)\s/.exec(ta.value);
      if (b.t === 'p' && q) return retype('q', ta.value.slice(q[0].length));
      if (b.t !== 'h' && h) return retype('h', ta.value.slice(h[0].length));
    }
    b.text = ta.value; grow(); preview(); touch();
  });
  symbolSuggest(ta);
  ta.addEventListener('keydown', (e) => {
    const i = x.blocks.indexOf(b);
    if (e.defaultPrevented) return;
    if (e.key === '\\' && !ta.value) { e.preventDefault(); slashMenu(b, ta); }
    else if (e.key === 'Tab' && (b.t === 'q' || b.t === 'h' || b.t === 'p')) {
      // Tab يفرّع، وShift+Tab يرفع: فرع ← سؤال ← فقرة
      e.preventDefault();
      const to = e.shiftKey ? { h: 'q', q: 'p', p: 'p' }[b.t] : { p: 'q', q: 'h', h: 'h' }[b.t];
      if (to !== b.t) retype(to, ta.value);
    } else if (e.key === 'Enter' && !e.shiftKey && (b.t === 'q' || b.t === 'h') && !ta.value.trim()) {
      // Enter في سطر فارغ يخرج من القائمة درجة
      e.preventDefault();
      retype(b.t === 'h' ? 'q' : 'p', '');
    } else if (e.key === 'Enter' && !e.shiftKey && (b.t === 'q' || b.t === 'h')) {
      e.preventDefault();
      change(() => { const n = { t: b.t, text: '' }; x.blocks.splice(i + 1, 0, n); editing = n; cur = { x, i: i + 1 }; });
    } else if (e.key === 'Backspace' && !ta.value && (b.t === 'q' || b.t === 'h') && ta.selectionStart === 0) {
      e.preventDefault();
      retype(b.t === 'h' ? 'q' : 'p', '');
    } else if (e.key === 'Backspace' && !ta.value && x.blocks.length > 1) {
      e.preventDefault();
      change(() => { x.blocks.splice(i, 1); const p = x.blocks[Math.max(0, i - 1)]; editing = ['fig', 'br', 'm'].includes(p.t) ? null : p; });
    } else if (e.key === 'Escape') { editing = null; change(() => {}); }
  });
  setTimeout(() => { grow(); ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; }, 0);
  preview();
  return el('div', { class: 'mh-edit' }, ta, live);
}

/* قوالب المكتبة تُرسم من وسائطها، ورسم اللوح من صورته المحفوظة */
function figSvg(b) {
  if (!b.fig || !b.fig.tpl) return b.svg;
  try { return window.MihbaraFig.svg(b.fig); } catch (e) { return ''; }
}
function viewBlock(x, b, num) {
  const label = num ? el('b', { class: 'mh-num' }, num) : null;
  if (b.t === 'br') return el('div', { class: 'mh-break' }, 'فاصل صفحة');
  if (b.t === 'fig') {
    return el('button', { type: 'button', class: 'mh-fig', title: 'تعديل الشكل', onclick: () => editFigure(b) },
      figSvg(b) ? el('img', { src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(figSvg(b)), alt: 'شكل' }) : el('span', {}, 'شكل فارغ — انقر للرسم'));
  }
  // تمرين من البنك بقي LaTeX: صورته الجاهزة، وكوده يُعدَّل عند الحاجة
  if ((b.t === 'x' || (b.t === 's' && b.raw)) && editing === b) {
    const ta = el('textarea', { class: 'mh-code', dir: 'ltr', spellcheck: 'false', 'aria-label': 'كود LaTeX' });
    ta.value = b.text;
    ta.addEventListener('input', () => { b.text = ta.value; touch(); });
    setTimeout(() => { ta.style.height = Math.min(480, ta.scrollHeight + 4) + 'px'; ta.focus(); }, 0);
    return el('div', { class: 'mh-rawedit' }, el('p', { class: 'mh-hint' }, b.t === 'x' ? 'كود LaTeX للتمرين كما في بنك البيان. يُكتب في الملف كما هو؛ الصورة تبقى صورة النسخة الأصلية.' : 'الحل بـ LaTeX كما في بنك البيان، ويظهر في مفتاح الأستاذ.'), ta,
      el('button', { type: 'button', class: 'btn', onclick: () => { editing = null; mark(); render(); } }, 'تم'));
  }
  if (b.t === 'x') {
    const open = () => { editing = b; mark(); render(); };
    return el('div', { class: 'mh-raw' },
      b.img ? el('img', { src: 'asatida/' + b.img, alt: 'التمرين كما في بنك البيان', loading: 'lazy' }) : el('pre', { dir: 'ltr' }, b.text.slice(0, 600)),
      el('button', { type: 'button', class: 'mh-rawbtn noprint', onclick: open }, 'تعديل كود LaTeX'));
  }
  if (b.t === 's' && b.raw && editing !== b) {
    const body = el('div', { class: 'mh-text mh-rawsol', tabindex: 0, dir: 'rtl', title: 'انقر لتعديل كود الحل' });
    body.innerHTML = texPreview(b.text);
    body.addEventListener('click', () => { editing = b; mark(); render(); });
    return el('div', { class: 'mh-line' }, body);
  }
  if (editing === b) {
    if (b.t === 'm') {
      const f = mathField(b.text, (v) => { b.text = v; touch(); });
      setTimeout(() => f.focus(), 60);
      return f;
    }
    return el('div', { class: 'mh-line' }, label, textEditor(x, b));
  }
  const body = el('div', { class: 'mh-text', tabindex: 0, dir: b.t === 'm' ? 'ltr' : 'rtl' });
  if (!b.text.trim()) body.append(el('span', { class: 'mh-ph' }, BLOCKS[b.t] + ' — انقر للكتابة'));
  else if (b.t === 'm') body.innerHTML = kx(b.text, true);
  else if (b.t === 'tab') body.innerHTML = '<table class="mh-tab">' + b.text.split('\n').filter((r) => r.trim()).map((r) => '<tr>' + r.split('|').map((c) => '<td>' + rich(c.trim()) + '</td>').join('') + '</tr>').join('') + '</table>';
  else body.innerHTML = rich(b.text);
  const openIt = () => { if (editing === b) return; editing = b; mark(); render(); };
  body.addEventListener('click', openIt);
  body.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); openIt(); } });
  return el('div', { class: 'mh-line' }, label, body);
}

function blockRow(x, b, i, num) {
  const move = (d) => { const j = i + d; if (j >= 0 && j < x.blocks.length) change(() => { [x.blocks[i], x.blocks[j]] = [x.blocks[j], x.blocks[i]]; cur = { x, i: j }; }); };
  // نقاط السؤال أو الفرع: خانة صغيرة في الهامش، يُجمع منها سلّم التمرين
  const ptsBox = (b.t === 'q' || b.t === 'h') ? el('input', { class: 'mh-pts', value: b.pts || '', placeholder: 'ن', inputmode: 'decimal', title: 'نقاط هذا السؤال (اختياري)', 'aria-label': 'نقاط السؤال',
    oninput: (e) => { const v = e.target.value.replace(',', '.').trim(); if (/^\d{0,2}(\.\d{0,2})?$/.test(v)) { if (v && +v) b.pts = v; else delete b.pts; touch(); } else e.target.value = b.pts || ''; },
    onchange: () => { mark(); render(); } }) : null;
  const row = el('div', { class: 'mh-blk t-' + b.t + (editing === b ? ' on' : '') + (b.pts ? ' has-pts' : '') },
    b.t === 'n' || b.t === 's' ? el('span', { class: 'mh-tag' }, BLOCKS[b.t]) : null,
    viewBlock(x, b, num),
    ptsBox,
    el('div', { class: 'mh-tools' },
      b.t === 'br' || b.t === 'fig' || b.t === 'x' || b.raw ? null : el('select', { 'aria-label': 'نوع الكتلة', onchange: (e) => change(() => { b.t = e.target.value; }) },
        Object.entries(BLOCKS).filter(([k]) => !['fig', 'br', 'x'].includes(k)).map(([k, v]) => el('option', { value: k, selected: k === b.t }, v))),
      el('button', { type: 'button', title: 'أعلى', 'aria-label': 'أعلى', onclick: () => move(-1) }, '↑'),
      el('button', { type: 'button', title: 'أسفل', 'aria-label': 'أسفل', onclick: () => move(1) }, '↓'),
      el('button', { type: 'button', title: 'حذف', 'aria-label': 'حذف الكتلة', onclick: () => change(() => { x.blocks.splice(i, 1); if (editing === b) editing = null; }) }, '✕')));
  row.addEventListener('focusin', () => { cur = { x, i }; });
  row.addEventListener('click', () => { cur = { x, i }; });
  return row;
}

function exoView(x, xi) {
  let q = 0, h = 0;
  const rows = x.blocks.map((b, i) => {
    let num = '';
    if (b.t === 'q') { q += 1; h = 0; num = q + ')'; }
    else if (b.t === 'h') { num = (ABJAD[h] || '·') + ')'; h += 1; }
    else if (b.t === 'p') { q = 0; h = 0; }
    return blockRow(x, b, i, num);
  });
  const input = (key, attrs) => el('input', { value: x[key], ...attrs, oninput: (e) => { x[key] = key === 'lines' ? Math.max(0, Math.min(20, +e.target.value || 0)) : e.target.value; touch(); }, onchange: () => { mark(); if (key === 'lines') render(); } });
  return el('section', { class: 'mh-exo' },
    el('div', { class: 'mh-exo-head' },
      el('b', {}, 'التمرين ' + (xi + 1)),
      input('title', { class: 'mh-title', placeholder: 'عنوان قصير', 'aria-label': 'عنوان التمرين' }),
      el('label', {}, 'النقاط', input('points', { size: 3, inputmode: 'decimal', placeholder: T.exoPoints({ blocks: x.blocks }) || '', title: 'فارغة = مجموع نقاط الأسئلة' })),
      x.src ? el('span', { class: 'mh-src noprint', title: 'من بنك البيان: ' + x.src }, 'من البنك') : null,
      el('label', { class: 'noprint' }, 'أسطر الإجابة', input('lines', { type: 'number', min: 0, max: 20 })),
      el('button', { type: 'button', class: 'mh-x noprint', title: 'حذف التمرين', 'aria-label': 'حذف التمرين', onclick: () => { if (doc.exos.length > 1) change(() => { doc.exos.splice(xi, 1); cur = editing = null; }); else toast('الورقة تحتاج تمريناً واحداً على الأقل'); } }, '✕')),
    rows,
    x.lines ? el('div', { class: 'mh-answer' }, Array.from({ length: x.lines }, () => el('div'))) : null);
}

const HEADS = [['etab', 'المؤسسة'], ['niveau', 'المستوى'], ['year', 'السنة الدراسية'], ['ens', 'الأستاذ(ة)'], ['duree', 'المدة']];
function render() {
  const y = $('#mh-work').scrollTop;
  const head = (k, l, cls) => el('input', { value: doc.head[k], placeholder: l, 'aria-label': l, class: cls, oninput: (e) => { doc.head[k] = e.target.value; touch(); }, onchange: mark });
  $('#mh-page').replaceChildren(
    el('div', { class: 'mh-sheethead' }, el('div', { class: 'mh-grid' }, HEADS.map(([k, l]) => head(k, l))), head('titre', 'عنوان الورقة', 'mh-h1')),
    ...doc.exos.map(exoView),
    el('button', { type: 'button', class: 'mh-addexo noprint', onclick: addExo }, '+ تمرين جديد'));
  $('#mh-work').scrollTop = y;
  $('#mh-name').value = store.current().name;
  $('#mh-undo').disabled = !undo.length; $('#mh-redo').disabled = !redo.length;
  status();
}
function status() {
  const text = doc.exos.flatMap((x) => x.blocks.map((b) => b.text)).join(' ');
  const maths = (text.match(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g) || []).length + doc.exos.flatMap((x) => x.blocks).filter((b) => b.t === 'm' && b.text).length;
  const figs = doc.exos.flatMap((x) => x.blocks).filter((b) => b.t === 'fig').length;
  const pts = Math.round(doc.exos.reduce((s, x) => s + (parseFloat(T.exoPoints(x)) || 0), 0) * 100) / 100;
  $('#mh-status').textContent = `${doc.exos.length} تمرين · ${maths} صيغة · ${figs} شكل`;
  // سلّم التنقيط ظاهر دائماً: أخضر عند 20، وبرتقالي غير ذلك
  const sc = $('#mh-score');
  sc.textContent = `${String(pts).replace('.', ',')} / 20`;
  sc.className = 'mh-score ' + (pts === 20 ? 'ok' : pts ? 'warn' : '');
  sc.title = pts === 20 ? 'المجموع 20 نقطة' : `المجموع ${pts}: ${pts > 20 ? 'يزيد' : 'ينقص'} ${Math.abs(Math.round((20 - pts) * 100) / 100)} عن 20`;
}

/* ---------------------------------------------------------- الشريط الجانبي */
function side() {
  const q = $('#mh-search').value.trim();
  $('#mh-docs').replaceChildren(...store.docs.filter((d) => !q || d.name.includes(q)).map((d) => el('li', { class: d.id === store.active ? 'on' : '' },
    el('button', { type: 'button', class: 'mh-doc', onclick: () => switchTo(d.id) }, d.name),
    el('button', { type: 'button', class: 'mh-x', title: 'تكرار', 'aria-label': 'تكرار ' + d.name, onclick: () => { mark(); const c = store.add(d.name + ' (نسخة)', JSON.parse(JSON.stringify(d.doc))); switchTo(c.id); } }, '⧉'),
    el('button', { type: 'button', class: 'mh-x', title: 'حذف', 'aria-label': 'حذف ' + d.name, onclick: () => {
      if (!confirm('حذف «' + d.name + '» نهائياً من هذا المتصفح؟')) return;
      store.remove(d.id); switchTo(store.active);
    } }, '✕'))));
}

/* ---------------------------------------------------------- التصدير */
const toast = (m) => { const t = $('#mh-toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); };
const slug = () => store.current().name.replace(/[^؀-ۿa-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'mawdou';
let cls = null;
async function getCls() {
  if (cls) return cls;
  const r = await fetch(new URL('../../asatida/bayan-exam.cls', import.meta.url));
  if (!r.ok) throw new Error('تعذّر تحميل صنف البيان');
  return (cls = await r.text());
}
const files = async () => [['sujet.tex', T.sujet(doc)], ['corrige.tex', T.CORRIGE], ['bayan-exam.cls', await getCls()], ['README.txt', T.README]]
  .map(([name, t]) => ({ name, data: new TextEncoder().encode(t) }));
const save = (blob, name) => window.BayanZip.download(blob, name);
const ACTIONS = {
  zip: async () => { save(window.BayanZip.zip(await files()), slug() + '.zip'); toast('صرّف sujet.tex بـ XeLaTeX'); },
  tex: () => save(new Blob([T.sujet(doc)], { type: 'application/x-tex' }), slug() + '.tex'),
  copy: async () => { await navigator.clipboard.writeText(T.sujet(doc)); toast('نُسخ مصدر LaTeX'); },
  source: () => { $('#mh-src').textContent = T.sujet(doc); $('#mh-srcdlg').showModal(); },
  overleaf: async () => {
    const form = el('form', { method: 'POST', action: 'https://www.overleaf.com/docs', target: '_blank' });
    for (const fl of (await files()).slice(0, 3)) form.append(el('input', { type: 'hidden', name: 'encoded_snip[]', value: encodeURIComponent(new TextDecoder().decode(fl.data)) }), el('input', { type: 'hidden', name: 'snip_name[]', value: fl.name }));
    form.append(el('input', { type: 'hidden', name: 'engine', value: 'xelatex' }), el('input', { type: 'hidden', name: 'main_document', value: 'sujet.tex' }));
    document.body.append(form); form.submit(); form.remove();
  },
  student: () => print('student'),
  hints: () => print('hints'),
  teacher: () => print('teacher'),
  export: () => save(new Blob([JSON.stringify({ mihbara: 1, name: store.current().name, doc })], { type: 'application/json' }), slug() + '.mihbara'),
  import: () => $('#mh-file').click(),
};
function print(mode) {
  editing = null; mark(); render();
  document.body.dataset.print = mode;
  setTimeout(() => window.print(), 100);
}
window.addEventListener('afterprint', () => { delete document.body.dataset.print; });

/* ---------------------------------------------------------- الإقلاع */
$('#mh-menu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  $('#mh-menubox').removeAttribute('open');
  Promise.resolve().then(ACTIONS[b.dataset.do]).catch((err) => toast(err.message || 'تعذّر التنفيذ'));
});
document.addEventListener('click', (e) => { if (!e.target.closest('#mh-menubox')) $('#mh-menubox').removeAttribute('open'); });
$('#mh-file').addEventListener('change', async (e) => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    if (f.size > 5e6) throw new Error('الملف كبير جداً');
    const data = JSON.parse(await f.text());
    mark(); const it = store.add(data.name || f.name.replace(/\.mihbara$/, ''), data.doc); switchTo(it.id); toast('فُتح الملف');
  } catch (err) { toast('تعذّر فتح الملف'); }
});
/* ---------------------------------------------------------- معالج البداية */
const LEVELS = { '4AM': 'الرابعة متوسط', '1AS': 'الأولى ثانوي', '2AS': 'الثانية ثانوي', '3AS': 'الثالثة ثانوي' };
const TERMS = ['الأول', 'الثاني', 'الثالث'];
// [الاسم، العنوان، المدة، توزيع النقاط على التمارين (فارغ = بلا نقاط)]
const KINDS = {
  fard: ['فرض محروس', (t) => 'الفرض المحروس الأول للفصل ' + t, () => 'ساعة واحدة', [6, 6, 8]],
  ikhtibar: ['اختبار فصلي', (t) => 'اختبار الفصل ' + t + ' في مادة الرياضيات', (lv) => (lv === '3AS' ? 'ثلاث ساعات' : 'ساعتان'), [4, 4, 5, 7]],
  silsila: ['سلسلة تمارين', () => 'سلسلة تمارين', () => '', [0, 0, 0, 0, 0]],
  wajib: ['واجب منزلي', () => 'واجب منزلي', () => 'أسبوع', [0, 0]],
};
const guessLevel = (s) => { s = String(s || ''); return /متوسط|4/.test(s) ? '4AM' : /ثالث|3/.test(s) ? '3AS' : /ثاني|2/.test(s) ? '2AS' : /أول|1|جذع/.test(s) ? '1AS' : ''; };
const docLevel = () => store.current().lvl || guessLevel(doc.head.niveau);
const isBlank = (d) => d.exos.length === 1 && d.exos[0].blocks.every((b) => !String(b.text || '').trim() && b.t !== 'fig');

function wizard() {
  const last = store.current().doc.head;
  const dlg = el('dialog', { class: 'mh-dlg mh-wiz' });
  const pick = (name, opts, def) => el('div', { class: 'mh-seg', role: 'radiogroup', 'aria-label': name },
    Object.entries(opts).map(([v, l]) => el('label', {}, el('input', { type: 'radio', name, value: v, checked: v === def }), el('span', {}, l))));
  const val = (name) => (dlg.querySelector(`input[name=${name}]:checked`) || {}).value;
  const etab = el('input', { value: last.etab || '', placeholder: 'المؤسسة' }), ens = el('input', { value: last.ens || '', placeholder: 'الأستاذ(ة)' });
  const go = (fromBank) => {
    const k = KINDS[val('kind')], lv = val('lvl'), t = TERMS[+val('term')];
    const exos = k[3].map((p) => ({ ...S.exo(), points: p ? String(p) : '' }));
    const d = { head: { etab: etab.value.trim(), ens: ens.value.trim(), niveau: LEVELS[lv], year: last.year || '2026/2027', duree: k[2](lv), titre: k[1](t) }, exos };
    dlg.close();
    mark(); const it = store.add(k[0] + ' — ' + LEVELS[lv], d); it.lvl = lv;
    if (fromBank) it.doc.exos = [S.exo()];      // البنك يملأ التمارين، فنبدأ بواحد فارغ يُستبدل
    switchTo(it.id);
    if (fromBank) bankDialog();
  };
  dlg.append(el('h3', {}, 'ورقة جديدة'),
    el('p', { class: 'mh-hint' }, 'اختر نوع الورقة ومستواها: نجهّز الرأس والتمارين وتوزيع النقاط على 20، وتغيّر ما شئت بعدها.'),
    el('b', {}, 'النوع'), pick('kind', Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v[0]])), 'fard'),
    el('b', {}, 'المستوى'), pick('lvl', LEVELS, docLevel() || '1AS'),
    el('b', {}, 'الفصل'), pick('term', { 0: 'الأول', 1: 'الثاني', 2: 'الثالث' }, '0'),
    el('div', { class: 'mh-row' }, etab, ens),
    el('div', { class: 'mh-row mh-wizgo' },
      el('button', { type: 'button', class: 'btn gold', onclick: () => go(true) }, 'اختر التمارين من بنك البيان'),
      el('button', { type: 'button', class: 'btn', onclick: () => go(false) }, 'ورقة بالهيكل وأكتب بنفسي'),
      el('button', { type: 'button', class: 'btn ghost', onclick: () => dlg.close() }, 'إلغاء')));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}

/* ---------------------------------------------------------- بنك البيان */
let BANK = null;
async function bankData() {
  if (BANK) return BANK;
  const r = await fetch('asatida/data/exercises.json');
  if (!r.ok) throw new Error('تعذّر تحميل بنك البيان');
  return (BANK = await r.json());
}
function addFromBank(e) {
  const B = window.MihbaraBank, conv = B.convert(e);
  const x = { title: B.title(e), points: String(e.points || '').replace(/^0+(?=\d)/, ''), lines: 0, src: e.id, blocks: conv.blocks };
  mark();
  if (isBlank(doc)) { doc.exos = [x]; cur = null; }
  else {
    const at = cur && doc.exos.includes(cur.x) ? doc.exos.indexOf(cur.x) + 1 : doc.exos.length;
    // تمرين فارغ في مكان الإدراج يُستبدل بدل أن يبقى
    const blankAt = doc.exos.findIndex((q) => q.blocks.every((b) => !String(b.text || '').trim() && b.t !== 'fig'));
    if (blankAt >= 0) doc.exos.splice(blankAt, 1, x); else doc.exos.splice(at, 0, x);
  }
  cur = { x, i: x.blocks.length - 1 }; editing = null;
  mark(); render();
  return conv.raw;
}
async function bankDialog() {
  const dlg = el('dialog', { class: 'mh-dlg mh-bank' });
  const lv = el('select', { 'aria-label': 'المستوى' }, el('option', { value: '' }, 'كل المستويات'), Object.entries(LEVELS).map(([k, v]) => el('option', { value: k, selected: k === docLevel() }, v)));
  const ch = el('select', { 'aria-label': 'المحور' });
  const q = el('input', { type: 'search', placeholder: 'ابحث: متتالية، أسية، احتمالات…', 'aria-label': 'بحث' });
  const grid = el('div', { class: 'mh-bank-grid', 'aria-live': 'polite' }, el('p', { class: 'mh-hint' }, 'جارٍ تحميل البنك…'));
  const count = el('span', { class: 'mh-bank-count' });
  let added = 0, limit = 30;
  dlg.append(
    el('header', { class: 'mh-bank-head' }, el('h3', {}, 'بنك البيان'), count, el('span', { class: 'sp' }), el('button', { type: 'button', class: 'btn gold', onclick: () => dlg.close() }, 'تم')),
    el('div', { class: 'mh-row mh-bank-filters' }, lv, ch, q), grid);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
  let data;
  try { data = await bankData(); } catch (err) { grid.replaceChildren(el('p', { class: 'mh-hint' }, err.message)); return; }
  const fillCh = () => { const keep = ch.value; ch.replaceChildren(el('option', { value: '' }, 'كل المحاور'), ...window.MihbaraBank.chapters(data, lv.value).map(([c, n]) => el('option', { value: c, selected: c === keep }, `${c} (${n})`))); };
  const used = () => new Set(doc.exos.map((x) => x.src).filter(Boolean));
  const show = () => {
    const res = window.MihbaraBank.search(data, { level: lv.value, chapter: ch.value, q: q.value, limit: limit + 1 });
    const have = used();
    grid.replaceChildren(...res.slice(0, limit).map((e) => {
      const d = data.docs[e.doc] || {}, raw = window.MihbaraBank.convert(e).raw;
      const btn = el('button', { type: 'button', class: 'btn gold', onclick: () => {
        const r = addFromBank(e); added++; count.textContent = `أضفت ${added}`;
        btn.textContent = 'أُضيف ✓'; btn.disabled = true;
        toast(r ? 'أُضيف التمرين (فيه شكل: يبقى LaTeX كما هو)' : 'أُضيف التمرين، وكل أسئلته قابلة للتعديل');
      } }, have.has(e.id) ? 'في الورقة ✓' : 'إدراج');
      if (have.has(e.id)) btn.disabled = true;
      return el('article', { class: 'mh-bank-card' },
        el('img', { src: 'asatida/' + (e.imgS || e.img), alt: '', loading: 'lazy' }),
        el('div', {},
          el('b', {}, window.MihbaraBank.title(e)),
          el('small', {}, [LEVELS[d.level] || '', (e.chapters || [])[0] || '', e.points ? (+e.points) + ' ن' : '', e.hasSolution ? 'بالحل' : '', raw ? 'شكل/جدول: LaTeX' : 'قابل للتعديل'].filter(Boolean).join(' · ')),
          btn));
    }), ...(res.length > limit ? [el('button', { type: 'button', class: 'btn mh-more', onclick: () => { limit += 30; show(); } }, 'المزيد')] : []),
    ...(res.length ? [] : [el('p', { class: 'mh-hint' }, 'لا نتائج. جرّب كلمة أخرى أو كل المحاور.')]));
  };
  lv.addEventListener('change', () => { limit = 30; fillCh(); show(); });
  ch.addEventListener('change', () => { limit = 30; show(); });
  let tq = 0; q.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(() => { limit = 30; show(); }, 200); });
  fillCh(); show(); q.focus();
}

$('#mh-new').addEventListener('click', wizard);
$('#mh-bankbtn').addEventListener('click', () => bankDialog());
$('#mh-search').addEventListener('input', side);
$('#mh-name').addEventListener('change', (e) => { store.current().name = e.target.value.trim().slice(0, 120) || 'وثيقة'; e.target.value = store.current().name; touch(); side(); });
$('#mh-toggle').addEventListener('click', () => document.body.classList.toggle(matchMedia('(max-width: 900px)').matches ? 'side-open' : 'side-closed'));
$('#mh-undo').addEventListener('click', () => step(undo, redo));
$('#mh-redo').addEventListener('click', () => step(redo, undo));
$('#mh-zoom').addEventListener('change', (e) => { $('#mh-page').style.zoom = e.target.value; });
$('#mh-insert').addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  if (b.dataset.add === 'exo') addExo(); else if (b.dataset.add === 'fig') addFigure(); else insert(b.dataset.add);
});
/* ∑ والعبارات الجاهزة تُدرج في الكتلة المفتوحة */
function intoText(s) {
  const ta = $('#mh-page textarea');
  if (!ta) return toast('انقر داخل فقرة أو سؤال أولاً');
  const a = ta.selectionStart, b = ta.selectionEnd;
  ta.value = ta.value.slice(0, a) + s + ta.value.slice(b);
  ta.selectionStart = ta.selectionEnd = a + s.length; ta.focus(); ta.dispatchEvent(new Event('input'));
}
$('#mh-sum').addEventListener('click', () => {
  if (!$('#mh-page textarea')) return toast('انقر داخل فقرة أو سؤال أولاً');
  formulaDialog((v) => intoText('$' + v + '$'));
});
$('#mh-phr').append(...PHRASES.map((p) => el('option', { value: p }, p)));
$('#mh-phr').addEventListener('change', (e) => { if (e.target.value) intoText(e.target.value + ' '); e.target.selectedIndex = 0; });

/* الأيقونات */
const Ic = window.MihbaraIcons;
document.querySelectorAll('[data-ic]').forEach((b) => Ic.apply(b, b.dataset.ic, b.title || b.textContent.trim(), b.dataset.cap));
document.addEventListener('keydown', (e) => {
  if (board || /INPUT|TEXTAREA|MATH-FIELD/.test(e.target.tagName) || !(e.ctrlKey || e.metaKey)) return;
  const k = e.key.toLowerCase();
  if (k === 'z') { e.preventDefault(); step(e.shiftKey ? redo : undo, e.shiftKey ? undo : redo); }
  else if (k === 'y') { e.preventDefault(); step(redo, undo); }
});
window.addEventListener('pagehide', flush);
render(); side(); flush();
window.__mihbara = { get doc() { return doc; }, store, T, X };
