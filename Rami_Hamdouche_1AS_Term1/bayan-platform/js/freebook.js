/* =====================================================================
   منصة البيان — كتاب البكالوريا المجاني
   • بطاقة كتاب ثلاثي الأبعاد: <div data-freebook="full|compact"></div>
   • تحميل بشريط تقدّم «يطبع» الصفحات، ثم ينفتح الكتاب ويحتفل
   • BayanBook.link(ص) يفتح الكتاب على صفحة معيّنة (خطة المراجعة)
   ===================================================================== */
(function () {
  'use strict';
  const BOOK = {
    url: 'books/albayan-bac-math.pdf',
    file: 'Albayan-Math-BAC-Rami-Hamdouche.pdf',
    title: 'البيان في رياضيات البكالوريا',
    pages: 602, units: 13, size: 5610084,
    cover: 'img/cover-bac.jpg',
    offset: 1, /* رقم صفحة PDF = الرقم المطبوع + 1 */
  };
  const KEY = 'bayan.book.got';
  const num = n => { const p = parseInt(n, 10); return Number.isFinite(p) && p > 0 ? p : null; };
  BOOK.page = n => (num(n) ? `${BOOK.url}#page=${num(n) + BOOK.offset}` : BOOK.url);
  BOOK.link = (n, label) => {
    const lbl = label || `ص ${n}`;
    return num(n) ? `<a class="pglink" href="${BOOK.page(n)}" target="_blank" rel="noopener" title="افتح الصفحة ${num(n)} من الكتاب المجاني">${lbl}<i aria-hidden="true">↗</i></a>` : lbl;
  };
  const mb = (BOOK.size / 1048576).toFixed(1);
  const got = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } };

  const book3d = cls => `
    <span class="book3d ${cls || ''}" data-tilt="book" aria-hidden="true">
      <span class="b3-back"></span>
      <span class="b3-pages"></span>
      <span class="b3-spine"><b>البيان</b></span>
      <span class="b3-leaves"><i></i><i></i><i></i></span>
      <span class="b3-cover"><img src="${BOOK.cover}" alt="" width="360" height="509" loading="lazy" decoding="async"><span class="b3-endpaper"><b>هدية</b><small>من الأستاذ رامي حمدوش</small></span></span>
    </span>`;

  const html = variant => {
    const full = variant !== 'compact';
    return `
    <section class="freebook ${full ? 'full' : 'compact'}${got() ? ' had' : ''}" id="${full ? 'book' : 'book-bac'}">
      <div class="fb-stage">
        ${book3d()}
        <span class="fb-ribbon">مجاني</span>
        <span class="fb-shadow"></span>
        <span class="fb-burst" aria-hidden="true"></span>
      </div>
      <div class="fb-body">
        <p class="fb-kick">🎁 هدية الأستاذ رامي لكل تلاميذ البكالوريا</p>
        <h2>${full ? `كتاب «${BOOK.title}» — كاملاً ومجاناً` : 'كتابك كاملاً… ومجاناً'}</h2>
        <p class="fb-txt">${full
          ? 'الدروس والأمثلة المحلولة، بنك التمارين، «اختبر فهمك» بمفاتيح معلّلة، ومواضيع تجريبية شاملة. وكل صفحة تذكرها خطة مراجعتك تُفتح بلمسة.'
          : 'كل صفحة في خطة مراجعتك رابطٌ يفتح الكتاب عليها مباشرة. حمّله مرة واحدة واحتفظ به في هاتفك.'}</p>
        ${full ? `<ul class="fb-facts"><li><b>${BOOK.pages}</b><small>صفحة</small></li><li><b>${BOOK.units}</b><small>وحدة + مواضيع تجريبية</small></li><li><b>${mb}</b><small>ميغابايت PDF</small></li></ul>` : ''}
        <div class="fb-actions">
          <a class="btn gold fb-dl" href="${BOOK.url}" download="${BOOK.file}" data-fb="dl">
            <span class="fb-ico" aria-hidden="true">⬇</span><span class="fb-lbl">${got() ? 'حمّله مجدداً' : 'حمّل الكتاب مجاناً'}</span><small class="fb-size">PDF • ${mb} MB</small>
            <span class="fb-prog" aria-hidden="true"><i></i></span>
          </a>
          <a class="btn" href="${BOOK.url}" target="_blank" rel="noopener" data-fb="read">📖 تصفّح دون تحميل</a>
          <button class="btn ghost" type="button" data-fb="share">↗ أرسله لصديق</button>
        </div>
        <p class="fb-note" role="status" aria-live="polite">${got() ? '✓ الكتاب عندك — روابط الصفحات في خطة مراجعتك تفتحه مباشرة.' : 'نسخة مجانية ليست للبيع • تعمل على الهاتف والحاسوب'}</p>
      </div>
    </section>`;
  };
  BOOK.html = html;

  /* تركيب البطاقات في أي مكان (حتى بعد إعادة رسم الواجهة) */
  const mount = root => (root.querySelectorAll ? root : document).querySelectorAll('[data-freebook]:empty').forEach(el => { el.innerHTML = html(el.dataset.freebook); });
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches('[data-freebook]:empty')) n.innerHTML = html(n.dataset.freebook); else mount(n); } })));
  const start = () => { mount(document); mo.observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  /* احتفال: رموز رياضية تتطاير من الكتاب */
  const GLYPHS = ['∫', 'Σ', 'π', '√', '∞', 'ƒ', 'Δ', 'lim', 'eˣ', 'ln', '∂', '20/20'];
  const burst = card => {
    const b = card.querySelector('.fb-burst'); if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    b.innerHTML = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2 + Math.random() * 0.3, r = 90 + Math.random() * 80;
      return `<i style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r - 40).toFixed(0)}px;--r:${(Math.random() * 80 - 40).toFixed(0)}deg;--t:${(0.9 + Math.random() * 0.6).toFixed(2)}s">${GLYPHS[i % GLYPHS.length]}</i>`;
    }).join('');
    setTimeout(() => { b.innerHTML = ''; }, 1800);
  };

  const saveBlob = blob => {
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = BOOK.file; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  };

  let busy = false;
  async function download(btn) {
    const card = btn.closest('.freebook'), lbl = btn.querySelector('.fb-lbl'), note = card.querySelector('.fb-note');
    const set = (p, txt) => { card.style.setProperty('--fbp', p.toFixed(3)); if (txt) lbl.textContent = txt; };
    busy = true; card.classList.remove('done'); card.classList.add('loading'); btn.setAttribute('aria-busy', 'true');
    set(0, 'نُجهّز كتابك…');
    try {
      const res = await fetch(BOOK.url, { cache: 'force-cache' });
      if (!res.ok || !res.body) throw new Error('http ' + res.status);
      const total = +res.headers.get('content-length') || BOOK.size, reader = res.body.getReader(), parts = [];
      let n = 0;
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        parts.push(value); n += value.length;
        const p = Math.min(1, n / total);
        set(p, `ص ${Math.max(1, Math.round(p * BOOK.pages))} من ${BOOK.pages}…`);
      }
      saveBlob(new Blob(parts, { type: 'application/pdf' }));
      set(1, '✓ الكتاب في جهازك');
      card.classList.remove('loading'); card.classList.add('done', 'had');
      note.textContent = '✓ تمّ! افتحه من «التنزيلات». وروابط الصفحات في خطة مراجعتك تفتحه مباشرة.';
      try { localStorage.setItem(KEY, new Date().toISOString().slice(0, 10)); } catch { /* */ }
      burst(card);
      setTimeout(() => { if (!busy) lbl.textContent = 'حمّله مجدداً'; }, 4000);
    } catch (e) {
      /* المتصفح لا يدعم التدفق أو الشبكة متقطعة: التحميل المباشر */
      card.classList.remove('loading'); set(0, 'حمّل الكتاب مجاناً');
      location.href = BOOK.url;
    } finally { busy = false; btn.removeAttribute('aria-busy'); }
  }

  async function share(btn) {
    const card = btn.closest('.freebook'), note = card.querySelector('.fb-note');
    const url = `${location.origin}/#book`;
    const data = { title: BOOK.title + ' — مجاناً', text: `كتاب «${BOOK.title}» للأستاذ رامي حمدوش مجاني بالكامل (${BOOK.pages} صفحة) مع منصة تشخيص حسب الشعبة:`, url };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(`${data.text} ${url}`);
      note.textContent = '✓ نُسخ الرابط — ألصقه في محادثة صديقك.';
    } catch { /* أُلغيت المشاركة */ }
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-fb]'); if (!t) return;
    if (t.dataset.fb === 'dl') {
      if (busy) { e.preventDefault(); return; }
      if (window.fetch && window.ReadableStream && 'download' in HTMLAnchorElement.prototype) { e.preventDefault(); download(t); }
    } else if (t.dataset.fb === 'share') { e.preventDefault(); share(t); }
  });

  window.BayanBook = BOOK;
})();
