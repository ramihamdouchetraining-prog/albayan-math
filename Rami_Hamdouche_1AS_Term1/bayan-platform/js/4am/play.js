/* =====================================================================
   فضاء 4 متوسط — محرّكات التحديات التفاعلية الثمانية
   BAYAN.play.mount(el, ch, { r, silent, fx, onDone }) → { assist() }
     r      : مولّد عشوائي مبذور (لخلط الخيارات)
     silent : وضع الامتحان (لا يكشف الصواب)
     fx     : { tap, ok, bad } مؤثرات صوتية
     onDone : { ok, trap, given } — مرة واحدة
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN;
  const LETTERS = ['أ', 'ب', 'ج', 'د'];
  const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* خلط لا يُبقي الترتيب الأصلي */
  const scramble = (n, r) => { let o; do { o = shuffle([...Array(n).keys()], r); } while (n > 1 && o.every((v, i) => v === i)); return o; };
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const fmtNum = v => String(v).replace('.', ',').replace('-', '−');

  const parseNum = s => {
    const t = String(s).replace(/,/g, '.').replace(/−/g, '-');
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
  };

  const R = {};

  /* ---------------- اختيار من متعدد ---------------- */
  R.qcm = (el, q, o) => {
    const opts = shuffle([{ t: q.o[0], ok: true }, ...q.o.slice(1).map(x => ({ t: x[0], trap: x[1] }))], o.r);
    const box = h(`<div class="opts">${opts.map((x, i) => `<button class="opt" data-i="${i}"><span class="lt">${LETTERS[i]}</span><span class="ot">${B.tex(x.t)}</span></button>`).join('')}</div>`);
    el.appendChild(box);
    const btns = [...box.children];
    const choose = i => {
      if (o.locked || btns[i].disabled) return;
      btns.forEach(b => { b.disabled = true; });
      if (o.silent) btns[i].classList.add('picked');
      else { btns.forEach((b, j) => { if (opts[j].ok) b.classList.add('good'); }); if (!opts[i].ok) btns[i].classList.add('wrong'); }
      o.done({ ok: !!opts[i].ok, trap: opts[i].trap || null, given: opts[i].t });
    };
    box.addEventListener('click', e => { const b = e.target.closest('.opt'); if (b) choose(+b.dataset.i); });
    return {
      key: k => { const i = ['1', '2', '3', '4'].indexOf(k); if (i >= 0) choose(i); },
      assist: () => { shuffle(opts.map((x, i) => i).filter(i => !opts[i].ok && !btns[i].disabled), o.r).slice(0, 2).forEach(i => { btns[i].disabled = true; btns[i].classList.add('gone'); }); return 'حذفتُ لك خيارين خاطئين.'; },
    };
  };

  /* ---------------- صح أم خطأ (بطاقة تُسحب) ---------------- */
  R.tf = (el, q, o) => {
    const box = h(`<div class="tf">
      <div class="tf-card" tabindex="0"><span class="tf-stamp yes">صحيح</span><span class="tf-stamp no">خطأ</span><div class="tf-text">${B.tex(q.q)}</div><small>اسحب البطاقة يميناً = صحيح، يساراً = خطأ</small></div>
      <div class="tf-btns"><button class="tf-b yes" data-v="1">✔ صحيح</button><button class="tf-b no" data-v="0">✘ خطأ</button></div></div>`);
    el.appendChild(box);
    const card = box.querySelector('.tf-card');
    let x0 = null, dx = 0, over = false;
    const choose = v => {
      if (over) return; over = true;
      box.querySelectorAll('button').forEach(b => { b.disabled = true; if ((b.dataset.v === '1') === v) b.classList.add('picked'); });
      card.style.transform = `translateX(${v ? 40 : -40}px) rotate(${v ? 4 : -4}deg)`;
      setTimeout(() => { card.style.transform = ''; }, 320);
      card.classList.add(o.silent ? 'sent' : (v === q.a ? 'right' : 'miss'));
      o.done({ ok: v === q.a, trap: v === q.a ? null : q.trap, given: v ? 'صحيح' : 'خطأ' });
    };
    box.addEventListener('click', e => { const b = e.target.closest('.tf-b'); if (b) choose(b.dataset.v === '1'); });
    card.addEventListener('pointerdown', e => { if (over || e.target.closest('.m, .mb')) return; x0 = e.clientX; dx = 0; card.setPointerCapture(e.pointerId); card.classList.add('drag'); });
    card.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; card.dataset.lean = dx > 40 ? 'yes' : dx < -40 ? 'no' : ''; });
    const up = () => { if (x0 == null) return; x0 = null; card.classList.remove('drag'); card.dataset.lean = ''; if (Math.abs(dx) > 80) choose(dx > 0); else card.style.transform = ''; };
    card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    return {
      key: k => { if (k === '1') choose(true); if (k === '2') choose(false); },
      assist: () => 'جرّب قيماً عددية: مثال مضاد واحد يكفي لإثبات الخطأ.',
    };
  };

  /* ---------------- جواب عددي بلوحة مفاتيح ---------------- */
  R.num = (el, q, o) => {
    const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', ','];
    const box = h(`<div class="num">
      <div class="num-screen" dir="ltr"><output aria-live="polite">&nbsp;</output>${q.unit ? `<span class="unit">${B.esc(q.unit)}</span>` : ''}</div>
      <div class="num-pad" dir="ltr">${keys.map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k="del" class="del" aria-label="مسح">⌫</button><button data-k="go" class="go">تحقّق ✓</button></div></div>`);
    el.appendChild(box);
    const out = box.querySelector('output'), go = box.querySelector('.go');
    let v = '', over = false;
    const draw = () => { out.textContent = v || ' '; go.disabled = over || parseNum(v) == null; };
    const press = k => {
      if (over) return;
      if (k === 'del') v = v.slice(0, -1);
      else if (k === 'go') {
        const n = parseNum(v); if (n == null) return;
        over = true; const ok = Math.abs(n - q.a) < 1e-9;
        const trap = ok ? null : Object.entries(q.traps || {}).find(([t]) => Math.abs(Number(t) - n) < 1e-9);
        box.classList.add(o.silent ? 'sent' : (ok ? 'right' : 'miss'));
        box.querySelectorAll('button').forEach(b => { b.disabled = true; });
        if (!ok && !o.silent) out.innerHTML = `<s>${B.esc(v)}</s> <b>${B.esc(fmtNum(q.a))}</b>`;
        return o.done({ ok, trap: trap ? trap[1] : null, given: v });
      } else if (k === '−') v = v.startsWith('−') ? v.slice(1) : '−' + v;
      else if (k === ',') { if (!v.includes(',')) v = (v === '' || v === '−') ? v + '0,' : v + ','; }
      else if (v.replace(/\D/g, '').length < 7) v = v === '0' ? k : v === '−0' ? '−' + k : v + k;
      o.fx.tap(); draw();
    };
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) press(b.dataset.k); });
    draw();
    return {
      key: k => { if (/^\d$/.test(k)) press(k); else if (k === '-') press('−'); else if (k === '.' || k === ',') press(','); else if (k === 'Backspace') press('del'); else if (k === 'Enter') press('go'); },
      assist: () => { const s = fmtNum(q.a); return `الجواب ${q.a < 0 ? 'سالب، و' : ''}يبدأ بالرقم ${s.replace('−', '')[0]}.`; },
    };
  };

  /* ---------------- ترتيب خطوات ---------------- */
  R.order = (el, q, o) => {
    const mix = scramble(q.steps.length, o.r);
    const box = h(`<div class="order"><ol class="slots">${q.steps.map((_, i) => `<li data-s="${i}"><span class="n">${i + 1}</span></li>`).join('')}</ol>
      <p class="hint">اضغط الخطوات بترتيبها الصحيح (اضغط خطوة موضوعة لإرجاعها)</p>
      <div class="pool">${mix.map(i => `<button class="chipx" data-i="${i}">${B.tex(q.steps[i])}</button>`).join('')}</div>
      <button class="btn gold check" disabled>تحقّق من الترتيب ✓</button></div>`);
    el.appendChild(box);
    const slots = [...box.querySelectorAll('.slots li')], pool = box.querySelector('.pool'), check = box.querySelector('.check');
    let over = false;
    const refresh = () => { check.disabled = over || slots.some(s => !s.querySelector('.chipx')); };
    const place = (chip, slot) => { slot.appendChild(chip); o.fx.tap(); refresh(); };
    box.addEventListener('click', e => {
      if (over) return;
      const chip = e.target.closest('.chipx');
      if (chip) {
        if (chip.classList.contains('fixed')) return;
        if (chip.parentElement === pool) { const s = slots.find(x => !x.querySelector('.chipx')); if (s) place(chip, s); }
        else { pool.appendChild(chip); o.fx.tap(); refresh(); }
        return;
      }
      if (e.target.closest('.check')) {
        over = true;
        const given = slots.map(s => +s.querySelector('.chipx').dataset.i);
        const ok = given.every((v, i) => v === i);
        if (!o.silent) {
          slots.forEach((s, i) => s.classList.add(given[i] === i ? 'right' : 'miss'));
          if (!ok) setTimeout(() => slots.forEach((s, i) => { const c = box.querySelector(`.chipx[data-i="${i}"]`); s.appendChild(c); s.className = 'right fix'; }), 1100);
        }
        box.querySelectorAll('button').forEach(b => { b.disabled = true; });
        o.done({ ok, trap: ok ? null : 'راجع المنطق: كل خطوة تعتمد على التي قبلها.', given: given.join(',') });
      }
    });
    return {
      key: k => { if (k === 'Enter' && !check.disabled) check.click(); },
      assist: () => {
        const i = slots.findIndex((s, j) => { const c = s.querySelector('.chipx'); return !c || +c.dataset.i !== j; });
        if (i < 0) return 'ترتيبك صحيح حتى الآن!';
        const cur = slots[i].querySelector('.chipx'); if (cur) pool.appendChild(cur);
        const chip = box.querySelector(`.chipx[data-i="${i}"]`); slots[i].appendChild(chip); chip.classList.add('fixed'); refresh();
        return `وضعتُ لك الخطوة رقم ${i + 1} في مكانها.`;
      },
    };
  };

  /* ---------------- وصل الأزواج بخيوط ---------------- */
  R.match = (el, q, o) => {
    const n = q.pairs.length, mix = scramble(n, o.r), COL = ['#2bb3a3', '#E9A93B', '#8f7ee7', '#e8714a', '#4c93e0'];
    const box = h(`<div class="match"><div class="mcols"><svg class="wires" aria-hidden="true"></svg>
      <div class="mcol a">${q.pairs.map((p, i) => `<button class="node" data-side="a" data-i="${i}">${B.tex(p[0])}</button>`).join('')}</div>
      <div class="mcol b">${mix.map(i => `<button class="node" data-side="b" data-i="${i}">${B.tex(q.pairs[i][1])}</button>`).join('')}</div></div>
      <button class="btn gold check" disabled>تحقّق من الوصلات ✓</button></div>`);
    el.appendChild(box);
    const wires = box.querySelector('.wires'), check = box.querySelector('.check');
    const node = (side, i) => box.querySelector(`.node[data-side="${side}"][data-i="${i}"]`);
    const links = new Map(), fixed = new Set(); let sel = null, over = false, marks = null;
    const draw = () => {
      if (!box.isConnected) return;
      const base = wires.getBoundingClientRect();
      wires.innerHTML = [...links].map(([a, b]) => {
        const A = node('a', a).getBoundingClientRect(), Bb = node('b', b).getBoundingClientRect();
        const rtl = A.left > Bb.left, x1 = (rtl ? A.left : A.right) - base.left, x2 = (rtl ? Bb.right : Bb.left) - base.left, y1 = A.top + A.height / 2 - base.top, y2 = Bb.top + Bb.height / 2 - base.top, m = (x1 + x2) / 2;
        const c = marks ? (marks.has(a) ? '#2bb36b' : '#e05561') : COL[a % COL.length];
        return `<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}" stroke="${c}" /><circle cx="${x1}" cy="${y1}" r="4.5" fill="${c}"/><circle cx="${x2}" cy="${y2}" r="4.5" fill="${c}"/>`;
      }).join('');
      box.querySelectorAll('.node').forEach(b => {
        const i = +b.dataset.i, a = b.dataset.side === 'a' ? i : [...links].find(([, v]) => v === i)?.[0];
        const on = a != null && links.has(a);
        b.classList.toggle('on', on); b.style.setProperty('--wc', on ? COL[a % COL.length] : 'transparent');
        b.classList.toggle('sel', !!sel && sel.side === b.dataset.side && sel.i === i);
      });
      check.disabled = over || links.size < n;
    };
    box.addEventListener('click', e => {
      if (over) return;
      const b = e.target.closest('.node');
      if (b) {
        const side = b.dataset.side, i = +b.dataset.i;
        const linked = side === 'a' ? (links.has(i) ? i : null) : [...links].find(([, v]) => v === i)?.[0];
        if (!sel && linked != null) { if (!fixed.has(linked)) links.delete(linked); }
        else if (!sel || sel.side === side) sel = { side, i };
        else {
          const a = side === 'a' ? i : sel.i, bb = side === 'b' ? i : sel.i;
          if (!fixed.has(a) && ![...fixed].some(f => links.get(f) === bb)) { [...links].forEach(([k, v]) => { if (v === bb) links.delete(k); }); links.set(a, bb); }
          sel = null;
        }
        o.fx.tap(); return draw();
      }
      if (e.target.closest('.check')) {
        over = true; const good = new Set([...links].filter(([a, b2]) => a === b2).map(([a]) => a)), ok = good.size === n;
        if (!o.silent) { marks = good; draw(); if (!ok) setTimeout(() => { links.clear(); for (let i = 0; i < n; i++) links.set(i, i); marks = new Set([...Array(n).keys()]); draw(); }, 1300); }
        box.querySelectorAll('button').forEach(x => { x.disabled = true; });
        draw();
        o.done({ ok, trap: ok ? null : `أصبتَ ${good.size} من ${n} وصلات.`, given: String(good.size) });
      }
    });
    requestAnimationFrame(draw);
    const onResize = () => { if (!box.isConnected) return removeEventListener('resize', onResize); draw(); };
    addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    setTimeout(draw, 350);
    return {
      key: k => { if (k === 'Enter' && !check.disabled) check.click(); },
      assist: () => { const i = [...Array(n).keys()].find(k => links.get(k) !== k); if (i == null) return 'وصلاتك صحيحة!'; [...links].forEach(([k, v]) => { if (v === i) links.delete(k); }); links.set(i, i); fixed.add(i); sel = null; draw(); return 'وصلتُ لك زوجاً صحيحاً.'; },
    };
  };

  /* ---------------- فرز في السلال ---------------- */
  R.bins = (el, q, o) => {
    const queue = shuffle(q.items, o.r);
    const box = h(`<div class="bins"><div class="stage"><div class="item"></div><span class="left-n"></span></div>
      <div class="baskets">${q.bins.map((b, i) => `<button class="basket" data-b="${i}"><b>${B.esc(b)}</b><span class="drop"></span></button>`).join('')}</div></div>`);
    el.appendChild(box);
    const item = box.querySelector('.item'), left = box.querySelector('.left-n');
    let idx = 0, miss = 0, over = false, busy = false;
    const show = () => { const it = queue[idx]; item.innerHTML = B.tex(it[0]); item.className = 'item in'; left.textContent = `${idx + 1} / ${queue.length}`; };
    const put = b => {
      if (over || busy) return; busy = true;
      const it = queue[idx], good = it[1] === b, target = o.silent ? b : it[1];
      if (!good) miss++;
      const basket = box.querySelector(`.basket[data-b="${target}"]`);
      if (!o.silent) { const pressed = box.querySelector(`.basket[data-b="${b}"]`); pressed.classList.add(good ? 'right' : 'miss'); setTimeout(() => pressed.classList.remove('right', 'miss'), 600); (good ? o.fx.tap : o.fx.thud)(); } else o.fx.tap();
      item.className = 'item out';
      setTimeout(() => {
        basket.querySelector('.drop').appendChild(h(`<i class="${o.silent ? '' : good ? 'right' : 'miss'}">${B.tex(it[0])}</i>`));
        idx++; busy = false;
        if (idx < queue.length) return show();
        over = true; item.innerHTML = '✓'; box.querySelectorAll('button').forEach(x => { x.disabled = true; });
        o.done({ ok: miss === 0, trap: miss ? `أخطأتَ في ${miss} من ${queue.length} عناصر (باللون الأحمر).` : null, given: String(miss) });
      }, 260);
    };
    box.addEventListener('click', e => { const b = e.target.closest('.basket'); if (b) put(+b.dataset.b); });
    show();
    return {
      key: k => { const i = Number(k) - 1; if (i >= 0 && i < q.bins.length) put(i); },
      assist: () => `العنصر الحالي مكانه في سلة «${q.bins[queue[idx][1]]}».`,
    };
  };

  /* ---------------- اصطد السطر الخاطئ ---------------- */
  R.spot = (el, q, o) => {
    const box = h(`<div class="spot"><p class="hint">🔍 اضغط على <b>أول سطر خاطئ</b></p><ol>${q.lines.map((l, i) => `<li><button data-i="${i}"><span class="ln">${i + 1}</span><span>${B.tex(l)}</span></button></li>`).join('')}</ol></div>`);
    el.appendChild(box);
    const btns = [...box.querySelectorAll('button')];
    let over = false;
    const choose = i => {
      if (over || !btns[i] || btns[i].disabled) return; over = true;
      const ok = i === q.bad;
      btns.forEach(b => { b.disabled = true; });
      if (o.silent) btns[i].classList.add('picked');
      else {
        btns[q.bad].classList.add('culprit'); if (!ok) btns[i].classList.add('innocent');
        btns[q.bad].parentElement.appendChild(h(`<div class="fix">✏️ التصحيح: ${B.tex(q.fix)}</div>`));
      }
      o.done({ ok, trap: ok ? null : 'السطر الذي اخترته سليم؛ الخطأ في السطر المُعلَّم.', given: String(i) });
    };
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.i); });
    return {
      key: k => choose(Number(k) - 1),
      assist: () => { const i = shuffle(btns.map((_, j) => j).filter(j => j !== q.bad && !btns[j].disabled), o.r)[0]; if (i == null) return 'بقي سطر واحد!'; btns[i].disabled = true; btns[i].classList.add('cleared'); return `السطر ${i + 1} سليم، استبعده.`; },
    };
  };

  /* ---------------- التعيين على المعلم ---------------- */
  R.plot = (el, q, o) => {
    const F = B.fig, f = F.frame(q.board), lineMode = !!q.goal.line, need = lineMode ? 2 : 1;
    const box = h(`<div class="plot"><p class="hint">${lineMode ? '📍 اضغط على نقطتين من الشبكة' : '📍 اضغط على موضع النقطة في الشبكة'} (إحداثيات صحيحة)</p>
      <div class="board-wrap">${F.board(q.board, q.show)}</div>
      <div class="plot-bar"><output dir="ltr">—</output><button class="btn ghost sm undo" disabled>↺ امسح</button><button class="btn gold sm check" disabled>تأكيد ✓</button></div></div>`);
    el.appendChild(box);
    const svg = box.querySelector('svg'), user = svg.querySelector('.user'), out = box.querySelector('output'), check = box.querySelector('.check'), undo = box.querySelector('.undo');
    let pts = [], over = false;
    const dotAt = (p, cls, label) => { const P = f.P(p); return `<circle cx="${P[0]}" cy="${P[1]}" r="7" class="fg-pick ${cls}"/>` + (label ? `<text x="${P[0] + 10}" y="${P[1] - 9}" class="fg-t lbl ${cls}">${label}</text>` : ''); };
    const drawLine = (a, b, cls) => { const e = F.clip(f, a, b); if (!e) return ''; const A = f.P(e[0]), Bb = f.P(e[1]); return `<line x1="${A[0]}" y1="${A[1]}" x2="${Bb[0]}" y2="${Bb[1]}" class="fg-l curve ${cls}"/>`; };
    const through = p => (p.length === 2 && p[0][0] !== p[1][0] ? [(p[1][1] - p[0][1]) / (p[1][0] - p[0][0]), p[0][1] - (p[1][1] - p[0][1]) / (p[1][0] - p[0][0]) * p[0][0]] : null);
    const draw = () => {
      const l = lineMode ? through(pts) : null;
      user.innerHTML = (l ? drawLine(l[0], l[1], 'mine') : '') + pts.map(p => dotAt(p, 'mine')).join('');
      out.textContent = pts.length ? pts.map(p => `(${p[0]} ; ${p[1]})`).join('   ') : '—';
      check.disabled = over || pts.length < need; undo.disabled = over || !pts.length;
    };
    const tap = (x, y) => {
      if (over || x < f.x0 || x > f.x1 || y < f.y0 || y > f.y1) return;
      if (pts.some(p => p[0] === x && p[1] === y)) return;
      pts = need === 1 ? [[x, y]] : (pts.length >= 2 ? [pts[1], [x, y]] : [...pts, [x, y]]);
      o.fx.tap(); draw();
    };
    svg.addEventListener('click', e => {
      const m = svg.getScreenCTM(); if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), [x, y] = f.inv(p.x, p.y);
      tap(Math.round(x), Math.round(y));
    });
    undo.addEventListener('click', () => { pts = []; draw(); });
    check.addEventListener('click', () => {
      if (over || pts.length < need) return; over = true;
      const ok = lineMode ? pts.every(p => Math.abs(p[1] - (q.goal.line[0] * p[0] + q.goal.line[1])) < 1e-9) : pts[0][0] === q.goal.pt[0] && pts[0][1] === q.goal.pt[1];
      draw();
      if (!o.silent) user.innerHTML += lineMode ? drawLine(q.goal.line[0], q.goal.line[1], 'goal') : dotAt(q.goal.pt, 'goal', ok ? '✓' : 'الصحيح');
      box.classList.add(o.silent ? 'sent' : (ok ? 'right' : 'miss'));
      svg.style.pointerEvents = 'none';
      o.done({ ok, trap: ok ? null : (lineMode ? 'إحدى النقطتين لا تحقق المعادلة: عوّض فاصلتها في العبارة.' : 'احسب الإحداثيين ثم عيّن النقطة: الفاصلة أفقياً، ثم الترتيبة عمودياً.'), given: out.textContent });
    });
    draw();
    return {
      key: k => { if (k === 'Enter' && !check.disabled) check.click(); },
      assist: () => {
        if (lineMode) return `النقطة ذات الفاصلة 0 من المستقيم ترتيبتها ${fmtNum(q.goal.line[1])}.`;
        return `فاصلة النقطة المطلوبة هي ${fmtNum(q.goal.pt[0])}.`;
      },
    };
  };

  const KIND = {
    qcm: ['🎯', 'اختر الجواب'], tf: ['⚡', 'صحيح أم خطأ؟'], num: ['🔢', 'احسب'], order: ['🪜', 'رتّب الخطوات'],
    match: ['🧵', 'صِل بخيط'], bins: ['🧺', 'افرز'], spot: ['🕵️', 'اصطد الخطأ'], plot: ['📍', 'عيّن على المعلم'],
  };

  B.play = {
    KIND, shuffle,
    /* نسخة محددة من تحدٍّ (تُنشئ النسخ المولَّدة بالبذرة) */
    instance: (q, r) => (q.gen ? { ...q, ...q.gen(r) } : q),
    mount(el, q, opts) {
      let finished = false;
      const o = { r: opts.r, silent: !!opts.silent, fx: Object.assign({ tap() {}, thud() {} }, opts.fx), done: res => { if (finished) return; finished = true; opts.onDone(res); } };
      el.innerHTML = '';
      if (q.k !== 'tf') el.appendChild(h(`<h2 class="qtext">${B.tex(q.q)}</h2>`));
      if (q.fig) el.appendChild(h(`<div class="qfig">${q.fig}</div>`));
      const c = R[q.k](el, q, o);
      return { assist: c.assist, key: c.key || (() => {}) };
    },
  };
})();
