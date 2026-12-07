/* =====================================================================
   منصة البيان — معاينة نصية لتمرين LaTeX في المتصفح (texview)
   ليست تصريفاً حقيقياً: تعرض النص والقوائم والجداول والصيغ (KaTeX) وتضع مكان كل شكل
   TikZ إطاراً «شكل». تُستعمل في محرّر التمارين في بوابة الإدارة، وفي المُركِّب للتمارين
   المعدَّلة أو الجديدة إلى أن يولّد البناء القادم صورتها الحقيقية.
   BayanTex.html(tex, { solution: false }) → HTML
   ===================================================================== */
(function () {
  'use strict';
  const MACROS = {
    '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}', '\\D': '\\mathbb{D}', '\\CC': '\\mathbb{C}',
    '\\vect': '\\overrightarrow{#1}', '\\e': '\\mathrm{e}', '\\ii': '\\mathrm{i}', '\\im': '\\mathrm{i}', '\\dd': '\\,\\mathrm{d}', '\\dx': '\\,\\mathrm{d}x',
    '\\abs': '\\left|#1\\right|', '\\repere': '\\left(O;\\vec{\\imath},\\vec{\\jmath}\\right)', '\\repereortho': '\\left(O;\\vec{u},\\vec{v}\\right)',
    '\\PGCD': '\\operatorname{PGCD}', '\\PPCM': '\\operatorname{PPCM}', '\\Cnp': '\\binom{#2}{#1}', '\\Anp': '\\mathrm{A}_{#2}^{#1}', '\\limx': '\\lim\\limits',
    '\\ltr': '#1', '\\LR': '#1', '\\wideparen': '\\overset{\\frown}{#1}',
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const km = (p, display) => (window.katex
    ? katex.renderToString(p, { throwOnError: false, displayMode: display, macros: { ...MACROS }, strict: 'ignore', trust: false })
    : `<code dir="ltr">${esc(p)}</code>`);
  const FIG = '<div class="tv-fig" dir="rtl">▦ شكل أو جدول تغيّرات (يظهر في PDF)</div>';
  const BLOCK_FIG = ['tikzpicture', 'axis', 'pspicture', 'shakl', 'bxfit', 'figltr'];

  function body(tex) {
    let s = String(tex || '');
    const math = [];
    const keep = (h) => { math.push(h); return `\u0000${math.length - 1}\u0000`; };
    s = s.replace(/(^|[^\\])%[^\n]*/g, '$1');                                  // التعليقات
    // الأشكال: كل بيئة رسم (مع ما بداخلها) تصبح إطاراً واحداً
    for (const e of BLOCK_FIG) {
      const re = new RegExp(`\\\\begin\\{${e}\\}[\\s\\S]*?\\\\end\\{${e}\\}`, 'g');
      s = s.replace(re, () => keep(FIG));
    }
    s = s.replace(/\\(tkzTab\w*|bxrepere|includegraphics|qrcode)(\[[^\]]*\])?(\{[^{}]*\})*/g, () => keep(FIG));
    s = s.replace(/\\tikz\b[^;]*;/g, () => keep('▦'));
    // الصيغ
    s = s.replace(/\\\[([\s\S]*?)\\\]/g, (m, p) => keep(km(p, true)))
      .replace(/\$\$([\s\S]*?)\$\$/g, (m, p) => keep(km(p, true)))
      .replace(/\\begin\{(align\*?|equation\*?|gather\*?)\}([\s\S]*?)\\end\{\1\}/g, (m, e, p) => keep(km(`\\begin{aligned}${p.replace(/&/g, '&')}\\end{aligned}`, true)))
      .replace(/\\\(([\s\S]*?)\\\)/g, (m, p) => keep(km(p, false)))
      .replace(/\$([^$]+)\$/g, (m, p) => keep(km(p, false)));
    // الجداول (tabular/array خارج الصيغ): صفوف \\ وخانات &
    s = s.replace(/\\begin\{(tabularx?|array)\}(\{[^{}]*\}){1,2}([\s\S]*?)\\end\{\1\}/g, (m, e, spec, inner) => {
      const rows = inner.replace(/\\(hline|toprule|midrule|bottomrule|cline\{[^}]*\})/g, '').split(/\\\\/).map((r) => r.trim()).filter(Boolean);
      return keep(`<table class="tv-tab">${rows.map((r) => `<tr>${r.split('&').map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</table>`);
    });
    s = esc(s);
    // القوائم والبيئات
    s = s.replace(/\\begin\{(questions|enumerate)\}(\[[^\]]*\])?/g, '<ol class="tv-q">').replace(/\\end\{(questions|enumerate)\}/g, '</ol>')
      .replace(/\\begin\{harfs\}(\[[^\]]*\])?/g, '<ol class="tv-h">').replace(/\\end\{harfs\}/g, '</ol>')
      .replace(/\\begin\{itemize\}(\[[^\]]*\])?/g, '<ul>').replace(/\\end\{itemize\}/g, '</ul>')
      .replace(/\\item(\[[^\]]*\])?\s*/g, '<li>')
      .replace(/\\begin\{center\}/g, '<div class="tv-c">').replace(/\\end\{center\}/g, '</div>')
      .replace(/\\begin\{minipage\}(\[[^\]]*\])?\{[^{}]*\}/g, '<div class="tv-mini">').replace(/\\end\{minipage\}/g, '</div>')
      .replace(/\\begin\{(\w+)\*?\}(\[[^\]]*\])?(\{[^{}]*\})?/g, '<div class="tv-env tv-$1">').replace(/\\end\{\w+\*?\}/g, '</div>');
    s = inline(s, true);
    s = s.replace(/\n\s*\n/g, '<br><br>').replace(/\\par\b\s*/g, '<br>');
    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => math[+i]);
  }
  /* أوامر النص داخل السطر (النص مُهرَّب مسبقاً عند escaped=true) */
  function inline(s, escaped) {
    if (!escaped) s = esc(s);
    for (let k = 0; k < 3; k++) {                                         // أوامر متداخلة
      s = s.replace(/\\textbf\{([^{}]*)\}/g, '<b>$1</b>').replace(/\{\\bfseries\s*([^{}]*)\}/g, '<b>$1</b>')
        .replace(/\\(emph|textit)\{([^{}]*)\}/g, '<i>$2</i>').replace(/\\underline\{([^{}]*)\}/g, '<u>$1</u>')
        .replace(/\\(?:textcolor|colorbox)\{[^{}]*\}\{([^{}]*)\}/g, '$1')
        .replace(/\\(tadhkir|fakh|limadha|tahaqquq|nasiha|maaloma|tariqaukhra|khatwa|radarnuqta|vstep)\{([^{}]*)\}/g, '<span class="tv-note">$2</span>')
        .replace(/\\(pts|nuqta)\{([^{}]*)\}/g, '<span class="tv-pts">[$2]</span>')
        .replace(/\\[a-zA-Z@]+\*?(\[[^\]]*\])?\{([^{}]*)\}/g, '$2');
    }
    return s.replace(/\\\\(\[[^\]]*\])?/g, '<br>').replace(/\\(quad|qquad|hfill|,|;|:|!|\s)/g, ' ')
      .replace(/\\(smallskip|medskip|bigskip|noindent|centering|newline|vfill|small|large|Large|footnotesize|scriptsize|normalsize|bfseries|leavevmode|setRTL|setLTR)\b/g, '')
      .replace(/\\(vspace|hspace)\*?\{[^{}]*\}/g, '').replace(/\\color\{[^{}]*\}/g, '').replace(/\\[a-zA-Z@]+\*?/g, '')
      .replace(/[{}]/g, '').replace(/~/g, ' ');
  }

  function html(tex, opt = {}) {
    const t = String(tex || '');
    const sols = [];
    const stmt = t.replace(/\\begin\{solution\}([\s\S]*?)\\end\{solution\}/g, (m, p) => { sols.push(p); return ''; });
    let out = `<div class="tv" dir="rtl">${body(stmt)}</div>`;
    if (opt.solution && sols.length) out += `<div class="tv tv-sol" dir="rtl"><b class="tv-solh">الحل</b>${sols.map(body).join('<hr>')}</div>`;
    return out;
  }
  window.BayanTex = { html, MACROS };
})();
