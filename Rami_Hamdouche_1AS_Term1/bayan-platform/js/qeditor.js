/* =====================================================================
   منصة البيان — محرّر الأسئلة (بوابة الإدارة)
   • حقيبة أدوات LaTeX مصنّفة حسب المحاور، بأزرار مرسومة بـ KaTeX، وبحث
   • إكمال تلقائي للأوامر بعد «\» • Tab يقفز إلى الخانة الفارغة التالية {}
   • تغليف ذكي بـ $…$ عند الحاجة • التحديد يدخل في أول خانة
   • مدقّق رياضي وتربوي مع إصلاح تلقائي • وضع «مصدر LaTeX» للسؤال كاملاً
   • معاينة تفاعلية (هاتف/حاسوب، خلط، جرّب الإجابة) • مسودات تلقائية
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN, esc = B.esc, tex = B.tex;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const K = (t, d) => { try { return katex.renderToString(t, { throwOnError: false, displayMode: !!d, macros: { ...B.MACROS } }); } catch { return esc(t); } };
  const LS = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* */ } } };

  /* =================== 1) حقيبة الأدوات =================== */
  const T = (l, s, k = '') => ({ l, s: s == null ? l : s, k });
  const CATS = [
    { id: 'base', name: 'أساسيات', ico: 'a/b', items: [
      T('\\dfrac{a}{b}', '\\dfrac{}{}', 'كسر frac'), T('x^{n}', '^{}', 'قوة أس power'), T('x_{n}', '_{}', 'دليل index'),
      T('\\sqrt{x}', '\\sqrt{}', 'جذر sqrt'), T('\\sqrt[n]{x}', '\\sqrt[{}]{}', 'جذر نوني'), T('\\left|x\\right|', '\\left|{}\\right|', 'قيمة مطلقة abs'),
      T('\\left(\\,\\cdot\\,\\right)', '\\left({}\\right)', 'أقواس'), T('\\left[\\,\\cdot\\,\\right]', '\\left[{}\\right]', 'معقوفان'),
      T('\\times', '\\times ', 'ضرب'), T('\\div', '\\div ', 'قسمة'), T('\\pm', '\\pm ', 'زائد ناقص'), T('\\cdot', '\\cdot ', 'جداء نقطة'),
      T('\\le', '\\le ', 'أصغر أو يساوي'), T('\\ge', '\\ge ', 'أكبر أو يساوي'), T('\\neq', '\\neq ', 'لا يساوي'), T('\\approx', '\\approx ', 'تقريب'),
      T('2{,}5', '{,}', 'فاصلة عشرية decimal'), T('\\dots', '\\dots ', 'نقاط'), T('10^{-3}', '10^{}', 'قوة عشرة'), T('\\%', '\\% ', 'نسبة مئوية'),
    ] },
    { id: 'sets', name: 'مجموعات ومنطق', ico: 'ℝ', items: [
      T('\\R', '\\R ', 'الأعداد الحقيقية'), T('\\N', '\\N ', 'الطبيعية'), T('\\Z', '\\Z ', 'الصحيحة'), T('\\Q', '\\Q ', 'الناطقة'), T('\\D', '\\D ', 'العشرية'), T('\\C', '\\C ', 'المركبة'),
      T('\\R^{*}_{+}', '\\R^{*}_{+}', 'موجبة تماما'), T('\\in', '\\in ', 'ينتمي'), T('\\notin', '\\notin ', 'لا ينتمي'), T('\\subset', '\\subset ', 'محتوى'),
      T('\\cup', '\\cup ', 'اتحاد'), T('\\cap', '\\cap ', 'تقاطع'), T('\\varnothing', '\\varnothing ', 'خالية'),
      T('\\left]a;b\\right[', '\\left]{};{}\\right[', 'مجال مفتوح'), T('\\left[a;b\\right]', '\\left[{};{}\\right]', 'مجال مغلق'), T('\\left]-\\infty;a\\right]', '\\left]-\\infty;{}\\right]', 'مجال'),
      T('\\forall', '\\forall ', 'مهما يكن'), T('\\exists', '\\exists ', 'يوجد'), T('\\Rightarrow', '\\Rightarrow ', 'يستلزم'), T('\\iff', '\\iff ', 'يكافئ'),
    ] },
    { id: 'an', name: 'الدوال والتحليل', ico: 'lim', items: [
      T("f'(x)", "f'(x)", 'مشتقة'), T("f''(x)", "f''(x)", 'مشتقة ثانية'), T('\\displaystyle\\lim_{x\\to a}', '\\displaystyle\\lim_{x\\to {}} {}', 'نهاية limit'),
      T('\\displaystyle\\lim_{x\\to+\\infty}', '\\displaystyle\\lim_{x\\to +\\infty} {}', 'نهاية عند زائد ما لا نهاية'), T('\\displaystyle\\lim_{\\substack{x\\to a\\\\ x>a}}', '\\displaystyle\\lim_{\\substack{x\\to {}\\\\ x>{}}} {}', 'نهاية من اليمين'),
      T('+\\infty', '+\\infty', 'ما لا نهاية infinity'), T('-\\infty', '-\\infty', 'ناقص ما لا نهاية'), T('\\ln x', '\\ln\\left({}\\right)', 'لوغاريتم نيبيري ln'), T('e^{x}', 'e^{}', 'أسية exp'),
      T('\\log', '\\log ', 'لوغاريتم عشري'), T('\\sin', '\\sin ', 'جيب'), T('\\cos', '\\cos ', 'جيب تمام'), T('\\tan', '\\tan ', 'ظل'),
      T('\\displaystyle\\int_a^b f', '\\displaystyle\\int_{}^{} {}\\,\\mathrm{d}x', 'تكامل integral'), T('\\Big[F(x)\\Big]_a^b', '\\Big[{}\\Big]_{}^{}', 'دالة أصلية بين حدين'),
      T('\\mathcal{C}_f', '\\mathcal{C}_{f}', 'منحنى'), T('y=ax+b', 'y = {}x + {}', 'مماس معادلة'), T('g\\circ f', '\\circ ', 'تركيب'), T('\\nearrow', '\\nearrow ', 'متزايدة'), T('\\searrow', '\\searrow ', 'متناقصة'),
    ] },
    { id: 'seq', name: 'المتتاليات', ico: 'uₙ', items: [
      T('u_{n}', 'u_{n}', 'حد عام'), T('u_{n+1}', 'u_{n+1}', 'الحد الموالي'), T('u_0', 'u_{0}', 'الحد الأول'), T('(u_n)_{n\\in\\N}', '\\left(u_{n}\\right)_{n\\in\\N}', 'متتالية'),
      T('\\displaystyle\\sum_{k=0}^{n}', '\\displaystyle\\sum_{k={}}^{{}} {}', 'مجموع sum'), T('\\displaystyle\\prod_{k=1}^{n}', '\\displaystyle\\prod_{k={}}^{{}} {}', 'جداء'),
      T('q^{n}', 'q^{n}', 'هندسية'), T('u_0+nr', 'u_{0} + nr', 'حسابية'), T('\\displaystyle\\lim_{n\\to+\\infty}u_n', '\\displaystyle\\lim_{n\\to +\\infty} u_{n}', 'نهاية متتالية'),
      T('\\begin{cases}u_0=\\cdot\\\\u_{n+1}=\\cdot\\end{cases}', '\\begin{cases} u_{0} = {} \\\\ u_{n+1} = {} \\end{cases}', 'تراجعية'),
    ] },
    { id: 'cx', name: 'الأعداد المركبة', ico: 'z̄', items: [
      T('\\mathrm{i}', '\\mathrm{i}', 'العدد i'), T('a+b\\mathrm{i}', '{} + {}\\mathrm{i}', 'شكل جبري'), T('\\overline{z}', '\\overline{{}}', 'مرافق'), T('|z|', '\\left|{}\\right|', 'طويلة'),
      T('\\arg(z)', '\\arg\\left({}\\right)', 'عمدة'), T('e^{\\mathrm{i}\\theta}', 'e^{\\mathrm{i}{}}', 'شكل أسي'), T('r(\\cos\\theta+\\mathrm{i}\\sin\\theta)', '{}\\left(\\cos {} + \\mathrm{i}\\sin {}\\right)', 'شكل مثلثي'),
      T('\\mathrm{Re}(z)', '\\mathrm{Re}\\left({}\\right)', 'جزء حقيقي'), T('\\mathrm{Im}(z)', '\\mathrm{Im}\\left({}\\right)', 'جزء تخيلي'), T('\\dfrac{\\pi}{n}', '\\dfrac{\\pi}{}', 'باي'), T('\\theta', '\\theta ', 'تيتا'),
    ] },
    { id: 'geo', name: 'هندسة وفضاء', ico: 'AB⃗', items: [
      T('\\overrightarrow{AB}', '\\overrightarrow{{}}', 'شعاع vector'), T('\\vec{u}', '\\vec{{}}', 'شعاع'), T('\\vec{u}\\cdot\\vec{v}', '\\vec{u}\\cdot\\vec{v}', 'جداء سلمي'), T('\\|\\vec{u}\\|', '\\left\\|{}\\right\\|', 'طويلة شعاع نظيم'),
      T('(O;\\vec{i},\\vec{j})', '\\left(O;\\vec{i},\\vec{j}\\right)', 'معلم مستو'), T('(O;\\vec{i},\\vec{j},\\vec{k})', '\\left(O;\\vec{i},\\vec{j},\\vec{k}\\right)', 'معلم فضاء'),
      T('\\begin{pmatrix}x\\\\y\\\\z\\end{pmatrix}', '\\begin{pmatrix} {} \\\\ {} \\\\ {} \\end{pmatrix}', 'إحداثيات عمود'), T('\\perp', '\\perp ', 'عمودي'), T('\\parallel', '\\parallel ', 'يوازي'),
      T('\\widehat{ABC}', '\\widehat{{}}', 'زاوية'), T('ax+by+cz+d=0', '{}x + {}y + {}z + {} = 0', 'معادلة مستو'), T('\\triangle', '\\triangle ', 'مثلث'),
    ] },
    { id: 'prob', name: 'احتمالات وعدّ', ico: 'P', items: [
      T('P(A)', 'P\\left({}\\right)', 'احتمال'), T('P_A(B)', 'P_{{}}\\left({}\\right)', 'احتمال شرطي'), T('P(A\\cap B)', 'P\\left({} \\cap {}\\right)', 'تقاطع حادثتين'), T('\\overline{A}', '\\overline{{}}', 'حادثة عكسية'),
      T('\\binom{n}{k}', '\\binom{}{}', 'توفيقة'), T('C_n^k', 'C_{{}}^{{}}', 'توفيقة'), T('A_n^k', 'A_{{}}^{{}}', 'ترتيبة'), T('n!', '{}!', 'عاملي'),
      T('E(X)', 'E\\left(X\\right)', 'أمل رياضي'), T('V(X)', 'V\\left(X\\right)', 'تباين'), T('\\sigma(X)', '\\sigma\\left(X\\right)', 'انحراف معياري'), T('P(X=k)', 'P\\left(X = {}\\right)', 'قانون'), T('\\mathcal{B}(n;p)', '\\mathcal{B}\\left({};{}\\right)', 'قانون ثنائي الحد'),
    ] },
    { id: 'ar', name: 'حسابيات', ico: '≡', items: [
      T('a\\equiv b\\pmod{n}', '{} \\equiv {} \\pmod{{}}', 'موافقة congruence'), T('a\\mid b', '\\mid ', 'يقسم'), T('a\\nmid b', '\\nmid ', 'لا يقسم'),
      T('\\mathrm{PGCD}(a;b)', '\\mathrm{PGCD}\\left({};{}\\right)', 'قاسم مشترك أكبر'), T('\\mathrm{PPCM}(a;b)', '\\mathrm{PPCM}\\left({};{}\\right)', 'مضاعف مشترك أصغر'), T('\\N^{*}', '\\N^{*}', 'غير معدومة'),
    ] },
    { id: 'gr', name: 'حروف يونانية', ico: 'α', items: ['alpha', 'beta', 'gamma', 'delta', 'Delta', 'varepsilon', 'lambda', 'mu', 'pi', 'theta', 'varphi', 'omega', 'Omega', 'sigma', 'rho'].map(g => T(`\\${g}`, `\\${g} `, g)) },
    { id: 'st', name: 'بنى وجداول', ico: '{', items: [
      T('\\begin{cases}\\cdot\\\\\\cdot\\end{cases}', '\\begin{cases} {} \\\\ {} \\end{cases}', 'جملة معادلات system'),
      T('f(x)=\\begin{cases}\\cdot & x\\le a\\\\\\cdot & x>a\\end{cases}', 'f(x) = \\begin{cases} {} & x \\le {} \\\\ {} & x > {} \\end{cases}', 'دالة معرفة بقطع'),
      T('\\begin{aligned}a&=b\\\\&=c\\end{aligned}', '\\begin{aligned} {} &= {} \\\\ &= {} \\end{aligned}', 'خطوات حساب متتالية'),
      T('\\begin{array}{c|ccc}x&&\\\\\\hline f&\\searrow&\\nearrow\\end{array}', '\\begin{array}{c|ccccc} x & -\\infty & & {} & & +\\infty \\\\ \\hline f\'(x) & & - & 0 & + & \\\\ \\hline f(x) & {} & \\searrow & {} & \\nearrow & {} \\end{array}', 'جدول تغيرات variation'),
      T('\\begin{array}{c|ccc}x&&\\\\\\hline&-&0&+\\end{array}', '\\begin{array}{c|ccccc} x & -\\infty & & {} & & +\\infty \\\\ \\hline {} & & - & 0 & + & \\end{array}', 'جدول إشارة signe'),
      T('\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}', '\\begin{pmatrix} {} & {} \\\\ {} & {} \\end{pmatrix}', 'مصفوفة'),
    ] },
  ];
  /* قوالب أسئلة جاهزة */
  const TPL = [
    { n: 'نهاية', q: 'احسب $\\displaystyle\\lim_{x\\to +\\infty} {}$ :', ex: 'نكتب العبارة على الشكل:\n$$ {} $$\nومنه: $\\displaystyle\\lim_{x\\to +\\infty} {} = {}$' },
    { n: 'مشتقة', q: 'لتكن $f$ الدالة المعرّفة على $\\R$ بـ: $f(x) = {}$. الدالة المشتقة $f\'$ هي:', ex: 'نستعمل قاعدة {}:\n$$ f\'(x) = {} $$' },
    { n: 'تكامل', q: 'قيمة التكامل $\\displaystyle\\int_{}^{} {}\\,\\mathrm{d}x$ هي:', ex: 'دالة أصلية لـ $x \\mapsto {}$ هي $F(x) = {}$، ومنه:\n$$ \\int_{}^{} {}\\,\\mathrm{d}x = \\Big[F(x)\\Big]_{}^{} = {} $$' },
    { n: 'متتالية', q: 'لتكن $(u_n)$ المتتالية المعرّفة بـ: $u_{0} = {}$ و $u_{n+1} = {}$. عندئذ:', ex: 'نحسب $u_{n+1} - u_{n} = {}$ ، ومنه {}.' },
    { n: 'احتمال', q: 'نسحب عشوائياً {} . احتمال الحادثة $A$: «{}» هو:', ex: 'عدد الحالات الممكنة: $\\binom{}{} = {}$، وعدد الحالات الملائمة: {}، ومنه:\n$$ P(A) = \\dfrac{}{} $$' },
    { n: 'عدد مركب', q: 'الشكل الأسي للعدد المركب $z = {} + {}\\mathrm{i}$ هو:', ex: 'الطويلة: $|z| = {}$ ، وعمدة له: $\\theta = {}$، ومنه:\n$$ z = {}\\,e^{\\mathrm{i}{}} $$' },
  ];
  const ALL = CATS.flatMap(c => c.items.map(it => ({ ...it, cat: c.name })));
  /* أوامر الإكمال التلقائي */
  const CMDS = (() => {
    const m = new Map();
    ALL.forEach(it => { const n = (it.s.match(/^\\[a-zA-Z]+/) || [])[0]; if (n && !m.has(n)) m.set(n, { n, s: it.s, l: it.l }); });
    [['\\frac', '\\frac{}{}', '\\frac{a}{b}'], ['\\infty', '\\infty', '\\infty'], ['\\to', '\\to ', '\\to'], ['\\leq', '\\le ', '\\le'], ['\\geq', '\\ge ', '\\ge'], ['\\mapsto', '\\mapsto ', '\\mapsto'],
      ['\\text', '\\text{}', '\\text{abc}'], ['\\mathrm', '\\mathrm{}', '\\mathrm{d}'], ['\\displaystyle', '\\displaystyle ', '\\displaystyle\\sum'], ['\\left', '\\left({}\\right)', '\\left(\\cdot\\right)'],
      ['\\quad', '\\quad ', 'a\\quad b'], ['\\int', '\\int_{}^{} ', '\\int'], ['\\sum', '\\sum_{}^{} ', '\\sum'], ['\\lim', '\\lim_{x\\to {}} ', '\\lim'], ['\\overline', '\\overline{}', '\\overline{z}'],
      ['\\mathbb', '\\mathbb{}', '\\mathbb{R}'], ['\\in', '\\in ', '\\in'], ['\\ne', '\\neq ', '\\neq'], ['\\exp', '\\exp ', '\\exp'], ['\\vec', '\\vec{}', '\\vec{u}']]
      .forEach(([n, s, l]) => { if (!m.has(n)) m.set(n, { n, s, l }); });
    return [...m.values()].sort((a, b) => a.n.localeCompare(b.n));
  })();
  const faces = new Map();
  const face = l => { if (!faces.has(l)) faces.set(l, K(l)); return faces.get(l); };

  function toolbox() {
    return `<div class="qe-tools" role="toolbar" aria-label="حقيبة أدوات LaTeX">
      <div class="qe-tabs">${CATS.map((c, i) => `<button type="button" class="${i ? '' : 'on'}" data-qe="cat" data-c="${c.id}"><i dir="ltr">${esc(c.ico)}</i>${esc(c.name)}</button>`).join('')}
        <button type="button" data-qe="cat" data-c="tpl"><i>✦</i>قوالب أسئلة</button>
        <label class="qe-search"><span aria-hidden="true">⌕</span><input type="search" id="qeFind" placeholder="ابحث: كسر، نهاية، شعاع، binom…" autocomplete="off"></label></div>
      <div class="qe-grid" id="qeGrid">${grid('base')}</div>
    </div>`;
  }
  const btn = it => `<button type="button" class="qe-sym" data-qe="ins" data-s="${esc(it.s)}" title="${esc(it.k)} — ${esc(it.s)}">${face(it.l)}</button>`;
  function grid(cat, q) {
    if (q) {
      const t = q.trim().toLowerCase(), hits = ALL.filter(it => (it.k + ' ' + it.s + ' ' + it.cat).toLowerCase().includes(t));
      return hits.length ? hits.slice(0, 40).map(btn).join('') : '<p class="small-muted">لا نتائج. جرّب كلمة أخرى أو اكتب \\ في الحقل للإكمال التلقائي.</p>';
    }
    if (cat === 'tpl') return TPL.map((t, i) => `<button type="button" class="qe-tpl" data-qe="tpl" data-i="${i}"><b>${esc(t.n)}</b><small>سؤال + هيكل الحل</small></button>`).join('');
    return (CATS.find(c => c.id === cat) || CATS[0]).items.map(btn).join('');
  }

  /* =================== 2) الكتابة الذكية =================== */
  const inMath = (v, p) => {
    let st = 0;
    for (let i = 0; i < p; i++) {
      if (v[i] === '\\') { i++; continue; }
      if (v[i] === '$') { if (v[i + 1] === '$' && i + 1 < p) { st = st === 2 ? 0 : (st === 0 ? 2 : st); i++; } else if (st !== 2) st = st === 1 ? 0 : 1; }
    }
    return st !== 0;
  };
  const put = (f, s, e, txt) => {
    f.focus(); f.setSelectionRange(s, e);
    let ok = false; try { ok = document.execCommand('insertText', false, txt); } catch { ok = false; }
    if (!ok || f.value.slice(s, s + txt.length) !== txt) { f.setRangeText(txt, s, e, 'end'); f.dispatchEvent(new Event('input', { bubbles: true })); }
  };
  function insert(f, snip, range) {
    const v = f.value, s = range ? range[0] : (f.selectionStart ?? v.length), e = range ? range[1] : (f.selectionEnd ?? s), sel = range ? '' : v.slice(s, e);
    let out = snip;
    const i = out.indexOf('{}');
    if (sel && i >= 0) out = out.slice(0, i + 1) + sel.replace(/^\$|\$$/g, '') + out.slice(i + 1);
    else if (sel) out = out + sel;
    const wrap = !inMath(v, s) && !/^\$/.test(snip) && f.id !== 'eSrc';
    if (wrap) out = '$' + out.trimEnd() + '$';
    const j = out.indexOf('{}', sel && i >= 0 ? i + sel.length : 0);
    const caret = j >= 0 ? j + 1 : (wrap ? out.length - 1 : out.length);
    put(f, s, e, out);
    f.setSelectionRange(s + caret, s + caret);
  }
  const wrapMath = (f, display) => {
    const v = f.value, s = f.selectionStart, e = f.selectionEnd, sel = v.slice(s, e);
    const a = display ? '\n$$ ' : '$', b = display ? ' $$\n' : '$';
    put(f, s, e, a + sel + b); const p = s + a.length + (sel ? sel.length + b.length : 0); f.setSelectionRange(p, p);
  };
  function tabJump(f, back) {
    const v = f.value, p = back ? f.selectionStart : f.selectionEnd;
    if (back) { const j = v.lastIndexOf('{}', p - 2); if (j >= 0 && !v.slice(j, p).includes('$')) { f.setSelectionRange(j + 1, j + 1); return true; } return false; }
    const nd = v.indexOf('$', p), j = v.indexOf('{}', p);
    if (j >= 0 && (nd < 0 || j < nd)) { f.setSelectionRange(j + 1, j + 1); return true; }
    if (inMath(v, p) && nd >= 0) { const k = v[nd + 1] === '$' ? nd + 2 : nd + 1; f.setSelectionRange(k, k); return true; }
    return false;
  }

  /* =================== 3) المدقّق =================== */
  const mapMath = (s, fn, inl) => String(s).split('$$').map((blk, j) => (j % 2 ? fn(blk, true) : blk.split('$').map((p, i) => (i % 2 ? fn(p, false) : (inl ? inl(p) : p))).join('$'))).join('$$');
  const RULES = [
    { id: 'ops', msg: 'رموز نصية بدل رموز LaTeX (<= ، >= ، != ، -> ، =>)', test: m => /<=>|=>|<=|>=|!=|->/.test(m), fix: m => m.replace(/<=>/g, '\\iff ').replace(/=>/g, '\\Rightarrow ').replace(/<=/g, '\\le ').replace(/>=/g, '\\ge ').replace(/!=/g, '\\neq ').replace(/->/g, '\\to ') },
    { id: 'star', msg: 'استعمل \\times بدل * للضرب', test: m => /[\w)]\s*\*\s*[\w(\\]/.test(m), fix: m => m.replace(/([\w)])\s*\*\s*(?=[\w(\\])/g, '$1 \\times ') },
    { id: 'dec', msg: 'الفاصلة العشرية في الجزائر «,» : اكتب 2{,}5 بدل 2.5', test: m => /\d\.\d/.test(m), fix: m => m.replace(/(\d)\.(\d)/g, '$1{,}$2') },
    { id: 'fn', msg: 'أسماء الدوال تُكتب بأمر: \\ln \\exp \\sin … (وإلا ظهرت مائلة كمتغيرات)', test: m => /(^|[^\\a-zA-Z])(ln|exp|sin|cos|tan|log|lim)(?![a-zA-Z])/.test(m), fix: m => m.replace(/(^|[^\\a-zA-Z])(ln|exp|sin|cos|tan|log|lim)(?![a-zA-Z])/g, '$1\\$2') },
    { id: 'oo', msg: 'اكتب \\infty بدل oo', test: m => /(^|[^a-z])oo(?![a-z])/.test(m), fix: m => m.replace(/(^|[^a-z])oo(?![a-z])/g, '$1\\infty') },
    { id: 'frac', msg: '\\dfrac أوضح من \\frac داخل السطر', inline: true, test: m => /\\frac/.test(m), fix: m => m.replace(/\\frac/g, '\\dfrac') },
    { id: 'big', msg: 'أضف \\displaystyle قبل \\lim أو \\int أو \\sum داخل السطر لتظهر الحدود بوضوح', inline: true, test: m => /\\(lim|int|sum|prod)(?![a-zA-Z])/.test(m) && !/\\displaystyle/.test(m), fix: m => m.replace(/\\(lim|int|sum|prod)(?![a-zA-Z])/, '\\displaystyle\\$1') },
    { id: 'ar', msg: 'حروف عربية داخل $…$ لا تُرسم جيداً: أخرج الكلمات العربية من الصيغة', test: m => /[\u0600-\u06FF]/.test(m) },
  ];
  const TEXT_RULES = [
    { id: 'raw', msg: 'يبدو أن هناك صيغة خارج $…$ (\\أمر أو ^ أو _)', test: t => /\\[a-zA-Z]+|[a-zA-Z0-9)]\^|_\{/.test(t) },
    { id: 'var', msg: 'متغيّر لاتيني خارج $…$: ضعه بين علامتي $ ليظهر مائلاً كما في الكتاب', test: t => /(^|[\s(،,:])[a-zA-Z](?=$|[\s)،,.:؟])/.test(t), fix: t => t.replace(/(^|[\s(،,:])([a-zA-Z])(?=$|[\s)،,.:؟])/g, '$1$$$2$$') },
  ];
  function lint(s) {
    const out = [], seen = new Set();
    if (!s) return out;
    mapMath(s, (m, disp) => { RULES.forEach(r => { if (!seen.has(r.id) && (!r.inline || !disp) && r.test(m)) { seen.add(r.id); out.push(r); } }); return m; },
      t => { TEXT_RULES.forEach(r => { if (!seen.has(r.id) && r.test(t)) { seen.add(r.id); out.push(r); } }); return t; });
    return out;
  }
  function fix(s, id) {
    const r = RULES.find(x => x.id === id);
    if (r && r.fix) return mapMath(s, (m, disp) => (r.inline && disp ? m : r.fix(m)));
    const t = TEXT_RULES.find(x => x.id === id);
    if (t && t.fix) return mapMath(s, m => m, t.fix);
    return s;
  }
  const fixAll = s => lint(s).filter(r => r.fix).reduce((acc, r) => fix(acc, r.id), s);

  /* =================== 4) مصدر LaTeX للسؤال كاملاً =================== */
  const FIELDS = ['eQ', 'eA', 'eD1', 'eT1', 'eD2', 'eT2', 'eD3', 'eT3', 'eEx'];
  const ind = s => (s.includes('\n') ? '\n' + s + '\n' : s);
  const toSource = v => [
    '% سؤال البيان — عدّل ثم عُد إلى «الحقول» أو احفظ مباشرة',
    `\\question{${ind(v.eQ)}}`, `\\correct{${v.eA}}`,
    ...[1, 2, 3].map(i => `\\wrong{${v['eD' + i]}}{${v['eT' + i]}}`),
    `\\solution{${ind(v.eEx)}}`].join('\n');
  function group(s, i) {
    if (s[i] !== '{') return null;
    let d = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === '\\') { j++; continue; }
      if (s[j] === '{') d++; else if (s[j] === '}' && --d === 0) return [s.slice(i + 1, j), j + 1];
    }
    throw new Error('قوس { غير مغلق بعد الموضع ' + i);
  }
  function fromSource(src) {
    const s = src.replace(/^%.*$/gm, ''), out = { wrong: [] };
    const re = /\\(question|correct|wrong|solution)\s*(?=\{)/g; let m;
    while ((m = re.exec(s))) {
      let p = re.lastIndex; const g1 = group(s, p); p = g1[1];
      let g2 = null; if (m[1] === 'wrong') { const q = s.slice(p).match(/^\s*/)[0].length; if (s[p + q] === '{') { g2 = group(s, p + q); p = g2[1]; } }
      re.lastIndex = p;
      const val = g1[0].replace(/^\n|\n$/g, '');
      if (m[1] === 'wrong') out.wrong.push([val.trim(), g2 ? g2[0].trim() : '']); else out[m[1]] = val.trim();
    }
    if (out.question == null) throw new Error('لم أجد \\question{…}');
    if (out.correct == null) throw new Error('لم أجد \\correct{…}');
    if (out.wrong.length !== 3) throw new Error(`يلزم 3 أوامر \\wrong{…}{…} (وجدت ${out.wrong.length})`);
    const v = { eQ: out.question, eA: out.correct, eEx: out.solution || '' };
    out.wrong.forEach(([t, tr], i) => { v['eD' + (i + 1)] = t; v['eT' + (i + 1)] = tr; });
    return v;
  }

  /* =================== 5) الحقول =================== */
  function fields(d, isBac) {
    const f = (id, label, val, area, rows, cls = '') => `<div class="qe-field ${cls}" data-fid="${id}">
      <label for="${id}">${label}</label>
      ${area ? `<textarea id="${id}" data-f rows="${rows}" spellcheck="false" dir="auto">${esc(val)}</textarea>` : `<input type="text" id="${id}" data-f value="${esc(val)}" spellcheck="false" autocomplete="off" dir="auto">`}
      <div class="qe-ac" hidden></div><div class="qe-mini" aria-live="polite"></div><div class="qe-lint"></div></div>`;
    return `<div id="qeFields" class="grid-form">
      ${f('eQ', 'نص السؤال <small>الصيغ بين $ … $ — <kbd>Ctrl</kbd>+<kbd>M</kbd></small>', d.q, true, 3, 'big')}
      <div class="opt-edit ok">${f('eA', '✔ الإجابة الصحيحة', d.o[0], false)}</div>
      ${[1, 2, 3].map(i => `<div class="opt-edit">${f('eD' + i, `✘ خيار خاطئ ${i}`, (d.o[i] || [])[0] || '', false)}${f('eT' + i, '🔬 الفخ الذي يكشفه <small>(ما الخطأ الذي يدلّ عليه هذا الاختيار؟)</small>', (d.o[i] || [])[1] || '', false, 0, 'trap')}</div>`).join('')}
      ${f('eEx', `🧮 الحل المفصّل ${isBac ? '<small>(مطلوب للبكالوريا)</small>' : '<small>(اختياري)</small>'} <small>سطر جديد = فقرة، و $$ … $$ صيغة في سطر مستقل</small>`, d.ex, true, 6, 'big')}
    </div>
    <div id="qeSrc" hidden>
      <div class="qe-field" data-fid="eSrc"><label for="eSrc">السؤال كاملاً بصيغة LaTeX <small>(<code dir="ltr">\\question \\correct \\wrong{خيار}{فخ} \\solution</code>)</small></label>
      <textarea id="eSrc" rows="18" spellcheck="false" dir="ltr"></textarea><div class="qe-ac" hidden></div><div class="qe-lint" id="eSrcErr"></div></div>
    </div>`;
  }

  /* =================== 6) المعاينة والجودة =================== */
  const Lt = ['أ', 'ب', 'ج', 'د'];
  function quality(v, isBac, others, id, errs) {
    const opts = [v.eA, v.eD1, v.eD2, v.eD3].map(x => x.trim()), wrong = opts.slice(1);
    const avg = wrong.reduce((a, x) => a + x.length, 0) / 3, traps = [1, 2, 3].filter(i => v['eT' + i].trim()).length;
    const norm = s => s.replace(/\s+/g, ' ').trim();
    const dup = v.eQ.trim() && others().find(q => q.id !== id && norm(q.q || '') === norm(v.eQ));
    const checks = [
      [v.eQ.trim().length >= 8, 'نص السؤال مكتوب'],
      [opts.every(Boolean) && new Set(opts).size === 4, 'أربعة خيارات مملوءة ومختلفة'],
      [!errs, 'كل الصيغ سليمة'],
      [traps === 3, `فخّ مشخِّص لكل خيار خاطئ (${traps}/3)`, 'الفخ هو ما يحوّل الخطأ إلى تشخيص في خطة المراجعة'],
      [v.eEx.trim().length >= 40, isBac ? 'حل مفصّل كافٍ' : 'حل مفصّل (موصى به)'],
      [!(opts[0].length > 12 && opts[0].length > avg * 1.7), 'الإجابة الصحيحة لا تفضح نفسها بطولها', 'التلاميذ يختارون الخيار الأطول عند الشك'],
      [!opts.some(o => /كل ما سبق|لا شيء مما سبق|جميع ما سبق/.test(o)), 'لا «كل ما سبق» (الخيارات تُخلط)'],
      [!dup, dup ? `سؤال مطابق موجود: ${dup.id}` : 'غير مكرّر في البنك'],
    ];
    const ok = checks.filter(c => c[0]).length, pct = ok / checks.length;
    return `<div class="qe-qual" style="--q:${pct.toFixed(2)}"><div class="qe-qhead"><b>جودة السؤال</b><span>${ok}/${checks.length}</span><i><span></span></i></div>
      <ul>${checks.map(([g, t, h]) => `<li class="${g ? 'ok' : 'no'}"${h ? ` title="${esc(h)}"` : ''}>${g ? '✓' : '○'} ${esc(t)}</li>`).join('')}</ul></div>`;
  }
  function renderPreview(el, v, st) {
    const opts = [{ t: v.eA, ok: true }, ...[1, 2, 3].map(i => ({ t: v['eD' + i], trap: v['eT' + i] }))];
    const order = st.order, picked = st.picked;
    el.innerHTML = `<p class="chip">👁 كما يراها التلميذ — ${picked == null ? 'اضغط خياراً لتجرّب' : '<button type="button" class="linkbtn" data-qe="retry">↺ أعد المحاولة</button>'}</p>
      <h2 class="qtext">${tex(v.eQ || '…')}</h2>
      <div class="opts">${order.map((k, pos) => { const o = opts[k], cls = picked == null ? '' : (o.ok ? 'good' : (picked === k ? 'wrong' : '')); return `<button type="button" class="opt ${cls}" data-qe="pick" data-k="${k}" ${picked != null ? 'disabled' : ''}><span class="lt">${Lt[pos]}</span><span class="ot">${tex(o.t || '…')}</span></button>`; }).join('')}</div>
      ${picked == null ? '' : `<div class="pv-fb ${opts[picked].ok ? 'ok' : 'no'}">${opts[picked].ok ? '✔ إجابة صحيحة' : `✘ إجابة خاطئة${opts[picked].trap ? `<p class="trap">🔬 ${tex(opts[picked].trap)}</p>` : '<p class="small-muted">(لا يوجد فخ مكتوب لهذا الخيار — التلميذ لن يعرف سبب خطئه)</p>'}`}</div>
        ${v.eEx ? `<details class="ex" open><summary>🧮 الحل المفصّل</summary><div>${tex(v.eEx)}</div></details>` : ''}`}`;
  }

  /* =================== 7) التركيب =================== */
  const KEYS = [['Ctrl + M', 'صيغة داخل السطر $…$ (حول التحديد)'], ['Ctrl + Shift + M', 'صيغة في سطر مستقل $$…$$'], ['\\ ثم حروف', 'إكمال تلقائي للأوامر (↑ ↓ ثم Enter أو Tab)'], ['Tab / Shift + Tab', 'الخانة الفارغة التالية {} / السابقة'], ['Ctrl + S', 'حفظ السؤال'], ['Ctrl + Enter', 'جرّب السؤال في المعاينة'], ['Esc', 'إغلاق القائمة']];
  function mount(o) {
    const root = o.root, isBac = o.isBac;
    let last = $('#eQ', root), mode = 'fields', ac = null, timer = 0;
    /* ترتيب عشوائي من البداية (كما يراه التلميذ)، بشرط ألا تكون الصحيحة في الموضع «أ» عند الفتح */
    const mix = cur => { let r; do { r = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } } while (r.join() === (cur || []).join()); return r; };
    const st = { order: (() => { let r; do { r = mix(); } while (r[0] === 0); return r; })(), picked: null, phone: LS.get('bayan.qe.phone') === '1' };
    const val = () => Object.fromEntries(FIELDS.map(id => [id, $('#' + id, root).value]));
    const setVal = v => FIELDS.forEach(id => { if (v[id] != null) $('#' + id, root).value = v[id]; });
    const initial = JSON.stringify(val());

    /* معاينة مصغّرة وتدقيق لكل حقل */
    const fieldUI = f => {
      const box = f.closest('.qe-field'); if (!box || f.id === 'eSrc') return;
      const v = f.value, errs = B.texErrors(v), mini = $('.qe-mini', box), lints = lint(v);
      box.classList.toggle('bad', errs.length > 0);
      mini.innerHTML = errs.length ? `<span class="qe-err">⚠ ${esc(errs[0])}</span>` : (/\$/.test(v) && !box.classList.contains('big') ? tex(v) : '');
      $('.qe-lint', box).innerHTML = lints.map(r => `<span class="qe-chip">💡 ${esc(r.msg)}${r.fix ? ` <button type="button" data-qe="fix" data-f="${f.id}" data-r="${r.id}">إصلاح</button>` : ''}</span>`).join('');
    };
    const refresh = () => {
      const v = val(), errs = FIELDS.some(id => B.texErrors(v[id]).length);
      renderPreview($('#pv', root), v, st);
      $('#qeQ', root).innerHTML = quality(v, isBac, o.others, o.id, errs);
      const fixable = FIELDS.reduce((n, id) => n + lint(v[id]).filter(r => r.fix).length, 0);
      $('#qeFixAll', root).hidden = !fixable; $('#qeFixAll', root).textContent = `✨ إصلاح تلقائي (${fixable})`;
      o.onChange && o.onChange();
      clearTimeout(timer); timer = setTimeout(saveDraft, 700);
    };
    const saveDraft = () => { const v = JSON.stringify(val()); if (v === initial) { LS.del(o.draftKey); $('#qeDraft', root).textContent = ''; return; } LS.set(o.draftKey, JSON.stringify({ t: Date.now(), v: JSON.parse(v) })); $('#qeDraft', root).textContent = '● مسودة محفوظة تلقائياً ' + new Date().toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' }); };

    /* استرجاع المسودة */
    try {
      const dr = JSON.parse(LS.get(o.draftKey) || 'null');
      if (dr && JSON.stringify(dr.v) !== initial) {
        $('#qeRestore', root).innerHTML = `<div class="note warn qe-restore">📝 لديك مسودة غير محفوظة لهذا السؤال (${new Date(dr.t).toLocaleString('ar-DZ', { dateStyle: 'short', timeStyle: 'short' })}). <button type="button" class="btn sm gold" data-qe="restore">استرجاعها</button> <button type="button" class="btn sm ghost" data-qe="dropDraft">تجاهلها</button></div>`;
        root._draft = dr.v;
      }
    } catch { /* */ }

    /* الإكمال التلقائي */
    const closeAC = () => { if (ac) { ac.box.hidden = true; ac = null; } };
    const openAC = f => {
      const v = f.value, p = f.selectionStart, m = v.slice(0, p).match(/\\([a-zA-Z]{1,24})$/);
      if (!m) return closeAC();
      const list = CMDS.filter(c => c.n.slice(1).toLowerCase().startsWith(m[1].toLowerCase())).slice(0, 8);
      const box = $('.qe-ac', f.closest('.qe-field'));
      if (!list.length) return closeAC();
      ac = { f, box, list, i: 0, from: p - m[0].length, to: p };
      drawAC();
    };
    const drawAC = () => { ac.box.hidden = false; ac.box.innerHTML = ac.list.map((c, i) => `<button type="button" class="${i === ac.i ? 'on' : ''}" data-qe="ac" data-i="${i}"><code dir="ltr">${esc(c.n)}</code><span>${face(c.l)}</span></button>`).join('') + '<small>↑ ↓ للاختيار • Enter أو Tab للإدراج • Esc للإغلاق</small>'; };
    const acceptAC = i => { const c = ac.list[i], f = ac.f, r = [ac.from, ac.to]; closeAC(); insert(f, c.s, r); };

    /* الأحداث */
    root.addEventListener('focusin', e => { if (e.target.matches('[data-f], #eSrc')) last = e.target; });
    root.addEventListener('input', e => {
      const f = e.target;
      if (f.id === 'qeFind') { $('#qeGrid', root).innerHTML = f.value.trim() ? grid(null, f.value) : grid(($('.qe-tabs .on', root) || {}).dataset?.c || 'base'); return; }
      if (f.id === 'eSrc') {
        try { setVal(fromSource(f.value)); $('#eSrcErr', root).innerHTML = ''; FIELDS.forEach(id => fieldUI($('#' + id, root))); } catch (err) { $('#eSrcErr', root).innerHTML = `<span class="qe-err">⚠ ${esc(err.message)}</span>`; }
        openAC(f); refresh(); return;
      }
      if (f.matches('[data-f]')) { fieldUI(f); openAC(f); refresh(); }
    });
    root.addEventListener('keydown', e => {
      const f = e.target, mod = e.ctrlKey || e.metaKey;
      if (ac && ac.f === f) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ac.i = (ac.i + (e.key === 'ArrowDown' ? 1 : -1) + ac.list.length) % ac.list.length; drawAC(); return; }
        if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); acceptAC(ac.i); return; }
        if (e.key === 'Escape') { e.preventDefault(); closeAC(); return; }
      }
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); const b = document.querySelector('[data-act=saveQ]'); if (b) b.click(); return; }
      if (mod && e.key === 'Enter') { e.preventDefault(); st.picked = 0; refresh(); return; }
      if (!f.matches('[data-f], #eSrc')) return;
      if (mod && e.key.toLowerCase() === 'm') { e.preventDefault(); wrapMath(f, e.shiftKey); return; }
      if (e.key === 'Tab' && tabJump(f, e.shiftKey)) e.preventDefault();
    });
    root.addEventListener('focusout', e => { if (ac && e.target === ac.f) setTimeout(() => { if (ac && document.activeElement !== ac.f) closeAC(); }, 150); });
    root.addEventListener('mousedown', e => { if (e.target.closest('[data-qe=ins], [data-qe=ac], [data-qe=tpl]')) e.preventDefault(); /* يبقى المؤشر في الحقل */ });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-qe]'); if (!b) return;
      const a = b.dataset.qe;
      if (a === 'ins') { const f = last || $('#eQ', root); insert(f, b.dataset.s); }
      else if (a === 'ac') acceptAC(+b.dataset.i);
      else if (a === 'cat') { $$('.qe-tabs [data-qe=cat]', root).forEach(x => x.classList.toggle('on', x === b)); $('#qeFind', root).value = ''; $('#qeGrid', root).innerHTML = grid(b.dataset.c); }
      else if (a === 'tpl') {
        const t = TPL[+b.dataset.i], q = $('#eQ', root), ex = $('#eEx', root);
        if (mode === 'src') return o.toast('القوالب تعمل في وضع «الحقول».', true);
        if (q.value.trim() && !confirm('سيُستبدل نص السؤال والحل بالقالب. متابعة؟')) return;
        q.value = t.q; ex.value = t.ex; [q, ex].forEach(fieldUI); q.focus(); const c = q.value.indexOf('{}') + 1; q.setSelectionRange(c, c); refresh();
      }
      else if (a === 'fix') { const f = $('#' + b.dataset.f, root); put(f, 0, f.value.length, fix(f.value, b.dataset.r)); fieldUI(f); refresh(); }
      else if (a === 'fixAll') { FIELDS.forEach(id => { const f = $('#' + id, root), nv = fixAll(f.value); if (nv !== f.value) { f.value = nv; fieldUI(f); } }); refresh(); o.toast('أُصلحت الملاحظات القابلة للإصلاح ✨'); }
      else if (a === 'pick') { st.picked = +b.dataset.k; refresh(); }
      else if (a === 'retry') { st.picked = null; refresh(); }
      else if (a === 'shuffle') { st.order = mix(st.order); st.picked = null; refresh(); }
      else if (a === 'device') { st.phone = !st.phone; LS.set('bayan.qe.phone', st.phone ? '1' : '0'); deviceUI(); }
      else if (a === 'dir') { root.classList.toggle('qe-ltr'); LS.set('bayan.qe.ltr', root.classList.contains('qe-ltr') ? '1' : '0'); }
      else if (a === 'help') { const h = $('#qeHelp', root); h.hidden = !h.hidden; }
      else if (a === 'mode') {
        const m = b.dataset.m; if (m === mode) return;
        if (m === 'src') { $('#eSrc', root).value = toSource(val()); last = $('#eSrc', root); }
        else { try { setVal(fromSource($('#eSrc', root).value)); } catch (err) { return o.toast('صحّح المصدر أولاً: ' + err.message, true); } }
        mode = m; $('#qeFields', root).hidden = m !== 'fields'; $('#qeSrc', root).hidden = m !== 'src';
        $$('[data-qe=mode]', root).forEach(x => x.classList.toggle('on', x.dataset.m === m));
        FIELDS.forEach(id => fieldUI($('#' + id, root))); refresh(); (m === 'src' ? $('#eSrc', root) : $('#eQ', root)).focus();
      }
      else if (a === 'restore') { setVal(root._draft); FIELDS.forEach(id => fieldUI($('#' + id, root))); $('#qeRestore', root).innerHTML = ''; refresh(); o.toast('استُرجعت المسودة.'); }
      else if (a === 'dropDraft') { LS.del(o.draftKey); $('#qeRestore', root).innerHTML = ''; }
    });
    const deviceUI = () => { $('#pvDev', root).classList.toggle('phone', st.phone); $('[data-qe=device]', root).textContent = st.phone ? '💻 حاسوب' : '📱 هاتف'; };
    $('#qeHelp', root).innerHTML = `<b>اختصارات لوحة المفاتيح</b><dl>${KEYS.map(([k, d]) => `<dt dir="ltr">${esc(k)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`;
    if (LS.get('bayan.qe.ltr') === '1') root.classList.add('qe-ltr');
    deviceUI(); FIELDS.forEach(id => fieldUI($('#' + id, root))); refresh();
    return { values: val, clearDraft: () => LS.del(o.draftKey) };
  }

  window.BayanQE = { toolbox, fields, mount, lint, fix, fixAll, toSource, fromSource, inMath, CATS, CMDS, grid, insert, wrapMath, tabJump };
})();
