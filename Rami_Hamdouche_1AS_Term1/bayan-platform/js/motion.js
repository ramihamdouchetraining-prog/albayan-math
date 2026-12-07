/* =====================================================================
   منصة البيان — الحركة
   • ظهور متتابع للعناصر عند التمرير (يعمل أيضاً بعد كل إعادة رسم)
   • عدّادات تصعد من الصفر، حلقات وأشرطة تمتلئ
   • ميل ثلاثي الأبعاد للبطاقات والكتب تحت المؤشر، مع لمعة
   • رموز رياضية تسبح في الواجهات، وموجة عند اللمس
   كل ذلك يتوقف تماماً مع «تقليل الحركة» في إعدادات الجهاز.
   ===================================================================== */
(function () {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  root.classList.add('mo');

  const REVEAL = '.panel, .card, .level, .how li, .urow, .freebook, h2.sec, h3.term, .hub-stats > div, .result .stats > div, .opt, details.rev, .rx > li, .skills > li, .board li, .kpi';
  const COUNT = '.hub-stats b, .countdown b, .ring b, .result .stats b, .fb-facts b, .mval';
  const TILT = '.level, .card, .freebook .book3d, .stream-card';
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- ظهور متتابع ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; io.unobserve(el);
    el.classList.add('in');
    el.querySelectorAll('[data-count]').forEach(count);
    if (el.matches('[data-count]')) count(el);
  }), { rootMargin: '0px 0px -5% 0px', threshold: 0.04 });

  /* ---------- العدّادات ---------- */
  const ease = t => 1 - Math.pow(1 - t, 3);
  function count(el) {
    if (el.dataset.counted) return; el.dataset.counted = 1;
    const target = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, suf = el.dataset.suf || '';
    const dur = Math.min(1400, 500 + Math.abs(target) * 4), t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = (target * ease(p)).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step); else el.textContent = el.dataset.final;
    };
    requestAnimationFrame(step);
  }
  const armCount = el => {
    if (el.dataset.count != null) return;
    const txt = el.textContent.trim(), m = txt.match(/^(\d+(?:\.\d+)?)(%?)$/);
    if (!m) return;
    el.dataset.final = txt; el.dataset.count = m[1]; el.dataset.suf = m[2];
    el.textContent = (0).toFixed((m[1].split('.')[1] || '').length) + m[2];
    io.observe(el);
  };

  /* ---------- رموز رياضية سابحة ---------- */
  const GL = ['∫', 'Σ', 'π', '√x', '∞', 'Δ', 'lim', 'eˣ', 'ln', 'ƒ′', '∂', 'φ', 'ℝ', 'dx', 'ⁿCₖ', 'θ'];
  const glyphs = host => {
    if (host.querySelector(':scope > .glyphs')) return;
    let seed = host.textContent.length + 7;
    const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const n = host.classList.contains('result') ? 9 : 7;
    const s = document.createElement('span'); s.className = 'glyphs'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--x:${(4 + r() * 88).toFixed(1)}%;--y:${(6 + r() * 80).toFixed(1)}%;--s:${(18 + r() * 26).toFixed(0)}px;--d:${(9 + r() * 9).toFixed(1)}s;--dl:${(-r() * 9).toFixed(1)}s;--rot:${(r() * 30 - 15).toFixed(0)}deg">${GL[(i * 5 + host.textContent.length) % GL.length]}</i>`).join('');
    host.prepend(s);
  };

  /* ---------- الميل ثلاثي الأبعاد ---------- */
  let tiltEl = null, raf = 0, lastEv = null;
  const applyTilt = () => {
    raf = 0; if (!tiltEl || !lastEv) return;
    const b = tiltEl.getBoundingClientRect(), x = (lastEv.clientX - b.left) / b.width, y = (lastEv.clientY - b.top) / b.height;
    const book = tiltEl.matches('.book3d'), max = book ? 16 : (tiltEl.matches('.level') ? 5 : 4);
    tiltEl.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    tiltEl.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    tiltEl.style.setProperty('--tx', ((0.5 - y) * max).toFixed(2) + 'deg');
    tiltEl.style.setProperty('--ty', ((x - 0.5) * max * (book ? 1.6 : 1)).toFixed(2) + 'deg');
  };
  const leave = el => { el.classList.remove('tilting'); ['--tx', '--ty', '--mx', '--my'].forEach(p => el.style.removeProperty(p)); };
  if (fine) {
    document.addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest(TILT);
      if (el !== tiltEl) { if (tiltEl) leave(tiltEl); tiltEl = el; if (el) el.classList.add('tilting'); }
      lastEv = e; if (tiltEl && !raf) raf = requestAnimationFrame(applyTilt);
    }, { passive: true });
    document.addEventListener('pointerleave', () => { if (tiltEl) leave(tiltEl); tiltEl = null; });
  }

  /* ---------- موجة اللمس ---------- */
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest('.btn, .opt, .card, .chiplink');
    if (!el || el.disabled) return;
    const b = el.getBoundingClientRect(), d = Math.max(b.width, b.height) * 2.2, s = document.createElement('span');
    s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - b.left - d / 2}px;top:${e.clientY - b.top - d / 2}px`;
    el.appendChild(s); setTimeout(() => s.remove(), 650);
  }, { passive: true });

  /* ---------- تجهيز أي جزء جديد من الصفحة ---------- */
  const prep = scope => {
    const q = sel => (scope.matches && scope.matches(sel) ? [scope] : []).concat([...scope.querySelectorAll(sel)]);
    q(REVEAL).forEach(el => {
      if (el.dataset.rv) return; el.dataset.rv = 1;
      const sibs = [...el.parentNode.children].filter(c => c.matches(REVEAL));
      el.style.setProperty('--i', Math.min(sibs.indexOf(el), 10));
      el.classList.add('rv'); io.observe(el);
    });
    q(COUNT).forEach(armCount);
    q('.hero, .result').forEach(glyphs);
    q(TILT).forEach(el => el.classList.add('tilt'));
  };
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && !n.classList.contains('rip') && !n.classList.contains('glyphs')) prep(n); })));
  const start = () => { prep(document.body); mo.observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
