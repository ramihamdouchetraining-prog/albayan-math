/* =====================================================================
   منصة البيان — محرك التشخيص، خطة المراجعة، الترتيب (بدون أي إطار عمل)
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN, CFG = B.config || {};
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');

  /* ---------------- التخزين المحلي ---------------- */
  const KEY = 'bayan.v1';
  const DEF = { profile: null, guest: false, mute: false, ranked: {}, best: {}, board: [], pending: [], notebook: {}, verified: false, keyLock: 0, streak: { last: '', n: 0 }, device: '' };
  let S;
  try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = { ...DEF }; }
  if (!S.profile && B.sharedProfile.get()) S.profile = B.sharedProfile.get();
  { const sp = B.sharedProfile.get(); if (S.profile && sp) { if (sp.avatar) S.profile.avatar = sp.avatar; else delete S.profile.avatar; } }   // الصورة تُقرأ من الملف المشترك (يغيّرها أيضاً «حسابي»)
  if (!S.device) S.device = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'd' + Date.now() + Math.random().toString(16).slice(2);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* وضع خاص */ } };
  save();

  /* ---------------- أدوات ---------------- */
  const esc = B.esc, tex = B.tex;
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const i32 = r => Math.floor(r() * 4294967296) >>> 0;
  const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const newSeed = () => Math.floor(Math.random() * 4294967296) >>> 0;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const rankOf = s20 => B.ranks.find(r => s20 >= r.min);
  const unitOf = skill => String(skill).split('.')[0];
  const skillOf = id => B.book.skills[id] || { name: id, page: '—' };
  const LETTERS = ['أ', 'ب', 'ج', 'د'];

  /* ---------------- الصوت والاهتزاز (هادئ، 0 كيلوبايت) ---------------- */
  let actx;
  const tone = (f, at, dur, type = 'sine', vol = 0.07) => {
    if (S.mute) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + at;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch { /* لا صوت */ }
  };
  const buzz = p => { if (!S.mute && navigator.vibrate) navigator.vibrate(p); };
  const sfx = {
    tap() { tone(1400, 0, 0.03, 'triangle', 0.03); },
    ok() { tone(784, 0, 0.1); tone(1175, 0.09, 0.18); buzz(12); },
    bad() { tone(185, 0, 0.2, 'sine', 0.06); buzz([18, 40, 18]); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.28, 'triangle', 0.06)); },
  };

  /* ---------------- الخادم: محلي أو Supabase ---------------- */
  const online = B.online;
  const api = async (path, opt = {}) => {
    try { return await B.rest('/rest/v1/' + path, opt); }
    catch (e) { if (e.status === 409) return null; throw e; }  // 409 = المحاولة الأولى مسجلة مسبقاً
  };
  const backend = {
    async push(row) { await B.submitScore(row); },   // عبر الدالة المحمية submit_score
    async log(rows) { if (online && rows.length) try { await api('answers', { method: 'POST', prefer: 'return=minimal', body: rows }); } catch { /* التحليلات اختيارية */ } },
    async submit(row) {
      S.board.push(row); save();
      if (!online) return;
      try { await this.push(row); } catch { S.pending.push(row); save(); }
    },
    async flush() {
      if (!online || !S.pending.length) return;
      const q = S.pending.slice(); S.pending = [];
      for (const row of q) { try { await this.push(row); } catch { S.pending.push(row); } }
      save();
    },
    async top(quiz) {
      if (online) return api(`scores?level=eq.1as&quiz=eq.${quiz}&hidden=eq.false&select=name,wilaya,points,score20,duration_s,verified&order=points.desc,duration_s.asc&limit=50`);
      return S.board.filter(x => x.quiz === quiz && !x.hidden).sort((a, b) => b.points - a.points || a.duration_s - b.duration_s);
    },
    async wilayas(quiz) {
      if (online) return api(`wilaya_league?level=eq.1as&quiz=eq.${quiz}&select=wilaya,n,avg_points,rating&order=rating.desc&limit=80`);
      const m = {};
      S.board.filter(x => x.quiz === quiz && !x.hidden).forEach(x => { (m[x.wilaya] = m[x.wilaya] || []).push(x.points); });
      return Object.entries(m).map(([wilaya, p]) => ({ wilaya, n: p.length, avg_points: Math.round(p.reduce((a, b) => a + b, 0) / p.length), rating: Math.round((p.reduce((a, b) => a + b, 0) + 5 * 500) / (p.length + 5)) })).sort((a, b) => b.rating - a.rating);
    },
  };

  /* ---------------- تعريف الاختبارات ---------------- */
  const QUIZ = {
    u1: { title: 'تشخيص الوحدة 1', sub: B.book.units.u1.name, icon: B.book.units.u1.icon },
    u2: { title: 'تشخيص الوحدة 2', sub: B.book.units.u2.name, icon: B.book.units.u2.icon },
    u3: { title: 'تشخيص الوحدة 3', sub: B.book.units.u3.name, icon: B.book.units.u3.icon },
    speed: { title: 'سباق السرعة', sub: '', icon: '⚡' },
  };
  let N = 10, SPEED_TOTAL = 600, FAST_MS = 2000;
  const BONUS_WINDOW = 60;
  const syncSettings = () => {
    const st = B.settings;
    N = Math.min(20, Math.max(5, Number(st.quizLength) || 10));
    SPEED_TOTAL = Math.min(60, Math.max(2, Number(st.speedMinutes) || 10)) * 60;
    FAST_MS = Math.min(6, Math.max(0.5, Number(st.fastSeconds) || 2)) * 1000;
    ['u1', 'u2', 'u3'].forEach(u => { const x = B.book.units[u] || {}; QUIZ[u].sub = x.name || ''; QUIZ[u].icon = x.icon || QUIZ[u].icon; });
    QUIZ.speed.title = `سباق الـ ${SPEED_TOTAL / 60} دقائق`;
    QUIZ.speed.sub = `جاهزية ليلة الفرض: ${N} أسئلة من الوحدات الثلاث`;
  };
  syncSettings();

  const inst = (q, gseed, sseed) => {
    const d = q.gen ? q.gen(rng(gseed)) : q;
    const opts = [{ t: d.o[0], ok: true }, ...d.o.slice(1).map(x => ({ t: x[0], trap: x[1] }))];
    return { id: q.id, skill: q.skill, q: d.q, ex: d.ex || q.ex, opts: shuffle(opts, rng(sseed)), gseed };
  };

  /* توزيع متوازن لموضع الإجابة الصحيحة (أ/ب/ج/د) داخل الاختبار الواحد: لا سلاسل من «أ» */
  const placeOk = (it, p) => { const i = it.opts.findIndex(o => o.ok); if (i >= 0 && p < it.opts.length && i !== p) [it.opts[i], it.opts[p]] = [it.opts[p], it.opts[i]]; return it; };
  const okSlots = (n, r) => shuffle(Array.from({ length: n }, (_, i) => i % 4), r);
  const balanceOk = (items, r) => { const pos = okSlots(items.length, r); return items.map((it, i) => placeOk(it, pos[i])); };
  const build = (quizId, seed) => {
    const r = rng(seed), by = {};
    const pool = B.activeBank().filter(q => quizId === 'speed' || unitOf(q.skill) === quizId);
    pool.forEach(q => (by[q.skill] = by[q.skill] || []).push(q));
    const pickQ = s => by[s][Math.floor(r() * by[s].length)];
    let chosen;
    if (quizId === 'speed') {
      const base = Math.floor(N / 3), quota = shuffle([base, base, base].map((b, i) => b + (i < N - 3 * base ? 1 : 0)), r); chosen = [];
      ['u1', 'u2', 'u3'].forEach((u, k) => shuffle(Object.keys(by).filter(s => unitOf(s) === u), r).slice(0, quota[k]).forEach(s => chosen.push(pickQ(s))));
      chosen = chosen.concat(shuffle(pool.filter(q => !chosen.includes(q)), r).slice(0, N - chosen.length));
    } else {
      chosen = shuffle(Object.keys(by), r).map(pickQ);
      chosen = chosen.concat(shuffle(pool.filter(q => !chosen.includes(q)), r).slice(0, N - chosen.length));
    }
    return balanceOk(shuffle(chosen, r).slice(0, N).map(q => inst(q, i32(r), i32(r))), r);
  };

  /* ---------------- حالة الاختبار الجاري ---------------- */
  let Q = null, tick = null, challenge = null;
  const stopTick = () => { if (tick) { clearInterval(tick); tick = null; } };

  /* ---------------- رابط «تحدَّ صديقك» ---------------- */
  const readChallenge = () => {
    const m = location.hash.match(/^#c=(u1|u2|u3|speed)\.(\d+)\.(\d+(?:\.\d+)?)\.(.*)$/);
    if (!m) return null;
    let name = 'صديقك'; try { name = decodeURIComponent(m[4]).slice(0, 20) || name; } catch { /* رابط تالف */ }
    return { quiz: m[1], seed: Number(m[2]) >>> 0, score: Math.min(20, Number(m[3])), name };
  };

  /* =====================================================================
     الواجهات
     ===================================================================== */
  const go = html => { stopTick(); view.innerHTML = html; window.scrollTo(0, 0); syncChrome(); };
  const syncChrome = () => {
    $('#muteBtn').textContent = S.mute ? '🔇' : '🔊';
    $('#muteBtn').setAttribute('aria-pressed', String(S.mute));
    $('#who').textContent = S.profile ? `${S.profile.name} • ${S.profile.wilaya}` : 'ضيف';
  };

  function home() {
    const nb = Object.keys(S.notebook).length;
    const card = id => {
      const q = QUIZ[id], best = S.best[id], done = S.ranked[id];
      return `<button class="card quiz ${id === 'speed' ? 'speed' : ''}" data-act="start" data-quiz="${id}">
        <span class="ico">${q.icon}</span>
        <span class="ct"><b>${q.title}</b><small>${esc(q.sub)}</small>
          <span class="tags"><i class="tag ${done ? 'free' : 'gold'}">${done ? 'تدريب حر' : 'محاولتك الأولى تدخل الترتيب'}</i>${best != null ? `<i class="tag">أفضل علامة ${best}/20</i>` : ''}</span></span>
      </button>`;
    };
    go(`
      <section class="hero">
        <p class="kicker">المنصة الرقمية المرافقة لكتاب</p>
        <h1>البيان في رياضيات التعليم الثانوي</h1>
        <p class="lead">السنة الأولى ثانوي — الفصل الأول. اختبر نفسك في 5 دقائق، واخرج بـ<b>خطة مراجعة</b> تدلّك على الصفحة التي تسدّ ثغرتك في الكتاب.</p>
        ${B.settings.announcement ? `<p class="announce">📣 ${esc(B.settings.announcement)}</p>` : ''}
        ${S.streak.n > 1 ? `<p class="streak">🔥 ${S.streak.n} أيام متتالية من المراجعة</p>` : ''}
      </section>
      ${challenge ? `<section class="banner">
        <b>⚔️ ${esc(challenge.name)} يتحدّاك!</b>
        <span>حصل على ${challenge.score}/20 في «${QUIZ[challenge.quiz].title}». ستجيب عن الأسئلة نفسها.</span>
        <button class="btn gold" data-act="start" data-quiz="${challenge.quiz}" data-ch="1">اقبل التحدي</button>
      </section>` : ''}
      <h2 class="sec">اختر تشخيصك</h2>
      <div class="grid">${['u1', 'u2', 'u3'].map(card).join('')}</div>
      <div class="grid">${card('speed')}</div>
      <h2 class="sec">العب وافهم</h2>
      <div class="grid">
        <a class="card speed" href="rihla-1as.html" style="grid-column:1/-1;text-decoration:none"><span class="ico">🧭</span><span class="ct"><b>رحلة الأولى ثانوي</b><small>لعبة تفاعلية بالوحدات الثلاث: تحديات متدرجة، فخاخ شائعة، كنوز من الكتاب، تمرين فرض لكل وحدة، ومبارزة مع صديق</small><span class="tags"><i class="tag gold">جديد</i></span></span></a>
      </div>
      <h2 class="sec">أدواتك</h2>
      <div class="grid two">
        <button class="card tool" data-act="clinic"><span class="ico">🩺</span><span class="ct"><b>عيادة الأخطاء ${S.verified ? '' : '🔒'}</b><small>${nb ? `${nb} سؤال ينتظر العلاج` : 'تُجمع هنا أسئلتك الخاطئة لتعيدها حتى تُشفى'}</small></span></button>
        <button class="card tool" data-act="board"><span class="ico">🏅</span><span class="ct"><b>قائمة الأوائل ودوري الولايات</b><small>الأفراد • الولايات الـ 69</small></span></button>
        ${S.verified ? '' : `<button class="card tool" data-act="key"><span class="ico">🔑</span><span class="ct"><b>مفتاح البيان</b><small>أثبت أن الكتاب بين يديك وافتح العيادة والشارة الموثّقة ✓</small></span></button>`}
        <button class="card tool" data-act="profile"><span class="ico">${S.profile && S.profile.avatar && window.BayanAvatars ? BayanAvatars.img(S.profile.avatar, S.profile.name, 34) : '👤'}</span><span class="ct"><b>ملفي</b><small>${S.profile ? esc(S.profile.name) + ' — ' + esc(S.profile.wilaya) : 'اختر اسماً مستعاراً وولايتك'}</small></span></button>
      </div>
      <p class="foot">المنصة تُشخِّص، والكتاب يُعالِج: الحلول المفصلة، مجهر المصحِّح والتمارين العلاجية كلها في صفحات «البيان».<br>© الأستاذ رامي حمدوش</p>`);
  }

  /* ---------------- الملف الشخصي ---------------- */
  function profile(after) {
    const p = S.profile || { name: '', wilaya: '' };
    go(`<section class="panel">
      <h2>👤 ملفك في المنصة</h2>
      <p class="muted">اسم مستعار أو اسمك الأول فقط. لا نطلب هاتفاً ولا بريداً ولا اسم المؤسسة.</p>
      <label>الاسم الظاهر في قائمة الأوائل<input id="pName" maxlength="20" autocomplete="off" value="${esc(p.name)}" placeholder="مثال: أمين.ب"></label>
      <label>الولاية<select id="pWil"><option value="">— اختر ولايتك —</option>${B.wilayas.map((w, i) => `<option value="${esc(w)}" ${w === p.wilaya ? 'selected' : ''}>${String(i + 1).padStart(2, '0')} — ${esc(w)}</option>`).join('')}</select></label>
      ${window.BayanAvatars ? BayanAvatars.picker(p.avatar) : ''}
      <p class="err" id="pErr" hidden>اكتب اسماً (حرفان على الأقل) واختر ولايتك.</p>
      <div class="row">
        <button class="btn gold" data-act="saveProfile" data-after="${after || ''}">حفظ</button>
        <button class="btn ghost" data-act="guest" data-after="${after || ''}">${after ? 'أكمل كضيف (خارج الترتيب)' : 'رجوع'}</button>
      </div>
    </section>`);
  }

  function clock() {
    if (!Q) return stopTick();
    const el = $('#clock'); if (!el) return;
    if (Q.mode === 'speed') {
      const left = SPEED_TOTAL - (Date.now() - Q.t0) / 1000;
      if (left <= 0) { while (Q.ans.length < Q.items.length) Q.ans.push({ it: Q.items[Q.ans.length], ok: false, skipped: true, hes: true, t: 0 }); return finish(); }
      el.textContent = '⏳ ' + mmss(left); el.classList.toggle('hot', left < 60);
    } else el.textContent = '⏱ ' + mmss((Date.now() - Q.qt0) / 1000);
  }

  function renderQ() {
    const it = Q.items[Q.i], u = B.book.units[unitOf(it.skill)] || { icon: '📘', short: '' };
    Q.hes = false; Q.locked = false; Q.qt0 = Date.now();
    view.innerHTML = `
      <section class="quizbar">
        <button class="x" data-act="quit" aria-label="إنهاء">✕</button>
        <div class="prog"><span style="width:${(Q.i / Q.items.length) * 100}%"></span></div>
        <span class="count">${Q.i + 1}/${Q.items.length}</span>
        <span class="clock" id="clock">⏱ 00:00</span>
      </section>
      <section class="qcard">
        <p class="chip">${u.icon} ${esc(u.short)}${Q.ranked ? ' <i class="tag gold">محاولة مُحتسبة</i>' : ''}</p>
        <h2 class="qtext">${tex(it.q)}</h2>
        <div class="opts">${it.opts.map((o, k) => `<button class="opt" data-act="answer" data-k="${k}"><span class="lt">${LETTERS[k]}</span><span class="ot">${tex(o.t)}</span></button>`).join('')}</div>
        <button class="hes" data-act="hes" aria-pressed="false">🤔 متردّد في الإجابة</button>
        <div id="fb"></div>
      </section>`;
    window.scrollTo(0, 0); clock(); syncChrome();
  }

  function answer(k) {
    if (!Q || Q.locked) return; Q.locked = true;
    const it = Q.items[Q.i], o = it.opts[k], t = Date.now() - Q.qt0, fast = t < FAST_MS;
    Q.ans.push({ it, ok: !!o.ok, hes: Q.hes, fast, t, trap: o.trap || null });
    const btns = view.querySelectorAll('.opt');
    btns.forEach((b, j) => { b.disabled = true; if (it.opts[j].ok) b.classList.add('good'); });
    if (!o.ok) btns[k].classList.add('wrong');
    $('.hes').disabled = true;
    o.ok ? sfx.ok() : sfx.bad();
    const last = Q.i === Q.items.length - 1;
    if (Q.mode === 'speed') return setTimeout(next, 420);
    const sk = skillOf(it.skill);
    $('#fb').innerHTML = `<div class="fb ${o.ok ? 'ok' : 'no'}">
      <b>${o.ok ? (Q.hes ? '✔ صحيح… لكنك متردّد: سنضعها في قائمة التثبيت.' : (fast ? '✔ صحيح — لكن بسرعة تشبه التخمين، سنتحقق منها لاحقاً.' : '✔ إجابة صحيحة وواثقة')) : (Q.hes ? '✘ ثغرة مكتشفة — جيّد أنك كنت صادقاً مع نفسك.' : '✘ انتبه: كنت واثقاً والإجابة خاطئة (وهم الإتقان).')}</b>
      ${!o.ok && o.trap ? `<p>🔬 <u>الفخ الذي وقعت فيه:</u> ${tex(o.trap)}</p>` : ''}
      ${it.ex ? `<details class="ex" ${o.ok ? '' : 'open'}><summary>🧮 الحل المفصّل</summary><div>${tex(it.ex)}</div></details>` : ''}
      ${!o.ok ? `<p>📖 الشرح الكامل في الكتاب: «${esc(sk.name)}» — <b>ص ${sk.page}</b></p>` : ''}
      <button class="btn gold" data-act="next">${last ? 'اعرض خطة المراجعة' : 'السؤال التالي ←'}</button>
    </div>`;
    $('#fb .btn').focus({ preventScroll: true });
    $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function next() { if (!Q) return; if (Q.i >= Q.items.length - 1) return finish(); Q.i++; renderQ(); }

  /* ---------------- التصحيح والتشخيص ---------------- */
  function grade() {
    const A = Q.ans, n = A.length || 1;
    const correct = A.filter(a => a.ok).length;
    const score20 = Math.round((correct / n) * 20 * 2) / 2;
    let pts = 0, honest = 0;
    A.forEach(a => {
      const unsure = a.hes || a.fast;
      if (a.ok) { pts += unsure ? 70 : 100; if (!a.fast) pts += Math.round(20 * Math.max(0, 1 - a.t / 1000 / BONUS_WINDOW)); }
      else if (!unsure && !a.skipped) pts -= 30;
      if ((a.ok && !unsure) || (!a.ok && unsure)) honest++;
    });
    const st = {};
    A.forEach(a => {
      const s = st[a.it.skill] = st[a.it.skill] || { ok: 0, n: 0, lvl: 0, traps: [] };
      s.n++; if (a.ok) s.ok++;
      const lvl = a.ok ? ((a.hes || a.fast) ? 1 : 0) : ((a.hes || a.skipped) ? 2 : 3);
      s.lvl = Math.max(s.lvl, lvl); if (a.trap) s.traps.push(a.trap);
    });
    return { correct, n, score20, points: Math.max(0, pts), honest: Math.round((honest / n) * 100), skills: st, duration: Math.round((Date.now() - Q.t0) / 1000) };
  }
  const LVL = [
    { cls: 'solid', label: '🟢 متين', hint: 'صحيح وبثقة' },
    { cls: 'fragile', label: '🟡 هشّ', hint: 'صحيح لكن بتردّد أو تخمين: يحتاج تثبيتاً' },
    { cls: 'gap', label: '🔴 ثغرة', hint: 'خطأ كنت تشكّ فيه' },
    { cls: 'illusion', label: '⚫ وهم الإتقان', hint: 'خطأ كنت واثقاً منه: الأخطر في الفرض!' },
  ];

  function finish() {
    stopTick();
    const R = grade(), q = Q, isClinic = q.mode === 'clinic';
    // دفتر الأخطاء
    q.ans.forEach(a => {
      if (a.ok && !a.hes && !a.fast) { if (isClinic) delete S.notebook[a.it.id]; }
      else if (!a.ok) S.notebook[a.it.id] = { gseed: a.it.gseed, skill: a.it.skill, n: ((S.notebook[a.it.id] || {}).n || 0) + 1 };
    });
    // السلسلة اليومية
    const d = today();
    if (S.streak.last !== d) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const yd = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`;
      S.streak = { last: d, n: S.streak.last === yd ? S.streak.n + 1 : 1 };
    }
    if (!isClinic) {
      backend.log(q.ans.filter(a => !a.skipped).map(a => ({ level: '1as', quiz: q.id, question_id: a.it.id, skill: a.it.skill, ok: a.ok, hes: !!a.hes, fast: !!a.fast, ms: Math.min(600000, Math.round(a.t)) })));
      S.best[q.id] = Math.max(S.best[q.id] || 0, R.score20);
      // سرعة غير منطقية (أغلب الإجابات في أقل من ثانيتين): لا تدخل الترتيب ولا تستهلك المحاولة
      q.tooFast = q.ranked && (R.duration < 20 || q.ans.filter(a => a.fast).length > q.ans.length / 2);
      if (q.tooFast) q.ranked = false;
      if (q.ranked) {
        S.ranked[q.id] = { score20: R.score20, points: R.points };
        backend.submit({ device_id: S.device, level: '1as', quiz: q.id, name: S.profile.name, wilaya: S.profile.wilaya, points: R.points, score20: R.score20, duration_s: R.duration, verified: !!S.verified });
      }
    }
    save();
    if (q.ch) { challenge = null; history.replaceState(null, '', location.pathname); }
    result(R, q);
    Q = null;
  }

  function prescription(R, quizId) {
    const order = Object.entries(R.skills).filter(([, s]) => s.lvl > 0).sort((a, b) => b[1].lvl - a[1].lvl);
    if (!order.length) return `<p class="rxok">لا ثغرات في هذا التشخيص 👏 — انتقل الآن إلى المواضيع التجريبية (تبدأ ص ${B.book.examsPage}) واختبر نفسك في ظروف الفرض.</p>`;
    const items = order.map(([id, s]) => {
      const sk = skillOf(id), u = B.book.units[unitOf(id)] || {};
      return `<li class="${LVL[s.lvl].cls}">
        <b>${LVL[s.lvl].label} — ${esc(sk.name)}</b>
        ${s.traps.length ? `<span class="trap">🔬 ${tex(s.traps[0])}</span>` : ''}
        <span>📖 راجع الدرس من <b>ص ${sk.page}</b>${sk.box ? `، وتوقّف عند صندوق «${esc(sk.box)}»` : ''}.</span>
        <span>✍️ ثم حُلّ تمارين هذا المحور من بنك التمارين المحلولة (يبدأ <b>ص ${u.bank}</b>)${s.lvl >= 2 ? ` واختم بـ QCM الكتاب <b>ص ${u.qcm}</b>` : ''}.</span>
      </li>`;
    }).join('');
    const track = R.score20 < 10 ? 'مسار الإنقاذ في 48 ساعة' : (R.score20 < 14 ? 'مسار التمكين' : 'مسار النخبة 20/20');
    return `<ol class="rx">${items}</ol>
      <p class="rxtrack">🧭 المسار المناسب لك الآن: <b>${track}</b> — تجده في «نظام المسارات الثلاثة» <b>ص ${B.book.tracksPage}</b>.</p>`;
  }

  let lastResult = null;
  function result(R, q) {
    const rk = rankOf(R.score20), isClinic = q.mode === 'clinic';
    lastResult = { R, quiz: q.id, rk, seed: q.seedUsed };
    const healed = isClinic ? q.ans.filter(a => a.ok && !a.hes && !a.fast).length : 0;
    const skills = Object.entries(R.skills).map(([id, s]) => `<li class="${LVL[s.lvl].cls}"><span>${esc(skillOf(id).name)}</span><i title="${LVL[s.lvl].hint}">${LVL[s.lvl].label}</i></li>`).join('');
    go(`
      <section class="result">
        <div class="ring" style="--p:${R.score20 / 20}"><b>${R.score20}</b><small>/20</small></div>
        <p class="rank"><span>${rk.icon}</span> ${rk.title}</p>
        <p class="muted">${rk.note}</p>
        <div class="stats">
          <div><b>${R.correct}/${R.n}</b><small>إجابات صحيحة</small></div>
          <div><b>${R.points}</b><small>نقاط البيان</small></div>
          <div><b>${R.honest}%</b><small>مؤشر الصدق مع النفس</small></div>
          <div><b>${mmss(R.duration)}</b><small>المدة</small></div>
        </div>
        ${isClinic ? `<p class="note ok">🩺 شُفي ${healed} سؤال وخرج من عيادتك. الباقي: ${Object.keys(S.notebook).length}.</p>` : ''}
        ${q.ch ? `<p class="note ${R.score20 >= q.ch.score ? 'ok' : ''}">⚔️ أنت ${R.score20}/20 — ${esc(q.ch.name)} ${q.ch.score}/20. ${R.score20 > q.ch.score ? 'فزتَ بالتحدي!' : (R.score20 === q.ch.score ? 'تعادل!' : 'الجولة له… راجع روشتتك وأعد الكرّة.')}</p>` : ''}
        ${!isClinic && !q.ch ? `<p class="note">${q.ranked ? '✅ سُجّلت هذه المحاولة في الترتيب (المحاولة الأولى فقط تُحتسب).' : q.tooFast ? '⏱ أجبتَ بسرعة تشبه التخمين، فلم تدخل هذه المحاولة الترتيب. أعد الاختبار وخذ وقتك في القراءة.' : (S.profile ? 'ℹ️ تدريب حر: محاولتك الأولى هي المحتسبة في الترتيب.' : 'ℹ️ دخلتَ كضيف: أنشئ ملفاً لتدخل الترتيب في اختباراتك القادمة.')}</p>` : ''}
      </section>
      <section class="panel">
        <h2>📋 خطة مراجعتك الشخصية</h2>
        <p class="muted">التشخيص هنا، والعلاج في كتابك: افتح «البيان» على الصفحات الآتية بالترتيب.</p>
        ${prescription(R, q.id)}
      </section>
      <section class="panel">
        <h2>🧪 تحليل المفاهيم</h2>
        <ul class="skills">${skills}</ul>
        <p class="legend">${LVL.map(l => `<span><b>${l.label}</b> ${l.hint}</span>`).join('')}</p>
      </section>
      <div class="row wrap">
        ${isClinic ? '' : '<button class="btn gold" data-act="share">📸 بطاقة نتيجتي</button><button class="btn" data-act="challenge">⚔️ تحدَّ صديقك</button>'}
        <button class="btn" data-act="board">🏅 قائمة الأوائل</button>
        <button class="btn ghost" data-act="home">الرئيسية</button>
      </div>
      <p class="toast" id="toast" hidden></p>`);
    if (R.score20 >= 18 && !isClinic) { sfx.win(); confetti(); }
  }

  /* ---------------- قائمة الأوائل ---------------- */
  let bq = 'u1', btab = 'ind', bseq = 0;
  async function board() {
    const my = ++bseq; // يمنع ردّاً قديماً بطيئاً من الكتابة فوق التبويب الحالي
    go(`<section class="panel">
      <h2>🏅 قائمة الأوائل</h2>
      ${online ? '' : '<p class="note">الوضع المحلي: تظهر هنا نتائج هذا الجهاز فقط. الترتيب الوطني يُفعَّل عند ربط قاعدة البيانات.</p>'}
      <div class="tabs">${Object.keys(QUIZ).map(id => `<button class="${id === bq ? 'on' : ''}" data-act="bq" data-q="${id}">${QUIZ[id].icon} ${id === 'speed' ? 'السباق' : 'الوحدة ' + id[1]}</button>`).join('')}</div>
      <div class="tabs alt"><button class="${btab === 'ind' ? 'on' : ''}" data-act="btab" data-t="ind">الأفراد</button><button class="${btab === 'wil' ? 'on' : ''}" data-act="btab" data-t="wil">دوري الولايات</button></div>
      <div id="blist"><p class="muted">جارٍ التحميل…</p></div>
      <div class="row"><button class="btn ghost" data-act="home">الرئيسية</button></div>
    </section>`);
    let html;
    try {
      if (btab === 'ind') {
        const rows = await backend.top(bq) || [];
        html = rows.length ? `<ol class="lb">${rows.map((r, i) => `<li><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="nm">${esc(r.name)}${r.verified ? ' <i class="vf" title="نسخة موثّقة">✓</i>' : ''}<small>${esc(r.wilaya)}</small></span><span class="pt"><b>${r.points}</b><small>${r.score20}/20 • ${mmss(r.duration_s)}</small></span></li>`).join('')}</ol>`
          : '<p class="muted">لا نتائج بعد في هذا الاختبار. كن الأول!</p>';
      } else {
        const rows = await backend.wilayas(bq) || [];
        html = rows.length ? `<ol class="lb">${rows.map((r, i) => `<li><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="nm">${esc(r.wilaya)}<small>${r.n} مشارك</small></span><span class="pt"><b>${r.rating}</b><small>المعدل ${r.avg_points}</small></span></li>`).join('')}</ol>
          <p class="muted small">تصنيف الولاية معدّلٌ مُرجَّح: ولاية بمشارك واحد لا تتصدّر، وكل مشارك جديد يرفع وزن ولايته.</p>`
          : '<p class="muted">لا مشاركات بعد. اجعل ولايتك الأولى!</p>';
      }
    } catch { html = '<p class="err">تعذّر تحميل الترتيب. تحقّق من الاتصال ثم أعد المحاولة.</p>'; }
    const el = $('#blist'); if (el && my === bseq) el.innerHTML = html;
  }

  /* ---------------- مفتاح البيان ---------------- */
  let keyRun = null;
  function keyGate() {
    const wait = Math.ceil((S.keyLock - Date.now()) / 1000);
    if (S.verified) return clinic();
    if (wait > 0) return go(`<section class="panel"><h2>🔑 مفتاح البيان</h2><p class="err">إجابة خاطئة. أعد المحاولة بعد ${wait} ثانية — وافتح الكتاب هذه المرة 😉</p><div class="row"><button class="btn ghost" data-act="home">الرئيسية</button></div></section>`);
    if (!keyRun) keyRun = { qs: shuffle(B.book.keys, rng(newSeed())).slice(0, 3), i: 0 };
    const k = keyRun.qs[keyRun.i];
    const names = shuffle([k.a, ...shuffle(B.book.keys.filter(x => x.a !== k.a), rng(newSeed())).slice(0, 3).map(x => x.a)], rng(newSeed()));
    go(`<section class="panel">
      <h2>🔑 مفتاح البيان <small>(${keyRun.i + 1}/3)</small></h2>
      <p class="muted">أثبت أن الكتاب بين يديك: 3 أسئلة لا يجيب عنها إلا من يفتح الصفحة.</p>
      <h3 class="qtext">افتح كتاب «البيان» على الصفحة <b>${k.page}</b>. صفحة الاستراحة هذه تحكي قصة العالِم:</h3>
      <div class="opts">${names.map(n => `<button class="opt" data-act="keyAns" data-v="${esc(n)}"><span class="ot">${esc(n)}</span></button>`).join('')}</div>
      <div class="row"><button class="btn ghost" data-act="home">لاحقاً</button></div>
    </section>`);
  }
  function keyAns(v) {
    const k = keyRun.qs[keyRun.i];
    if (v !== k.a) { sfx.bad(); keyRun = null; S.keyLock = Date.now() + 30000; save(); return keyGate(); }
    sfx.ok();
    if (++keyRun.i < 3) return keyGate();
    keyRun = null; S.verified = true; save(); sfx.win();
    go(`<section class="panel center"><h2>✅ نسخة موثّقة</h2><p>فُتحت لك <b>عيادة الأخطاء</b>، وستظهر الشارة <i class="vf">✓</i> بجانب اسمك في قائمة الأوائل.</p><div class="row"><button class="btn gold" data-act="clinic">إلى العيادة</button><button class="btn ghost" data-act="home">الرئيسية</button></div></section>`);
  }

  /* ---------------- عيادة الأخطاء ---------------- */
  function clinic() {
    if (!S.verified) return keyGate();
    const es = Object.entries(S.notebook);
    const bySkill = {};
    es.forEach(([, e]) => { bySkill[e.skill] = (bySkill[e.skill] || 0) + 1; });
    go(`<section class="panel">
      <h2>🩺 عيادة الأخطاء</h2>
      ${es.length ? `<p class="muted">كل سؤال أخطأت فيه يبقى هنا حتى تجيب عنه <b>صحيحاً وبثقة</b>. راجع الصفحة أولاً ثم عُد.</p>
        <ul class="skills">${Object.entries(bySkill).map(([id, n]) => `<li class="gap"><span>${esc(skillOf(id).name)} — <b>ص ${skillOf(id).page}</b></span><i>${n} سؤال</i></li>`).join('')}</ul>
        <div class="row"><button class="btn gold" data-act="start" data-quiz="clinic">ابدأ جلسة العلاج (${Math.min(N, es.length)} أسئلة)</button><button class="btn ghost" data-act="home">الرئيسية</button></div>`
        : `<p class="rxok">عيادتك فارغة 🎉 — لا أخطاء تنتظر العلاج.</p><div class="row"><button class="btn ghost" data-act="home">الرئيسية</button></div>`}
    </section>`);
  }

  /* ---------------- بطاقة النتيجة (صورة للمشاركة) ---------------- */
  async function shareCard() {
    const { R, quiz, rk } = lastResult, W = 1080, H = 1350;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    try { await document.fonts.load('700 80px Amiri'); } catch { /* خط النظام */ }
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B2545'); g.addColorStop(1, '#0c2a50'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(233,169,59,.10)'; x.lineWidth = 2;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) { x.save(); x.translate(60 + i * 120, 60 + j * 124); x.strokeRect(-26, -26, 52, 52); x.rotate(Math.PI / 4); x.strokeRect(-26, -26, 52, 52); x.restore(); }
    x.strokeStyle = 'rgba(233,169,59,.7)'; x.lineWidth = 4; x.strokeRect(36, 36, W - 72, H - 72);
    x.textAlign = 'center'; x.direction = 'rtl';
    const F = (w, s) => `${w} ${s}px Amiri, "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif`;
    x.fillStyle = '#E9A93B'; x.font = F(700, 44); x.fillText('منصة البيان — رياضيات 1 ثانوي', W / 2, 150);
    x.fillStyle = '#fff'; x.font = F(700, 58); x.fillText(QUIZ[quiz].title, W / 2, 250);
    x.beginPath(); x.arc(W / 2, 520, 190, 0, Math.PI * 2); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 26; x.stroke();
    x.beginPath(); x.arc(W / 2, 520, 190, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (R.score20 / 20)); x.strokeStyle = '#E9A93B'; x.lineCap = 'round'; x.stroke();
    x.direction = 'ltr'; x.fillStyle = '#fff'; x.font = '700 150px "Segoe UI", system-ui, sans-serif'; x.fillText(String(R.score20), W / 2, 550);
    x.font = '600 48px "Segoe UI", system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('/ 20', W / 2, 620);
    x.direction = 'rtl'; x.fillStyle = '#E9A93B'; x.font = F(700, 76); x.fillText(rk.title, W / 2, 860);
    x.fillStyle = '#fff'; x.font = F(700, 52); x.fillText(S.profile ? `${S.profile.name} — ولاية ${S.profile.wilaya}` : 'ضيف', W / 2, 960);
    x.fillStyle = 'rgba(255,255,255,.8)'; x.font = F(400, 40); x.fillText(`نقاط البيان: ${R.points}   •   الصدق مع النفس: ${R.honest}%`, W / 2, 1040);
    x.fillStyle = '#2bb3a3'; x.font = F(700, 44); x.fillText('هل تستطيع تجاوزي؟', W / 2, 1160);
    x.fillStyle = 'rgba(255,255,255,.6)'; x.font = F(400, 32); x.fillText('كتاب البيان في رياضيات التعليم الثانوي — الأستاذ رامي حمدوش', W / 2, 1240);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    const file = new File([blob], 'bayan-result.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'نتيجتي في منصة البيان' }); return; } catch { /* أُلغيت */ } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bayan-result.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('حُفظت الصورة: شاركها في مجموعة قسمك 📲');
  }
  async function challengeLink() {
    const { R, quiz, seed } = lastResult;
    const url = `${location.origin}${location.pathname}#c=${quiz}.${seed}.${R.score20}.${encodeURIComponent(S.profile ? S.profile.name : 'صديقك')}`;
    const text = `حصلتُ على ${R.score20}/20 في «${QUIZ[quiz].title}» على منصة البيان. الأسئلة نفسها بانتظارك:`;
    if (navigator.share) { try { await navigator.share({ title: 'تحدّي البيان', text, url }); return; } catch { /* أُلغيت */ } }
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast('نُسخ رابط التحدي ✔ ألصقه لصديقك'); }
    catch { toast(url); }
  }
  const toast = m => { const t = $('#toast'); if (!t) return; t.textContent = m; t.hidden = false; setTimeout(() => { t.hidden = true; }, 5000); };

  /* ---------------- كونفيتي (للعلامة الممتازة فقط) ---------------- */
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
    const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cols = ['#E9A93B', '#0E7C86', '#D9622B', '#2A9D8F', '#ffffff'];
    const ps = Array.from({ length: 110 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, s: 5 + Math.random() * 6, r: Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now();
    (function loop(t) {
      x.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += 0.1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
      if (t - t0 < 3200) requestAnimationFrame(loop); else c.remove();
    })(t0);
  }

  /* =====================================================================
     الأحداث
     ===================================================================== */
  const afterProfile = after => { if (!after) return home(); const [q, ch] = after.split('|'); launch(q, { ch: ch === '1' }); };
  function launch(quizId, opts = {}) {
    const isClinic = quizId === 'clinic';
    if (!isClinic && !S.profile && !S.guest) return profile(`${quizId}|${opts.ch ? 1 : 0}`);
    const ch = !isClinic && opts.ch && challenge && challenge.quiz === quizId ? challenge : null;
    const seed = ch ? ch.seed : newSeed();
    const items = isClinic
      ? balanceOk(shuffle(Object.entries(S.notebook), rng(seed)).slice(0, N).map(([id, e]) => { const q = B.activeBank().find(x => x.id === id); return q ? inst(q, e.gseed, newSeed()) : null; }).filter(Boolean), rng(newSeed()))
      : build(quizId, seed);
    if (!items.length) return clinic();
    Q = { id: quizId, mode: isClinic ? 'clinic' : (quizId === 'speed' ? 'speed' : 'unit'), items, i: 0, ans: [], hes: false, locked: false, t0: Date.now(), qt0: Date.now(), ch, seedUsed: seed,
      ranked: !isClinic && !ch && !!S.profile && !S.ranked[quizId] && B.settings.rankingOpen !== false };
    stopTick(); renderQ(); tick = setInterval(clock, 500);
  }

  const ACT = {
    home, board, clinic, key: keyGate,
    profile: () => profile(''),
    start: el => { sfx.tap(); launch(el.dataset.quiz, { ch: el.dataset.ch === '1' }); },
    saveProfile: el => {
      const name = $('#pName').value.trim().replace(/\s+/g, ' ').slice(0, 20), wilaya = $('#pWil').value;
      if (name.length < 2 || !wilaya) { $('#pErr').hidden = false; return; }
      S.profile = window.BayanAvatars ? BayanAvatars.withAvatar({ name, wilaya }, BayanAvatars.read()) : { name, wilaya }; S.guest = false; save(); B.sharedProfile.set(S.profile); afterProfile(el.dataset.after);
    },
    guest: el => { if (el.dataset.after) { S.guest = true; save(); } afterProfile(el.dataset.after); },
    answer: el => answer(Number(el.dataset.k)),
    hes: el => { if (!Q || Q.locked) return; Q.hes = !Q.hes; el.setAttribute('aria-pressed', String(Q.hes)); el.classList.toggle('on', Q.hes); sfx.tap(); },
    next, share: shareCard, challenge: challengeLink,
    quit: () => { if (confirm('إنهاء الاختبار؟ لن تُحتسب هذه المحاولة.')) { Q = null; home(); } },
    bq: el => { bq = el.dataset.q; board(); },
    btab: el => { btab = el.dataset.t; board(); },
    keyAns: el => keyAns(el.dataset.v),
    mute: () => { S.mute = !S.mute; save(); syncChrome(); if (!S.mute) sfx.ok(); },
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const f = ACT[el.dataset.act]; if (f) f(el);
  });
  document.addEventListener('keydown', e => {
    if (!Q || Q.locked) return;
    const k = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key];
    if (k != null && k < Q.items[Q.i].opts.length) answer(k);
  });

  /* ---------------- الإقلاع ---------------- */
  challenge = readChallenge();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  backend.flush();
  B.refresh().then(changed => { syncSettings(); if (changed && !Q && view.querySelector('.hero')) home(); });
  // رابط مباشر من QR الكتاب:  …/#q=u1  يفتح اختبار الوحدة فوراً
  const deep = location.hash.match(/^#q=(u1|u2|u3|speed)$/);
  if (deep) { history.replaceState(null, '', location.pathname); launch(deep[1]); } else home();
})();
