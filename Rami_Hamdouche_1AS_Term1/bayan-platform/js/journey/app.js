/* =====================================================================
   رحلة البيان — التطبيق: المسار، الدرس، النتيجة
   دروس قصيرة • لا قلوب ولا عقاب • الخطأ يعود آخر الدرس بأرقام أخرى
   • سلسلة أيام بدرع يُكسب • 3 مهام يومية وصندوق • «الحبر» للتلميحات
   • سلّم التلميح: صفحة الكتاب ← دفعة صغيرة ← الحل • مراجعة الذاكرة
   • كنز الكتاب • الزعيم بسلّم تنقيط • التاج تحت الوقت
   • مبارزة الشبح: رابط يحمل بذرة الأسئلة ونتيجتك (#d=…) دون أي خادم
   الحالة على الجهاز فقط: localStorage['bayan.rihla.v1']
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN, J = B.journey, P = B.jplay;
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');
  const baseTex = B.tex;
  B.tex = s => baseTex(s).replace(/\*\*([^*<]+?)\*\*/g, '<b>$1</b>');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* الوحدات بترتيب الكتاب، ما كان له محتوى منها */
  const ORDER = Object.keys(B.book.units).filter(id => J.units[id]);
  let UNIT = null;
  /* إعداد المستوى: الافتراضي للبكالوريا، وملف المستوى (js/levels/…) يغيّره عبر B.journey.cfg */
  const C = Object.assign({
    key: 'bayan.rihla.v1',
    streams: true,                       // شعب + تدرج + عدّاد البكالوريا
    exam: 'تمرين البكالوريا',
    path: 'طريق البكالوريا',
    welcome: 'رحلة جديدة إلى البكالوريا',
    weight: 'وزنها في البكالوريا',        // '' = لا تُعرض أوزان
    headline: '',                         // '' = عدّاد البكالوريا
  }, J.cfg || {});
  const dots = U => (C.weight && U.weight ? `${'●'.repeat(U.weight)}${'○'.repeat(3 - U.weight)}` : '');

  /* ---------------- الحالة ---------------- */
  const KEY = C.key;
  const DEF = { v: 1, xp: 0, ink: 30, goal: 30, seen: false, mute: false, fridayRest: true, perfect: 0, stream: null,
    streak: { n: 0, last: '', shields: 1, note: '' }, days: {}, nodes: {}, mistakes: {}, quests: null, crown: {} };
  let S;
  try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = { ...DEF }; }
  S.streak = Object.assign({}, DEF.streak, S.streak);
  /* الشعبة: من فضاء البكالوريا إن اختارها التلميذ هناك */
  if (C.streams && !S.stream) { try { const bac = JSON.parse(localStorage.getItem('bayan.bac.v1') || '{}'); if (bac.stream && B.streams[bac.stream]) S.stream = bac.stream; } catch { /* */ } }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* التخزين ممتلئ أو معطّل */ } };

  /* ---------------- التواريخ ---------------- */
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => ymd(new Date());
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const isFri = s => new Date(s + 'T12:00:00').getDay() === 5;
  const daysSince = s => (s ? Math.round((new Date(today() + 'T12:00:00') - new Date(s + 'T12:00:00')) / 864e5) : 1e9);

  /* السلسلة: الأيام الفائتة تُعبَر بيوم الجمعة (اختياري) ثم بالدروع، وإلا تنكسر */
  const bridgeStreak = () => {
    const st = S.streak, t = today();
    if (!st.last || st.n === 0) return;
    const yest = addDays(t, -1);
    if (st.last >= yest) return;
    let d = addDays(st.last, 1), used = 0, rest = 0;
    while (d <= yest) {
      if (S.fridayRest && isFri(d)) rest++;
      else if (st.shields > 0) { st.shields--; used++; }
      else { st.note = `انطفأت سلسلتك (${st.n} يوماً). كل بطل يبدأ من جديد: درس واحد اليوم يوقدها.`; st.n = 0; save(); return; }
      d = addDays(d, 1);
    }
    st.last = yest;
    st.note = used ? `🛡️ حمى الدرع سلسلتك (${used === 1 ? 'يوم واحد' : used + ' أيام'}).` : rest ? '🕌 الجمعة يوم راحة: سلسلتك محفوظة.' : '';
    save();
  };
  bridgeStreak();

  /* ---------------- العشوائية المبذورة ---------------- */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => [...String(s)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  const shuffle = B.play.shuffle;

  /* ---------------- الصوت والاهتزاز ---------------- */
  let ac = null;
  const tone = (f, d = 0.09, type = 'sine', v = 0.06, delay = 0) => {
    if (S.mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch { /* لا صوت */ }
  };
  const buzz = ms => { if (!S.mute && navigator.vibrate) try { navigator.vibrate(ms); } catch { /* */ } };
  const fx = {
    tap: () => tone(700, 0.03, 'triangle', 0.025),
    thud: () => tone(200, 0.08, 'triangle', 0.04),
    ok: () => { tone(660, 0.09); tone(990, 0.16, 'sine', 0.06, 0.09); buzz(18); },
    bad: () => { tone(220, 0.2, 'sawtooth', 0.025); buzz([40, 50, 40]); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.06, i * 0.11)),
    coin: () => { tone(988, 0.06, 'square', 0.03); tone(1319, 0.12, 'square', 0.03, 0.06); },
  };

  /* ---------------- العناصر ---------------- */
  const BANK = new Map((B.bank || []).map(q => [q.id, q]));
  /* هل العنصر لشعبة التلميذ؟ (st على العنصر أو على مهارة سؤال البنك) */
  const forStream = (q, s = S.stream) => { const st = q.st || (q.skill && (B.book.skills[q.skill] || {}).st); return !st || !s || st.includes(s); };
  const resolve = (it, stream = S.stream) => {
    if (!it.ref) return forStream(it, stream) ? it : null;
    const q = BANK.get(it.ref);
    if (!q || !forStream(q, stream)) return null;
    const sk = B.book.skills[q.skill] || {};
    /* أسئلة بنك 1 ثانوي بلا شرح مستقل: نحيل إلى موضع الدرس في الكتاب */
    return { ex: sk.name ? `راجع «${sk.name}» في كتابك ص ${sk.page}.` : '', ...q, k: 'qcm', id: q.id, page: sk.page };
  };
  const ITEMS = new Map();
  ORDER.forEach(u => J.units[u].nodes.forEach(n => n.items.forEach(it => { const r = resolve(it); if (r) ITEMS.set(r.id, { it: r, node: n, unit: u }); })));
  const unitOk = u => { const st = B.book.units[u].st; return !st || !S.stream || st.includes(S.stream); };

  /* التدرج: الوحدة مدروسة / جارية / قادمة حسب فصول التدرج وتاريخ اليوم */
  const yearStart = () => { const d = new Date(); return d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1; };
  const termDay = mmdd => { const [m, d] = mmdd.split('-').map(Number); return ymd(new Date(m >= 8 ? yearStart() : yearStart() + 1, m - 1, d)); };
  const unitPhase = u => {
    const terms = (B.progression && B.progression.terms) || [], t = today();
    for (const term of terms) {
      const list = (term.units[S.stream || 'se'] || []);
      if (!list.includes(u)) continue;
      if (t > termDay(term.end)) return 'studied';
      if (t >= termDay(term.start)) return 'current';
      return 'upcoming';
    }
    return 'studied';
  };
  const PHASE = { studied: 'درستَها', current: 'تدرسها الآن', upcoming: 'قادمة' };
  const pageOf = (it, node) => (it.book ? it.book.page : it.page || node.page || UNIT.pages.lesson);

  /* ---------------- المهام اليومية ---------------- */
  const QPOOL = [
    { id: 'xp', t: 'اكسب 40 نقطة خبرة', goal: 40, ev: 'xp' },
    { id: 'perfect', t: 'أنهِ درساً دون أي خطأ', goal: 1, ev: 'perfect' },
    { id: 'combo', t: 'أجب 5 مرات صحيحة متتالية', goal: 5, ev: 'combo' },
    { id: 'correct', t: 'أجب إجابة صحيحة 15 مرة', goal: 15, ev: 'correct' },
    { id: 'lessons', t: 'أكمل درسين', goal: 2, ev: 'lesson' },
    { id: 'book', t: 'افتح كتابك: كنز الكتاب أو تلميح الصفحة', goal: 1, ev: 'book' },
    { id: 'review', t: 'صحّح خطأً قديماً في «مراجعة الذاكرة»', goal: 1, ev: 'review' },
  ];
  const qdef = id => QPOOL.find(x => x.id === id);
  const quests = () => {
    if (!S.quests || S.quests.day !== today()) {
      const r = rng(hash(today())), rest = shuffle(QPOOL.slice(1).filter(q => q.id !== 'review' || Object.keys(S.mistakes).length), r).slice(0, 2);
      S.quests = { day: today(), list: [QPOOL[0], ...rest].map(q => ({ id: q.id, prog: 0, done: false })), chest: false };
      save();
    }
    return S.quests;
  };
  const bump = (ev, n = 1, max = false) => {
    quests().list.forEach(q => {
      const d = qdef(q.id);
      if (d.ev !== ev || q.done) return;
      q.prog = max ? Math.max(q.prog, n) : q.prog + n;
      if (q.prog >= d.goal) { q.prog = d.goal; q.done = true; S.ink += 10; toast(`✅ مهمة منجزة: ${d.t} (+10 💧)`); fx.coin(); }
    });
    save();
  };
  const allQuestsDone = () => quests().list.every(q => q.done);

  /* ---------------- حالة العقد ---------------- */
  const nkey = n => UNIT.id + '.' + n.id;
  const ND = n => S.nodes[nkey(n)] || null;
  const status = i => {
    const d = ND(UNIT.nodes[i]);
    if (d && d.done) return daysSince(d.at) >= 7 ? 'faded' : 'done';
    return i === 0 || (ND(UNIT.nodes[i - 1]) || {}).done ? 'next' : 'locked';
  };
  const allDone = (U = UNIT) => U.nodes.every(n => (S.nodes[U.id + '.' + n.id] || {}).done);
  const doneCount = U => U.nodes.filter(n => (S.nodes[U.id + '.' + n.id] || {}).done).length;
  /* أخطاء تنتظر المراجعة: في الوحدة الحالية، أو في كل الوحدات (من الخريطة) */
  const reviewIds = (u = UNIT && UNIT.id) => Object.keys(S.mistakes).filter(id => ITEMS.has(id) && (!u || ITEMS.get(id).unit === u));

  /* ---------------- عناصر الواجهة العامة ---------------- */
  const toast = (t, ms = 2600) => {
    const el = document.createElement('div');
    el.className = 'rj-toast'; el.innerHTML = B.tex(t);
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('out'), ms);
    setTimeout(() => el.remove(), ms + 400);
  };
  const confetti = () => {
    if (RM) return;
    const box = document.createElement('div'); box.className = 'rj-confetti';
    const C = ['#E9A93B', '#2bb3a3', '#8f7ee7', '#e8714a', '#4c93e0', '#2bb36b'];
    box.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="--x:${Math.random() * 100}vw;--d:${0.9 + Math.random() * 1.3}s;--w:${(Math.random() * 2 - 1) * 160}px;--r:${Math.random() * 720}deg;background:${C[i % C.length]};animation-delay:${Math.random() * 0.25}s"></i>`).join('');
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2800);
  };
  const xpToday = () => S.days[today()] || 0;
  const ring = (v, goal, size = 58) => {
    const r = size / 2 - 5, c = 2 * Math.PI * r, p = Math.min(1, v / goal);
    return `<svg class="rj-ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/></svg>`;
  };
  const chrome = () => {
    const st = S.streak, lit = st.last === today();
    $('#stats').innerHTML = `<span class="pill fire ${lit ? 'lit' : ''}" title="سلسلة الأيام">🔥 <b>${st.n}</b></span>
      <span class="pill" title="الحبر">💧 <b>${S.ink}</b></span>${st.shields ? `<span class="pill" title="دروع السلسلة">🛡️ <b>${st.shields}</b></span>` : ''}`;
    $('#muteBtn').textContent = S.mute ? '🔇' : '🔊';
  };
  const modal = (html, actions) => new Promise(res => {
    const el = document.createElement('div');
    el.className = 'rj-modal';
    el.innerHTML = `<div class="rj-mbox" role="dialog" aria-modal="true">${html}<div class="rj-mact">${actions.map((a, i) => `<button class="btn ${a.cls || 'ghost'}" data-i="${i}">${a.t}</button>`).join('')}</div></div>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b || e.target === el) { el.remove(); res(b ? actions[+b.dataset.i].v : null); } });
    const f = el.querySelector('.btn'); if (f) f.focus();
  });

  /* ---------------- الصفحة الرئيسية: المسار ---------------- */
  const TYPE = { idea: 'فكرة', practice: 'تدريب', trap: 'فخ', book: 'كنز الكتاب', boss: C.exam };
  const stars = n => '<span class="rj-stars">' + [1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('') + '</span>';

  const dayCard = () => {
    const Q = quests();
    return `<section class="rj-day rj-box">
        <div class="rj-dgoal">${ring(xpToday(), S.goal)}<div><b>هدف اليوم</b><small>${xpToday()} / ${S.goal} نقطة</small></div></div>
        <ul class="rj-quests">${Q.list.map(q => { const d = qdef(q.id); return `<li class="${q.done ? 'done' : ''}"><span>${q.done ? '✅' : '◻️'} ${B.esc(d.t)}</span><i style="--p:${Math.round(q.prog / d.goal * 100)}%"></i><small>${q.prog}/${d.goal}</small></li>`; }).join('')}</ul>
        ${allQuestsDone() && !Q.chest ? '<button class="rj-chest" data-act="chest">🎁 افتح صندوق اليوم</button>' : Q.chest ? '<p class="muted center">🎁 فُتح صندوق اليوم. عُد غداً لمهام جديدة.</p>' : ''}
      </section>`;
  };
  const daysToBac = () => Math.max(0, Math.ceil((new Date((B.progression && B.progression.bacDate) + 'T08:00:00') - Date.now()) / 864e5));

  /* ---------------- الخريطة: كل الوحدات ---------------- */
  function map() {
    L = null; UNIT = null;
    chrome();
    const st = S.streak, rev = reviewIds(null);
    const units = ORDER.filter(unitOk);
    const nextU = units.find(u => !allDone(J.units[u]) && unitPhase(u) !== 'upcoming') || units.find(u => !allDone(J.units[u]));
    const card = u => {
      const U = J.units[u], bu = B.book.units[u], done = doneCount(U), ph = unitPhase(u), cr = S.crown[u];
      return `<button class="rj-ucard ${ph} ${u === nextU ? 'cur' : ''} ${done === U.nodes.length ? 'full' : ''}" data-unit="${u}">
        <span class="rj-uic" dir="ltr">${B.esc(U.icon)}</span>
        <span class="rj-ub"><small>الوحدة ${U.no}${C.streams ? ' · ' + PHASE[ph] : ''}${C.streams && bu.st ? ' · ' + bu.st.map(s => B.streams[s].short).join(' / ') : ''}</small><b>${B.esc(U.title)}</b>
        <i class="rj-ubar" style="--p:${Math.round(done / U.nodes.length * 100)}%"></i><small>${done} / ${U.nodes.length} عقد${cr ? ' · 👑' : ''}${dots(U) ? ' · وزنها ' + dots(U) : ''}</small></span>
        ${u === nextU ? `<span class="rj-uhero">${B.cast(U.no % 3 === 0 ? 'zaid' : U.no % 3 === 1 ? 'reem' : 'idris', 'happy', { bust: true })}</span>` : ''}</button>`;
    };
    const terms = (B.progression && B.progression.terms) || [];
    const placed = new Set();
    const groups = terms.map(t => { const list = (t.units[S.stream || 'se'] || []).filter(u => units.includes(u) && !placed.has(u)); list.forEach(u => placed.add(u)); return [t.name, list]; });
    const rest = units.filter(u => !placed.has(u)); if (rest.length) groups.push([placed.size ? 'وحدات أخرى' : (C.group || 'الوحدات'), rest]);
    view.innerHTML = `
      ${S.seen ? '' : `<section class="rj-welcome rj-box">
        <div class="rj-trio">${B.cast('reem', 'happy')}${B.cast('zaid', 'happy', { prop: 'bulb' })}${B.cast('idris', 'idle')}</div>
        <h2>${C.welcome}</h2>
        <p>دروس من خمس دقائق. لا قلوب تنفد ولا عقاب: الخطأ يعود إليك في آخر الدرس لتصحّحه. وكل يوم تلعب فيه يزيد سلسلتك 🔥.</p>
        ${!C.streams || S.stream ? '' : `<p class="muted">شعبتك:</p><div class="rj-goals three">${Object.entries(B.streams).map(([k, s]) => `<button class="rj-goal" data-stream="${k}"><b>${s.name}</b><small>المعامل ${s.coef}</small></button>`).join('')}</div>`}
        <p class="muted">كم دقيقة تعطي الرياضيات كل يوم؟</p>
        <div class="rj-goals">${[[20, 'هادئ', '٥ د'], [30, 'منتظم', '١٠ د'], [50, 'جادّ', '١٥ د'], [80, 'بطل', '٢٠ د']].map(([g, t, m]) => `<button class="rj-goal ${S.goal === g ? 'on' : ''}" data-goal="${g}"><b>${t}</b><small>${m} · ${g} نقطة</small></button>`).join('')}</div>
        <button class="btn gold" data-act="seen">انطلق ←</button></section>`}
      ${st.note ? `<p class="rj-note">${B.esc(st.note)}</p>` : ''}
      <section class="rj-mhead"><div><small>${C.path}${C.streams && S.stream ? ' · ' + B.streams[S.stream].name : ''}</small><h1>${C.headline || `البكالوريا بعد ${daysToBac()} يوماً`}</h1></div>
        <span class="rj-mxp">⭐ ${S.xp}</span></section>
      ${dayCard()}
      ${rev.length ? `<button class="rj-ucard review" data-act="review-all"><span class="rj-uic">🧠</span><span class="rj-ub"><b>مراجعة الذاكرة</b><small>${rev.length} ${rev.length > 10 ? 'خطأ' : 'أخطاء'} من كل الوحدات تنتظر التصحيح</small></span></button>` : ''}
      ${groups.filter(g => g[1].length).map(([name, list]) => `<h2 class="rj-term">${B.esc(name)}</h2><div class="rj-units">${list.map(card).join('')}</div>`).join('')}
      <section class="rj-set rj-box">
        ${C.streams ? `<label>الشعبة: <select data-set="stream">${Object.entries(B.streams).map(([k, s]) => `<option value="${k}" ${S.stream === k ? 'selected' : ''}>${s.name}</option>`).join('')}</select></label>` : ''}
        <label><input type="checkbox" data-set="fridayRest" ${S.fridayRest ? 'checked' : ''}> الجمعة يوم راحة (لا تنطفئ السلسلة)</label>
        <label>هدف اليوم: <select data-set="goal">${[20, 30, 50, 80].map(g => `<option value="${g}" ${S.goal === g ? 'selected' : ''}>${g} نقطة</option>`).join('')}</select></label>
        <p class="muted">لتجد تقدّمك على جهاز آخر استعمل زر ☁️ في الأعلى. <button class="linkb" data-act="reset">ابدأ من الصفر</button></p>
      </section>`;
    S.streak.note = ''; save();
  }

  /* ---------------- مسار وحدة ---------------- */
  /* «حكاية الوحدة»: شريط مانهوا من ثلاث لقطات، مفتوح في أول زيارة ثم مطويّ */
  function storyStrip() {
    const lines = (J.story || {})[UNIT.id]; if (!lines) return '';
    const seen = (S.storySeen || {})[UNIT.id];
    return `<details class="rj-story"${seen ? '' : ' open'} data-story="${UNIT.id}"><summary>💬 حكاية الوحدة <small>${seen ? 'أعد قراءتها' : 'قبل أن تبدأ'}</small></summary>
      <div class="rj-panels">${lines.map(([who, mood, t], i) => `<div class="rj-panel ${i % 2 ? 'alt' : ''}" style="--i:${i}">
        <span class="rj-pface">${B.cast(who, mood, { bust: true })}<small>${B.castNames[who]}</small></span><p class="rj-pbub">${B.tex(t)}</p></div>`).join('')}</div></details>`;
  }
  function home() {
    if (!UNIT) return map();
    L = null;
    chrome();
    const st = S.streak;
    const firstNext = UNIT.nodes.findIndex((_, i) => status(i) === 'next');
    const rev = reviewIds();
    const nodes = UNIT.nodes.map((n, i) => {
      const s = status(i), d = ND(n), off = Math.round(Math.sin(i * 1.05) * 74);
      const cur = i === firstNext;
      return `<div class="rj-node ${s} ${n.type} ${cur ? 'cur' : ''}" style="--off:${off}px">
        ${cur ? `<div class="rj-guide">${B.cast(n.type === 'boss' ? 'idris' : i % 2 ? 'reem' : 'zaid', 'happy', { bust: true })}<span class="bubble">${n.type === 'boss' ? C.exam + ' بانتظارك' : n.type === 'book' ? 'افتح كتابك!' : i === 0 ? 'ابدأ من هنا!' : 'التالي!'}</span></div>` : ''}
        <button class="rj-disc" data-node="${i}" aria-label="${B.esc(n.title)}"><span class="ic">${s === 'locked' ? '🔒' : n.icon}</span>${s === 'faded' ? '<span class="crack" aria-hidden="true"></span>' : ''}</button>
        <b>${B.esc(n.title)}</b><small>${TYPE[n.type]}${d && d.done ? ' ' + stars(d.stars) : ''}${s === 'faded' ? ' · بهتت، راجعها' : ''}</small></div>`;
    }).join('');
    const crownOk = allDone(), cr = S.crown[UNIT.id];
    view.innerHTML = `
      ${st.note ? `<p class="rj-note">${B.esc(st.note)}</p>` : ''}
      <a class="rj-back" href="#">→ كل الوحدات</a>
      <section class="rj-unit">
        <div class="rj-uic" dir="ltr">${B.esc(UNIT.icon)}</div>
        <div><small>${C.path} · الوحدة ${UNIT.no}</small><h1>${B.esc(UNIT.title)}</h1><p>${B.esc(UNIT.tagline)}</p></div>
        <div class="rj-ubook">📖 الدرس ص ${UNIT.pages.lesson} · اختبر فهمك ص ${UNIT.pages.qcm} · البنك ص ${UNIT.pages.bank}${dots(UNIT) ? `<span title="${C.weight}">وزنها ${dots(UNIT)}</span>` : ''}</div>
      </section>
      ${storyStrip()}
      <div class="rj-dmini">${ring(xpToday(), S.goal, 40)}<span>هدف اليوم ${xpToday()} / ${S.goal}</span>${allQuestsDone() && !quests().chest ? '<button class="linkb" data-act="chest">🎁 صندوق اليوم</button>' : ''}</div>
      <section class="rj-path">
        ${rev.length ? `<div class="rj-node review" style="--off:0px"><button class="rj-disc" data-act="review"><span class="ic">🧠</span></button><b>مراجعة الذاكرة</b><small>${rev.length} ${rev.length > 10 ? 'خطأ' : 'أخطاء'} تنتظر التصحيح</small></div>` : ''}
        ${nodes}
        <div class="rj-node duel" style="--off:0px"><button class="rj-disc" data-act="duel-new" aria-label="مبارزة"><span class="ic">⚔️</span></button>
          <b>مبارزة</b><small>10 أسئلة من الوحدة، ثم تحدَّ بها صديقاً</small></div>
        <div class="rj-node crown ${crownOk ? (cr ? 'done' : 'next') : 'locked'}" style="--off:0px"><button class="rj-disc" data-act="crown"><span class="ic">${crownOk ? '👑' : '🔒'}</span></button>
          <b>التاج</b><small>${cr ? `تاج ذهبي · ${cr.score}/10` : crownOk ? '10 أسئلة، 5 دقائق، بلا تلميح' : 'يُفتح بعد كل العقد'}</small></div>
      </section>
      <a class="rj-back" href="#">→ كل الوحدات</a>`;
    S.streak.note = ''; save();
    const cur = view.querySelector('.rj-node.cur');
    if (cur && !RM) setTimeout(() => cur.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120);
  }

  /* ---------------- الدرس ---------------- */
  let L = null, ctrl = null;

  function startLesson(mode, node, duel) {
    const seed = duel && duel.seed != null ? duel.seed : (Date.now() ^ hash(mode + (node ? node.id : ''))) >>> 0, r = rng(seed);
    let base;
    if (mode === 'review') base = shuffle(reviewIds(UNIT ? UNIT.id : null), r).slice(0, 8).map(id => ITEMS.get(id));
    else if (mode === 'crown') {
      /* في المبارزة تُبنى الأسئلة بشعبة صاحب التحدي حتى تتطابق عند الطرفين */
      const st = (duel && duel.stream) || S.stream;
      const pool = UNIT.nodes.filter(n => n.type === 'practice' || n.type === 'trap').flatMap(n => n.items.map(x => resolve(x, st)).filter(Boolean).map(it => ({ it, node: n })));
      base = shuffle(pool, r).slice(0, 10);
    } else {
      const items = node.items.map(x => resolve(x)).filter(Boolean).map(it => ({ it, node }));
      base = node.type === 'practice' ? shuffle(items, r) : items;
    }
    L = {
      mode, node, r, queue: base.map(b => ({ ...b, inst: P.instance(b.it, r), retry: false })), idx: 0, total: base.length,
      cleared: 0, first: 0, wrong: 0, xp: 0, combo: 0, maxCombo: 0, pts: 0, maxPts: base.reduce((t, b) => t + (b.it.pts || 0), 0),
      t0: Date.now(), revealed: new Set(), boss: node && node.type === 'boss', results: [], seed, duel: duel || null,
    };
    if (mode === 'crown') L.deadline = Date.now() + 5 * 60e3;
    /* حكاية الوحدة تبقى مفتوحة حتى يبدأ التلميذ أول درس فيها (الرسم قد يتكرّر: popstate وhashchange) */
    if (UNIT) { S.storySeen = S.storySeen || {}; S.storySeen[UNIT.id] = 1; save(); }
    history.pushState({ rj: 1 }, '', '#lesson');
    renderItem();
  }

  const PRAISE = ['أحسنت!', 'ممتاز!', 'رائع!', 'بالضبط!', 'إجابة بطل!', 'تفكير سليم!'];
  const KINDLY = ['ليس تماماً', 'قريب!', 'لا بأس، هكذا نتعلّم', 'فخ ذكي، صحيح؟'];

  /* كلمة افتتاح الدرس: تتناوب بين الدروس (عدّاد محفوظ) */
  function opener() {
    const O = J.openers; if (!O || !O.length) return '';
    S.opener = ((S.opener || 0) + 1) % O.length; save();
    const [who, mood, t] = O[S.opener];
    return `<div class="rj-coach">${B.cast(who, mood, { bust: true })}<p>${B.esc(t)}</p></div>`;
  }
  function renderItem() {
    const q = L.queue[L.idx], it = q.inst, node = q.node;
    const [ic, label] = P.KIND[it.k] || ['🎯', ''];
    view.innerHTML = `<div class="rj-les ${L.boss ? 'boss' : ''}">
      <div class="rj-lbar"><button class="rj-x" data-act="quit" aria-label="خروج من الدرس">✕</button>
        <div class="rj-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${L.total}" aria-valuenow="${L.cleared}"><i style="width:${L.cleared / L.total * 100}%"></i></div>
        <span class="rj-combo ${L.combo >= 3 ? 'on' : ''}">🔥${L.combo >= 3 ? '×' + L.combo : ''}</span>
        ${L.duel && L.duel.score != null ? '<span class="rj-ghost" title="الشبح: صاحب التحدي"></span>' : ''}
        ${L.mode === 'crown' ? '<span class="rj-timer" dir="ltr"></span>' : '<button class="rj-hintb" data-act="hint" aria-label="تلميح">💡</button>'}</div>
      ${q.retry ? '<p class="rj-retry">↺ سؤال أخطأتَ فيه، بأرقام جديدة</p>' : ''}
      ${L.idx === 0 && L.mode === 'node' && B.castScene ? (L.boss ? B.castScene('board', C.exam + ': أجب بالترتيب، وكل سؤال بعلامته') : node.type === 'book' ? B.castScene('book', 'كنز الكتاب: افتح كتابك على الصفحة المذكورة') : opener()) : ''}
      ${L.boss && node.ctx ? `<div class="rj-ctx"><b>المعطى</b>${B.tex(node.ctx)}</div>` : ''}
      ${it.book ? `<div class="rj-bookcard"><span class="spine"></span><div><b>📖 كتابك · ص ${it.book.page}</b><small>التمرين <span dir="ltr">${B.esc(it.book.code)}</span>: ${B.esc(it.book.title)}</small></div></div>` : ''}
      <div class="rj-kind">${ic} ${label}${it.pts ? ` <em>${it.pts} ${it.pts > 2 ? 'نقاط' : it.pts === 2 ? 'نقطتان' : 'نقطة'}</em>` : ''}</div>
      <div class="rj-stage"></div>
      <div class="rj-help" hidden></div>
      <div class="rj-sheet" hidden></div></div>`;
    ctrl = P.mount($('.rj-stage'), it, { r: L.r, fx, onDone: answered });
    if (L.deadline) tick();
  }

  let timerId = 0;
  const tick = () => {
    clearTimeout(timerId);
    if (!L || !L.deadline) return;
    const left = Math.max(0, L.deadline - Date.now()), el = $('.rj-timer');
    if (el) { el.textContent = `${Math.floor(left / 60e3)}:${String(Math.floor(left / 1e3) % 60).padStart(2, '0')}`; el.classList.toggle('low', left < 45e3); }
    const gh = $('.rj-ghost');
    if (gh && L.duel) gh.textContent = `👻 ${Math.floor(L.duel.score * Math.min(1, (Date.now() - L.t0) / 1000 / L.duel.secs))} · أنت ${L.results.filter(Boolean).length}`;
    if (left <= 0) { toast('⏱ انتهى الوقت!'); return finish(); }
    timerId = setTimeout(tick, 500);
  };

  function answered(res) {
    const q = L.queue[L.idx], it = q.inst, id = q.it.id, revealed = L.revealed.has(L.idx);
    let gain = 0;
    if (res.ok) {
      L.combo++; L.maxCombo = Math.max(L.maxCombo, L.combo);
      if (!q.retry) L.first++;
      if (!revealed) {
        gain = L.boss ? (it.pts || 1) * 5 : it.book ? 20 : q.retry ? 5 : 10;
        if (L.combo >= 3 && !L.boss) gain += 2;
        S.ink += 1;
      }
      if (L.mode === 'review' && S.mistakes[id]) { S.mistakes[id].ok = (S.mistakes[id].ok || 0) + 1; if (S.mistakes[id].ok >= 2) delete S.mistakes[id]; bump('review'); }
      if (revealed) S.mistakes[id] = { n: ((S.mistakes[id] || {}).n || 0) + 1, ok: 0, at: today() };
      bump('correct'); bump('combo', L.combo, true);
      if (it.book) bump('book');
      fx.ok();
    } else {
      L.combo = 0; L.wrong++;
      S.mistakes[id] = { n: ((S.mistakes[id] || {}).n || 0) + 1, ok: 0, at: today() };
      if (!L.boss && L.mode !== 'crown' && !q.retry) L.queue.push({ ...q, inst: P.instance(q.it, L.r), retry: true });
      fx.bad();
    }
    if (L.boss) { L.pts += res.ok ? it.pts || 0 : 0; L.results.push({ q: it, ok: res.ok }); }
    if (L.mode === 'crown') L.results.push(res.ok);
    L.xp += gain;
    if (res.ok || L.boss || L.mode === 'crown' || q.retry) L.cleared++;
    save();
    sheet(res, it, gain, !res.ok && !L.boss && L.mode !== 'crown' && !q.retry);
  }

  function sheet(res, it, gain, requeued) {
    const sh = $('.rj-sheet');
    const who = res.ok ? (L.idx % 2 ? 'reem' : 'zaid') : 'idris';
    const ex = it.ex ? `<details class="rj-ex" ${res.ok ? '' : 'open'}><summary>${res.ok ? 'الحل المفصّل' : 'لماذا؟ الحل المفصّل'}</summary><div>${B.tex(it.ex)}</div></details>` : '';
    sh.className = 'rj-sheet ' + (res.ok ? 'good' : 'bad');
    sh.innerHTML = `<div class="rj-shead"><span class="rj-shero">${B.cast(who, res.ok ? 'happy' : 'think', { bust: true })}</span>
        <div><b>${res.ok ? PRAISE[L.idx % PRAISE.length] : KINDLY[L.wrong % KINDLY.length]}</b>
        ${res.ok && gain ? `<span class="rj-gain">+${gain} ⭐${L.combo >= 3 ? ` · 🔥 سلسلة ×${L.combo}` : ''}</span>` : ''}
        ${res.trap ? `<p class="rj-trap">${B.tex(res.trap)}</p>` : ''}
        ${requeued ? '<p class="muted">سيعود إليك هذا السؤال في آخر الدرس.</p>' : ''}</div></div>
      ${ex}<button class="btn ${res.ok ? 'gold' : 'navy'} rj-next" data-act="next">${res.ok ? 'متابعة' : 'فهمت، متابعة'} ←</button>`;
    sh.hidden = false;
    $('.rj-help').hidden = true;
    const hb = $('.rj-hintb'); if (hb) hb.disabled = true;
    const p = $('.rj-prog i'); if (p) p.style.width = (L.cleared / L.total * 100) + '%';
    const cb = $('.rj-combo'); if (cb) { cb.className = 'rj-combo' + (L.combo >= 3 ? ' on pop' : ''); cb.textContent = '🔥' + (L.combo >= 3 ? '×' + L.combo : ''); }
    setTimeout(() => { const b = $('.rj-next'); if (b) b.focus({ preventScroll: true }); }, 50);
    if (!RM) sh.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function next() {
    L.idx++;
    if (L.idx >= L.queue.length) return finish();
    renderItem();
    window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  }

  /* سلّم التلميح */
  function hint() {
    const q = L.queue[L.idx], it = q.inst, help = $('.rj-help');
    if (!help.hidden) { help.hidden = true; return; }
    const page = pageOf(it, q.node), skill = it.skill && B.book.skills[it.skill];
    help.innerHTML = `<p class="rj-hl">سلّم التلميح: ابدأ بالدرجة الأولى</p>
      <button data-h="1">📖 <b>أين في كتابي؟</b><small>مجاناً</small></button>
      <button data-h="2" ${S.ink < 5 ? 'disabled' : ''}>🪄 <b>دفعة صغيرة</b><small>−5 💧</small></button>
      <button data-h="3" ${S.ink < 15 ? 'disabled' : ''}>🔓 <b>الحل كاملاً</b><small>−15 💧 · بلا نقاط</small></button>
      <div class="rj-hout"></div>`;
    help.hidden = false;
    help.onclick = e => {
      const b = e.target.closest('[data-h]'); if (!b) return;
      const out = help.querySelector('.rj-hout'), n = +b.dataset.h;
      if (n === 1) { out.innerHTML = B.tex(`افتح كتابك **ص ${page}**${skill ? `: ${skill.name}` : it.book ? `، التمرين ${it.book.code}` : ''}. الفكرة التي تحتاجها هناك.`); bump('book'); }
      if (n === 2) { S.ink -= 5; out.innerHTML = B.tex(ctrl.assist() || ''); }
      if (n === 3) { S.ink -= 15; L.revealed.add(L.idx); out.innerHTML = it.ex ? B.tex(it.ex) : 'لا يوجد حل مكتوب لهذا السؤال.'; }
      b.disabled = true; save(); chrome(); fx.tap();
    };
  }

  /* ---------------- مبارزة الشبح ---------------- */
  let last = null, pending = null;
  const mmss = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const parseDuel = code => {
    const [u, seed36, score, secs, stream = ''] = String(code).split('.');
    const d = { u, seed: parseInt(seed36, 36), score: +score, secs: +secs, stream };
    const ok = J.units[u] && Number.isInteger(d.seed) && d.seed >= 0 && d.seed <= 0xffffffff
      && Number.isInteger(d.score) && d.score >= 0 && d.score <= 10 && Number.isInteger(d.secs) && d.secs >= 1 && d.secs <= 300
      && (!stream || (B.streams && B.streams[stream]));
    return ok ? d : null;
  };
  function duelIntro(d) {
    L = null; pending = d; chrome();
    const U = J.units[d.u];
    view.innerHTML = `<section class="rj-res rj-intro"><div class="rj-rhero">${B.cast('zaid', 'think')}</div>
      <h1>تحدٍّ من صديق ⚔️</h1>
      <p>وحدة «${B.esc(U.title)}». أجاب صديقك عن <b dir="ltr">${d.score} / 10</b> في <b dir="ltr">${mmss(d.secs)}</b>.</p>
      <p class="muted">الأسئلة العشرة نفسها، 5 دقائق، بلا تلميح. تفوز بعلامة أعلى، أو بالعلامة نفسها في وقت أقل.</p>
      <div class="rj-ract"><a class="btn ghost" href="#">لاحقاً</a><button class="btn gold" data-act="duel-start">قبلتُ التحدي ←</button></div></section>`;
  }
  async function shareDuel() {
    if (!last) return;
    const code = [last.u, last.seed.toString(36), last.score, last.secs, last.stream].join('.');
    const path = `${location.pathname.split('/').pop() || 'rihla.html'}#d=${code}`;
    const text = `⚔️ تحدّيتُك في «${J.units[last.u].title}»: أجبتُ ${last.score}/10 في ${mmss(last.secs)}.\nالأسئلة العشرة نفسها بانتظارك، هل تسبق شبحي؟\n{link}`;
    if (window.BayanShare) return window.BayanShare.open({ text, path });
    try { await navigator.clipboard.writeText(text.replace('{link}', new URL(path, location.href).href)); toast('نُسخ رابط التحدي: أرسله لصديقك.'); } catch { toast('تعذّر النسخ على هذا الجهاز.'); }
  }

  function finish() {
    clearTimeout(timerId);
    const dur = Math.round((Date.now() - L.t0) / 1000), node = L.node;
    const acc = L.total ? L.first / L.total : 0;
    const perfect = L.wrong === 0 && !L.revealed.size && L.mode !== 'crown';
    let nstars = perfect ? 3 : acc >= 0.75 ? 2 : 1, title = 'درس مكتمل!', pass = true, extra = '';
    if (L.boss) {
      pass = L.pts * 2 >= L.maxPts;
      title = pass ? `أتممتَ ${C.exam} بنجاح` : 'لم تبلغ نصف العلامة هذه المرة';
      nstars = L.pts === L.maxPts ? 3 : L.pts * 4 >= L.maxPts * 3 ? 2 : 1;
      if (pass) L.xp += 20;
      extra = `<div class="rj-bareme"><h3>العلامة: ${L.pts} / ${L.maxPts} <small>(≈ ${Math.round(L.pts / L.maxPts * 20 * 2) / 2} / 20)</small></h3>
        <ul>${L.results.map((x, i) => `<li class="${x.ok ? 'ok' : 'no'}"><span>السؤال ${i + 1}</span><b>${x.ok ? x.q.pts : 0} / ${x.q.pts}</b></li>`).join('')}</ul>
        ${pass ? '' : '<p>تحتاج نصف العلامة على الأقل. راجع الحل المفصّل لكل سؤال ثم عُد إليه.</p>'}</div>`;
    }
    let crowned = false;
    if (L.mode === 'crown') {
      const score = L.results.filter(Boolean).length;
      const ghost = L.duel && L.duel.score != null ? L.duel : null;
      last = { u: UNIT.id, seed: L.seed, score, secs: Math.max(1, Math.min(300, dur)), stream: (L.duel && L.duel.stream) || S.stream || '' };
      crowned = score >= 8 && (!L.duel || allDone());
      if (ghost) {
        const win = score > ghost.score || (score === ghost.score && last.secs < ghost.secs);
        const tie = score === ghost.score && last.secs === ghost.secs;
        pass = win;
        title = win ? 'سبقتَ الشبح! 👻' : tie ? 'تعادل تامّ!' : 'الشبح سبقك هذه المرة';
        extra = `<div class="rj-bareme rj-duel"><div><small>أنت</small><b dir="ltr">${score} / 10</b><span dir="ltr">${mmss(last.secs)}</span></div><em>⚔️</em><div><small>صاحب التحدي</small><b dir="ltr">${ghost.score} / 10</b><span dir="ltr">${mmss(ghost.secs)}</span></div></div>`;
      } else {
        pass = score >= 8;
        title = L.duel ? 'سُجّلت محاولتك' : pass ? 'التاج لك! 👑' : 'اقتربت من التاج';
        extra = `<div class="rj-bareme"><h3>${score} / 10 ${L.results.length < 10 ? `<small>(أجبتَ عن ${L.results.length} قبل نهاية الوقت)</small>` : ''}</h3>${pass || L.duel ? '' : '<p>التاج يحتاج 8 من 10.</p>'}</div>`;
      }
      extra += '<button class="btn teal rj-chal" data-act="duel-share">⚔️ تحدَّ صديقاً بالأسئلة نفسها</button>';
      if (crowned) { L.xp += 50; S.crown[UNIT.id] = { score, at: today() }; }
    }
    if (perfect) { L.xp += 10; S.perfect++; bump('perfect'); if (S.perfect % 3 === 0 && S.streak.shields < 2) { S.streak.shields++; setTimeout(() => toast('🛡️ كسبتَ درعاً للسلسلة: يحميها يوماً تغيب فيه.'), 900); } }
    S.xp += L.xp; S.days[today()] = xpToday() + L.xp;
    bump('xp', L.xp); bump('lesson');
    if (L.mode === 'node' && pass) {
      const k = nkey(node), old = S.nodes[k] || {};
      S.nodes[k] = { done: true, stars: Math.max(old.stars || 0, nstars), at: today() };
    }
    /* السلسلة */
    let lit = false;
    if (S.streak.last !== today()) { S.streak.n = S.streak.last === addDays(today(), -1) ? S.streak.n + 1 : 1; S.streak.last = today(); lit = true; }
    save(); chrome();
    const goalNow = xpToday() >= S.goal && xpToday() - L.xp < S.goal;
    history.replaceState(null, '', here());
    /* من يظهر في النتيجة: الأستاذ إدريس يحكم على تمرين البكالوريا، زيد يرفع التاج، وزيد/ريم بالتناوب في الدروس */
    const pal = UNIT && UNIT.no % 2 ? 'reem' : 'zaid';
    const rwho = L.boss ? 'idris' : L.mode === 'crown' ? 'zaid' : pass ? pal : (pal === 'zaid' ? 'reem' : 'zaid');
    const rprop = !pass ? '' : L.mode === 'crown' && !L.duel ? 'crown' : 'star';
    view.innerHTML = `<section class="rj-res ${pass ? 'win' : ''}${crowned && !L.duel ? ' crownwin' : ''}">
      <div class="rj-rhero">${B.cast(rwho, pass ? 'happy' : 'think', { prop: rprop })}</div>
      <h1>${title}</h1>${L.mode === 'node' && pass ? stars(nstars) : ''}
      <div class="rj-tiles">
        <div><span>⭐</span><b>+${L.xp}</b><small>نقطة</small></div>
        <div><span>🎯</span><b>${Math.round(acc * 100)}%</b><small>من أول محاولة</small></div>
        <div><span>⏱</span><b dir="ltr">${Math.floor(dur / 60)}:${String(dur % 60).padStart(2, '0')}</b><small>المدة</small></div>
        <div class="${lit ? 'lit' : ''}"><span>🔥</span><b>${S.streak.n}</b><small>${lit ? 'سلسلتك ازدادت!' : 'يوم متتالٍ'}</small></div>
      </div>
      ${extra}
      ${goalNow ? '<p class="rj-goalhit">🎯 بلغتَ هدف اليوم!</p>' : ''}
      ${L.maxCombo >= 5 ? `<p class="muted">أطول سلسلة إجابات صحيحة: ${L.maxCombo}</p>` : ''}
      <div class="rj-ract">${L.boss && !pass ? '<button class="btn ghost" data-act="again">أعد المحاولة</button>' : ''}<button class="btn gold" data-act="home">متابعة ←</button></div></section>`;
    if (pass) { fx.win(); confetti(); } else fx.thud();
    L = null;
  }

  const here = () => (UNIT ? '#' + UNIT.id : '#');

  async function quit() {
    if (!L) return home();
    const v = await modal('<h3>هل تخرج من الدرس؟</h3><p>سيضيع تقدّمك في هذا الدرس فقط. الأخطاء التي سُجّلت تبقى في مراجعة الذاكرة.</p>', [{ t: 'أكمل الدرس', v: false, cls: 'gold' }, { t: 'اخرج', v: true }]);
    if (v) { clearTimeout(timerId); L = null; history.replaceState(null, '', here()); home(); }
  }

  /* ---------------- الأحداث ---------------- */
  view.addEventListener('click', async e => {
    const nb = e.target.closest('[data-node]');
    if (nb) {
      const i = +nb.dataset.node, s = status(i), n = UNIT.nodes[i];
      if (s === 'locked') { toast(`🔒 أكمل «${UNIT.nodes[i - 1].title}» أولاً.`); return fx.thud(); }
      fx.tap(); return startLesson('node', n);
    }
    const ub = e.target.closest('[data-unit]');
    if (ub) { fx.tap(); location.hash = '#' + ub.dataset.unit; return; }
    const sb = e.target.closest('[data-stream]');
    if (sb) { S.stream = sb.dataset.stream; save(); return location.reload(); }
    const g = e.target.closest('[data-goal]');
    if (g) { S.goal = +g.dataset.goal; save(); view.querySelectorAll('.rj-goal').forEach(x => x.classList.toggle('on', x === g)); return fx.tap(); }
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'next') return next();
    if (act === 'hint') return hint();
    if (act === 'quit') return quit();
    if (act === 'home') return home();
    if (act === 'again') return startLesson('node', UNIT.nodes.find(n => n.type === 'boss'));
    if (act === 'seen') { S.seen = true; save(); return home(); }
    if (act === 'review') return startLesson('review');
    if (act === 'review-all') return startLesson('review');
    if (act === 'crown') { if (!allDone()) { toast('🔒 التاج يُفتح بعد إكمال كل العقد.'); return fx.thud(); } return startLesson('crown'); }
    if (act === 'duel-new') return startLesson('crown', null, { stream: S.stream || '' });
    if (act === 'duel-start' && pending) { UNIT = J.units[pending.u]; return startLesson('crown', null, pending); }
    if (act === 'duel-share') return shareDuel();
    if (act === 'chest') { const Q = quests(); Q.chest = true; S.ink += 25; save(); fx.win(); confetti(); toast('🎁 +25 💧 من صندوق اليوم'); return home(); }
    if (act === 'reset') {
      const v = await modal('<h3>البدء من الصفر؟</h3><p>يُمحى تقدّمك في الرحلة على هذا الجهاز وعلى أجهزتك المرتبطة: العقد والسلسلة والحبر.</p>', [{ t: 'تراجع', v: false, cls: 'gold' }, { t: 'امحُ وابدأ', v: true }]);
      if (v) { S = JSON.parse(JSON.stringify(DEF)); save(); window.BayanID && BayanID.reset(KEY); location.hash = ''; location.reload(); }
    }
  });
  view.addEventListener('change', e => {
    const s = e.target.closest('[data-set]'); if (!s) return;
    if (s.dataset.set === 'stream') { S.stream = s.value; save(); return location.reload(); }
    S[s.dataset.set] = s.type === 'checkbox' ? s.checked : +s.value; save(); home();
  });
  $('#muteBtn').addEventListener('click', () => { S.mute = !S.mute; save(); chrome(); });
  document.addEventListener('keydown', e => {
    if (!L || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const sh = $('.rj-sheet');
    if (sh && !sh.hidden) { if (e.key === 'Enter') { e.preventDefault(); next(); } return; }
    if (ctrl) ctrl.key(e.key);
  });
  /* التوجيه: # = الخريطة، #u4 = مسار الوحدة، #lesson = درس جارٍ */
  function route() {
    const h = location.hash.slice(1);
    if (h === 'lesson') { history.replaceState(null, '', here()); }
    if (h.startsWith('d=')) {
      const d = parseDuel(h.slice(2));
      if (d) { UNIT = J.units[d.u]; duelIntro(d); return window.scrollTo(0, 0); }
      history.replaceState(null, '', location.pathname);
      toast('رابط التحدي غير صالح.');
      UNIT = null; return home();
    }
    UNIT = J.units[h] && unitOk(h) ? J.units[h] : null;
    home();
    window.scrollTo(0, 0);
  }
  addEventListener('popstate', () => { if (L) { clearTimeout(timerId); L = null; } route(); });
  addEventListener('hashchange', () => { if (!L) route(); });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

  J.app = { state: () => S, home, route, current: () => (L ? L.queue[L.idx].inst : null) };
  route();
})();
