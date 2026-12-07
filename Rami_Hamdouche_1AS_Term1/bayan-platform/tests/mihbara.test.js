// محبرة البيان: اختبار مولّد LaTeX (ويُصرَّف فعلاً بـ XeLaTeX إن وُجد)
const fs = require('fs'), path = require('path'), cp = require('child_process');
const T = require('../js/mihbara/texgen.js');
let bad = 0; const fail = (...a) => { bad++; console.error('FAIL', ...a); };
const eq = (a, b, m) => { if (a !== b) fail(m, JSON.stringify(a), '!==', JSON.stringify(b)); };

eq(T.inline('أحسب $x^2$ و 50% من #a'), 'أحسب $x^2$ و 50\\% من \\#a', 'escape outside math only');
eq(T.inline('قيمة $$\\frac{1}{2}$$ هنا'), 'قيمة \\[\\frac{1}{2}\\] هنا', 'display math');
eq(T.inline('a\\b{c}'), 'ab\\{c\\}', 'backslash dropped outside math');

const doc = {
  head: { etab: 'متوسطة الاختبار', ens: 'أ. رامي', niveau: 'السنة الأولى ثانوي', duree: 'ساعة واحدة', titre: 'فرض الفصل الأول', year: '2026/2027' },
  exos: [
    { title: 'الدوال', points: '8', blocks: [
      { t: 'p', text: 'لتكن الدالة $f(x)=\\dfrac{x^2+1}{x}$ معرّفة على $\\mathbb{R}^*$.' },
      { t: 'q', text: 'احسب $f\'(x)$.' },
      { t: 'h', text: 'بيّن أن $f\'(x)=\\dfrac{x^2-1}{x^2}$.' },
      { t: 'h', text: 'استنتج إشارة المشتقة.' },
      { t: 'q', text: 'شكّل جدول التغيّرات.' },
      { t: 'm', text: '\\lim_{x\\to+\\infty}f(x)=+\\infty' },
      { t: 'tab', text: '$x$ | $-1$ | $1$\n$f(x)$ | $-2$ | $2$' },
      { t: 's', text: 'نشتق: $f\'(x)=1-\\dfrac{1}{x^2}$.' },
    ] },
    { title: 'النسبة 100%', points: '12', blocks: [{ t: 'p', text: 'حلّ $x^2-4x+3=0$ & علّل.' }, { t: 'h', text: 'فرع بلا سؤال' }] },
  ],
};
const fig = { v: 1, objects: [
  { id: 'A', def: ['free', 0, 0] }, { id: 'B', def: ['free', 8, 0] }, { id: 'C', def: ['free', 2.25, 6.5] },
  { id: 't', def: ['polygon', 'A', 'B', 'C'] }, { id: 'H', def: ['orthocenter', 'A', 'B', 'C'] }, { id: 'c', def: ['circumcircle', 'A', 'B', 'C'] },
  { id: 'H_a', def: ['foot', 'A', 'B', 'C'] }, { id: 's', def: ['segment', 'A', 'H_a'], color: '#B5303A', dash: true },
  { id: 'r', def: ['rightangle', 'A', 'H_a', 'C'] }, { id: 'a', def: ['angle', 'B', 'A', 'C'] },
] };
doc.exos[0].blocks.splice(1, 0, { t: 'fig', text: '', fig }, { t: 'n', text: 'سطر أول\nسطر ثان' }, { t: 'br', text: '' });
const S = require('../js/mihbara/store.js');
const cleaned = S.clean(JSON.parse(JSON.stringify(doc)));
eq(JSON.stringify(cleaned.exos[0].blocks[1].fig), JSON.stringify(fig), 'store keeps figure');
const hostile = S.clean({ head: { etab: {} }, exos: [{ lines: 999, blocks: [{ t: 'zzz' }, { t: 'fig', fig: { v: 1, objects: [{ id: 'x}', def: ['free', 0, 0] }] } }] }] });
eq(hostile.exos[0].lines, 20, 'lines clamped'); eq(hostile.exos[0].blocks.length, 1, 'unknown block dropped'); eq(hostile.exos[0].blocks[0].fig.objects.length, 0, 'bad figure emptied');
const mem = new Map([['mihbara.doc.v1', JSON.stringify(doc)]]);
const st = S.open({ getItem: (k) => mem.get(k) || null, setItem: (k, v) => mem.set(k, v) });
eq(st.docs.length, 1, 'old sheet migrated'); eq(st.current().doc.exos.length, 2, 'old sheet content'); st.remove(st.active); eq(st.docs.length, 1, 'never empty');
const src = T.sujet(cleaned);
if (!/\\begin\{LTR\}[\s\S]*\\begin\{tikzpicture\}/.test(src)) fail('figure');
if (!/% تلميح: سطر ثان/.test(src)) fail('hint is a comment');
if (!/\\begin\{questions\}[\s\S]*\\begin\{harfs\}[\s\S]*\\end\{harfs\}[\s\S]*\\end\{questions\}/.test(src)) fail('nesting');
if ((src.match(/\\begin\{questions\}/g) || []).length !== (src.match(/\\end\{questions\}/g) || []).length) fail('questions balance');
if ((src.match(/\\begin\{harfs\}/g) || []).length !== (src.match(/\\end\{harfs\}/g) || []).length) fail('harfs balance');
if (!/\\begin\{solution\}/.test(src)) fail('solution');

const out = path.join(__dirname, '..', 'lab', 'mihbara', 'out'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'sujet.tex'), src);
const cls = path.join(__dirname, '..', '..', '..', 'bayan-exams', 'latex');
if (process.env.MIHBARA_COMPILE !== '0' && fs.existsSync(cls)) {
  const r = cp.spawnSync('xelatex', ['-interaction=nonstopmode', '-halt-on-error', '-output-directory=' + out, path.join(out, 'sujet.tex')],
    { env: { ...process.env, TEXINPUTS: cls + '//;' + path.delimiter }, encoding: 'utf8' });
  if (r.error) console.log('xelatex غير متوفر — تخطّي التصريف'); else if (r.status !== 0) fail('xelatex', (r.stdout || '').split('\n').filter((l) => /^!/.test(l)).slice(0, 5).join(' | '));
}
if (bad) process.exit(1); console.log('mihbara texgen: OK');
