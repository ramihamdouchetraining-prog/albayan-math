/* منصة البيان — صور الملف الشخصي (شخصيات خيالية بأسلوب المانهوا، محتشمة).
   تُحفظ في الملف الشخصي كحقل «avatar» (معرّف قصير مثل s03) فتُزامَن مع بقية حقوله
   عبر حساب البيان دون أي تغيير في الخادم. المعرّف المجهول يُعرض كحرف أول من الاسم. */
(function (root, factory) {
  const A = factory();
  if (typeof module === 'object' && module.exports) module.exports = A; else root.BayanAvatars = A;
})(typeof self !== 'undefined' ? self : this, function () {
  const GROUPS = [
    { k: 's', name: '🎒 تلاميذ' },
    { k: 't', name: '👩‍🏫 أساتذة' },
    { k: 'h', name: '🔭 علماء' },
    { k: 'd', name: '🏞️ من بلدي' },
  ];
  /* [المعرّف، الاسم الخيالي] — القائمة تُملأ بحسب الصور المتوفرة فعلاً في img/avatars */
  const LIST = [];
  const add = (g, rows) => rows.forEach(([n, name]) => LIST.push({ id: g + (n < 10 ? '0' : '') + n, g, name }));
  add('s', [[1, 'أنيس'], [2, 'سلمى'], [3, 'بلال'], [4, 'مريم'], [5, 'خديجة'], [6, 'يوسف'], [7, 'آية'], [8, 'إلياس'], [9, 'عبد الرحمن'], [10, 'هاجر'], [11, 'ريان'], [12, 'نور']]);
  add('t', [[1, 'الأستاذة أمينة'], [2, 'الأستاذ كمال'], [5, 'الأستاذ العربي'], [6, 'الأستاذة سارة'], [7, 'الأستاذ حمزة'], [8, 'الأستاذة ليلى'], [9, 'الأستاذة فاطمة'], [10, 'الأستاذ مصطفى'], [11, 'الأستاذة وردة'], [12, 'الأستاذ ياسين']]);
  add('h', [[1, 'الفلكية زينب'], [2, 'المهندس سعيد'], [4, 'الرحّالة منصور'], [5, 'الفلكي عيسى'], [6, 'الحاسبة رقية'], [7, 'العشّاب نبيل'], [8, 'الباحثة سناء'], [10, 'الملّاح بشير'], [12, 'المخترع فارس']]);
  add('d', [[1, 'ليندة'], [2, 'موسى'], [3, 'حفصة'], [4, 'إبراهيم'], [5, 'الحسين'], [6, 'إيمان'], [7, 'رضا'], [8, 'رتاج'], [9, 'أيوب'], [10, 'جنى'], [11, 'إسراء']]);
  add('r', [[1, 'عبد الله'], [2, 'الطيب'], [3, 'سفيان'], [4, 'زكرياء'], [5, 'أسامة'], [6, 'عمر'], [7, 'أسماء'], [8, 'عائشة'], [9, 'رحمة'], [10, 'خولة'], [11, 'سمية'], [12, 'آسيا']]);
  add('m', [[1, 'الأستاذ عبد القادر'], [2, 'الأستاذ صالح'], [3, 'الأستاذ أيمن'], [4, 'الشيخ إسماعيل'], [5, 'الفلكي سليمان'], [6, 'الهندسي يعقوب'], [7, 'الورّاق إسحاق'], [9, 'الأستاذ نور الدين'], [10, 'الأستاذ رشيد'], [11, 'الشيخ عبد الحميد'], [12, 'الأستاذ توفيق']]);
  add('f', [[1, 'الأستاذة صفية'], [2, 'الأستاذة هدى'], [3, 'الأستاذة بشرى'], [4, 'الأستاذة حليمة'], [5, 'الفلكية أمل'], [6, 'الهندسية سلسبيل'], [7, 'الأستاذة نادية'], [8, 'الأستاذة سهام'], [9, 'الأستاذة زهرة'], [10, 'الأستاذة عفاف'], [11, 'الأستاذة سكينة']]);
  // ملفات الصور تُرقَّم بحروف إصدارات (r وm وf) لكنها تُعرض ضمن الفئات الأربع نفسها
  const SHOWN_IN = { r: 's', m: 't', f: 't' };
  const cat = (a) => SHOWN_IN[a.g] || a.g;
  const ID = /^[sthdrmf]\d\d$/;
  const byId = Object.fromEntries(LIST.map((a) => [a.id, a]));
  const valid = (id) => typeof id === 'string' && ID.test(id) && !!byId[id];
  const url = (id) => 'img/avatars/' + id + '.webp';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // صورة صغيرة؛ دون صورة صالحة يُرجع دائرة بالحرف الأول
  function img(id, name, size) {
    size = size || 40;
    if (valid(id)) return '<img class="bav" src="' + url(id) + '" alt="' + esc(byId[id].name) + '" width="' + size + '" height="' + size + '" loading="lazy" decoding="async">';
    const ch = String(name || '؟').trim().charAt(0) || '؟';
    return '<span class="bav bav-i" style="width:' + size + 'px;height:' + size + 'px;line-height:' + size + 'px">' + esc(ch) + '</span>';
  }

  const CSS = '.bav{border-radius:50%;object-fit:cover;vertical-align:middle;background:#e8e2d4;flex:none}.bav-i{display:inline-block;text-align:center;font-weight:700;color:#5a4a1a}'
    + '.avp{margin:.6rem 0}.avp>b{display:block;margin-bottom:.35rem}.avp-g{font-size:.8rem;opacity:.75;margin:.5rem 0 .2rem}'
    + '.avp-r{display:flex;flex-wrap:wrap;gap:6px}.avp button{padding:0;border:2px solid transparent;border-radius:50%;background:none;cursor:pointer;line-height:0}'
    + '.avp button[aria-pressed=true]{border-color:#c8a24a;box-shadow:0 0 0 2px rgba(200,162,74,.35)}.avp button:focus-visible{outline:2px solid #1d5fa8;outline-offset:2px}'
    + '.avp-none{font:inherit;font-size:.8rem;line-height:1.2!important;padding:.25rem .6rem!important;border-radius:999px!important;border:1px solid #bbb!important}';

  function ensureCss() {
    if (typeof document === 'undefined' || document.getElementById('bav-css')) return;
    const s = document.createElement('style'); s.id = 'bav-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  // منتقي الصورة: حقل مخفي #pAv يحمل القيمة الحالية؛ الأزرار data-av
  function picker(current) {
    ensureCss();
    const cur = valid(current) ? current : '';
    const groups = GROUPS.map((g) => {
      const items = LIST.filter((a) => cat(a) === g.k);
      if (!items.length) return '';
      return '<div class="avp-g">' + g.name + '</div><div class="avp-r">' + items.map((a) =>
        '<button type="button" data-av="' + a.id + '" aria-pressed="' + (a.id === cur) + '" title="' + esc(a.name) + '" aria-label="' + esc(a.name) + '">' + img(a.id, a.name, 52) + '</button>').join('') + '</div>';
    }).join('');
    return '<div class="avp" id="avPick"><b>صورتي <small class="muted">(اختيارية — شخصيات خيالية)</small></b>'
      + '<input type="hidden" id="pAv" value="' + cur + '">' + groups
      + '<div class="avp-r" style="margin-top:.5rem"><button type="button" class="avp-none" data-av="">بلا صورة</button></div></div>';
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('#avPick [data-av]');
      if (!b) return;
      const box = b.closest('#avPick');
      box.querySelector('#pAv').value = b.dataset.av;
      box.querySelectorAll('[data-av]').forEach((x) => x.setAttribute('aria-pressed', String(x === b && b.dataset.av !== '')));
    });
  }

  // القيمة المختارة في النموذج الحالي ('' إن لم تُختر أو لم يوجد المنتقي)
  const read = () => { const el = typeof document !== 'undefined' && document.getElementById('pAv'); return el && valid(el.value) ? el.value : ''; };
  // يدمج الصورة في كائن الملف دون إبقاء حقل فارغ
  const withAvatar = (p, id) => { const o = Object.assign({}, p); if (valid(id)) o.avatar = id; else delete o.avatar; return o; };

  return { LIST, GROUPS, valid, url, img, picker, read, withAvatar, ensureCss };
});
