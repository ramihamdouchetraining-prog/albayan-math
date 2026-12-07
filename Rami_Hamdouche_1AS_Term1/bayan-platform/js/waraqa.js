/* =====================================================================
   «الورقة الذكية» — صفحة /w/<رمز>
   • التلميذ (دون اسم ولا حساب): ينتظر فتح التصحيح، ثم يصحّح ورقته عنصراً عنصراً بسلّم التنقيط
     (كاملة / نصف / لا شيء)، فتظهر علامته التقديرية ومتوسط القسم.
   • الأستاذ (/w/<رمز>#k=<مفتاح>): يفتح التصحيح أو يبرمجه، يعرض الرمز على السبورة، ويقرأ تقريراً
     مجهول الهوية: متوسط القسم، توزيع العلامات، نجاح كل تمرين، وأصعب عناصر سلّم التنقيط.
   ===================================================================== */
(() => {
  'use strict';
  const W = window.BayanWaraqa, { el, render } = W;
  const $ = (s, r = document) => r.querySelector(s);
  const main = $('#wq');
  const put = (...nodes) => main.replaceChildren(...nodes.flat().filter((x) => x != null));   // يتجاهل الأقسام الغائبة
  const fmt = (x) => (Math.round(x * 100) / 100).toString().replace('.', ',');
  const pathCode = (location.pathname.match(/\/w\/([A-Za-z0-9]{6})/i) || [])[1];
  const code = (pathCode || new URLSearchParams(location.search).get('c') || '').toUpperCase();
  const isDemo = code === 'DEMO26';                // ورقة المثال: تقرير ببيانات توضيحية
  const key = (isDemo ? 'demo' : '') || (location.hash.match(/k=([a-f0-9]+)/i) || [])[1] || (W.mine().find((p) => p.code === code) || {}).key;
  const asTeacher = !!key && !/[?&]eleve\b/.test(location.search);
  const LS = 'bayan.waraqa.marks.';
  let poll = null;

  const fail = (e) => put(el('div', { class: 'panel wq-msg' }, el('b', {}, W.message(e)),
    el('p', {}, el('a', { href: W.isLocal ? 'waraqa.html' : '/w/' }, 'أدخل رمزاً آخر'))));

  /* ------------------------------------------------ بلا رمز: أدخل الرمز + أوراقي */
  function home() {
    const inp = el('input', { maxlength: 6, dir: 'ltr', placeholder: 'AB3CD7', autocomplete: 'off', class: 'wq-codein' });
    const go = () => { const c = inp.value.trim().toUpperCase(); if (/^[A-Z0-9]{6}$/.test(c)) location.href = W.pageUrl(c); };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    const mine = W.mine();
    put(
      el('section', { class: 'hero ax-hero' }, el('p', { class: 'kicker' }, 'الورقة الذكية'),
        el('h1', {}, 'صحّح ورقتك بنفسك'),
        el('p', { class: 'lead' }, 'امسح رمز QR المطبوع في آخر ورقة الامتحان، أو اكتب رمز الورقة هنا. لا اسم ولا حساب: علامتك تبقى لك، وأستاذك يرى متوسط القسم فقط.')),
      el('div', { class: 'panel wq-enter' }, el('label', {}, 'رمز الورقة', inp), el('button', { class: 'btn gold', type: 'button', onclick: go }, 'ادخل')),
      mine.length ? el('h2', { class: 'sec' }, 'أوراقي (أستاذ)') : null,
      mine.length ? el('div', { class: 'wq-mine' }, mine.map((p) => el('a', { class: 'panel wq-minep', href: W.pageUrl(p.code, p.key) },
        el('b', { dir: 'ltr' }, p.code), el('span', {}, p.title), el('small', {}, [p.label, new Date(p.created).toLocaleDateString('ar-DZ')].filter(Boolean).join(' · '))))) : null,
      el('div', { class: 'panel' }, el('p', { class: 'small muted' }, el('a', { href: W.pageUrl('DEMO26') }, '📊 شاهد مثالاً لتقرير القسم'), ' · أستاذ؟ أنشئ ورقة ذكية من أي موضوع في ', el('a', { href: '/asatida.html' }, 'مكتبة المواضيع'),
        ' أو من ', el('a', { href: '/asatida-murakkib.html' }, 'مُركِّب المواضيع'), ' بزر «📱 ورقة ذكية».')));
  }

  /* ------------------------------------------------ التلميذ */
  async function student() {
    let p;
    try { p = await W.api('waraqa_get', { p_code: code }); } catch (e) { return fail(e); }
    document.title = `${p.title} — الورقة الذكية`;
    const head = el('section', { class: 'hero ax-hero wq-hero' }, el('p', { class: 'kicker' }, ['الورقة الذكية', p.label].filter(Boolean).join(' · ')),
      el('h1', {}, p.title), el('p', { class: 'lead' }, `رمز الورقة ${p.code}`));
    if (!p.open) {
      const when = p.opens_at ? `يُفتح تلقائياً ${new Date(p.opens_at).toLocaleString('ar-DZ', { dateStyle: 'medium', timeStyle: 'short' })}.` : 'يفتحه أستاذك بعد جمع الأوراق.';
      put(head, el('div', { class: 'panel wq-lock' }, el('div', { class: 'wq-lockic' }, '🔒'),
        el('b', {}, 'التصحيح مقفل الآن'), el('p', {}, when + ' ابقَ في هذه الصفحة: تتحدّث وحدها.'),
        el('p', { class: 'small muted' }, 'وفي الانتظار: ', el('a', { href: '/khata.html' }, 'اصطد خطأ الأسبوع 🎯'))));
      clearInterval(poll); poll = setInterval(async () => { try { const q = await W.api('waraqa_get', { p_code: code }); if (q.open) { clearInterval(poll); student(); } } catch { /* */ } }, 20000);
      return;
    }
    const exs = p.structure;
    const flat = exs.flatMap((e, ei) => e.items.map((it, ii) => ({ ...it, ei, ii })));
    const subjects = [...new Set(exs.map((e) => e.sname || ''))];
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(LS + code) || '{}'); } catch { /* */ }
    const marks = Array.isArray(saved.marks) && saved.marks.length === flat.length ? saved.marks : flat.map(() => undefined);
    let subject = saved.subject ?? (subjects.length > 1 ? null : subjects[0]);
    const store = () => { try { localStorage.setItem(LS + code, JSON.stringify({ marks, subject })); } catch { /* */ } };
    const active = (k) => subject == null || (exs[flat[k].ei].sname || '') === subject;
    const subTotal = () => flat.reduce((a, it, k) => a + (active(k) ? it.p : 0), 0);
    const score = () => flat.reduce((a, it, k) => a + (active(k) && marks[k] ? marks[k] : 0), 0);
    const done = () => flat.every((it, k) => !active(k) || marks[k] !== undefined);

    const bar = el('div', { class: 'wq-bar' });
    const list = el('div', { class: 'wq-list' });
    const paint = () => {
      const t = subTotal(), s = score(), n = flat.filter((_, k) => active(k)).length, m = flat.filter((_, k) => active(k) && marks[k] !== undefined).length;
      bar.replaceChildren(el('span', {}, `صحّحت ${m} من ${n} عنصراً`),
        el('b', {}, `${fmt(s)} / ${fmt(t)}`), t !== 20 && t ? el('small', {}, `(${fmt(s * 20 / t)} / 20)`) : '',
        el('button', { class: 'btn gold', type: 'button', disabled: !done(), onclick: submit }, 'أرسل علامتي'));
    };
    const itemRow = (it, k) => {
      const opts = [[it.p, '✓ كاملة'], ...(it.p >= 0.5 ? [[it.p / 2, '½ نصف']] : []), [0, '✗ لا شيء']];
      const row = el('div', { class: 'wq-item' + (marks[k] !== undefined ? ' set' : '') },
        el('div', { class: 'wq-it', html: render(it.t) }),
        el('div', { class: 'wq-ch', role: 'group', 'aria-label': 'علامتي في هذا العنصر' },
          el('span', { class: 'wq-p' }, `${fmt(it.p)} ن`),
          opts.map(([v, l]) => el('button', { type: 'button', 'aria-pressed': String(marks[k] === v),
            onclick: () => { marks[k] = v; store(); row.replaceWith(itemRow(it, k)); paint(); } }, l))));
      return row;
    };
    const paintList = () => {
      let k = 0;
      list.replaceChildren(...exs.map((e) => {
        const start = k; k += e.items.length;
        if (subject != null && (e.sname || '') !== subject) return null;
        return el('section', { class: 'panel wq-ex' },
          el('h3', {}, [e.sname, `التمرين (${fmt(e.points)} ن)`, e.title].filter(Boolean).join(' — ')),
          e.items.map((it, i) => itemRow(it, start + i)));
      }).filter(Boolean));
    };
    async function submit() {
      const payload = flat.map((it, k) => (active(k) ? (marks[k] ?? 0) : null));
      try {
        const r = await W.api('waraqa_submit', { p_code: code, p_device: W.device(), p_marks: payload });
        saved.sent = true; store();
        const t = subTotal(), on20 = t ? r.score * 20 / t : r.score;
        put(head, el('div', { class: 'panel wq-result' },
          el('p', { class: 'kicker' }, 'علامتك التقديرية'), el('div', { class: 'wq-big' }, fmt(on20), el('small', {}, ' / 20')),
          el('p', {}, r.n > 1 ? `متوسط القسم حتى الآن ${fmt(t ? r.avg * 20 / t : r.avg)} / 20 (${r.n} تلميذاً صحّحوا).` : 'أنت أول من صحّح ورقته في القسم.'),
          el('p', { class: 'small muted' }, 'هذه علامة تقديرية من تصحيحك الذاتي؛ العلامة الرسمية يضعها أستاذك. صحّح بصدق: تقرير القسم يساعد أستاذك على مراجعة ما يحتاجه الجميع.'),
          el('div', { class: 'row' }, el('button', { class: 'btn', type: 'button', onclick: () => student() }, 'راجع تصحيحي'),
            el('a', { class: 'btn teal', href: '/khata.html' }, '🎯 اصطد خطأ الأسبوع'),
            el('a', { class: 'btn', href: '/asatida.html#practice-help' }, 'تدرّب على مواضيع أخرى'))));
      } catch (e) { bar.append(el('span', { class: 'wq-err' }, W.message(e))); }
    }
    const intro = el('div', { class: 'panel wq-intro' },
      el('b', {}, 'كيف تصحّح؟'), el('p', {}, 'أمامك سلّم التنقيط عنصراً عنصراً. قارن كل عنصر بما كتبته في ورقتك، واختر بصدق: كاملة، نصف، أو لا شيء. لا يُطلب اسمك.'));
    const picker = subjects.length > 1 ? el('div', { class: 'panel wq-subj' }, el('b', {}, 'أي موضوع اخترت؟'),
      subjects.map((s) => el('button', { class: 'btn' + (subject === s ? ' gold' : ''), type: 'button',
        onclick: () => { subject = s; store(); student(); } }, s))) : null;
    put(head, intro, picker, subject == null && subjects.length > 1 ? null : list, subject == null && subjects.length > 1 ? null : bar);
    paintList(); paint();
  }

  /* ------------------------------------------------ الأستاذ */
  async function teacher() {
    let r;
    try { r = await W.api('waraqa_report', { p_code: code, p_key: key }); } catch (e) { return fail(e); }
    if (!isDemo) W.remember({ ...(W.mine().find((p) => p.code === code) || { created: new Date().toISOString() }), code, key, title: r.title, label: r.label });
    document.title = `لوحة القسم — ${r.title}`;
    const isOpen = r.opens_at && Date.parse(r.opens_at) <= Date.parse(r.now);
    const exs = r.structure, flat = exs.flatMap((e, ei) => e.items.map((it) => ({ ...it, ei })));
    const subjects = [...new Set(exs.map((e) => e.sname || ''))];
    const subTotal = subjects.length > 1 ? r.total / subjects.length : r.total;   // البكالوريا: كل موضوع على 20
    const on20 = (x) => (subTotal ? x * 20 / subTotal : x);
    const sums = r.item_sums || [], counts = r.item_counts || flat.map(() => r.n);
    const rate = (k) => (counts[k] ? sums[k] / (counts[k] * flat[k].p) : null);

    // التحكم
    const openBtn = el('button', { class: 'btn ' + (isOpen ? '' : 'gold'), type: 'button' }, isOpen ? '🔒 أقفل التصحيح' : '🔓 افتح التصحيح الآن');
    openBtn.addEventListener('click', async () => {
      openBtn.disabled = true;
      try { await W.api('waraqa_open', { p_code: code, p_key: key, p_at: isOpen ? null : new Date(Date.now() - 1000).toISOString() }); teacher(); }
      catch (e) { openBtn.textContent = W.message(e); }
    });
    const when = el('input', { type: 'datetime-local' });
    const sched = el('button', { class: 'btn', type: 'button' }, 'برمج الفتح');
    sched.addEventListener('click', async () => { if (!when.value) return; try { await W.api('waraqa_open', { p_code: code, p_key: key, p_at: new Date(when.value).toISOString() }); teacher(); } catch (e) { sched.textContent = W.message(e); } });
    const qrBox = el('div', { class: 'wq-qr big' });
    W.qr(qrBox, W.studentUrl(code), 210);
    const board = () => {
      const d = el('dialog', { class: 'wq-board' }, el('div', { class: 'wq-qr huge' }), el('b', { dir: 'ltr' }, code),
        el('p', {}, 'امسح الرمز أو ادخل ', el('span', { dir: 'ltr' }, 'albayan-math.vercel.app/w/' + code)),
        el('button', { class: 'btn', type: 'button', onclick: () => { d.close(); d.remove(); } }, 'إغلاق'));
      document.body.append(d); d.showModal(); W.qr(d.querySelector('.wq-qr'), W.studentUrl(code), Math.min(innerWidth, innerHeight) * 0.6);
    };
    const status = r.opens_at ? (isOpen ? `مفتوح منذ ${new Date(r.opens_at).toLocaleString('ar-DZ', { timeStyle: 'short', dateStyle: 'short' })}`
      : `يُفتح ${new Date(r.opens_at).toLocaleString('ar-DZ', { timeStyle: 'short', dateStyle: 'medium' })}`) : 'مقفل';

    // الإحصاء
    const scores = (r.scores || []).map(Number).map(on20);
    const sorted = [...scores].sort((a, b) => a - b);
    const median = sorted.length ? (sorted[(sorted.length - 1) >> 1] + sorted[sorted.length >> 1]) / 2 : 0;
    const bins = [[0, 5], [5, 8], [8, 10], [10, 12], [12, 14], [14, 16], [16, 20.01]];
    const hist = bins.map(([a, b]) => scores.filter((x) => x >= a && x < b).length);
    const hmax = Math.max(1, ...hist);
    const pct = (x) => (x == null ? '—' : Math.round(x * 100) + '%');
    const exRate = exs.map((e, ei) => { let s = 0, m = 0; flat.forEach((it, k) => { if (it.ei === ei && counts[k]) { s += sums[k]; m += counts[k] * it.p; } }); return m ? s / m : null; });
    const hardest = flat.map((it, k) => ({ it, k, r: rate(k) })).filter((x) => x.r != null).sort((a, b) => a.r - b.r).slice(0, 6);
    const tone = (x) => (x == null ? '' : x < 0.4 ? 'bad' : x < 0.65 ? 'mid' : 'good');

    clearInterval(poll);
    const controls = [el('h2', { class: 'sec' }, 'التحكم ومشاركة الرمز'),
      el('div', { class: 'wq-tgrid' },
        el('div', { class: 'panel wq-ctrl' }, el('b', {}, 'التحكم'),
          el('p', { class: 'small' }, 'افتح التصحيح بعد جمع الأوراق، أو برمج وقتاً يُفتح فيه تلقائياً.'),
          openBtn, el('div', { class: 'row' }, when, sched),
          el('div', { class: 'row' }, el('button', { class: 'btn teal', type: 'button', onclick: board }, '🖥 اعرض الرمز على السبورة'),
            el('a', { class: 'btn', href: W.isLocal ? `waraqa.html?c=${code}&eleve` : `/w/${code}?eleve`, target: '_blank' }, 'معاينة صفحة التلميذ'))),
        el('div', { class: 'panel wq-share' }, qrBox, el('code', { dir: 'ltr' }, W.studentUrl(code))))];
    put(
      el('section', { class: 'hero ax-hero wq-hero' }, el('p', { class: 'kicker' }, ['لوحة القسم', r.label].filter(Boolean).join(' · ')),
        el('h1', {}, r.title), el('p', { class: 'lead' }, `رمز الورقة ${code} · التصحيح: ${status}`)),
      isDemo ? el('div', { class: 'panel wq-demo' }, el('b', {}, 'مثال توضيحي: '), 'هذه الأرقام افتراضية لقسم من 28 تلميذاً، لترى شكل التقرير الذي يصلك. أنشئ ورقتك من ',
        el('a', { href: '/asatida.html' }, 'المكتبة'), ' أو ', el('a', { href: '/asatida-murakkib.html' }, 'المُركِّب'), ' بزر «📱 ورقة ذكية».') : null,
      r.n ? null : controls,
      el('h2', { class: 'sec' }, 'تقرير القسم ', el('small', {}, '(مجهول الهوية)')),
      r.n ? el('div', { class: 'ax-stats wq-kpi' },
        el('div', {}, el('b', {}, String(r.n)), el('small', {}, 'تلميذاً صحّحوا')),
        el('div', {}, el('b', {}, fmt(on20(Number(r.avg)))), el('small', {}, 'المتوسط / 20')),
        el('div', {}, el('b', {}, fmt(median)), el('small', {}, 'الوسيط / 20')),
        el('div', {}, el('b', {}, pct(scores.filter((x) => x >= 10).length / scores.length)), el('small', {}, 'فوق المعدل'))) :
        el('div', { class: 'panel' }, el('p', {}, isOpen ? 'لم يصحّح أي تلميذ بعد. تتحدّث الصفحة وحدها.' : 'افتح التصحيح ليبدأ التلاميذ.')),
      r.n ? el('div', { class: 'wq-tgrid' },
        el('div', { class: 'panel' }, el('b', {}, 'توزيع العلامات'),
          el('div', { class: 'wq-hist' }, hist.map((h, i) => el('div', { class: 'wq-hcol' },
            el('i', { style: `height:${Math.round(h / hmax * 100)}%`, class: bins[i][0] < 10 ? 'low' : '' }, h ? String(h) : ''),
            el('small', {}, `${bins[i][0]}–${Math.min(20, Math.floor(bins[i][1]))}`))))),
        el('div', { class: 'panel' }, el('b', {}, 'نجاح كل تمرين'),
          exs.map((e, i) => el('div', { class: 'wq-rate ' + tone(exRate[i]) },
            el('span', {}, [e.sname, `التمرين ${i + 1}`, e.title].filter(Boolean).join(' — ').slice(0, 70)),
            el('i', {}, el('em', { style: `width:${Math.round((exRate[i] || 0) * 100)}%` })), el('b', {}, pct(exRate[i])))))) : null,
      r.n ? el('h2', { class: 'sec' }, 'ما يحتاج إلى مراجعة ', el('small', {}, '(أضعف عناصر سلّم التنقيط)')) : null,
      r.n ? el('div', { class: 'wq-hard' }, hardest.map(({ it, r: x }) => el('div', { class: 'panel wq-hitem ' + tone(x) },
        el('div', { class: 'wq-hpct' }, pct(x)), el('div', {},
          el('small', {}, [exs[it.ei].sname, `التمرين ${it.ei + 1}`, `${fmt(it.p)} ن`].filter(Boolean).join(' · ')),
          el('div', { html: render(it.t) }))))) : null,
      r.n ? controls : null,
      el('p', { class: 'small muted' }, 'التصحيح ذاتي، فالأرقام تقديرية؛ لكنها تكفي لمعرفة ما يحتاج القسم كله إلى إعادة شرحه. لا نجمع أسماء التلاميذ ولا أجهزتهم في التقرير.'),
    );
    if (isOpen) poll = setInterval(teacher, 30000);
  }

  if (!code) home();
  else if (asTeacher) teacher();
  else student();
})();
