/* منصة البيان — واجهة «حسابي وأجهزتي» (المحرّك في js/identity.js)
   الاستعمال: <script src="js/account.js" data-keys="مفاتيح تخزين هذه الصفحة" defer></script>
   - زر ☁️ في رأس الصفحة. ربط جهاز برمز QR (رابط ‎#k=…) أو بكتابة المفتاح.
   - «احفظ على هاتف وليّ الأمر» (رابط ‎#save=…): يحفظ المفتاح هناك دون تغيير حسابه.
   - تنبيهات هادئة: وصول تقدّم من جهاز آخر، تغيّر المفتاح، تذكير بحفظه.
   كل نص يأتي من الخادم يوضع بـ textContent فقط. */
(function () {
  'use strict';
  const ID = window.BayanID;
  if (!ID || !ID.enabled) return;
  const SCRIPT = document.currentScript;
  const PAGE_KEYS = ((SCRIPT && SCRIPT.dataset.keys) || '').split(',').map((s) => s.trim()).filter(Boolean);
  const BASE = ((SCRIPT && SCRIPT.src) || '').replace(/js\/account\.js.*$/, '') || location.origin + '/';
  const SAVED = 'bayan.id.saved';

  const CSS = `
.ba-veil{position:fixed;inset:0;z-index:2147482000;background:rgba(5,15,30,.7);display:grid;place-items:end center;direction:rtl}
@media (min-width:640px){.ba-veil{place-items:center}}
.ba-sheet{width:min(520px,100%);max-height:92vh;overflow:auto;background:var(--card,#FFFDF8);color:var(--ink,#142238);border-radius:24px 24px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));font-family:var(--body,"Segoe UI",Tahoma,sans-serif);border-top:6px solid #E9A93B;box-shadow:0 -10px 40px rgba(0,0,0,.35)}
@media (min-width:640px){.ba-sheet{border-radius:24px}}
.ba-head{display:flex;align-items:center;gap:10px}
.ba-head h2{margin:0;flex:1;font:700 24px/1.4 var(--head,Amiri,serif);color:var(--navy,#0B2545)}
.ba-x{border:0;background:none;font-size:22px;color:var(--muted,#6a7489);cursor:pointer;padding:6px 10px;border-radius:10px}
.ba-sheet p{margin:6px 0;line-height:1.85;color:var(--ink-2,#3b4a62)}
.ba-status{border-radius:14px;padding:10px 12px;margin:10px 0;background:var(--ok-bg,#e5f5f2);color:var(--ok-ink,#0b5c56);font-weight:700}
.ba-status.warn{background:var(--warn-bg,#fdf3dd);color:var(--warn-ink,#7a5000)}
.ba-status small{display:block;font-weight:500;opacity:.85}
.ba-list{display:grid;gap:8px;margin:10px 0}
.ba-row{display:flex;align-items:center;gap:12px;text-align:start;width:100%;border:1px solid var(--line,#E6DECC);background:var(--card-2,#FBF8F1);color:inherit;border-radius:16px;padding:12px;cursor:pointer;font:600 15px var(--body,Tahoma,sans-serif)}
.ba-row:hover{border-color:#E9A93B}.ba-row i{font-style:normal;font-size:24px;flex:none}
.ba-row small{display:block;font-weight:500;color:var(--muted,#6a7489);font-size:13px}
.ba-btn{border:0;border-radius:12px;padding:11px 16px;font:700 15px var(--body,Tahoma,sans-serif);cursor:pointer;background:#0B2545;color:#fff}
.ba-btn.gold{background:#E9A93B;color:#1d1405}.ba-btn.ghost{background:transparent;color:var(--muted,#6a7489)}.ba-btn.danger{background:#B5303A}
.ba-btn:disabled{opacity:.55;cursor:default}
.ba-btn:focus-visible,.ba-row:focus-visible,.ba-x:focus-visible{outline:3px solid #0E7C86;outline-offset:2px}
.ba-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.ba-key{direction:ltr;text-align:center;font:700 20px "JetBrains Mono",Consolas,monospace;letter-spacing:1px;background:var(--card-2,#F7F4EC);border:2px dashed #E9A93B;border-radius:14px;padding:12px 6px;margin:10px 0;overflow-wrap:anywhere;user-select:all}
.ba-qr{display:grid;place-items:center;margin:10px auto;background:#fff;border-radius:16px;padding:10px;width:max-content;max-width:100%}
.ba-qr svg{max-width:100%;height:auto}
.ba-input{width:100%;direction:ltr;text-align:center;font:700 18px "JetBrains Mono",Consolas,monospace;padding:12px;border-radius:12px;border:2px solid var(--line-2,#d6ccb6);background:var(--card,#fff);color:inherit;text-transform:uppercase}
.ba-note{font-size:13px;color:var(--muted,#6a7489);border-top:1px solid var(--line,#E6DECC);padding-top:10px;margin-top:12px}
.ba-err{color:var(--bad-ink,#9b2430);font-weight:700;min-height:1.4em}
.ba-input.ba-name{direction:rtl;text-transform:none;font:600 17px var(--body,Tahoma,sans-serif)}
.ba-check{display:flex;gap:10px;align-items:flex-start;margin:10px 0;font-size:15px}
.ba-check input{width:20px;height:20px;flex:none;margin-top:4px}
.ba-bar{position:fixed;inset-inline:12px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:2147481000;margin:0 auto;max-width:480px;background:#0B2545;color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 14px 34px rgba(0,0,0,.35);direction:rtl;font:600 14px/1.7 var(--body,Tahoma,sans-serif)}
.ba-bar .ba-acts{margin-top:8px}.ba-bar .ba-btn{padding:8px 12px;font-size:14px}.ba-bar .ba-btn.ghost{color:#cfe0ff}
@media (max-width:480px){.top.ba-tight{gap:6px;padding-inline:10px}.top.ba-tight .brand>span:last-child{display:none}.top.ba-tight .brand{margin-inline-end:auto;flex:none}.top.ba-tight>.iconbtn,.top.ba-tight>.mute{flex:none}}
.ba-cam{position:relative;width:min(100%,330px);aspect-ratio:1;margin:12px auto;border-radius:20px;overflow:hidden;background:#06101f}
.ba-cam video{width:100%;height:100%;object-fit:cover;display:block}
.ba-aim{position:absolute;inset:13%;border:3px solid #E9A93B;border-radius:18px;box-shadow:0 0 0 999px rgba(4,12,26,.42)}
.ba-aim::after{content:"";position:absolute;inset-inline:8%;top:10%;height:2px;background:#E9A93B;box-shadow:0 0 14px 2px #E9A93B;animation:ba-scan 1.8s ease-in-out infinite alternate}
.ba-cam.ok .ba-aim{border-color:#2BB39A}.ba-cam.ok .ba-aim::after{display:none}
@keyframes ba-scan{to{top:88%}}
@media (prefers-reduced-motion:reduce){.ba-aim::after{animation:none;top:50%}}
.ba-steps{margin:8px 0;padding-inline-start:22px;line-height:1.9}.ba-steps li{margin:4px 0}
.ba-tg{display:block;text-align:center;text-decoration:none;background:#229ED9;color:#fff;margin:8px 0}
.ba-input.ba-mail{text-transform:none;font-size:16px}
.ba-list .ba-row .ba-btn{padding:8px 12px;font-size:14px}
.ba-hint{text-align:center;font-weight:700;min-height:1.6em}
.ba-btn.big{width:100%;padding:15px;font-size:17px}
.ba-or{display:flex;align-items:center;gap:10px;color:var(--muted,#6a7489);font-size:14px;margin:16px 0 6px}
.ba-or::before,.ba-or::after{content:"";flex:1;border-top:1px solid var(--line,#E6DECC)}
@media print{.ba-veil,.ba-bar{display:none!important}}`;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);

  const h = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) n.append(k.nodeType ? k : document.createTextNode(String(k)));
    return n;
  };
  const readSaved = () => { try { return JSON.parse(localStorage.getItem(SAVED) || '[]'); } catch { return []; } };
  const writeSaved = (v) => { try { localStorage.setItem(SAVED, JSON.stringify(v)); } catch { /* */ } };
  const linkFor = (kind, key) => `${BASE}#${kind}=${ID.formatKey(key)}`;
  const ago = (t) => { if (!t) return 'لم تتم بعد'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'الآن' : m < 60 ? `منذ ${m} د` : m < 1440 ? `منذ ${Math.round(m / 60)} س` : `منذ ${Math.round(m / 1440)} يوم`; };
  const unavailable = () => Date.now() - (ID.meta().unavailableAt || 0) < 3 * 3600e3;
  const ERRORS = { format: 'المفتاح غير مكتمل: 16 حرفاً بعد BYN.', unknown: 'المفتاح غير صحيح، أو تغيّر من جهاز آخر.', rate: 'محاولات كثيرة. انتظر قليلاً ثم أعد.', net: 'تعذّر الاتصال. تحقّق من الإنترنت.', server: 'خطأ في الخادم. حاول لاحقاً.' };
  Object.assign(ERRORS, { code: 'الرمز غير صحيح أو انتهت مدته (10 دقائق).', nolink: 'لا حساب مربوط بهذه الوسيلة.', email: 'اكتب بريداً صحيحاً.', wait: 'أُرسلت رموز كثيرة لهذا البريد. انتظر ساعة.', busy: 'بلغنا حد الرسائل اليومي. حاول غداً.', off: 'هذه الوسيلة غير مفعّلة بعد.' });
  const errText = (r) => (r && r.unavailable ? 'المزامنة تُفعَّل قريباً.' : ERRORS[r && r.error] || 'تعذّرت العملية. حاول لاحقاً.');

  /* ---------------- رمز QR ---------------- */
  let qrLib = null;
  const loadQr = () => qrLib || (qrLib = new Promise((res, rej) => {
    if (window.qrcode) return res(window.qrcode);
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    s.onload = () => res(window.qrcode); s.onerror = () => { qrLib = null; rej(new Error('qr')); }; document.head.append(s);
  }));
  const qrBox = (text, label) => {
    const box = h('div', { class: 'ba-qr' }, 'جارٍ إعداد الرمز…');
    loadQr().then((lib) => {
      const q = lib(0, 'M'); q.addData(text); q.make();
      box.innerHTML = q.createSvgTag({ cellSize: 5, margin: 8, scalable: true });
      const svg = box.querySelector('svg'); svg.setAttribute('width', 220); svg.setAttribute('height', 220); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label);
    }).catch(() => { box.textContent = 'تعذّر رسم الرمز دون اتصال: استعمل المفتاح المكتوب.'; });
    return box;
  };
  const copy = async (text, btn) => { try { await navigator.clipboard.writeText(text); btn.textContent = '✓ نُسخ'; } catch { btn.textContent = 'انسخه يدوياً'; } };

  /* ---------------- اللوحة ---------------- */
  let veil = null, sheet = null, lastFocus = null;
  function close() { stopCam(); if (!veil) return; veil.remove(); veil = null; removeEventListener('keydown', onKey, true); lastFocus && lastFocus.focus && lastFocus.focus(); }
  const onKey = (e) => { if (e.key === 'Escape' && veil) { e.preventDefault(); close(); } };
  function show(title, ...body) {
    stopCam();
    if (!veil) {
      lastFocus = document.activeElement;
      sheet = h('div', { class: 'ba-sheet', role: 'dialog', 'aria-modal': 'true' });
      veil = h('div', { class: 'ba-veil' }, sheet);
      veil.addEventListener('click', (e) => { if (e.target === veil) close(); });
      document.body.append(veil); addEventListener('keydown', onKey, true);
    }
    sheet.setAttribute('aria-label', title);
    sheet.replaceChildren(h('div', { class: 'ba-head' }, h('h2', {}, title), h('button', { class: 'ba-x', type: 'button', 'aria-label': 'إغلاق', onclick: close }, '✕')), ...body.flat().filter(Boolean));
    sheet.scrollTop = 0;
    setTimeout(() => { const f = sheet.querySelector('input,button:not(.ba-x)'); f && f.focus({ preventScroll: true }); }, 30);
  }
  const back = () => h('button', { class: 'ba-btn ghost', type: 'button', onclick: main }, '→ رجوع');
  const row = (ico, title, sub, fn) => h('button', { class: 'ba-row', type: 'button', onclick: fn }, h('i', {}, ico), h('span', {}, title, sub ? h('small', {}, sub) : null));

/* ---------------- ماسح البيان: نقل الحساب بكاميرا الجهاز من داخل الصفحة ---------------- */
  let stream = null, scanning = false, jsqr = null;
  function stopCam() { scanning = false; if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } }
  const canScan = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const loadJsQR = () => jsqr || (jsqr = new Promise((res, rej) => {
    if (window.jsQR) return res(window.jsQR);
    const sc = document.createElement('script'); sc.src = BASE + 'vendor/jsqr/jsQR.js';   // نسخة محلية: لا تعتمد على خدمة خارجية
    sc.onload = () => res(window.jsQR); sc.onerror = () => { jsqr = null; rej(new Error('jsqr')); }; document.head.append(sc);
  }));
  async function makeDetector() {
    if ('BarcodeDetector' in window) {          // القارئ المدمج في المتصفح (أندرويد): أسرع
      try {
        if ((await window.BarcodeDetector.getSupportedFormats()).includes('qr_code')) {
          const d = new window.BarcodeDetector({ formats: ['qr_code'] });
          return async (v) => { const r = await d.detect(v); return r[0] && r[0].rawValue; };
        }
      } catch { /* نستعمل jsQR */ }
    }
    const lib = await loadJsQR();
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    return (v) => {
      const w = v.videoWidth, hh = v.videoHeight;
      if (!w || !hh) return null;
      const k = Math.min(1, 720 / Math.max(w, hh));
      c.width = Math.round(w * k); c.height = Math.round(hh * k);
      x.drawImage(v, 0, 0, c.width, c.height);
      const r = lib(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'attemptBoth' });
      return r && r.data;
    };
  }
  // يقبل رمز «اربط جهازاً آخر» (رابط ‎#k=)، أو رمز وليّ الأمر (‎#save=)، أو مفتاحاً مكتوباً يبدأ بـ BYN
  const parseScan = (t) => {
    t = String(t || '');
    const m = t.match(/#(k|save)=([A-Za-z0-9-]+)/);
    if (!m && !/^\s*BYN[-\s]?/i.test(t)) return null;
    const key = ID.normalizeKey(m ? m[2] : t);
    return key ? { kind: m ? m[1] : 'k', key } : null;
  };
  const CAM_ERR = {
    NotAllowedError: 'لم يُسمح للبيان باستعمال الكاميرا. اسمح بها من رمز القفل بجانب عنوان الموقع، ثم أعد.',
    SecurityError: 'لم يُسمح للبيان باستعمال الكاميرا. اسمح بها من رمز القفل بجانب عنوان الموقع، ثم أعد.',
    NotFoundError: 'لا كاميرا في هذا الجهاز. اكتب المفتاح الظاهر تحت الرمز على جهازك الآخر.',
    OverconstrainedError: 'لا كاميرا مناسبة في هذا الجهاز. اكتب المفتاح الظاهر تحت الرمز.',
    NotReadableError: 'الكاميرا مشغولة بتطبيق آخر. أغلقه ثم أعد.',
    lib: 'تعذّر تحميل الماسح. تحقّق من الاتصال، أو اكتب المفتاح.',
  };
  // لماذا رُفضت الكاميرا؟ ثلاثة أسباب مختلفة، ولكل واحد طريق إصلاح مختلف
  async function camWhy() {
    try { if (document.featurePolicy && !document.featurePolicy.allowsFeature('camera')) return 'page'; } catch { /* */ }
    try { return (await navigator.permissions.query({ name: 'camera' })).state; } catch { return 'unknown'; }
  }
  // التحميل العادي يُبقي إذن الكاميرا القديم (ردّ «لم يتغيّر» لا يحمل الرؤوس): نجلب الصفحة كاملة أولاً
  const freshReload = async () => { try { await fetch(location.pathname + location.search, { cache: 'reload' }); } catch { /* دون اتصال */ } location.reload(); };
  const UA = navigator.userAgent || '';
  const IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const ANDROID = /Android/.test(UA);
  const APP = (() => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch { return false; } })();
  const BROWSER = /SamsungBrowser/.test(UA) ? 'Samsung Internet' : /EdgA?\//.test(UA) ? 'Edge' : /Firefox|FxiOS/.test(UA) ? 'Firefox' : /CriOS|Chrome/.test(UA) ? 'Chrome' : IOS ? 'Safari' : 'المتصفح';
  const steps = (...items) => h('ol', { class: 'ba-steps' }, items.map((t) => h('li', {}, t)));
  async function camDenied() {
    const why = await camWhy();
    let title, body;
    if (why === 'page') {
      title = 'نسخة قديمة من الصفحة';
      body = [h('p', {}, 'هذه الصفحة فُتحت قبل تحديث البيان، فالكاميرا ممنوعة فيها. أعد تحميلها ثم حاول مجدداً.'),
        h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: freshReload }, '🔄 أعد تحميل الصفحة'))];
    } else if (why === 'denied') {
      title = 'الكاميرا ممنوعة على البيان';
      body = [h('p', {}, 'سبق أن مُنع البيان من الكاميرا، فلا يسألك الهاتف مرة أخرى. اسمح بها هكذا:'),
        IOS ? steps('افتح «الإعدادات» في الآيفون.', 'اختر ' + BROWSER + ' ← الكاميرا.', 'اختر «سماح» أو «اسأل»، ثم ارجع وحاول.')
          : APP && ANDROID ? steps('اخرج من تطبيق البيان وافتح متصفح ' + BROWSER + '.', 'من القائمة ⋮ اختر «الإعدادات» ← «إعدادات المواقع الإلكترونية» ← «الكاميرا».', 'اضغط على ' + location.host + ' ثم اختر «سماح».', 'أغلق تطبيق البيان تماماً، ثم افتحه وحاول.')
            : steps('اضغط على الرمز الذي بجانب عنوان الموقع في الأعلى (القفل أو ⓘ أو ⚙).', 'اختر «الأذونات» ثم «الكاميرا» ← «سماح».', 'أعد تحميل الصفحة وحاول.')];
    } else {
      title = 'الهاتف يمنع الكاميرا عن المتصفح';
      body = [h('p', {}, 'لم يمنع البيانُ الكاميرا، بل إعدادات الهاتف تمنعها عن ' + BROWSER + ' كله. أو أُغلق سؤال الإذن دون جواب.'),
        IOS ? steps('افتح «الإعدادات» في الآيفون.', 'اختر ' + BROWSER + ' ← الكاميرا ← «سماح».', 'ارجع وحاول.')
          : ANDROID ? steps('افتح «الإعدادات» في الهاتف ← التطبيقات.', 'اختر ' + BROWSER + ' ← الأذونات ← الكاميرا ← «السماح أثناء الاستخدام».', 'ارجع إلى البيان واضغط «أعد المحاولة»، ثم «سماح» عند السؤال.')
            : steps('تأكد أن الكاميرا موصولة وغير مستعملة في برنامج آخر.', 'اسمح بها للمتصفح من إعدادات الجهاز (الخصوصية ← الكاميرا).', 'حاول مجدداً.')];
    }
    show(title, ...body,
      h('div', { class: 'ba-acts' },
        why === 'page' ? null : h('button', { class: 'ba-btn gold', type: 'button', onclick: viewScan }, '📷 أعد المحاولة'),
        h('button', { class: 'ba-btn', type: 'button', onclick: () => viewEnter('', true) }, '⌨️ اكتب المفتاح'), back()),
      h('p', { class: 'ba-note' }, 'يكفيك أيضاً أن تكتب المفتاح الظاهر تحت الرمز على جهازك الآخر.'));
  }
  function camFail(name) {
    if (name === 'NotAllowedError' || name === 'SecurityError') return camDenied();
    const noCam = !CAM_ERR[name] || name === 'NotFoundError' || name === 'OverconstrainedError';
    show('تعذّر فتح الكاميرا', h('p', { class: 'ba-err' }, CAM_ERR[name] || CAM_ERR.NotFoundError),
      h('div', { class: 'ba-acts' },
        noCam ? null : h('button', { class: 'ba-btn gold', type: 'button', onclick: viewScan }, '📷 أعد المحاولة'),
        h('button', { class: noCam ? 'ba-btn gold' : 'ba-btn', type: 'button', onclick: () => viewEnter('', true) }, '⌨️ اكتب المفتاح'), back()));
  }
  async function viewScan() {
    const video = h('video', { playsinline: true, muted: true, autoplay: true, 'aria-hidden': 'true' });
    video.muted = true;
    const cam = h('div', { class: 'ba-cam' }, video, h('i', { class: 'ba-aim' }));
    const hint = h('p', { class: 'ba-hint', 'aria-live': 'polite' }, 'نفتح الكاميرا…');
    show('امسح الرمز 📷',
      h('p', {}, 'على جهازك الآخر: زر ☁️ ← «اربط جهازاً آخر». ثم وجّه هذه الكاميرا إلى الرمز الظاهر هناك.'),
      cam, hint,
      h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn ghost', type: 'button', onclick: () => viewEnter('', true) }, '⌨️ اكتب المفتاح بدلاً من ذلك')));
    if (!canScan()) return camFail('NotFoundError');
    let detect;
    try { detect = await makeDetector(); } catch { return video.isConnected && camFail('lib'); }
    if (!video.isConnected) return;
    let s0;
    try { s0 = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false }); }
    catch (e) { return video.isConnected && camFail(e && e.name); }
    if (!video.isConnected) { s0.getTracks().forEach((t) => t.stop()); return; }   // أُغلقت اللوحة أثناء طلب الإذن
    stream = s0; scanning = true;
    video.srcObject = stream;
    try { await video.play(); } catch { /* autoplay */ }
    hint.textContent = 'وجّه الكاميرا إلى الرمز…';
    let busy = false, last = 0, warned = 0;
    const tick = async () => {
      if (!scanning || !video.isConnected) return;
      if (!busy && video.readyState >= 2 && performance.now() - last > 150) {
        busy = true; last = performance.now();
        let text = null;
        try { text = await detect(video); } catch { /* إطار غير صالح */ }
        busy = false;
        if (!scanning) return;
        if (text) {
          const p = parseScan(text);
          if (p) {
            cam.classList.add('ok'); hint.textContent = '✓ قُرئ الرمز';
            try { navigator.vibrate && navigator.vibrate(60); } catch { /* */ }
            scanning = false;
            if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
            return setTimeout(() => onScanned(p), 350);
          }
          if (performance.now() - warned > 2500) { warned = performance.now(); hint.textContent = 'هذا ليس رمز حساب من البيان. وجّه الكاميرا إلى رمز «اربط جهازاً آخر».'; }
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  async function onScanned(p) {
    show('لحظة…', h('p', {}, 'نتحقق من الحساب…'));
    const r = await ID.peek(p.key);
    if (!r.ok) return show('تعذّر', h('p', { class: 'ba-err' }, errText(r)), h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: viewScan }, '📷 امسح من جديد'), back()));
    if (p.kind === 'save') return viewSaveForeign(r.key, r.name);
    if (r.same && !ID.meta().revoked) return show('مرتبط أصلاً ✓', h('p', {}, 'هذا الجهاز مرتبط بهذا الحساب.'), h('div', { class: 'ba-acts' }, back()));
    viewConfirm(r, false);
  }

  /* ---------------- الاسترجاع الاختياري: Telegram والبريد ---------------- */
  const recOn = (c) => !!(c && (c.tg || c.mail));
  const codeInput = () => h('input', { class: 'ba-input', type: 'text', placeholder: 'XXXX-XXXX', autocomplete: 'one-time-code', autocapitalize: 'characters', spellcheck: 'false', maxlength: '12', 'aria-label': 'الرمز' });
  const mailInput = () => h('input', { class: 'ba-input ba-mail', type: 'email', inputmode: 'email', placeholder: 'name@example.com', autocomplete: 'email', spellcheck: 'false', maxlength: '254', 'aria-label': 'بريدك الإلكتروني' });
  const botLink = (bot) => h('a', { class: 'ba-btn big ba-tg', href: 'https://t.me/' + bot + '?start=code', target: '_blank', rel: 'noopener' }, '✈️ افتح بوت البيان في Telegram');
  // زر يعطَّل أثناء العمل ويعرض الخطأ
  function action(label, cls, err, fn) {
    const b = h('button', { class: 'ba-btn ' + cls, type: 'button' }, label);
    b.addEventListener('click', async () => { if (b.disabled) return; b.disabled = true; err.textContent = ''; const r = await fn(); if (r && r.ok === false) r.error = r.error || 'server'; if (r && r.error) err.textContent = errText(r); if (r && r.unavailable) err.textContent = errText(r); b.disabled = false; });
    return b;
  }
  const errLine = () => h('p', { class: 'ba-err', 'aria-live': 'polite' });
  const MAIL_NOTE = 'يمرّ بريدك على خدمة الإرسال (Brevo) لإيصال الرمز فقط، ونحن لا نحفظه: نحفظ بصمة لا تُقرأ.';

  async function viewRecovery() {
    show('استرجاع الحساب 🛟', h('p', {}, 'لحظة…'));
    const c = await ID.recConfig(true);
    const l = await ID.recList();
    if (!l || !l.ok) return show('استرجاع الحساب 🛟', h('p', { class: 'ba-err' }, errText(l)), h('div', { class: 'ba-acts' }, back()));
    const item = (kind, ico, name, on, count, linkView) => {
      if (!on && !count) return null;
      return h('div', { class: 'ba-row', style: 'cursor:default;flex-wrap:wrap' }, h('i', {}, ico),
        h('span', { style: 'flex:1;min-width:150px' }, name, h('small', {}, count ? '✓ مربوط' : 'غير مربوط')),
        h('span', { class: 'ba-acts', style: 'margin:0' },
          on ? h('button', { class: 'ba-btn' + (count ? ' ghost' : ' gold'), type: 'button', onclick: linkView }, count ? 'أضف آخر' : 'اربط') : null,
          count ? h('button', { class: 'ba-btn ghost', type: 'button', onclick: async () => { if (!confirm('فكّ ' + name + ' من حسابك؟')) return; await ID.recUnlink(kind); viewRecovery(); } }, 'فُكّه') : null));
    };
    show('استرجاع الحساب 🛟',
      h('p', {}, 'اختياري: إن فقدت جهازك ومفتاحك معاً، تستعيد حسابك بوسيلة تربطها الآن. لا نحفظ بريدك ولا اسمك ولا رقمك.'),
      h('div', { class: 'ba-list' },
        item('tg', '✈️', 'Telegram', !!c.tg, l.tg, () => viewLinkTg(c.tg)),
        item('mail', '✉️', 'البريد الإلكتروني', c.mail, l.mail, viewLinkMail)),
      h('p', { class: 'ba-note' }, 'من يدخل حسابك في Telegram أو بريدك يستطيع استرجاع حساب البيان. وإن غيّرت مفتاحك تُفكّ الوسائل المضافة خلال آخر 7 أيام.'),
      h('div', { class: 'ba-acts' }, back()));
  }
  const linked = (name) => show('رُبط ✓', h('p', {}, 'صار ' + name + ' وسيلة استرجاع لحسابك.'), h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: viewRecovery }, 'تم')));

  function viewLinkTg(bot) {
    const code = codeInput(), err = errLine();
    show('اربط Telegram ✈️',
      h('p', {}, '1. افتح البوت واضغط «Start» (ابدأ)، فيرسل لك رمزاً.'), botLink(bot),
      h('p', {}, '2. اكتب الرمز هنا:'), code, err,
      h('div', { class: 'ba-acts' }, action('اربط', 'gold', err, async () => { const r = await ID.recLinkTg(code.value); if (r && r.ok) linked('Telegram'); return r; }), h('button', { class: 'ba-btn ghost', type: 'button', onclick: viewRecovery }, '→ رجوع')));
  }

  function viewLinkMail() {
    const mail = mailInput(), code = codeInput(), err = errLine();
    const step2 = h('div', { hidden: true }, h('p', {}, '2. وصلك رمز على بريدك (انظر أيضاً «الرسائل غير المرغوبة»). اكتبه هنا:'), code,
      h('div', { class: 'ba-acts' }, action('اربط', 'gold', err, async () => { const r = await ID.recLinkMail(mail.value, code.value); if (r && r.ok) linked('بريدك'); return r; })));
    show('اربط بريدك ✉️', h('p', {}, '1. اكتب بريدك لنرسل إليه رمزاً:'), mail,
      h('div', { class: 'ba-acts' }, action('أرسل الرمز', '', err, async () => { const r = await ID.recMailLink(mail.value); if (r && r.ok) { step2.hidden = false; code.focus(); } return r; })),
      step2, err, h('p', { class: 'ba-note' }, MAIL_NOTE),
      h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn ghost', type: 'button', onclick: viewRecovery }, '→ رجوع')));
  }

  function recovered() {
    show('استرجعتَ حسابك ✓', h('p', {}, 'عاد تقدّمك، وصار لحسابك مفتاح جديد (القديم توقّف على كل الأجهزة). احفظه الآن.'),
      h('p', { class: 'ba-note' }, 'احتياطاً، فُكّت وسائل الاسترجاع الأخرى المضافة خلال آخر 7 أيام: أعد ربطها إن شئت.'),
      h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: viewSave }, '💾 احفظ المفتاح'), h('button', { class: 'ba-btn ghost', type: 'button', onclick: () => location.reload() }, 'حدّث الصفحة')));
  }

  async function viewLost() {
    show('فقدتُ مفتاحي 🛟', h('p', {}, 'لحظة…'));
    const c = await ID.recConfig(true);
    if (!recOn(c)) return show('فقدتُ مفتاحي 🛟', h('p', {}, 'الاسترجاع غير مفعّل حالياً. ابحث عن مفتاحك: في رسائلك، أو دفترك، أو على هاتف وليّ أمرك.'), h('div', { class: 'ba-acts' }, back()));
    show('فقدتُ مفتاحي 🛟',
      h('p', {}, 'ينفع هذا إن كنت ربطت وسيلة من قبل. اختر ما ربطته:'),
      h('div', { class: 'ba-list' },
        c.tg ? row('✈️', 'Telegram', 'رمز من بوت البيان', () => viewLostTg(c.tg)) : null,
        c.mail ? row('✉️', 'البريد الإلكتروني', 'رمز يصل إلى بريدك', viewLostMail) : null),
      h('p', { class: 'ba-note' }, 'جرّب أولاً: هاتف وليّ أمرك («مفاتيح محفوظة»)، أو رسالة أرسلتها لنفسك.'),
      h('div', { class: 'ba-acts' }, back()));
  }
  function viewLostTg(bot) {
    const code = codeInput(), err = errLine();
    show('استرجاع عبر Telegram ✈️', h('p', {}, '1. من حساب Telegram الذي ربطته، افتح البوت واضغط «Start»:'), botLink(bot),
      h('p', {}, '2. اكتب الرمز الذي أرسله:'), code, err,
      h('div', { class: 'ba-acts' }, action('استرجع حسابي', 'gold', err, async () => { const r = await ID.recover('tg', code.value); if (r && r.ok) recovered(); return r; }), h('button', { class: 'ba-btn ghost', type: 'button', onclick: viewLost }, '→ رجوع')));
  }
  function viewLostMail() {
    const mail = mailInput(), code = codeInput(), err = errLine();
    const step2 = h('div', { hidden: true }, h('p', {}, '2. إن كان هذا البريد مربوطاً بحساب، وصله رمز (انظر أيضاً «الرسائل غير المرغوبة»):'), code,
      h('div', { class: 'ba-acts' }, action('استرجع حسابي', 'gold', err, async () => { const r = await ID.recover('mail', code.value, mail.value); if (r && r.ok) recovered(); return r; })));
    show('استرجاع عبر البريد ✉️', h('p', {}, '1. اكتب البريد الذي ربطته:'), mail,
      h('div', { class: 'ba-acts' }, action('أرسل الرمز', '', err, async () => { const r = await ID.recMailRecover(mail.value); if (r && r.ok) { step2.hidden = false; code.focus(); } return r; })),
      step2, err, h('p', { class: 'ba-note' }, MAIL_NOTE),
      h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn ghost', type: 'button', onclick: viewLost }, '→ رجوع')));
  }

  // يضمن وجود حساب على الخادم قبل عرض المفتاح
  async function withAccount(next) {
    if (ID.meta().registered && !ID.meta().revoked) return next();
    show('لحظة…', h('p', {}, 'ننشئ حسابك…'));
    const r = await ID.register(true);
    if (r && r.ok) { ID.sync().catch(() => {}); return next(); }
    show('تعذّر الآن', h('p', { class: 'ba-err' }, errText(r)), h('p', {}, 'تقدّمك محفوظ على هذا الجهاز كالعادة.'), h('div', { class: 'ba-acts' }, back()));
  }

  function main() {
    const m = ID.meta();
    // إن ظهرت وسائل الاسترجاع أو اختفت منذ آخر مرة: نعيد رسم اللوحة
    ID.recConfig().then((c) => { if (veil && sheet.getAttribute('aria-label') === 'حسابي ☁️' && recOn(c) !== recOn(m.rec)) main(); }).catch(() => {});
    let status;
    if (m.revoked) status = h('div', { class: 'ba-status warn' }, 'غُيّر مفتاحك من جهاز آخر (أو حُذف الحساب).', h('small', {}, 'تقدّمك على هذا الجهاز باقٍ. أدخل المفتاح الجديد لتعود المزامنة.'));
    else if (m.off) status = h('div', { class: 'ba-status warn' }, 'المزامنة متوقفة', h('small', {}, 'حذفتَ حسابك. تقدّمك على هذا الجهاز باقٍ.'));
    else if (unavailable()) status = h('div', { class: 'ba-status warn' }, 'المزامنة بين الأجهزة تُفعَّل قريباً', h('small', {}, 'تقدّمك محفوظ على هذا الجهاز.'));
    else if (m.registered) status = h('div', { class: 'ba-status' }, '✓ تقدّمك محفوظ ومتزامن', h('small', {}, 'آخر مزامنة: ' + ago(m.last)));
    else status = h('div', { class: 'ba-status warn' }, 'يُنشأ حسابك تلقائياً عند أول تقدّم', h('small', {}, 'أو أدخل مفتاحك إن كان لك حساب على جهاز آخر.'));
    const saved = readSaved();
    show('حسابي ☁️',
      h('p', {}, 'بلا بريد ولا هاتف ولا كلمة سر: مفتاح حسابك هو هويتك.'),
      status,
      h('div', { class: 'ba-list' },
        row('🖼️', 'صورتي', 'اختر شخصية خيالية لملفك', viewAvatar),
        row('📲', 'اربط جهازاً آخر', 'هاتف أو حاسوب ثانٍ يصله كل تقدّمك', () => withAccount(viewLink)),
        row('📷', 'انقل حسابي إلى هذا الجهاز', 'امسح الرمز من جهازك الآخر، أو اكتب المفتاح', () => viewEnter()),
        row('💾', 'احفظ مفتاح حسابي', 'حتى لا تضيع جهودك إن ضاع جهازك', () => withAccount(viewSave)),
        recOn(m.rec) && !m.revoked ? row('🛟', 'استرجاع الحساب (اختياري)', 'إن فقدت جهازك ومفتاحك معاً', () => withAccount(viewRecovery)) : null,
        saved.length ? row('👨‍👩‍👧', `مفاتيح محفوظة على هذا الجهاز (${saved.length})`, 'لأبنائك أو إخوتك', viewSaved) : null),
      m.registered && !m.revoked ? h('details', {}, h('summary', { style: 'cursor:pointer;color:var(--muted,#6a7489);font-size:14px' }, 'خيارات متقدمة'),
        h('div', { class: 'ba-list' },
          row('🔄', 'غيّر مفتاحي', 'إن رآه غيرك: القديم يتوقف فوراً', viewRotate),
          row('🚪', 'أخرج من هذا الجهاز', 'حاسوب مشترك؟ يُمحى تقدّمك من هنا ويبقى في حسابك', viewSignOut),
          row('🗑️', 'احذف حسابي', 'حذف نهائي من الخادم', viewDelete))) : null,
      h('p', { class: 'ba-note' }, recOn(m.rec) ? 'صدقاً معك: إن فقدت جهازك ومفتاحك دون وسيلة استرجاع مربوطة يضيع تقدّمك.' : 'صدقاً معك: إن فقدت جهازك ومفتاحك معاً يضيع تقدّمك، لأننا لا نحفظ عنك أي معلومة تسمح بالاسترجاع. فاحفظ مفتاحك.'),
    );
  }

  /* ---------------- صورتي: متاحة من أي صفحة (الصور خيالية فقط) ---------------- */
  function loadAvatars() {
    if (window.BayanAvatars) return Promise.resolve(window.BayanAvatars);
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = BASE + 'js/avatars.js'; s.onload = () => ok(window.BayanAvatars); s.onerror = no; document.head.append(s); });
  }
  const readProfile = () => { try { return JSON.parse(localStorage.getItem('bayan.profile') || 'null'); } catch { return null; } };
  async function viewAvatar() {
    let A; try { A = await loadAvatars(); } catch { return show('صورتي', h('p', { class: 'ba-err' }, 'تعذّر تحميل الصور. تحقق من الاتصال.'), h('div', { class: 'ba-acts' }, back())); }
    const p = readProfile();
    if (!p || !p.name) return show('صورتي 🖼️', h('p', {}, 'أنشئ ملفك أولاً (اسم مستعار وولاية) من «ملفي» في أي اختبار، ثم اختر صورتك هنا.'), h('div', { class: 'ba-acts' }, back()));
    const box = h('div', {}); box.innerHTML = A.picker(p.avatar);
    show('صورتي 🖼️', h('p', {}, 'اختر شخصية خيالية تمثّلك: لا نقبل صوراً حقيقية ولا نرفع أي صورة من جهازك.'), box,
      h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: () => {
        const cur = readProfile() || p;
        try { localStorage.setItem('bayan.profile', JSON.stringify(A.withAvatar(cur, A.read()))); } catch { /* ممتلئ */ }
        ID.sync().catch(() => {});
        show('تم ✓', h('p', {}, 'حُفظت صورتك وستصل أجهزتك الأخرى. تظهر في الصفحات بعد تحديثها.'), h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: () => location.reload() }, 'حدّث الصفحة'), back()));
      } }, 'حفظ الصورة'), back()));
  }

  function viewLink() {
    const key = ID.meta().key;
    const cBtn = h('button', { class: 'ba-btn', type: 'button' }, 'انسخ المفتاح');
    cBtn.addEventListener('click', () => copy(ID.formatKey(key), cBtn));
    show('اربط جهازاً آخر 📲',
      h('p', {}, 'على الجهاز الآخر: افتح البيان ← زر ☁️ ← «انقل حسابي إلى هذا الجهاز» ← 📷 امسح الرمز، ووجّهه إلى هنا.'),
      qrBox(linkFor('k', key), 'رمز ربط الجهاز'),
      h('p', {}, 'لا كاميرا هناك؟ اكتب هذا المفتاح في الخانة نفسها:'),
      h('div', { class: 'ba-key' }, ID.formatKey(key)),
      h('p', { class: 'ba-err' }, '⚠️ لا تُرِ هذا الرمز لغيرك: من يملكه يملك حسابك.'),
      h('div', { class: 'ba-acts' }, cBtn, back()));
  }

  function viewSave() {
    const key = ID.meta().key, text = ID.formatKey(key);
    const box = h('div', { class: 'ba-key' }, 'BYN-••••-••••-••••-••••');
    const reveal = h('button', { class: 'ba-btn ghost', type: 'button' }, '👁 أظهره');
    reveal.addEventListener('click', () => { const hid = box.textContent.includes('•'); box.textContent = hid ? text : 'BYN-••••-••••-••••-••••'; reveal.textContent = hid ? '🙈 أخفه' : '👁 أظهره'; });
    const cBtn = h('button', { class: 'ba-btn', type: 'button' }, '📋 انسخ');
    cBtn.addEventListener('click', () => copy(text, cBtn));
    const msg = `مفتاحي في منصة البيان (لا ترسله لأحد):\n${text}\n${linkFor('k', key)}`;
    const send = h('button', { class: 'ba-btn', type: 'button' }, '✉️ أرسله لنفسي');
    send.addEventListener('click', async () => { if (navigator.share) { try { await navigator.share({ text: msg }); } catch { /* أُلغي */ } } else window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener'); });
    show('احفظ مفتاح حسابي 💾',
      h('p', {}, 'اختر طريقة أو أكثر: صورة للشاشة، أو أرسله لنفسك، أو اكتبه في دفترك أو في كتاب البيان.'),
      box, h('div', { class: 'ba-acts' }, reveal, cBtn, send),
      h('div', { class: 'ba-list' }, recOn(ID.meta().rec) ? row('🛟', 'اربط وسيلة استرجاع', 'Telegram أو بريدك: اختياري', viewRecovery) : null, row('👨‍👩‍👧', 'احفظه على هاتف وليّ الأمر', 'يمسح أبوك أو أمك الرمز فيُحفظ على هاتفه، دون تغيير حسابه', viewParent)),
      h('div', { class: 'ba-acts' },
        h('button', { class: 'ba-btn gold', type: 'button', onclick: () => { ID.patch({ savedKey: true }); show('أحسنت 👍', h('p', {}, 'مفتاحك محفوظ عندك. احتفظ به سراً.'), h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: close }, 'تم'))); } }, 'حفظته ✓'),
        back()));
  }

  function viewParent() {
    show('على هاتف وليّ الأمر 👨‍👩‍👧',
      h('p', {}, 'ليوجّه وليّ أمرك كاميرا هاتفه إلى الرمز ويفتح الرابط، ثم يضغط «احفظ». إن ضاع هاتفك تجد مفتاحك عنده.'),
      qrBox(linkFor('save', ID.meta().key), 'رمز حفظ المفتاح على هاتف وليّ الأمر'),
      h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: () => { ID.patch({ savedKey: true }); close(); } }, 'تم الحفظ ✓'), back()));
  }

  function viewEnter(prefill, typeOnly) {
    const lost = h('button', { class: 'ba-btn ghost', type: 'button', onclick: viewLost, hidden: !recOn(ID.meta().rec) }, '🛟 فقدتُ مفتاحي');
    ID.recConfig().then((c) => { lost.hidden = !recOn(c); }).catch(() => {});
    const input = h('input', { class: 'ba-input', type: 'text', placeholder: 'BYN-XXXX-XXXX-XXXX-XXXX', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'مفتاحك', value: prefill || '' });
    const err = h('p', { class: 'ba-err', 'aria-live': 'polite' });
    const go = h('button', { class: 'ba-btn', type: 'button' }, 'تحقّق ←');
    const check = async () => {
      err.textContent = '';
      if (!ID.normalizeKey(input.value)) { err.textContent = ERRORS.format; return; }
      go.disabled = true;
      const r = await ID.peek(input.value);
      go.disabled = false;
      if (!r.ok) { err.textContent = errText(r); return; }
      if (r.same && !ID.meta().revoked) { err.textContent = 'هذا الجهاز مرتبط بهذا المفتاح أصلاً.'; return; }
      viewConfirm(r, false);
    };
    go.addEventListener('click', check);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    const scanFirst = canScan() && !typeOnly && !prefill;
    show('انقل حسابي إلى هنا', scanFirst ? [h('p', {}, 'على جهازك الآخر: زر ☁️ ← «اربط جهازاً آخر»، فيظهر رمز. امسحه من هنا:'), h('button', { class: 'ba-btn gold big', type: 'button', onclick: viewScan }, '📷 امسح الرمز'), h('p', { class: 'ba-or' }, 'أو اكتب المفتاح')] : h('p', {}, 'اكتب مفتاح حسابك (يبدأ بـ BYN). الحروف الكبيرة والشرطات لا تهم:'), input, err, h('div', { class: 'ba-acts' }, go, back()), lost);
  }

  function viewConfirm(r, fromLink) {
    const has = ID.progressed();
    const merge = h('input', { type: 'checkbox', checked: true });
    const err = h('p', { class: 'ba-err', 'aria-live': 'polite' });
    const go = h('button', { class: 'ba-btn gold', type: 'button' }, 'اربط هذا الجهاز');
    go.addEventListener('click', async () => {
      go.disabled = true; err.textContent = '';
      const res = await ID.link(r.key, { keepLocal: !has || merge.checked });
      if (!res.ok) { go.disabled = false; err.textContent = errText(res); return; }
      show('تم الربط ✓', h('p', {}, 'وصل تقدّمك. نحدّث الصفحة…'));
      setTimeout(() => location.reload(), 900);
    });
    show('اربط هذا الجهاز',
      h('div', { class: 'ba-status' }, r.name ? `الحساب: «${r.name}»` : 'حساب بلا اسم مستعار بعد'),
      fromLink ? h('div', { class: 'ba-status warn' }, 'هل هذا مفتاحك أنت؟ لا تكمل إن أرسله لك شخص آخر: سيصبح تقدّمك القادم محفوظاً في حسابه.') : null,
      has ? h('label', { class: 'ba-check' }, merge, h('span', {}, 'ادمج تقدّم هذا الجهاز في الحساب (ألغِ الاختيار إن كان التقدّم هنا لشخص آخر).')) : null,
      err, h('div', { class: 'ba-acts' }, go, h('button', { class: 'ba-btn ghost', type: 'button', onclick: close }, 'إلغاء')));
  }

  function viewSaveForeign(key, name) {
    const label = h('input', { class: 'ba-input ba-name', type: 'text', maxlength: '30', 'aria-label': 'لمن هذا المفتاح', value: name || '' , placeholder: 'اسم صاحبه (مثلاً: سارة)' });
    show('حفظ مفتاح على هذا الهاتف 👨‍👩‍👧',
      h('p', {}, 'سيُحفظ هذا المفتاح هنا للاحتياط فقط، ولا يتغيّر حسابك.'),
      label,
      h('div', { class: 'ba-acts' },
        h('button', { class: 'ba-btn gold', type: 'button', onclick: () => {
          const list = readSaved().filter((x) => x.key !== key); list.push({ key, name: label.value.trim() || name || 'بلا اسم', at: Date.now() }); writeSaved(list);
          show('حُفظ ✓', h('p', {}, 'تجده هنا متى احتجته: زر ☁️ ← «مفاتيح محفوظة على هذا الجهاز».'), h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: close }, 'تم')));
        } }, 'احفظ'),
        h('button', { class: 'ba-btn ghost', type: 'button', onclick: close }, 'إلغاء')));
  }

  function viewSaved() {
    const list = readSaved();
    show('مفاتيح محفوظة 👨‍👩‍👧',
      list.length ? list.map((x) => {
        const holder = h('div', {});
        return h('div', { class: 'ba-row', style: 'cursor:default;flex-direction:column;align-items:stretch' },
          h('b', {}, x.name),
          h('div', { class: 'ba-acts' },
            h('button', { class: 'ba-btn', type: 'button', onclick: () => holder.replaceChildren(h('div', { class: 'ba-key' }, ID.formatKey(x.key)), qrBox(linkFor('k', x.key), 'رمز استعادة الحساب')) }, 'أظهر المفتاح'),
            h('button', { class: 'ba-btn ghost', type: 'button', onclick: () => { if (confirm(`إزالة مفتاح «${x.name}» من هذا الهاتف؟`)) { writeSaved(readSaved().filter((y) => y.key !== x.key)); viewSaved(); } } }, 'أزله')),
          holder);
      }) : h('p', {}, 'لا مفاتيح محفوظة.'),
      h('div', { class: 'ba-acts' }, back()));
  }

  function viewRotate() {
    const err = h('p', { class: 'ba-err' });
    const go = h('button', { class: 'ba-btn gold', type: 'button' }, 'غيّر المفتاح');
    go.addEventListener('click', async () => { go.disabled = true; const r = await ID.rotate(); if (r && r.ok) { viewSave(); if (r.unlinked) sheet.querySelector('.ba-head').after(h('div', { class: 'ba-status warn' }, 'فُكّت وسائل الاسترجاع المضافة حديثاً. أعد ربطها من «استرجاع الحساب».')); } else { go.disabled = false; err.textContent = errText(r); } });
    show('غيّر مفتاحي 🔄', h('p', {}, 'يتوقف المفتاح القديم فوراً على كل أجهزتك الأخرى، ومن رآه لا يستفيد منه. بعدها تربط أجهزتك بالمفتاح الجديد.'), err, h('div', { class: 'ba-acts' }, go, back()));
  }

  function viewSignOut() {
    const sure = h('input', { type: 'checkbox' });
    const err = h('p', { class: 'ba-err', 'aria-live': 'polite' });
    const go = h('button', { class: 'ba-btn danger', type: 'button', disabled: true }, 'أخرج وامحُ من هنا');
    sure.addEventListener('change', () => { go.disabled = !sure.checked; });
    go.addEventListener('click', async () => {
      go.disabled = true; err.textContent = '';
      const r = await ID.signOut();
      if (r && r.ok) location.replace(BASE);
      else { go.disabled = false; err.textContent = errText(r) + ' لم نمحُ شيئاً.'; }
    });
    show('أخرج من هذا الجهاز 🚪',
      h('p', {}, 'نتأكد أولاً أن كل تقدّمك وصل إلى حسابك، ثم نمحوه هو ومفتاحك من هذا الجهاز. تعود إليه من أي جهاز بمفتاح حسابك.'),
      h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn', type: 'button', onclick: viewSave }, '💾 احفظ المفتاح أولاً')),
      h('label', { class: 'ba-check' }, sure, h('span', {}, 'مفتاح حسابي محفوظ عندي (بدونه لا أعود إلى تقدّمي).')),
      err, h('div', { class: 'ba-acts' }, go, back()));
  }

  function viewDelete() {
    const input = h('input', { class: 'ba-input ba-name', type: 'text', 'aria-label': 'اكتب احذف للتأكيد', placeholder: 'اكتب: احذف' });
    const err = h('p', { class: 'ba-err' });
    const go = h('button', { class: 'ba-btn danger', type: 'button', disabled: true }, 'احذف نهائياً');
    input.addEventListener('input', () => { go.disabled = input.value.trim() !== 'احذف'; });
    go.addEventListener('click', async () => { go.disabled = true; const r = await ID.destroy(); if (r && r.ok) show('حُذف حسابك', h('p', {}, 'حُذفت بياناتك من الخادم نهائياً. تقدّمك على هذا الجهاز باقٍ.'), h('div', { class: 'ba-acts' }, h('button', { class: 'ba-btn gold', type: 'button', onclick: close }, 'تم'))); else { go.disabled = false; err.textContent = errText(r); } });
    show('احذف حسابي 🗑️', h('p', {}, 'يُحذف حسابك وتقدّمك المحفوظ في الخادم نهائياً ولا يمكن استرجاعه. نتائجك في قائمة الأوائل تُدار على حدة.'), input, err, h('div', { class: 'ba-acts' }, go, back()));
  }

  /* ---------------- شريط التنبيه ---------------- */
  let bar = null;
  function notice(text, actions) {
    bar && bar.remove();
    bar = h('div', { class: 'ba-bar', role: 'status' }, text, h('div', { class: 'ba-acts' }, actions.map(([label, cls, fn]) => h('button', { class: 'ba-btn ' + cls, type: 'button', onclick: () => { bar.remove(); bar = null; fn && fn(); } }, label))));
    document.body.append(bar);
  }

  let interacted = false;
  ['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => { interacted = true; }, { capture: true, once: true }));
  ID.on((e) => {
    if (e.type === 'changed') {
      if (veil || !(e.keys || []).some((k) => PAGE_KEYS.includes(k))) return;
      let last = 0; try { last = +sessionStorage.getItem('bayan.id.reloaded') || 0; } catch { /* */ }
      if (!interacted && Date.now() - last > 20000) { try { sessionStorage.setItem('bayan.id.reloaded', String(Date.now())); } catch { /* */ } location.reload(); return; }
      notice('وصل تقدّم من جهازك الآخر.', [['حدّث الصفحة', 'gold', () => location.reload()], ['لاحقاً', 'ghost']]);
    } else if (e.type === 'revoked') {
      notice('غُيّر مفتاحك من جهاز آخر (أو استُرجع الحساب). تقدّمك هنا باقٍ.', [['أدخل المفتاح الجديد', 'gold', () => viewEnter()], ['لاحقاً', 'ghost']]);
    }
  });
  // تذكير هادئ بحفظ المفتاح: مرة كل أسبوع على الأكثر، وليس أثناء اختبار أو نافذة مفتوحة
  setTimeout(() => {
    const m = ID.meta();
    if (!m.registered || m.savedKey || m.revoked || veil || bar) return;
    if (Date.now() - (m.remindedAt || 0) < 7 * 864e5) return;
    if (document.querySelector('.overlay, .bt-veil, .bt-bub, .quizbar')) return;
    ID.patch({ remindedAt: Date.now() });
    notice('💾 احفظ مفتاح حسابك حتى لا تضيع جهودك إن ضاع هاتفك.', [['احفظه', 'gold', () => viewSave()], ['لاحقاً', 'ghost']]);
  }, 6000);

  /* ---------------- الزر والروابط ---------------- */
  const header = document.querySelector('header.top, .top');
  if (header) {
    const btn = h('button', { class: 'iconbtn ba-open', type: 'button', 'aria-label': 'حسابي وأجهزتي', title: 'حسابي وأجهزتي', onclick: main }, '☁️');
    const theme = header.querySelector('[data-theme-toggle]');
    theme ? header.insertBefore(btn, theme) : header.append(btn);
    // زر صورتي في الترويسة: الصورة المختارة (أو رمز شخص) ويفتح اختيار الصورة
    const pr = readProfile(), av = pr && /^[sthdrmf]\d\d$/.test(pr.avatar || '') ? pr.avatar : '';
    const me = h('button', { class: 'iconbtn ba-open ba-me', type: 'button', 'aria-label': 'صورتي', title: 'صورتي', onclick: viewAvatar },
      av ? h('img', { src: BASE + 'img/avatars/' + av + '.webp', alt: '', width: 30, height: 30, style: 'border-radius:50%;object-fit:cover;display:block' }) : '👤');
    header.insertBefore(me, btn);
    if (header.children.length >= 6) header.classList.add('ba-tight');   // على الهاتف: يكفي الشعار حين تزدحم الأزرار
  }
  const incoming = location.hash.match(/^#(k|save)=([A-Za-z0-9-]+)$/);
  if (incoming) {
    history.replaceState(null, '', location.pathname + location.search);   // لا يبقى المفتاح في شريط العنوان ولا في السجل
    const [, kind, code] = incoming;
    show('لحظة…', h('p', {}, 'نتحقق من المفتاح…'));
    ID.peek(code).then((r) => {
      if (!r.ok) return show('تعذّر', h('p', { class: 'ba-err' }, errText(r)), h('div', { class: 'ba-acts' }, back()));
      if (kind === 'save') return viewSaveForeign(r.key, r.name);
      if (r.same && !ID.meta().revoked) return show('مرتبط أصلاً', h('p', {}, 'هذا الجهاز مرتبط بهذا الحساب.'), h('div', { class: 'ba-acts' }, back()));
      viewConfirm(r, true);
    });
  }
  window.BayanAccount = { open: main, lost: viewLost };
})();
