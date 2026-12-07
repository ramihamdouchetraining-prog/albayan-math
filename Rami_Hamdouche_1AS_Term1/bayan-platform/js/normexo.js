/* =====================================================================
   منصة البيان — مُوحِّد التمارين قبل تركيب الموضوع (normexo)
   تمارين البنك كتبها مؤلفون مختلفون: ترقيم يدوي «\par 2) \par أ) …»، أسطر بيانات «المصدر: …»،
   أشكال أعرض من العمود… وعند جمعها في موضوع واحد يظهر الاختلاف تشوّهاً. هذه الوحدة تعيد كتابة
   نص التمرين (دون الحلول) بصيغة موحّدة يفهمها الصنف bayan-exam.cls (الخيار murakkab):
     1) تحذف أسطر البيانات الداخلية (المصدر، الامتحان، النوع…) وتُبقيها تعليقاً.
     2) تحوّل الترقيم اليدوي 1) 2) … و أ) ب) جـ) … إلى قوائم حقيقية questions و harfs،
        وكل enumerate دون تسميات خاصة إلى questions (ترقيم واحد في كل الموضوع).
        إن لم يكن الترقيم متسلسلاً أو كان ملتبساً تُترك الفقرة كما هي (لا مخاطرة).
     3) تلفّ كل tikzpicture تبدأ سطراً في البيئة bxfit (لا يتجاوز الشكل عرض السطر أو العمود).
   + shortTitle: عنوان قصير للتمرين في الموضوع المركّب.
   تعمل في المتصفح (window.BayanNorm) وفي Node (require) لاختبار التصريف.
   ===================================================================== */
(function (root) {
  'use strict';
  const HARFS = ['أ', 'ب', 'ج', 'د', 'ه', 'و', 'ز', 'ح'];
  const H = '(أ|ب|جـ|ج|د|هـ|و|ز|ح)';
  const LABEL1 = /^\s*(?:\\textbf\{\s*(\d{1,2})\s*\)\s*\}|(\d{1,2})\s*\))\s*/;
  const LABEL2 = new RegExp(`^\\s*(?:\\\\textbf\\{\\s*${H}\\s*\\)\\s*\\}|${H}\\s*\\))\\s*`);
  const HEAD = /^\s*(\\textbf\{|\\underline\{|\{\\bfseries\s*)?\s*(الجزء|المسألة|الحالة)/;
  const META = /^[ \t]*\{\\small\\color\{\w+\}\\textbf\{[^{}]{1,20}:\}[^\n]*\}[ \t]*(\\par)?[ \t]*(\\smallskip|\\medskip)?[ \t]*\n?/gm;
  const META2 = /^[ \t]*\\textbf\{[^{}\n]*إعادة تنسيق للنص[^{}\n]*\}[ \t]*(\\par)?[ \t]*\n?/gm;
  const LISTS = ['enumerate', 'questions', 'itemize', 'harfs'];
  const harfIndex = (h) => HARFS.indexOf(h.replace('جـ', 'ج').replace('هـ', 'ه'));
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* ---------------------------------------------------------- مسح بنيوي */
  function matchBrace(s, i) {             // s[i] === '{' → موضع القوس المقابل
    let d = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '%') { const j = s.indexOf('\n', i); i = j < 0 ? s.length : j; continue; }
      if (c === '{') d++;
      else if (c === '}') { d--; if (d === 0) return i; }
      i++;
    }
    return -1;
  }
  function envEnd(s, i, name) {           // s.slice(i) يبدأ بـ \begin{name} → نهاية \end{name}
    const re = new RegExp(`\\\\(begin|end)\\{${esc(name)}\\}`, 'g'); re.lastIndex = i;
    let d = 0, m;
    while ((m = re.exec(s))) { d += m[1] === 'begin' ? 1 : -1; if (d === 0) return re.lastIndex; }
    return -1;
  }
  /* يقسم النص في المستوى الأعلى إلى وحدات {k:'env'|'txt', name, t, sep}
     الفواصل: \par، السطر الفارغ، والسطر الجديد إذا بدأ ما بعده بترقيم. sep = الفاصل الأصلي كما هو */
  function units(s) {
    const out = []; let buf = '', i = 0;
    const n = s.length;
    const flush = (sep) => {
      if (buf.trim()) out.push({ k: 'txt', t: buf, sep });
      else if (out.length) out[out.length - 1].sep += buf + sep;
      buf = '';
    };
    while (i < n) {
      const c = s[i];
      if (c === '\\') {
        const mb = /^\\begin\{([^}]+)\}/.exec(s.slice(i, i + 80));
        if (mb) {
          const e = envEnd(s, i, mb[1]); if (e < 0) return null;
          flush(''); out.push({ k: 'env', name: mb[1], t: s.slice(i, e), sep: '' }); i = e; continue;
        }
        const mp = /^\\par(?![a-zA-Z@])/.exec(s.slice(i, i + 6));
        if (mp) { flush('\\par '); i += 4; continue; }
        const mc = /^\\([a-zA-Z@]+\*?|[\s\S])/.exec(s.slice(i, i + 40));
        const tok = mc ? mc[0] : c; buf += tok; i += tok.length; continue;
      }
      if (c === '{') { const j = matchBrace(s, i); if (j < 0) return null; buf += s.slice(i, j + 1); i = j + 1; continue; }
      if (c === '%') {
        const j = s.indexOf('\n', i);
        if (j < 0) { buf += s.slice(i); i = n; continue; }
        buf += s.slice(i, j); i = j; continue;
      }
      if (c === '\n') {
        const rest = s.slice(i + 1, i + 120);
        if (/^[ \t]*\n/.test(rest)) { flush('\n\n'); i++; while (/[ \t\n]/.test(s[i] || '')) i++; continue; }
        if (LABEL1.test(rest) || LABEL2.test(rest)) { flush('\n'); i++; continue; }
      }
      buf += c; i++;
    }
    flush('');
    return out;
  }
  const clean = (t) => t.replace(/(\\quad|\\qquad|\\smallskip|\\medskip|\\\\|~|\s)+$/, '').trim();

  /* ---------------------------------------------------------- بناء القوائم */
  const item = (head) => ({ head, body: [], subs: [], subsStart: 0 });
  const bodyLines = (b, ind) => b.map((x) => (/^\\begin/.test(x) ? `${ind}${x}` : `${ind}\\par ${x}`));
  function emitHarfs(subs, start, ind) {
    const L = [`${ind}\\begin{harfs}${start ? `[start=${start + 1}]` : ''}`];
    subs.forEach((s) => { L.push(`${ind}  \\item ${s.head}`.trimEnd(), ...bodyLines(s.body, ind + '    ')); });
    L.push(`${ind}\\end{harfs}`);
    return L.join('\n');
  }
  function emitQuestions(items, start) {
    const L = [`\\begin{questions}${start && start !== 1 ? `[start=${start}]` : ''}`];
    items.forEach((it) => {
      L.push(`  \\item ${it.head}`.trimEnd(), ...bodyLines(it.body, '    '));
      if (it.subs.length) L.push(emitHarfs(it.subs, it.subsStart, '    '));
    });
    L.push('\\end{questions}');
    return L.join('\n');
  }

  class Ambiguous extends Error {}
  /* يحوّل الترقيم اليدوي في نص (المستوى الأعلى، أو محتوى \item حين allowL1=false). null = لا تغيير */
  function convertBlock(s, allowL1 = true) {
    const us = units(s);
    if (!us) return null;
    if (!us.some((u) => u.k === 'txt' && (LABEL2.test(u.t) || (allowL1 && LABEL1.test(u.t))))) return null;
    const out = [], items = [], l2top = [];
    const st = { n1: null, n2: null, s1: null, s2: null };
    const push = (t, sep) => out.push({ t, sep });
    const close = () => {
      if (items.length) { push(emitQuestions(items, st.s1), '\n'); items.length = 0; }
      if (l2top.length) { push(emitHarfs(l2top, st.s2, ''), '\n'); l2top.length = 0; }
      st.n1 = null; st.n2 = null;
    };
    const target = () => (items.length ? (items[items.length - 1].subs.length ? items[items.length - 1].subs.at(-1) : items[items.length - 1]) : (l2top.length ? l2top.at(-1) : null));
    for (const u of us) {
      if (u.k === 'env') {
        if (u.name === 'solution' || u.name.startsWith('@@')) { close(); push(u.t, u.sep); continue; }
        const t = LISTS.includes(u.name) ? convertLists(u.t) : u.t;
        const tg = target();
        if (tg) tg.body.push(t); else push(t, u.sep);
        continue;
      }
      const t = u.t;
      const m1 = allowL1 ? LABEL1.exec(t) : null, m2 = LABEL2.exec(t);
      if (m1) {
        const k = +(m1[1] || m1[2]);
        if (st.n1 === null) { if (l2top.length) close(); st.s1 = k; } else if (k !== st.n1 + 1) throw new Ambiguous();
        st.n1 = k; st.n2 = null;
        items.push(item(clean(t.slice(m1[0].length))));
        continue;
      }
      if (m2) {
        const k = harfIndex(m2[1] || m2[2]);
        if (k < 0) throw new Ambiguous();
        if (st.n2 !== null && k !== st.n2 + 1) throw new Ambiguous();
        if (st.n2 === null && k > 0 && !items.length && !l2top.length) throw new Ambiguous();
        if (st.n2 === null) { st.s2 = k; if (items.length) items.at(-1).subsStart = k; }
        st.n2 = k;
        (items.length ? items.at(-1).subs : l2top).push(item(clean(t.slice(m2[0].length))));
        continue;
      }
      const ct = clean(t);
      if (!ct) continue;
      if (HEAD.test(ct)) { close(); push(ct, u.sep || '\n'); continue; }
      const tg = target();
      if (tg) { if (!tg.head && !tg.body.length && !tg.subs.length) tg.head = ct; else tg.body.push(ct); }
      else push(t.replace(/^\s+|[ \t]+$/g, ''), u.sep);   // نُبقي سطر التعليق الأخير منتهياً بسطر جديد
    }
    close();
    return out.map((o) => o.t + (o.sep === '' && o !== out.at(-1) ? '' : (o.sep || '\n'))).join('').trimEnd();
  }

  /* داخل enumerate/questions/itemize: «أ) … ب) …» في كل \item تصبح harfs، و enumerate → questions */
  function convertLists(envTxt) {
    const m = /^(\\begin\{(\w+)\}(\[[^\]]*\])?)([\s\S]*)(\\end\{\2\})$/.exec(envTxt);
    if (!m) return envTxt;
    let [, open, name, opt, body, close] = m;
    const parts = []; let i = 0, last = 0;
    const n = body.length;
    while (i < n) {
      if (body.startsWith('\\begin{', i)) { const mb = /^\\begin\{([^}]+)\}/.exec(body.slice(i)); const e = envEnd(body, i, mb[1]); if (e < 0) return envTxt; i = e; continue; }
      if (body[i] === '{') { const j = matchBrace(body, i); if (j < 0) return envTxt; i = j + 1; continue; }
      if (body[i] === '%') { const j = body.indexOf('\n', i); i = j < 0 ? n : j; continue; }
      if (body.startsWith('\\item', i) && !/[a-zA-Z@]/.test(body[i + 5] || '')) { parts.push(body.slice(last, i)); last = i; i += 5; continue; }
      if (body[i] === '\\') { i += 2; continue; }
      i++;
    }
    parts.push(body.slice(last));
    const pre = parts[0], its = parts.slice(1);
    let changed = false;
    const fresh = its.map((it) => {
      const mi = /^\\item(\[[^\]]*\])?/.exec(it);
      const lab = it.slice(0, mi[0].length), content = it.slice(mi[0].length);
      const trail = /\s*$/.exec(content)[0];
      let c2 = null;
      try { c2 = convertBlock(content, false); } catch (e) { c2 = null; }
      if (c2 === null) {                                     // لا ترقيم يدوي: نوحّد القوائم المتداخلة (enumerate داخل سؤال)
        const us = units(content);
        if (!us || !us.some((u) => u.k === 'env' && LISTS.includes(u.name))) return it;
        const c3 = us.map((u) => (u.k === 'env' && LISTS.includes(u.name) ? convertLists(u.t) : u.t) + u.sep).join('');
        if (c3 === content) return it;
        changed = true;
        return lab + c3;
      }
      changed = true;
      return `${lab} ${c2.trim()}${trail || '\n'}`;
    });
    if (name === 'enumerate' && !opt) { open = '\\begin{questions}'; close = '\\end{questions}'; changed = true; }
    return changed ? open + pre + fresh.join('') + close : envTxt;
  }

  function fitFigures(s) {
    let out = '', i = 0;
    // شكل يبدأ سطره (قد يسبقه فقط \begin{LTR|center|figltr|shakl} أو \centering) — لا الأشكال داخل السطر
    const re = /^([ \t]*(?:(?:\\begin\{(?:LTR|center|figltr|shakl)\}|\\centering|\\hfill|\{%?)[ \t]*)*)\\begin\{tikzpicture\}(\[[^\]]*\])?/gm;
    let m;
    while ((m = re.exec(s))) {
      if (m.index < i) continue;
      if (m[2] && /baseline|overlay/.test(m[2])) continue;
      const st = m.index + m[1].length, e = envEnd(s, st, 'tikzpicture');
      if (e < 0) continue;
      out += s.slice(i, st) + `\\begin{bxfit}\n${s.slice(st, e)}\n\\end{bxfit}`;
      i = e; re.lastIndex = e;
    }
    return out + s.slice(i);
  }

  /* أحرف تحكّم في النص = شرطة مائلة أكلتها سلسلة Python أو JS غير خام: \alpha→BEL+«lpha»، \beta→BS+«eta»،
     \frac→FF+«rac»، \vec→VT+«ec». نُعيدها أوامر LaTeX، ونحذف أي حرف تحكّم آخر (يوقف XeLaTeX). */
  const CTRL = { '\x07': '\\a', '\x08': '\\b', '\x0c': '\\f', '\x0b': '\\v' };
  const fixEscapes = (s) => String(s || '').replace(/\r\n?/g, '\n').replace(/[\x07\x08\x0b\x0c]/g, (c) => CTRL[c]).replace(/[\x00-\x06\x0e-\x1f]/g, '');

  /* النص الموحّد + ملاحظات ما تغيّر. الحلول لا تُمسّ إلا بلفّ أشكالها. */
  function normalize(tex) {
    const notes = [], sols = [];
    const t0 = String(tex || ''), t1 = fixEscapes(t0);
    if (t1 !== t0) notes.push('escapes');
    let body = t1.replace(/\\begin\{solution\}[\s\S]*?\\end\{solution\}/g, (m) => { sols.push(m); return `\\begin{@@sol${sols.length - 1}}\\end{@@sol${sols.length - 1}}`; });
    const b0 = body;
    body = body.replace(META, (m) => `% ${m.trim().replace(/\n/g, ' ')}\n`).replace(META2, (m) => `% ${m.trim()}\n`);
    if (body !== b0) notes.push('meta');
    let conv = null;
    try { conv = convertBlock(body); } catch (e) { conv = null; }
    if (conv !== null && conv !== body) { body = conv; notes.push('numbering'); }
    else {
      const us = units(body);
      if (us && us.some((u) => u.k === 'env' && LISTS.includes(u.name) && convertLists(u.t) !== u.t)) {
        body = us.map((u) => (u.k === 'env' && LISTS.includes(u.name) ? convertLists(u.t) : u.t) + u.sep).join('');
        notes.push('lists');
      }
    }
    const fb = fitFigures(body);
    if (fb !== body) { body = fb; notes.push('fit'); }
    sols.forEach((sol, k) => { body = body.replace(`\\begin{@@sol${k}}\\end{@@sol${k}}`, () => fitFigures(sol)); });
    return { tex: body.replace(/\n{3,}/g, '\n\n').trim() + '\n', notes };
  }

  /* عنوان قصير: «مسألة تحليل شاملة: الدالة اللوغاريتمية الجذرية والمقارنة…» → «الدالة اللوغاريتمية الجذرية» */
  const SHORT_PREFIX = /^(مسألة|تمرين|دراسة)( تحليل| نموذجية)?( شاملة| كبرى| تطبيقية)?\s*:\s*|^(مستوى|المستوى)\s*\d+\s*:\s*/;
  const WEAK = new Set(['و', 'في', 'على', 'من', 'إلى', 'مع', 'عن', 'بين', 'ذات', 'لـ', 'ب', 'ثم', 'أو', 'حول']);
  function shortTitle(t, cap = 38) {
    t = fixEscapes(t).replace(/\s+/g, ' ').trim();
    if (!t) return '';
    // الصيغ $…$ كتلة واحدة لا تُقطع (ولا تُحتسب «:» أو «،» بداخلها فواصل)
    const math = [];
    // كل صيغة ← حرف من المنطقة الخاصة (لا رقم فيه ولا مسافة، فلا تقطعه الكلمات ولا قاعدة «مستوى 3:»)
    t = t.replace(/\$[^$]*\$/g, (m) => { math.push(m); return String.fromCharCode(0xE000 + math.length - 1); });
    const back = (s) => s.replace(/[-]/g, (c) => math[c.charCodeAt(0) - 0xE000] || '');
    const vis = (s) => back(s).replace(/\$[^$]*\$/g, (m) => 'x'.repeat(Math.min(m.length, 8)));  // طول تقريبي للعرض
    const r = shortCore(t, cap, vis);
    const out = back(r).trim();
    return (out.split('$').length - 1) % 2 ? out.replace(/\s*\$[^$]*$/, '').trim() : out;
  }
  function shortCore(t, cap, vis) {
    const len = (s) => vis(s).length;
    t = t.replace(SHORT_PREFIX, '').trim().replace(/^[^:،]{1,14}\d[^:،]{0,4}:\s*/, '');
    if (len(t) <= cap) return t;
    if (t.includes(':')) {
      t = t.split(':').slice(1).join(':').trim().replace(SHORT_PREFIX, '').replace(/^(دراسة شاملة ل|مسألة شاملة في |مسألة )/, '').trim();
      if (len(t) <= cap) return t;
    }
    t = t.split(/[،:؛]| — | - /)[0].trim();
    if (len(t) <= cap + 8) return t;
    let w = [];
    for (const x of t.split(' ')) { if (len([...w, x].join(' ')) > cap) break; w.push(x); }
    while (w.length && WEAK.has(w.at(-1))) w.pop();
    for (let k = w.length - 1; k >= 2; k--) if (w[k].startsWith('و') && w[k].length > 2) { w = w.slice(0, k); break; }
    return w.join(' ') || t.slice(0, cap);
  }

  const api = { normalize, shortTitle, fixEscapes, units, convertLists };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BayanNorm = api;
})(typeof window !== 'undefined' ? window : globalThis);
