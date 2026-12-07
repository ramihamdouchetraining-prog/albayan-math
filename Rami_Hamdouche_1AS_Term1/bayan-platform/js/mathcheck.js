/* =====================================================================
   تدقيق حسابي مشترك: يحسب الصيغ العددية الخالصة ويكشف المساواة الخاطئة
   (يستعمله بنك الرابعة متوسط js/4am/content.js وتحدّي «اصطد الخطأ» js/khata-content.js).
   BAYAN.mathcheck = { evalTex, mathParts, falseEqualities }
   ===================================================================== */
(() => {
  'use strict';
  const fin = Number.isFinite;
  const M = {};
  /* =====================================================================
     تدقيق حسابي: يحسب الصيغ العددية الخالصة ويكشف المساواة الخاطئة
     ===================================================================== */
  M.evalTex = src => {
    const s = String(src).replace(/\{,\}/g, '.').replace(/\\(left|right|big|Big|displaystyle)(?![a-zA-Z])/g, '').replace(/\\[,;!]|~/g, '').replace(/−/g, '-')
      .replace(/\\[dt]frac/g, '\\frac').replace(/\\times(?![a-zA-Z])|\\cdot(?![a-zA-Z])/g, '*').replace(/\\div(?![a-zA-Z])/g, '/')
      .replace(/\\frac\s*(\d)\s*(\d)/g, '\\frac{$1}{$2}').replace(/\\frac\s*(\d)\s*\{/g, '\\frac{$1}{').replace(/(\\frac\s*\{[^{}]*\})\s*(\d)/g, '$1{$2}')
      .replace(/\\sqrt\s*(\d)/g, '\\sqrt{$1}').replace(/\^\s*(\d)/g, '^{$1}');
    const re = /\s*(\d+(?:\.\d+)?|\\frac|\\sqrt|\\pi(?![a-zA-Z])|[-+*/^(){}[\]])/y, T = [];
    let end = 0, m;
    while ((m = re.exec(s))) { T.push(m[1]); end = re.lastIndex; }
    if (!T.length || s.slice(end).trim()) return null;
    let i = 0;
    const fail = () => { throw new Error('x'); };
    const eat = t => { if (T[i++] !== t) fail(); };
    const group = (o, c) => { eat(o); const v = expr(); eat(c); return v; };
    const atom = () => {
      const t = T[i];
      if (/^\d/.test(t || '')) { i++; return Number(t); }
      if (t === '(') return group('(', ')');
      if (t === '{') return group('{', '}');
      if (t === '[') return group('[', ']');
      if (t === '\\pi') { i++; return Math.PI; }
      if (t === '\\frac') { i++; const a = group('{', '}'), b = group('{', '}'); return a / b; }
      if (t === '\\sqrt') { i++; const n = T[i] === '[' ? group('[', ']') : 2, v = group('{', '}'); return n === 2 ? Math.sqrt(v) : Math.pow(v, 1 / n); }
      return fail();
    };
    const power = () => { const v = atom(); if (T[i] !== '^') return v; i++; return Math.pow(v, group('{', '}')); };
    const factor = () => { if (T[i] === '-') { i++; return -factor(); } if (T[i] === '+') { i++; return factor(); } return power(); };
    const term = () => { let v = factor(); for (;;) { const t = T[i]; if (t === '*') { i++; v *= factor(); } else if (t === '/') { i++; v /= factor(); } else if (t === '(' || t === '\\sqrt' || t === '\\pi' || t === '\\frac') v *= power(); else return v; } };
    const expr = () => { let v = term(); for (;;) { if (T[i] === '+') { i++; v += term(); } else if (T[i] === '-') { i++; v -= term(); } else return v; } };
    try { const v = expr(); return i === T.length && fin(v) ? v : null; } catch { return null; }
  };
  const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  const mathParts = text => String(text == null ? '' : text).split('$$').flatMap((blk, j) => (j % 2 ? [blk] : blk.split('$').filter((_, i) => i % 2)));
  /* المساواة العددية الخاطئة داخل الصيغ: [«2 + 2 = 5», …] */
  M.falseEqualities = text => {
    const out = [];
    mathParts(text).forEach(m => m.replace(/\{,\}/g, '\u0001').split(/\\iff|\\implies|\\Rightarrow|\\Longrightarrow|\\q?quad|\\\\|(?<!\\);|(?<!\\),(?![^{]*\})|\n/).forEach(cl => {
      if (/\\text|\\%|\\approx|\\simeq|\\neq?(?![a-zA-Z])|\\equiv|\\pm|\\leq?(?![a-zA-Z])|\\geq?(?![a-zA-Z])|<|>|\\circ/.test(cl)) return;
      const p = cl.replace(/\u0001/g, '{,}').split('='), v = p.map(x => (x.trim() ? M.evalTex(x) : null));
      for (let i = 1; i < p.length; i++) if (v[i - 1] != null && v[i] != null && !same(v[i - 1], v[i])) { out.push(`${p[i - 1].trim()} = ${p[i].trim()}`); break; }
    }));
    return out;
  };
  M.mathParts = mathParts;
  (typeof window !== 'undefined' ? (window.BAYAN = window.BAYAN || {}) : (globalThis.BAYAN = globalThis.BAYAN || {})).mathcheck = M;
})();
