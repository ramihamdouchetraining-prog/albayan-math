/* منصة البيان — الجولة التعريفية التفاعلية (محرّك خفيف بلا مكتبات)
   - شاشة «من أنت؟» في الزيارة الأولى، ثم مسار قصير خاص بكل دور، يرويه زيد أو ريم أو الأستاذ إدريس.
   - إطار مضيء حول العنصر + فقاعة شرح؛ بعض الخطوات تطلب من المشترك أن يضغط بنفسه.
   - «تخطّ» في كل خطوة (و Esc)، والحالة محفوظة على الجهاز، وزر «؟» يعيد جولة الصفحة متى شاء.
   الاستعمال: <script src="js/tour.js" data-page="home|bac|asatida|murakkib" defer></script>
   ومحتوى الجولات في js/tours.js (يُحمَّل قبله). */
(function () {
  'use strict';
  const PAGE = (document.currentScript && document.currentScript.dataset.page) || 'home';
  const KEY = 'bayan.tour';
  const ROOT = (document.currentScript && document.currentScript.src.replace(/js\/tour\.js.*$/, '')) || '';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CAST = {
    zaid: { n: 'زيد', c: '#3d8bf0' }, reem: { n: 'ريم', c: '#d6458f' }, idris: { n: 'الأستاذ إدريس', c: '#0E7C86' },
    // أبطال الرابعة متوسط: رسوم SVG من js/4am/heroes.js (إن لم تُحمَّل نعرض الأستاذ إدريس)
    labib: { n: 'لَبيب', c: '#3d8bf0', svg: 1 }, nuha: { n: 'نُهى', c: '#8e5bd6', svg: 1 }, dhaki: { n: 'المنبّه ذَكي', c: '#0E7C86', svg: 1 },
  };
  const HELP_OFF = document.currentScript && document.currentScript.dataset.help === '0';
  const DEFS = (window.BAYAN_TOURS = window.BAYAN_TOURS || {});

  /* ---------------- الحالة ---------------- */
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
  let S = load();
  S.done = S.done || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* وضع خاص: لا بأس */ } };
  const returning = () => { try { return Object.keys(localStorage).some((k) => k.startsWith('bayan.') && k !== KEY && k !== 'bayan.theme'); } catch { return false; } };

  /* ---------------- الأنماط ---------------- */
  const CSS = `
.bt-spot{position:fixed;z-index:2147483000;pointer-events:none;border-radius:16px;box-shadow:0 0 0 9999px rgba(5,15,30,.66);outline:3px solid #E9A93B;outline-offset:2px;transition:all .32s cubic-bezier(.2,.8,.2,1)}
.bt-spot.bt-none{outline:0;width:0!important;height:0!important;left:50%!important;top:50%!important}
.bt-spot:not(.bt-none)::after{content:"";position:absolute;inset:-8px;border-radius:20px;border:3px solid rgba(233,169,59,.8);animation:bt-pulse 1.6s ease-out infinite}
@keyframes bt-pulse{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(1.08)}}
.bt-bub{position:fixed;z-index:2147483001;width:min(380px,calc(100vw - 24px));background:#FFFDF8;color:#142238;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.35);padding:16px 16px 14px;direction:rtl;font-family:"Segoe UI","Noto Sans Arabic",Tahoma,sans-serif;transition:top .32s cubic-bezier(.2,.8,.2,1),left .32s cubic-bezier(.2,.8,.2,1),opacity .2s;border-top:5px solid var(--bt-c,#E9A93B)}
.bt-bub:focus{outline:none}
.bt-who{display:flex;align-items:center;gap:12px;margin-bottom:8px}
.bt-who .bt-av{width:62px;height:68px;object-fit:cover;object-position:top;border-radius:50%;background:#F7F4EC;box-shadow:0 0 0 3px var(--bt-c,#E9A93B);flex:none;display:block;overflow:hidden}
.bt-svg svg{width:100%;height:100%;display:block}
.bt-tasks{background:var(--card,#fff);color:var(--ink,#142238);border:1px solid var(--line,#E6DECC);border-radius:20px;padding:16px;margin:14px 0;box-shadow:var(--shadow-1,none);direction:rtl;position:relative}
.bt-tasks h2{margin:0;font:700 22px/1.3 Amiri,"Noto Naskh Arabic",serif;color:var(--navy,#0B2545)}
.bt-tasks .bt-th{display:flex;align-items:center;gap:12px;margin-bottom:10px}
.bt-tasks .bt-th .bt-av{width:52px;height:56px;border-radius:50%;object-fit:cover;object-position:top;background:#F7F4EC;flex:none;overflow:hidden}
.bt-tasks .bt-th small{display:block;color:var(--muted,#6a7489);font-size:13px}
.bt-ring{margin-inline-start:auto;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;flex:none;background:conic-gradient(#E9A93B calc(var(--p)*1turn),var(--line,#E6DECC) 0);position:relative}
.bt-ring::before{content:"";position:absolute;inset:6px;border-radius:50%;background:var(--card,#fff)}
.bt-ring b{position:relative;font:700 14px "Segoe UI",Tahoma,sans-serif;color:var(--navy,#0B2545)}
.bt-tl{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.bt-tl a{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid var(--line,#E6DECC);background:var(--card-2,#FBF8F1);color:inherit;text-decoration:none;font-weight:600;font-size:15px}
.bt-tl a:hover{border-color:#E9A93B}
.bt-tl i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;border:2px solid var(--line-2,#d6ccb6);font-size:14px;flex:none}
.bt-tl li.ok a{opacity:.75}.bt-tl li.ok i{background:#2A9D8F;border-color:#2A9D8F;color:#fff}
.bt-tl li.ok span{text-decoration:line-through}
.bt-tl a small{margin-inline-start:auto;color:var(--muted,#6a7489);font-weight:500}
.bt-x{position:absolute;top:10px;inset-inline-end:10px;border:0;background:none;color:var(--muted,#6a7489);font-size:18px;cursor:pointer;padding:4px 8px;border-radius:8px}
.bt-chip{position:fixed;inset-inline-end:68px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:40;border:0;border-radius:999px;background:#FFFDF8;color:#0B2545;font:700 13px "Segoe UI",Tahoma,sans-serif;padding:8px 12px;box-shadow:0 6px 18px rgba(0,0,0,.2);cursor:pointer;border:2px solid #E9A93B}
.bt-chip.bt-up{bottom:calc(82px + env(safe-area-inset-bottom,0px))}
.bt-pop{position:fixed;inset-inline-end:14px;bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:41;width:min(360px,calc(100vw - 28px));margin:0;box-shadow:0 16px 40px rgba(0,0,0,.28)}
.bt-pop.bt-up{bottom:calc(136px + env(safe-area-inset-bottom,0px))}
.bt-who b{display:block;font-size:13px;color:var(--bt-c,#0E7C86)}
.bt-who h3{margin:2px 0 0;font:700 21px/1.35 Amiri,"Noto Naskh Arabic",serif;color:#0B2545}
.bt-txt{margin:0;font-size:15px;line-height:1.85;color:#2b3a52}
.bt-do{margin:10px 0 0;font-size:13px;font-weight:700;color:#0b5c56;background:#e5f5f2;border-radius:10px;padding:6px 10px}
.bt-foot{display:flex;align-items:center;gap:8px;margin-top:12px}
.bt-dots{display:flex;gap:4px;margin-inline-end:auto}
.bt-dots i{width:7px;height:7px;border-radius:50%;background:#e2d9c4}.bt-dots i.on{background:#E9A93B;width:18px;border-radius:5px}
.bt-btn{font:700 14px "Segoe UI",Tahoma,sans-serif;border:0;border-radius:12px;padding:9px 14px;cursor:pointer;background:#0B2545;color:#fff}
.bt-btn.bt-gold{background:#E9A93B;color:#1d1405}.bt-btn.bt-ghost{background:transparent;color:#6a7489;padding:9px 6px}
.bt-btn:focus-visible{outline:3px solid #0E7C86;outline-offset:2px}
.bt-arrow{position:absolute;width:16px;height:16px;background:#FFFDF8;transform:rotate(45deg)}
.bt-veil{position:fixed;inset:0;z-index:2147483000;background:rgba(5,15,30,.72);display:grid;place-items:center;padding:16px;direction:rtl}
.bt-card{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#FFFDF8;color:#142238;border-radius:26px;padding:22px 20px 18px;box-shadow:0 30px 80px rgba(0,0,0,.45);text-align:center;font-family:"Segoe UI","Noto Sans Arabic",Tahoma,sans-serif;border-top:6px solid #E9A93B}
.bt-cast{display:flex;justify-content:center;align-items:flex-end;margin:-4px 0 6px}
.bt-cast img{width:84px;height:92px;object-fit:cover;object-position:top;border-radius:50%;background:#F7F4EC;box-shadow:0 0 0 4px #fff,0 8px 20px rgba(0,0,0,.15);margin:0 -6px}
.bt-cast img:nth-child(2){width:100px;height:110px;position:relative;z-index:1}
.bt-card h2{margin:6px 0 4px;font:700 30px/1.3 Amiri,"Noto Naskh Arabic",serif;color:#0B2545}
.bt-card p{margin:0 0 14px;color:#3b4a62;line-height:1.8}
.bt-roles{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bt-role{display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 8px;border-radius:16px;border:2px solid #E6DECC;background:#fff;cursor:pointer;font:700 15px "Segoe UI",Tahoma,sans-serif;color:#0B2545;transition:transform .15s,border-color .15s}
.bt-role span{font-size:28px;line-height:1.2}.bt-role small{font-weight:500;font-size:12px;color:#6a7489}
.bt-role:hover,.bt-role:focus-visible{border-color:#E9A93B;transform:translateY(-2px);outline:none}
.bt-skipall{margin-top:12px;background:none;border:0;color:#6a7489;font:600 14px "Segoe UI",Tahoma,sans-serif;cursor:pointer;text-decoration:underline}
.bt-help{position:fixed;inset-inline-end:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:40;width:46px;height:46px;border-radius:50%;border:0;background:#0B2545;color:#E9A93B;font:700 22px/1 "Segoe UI",Tahoma,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer}
.bt-help:focus-visible{outline:3px solid #E9A93B;outline-offset:2px}
.bt-help.bt-up{bottom:calc(78px + env(safe-area-inset-bottom,0px))}
.bt-hint{position:fixed;inset-inline-end:14px;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:41;width:min(320px,calc(100vw - 28px));background:#FFFDF8;color:#142238;border-radius:18px;box-shadow:0 16px 40px rgba(0,0,0,.25);padding:12px 14px;direction:rtl;font-family:"Segoe UI",Tahoma,sans-serif;display:flex;gap:10px;align-items:center;border-top:4px solid #E9A93B}
.bt-hint.bt-up{bottom:calc(134px + env(safe-area-inset-bottom,0px))}
.bt-hint .bt-av{width:46px;height:50px;object-fit:cover;object-position:top;border-radius:50%;background:#F7F4EC;flex:none;overflow:hidden}
.bt-hint p{margin:0 0 6px;font-size:14px;line-height:1.6}.bt-hint .bt-foot{margin:0}
.bt-in{animation:bt-in .28s cubic-bezier(.2,.8,.2,1)}
@keyframes bt-in{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.bt-spot,.bt-bub{transition:none}.bt-spot::after,.bt-in{animation:none}}
@media print{.bt-help,.bt-hint,.bt-spot,.bt-bub,.bt-veil{display:none!important}}`;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);

  /* ---------------- أدوات ---------------- */
  const h = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v != null) n.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null) n.append(k.nodeType ? k : document.createTextNode(k));
    return n;
  };
  const bust = (who, mood) => `${ROOT}img/cast/${who}-${mood || 'happy'}-bust.webp`;
  const heroOk = (who) => CAST[who] && (!CAST[who].svg || (window.BAYAN && typeof window.BAYAN.hero === 'function'));
  const castOf = (who) => (heroOk(who) ? who : 'idris');
  function avatar(who, mood, cls) {
    who = castOf(who);
    if (CAST[who].svg) {
      const d = h('span', { class: 'bt-av bt-svg ' + (cls || ''), 'aria-hidden': 'true' });
      d.innerHTML = window.BAYAN.hero(who, ['idle', 'happy', 'sad', 'think'].includes(mood) ? mood : 'happy', { bust: true });
      return d;
    }
    return h('img', { class: 'bt-av ' + (cls || ''), src: bust(who, mood), alt: '' });
  }
  const j = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch { return {}; } };
  const n = (o) => (o && typeof o === 'object' ? Object.keys(o).length : 0);
  const visible = (el) => {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden]');
  };
  const find = (sel) => {
    if (!sel) return null;
    for (const s of [].concat(sel)) { const el = [...document.querySelectorAll(s)].find(visible); if (el) return el; }
    return null;
  };
  const waitFor = (sel, ms) => new Promise((res) => {
    const t0 = Date.now();
    (function poll() {
      const el = find(sel);
      if (el) return res(el);
      if (ms != null && Date.now() - t0 > ms) return res(null);
      setTimeout(poll, 180);
    })();
  });

  /* ---------------- المشغّل ---------------- */
  let run = null; // {id, def, i, spot, bub, el, off}

  function stop(markDone) {
    if (!run) return;
    const { id } = run;
    run.off && run.off();
    run.spot && run.spot.remove();
    run.bub && run.bub.remove();
    run = null;
    if (markDone) { S.done[id] = 1; }
    if (S.resume && S.resume.tour === id) S.resume = null;
    save();
    removeEventListener('keydown', onKey, true);
    helpBtn();
  }

  function skip() {
    if (!run) return;
    S.skipped = 1;
    S.resume = null;
    stop(true);
    toast('لا بأس 👍 زر «؟» أسفل الشاشة يعيد الجولة متى شئت.');
  }

  function toast(msg) {
    const t = h('div', { class: 'bt-hint bt-in', role: 'status' }, h('p', {}, msg));
    t.style.cursor = 'pointer';
    t.addEventListener('click', () => t.remove());
    document.body.append(t);
    setTimeout(() => t.remove(), 4200);
  }

  function onKey(e) {
    if (!run) return;
    if (e.key === 'Escape') { e.preventDefault(); skip(); }
    else if (e.key === 'ArrowLeft' || (e.key === 'Enter' && e.target === run.bub)) { e.preventDefault(); primary(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(run.i - 1, -1); }
  }

  function start(id, i = 0) {
    const def = DEFS[id];
    if (!def) return;
    if (run) stop(false);
    removeHint();
    run = { id, def, i: -1 };
    addEventListener('keydown', onKey, true);
    go(i, 1);
  }

  async function go(i, dir) {
    if (!run) return;
    const { def } = run;
    if (i < 0) i = 0;
    if (i >= def.steps.length) return finish();
    const step = def.steps[i];
    run.i = i;
    run.off && run.off();
    run.off = null;
    if (step.before) { try { step.before(); } catch { /* */ } }
    if (step.when && !step.when()) return go(i + dir, dir);
    // خطوة انتظار صامتة: نخفي كل شيء حتى يظهر العنصر (مثلاً بعد أن يملأ المشترك ملفه)
    if (step.silent) {
      hideUi();
      if (step.until) {   // شرط حرّ (مثلاً: حتى تُغلق اللعبة نافذة ترحيبها)
        await new Promise((res) => { (function poll() { if (!run || run.i !== i) return res(); let ok = false; try { ok = step.until(); } catch { /* */ } if (ok) return res(); setTimeout(poll, 250); })(); });
      } else await waitFor(step.wait, step.timeout || null);
      if (!run || run.i !== i) return;
      return go(i + 1, 1);
    }
    hideUi(true);
    let el = step.sel ? await waitFor(step.sel, step.timeout || 2500) : null;
    if (!run || run.i !== i) return;
    if (step.sel && !el && step.optional !== false) return go(i + dir, dir);
    if (el && step.scroll !== false) {
      const r = el.getBoundingClientRect();
      if (r.top < 70 || r.bottom > innerHeight - 40) {
        el.scrollIntoView({ block: r.height > innerHeight * .6 ? 'start' : 'center', behavior: RM ? 'auto' : 'smooth' });
        await new Promise((r2) => setTimeout(r2, RM ? 60 : 420));
      }
    }
    if (!run || run.i !== i) return;
    render(step, el);
  }

  function hideUi(keepSpot) {
    if (!run) return;
    // visibility (لا opacity وحدها): فقاعة مخفية يجب ألا تلتقط الضغطات ولا التركيز
    if (run.bub) { run.bub.style.opacity = '0'; run.bub.style.visibility = 'hidden'; }
    if (!keepSpot && run.spot) { run.spot.style.opacity = '0'; run.spot.style.visibility = 'hidden'; }
  }

  function host(el) {
    // داخل نافذة <dialog> مفتوحة؟ نضع الطبقة داخلها حتى تظهر فوقها (طبقة العرض العليا)
    return (el && el.closest('dialog[open]')) || document.body;
  }

  function render(step, el) {
    const def = run.def, who = castOf(step.who || def.who || 'idris');
    const parent = host(el);
    if (!run.spot || run.spot.parentNode !== parent) {
      run.spot && run.spot.remove();
      run.spot = h('div', { class: 'bt-spot', 'aria-hidden': 'true' });
      parent.append(run.spot);
    }
    if (!run.bub || run.bub.parentNode !== parent) {
      run.bub && run.bub.remove();
      run.bub = h('div', { class: 'bt-bub', role: 'dialog', 'aria-modal': 'false', tabindex: '-1' });
      parent.append(run.bub);
    }
    run.spot.style.opacity = '1';
    run.spot.style.visibility = '';
    run.bub.style.visibility = '';
    run.spot.classList.toggle('bt-none', !el);
    run.el = el;
    const total = def.steps.filter((s) => !s.silent).length;
    const idx = def.steps.slice(0, run.i).filter((s) => !s.silent).length;
    const last = run.i === def.steps.length - 1 || step.final;
    const b = run.bub;
    b.style.setProperty('--bt-c', CAST[who].c);
    b.innerHTML = '';
    const pBtn = step.manual
      ? h('button', { class: 'bt-btn bt-gold', type: 'button', disabled: '', style: 'opacity:.55;cursor:default' }, 'بانتظار اختيارك…')
      : h('button', { class: 'bt-btn bt-gold', type: 'button', onclick: primary }, step.cta || (last ? 'فهمت، لنبدأ! 🚀' : 'التالي ←'));
    b.append(...[
      h('div', { class: 'bt-who' }, avatar(who, step.mood), h('div', {}, h('b', {}, CAST[who].n), step.title ? h('h3', {}, step.title) : null)),
      h('p', { class: 'bt-txt' }, step.text),
      step.action === 'click' && el ? h('p', { class: 'bt-do' }, step.doText || '👆 جرّب بنفسك: اضغط على العنصر المضيء') : null,
      h('div', { class: 'bt-foot' },
        h('div', { class: 'bt-dots', 'aria-label': `الخطوة ${idx + 1} من ${total}` }, Array.from({ length: total }, (_, k) => h('i', { class: k === idx ? 'on' : '' }))),
        idx > 0 && !step.noBack ? h('button', { class: 'bt-btn bt-ghost', type: 'button', onclick: () => go(run.i - 1, -1), 'aria-label': 'السابق' }, '→') : null,
        last ? null : h('button', { class: 'bt-btn bt-ghost', type: 'button', onclick: skip }, 'تخطّ'),
        pBtn),
    ].filter(Boolean)); // append الأصلية تكتب null نصّاً
    b.setAttribute('aria-label', (step.title || '') + ' — ' + step.text);
    b.classList.remove('bt-in'); void b.offsetWidth; b.classList.add('bt-in');
    b.style.opacity = '1';
    place();
    const onMove = () => { if (!run) return; cancelAnimationFrame(run.raf); run.raf = requestAnimationFrame(place); };
    addEventListener('resize', onMove); addEventListener('scroll', onMove, true);
    let off = () => { removeEventListener('resize', onMove); removeEventListener('scroll', onMove, true); };
    // خطوة «جرّب بنفسك»: ضغط المشترك على العنصر يكفي للمرور
    if (step.action === 'click' && el) {
      const onClick = (e) => {
        if (!run || !el.contains(e.target)) return;
        if (step.then) S.resume = { tour: step.then, i: 0 };
        if (run.i === run.def.steps.length - 1) S.done[run.id] = 1; // قد تغادر الصفحة الآن
        save();
        const i = run.i;
        setTimeout(() => { if (run && run.i === i) go(i + 1, 1); }, step.delay || 350);
      };
      document.addEventListener('click', onClick, true);
      const o = off; off = () => { o(); document.removeEventListener('click', onClick, true); };
    }
    run.off = off;
    setTimeout(() => { try { pBtn.focus({ preventScroll: true }); } catch { /* */ } }, 60);
  }

  function primary() {
    if (!run) return;
    const step = run.def.steps[run.i], el = run.el;
    if (step.manual) return;
    if (step.action === 'click' && el) {
      if (step.then) S.resume = { tour: step.then, i: 0 };
      if (run.i === run.def.steps.length - 1) S.done[run.id] = 1;
      save();
      el.click();
      if (!step.then) { const i = run.i; setTimeout(() => { if (run && run.i === i) go(i + 1, 1); }, step.delay || 350); }
      return;
    }
    go(run.i + 1, 1);
  }

  function finish() {
    const def = run.def;
    stop(true);
    refreshTasks();
    if (def.after) { try { def.after(); } catch { /* */ } }
  }

  function place() {
    if (!run || !run.bub) return;
    const b = run.bub, s = run.spot, el = run.el, W = innerWidth, H = innerHeight, pad = (run.def.steps[run.i] || {}).pad ?? 6;
    const bw = b.offsetWidth, bh = b.offsetHeight;
    if (!el || !visible(el)) {
      s.classList.add('bt-none');
      b.style.left = Math.max(12, (W - bw) / 2) + 'px';
      b.style.top = Math.max(12, (H - bh) / 2) + 'px';
      return;
    }
    const r = el.getBoundingClientRect();
    const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad);
    const w = Math.min(W - 8, r.right + pad) - x, hh = Math.min(H - 8, r.bottom + pad) - y;
    Object.assign(s.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' });
    const below = H - (y + hh), above = y, gap = 14;
    let top;
    if (W < 640) top = (y + hh / 2 < H / 2) ? Math.min(H - bh - 12, y + hh + gap) : Math.max(12, y - bh - gap);
    else if (below >= bh + gap + 12) top = y + hh + gap;
    else if (above >= bh + gap + 12) top = y - bh - gap;
    else top = H - bh - 12;
    if (W < 640 && (top < y + hh && top + bh > y)) top = (y > H / 2) ? 12 : H - bh - 12; // لا تغطّي العنصر على الهاتف
    let left = r.left + r.width / 2 - bw / 2;
    left = Math.min(W - bw - 12, Math.max(12, left));
    b.style.top = Math.max(12, top) + 'px';
    b.style.left = left + 'px';
  }

  /* ---------------- شاشة «من أنت؟» ---------------- */
  function welcome() {
    if (run) stop(false);
    removeHint();
    const ROLES = [
      { r: 'bac', ico: '🎓', t: 'تلميذ بكالوريا', s: 'مع زيد' },
      { r: '1as', ico: '📘', t: 'أولى ثانوي', s: 'رحلة الفصل الأول' },
      { r: '4am', ico: '🦉', t: 'رابعة متوسط', s: 'لعبة الشهادة' },
      { r: 'teacher', ico: '👨‍🏫', t: 'أستاذ', s: 'مع الأستاذ إدريس' },
    ];
    const close = () => { veil.remove(); removeEventListener('keydown', esc, true); };
    const esc = (e) => { if (e.key === 'Escape') { e.preventDefault(); S.welcomed = 1; S.skipped = 1; save(); close(); helpBtn(); } };
    const veil = h('div', { class: 'bt-veil', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'bt-wt' },
      h('div', { class: 'bt-card bt-in' },
        h('div', { class: 'bt-cast' }, h('img', { src: bust('zaid'), alt: 'زيد' }), h('img', { src: bust('idris'), alt: 'الأستاذ إدريس' }), h('img', { src: bust('reem'), alt: 'ريم' })),
        h('h2', { id: 'bt-wt' }, 'أهلاً بك في البيان 👋'),
        h('p', {}, 'نحن زيد وريم والأستاذ إدريس. أخبرنا من أنت، ونريك في دقيقة واحدة ما يفيدك أنت:'),
        h('div', { class: 'bt-roles' }, ROLES.map((o) => h('button', {
          class: 'bt-role', type: 'button', onclick: () => {
            S.role = o.r; S.welcomed = 1; S.tasksHidden = 0; save(); close();
            refreshTasks();
            start('hub-' + o.r);
          },
        }, h('span', {}, o.ico), o.t, h('small', {}, o.s)))),
        h('button', { class: 'bt-skipall', type: 'button', onclick: () => { S.welcomed = 1; S.skipped = 1; save(); close(); helpBtn(); } }, 'أتصفّح وحدي'),
      ));
    document.body.append(veil);
    addEventListener('keydown', esc, true);
    setTimeout(() => { const f = veil.querySelector('.bt-role'); f && f.focus(); }, 60);
  }

  /* ---------------- عرض صغير بدل الإجبار ---------------- */
  let hintEl = null;
  function removeHint() { hintEl && hintEl.remove(); hintEl = null; }
  function offer(id, who, text) {
    removeHint();
    hintEl = h('div', { class: 'bt-hint bt-in', role: 'status' },
      avatar(who, 'happy'),
      h('div', {}, h('p', {}, text), h('div', { class: 'bt-foot' },
        h('button', { class: 'bt-btn bt-gold', type: 'button', onclick: () => { removeHint(); id ? start(id) : welcome(); } }, 'ابدأ الجولة'),
        h('button', { class: 'bt-btn bt-ghost', type: 'button', onclick: () => { removeHint(); if (id) S.done[id] = 1; else S.welcomed = 1; save(); } }, 'لا، شكراً'))));
    lift(hintEl);
    document.body.append(hintEl);
  }

  /* ---------------- زر «؟» ---------------- */
  let help = null;
  function lift(n) { // فوق شريط التنقل السفلي إن وُجد (المُركِّب على الهاتف)
    const bar = document.querySelector('.mk2-mob');
    if (bar && visible(bar)) n.classList.add('bt-up');
  }
  function helpBtn() {
    if (help || HELP_OFF) return;
    help = h('button', { class: 'bt-help', type: 'button', title: 'جولة تعريفية', 'aria-label': 'جولة تعريفية بهذه الصفحة' }, '؟');
    help.addEventListener('click', () => {
      const id = pageTour();
      if (PAGE === 'home' || !id) welcome(); else start(id);
    });
    lift(help);
    addEventListener('resize', () => { help.classList.remove('bt-up'); lift(help); });
    document.body.append(help);
  }
  function pageTour() { return { bac: 'bac', '1as': '1as', '4am': '4am', asatida: 'asatida', murakkib: 'murakkib' }[PAGE] || null; }

  /* ---------------- «مهامك الأولى» ----------------
     كل مهمة تُقرأ من الحفظ المحلي لصفحتها (لا خادم، لا حساب). المهام التي لا تحفظ الصفحة أثرها
     (فتح موضوع، Overleaf، الورقة الذكية) يسجّلها هذا الملف حين يضغط الأستاذ الزر. */
  const TASKS = {
    bac: { who: 'zaid', t: 'مهامك الأولى في البكالوريا', list: [
      { t: 'اختر شعبتك', href: 'bac.html', ok: () => !!j('bayan.bac.v1').stream },
      { t: 'شخّص أول وحدة', href: 'bac.html', ok: () => n(j('bayan.bac.v1').best) > 0 },
      { t: 'العب أول درس في رحلة البكالوريا', href: 'rihla.html', ok: () => n(j('bayan.rihla.v1').nodes) > 0 },
      { t: 'جرّب تحدّي «اصطد الخطأ»', href: 'khata.html', ok: () => n(j('bayan.khata.v1').done) > 0 },
    ] },
    '1as': { who: 'reem', t: 'مهامك الأولى في الأولى ثانوي', list: [
      { t: 'شخّص أول وحدة', href: '1as.html', ok: () => n(j('bayan.v1').best) > 0 },
      { t: 'العب أول درس في رحلة الأولى ثانوي', href: 'rihla-1as.html', ok: () => n(j('bayan.rihla1.v1').nodes) > 0 },
      { t: 'اختر اسمك المستعار وولايتك', href: '1as.html', ok: () => !!j('bayan.v1').profile },
      { t: 'جرّب تحدّي «اصطد الخطأ»', href: 'khata.html', ok: () => n(j('bayan.khata.v1').done) > 0 },
    ] },
    '4am': { who: 'labib', t: 'مهامك الأولى في الرابعة متوسط', list: [
      { t: 'اجمع أول نجمة في محطة', href: '4am.html#q=s01', ok: () => n(j('bayan.4am.v1').stars) > 0 },
      { t: 'العب استراحة', href: '4am.html#games', ok: () => n(j('bayan.4am.v1').games) > 0 },
      { t: 'حلّ تحدي اليوم', href: '4am.html#q=daily', ok: () => n(j('bayan.4am.v1').daily) > 0 },
      { t: 'جرّب تحدّي «اصطد الخطأ»', href: 'khata.html', ok: () => n(j('bayan.khata.v1').done) > 0 },
    ] },
    teacher: { who: 'idris', t: 'مهامك الأولى في فضاء الأساتذة', list: [
      { t: 'عاين موضوعاً من المكتبة', href: 'asatida.html', ok: () => !!(S.ev && S.ev.view) },
      { t: 'افتحه في Overleaf أو حمّله ZIP', href: 'asatida.html', ok: () => !!(S.ev && (S.ev.overleaf || S.ev.zip)) },
      { t: 'ركّب فرضاً في المُركِّب', href: 'asatida-murakkib.html', ok: () => ((j('bayan.murakkib.v2').sel || []).length > 0) },
      { t: 'أنشئ ورقة ذكية لقسمك', href: 'asatida.html', ok: () => !!(S.ev && S.ev.waraqa) },
    ] },
  };
  const ROLE_PAGES = { bac: ['bac'], '1as': ['1as'], '4am': ['4am'], teacher: ['asatida', 'murakkib'] };

  function track() {
    const MAP = [['.ax-card', 'view'], ['#ax-v-overleaf, #mk-ol', 'overleaf'], ['#ax-v-zip, #mk-zip', 'zip'], ['#ax-v-waraqa, #mk-waraqa', 'waraqa']];
    document.addEventListener('click', (e) => {
      if (!e.target || !e.target.closest) return;
      for (const [sel, k] of MAP) {
        if (e.target.closest(sel)) { S.ev = S.ev || {}; if (!S.ev[k]) { S.ev[k] = 1; save(); setTimeout(refreshTasks, 400); } }
      }
    }, true);
  }

  let tasksEl = null, chipEl = null;
  function taskState() {
    const T = TASKS[S.role];
    if (!T) return null;
    const items = T.list.map((x) => { let ok = false; try { ok = !!x.ok(); } catch { /* */ } return { ...x, done: ok }; });
    return { T, items, got: items.filter((x) => x.done).length };
  }
  function tasksCard(st, pop) {
    const all = st.got === st.items.length;
    const card = h('section', { class: 'bt-tasks bt-in' + (pop ? ' bt-pop' : ''), 'aria-label': st.T.t },
      h('button', { class: 'bt-x', type: 'button', 'aria-label': 'إخفاء', title: 'إخفاء', onclick: () => {
        if (pop) { card.remove(); return; }
        S.tasksHidden = 1; save(); card.remove(); tasksEl = null; refreshTasks();
      } }, '✕'),
      h('div', { class: 'bt-th' }, avatar(st.T.who, 'happy'),
        h('div', {}, h('h2', {}, all ? 'أحسنت! أنهيت مهامك الأولى 🎉' : st.T.t),
          h('small', {}, all ? 'صرت تعرف المنصة كما يعرفها أهلها. واصل!' : 'خطوات قصيرة تجعلك تستفيد من المنصة من اليوم الأول.')),
        h('div', { class: 'bt-ring', style: `--p:${st.got / st.items.length}`, 'aria-label': `${st.got} من ${st.items.length}` }, h('b', {}, `${st.got}/${st.items.length}`))),
      h('ol', { class: 'bt-tl' }, st.items.map((x) => h('li', { class: x.done ? 'ok' : '' },
        h('a', { href: ROOT + x.href }, h('i', {}, x.done ? '✓' : ''), h('span', {}, x.t), x.done ? null : h('small', {}, 'ابدأ ←'))))));
    if (all && !S.tasksCheer) { S.tasksCheer = 1; save(); }
    return card;
  }
  function refreshTasks() {
    const st = taskState();
    if (!st) return;
    if (PAGE === 'home') {
      const hero = document.querySelector('.hub-hero');
      if (!hero) return;
      const fresh = S.tasksHidden ? null : tasksCard(st, false);
      if (tasksEl) tasksEl.remove();
      tasksEl = fresh;
      if (fresh) hero.after(fresh);
      return;
    }
    // في صفحات الدور: شريحة صغيرة «مهامك 2/4» تفتح القائمة
    if (!(ROLE_PAGES[S.role] || []).includes(PAGE) || HELP_OFF) return;
    const all = st.got === st.items.length;
    if (all && S.tasksCheerSeen) { chipEl && chipEl.remove(); chipEl = null; return; }
    if (!chipEl) {
      chipEl = h('button', { class: 'bt-chip', type: 'button' });
      chipEl.addEventListener('click', () => {
        const open = document.querySelector('.bt-pop');
        if (open) { open.remove(); return; }
        const c = tasksCard(taskState(), true); lift(c); document.body.append(c);
        if (taskState().got === taskState().items.length) { S.tasksCheerSeen = 1; save(); }
      });
      lift(chipEl);
      document.body.append(chipEl);
    }
    chipEl.textContent = all ? '🎉 مهامك أُنجزت' : `✅ مهامك ${st.got}/${st.items.length}`;
    chipEl.setAttribute('aria-label', `مهامك الأولى: ${st.got} من ${st.items.length}`);
  }

  /* ---------------- الإقلاع ---------------- */
  function boot() {
    helpBtn();
    track();
    refreshTasks();
    // العودة إلى الصفحة (زر الرجوع أو تبديل التبويب) تُحدّث القائمة بما أُنجز في غيرها
    addEventListener('pageshow', () => { S = Object.assign({ done: {} }, load()); refreshTasks(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { S = Object.assign({ done: {} }, load()); refreshTasks(); } });
    // متابعة جولة بدأت في صفحة سابقة
    if (S.resume && DEFS[S.resume.tour] && DEFS[S.resume.tour].page === PAGE) {
      const r = S.resume; S.resume = null; save();
      return setTimeout(() => start(r.tour, r.i || 0), 500);
    }
    if (/[?&#]notour\b/.test(location.href)) return;
    if (PAGE === 'home') {
      if (S.welcomed || S.skipped) return;
      if (returning()) return setTimeout(() => offer(null, 'zaid', 'جديد في البيان: جولة تعريفية قصيرة تريك ما يفيدك أنت. نبدأ؟'), 1400);
      return setTimeout(welcome, 700);
    }
    const id = pageTour();
    if (id && !S.done[id] && !S.skipped) {
      const d = DEFS[id];
      setTimeout(() => offer(id, d.who || 'idris', d.offer || 'أوّل مرة هنا؟ جولة سريعة في أقل من دقيقة.'), 1600);
    }
  }

  window.BayanTour = { start, welcome, skip, define: (id, def) => { DEFS[id] = def; }, reset: () => { S = { done: {} }; save(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
