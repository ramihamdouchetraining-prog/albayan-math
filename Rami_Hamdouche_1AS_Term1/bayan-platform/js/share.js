/* =====================================================================
   منصة البيان — «شارك المنصة» + برنامج «سفير البيان»
   ---------------------------------------------------------------------
   ملف مستقل (يحقن أنماطه بنفسه) يُضاف إلى أي صفحة:  <script src="js/share.js" defer></script>
   • يضع زر 📤 في الشريط العلوي، ويفتح ورقة مشاركة:
       1) من أنت؟ تلميذ / أستاذ  (يُحفظ الاختيار؛ صفحات الأساتذة تبدأ بـ«أستاذ»)
       2) رسالة جاهزة مدروسة لكل جمهور (عدة زوايا: التحدّي، المنفعة، الجماعة…) قابلة للتعديل
       3) القناة: واتساب، تيليغرام، فيسبوك، X، نسخ، مشاركة النظام، وملصق QR يُطبع للقسم
   • سفير البيان: لكل جهاز رمز إحالة (?r=…). كل زائر جديد يدخل عبر رابطك يُحتسب مرة واحدة،
     فترى «دخل عبر رابطك N» مع لقب يكبر. لا أسماء ولا حسابات.
   • الخادم (اختياري): supabase/007_share.sql — إن لم يُنفَّذ بعد تعمل المشاركة كلها ويغيب العدّاد فقط.
   • للاستدعاء من صفحات أخرى:  BayanShare.open({ role: 'teacher', text: '…', path: 'asatida.html#id' })

   قواعد كتابة الرسائل (لمن يعدّلها): جملة أولى تشدّ القارئ، منفعة محددة لا وعود عامة،
   «مجاني وبلا تسجيل» دائماً، دعوة واحدة واضحة للفعل، ولا مبالغة: الصدق هو ما يجعلها تُعاد مشاركتها.
   ===================================================================== */
(() => {
  'use strict';
  if (window.BayanShare) return;
  const SITE = 'https://albayan-math.vercel.app';
  const cfg = (window.BAYAN && window.BAYAN.config) || {};
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const LS = { role: 'bayan.share.role', ref: 'bayan.share.ref', came: 'bayan.share.came', dev: 'bayan.device' };
  const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* */ } };
  const rnd = (n) => Array.from({ length: n }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
  const myRef = () => { let r = get(LS.ref); if (!r) { r = rnd(7); set(LS.ref, r); } return r; };
  const device = () => { let d = get(LS.dev); if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : 'd' + Date.now() + rnd(8)); set(LS.dev, d); } return d; };
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k);
    return n;
  };
  const rpc = async (fn, body) => {
    if (!cfg.supabaseUrl || !cfg.supabaseKey) throw new Error('offline');
    const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, { method: 'POST', body: JSON.stringify(body),
      headers: { apikey: cfg.supabaseKey, Authorization: 'Bearer ' + cfg.supabaseKey, 'Content-Type': 'application/json' } });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };

  /* ------------------------------------------------ الرسائل: لكل جمهور عدة زوايا */
  // to = الصفحة التي يقود إليها الرابط؛ {link} يُستبدل بالرابط (مع رمز الإحالة)
  const MSG = {
    student: [
      { k: 'challenge', label: '🎯 تحدَّ صديقك', to: 'khata.html',
        text: '🎯 تحدّي لك: حلّ رياضيات يبدو صحيحاً 100%… وفيه خطأ واحد مخفي.\nأنا حاولت، دورك الآن: هل تصطاده من أول محاولة؟ 👇\n{link}' },
      { k: 'bac', label: '🎓 لمن يحضّر البكالوريا', to: 'bac.html',
        text: 'لقيت منصة مجانية للرياضيات في البكالوريا، بلا تسجيل ولا إشهار:\n✅ اختبار قصير يحدد لك نقاط ضعفك بالضبط\n✅ بكالوريات تجريبية بالتصحيح وسلّم التنقيط\n✅ باك أبيض وطني وترتيب بين الولايات\nجرّبها 10 دقائق وقل لي رأيك 👇\n{link}' },
      { k: 'rihla', label: '🧭 رحلة البكالوريا', to: 'rihla.html',
        text: 'لعبة رياضيات للبكالوريا، مجانية وبلا تسجيل: 13 وحدة حسب شعبتك، تحديات بمستوى الامتحان، وتمرين بكالوريا بسلّم تنقيط في آخر كل وحدة.\nجرّب وحدة واحدة وقل لي علامتك 👇\n{link}' },
      { k: 'group', label: '👥 لمجموعة القسم', to: 'index.html',
        text: 'يا جماعة القسم 👋\nنراجعو الرياضيات مع بعض؟ كل واحد يدير الاختبار التشخيصي (10 دقايق) ونشوفو شكون يجيب أحسن نتيجة 🔥\nمجاني وبلا تسجيل 👇\n{link}' },
      { k: 'am', label: '🗺️ لتلميذ الرابعة متوسط', to: '4am.html',
        text: 'للرابعة متوسط: لعبة رياضيات مجانية على خريطة من 14 محطة، فيها تحديات تلعبها بأصابعك، وشرح لكل إجابة، ومحاكاة قبل شهادة التعليم المتوسط.\nبلا تسجيل 👇\n{link}' },
      { k: 'first', label: '📘 لتلميذ السنة الأولى', to: '1as.html',
        text: 'للسنة الأولى ثانوي: منصة رياضيات مجانية فيها خطة مراجعة بصفحات الكتاب، وسباق الـ10 دقائق، وحل مفصّل لكل سؤال يشرح لك الفخّ الذي وقعت فيه.\nبلا تسجيل 👇\n{link}' },
      { k: 'rihla1', label: '🧭 رحلة الأولى ثانوي', to: 'rihla-1as.html',
        text: 'لعبة رياضيات للسنة الأولى ثانوي، مجانية وبلا تسجيل: ثلاث وحدات من الفصل الأول، فخاخ شائعة، تمارين من الكتاب، ومبارزة بينك وبين صديقك على الأسئلة نفسها.\nجرّب وحدة واحدة وقل لي علامتك 👇\n{link}' },
    ],
    teacher: [
      { k: 'library', label: '📚 لزملائي الأساتذة', to: 'asatida.html',
        text: 'زملائي الأفاضل،\nمكتبة مجانية لمواضيع الرياضيات بـ LaTeX، من الرابعة متوسط إلى البكالوريا: فروض واختبارات وبكالوريات تجريبية مع التصحيح وسلّم التنقيط، تُفتح في Overleaf بنقرة.\nوفيها مُركِّب يصنع فرضك من أكثر من 400 تمرين محلول. قد تختصر عليكم كثيراً من وقت التحضير 👇\n{link}' },
      { k: 'class', label: '🧑‍🏫 لتلاميذ قسمي', to: 'index.html',
        text: 'أبنائي التلاميذ،\nللمراجعة في الرياضيات: منصة مجانية بلا تسجيل، فيها اختبار قصير يبيّن لكل واحد منكم ما يحتاج إلى مراجعته، وتمارين بحلول مفصّلة.\nخصّصوا لها ربع ساعة اليوم، وسنتحدث عنها في الحصة القادمة 👇\n{link}' },
      { k: 'waraqa', label: '📱 الورقة الذكية', to: 'asatida.html',
        text: 'تجربة أعجبتني وأشاركها معكم:\nورقة امتحان في آخرها رمز QR، يصحّح به التلميذ ورقته بنفسه بسلّم التنقيط، ويصلني تقرير مجهول الأسماء عمّا أخفق فيه القسم، قبل أن أصحّح ورقة واحدة.\nمجانية لمن يريد تجربتها 👇\n{link}' },
      { k: 'contrib', label: '🤝 دعوة للمساهمة', to: 'asatida-musahama.html',
        text: 'زملائي، مواضيعنا التي تعبنا في كتابتها تستحق أن ينتفع بها غيرنا.\nهذه مكتبة مجانية تنشر موضوعك باسمك، بأي صنف LaTeX تكتب به، بعد التحقق من تصريفه. صدقة علم جارية بإذن الله 👇\n{link}' },
    ],
  };
  const RANKS = [[0, 'ابدأ بأول مشاركة'], [1, 'مبادر 🌱'], [5, 'سفير البيان 🎖'], [15, 'سفير ذهبي 🏅'], [40, 'سفير الولاية 🏆']];
  const rankOf = (n) => RANKS.filter(([m]) => n >= m).pop()[1];
  const nextOf = (n) => (RANKS.find(([m]) => m > n) || [])[0];

  /* ------------------------------------------------ الروابط */
  const linkTo = (path, ch) => {
    const u = new URL(path || 'index.html', SITE + '/');
    u.searchParams.set('r', myRef());
    if (ch) u.searchParams.set('s', ch);
    return u.href.replace('/index.html', '/');
  };
  const fill = (text, path, ch) => (text.includes('{link}') ? text.replace('{link}', linkTo(path, ch)) : `${text}\n${linkTo(path, ch)}`);

  /* ------------------------------------------------ الزائر القادم عبر رابط إحالة */
  (function arrival() {
    const q = new URLSearchParams(location.search), r = q.get('r');
    if (!r) return;
    if (/^[a-z0-9]{6,10}$/.test(r) && r !== get(LS.ref) && !get(LS.came)) {
      set(LS.came, r);
      rpc('share_visit', { p_ref: r, p_device: device(), p_src: (q.get('s') || '').slice(0, 12) }).catch(() => {});
    }
    q.delete('r'); q.delete('s');                 // رابط نظيف في شريط العنوان
    const s = q.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  })();

  /* ------------------------------------------------ الواجهة */
  const CSS = `
  .bs-dlg{border:0;padding:0;border-radius:18px;width:min(560px,96vw);max-height:94vh;background:var(--card,#fff);color:var(--ink,#111);box-shadow:0 24px 70px rgba(0,0,0,.4);font-family:inherit}
  .bs-dlg::backdrop{background:rgba(11,37,69,.6)}
  .bs-head{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:var(--navy,#0B2545);color:#fff}
  .bs-head b{font-size:18px}.bs-head button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;padding:4px 8px}
  .bs-body{padding:14px 16px 18px;display:grid;gap:12px;overflow:auto;max-height:calc(94vh - 54px)}
  .bs-amb{display:flex;gap:10px;align-items:center;justify-content:space-between;background:linear-gradient(135deg,color-mix(in srgb,var(--gold,#E9A93B) 22%,var(--card,#fff)),var(--card,#fff));border:1px solid color-mix(in srgb,var(--gold,#E9A93B) 50%,transparent);border-radius:12px;padding:10px 12px}
  .bs-amb b{font-size:15px}.bs-amb small{display:block;color:var(--muted,#667);font-size:12.5px}.bs-amb .n{font:800 26px/1 var(--head,inherit);color:var(--teal,#0E7C86)}
  .bs-roles,.bs-angles{display:flex;flex-wrap:wrap;gap:8px}
  .bs-roles button,.bs-angles button{border:1.5px solid var(--line-2,#ccd);background:var(--card,#fff);color:var(--ink,#111);border-radius:999px;padding:7px 14px;font:inherit;font-size:14px;cursor:pointer}
  .bs-roles button{flex:1;font-weight:700;font-size:15px}
  .bs-roles button[aria-pressed=true],.bs-angles button[aria-pressed=true]{background:var(--teal,#0E7C86);border-color:var(--teal,#0E7C86);color:#fff}
  .bs-body textarea{width:100%;min-height:150px;font:inherit;font-size:14.5px;line-height:1.8;padding:10px 12px;border-radius:12px;border:1px solid var(--line-2,#ccd);background:var(--bg-2,#f5f6f8);color:var(--ink,#111);resize:vertical;box-sizing:border-box}
  .bs-ch{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px}
  .bs-ch a,.bs-ch button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;border-radius:12px;border:0;font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;text-decoration:none;color:#fff}
  .bs-wa{background:#1FA855}.bs-tg{background:#229ED9}.bs-fb{background:#1877F2}.bs-x{background:#111}.bs-cp{background:var(--navy,#0B2545)}.bs-nat{background:var(--teal,#0E7C86)}.bs-qr{background:var(--gold,#E9A93B);color:#0B2545 !important}
  .bs-tip{margin:0;font-size:12.5px;color:var(--muted,#667);min-height:1.3em}
  .bs-lbl{margin:0;font-weight:700;font-size:13.5px;color:var(--navy,#0B2545)}
  @media (prefers-color-scheme:dark){.bs-lbl{color:inherit}}
  `;
  let styled = false;
  const style = () => { if (!styled) { document.head.append(el('style', {}, CSS)); styled = true; } };

  function open(opts = {}) {
    style();
    let role = opts.role || get(LS.role) || (/asatida|waraqa/.test(page) ? 'teacher' : 'student');
    let angle = 0, custom = opts.text ? { label: 'هذه الصفحة', to: opts.path || page, text: opts.text } : null;
    const dlg = el('dialog', { class: 'bs-dlg', 'aria-label': 'شارك منصة البيان' });
    const close = () => { dlg.close(); dlg.remove(); };
    const own = { 'rihla.html': 'rihla', 'rihla-1as.html': 'rihla1' }[page];
    if (own && role === 'student' && !custom) angle = Math.max(0, MSG.student.findIndex((m) => m.k === own));
    const ta = el('textarea', { dir: 'auto', 'aria-label': 'نص الرسالة' });
    const tip = el('p', { class: 'bs-tip', role: 'status' });
    const roles = el('div', { class: 'bs-roles', role: 'group', 'aria-label': 'من أنت؟' });
    const angles = el('div', { class: 'bs-angles', role: 'group', 'aria-label': 'زاوية الرسالة' });
    const amb = el('div', { class: 'bs-amb' });
    const list = () => [...(custom ? [custom] : []), ...MSG[role]];
    const cur = () => list()[angle] || list()[0];
    const body = (ch) => fill(ta.dataset.dirty ? ta.value.replace(/https:\/\/albayan-math\.vercel\.app\S*/g, '{link}') : cur().text, cur().to, ch);
    const paint = () => {
      roles.replaceChildren(...[['student', '🎒 أنا تلميذ'], ['teacher', '🧑‍🏫 أنا أستاذ']].map(([r, l]) =>
        el('button', { type: 'button', 'aria-pressed': String(role === r), onclick: () => { role = r; set(LS.role, r); angle = 0; delete ta.dataset.dirty; paint(); } }, l)));
      angles.replaceChildren(...list().map((m, i) => el('button', { type: 'button', 'aria-pressed': String(angle === i),
        onclick: () => { angle = i; delete ta.dataset.dirty; paint(); } }, m.label)));
      ta.value = fill(cur().text, cur().to);
    };
    ta.addEventListener('input', () => { ta.dataset.dirty = '1'; });
    const log = (ch) => { rpc('share_log', { p_ref: myRef(), p_role: role, p_channel: ch, p_angle: cur().k || 'page' }).catch(() => {}); };
    const go = (ch, url) => () => { log(ch); window.open(url(), '_blank', 'noopener'); };
    const copy = async (txt, done) => { try { await navigator.clipboard.writeText(txt); tip.textContent = done; } catch { ta.select(); tip.textContent = 'حدّد النص وانسخه يدوياً.'; } };
    const E = encodeURIComponent;
    const channels = el('div', { class: 'bs-ch' },
      el('button', { class: 'bs-wa', type: 'button', onclick: go('wa', () => 'https://wa.me/?text=' + E(body('wa'))) }, 'واتساب'),
      el('button', { class: 'bs-tg', type: 'button', onclick: go('tg', () => { const t = body('tg'), u = linkTo(cur().to, 'tg'); return `https://t.me/share/url?url=${E(u)}&text=${E(t.replace(u, '').trim())}`; }) }, 'تيليغرام'),
      el('button', { class: 'bs-fb', type: 'button', onclick: async () => { await copy(body('fb'), 'نُسخت الرسالة: الصقها في منشورك على فيسبوك.'); go('fb', () => 'https://www.facebook.com/sharer/sharer.php?u=' + E(linkTo(cur().to, 'fb')))(); } }, 'فيسبوك'),
      el('button', { class: 'bs-x', type: 'button', onclick: go('x', () => 'https://twitter.com/intent/tweet?text=' + E(body('x'))) }, 'X'),
      el('button', { class: 'bs-cp', type: 'button', onclick: () => { log('copy'); copy(body('cp'), 'نُسخت الرسالة مع الرابط ✓ الصقها حيث تشاء (إنستغرام، تيك توك، مسنجر…).'); } }, '📋 نسخ'),
      navigator.share ? el('button', { class: 'bs-nat', type: 'button', onclick: async () => { log('native'); try { await navigator.share({ title: 'منصة البيان', text: body('os') }); } catch { /* أُلغي */ } } }, '📤 تطبيق آخر') : null,
      // الملصق يُحسب عند النقر ليتبع الدور والزاوية المختارين
      el('button', { class: 'bs-qr', type: 'button', onclick: go('poster', () => `/mulsaq.html?to=${E(cur().to.split('#')[0])}&role=${role}&r=${myRef()}`) }, '🖨 ملصق QR'));
    dlg.append(
      el('div', { class: 'bs-head' }, el('b', {}, '📤 شارك منصة البيان'), el('button', { type: 'button', 'aria-label': 'إغلاق', onclick: close }, '✕')),
      el('div', { class: 'bs-body' }, amb, roles,
        el('p', { class: 'bs-lbl' }, 'اختر رسالتك (يمكنك تعديلها):'), angles, ta,
        el('p', { class: 'bs-lbl' }, 'أرسلها عبر:'), channels, tip));
    document.body.append(dlg); paint(); dlg.showModal();
    dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
    dlg.addEventListener('close', () => dlg.remove());
    // سفير البيان
    const ambPaint = (n) => {
      const nx = nextOf(n);
      amb.replaceChildren(el('div', {}, el('b', {}, n ? `لقبك: ${rankOf(n)}` : 'كن سفيراً للبيان'),
        el('small', {}, n ? (nx ? `بقي ${nx - n} للّقب التالي. كل زميل يدخل عبر رابطك يُحتسب.` : 'بارك الله فيك: نفعت كثيرين.')
          : 'كل من يدخل المنصة عبر رابطك يُحتسب لك. أول مشاركة تجعلك «مبادراً».')),
        el('div', { class: 'n', title: 'عدد من دخلوا عبر رابطك' }, String(n)));
    };
    ambPaint(0);
    rpc('share_stats', { p_ref: myRef() }).then((r) => ambPaint((r && r.visits) || 0)).catch(() => {});
  }

  /* ------------------------------------------------ زر الشريط العلوي */
  function mount() {
    const bar = document.querySelector('header.top');
    if (!bar || bar.querySelector('.bs-open')) return;
    const b = el('button', { class: 'iconbtn bs-open', type: 'button', 'aria-label': 'شارك المنصة', title: 'شارك المنصة', onclick: () => open() }, '📤');
    const anchor = bar.querySelector('[data-theme-toggle]');
    anchor ? anchor.before(b) : bar.append(b);
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mount) : mount();
  window.BayanShare = { open, linkTo, myRef, MSG };
})();
