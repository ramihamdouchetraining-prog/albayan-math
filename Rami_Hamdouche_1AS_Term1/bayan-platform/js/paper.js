/* =====================================================================
   منصة البيان — بناء ورقة «الباك الأبيض الوطني» بطريقة حتمية
   نفس البذرة + نفس الوحدات + نفس البنك ⟸ نفس الأسئلة لكل تلاميذ الشعبة.
   ترتيب الأسئلة والخيارات يختلف من جهاز لآخر (يصعّب تبادل الإجابات).
   كل خيار يحمل رقمه الأصلي k (0 = الإجابة الصحيحة) ⟸ التصحيح في الخادم.
   ===================================================================== */
window.BayanPaper = (() => {
  'use strict';
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const unitOfSkill = s => 'u' + String(s).slice(1).split('.')[0];
  const W = d => [1, 1, 1.5, 2][d || 1];

  /* مجموعة الأسئلة (حتمية): توزيع على الوحدات حسب أوزانها، مهارات متنوعة */
  function pick(B, units, st, n, seed) {
    const book = B.book, unit = u => book.units[u] || { w: 1, st: [] }, skill = k => book.skills[k] || {};
    const qStreams = q => q.st || skill(q.skill).st || unit(unitOfSkill(q.skill)).st || [];
    const pool = B.activeBank().filter(q => units.includes(unitOfSkill(q.skill)) && (!st || qStreams(q).includes(st)))
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));          // ترتيب ثابت مهما كان ترتيب التحميل
    const r = rng(seed), by = {};
    pool.forEach(q => { const u = unitOfSkill(q.skill); (by[u] = by[u] || []).push(q); });
    const us = units.filter(u => by[u] && by[u].length); if (!us.length) return [];
    const tw = us.reduce((a, u) => a + (unit(u).w || 1), 0);
    const alloc = us.map(u => ({ u, k: n * (unit(u).w || 1) / tw }));
    alloc.forEach(a => { a.n = Math.min(by[a.u].length, Math.floor(a.k)); a.f = a.k - Math.floor(a.k); });
    let left = n - alloc.reduce((a, x) => a + x.n, 0);
    for (const a of alloc.slice().sort((x, y) => y.f - x.f || (x.u < y.u ? -1 : 1))) { if (left <= 0) break; if (a.n < by[a.u].length) { a.n++; left--; } }
    while (left > 0 && alloc.some(a => a.n < by[a.u].length)) { const a = alloc.find(x => x.n < by[x.u].length); a.n++; left--; }
    const out = [];
    alloc.forEach(a => {
      const qs = shuffle(by[a.u], r), seen = new Set(), sel = [];
      qs.forEach(q => { if (sel.length < a.n && !seen.has(q.skill)) { seen.add(q.skill); sel.push(q); } });
      qs.forEach(q => { if (sel.length < a.n && !sel.includes(q)) sel.push(q); });
      out.push(...sel);
    });
    /* الترتيب المرجعي: حسب الوحدة ثم الصعوبة (من السهل إلى الصعب) */
    return out.slice(0, n).sort((a, b) => (+unitOfSkill(a.skill).slice(1)) - (+unitOfSkill(b.skill).slice(1)) || (a.d || 1) - (b.d || 1) || (a.id < b.id ? -1 : 1));
  }

  /* نسخة السؤال للعرض: خيارات مخلوطة، كل خيار يحمل k الأصلي */
  const inst = (q, s) => {
    const opts = [{ t: q.o[0], k: 0 }, ...q.o.slice(1).map((x, i) => ({ t: x[0], trap: x[1], k: i + 1 }))];
    return { id: q.id, skill: q.skill, d: q.d || 1, q: q.q, ex: q.ex, opts: shuffle(opts, rng(s)) };
  };

  /* الورقة الشخصية: نفس الأسئلة، ترتيب وخيارات خاصة بالجهاز (personal=false ⟸ ترتيب مرجعي) */
  function build(B, { seed, units, n, stream, device, personal = true }) {
    const qs = pick(B, units, stream, n, seed >>> 0);
    const order = personal && device ? shuffle(qs, rng(hash(device + ':' + seed))) : qs;
    const items = order.map(q => inst(q, personal && device ? hash(q.id + ':' + seed + ':' + device) : hash(q.id + ':' + seed)));
    /* موضع الإجابة الصحيحة موزَّع بالتساوي على أ/ب/ج/د داخل الورقة */
    const pos = shuffle(items.map((_, i) => i % 4), rng(hash('pos:' + seed + ':' + (personal && device ? device : ''))));
    items.forEach((it, i) => { const a = it.opts.findIndex(o => o.k === 0), p = pos[i]; if (a !== p && p < it.opts.length) [it.opts[a], it.opts[p]] = [it.opts[p], it.opts[a]]; });
    return items;
  }

  /* نفس قاعدة الخادم (event_submit) — للتدريب وللوضع المحلي */
  function grade(ans) {
    let sw = 0, so = 0, ok = 0;
    ans.forEach(a => { const w = W(a.d); sw += w; if (a.k === 0) { so += w; ok++; } });
    return { score20: sw ? Math.round(40 * so / sw) / 2 : 0, correct: ok, n: ans.length };
  }

  return { build, pick, grade, hash, rng, shuffle, unitOfSkill };
})();
