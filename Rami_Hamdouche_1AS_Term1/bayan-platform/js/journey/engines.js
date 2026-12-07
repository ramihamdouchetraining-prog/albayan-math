/* =====================================================================
   رحلة البيان — محرّكات التفاعل الجديدة للثانوي
   فوق محرّكات 4 متوسط الثمانية (js/4am/play.js) التي تبقى كما هي:
     mathin   : إدخال رياضي بلوحة مفاتيح، والتصحيح بتكافؤ العبارات
     slider   : منزلق يحرّك معاملاً على منحنى حي، ثم «ثبّت»
     vartable : جدول تغيرات تكمله بالنقر (إشارات، أسهم، قيم)
     build    : ابنِ الحل من بطاقات، بينها بطاقات دخيلة
     why      : «علّل»: اختر الخاصية التي تبرّر النتيجة (اختيار من متعدد)
   BAYAN.jplay.mount(el, q, { r, fx, onDone }) → { assist(), key(k) }
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN;
  const M = B.mathx;
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const shuffle = B.play.shuffle;
  const kx = s => { try { return window.katex.renderToString(s, { throwOnError: false, macros: B.MACROS }); } catch { return B.esc(s); } };

  /* ---------------- رسم منحنيات (إحداثيات غير صحيحة مسموحة) ---------------- */
  B.jplot = (view, L = {}) => {
    const W = 340, pad = 16;
    const [x0, x1] = view.x, [y0, y1] = view.y;
    /* equal: وحدة الطول نفسها على المحورين (دوائر مستديرة) */
    const H = view.equal ? Math.round((W - 2 * pad) * (y1 - y0) / (x1 - x0) + 2 * pad) : view.h || 230;
    const X = x => pad + (x - x0) / (x1 - x0) * (W - 2 * pad), Y = y => H - pad - (y - y0) / (y1 - y0) * (H - 2 * pad);
    const r = v => Math.round(v * 10) / 10;
    /* خطوة الشبكة: 1، 2، 5، 10، 20، 50... حتى لا تزيد الخطوط عن نحو 12 */
    const step = span => [1, 2, 5, 10, 20, 50, 100, 200, 500].find(k => span / k <= 12) || 1000;
    const sx = step(x1 - x0), sy = step(y1 - y0);
    let s = '';
    for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) s += `<line x1="${r(X(x))}" y1="${pad}" x2="${r(X(x))}" y2="${H - pad}" class="${x ? 'jg' : 'ja'}"/>`;
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) s += `<line x1="${pad}" y1="${r(Y(y))}" x2="${W - pad}" y2="${r(Y(y))}" class="${y ? 'jg' : 'ja'}"/>`;
    for (let x = Math.ceil(x0 / sx) * sx; x <= x1; x += sx) if (x) s += `<text x="${r(X(x))}" y="${r(Math.min(H - 3, Math.max(12, Y(0) + 13)))}" class="jn">${x}</text>`;
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) if (y) s += `<text x="${r(Math.max(10, X(0) - 7))}" y="${r(Y(y) + 4)}" class="jn">${y}</text>`;
    (L.circles || []).forEach(c => { s += `<ellipse cx="${r(X(c.cx))}" cy="${r(Y(c.cy))}" rx="${r(c.r / (x1 - x0) * (W - 2 * pad))}" ry="${r(c.r / (y1 - y0) * (H - 2 * pad))}" class="jc ${c.cls || ''}"/>`; });
    (L.areas || []).forEach(A => { // حيز مظلَّل بين المنحنى ومحور الفواصل
      let d = `M${r(X(A.a))} ${r(Y(0))}`;
      for (let i = 0; i <= 80; i++) { const x = A.a + (A.b - A.a) * i / 80; d += `L${r(X(x))} ${r(Y(Math.max(y0, Math.min(y1, A.f(x)))))}`; }
      s += `<path d="${d}L${r(X(A.b))} ${r(Y(0))}Z" class="jarea"/>`;
    });
    (L.hlines || []).forEach(l => { s += `<line x1="${pad}" y1="${r(Y(l.y))}" x2="${W - pad}" y2="${r(Y(l.y))}" class="jl ${l.cls || ''}"/>`; });
    (L.curves || []).forEach(c => {
      let d = '', pen = false;
      for (let i = 0; i <= 200; i++) {
        const x = x0 + (x1 - x0) * i / 200, y = c.f(x);
        if (!Number.isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) { pen = false; continue; }
        d += `${pen ? 'L' : 'M'}${r(X(x))} ${r(Y(Math.max(y0 - 2, Math.min(y1 + 2, y))))}`; pen = true;
      }
      s += `<path d="${d}" class="jc ${c.cls || ''}"/>`;
    });
    (L.lines || []).forEach(l => { const ya = l.m * x0 + l.b, yb = l.m * x1 + l.b; s += `<line x1="${r(X(x0))}" y1="${r(Y(ya))}" x2="${r(X(x1))}" y2="${r(Y(yb))}" class="jl ${l.cls || ''}"/>`; });
    (L.points || []).forEach(p => { s += `<circle cx="${r(X(p.x))}" cy="${r(Y(p.y))}" r="5.5" class="jp ${p.cls || ''}"/>`; });
    return `<svg viewBox="0 0 ${W} ${H}" class="jfig" direction="ltr" role="img" aria-label="${B.esc(view.label || 'منحنى')}"><defs><clipPath id="jclip"><rect x="${pad}" y="${pad}" width="${W - 2 * pad}" height="${H - 2 * pad}"/></clipPath></defs><g clip-path="url(#jclip)">${s}</g></svg>`;
  };

  const R = {};

  /* ---------------- إدخال رياضي ---------------- */
  const PAD = [
    ['7', '7'], ['8', '8'], ['9', '9'], ['(', '('], [')', ')'],
    ['4', '4'], ['5', '5'], ['6', '6'], ['×', '*'], ['÷', '/'],
    ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+'], ['−', '-'],
    ['0', '0'], [',', '.'], ['x', 'x'], ['□ⁿ', '^('], ['⌫', 'del'],
    ['eˣ', 'e^('], ['ln', 'ln('], ['√', 'sqrt('], ['π', 'pi'], ['e', 'e'],
  ];
  R.mathin = (el, q, o) => {
    const keys = PAD;
    const box = h(`<div class="mi">
      <div class="mi-screen" dir="ltr"><span class="mi-lhs">${q.lhs ? kx(q.lhs) : ''}</span><output aria-live="polite"></output><i class="mi-caret"></i></div>
      <p class="mi-msg" role="status"></p>
      <div class="mi-pad" dir="ltr">${keys.map(([l, v]) => `<button data-v="${B.esc(v)}" class="${/[a-z√π]|ˣ|ⁿ/.test(l) && l !== 'x' ? 'fn' : v === 'del' ? 'del' : /\d|,/.test(l) ? 'dg' : 'op'}">${l}</button>`).join('')}
      <button class="go" data-v="go">تحقّق ✓</button></div></div>`);
    el.appendChild(box);
    const out = box.querySelector('output'), msg = box.querySelector('.mi-msg'), go = box.querySelector('.go');
    const want = M.parse(q.a);
    let bits = [], over = false;
    const src = () => bits.join('');
    if (q.noX) { const bx = box.querySelector('[data-v="x"]'); bx.disabled = true; bx.title = 'الجواب عدد: لا يحتوي x'; }
    const draw = () => {
      const s = src();
      let ok = false;
      if (!s) out.innerHTML = '<span class="mi-ph">اكتب هنا</span>';
      else { try { out.innerHTML = kx(M.tex(M.parse(s))); ok = true; } catch { out.textContent = M.raw(s); } }
      go.disabled = over || !ok;
    };
    const say = (t, cls) => { msg.innerHTML = t ? B.tex(t) : ''; msg.className = 'mi-msg ' + (cls || ''); };
    const submit = () => {
      if (over) return;
      let ast;
      try { ast = M.parse(src()); } catch { box.classList.add('shake'); setTimeout(() => box.classList.remove('shake'), 450); return say('العبارة ناقصة: أكملها أولاً.', 'warn'); }
      const eq = M.same(ast, want, q.tol || 1e-7);
      if (eq && q.form && !M.form(ast, q.form)) return say(q.formMsg || 'جوابك صحيح، لكن اكتبه على الشكل المطلوب.', 'warn');
      over = true;
      const trap = eq ? null : ((q.traps || []).find(([t]) => { try { return M.same(ast, M.parse(t)); } catch { return false; } }) || [])[1] || null;
      box.classList.add(eq ? 'right' : 'miss');
      box.querySelectorAll('button').forEach(b => { b.disabled = true; });
      say('');
      if (!eq) out.innerHTML = `<s>${kx(M.tex(ast))}</s><b>${kx(q.show || M.tex(want))}</b>`;
      o.done({ ok: eq, trap, given: src() });
    };
    const press = v => {
      if (over) return;
      if (v === 'go') return submit();
      if (v === 'del') bits.pop(); else if (bits.length < 60) bits.push(v);
      say(''); o.fx.tap(); draw();
    };
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) press(b.dataset.v); });
    draw();
    const KEYMAP = { '*': '*', '/': '/', '+': '+', '-': '-', '(': '(', ')': ')', '^': '^(', ',': '.', '.': '.', x: q.noX ? null : 'x', e: 'e^(', l: 'ln(', s: 'sqrt(', p: 'pi', Backspace: 'del', Enter: 'go' };
    return {
      key: k => { if (/^\d$/.test(k)) press(k); else if (KEYMAP[k]) press(KEYMAP[k]); },
      assist: () => q.step || 'اكتب جوابك بأبسط شكل، ثم تحقّق.',
    };
  };

  /* ---------------- منزلق ---------------- */
  R.slider = (el, q, o) => {
    const S = q.slider;
    let a = S.start;
    const box = h(`<div class="sld"><div class="sld-fig"></div><div class="sld-read" dir="ltr"></div>
      <label class="sld-in" dir="ltr"><span>${kx(S.name)}</span><input type="range" min="${S.min}" max="${S.max}" step="${S.step}" value="${S.start}" aria-label="${B.esc(S.name)}"></label>
      <button class="btn gold check">ثبّت هذه القيمة ✓</button></div>`);
    el.appendChild(box);
    const fig = box.querySelector('.sld-fig'), read = box.querySelector('.sld-read'), input = box.querySelector('input'), check = box.querySelector('.check');
    let over = false, last = 0;
    const draw = () => { fig.innerHTML = B.jplot(S.view, S.draw(a)); read.innerHTML = B.tex(S.read(a)); box.classList.toggle('near', !over && S.goal(a)); };
    input.addEventListener('input', () => { a = +input.value; draw(); const t = Date.now(); if (t - last > 90) { o.fx.tap(); last = t; } });
    check.addEventListener('click', () => {
      if (over) return; over = true;
      const ok = S.goal(a);
      input.disabled = true; check.disabled = true;
      if (!ok) { a = S.answer; input.value = a; }
      draw();
      box.classList.add(ok ? 'right' : 'miss');
      o.done({ ok, trap: ok ? null : S.trap, given: String(a) });
    });
    draw();
    return {
      key: k => { if (k === 'Enter') check.click(); },
      assist: () => S.hint,
    };
  };

  /* ---------------- جدول التغيرات ---------------- */
  R.vartable = (el, q, o) => {
    const T = q.vt, n = T.xs.length;
    const blank = (kind, i) => (T.blanks[kind] || []).includes(i);
    const user = { signs: {}, arrows: {}, vals: {} };
    const ARROW = { u: '↗', d: '↘' };
    const pos = i => (T.arrows[i - 1] === 'u' || T.arrows[i] === 'd' ? 'vt-top' : 'vt-bot');
    const arrowsHidden = (T.blanks.arrows || []).length > 0;
    const cell = (kind, i, shown) => (blank(kind, i)
      ? `<button class="vt-b ${kind}" data-k="${kind}" data-i="${i}">${user[kind][i] != null ? shown(user[kind][i]) : '?'}</button>`
      : `<span class="vt-v">${shown(T[kind][i])}</span>`);
    const sign = v => (v === '+' ? '+' : '−');
    const val = v => kx(v);
    const build = (reveal) => {
      let x = '', s = '', f = '';
      for (let i = 0; i < n; i++) {
        x += `<td class="pt">${kx(T.xs[i])}</td>`;
        s += `<td class="pt">${T.zeros && T.zeros[i] ? kx(T.zeros[i]) : (T.bars && T.bars[i] ? '<i class="bar"></i>' : '')}</td>`;
        const p = reveal || !arrowsHidden ? pos(i) : 'vt-mid';
        f += `<td class="pt ${p}">${reveal ? `<span class="vt-v">${val(T.vals[i])}</span>` : cell('vals', i, val)}</td>`;
        if (i < n - 1) {
          x += '<td class="iv"></td>';
          s += `<td class="iv">${reveal ? `<span class="vt-v">${sign(T.signs[i])}</span>` : cell('signs', i, sign)}</td>`;
          f += `<td class="iv arr">${reveal ? `<span class="vt-v ${T.arrows[i]}">${ARROW[T.arrows[i]]}</span>` : cell('arrows', i, v => `<span class="${v}">${ARROW[v]}</span>`)}</td>`;
        }
      }
      return `<table class="vt"><tr><th>${kx('x')}</th>${x}</tr><tr><th>${kx(T.fp || "f'(x)")}</th>${s}</tr><tr class="frow"><th>${kx(T.f || 'f(x)')}</th>${f}</tr></table>`;
    };
    const box = h(`<div class="vtw"><div class="vt-scroll" dir="ltr"></div><div class="vt-pick" dir="ltr" hidden></div>
      <p class="hint">اضغط على كل <b>?</b>: الإشارة والسهم يتبدّلان، والقيمة تُختار من القائمة.</p>
      <button class="btn gold check" disabled>تحقّق من الجدول ✓</button></div>`);
    el.appendChild(box);
    const wrap = box.querySelector('.vt-scroll'), pick = box.querySelector('.vt-pick'), check = box.querySelector('.check');
    const total = ['signs', 'arrows', 'vals'].reduce((t, k) => t + (T.blanks[k] || []).length, 0);
    const filled = () => ['signs', 'arrows', 'vals'].reduce((t, k) => t + Object.keys(user[k]).length, 0);
    const fixed = new Set();
    let over = false, sel = null;
    const draw = () => { wrap.innerHTML = build(false); check.disabled = over || filled() < total; fixed.forEach(id => { const b = wrap.querySelector(`[data-k="${id.split(':')[0]}"][data-i="${id.split(':')[1]}"]`); if (b) b.classList.add('fixed'); }); };
    box.addEventListener('click', e => {
      if (over) return;
      const c = e.target.closest('.vt-pick button');
      if (c && sel != null) { user.vals[sel] = T.choices[+c.dataset.c]; pick.hidden = true; sel = null; o.fx.tap(); return draw(); }
      const b = e.target.closest('.vt-b');
      if (b) {
        const k = b.dataset.k, i = +b.dataset.i;
        if (fixed.has(k + ':' + i)) return;
        if (k === 'signs') user.signs[i] = user.signs[i] === '+' ? '-' : '+';
        else if (k === 'arrows') user.arrows[i] = user.arrows[i] === 'u' ? 'd' : 'u';
        else {
          sel = i;
          pick.innerHTML = `<span>${i === 0 ? 'النهاية عند الطرف الأيسر' : i === n - 1 ? 'النهاية عند الطرف الأيمن' : B.tex(`القيمة عند $x = ${T.xs[i]}$`)}:</span>` + T.choices.map((v, j) => `<button data-c="${j}">${kx(v)}</button>`).join('');
          pick.hidden = false; return;
        }
        o.fx.tap(); return draw();
      }
      if (e.target.closest('.check')) {
        over = true; pick.hidden = true;
        let good = 0;
        ['signs', 'arrows', 'vals'].forEach(k => (T.blanks[k] || []).forEach(i => {
          const ok = user[k][i] === T[k][i];
          if (ok) good++;
          const btn = wrap.querySelector(`[data-k="${k}"][data-i="${i}"]`);
          if (btn) btn.classList.add(ok ? 'right' : 'miss');
        }));
        wrap.querySelectorAll('button').forEach(x => { x.disabled = true; });
        check.disabled = true;
        const ok = good === total;
        setTimeout(() => { wrap.innerHTML = build(true); wrap.classList.add(ok ? 'right' : 'fix'); }, ok ? 500 : 1300);
        o.done({ ok, trap: ok ? null : `أصبتَ ${good} من ${total} خانات. ${T.why || ''}`, given: String(good) });
      }
    });
    draw();
    return {
      key: k => { if (k === 'Enter' && !check.disabled) check.click(); },
      assist: () => {
        for (const k of ['signs', 'arrows', 'vals']) for (const i of T.blanks[k] || []) {
          if (user[k][i] !== T[k][i]) { user[k][i] = T[k][i]; fixed.add(k + ':' + i); draw(); return 'ملأتُ لك خانة صحيحة (بالأخضر).'; }
        }
        return 'جدولك صحيح حتى الآن!';
      },
    };
  };

  /* ---------------- ابنِ الحل ---------------- */
  R.build = (el, q, o) => {
    const cards = [...q.steps.map((t, i) => ({ t, i })), ...(q.decoys || []).map(([t, trap], j) => ({ t, d: j, trap }))];
    const mix = shuffle(cards.map((_, i) => i), o.r);
    const box = h(`<div class="bld">${q.given ? `<div class="bld-given" dir="auto">${B.tex(q.given)}</div>` : ''}
      <ol class="bld-slots">${q.steps.map((_, i) => `<li data-s="${i}"><span class="n">${i + 1}</span></li>`).join('')}</ol>
      <p class="hint">اضغط البطاقات بترتيب الحل. <b>احذر: بعضها دخيل.</b></p>
      <div class="bld-pool">${mix.map(c => `<button class="card" data-c="${c}">${B.tex(cards[c].t)}</button>`).join('')}</div>
      <button class="btn gold check" disabled>تحقّق من الحل ✓</button></div>`);
    el.appendChild(box);
    const slots = [...box.querySelectorAll('.bld-slots li')], pool = box.querySelector('.bld-pool'), check = box.querySelector('.check');
    let over = false;
    const refresh = () => { check.disabled = over || slots.some(s => !s.querySelector('.card')); };
    const at = s => { const c = s.querySelector('.card'); return c ? cards[+c.dataset.c] : null; };
    box.addEventListener('click', e => {
      if (over) return;
      const c = e.target.closest('.card');
      if (c) {
        if (c.classList.contains('fixed')) return;
        if (c.parentElement === pool) { const s = slots.find(x => !x.querySelector('.card')); if (s) s.appendChild(c); }
        else pool.appendChild(c);
        o.fx.tap(); return refresh();
      }
      if (e.target.closest('.check')) {
        over = true;
        const got = slots.map(at), decoy = got.find(x => x.d != null);
        const ok = got.every((x, i) => x.i === i);
        slots.forEach((s, i) => s.classList.add(got[i].i === i ? 'right' : 'miss'));
        box.querySelectorAll('button').forEach(b => { b.disabled = true; });
        if (!ok) setTimeout(() => {
          slots.forEach((s, i) => { const old = s.querySelector('.card'); if (old) pool.appendChild(old); s.appendChild(box.querySelector(`.card[data-c="${cards.findIndex(x => x.i === i)}"]`)); s.className = 'right'; });
          pool.querySelectorAll('.card').forEach(x => x.classList.add('out'));
        }, 1200);
        o.done({ ok, trap: ok ? null : decoy ? decoy.trap : 'كل البطاقات صحيحة، لكن ترتيبها لا: كل سطر يُستنتج من الذي قبله.', given: got.map(x => (x.d != null ? 'd' + x.d : x.i)).join(',') });
      }
    });
    return {
      key: k => { if (k === 'Enter' && !check.disabled) check.click(); },
      assist: () => {
        const i = slots.findIndex(s => { const x = at(s); return !x || x.i !== slots.indexOf(s); });
        if (i < 0) return 'حلّك صحيح حتى الآن!';
        const cur = slots[i].querySelector('.card'); if (cur) pool.appendChild(cur);
        const c = box.querySelector(`.card[data-c="${cards.findIndex(x => x.i === i)}"]`); slots[i].appendChild(c); c.classList.add('fixed'); refresh();
        return `وضعتُ لك السطر ${i + 1} في مكانه.`;
      },
    };
  };

  const KIND = Object.assign({}, B.play.KIND, {
    mathin: ['⌨️', 'اكتب الجواب'], slider: ['🎚️', 'حرّك واكتشف'], vartable: ['📊', 'أكمل جدول التغيرات'],
    build: ['🧱', 'ابنِ الحل'], why: ['🧠', 'علّل: لماذا؟'],
  });

  B.jplay = {
    KIND,
    instance: (q, r) => (q.gen ? { ...q, ...q.gen(r) } : q),
    mount(el, q, opts) {
      if (!R[q.k]) return B.play.mount(el, q.k === 'why' ? { ...q, k: 'qcm' } : q, opts);
      let finished = false;
      const o = { r: opts.r, fx: Object.assign({ tap() {}, thud() {} }, opts.fx), done: res => { if (finished) return; finished = true; opts.onDone(res); } };
      el.innerHTML = '';
      el.appendChild(h(`<h2 class="qtext">${B.tex(q.q)}</h2>`));
      if (q.fig) el.appendChild(h(`<div class="qfig">${q.fig}</div>`));
      const c = R[q.k](el, q, o);
      return { assist: c.assist, key: c.key || (() => {}) };
    },
  };
})();
