/* =====================================================================
   منصة البيان — خادم «الباك الأبيض» المحاكى (الوضع المحلي فقط)
   يحاكي دوال Supabase في supabase/004_live_events.sql حرفياً، لتجربة
   الموعد دون قاعدة بيانات. يُحمَّل فقط حين تكون المنصة غير مربوطة.
   ?demo=soon | live | ended | reset  ⟸ يجهّز موعداً تجريبياً.
   ===================================================================== */
window.BayanLiveMock = (() => {
  'use strict';
  const KEY = 'bayan.live.mock';
  const rd = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || { events: [], entries: [] }; } catch { return { events: [], entries: [] }; } };
  const wr = db => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* */ } };
  const now = () => Date.now();
  const iso = t => new Date(t).toISOString();
  const endOf = e => Date.parse(e.starts_at) + e.duration_min * 60000;
  const norm = t => String(t || '').trim().replace(/\s+/g, ' ');
  const fail = c => { const e = new Error(c); e.status = 400; throw e; };
  const pub = (db, id) => db.events.find(e => e.id === id && e.published) || fail('BAYAN_EVENT_NOT_FOUND');
  const done = (db, id) => db.entries.filter(x => x.event_id === id && x.finished_at && !x.hidden);
  const cmp = (a, b) => b.score20 - a.score20 || a.duration_s - b.duration_s || (a.finished_at < b.finished_at ? -1 : 1);

  /* ---------- بيانات تجريبية ---------- */
  const NAMES = ['سارة.ب', 'أمين', 'ياسمين', 'محمد.ع', 'إيناس', 'رياض', 'هبة', 'أنيس', 'ملاك', 'عبد الرحمن', 'نسرين', 'وليد', 'شيماء', 'إسلام', 'دعاء', 'فارس', 'لينة', 'يوسف', 'مريم', 'زكرياء', 'آية', 'حمزة', 'رانيا', 'بلال'];
  const SCHOOLS = { 'الجزائر': ['ثانوية الإدريسي', 'ثانوية عمر راسم', 'ثانوية الأمير عبد القادر'], 'وهران': ['ثانوية لطفي', 'ثانوية الحياة'], 'قسنطينة': ['ثانوية رضا حوحو', 'ثانوية مالك حداد'], 'سطيف': ['ثانوية محمد قيرواني', 'ثانوية مالك بن نبي'], 'بسكرة': ['ثانوية العربي بن مهيدي'], 'تيزي وزو': ['ثانوية عميروش'] };
  function seedFake(db, ev, count) {
    const B = window.BAYAN, P = window.BayanPaper, r = P.rng(P.hash(ev.id));
    const wils = Object.keys(SCHOOLS), sts = ['se', 'se', 'se', 'm', 'tm'];
    for (let i = 0; i < count; i++) {
      const w = wils[Math.floor(r() * wils.length)], sc = SCHOOLS[w][Math.floor(r() * SCHOOLS[w].length)], st = sts[Math.floor(r() * sts.length)];
      const skill = 0.25 + r() * 0.7 + (sc.includes('الإدريسي') ? 0.1 : 0);
      const items = P.build(B, { seed: ev.seed, units: ev.units[st] || [], n: ev.n_questions, stream: st, personal: false });
      const ans = items.map(it => { const x = r(); const k = x < skill * (1.15 - it.d * 0.12) ? 0 : (x > 0.97 ? -1 : 1 + Math.floor(r() * 3)); return { q: it.id, s: it.skill, d: it.d, k }; });
      const g = P.grade(ans), dur = Math.round(ev.duration_min * 60 * (0.45 + r() * 0.55));
      db.entries.push({ id: db.entries.length + 1, event_id: ev.id, device_id: 'fake-' + i + '-' + ev.id, name: NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + (i + 1) : ''), wilaya: w, school: sc, stream: st,
        registered_at: ev.starts_at, joined_at: ev.starts_at, finished_at: iso(Date.parse(ev.starts_at) + dur * 1000), score20: g.score20, correct: g.correct, n: g.n, duration_s: dur, answers: ans, hidden: false });
    }
  }
  function demo(mode) {
    const B = window.BAYAN; let db = rd();
    if (mode === 'reset') { db = { events: [], entries: [] }; wr(db); return; }
    if (!mode && db.events.length) return;
    const units = { se: ['u0', 'u1', 'u2', 'u3'], m: ['u0', 'u1', 'u2', 'u3'], tm: ['u0', 'u1', 'u2', 'u3'] };
    const mk = (id, title, start, dur, n) => ({ id, level: '3as', title, note: 'موعد تجريبي (الوضع المحلي).', starts_at: iso(start), duration_min: dur, n_questions: n, units, seed: window.BayanPaper.hash(id) >>> 0, published: true, created_at: iso(now()) });
    db.events = db.events.filter(e => !e.id.startsWith('demo-'));
    db.entries = db.entries.filter(x => !x.event_id.startsWith('demo-'));
    const past = mk('demo-oct', 'الباك الأبيض الوطني — أكتوبر', now() - 20 * 86400000, 60, 12);
    db.events.push(past); seedFake(db, past, 60);
    if (mode === 'soon') db.events.push(mk('demo-next', 'الباك الأبيض الوطني — نوفمبر', now() + 75000, 20, 12));
    else if (mode === 'live') { const e = mk('demo-next', 'الباك الأبيض الوطني — نوفمبر', now() - 60000, 20, 12); db.events.push(e); seedFake(db, e, 0); }
    else if (mode === 'ended') { const e = mk('demo-next', 'الباك الأبيض الوطني — نوفمبر', now() - 21 * 60000, 20, 12); db.events.push(e); seedFake(db, e, 45); }
    else db.events.push(mk('demo-next', 'الباك الأبيض الوطني — نوفمبر', now() + 3 * 86400000 + 4 * 3600000, 60, 20));
    wr(db); void B;
  }

  /* ---------- الدوال (نفس أسماء وأشكال الخادم) ---------- */
  const F = {
    event_list({ p_level = '3as' }) {
      const db = rd();
      return { now: iso(now()), events: db.events.filter(e => e.published && e.level === p_level && endOf(e) > now() - 120 * 86400000)
        .sort((a, b) => (a.starts_at < b.starts_at ? -1 : 1)).map(e => {
          const xs = db.entries.filter(x => x.event_id === e.id && !x.hidden);
          return { id: e.id, title: e.title, note: e.note, starts_at: e.starts_at, ends_at: iso(endOf(e)), duration_min: e.duration_min, n_questions: e.n_questions, units: e.units,
            registered: xs.length, joined: xs.filter(x => x.joined_at).length, finished: xs.filter(x => x.finished_at).length,
            schools: new Set(xs.map(x => x.wilaya + '|' + x.school)).size, wilayas: new Set(xs.map(x => x.wilaya)).size };
        }) };
    },
    event_join({ p_event, p_device, p_name, p_wilaya, p_school, p_stream }) {
      const db = rd(), e = pub(db, p_event), ends = endOf(e);
      if (now() >= ends) fail('BAYAN_EVENT_CLOSED');
      if (!['se', 'm', 'tm'].includes(p_stream)) fail('BAYAN_BAD_STREAM');
      let r = db.entries.find(x => x.event_id === p_event && x.device_id === p_device);
      if (!r) { r = { id: db.entries.length + 1, event_id: p_event, device_id: p_device, registered_at: iso(now()), joined_at: null, finished_at: null, hidden: false }; db.entries.push(r); }
      if (!r.joined_at) Object.assign(r, { name: norm(p_name), wilaya: norm(p_wilaya), school: norm(p_school), stream: p_stream });
      if (now() >= Date.parse(e.starts_at) && !r.joined_at) r.joined_at = iso(now());
      wr(db);
      return { now: iso(now()), starts_at: e.starts_at, ends_at: iso(ends), n: e.n_questions, units: e.units, joined_at: r.joined_at, finished: !!r.finished_at,
        name: r.name, wilaya: r.wilaya, school: r.school, stream: r.stream, seed: now() >= Date.parse(e.starts_at) ? e.seed : null };
    },
    event_submit({ p_event, p_device, p_answers }) {
      const db = rd(), e = pub(db, p_event), ends = endOf(e), r = db.entries.find(x => x.event_id === p_event && x.device_id === p_device);
      if (!r || !r.joined_at) fail('BAYAN_NOT_JOINED');
      if (r.finished_at) return { now: iso(now()), ends_at: iso(ends), score20: r.score20, correct: r.correct, n: r.n, duration_s: r.duration_s, again: true };
      if (now() > ends + 180000) fail('BAYAN_EVENT_CLOSED');
      if (!Array.isArray(p_answers) || !p_answers.length || p_answers.length > e.n_questions) fail('BAYAN_BAD_ANSWERS');
      const g = window.BayanPaper.grade(p_answers);
      Object.assign(r, { finished_at: iso(now()), score20: g.score20, correct: g.correct, n: g.n, answers: p_answers,
        duration_s: Math.min(e.duration_min * 60, Math.max(1, Math.round((now() - Math.max(Date.parse(r.joined_at), Date.parse(e.starts_at))) / 1000))) });
      wr(db);
      return { now: iso(now()), ends_at: iso(ends), score20: r.score20, correct: r.correct, n: r.n, duration_s: r.duration_s };
    },
    event_me({ p_event, p_device }) {
      const db = rd(), e = pub(db, p_event), ends = endOf(e), r = db.entries.find(x => x.event_id === p_event && x.device_id === p_device);
      if (!r) return { now: iso(now()), ends_at: iso(ends), entry: null };
      const out = { now: iso(now()), ends_at: iso(ends), entry: { name: r.name, wilaya: r.wilaya, school: r.school, stream: r.stream, joined_at: r.joined_at, finished_at: r.finished_at, score20: r.score20, correct: r.correct, n: r.n, duration_s: r.duration_s, answers: r.answers, hidden: r.hidden } };
      if (now() >= ends && r.finished_at && !r.hidden) {
        const pool = done(db, p_event).filter(x => x.stream === r.stream), better = pool.filter(x => x.score20 > r.score20 || (x.score20 === r.score20 && x.duration_s < r.duration_s));
        out.ranks = { nat: 1 + better.length, nat_n: pool.length, wil: 1 + better.filter(x => x.wilaya === r.wilaya).length, wil_n: pool.filter(x => x.wilaya === r.wilaya).length,
          sch: 1 + better.filter(x => x.wilaya === r.wilaya && x.school === r.school).length, sch_n: pool.filter(x => x.wilaya === r.wilaya && x.school === r.school).length,
          avg: Math.round(100 * pool.reduce((a, x) => a + x.score20, 0) / pool.length) / 100, top_pct: Math.round(1000 * (1 + better.length) / Math.max(1, pool.length)) / 10 };
      }
      return out;
    },
    event_board({ p_event, p_stream = null, p_wilaya = null, p_limit = 100 }) {
      const db = rd(), e = pub(db, p_event);
      if (now() < endOf(e)) return { now: iso(now()), open: false };
      return { now: iso(now()), open: true, rows: done(db, p_event).filter(x => (!p_stream || x.stream === p_stream) && (!p_wilaya || x.wilaya === p_wilaya)).sort(cmp).slice(0, p_limit)
        .map(x => ({ name: x.name, wilaya: x.wilaya, school: x.school, stream: x.stream, score20: x.score20, duration_s: x.duration_s })) };
    },
    event_league({ p_event, p_kind = 'school', p_wilaya = null }) {
      const db = rd(), e = pub(db, p_event), cap = p_kind === 'wilaya' ? 300 : 30;
      if (now() < endOf(e)) return { now: iso(now()), open: false };
      const g = {};
      done(db, p_event).filter(x => !p_wilaya || x.wilaya === p_wilaya).forEach(x => { const k = x.wilaya + '|' + (p_kind === 'wilaya' ? '' : x.school); (g[k] = g[k] || { wilaya: x.wilaya, school: p_kind === 'wilaya' ? null : x.school, xs: [] }).xs.push(x); });
      return { now: iso(now()), open: true, cap, rows: Object.values(g).map(o => { const xs = o.xs.sort(cmp); return { wilaya: o.wilaya, school: o.school, n: xs.length, avg: Math.round(100 * xs.reduce((a, x) => a + x.score20, 0) / xs.length) / 100, pts: Math.round(10 * xs.slice(0, cap).reduce((a, x) => a + x.score20, 0)) / 10 }; })
        .sort((a, b) => b.pts - a.pts || b.avg - a.avg) };
    },
    event_schools({ p_wilaya }) {
      const c = {}; rd().entries.filter(x => x.wilaya === norm(p_wilaya) && !x.hidden && x.school).forEach(x => { c[x.school] = (c[x.school] || 0) + 1; });
      return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([school, n]) => ({ school, n }));
    },
    event_report({ p_event, p_wilaya, p_school }) {
      const db = rd(), e = pub(db, p_event);
      if (now() < endOf(e)) return { now: iso(now()), open: false };
      const all = done(db, p_event), mine = all.filter(x => x.wilaya === norm(p_wilaya) && x.school === norm(p_school)), q = {};
      mine.forEach(x => (x.answers || []).forEach(a => { const o = q[a.q] = q[a.q] || { q: a.q, s: a.s, n: 0, p: [0, 0, 0, 0, 0] }; o.n++; o.p[a.k === -1 ? 4 : a.k]++; }));
      Object.values(q).forEach(o => { let n = 0, ok = 0; all.forEach(x => (x.answers || []).forEach(a => { if (a.q === o.q) { n++; if (a.k === 0) ok++; } })); o.nat = n ? Math.round(1000 * ok / n) / 1000 : null; });
      return { now: iso(now()), open: true, students: mine.sort(cmp).map(x => ({ name: x.name, stream: x.stream, score20: x.score20, correct: x.correct, n: x.n, duration_s: x.duration_s })), questions: Object.values(q) };
    },
    event_paper({ p_event }) {
      const db = rd(), e = pub(db, p_event);
      if (now() < endOf(e)) fail('BAYAN_NOT_YET');
      return { now: iso(now()), seed: e.seed, units: e.units, n: e.n_questions };
    },
  };

  /* ---------- إدارة (للبوابة في الوضع المحلي) ---------- */
  const admin = {
    events: () => rd().events.slice().sort((a, b) => (a.starts_at < b.starts_at ? 1 : -1)),
    saveEvent(ev) { const db = rd(); const i = db.events.findIndex(e => e.id === ev.id); const base = i >= 0 ? db.events[i] : { seed: Math.floor(Math.random() * 4294967295), created_at: iso(now()) }; const x = { ...base, ...ev }; if (i >= 0) db.events[i] = x; else db.events.push(x); wr(db); return x; },
    dropEvent(id) { const db = rd(); db.events = db.events.filter(e => e.id !== id); db.entries = db.entries.filter(x => x.event_id !== id); wr(db); },
    entries: id => rd().entries.filter(x => x.event_id === id),
    patchEntries(pred, patch) { const db = rd(); db.entries.forEach(x => { if (pred(x)) Object.assign(x, patch); }); wr(db); },
    dropEntry(id) { const db = rd(); db.entries = db.entries.filter(x => x.id !== id); wr(db); },
  };

  async function call(fn, body) { await new Promise(r => setTimeout(r, 120)); if (!F[fn]) fail('Could not find the function'); return JSON.parse(JSON.stringify(F[fn](body || {}))); }
  return { call, demo, admin };
})();
