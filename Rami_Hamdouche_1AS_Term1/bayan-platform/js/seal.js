/* =====================================================================
   الختم: مدخل خفي إلى بوابة الإدارة
   • 4 نقرات متتالية على الختم أسفل الصفحة (كل نقرة خلال 700ms من السابقة)
   • أو اختصار لوحة المفاتيح: Ctrl + Alt + B
   الإخفاء ليس هو الحماية: البوابة نفسها محمية بتسجيل الدخول والأدوار و Turnstile.
   لا تلميح بصري أثناء العدّ حتى لا يُكتشف بالتجريب.
   ===================================================================== */
(() => {
  const target = () => 'admin.html' + (['3as', '4am'].includes(window.BAYAN_LEVEL) ? '?level=' + window.BAYAN_LEVEL : '');
  const seal = document.createElement('div');
  seal.className = 'seal';
  seal.innerHTML = '<span class="seal-mark" aria-hidden="true"><svg class="mk" viewBox="8 18 84 72" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M50 64 C40 54 28 50 14 52 L14 30 C28 28 40 32 50 42"/><path d="M50 64 C60 54 72 50 86 52 L86 30 C72 28 60 32 50 42"/></g><circle class="dot" cx="50" cy="80" r="6.5"/></svg></span><span class="seal-txt">سلسلة البيان — الأستاذ رامي حمدوش</span>';
  document.body.appendChild(seal);
  const mark = seal.querySelector('.seal-mark');
  let n = 0, last = 0;
  mark.addEventListener('pointerdown', e => {
    const t = e.timeStamp || performance.now();
    n = t - last < 700 ? n + 1 : 1; last = t;
    if (n >= 4) { n = 0; location.href = target(); }
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.altKey && (e.key === 'b' || e.key === 'B' || e.code === 'KeyB')) { e.preventDefault(); location.href = target(); }
  });
})();
