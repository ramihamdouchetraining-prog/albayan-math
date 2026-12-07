/* =====================================================================
   منصة البيان — فضاء البكالوريا (3AS)
   الشعبة • التدرج الفصلي • مؤشر الجاهزية • تشخيص تكيّفي • محاكي البكالوريا
   • سؤال اليوم • حلول مفصّلة • خطة مراجعة بصفحات الكتاب • ترتيب حسب الشعبة
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN;
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view'), esc = B.esc, tex = B.tex;
  const online = B.online;

  /* ---------------- الحالة المحلية ---------------- */
  const KEY = 'bayan.bac.v1';
  const DEF = { profile: null, guest: false, stream: null, mute: false, device: '', ranked: {}, best: {}, board: [], pending: [], notebook: {}, verified: false, keyLock: 0,
    streak: { last: '', n: 0 }, daily: {}, mastery: {}, studied: {}, history: [] };
  let S;
  try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = { ...DEF }; }
  if (!S.profile && B.sharedProfile.get()) S.profile = B.sharedProfile.get();
  { const sp = B.sharedProfile.get(); if (S.profile && sp) { if (sp.avatar) S.profile.avatar = sp.avatar; else delete S.profile.avatar; } }   // الصورة تُقرأ من الملف المشترك (يغيّرها أيضاً «حسابي»)
  if (!S.device) S.device = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'd' + Date.now() + Math.random().toString(16).slice(2);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* */ } };
  save();
  try { localStorage.setItem('bayan.lastLevel', '3as'); } catch { /* */ }

  /* ---------------- أدوات ---------------- */
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const newSeed = () => Math.floor(Math.random() * 4294967296) >>> 0;
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => iso(new Date());
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const LETTERS = ['أ', 'ب', 'ج', 'د'];
  const W = d => [1, 1, 1.5, 2][d || 1];
  const unitOfSkill = s => 'u' + String(s).slice(1).split('.')[0];
  const skill = id => B.book.skills[id] || { name: id, page: '—' };
  const unit = u => B.book.units[u] || { name: u, short: u, icon: '📘', st: [] };
  const stars = w => '★'.repeat(w) + '☆'.repeat(Math.max(0, 3 - w));
  const pg = (n, l) => (window.BayanBook ? BayanBook.link(n, l) : (l || 'ص ' + n));
  const fmt = x => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '');

  /* ---------------- الصوت ---------------- */
  let actx;
  const tone = (f, at, dur, type = 'sine', vol = 0.07) => {
    if (S.mute) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + at; o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02); } catch { /* */ }
  };
  const sfx = {
    tap() { tone(1400, 0, 0.03, 'triangle', 0.03); },
    ok() { tone(784, 0, 0.1); tone(1175, 0.09, 0.18); },
    bad() { tone(185, 0, 0.2, 'sine', 0.06); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.28, 'triangle', 0.06)); },
  };

  /* ---------------- الشعبة والأسئلة ---------------- */
  const streamOf = () => S.stream || 'se';
  const unitsFor = st => Object.keys(B.book.units).filter(u => (unit(u).st || []).includes(st)).sort((a, b) => +a.slice(1) - +b.slice(1));
  const skillsFor = (u, st) => Object.keys(B.book.skills).filter(k => unitOfSkill(k) === u && (!skill(k).st || skill(k).st.includes(st)));
  const qStreams = q => q.st || skill(q.skill).st || unit(unitOfSkill(q.skill)).st || [];
  const poolFor = (units, st) => B.activeBank().filter(q => units.includes(unitOfSkill(q.skill)) && qStreams(q).includes(st));

  /* ---------------- التدرج والزمن ---------------- */
  const prog = () => B.progression || { terms: [], bacDate: '' };
  const yearStart = () => { const d = new Date(); return d.getMonth() >= 7 ? d.getFullYear() : d.getFullYear() - 1; };
  const md = s => { const [m, d] = String(s).split('-').map(Number); const y = m >= 8 ? yearStart() : yearStart() + 1; return new Date(y, m - 1, d); };
  const windows = st => {
    const out = {};
    prog().terms.forEach((t, ti) => {
      const us = (t.units[st] || []).filter(u => unit(u).st.includes(st)), a = md(t.start), b = md(t.end), len = (b - a) / Math.max(1, us.length);
      us.forEach((u, i) => { out[u] = { term: ti, start: new Date(+a + i * len), end: new Date(+a + (i + 1) * len) }; });
    });
    return out;
  };
  const statusOf = (u, st, win) => {
    if (S.studied[u] === true) return 'done';
    if (S.studied[u] === false) return 'upcoming';
    const w = (win || windows(st))[u], now = new Date();
    if (!w) return 'upcoming';
    return now >= w.end ? 'done' : (now >= w.start ? 'current' : 'upcoming');
  };
  const studiedUnits = st => { const win = windows(st); return unitsFor(st).filter(u => statusOf(u, st, win) !== 'upcoming'); };
  const programPct = st => {
    const us = unitsFor(st), win = windows(st), now = new Date();
    const f = u => { const s = statusOf(u, st, win); if (s === 'done') return 1; if (s === 'upcoming') return 0; const w = win[u]; return w ? Math.min(1, Math.max(0, (now - w.start) / (w.end - w.start))) : 0; };
    return us.length ? us.reduce((a, u) => a + f(u), 0) / us.length : 0;
  };
  const currentTerm = () => { const now = new Date(); const t = prog().terms.find(x => now >= md(x.start) && now <= md(x.end)); return t ? t.name : (now < md((prog().terms[0] || {}).start || '09-07') ? 'قبل الدخول' : 'عطلة / مراجعة'); };
  const daysToBac = () => { const d = new Date(prog().bacDate + 'T08:00:00'); return isNaN(d) ? null : Math.max(0, Math.ceil((d - new Date()) / 86400000)); };

  /* ---------------- التمكّن والجاهزية ---------------- */
  const valOf = a => (a.ok ? (a.hes || a.fast ? 0.6 : 1) : (a.hes ? 0.15 : 0));
  const learn = a => { const m = S.mastery[a.it.skill] || { m: 0, n: 0 }; const v = valOf(a); m.m = m.n ? 0.6 * m.m + 0.4 * v : v; m.n++; m.at = today(); S.mastery[a.it.skill] = m; };
  const unitMastery = (u, st) => { const ks = skillsFor(u, st).map(k => S.mastery[k]).filter(Boolean); return ks.length ? ks.reduce((a, x) => a + x.m, 0) / ks.length : null; };
  const readiness = st => {
    const us = studiedUnits(st); let sw = 0, sm = 0, assessed = 0;
    us.forEach(u => { const m = unitMastery(u, st); if (m == null) return; assessed++; const w = unit(u).w || 1; sw += w; sm += w * m; });
    return { score: sw ? 20 * sm / sw : null, assessed, total: us.length };
  };
  const weakest = (st, n) => studiedUnits(st).flatMap(u => skillsFor(u, st)).filter(k => S.mastery[k]).sort((a, b) => S.mastery[a].m - S.mastery[b].m).slice(0, n).filter(k => S.mastery[k].m < 0.75);

  /* ---------------- الخادم ---------------- */
  const api = async (path, opt = {}) => { try { return await B.rest('/rest/v1/' + path, opt); } catch (e) { if (e.status === 409) return null; throw e; } };
  const backend = {
    async push(row) { await B.submitScore(row); },   // عبر الدالة المحمية submit_score
    async log(rows) { if (online && rows.length) try { await api('answers', { method: 'POST', prefer: 'return=minimal', body: rows }); } catch { /* */ } },
    async submit(row) { S.board.push(row); save(); if (!online) return; try { await this.push(row); } catch { S.pending.push(row); save(); } },
    async flush() { if (!online || !S.pending.length) return; const q = S.pending.slice(); S.pending = []; for (const r of q) { try { await this.push(r); } catch { S.pending.push(r); } } save(); },
    async top(quiz, st) {
      if (online) return api(`scores?level=eq.3as&stream=eq.${st}&quiz=eq.${quiz}&hidden=eq.false&select=name,wilaya,points,score20,duration_s,verified&order=points.desc,duration_s.asc&limit=50`);
      return S.board.filter(x => x.quiz === quiz && x.stream === st).sort((a, b) => b.points - a.points);
    },
    async wilayas(quiz, st) {
      if (online) return api(`wilaya_league?level=eq.3as&stream=eq.${st}&quiz=eq.${quiz}&select=wilaya,n,avg_points,rating&order=rating.desc&limit=80`);
      const m = {}; S.board.filter(x => x.quiz === quiz && x.stream === st).forEach(x => { (m[x.wilaya] = m[x.wilaya] || []).push(x.points); });
      return Object.entries(m).map(([wilaya, p]) => ({ wilaya, n: p.length, avg_points: Math.round(p.reduce((a, b) => a + b, 0) / p.length), rating: Math.round((p.reduce((a, b) => a + b, 0) + 2500) / (p.length + 5)) })).sort((a, b) => b.rating - a.rating);
    },
  };

  /* =====================================================================
     الإطار
     ===================================================================== */
  let Q = null, tick = null, challenge = null, lastResult = null;
  const stopTick = () => { if (tick) { clearInterval(tick); tick = null; } };
  const go = html => { stopTick(); view.innerHTML = html; window.scrollTo(0, 0); chrome(); };
  const chrome = () => {
    $('#muteBtn').textContent = S.mute ? '🔇' : '🔊';
    const st = S.stream ? B.streams[S.stream] : null;
    $('#who').textContent = `${S.profile ? S.profile.name : 'ضيف'}${st ? ' • ' + st.name : ''}`;
  };
  const toast = (m) => { let t = $('#toast'); if (!t) { t = document.createElement('p'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 4500); };

  /* ---------------- اختيار الشعبة ---------------- */
  function chooseStream(after) {
    go(`<section class="hero"><p class="kicker">فضاء البكالوريا</p><h1>ما شعبتك؟</h1>
      <p class="lead">المنصة تُكيّف الوحدات والأسئلة والترتيب حسب برنامج شعبتك وتدرّجه الفصلي.</p></section>
      <div class="grid three" style="margin-top:16px">${Object.entries(B.streams).map(([k, s]) => `
        <button class="card stream-card ${S.stream === k ? 'on' : ''}" data-act="setStream" data-s="${k}" data-after="${after || ''}" style="--sc:${s.color}">
          <span class="ico" style="color:${s.color}">${esc(s.short)}</span>
          <span class="ct"><b>${esc(s.name)}</b><small>المعامل ${s.coef} • ${unitsFor(k).length} وحدة</small></span>
        </button>`).join('')}</div>
      <p class="muted small">يمكنك تغيير الشعبة لاحقاً من «ملفي».</p>`);
  }

  /* ---------------- الرئيسية: لوحة البكالوريا ---------------- */
  function home() {
    if (!S.stream) return chooseStream();
    const st = streamOf(), sInfo = B.streams[st], win = windows(st), days = daysToBac(), pct = programPct(st), R = readiness(st);
    const weak = weakest(st, 3), dailyDone = S.daily.date === today();
    const nb = Object.keys(S.notebook).length, ann = B.settings.announcement;
    const unitRow = u => {
      const x = unit(u), s = statusOf(u, st, win), m = unitMastery(u, st), lbl = { done: ['✓ درستها', 'ok'], current: ['● جارية الآن', 'gold'], upcoming: ['○ قادمة', ''] }[s];
      return `<div class="urow ${s}">
        <span class="uico">${esc(x.icon)}</span>
        <span class="ubody"><b>${esc(x.name)}</b>
          <span class="umeta"><i class="tag ${lbl[1]}">${lbl[0]}</i><i class="stars" title="الوزن في البكالوريا">${stars(x.w || 1)}</i>${m != null ? `<i class="mbar" style="--v:${m}"><span></span></i><i class="mval">${Math.round(m * 100)}%</i>` : '<i class="small muted">لم تُشخَّص بعد</i>'}</span></span>
        <span class="uacts"><button class="btn sm ${s === 'upcoming' ? '' : 'teal'}" data-act="start" data-quiz="${u}">تشخيص</button>
          <button class="sm-link" data-act="toggleStudied" data-u="${u}" title="عدّل حالة الوحدة يدوياً">${s === 'upcoming' ? 'درستها ✓' : 'لم أدرسها'}</button></span>
      </div>`;
    };
    const terms = prog().terms.map((t, i) => { const us = (t.units[st] || []).filter(u => unit(u).st.includes(st)); return us.length ? `<h3 class="term">${esc(t.name)} <small>من ${esc(t.start.split('-').reverse().join('/'))} إلى ${esc(t.end.split('-').reverse().join('/'))}</small></h3><div class="ulist">${us.map(unitRow).join('')}</div>` : ''; }).join('');
    const orphan = unitsFor(st).filter(u => !win[u]);
    go(`
      <section class="hero bac-hero">
        <p class="kicker">فضاء البكالوريا • <button class="pill-btn" data-act="streams">${esc(sInfo.name)} — المعامل ${sInfo.coef} ✎</button></p>
        <h1>${S.profile ? 'مرحباً ' + esc(S.profile.name) : 'جاهز للبكالوريا؟'}</h1>
        <div class="bac-top">
          <div class="countdown"><b>${days == null ? '—' : days}</b><small>يوماً على البكالوريا</small></div>
          <div class="progbox"><span>${esc(currentTerm())} • تقدّم البرنامج حسب التدرج</span><span class="bigbar"><i style="width:${Math.round(pct * 100)}%"></i></span><small>${Math.round(pct * 100)}% من برنامج شعبتك (${studiedUnits(st).length} من ${unitsFor(st).length} وحدة مدروسة)</small></div>
        </div>
        ${ann ? `<p class="announce">📣 ${esc(ann)}</p>` : ''}
        ${S.streak.n > 1 ? `<p class="streak">🔥 ${S.streak.n} أيام متتالية</p>` : ''}
      </section>
      <div data-eventbar></div>
      ${challenge ? `<section class="banner"><b>⚔️ ${esc(challenge.name)} يتحدّاك!</b><span>${challenge.score}/20 في «${esc(quizTitle(challenge.quiz))}» (${esc(B.streams[challenge.stream].name)}). الأسئلة نفسها بانتظارك.</span><button class="btn gold" data-act="acceptCh">اقبل التحدي</button></section>` : ''}

      <section class="panel ready">
        <div class="ring sm" style="--p:${R.score == null ? 0 : R.score / 20};--c:${R.score == null ? 'var(--gray)' : (R.score >= 14 ? '#2bb3a3' : R.score >= 10 ? 'var(--gold)' : '#e06a6a')}"><b>${R.score == null ? '؟' : fmt(R.score)}</b><small>/20</small></div>
        <div class="ready-body">
          <h2>مؤشر جاهزيتك للبكالوريا</h2>
          <p class="muted">${R.score == null ? 'شخّص الوحدات التي درستها ليظهر تقديرك.' : `تقدير مبني على ${R.assessed} من ${R.total} وحدة مدروسة، مرجَّح بوزن كل وحدة في مواضيع البكالوريا.`}</p>
          ${weak.length ? `<p class="small"><b>أولوياتك الآن:</b> ${weak.map(k => `<button class="chiplink" data-act="start" data-quiz="${unitOfSkill(k)}">${esc(skill(k).name)} — ص ${skill(k).page}</button>`).join(' ')}</p>` : ''}
        </div>
      </section>

      <div class="grid two" style="margin-top:14px">
        <a class="card speed" href="rihla.html" style="grid-column:1/-1;text-decoration:none"><span class="ico">🧭</span><span class="ct"><b>رحلة البكالوريا: العب وافهم</b><small>لعبة تفاعلية بالوحدات الـ13: تحديات بمستوى البكالوريا، فخاخ شائعة، كنوز من الكتاب وتمرين بكالوريا لكل وحدة</small><span class="tags"><i class="tag gold">جديد</i></span></span></a>
        <button class="card speed" data-act="start" data-quiz="sim"><span class="ico">🎓</span><span class="ct"><b>محاكي البكالوريا</b><small>${B.settings.simLength || 20} سؤالاً من الوحدات المدروسة، مرجّحة بأوزان الباك • ${B.settings.speedMinutes} دقيقة • الحلول في النهاية</small><span class="tags"><i class="tag ${S.ranked.sim ? 'free' : 'gold'}">${S.ranked.sim ? 'تدريب حر' : 'محاولتك الأولى تدخل الترتيب'}</i>${S.best.sim != null ? `<i class="tag">أفضل علامة ${S.best.sim}/20</i>` : ''}</span></span></button>
        <button class="card tool" data-act="daily"><span class="ico">☀️</span><span class="ct"><b>سؤال اليوم</b><small>${dailyDone ? (S.daily.ok ? 'أجبتَ صحيحاً اليوم ✓ — عُد غداً' : 'حاولتَ اليوم — راجع الحل المفصل') : 'سؤال واحد كل يوم لشعبتك، بحلّه المفصّل'}</small></span></button>
        <button class="card tool" data-act="clinic"><span class="ico">🩺</span><span class="ct"><b>عيادة الأخطاء ${S.verified ? '' : '🔒'}</b><small>${nb ? nb + ' سؤال ينتظر العلاج' : 'أسئلتك الخاطئة تعود حتى تُتقنها'}</small></span></button>
        <button class="card tool" data-act="board"><span class="ico">🏅</span><span class="ct"><b>الأوائل ودوري الولايات</b><small>ترتيب خاص بشعبة ${esc(sInfo.name)}</small></span></button>
      </div>

      <div data-freebook="compact"></div>

      <h2 class="sec">برنامجك حسب التدرج</h2>
      <p class="muted small">الحالة تُحسب من التدرج الفصلي الذي يحدّده أستاذك (يمكنك تعديلها يدوياً). المحاكي وسؤال اليوم يستعملان الوحدات المدروسة فقط.</p>
      ${terms}${orphan.length ? `<h3 class="term">خارج التدرج</h3><div class="ulist">${orphan.map(unitRow).join('')}</div>` : ''}
      <div class="row"><button class="btn ghost" data-act="profile">👤 ملفي</button>${S.verified ? '' : '<button class="btn ghost" data-act="key">🔑 مفتاح البيان</button>'}</div>
      <p class="foot">المنصة تُشخِّص، وكتاب «البيان في رياضيات البكالوريا» يُعالِج. © الأستاذ رامي حمدوش</p>`);
  }
  const quizTitle = q => (q === 'sim' ? 'محاكي البكالوريا' : q === 'daily' ? 'سؤال اليوم' : q === 'clinic' ? 'عيادة الأخطاء' : 'تشخيص: ' + unit(q).short);

  /* ---------------- الملف ---------------- */
  function profile(after) {
    const p = S.profile || { name: '', wilaya: '' };
    go(`<section class="panel"><h2>👤 ملفي</h2>
      <p class="muted">اسم مستعار أو اسمك الأول فقط. لا نطلب هاتفاً ولا بريداً.</p>
      <label>الاسم الظاهر في قائمة الأوائل<input id="pName" maxlength="20" autocomplete="off" value="${esc(p.name)}" placeholder="مثال: سارة.ب"></label>
      <label>الولاية<select id="pWil"><option value="">— اختر ولايتك —</option>${B.wilayas.map((w, i) => `<option value="${esc(w)}" ${w === p.wilaya ? 'selected' : ''}>${String(i + 1).padStart(2, '0')} — ${esc(w)}</option>`).join('')}</select></label>
      <label>الشعبة<select id="pSt">${Object.entries(B.streams).map(([k, s]) => `<option value="${k}" ${k === S.stream ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
      ${window.BayanAvatars ? BayanAvatars.picker(p.avatar) : ''}
      <p class="err" id="pErr" hidden>اكتب اسماً (حرفان على الأقل) واختر ولايتك.</p>
      <div class="row"><button class="btn gold" data-act="saveProfile" data-after="${after || ''}">حفظ</button>
        <button class="btn ghost" data-act="guest" data-after="${after || ''}">${after ? 'أكمل كضيف (خارج الترتيب)' : 'رجوع'}</button></div>
      ${after ? '' : '<div class="row"><button class="btn danger" data-act="resetProgress">↺ تصفير تقدّمي في البكالوريا</button></div>'}
    </section>`);
  }

  /* =====================================================================
     محرك الاختبار
     ===================================================================== */
  const inst = (q, sseed) => {
    const opts = [{ t: q.o[0], ok: true }, ...q.o.slice(1).map(x => ({ t: x[0], trap: x[1] }))];
    return { id: q.id, skill: q.skill, d: q.d || 1, q: q.q, ex: q.ex, opts: shuffle(opts, rng(sseed)) };
  };

  /* توزيع متوازن لموضع الإجابة الصحيحة (أ/ب/ج/د) داخل الاختبار الواحد: لا سلاسل من «أ» */
  const placeOk = (it, p) => { const i = it.opts.findIndex(o => o.ok); if (i >= 0 && p < it.opts.length && i !== p) [it.opts[i], it.opts[p]] = [it.opts[p], it.opts[i]]; return it; };
  const okSlots = (n, r) => shuffle(Array.from({ length: n }, (_, i) => i % 4), r);
  const balanceOk = (items, r) => { const pos = okSlots(items.length, r); return items.map((it, i) => placeOk(it, pos[i])); };
  /* اختيار تكيّفي: مهارة لم تُسأل بعد (الأضعف أولاً)، وصعوبة أقرب إلى المستوى الحالي */
  const pickNext = (Qs) => {
    const r = Qs.r, cand = Qs.pool.filter(q => !Qs.used.has(q.id));
    if (!cand.length) return null;
    const asked = new Set(Qs.ans.map(a => a.it.skill));
    const fresh = Qs.skillOrder.find(k => !asked.has(k) && cand.some(q => q.skill === k));
    const pool = fresh ? cand.filter(q => q.skill === fresh) : cand;
    const best = Math.min(...pool.map(q => Math.abs((q.d || 1) - Qs.target)));
    const top = pool.filter(q => Math.abs((q.d || 1) - Qs.target) === best);
    return top[Math.floor(r() * top.length)];
  };
  /* بناء قائمة ثابتة (المحاكي، التحدي): توزيع حسب أوزان الوحدات */
  const buildFixed = (units, st, n, seed) => {
    const r = rng(seed), pool = poolFor(units, st), by = {};
    pool.forEach(q => { const u = unitOfSkill(q.skill); (by[u] = by[u] || []).push(q); });
    const us = units.filter(u => by[u] && by[u].length); if (!us.length) return [];
    const tw = us.reduce((a, u) => a + (unit(u).w || 1), 0);
    let alloc = us.map(u => ({ u, k: n * (unit(u).w || 1) / tw }));
    alloc.forEach(a => { a.n = Math.min(by[a.u].length, Math.floor(a.k)); a.f = a.k - Math.floor(a.k); });
    let left = n - alloc.reduce((a, x) => a + x.n, 0);
    for (const a of alloc.slice().sort((x, y) => y.f - x.f)) { if (left <= 0) break; if (a.n < by[a.u].length) { a.n++; left--; } }
    while (left > 0 && alloc.some(a => a.n < by[a.u].length)) { const a = alloc.find(x => x.n < by[x.u].length); a.n++; left--; }
    const out = [];
    alloc.forEach(a => {
      const qs = shuffle(by[a.u], r), seen = new Set(), pick = [];
      qs.forEach(q => { if (pick.length < a.n && !seen.has(q.skill)) { seen.add(q.skill); pick.push(q); } });
      qs.forEach(q => { if (pick.length < a.n && !pick.includes(q)) pick.push(q); });
      out.push(...pick);
    });
    return shuffle(out, r).slice(0, n);
  };

  function launch(quiz, opts = {}) {
    const st = streamOf();
    if (!S.profile && !S.guest && ['sim', ...unitsFor(st)].includes(quiz) && !opts.skipProfile) return profile(`${quiz}|${opts.ch ? 1 : 0}`);
    const ch = opts.ch && challenge && challenge.quiz === quiz ? challenge : null;
    const seed = ch ? ch.seed : newSeed();
    const base = { quiz, st: ch ? ch.stream : st, i: 0, ans: [], hes: false, locked: false, t0: Date.now(), qt0: Date.now(), seedUsed: seed, ch, readyBefore: readiness(st).score };
    if (quiz === 'sim') {
      const units = studiedUnits(base.st).length ? studiedUnits(base.st) : unitsFor(base.st).slice(0, 3);
      const items = balanceOk(buildFixed(units, base.st, B.settings.simLength || 20, seed).map(q => inst(q, hash(q.id + seed))), rng(hash('pos' + seed)));
      if (!items.length) return toast('لا توجد أسئلة متاحة بعد.');
      Q = { ...base, mode: 'sim', items, n: items.length, ranked: !ch && !!S.profile && !S.ranked.sim && B.settings.rankingOpen !== false };
    } else if (quiz === 'daily') {
      const d = today(), units = studiedUnits(st).length ? studiedUnits(st) : unitsFor(st), pool = poolFor(units, st);
      if (!pool.length) return toast('لا توجد أسئلة متاحة بعد.');
      const q = pool[hash(d + st) % pool.length];
      Q = { ...base, mode: 'daily', items: [inst(q, hash(d))], n: 1, ranked: false };
    } else if (quiz === 'clinic') {
      const items = shuffle(Object.keys(S.notebook), rng(seed)).map(id => B.activeBank().find(x => x.id === id)).filter(Boolean).slice(0, B.settings.quizLength || 10).map(q => inst(q, newSeed()));
      balanceOk(items, rng(newSeed()));
      if (!items.length) return clinic();
      Q = { ...base, mode: 'clinic', items, n: items.length, ranked: false };
    } else {
      const pool = poolFor([quiz], base.st); if (!pool.length) return toast('لا توجد أسئلة لهذه الوحدة في شعبتك.');
      const n = Math.min(B.settings.quizLength || 10, pool.length);
      if (ch) {
        const items = balanceOk(buildFixed([quiz], base.st, n, seed).map(q => inst(q, hash(q.id + seed))), rng(hash('pos' + seed)));
        Q = { ...base, mode: 'unit', items, n: items.length, ranked: false };
      } else {
        const r = rng(seed), ks = skillsFor(quiz, base.st);
        const skillOrder = shuffle(ks, r).sort((a, b) => ((S.mastery[a] || { m: 0.5 }).m) - ((S.mastery[b] || { m: 0.5 }).m));
        const mu = unitMastery(quiz, base.st);
        Q = { ...base, mode: 'unit', adaptive: true, r, pool, used: new Set(), skillOrder, okPos: okSlots(n, r), target: mu == null ? 2 : (mu > 0.75 ? 3 : mu < 0.4 ? 1 : 2), items: [], n,
          ranked: !!S.profile && !S.ranked[quiz] && B.settings.rankingOpen !== false };
      }
    }
    sfx.tap(); renderQ(); tick = setInterval(clock, 500);
  }

  const timeLimit = () => (Q && Q.mode === 'sim' ? (B.settings.speedMinutes || 30) * 60 : 0);
  function clock() {
    if (!Q) return stopTick();
    const el = $('#clock'); if (!el) return;
    if (Q.mode === 'sim') {
      const left = timeLimit() - (Date.now() - Q.t0) / 1000;
      if (left <= 0) { while (Q.ans.length < Q.items.length) Q.ans.push({ it: Q.items[Q.ans.length], ok: false, skipped: true, hes: true, t: 0 }); return finish(); }
      el.textContent = '⏳ ' + mmss(left); el.classList.toggle('hot', left < 120);
    } else el.textContent = '⏱ ' + mmss((Date.now() - Q.qt0) / 1000);
  }

  function renderQ() {
    if (Q.adaptive && !Q.items[Q.i]) { const q = pickNext(Q); if (!q) return finish(); Q.used.add(q.id); Q.items.push(placeOk(inst(q, newSeed()), Q.okPos[Q.items.length] || 0)); }
    const it = Q.items[Q.i], u = unit(unitOfSkill(it.skill));
    Q.hes = false; Q.locked = false; Q.qt0 = Date.now();
    const dl = ['', 'سهل', 'متوسط', 'متقدّم'][it.d];
    view.innerHTML = `
      <section class="quizbar">
        <button class="x" data-act="quit" aria-label="إنهاء">✕</button>
        <div class="prog"><span style="width:${(Q.i / Q.n) * 100}%"></span></div>
        <span class="count">${Q.i + 1}/${Q.n}</span>
        <span class="clock" id="clock">⏱ 00:00</span>
      </section>
      <section class="qcard">
        <p class="chip">${esc(u.icon)} ${esc(u.short)} <i class="tag d${it.d}">${dl}</i>${Q.mode === 'sim' ? ' <i class="tag gold">وضع الامتحان: الحلول في النهاية</i>' : ''}${Q.ranked ? ' <i class="tag gold">محاولة مُحتسبة</i>' : ''}</p>
        <h2 class="qtext">${tex(it.q)}</h2>
        <div class="opts">${it.opts.map((o, k) => `<button class="opt" data-act="answer" data-k="${k}"><span class="lt">${LETTERS[k]}</span><span class="ot">${tex(o.t)}</span></button>`).join('')}</div>
        <button class="hes" data-act="hes" aria-pressed="false">🤔 متردّد في الإجابة</button>
        <div id="fb"></div>
      </section>`;
    window.scrollTo(0, 0); clock(); chrome();
  }

  function answer(k) {
    if (!Q || Q.locked) return; Q.locked = true;
    const it = Q.items[Q.i], o = it.opts[k], t = Date.now() - Q.qt0, fast = t < (B.settings.fastSeconds || 3) * 1000;
    const a = { it, ok: !!o.ok, hes: Q.hes, fast, t, trap: o.trap || null, pick: k };
    Q.ans.push(a);
    if (Q.adaptive) Q.target = Math.max(1, Math.min(3, Q.target + (a.ok && !a.hes && !a.fast ? 1 : (!a.ok ? -1 : 0))));
    const btns = view.querySelectorAll('.opt'); btns.forEach(b => { b.disabled = true; });
    $('.hes').disabled = true;
    if (Q.mode === 'sim') { btns[k].classList.add('picked'); sfx.tap(); return setTimeout(next, 260); }
    btns.forEach((b, j) => { if (it.opts[j].ok) b.classList.add('good'); });
    if (!o.ok) btns[k].classList.add('wrong');
    o.ok ? sfx.ok() : sfx.bad();
    const sk = skill(it.skill), last = Q.i >= Q.n - 1;
    $('#fb').innerHTML = `<div class="fb ${o.ok ? 'ok' : 'no'}">
      <b>${o.ok ? (Q.hes ? '✔ صحيح… لكنك متردّد: سنثبّت هذا المفهوم.' : (fast ? '✔ صحيح — بسرعة تشبه التخمين، تأكد من الحل.' : '✔ إجابة صحيحة وواثقة')) : (Q.hes ? '✘ ثغرة مكتشفة — جيّد أنك كنت صادقاً مع نفسك.' : '✘ انتبه: كنت واثقاً والإجابة خاطئة (وهم الإتقان).')}</b>
      ${!o.ok && o.trap ? `<p>🔬 <u>الفخ:</u> ${tex(o.trap)}</p>` : ''}
      ${it.ex ? `<details class="ex" ${o.ok ? '' : 'open'}><summary>🧮 الحل المفصّل</summary><div>${tex(it.ex)}</div></details>` : ''}
      <p>📖 في الكتاب: «${esc(sk.name)}» — <b>${pg(sk.page)}</b></p>
      <button class="btn gold" data-act="next">${last ? 'اعرض النتيجة' : 'السؤال التالي ←'}</button>
    </div>`;
    $('#fb .btn').focus({ preventScroll: true });
    $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function next() { if (!Q) return; if (Q.i >= Q.n - 1) return finish(); Q.i++; renderQ(); }

  /* ---------------- التصحيح ---------------- */
  function grade(q) {
    const A = q.ans; let sw = 0, so = 0, pts = 0, honest = 0;
    A.forEach(a => {
      const w = W(a.it.d), unsure = a.hes || a.fast; sw += w; if (a.ok) so += w;
      if (a.ok) { pts += (unsure ? 70 : 100) * w; if (!a.fast) pts += Math.round(20 * Math.max(0, 1 - a.t / 90000)); }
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
    return { correct: A.filter(a => a.ok).length, n: A.length || 1, score20: sw ? Math.round(20 * so / sw * 2) / 2 : 0, points: Math.max(0, Math.round(pts)), honest: Math.round(100 * honest / (A.length || 1)), skills: st, duration: Math.round((Date.now() - q.t0) / 1000) };
  }
  const LVL = [
    { cls: 'solid', label: '🟢 متين', hint: 'صحيح وبثقة' },
    { cls: 'fragile', label: '🟡 هشّ', hint: 'صحيح لكن بتردّد أو تخمين' },
    { cls: 'gap', label: '🔴 ثغرة', hint: 'خطأ كنت تشكّ فيه' },
    { cls: 'illusion', label: '⚫ وهم الإتقان', hint: 'خطأ كنت واثقاً منه: الأخطر يوم الامتحان' },
  ];

  function finish() {
    stopTick();
    const q = Q, R = grade(q), st = q.st;
    if (q.mode !== 'clinic' || true) q.ans.forEach(a => { if (!a.skipped) learn(a); });
    q.ans.forEach(a => {
      if (a.ok && !a.hes && !a.fast) { if (q.mode === 'clinic') delete S.notebook[a.it.id]; }
      else if (!a.ok) S.notebook[a.it.id] = { n: ((S.notebook[a.it.id] || {}).n || 0) + 1 };
    });
    const d = today();
    if (S.streak.last !== d) { const y = new Date(); y.setDate(y.getDate() - 1); S.streak = { last: d, n: S.streak.last === iso(y) ? S.streak.n + 1 : 1 }; }
    if (q.mode === 'daily') S.daily = { date: d, ok: q.ans[0] && q.ans[0].ok };
    if (['sim', 'unit'].includes(q.mode)) {
      backend.log(q.ans.filter(a => !a.skipped).map(a => ({ level: '3as', quiz: q.quiz, question_id: a.it.id, skill: a.it.skill, ok: a.ok, hes: !!a.hes, fast: !!a.fast, ms: Math.min(600000, Math.round(a.t)) })));
      S.best[q.quiz] = Math.max(S.best[q.quiz] || 0, R.score20);
      q.tooFast = q.ranked && (R.duration < 30 || q.ans.filter(a => a.fast).length > q.ans.length / 2);
      if (q.tooFast) q.ranked = false;
      if (q.ranked) {
        S.ranked[q.quiz] = { score20: R.score20, points: R.points };
        backend.submit({ device_id: S.device, level: '3as', stream: st, quiz: q.quiz, name: S.profile.name, wilaya: S.profile.wilaya, points: R.points, score20: R.score20, duration_s: R.duration, verified: !!S.verified });
      }
    }
    const after = readiness(streamOf()).score;
    if (after != null) { S.history.push({ d, r: Math.round(after * 10) / 10 }); S.history = S.history.slice(-60); }
    save();
    if (q.ch) { challenge = null; history.replaceState(null, '', location.pathname); }
    Q = null;
    result(R, q, after);
  }

  function prescription(R) {
    const order = Object.entries(R.skills).filter(([, s]) => s.lvl > 0).sort((a, b) => b[1].lvl - a[1].lvl);
    if (!order.length) return `<p class="rxok">لا ثغرات في هذا التشخيص 👏 — انتقل إلى المواضيع التجريبية الشاملة (تبدأ ${pg(B.book.examsPage)}) وتدرّب في ظروف الامتحان.</p>`;
    return `<ol class="rx">${order.map(([id, s]) => {
      const sk = skill(id), u = unit(unitOfSkill(id));
      return `<li class="${LVL[s.lvl].cls}"><b>${LVL[s.lvl].label} — ${esc(sk.name)}</b>
        ${s.traps.length ? `<span class="trap">🔬 ${tex(s.traps[0])}</span>` : ''}
        <span>📖 راجع الدرس <b>${pg(sk.page)}</b> ثم أمثلته المحلولة.</span>
        <span>✍️ حُلّ تمارين «${esc(u.short)}» في بنك التمارين (يبدأ <b>${pg(u.bank)}</b>)${s.lvl >= 2 ? `، واختم بـ«اختبر فهمك» <b>${pg(u.qcm)}</b> (المفاتيح المعلَّلة ${pg(B.book.keysPage)})` : ''}.</span>
      </li>`;
    }).join('')}</ol>`;
  }

  function result(R, q, after) {
    const rk = B.ranks.find(r => R.score20 >= r.min) || B.ranks[B.ranks.length - 1];
    lastResult = { R, quiz: q.quiz, rk, seed: q.seedUsed, st: q.st };
    const before = q.readyBefore, delta = after != null && before != null ? after - before : null;
    const review = q.ans.map((a, i) => {
      const correct = a.it.opts.find(o => o.ok);
      return `<details class="rev ${a.ok ? 'ok' : 'no'}"><summary><span>${a.ok ? '✔' : (a.skipped ? '⏳' : '✘')}</span> ${i + 1}. ${tex(a.it.q)}</summary>
        <div><p>${a.skipped ? 'لم تُجب (انتهى الوقت).' : `إجابتك: ${tex(a.it.opts[a.pick].t)}`}${a.ok ? '' : ` — الصحيح: ${tex(correct.t)}`}</p>
        ${!a.ok && a.trap ? `<p class="trap">🔬 ${tex(a.trap)}</p>` : ''}
        ${a.it.ex ? `<div class="exbox">${tex(a.it.ex)}</div>` : ''}
        <p class="small muted">📖 ${pg(skill(a.it.skill).page)} — ${esc(skill(a.it.skill).name)}</p></div></details>`;
    }).join('');
    const showLvl = q.mode !== 'daily';
    go(`
      <section class="result">
        <p class="kicker">${esc(quizTitle(q.quiz))}</p>
        <div class="ring" style="--p:${R.score20 / 20}"><b>${R.score20}</b><small>/20</small></div>
        <p class="rank"><span>${rk.icon}</span> ${esc(rk.title)}</p>
        <p class="muted">${esc(rk.note)}</p>
        <div class="stats">
          <div><b>${R.correct}/${R.n}</b><small>إجابات صحيحة</small></div>
          <div><b>${R.points}</b><small>نقاط البيان</small></div>
          <div><b>${R.honest}%</b><small>الصدق مع النفس</small></div>
          <div><b>${mmss(R.duration)}</b><small>المدة</small></div>
        </div>
        ${after != null ? `<p class="note ok">🎯 مؤشر جاهزيتك: <b>${fmt(after)}/20</b>${delta != null && Math.abs(delta) >= 0.05 ? ` (${delta > 0 ? '▲ +' : '▼ '}${fmt(delta)})` : ''}</p>` : ''}
        ${q.ch ? `<p class="note">⚔️ أنت ${R.score20}/20 — ${esc(q.ch.name)} ${q.ch.score}/20. ${R.score20 > q.ch.score ? 'فزتَ بالتحدي!' : (R.score20 === q.ch.score ? 'تعادل!' : 'الجولة له… راجع الحلول وأعد الكرّة.')}</p>` : ''}
        ${['sim', 'unit'].includes(q.mode) && !q.ch ? `<p class="note">${q.ranked ? '✅ سُجّلت المحاولة في ترتيب شعبتك (المحاولة الأولى فقط).' : q.tooFast ? '⏱ إجابات بسرعة التخمين: لم تدخل الترتيب.' : (S.profile ? 'ℹ️ تدريب حر: المحاولة الأولى وحدها تُحتسب.' : 'ℹ️ أنشئ ملفاً لتدخل الترتيب.')}</p>` : ''}
      </section>
      ${showLvl ? `<section class="panel"><h2>📋 خطة مراجعتك الشخصية</h2><p class="muted">التشخيص هنا، والعلاج في كتاب «البيان في رياضيات البكالوريا».</p>${prescription(R)}</section>` : ''}
      <section class="panel"><h2>🧮 مراجعة الأسئلة والحلول المفصّلة</h2><div class="revlist">${review}</div></section>
      ${showLvl ? `<section class="panel"><h2>🧪 تحليل المفاهيم</h2><ul class="skills">${Object.entries(R.skills).map(([id, s]) => `<li class="${LVL[s.lvl].cls}"><span>${esc(skill(id).name)}</span><i title="${LVL[s.lvl].hint}">${LVL[s.lvl].label}</i></li>`).join('')}</ul><p class="legend">${LVL.map(l => `<span><b>${l.label}</b> ${l.hint}</span>`).join('')}</p></section>` : ''}
      <div class="row wrap">
        ${['sim', 'unit'].includes(q.mode) ? '<button class="btn gold" data-act="share">📸 بطاقة نتيجتي</button><button class="btn" data-act="challenge">⚔️ تحدَّ صديقك</button>' : ''}
        <button class="btn" data-act="board">🏅 الترتيب</button>
        <button class="btn ghost" data-act="home">لوحة البكالوريا</button>
      </div>`);
    if (R.score20 >= 18 && q.mode !== 'daily') { sfx.win(); confetti(); }
  }

  /* ---------------- الترتيب ---------------- */
  let bq = 'sim', btab = 'ind', bst = null, bseq = 0;
  async function board() {
    const my = ++bseq; bst = bst || streamOf();
    const quizzes = ['sim', ...unitsFor(bst)];
    if (!quizzes.includes(bq)) bq = 'sim';
    go(`<section class="panel"><h2>🏅 قائمة الأوائل</h2>
      ${online ? '' : '<p class="note">الوضع المحلي: نتائج هذا الجهاز فقط.</p>'}
      <div class="tabs">${Object.entries(B.streams).map(([k, s]) => `<button class="${k === bst ? 'on' : ''}" data-act="bst" data-s="${k}">${esc(s.name)}</button>`).join('')}</div>
      <div class="tabs alt"><select id="bqSel" aria-label="الاختبار">${quizzes.map(z => `<option value="${z}" ${z === bq ? 'selected' : ''}>${esc(quizTitle(z))}</option>`).join('')}</select>
        <button class="${btab === 'ind' ? 'on' : ''}" data-act="btab" data-t="ind">الأفراد</button><button class="${btab === 'wil' ? 'on' : ''}" data-act="btab" data-t="wil">دوري الولايات</button></div>
      <div id="blist"><div class="skeleton"></div><div class="skeleton" style="margin-top:6px"></div></div>
      <div class="row"><button class="btn ghost" data-act="home">لوحة البكالوريا</button></div></section>`);
    $('#bqSel').addEventListener('change', e => { bq = e.target.value; board(); });
    let html;
    try {
      if (btab === 'ind') {
        const rows = await backend.top(bq, bst) || [];
        html = rows.length ? `<ol class="lb">${rows.map((r, i) => `<li><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="nm">${esc(r.name)}${r.verified ? ' <i class="vf" title="نسخة موثّقة">✓</i>' : ''}<small>${esc(r.wilaya)}</small></span><span class="pt"><b>${r.points}</b><small>${r.score20}/20 • ${mmss(r.duration_s)}</small></span></li>`).join('')}</ol>` : '<p class="muted">لا نتائج بعد. كن الأول في شعبتك!</p>';
      } else {
        const rows = await backend.wilayas(bq, bst) || [];
        html = rows.length ? `<ol class="lb">${rows.map((r, i) => `<li><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="nm">${esc(r.wilaya)}<small>${r.n} مشارك</small></span><span class="pt"><b>${r.rating}</b><small>المعدل ${r.avg_points}</small></span></li>`).join('')}</ol><p class="muted small">تصنيف مُرجَّح: ولاية بمشارك واحد لا تتصدّر.</p>` : '<p class="muted">لا مشاركات بعد.</p>';
      }
    } catch { html = '<p class="err">تعذّر تحميل الترتيب. تحقّق من الاتصال.</p>'; }
    const el = $('#blist'); if (el && my === bseq) el.innerHTML = html;
  }

  /* ---------------- مفتاح البيان والعيادة ---------------- */
  let keyRun = null;
  function keyGate() {
    if (S.verified) return clinic();
    const wait = Math.ceil((S.keyLock - Date.now()) / 1000);
    if (wait > 0) return go(`<section class="panel"><h2>🔑 مفتاح البيان</h2><p class="err">إجابة خاطئة. أعد المحاولة بعد ${wait} ثانية — وافتح الكتاب هذه المرة 😉</p><div class="row"><button class="btn ghost" data-act="home">رجوع</button></div></section>`);
    const keys = B.book.keys || [];
    if (!keyRun) keyRun = { qs: shuffle(keys, rng(newSeed())).slice(0, 3), i: 0 };
    const k = keyRun.qs[keyRun.i];
    const names = shuffle([k.a, ...shuffle(keys.filter(x => x.a !== k.a), rng(newSeed())).slice(0, 3).map(x => x.a)], rng(newSeed()));
    go(`<section class="panel"><h2>🔑 مفتاح البيان <small>(${keyRun.i + 1}/3)</small></h2>
      <p class="muted">أثبت أن كتاب البكالوريا بين يديك: 3 أسئلة لا يجيب عنها إلا من يفتح الصفحة.</p>
      <h3 class="qtext">افتح الكتاب على الصفحة <b>${k.page}</b>. صفحة الاستراحة هذه تحكي قصة:</h3>
      <div class="opts">${names.map(n => `<button class="opt" data-act="keyAns" data-v="${esc(n)}"><span class="ot">${esc(n)}</span></button>`).join('')}</div>
      <div class="row"><button class="btn ghost" data-act="home">لاحقاً</button></div></section>`);
  }
  function keyAns(v) {
    const k = keyRun.qs[keyRun.i];
    if (v !== k.a) { sfx.bad(); keyRun = null; S.keyLock = Date.now() + 30000; save(); return keyGate(); }
    sfx.ok(); if (++keyRun.i < 3) return keyGate();
    keyRun = null; S.verified = true; save(); sfx.win();
    go(`<section class="panel center"><h2>✅ نسخة موثّقة</h2><p>فُتحت لك <b>عيادة الأخطاء</b>، وتظهر الشارة <i class="vf">✓</i> بجانب اسمك في الترتيب.</p><div class="row wrap"><button class="btn gold" data-act="clinic">إلى العيادة</button><button class="btn ghost" data-act="home">لوحة البكالوريا</button></div></section>`);
  }
  function clinic() {
    if (!S.verified) return keyGate();
    const ids = Object.keys(S.notebook), by = {};
    ids.forEach(id => { const q = B.bank.find(x => x.id === id); if (q) by[q.skill] = (by[q.skill] || 0) + 1; });
    go(`<section class="panel"><h2>🩺 عيادة الأخطاء</h2>
      ${ids.length ? `<p class="muted">كل سؤال أخطأت فيه يبقى هنا حتى تجيب عنه <b>صحيحاً وبثقة</b>.</p>
        <ul class="skills">${Object.entries(by).map(([id, n]) => `<li class="gap"><span>${esc(skill(id).name)} — <b>${pg(skill(id).page)}</b></span><i>${n} سؤال</i></li>`).join('')}</ul>
        <div class="row"><button class="btn gold" data-act="start" data-quiz="clinic">ابدأ جلسة العلاج</button><button class="btn ghost" data-act="home">رجوع</button></div>`
        : '<p class="rxok">عيادتك فارغة 🎉</p><div class="row"><button class="btn ghost" data-act="home">رجوع</button></div>'}</section>`);
  }

  /* ---------------- المشاركة ---------------- */
  async function shareCard() {
    const { R, quiz, rk, st } = lastResult, Wd = 1080, H = 1350;
    const c = document.createElement('canvas'); c.width = Wd; c.height = H; const x = c.getContext('2d');
    try { await document.fonts.load('700 80px Amiri'); } catch { /* */ }
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B2545'); g.addColorStop(1, '#13315C'); x.fillStyle = g; x.fillRect(0, 0, Wd, H);
    x.strokeStyle = 'rgba(233,169,59,.10)'; x.lineWidth = 2;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) { x.save(); x.translate(60 + i * 120, 60 + j * 124); x.strokeRect(-26, -26, 52, 52); x.rotate(Math.PI / 4); x.strokeRect(-26, -26, 52, 52); x.restore(); }
    x.strokeStyle = 'rgba(233,169,59,.7)'; x.lineWidth = 4; x.strokeRect(36, 36, Wd - 72, H - 72);
    x.textAlign = 'center'; x.direction = 'rtl';
    const F = (w, s) => `${w} ${s}px Amiri, "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif`;
    x.fillStyle = '#E9A93B'; x.font = F(700, 44); x.fillText(`البيان — بكالوريا ${B.streams[st].name}`, Wd / 2, 150);
    x.fillStyle = '#fff'; x.font = F(700, 56); x.fillText(quizTitle(quiz), Wd / 2, 250);
    x.beginPath(); x.arc(Wd / 2, 520, 190, 0, Math.PI * 2); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 26; x.stroke();
    x.beginPath(); x.arc(Wd / 2, 520, 190, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (R.score20 / 20)); x.strokeStyle = '#E9A93B'; x.lineCap = 'round'; x.stroke();
    x.direction = 'ltr'; x.fillStyle = '#fff'; x.font = '700 150px "Segoe UI", system-ui, sans-serif'; x.fillText(String(R.score20), Wd / 2, 550);
    x.font = '600 48px "Segoe UI", system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('/ 20', Wd / 2, 620);
    x.direction = 'rtl'; x.fillStyle = '#E9A93B'; x.font = F(700, 76); x.fillText(rk.title, Wd / 2, 860);
    x.fillStyle = '#fff'; x.font = F(700, 52); x.fillText(S.profile ? `${S.profile.name} — ولاية ${S.profile.wilaya}` : 'ضيف', Wd / 2, 960);
    const rd = readiness(st).score; x.fillStyle = 'rgba(255,255,255,.85)'; x.font = F(400, 40);
    x.fillText(rd != null ? `مؤشر الجاهزية للبكالوريا: ${fmt(rd)}/20` : `نقاط البيان: ${R.points}`, Wd / 2, 1040);
    x.fillStyle = '#2bb3a3'; x.font = F(700, 44); x.fillText('هل تستطيع تجاوزي؟', Wd / 2, 1160);
    x.fillStyle = 'rgba(255,255,255,.6)'; x.font = F(400, 32); x.fillText('البيان في رياضيات البكالوريا — الأستاذ رامي حمدوش', Wd / 2, 1240);
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], 'bayan-bac.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'نتيجتي في البيان' }); return; } catch { /* */ } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bayan-bac.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('حُفظت الصورة 📲');
  }
  async function challengeLink() {
    const { R, quiz, seed, st } = lastResult;
    const url = `${location.origin}${location.pathname}#c=${quiz}.${st}.${seed}.${R.score20}.${encodeURIComponent(S.profile ? S.profile.name : 'صديقك')}`;
    const text = `حصلتُ على ${R.score20}/20 في «${quizTitle(quiz)}» (بكالوريا ${B.streams[st].name}). الأسئلة نفسها بانتظارك:`;
    if (navigator.share) { try { await navigator.share({ title: 'تحدّي البيان', text, url }); return; } catch { /* */ } }
    try { await navigator.clipboard.writeText(`${text} ${url}`); toast('نُسخ رابط التحدي ✔'); } catch { toast(url); }
  }
  const readChallenge = () => {
    const m = location.hash.match(/^#c=(sim|u\d{1,2})\.(se|m|tm)\.(\d+)\.(\d+(?:\.\d+)?)\.(.*)$/);
    if (!m) return null;
    let name = 'صديقك'; try { name = decodeURIComponent(m[5]).slice(0, 20) || name; } catch { /* */ }
    return { quiz: m[1], stream: m[2], seed: Number(m[3]) >>> 0, score: Math.min(20, Number(m[4])), name };
  };
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
    const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cols = ['#E9A93B', '#0E7C86', '#D9622B', '#2A9D8F', '#ffffff'];
    const ps = Array.from({ length: 120 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, s: 5 + Math.random() * 6, r: Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now();
    (function loop(t) { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += 0.1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (t - t0 < 3200) requestAnimationFrame(loop); else c.remove(); })(t0);
  }

  /* =====================================================================
     الأحداث
     ===================================================================== */
  const afterProfile = after => { if (!after) return home(); const [q, ch] = after.split('|'); launch(q, { ch: ch === '1', skipProfile: true }); };
  const ACT = {
    home, board, clinic, key: keyGate, streams: () => chooseStream(),
    profile: () => profile(''),
    setStream: el => { S.stream = el.dataset.s; save(); sfx.tap(); if (el.dataset.after) afterProfile(el.dataset.after); else if (!S.profile && !S.guest) profile(''); else home(); },
    start: el => launch(el.dataset.quiz),
    daily: () => launch('daily'),
    acceptCh: () => { S.stream = S.stream || challenge.stream; launch(challenge.quiz, { ch: true }); },
    toggleStudied: el => { const u = el.dataset.u, st = streamOf(), s = statusOf(u, st); S.studied[u] = s === 'upcoming'; save(); home(); },
    saveProfile: el => {
      const name = $('#pName').value.trim().replace(/\s+/g, ' ').slice(0, 20), wilaya = $('#pWil').value;
      if (name.length < 2 || !wilaya) { $('#pErr').hidden = false; return; }
      S.profile = window.BayanAvatars ? BayanAvatars.withAvatar({ name, wilaya }, BayanAvatars.read()) : { name, wilaya }; S.guest = false; S.stream = $('#pSt').value || S.stream; save(); B.sharedProfile.set(S.profile); afterProfile(el.dataset.after);
    },
    guest: el => { if (el.dataset.after) { S.guest = true; save(); } afterProfile(el.dataset.after); },
    resetProgress: () => { if (!confirm('تصفير تقدّمك (التمكّن، العيادة، أفضل العلامات)؟ يشمل أجهزتك المرتبطة، ولا يمس الترتيب الوطني.')) return; Object.assign(S, { mastery: {}, notebook: {}, best: {}, history: [], studied: {}, daily: {} }); save(); window.BayanID && BayanID.reset(KEY); home(); },
    answer: el => answer(Number(el.dataset.k)),
    hes: el => { if (!Q || Q.locked) return; Q.hes = !Q.hes; el.setAttribute('aria-pressed', String(Q.hes)); el.classList.toggle('on', Q.hes); sfx.tap(); },
    next, share: shareCard, challenge: challengeLink,
    quit: () => { if (confirm('إنهاء الاختبار؟ لن تُحتسب هذه المحاولة.')) { Q = null; home(); } },
    bst: el => { bst = el.dataset.s; board(); },
    btab: el => { btab = el.dataset.t; board(); },
    keyAns: el => keyAns(el.dataset.v),
    mute: () => { S.mute = !S.mute; save(); chrome(); if (!S.mute) sfx.ok(); },
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const f = ACT[el.dataset.act]; if (f) f(el); });
  document.addEventListener('keydown', e => { if (!Q || Q.locked) return; const k = { '1': 0, '2': 1, '3': 2, '4': 3 }[e.key]; if (k != null) answer(k); });

  /* ---------------- الإقلاع ---------------- */
  challenge = readChallenge();
  const deep = location.hash.match(/^#q=(sim|daily|u\d{1,2})(?:\.(se|m|tm))?$/);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  backend.flush();
  B.refresh().then(changed => { if (changed && !Q && view.querySelector('.bac-hero')) home(); });
  if (deep) {
    history.replaceState(null, '', location.pathname);
    if (deep[2] && !S.stream) { S.stream = deep[2]; save(); }
    if (!S.stream) chooseStream(`${deep[1]}|0`); else launch(deep[1]);
  } else home();
})();
