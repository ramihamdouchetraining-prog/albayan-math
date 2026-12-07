/* =====================================================================
   منصة البيان — فضاء الرابعة متوسط (4AM): «رحلة البيان إلى الشهادة»
   خريطة 14 محطة • 3 مسارات • قلوب وسلسلة وقوى الأبطال • ألعاب الاستراحة
   • قلعة الشهادة (محاكاة 20 تحدياً) • تحدي اليوم • كرّاس الأخطاء • الأوائل
   الروابط (تستعملها رموز QR في الكتاب):
     #q=s01 … #q=s14 (محطة)  •  #q=bem  •  #q=daily  •  #g=euclid…  •  #c=تحدي
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN;
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view'), esc = B.esc, tex = B.tex;
  const $$ = s => view.querySelectorAll(s);
  const online = B.online;
  /* المحتوى قد يتغيّر بوصول تعديلات المشرف: نعيد الربط عند كل انتقال وقبل بناء أي مهمة */
  let BK, SERIES, SKILLS, GAMES, SET;
  const rebind = () => { BK = B.book; SERIES = BK.series; SKILLS = BK.skills; GAMES = BK.games.filter(g => g.enabled !== false); SET = B.settings; };
  rebind();
  const sById = id => SERIES.find(s => s.id === id);
  const gById = id => GAMES.find(g => g.id === id);
  const num = id => Number(id.slice(1));
  const two = n => String(n).padStart(2, '0');
  /* عبارة العدد بالعربية: [المفرد، المثنى، جمع 3–10، تمييز 11 فأكثر] */
  const count = (n, [one, two_, few, many]) => (n === 1 ? one : n === 2 ? two_ : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`);
  const challenges = n => count(n, ['تحدٍّ واحد', 'تحدّيان', 'تحديات', 'تحدياً']);
  const minutes = n => count(n, ['دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة']);

  /* ---------------- الحالة المحلية ---------------- */
  const KEY = 'bayan.4am.v1';
  const DEF = { profile: null, guest: false, mute: false, device: '', stars: {}, xp: 0, badges: {}, notebook: {}, seen: {}, mastery: {}, games: {},
    best: {}, ranked: {}, board: [], pending: [], streak: { last: '', n: 0 }, daily: {}, count: { spot: 0, plot: 0, healed: 0 }, hero: 'labib', intro: false };
  let S;
  try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = JSON.parse(JSON.stringify(DEF)); }
  S.count = Object.assign({}, DEF.count, S.count);
  if (!S.profile && B.sharedProfile.get()) S.profile = B.sharedProfile.get();
  { const sp = B.sharedProfile.get(); if (S.profile && sp) { if (sp.avatar) S.profile.avatar = sp.avatar; else delete S.profile.avatar; } }   // الصورة تُقرأ من الملف المشترك (يغيّرها أيضاً «حسابي»)
  if (!S.device) S.device = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'd' + Date.now() + Math.random().toString(16).slice(2);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* وضع خاص */ } };
  save();
  try { localStorage.setItem('bayan.lastLevel', '4am'); } catch { /* */ }

  /* ---------------- أدوات ---------------- */
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = B.play.shuffle;
  const newSeed = () => Math.floor(Math.random() * 4294967296) >>> 0;
  const hash = s => { let x = 2166136261; for (const c of String(s)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
  const iso = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  const today = () => iso(new Date());
  const mmss = s => `${two(Math.floor(s / 60))}:${two(Math.floor(s % 60))}`;
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- الصوت والاهتزاز ---------------- */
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
  const buzz = p => { if (!S.mute && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(p); } catch { /* */ } };
  const sfx = {
    tap() { tone(1300, 0, 0.035, 'triangle', 0.025); },
    thud() { tone(160, 0, 0.12, 'sine', 0.05); },
    ok(c = 0) { const base = 660 * Math.pow(1.06, Math.min(c, 8)); tone(base, 0, 0.1, 'triangle'); tone(base * 1.5, 0.08, 0.18, 'triangle'); buzz(14); },
    bad() { tone(196, 0, 0.18, 'sawtooth', 0.035); tone(147, 0.12, 0.24, 'sawtooth', 0.03); buzz([20, 40, 20]); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.06)); },
    power() { [880, 1175, 1568].forEach((f, i) => tone(f, i * 0.06, 0.12, 'sine', 0.045)); },
    star(i) { tone(880 * Math.pow(1.19, i), 0, 0.25, 'triangle', 0.06); },
  };

  /* ---------------- قصاصات الاحتفال ---------------- */
  const confetti = (n = 90, y = 0.35) => {
    if (calm()) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    const g = c.getContext('2d'), col = ['#E9A93B', '#2bb3a3', '#8f7ee7', '#e8714a', '#f6cf7e', '#4c93e0'], sym = ['π', '√', '∑', 'x', '△'];
    const P = Array.from({ length: n }, (_, i) => ({ x: c.width / 2 + (Math.random() - 0.5) * 120, y: c.height * y, vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 12 - 3, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, s: 5 + Math.random() * 7, c: col[i % col.length], t: i % 7 === 0 ? sym[(i / 7 | 0) % sym.length] : '' }));
    const t0 = performance.now();
    const frame = t => {
      const age = t - t0; g.clearRect(0, 0, c.width, c.height);
      P.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.34; p.vx *= 0.985; p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.max(0, 1 - age / 1900); g.fillStyle = p.c; if (p.t) { g.font = `700 ${p.s * 3}px serif`; g.fillText(p.t, 0, 0); } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
      if (age < 1900) requestAnimationFrame(frame); else c.remove();
    };
    requestAnimationFrame(frame); setTimeout(() => c.remove(), 2600);
  };
  const floater = (text, cls = '') => { const el = document.createElement('div'); el.className = 'floater ' + cls; el.textContent = text; document.body.appendChild(el); setTimeout(() => el.remove(), 1300); };
  const toast = m => { let t = $('#toast'); if (!t) { t = document.createElement('p'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 4200); };

  /* ---------------- الخادم (اختياري) ---------------- */
  /* الترتيب السحابي للمتوسط يحتاج supabase/010_level_4am.sql؛ قبل تنفيذه يبقى الترتيب محلياً ويُرسل لاحقاً */
  const api = async (path, opt = {}) => { try { return await B.rest('/rest/v1/' + path, opt); } catch (e) { if (e.status === 409) return null; throw e; } };
  const backend = {
    async push(row) { await B.submitScore(row); },   // عبر الدالة المحمية submit_score
    async submit(row) { S.board.push(row); save(); if (!online) return 'local'; try { await this.push(row); return 'sent'; } catch { S.pending.push(row); save(); return 'pending'; } },
    /* إحصاء مجهول (بلا اسم ولا معرّف جهاز): يبيّن للمشرف أصعب التحديات */
    async log(quiz, answers) {
      const rows = answers.filter(a => a && !a.skipped).map(a => ({ level: '4am', quiz, question_id: a.q.id, skill: a.q.skill, ok: !!a.ok, hes: !!a.helped, fast: a.ms < (SET.fastSeconds || 2) * 1000, ms: Math.min(600000, Math.max(0, Math.round(a.ms || 0))) }));
      if (online && rows.length) try { await B.rest('/rest/v1/answers', { method: 'POST', prefer: 'return=minimal', body: rows }); } catch { /* التحليلات اختيارية */ }
    },
    async flush() { if (!online || !S.pending.length) return; const q = S.pending.slice(); S.pending = []; for (const r of q) { try { await this.push(r); } catch { S.pending.push(r); } } save(); },
    local() { return S.board.filter(x => x.quiz === 'bem').sort((a, b) => b.points - a.points); },
    async top() {
      if (online) { const r = await api('scores?level=eq.4am&quiz=eq.bem&hidden=eq.false&select=name,wilaya,points,score20,duration_s,verified&order=points.desc,duration_s.asc&limit=50'); if (r && r.length) return r; }
      return this.local();
    },
    async wilayas() {
      if (online) { const r = await api('wilaya_league?level=eq.4am&quiz=eq.bem&select=wilaya,n,avg_points,rating&order=rating.desc&limit=80'); if (r && r.length) return r; }
      const m = {}; this.local().forEach(x => { (m[x.wilaya] = m[x.wilaya] || []).push(x.points); });
      return Object.entries(m).map(([wilaya, p]) => ({ wilaya, n: p.length, rating: Math.round((p.reduce((a, b) => a + b, 0) + 2500) / (p.length + 5)) })).sort((a, b) => b.rating - a.rating);
    },
  };

  /* ---------------- التقدّم ---------------- */
  const starsOf = (sid, d) => ((S.stars[sid] || {})[d] || 0);
  const seriesStars = sid => [1, 2, 3].reduce((a, d) => a + starsOf(sid, d), 0);
  const totalStars = () => SERIES.reduce((a, s) => a + seriesStars(s.id), 0) + GAMES.reduce((a, g) => a + (S.games[g.id] || 0), 0);
  const maxStars = () => SERIES.length * 9 + GAMES.length * 3;
  const notebookIds = () => { const ids = new Set(B.activeBank().map(q => q.id)); return Object.keys(S.notebook).filter(id => ids.has(id)); };
  const xpTitle = () => B.xpTitles.slice().reverse().find(t => S.xp >= t.min);
  const xpNext = () => B.xpTitles.find(t => t.min > S.xp);
  const mastery = sid => { const ks = Object.keys(SKILLS).filter(k => SKILLS[k].s === sid).map(k => S.mastery[k]).filter(Boolean); return ks.length ? ks.reduce((a, x) => a + x.m, 0) / ks.length : null; };
  const learn = (skill, v) => { const m = S.mastery[skill] || { m: 0, n: 0 }; m.m = m.n ? 0.65 * m.m + 0.35 * v : v; m.n++; S.mastery[skill] = m; };
  const touchStreak = () => {
    const d = today(); if (S.streak.last === d) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    S.streak = { last: d, n: S.streak.last === iso(y) ? S.streak.n + 1 : 1 };
  };
  const liveStreak = () => { const y = new Date(); y.setDate(y.getDate() - 1); return S.streak.last === today() || S.streak.last === iso(y) ? S.streak.n : 0; };
  let fresh = [];
  const award = id => { if (!S.badges[id]) { S.badges[id] = today(); fresh.push(id); } };
  const checkBadges = () => {
    if (S.count.spot >= 10) award('trap');
    if (S.count.plot >= 10) award('marksman');
    if (SERIES.every(s => seriesStars(s.id) > 0)) award('traveller');
    if (SERIES.some(s => starsOf(s.id, 3) === 3)) award('elite');
    if (GAMES.length && GAMES.every(g => S.games[g.id])) award('games');
    if (S.streak.n >= 3) award('streak');
    if (S.count.healed >= 10) award('healer');
    if ((S.best.bem || 0) >= 14) award('bem');
    save();
  };
  const badgeCards = ids => ids.map(id => `<div class="badge new"><span>${B.badges[id].icon}</span><b>${esc(B.badges[id].name)}</b><small>${esc(B.badges[id].hint)}</small></div>`).join('');

  /* ---------------- الإطار ---------------- */
  let run = null, ctrl = null, tick = null, challenge = null, idle = false;   /* idle: صفحة يمكن إعادة رسمها دون ضياع شيء */
  const stop = () => { if (tick) { clearInterval(tick); tick = null; } };
  const go = html => { stop(); run = null; ctrl = null; idle = false; document.body.classList.remove('playing'); view.innerHTML = html; window.scrollTo(0, 0); chrome(); };
  const chrome = () => {
    $('#muteBtn').textContent = S.mute ? '🔇' : '🔊'; $('#muteBtn').setAttribute('aria-pressed', String(S.mute));
    $('#who').textContent = `${xpTitle().icon} ${S.xp} XP`;
  };
  const nav = h => { if (location.hash === h) route(); else location.hash = h; };
  const starRow = (n, max = 3) => `<span class="stars4" aria-label="${n} من ${max} نجوم">${'<i class="on">★</i>'.repeat(n)}${'<i>★</i>'.repeat(max - n)}</span>`;

  /* =====================================================================
     الخريطة
     ===================================================================== */
  const mapNodes = rid => {
    const out = [];
    SERIES.filter(s => s.r === rid).forEach(s => {
      out.push({ type: 's', s });
      GAMES.filter(g => g.after === s.id).forEach(g => out.push({ type: 'g', g }));
    });
    return out;
  };
  const XS = [74, 50, 26, 50], STEP = 118;
  const regionMap = (rid, offset, nextSid) => {
    const nodes = mapNodes(rid), H = nodes.length * STEP + 18;
    const pts = nodes.map((_, i) => [XS[(i + offset) % 4], i * STEP + 50]);
    const path = pts.map((p, i) => { if (!i) return `M${p[0]} ${p[1]}`; const q = pts[i - 1], my = (q[1] + p[1]) / 2; return `C${q[0]} ${my} ${p[0]} ${my} ${p[0]} ${p[1]}`; }).join('');
    const reg = BK.regions[rid];
    return `<section class="region ${rid}" style="--rc:${reg.color}">
      <header><b>${esc(reg.name)}</b><small>${esc(reg.note)}</small></header>
      <div class="road" style="height:${H}px">
        <svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/></svg>
        ${nodes.map((n, i) => {
          const [x, y] = pts[i];
          if (n.type === 'g') { const st = S.games[n.g.id] || 0; return `<a class="node-g" style="left:${x}%;top:${y}px" href="#g=${n.g.id}"><span class="coin">${n.g.icon}</span><b>${esc(n.g.name)}</b><small>استراحة ${n.g.rest}</small>${st ? starRow(st) : ''}</a>`; }
          const s = n.s, st = seriesStars(s.id), next = s.id === nextSid;
          return `<a class="node-s ${st ? 'done' : ''} ${next ? 'next' : ''}" style="left:${x}%;top:${y}px" href="#q=${s.id}" aria-label="السلسلة ${num(s.id)}: ${esc(s.name)}">
            ${next ? `<span class="walker-hero" aria-hidden="true">${B.hero(S.hero, 'happy', { bust: true })}</span>` : ''}
            <span class="isle"><span class="ic">${s.icon}</span><i class="no">${two(num(s.id))}</i></span>
            <b>${esc(s.short)}</b><span class="mini">${[1, 2, 3].map(d => `<i class="t${d} ${starsOf(s.id, d) ? 'on' : ''}"></i>`).join('')}<em>${st}/9 ★</em></span></a>`;
        }).join('')}
      </div></section>`;
  };

  function home() {
    rebind();
    const t = xpTitle(), nx = xpNext(), nb = notebookIds().length, stk = liveStreak();
    const nextS = SERIES.find(s => !seriesStars(s.id)) || SERIES.slice().sort((a, b) => seriesStars(a.id) - seriesStars(b.id))[0];
    const dailyDone = S.daily.date === today();
    let off = 0; const maps = Object.keys(BK.regions).map(r => { const m = regionMap(r, off, nextS.id); off += mapNodes(r).length; return m; }).join('');
    go(`
      <section class="hero am-hero">
        <div class="am-heroes" aria-hidden="true">${B.hero('nuha', 'idle', { prop: 'plan' })}${B.hero('labib', 'happy', { prop: 'bulb' })}${B.hero('dhaki', 'idle', { prop: 'shield' })}</div>
        <p class="kicker">السنة الرابعة متوسط • شهادة التعليم المتوسط</p>
        <h1>رحلة البيان إلى الشهادة</h1>
        <p class="lead">14 محطة على خريطة كتابك، تحديات تلعبها بأصابعك، وأبطال البيان معك: <b>افهم، العب، انتصر.</b></p>
        <div class="xpbar"><span class="rank">${t.icon} ${esc(t.title)}</span><span class="bar"><i style="width:${nx ? Math.round(100 * (S.xp - t.min) / (nx.min - t.min)) : 100}%"></i></span><span class="pts" dir="ltr">${S.xp}${nx ? ' / ' + nx.min : ''} XP</span></div>
        <div class="am-chips"><span class="pill">⭐ ${totalStars()} / ${maxStars()}</span>${stk > 0 ? `<span class="pill">🔥 ${stk === 1 ? 'بدأت سلسلتك' : stk === 2 ? 'يومان متتاليان' : stk < 11 ? stk + ' أيام متتالية' : stk + ' يوماً متتالياً'}</span>` : ''}<button class="pill" data-act="badges">🎖 ${Object.keys(S.badges).length}/${Object.keys(B.badges).length} وسام</button></div>
        <a class="btn gold am-go" href="#q=${nextS.id}">▶ ${seriesStars(nextS.id) ? 'واصل' : totalStars() ? 'المحطة التالية' : 'ابدأ الرحلة'}: ${esc(nextS.short)}</a>
      </section>
      ${SET.announcement ? `<section class="banner"><b>📢 إعلان</b><span>${esc(SET.announcement)}</span></section>` : ''}
      ${challenge ? `<section class="banner"><b>⚔️ ${esc(challenge.name)} يتحدّاك!</b><span>حصل على ${challenge.score}/20 في قلعة الشهادة. ستواجه التحديات نفسها.</span><button class="btn gold" data-act="acceptCh">اقبل التحدي</button></section>` : ''}
      <div class="am-tools">
        <a class="tool-b daily ${dailyDone ? 'done' : ''}" href="#q=daily"><span>☀️</span><b>تحدي اليوم</b><small>${dailyDone ? 'أنجزته ✓' : 'تحدٍّ واحد'}</small></a>
        <button class="tool-b" data-act="clinic"><span>📒</span><b>كرّاس الأخطاء</b><small>${nb ? nb + ' للعلاج' : 'نظيف'}</small></button>
        ${GAMES.length ? `<a class="tool-b" href="#games"><span>🎲</span><b>الاستراحات</b><small>${count(GAMES.length, ['لعبة واحدة', 'لعبتان', 'ألعاب', 'لعبة'])}</small></a>` : ''}
        <a class="tool-b" href="#ranks"><span>🏅</span><b>الأوائل</b><small>ودوري الولايات</small></a>
      </div>
      <h2 class="sec">خريطة الرحلة</h2>
      <p class="muted small">كل المحطات مفتوحة: ابدأ من السلسلة التي تدرسها الآن. لكل محطة ثلاثة مسارات كما في دليل الكتاب.</p>
      <div class="am-map">${maps}
        <a class="castle" href="#q=bem"><span class="ic" aria-hidden="true">🏰</span><b>قلعة الشهادة</b><small>${challenges(SET.bemCount)} من السلاسل الـ 14 • ${minutes(SET.bemMinutes)} • علامة من 20</small>${S.best.bem != null ? `<i class="tag gold">أفضل علامة ${S.best.bem}/20</i>` : ''}</a>
      </div>
      <div class="row wrap"><button class="btn ghost" data-act="profile">👤 ملفي</button><button class="btn ghost" data-act="how">❓ كيف ألعب؟</button></div>
      <p class="foot">المنصة تُشخِّص، وكتاب «سلاسل البيان في رياضيات 4 متوسط» يُعالِج. © الأستاذ رامي حمدوش</p>`);
    idle = true;
    if (!S.intro) how();
  }

  function how() {
    S.intro = true; save();
    const d = document.createElement('div'); d.className = 'overlay';
    d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="كيف ألعب؟">
      <h2>مرحباً بك في الرحلة!</h2>
      <p class="muted">لك <b>${count(SET.hearts, ['قلب واحد', 'قلبان', 'قلوب', 'قلباً'])}</b> في كل مهمة، وكلما توالت إجاباتك الصحيحة تضاعفت نقاطك 🔥. وإن تعثّرت، استعن بأبطال البيان:</p>
      <ul class="crew">
        <li data-h="labib">${B.hero('labib', 'happy', { prop: 'lens' })}<span><b>عدسة لَبيب</b> تضيّق دائرة البحث (تحذف خيارين، أو تضع خطوة…).</span></li>
        <li data-h="nuha">${B.hero('nuha', 'idle', { prop: 'plan' })}<span><b>خطة نُهى</b> تذكّرك بالطريقة المعتمدة.</span></li>
        <li data-h="dhaki">${B.hero('dhaki', 'think', { prop: 'shield' })}<span><b>درع ذَكي</b> يكشف الفخ ويحمي قلبك في هذا التحدي.</span></li>
      </ul>
      <p class="small muted">اختر رفيقك على الخريطة:</p>
      <div class="pickhero">${Object.entries(B.heroNames).map(([k, v]) => `<button data-hero="${k}" class="${S.hero === k ? 'on' : ''}">${B.hero(k, 'happy', { bust: true })}<b>${v}</b></button>`).join('')}</div>
      <button class="btn gold" data-close>هيا بنا!</button></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', e => {
      const p = e.target.closest('[data-hero]');
      if (p) { S.hero = p.dataset.hero; save(); sfx.tap(); d.querySelectorAll('[data-hero]').forEach(b => b.classList.toggle('on', b === p)); return; }
      if (e.target.closest('[data-close]') || e.target === d) { d.remove(); sfx.power(); if (!location.hash || location.hash === '#map') home(); }
    });
    d.querySelector('[data-close]').focus({ preventScroll: true });
  }

  /* =====================================================================
     المحطة (السلسلة)
     ===================================================================== */
  function station(sid) {
    const s = sById(sid); if (!s) return home();
    const reg = BK.regions[s.r], m = mastery(sid), games = GAMES.filter(g => g.after === sid || (g.skill || '').startsWith(sid + '.'));
    const total = B.activeBank().filter(q => SKILLS[q.skill].s === sid).length;
    const idx = SERIES.indexOf(s), prev = SERIES[idx - 1], next = SERIES[idx + 1];
    const goal = { 1: 'الأسئلة المضمونة: تعاريف وتطبيقات مباشرة', 2: 'المهارات المفصلية وأشهر الفخاخ', 3: 'تحديات مركّبة ووضعيات، وزعيم في الأخير' };
    go(`
      <section class="hero st-hero" style="--rc:${reg.color}">
        <span class="st-ico" aria-hidden="true">${s.icon}</span>
        <p class="kicker">السلسلة ${two(num(sid))} • ${esc(reg.name)}</p>
        <h1>${esc(s.name)}</h1>
        <p class="lead">${challenges(total)}. في الكتاب: الملخص <b>ص ${s.p[0]}</b> • التمارين <b>ص ${s.p[1]}</b> • الوضعيات <b>ص ${s.p[2]}</b></p>
        ${m != null ? `<div class="xpbar"><span class="rank">تمكّنك</span><span class="bar"><i style="width:${Math.round(m * 100)}%"></i></span><span class="pts">${Math.round(m * 100)}%</span></div>` : ''}
      </section>
      <h2 class="sec">اختر مسارك</h2>
      <div class="tracks">${[1, 2, 3].map(d => { const t = B.tracks[d], st = starsOf(sid, d); return `
        <button class="track t${d}" data-act="mission" data-s="${sid}" data-d="${d}" style="--tc:${t.color}">
          <span class="medal">${d === 3 ? '👑' : d === 2 ? '🥇' : '🛟'}</span>
          <span class="ct"><b>${t.name}</b><small>${goal[d]}</small><span class="tags"><i class="tag">${t.goal}</i></span></span>
          ${starRow(st)}
        </button>`; }).join('')}</div>
      ${games.length ? `<h2 class="sec">استراحة هذه المحطة</h2><div class="grid">${games.map(g => `<a class="card tool" href="#g=${g.id}"><span class="ico">${g.icon}</span><span class="ct"><b>${esc(g.name)}</b><small>${esc(g.desc)}</small></span>${starRow(S.games[g.id] || 0)}</a>`).join('')}</div>` : ''}
      <details class="panel skills4"><summary>🧭 مهارات السلسلة وطريقتها وفخّها</summary><ul>${Object.keys(SKILLS).filter(k => SKILLS[k].s === sid).map(k => { const mm = S.mastery[k]; return `<li><b>${esc(SKILLS[k].name)}</b>${mm ? ` <i class="tag ${mm.m >= 0.75 ? 'ok' : mm.m >= 0.4 ? 'gold' : 'bad'}">${Math.round(mm.m * 100)}%</i>` : ''}<p>📋 ${esc(SKILLS[k].tip)}</p><p class="muted">⚠️ ${esc(SKILLS[k].trap)}</p></li>`; }).join('')}</ul></details>
      <div class="row wrap">${prev ? `<a class="btn ghost" href="#q=${prev.id}">→ ${esc(prev.short)}</a>` : ''}<a class="btn" href="#map">🗺️ الخريطة</a>${next ? `<a class="btn ghost" href="#q=${next.id}">${esc(next.short)} ←</a>` : `<a class="btn ghost" href="#q=bem">🏰 القلعة ←</a>`}</div>`);
    idle = true;
  }

  /* ---------------- تركيب المهمة ---------------- */
  const BOSSY = ['spot', 'order', 'plot', 'match'];
  const buildMission = (sid, d, seed) => {
    const r = rng(seed), pool = B.activeBank().filter(q => SKILLS[q.skill].s === sid);
    const rank = q => (q.d === d ? 0 : q.d === d - 1 ? 1 : q.d === d + 1 ? 2 : 3);
    const sorted = shuffle(pool, r).sort((a, b) => rank(a) - rank(b) || (S.seen[a.id] || 0) - (S.seen[b.id] || 0));
    const out = [], kinds = {};
    const N = SET.missionSize;
    for (const q of sorted) { if (out.length >= N) break; if ((kinds[q.k] || 0) < (q.k === 'qcm' ? 3 : 2)) { out.push(q); kinds[q.k] = (kinds[q.k] || 0) + 1; } }
    for (const q of sorted) { if (out.length >= N) break; if (!out.includes(q)) out.push(q); }
    if (!out.length) return [];
    /* تبدأ المهمة بتحدٍّ سريع وتنتهي بالأصعب تفاعلاً */
    const boss = out.filter(q => BOSSY.includes(q.k)).sort((a, b) => b.d - a.d)[0] || out.slice().sort((a, b) => b.d - a.d)[0];
    const rest = shuffle(out.filter(q => q !== boss), r);
    const easy = rest.findIndex(q => q.k === 'qcm' || q.k === 'tf'); if (easy > 0) rest.unshift(...rest.splice(easy, 1));
    return [...rest, boss].map((q, i, all) => mk(q, (seed + i * 7919) >>> 0, i === all.length - 1 && d === 3));
  };
  const mk = (q, seed, boss) => ({ ...B.play.instance(q, rng(seed)), seed, boss: !!boss });

  /* =====================================================================
     محرك المهمة
     ===================================================================== */
  const startRun = o => {
    stop(); fresh = [];
    run = Object.assign({ i: 0, ans: [], score: 0, combo: 0, maxCombo: 0, hearts: o.mode === 'mission' ? SET.hearts : 0, maxHearts: SET.hearts, limit: SET.bemMinutes * 60, powers: o.mode === 'mission' ? { ...SET.powers } : o.mode === 'clinic' ? { labib: 1, nuha: 3, dhaki: 0 } : o.mode === 'daily' ? { labib: 0, nuha: 1, dhaki: 0 } : null, t0: Date.now() }, o);
    if (!run.items.length) { run = null; return toast('لا توجد تحديات هنا بعد.'); }
    idle = false;
    document.body.classList.add('playing');
    if (run.mode === 'bem') tick = setInterval(clock, 500);
    renderItem();
  };
  /* prop: الأداة التي يرفعها البطل عند استعمال قوته (فيظهر بكامل جسمه) */
  const say = (text, mood, who, prop) => {
    const c = $('#coach'); if (!c) return;
    const face = who || c.dataset.who || S.hero; c.dataset.who = face;
    const f = c.querySelector('.face'); f.classList.toggle('big', !!prop); f.innerHTML = B.hero(face, mood || 'idle', prop ? { prop } : { bust: true }); const b = c.querySelector('.bubble'); b.textContent = text; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  };
  const hearts = () => (run.mode === 'mission' ? `<span class="hearts" aria-label="${run.hearts} قلوب">${'<i>❤️</i>'.repeat(run.hearts)}${'<i class="lost">🤍</i>'.repeat(run.maxHearts - run.hearts)}</span>` : '');
  const trail = () => `<span class="dots">${run.items.map((q, i) => { const a = run.ans[i]; return `<i class="${i === run.i ? 'now' : ''} ${a ? (run.mode === 'bem' ? 'sent' : a.ok ? 'ok' : 'no') : ''} ${q.boss ? 'boss' : ''}"></i>`; }).join('')}</span>`;
  const hud = () => { const el = $('#hud'); if (el) el.innerHTML = `<button class="x" data-act="quit" aria-label="إنهاء">✕</button>${trail()}${hearts()}${run.mode === 'bem' ? '<span class="clock" id="clock"></span>' : `<span class="score" aria-label="النقاط">${run.score}</span>`}`; clock(); };
  const powerBar = () => (run.powers ? `<div class="powers">${[['labib', 'عدسة لَبيب'], ['nuha', 'خطة نُهى'], ['dhaki', 'درع ذَكي']].filter(([k]) => run.powers[k] > 0 || run.mode === 'mission').map(([k, v]) => `<button class="power ${k}" data-act="power" data-p="${k}" ${run.powers[k] > 0 ? '' : 'disabled'}><span class="face">${B.hero(k, 'idle', { bust: true })}</span><b>${v}</b><i>${run.powers[k]}</i></button>`).join('')}</div>` : '');

  function renderItem() {
    const q = run.items[run.i], sk = SKILLS[q.skill], s = sById(sk.s), [ic, kind] = B.play.KIND[q.k];
    run.locked = false; run.helped = false; run.shield = false; run.shownAt = Date.now();
    view.innerHTML = `
      <section class="hud" id="hud"></section>
      ${run.mode === 'bem' ? '' : `<section class="coach" id="coach" data-who="${S.hero}"><span class="face">${B.hero(S.hero, 'idle', { bust: true })}</span><p class="bubble"></p></section>`}
      <section class="qcard stage ${q.boss ? 'bossq' : ''}" data-kind="${q.k}">
        <p class="chip"><span class="kind">${ic} ${kind}</span><span>${s.icon} ${esc(s.short)}</span>${q.boss ? '<i class="tag bad">👑 تحدّي الزعيم ×2</i>' : ''}</p>
        <div id="play"></div>
      </section>
      ${powerBar()}
      <div id="fb"></div>`;
    hud();
    ctrl = B.play.mount($('#play'), q, { r: rng(q.seed ^ 0x5bd1e995), silent: run.mode === 'bem', fx: sfx, onDone: answer });
    if (run.mode !== 'bem') say(q.boss ? 'هذا زعيم المهمة… تنفّس وركّز! 👑' : run.i === 0 ? pickOne(B.says.start) : run.combo >= 2 ? `سلسلة من ${run.combo}! حافظ عليها.` : 'التحدي التالي بانتظارك.', q.boss ? 'think' : 'idle', q.boss ? 'dhaki' : S.hero);
    window.scrollTo(0, 0); chrome();
  }

  function power(p) {
    if (!run || run.locked || !run.powers || !(run.powers[p] > 0)) return;
    const q = run.items[run.i], sk = SKILLS[q.skill];
    run.powers[p]--; sfx.power();
    if (p === 'labib') { run.helped = true; say('🔍 ' + ctrl.assist(), 'happy', 'labib', 'lens'); }
    if (p === 'nuha') { run.helped = true; say('📋 ' + sk.tip, 'idle', 'nuha', 'plan'); }
    if (p === 'dhaki') { run.shield = true; say('🛡️ درعك مفعّل. انتبه للفخ: ' + sk.trap, 'think', 'dhaki', 'shield'); $('.stage').classList.add('shielded'); }
    const btn = $(`.power[data-p="${p}"]`); btn.querySelector('i').textContent = run.powers[p]; btn.disabled = run.powers[p] <= 0;
    $('#coach').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  }

  function answer(res) {
    const q = run.items[run.i]; run.locked = true;
    run.ans[run.i] = { q, ...res, helped: run.helped, ms: Date.now() - run.shownAt };
    S.seen[q.id] = (S.seen[q.id] || 0) + 1;
    learn(q.skill, res.ok ? (run.helped ? 0.6 : 1) : 0);
    if (!res.ok) S.notebook[q.id] = { seed: q.seed, n: ((S.notebook[q.id] || {}).n || 0) + 1 };
    else {
      if (q.k === 'spot') S.count.spot++;
      if (q.k === 'plot') S.count.plot++;
      if (run.mode === 'clinic') { delete S.notebook[q.id]; S.count.healed++; }
    }
    save();
    $$('.power').forEach(b => { b.disabled = true; });
    if (run.mode === 'bem') { const me = run; hud(); return setTimeout(() => { if (run === me) next(); }, 520); }

    let gain = 0, saved = false;
    if (res.ok) {
      run.combo++; run.maxCombo = Math.max(run.maxCombo, run.combo);
      const mult = run.combo >= 6 ? 2 : run.combo >= 4 ? 1.5 : run.combo >= 2 ? 1.2 : 1;
      gain = Math.round((q.d === 3 ? 150 : 100) * mult * (q.boss ? 2 : 1) * (run.helped ? 0.5 : 1)); run.score += gain;
      sfx.ok(run.combo); floater(`+${gain}${mult > 1 ? ` ×${mult}` : ''}`);
      if (run.combo === 6) award('combo');
      if (run.combo >= 4 || q.boss) confetti(q.boss ? 110 : 50);
      say(run.combo >= 3 ? pickOne(B.says.combo) : pickOne(B.says.ok), 'happy');
    } else {
      run.combo = 0; sfx.bad();
      if (run.mode === 'mission') { if (run.shield) { saved = true; } else run.hearts--; }
      say(saved ? B.says.shield[0] : pickOne(B.says.bad), saved ? 'happy' : 'sad', saved ? 'dhaki' : undefined, saved ? 'shield' : '');
      const card = $('.stage'); card.classList.add('shake');
    }
    hud();
    const sk = SKILLS[q.skill], s = sById(sk.s), dead = run.mode === 'mission' && run.hearts <= 0, last = run.i === run.items.length - 1;
    $('#fb').innerHTML = `<div class="fb ${res.ok ? 'ok' : 'no'}">
      <b>${res.ok ? (run.helped ? '✔ صحيح — بمساعدة صديق (نصف النقاط).' : '✔ إجابة صحيحة!') : saved ? '✘ ليست صحيحة، لكن الدرع حمى قلبك.' : '✘ ليست صحيحة هذه المرة.'}</b>
      ${!res.ok && res.trap ? `<p>🔬 <u>الفخ:</u> ${tex(res.trap)}</p>` : ''}
      <details class="ex" ${res.ok ? '' : 'open'}><summary>🧮 الشرح</summary><div>${tex(q.ex)}</div></details>
      ${!res.ok ? `<p class="bookref">📖 في كتابك: «${esc(sk.name)}» — السلسلة ${two(num(s.id))}، الملخص <b>ص ${s.p[0]}</b></p>` : ''}
      <button class="btn gold" data-act="next">${dead ? 'انتهت القلوب — اعرض النتيجة' : run.mode === 'daily' ? 'العودة إلى الخريطة 🗺️' : last ? 'اعرض النتيجة 🏁' : 'التحدي التالي ←'}</button></div>`;
    const fb = $('#fb .btn'); fb.focus({ preventScroll: true });
    $('#fb').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  }

  function next() {
    if (!run) return;
    if ((run.mode === 'mission' && run.hearts <= 0) || run.i >= run.items.length - 1) return finish();
    run.i++; renderItem();
  }

  function clock() {
    if (!run || run.mode !== 'bem') return;
    const left = run.limit - (Date.now() - run.t0) / 1000, el = $('#clock');
    if (left <= 0) { for (let i = 0; i < run.items.length; i++) if (!run.ans[i]) run.ans[i] = { q: run.items[i], ok: false, skipped: true }; return finish(); }
    if (el) { el.textContent = '⏳ ' + mmss(left); el.classList.toggle('hot', left < 120); }
  }

  /* خطة المراجعة من الأخطاء */
  const plan = answers => {
    const m = {}; answers.filter(a => a && !a.ok).forEach(a => { (m[a.q.skill] = m[a.q.skill] || []).push(a); });
    const rows = Object.entries(m).sort((a, b) => b[1].length - a[1].length);
    if (!rows.length) return '<p class="note ok">لا ثغرات في هذه الجولة. جرّب مساراً أعلى!</p>';
    return `<ul class="plan">${rows.map(([k, a]) => { const sk = SKILLS[k], s = sById(sk.s); return `<li><a href="#q=${s.id}"><b>${esc(sk.name)}</b><small>السلسلة ${two(num(s.id))} • الملخص ص ${s.p[0]} • التمارين ص ${s.p[1]}</small></a><p>📋 ${esc(sk.tip)}</p>${a.length > 1 ? `<i class="tag bad">${a.length} أخطاء</i>` : ''}</li>`; }).join('')}</ul>`;
  };

  function finish() {
    stop();
    const R = run; run = null; ctrl = null;
    const A = R.ans.filter(Boolean), correct = A.filter(a => a.ok).length, n = R.items.length;
    touchStreak();
    backend.log(R.mode === 'mission' ? R.sid : R.mode, A);
    if (R.mode === 'bem') return bemResult(R, correct);
    if (R.mode === 'daily') { const ok = correct > 0; S.daily = { date: today(), ok }; S.xp += ok ? 60 : 15; checkBadges(); return nav('#map'); }
    if (R.mode === 'clinic') {
      S.xp += correct * 15; checkBadges();
      go(`<section class="result4 panel"><div class="big-hero">${B.hero('nuha', correct === n ? 'happy' : 'idle', { prop: correct === n ? 'star' : 'plan' })}</div><h2>📒 كرّاس الأخطاء</h2><p>عالجتَ <b>${correct}</b> من ${n}. +${correct * 15} XP</p>${badgeCards(fresh)}
        <div class="row wrap">${notebookIds().length ? '<button class="btn gold" data-act="clinic">جولة أخرى</button>' : ''}<a class="btn" href="#map">🗺️ الخريطة</a></div></section><section class="panel"><h3>ما يحتاج مراجعة</h3>${plan(A)}</section>`);
      return;
    }
    const dead = R.hearts <= 0, acc = correct / n;
    const stars = dead ? 0 : acc >= 0.85 ? 3 : acc >= 0.65 ? 2 : acc >= 0.5 ? 1 : 0;
    const before = starsOf(R.sid, R.d), gained = Math.round(R.score / 4) + stars * 20;
    S.stars[R.sid] = S.stars[R.sid] || {}; S.stars[R.sid][R.d] = Math.max(before, stars);
    const oldTitle = xpTitle().title; S.xp += gained;
    if (A.length) award('first');
    if (!dead && correct === n) award('perfect');
    checkBadges();
    const s = sById(R.sid), idx = SERIES.indexOf(s), nextS = SERIES[idx + 1], promoted = xpTitle().title !== oldTitle;
    const head = dead ? 'نفدت القلوب… لا بأس!' : stars === 3 ? 'إتقان باهر!' : stars === 2 ? 'مهمة ناجحة!' : stars === 1 ? 'عبرتَ المحطة' : 'تحتاج جولة أخرى';
    go(`<section class="result4 panel">
        <div class="big-hero">${B.hero(dead || !stars ? 'nuha' : stars === 3 ? S.hero : 'labib', dead || !stars ? 'think' : 'happy', { prop: dead || !stars ? 'plan' : stars === 3 ? 'star' : '' })}</div>
        <h2>${head}</h2>
        <div class="bigstars">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}" style="animation-delay:${0.25 + i * 0.35}s">★</i>`).join('')}</div>
        <p class="muted">${esc(s.short)} • ${B.tracks[R.d].name}</p>
        <div class="stats4"><div><b>${correct}/${n}</b><small>إجابات صحيحة</small></div><div><b>${R.score}</b><small>نقطة</small></div><div><b>${R.maxCombo}</b><small>أطول سلسلة 🔥</small></div><div><b>+${gained}</b><small>XP</small></div></div>
        ${promoted ? `<p class="note ok">🎉 لقب جديد: <b>${xpTitle().icon} ${esc(xpTitle().title)}</b></p>` : ''}
        ${fresh.length ? `<div class="badges">${badgeCards(fresh)}</div>` : ''}
        <div class="row wrap">
          ${stars >= 2 && R.d < 3 ? `<button class="btn gold" data-act="mission" data-s="${R.sid}" data-d="${R.d + 1}">ارتقِ إلى ${B.tracks[R.d + 1].name} ⬆</button>` : `<button class="btn gold" data-act="mission" data-s="${R.sid}" data-d="${R.d}">↻ جولة جديدة</button>`}
          ${stars && nextS ? `<a class="btn teal" href="#q=${nextS.id}">المحطة التالية: ${esc(nextS.short)} ←</a>` : ''}
          <a class="btn" href="#map">🗺️ الخريطة</a></div></section>
      <section class="panel"><h3>🩺 خطة المراجعة بصفحات كتابك</h3>${plan(A)}</section>`);
    if (stars) { sfx.win(); setTimeout(() => confetti(60 + stars * 50, 0.3), 350); for (let i = 0; i < stars; i++) setTimeout(() => sfx.star(i), 600 + i * 350); }
  }

  /* =====================================================================
     قلعة الشهادة (محاكاة)
     ===================================================================== */
  const buildBem = seed => {
    const r = rng(seed), bank = B.activeBank(), out = [];
    const take = (sid, wantD) => {
      const pool = shuffle(bank.filter(q => SKILLS[q.skill].s === sid && !out.includes(q)), r);
      const q = pool.find(x => x.d === wantD) || pool[0]; if (q) out.push(q);
    };
    SERIES.forEach((s, i) => take(s.id, 1 + (i % 3 === 2 ? 2 : i % 2)));
    SET.heavy.forEach((sid, i) => take(sid, i % 2 ? 3 : 2));
    const N = SET.bemCount;
    if (out.length < N) out.push(...shuffle(bank.filter(q => !out.includes(q)), r).slice(0, N - out.length));
    /* قلعة أقصر من المعتاد: نختار من الكل (لا من السلاسل الأولى وحدها) مع حفظ ترتيب السلاسل */
    const picked = N < 20 && out.length > N ? shuffle(out, r).slice(0, N).sort((a, b) => SKILLS[a.skill].s.localeCompare(SKILLS[b.skill].s)) : out.slice(0, N);
    return picked.map((q, i) => mk(q, (seed + i * 104729) >>> 0));
  };
  function bemIntro() {
    go(`<section class="hero am-hero castle-hero"><span class="st-ico" aria-hidden="true">🏰</span><p class="kicker">الاختبار الكبير</p><h1>قلعة الشهادة</h1>
        <p class="lead">${challenges(SET.bemCount)} من السلاسل الـ 14 في <b>${minutes(SET.bemMinutes)}</b>. كامتحان حقيقي: لا قلوب ولا مساعدات ولا تصحيح حتى النهاية.</p></section>
      ${challenge ? `<p class="note warn">⚔️ تحدّي <b>${esc(challenge.name)}</b>: عليك تجاوز ${challenge.score}/20.</p>` : ''}
      <section class="panel"><ul class="rules"><li>⏱ المؤقّت لا يتوقف بعد البدء.</li><li>🏅 ${SET.rankingOpen === false ? 'الترتيب مغلق حالياً؛ هذه جولة تدريبية.' : S.ranked.bem ? 'محاولتك المحتسبة سُجّلت؛ هذه جولة تدريبية.' : 'محاولتك الأولى تدخل ترتيب الأوائل ودوري الولايات.'}</li><li>📖 في النهاية: علامتك من 20 وخطة مراجعة بصفحات الكتاب وتصحيح كل تحدٍّ.</li></ul>
        <div class="row wrap"><button class="btn gold" data-act="startBem">⚔️ ادخل القلعة</button><a class="btn ghost" href="#map">🗺️ الخريطة</a></div></section>`);
    idle = true;
  }
  const startBem = () => {
    rebind();
    const ch = challenge, open = SET.rankingOpen !== false;
    if (!ch && open && !S.ranked.bem && !S.profile && !S.guest) return profile('bem');
    const seed = ch ? ch.seed : newSeed();
    /* التحدّي يعيد الأوراق نفسها فلا يدخل الترتيب */
    startRun({ mode: 'bem', seed, vs: ch, ranked: open && !S.ranked.bem && !!S.profile && !ch, items: buildBem(seed) });
  };
  function bemResult(R, correct) {
    const n = R.items.length, score20 = Math.round((correct / n) * 20 * 2) / 2;
    const duration = Math.max(20, Math.min(7200, Math.round((Date.now() - R.t0) / 1000)));
    const answered = R.ans.filter(a => a && !a.skipped).length;
    /* 2000 نقطة للأجوبة (100 لكل تحدٍّ حين يكون العدد 20) + مكافأة الوقت، بسقف الخادم 3000 */
    const points = Math.min(3000, Math.round(correct * 2000 / n) + (correct ? Math.round(Math.max(0, R.limit - duration) * correct / n / 3) : 0));
    S.best.bem = Math.max(S.best.bem || 0, score20);
    const gained = correct * 25; S.xp += gained; checkBadges();
    const entry = R.ranked && answered >= n / 2 ? { device_id: S.device, level: '4am', stream: null, quiz: 'bem', name: S.profile.name, wilaya: S.profile.wilaya, points, score20, duration_s: duration, verified: false } : null;
    if (entry) { S.ranked.bem = true; save(); }
    if (R.vs) challenge = null;   /* انتهى التحدّي: الجولة التالية بأوراق جديدة */
    const by = {}; R.ans.forEach(a => { if (!a) return; const s = SKILLS[a.q.skill].s; by[s] = by[s] || [0, 0]; by[s][1]++; if (a.ok) by[s][0]++; });
    const mention = B.ranks.find(x => score20 >= x.min);
    const link = `${location.origin}${location.pathname}#c=${R.seed}.${score20}.${encodeURIComponent(S.profile ? S.profile.name : 'صديقك')}`;
    go(`<section class="result4 panel">
        <div class="big-hero">${B.hero(score20 >= 10 ? S.hero : 'nuha', score20 >= 10 ? 'happy' : 'think', { prop: score20 >= 14 ? 'star' : score20 >= 10 ? '' : 'plan' })}</div>
        <h2>${mention.icon} ${esc(mention.title)}</h2>
        <div class="ring" style="--p:${score20 / 20};--c:${score20 >= 14 ? '#2bb3a3' : score20 >= 10 ? 'var(--gold)' : '#e06a6a'}"><b>${score20}</b><small>/20</small></div>
        ${R.vs ? `<p class="note ${score20 > R.vs.score ? 'ok' : 'warn'}">⚔️ ${score20 > R.vs.score ? 'فزتَ على' : score20 === R.vs.score ? 'تعادلتَ مع' : 'تفوّق عليك'} <b>${esc(R.vs.name)}</b> (${R.vs.score}/20)</p>` : ''}
        <div class="stats4"><div><b>${correct}/${n}</b><small>صحيحة</small></div><div><b>${mmss(duration)}</b><small>الوقت</small></div><div><b>${points}</b><small>نقطة</small></div><div><b>+${gained}</b><small>XP</small></div></div>
        ${entry ? '<p class="note" id="rankStatus">🏅 جارٍ تسجيل محاولتك…</p>' : ''}${fresh.length ? `<div class="badges">${badgeCards(fresh)}</div>` : ''}
        <div class="row wrap"><button class="btn gold" data-act="share" data-link="${esc(link)}" data-score="${score20}">⚔️ تحدَّ صديقك</button><a class="btn" href="#ranks">🏅 الأوائل</a><a class="btn" href="#map">🗺️ الخريطة</a></div></section>
      <section class="panel"><h3>📊 السلاسل</h3><div class="sbars">${SERIES.filter(s => by[s.id]).map(s => { const [c, t] = by[s.id]; return `<a href="#q=${s.id}"><span>${two(num(s.id))} ${esc(s.short)}</span><i><b class="${c === t ? 'ok' : c ? 'mid' : 'no'}" style="width:${Math.max(6, 100 * c / t)}%"></b></i><em dir="ltr">${c}/${t}</em></a>`; }).join('')}</div></section>
      <section class="panel"><h3>🩺 خطة المراجعة بصفحات كتابك</h3>${plan(R.ans)}</section>
      <section class="panel"><h3>🧮 تصحيح التحديات</h3>${R.ans.map((a, i) => a ? `<details class="rev"><summary><i class="${a.ok ? 'ok' : 'no'}">${a.ok ? '✔' : a.skipped ? '⏳' : '✘'}</i> ${i + 1}. ${B.play.KIND[a.q.k][1]} — ${esc(SKILLS[a.q.skill].name)}</summary><div><p class="qtext">${tex(a.q.q)}</p>${a.q.fig ? `<div class="qfig">${a.q.fig}</div>` : ''}${answerText(a.q)}<p>${tex(a.q.ex)}</p></div></details>` : '').join('')}</section>`);
    if (score20 >= 10) { sfx.win(); confetti(score20 >= 14 ? 160 : 80, 0.3); }
    if (entry) {
      const note = $('#rankStatus');
      backend.submit(entry).then(how2 => { note.textContent = how2 === 'sent' ? '🏅 سُجّلت محاولتك في ترتيب الأوائل.' : how2 === 'pending' ? '🏅 حُفظت محاولتك، وستُرسل إلى الترتيب العام حين يُفتح دوري المتوسط.' : '🏅 حُفظت محاولتك في ترتيب هذا الجهاز.'; });
    }
  }
  const answerText = q => {
    const line = s => `<p class="right-ans">✔ ${s}</p>`;
    if (q.k === 'qcm') return line(tex(q.o[0]));
    if (q.k === 'tf') return line(q.a ? 'صحيح' : 'خطأ');
    if (q.k === 'num') return line(`<bdi dir="ltr">${esc(String(q.a).replace('.', ','))}</bdi>${q.unit ? ' ' + esc(q.unit) : ''}`);
    if (q.k === 'order') return `<ol class="right-ans">${q.steps.map(x => `<li>${tex(x)}</li>`).join('')}</ol>`;
    if (q.k === 'match') return `<ul class="right-ans">${q.pairs.map(p => `<li>${tex(p[0])} ⟵ ${tex(p[1])}</li>`).join('')}</ul>`;
    if (q.k === 'bins') return q.bins.map((b, i) => line(`<b>${esc(b)}:</b> ${q.items.filter(x => x[1] === i).map(x => tex(x[0])).join('، ')}`)).join('');
    if (q.k === 'spot') return `<ol class="right-ans">${q.lines.map((x, i) => `<li class="${i === q.bad ? 'culprit' : ''}">${tex(x)}</li>`).join('')}</ol>` + line('التصحيح: ' + tex(q.fix));
    return B.fig.board(q.board, [...(q.show || []), q.goal.line ? { t: 'line', a: q.goal.line[0], b: q.goal.line[1], c: 'goal' } : { t: 'pt', p: q.goal.pt, l: '✓', c: 'goal' }]);
  };

  /* =====================================================================
     تحدي اليوم • الكرّاس • الاستراحات • الأوائل • الملف • الأوسمة
     ===================================================================== */
  function daily() {
    const d = today(), r = rng(hash('4am' + d)), pool = B.activeBank().filter(q => q.d <= 2).sort((a, b) => a.id.localeCompare(b.id));
    if (!pool.length) { toast('لا توجد تحديات اليوم.'); return home(); }
    const q = mk(pool[Math.floor(r() * pool.length)], hash('s' + d));
    if (S.daily.date === d) {
      return go(`<section class="result4 panel"><div class="big-hero">${B.hero(S.hero, S.daily.ok ? 'happy' : 'think')}</div><h2>☀️ تحدي اليوم</h2><p>${S.daily.ok ? 'أجبتَ صحيحاً اليوم. عُد غداً بتحدٍّ جديد!' : 'حاولتَ اليوم. راجع الشرح وعُد غداً.'}</p></section>
        <section class="panel"><p class="qtext">${tex(q.q)}</p>${q.fig ? `<div class="qfig">${q.fig}</div>` : ''}${answerText(q)}<p>${tex(q.ex)}</p><div class="row wrap"><a class="btn gold" href="#map">🗺️ الخريطة</a></div></section>`);
    }
    startRun({ mode: 'daily', items: [q] });
  }
  function clinic() {
    rebind();
    const bank = B.activeBank(), ids = notebookIds();
    if (!ids.length) return go(`<section class="result4 panel"><div class="big-hero">${B.hero('nuha', 'happy')}</div><h2>📒 كرّاسك نظيف!</h2><p>تُجمع هنا تلقائياً التحديات التي تخطئ فيها، لتعيدها حتى تتقنها.</p><div class="row wrap"><a class="btn gold" href="#map">🗺️ الخريطة</a></div></section>`);
    ids.sort((a, b) => S.notebook[b].n - S.notebook[a].n);
    startRun({ mode: 'clinic', items: ids.slice(0, 7).map(id => mk(bank.find(q => q.id === id), S.notebook[id].seed || 1)) });
  }
  function gamesHub() {
    go(`<section class="hero am-hero"><span class="st-ico" aria-hidden="true">🎲</span><p class="kicker">من صفحات الاستراحة في كتابك</p><h1>الاستراحات</h1><p class="lead">${count(GAMES.length, ['لعبة واحدة', 'لعبتان', 'ألعاب', 'لعبة'])} تفهم بها الفكرة بيديك قبل أن تكتبها.</p></section>
      <div class="grid" style="margin-top:14px">${GAMES.map(g => `<a class="card tool" href="#g=${g.id}"><span class="ico">${g.icon}</span><span class="ct"><b>${esc(g.name)}</b><small>${esc(g.desc)}</small><span class="tags"><i class="tag">استراحة ${g.rest} • ص ${g.p}</i><i class="tag gold">السلسلة ${two(num(g.skill.split('.')[0]))}</i></span></span>${starRow(S.games[g.id] || 0)}</a>`).join('')}</div>
      <div class="row wrap"><a class="btn" href="#map">🗺️ الخريطة</a></div>`);
    idle = true;
  }
  function game(id) {
    const g = gById(id); if (!g) { toast('هذه اللعبة غير متاحة حالياً.'); return gamesHub(); }
    go(`<section class="hud"><a class="x" href="#games" aria-label="رجوع">✕</a><h2 class="g-title">${g.icon} ${esc(g.name)}</h2></section>
      <section class="coach" id="coach" data-who="${S.hero}"><span class="face">${B.hero(S.hero, 'idle', { bust: true })}</span><p class="bubble">${esc(g.desc)}</p></section>
      <section class="qcard stage" id="game"></section><div id="fb"></div>`);
    document.body.classList.add('playing');
    const play = () => {
      $('#fb').innerHTML = '';
      B.games[id]($('#game'), { r: rng(newSeed()), fx: sfx, say, done: stars => {
        const first = !S.games[id], gain = stars * 30 + (first ? 40 : 0); fresh = [];
        S.games[id] = Math.max(S.games[id] || 0, stars); S.xp += gain; touchStreak(); checkBadges(); chrome();
        sfx.win(); confetti(120);
        const sk = SKILLS[g.skill], s = sById(sk.s);
        $('#fb').innerHTML = `<div class="fb ok"><div class="bigstars sm">${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 0.25}s">★</i>`).join('')}</div>
          <b>أنهيتَ اللعبة! +${gain} XP</b><p>💡 الفكرة في كتابك: «${esc(sk.name)}» — السلسلة ${two(num(s.id))} ص ${s.p[0]}، والقصة في الاستراحة ${g.rest} ص ${g.p}.</p>
          ${fresh.length ? `<div class="badges">${badgeCards(fresh)}</div>` : ''}
          <div class="row wrap"><button class="btn gold" id="again">↻ العب من جديد</button><a class="btn teal" href="#q=${s.id}">تحديات السلسلة ←</a><a class="btn" href="#map">🗺️ الخريطة</a></div></div>`;
        $('#again').addEventListener('click', play);
        $('#fb').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
      } });
    };
    play();
  }
  let rankTab = 'top';
  async function ranks() {
    go(`<section class="hero am-hero"><span class="st-ico" aria-hidden="true">🏅</span><p class="kicker">قلعة الشهادة</p><h1>الأوائل ودوري الولايات</h1><p class="lead">المحاولة الأولى فقط تُحتسب: الصدق قبل الترتيب.</p></section>
      <div class="row wrap tabs4"><button class="btn ${rankTab === 'top' ? 'gold' : ''}" data-act="tab" data-t="top">الأفراد</button><button class="btn ${rankTab === 'wil' ? 'gold' : ''}" data-act="tab" data-t="wil">الولايات</button><a class="btn ghost" href="#map">🗺️ الخريطة</a></div>
      <section class="panel" id="board"><p class="muted">…</p></section>`);
    const el = $('#board'), medal = i => ['🥇', '🥈', '🥉'][i] || i + 1;
    let rows = [];
    try { rows = rankTab === 'top' ? await backend.top() : await backend.wilayas(); } catch { rows = rankTab === 'top' ? backend.local() : []; }
    if (!el.isConnected) return;
    el.innerHTML = rows && rows.length ? `<ol class="board4">${rows.map((x, i) => rankTab === 'top'
      ? `<li><i>${medal(i)}</i><span><b>${esc(x.name)}</b><small>${esc(x.wilaya)} • ${x.score20}/20</small></span><em>${x.points}</em></li>`
      : `<li><i>${medal(i)}</i><span><b>${esc(x.wilaya)}</b><small>${x.n} مشارك</small></span><em>${x.rating}</em></li>`).join('')}</ol>` : '<p class="muted center">لا نتائج بعد. كن أول من يفتح قلعة الشهادة!</p><div class="row wrap"><a class="btn gold" href="#q=bem">🏰 ادخل القلعة</a></div>';
  }
  function profile(after) {
    const p = S.profile || { name: '', wilaya: '' };
    go(`<section class="panel"><h2>👤 ملفي</h2><p class="muted">اسم مستعار أو اسمك الأول فقط. لا نطلب هاتفاً ولا بريداً ولا اسم المؤسسة.</p>
      <label>الاسم الظاهر في قائمة الأوائل<input id="pName" maxlength="20" autocomplete="off" value="${esc(p.name)}" placeholder="مثال: أمين.ب"></label>
      <label>الولاية<select id="pWil"><option value="">— اختر ولايتك —</option>${B.wilayas.map((w, i) => `<option value="${esc(w)}" ${w === p.wilaya ? 'selected' : ''}>${two(i + 1)} — ${esc(w)}</option>`).join('')}</select></label>
      ${window.BayanAvatars ? BayanAvatars.picker(p.avatar) : ''}
      <p class="err" id="pErr" hidden>اكتب اسماً (حرفان على الأقل) واختر ولايتك.</p>
      <div class="row"><button class="btn gold" data-act="saveProfile" data-after="${after || ''}">حفظ</button><button class="btn ghost" data-act="guest" data-after="${after || ''}">${after ? 'أكمل كضيف (خارج الترتيب)' : 'رجوع'}</button></div>
      ${after ? '' : '<div class="row"><button class="btn danger" data-act="reset">↺ تصفير تقدّمي في المتوسط</button></div>'}</section>`);
  }
  function badges() {
    go(`<section class="panel"><h2>🎖 أوسمتي</h2><div class="badges">${Object.entries(B.badges).map(([k, b]) => `<div class="badge ${S.badges[k] ? '' : 'off'}"><span>${b.icon}</span><b>${esc(b.name)}</b><small>${esc(b.hint)}</small></div>`).join('')}</div>
      <h3>ألقاب الخبرة</h3><ul class="titles">${B.xpTitles.map(t => `<li class="${S.xp >= t.min ? 'on' : ''}">${t.icon} <b>${esc(t.title)}</b><small dir="ltr">${t.min} XP</small></li>`).join('')}</ul><div class="row wrap"><a class="btn gold" href="#map">🗺️ الخريطة</a></div></section>`);
  }

  /* =====================================================================
     التوجيه والأحداث
     ===================================================================== */
  const readChallenge = h => {
    const m = h.match(/^#c=(\d+)\.(\d+(?:\.\d+)?)\.(.*)$/); if (!m) return null;
    let name = 'صديقك'; try { name = decodeURIComponent(m[3]).slice(0, 20) || name; } catch { /* رابط تالف */ }
    return { seed: Number(m[1]) >>> 0, score: Math.min(20, Number(m[2])), name };
  };
  function route() {
    rebind();
    const h = location.hash;
    document.querySelectorAll('.overlay').forEach(x => x.remove());
    if (/^#c=/.test(h)) { challenge = readChallenge(h); return challenge ? bemIntro() : home(); }
    let m = h.match(/^#q=(s\d\d|bem|daily)$/);
    if (m) return m[1] === 'bem' ? bemIntro() : m[1] === 'daily' ? daily() : station(m[1]);
    m = h.match(/^#g=([a-z]+)$/); if (m) return game(m[1]);
    if (h === '#games') return gamesHub();
    if (h === '#ranks') return ranks();
    home();
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]');
    /* رابط داخلي إلى العنوان الحالي لا يطلق hashchange: نعيد الرسم بأنفسنا */
    const link = !t && e.target.closest('a[href^="#"]');
    if (link && link.getAttribute('href') === location.hash) { e.preventDefault(); return route(); }
    if (!t) return;
    const a = t.dataset.act;
    if (a === 'home') { e.preventDefault(); if (run && !confirm('تغادر المهمة الجارية؟')) return; return nav('#map'); }
    if (a === 'mute') { S.mute = !S.mute; save(); chrome(); return sfx.tap(); }
    if (a === 'mission') { rebind(); const sid = t.dataset.s, d = Number(t.dataset.d); sfx.tap(); return startRun({ mode: 'mission', sid, d, items: buildMission(sid, d, newSeed()) }); }
    if (a === 'next') return next();
    if (a === 'power') return power(t.dataset.p);
    if (a === 'quit') { if (run && run.ans.length && !confirm('تغادر المهمة الجارية؟')) return; const sid = run && run.sid; run = null; return nav(sid ? '#q=' + sid : '#map'); }
    if (a === 'startBem') { sfx.power(); return startBem(); }
    if (a === 'acceptCh') return nav('#q=bem');
    if (a === 'clinic') return clinic();
    if (a === 'badges') return badges();
    if (a === 'how') return how();
    if (a === 'profile') return profile();
    if (a === 'tab') { rankTab = t.dataset.t; return ranks(); }
    if (a === 'saveProfile') {
      const name = $('#pName').value.trim(), wilaya = $('#pWil').value;
      if (name.length < 2 || !wilaya) { $('#pErr').hidden = false; return; }
      S.profile = window.BayanAvatars ? BayanAvatars.withAvatar({ name, wilaya }, BayanAvatars.read()) : { name, wilaya }; S.guest = false; save(); B.sharedProfile.set(S.profile); sfx.tap();
      return t.dataset.after === 'bem' ? startBem() : nav('#map');
    }
    if (a === 'guest') { if (t.dataset.after === 'bem') { S.guest = true; save(); return startBem(); } return nav('#map'); }
    if (a === 'reset') { if (!confirm('سيُمحى تقدّمك في رحلة المتوسط على هذا الجهاز وعلى أجهزتك المرتبطة. متأكد؟')) return; try { localStorage.removeItem(KEY); window.BayanID && BayanID.reset(KEY); } catch { /* */ } return location.reload(); }
    if (a === 'share') {
      const text = `⚔️ حصلتُ على ${t.dataset.score}/20 في «قلعة الشهادة» على منصة البيان. هل تتجاوزني؟`, url = t.dataset.link;
      if (navigator.share) return navigator.share({ text, url }).catch(() => {});
      return (navigator.clipboard ? navigator.clipboard.writeText(`${text}\n${url}`) : Promise.reject()).then(() => toast('نُسخ رابط التحدي ✓ ألصقه لصديقك.')).catch(() => toast(url));
    }
  });
  document.addEventListener('keydown', e => {
    if (!run || e.ctrlKey || e.metaKey || e.altKey) return;
    if (run.locked) return;   /* زر «التالي» يستقبل Enter بنفسه */
    if (e.key === 'Enter' && e.target.closest && e.target.closest('button, a')) return;
    if (ctrl) ctrl.key(e.key);
  });
  addEventListener('hashchange', route);
  $('#muteBtn').textContent = S.mute ? '🔇' : '🔊';
  backend.flush();
  route();
  /* تعديلات المشرف: تصل بعد الرسم الأول (ومن الذاكرة المحلية فوراً في الزيارات التالية) */
  if (online) B.refresh().then(changed => { if (changed && idle && !run && !document.querySelector('.overlay')) route(); });
  else addEventListener('storage', e => { if (e.key === 'bayan.admin.local.4am') { B.applyContent(B.localContent()); if (idle && !run) route(); } });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
