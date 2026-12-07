/* منصة البيان — روابط الصفحات القانونية في تذييل كل الصفحات (مصدر واحد لكل الروابط).
   يُضاف بعد <main> حتى لا تمحوه الصفحات التي تعيد رسم محتواها (1as، bac). */
(function () {
  'use strict';
  if (document.querySelector('.site-legal') || document.body.classList.contains('admin')) return;
  const L = [['terms.html', 'شروط الاستخدام'], ['privacy.html', 'الخصوصية'], ['license.html', 'الحقوق والترخيص'], ['disclaimer.html', 'إخلاء المسؤولية'], ['contact.html', 'اتصل بنا']];
  const here = location.pathname.split('/').pop();
  const root = /^https?:$/.test(location.protocol) ? '/' : '';   // مسار مطلق: يصلح في /w/CODE وفي صفحة 404
  const f = document.createElement('footer');
  f.className = 'site-legal';
  f.innerHTML = `<nav aria-label="معلومات قانونية">${L.map(([h, t]) => `<a href="${root}${h}"${h === here ? ' aria-current="page"' : ''}>${t}</a>`).join('<span aria-hidden="true">·</span>')}</nav><p>© الأستاذ رامي حمدوش · المحتوى الأصلي: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.ar" rel="license">CC BY-NC-SA 4.0</a> · البرمجيات: <a href="https://www.gnu.org/licenses/agpl-3.0.html" rel="license">AGPL-3.0</a></p>`;
  const main = document.querySelector('main');
  if (main && main.parentNode === document.body) main.after(f); else document.body.append(f);
  /* شريط سفلي ثابت (المُركِّب على الهاتف…) لا يغطي الروابط */
  const clear = () => {
    let h = 0;
    document.querySelectorAll('body > nav, body > div, body > aside, main > nav').forEach((e) => {
      const c = getComputedStyle(e), r = e.getBoundingClientRect();
      if ((c.position === 'fixed' || c.position === 'sticky') && r.height < innerHeight / 3 && r.width > innerWidth * 0.6 && Math.abs(r.bottom - innerHeight) < 4 && c.display !== 'none') h = Math.max(h, r.height);
    });
    f.style.paddingBottom = h ? (34 + h) + 'px' : '';
  };
  addEventListener('load', clear); addEventListener('resize', () => { clearTimeout(clear.t); clear.t = setTimeout(clear, 200); });
  if (!document.getElementById('site-legal-css')) {
    const s = document.createElement('style'); s.id = 'site-legal-css';
    s.textContent = '.site-legal{max-width:780px;margin:-56px auto 0;padding:0 16px 34px;text-align:center;font-size:13px;color:var(--muted,#6a7489)}'
      + '.site-legal nav{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;line-height:2}'
      + '.site-legal a{color:inherit;text-decoration:none;border-bottom:1px dotted currentColor}.site-legal a:hover,.site-legal a[aria-current]{color:var(--teal,#0E7C86)}'
      + '.site-legal p{margin:6px 0 0;font-size:12px}'
      + '@media print{.site-legal{display:none}}';
    document.head.append(s);
  }
})();
