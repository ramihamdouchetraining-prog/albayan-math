/* الوضع الفاتح/الداكن: يُحمَّل في <head> لتفادي الوميض. أزرار [data-theme-toggle] تبدّل الوضع. */
(() => {
  const K = 'bayan.theme', root = document.documentElement;
  let t = null; try { t = localStorage.getItem(K); } catch { /* */ }
  if (t === 'dark' || t === 'light') root.setAttribute('data-theme', t);
  const isDark = () => root.getAttribute('data-theme') === 'dark' || (!root.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
  const paint = () => document.querySelectorAll('[data-theme-toggle]').forEach(b => { b.textContent = isDark() ? '☀️' : '🌙'; b.setAttribute('aria-label', isDark() ? 'الوضع الفاتح' : 'الوضع الداكن'); });
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-theme-toggle]')) return;
    const next = isDark() ? 'light' : 'dark'; root.setAttribute('data-theme', next);
    try { localStorage.setItem(K, next); } catch { /* */ }
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = '#0B2545';
    paint();
  });
  document.addEventListener('DOMContentLoaded', paint);

  /* صور تفشل بسبب تبدّل الشبكة (ERR_NETWORK_CHANGED…): نعيد المحاولة مرتين، وننتظر عودة الاتصال إن انقطع */
  document.addEventListener('error', e => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.src || img.src.startsWith('data:')) return;
    const n = +(img.dataset.retry || 0); if (n >= 2) return;
    img.dataset.retry = n + 1;
    const again = () => { const s = img.src; img.removeAttribute('src'); img.src = s; };
    if (navigator.onLine === false) addEventListener('online', again, { once: true });
    else setTimeout(again, 1200 * (n + 1));
  }, true);
})();
