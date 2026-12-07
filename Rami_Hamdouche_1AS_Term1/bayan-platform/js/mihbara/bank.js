/* محبرة البيان — بنك البيان داخل المحرّر: يحوّل تمرين المكتبة (LaTeX بصنف البيان) إلى كتل المحبرة.
   - التمرين البسيط (نص، أسئلة، فروع، صيغ) يصير كتلاً قابلة للتعديل، ونقاط \nuqta تصير نقاط الأسئلة.
   - التمرين الذي فيه شكل TikZ أو جدول أو بيئة لا نعرفها يبقى LaTeX كما هو (كتلة x) مع صورته الجاهزة:
     لا نخاطر بتشويه تمرين مُراجَع.
   - الحل يبقى LaTeX خاماً داخل كتلة حل (s مع raw) فيخرج كما كُتب في مفتاح الأستاذ.
   يعمل في المتصفح (window.MihbaraBank) وفي Node. */
(function (root) {
  'use strict';
  const norm = () => (typeof module !== 'undefined' && module.exports ? require('../normexo.js') : root.BayanNorm);

  /* أوامر LaTeX خطرة لا تمرّ في أي كتلة خام */
  const DANGER = /\\(input|include|write|openout|openin|read|immediate|catcode|csname|usepackage|special|newwrite|newread|ShellEscape|directlua|outputstream)(?![a-zA-Z])/g;
  const safeRaw = (s) => String(s || '').replace(DANGER, '').slice(0, 20000);

  const RAW_ENVS = /\\begin\{(tikzpicture|axis|tabular|tabularx|shakl|minipage|figltr|scope|LTR|center|bxfit|cases|quote|fakh|masyada|array)\}|\\(tkz[A-Za-z]+|includegraphics|draw|node|addplot|cellcolor|hline)(?![a-zA-Z])/;

  function brace(s, i) { let d = 0; for (; i < s.length; i++) { const c = s[i]; if (c === '\\') { i++; continue; } if (c === '{') d++; else if (c === '}' && --d === 0) return i; } return -1; }

  /* نص خارج الصيغ: نحذف أوامر التنسيق ونُبقي محتواها. يعيد null إن بقي أمر لا نعرفه */
  const KEEP = ['textbf', 'textit', 'emph', 'underline', 'text', 'LR', 'RL', 'textenglish', 'khatwa', 'mbox', 'textcolor'];
  const DROP = /\\(par|smallskip|medskip|bigskip|noindent|hfill|leavevmode|small|footnotesize|scriptsize|tiny|normalsize|large|Large|bfseries|itshape|centering|newline|vspace\*?\{[^}]*\}|hspace\*?\{[^}]*\}|color\{\w+\})(?![a-zA-Z])/g;
  function cleanText(s) {
    let t = s.replace(/(^|[^\\])%[^\n]*/g, '$1');
    // الصيغ تُحفظ جانباً
    const maths = [];
    t = t.replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$|\\\(([\s\S]*?)\\\)|\$([^$]*?)\$/g, (m, a, b, c, d) => {
      maths.push(a != null || b != null ? '$$' + (a != null ? a : b).trim() + '$$' : '$' + (c != null ? c : d) + '$');
      return '\u0000' + (maths.length - 1) + '\u0000';
    });
    for (let guard = 0; guard < 200; guard++) {
      const m = /\\([a-zA-Z]+)\s*(\[[^\]]*\])?\{/.exec(t);
      if (!m || !KEEP.includes(m[1])) break;
      const open = m.index + m[0].length - 1, close = brace(t, open);
      if (close < 0) return null;
      let inner = t.slice(open + 1, close);
      if (m[1] === 'textcolor') { const c2 = brace(t, close + 1); if (t[close + 1] !== '{' || c2 < 0) return null; inner = t.slice(close + 2, c2); t = t.slice(0, m.index) + inner + t.slice(c2 + 1); continue; }
      t = t.slice(0, m.index) + inner + t.slice(close + 1);
    }
    t = t.replace(DROP, ' ').replace(/\\\\(\[[^\]]*\])?/g, '\n').replace(/\\(q?quad|,|;|!| )/g, ' ').replace(/~/g, ' ')
      .replace(/\\([%&#_{}$])/g, '$1').replace(/[{}]/g, '');
    if (/\\[a-zA-Z@]/.test(t)) return null;
    t = t.replace(/\u0000(\d+)\u0000/g, (m, k) => maths[+k]);
    return t.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim();
  }

  /* يفصل الحل عن نص التمرين */
  function split(tex) {
    const i = tex.indexOf('\\begin{solution}');
    if (i < 0) return { body: tex, sol: '' };
    const j = tex.lastIndexOf('\\end{solution}');
    return { body: tex.slice(0, i), sol: tex.slice(i + 16, j > i ? j : undefined).trim() };
  }

  /* نقاط \nuqta{1.5} أو \pts{1.5} في نهاية البند */
  function takePts(s) {
    let pts = 0, found = false;
    const t = s.replace(/\\(nuqta|pts|radarnuqta)\{\s*([\d.,]+)\s*\}/g, (m, c, n) => { pts += parseFloat(n.replace(',', '.')) || 0; found = true; return ''; });
    return { text: t, pts: found ? String(Math.round(pts * 100) / 100) : '' };
  }

  /* يقسم محتوى قائمة إلى بنودها (في المستوى الأعلى فقط) */
  function items(s) {
    const out = []; let depth = 0, cur = null, i = 0;
    const re = /\\begin\{(questions|enumerate|harfs|itemize)\}(\[[^\]]*\])?|\\end\{(questions|enumerate|harfs|itemize)\}|\\item(?![a-zA-Z])(\[[^\]]*\])?/g;
    let m;
    while ((m = re.exec(s))) {
      if (m[1]) depth++;
      else if (m[3]) depth--;
      else if (depth === 0) { if (cur != null) out.push(s.slice(cur, m.index)); cur = m.index + m[0].length; }
      i = re.lastIndex;
    }
    if (cur != null) out.push(s.slice(cur));
    return { pre: cur == null ? s : s.slice(0, s.search(/\\item(?![a-zA-Z])/)), items: out, i };
  }

  /* نص فيه قائمة: [ما قبلها، اسم القائمة، محتواها، ما بعدها] */
  function firstList(s) {
    const m = /\\begin\{(questions|enumerate|harfs|itemize)\}(\[[^\]]*\])?/.exec(s);
    if (!m) return null;
    let depth = 0; const re = /\\(begin|end)\{(questions|enumerate|harfs|itemize)\}/g; re.lastIndex = m.index;
    let e;
    while ((e = re.exec(s))) { depth += e[1] === 'begin' ? 1 : -1; if (!depth) return [s.slice(0, m.index), m[1], s.slice(m.index + m[0].length, e.index), s.slice(e.index + e[0].length)]; }
    return null;
  }

  /* يحوّل نص التمرين (دون الحل) إلى كتل؛ null إن تعذّر دون خسارة */
  function toBlocks(body) {
    const blocks = [];
    const para = (s) => {
      if (!s.trim()) return true;
      const t = cleanText(s);
      if (t == null) return false;
      if (t) blocks.push({ t: 'p', text: t });
      return true;
    };
    const list = (content, level, bullet) => {
      for (const raw of items(content).items) {
        const inner = firstList(raw);
        const head = inner ? inner[0] : raw;
        const { text, pts } = takePts(head);
        const t = cleanText(text);
        if (t == null) return false;
        if (bullet) blocks.push({ t: 'p', text: '– ' + t });
        else blocks.push(Object.assign({ t: level === 1 ? 'q' : 'h', text: t }, pts ? { pts } : {}));
        if (inner) {
          if (level >= 2 && inner[1] !== 'itemize') return false;   // لا عمق ثالث في الصنف
          if (!list(inner[2], level + 1, inner[1] === 'itemize')) return false;
          const tail = takePts(inner[3]);
          if (tail.pts && blocks.length) { const last = [...blocks].reverse().find((b) => b.t === 'q' || b.t === 'h'); if (last) last.pts = tail.pts; }
          const after = cleanText(tail.text);
          if (after == null) return false;
          if (after) blocks.push({ t: 'p', text: after });
        }
      }
      return true;
    };
    let rest = body;
    for (let guard = 0; guard < 30; guard++) {
      const L = firstList(rest);
      if (!L) { if (!para(rest)) return null; break; }
      if (!para(L[0])) return null;
      if (!list(L[2], L[1] === 'harfs' ? 2 : 1, L[1] === 'itemize')) return null;
      rest = L[3];
    }
    return blocks.length ? blocks : null;
  }

  /* التمرين كاملاً → { blocks, raw } */
  function convert(ex) {
    const tex = String(ex.tex || '');
    const { body, sol } = split(tex);
    let nb = body;
    try { nb = norm().normalize(body).tex; } catch (e) { nb = body; }
    const solBlocks = sol ? [{ t: 's', text: safeRaw(sol), raw: true }] : [];
    const editable = !RAW_ENVS.test(nb) && toBlocks(nb);
    if (editable) return { raw: false, blocks: [...editable, ...solBlocks] };
    return { raw: true, blocks: [{ t: 'x', text: safeRaw(nb.trim()), img: /^x\/[0-9a-f]{6,40}\.jpg$/.test(ex.img || '') ? ex.img : '' }, ...solBlocks] };
  }

  /* البحث: كلمات بالعنوان أو المحور أو النص، مع مرشّح المستوى والمحور */
  function search(data, { level, chapter, q, limit }) {
    const words = String(q || '').trim().split(/\s+/).filter(Boolean);
    const out = [];
    for (const e of data.exercises) {
      const d = data.docs[e.doc] || {};
      if (level && d.level !== level) continue;
      if (chapter && !(e.chapters || []).includes(chapter)) continue;
      if (words.length) { const hay = (e.title + ' ' + (e.chapters || []).join(' ') + ' ' + (e.tags || []).join(' ') + ' ' + e.tex).toLowerCase(); if (!words.every((w) => hay.includes(w.toLowerCase()))) continue; }
      out.push(e);
      if (out.length >= (limit || 60)) break;
    }
    return out;
  }
  function chapters(data, level) {
    const c = new Map();
    for (const e of data.exercises) { const d = data.docs[e.doc] || {}; if (level && d.level !== level) continue; for (const x of e.chapters || []) c.set(x, (c.get(x) || 0) + 1); }
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }

  /* عنوان قصير نظيف لرأس التمرين: لا أوامر ولا صيغ */
  function title(e) {
    let t = String(e.title || '').replace(/\$[^$]*\$/g, '').replace(/\\[a-zA-Z]+\*?/g, '').replace(/[{}\\$%#&_^~]/g, '').replace(/\s+/g, ' ').trim();
    try { t = norm().shortTitle(t, 40) || t; } catch (err) { /* نبقي العنوان كما هو */ }
    return t.slice(0, 60);
  }

  const api = { title, convert, toBlocks, cleanText, search, chapters, safeRaw, split };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MihbaraBank = api;
})(typeof window !== 'undefined' ? window : globalThis);
