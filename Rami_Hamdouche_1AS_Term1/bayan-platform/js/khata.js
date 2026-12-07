/* «اصطد الخطأ» — تحدٍّ أسبوعي: اضغط على السطر الخاطئ في حلّ قصير.
   • أول محاولة فقط تُحتسب (محلياً وفي الخادم عبر khata_vote) لنعرض «وجده x% من N».
   • السلسلة: عدد الأسابيع المتتالية التي اصطدت فيها الخطأ من أول محاولة.
   • ?c=<معرّف> يفتح تحدياً بعينه (للمشاركة)، وإلا فتحدّي الأسبوع الحالي.
   • المحتوى: الأصل في khata-data.js + تعديلات البوابة (khata-content.js: إضافة وتعديل وإخفاء وجدولة).
   • ?draft=1: معاينة مسودة المحرّر في البوابة (لا تُحتسب ولا تُحفظ ولا تُرسل للخادم). */
(() => {
  'use strict';
  const W = window.BayanWaraqa, { el, render } = W;
  const $ = (s) => document.querySelector(s);
  const K = window.BAYAN_KHATA_API;
  const CORE = window.BAYAN_KHATA || [];
  const LS = 'bayan.khata.v1';
  const START = window.BAYAN_KHATA_START;
  const weekNo = K.weekNo(START);
  const PREVIEW = new URLSearchParams(location.search).has('draft');
  let ALL = [], weekOf = () => null;           // تُضبط في setup() من الأصل + التعديلات
  let S; try { S = JSON.parse(localStorage.getItem(LS) || '{}'); } catch { S = {}; }
  S.done = S.done || {};                       // id → {first: رقم السطر, ok: bool, week}
  if (PREVIEW) S = { done: {} };               // المعاينة لا تلمس تقدّم التلميذ
  const save = () => { if (PREVIEW) return; try { localStorage.setItem(LS, JSON.stringify(S)); } catch { /* */ } };
  const LEVELS = K.LEVELS;
  const link = (id) => `https://albayan-math.vercel.app/khata.html?c=${id}`;

  function streak() {
    let n = 0;
    for (let w = weekNo; w >= 0; w--) { const f = weekOf(w); if (!f) break; const d = S.done[f.id]; if (d && d.ok) n++; else if (w !== weekNo || d) break; }
    return n;
  }
  function me() {
    const ids = Object.keys(S.done), ok = ids.filter((i) => S.done[i].ok).length;
    $('#kh-me').replaceChildren(
      el('div', {}, el('b', {}, String(ok)), el('small', {}, 'خطأً اصطدته')),
      el('div', {}, el('b', {}, String(ids.length)), el('small', {}, 'تحدياً حاولته')),
      el('div', {}, el('b', {}, '🔥 ' + streak()), el('small', {}, 'أسابيع متتالية')));
  }

  function card(c, isNow) {
    const d = S.done[c.id];
    const box = el('section', { class: 'panel kh-card' });
    const stats = el('p', { class: 'kh-stats' });
    const showStats = (r) => {
      if (!r || !r.n) return;
      stats.textContent = `وجده ${Math.round(r.found / r.n * 100)}% من ${r.n} مشاركاً من أول محاولة.`;
    };
    const paint = () => {
      const st = S.done[c.id];
      const solved = !!st;
      box.replaceChildren(
        el('p', { class: 'kicker kh-kick' }, [isNow ? 'تحدّي هذا الأسبوع' : null, LEVELS[c.level], c.topic].filter(Boolean).join(' · ')),
        el('div', { class: 'kh-task', html: render(c.task) }),
        el('ol', { class: 'kh-steps' }, c.steps.map((s, i) => el('li', {},
          el('button', { type: 'button', class: 'kh-step' + (solved ? (i === c.wrong ? ' wrong' : st.first === i ? ' miss' : '') : ''),
            disabled: solved, 'aria-label': `السطر ${i + 1}`, onclick: () => pick(i), html: render(s) })))),
        solved ? el('div', { class: 'kh-verdict ' + (st.ok ? 'ok' : 'no') },
          el('b', {}, st.ok ? '🎯 أصبت من أول محاولة!' : `❌ اخترت السطر ${st.first + 1}، والخطأ في السطر ${c.wrong + 1}.`),
          el('p', {}, el('b', {}, 'الفخّ: '), el('span', { html: render(c.trap) })),
          el('p', {}, el('b', {}, 'لماذا؟ '), el('span', { html: render(c.why) })),
          el('p', {}, el('b', {}, 'الصواب: '), el('span', { html: render(c.fix) })),
          stats,
          el('div', { class: 'row' }, el('button', { class: 'btn teal', type: 'button', onclick: () => share(c, st.ok) }, '📤 تحدَّ زملاءك'))) :
          el('p', { class: 'small muted' }, 'اضغط على السطر الخاطئ. المحاولة الأولى هي التي تُحتسب.'));
      if (solved && !PREVIEW) W.api('khata_stats', { p_challenge: c.id }).then(showStats).catch(() => {});
    };
    const pick = (i) => {
      if (S.done[c.id]) return;
      const ok = i === c.wrong;
      S.done[c.id] = { first: i, ok, week: weekNo, at: Date.now() }; save();
      paint(); me(); archive();
      if (!PREVIEW) W.api('khata_vote', { p_challenge: c.id, p_device: W.device(), p_line: i, p_correct: ok }).then(showStats).catch(() => {});
    };
    if (d === undefined || d) paint();
    return box;
  }

  async function share(c, ok) {
    const text = `${ok ? 'اصطدت الخطأ 🎯' : 'وقعت في الفخ 😅'} في تحدّي «${c.topic}» على منصة البيان. هل تجده من أول محاولة؟`;
    try {
      if (navigator.share) await navigator.share({ title: 'اصطد الخطأ', text, url: link(c.id) });
      else { await navigator.clipboard.writeText(`${text}\n${link(c.id)}`); alert('نُسخ النص مع الرابط.'); }
    } catch { /* أُلغي */ }
  }

  function archive() {
    const past = [], cur = weekOf(weekNo);
    for (let w = weekNo - 1; w >= 0 && past.length < ALL.length - 1; w--) { const c = weekOf(w); if (c && c !== cur && !past.includes(c)) past.push(c); }
    // قبل أن تتراكم الأسابيع: نعرض بقية البنك للتدرّب
    const rest = ALL.filter((c) => c !== cur && !past.includes(c));
    $('#kh-arch').replaceChildren(...[...past, ...rest].map((c) => {
      const d = S.done[c.id];
      return el('a', { class: 'panel kh-mini' + (d ? (d.ok ? ' ok' : ' no') : ''), href: `?c=${c.id}` },
        el('b', {}, d ? (d.ok ? '🎯' : '❌') : '❔'), el('span', {}, c.topic), el('small', {}, `${LEVELS[c.level]} · ${c.trap.replace(/\$[^$]*\$/g, '…')}`));
    }));
  }

  // الأستاذ: نص جاهز للمجموعة (المسألة والأسطر دون الإجابة)
  $('#kh-teacher').addEventListener('click', async (e) => {
    const c = weekOf(weekNo); if (!c) return;
    const plain = (s) => s.replace(/\$([^$]*)\$/g, '$1').replace(/\\(dfrac|frac)\{([^}]*)\}\{([^}]*)\}/g, '($2)/($3)')
      .replace(/\\displaystyle|\\left|\\right|\\big|\\,/g, '').replace(/\\mathrm\{e\}/g, 'e').replace(/\\mathbb\{R\}/g, 'ℝ').replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, '');
    const text = `🎯 اصطد الخطأ — تحدّي الأسبوع (${c.topic})\n${plain(c.task)}\n\n` + c.steps.map((s, i) => `${i + 1}) ${plain(s)}`).join('\n')
      + `\n\nأي سطر خاطئ؟ أجب من أول محاولة هنا 👇\n${link(c.id)}`;
    try { await navigator.clipboard.writeText(text); e.target.textContent = 'نُسخ ✓ الصقه في المجموعة'; } catch { e.target.textContent = 'تعذّر النسخ'; }
  });

  /* الأصل + التعديلات → قائمة ما يراه التلميذ الآن، ثم الرسم */
  let shown = '';
  function setup(overlay) {
    const m = K.merge(CORE, overlay);
    ALL = K.visible(m.list);
    weekOf = (w) => K.featured(ALL, START, w);
    const want = new URLSearchParams(location.search).get('c');
    const cur = weekOf(weekNo), chosen = ALL.find((c) => c.id === want);
    const now = chosen || cur;
    const sig = JSON.stringify([ALL.map((c) => [c.id, c.topic, c.wrong, c.steps]), cur && cur.id, now && now.id]);
    if (sig === shown) return; shown = sig;
    if (!now) { $('#kh-now').replaceChildren(el('p', { class: 'panel muted' }, 'لا يوجد تحدٍّ منشور الآن. عُد قريباً.')); me(); archive(); return; }
    $('#kh-now').replaceChildren(card(now, !chosen || now === cur));
    me(); archive();
  }
  if (PREVIEW) {
    /* معاينة المسودة كما يراها التلميذ: بطاقة واحدة بلا ترويسة ولا أرشيف */
    document.body.classList.add('kh-preview');
    document.head.append(el('meta', { name: 'robots', content: 'noindex' }));
    let d = null; try { d = JSON.parse(localStorage.getItem(K.LS_DRAFT) || 'null'); } catch { /* */ }
    const c = d && Array.isArray(d.steps) && d.steps.length ? { id: 'draft', ...d } : null;
    ALL = c ? [c] : [];
    $('#kh-now').replaceChildren(c ? card(c, true) : el('p', { class: 'panel muted' }, 'أكمل بيانات التحدي لتظهر المعاينة.'));
    return;
  }
  setup(K.cached());                                       // فوراً: آخر ما عرفناه (يعمل دون اتصال)
  K.load().then((o) => { if (o) setup(o); });              // ثم تحديث من الخادم إن اختلف
})();
