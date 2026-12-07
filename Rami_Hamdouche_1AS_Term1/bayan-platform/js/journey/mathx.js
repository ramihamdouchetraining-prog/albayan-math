/* =====================================================================
   رحلة البيان — محلّل العبارات الرياضية التي يكتبها التلميذ
   BAYAN.mathx.parse(نص)        → شجرة (يرمي خطأ إن كانت العبارة ناقصة)
   BAYAN.mathx.ev(شجرة، x)      → قيمة عددية
   BAYAN.mathx.tex(شجرة)        → LaTeX للعرض
   BAYAN.mathx.same(أ، ب)        → تكافؤ عددي على عدة قيم لـ x
   BAYAN.mathx.form(شجرة، شكل)   → 'exp' (على الشكل e^…) | 'const' (بلا x)
   الصيغة: أرقام، x، e، pi، ln( sqrt( exp( ، + - * / ^ ( ) ، والضرب الضمني (2x، x e^(x)).
   يعمل في المتصفح وفي Node (للاختبارات).
   ===================================================================== */
(() => {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const B = root.BAYAN = root.BAYAN || {};
  const FN = { ln: Math.log, sqrt: Math.sqrt, exp: Math.exp };

  const tokenize = src => {
    const s = String(src).replace(/\s+/g, '').replace(/−/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/')
      .replace(/,/g, '.').replace(/π/g, 'pi').replace(/√/g, 'sqrt');
    const out = [];
    let i = 0, m;
    while (i < s.length) {
      const rest = s.slice(i);
      if ((m = /^(\d+(\.\d*)?|\.\d+)/.exec(rest))) { out.push({ t: 'n', v: parseFloat(m[0]), s: m[0].replace(/\.$/, '') }); i += m[0].length; continue; }
      if ((m = /^(ln|sqrt|exp)/.exec(rest))) { out.push({ t: 'f', v: m[0] }); i += m[0].length; continue; }
      if (rest.startsWith('pi')) { out.push({ t: 'c', v: 'pi' }); i += 2; continue; }
      const c = s[i++];
      if (c === 'e') out.push({ t: 'c', v: 'e' });
      else if (c === 'x') out.push({ t: 'x' });
      else if ('+-*/^()'.includes(c)) out.push({ t: c });
      else throw new Error('char');
    }
    return out;
  };

  const parse = src => {
    const tk = tokenize(src);
    if (!tk.length) throw new Error('empty');
    let p = 0;
    const eat = t => (tk[p] && tk[p].t === t ? tk[p++] : null);
    const starts = k => k && (k.t === 'n' || k.t === 'x' || k.t === 'c' || k.t === 'f' || k.t === '(');
    const group = () => { const e = expr(); eat(')'); return e; }; // القوس الناقص في الآخر يُغلق تلقائياً
    function primary() {
      const k = tk[p++];
      if (!k) throw new Error('incomplete');
      if (k.t === 'n') return { op: 'num', v: k.v, s: k.s };
      if (k.t === 'x') return { op: 'x' };
      if (k.t === 'c') return { op: 'c', v: k.v };
      if (k.t === 'f') return { op: 'fn', f: k.v, a: eat('(') ? group() : power() };
      if (k.t === '(') return { op: 'par', a: group() };
      throw new Error('unexpected');
    }
    function power() { const a = primary(); return eat('^') ? { op: '^', a, b: unary() } : a; }
    function unary() { if (eat('-')) return { op: 'neg', a: unary() }; if (eat('+')) return unary(); return power(); }
    function term() {
      let a = unary();
      for (;;) {
        if (eat('*')) a = { op: '*', a, b: unary() };
        else if (eat('/')) a = { op: '/', a, b: unary() };
        else if (starts(tk[p])) a = { op: '*', a, b: power(), imp: true };
        else return a;
      }
    }
    function expr() {
      let a = term();
      for (;;) {
        if (eat('+')) a = { op: '+', a, b: term() };
        else if (eat('-')) a = { op: '-', a, b: term() };
        else return a;
      }
    }
    const ast = expr();
    if (p < tk.length) throw new Error('trailing');
    return ast;
  };

  const ev = (n, x) => {
    switch (n.op) {
      case 'num': return n.v;
      case 'x': return x;
      case 'c': return n.v === 'e' ? Math.E : Math.PI;
      case 'par': return ev(n.a, x);
      case 'neg': return -ev(n.a, x);
      case '+': return ev(n.a, x) + ev(n.b, x);
      case '-': return ev(n.a, x) - ev(n.b, x);
      case '*': return ev(n.a, x) * ev(n.b, x);
      case '/': return ev(n.a, x) / ev(n.b, x);
      case '^': return Math.pow(ev(n.a, x), ev(n.b, x));
      case 'fn': return FN[n.f](ev(n.a, x));
      default: return NaN;
    }
  };

  const hasX = n => n.op === 'x' || ['a', 'b'].some(k => n[k] && hasX(n[k]));
  const strip = n => (n.op === 'par' ? n.a : n);

  const tex = n => {
    switch (n.op) {
      case 'num': return n.s.replace('.', '{,}');
      case 'x': return 'x';
      case 'c': return n.v === 'e' ? 'e' : '\\pi';
      case 'par': return '\\left(' + tex(n.a) + '\\right)';
      case 'neg': return '-' + tex(n.a);
      case '+': return tex(n.a) + '+' + tex(n.b);
      case '-': return tex(n.a) + '-' + tex(n.b);
      case '*': {
        const A = tex(n.a), Bb = tex(n.b);
        if (!n.imp) return A + '\\times ' + Bb;
        if (/[\d}]$/.test(A) && /^[\d{]/.test(Bb)) return A + '\\times ' + Bb;
        return A + (n.a.op === 'num' ? '' : '\\,') + Bb; // 2x و 3e^{x} بلا فراغ
      }
      case '/': return '\\dfrac{' + tex(strip(n.a)) + '}{' + tex(strip(n.b)) + '}';
      case '^': {
        const simple = ['num', 'x', 'c', 'par'].includes(n.a.op);
        return (simple ? tex(n.a) : '\\left(' + tex(n.a) + '\\right)') + '^{' + tex(strip(n.b)) + '}';
      }
      case 'fn': return n.f === 'sqrt' ? '\\sqrt{' + tex(strip(n.a)) + '}' : '\\' + n.f + '\\left(' + tex(strip(n.a)) + '\\right)';
      default: return '';
    }
  };

  /* نقاط الاختبار: غير صحيحة ومتباعدة حتى لا تتطابق عبارتان مختلفتان صدفةً */
  const SAMPLES = [-2.37, -1.13, -0.41, 0.29, 0.83, 1.37, 2.11, 3.07];
  const same = (a, b, tol = 1e-7) => {
    let n = 0;
    for (const x of SAMPLES) {
      const v = ev(b, x);
      if (!Number.isFinite(v)) continue; // الجواب المرجعي غير معرّف هنا
      const u = ev(a, x);
      if (!Number.isFinite(u) || Math.abs(u - v) > tol * (1 + Math.abs(v))) return false;
      n++;
    }
    return n >= 3;
  };

  const form = (n, kind) => {
    const t = strip(n);
    if (kind === 'exp') return (t.op === '^' && t.a.op === 'c' && t.a.v === 'e') || (t.op === 'fn' && t.f === 'exp');
    if (kind === 'const') return !hasX(n);
    if (kind === 'ln') return t.op === 'fn' && t.f === 'ln' && !hasX(t);
    if (kind === 'prod') return t.op === '*' || (t.op === 'neg' && strip(t.a).op === '*'); // عبارة محلّلة
    return true;
  };

  /* عرض مقروء لنص لم يكتمل بعد */
  const raw = s => String(s).replace(/sqrt\(/g, '√(').replace(/pi/g, 'π').replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−').replace(/\./g, ',');

  B.mathx = { tokenize, parse, ev, tex, same, form, hasX, raw };
  if (typeof module !== 'undefined' && module.exports) module.exports = B.mathx;
})();
