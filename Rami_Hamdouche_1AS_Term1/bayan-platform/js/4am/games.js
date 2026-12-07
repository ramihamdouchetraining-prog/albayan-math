/* =====================================================================
   فضاء 4 متوسط — ألعاب «الاستراحة» الخمس (كل واحدة مرتبطة بقصة في الكتاب)
   BAYAN.games[id](el, { r, fx, say, done(stars) })
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN;
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const starsFor = miss => (miss === 0 ? 3 : miss <= 2 ? 2 : 1);
  const signed = v => String(v).replace('-', '−');
  const G = {};

  /* ============ 1. بلاط إقليدس ============ */
  G.euclid = (el, api) => {
    const sets = [[21, 15], [24, 9], [30, 18], [26, 10], [35, 15], [33, 12], [28, 20], [36, 15]];
    const rounds = B.play.shuffle(sets, api.r).slice(0, 2);
    let round = 0, miss = 0;
    const COL = ['#2bb3a3', '#E9A93B', '#8f7ee7', '#e8714a', '#4c93e0', '#d0577e'];
    const start = () => {
      const [W, H] = rounds[round];
      let x = 0, y = 0, w = W, ht = H, color = 0, side = 0;
      const lines = [];
      el.innerHTML = '';
      const u = Math.min(320 / W, 220 / H);
      const box = h(`<div class="game euclid"><p class="g-goal">أرضية <b dir="ltr">${W} × ${H}</b>. ما <b>أكبر مربع</b> يمكن قصّه من الجزء الأبيض؟ كرّر حتى لا يبقى شيء.</p>
        <svg viewBox="-2 -2 ${W * u + 4} ${H * u + 4}" class="g-board" direction="ltr"><rect x="0" y="0" width="${W * u}" height="${H * u}" class="g-floor"/><g class="cuts"></g></svg>
        <div class="g-log" dir="ltr"></div><div class="g-ask"></div></div>`);
      el.appendChild(box);
      const cuts = box.querySelector('.cuts'), ask = box.querySelector('.g-ask'), log = box.querySelector('.g-log');
      const choices = (q, opts, right, onOk, why) => {
        ask.innerHTML = `<p><b>${q}</b></p><div class="g-choices">${opts.map(v => `<button class="btn" data-v="${v}">${v}</button>`).join('')}</div>`;
        ask.querySelector('.g-choices').addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b || b.disabled) return;
          if (Number(b.dataset.v) === right) { api.fx.ok(); onOk(); } else { miss++; b.disabled = true; b.classList.add('no'); api.fx.bad(); api.say(why(Number(b.dataset.v)), 'sad'); }
        });
      };
      const uniq = (right, cand) => { const s = new Set([right]); cand.forEach(c => { if (c > 0 && s.size < 4) s.add(c); }); let k = 1; while (s.size < 4) s.add(right + k++); return [...s].sort((a, b) => a - b); };
      const step = () => {
        if (!w || !ht) return askPgcd();
        const s = Math.min(w, ht), big = Math.max(w, ht);
        choices(`ضلع أكبر مربع يدخل في <span dir="ltr">${w} × ${ht}</span>؟`, uniq(s, [big, s - 1, Math.floor(big / 2), s + 1]), s,
          () => cut(s), v => (v > s ? 'هذا المربع أكبر من أحد البعدين: لا يدخل!' : 'يدخل، لكن يوجد مربع أكبر منه.'));
      };
      const cut = s => {
        side = s;
        const horizontal = w >= ht, k = Math.floor(Math.max(w, ht) / s), rest = Math.max(w, ht) % s;
        lines.push(`${Math.max(w, ht)} = ${s} × ${k} + ${rest}`);
        for (let i = 0; i < k; i++) {
          const rx = horizontal ? x + i * s : x, ry = horizontal ? y : y + i * s;
          cuts.insertAdjacentHTML('beforeend', `<g class="cut" style="animation-delay:${i * 0.13}s"><rect x="${rx * u}" y="${ry * u}" width="${s * u}" height="${s * u}" fill="${COL[color % COL.length]}"/><text x="${(rx + s / 2) * u}" y="${(ry + s / 2) * u + 5}">${s}</text></g>`);
        }
        if (horizontal) { x += k * s; w = rest; } else { y += k * s; ht = rest; }
        color++;
        log.innerHTML = lines.map(l => `<div>${l}</div>`).join('');
        api.say(rest ? `قصصنا ${k === 1 ? 'مربعاً واحداً' : k === 2 ? 'مربعين' : k + ' مربعات'}، والباقي ${rest}. هذه قسمة إقليدية!` : 'لم يبقَ شيء… لاحظ ضلع آخر مربع!', 'happy');
        step();
      };
      const askPgcd = () => {
        const g = gcd(W, H);
        choices(`إذن <span dir="ltr">PGCD(${W} ; ${H})</span> يساوي؟`, uniq(g, [rounds[round][1], 1, g * 2, g + 2]), g, askCount, () => 'انظر إلى ضلع آخر مربع قصصناه (آخر باقٍ غير معدوم).');
      };
      const askCount = () => {
        const g = side, count = (W / g) * (H / g);
        cuts.insertAdjacentHTML('beforeend', `<g class="mesh">${[...Array(W / g - 1)].map((_, i) => `<line x1="${(i + 1) * g * u}" y1="0" x2="${(i + 1) * g * u}" y2="${H * u}"/>`).join('')}${[...Array(H / g - 1)].map((_, i) => `<line y1="${(i + 1) * g * u}" x1="0" y2="${(i + 1) * g * u}" x2="${W * u}"/>`).join('')}</g>`);
        choices(`ولو بلّطنا الأرضية كلها ببلاط ضلعه ${g}: كم بلاطة؟`, uniq(count, [W / g + H / g, count + 1, 2 * (W / g + H / g), W / g]), count, () => {
          round++;
          if (round < rounds.length) { ask.innerHTML = '<button class="btn gold">أرضية جديدة ←</button>'; ask.firstChild.addEventListener('click', start); }
          else api.done(starsFor(miss));
        }, () => 'العدد = (الطول ÷ الضلع) × (العرض ÷ الضلع).');
      };
      step();
    };
    start();
  };

  /* ============ 2. ميزان الخوارزمي ============ */
  G.balance = (el, api) => {
    let round = 0, miss = 0;
    const start = () => {
      const x = int(api.r, 2, 6), c = round === 0 ? 0 : int(api.r, 1, 2), a = c + (round === 0 ? int(api.r, 2, 3) : int(api.r, 2, 3));
      const b = int(api.r, 1, round === 2 ? 6 : 4), d = (a - c) * x + b;
      let L = { x: a, n: b }, Rr = { x: c, n: d };
      el.innerHTML = '';
      const box = h(`<div class="game balance"><p class="g-goal">المعادلة ${round + 1} / 3: اترك <b>صندوقاً واحداً</b> وحده في كفّة دون أن يميل الميزان. كل صندوق يخفي العدد نفسه <b dir="ltr">x</b>.</p>
        <div class="eq" dir="ltr"></div><div class="scale-wrap"></div><div class="g-ops"></div></div>`);
      el.appendChild(box);
      const eq = box.querySelector('.eq'), wrap = box.querySelector('.scale-wrap'), ops = box.querySelector('.g-ops');
      const side = s => { const t = []; if (s.x) t.push((s.x > 1 ? s.x : '') + 'x'); if (s.n || !s.x) t.push(String(s.n)); return t.join(' + '); };
      const pan = (s, cx) => {
        let g = '';
        for (let i = 0; i < s.x; i++) { const px = cx - 62 + (i % 4) * 32, py = 76 - Math.floor(i / 4) * 30; g += `<g class="bx"><rect x="${px}" y="${py}" width="28" height="26" rx="5"/><text x="${px + 14}" y="${py + 18}">x</text></g>`; }
        const base = 76 - Math.ceil(s.x / 4) * 30 + 20;
        for (let i = 0; i < s.n; i++) { const px = cx - 56 + (i % 8) * 16, py = (s.x ? base - 12 : 94) - Math.floor(i / 8) * 16; g += `<g class="un"><circle cx="${px}" cy="${py}" r="7"/><text x="${px}" y="${py + 3.5}">1</text></g>`; }
        return g + `<path d="M${cx - 70} 104h140" class="tray"/><path d="M${cx - 55} 104L${cx} 128L${cx + 55} 104" class="rope"/>`;
      };
      const draw = tilt => {
        eq.textContent = `${side(L)}  =  ${side(Rr)}`;
        wrap.innerHTML = `<svg viewBox="0 -60 340 250" class="g-board"><g class="beam" style="transform:rotate(${tilt || 0}deg)"><path d="M85 128H255" class="bar"/><g>${pan(L, 85)}</g><g>${pan(Rr, 255)}</g></g><path d="M170 128v48M135 180h70" class="stand"/><circle cx="170" cy="128" r="6" class="pivot"/></svg>`;
      };
      const solved = () => (L.x === 1 && L.n === 0 && Rr.x === 0) || (Rr.x === 1 && Rr.n === 0 && L.x === 0);
      const divisor = () => (L.n === 0 && Rr.x === 0 && L.x > 1 && Rr.n % L.x === 0 ? L.x : 0);
      const buttons = () => {
        if (solved()) {
          ops.innerHTML = `<p><b>انعزل المجهول!</b> فما قيمة x؟</p><div class="g-choices">${B.play.shuffle([x, x + 1, x - 1 || x + 3, x + 2], api.r).map(v => `<button class="btn" data-x="${v}">${v}</button>`).join('')}</div>`;
          return;
        }
        const k = divisor();
        ops.innerHTML = `<div class="g-choices">
          <button class="btn teal" data-op="u">انزع 1 من الكفّتين</button>
          <button class="btn teal" data-op="x">انزع صندوقاً من الكفّتين</button>
          ${k ? `<button class="btn gold" data-op="d">اقسم الكفّتين على ${k}</button>` : '<button class="btn" data-op="d0">اقسم الكفّتين</button>'}
          <button class="btn" data-op="l">انزع 1 من اليسرى فقط</button></div>`;
      };
      ops.addEventListener('click', e => {
        const bt = e.target.closest('button'); if (!bt || bt.disabled) return;
        if (bt.dataset.next != null) { round++; return start(); }
        if (bt.dataset.x != null) {
          if (Number(bt.dataset.x) !== x) { miss++; bt.disabled = true; bt.classList.add('no'); api.fx.bad(); return api.say('انظر ما يقابل الصندوق في الكفّة الأخرى.', 'sad'); }
          api.fx.ok(); api.say(`صحيح! تحقّق: ${a}×${x} + ${b} = ${a * x + b}`, 'happy');
          if (round < 2) ops.innerHTML = '<button class="btn gold" data-next>المعادلة التالية ←</button>'; else { ops.innerHTML = ''; api.done(starsFor(miss)); }
          return;
        }
        const op = bt.dataset.op;
        const bad = msg => { miss++; api.fx.bad(); api.say(msg, 'sad'); };
        if (op === 'l') { bad('مال الميزان! ما تفعله في كفّة يجب أن تفعله في الأخرى.'); draw(L.n || L.x ? 9 : 0); setTimeout(() => draw(0), 800); return; }
        if (op === 'u') { if (!L.n || !Rr.n) return bad('لا توجد وحدة في الكفّتين معاً.'); L.n--; Rr.n--; api.fx.tap(); }
        if (op === 'x') { if (!L.x || !Rr.x) return bad('لا يوجد صندوق في الكفّتين معاً.'); L.x--; Rr.x--; api.fx.tap(); }
        if (op === 'd0') return bad('لا تقسم الآن: اعزل أولاً الصناديق في كفّة والوحدات في الأخرى.');
        if (op === 'd') { const k = divisor(); Rr.n /= k; L.x = 1; api.fx.ok(); }
        draw(0); buttons();
      });
      draw(0); buttons();
    };
    start();
  };

  /* ============ 3. صائد المستقيمات ============ */
  G.lines = (el, api) => {
    let round = 0, miss = 0;
    const board = { x: [-6, 6], y: [-6, 6] }, F = B.fig;
    const start = () => {
      let a, b, stars;
      do {
        a = round === 3 ? pick(api.r, [-1.5, -0.5, 0.5, 1.5]) : round === 0 ? pick(api.r, [1, 2]) : pick(api.r, [-3, -2, -1, 1, 2, 3]);
        b = round === 0 ? 0 : int(api.r, -3, 3);
        const xs = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].filter(t => Number.isInteger(a * t + b) && Math.abs(a * t + b) <= 6);
        stars = B.play.shuffle(xs, api.r).slice(0, round >= 2 ? 2 : 3).map(t => [t, a * t + b]);
      } while (stars.length < 2);
      el.innerHTML = '';
      const box = h(`<div class="game lines"><p class="g-goal">الجولة ${round + 1} / 4: اضبط <b dir="ltr">a</b> و <b dir="ltr">b</b> حتى يمر المستقيم بكل النجوم.${round === 0 ? ' (دالة خطية: يمر من المبدأ)' : ''}</p>
        <div class="eq" dir="ltr"></div><div class="board-wrap">${F.board(board, [])}</div>
        <label class="slider">معامل التوجيه a <input type="range" min="-3" max="3" step="0.5" value="0" data-v="a"><output dir="ltr">0</output></label>
        <label class="slider">الترتيب عند المبدأ b <input type="range" min="-5" max="5" step="1" value="${round === 0 ? 0 : 1}" data-v="b" ${round === 0 ? 'disabled' : ''}><output dir="ltr">${round === 0 ? 0 : 1}</output></label>
        <button class="btn gold fire">🚀 أطلق المستقيم</button></div>`);
      el.appendChild(box);
      const f = F.frame(board), user = box.querySelector('.user'), eq = box.querySelector('.eq'), [sa, sb] = box.querySelectorAll('input');
      const draw = () => {
        const A = Number(sa.value), Bv = Number(sb.value), e = F.clip(f, A, Bv);
        sa.nextElementSibling.textContent = signed(A); sb.nextElementSibling.textContent = signed(Bv);
        eq.textContent = `y = ${signed(A)}x ${Bv < 0 ? '− ' + -Bv : '+ ' + Bv}`;
        const l = e ? `<line x1="${f.X(e[0][0])}" y1="${f.Y(e[0][1])}" x2="${f.X(e[1][0])}" y2="${f.Y(e[1][1])}" class="fg-l curve mine"/>` : '';
        user.innerHTML = l + stars.map(p => `<text x="${f.X(p[0])}" y="${f.Y(p[1]) + 8}" text-anchor="middle" class="star ${Math.abs(A * p[0] + Bv - p[1]) < 1e-9 ? 'hit' : ''}">★</text>`).join('');
      };
      box.addEventListener('input', () => { api.fx.tap(); draw(); });
      box.querySelector('.fire').addEventListener('click', e => {
        const A = Number(sa.value), Bv = Number(sb.value), hit = stars.filter(p => Math.abs(A * p[0] + Bv - p[1]) < 1e-9).length;
        if (hit < stars.length) { miss++; api.fx.bad(); return api.say(hit ? `أصبتَ ${hit} فقط. احسب a = فرق الترتيبين ÷ فرق الفاصلتين.` : 'لا نجمة بعد. أين يقطع المستقيم محور التراتيب؟', 'sad'); }
        api.fx.ok(); api.say('إصابة كاملة! المعادلة صحيحة.', 'happy'); sa.disabled = sb.disabled = true;
        const btn = e.currentTarget;
        if (round < 3) { const next = h('<button class="btn gold">الجولة التالية ←</button>'); next.addEventListener('click', () => { round++; start(); }); btn.replaceWith(next); }
        else { btn.disabled = true; api.done(starsFor(miss)); }
      });
      draw();
    };
    start();
  };

  /* ============ 4. حبل المسّاحين ============ */
  G.rope = (el, api) => {
    const ropes = [12, 30, 24]; let round = 0, miss = 0;
    const start = () => {
      const N = ropes[round];
      el.innerHTML = '';
      const box = h(`<div class="game rope"><p class="g-goal">الحبل ${round + 1} / 3: <b>${N}</b> مسافة متساوية. وزّعها على أضلاع مثلث حتى تحصل على <b>زاوية قائمة</b>.</p>
        <div class="tri-wrap"></div>
        <label class="slider">الضلع الأول <input type="range" min="1" max="${N / 2}" value="${Math.round(N / 3)}"><output></output></label>
        <label class="slider">الضلع الثاني <input type="range" min="1" max="${N / 2}" value="${Math.round(N / 3)}"><output></output></label>
        <div class="eq" dir="ltr"></div><button class="btn gold pin">📌 ثبّت الأوتاد</button></div>`);
      el.appendChild(box);
      const [s1, s2] = box.querySelectorAll('input'), wrap = box.querySelector('.tri-wrap'), eq = box.querySelector('.eq');
      const vals = () => { const a = Number(s1.value), b = Number(s2.value); return [a, b, N - a - b]; };
      const draw = () => {
        const [a, b, c] = vals();
        s1.nextElementSibling.textContent = a; s2.nextElementSibling.textContent = b;
        if (c <= 0 || a + b <= c || a + c <= b || b + c <= a) { wrap.innerHTML = '<p class="g-broken">🪢 لا ينغلق المثلث: كل ضلع يجب أن يكون أقصر من مجموع الآخرين.</p>'; eq.textContent = `c = ${N} − ${a} − ${b} = ${c}`; return; }
        const cosC = (a * a + b * b - c * c) / (2 * a * b), th = Math.acos(Math.max(-1, Math.min(1, cosC))), u = 190 / Math.max(a, b, c);
        const O = [0, 0], P = [a * u, 0], Q = [b * u * Math.cos(th), -b * u * Math.sin(th)];
        const xs = [O[0], P[0], Q[0]], ys = [O[1], P[1], Q[1]], minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX, ht = Math.max(...ys) - minY;
        const knots = (A, Bb, k) => [...Array(k)].map((_, i) => `<circle cx="${A[0] + (Bb[0] - A[0]) * i / k}" cy="${A[1] + (Bb[1] - A[1]) * i / k}" r="4.2" class="knot"/>`).join('');
        const deg = th * 180 / Math.PI, right = Math.abs(deg - 90) < 1e-6;
        const mid = (A, Bb, t) => `<text x="${(A[0] + Bb[0]) / 2}" y="${(A[1] + Bb[1]) / 2}" class="side">${t}</text>`;
        wrap.innerHTML = `<svg viewBox="${minX - 26} ${minY - 26} ${w + 52} ${ht + 52}" class="g-board rope-svg ${right ? 'square' : ''}" direction="ltr"><polygon points="${[O, P, Q].map(p => p.join(',')).join(' ')}"/>${knots(O, P, a)}${knots(P, Q, c)}${knots(Q, O, b)}${mid(O, P, a)}${mid(P, Q, c)}${mid(Q, O, b)}<text x="24" y="-12" class="ang">${right ? '∟ 90°' : deg.toFixed(1) + '°'}</text></svg>`;
        const [s1v, s2v, big] = [a, b, c].sort((m, n) => m - n), sum = s1v * s1v + s2v * s2v;
        eq.textContent = `${s1v}² + ${s2v}² = ${sum}   ${sum === big * big ? '=' : '≠'}   ${big}² = ${big * big}`;
      };
      box.addEventListener('input', () => { api.fx.tap(); draw(); });
      box.querySelector('.pin').addEventListener('click', e => {
        const s = vals().sort((m, n) => m - n);
        if (!(s[0] > 0 && s[0] ** 2 + s[1] ** 2 === s[2] ** 2)) { miss++; api.fx.bad(); return api.say('ليست قائمة بعد: يجب أن يساوي مربع أطول ضلع مجموع مربعي الآخرين.', 'sad'); }
        api.fx.ok(); api.say(`رائع! ${s[0]}² + ${s[1]}² = ${s[2]}² — هكذا رسم القدماء الزاوية القائمة.`, 'happy'); s1.disabled = s2.disabled = true;
        const btn = e.currentTarget;
        if (round < 2) { const next = h('<button class="btn gold">حبل أطول ←</button>'); next.addEventListener('click', () => { round++; start(); }); btn.replaceWith(next); }
        else { btn.disabled = true; api.done(starsFor(miss)); }
      });
      draw();
    };
    start();
  };

  /* ============ 5. كنز المعلم ============ */
  G.treasure = (el, api) => {
    const board = { x: [-6, 6], y: [-6, 6] }, F = B.fig;
    const inside = p => Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 6 && Number.isInteger(p[0]) && Number.isInteger(p[1]);
    const vec = v => `(${signed(v[0])} ; ${signed(v[1])})`;
    let P = [int(api.r, -4, -1), int(api.r, -4, -1)];
    const A = P.slice(), steps = [];
    const kinds = ['trans', 'mid', 'sym', 'rot', 'trans'];
    let cur = P;
    kinds.forEach((k, i) => {
      let next, text, hint, mark = null, tries = 0;
      do {
        tries++;
        if (k === 'trans') { const v = [int(api.r, -5, 5), int(api.r, -5, 5)]; next = [cur[0] + v[0], cur[1] + v[1]]; text = `انسحب بالشعاع <bdi dir="ltr">u${vec(v)}</bdi>`; hint = 'أضف المركبتين إلى الإحداثيين.'; if (!v[0] && !v[1]) next = [99, 99]; }
        if (k === 'mid') { const q = [int(api.r, -6, 6), int(api.r, -6, 6)]; next = [(cur[0] + q[0]) / 2, (cur[1] + q[1]) / 2]; mark = q; text = `اذهب إلى منتصف القطعة بين موضعك و <bdi dir="ltr">Q${vec(q)}</bdi>`; hint = 'المنتصف: نصف مجموع الفاصلتين ونصف مجموع الترتيبتين.'; if (q[0] === cur[0] && q[1] === cur[1]) next = [99, 99]; }
        if (k === 'sym') { next = [-cur[0], -cur[1]]; text = 'اقفز إلى نظيرة موضعك بالنسبة إلى المبدأ <bdi dir="ltr">O</bdi>'; hint = 'التناظر بالنسبة إلى المبدأ يعكس إشارتي الإحداثيين.'; if (!next[0] && !next[1]) next = [1, 1]; }
        if (k === 'rot') { next = [-cur[1], cur[0]]; text = 'در بالدوران الذي مركزه <bdi dir="ltr">O</bdi> وزاويته <bdi dir="ltr">90°</bdi> في الاتجاه المباشر'; hint = 'ربع دورة عكس عقارب الساعة: (x ; y) تصير (−y ; x).'; }
      } while ((!inside(next) || (next[0] === cur[0] && next[1] === cur[1])) && tries < 200);
      if (!inside(next)) { next = [0, 1]; const v = [next[0] - cur[0], next[1] - cur[1]]; text = `انسحب بالشعاع <bdi dir="ltr">u${vec(v)}</bdi>`; hint = 'أضف المركبتين إلى الإحداثيين.'; mark = null; }
      steps.push({ text, hint, mark, goal: next }); cur = next; void i;
    });
    let i = 0, miss = 0, here = A, trail = [A];
    el.innerHTML = '';
    const box = h(`<div class="game treasure"><p class="g-goal"></p><div class="board-wrap">${F.board(board, [])}</div><p class="g-here"></p></div>`);
    el.appendChild(box);
    const goal = box.querySelector('.g-goal'), user = box.querySelector('.user'), where = box.querySelector('.g-here'), svg = box.querySelector('svg'), f = F.frame(board);
    const draw = wrong => {
      const st = steps[i];
      const path = trail.length > 1 ? `<polyline points="${trail.map(p => f.P(p).join(',')).join(' ')}" class="trail"/>` : '';
      const mark = st && st.mark ? `<circle cx="${f.X(st.mark[0])}" cy="${f.Y(st.mark[1])}" r="6" class="fg-pick alt"/><text x="${f.X(st.mark[0]) + 9}" y="${f.Y(st.mark[1]) - 8}" class="fg-t lbl">Q</text>` : '';
      const me = `<text x="${f.X(here[0])}" y="${f.Y(here[1]) + 8}" text-anchor="middle" class="walker">${st ? '🧭' : '💰'}</text>`;
      user.innerHTML = path + mark + me + (wrong ? `<text x="${f.X(wrong[0])}" y="${f.Y(wrong[1]) + 7}" text-anchor="middle" class="miss-x">✘</text>` : '');
      goal.innerHTML = st ? `الخطوة ${i + 1} / ${steps.length}: ${st.text}. <b>اضغط على الموضع الجديد.</b>` : '🎉 <b>وجدتَ الكنز!</b>';
      where.innerHTML = `موضعك: <bdi dir="ltr">${vec(here)}</bdi>`;
    };
    svg.addEventListener('click', e => {
      if (i >= steps.length) return;
      const m = svg.getScreenCTM(); if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), [x, y] = f.inv(p.x, p.y).map(Math.round);
      if (!inside([x, y])) return;
      if (x !== steps[i].goal[0] || y !== steps[i].goal[1]) { miss++; api.fx.bad(); api.say(steps[i].hint, 'sad'); return draw([x, y]); }
      here = steps[i].goal; trail.push(here); i++; api.fx.ok(); api.say(i < steps.length ? 'أنت على الدرب الصحيح!' : 'الكنز لك يا بطل!', 'happy'); draw();
      if (i >= steps.length) api.done(starsFor(miss));
    });
    draw();
  };

  B.games = G;
})();
