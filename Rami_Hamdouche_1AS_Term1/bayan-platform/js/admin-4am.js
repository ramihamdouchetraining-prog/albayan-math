/* =====================================================================
   بوابة الإدارة — فضاء الرابعة متوسط (4AM)
   لوحة القيادة • بنك التحديات (الأنواع الثمانية) • السلاسل وروابط الكتاب
   • رموز QR • الإعدادات • النسخ الاحتياطي
   يعتمد على js/4am/content.js (الدمج والتحقق) و js/4am/play.js (المعاينة كما يراها التلميذ).
   تستدعيه js/admin.js وتمرّر له أدواتها عبر window.BayanAdminCtx.
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN, A = B.am, esc = B.esc, tex = B.tex;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const C = () => window.BayanAdminCtx;
  const two = n => String(n).padStart(2, '0');
  const num = v => { const t = String(v == null ? '' : v).trim().replace(/,/g, '.').replace(/−/g, '-'); return t !== '' && Number.isFinite(Number(t)) ? Number(t) : NaN; };
  const comma = v => (v == null || Number.isNaN(v) ? '' : String(v).replace('.', ','));
  const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* */ } } };
  const TRACK = ['', 'الإنقاذ', 'التمكين', 'النخبة'];
  const KIND = () => B.play.KIND;
  const series = () => B.book.series;
  const sOf = skill => (B.book.skills[skill] || {}).s || String(skill).split('.')[0];
  const skillName = skill => (B.book.skills[skill] || {}).name || skill;
  const sample = (q, seed = 1) => (q.gen ? { ...q, ...q.gen(A.rng(seed)) } : q);
  const byId = id => B.bank.find(q => q.id === id);
  const brokenOf = id => (A.broken || []).find(x => x.id === id);
  const opt = (v, t, sel) => `<option value="${esc(v)}" ${String(v) === String(sel) ? 'selected' : ''}>${esc(t)}</option>`;
  const skillOptions = (sel, only) => series().filter(s => !only || s.id === only).map(s => `<optgroup label="${two(+s.id.slice(1))} — ${esc(s.short)}">${Object.entries(B.book.skills).filter(([, k]) => k.s === s.id).map(([id, k]) => opt(id, k.name, sel)).join('')}</optgroup>`).join('');

  /* =====================================================================
     المعاينة: التحدي كما يراه التلميذ تماماً (ملفات اللعبة نفسها داخل ظل معزول)
     ===================================================================== */
  const shadow = host => {
    if (!host.shadowRoot) {
      const r = host.attachShadow({ mode: 'open' });
      r.innerHTML = '<link rel="stylesheet" href="vendor/katex/katex.min.css"><link rel="stylesheet" href="css/app.css"><link rel="stylesheet" href="css/4am.css"><style>.am{display:block;color:var(--ink);line-height:1.8;overflow-wrap:anywhere}</style><div class="am" dir="rtl"></div>';
    }
    return host.shadowRoot.querySelector('.am');
  };
  const right = q => {
    if (q.k === 'qcm') return tex(q.o[0]);
    if (q.k === 'tf') return q.a ? 'صحيح' : 'خطأ';
    if (q.k === 'num') return `<bdi dir="ltr">${esc(comma(q.a))}</bdi> ${esc(q.unit || '')}`;
    if (q.k === 'order') return q.steps.map(tex).join(' ← ');
    if (q.k === 'match') return q.pairs.map(p => `${tex(p[0])} ⟵ ${tex(p[1])}`).join(' • ');
    if (q.k === 'bins') return q.bins.map((b, i) => `<b>${esc(b)}:</b> ${q.items.filter(x => x[1] === i).map(x => tex(x[0])).join('، ')}`).join(' | ');
    if (q.k === 'spot') return `السطر ${q.bad + 1} — ${tex(q.fix)}`;
    return q.goal.line ? `<bdi dir="ltr">y = ${comma(q.goal.line[0])}x + (${comma(q.goal.line[1])})</bdi>` : `<bdi dir="ltr">(${q.goal.pt.map(comma).join(' ; ')})</bdi>`;
  };
  const play = (host, q, seed) => {
    const w = shadow(host);
    w.innerHTML = `<section class="qcard stage" data-kind="${esc(q.k)}"><p class="chip"><span class="kind">${KIND()[q.k][0]} ${KIND()[q.k][1]}</span><span>${esc(skillName(q.skill))}</span></p><div class="pl"></div></section><div class="out"></div>`;
    B.play.mount(w.querySelector('.pl'), q, { r: A.rng(seed), onDone: res => {
      w.querySelector('.out').innerHTML = `<div class="fb ${res.ok ? 'ok' : 'no'}"><b>${res.ok ? '✔ اللعبة تقبل هذا الجواب' : '✘ اللعبة ترفض هذا الجواب'}</b>${!res.ok && res.trap ? `<p>🔬 <u>الفخ:</u> ${tex(res.trap)}</p>` : ''}<p>✅ الجواب المعتمد: ${right(q)}</p><details class="ex" open><summary>🧮 الشرح</summary><div>${tex(q.ex)}</div></details></div>`;
    } });
  };
  const tryDialog = q => {
    const d = document.createElement('dialog'); d.className = 'xe-dlg am-dlg';
    d.innerHTML = `<div class="pv-bar"><b>جرّب التحدي <code dir="ltr">${esc(q.id)}</code></b><span>${q.gen ? '<button class="sm" data-x="new">🎲 أعداد أخرى</button> ' : ''}<button class="sm" data-x="again">↻ أعد</button> <button class="sm" data-x="close">✕ إغلاق</button></span></div><div class="am-host"></div>`;
    document.body.appendChild(d);
    let seed = 1;
    const draw = () => play($('.am-host', d), sample(q, seed), seed * 31 + 7);
    d.addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (e.target === d || (x && x.dataset.x === 'close')) return d.close(); if (!x) return; if (x.dataset.x === 'new') seed++; draw(); });
    d.addEventListener('close', () => d.remove());
    d.showModal(); draw();
  };

  /* =====================================================================
     1) لوحة القيادة
     ===================================================================== */
  const coverage = () => {
    const out = Object.fromEntries(series().map(s => [s.id, { 1: 0, 2: 0, 3: 0, all: 0, kinds: new Set() }]));
    B.activeBank().forEach(q => { const c = out[sOf(q.skill)]; if (c) { c[q.d]++; c.all++; c.kinds.add(q.k); } });
    return out;
  };
  const alerts = cov => {
    const out = [], set = B.settings, active = B.activeBank();
    series().forEach(s => { if (cov[s.id].all < set.missionSize) out.push(`السلسلة ${two(+s.id.slice(1))} «${s.short}»: ${cov[s.id].all} تحدياً مفعّلاً فقط، أقل من طول المهمة (${set.missionSize}).`); });
    if (active.length < set.bemCount) out.push(`قلعة الشهادة تطلب ${set.bemCount} تحدياً والمفعّل ${active.length} فقط.`);
    if (!active.some(q => q.d <= 2)) out.push('لا يوجد تحدٍّ مفعّل من المسارين 1 و2: «تحدي اليوم» لن يعمل.');
    B.book.games.filter(g => g.enabled === false && A.PRINTED_GAMES.includes(g.id)).forEach(g => out.push(`لعبة «${g.name}» معطّلة، ورمزها مطبوع في الكتاب: من يمسحه يصل إلى قائمة الألعاب.`));
    Object.entries(B.book.skills).forEach(([id, k]) => { if (!active.some(q => q.skill === id)) out.push(`المهارة «${k.name}» بلا أي تحدٍّ مفعّل.`); });
    return out;
  };
  async function dash() {
    const all = B.bank, act = B.activeBank(), cov = coverage(), n = f => all.filter(f).length, warn = alerts(cov), broken = A.broken || [];
    C().frame(`
      <div class="kpis">
        <div class="kpi"><b>${all.length}</b><small>تحدياً في البنك</small></div>
        <div class="kpi"><b>${act.length}</b><small>مفعّلاً</small></div>
        <div class="kpi"><b>${n(q => q.gen)}</b><small>مولَّداً بأعداد متغيرة</small></div>
        <div class="kpi"><b>${n(q => q.custom)}</b><small>أضفته أنت</small></div>
        <div class="kpi"><b>${n(q => q.edited)}</b><small>أصلياً عدّلته</small></div>
        <div class="kpi"><b>${n(q => q.enabled === false)}</b><small>معطّلاً</small></div>
      </div>
      ${broken.length ? `<section class="panel"><h2>⚠ تعديلات معطوبة (${broken.length})</h2><p class="muted">اللعبة تتجاهلها (وتعرض الأصل إن وُجد) حتى تُصلحها.</p>${broken.map(x => `<p class="err"><code dir="ltr">${esc(x.id)}</code> — ${esc(x.errors.join(' • '))} ${C().canEdit() ? `<button class="sm" data-am="edit" data-id="${esc(x.id)}">إصلاح</button>` : ''}</p>`).join('')}</section>` : ''}
      <section class="panel"><h2>تنبيهات المحتوى</h2>${warn.length ? `<ul class="am-warn">${warn.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="note ok">✓ كل سلسلة تكفي، وكل مهارة لها تحدٍّ، والقلعة مكتملة.</p>'}</section>
      <section class="panel"><h2>النشاط</h2><div id="activity"><div class="skeleton"></div></div></section>
      <section class="panel"><h2>التغطية حسب السلسلة والمسار</h2><p class="muted">أقل من 4 تحديات في مسار يظهر بالأحمر. اضغط اسم السلسلة لفتح تحدياتها.</p>
        <table class="stats am-cov"><thead><tr><th>السلسلة</th><th>الإنقاذ</th><th>التمكين</th><th>النخبة</th><th>المجموع</th><th>الأنواع</th></tr></thead><tbody>
        ${series().map(s => { const c = cov[s.id]; return `<tr><td><button class="sm" data-am="series" data-s="${s.id}">${esc(s.icon)} ${two(+s.id.slice(1))} ${esc(s.short)}</button></td>${[1, 2, 3].map(d => `<td class="n ${c[d] < 4 ? 'low' : ''}">${c[d]}</td>`).join('')}<td class="n">${c.all}</td><td class="n">${c.kinds.size}/8</td></tr>`; }).join('')}</tbody></table></section>`);
    const el = $('#activity');
    if (!C().cloud) { el.innerHTML = '<p class="muted">إحصاءات النشاط تظهر بعد ربط قاعدة البيانات.</p>'; return; }
    try {
      const L = '4am';
      const [scores, total, answers, stats] = await Promise.all([
        C().w(`/rest/v1/scores?level=eq.${L}&quiz=eq.bem&select=score20,wilaya,created_at&order=created_at.desc&limit=1000`),
        C().countRows(`/rest/v1/scores?level=eq.${L}&select=id&limit=1`),
        C().countRows(`/rest/v1/answers?level=eq.${L}&select=id&limit=1`),
        C().w('/rest/v1/question_stats?select=question_id,n,ok_rate,hes_rate&n=gte.5&order=ok_rate.asc&limit=2000'),
      ]);
      if (!el.isConnected) return;
      const sc = scores || [], week = Date.now() - 7 * 86400000, wil = {};
      sc.forEach(r => { wil[r.wilaya] = (wil[r.wilaya] || 0) + 1; });
      const top = Object.entries(wil).sort((a, b) => b[1] - a[1]).slice(0, 8), max = Math.max(1, ...top.map(x => x[1]));
      const hard = (stats || []).filter(s => byId(s.question_id)).slice(0, 15);
      el.innerHTML = `<div class="kpis"><div class="kpi"><b>${total}</b><small>محاولة في القلعة</small></div><div class="kpi"><b>${sc.filter(r => Date.parse(r.created_at) > week).length}</b><small>منها في آخر 7 أيام</small></div>
          <div class="kpi"><b>${sc.length ? comma((sc.reduce((a, r) => a + +r.score20, 0) / sc.length).toFixed(2)) : '—'}</b><small>معدل القلعة /20</small></div><div class="kpi"><b>${sc.length ? Math.round(100 * sc.filter(r => +r.score20 >= 10).length / sc.length) + '%' : '—'}</b><small>بلغوا 10/20</small></div><div class="kpi"><b>${answers}</b><small>إجابة محلَّلة</small></div></div>
        ${top.length ? `<h3>أكثر الولايات مشاركة</h3><div class="bars">${top.map(([w, c]) => `<div class="bar"><span>${esc(w)}</span><span class="track"><i style="width:${(c / max) * 100}%"></i></span><em>${c}</em></div>`).join('')}</div>` : ''}
        <h3>التحديات الأصعب (5 إجابات على الأقل)</h3>
        ${hard.length ? `<table class="stats"><thead><tr><th>التحدي</th><th>المهارة</th><th>الإجابات</th><th>النجاح</th><th>بمساعدة أو متسرّع</th></tr></thead><tbody>${hard.map(s => { const q = byId(s.question_id); return `<tr><td><button class="sm" data-am="try" data-id="${esc(q.id)}">▶ ${esc(q.id)}</button></td><td>${esc(skillName(q.skill))}</td><td class="n">${s.n}</td><td class="n">${Math.round(s.ok_rate * 100)}%</td><td class="n">${Math.round(s.hes_rate * 100)}%</td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">لا توجد بيانات كافية بعد.</p>'}`;
    } catch (e) { if (el.isConnected) el.innerHTML = `<p class="err">${esc(C().msg(e))}</p>`; }
  }

  /* =====================================================================
     2) بنك التحديات
     ===================================================================== */
  const F = { s: '', d: '', k: '', st: '', q: '', page: 0 };
  const PER = 20;
  const rows = () => [...B.bank, ...(A.broken || []).filter(x => !x.core).map(x => ({ id: x.id, skill: x.skill, d: +x.data.d || 1, k: x.data.k, q: x.data.q || '', custom: true, unusable: true, enabled: false }))];
  const filtered = () => rows().filter(q => {
    if (F.s && sOf(q.skill) !== F.s) return false;
    if (F.d && q.d !== +F.d) return false;
    if (F.k && q.k !== F.k) return false;
    const st = F.st;
    if ((st === 'on' && q.enabled === false) || (st === 'off' && q.enabled !== false) || (st === 'custom' && !q.custom) || (st === 'edited' && !q.edited) || (st === 'gen' && !q.gen) || (st === 'bad' && !brokenOf(q.id))) return false;
    if (F.q) { const d = sample(q); if (![q.id, skillName(q.skill), ...A.texts(d).map(x => x[1])].join(' ').toLowerCase().includes(F.q.toLowerCase())) return false; }
    return true;
  });
  function bank() {
    const list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER)); F.page = Math.min(F.page, pages - 1);
    const can = C().canEdit();
    const html = list.slice(F.page * PER, F.page * PER + PER).map(q => {
      const d = sample(q), bad = brokenOf(q.id), cls = q.enabled === false ? 'off' : q.custom ? 'custom' : q.edited ? 'edited' : '';
      const kind = KIND()[q.k] || ['❓', q.k];
      return `<article class="qrow ${cls}">
        <div class="qhead"><code>${esc(q.id)}</code><span class="badge">${kind[0]} ${esc(kind[1])}</span><span class="badge d${q.d}">${TRACK[q.d] || q.d}</span><span>${two(+sOf(q.skill).slice(1) || 0)} • ${esc(skillName(q.skill))}</span>
          ${q.gen ? '<span class="badge gen">🎲 مولَّد</span>' : ''}${q.fig ? '<span class="badge gen">📐 شكل</span>' : ''}${q.custom ? '<span class="badge cu">مضاف</span>' : ''}${q.edited ? '<span class="badge ed">معدَّل</span>' : ''}${q.enabled === false && !q.unusable ? '<span class="badge off">معطَّل</span>' : ''}${bad ? '<span class="badge off">⚠ معطوب</span>' : ''}</div>
        <div class="qbody">${tex(d.q)}</div>
        ${q.unusable || !d.ex ? '' : `<div class="qans">✔ ${right(d)}</div>`}
        ${bad ? `<p class="err">${esc(bad.errors.join(' • '))}</p>` : ''}
        <div class="acts">
          ${q.unusable ? '' : `<button data-am="try" data-id="${esc(q.id)}">▶ جرّب</button>`}
          ${can ? `${q.gen ? `<button data-am="genCopy" data-id="${esc(q.id)}">📋 تحويل نسخة إلى تحدٍّ ثابت</button>` : `<button data-am="edit" data-id="${esc(q.id)}">✏️ تعديل</button>${q.unusable ? '' : `<button data-am="dup" data-id="${esc(q.id)}">⧉ نسخ</button>`}`}
          ${q.unusable ? '' : `<button data-am="toggle" data-id="${esc(q.id)}">${q.enabled === false ? '✅ تفعيل' : '⏸ تعطيل'}</button>`}
          ${q.edited || (bad && bad.core) ? `<button data-am="revert" data-id="${esc(q.id)}">↩ استرجاع الأصل</button>` : ''}
          ${q.custom ? `<button class="danger" data-am="del" data-id="${esc(q.id)}">🗑 حذف</button>` : ''}` : ''}
        </div></article>`;
    }).join('');
    C().frame(`${C().readOnly()}
      <div class="toolbar">
        <label class="grow">بحث<input id="amQ" value="${esc(F.q)}" placeholder="نص، صيغة، معرّف، مهارة…"></label>
        <label>السلسلة<select id="amS">${opt('', 'الكل', F.s)}${series().map(s => opt(s.id, `${two(+s.id.slice(1))} ${s.short}`, F.s)).join('')}</select></label>
        <label>المسار<select id="amD">${opt('', 'الكل', F.d)}${[1, 2, 3].map(d => opt(d, TRACK[d], F.d)).join('')}</select></label>
        <label>النوع<select id="amK">${opt('', 'الكل', F.k)}${A.KINDS.map(k => opt(k, KIND()[k][1], F.k)).join('')}</select></label>
        <label>الحالة<select id="amT">${[['', 'الكل'], ['on', 'مفعّل'], ['off', 'معطّل'], ['custom', 'مضاف'], ['edited', 'معدَّل'], ['gen', 'مولَّد'], ['bad', 'معطوب']].map(([v, t]) => opt(v, t, F.st)).join('')}</select></label>
      </div>
      <p class="small-muted">${list.length} تحدياً مطابقاً من أصل ${rows().length}.</p>
      <div class="qlist">${html || '<p class="muted">لا توجد تحديات مطابقة.</p>'}</div>
      ${pages > 1 ? `<div class="pager">${Array.from({ length: pages }, (_, i) => `<button class="sm ${i === F.page ? 'on' : ''}" data-am="page" data-p="${i}">${i + 1}</button>`).join('')}</div>` : ''}`,
    can ? '<button class="btn gold" data-am="new">＋ تحدٍّ جديد</button>' : '');
    const re = () => { F.page = 0; bank(); };
    $('#amQ').addEventListener('input', e => { F.q = e.target.value; clearTimeout(bank.t); bank.t = setTimeout(() => { if (!$('#amQ')) return; re(); const i = $('#amQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 300); });
    [['#amS', 's'], ['#amD', 'd'], ['#amK', 'k'], ['#amT', 'st']].forEach(([id, k]) => $(id).addEventListener('change', e => { F[k] = e.target.value; re(); }));
  }

  /* ---------------- المعلم والأشكال بصيغة نصية ---------------- */
  const itemLine = it => {
    const v = it.t === 'pt' ? it.p : it.t === 'line' ? [it.a, it.b] : [...it.a, ...it.b];
    return [it.t, ...v.map(comma), it.l || '', it.c ? it.c.split(' ').map(c => '@' + c).join(' ') : '', it.dx != null || it.dy != null ? `^${it.dx != null ? it.dx : ''}:${it.dy != null ? it.dy : ''}` : ''].filter(x => x !== '').join(' ');
  };
  const parseItems = text => {
    const items = [], errs = [];
    String(text).split('\n').map(x => x.trim()).forEach((ln, i) => {
      if (!ln) return;
      const w = ln.split(/\s+/), t = w.shift(), need = { pt: 2, line: 2, seg: 4, vec: 4 }[t];
      if (!need) return errs.push(`سطر الرسم ${i + 1}: ابدأ بـ pt أو seg أو vec أو line.`);
      const v = w.splice(0, need).map(num);
      if (v.length < need || v.some(Number.isNaN)) return errs.push(`سطر الرسم ${i + 1}: «${t}» يحتاج ${need} أعداد.`);
      const it = t === 'pt' ? { t, p: v } : t === 'line' ? { t, a: v[0], b: v[1] } : { t, a: v.slice(0, 2), b: v.slice(2) };
      const cls = [], label = [];
      w.forEach(x => { const off = x.match(/^\^(-?\d+(?:\.\d+)?)?:(-?\d+(?:\.\d+)?)?$/); if (off) { if (off[1]) it.dx = +off[1]; if (off[2]) it.dy = +off[2]; } else if (x[0] === '@') cls.push(x.slice(1)); else label.push(x); });
      if (cls.length) it.c = cls.join(' ');
      if (label.length) it.l = label.join(' ');
      items.push(it);
    });
    return { items, errs };
  };

  /* =====================================================================
     محرّر التحدي
     ===================================================================== */
  let E = null;
  const pickData = q => { const d = { k: q.k, d: q.d, q: q.q, ex: q.ex }; (A.FIELDS[q.k] || []).forEach(f => { if (q[f] !== undefined) d[f] = clone(q[f]); }); if (d.k === 'num') d.traps = d.traps || {}; if (d.k === 'plot') d.show = d.show || []; return d; };
  const BLANK = {
    qcm: { o: ['', ['', ''], ['', ''], ['', '']] }, tf: { a: true, trap: '' }, num: { a: '', unit: '', traps: {} }, order: { steps: [] }, match: { pairs: [['', ''], ['', ''], ['', '']] },
    bins: { bins: ['', ''], items: [['', 0], ['', 1], ['', 0], ['', 1]] }, spot: { lines: [], bad: 0, fix: '' }, plot: { board: { x: [-5, 5], y: [-5, 5] }, show: [], goal: { pt: [1, 2] } },
  };
  const area = (k, label, val, rows_ = 2) => `<div class="qe-field"><label>${label}<textarea data-f data-k="${k}" rows="${rows_}" spellcheck="false" dir="auto">${esc(val == null ? '' : val)}</textarea></label></div>`;
  const input = (k, label, val, extra = '') => `<label>${label}<input type="text" data-f data-k="${k}" value="${esc(val == null ? '' : val)}" spellcheck="false" autocomplete="off" dir="auto" ${extra}></label>`;
  const trapRow = (k = '', v = '') => `<div class="am-row" data-row="trap">${input('tv', 'الجواب الخاطئ', k, 'inputmode="decimal"')}${input('tt', 'تفسيره', v)}<button type="button" class="sm danger" data-am="rmRow" aria-label="حذف">✕</button></div>`;
  const pairRow = (a = '', b = '') => `<div class="am-row" data-row="pair">${input('pa', 'الطرف الأول', a)}${input('pb', 'ما يقابله', b)}<button type="button" class="sm danger" data-am="rmRow" aria-label="حذف">✕</button></div>`;
  const itemRow = (t = '', b = 0) => `<div class="am-row" data-row="item">${input('it', 'العنصر', t)}<label>سلّته<select data-f data-k="ib">${[0, 1, 2].map(i => opt(i, `السلة ${i + 1}`, b)).join('')}</select></label><button type="button" class="sm danger" data-am="rmRow" aria-label="حذف">✕</button></div>`;
  const kindForm = q => {
    switch (q.k) {
      case 'qcm': { const o = q.o || BLANK.qcm.o; return `<div class="opt-edit ok">${input('right', '✔ الإجابة الصحيحة', o[0])}</div>${[1, 2, 3].map(i => `<div class="opt-edit">${input('w' + i, `✘ خيار خاطئ ${i}`, (o[i] || [])[0])}${input('t' + i, '🔬 الفخ الذي يكشفه', (o[i] || [])[1])}</div>`).join('')}<p class="small-muted">تُخلط الخيارات تلقائياً عند اللعب.</p>`; }
      case 'tf': return `<label>الحكم الصحيح<select data-f data-k="tfa">${opt('1', '✔ العبارة صحيحة', q.a === false ? '0' : '1')}${opt('0', '✘ العبارة خاطئة', q.a === false ? '0' : '1')}</select></label>${area('trap', '🔬 تفسير الفخ (يظهر لمن يخطئ)', q.trap)}`;
      case 'num': return `<div class="am-cols">${input('ans', '✔ الإجابة (عدد)', typeof q.a === 'number' ? comma(q.a) : q.a, 'inputmode="decimal" dir="ltr"')}${input('unit', 'الوحدة (اختيارية)', q.unit)}</div>
        <h3>أخطاء شائعة <small class="small-muted">(جواب خاطئ متوقّع وتفسيره)</small></h3><div data-list="trap">${Object.entries(q.traps || {}).map(([k, v]) => trapRow(comma(k), v)).join('')}</div><button type="button" class="sm" data-am="addRow" data-t="trap">＋ خطأ شائع</button>`;
      case 'order': return area('steps', 'الخطوات <b>بترتيبها الصحيح</b>، خطوة في كل سطر (3 إلى 6)', (q.steps || []).join('\n'), 7);
      case 'match': return `<p class="small-muted">كل سطر زوج صحيح (3 إلى 5)؛ يُخلط الطرف الثاني عند اللعب.</p><div data-list="pair">${(q.pairs || []).map(p => pairRow(p[0], p[1])).join('')}</div><button type="button" class="sm" data-am="addRow" data-t="pair">＋ زوج</button>`;
      case 'bins': { const b = q.bins || []; return `<div class="am-cols">${[0, 1, 2].map(i => input('bin' + i, `اسم السلة ${i + 1}${i === 2 ? ' (اختيارية)' : ''}`, b[i])).join('')}</div><div data-list="item">${(q.items || []).map(x => itemRow(x[0], x[1])).join('')}</div><button type="button" class="sm" data-am="addRow" data-t="item">＋ عنصر</button>`; }
      case 'spot': return `${area('lines', 'أسطر الحل، سطر في كل سطر (3 إلى 6)', (q.lines || []).join('\n'), 7)}<label>رقم السطر الخاطئ (أول خطأ)<select data-f data-k="bad">${[0, 1, 2, 3, 4, 5].map(i => opt(i, `السطر ${i + 1}`, q.bad || 0)).join('')}</select></label>${area('fix', '✏️ التصحيح', q.fix)}`;
      case 'plot': { const bd = q.board || BLANK.plot.board, g = q.goal || {}, line = !!g.line, v = (line ? g.line : g.pt) || ['', ''];
        return `<div class="am-cols">${input('x0', 'x من', bd.x[0], 'dir="ltr"')}${input('x1', 'x إلى', bd.x[1], 'dir="ltr"')}${input('y0', 'y من', bd.y[0], 'dir="ltr"')}${input('y1', 'y إلى', bd.y[1], 'dir="ltr"')}</div>
        <div class="am-cols"><label>المطلوب من التلميذ<select data-f data-k="goal">${opt('pt', '📍 تعيين نقطة', line ? 'line' : 'pt')}${opt('line', '📈 رسم مستقيم y = ax + b', line ? 'line' : 'pt')}</select></label>${input('g0', line ? 'المعامل a' : 'الفاصلة x', comma(v[0]), 'dir="ltr" data-g="0"')}${input('g1', line ? 'الترتيب عند المبدأ b' : 'الترتيبة y', comma(v[1]), 'dir="ltr" data-g="1"')}</div>
        ${area('show', 'ما يُرسم على المعلم قبل الإجابة (اختياري) <small dir="ltr">pt x y A — seg x1 y1 x2 y2 — vec x1 y1 x2 y2 u — line a b (D)</small>', (q.show || []).map(itemLine).join('\n'), 4)}`; }
      default: return '';
    }
  };
  const FIG = {
    rtri: ['مثلث قائم', [['h', 'الضلع الرأسي'], ['w', 'الضلع الأفقي'], ['hyp', 'الوتر'], ['ang', 'الزاوية المعلَّمة (B أو C)'], ['angLabel', 'قيس الزاوية'], ['v', 'أسماء الرؤوس: A B C']]],
    thales: ['وضعية طالس', [['ae', 'الطول AE'], ['ab', 'الطول AB'], ['ef', 'الطول EF'], ['bc', 'الطول BC'], ['k', 'موضع الموازي (0.1–0.9)'], ['v', 'أسماء النقط: A B C E F']]],
    butterfly: ['طالس: الفراشة', [['ca', 'CA'], ['cb', 'CB'], ['cd', 'CD'], ['ce', 'CE']]],
    circle: ['دائرة وزاويتان', [['central', 'الزاوية المركزية'], ['inscribed', 'الزاوية المحيطية']]],
    sphere: ['مقطع كرة', [['R', 'نصف قطر الكرة'], ['OH', 'البعد OH'], ['r', 'نصف قطر المقطع']]],
    bars: ['مخطط أعمدة', [['values', 'القيم، مفصولة بمسافة'], ['freq', 'التكرارات، مفصولة بمسافة'], ['xl', 'عنوان المحور']]],
    board: ['معلم برسوم', [['x', 'x: من إلى'], ['y', 'y: من إلى'], ['items', 'العناصر (سطر لكل عنصر): pt x y A — seg … — vec … — line a b']]],
  };
  const figMode = spec => (spec === undefined ? 'orig' : spec.t);
  const figFields = (spec) => {
    const t = spec && FIG[spec.t] ? spec.t : null; if (!t) return '';
    return `<div class="am-cols">${FIG[t][1].map(([k, label]) => {
      let v = spec[k];
      if (t === 'bars' && Array.isArray(v)) v = v.join(' ');
      if (t === 'rtri' || t === 'thales') { if (k === 'v' && Array.isArray(v)) v = v.join(' '); }
      if (t === 'board') { if (k === 'x' || k === 'y') v = ((spec.board || {})[k] || [-5, 5]).join(' '); if (k === 'items') return area('fig.items', label, spec.itemsText != null ? spec.itemsText : (spec.items || []).map(itemLine).join('\n'), 4); }
      return input('fig.' + k, label, v);
    }).join('')}</div>`;
  };
  const figForm = () => {
    if (E.q.k === 'plot') return '';
    const m = figMode(E.q.figSpec), orig = E.core && E.core.fig;
    return `<h3>📐 الشكل المرافق</h3><label>الشكل<select data-f data-k="figType">${opt('orig', orig ? 'شكل التحدي الأصلي' : 'بلا شكل', m)}${orig ? opt('none', 'بلا شكل', m) : ''}${m === 'copy' ? opt('copy', 'منسوخ من تحدٍّ أصلي', m) : ''}${Object.entries(FIG).map(([k, v]) => opt(k, v[0], m)).join('')}</select></label>${figFields(E.q.figSpec)}`;
  };

  /* قراءة النموذج: { skill, enabled, q: تحدٍّ, errs: أخطاء الإدخال } */
  const readForm = () => {
    const root = $('#amEd'), errs = [];
    const v = k => { const el = $(`[data-k="${k}"]`, root); return el ? el.value.trim() : ''; };
    const lines = k => v(k).split('\n').map(x => x.trim()).filter(Boolean);
    const list = t => $$(`[data-row="${t}"]`, root).map(r => $$('[data-k]', r).map(i => i.value.trim()));
    const k = E.q.k, q = { k, d: +v('d'), q: v('q'), ex: v('ex') };
    if (k === 'qcm') q.o = [v('right'), ...[1, 2, 3].map(i => [v('w' + i), v('t' + i)])];
    if (k === 'tf') { q.a = v('tfa') === '1'; q.trap = v('trap'); }
    if (k === 'num') {
      const a = num(v('ans')); q.a = Number.isNaN(a) ? v('ans') : a; if (v('unit')) q.unit = v('unit'); q.traps = {};
      list('trap').forEach(([val, why]) => { if (!val && !why) return; const n = num(val); if (Number.isNaN(n)) errs.push(`خطأ شائع ليس عدداً: «${val}».`); else if (q.traps[n] != null) errs.push(`الخطأ الشائع ${val} مكرّر.`); else q.traps[n] = why; });
    }
    if (k === 'order') q.steps = lines('steps');
    if (k === 'match') q.pairs = list('pair').filter(p => p[0] || p[1]).map(p => [p[0], p[1]]);
    if (k === 'bins') {
      const names = [0, 1, 2].map(i => v('bin' + i)); if (names[2] && (!names[0] || !names[1])) errs.push('املأ السلتين الأولى والثانية أولاً.');
      q.bins = names.filter(Boolean); q.items = list('item').filter(x => x[0]).map(x => [x[0], +x[1]]);
    }
    if (k === 'spot') { q.lines = lines('lines'); q.bad = +v('bad'); q.fix = v('fix'); }
    if (k === 'plot') {
      q.board = { x: [num(v('x0')), num(v('x1'))], y: [num(v('y0')), num(v('y1'))] };
      const g = [num(v('g0')), num(v('g1'))]; q.goal = v('goal') === 'line' ? { line: g } : { pt: g };
      if (g.some(Number.isNaN)) errs.push('املأ قيمتي المطلوب بعددين.');
      const p = parseItems(v('show')); q.show = p.items; errs.push(...p.errs);
    }
    if (k !== 'plot') {
      const t = v('figType');
      if (t === 'none') q.figSpec = { t: 'none' };
      else if (t === 'copy') q.figSpec = E.q.figSpec;
      else if (FIG[t]) {
        const s = { t };
        FIG[t][1].forEach(([f]) => {
          const x = v('fig.' + f); if (x === '') return;
          if (t === 'bars' && f === 'values') s.values = x.split(/\s+/);
          else if (t === 'bars' && f === 'freq') s.freq = x.split(/\s+/).map(Number);
          else if (f === 'v') s.v = x.split(/\s+/);
          else if (f === 'k') s.k = num(x);
          else if (t === 'board' && (f === 'x' || f === 'y')) { s.board = s.board || {}; s.board[f] = x.split(/\s+/).map(num); }
          else if (t === 'board' && f === 'items') { const p = parseItems(x); s.items = p.items; errs.push(...p.errs); }
          else s[f] = x;
        });
        if (t === 'board') s.board = { x: [-5, 5], y: [-5, 5], ...(s.board || {}) };
        q.figSpec = s;
      }
    }
    return { skill: v('skill'), enabled: $('#amOn', root).checked, q, errs };
  };
  const toData = q => { const d = pickData(q); if (d.k === 'num' && !d.unit) delete d.unit; if (q.figSpec !== undefined) d.fig = q.figSpec; return d; };
  const check = () => {
    const f = readForm(), data = toData(f.q), built = A.build(E.id, f.skill, data, E.core);
    const formulas = built.item ? A.texts(built.item).flatMap(([label, s]) => B.texErrors(s).map(m => `${label}: ${m}`)) : [];
    return { f, data, item: built.item, errors: [...new Set([...f.errs, ...built.errors, ...formulas])], warnings: built.item ? A.warnings(built.item) : [] };
  };
  const refresh = (replay = true) => {
    if (!$('#amEd')) return;
    const r = check();
    $('#amErr').innerHTML = (r.errors.length ? `<div class="errs"><b>تمنع الحفظ:</b><ul>${r.errors.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : '<p class="note ok">✓ البنية والصيغ والإجابة سليمة</p>')
      + (r.warnings.length ? `<div class="note warn"><b>راجع قبل الحفظ:</b><ul>${r.warnings.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : '');
    if (!replay) return;
    const host = $('#amPv');
    let broken = r.errors.length && A.errors({ ...r.data, k: r.data.k }).length;
    if (r.item && !broken) { try { play(host, { ...r.item, skill: r.f.skill }, E.seed); return; } catch { broken = true; } }
    shadow(host).innerHTML = '<section class="qcard"><p class="muted center">تظهر المعاينة حين تكتمل حقول التحدي.</p></section>';
  };
  const state = () => { const f = readForm(); return { skill: f.skill, enabled: f.enabled, q: f.q }; };
  const saveDraft = () => { if (!$('#amEd')) return; const s = state(); if (JSON.stringify(s) === E.initial) { LS.del(E.draftKey); $('#amDraft').textContent = ''; return; } LS.set(E.draftKey, { t: Date.now(), s }); $('#amDraft').textContent = '● مسودة محفوظة تلقائياً'; };
  const changed = () => { clearTimeout(changed.t); changed.t = setTimeout(() => { if (!$('#amEd')) return; refresh(); saveDraft(); }, 350); };

  /* o = { id, skill, enabled, q, core, isNew } */
  function editor(o, keepInitial) {
    E = { cache: {}, seed: 5, ...o, draftKey: `bayan.am.draft.${o.isNew ? 'new' : o.id}` };
    const q = E.q, sid = series().some(s => s.id === sOf(E.skill)) ? sOf(E.skill) : series()[0].id;   /* مهارة محذوفة: نبدأ من السلسلة الأولى */
    C().frame(`<section class="panel qe am-ed" id="amEd">
      <div class="qe-head"><h2>${E.isNew ? 'تحدٍّ جديد' : 'تعديل التحدي'} <small><code dir="ltr">${esc(E.id)}</code>${E.core ? ' — تحدٍّ أصلي: يمكن دائماً استرجاعه' : ''}</small></h2><span class="qe-draft" id="amDraft"></span></div>
      <div id="amRestore"></div>
      <div class="qe-meta">
        <label>السلسلة<select id="amSer">${series().map(s => opt(s.id, `${two(+s.id.slice(1))} ${s.short}`, sid)).join('')}</select></label>
        <label>المهارة<select data-f data-k="skill" id="amSkill">${skillOptions(E.skill, sid)}</select></label>
        <label>المسار<select data-f data-k="d">${[1, 2, 3].map(d => opt(d, `${d} — ${TRACK[d]}`, q.d)).join('')}</select></label>
        <label>نوع التحدي<select id="amKind">${A.KINDS.map(k => opt(k, `${KIND()[k][0]} ${KIND()[k][1]}`, q.k)).join('')}</select></label>
        <label class="check"><input type="checkbox" id="amOn" data-f ${E.enabled ? 'checked' : ''}> تحدٍّ مفعّل</label>
      </div>
      <div class="editor">
        <div class="qe-main">${window.BayanQE.toolbox()}
          <p class="small-muted">الصيغ بين <span dir="ltr">$ … $</span> (<kbd>Ctrl</kbd>+<kbd>M</kbd>)، والفاصلة العشرية <span dir="ltr">2{,}5</span>. <kbd>Tab</kbd> يقفز إلى الخانة الفارغة {} و<kbd>Ctrl</kbd>+<kbd>S</kbd> يحفظ.</p>
          ${area('q', 'نص السؤال', q.q, 3)}
          <div id="amKindBox" class="grid-form">${kindForm(q)}</div>
          <div id="amFigBox">${figForm()}</div>
          ${area('ex', '🧮 الشرح (يظهر بعد الإجابة)', q.ex, 5)}
        </div>
        <aside class="preview">
          <div class="pv-bar"><b>المعاينة الحية — جرّب الإجابة</b><span><button type="button" class="sm" data-am="phone">📱 هاتف</button><button type="button" class="sm" data-am="replay">↻ أعد وخلط</button></span></div>
          <div class="am-host" id="amPv"></div><div id="amErr"></div>
        </aside>
      </div>
      <div class="sticky-save"><button class="btn gold" data-am="save">💾 حفظ <small>Ctrl+S</small></button><button class="btn ghost" data-am="back">إلغاء</button></div>
    </section>`);
    E.initial = keepInitial || JSON.stringify(state());
    const root = $('#amEd'); let last = $('[data-k=q]', root);
    root.addEventListener('focusin', e => { if (e.target.matches('textarea, input[type=text]')) last = e.target; });
    root.addEventListener('input', e => {
      if (e.target.id === 'qeFind') { const on = $('.qe-tabs .on', root); $('#qeGrid', root).innerHTML = e.target.value.trim() ? BayanQE.grid(null, e.target.value) : BayanQE.grid((on && on.dataset.c) || 'base'); return; }
      if (e.target.matches('[data-f]')) changed();
    });
    root.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'amSer') { $('#amSkill').innerHTML = skillOptions('', t.value); changed(); }
      else if (t.id === 'amKind') {
        /* نحتفظ بما كُتب لكل نوع حتى لا يضيع عند التبديل ثم العودة */
        const cur = readForm().q; E.cache[cur.k] = cur;
        E.q = { ...BLANK[t.value], ...(E.cache[t.value] || {}), k: t.value, d: cur.d, q: cur.q, ex: cur.ex, figSpec: cur.figSpec !== undefined ? cur.figSpec : (E.q.k === 'plot' ? E.cache.fig : undefined) };
        if (cur.figSpec !== undefined) E.cache.fig = cur.figSpec;
        $('#amKindBox').innerHTML = kindForm(E.q); $('#amFigBox').innerHTML = figForm(); changed();
      } else if (t.dataset.k === 'figType') {
        const m = t.value; E.q = { ...E.q, figSpec: m === 'orig' ? undefined : m === 'copy' ? E.q.figSpec : { t: m } };
        if (m !== 'copy') $('#amFigBox').innerHTML = figForm();
        changed();
      } else if (t.dataset.k === 'goal') {
        const line = t.value === 'line';
        [['g0', line ? 'المعامل a' : 'الفاصلة x'], ['g1', line ? 'الترتيب عند المبدأ b' : 'الترتيبة y']].forEach(([k, label]) => { $(`[data-k=${k}]`, root).parentElement.firstChild.textContent = label; });
        changed();
      } else if (t.matches('[data-f]')) changed();
    });
    root.addEventListener('mousedown', e => { if (e.target.closest('[data-qe]')) e.preventDefault(); });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-qe]'); if (!b) return;
      if (b.dataset.qe === 'ins') BayanQE.insert(last, b.dataset.s);
      else if (b.dataset.qe === 'cat') { $$('.qe-tabs [data-qe=cat]', root).forEach(x => x.classList.toggle('on', x === b)); $('#qeFind', root).value = ''; $('#qeGrid', root).innerHTML = BayanQE.grid(b.dataset.c); }
    });
    /* قوالب أسئلة البكالوريا لا تلزم هنا */
    const tpl = $('.qe-tabs [data-c=tpl]', root); if (tpl) tpl.remove();
    root.addEventListener('keydown', e => {
      const f = e.target, mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); return save(); }
      if (!f.matches('textarea, input[type=text]')) return;
      if (mod && e.key.toLowerCase() === 'm') { e.preventDefault(); return BayanQE.wrapMath(f, e.shiftKey); }
      if (e.key === 'Tab' && BayanQE.tabJump(f, e.shiftKey)) e.preventDefault();
    });
    const dr = !keepInitial && LS.get(E.draftKey);
    if (dr && dr.s && JSON.stringify(dr.s) !== E.initial) {
      E.draft = dr.s;
      $('#amRestore').innerHTML = `<div class="note warn qe-restore">📝 لديك مسودة غير محفوظة (${esc(C().when(dr.t))}). <button type="button" class="btn sm gold" data-am="restore">استرجاعها</button> <button type="button" class="btn sm ghost" data-am="dropDraft">تجاهلها</button></div>`;
    }
    refresh();
    window.scrollTo(0, 0);
  }
  const openEdit = id => {
    const b = brokenOf(id), q = byId(id), core = B.coreBank.find(x => x.id === id) || null;
    if (!q && !b) return C().toast('التحدي غير موجود.', true);
    if (core && core.gen) return C().toast('التحدي المولَّد لا يُحرَّر: حوّل نسخة منه إلى تحدٍّ ثابت، أو عطّله.', true);
    const saved = (B.content.questions || {})[id] || {};
    /* المصدر: التعديل المحفوظ (ولو معطوباً) وإلا التحدي الأصلي */
    const src = saved.data ? { ...clone(saved.data), figSpec: saved.data.fig } : pickData(q);
    if (!A.KINDS.includes(src.k)) src.k = 'qcm';
    delete src.fig;
    const o = { id, skill: (saved.data && saved.skill) || (q || b).skill, enabled: saved.enabled != null ? saved.enabled : true, q: { ...clone(BLANK[src.k]), ...src }, core, isNew: false };
    /* بيانات معطوبة لا تُرسم في النموذج: نفتحه بحقول فارغة لنوعها مع الإبقاء على النص والشرح */
    try { editor(o); } catch { editor({ ...o, q: { ...clone(BLANK[src.k]), k: src.k, d: src.d, q: src.q, ex: src.ex } }); }
  };
  const copyOf = (q, seed) => {
    const src = sample(q, seed), figSpec = q.figSpec !== undefined ? clone(q.figSpec) : (src.fig ? { t: 'copy', from: q.id, seed } : undefined);
    editor({ id: `am-${Date.now().toString(36)}`, skill: q.skill, enabled: true, q: { ...pickData(src), figSpec }, core: null, isNew: true }, '{}');
  };
  async function save() {
    const r = check();
    refresh(false);
    if (r.errors.length) return C().toast('صحّح الأخطاء المشار إليها قبل الحفظ.', true);
    if (r.warnings.length && !confirm(`ملاحظات على هذا التحدي:\n• ${r.warnings.join('\n• ')}\n\nهل تحفظه كما هو؟`)) return;
    const e = E, core = e.core;
    /* تحدٍّ أصلي لم يتغير: لا نحفظ نسخة منه (يبقى يتبع تحديثات الملفات) */
    const same = core && r.f.skill === core.skill && r.data.fig === undefined && JSON.stringify(toData(A.build(core.id, core.skill, toData(core), core).item)) === JSON.stringify(toData(r.item));
    const ok = await C().run(() => {
      if (same && r.f.enabled) return C().ops.dropQuestion(e.id);
      return C().ops.putQuestion(e.id, { skill: r.f.skill, enabled: r.f.enabled, data: same ? null : r.data });
    }, same ? 'لا تغيير على النص الأصلي ✔' : 'حُفظ التحدي ✔');
    if (ok) { LS.del(e.draftKey); E = null; C().show('bank'); }
  }

  /* =====================================================================
     3) السلاسل وروابط الكتاب
     ===================================================================== */
  const skillRow = (id, k, custom) => `<div class="am-skill" data-skill="${esc(id)}"><code dir="ltr">${esc(id)}</code>${input('name', 'اسم المهارة', k.name)}${area('tip', '📋 الطريقة (تلميح نُهى)', k.tip)}${area('trap', '⚠️ الفخ (تحذير ذَكي)', k.trap)}${custom ? '<button type="button" class="sm danger" data-am="rmSkill">حذف المهارة</button>' : ''}</div>`;
  function book() {
    const bk = B.book, def = B.defaults.book;
    C().frame(`${C().readOnly()}<div class="editor am-book" id="amBook"><div>
      <section class="panel"><h2>السلاسل الأربع عشرة</h2><p class="muted">أرقام الصفحات هي أرقام الكتاب المطبوعة: تظهر في المحطة وفي خطة المراجعة. حدّثها بعد كل طبعة. ما تغيّره هنا يغلب ملفات المنصة.</p>
        ${bk.series.map(s => { const ks = Object.entries(bk.skills).filter(([, k]) => k.s === s.id); return `<details class="am-series" data-series="${s.id}"><summary><b>${esc(s.icon)} ${two(+s.id.slice(1))} — ${esc(s.name)}</b><small class="small-muted">الملخص ص ${s.p[0]} • التمارين ص ${s.p[1]} • الوضعيات ص ${s.p[2]}</small></summary>
          <div class="am-cols">${input('icon', 'الرمز', s.icon, 'maxlength="8"')}${input('short', 'الاسم المختصر', s.short, 'maxlength="40"')}<label>الإقليم<select data-k="r">${Object.entries(bk.regions).map(([id, r]) => opt(id, r.name, s.r)).join('')}</select></label></div>
          ${input('name', 'الاسم الكامل', s.name, 'maxlength="80"')}
          <div class="am-cols">${['صفحة الملخص', 'صفحة التمارين', 'صفحة الوضعيات'].map((t, i) => `<label>${t}<input type="number" min="1" data-k="p${i}" value="${s.p[i]}"></label>`).join('')}</div>
          <h3>المهارات</h3><div data-skills>${ks.map(([id, k]) => skillRow(id, k, !def.skills[id])).join('')}</div>
          <div class="toolbar"><label>معرّف مهارة جديدة (حروف إنجليزية)<input data-newskill dir="ltr" placeholder="extra" maxlength="12"></label><button type="button" class="btn" data-am="addSkill">＋ مهارة</button></div>
        </details>`; }).join('')}</section>
      <section class="panel"><h2>أقاليم الخريطة</h2>${Object.entries(bk.regions).map(([id, r]) => `<div class="am-cols" data-region="${id}">${input('name', 'اسم الإقليم', r.name, 'maxlength="80"')}${input('note', 'وصفه', r.note, 'maxlength="80"')}<label>لونه<input type="color" data-k="color" value="${esc(r.color)}"></label></div>`).join('')}</section>
      <section class="panel"><h2>استراحات الألعاب</h2><p class="muted">محركات الألعاب خمسة ثابتة؛ تعدّل هنا اسمها ووصفها وموضعها على الخريطة وصفحتها، ويمكنك تعطيلها.</p>
        ${bk.games.map(g => `<details class="am-series" data-game="${g.id}"><summary><b>${esc(g.icon)} ${esc(g.name)}</b><small class="small-muted">استراحة ${g.rest} • ص ${g.p}${g.enabled === false ? ' • معطّلة' : ''}</small></summary>
          <div class="am-cols">${input('icon', 'الرمز', g.icon, 'maxlength="8"')}${input('name', 'اسم اللعبة', g.name, 'maxlength="60"')}</div>${area('desc', 'وصفها', g.desc)}
          <div class="am-cols"><label>تظهر على الخريطة بعد<select data-k="after">${bk.series.map(s => opt(s.id, `${two(+s.id.slice(1))} ${s.short}`, g.after)).join('')}</select></label><label>المهارة التي تدرّبها<select data-k="skill">${skillOptions(g.skill)}</select></label><label>رقم الاستراحة<input type="number" min="1" data-k="rest" value="${g.rest}"></label><label>صفحتها في الكتاب<input type="number" min="1" data-k="p" value="${g.p}"></label></div>
          <label class="check"><input type="checkbox" data-k="enabled" ${g.enabled === false ? '' : 'checked'}> اللعبة مفعّلة</label></details>`).join('')}</section>
      </div><aside class="preview"><div class="pv-bar"><b>المعاينة الحية</b></div><div class="am-host" id="amBookPv"></div><div id="amBookErr"></div></aside></div>
      ${C().canEdit() ? '<div class="sticky-save"><button class="btn gold" data-am="saveBook">💾 حفظ السلاسل والروابط</button><button class="btn ghost danger" data-am="resetBook">↩ استرجاع الأصل</button></div>' : ''}`);
    const root = $('#amBook'); let focus = { type: 'series', id: bk.series[0].id };
    const upd = () => { bookPreview(focus); bookCheck(); };
    root.addEventListener('focusin', e => { const s = e.target.closest('[data-series]'), g = e.target.closest('[data-game]'); if (s) focus = { type: 'series', id: s.dataset.series }; else if (g) focus = { type: 'game', id: g.dataset.game }; upd(); });
    root.addEventListener('click', e => { const s = e.target.closest('summary'); if (!s) return; const d = s.parentElement; focus = d.dataset.series ? { type: 'series', id: d.dataset.series } : { type: 'game', id: d.dataset.game }; upd(); });
    root.addEventListener('input', () => { clearTimeout(book.t); book.t = setTimeout(() => { if ($('#amBook')) upd(); }, 250); });
    upd();
  }
  const bookShape = bk => ({
    regions: Object.fromEntries(Object.entries(bk.regions).map(([id, r]) => [id, { name: r.name, note: r.note, color: String(r.color).toLowerCase() }])),
    series: Object.fromEntries(bk.series.map(s => [s.id, { name: s.name, short: s.short, icon: s.icon, r: s.r, p: s.p }])),
    skills: Object.fromEntries(Object.entries(bk.skills).map(([id, k]) => [id, { name: k.name, tip: k.tip, trap: k.trap }])),
    games: Object.fromEntries(bk.games.map(g => [g.id, { name: g.name, desc: g.desc, icon: g.icon, after: g.after, skill: g.skill, rest: g.rest, p: g.p, enabled: g.enabled !== false }])),
  });
  const readBook = () => {
    const root = $('#amBook'), v = (el, k) => { const f = $(`[data-k="${k}"]`, el); return f ? f.value.trim() : ''; };
    const out = { regions: {}, series: {}, skills: {}, games: {} };
    $$('[data-region]', root).forEach(r => { out.regions[r.dataset.region] = { name: v(r, 'name'), note: v(r, 'note'), color: v(r, 'color') }; });
    $$('[data-series]', root).forEach(r => {
      /* حقول السلسلة وحدها (حقول المهارات داخل [data-skills] تحمل الأسماء نفسها) */
      const own = k => { const f = $$(`[data-k="${k}"]`, r).find(x => !x.closest('[data-skill]')); return f ? f.value.trim() : ''; };
      out.series[r.dataset.series] = { name: own('name'), short: own('short'), icon: own('icon'), r: own('r'), p: [0, 1, 2].map(i => Number(own('p' + i))) };
    });
    $$('[data-skill]', root).forEach(r => { out.skills[r.dataset.skill] = { name: v(r, 'name'), tip: v(r, 'tip'), trap: v(r, 'trap') }; });
    $$('[data-game]', root).forEach(r => { out.games[r.dataset.game] = { name: v(r, 'name'), desc: v(r, 'desc'), icon: v(r, 'icon'), after: v(r, 'after'), skill: v(r, 'skill'), rest: Number(v(r, 'rest')), p: Number(v(r, 'p')), enabled: $('[data-k=enabled]', r).checked }; });
    return out;
  };
  const bookIssues = bk => {
    const errors = [], warnings = [], pos = n => Number.isInteger(n) && n > 0 && n < 2000;
    Object.values(bk.regions).forEach(r => { if (!r.name) errors.push('لكل إقليم اسم.'); });
    let prev = 0;
    Object.entries(bk.series).forEach(([id, s]) => {
      const t = `السلسلة ${two(+id.slice(1))}`;
      if (!s.name || !s.short || !s.icon) errors.push(`${t}: الاسم والمختصر والرمز مطلوبة.`);
      if (!s.p.every(pos)) errors.push(`${t}: أرقام الصفحات أعداد صحيحة موجبة.`);
      else {
        if (!(s.p[0] <= s.p[1] && s.p[1] <= s.p[2])) errors.push(`${t}: الترتيب المنطقي: الملخص ثم التمارين ثم الوضعيات.`);
        if (s.p[0] < prev) warnings.push(`${t}: تبدأ قبل نهاية السلسلة السابقة (ص ${s.p[0]} < ص ${prev}).`);
        if (s.p[2] > A.BOOK_PAGES) warnings.push(`${t}: صفحة أكبر من عدد صفحات الكتاب (${A.BOOK_PAGES}).`);
        prev = s.p[2];
      }
    });
    Object.entries(bk.skills).forEach(([id, k]) => { if (!k.name || !k.tip || !k.trap) errors.push(`المهارة ${id}: الاسم والطريقة والفخ مطلوبة.`); [k.name, k.tip, k.trap].forEach(x => B.texErrors(x).forEach(m => errors.push(`المهارة ${id}: ${m}`))); if (/[<>]/.test(k.tip + k.trap + k.name)) errors.push(`المهارة ${id}: لا تستعمل الرمزين < و > (اكتب «أصغر من»).`); });
    Object.entries(bk.games).forEach(([id, g]) => { if (!g.name || !g.desc || !g.icon) errors.push(`اللعبة ${id}: الاسم والوصف والرمز مطلوبة.`); if (!pos(g.rest) || !pos(g.p)) errors.push(`اللعبة «${g.name}»: رقم الاستراحة وصفحتها عددان موجبان.`); if (!g.enabled && A.PRINTED_GAMES.includes(id)) warnings.push(`لعبة «${g.name}» رمزها مطبوع في الكتاب، وتعطيلها يحوّل من يمسحه إلى قائمة الألعاب.`); });
    const tagged = Object.values({ ...bk.regions, ...bk.series, ...bk.games }).some(o => Object.values(o).some(v => typeof v === 'string' && /[<>]/.test(v)));
    if (tagged) errors.push('لا تستعمل الرمزين < و > في الأسماء والأوصاف.');
    return { errors: [...new Set(errors)], warnings };
  };
  const bookCheck = () => {
    const i = bookIssues(readBook()), el = $('#amBookErr'); if (!el) return;
    el.innerHTML = (i.errors.length ? `<div class="errs"><b>تمنع الحفظ:</b><ul>${i.errors.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : '<p class="note ok">✓ الخريطة سليمة</p>') + (i.warnings.length ? `<div class="note warn"><ul>${i.warnings.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : '');
  };
  const bookPreview = f => {
    const host = $('#amBookPv'); if (!host) return;
    const bk = readBook(), w = shadow(host);
    if (f.type === 'game') {
      const g = bk.games[f.id]; if (!g) return;
      w.innerHTML = `<div class="grid"><div class="card tool"><span class="ico">${esc(g.icon)}</span><span class="ct"><b>${esc(g.name)}</b><small>${esc(g.desc)}</small><span class="tags"><i class="tag">استراحة ${g.rest} • ص ${g.p}</i><i class="tag gold">السلسلة ${two(+String(g.skill).split('.')[0].slice(1))}</i></span></span></div></div>${g.enabled ? '' : '<p class="note warn">معطّلة: لا يراها التلميذ.</p>'}`;
      return;
    }
    const s = bk.series[f.id]; if (!s) return;
    const reg = bk.regions[s.r] || {}, n = two(+f.id.slice(1));
    w.innerHTML = `<section class="hero st-hero" style="--rc:${esc(reg.color)}"><span class="st-ico">${esc(s.icon)}</span><p class="kicker">السلسلة ${n} • ${esc(reg.name)}</p><h1>${esc(s.name)}</h1><p class="lead">في الكتاب: الملخص <b>ص ${s.p[0]}</b> • التمارين <b>ص ${s.p[1]}</b> • الوضعيات <b>ص ${s.p[2]}</b></p></section>
      <p class="small muted">على الخريطة:</p><div class="am-map"><section class="region ${esc(s.r)}" style="--rc:${esc(reg.color)}"><header><b>${esc(reg.name)}</b><small>${esc(reg.note)}</small></header><div class="road" style="height:140px"><a class="node-s" style="left:50%;top:60px"><span class="isle"><span class="ic">${esc(s.icon)}</span><i class="no">${n}</i></span><b>${esc(s.short)}</b></a></div></section></div>
      <details class="panel skills4" open><summary>🧭 مهارات السلسلة</summary><ul>${Object.entries(bk.skills).filter(([id]) => id.startsWith(f.id + '.')).map(([, k]) => `<li><b>${esc(k.name)}</b><p>📋 ${esc(k.tip)}</p><p class="muted">⚠️ ${esc(k.trap)}</p></li>`).join('')}</ul></details>`;
  };

  /* =====================================================================
     4) رموز QR
     ===================================================================== */
  const links = () => [
    { id: 'home', hash: '', icon: '🗺️', name: 'خريطة الرحلة (الغلافان ودليل الاستعمال)', printed: true },
    { id: 'bem', hash: '#q=bem', icon: '🏰', name: 'قلعة الشهادة (ملف الحسم)', printed: true },
    ...series().map(s => ({ id: s.id, hash: '#q=' + s.id, icon: s.icon, name: `السلسلة ${two(+s.id.slice(1))}: ${s.short}`, printed: true, note: `في آخر السلسلة بالكتاب` })),
    ...B.book.games.map(g => ({ id: g.id, hash: '#g=' + g.id, icon: g.icon, name: `لعبة: ${g.name}`, printed: A.PRINTED_GAMES.includes(g.id), note: `استراحة ${g.rest} • ص ${g.p}`, off: g.enabled === false })),
    { id: 'daily', hash: '#q=daily', icon: '☀️', name: 'تحدي اليوم', printed: false },
  ];
  let qrLib = null;
  const loadQR = () => qrLib || (qrLib = new Promise((res, rej) => {
    if (window.qrcode) return res(window.qrcode);
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    s.onload = () => res(window.qrcode); s.onerror = () => { qrLib = null; rej(new Error('qr')); }; document.head.append(s);
  }));
  const qrMatrix = url => { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(); return { n, dark: (r, c) => q.isDark(r, c) }; };
  const qrSvg = (url, size) => {
    const m = qrMatrix(url), z = 4, w = m.n + 2 * z; let d = '';
    for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.dark(r, c)) d += `M${c + z} ${r + z}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="${w}" height="${w}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  };
  const saveBlob = (name, blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
  async function qr() {
    const list = links();
    C().frame(`<section class="panel"><h2>رموز QR وروابط الكتاب</h2>
      <p class="muted">الرموز المطبوعة في الكتاب تشير إلى هذه الروابط الثابتة؛ تغيير أسماء السلاسل أو صفحاتها لا يغيّرها، فلا حاجة لإعادة الطبع. نزّل أي رمز (SVG للطباعة، PNG للمنشورات) أو افتح رابطه للتأكد.</p></section>
      <div class="am-qr">${list.map(l => { const url = A.QR_BASE + l.hash; return `<article class="am-qrc ${l.off ? 'off' : ''}"><div class="am-qrimg" data-url="${esc(url)}"><span class="skeleton"></span></div><h3>${esc(l.icon)} ${esc(l.name)}</h3>
        <p>${l.printed ? '<span class="badge gen">مطبوع في الكتاب</span>' : '<span class="badge">للمنشورات</span>'}${l.off ? ' <span class="badge off">⚠ اللعبة معطّلة</span>' : ''}${l.note ? ` <small class="small-muted">${esc(l.note)}</small>` : ''}</p>
        <code dir="ltr">4am.html${esc(l.hash)}</code>
        <div class="acts"><button data-am="qrSvg" data-id="${l.id}" data-url="${esc(url)}">⬇ SVG</button><button data-am="qrPng" data-id="${l.id}" data-url="${esc(url)}">⬇ PNG</button><button data-am="copy" data-url="${esc(url)}">📋 نسخ</button><a class="sm" href="4am.html${esc(l.hash)}" target="_blank" rel="noopener">↗ فتح</a></div></article>`; }).join('')}</div>`);
    const boxes = $$('.am-qrimg');
    try { await loadQR(); boxes.forEach(b => { b.innerHTML = qrSvg(b.dataset.url, 150); }); } catch { boxes.forEach(b => { b.innerHTML = '<small class="small-muted">تعذّر تحميل مولّد الرموز (يلزم اتصال بالإنترنت).</small>'; }); }
  }

  /* =====================================================================
     5) الإعدادات
     ===================================================================== */
  const numIn = (id, label, v, [a, b]) => `<label>${label} <small class="small-muted">(${a}–${b})</small><input type="number" id="${id}" min="${a}" max="${b}" value="${v}"></label>`;
  const ladderRow = (r, t) => `<div class="trow" style="--cols:4" data-row="${t}"><input type="number" min="0" step="${t === 'rank' ? '0.5' : '1'}" data-k="min" value="${r.min}"><input data-k="icon" value="${esc(r.icon || '')}" maxlength="8"><input data-k="title" value="${esc(r.title || '')}" maxlength="60"><button type="button" class="sm danger" data-am="rmRow">حذف</button></div>`;
  function settings() {
    const s = B.settings, L = A.LIMITS, powers = [['labib', 'عدسة لَبيب'], ['nuha', 'خطة نُهى'], ['dhaki', 'درع ذَكي']];
    C().frame(`${C().readOnly()}<div id="amSet">
      <section class="panel"><h2>🏰 قلعة الشهادة</h2><div class="am-cols">${numIn('sBemN', 'عدد التحديات', s.bemCount, L.bemCount)}${numIn('sBemM', 'المدة بالدقائق', s.bemMinutes, L.bemMinutes)}</div>
        <h3>سلاسل لها تحدٍّ ثانٍ في القلعة</h3><p class="small-muted">كل سلسلة تعطي تحدياً واحداً، والمحدَّدة هنا تعطي تحدياً إضافياً، ثم يُكمَّل العدد عشوائياً.</p><div class="checks">${series().map(x => `<label class="check"><input type="checkbox" data-heavy value="${x.id}" ${s.heavy.includes(x.id) ? 'checked' : ''}> ${two(+x.id.slice(1))} ${esc(x.short)}</label>`).join('')}</div>
        <p class="note" id="sSum"></p></section>
      <section class="panel"><h2>🎮 المهمات</h2><div class="am-cols">${numIn('sMis', 'تحديات المهمة', s.missionSize, L.missionSize)}${numIn('sHearts', 'القلوب', s.hearts, L.hearts)}${powers.map(([k, t]) => numIn('sP-' + k, t, s.powers[k], L.power)).join('')}</div></section>
      <section class="panel"><h2>📢 الإعلان والترتيب</h2><label class="check"><input type="checkbox" id="sRk" ${s.rankingOpen !== false ? 'checked' : ''}> ترتيب القلعة مفتوح (تُرسل المحاولة الأولى)</label>
        <label>إعلان أعلى خريطة المتوسط (فارغ = مخفي)<input id="sAn" maxlength="200" value="${esc(s.announcement || '')}"></label><p class="small-muted">غيّرت عدد التحديات أو المدة أثناء منافسة؟ صفّر الترتيب من «قائمة الأوائل» حتى تبقى المقارنة عادلة.</p></section>
      <section class="panel"><h2>ألقاب علامة القلعة (من 20)</h2><p class="muted">يجب أن يبدأ أحدها من 0.</p><div class="trow h" style="--cols:4"><span>من العلامة</span><span>الرمز</span><span>اللقب</span><span></span></div><div data-list="rank">${B.ranks.map(r => ladderRow(r, 'rank')).join('')}</div><button type="button" class="btn" data-am="addRow" data-t="rank">＋ لقب</button></section>
      <section class="panel"><h2>المسارات الثلاثة</h2>${[1, 2, 3].map(d => `<div class="am-cols" data-track="${d}">${input('name', `اسم المسار ${d}`, B.tracks[d].name, 'maxlength="40"')}${input('goal', 'هدفه', B.tracks[d].goal, 'maxlength="60"')}</div>`).join('')}</section>
      <section class="panel"><h2>ألقاب نقاط الخبرة (XP)</h2><p class="muted">يجب أن يبدأ أحدها من 0.</p><div class="trow h" style="--cols:4"><span>من XP</span><span>الرمز</span><span>اللقب</span><span></span></div><div data-list="xp">${B.xpTitles.map(r => ladderRow(r, 'xp')).join('')}</div><button type="button" class="btn" data-am="addRow" data-t="xp">＋ لقب</button></section>
      <section class="panel"><h2>🎖 الأوسمة</h2><p class="small-muted">تعدّل رمز الوسام واسمه وعبارته؛ شرط منحه ثابت في اللعبة، فلا تغيّر معناه.</p>${Object.entries(B.badges).map(([k, b]) => `<div class="am-cols" data-badge="${k}">${input('icon', 'الرمز', b.icon, 'maxlength="8"')}${input('name', 'الاسم', b.name, 'maxlength="40"')}${input('hint', 'كيف يُنال', b.hint, 'maxlength="100"')}</div>`).join('')}</section>
      </div>
      ${C().canEdit() ? '<div class="sticky-save"><button class="btn gold" data-am="saveSettings">💾 حفظ الإعدادات</button><button class="btn ghost danger" data-am="resetSettings">↩ استرجاع الأصل</button></div>' : ''}`);
    const sum = () => { const n = +$('#sBemN').value, m = +$('#sBemM').value, act = B.activeBank().length; $('#sSum').textContent = `يراها التلميذ: ${n} تحدياً من السلاسل الـ 14 • ${m} دقيقة • علامة من 20 — أي ${Math.round(m * 60 / Math.max(1, n))} ثانية لكل تحدٍّ. المفعّل في البنك: ${act}.`; };
    $('#amSet').addEventListener('input', sum); sum();
  }
  /* الترتيب يدخل في بناء أوراق القلعة: نحافظ على ترتيب القائمة الحالية ونضيف الجديد في آخرها */
  const heavyList = on => [...B.settings.heavy.filter(x => on.includes(x)), ...on.filter(x => !B.settings.heavy.includes(x))];
  const readSettings = () => {
    const errors = [], intIn = (id, [a, b], t) => { const v = Number($('#' + id).value); if (!Number.isInteger(v) || v < a || v > b || $('#' + id).value === '') errors.push(`${t}: عدد صحيح بين ${a} و${b}.`); return v; };
    const L = A.LIMITS;
    const st = {
      bemCount: intIn('sBemN', L.bemCount, 'عدد تحديات القلعة'), bemMinutes: intIn('sBemM', L.bemMinutes, 'مدة القلعة'), missionSize: intIn('sMis', L.missionSize, 'تحديات المهمة'), hearts: intIn('sHearts', L.hearts, 'القلوب'),
      powers: Object.fromEntries(['labib', 'nuha', 'dhaki'].map(k => [k, intIn('sP-' + k, L.power, 'قوى الأبطال')])),
      heavy: heavyList($$('[data-heavy]').filter(c => c.checked).map(c => c.value)), rankingOpen: $('#sRk').checked, announcement: $('#sAn').value.trim().slice(0, 200),
    };
    const ladder = (t, label) => {
      const list = $$(`[data-row="${t}"]`).map(r => ({ min: num($('[data-k=min]', r).value), icon: $('[data-k=icon]', r).value.trim() || '⭐', title: $('[data-k=title]', r).value.trim() })).filter(x => x.title);
      if (list.some(x => Number.isNaN(x.min) || x.min < 0 || (t === 'rank' && x.min > 20))) errors.push(`${label}: قيمة غير صالحة.`);
      if (!list.some(x => x.min === 0)) errors.push(`${label}: يجب أن يبدأ أحدها من 0.`);
      if (new Set(list.map(x => x.min)).size !== list.length) errors.push(`${label}: لقبان لهما العتبة نفسها.`);
      return list;
    };
    const group = (attr, keys, label) => Object.fromEntries($$(`[data-${attr}]`).map(r => { const o = Object.fromEntries(keys.map(k => [k, $(`[data-k="${k}"]`, r).value.trim()])); if (keys.some(k => !o[k])) errors.push(`${label}: لا تترك حقلاً فارغاً.`); return [r.dataset[attr], o]; }));
    const ranks = ladder('rank', 'ألقاب القلعة').sort((a, b) => b.min - a.min), xp = ladder('xp', 'ألقاب الخبرة').sort((a, b) => a.min - b.min);
    st.tracks = group('track', ['name', 'goal'], 'المسارات'); st.badges = group('badge', ['icon', 'name', 'hint'], 'الأوسمة'); st.xpTitles = xp;
    return { st, ranks, errors: [...new Set(errors)] };
  };
  /* نحفظ ما اختلف عن الأصل فقط */
  const settingsDiff = st => {
    const D = A.defaults, def = B.defaults.settings;
    const base = { bemCount: def.bemCount, bemMinutes: def.bemMinutes, missionSize: def.missionSize, hearts: def.hearts, powers: def.powers, heavy: def.heavy, rankingOpen: def.rankingOpen, announcement: def.announcement,
      tracks: Object.fromEntries(Object.entries(D.tracks).map(([k, t]) => [k, { name: t.name, goal: t.goal }])), badges: Object.fromEntries(Object.entries(D.badges).map(([k, b]) => [k, { icon: b.icon, name: b.name, hint: b.hint }])),
      xpTitles: D.xpTitles.map(x => ({ min: x.min, icon: x.icon, title: x.title })) };
    return A.diff(base, st);
  };
  const plainRanks = list => list.map(r => ({ min: r.min, icon: r.icon, title: r.title })).sort((a, b) => b.min - a.min);

  /* =====================================================================
     6) النسخ الاحتياطي
     ===================================================================== */
  function backup() {
    C().frame(`${C().readOnly()}<section class="panel"><h2>التصدير (4 متوسط)</h2><p class="muted">«تعديلاتي» هو ما تحفظه البوابة فوق المحتوى الأصلي، و«البنك كاملاً» كل التحديات كما يراها التلميذ.</p>
        <div class="row wrap"><button class="btn gold" data-am="expContent">تصدير تعديلاتي</button><button class="btn" data-am="expBank">تصدير البنك كاملاً</button></div></section>
      ${C().canEdit() ? `<section class="panel"><h2>الاستيراد</h2><label>ملف JSON<input type="file" id="amImp" accept="application/json,.json"></label>
        <p class="small-muted">ملف تعديلات صدّرته من هنا (يُدمج)، أو قائمة تحديات جديدة. الحقول حسب النوع: qcm: o — tf: a, trap — num: a, unit, traps — order: steps — match: pairs — bins: bins, items — spot: lines, bad, fix — plot: board, show, goal.</p>
        <pre dir="ltr" class="small-muted" style="white-space:pre-wrap">[{ "skill": "s01.pgcd", "d": 1, "k": "num", "q": "احسب $\\\\mathrm{PGCD}(30\\\\,;\\\\,12)$.", "a": 6, "traps": { "3": "ليس الأكبر." }, "ex": "$30 = 12 \\\\times 2 + 6$ ثم $12 = 6 \\\\times 2 + 0$، إذن القاسم هو 6." }]</pre><div id="amImpR"></div></section>
      <section class="panel"><h2>منطقة الخطر</h2><p class="muted">إلغاء كل تعديلات المتوسط (التحديات والسلاسل والإعدادات) والرجوع إلى المحتوى الأصلي. لا يمس الترتيب.</p><button class="btn danger" data-am="resetAll">↩ إلغاء كل التعديلات</button></section>` : ''}`);
    const f = $('#amImp'); if (f) f.addEventListener('change', async () => { const file = f.files[0]; if (!file) return; let data; try { data = JSON.parse(await file.text()); } catch { $('#amImpR').innerHTML = '<p class="err">الملف ليس JSON صالحاً.</p>'; return; } await importData(data); f.value = ''; });
  }
  /* يتحقق من تحديات مستوردة ويفرز الصالح منها */
  const checkImport = data => {
    const rows_ = [], errs = [];
    const add = (id, skill, enabled, d, core, label) => {
      if (d == null) { if (core) rows_.push({ id, skill: skill || core.skill, enabled, data: null }); else errs.push(`${label}: بلا محتوى.`); return; }
      if (core && core.gen) { rows_.push({ id, skill: core.skill, enabled, data: null }); return; }
      const b = A.build(id, skill, d, core);
      const bad = [...b.errors, ...(b.item ? A.texts(b.item).flatMap(([, s]) => B.texErrors(s)) : [])];
      if (!/^[\w.-]{2,40}$/.test(id)) bad.push('معرّف غير صالح.');
      if (bad.length) errs.push(`${label}: ${[...new Set(bad)].join(' • ')}`); else rows_.push({ id, skill, enabled, data: toData({ ...b.item, figSpec: d.fig }) });
    };
    if (Array.isArray(data)) data.forEach((x, i) => {
      const id = x && x.id && !B.coreIds.has(x.id) ? String(x.id) : `am-${Date.now().toString(36)}-${i}`;
      if (!x || x.generated) return;
      add(id, x.skill, x.enabled !== false, x, null, `التحدي ${i + 1}`);
    });
    else Object.entries((data && data.questions) || {}).forEach(([id, r]) => add(id, r.skill, r.enabled !== false, r.data || null, B.coreBank.find(q => q.id === id) || null, id));
    return { rows: rows_, errs };
  };
  async function importData(data) {
    const out = $('#amImpR'), isFile = data && !Array.isArray(data) && (data.questions || data.book || data.settings || data.ranks);
    if (!Array.isArray(data) && !isFile) { out.innerHTML = '<p class="err">صيغة الملف غير معروفة.</p>'; return; }
    /* المهارات المضافة في الملف يجب أن توجد قبل التحقق من تحدياتها */
    if (isFile && data.book) B.contentAdapter({ ...B.content, book: data.book });
    const { rows: list, errs } = checkImport(data);
    const report = errs.length ? `<div class="errs"><b>لم تُستورد:</b><ul>${errs.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>` : '';
    const extra = isFile ? ['book', 'settings', 'ranks'].filter(k => data[k]) : [];
    if ((!list.length && !extra.length) || !confirm(`سيُدمج ${list.length} تعديلاً على التحديات${extra.length ? ' مع خريطة الكتاب/الإعدادات' : ''}${errs.length ? ` (ويُتجاهل ${errs.length})` : ''}. متابعة؟`)) { await C().ops.reload(); backup(); $('#amImpR').innerHTML = report || '<p class="note">لم يُستورد شيء.</p>'; return; }
    const ok = await C().run(async () => { for (const k of extra) await C().ops.putSetting(k, data[k]); if (list.length) await C().ops.putQuestions(list); }, 'تم الاستيراد ✔');
    if (ok) $('#amImpR').innerHTML = report || '<p class="note ok">تم الاستيراد.</p>';
  }

  /* =====================================================================
     الأحداث
     ===================================================================== */
  const ROW = { trap: () => trapRow(), pair: () => pairRow(), item: () => itemRow(), rank: () => ladderRow({ min: 0, icon: '⭐' }, 'rank'), xp: () => ladderRow({ min: 0, icon: '⭐' }, 'xp') };
  const toggle = async q => {
    const cur = (B.content.questions || {})[q.id] || {}, row = { skill: cur.skill || q.skill, data: cur.data || null, enabled: q.enabled === false };
    if (!q.custom && !cur.data && row.enabled) await C().run(() => C().ops.dropQuestion(q.id), 'فُعِّل التحدي ✔');
    else await C().run(() => C().ops.putQuestion(q.id, row), row.enabled ? 'فُعِّل التحدي ✔' : 'عُطِّل التحدي');
    bank();
  };
  const WRITE = ['new', 'edit', 'dup', 'genCopy', 'toggle', 'revert', 'del', 'save', 'saveBook', 'resetBook', 'saveSettings', 'resetSettings', 'resetAll'];
  const ACT = {
    series: el => { Object.assign(F, { s: el.dataset.s, d: '', k: '', st: '', q: '', page: 0 }); C().show('bank'); },
    page: el => { F.page = +el.dataset.p; bank(); window.scrollTo(0, 0); },
    try: el => { const q = byId(el.dataset.id); if (q) tryDialog(q); },
    new: () => { const sid = F.s || series()[0].id, skill = Object.keys(B.book.skills).find(k => B.book.skills[k].s === sid), k = F.k || 'qcm'; editor({ id: `am-${Date.now().toString(36)}`, skill, enabled: true, q: { ...clone(BLANK[k]), k, d: +F.d || 1, q: '', ex: '' }, core: null, isNew: true }); },
    edit: el => openEdit(el.dataset.id),
    dup: el => { const q = byId(el.dataset.id); if (q) copyOf(q, 1); },
    genCopy: el => { const q = byId(el.dataset.id); if (!q) return; copyOf(q, 1 + Math.floor(Math.random() * 1e6)); C().toast('نسخة جديدة من التحدي المولَّد: راجعها ثم احفظها.'); },
    toggle: el => { const q = byId(el.dataset.id); if (q) toggle(q); },
    revert: async el => { if (!confirm('استرجاع التحدي الأصلي؟')) return; await C().run(() => C().ops.dropQuestion(el.dataset.id), 'استُرجع الأصل ✔'); bank(); },
    del: async el => { if (!confirm('حذف هذا التحدي نهائياً؟')) return; await C().run(() => C().ops.dropQuestion(el.dataset.id), 'حُذف التحدي'); bank(); },
    save: () => save(),
    back: () => { if (E && JSON.stringify(state()) !== E.initial && !confirm('تغادر دون حفظ؟ (تبقى المسودة على هذا الجهاز)')) return; E = null; C().show('bank'); },
    replay: () => { E.seed += 1; refresh(); },
    phone: el => { const on = $('#amPv').classList.toggle('phone'); el.textContent = on ? '💻 حاسوب' : '📱 هاتف'; refresh(); },
    restore: () => { const d = E.draft, base = E; editor({ ...base, skill: d.skill, enabled: d.enabled, q: d.q, cache: {} }, base.initial); C().toast('استُرجعت المسودة.'); },
    dropDraft: () => { LS.del(E.draftKey); $('#amRestore').innerHTML = ''; },
    addRow: el => { const t = el.dataset.t; $(`[data-list="${t}"]`).insertAdjacentHTML('beforeend', ROW[t]()); if ($('#amEd')) changed(); },
    rmRow: el => { el.closest('[data-row]').remove(); if ($('#amEd')) changed(); },
    addSkill: el => {
      const box = el.closest('[data-series]'), sid = box.dataset.series, inp = $('[data-newskill]', box), s = inp.value.trim().toLowerCase(), id = `${sid}.${s}`;
      if (!/^[a-z0-9]{1,12}$/.test(s)) return C().toast('المعرّف: حروف إنجليزية صغيرة وأرقام (12 على الأكثر).', true);
      if ($(`[data-skill="${id}"]`)) return C().toast('المهارة موجودة.', true);
      $('[data-skills]', box).insertAdjacentHTML('beforeend', skillRow(id, { name: '', tip: '', trap: '' }, true)); inp.value = ''; $(`[data-skill="${id}"] [data-k=name]`).focus();
    },
    rmSkill: el => { const r = el.closest('[data-skill]'), id = r.dataset.skill; if (B.bank.some(q => q.skill === id) || B.book.games.some(g => g.skill === id)) return C().toast('لا تُحذف مهارة لها تحديات أو ألعاب: انقلها أولاً.', true); r.remove(); },
    saveBook: async () => {
      const bk = readBook(), i = bookIssues(bk);
      if (i.errors.length) { bookCheck(); return C().toast(i.errors[0], true); }
      if (i.warnings.length && !confirm(`ملاحظات:\n• ${i.warnings.join('\n• ')}\n\nهل تحفظ؟`)) return;
      Object.values(bk.regions).forEach(r => { r.color = r.color.toLowerCase(); });
      const diff = A.diff(bookShape(B.defaults.book), bk);
      if (await C().run(() => (diff ? C().ops.putSetting('book', diff) : C().ops.dropSetting('book')), 'حُفظت السلاسل والروابط ✔')) book();
    },
    resetBook: async () => { const custom = B.bank.some(q => !B.defaults.book.skills[q.skill]); if (!confirm('استرجاع أسماء السلاسل وصفحاتها ومهاراتها وألعابها الأصلية؟' + (custom ? '\nتنبيه: تحدياتك المربوطة بمهارات أضفتها ستظهر «معطوبة» حتى تنقلها.' : ''))) return; await C().run(() => C().ops.dropSetting('book'), 'استُرجع الأصل'); book(); },
    saveSettings: async () => {
      const { st, ranks, errors } = readSettings();
      if (errors.length) return C().toast(errors[0], true);
      const active = B.activeBank().length;
      if (st.bemCount > active && !confirm(`المفعّل في البنك ${active} تحدياً فقط، أقل من عدد القلعة. متابعة؟`)) return;
      const diff = settingsDiff(st), same = JSON.stringify(plainRanks(ranks)) === JSON.stringify(plainRanks(B.defaults.ranks));
      if (await C().run(async () => { await (diff ? C().ops.putSetting('settings', diff) : C().ops.dropSetting('settings')); await (same ? C().ops.dropSetting('ranks') : C().ops.putSetting('ranks', ranks)); }, 'حُفظت الإعدادات ✔')) settings();
    },
    resetSettings: async () => { if (!confirm('استرجاع إعدادات المتوسط وألقابه وأوسمته الأصلية؟')) return; await C().run(async () => { await C().ops.dropSetting('settings'); await C().ops.dropSetting('ranks'); }, 'استُرجع الأصل'); settings(); },
    qrSvg: async el => { try { await loadQR(); } catch { return C().toast('تعذّر تحميل مولّد الرموز.', true); } saveBlob(`bayan-4am-qr-${el.dataset.id}.svg`, new Blob([qrSvg(el.dataset.url, 600)], { type: 'image/svg+xml' })); },
    qrPng: async el => {
      try { await loadQR(); } catch { return C().toast('تعذّر تحميل مولّد الرموز.', true); }
      const m = qrMatrix(el.dataset.url), w = m.n + 8, px = Math.ceil(1000 / w), c = document.createElement('canvas'); c.width = c.height = w * px;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
      for (let r = 0; r < m.n; r++) for (let k = 0; k < m.n; k++) if (m.dark(r, k)) g.fillRect((k + 4) * px, (r + 4) * px, px, px);
      c.toBlob(b => saveBlob(`bayan-4am-qr-${el.dataset.id}.png`, b), 'image/png');
    },
    copy: async el => { try { await navigator.clipboard.writeText(el.dataset.url); C().toast('نُسخ الرابط ✔'); } catch { C().toast(el.dataset.url); } },
    expContent: () => C().download(`bayan-4am-content-${C().stamp()}.json`, C().cloud ? B.content : B.localContent()),
    expBank: () => C().download(`bayan-4am-bank-${C().stamp()}.json`, B.bank.map(q => (q.gen ? { id: q.id, skill: q.skill, generated: true, enabled: q.enabled !== false } : { id: q.id, skill: q.skill, enabled: q.enabled !== false, ...toData(q) }))),
    resetAll: async () => { if (prompt('سيُلغى كل تعديل على المتوسط. للتأكيد اكتب: إلغاء') !== 'إلغاء') return; await C().run(() => C().ops.resetAll(), 'عاد المتوسط إلى محتواه الأصلي'); backup(); },
  };
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-am]'); if (!el || el.disabled) return;
    const a = el.dataset.am, f = ACT[a]; if (!f) return;
    e.preventDefault();
    if (WRITE.includes(a) && !C().canEdit()) return C().toast('صلاحياتك لا تسمح بالتعديل.', true);
    if (a === 'save' || a.startsWith('save')) { el.disabled = true; try { await f(el); } finally { el.disabled = false; } } else f(el);
  });

  const VIEWS = { dash, bank, book, qr, settings, backup };
  window.BayanAdmin4am = { VIEWS, render: t => { E = null; VIEWS[t](); }, checkImport, parseItems, itemLine, bookShape };
})();
