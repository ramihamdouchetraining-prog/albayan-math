/* =====================================================================
   منصة البيان — «الباك الأبيض الوطني» (موعد مباشر لكل الجزائر)
   القاعة • التسجيل • غرفة الانتظار • الامتحان • التسليم • النتائج والترتيب
   • دوري الثانويات والولايات • تقرير الثانوية للأستاذ • الشهادة • التدريب
   الوقت يُفرض من ساعة الخادم (supabase/004_live_events.sql).
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN, P = window.BayanPaper;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const view = $('#view'), esc = B.esc, tex = B.tex, online = B.online;
  const pg = (n, l) => (window.BayanBook ? BayanBook.link(n, l) : (l || 'ص ' + n));
  const LETTERS = ['أ', 'ب', 'ج', 'د'];
  const SITE = location.origin + location.pathname.replace(/[^/]*$/, '');

  /* ---------------- الحالة المحلية ---------------- */
  const KEY = 'bayan.live.v1';
  let S; try { S = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { S = {}; }
  S = Object.assign({ device: '', me: null, reg: {}, runs: {}, prac: {} }, S);
  const bac = (() => { try { return JSON.parse(localStorage.getItem('bayan.bac.v1') || '{}'); } catch { return {}; } })();
  if (!S.device) S.device = bac.device || ((window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'd' + Date.now() + Math.random().toString(16).slice(2));
  if (!S.me) { const p = B.sharedProfile.get() || {}; S.me = { name: p.name || '', wilaya: p.wilaya || '', school: '', stream: bac.stream || '' }; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* */ } };
  save();

  /* ---------------- الوقت (ساعة الخادم) ---------------- */
  let skew = 0;
  const now = () => Date.now() + skew;
  const sync = t => { const x = Date.parse(t); if (!isNaN(x)) skew = x - Date.now(); };
  const TZ = 'Africa/Algiers';
  const fDate = t => new Date(t).toLocaleDateString('ar-DZ', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });
  const fTime = t => new Date(t).toLocaleTimeString('ar-DZ', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
  const two = n => String(n).padStart(2, '0');
  const mmss = s => `${two(Math.floor(s / 60))}:${two(Math.floor(s % 60))}`;
  const fmt = x => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '');
  const stOf = ev => (now() < Date.parse(ev.starts_at) ? 'soon' : now() < Date.parse(ev.ends_at) ? 'live' : 'ended');

  /* ---------------- الخادم ---------------- */
  const ERR = {
    BAYAN_EVENT_NOT_FOUND: 'هذا الموعد غير موجود أو لم يُعلن بعد.', BAYAN_EVENT_CLOSED: 'أُغلق هذا الموعد.', BAYAN_NOT_JOINED: 'لم تدخل الامتحان من هذا الجهاز.',
    BAYAN_BAD_STREAM: 'اختر شعبتك.', BAYAN_NOT_YET: 'الورقة تُنشر بعد إغلاق الموعد.', BAYAN_BAD_ANSWERS: 'ورقة غير صالحة.',
  };
  const msg = e => { const m = String((e && e.message) || e); const k = Object.keys(ERR).find(x => m.includes(x)); if (k) return ERR[k]; if (/Could not find the function|schema cache|404/.test(m)) return 'الميزة قيد التفعيل: لم يُعلَن أي موعد بعد.'; if (/Failed to fetch|NetworkError|network/i.test(m)) return 'تعذّر الاتصال. تحقّق من الإنترنت.'; if (/check constraint|violates/i.test(m)) return 'تحقّق من البيانات: الاسم (2–20 حرفاً) والثانوية (3–60 حرفاً).'; return m; };
  let mockReady = null;
  const mock = () => mockReady || (mockReady = new Promise((res, rej) => {
    if (window.BayanLiveMock) return res(window.BayanLiveMock);
    const s = document.createElement('script'); s.src = 'js/live-mock.js'; s.onload = () => res(window.BayanLiveMock); s.onerror = rej; document.head.appendChild(s);
  }));
  const api = async (fn, body = {}) => {
    const r = online ? await B.rest('/rest/v1/rpc/' + fn, { method: 'POST', body }) : await (await mock()).call(fn, body);
    if (r && r.now) sync(r.now);
    return r;
  };

  /* ---------------- مساعدات العرض ---------------- */
  const unit = u => B.book.units[u] || { short: u, name: u, icon: '📘' };
  const skill = k => B.book.skills[k] || { name: k, page: '—' };
  const streamName = s => (B.streams[s] || { name: s || '—' }).name;
  const toast = m => { let t = $('#toast'); if (!t) { t = document.createElement('p'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 4500); };
  const go = html => { leaveExam(); view.innerHTML = html; window.scrollTo(0, 0); tickAll(); };
  const loading = t => go(`<div class="lv-load"><div class="skeleton"></div><div class="skeleton"></div><p class="muted center">${esc(t || 'لحظة…')}</p></div>`);
  const errBox = (e, back = true) => go(`<section class="panel center"><h2>تعذّر التحميل</h2><p class="err">${esc(msg(e))}</p><div class="row wrap" style="justify-content:center"><button class="btn gold" data-act="reload">↻ أعد المحاولة</button>${back ? '<a class="btn ghost" href="#">القاعة</a>' : ''}</div></section>`);

  /* عدّاد تنازلي حيّ: <span data-cd="ISO" data-then="reload|autosubmit"> */
  const cdParts = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 }; };
  const cdBig = (iso, then = 'reload', label = '') => `<div class="cd" data-cd="${esc(iso)}" data-then="${then}" data-big="1" role="timer" aria-label="${esc(label)}"></div>`;
  const cdInline = (iso, then = '') => `<b class="cdi" data-cd="${esc(iso)}" data-then="${then}"></b>`;
  function tickAll() {
    $$('[data-cd]').forEach(el => {
      const ms = Date.parse(el.dataset.cd) - now(), p = cdParts(ms);
      if (el.dataset.big) el.innerHTML = `${p.d ? `<span><b>${p.d}</b><small>يوم</small></span>` : ''}<span><b>${two(p.h)}</b><small>ساعة</small></span><span><b>${two(p.m)}</b><small>دقيقة</small></span><span><b>${two(p.s)}</b><small>ثانية</small></span>`;
      else el.textContent = p.d ? `${p.d} يوم ${two(p.h)}:${two(p.m)}:${two(p.s)}` : (p.h ? `${two(p.h)}:${two(p.m)}:${two(p.s)}` : mmss(ms / 1000));
      el.classList.toggle('hot', ms < 300000 && ms > 0);
      if (ms <= 0 && el.dataset.then && !el.dataset.fired) { el.dataset.fired = '1'; const t = el.dataset.then; setTimeout(() => (t === 'autosubmit' ? submitPaper(true) : route()), t === 'reload' ? 1200 : 0); }
    });
    if (X && !X.practice) { const left = Date.parse(X.ends) - now(); if (left < 300000 && !X.warned) { X.warned = true; toast('⏳ بقيت 5 دقائق: راجع إجاباتك ثم سلّم الورقة.'); } }
  }
  setInterval(tickAll, 1000);

  /* ---------------- التقويم والمشاركة ---------------- */
  const icsDate = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const evUrl = ev => `${SITE}live.html#e=${ev.id}`;
  const gcal = ev => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.title + ' — منصة البيان')}&dates=${icsDate(ev.starts_at)}/${icsDate(ev.ends_at)}&details=${encodeURIComponent('امتحان رياضيات وطني مجاني لتلاميذ البكالوريا. ادخل من هنا: ' + evUrl(ev))}`;
  function ics(ev) {
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bayan//Live//AR', 'BEGIN:VEVENT', `UID:${ev.id}@albayan`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(ev.starts_at)}`, `DTEND:${icsDate(ev.ends_at)}`,
      `SUMMARY:${ev.title} — منصة البيان`, `URL:${evUrl(ev)}`, `DESCRIPTION:امتحان رياضيات وطني مجاني. ادخل من: ${evUrl(ev)}`,
      'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:الباك الأبيض يبدأ بعد 30 دقيقة', 'END:VALARM', 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:الباك الأبيض غداً', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = `bayan-${ev.id}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  async function share(text, url) {
    if (navigator.share) { try { await navigator.share({ title: 'منصة البيان', text, url }); return; } catch { /* أُلغي */ } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('نُسخ النص والرابط ✔ الصقه في مجموعتك'); } catch { toast(url); }
  }
  const inviteText = ev => `📣 «${ev.title}» ${fDate(ev.starts_at)} على ${fTime(ev.starts_at)}: امتحان رياضيات وطني مجاني لتلاميذ البكالوريا، في نفس اللحظة لكل الجزائر.${S.me.school ? `\n🏫 ${S.me.school} تحتاجنا في دوري الثانويات: كل مشارك يرفع ترتيبها 💪` : ''}`;

  /* =====================================================================
     القاعة
     ===================================================================== */
  let EV = [];
  const loadList = async () => { const r = await api('event_list', { p_level: '3as' }); EV = (r && r.events) || []; return EV; };
  const findEv = async id => (EV.find(e => e.id === id) || (await loadList()).find(e => e.id === id));
  const unitChips = ev => {
    const u = ev.units || {}, keys = Object.keys(B.streams).filter(s => (u[s] || []).length);
    if (!keys.length) return '';
    const same = keys.every(s => JSON.stringify(u[s]) === JSON.stringify(u[keys[0]]));
    const row = list => list.map(x => `<i class="tag">${esc(unit(x).short)}</i>`).join('');
    return `<div class="lv-units">${same ? `<span>الوحدات المعنية:</span> ${row(u[keys[0]])}` : keys.map(s => `<p><span>${esc(streamName(s))}:</span> ${row(u[s])}</p>`).join('')}</div>`;
  };
  function evCard(ev, big) {
    const st = stOf(ev), reg = S.reg[ev.id], run = S.runs[ev.id], sent = run && run.submitted;
    const when = `${fDate(ev.starts_at)} • ${fTime(ev.starts_at)} ← ${fTime(ev.ends_at)} <small>(بتوقيت الجزائر)</small>`;
    const stats = `<div class="lv-stats"><div><b>${ev.registered || 0}</b><small>${st === 'soon' ? 'مسجّلاً' : 'مشاركاً'}</small></div><div><b>${ev.schools || 0}</b><small>ثانوية</small></div><div><b>${ev.wilayas || 0}</b><small>ولاية</small></div><div><b>${ev.n_questions}</b><small>سؤالاً • ${ev.duration_min} د</small></div></div>`;
    let cta = '';
    if (st === 'soon') cta = reg ? `<a class="btn gold" href="#e=${esc(ev.id)}">✓ أنت مسجّل — غرفة الانتظار</a><button class="btn" data-act="invite" data-id="${esc(ev.id)}">📣 ادعُ زملاءك</button>`
      : `<a class="btn gold big" href="#e=${esc(ev.id)}">سجّلني في الموعد</a><button class="btn" data-act="invite" data-id="${esc(ev.id)}">📣 شارك الموعد</button>`;
    else if (st === 'live') cta = sent ? `<a class="btn gold" href="#e=${esc(ev.id)}">✓ ورقتك سُلّمت — انتظر النتائج</a>` : `<a class="btn gold big pulse" href="#e=${esc(ev.id)}">ادخل الامتحان الآن</a>`;
    else cta = `<a class="btn gold" href="#e=${esc(ev.id)}">🏆 النتائج والترتيب</a><a class="btn" href="#train=${esc(ev.id)}">✍️ حلّ الموضوع للتدريب</a>`;
    return `<article class="lv-ev ${st} ${big ? 'big' : ''}">
      <p class="lv-state">${st === 'soon' ? '📅 الموعد القادم' : st === 'live' ? '<i class="live-dot"></i> مباشر الآن' : '✓ انتهى'}</p>
      <h2>${esc(ev.title)}</h2>
      <p class="lv-when">${when}</p>
      ${big && st === 'soon' ? cdBig(ev.starts_at, 'reload', 'الوقت المتبقي على البداية') : ''}
      ${big && st === 'live' ? `<p class="lv-closes">يُغلق للجميع بعد ${cdInline(ev.ends_at, 'reload')}</p>` : ''}
      ${ev.note ? `<p class="lv-note">${esc(ev.note)}</p>` : ''}
      ${big ? unitChips(ev) : ''}
      ${stats}
      <div class="row wrap">${cta}</div>
      ${big && st === 'soon' ? `<p class="lv-cal">ذكّرني: <a href="${gcal(ev)}" target="_blank" rel="noopener">📅 تقويم Google</a> • <button class="linkbtn" data-act="ics" data-id="${esc(ev.id)}">📆 ملف تقويم (iPhone/الحاسوب)</button></p>` : ''}
    </article>`;
  }
  async function lobby() {
    loading('نبحث عن الموعد القادم…');
    try { await loadList(); } catch (e) { EV = []; if (!/Could not find|schema cache|404/.test(String(e.message))) return errBox(e, false); }
    const live = EV.filter(e => stOf(e) === 'live'), soon = EV.filter(e => stOf(e) === 'soon'), ended = EV.filter(e => stOf(e) === 'ended').reverse();
    const main = live[0] || soon[0];
    go(`
      <section class="hero lv-hero">
        <p class="kicker">موعد وطني شهري • مجاني • لكل الشعب</p>
        <h1>الباك الأبيض الوطني</h1>
        <p class="lead">امتحان رياضيات واحد، في نفس اللحظة، لكل تلاميذ البكالوريا في الجزائر. ترتيبك وطنياً وفي ولايتك وثانويتك، شهادة مشاركة، وخطة مراجعة بصفحات كتاب «البيان».</p>
      </section>
      ${main ? evCard(main, true) : `<article class="lv-ev big none"><h2>الموعد القادم يُعلن قريباً</h2><p class="muted">تابع صفحة المنصة، وتدرّب الآن في محاكي البكالوريا حسب شعبتك.</p><div class="row wrap"><a class="btn gold" href="bac.html#q=sim">🎓 محاكي البكالوريا</a></div></article>`}
      ${[...live.slice(1), ...soon.slice(main === soon[0] ? 1 : 0)].map(e => evCard(e)).join('')}
      <h2 class="sec">كيف يجري الموعد؟</h2>
      <ol class="lv-how">
        <li><b>سجّل مسبقاً</b><span>اسمك المستعار، ولايتك، ثانويتك وشعبتك. لا هاتف ولا بريد.</span></li>
        <li><b>ادخل في الموعد</b><span>الورقة تُفتح للجميع في اللحظة نفسها، وتُغلق للجميع في اللحظة نفسها.</span></li>
        <li><b>سلّم ورقتك</b><span>يمكنك التنقل بين الأسئلة وتغيير إجاباتك حتى التسليم.</span></li>
        <li><b>النتائج فور الإغلاق</b><span>علامتك، ترتيبك الوطني والولائي وفي ثانويتك، الحلول المفصّلة وشهادتك.</span></li>
      </ol>
      <section class="panel lv-league-ex">
        <h2>🏫 دوري الثانويات</h2>
        <p>نقاط ثانويتك = <b>مجموع علامات أفضل 30 مشاركاً منها</b>. كل زميل تُحضره يرفع ثانويتك، والعلامات الجيدة تصنع الفارق. أساتذة الرياضيات يحصلون بعد كل موعد على <b>تقرير مجهول الهوية لثانويتهم</b>: الأسئلة التي تعثّر فيها التلاميذ والفخاخ التي وقعوا فيها، مقارنةً بالمعدل الوطني.</p>
      </section>
      ${ended.length ? `<h2 class="sec">المواعيد السابقة</h2><div class="lv-past">${ended.map(e => `<div class="urow"><span class="uico">🏁</span><span class="ubody"><b>${esc(e.title)}</b><span class="umeta"><i class="tag">${esc(fDate(e.starts_at))}</i><i class="tag ok">${e.finished} مشارك • ${e.schools} ثانوية</i></span></span><span class="uacts"><a class="btn sm teal" href="#e=${esc(e.id)}">النتائج</a><a class="sm-link" href="#train=${esc(e.id)}">حلّ الموضوع</a></span></div>`).join('')}</div>` : ''}
      ${online ? '' : '<p class="note">🧪 الوضع المحلي: موعد تجريبي على هذا الجهاز فقط. جرّب <a href="?demo=soon">قبل البداية</a> • <a href="?demo=live">أثناء الامتحان</a> • <a href="?demo=ended">بعد الإغلاق</a>.</p>'}
      <p class="foot">المنصة تُشخِّص، وكتاب «البيان في رياضيات البكالوريا» يُعالِج. © الأستاذ رامي حمدوش</p>`);
  }

  /* =====================================================================
     الموعد: توجيه حسب الوقت
     ===================================================================== */
  async function openEvent(id) {
    loading();
    let ev; try { ev = await findEv(id); } catch (e) { return errBox(e); }
    if (!ev) return go(`<section class="panel center"><h2>الموعد غير موجود</h2><p class="muted">ربما تغيّر الرابط أو لم يُعلن الموعد بعد.</p><a class="btn gold" href="#">القاعة</a></section>`);
    const st = stOf(ev), run = S.runs[ev.id];
    if (st === 'ended') return results(ev);
    if (run && run.submitted) return afterSubmit(ev);
    if (run && run.pending) return retrySubmit(ev);
    if (st === 'live' && run && run.items) return exam(ev);
    if (S.reg[ev.id]) return st === 'live' ? join(ev) : waiting(ev);
    return regForm(ev);
  }

  /* ---------------- التسجيل ---------------- */
  let schoolsReq = 0;
  async function loadSchools(w) {
    const dl = $('#schoolList'); if (!dl || !w) return; const my = ++schoolsReq;
    try { const rows = await api('event_schools', { p_wilaya: w }); if (my === schoolsReq) dl.innerHTML = (rows || []).map(r => `<option value="${esc(r.school)}">${r.n} مشارك</option>`).join(''); } catch { /* اقتراحات اختيارية */ }
  }
  function regForm(ev, edit) {
    const m = S.me, st = stOf(ev);
    go(`<section class="panel lv-reg">
      <p class="kicker">${st === 'live' ? '<i class="live-dot"></i> الامتحان جارٍ الآن' : '📅 ' + esc(fDate(ev.starts_at)) + ' • ' + esc(fTime(ev.starts_at))}</p>
      <h2>${edit ? 'تعديل تسجيلي' : 'التسجيل في'} «${esc(ev.title)}»</h2>
      <p class="muted">اسم مستعار أو اسمك الأول فقط. ثانويتك تجمع نقاطك مع زملائك في دوري الثانويات.</p>
      <form id="rf">
        <label>الاسم الظاهر في الترتيب<input id="rName" maxlength="20" autocomplete="off" value="${esc(m.name)}" placeholder="مثال: سارة.ب" required></label>
        <label>الولاية<select id="rWil" required><option value="">— اختر ولايتك —</option>${B.wilayas.map((w, i) => `<option value="${esc(w)}" ${w === m.wilaya ? 'selected' : ''}>${two(i + 1)} — ${esc(w)}</option>`).join('')}</select></label>
        <label>الثانوية <small class="muted">(اكتب الاسم الذي يعرفه الجميع، واختره من القائمة إن ظهر)</small><input id="rSchool" list="schoolList" maxlength="60" autocomplete="off" value="${esc(m.school)}" placeholder="مثال: ثانوية الإدريسي" required><datalist id="schoolList"></datalist></label>
        <fieldset class="lv-streams"><legend>الشعبة</legend>${Object.entries(B.streams).map(([k, s]) => `<label class="lv-st" style="--sc:${s.color}"><input type="radio" name="rSt" value="${k}" ${k === m.stream ? 'checked' : ''} required><span>${esc(s.name)}</span></label>`).join('')}</fieldset>
        <p class="err" id="rErr" hidden></p>
        <div class="row wrap"><button class="btn gold" type="submit">${st === 'live' ? 'ادخل الامتحان ←' : (edit ? 'حفظ' : 'سجّلني')}</button><a class="btn ghost" href="#">رجوع</a></div>
      </form>
      <p class="small muted">بالتسجيل تقبل ظهور اسمك المستعار وثانويتك وولايتك في قوائم الترتيب. يمكنك المشاركة مرة واحدة من هذا الجهاز.</p>
    </section>`);
    loadSchools(m.wilaya);
    $('#rWil').addEventListener('change', e => loadSchools(e.target.value));
    $('#rf').addEventListener('submit', async e => {
      e.preventDefault();
      const name = $('#rName').value.trim().replace(/\s+/g, ' '), wilaya = $('#rWil').value, school = $('#rSchool').value.trim().replace(/\s+/g, ' '), stream = ($('input[name=rSt]:checked') || {}).value;
      const bad = name.length < 2 ? 'اكتب اسماً من حرفين على الأقل.' : !wilaya ? 'اختر ولايتك.' : school.length < 3 ? 'اكتب اسم ثانويتك.' : !stream ? 'اختر شعبتك.' : '';
      if (bad) { $('#rErr').textContent = bad; $('#rErr').hidden = false; return; }
      S.me = { name, wilaya, school, stream }; save(); B.sharedProfile.set({ name, wilaya });
      const btn = $('#rf .btn.gold'); btn.disabled = true;
      try {
        const r = await api('event_join', { p_event: ev.id, p_device: S.device, p_name: name, p_wilaya: wilaya, p_school: school, p_stream: stream });
        S.reg[ev.id] = { at: Date.now() }; save();
        await afterJoin(ev, r);
      } catch (err) { btn.disabled = false; $('#rErr').textContent = msg(err); $('#rErr').hidden = false; }
    });
  }

  /* ---------------- غرفة الانتظار ---------------- */
  function waiting(ev) {
    const m = S.me;
    B.refresh();
    go(`<section class="hero lv-wait">
        <p class="kicker">✓ أنت مسجّل</p>
        <h1>${esc(ev.title)}</h1>
        <p class="lead">${esc(fDate(ev.starts_at))} • من ${esc(fTime(ev.starts_at))} إلى ${esc(fTime(ev.ends_at))} (بتوقيت الجزائر)</p>
        ${cdBig(ev.starts_at, 'reload', 'الوقت المتبقي على البداية')}
        <p class="small">ابقَ على هذه الصفحة: الورقة تُفتح تلقائياً عند البداية.</p>
      </section>
      <section class="panel lv-me">
        <div><span class="muted small">بطاقتك</span><b>${esc(m.name)}</b><span>${esc(m.school)} • ${esc(m.wilaya)} • ${esc(streamName(m.stream))}</span></div>
        <button class="btn sm ghost" data-act="editReg" data-id="${esc(ev.id)}">✎ تعديل</button>
      </section>
      <section class="panel lv-invite">
        <h2>🏫 ${esc(m.school)} تحتاجك</h2>
        <p>نقاط الثانوية = مجموع علامات أفضل 30 مشاركاً منها. أرسل الموعد لقسمك ولمجموعة ثانويتك.</p>
        <div class="row wrap"><button class="btn gold" data-act="invite" data-id="${esc(ev.id)}">📣 ادعُ زملائي</button><a class="btn" href="${gcal(ev)}" target="_blank" rel="noopener">📅 تقويم Google</a><button class="btn" data-act="ics" data-id="${esc(ev.id)}">📆 ملف تقويم</button></div>
      </section>
      <section class="panel"><h2>قبل الموعد</h2><ul class="lv-tips">
        <li>جهّز ورقة مسودة وقلماً، وكتاب «البيان» للمراجعة بعد الامتحان (لا أثناءه 😉).</li>
        <li>ادخل قبل البداية ببضع دقائق: <b>الموعد يُغلق للجميع عند ${esc(fTime(ev.ends_at))}</b> مهما كان وقت دخولك.</li>
        <li>${ev.n_questions} سؤالاً في ${ev.duration_min} دقيقة. يمكنك التنقل بين الأسئلة وتغيير إجاباتك حتى التسليم.</li>
        <li>إن انقطع الاتصال لا تقلق: إجاباتك محفوظة على جهازك، وتُرسل عند عودة الشبكة قبل الإغلاق.</li>
      </ul>${unitChips(ev)}</section>`);
  }

  /* ---------------- الدخول وبناء الورقة ---------------- */
  async function join(ev) {
    loading('نفتح ورقتك…');
    const m = S.me;
    try { const r = await api('event_join', { p_event: ev.id, p_device: S.device, p_name: m.name, p_wilaya: m.wilaya, p_school: m.school, p_stream: m.stream }); await afterJoin(ev, r); }
    catch (e) { errBox(e); }
  }
  async function afterJoin(ev, r) {
    Object.assign(ev, { starts_at: r.starts_at, ends_at: r.ends_at });
    if (r.stream) S.me.stream = r.stream;
    if (r.finished) { S.runs[ev.id] = Object.assign(S.runs[ev.id] || {}, { submitted: { at: null } }); save(); return afterSubmit(ev); }
    if (r.seed == null) return waiting(ev);
    loading('نجهّز ورقتك…');
    if (online) await B.refresh();
    let run = S.runs[ev.id];
    if (!run || !run.items || run.seed !== r.seed || run.stream !== r.stream) {
      const items = P.build(B, { seed: r.seed, units: (r.units || {})[r.stream] || [], n: r.n, stream: r.stream, device: S.device });
      if (!items.length) return go('<section class="panel center"><h2>تعذّر بناء الورقة</h2><p class="muted">لا توجد أسئلة لوحدات شعبتك في هذا الموعد. أبلغ الأستاذ.</p></section>');
      run = S.runs[ev.id] = { seed: r.seed, stream: r.stream, items, ans: {}, flags: {}, cur: 0, ends: r.ends_at, opened: Date.now() };
    }
    run.ends = r.ends_at; save();
    exam(ev);
  }

  /* =====================================================================
     الامتحان (موعد حيّ أو تدريب)
     ===================================================================== */
  let X = null;   // { ev, run, practice, ends }
  const leaveExam = () => { if (X) { X = null; window.removeEventListener('beforeunload', guard); } };
  const guard = e => { e.preventDefault(); e.returnValue = ''; };
  function exam(ev, practice) {
    const run = practice ? S.prac[ev.id] : S.runs[ev.id];
    go('');
    X = { ev, run, practice, ends: practice ? new Date(run.opened + ev.duration_min * 60000).toISOString() : run.ends };
    window.addEventListener('beforeunload', guard);
    view.innerHTML = `
      <section class="xbar">
        <div class="xt"><b>${esc(ev.title)}</b><small>${practice ? 'تدريب — خارج الترتيب' : esc(S.me.name + ' • ' + streamName(run.stream))}</small></div>
        <span class="clock" title="الوقت المتبقي">⏳ ${cdInline(X.ends, 'autosubmit')}</span>
        <button class="btn gold sm" data-act="submit">سلّم الورقة</button>
      </section>
      <div class="xprog"><span id="xprog"></span></div>
      <section class="qcard xq" id="xq"></section>
      <nav class="xpal" id="xpal" aria-label="الأسئلة"></nav>
      <p class="small muted center">مفاتيح: 1–4 للاختيار • ← → للتنقل • إجاباتك تُحفظ تلقائياً على جهازك</p>`;
    renderX(); tickAll();
  }
  function renderX() {
    if (!X) return;
    const { run } = X, it = run.items[run.cur], n = run.items.length, picked = run.ans[it.id];
    const u = unit(P.unitOfSkill(it.skill)), answered = run.items.filter(x => run.ans[x.id] != null).length;
    $('#xq').innerHTML = `
      <p class="chip">السؤال ${run.cur + 1} من ${n} • ${esc(u.icon || '')} ${esc(u.short)} <i class="tag d${it.d}">${['', 'سهل', 'متوسط', 'متقدّم'][it.d]}</i>
        <button class="xflag ${run.flags[it.id] ? 'on' : ''}" data-act="flag" aria-pressed="${!!run.flags[it.id]}">⚑ ${run.flags[it.id] ? 'مُعلَّم للمراجعة' : 'علّمه للمراجعة'}</button></p>
      <h2 class="qtext">${tex(it.q)}</h2>
      <div class="opts">${it.opts.map((o, j) => `<button class="opt ${picked === o.k ? 'picked' : ''}" data-act="pick" data-k="${o.k}" aria-pressed="${picked === o.k}"><span class="lt">${LETTERS[j]}</span><span class="ot">${tex(o.t)}</span></button>`).join('')}</div>
      <div class="row xnav"><button class="btn" data-act="xgo" data-d="-1" ${run.cur ? '' : 'disabled'}>→ السابق</button>${picked != null ? '<button class="linkbtn" data-act="unpick">مسح الإجابة</button>' : ''}<button class="btn ${run.cur < n - 1 ? 'teal' : 'gold'}" data-act="${run.cur < n - 1 ? 'xgo' : 'submit'}" data-d="1">${run.cur < n - 1 ? 'التالي ←' : 'سلّم الورقة ✓'}</button></div>`;
    $('#xpal').innerHTML = run.items.map((x, i) => `<button class="${run.ans[x.id] != null ? 'done' : ''} ${run.flags[x.id] ? 'flag' : ''} ${i === run.cur ? 'cur' : ''}" data-act="xjump" data-i="${i}" aria-label="السؤال ${i + 1}">${i + 1}</button>`).join('');
    $('#xprog').style.width = `${100 * answered / n}%`;
  }
  const persist = () => save();
  function pick(k) { if (!X) return; const it = X.run.items[X.run.cur]; X.run.ans[it.id] = k; persist(); renderX(); if (X.run.cur < X.run.items.length - 1) setTimeout(() => { if (X && X.run.ans[it.id] === k && X.run.items[X.run.cur].id === it.id) { X.run.cur++; persist(); renderX(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, 380); }

  async function submitPaper(auto) {
    if (!X || X.sending) return;
    const { ev, run, practice } = X, n = run.items.length, left = n - run.items.filter(x => run.ans[x.id] != null).length;
    if (!auto && !confirm(left ? `بقي ${left} سؤالاً دون إجابة.\nتسليم الورقة نهائياً؟` : 'تسليم الورقة نهائياً؟ لا يمكن تعديل الإجابات بعد التسليم.')) return;
    const answers = run.items.map(it => ({ q: it.id, s: it.skill, d: it.d, k: run.ans[it.id] == null ? -1 : run.ans[it.id] }));
    if (practice) { run.done = { at: Date.now(), ...P.grade(answers) }; save(); leaveExam(); return practiceResult(ev); }
    X.sending = true; run.pending = answers; save();
    if (auto) toast('⏰ انتهى الوقت: نُسلّم ورقتك…');
    leaveExam();
    return sendPaper(ev);
  }
  async function sendPaper(ev) {
    const run = S.runs[ev.id];
    loading('نُسلّم ورقتك…');
    try {
      const r = await api('event_submit', { p_event: ev.id, p_device: S.device, p_answers: run.pending });
      run.submitted = { at: Date.now(), score20: r.score20 }; delete run.pending; save();
      afterSubmit(ev);
    } catch (e) {
      if (/BAYAN_EVENT_CLOSED/.test(e.message)) { run.late = true; delete run.pending; save(); return results(ev); }
      retrySubmit(ev, e);
    }
  }
  function retrySubmit(ev, e) {
    go(`<section class="panel center lv-retry"><h2>📡 لم تصل ورقتك بعد</h2>
      <p>${esc(e ? msg(e) : 'إجاباتك محفوظة على جهازك.')}</p>
      <p class="muted">أعد المحاولة عند عودة الاتصال، قبل ${esc(fTime(ev.ends_at))} + 3 دقائق.</p>
      <button class="btn gold big" data-act="resend" data-id="${esc(ev.id)}">↻ أرسل ورقتي</button></section>`);
  }
  window.addEventListener('online', () => { Object.keys(S.runs).forEach(id => { if (S.runs[id].pending) findEv(id).then(ev => ev && sendPaper(ev)).catch(() => {}); }); });

  /* ---------------- بعد التسليم: انتظار الإغلاق ---------------- */
  let poll = null;
  function afterSubmit(ev) {
    if (stOf(ev) === 'ended') return results(ev);
    const run = S.runs[ev.id] || {};
    go(`<section class="hero lv-sent">
        <p class="kicker">✅ سُلّمت ورقتك${run.submitted && run.submitted.at ? ' عند ' + esc(fTime(run.submitted.at)) : ''}</p>
        <h1>النتائج تُعلن للجميع عند ${esc(fTime(ev.ends_at))}</h1>
        ${cdBig(ev.ends_at, 'reload', 'الوقت المتبقي على النتائج')}
        <p class="lead">علامتك وترتيبك الوطني والولائي وفي ثانويتك، والحلول المفصّلة، وشهادتك… كلها لحظة الإغلاق.</p>
        <div class="lv-stats on-dark" id="liveStats"></div>
      </section>
      <section class="panel lv-invite"><h2>ما زال الموعد مفتوحاً</h2><p>زملاؤك يستطيعون الدخول حتى ${esc(fTime(ev.ends_at))}. كل مشارك من <b>${esc(S.me.school)}</b> يرفع ترتيبها.</p>
        <button class="btn gold" data-act="invite" data-id="${esc(ev.id)}">📣 ادعُ زملائي الآن</button></section>`);
    const upd = async () => { try { await loadList(); const e = EV.find(x => x.id === ev.id); const el = $('#liveStats'); if (e && el) el.innerHTML = `<div><b>${e.joined}</b><small>دخلوا الامتحان</small></div><div><b>${e.finished}</b><small>سلّموا أوراقهم</small></div><div><b>${e.schools}</b><small>ثانوية</small></div><div><b>${e.wilayas}</b><small>ولاية</small></div>`; } catch { /* */ } };
    upd(); clearInterval(poll); poll = setInterval(() => { if (!$('#liveStats')) return clearInterval(poll); upd(); }, 20000);
  }

  /* =====================================================================
     النتائج والترتيب
     ===================================================================== */
  const bankById = id => B.bank.find(q => q.id === id);
  let RT = { tab: 'me', st: null, wil: '', rw: '', rs: '' };
  async function results(ev, tab) {
    loading('نجمع النتائج…');
    if (online) await B.refresh();
    let me;
    try { me = await api('event_me', { p_event: ev.id, p_device: S.device }); } catch (e) { return errBox(e); }
    const en = me.entry, R = me.ranks, mine = en && en.finished_at && !en.hidden;
    RT = { tab: tab || (mine ? 'me' : 'board'), st: (en && en.stream) || S.me.stream || 'se', wil: '', rw: (en && en.wilaya) || S.me.wilaya || '', rs: (en && en.school) || S.me.school || '' };
    const run = S.runs[ev.id];
    const head = mine ? `
      <section class="result lv-res">
        <p class="kicker">${esc(ev.title)} • ${esc(streamName(en.stream))}</p>
        <div class="ring" style="--p:${en.score20 / 20}"><b>${fmt(en.score20)}</b><small>/20</small></div>
        <p class="rank">${!R ? '' : R.nat <= 3 ? `${['🥇', '🥈', '🥉'][R.nat - 1]} ${['الأول', 'الثاني', 'الثالث'][R.nat - 1]} وطنياً في شعبة ${esc(streamName(en.stream))}` : R.nat_n >= 10 ? `ضمن أفضل <b>${fmt(Math.max(R.top_pct, 0.1))}%</b> من مشاركي شعبتك` : `الرتبة <b>${R.nat}</b> من ${R.nat_n} في شعبتك`}</p>
        ${R ? `<div class="lv-ranks">
          <div><small>الترتيب الوطني</small><b>${R.nat}</b><i>من ${R.nat_n}</i></div>
          <div><small>في ولاية ${esc(en.wilaya)}</small><b>${R.wil}</b><i>من ${R.wil_n}</i></div>
          <div><small>في ${esc(en.school)}</small><b>${R.sch}</b><i>من ${R.sch_n}</i></div></div>` : ''}
        <div class="stats"><div><b>${en.correct}/${en.n}</b><small>إجابات صحيحة</small></div><div><b>${R ? fmt(R.avg) : '—'}</b><small>المعدل الوطني للشعبة</small></div><div><b>${mmss(en.duration_s || 0)}</b><small>مدة الإنجاز</small></div><div><b>${R ? R.nat_n : '—'}</b><small>مشاركاً في شعبتك</small></div></div>
        <div class="row wrap" style="justify-content:center"><button class="btn gold" data-act="cert" data-id="${esc(ev.id)}">🎖 شهادة المشاركة</button><button class="btn" data-act="shareRes" data-id="${esc(ev.id)}">📣 شارك نتيجتي</button></div>
      </section>` : `
      <section class="hero lv-res-none"><p class="kicker">✓ انتهى الموعد</p><h1>${esc(ev.title)}</h1>
        <p class="lead">${en && en.joined_at && !en.finished_at ? 'دخلتَ الامتحان لكن ورقتك لم تُسلَّم قبل الإغلاق.' : run && run.late ? 'وصلت ورقتك بعد الإغلاق فلم تُحتسب.' : 'لم تشارك في هذا الموعد من هذا الجهاز.'} يمكنك حلّ الموضوع نفسه للتدريب، وتصفّح الترتيب.</p>
        <div class="row wrap"><a class="btn gold" href="#train=${esc(ev.id)}">✍️ حلّ الموضوع للتدريب</a><a class="btn" href="#">القاعة</a></div></section>`;
    const tabs = [...(mine ? [['me', '🧮 ورقتي والحلول'], ['plan', '📋 خطة المراجعة']] : []), ['board', '🏅 الأوائل'], ['schools', '🏫 دوري الثانويات'], ['wilayas', '🗺 دوري الولايات'], ['report', '👩‍🏫 تقرير ثانوية']];
    go(`${head}<div class="tabs lv-tabs" role="tablist">${tabs.map(([k, t]) => `<button class="${k === RT.tab ? 'on' : ''}" data-act="rtab" data-t="${k}">${t}</button>`).join('')}</div><div id="rbody"></div>
      <div class="row wrap"><a class="btn ghost" href="#">القاعة</a><a class="btn ghost" href="bac.html">فضاء البكالوريا</a></div>`);
    view.dataset.ev = ev.id; RES = { ev, en, R };
    renderTab();
    if (mine && en.score20 >= 16 && !sessionStorage.getItem('lv.cf.' + ev.id)) { sessionStorage.setItem('lv.cf.' + ev.id, '1'); confetti(); }
  }
  let RES = null, rseq = 0;
  async function renderTab() {
    const { ev, en } = RES, el = $('#rbody'), my = ++rseq; if (!el) return;
    $$('.lv-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === RT.tab));
    const busy = () => { el.innerHTML = '<div class="panel"><div class="skeleton"></div><div class="skeleton" style="margin-top:6px"></div></div>'; };
    const put = h => { if (my === rseq && $('#rbody')) $('#rbody').innerHTML = h; };
    const wilSel = (id, val, all) => `<select id="${id}" aria-label="الولاية">${all ? `<option value="">كل الولايات</option>` : '<option value="">— الولاية —</option>'}${B.wilayas.map(w => `<option value="${esc(w)}" ${w === val ? 'selected' : ''}>${esc(w)}</option>`).join('')}</select>`;
    try {
      if (RT.tab === 'me') put(`<section class="panel"><h2>ورقتك مع الحلول المفصّلة</h2><div class="revlist">${review(ev, en.answers || [])}</div></section>`);
      else if (RT.tab === 'plan') put(`<section class="panel"><h2>📋 خطة مراجعتك بعد الموعد</h2><p class="muted">مرتّبة من الأكثر إلحاحاً. كل رقم صفحة يفتح الكتاب عليها.</p>${plan(en.answers || [])}</section>`);
      else if (RT.tab === 'board') {
        busy();
        const r = await api('event_board', { p_event: ev.id, p_stream: RT.st, p_wilaya: RT.wil || null, p_limit: 100 });
        put(`<section class="panel"><div class="tabs">${Object.entries(B.streams).map(([k, s]) => `<button class="${k === RT.st ? 'on' : ''}" data-act="rst" data-s="${k}">${esc(s.name)}</button>`).join('')}</div>
          <div class="lv-filter">${wilSel('fWil', RT.wil, true)}</div>
          ${(r.rows || []).length ? `<ol class="lb">${r.rows.map((x, i) => `<li class="${en && x.name === en.name && x.school === en.school ? 'me' : ''}"><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="nm">${esc(x.name)}<small>${esc(x.school)} • ${esc(x.wilaya)}</small></span><span class="pt"><b dir="ltr">${fmt(x.score20)}<small>/20</small></b><small>⏱ ${mmss(x.duration_s)}</small></span></li>`).join('')}</ol>` : '<p class="muted">لا مشاركات في هذا الاختيار.</p>'}
          <p class="small muted">الترتيب: العلامة ثم مدة الإنجاز الأقصر.</p></section>`);
        $('#fWil').addEventListener('change', e => { RT.wil = e.target.value; renderTab(); });
      } else if (RT.tab === 'schools' || RT.tab === 'wilayas') {
        busy();
        const kind = RT.tab === 'schools' ? 'school' : 'wilaya';
        const r = await api('event_league', { p_event: ev.id, p_kind: kind, p_wilaya: kind === 'school' ? (RT.wil || null) : null });
        const rows = r.rows || [], mineRow = x => (kind === 'school' ? en && x.school === en.school && x.wilaya === en.wilaya : en && x.wilaya === en.wilaya);
        const myPos = rows.findIndex(mineRow);
        put(`<section class="panel"><h2>${kind === 'school' ? '🏫 دوري الثانويات' : '🗺 دوري الولايات'}</h2>
          <p class="muted small">النقاط = مجموع علامات أفضل ${r.cap} مشاركاً${kind === 'school' ? ' من الثانوية (كل الشعب)' : ' من الولاية'}.</p>
          ${kind === 'school' ? `<div class="lv-filter">${wilSel('fWil', RT.wil, true)}</div>` : ''}
          ${myPos >= 0 ? `<p class="note ok">${kind === 'school' ? `ثانويتك <b>${esc(en.school)}</b>` : `ولايتك <b>${esc(en.wilaya)}</b>`} في المرتبة <b>${myPos + 1}</b> من ${rows.length}.</p>` : ''}
          ${rows.length ? `<ol class="lb">${rows.slice(0, 150).map((x, i) => `<li class="${mineRow(x) ? 'me' : ''}"><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="nm">${esc(kind === 'school' ? x.school : x.wilaya)}<small>${kind === 'school' ? esc(x.wilaya) + ' • ' : ''}${x.n} مشارك • المعدل ${fmt(x.avg)}</small></span><span class="pt"><b>${fmt(x.pts)}</b><small>نقطة</small></span></li>`).join('')}</ol>` : '<p class="muted">لا مشاركات بعد.</p>'}</section>`);
        const f = $('#fWil'); if (f) f.addEventListener('change', e => { RT.wil = e.target.value; renderTab(); });
      } else if (RT.tab === 'report') {
        put(`<section class="panel lv-report"><h2>👩‍🏫 تقرير ثانوية</h2>
          <p class="muted">لأساتذة الرياضيات: نتائج تلاميذ الثانوية في هذا الموعد، والأسئلة التي تعثّروا فيها والفخاخ التي وقعوا فيها مقارنةً بالمعدل الوطني. بلا أي معلومات شخصية غير الاسم المستعار.</p>
          <form id="repF" class="lv-repf">${wilSel('repW', RT.rw, false)}<input id="repS" list="schoolList" placeholder="اسم الثانوية" value="${esc(RT.rs)}" maxlength="60"><datalist id="schoolList"></datalist><button class="btn gold" type="submit">اعرض التقرير</button></form>
          <div id="repOut"></div></section>`);
        loadSchools(RT.rw);
        $('#repW').addEventListener('change', e => { RT.rw = e.target.value; loadSchools(RT.rw); });
        $('#repF').addEventListener('submit', e => { e.preventDefault(); RT.rw = $('#repW').value; RT.rs = $('#repS').value.trim(); report(ev); });
        if (RT.rw && RT.rs) report(ev);
      }
    } catch (e) { put(`<p class="err">${esc(msg(e))}</p>`); }
  }

  /* ورقة التلميذ مع الحلول (من الإجابات المحفوظة في الخادم: k = رقم الخيار الأصلي) */
  function review(ev, answers) {
    return answers.map((a, i) => {
      const q = bankById(a.q); if (!q) return '';
      const opt = k => (k === 0 ? q.o[0] : (q.o[k] || [''])[0]), trap = a.k > 0 ? (q.o[a.k] || [])[1] : null, sk = skill(q.skill);
      return `<details class="rev ${a.k === 0 ? 'ok' : 'no'}"><summary><span>${a.k === 0 ? '✔' : a.k === -1 ? '○' : '✘'}</span> ${i + 1}. ${tex(q.q)}</summary>
        <div><p>${a.k === -1 ? 'لم تُجب.' : `إجابتك: ${tex(opt(a.k))}`}${a.k === 0 ? '' : ` — الصحيح: ${tex(q.o[0])}`}</p>
        ${trap ? `<p class="trap">🔬 ${tex(trap)}</p>` : ''}${q.ex ? `<div class="exbox">${tex(q.ex)}</div>` : ''}
        <p class="small muted">📖 ${pg(sk.page)} — ${esc(sk.name)}</p></div></details>`;
    }).join('');
  }
  function plan(answers) {
    const by = {};
    answers.forEach(a => { const o = by[a.s] = by[a.s] || { n: 0, bad: 0 }; o.n++; if (a.k !== 0) o.bad++; });
    const list = Object.entries(by).filter(([, o]) => o.bad).sort((a, b) => b[1].bad / b[1].n - a[1].bad / a[1].n);
    if (!list.length) return `<p class="rxok">ورقة كاملة 👏 — انتقل إلى المواضيع التجريبية الشاملة (تبدأ ${pg(B.book.examsPage)}).</p>`;
    return `<ol class="rx">${list.map(([id, o]) => { const sk = skill(id), u = unit(P.unitOfSkill(id)); return `<li class="${o.bad === o.n ? 'gap' : 'fragile'}"><b>${o.bad === o.n ? '🔴' : '🟡'} ${esc(sk.name)} <small>(${o.n - o.bad}/${o.n})</small></b>
      <span>📖 راجع الدرس <b>${pg(sk.page)}</b> ثم أمثلته المحلولة.</span>${u.bank ? `<span>✍️ تمارين «${esc(u.short)}» في بنك التمارين <b>${pg(u.bank)}</b>${u.qcm ? `، ثم «اختبر فهمك» <b>${pg(u.qcm)}</b>` : ''}.</span>` : ''}</li>`; }).join('')}</ol>`;
  }

  /* ---------------- تقرير الثانوية ---------------- */
  async function report(ev) {
    const out = $('#repOut'); if (!out) return;
    if (!RT.rw || RT.rs.length < 3) { out.innerHTML = '<p class="err">اختر الولاية واكتب اسم الثانوية.</p>'; return; }
    out.innerHTML = '<div class="skeleton"></div>';
    let r; try { r = await api('event_report', { p_event: ev.id, p_wilaya: RT.rw, p_school: RT.rs }); } catch (e) { out.innerHTML = `<p class="err">${esc(msg(e))}</p>`; return; }
    const st = r.students || [], qs = r.questions || [];
    if (!st.length) { out.innerHTML = '<p class="muted">لا مشاركين من هذه الثانوية بهذا الاسم. جرّب الاسم كما يظهر في القائمة المقترحة.</p>'; return; }
    const avg = st.reduce((a, x) => a + +x.score20, 0) / st.length;
    const sk = {}; qs.forEach(q => { const o = sk[q.s] = sk[q.s] || { n: 0, ok: 0, nat: 0, w: 0 }; o.n += q.n; o.ok += q.p[0]; if (q.nat != null) { o.nat += q.nat * q.n; o.w += q.n; } });
    const rows = qs.map(q => ({ ...q, rate: q.p[0] / q.n, b: bankById(q.q) })).filter(q => q.b).sort((a, b) => a.rate - b.rate);
    const pct = x => Math.round(100 * x) + '%';
    out.innerHTML = `
      <div class="lv-rephead"><div><b>${st.length}</b><small>مشاركاً</small></div><div><b>${fmt(avg)}</b><small>معدل الثانوية /20</small></div><div><b>${fmt(Math.max(...st.map(x => +x.score20)))}</b><small>أعلى علامة</small></div><div><b>${st.filter(x => x.score20 >= 10).length}</b><small>فوق المعدل</small></div></div>
      <h3>المهارات (الثانوية مقابل الوطني)</h3>
      <ul class="lv-skills">${Object.entries(sk).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([id, o]) => { const me = o.ok / o.n, nat = o.w ? o.nat / o.w : null; return `<li><span>${esc(skill(id).name)} <small>${pg(skill(id).page)}</small></span><i class="lv-bar ${nat == null ? '' : 'has-n'}" style="--v:${me};--n:${nat == null ? 0 : nat}" title="الخط الداكن = المعدل الوطني"><span></span></i><b class="${nat != null && me < nat - 0.1 ? 'bad' : ''}">${pct(me)}${nat != null ? ` <small>/ ${pct(nat)}</small>` : ''}</b></li>`; }).join('')}</ul>
      <h3>الأسئلة الأصعب على تلاميذ الثانوية</h3>
      <ol class="lv-qrep">${rows.slice(0, 12).map(q => { const wrong = [1, 2, 3].map(k => ({ k, c: q.p[k] })).sort((a, b) => b.c - a.c)[0], tr = wrong.c ? q.b.o[wrong.k] : null; return `<li>
        <div class="qq">${tex(q.b.q)}</div>
        <p><b class="${q.nat != null && q.rate < q.nat - 0.1 ? 'bad' : ''}">${pct(q.rate)} أجابوا صحيحاً</b>${q.nat != null ? ` <span class="muted">(وطنياً ${pct(q.nat)})</span>` : ''} • ${q.p[4] ? `${q.p[4]} بلا إجابة • ` : ''}📖 ${pg(skill(q.s).page)}</p>
        ${tr ? `<p class="trap">🔬 أكثر خيار خاطئ (${wrong.c} تلميذ): ${tex(tr[0])}${tr[1] ? ` — ${tex(tr[1])}` : ''}</p>` : ''}</li>`; }).join('')}</ol>
      <h3>التلاميذ</h3>
      <div class="lv-table"><div class="h"><span>#</span><span>الاسم</span><span>الشعبة</span><span>العلامة</span><span>المدة</span></div>${st.map((x, i) => `<div><span>${i + 1}</span><b>${esc(x.name)}</b><span>${esc(streamName(x.stream))}</span><span>${fmt(x.score20)}</span><span>${mmss(x.duration_s || 0)}</span></div>`).join('')}</div>
      <div class="row wrap"><button class="btn" data-act="print">🖨 اطبع التقرير</button></div>`;
  }

  /* =====================================================================
     التدريب على موضوع سابق
     ===================================================================== */
  async function train(id) {
    loading('نجهّز الموضوع…');
    let ev; try { ev = await findEv(id); } catch (e) { return errBox(e); }
    if (!ev) return lobby();
    if (stOf(ev) !== 'ended') return openEvent(id);
    let p; try { p = await api('event_paper', { p_event: id }); } catch (e) { return errBox(e); }
    if (online) await B.refresh();
    const prev = S.prac[id];
    if (prev && prev.items && !prev.done && Date.now() < prev.opened + ev.duration_min * 60000) return exam(ev, true);
    const st = (B.streams[S.me.stream] ? S.me.stream : 'se');
    go(`<section class="panel center lv-train"><p class="kicker">تدريب • خارج الترتيب</p><h2>${esc(ev.title)}</h2>
      <p>${ev.n_questions} سؤالاً في ${ev.duration_min} دقيقة، الأسئلة نفسها التي امتُحن فيها تلاميذ شعبتك.</p>
      <div class="tabs" style="justify-content:center">${Object.entries(B.streams).filter(([k]) => ((p.units || {})[k] || []).length).map(([k, s]) => `<button class="${k === st ? 'on' : ''}" data-act="trSt" data-s="${k}">${esc(s.name)}</button>`).join('')}</div>
      <div class="row wrap" style="justify-content:center"><button class="btn gold big" data-act="trGo" data-id="${esc(id)}">ابدأ</button><a class="btn ghost" href="#e=${esc(id)}">النتائج</a></div></section>`);
    TR = { ev, p, st };
  }
  let TR = null;
  function trainGo() {
    const { ev, p, st } = TR;
    const items = P.build(B, { seed: p.seed, units: (p.units || {})[st] || [], n: p.n, stream: st, device: S.device });
    if (!items.length) return toast('لا أسئلة لهذه الشعبة.');
    S.prac[ev.id] = { stream: st, items, ans: {}, flags: {}, cur: 0, opened: Date.now() }; save();
    exam(ev, true);
  }
  function practiceResult(ev) {
    const run = S.prac[ev.id], g = run.done, answers = run.items.map(it => ({ q: it.id, s: it.skill, d: it.d, k: run.ans[it.id] == null ? -1 : run.ans[it.id] }));
    go(`<section class="result"><p class="kicker">تدريب: ${esc(ev.title)} • ${esc(streamName(run.stream))}</p>
        <div class="ring" style="--p:${g.score20 / 20}"><b>${fmt(g.score20)}</b><small>/20</small></div>
        <p class="muted">${g.correct}/${g.n} إجابات صحيحة — خارج الترتيب.</p>
        <div class="row wrap" style="justify-content:center"><a class="btn gold" href="#e=${esc(ev.id)}">قارن بالترتيب الوطني</a><a class="btn" href="#">القاعة</a></div></section>
      <section class="panel"><h2>📋 خطة المراجعة</h2>${plan(answers)}</section>
      <section class="panel"><h2>🧮 الحلول المفصّلة</h2><div class="revlist">${review(ev, answers)}</div></section>`);
  }

  /* =====================================================================
     الشهادة والمشاركة
     ===================================================================== */
  async function certificate() {
    const { ev, en, R } = RES, Wd = 1080, H = 1350;
    const c = document.createElement('canvas'); c.width = Wd; c.height = H; const x = c.getContext('2d');
    try { await document.fonts.load('700 80px Amiri'); } catch { /* */ }
    const g = x.createLinearGradient(0, 0, Wd, H); g.addColorStop(0, '#0E2F57'); g.addColorStop(1, '#071a33'); x.fillStyle = g; x.fillRect(0, 0, Wd, H);
    const rg = x.createRadialGradient(Wd, 0, 0, Wd, 0, 900); rg.addColorStop(0, 'rgba(233,169,59,.28)'); rg.addColorStop(1, 'rgba(233,169,59,0)'); x.fillStyle = rg; x.fillRect(0, 0, Wd, H);
    x.strokeStyle = 'rgba(233,169,59,.08)'; x.lineWidth = 2;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) { x.save(); x.translate(60 + i * 120, 60 + j * 124); x.strokeRect(-24, -24, 48, 48); x.rotate(Math.PI / 4); x.strokeRect(-24, -24, 48, 48); x.restore(); }
    x.strokeStyle = '#E9A93B'; x.lineWidth = 5; x.strokeRect(34, 34, Wd - 68, H - 68); x.lineWidth = 1.5; x.strokeRect(50, 50, Wd - 100, H - 100);
    x.textAlign = 'center'; x.direction = 'rtl';
    const F = (w, s) => `${w} ${s}px Amiri, "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif`;
    x.fillStyle = '#E9A93B'; x.font = F(700, 40); x.fillText('منصة البيان', Wd / 2, 140);
    x.fillStyle = '#fff'; x.font = F(700, 84); x.fillText('شهادة مشاركة', Wd / 2, 250);
    x.fillStyle = 'rgba(255,255,255,.85)'; x.font = F(400, 38); x.fillText(`${ev.title} — ${fDate(ev.starts_at)}`, Wd / 2, 320);
    x.fillStyle = 'rgba(255,255,255,.7)'; x.font = F(400, 34); x.fillText('يُشهد أنّ', Wd / 2, 410);
    x.fillStyle = '#F4C66A'; x.font = F(700, 96); x.fillText(en.name, Wd / 2, 520);
    x.fillStyle = '#fff'; x.font = F(700, 40); x.fillText(`${en.school} — ولاية ${en.wilaya}`, Wd / 2, 590);
    x.fillStyle = 'rgba(255,255,255,.8)'; x.font = F(400, 34); x.fillText(`شعبة ${streamName(en.stream)} • شارك في امتحان الرياضيات الوطني وتحصّل على`, Wd / 2, 650);
    x.beginPath(); x.arc(Wd / 2, 830, 135, 0, Math.PI * 2); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 22; x.stroke();
    x.beginPath(); x.arc(Wd / 2, 830, 135, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (en.score20 / 20)); x.strokeStyle = '#E9A93B'; x.lineCap = 'round'; x.stroke();
    x.direction = 'ltr'; x.fillStyle = '#fff'; x.font = '700 110px "Segoe UI", system-ui, sans-serif'; x.fillText(fmt(en.score20), Wd / 2, 860);
    x.font = '600 38px "Segoe UI", system-ui, sans-serif'; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('/ 20', Wd / 2, 915);
    x.direction = 'rtl';
    if (R) {
      const cells = [['الترتيب الوطني', R.nat, R.nat_n], [`في ولاية ${en.wilaya}`, R.wil, R.wil_n], ['في الثانوية', R.sch, R.sch_n]];
      cells.forEach(([t, a, b], i) => { const cx = Wd / 2 + (1 - i) * 300; x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(cx - 135, 1010, 270, 130); x.strokeStyle = 'rgba(233,169,59,.5)'; x.lineWidth = 2; x.strokeRect(cx - 135, 1010, 270, 130);
        x.fillStyle = 'rgba(255,255,255,.75)'; x.font = F(400, 28); x.fillText(t, cx, 1052); x.fillStyle = '#F4C66A'; x.font = F(700, 56); x.fillText(`${a} من ${b}`, cx, 1115); });
    }
    x.fillStyle = 'rgba(255,255,255,.75)'; x.font = F(700, 34); x.fillText('الأستاذ رامي حمدوش', Wd / 2, 1215);
    x.direction = 'ltr'; x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '600 26px "Segoe UI", sans-serif'; x.fillText('albayan-math.vercel.app/live', Wd / 2, 1262);
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], `bayan-${ev.id}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'شهادة مشاركتي — منصة البيان' }); return; } catch { /* */ } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('حُفظت الشهادة 🎖');
  }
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
     الأحداث والتوجيه
     ===================================================================== */
  const evById = id => EV.find(e => e.id === id);
  const ACT = {
    reload: () => route(),
    invite: el => { const ev = evById(el.dataset.id); if (ev) share(inviteText(ev), evUrl(ev)); },
    ics: el => { const ev = evById(el.dataset.id); if (ev) ics(ev); },
    editReg: el => { const ev = evById(el.dataset.id); if (ev) regForm(ev, true); },
    pick: el => pick(Number(el.dataset.k)),
    unpick: () => { if (!X) return; delete X.run.ans[X.run.items[X.run.cur].id]; persist(); renderX(); },
    flag: () => { if (!X) return; const id = X.run.items[X.run.cur].id; X.run.flags[id] = !X.run.flags[id]; persist(); renderX(); },
    xgo: el => { if (!X) return; X.run.cur = Math.max(0, Math.min(X.run.items.length - 1, X.run.cur + Number(el.dataset.d))); persist(); renderX(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    xjump: el => { if (!X) return; X.run.cur = Number(el.dataset.i); persist(); renderX(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    submit: () => submitPaper(false),
    resend: el => findEv(el.dataset.id).then(ev => ev && sendPaper(ev)),
    rtab: el => { RT.tab = el.dataset.t; RT.wil = ''; renderTab(); },
    rst: el => { RT.st = el.dataset.s; renderTab(); },
    cert: () => certificate(),
    shareRes: () => { const { ev, en, R } = RES; share(`🎓 شاركتُ في «${ev.title}» وتحصّلتُ على ${fmt(en.score20)}/20${R ? ` (الرتبة ${R.nat} وطنياً من ${R.nat_n} في شعبة ${streamName(en.stream)})` : ''}.\nالموعد القادم مفتوح للجميع ومجاني 👇`, `${SITE}live.html`); },
    print: () => window.print(),
    trSt: el => { if (TR) { TR.st = el.dataset.s; $$('[data-act=trSt]').forEach(b => b.classList.toggle('on', b === el)); } },
    trGo: () => trainGo(),
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el); } });
  document.addEventListener('keydown', e => {
    if (!X || /input|textarea|select/i.test((e.target || {}).tagName || '')) return;
    const it = X.run.items[X.run.cur], k = { 1: 0, 2: 1, 3: 2, 4: 3 }[e.key];
    if (k != null && it.opts[k]) return pick(it.opts[k].k);
    if (e.key === 'ArrowLeft') ACT.xgo({ dataset: { d: 1 } }); else if (e.key === 'ArrowRight') ACT.xgo({ dataset: { d: -1 } });
  });

  function route() {
    clearInterval(poll);
    const h = location.hash;
    let m = h.match(/^#e=([a-z0-9-]{3,40})$/); if (m) return openEvent(m[1]);
    m = h.match(/^#train=([a-z0-9-]{3,40})$/); if (m) return train(m[1]);
    return lobby();
  }
  window.addEventListener('hashchange', () => {
    if (X && !X.practice && !location.hash.startsWith('#e=' + X.ev.id)) { if (!confirm('مغادرة الامتحان؟ إجاباتك محفوظة ويمكنك العودة قبل الإغلاق.')) { history.replaceState(null, '', '#e=' + X.ev.id); return; } }
    route();
  });

  /* ---------------- الإقلاع ---------------- */
  (async () => {
    if (!online) { const d = new URLSearchParams(location.search).get('demo'); const M = await mock(); M.demo(d || ''); if (d) history.replaceState(null, '', location.pathname + location.hash); }
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
    route();
  })();
})();
