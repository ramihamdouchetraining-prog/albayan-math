/* =====================================================================
   منصة البيان — شريط «الباك الأبيض الوطني»: عدّاد الموعد القادم
   يُركَّب في أي عنصر [data-eventbar] (الصفحة الرئيسية، لوحة البكالوريا).
   لا يظهر شيء إن لم يكن هناك موعد معلن.
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN || {}, CFG = B.config || {}, online = !!(CFG.supabaseUrl && CFG.supabaseKey);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const two = n => String(n).padStart(2, '0');
  const TZ = 'Africa/Algiers';
  let data = null, skew = 0, req = null;

  const load = () => req || (req = (async () => {
    try {
      if (online) {
        const r = await fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/event_list', { method: 'POST', headers: { apikey: CFG.supabaseKey, Authorization: 'Bearer ' + CFG.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_level: '3as' }) });
        if (!r.ok) return null;
        data = await r.json();
      } else {
        const db = JSON.parse(localStorage.getItem('bayan.live.mock') || 'null');
        if (!db) return null;
        data = { now: new Date().toISOString(), events: db.events.filter(e => e.published).map(e => ({ ...e, ends_at: new Date(Date.parse(e.starts_at) + e.duration_min * 60000).toISOString(), registered: db.entries.filter(x => x.event_id === e.id).length })) };
      }
      skew = Date.parse(data.now) - Date.now();
      return data;
    } catch { return null; }
  })());

  const pick = () => {
    if (!data || !data.events) return null;
    const t = Date.now() + skew;
    const live = data.events.find(e => Date.parse(e.starts_at) <= t && t < Date.parse(e.ends_at));
    if (live) return { e: live, st: 'live' };
    const soon = data.events.filter(e => Date.parse(e.starts_at) > t).sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))[0];
    if (soon && Date.parse(soon.starts_at) - t < 45 * 86400000) return { e: soon, st: 'soon' };
    const ended = data.events.filter(e => Date.parse(e.ends_at) <= t && t - Date.parse(e.ends_at) < 4 * 86400000).sort((a, b) => Date.parse(b.ends_at) - Date.parse(a.ends_at))[0];
    return ended ? { e: ended, st: 'ended' } : null;
  };
  const cd = ms => { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400); return d ? `${d}ي ${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; };

  function render(el) {
    const p = pick(); if (!p) { el.innerHTML = ''; return; }
    const { e, st } = p, when = new Date(e.starts_at).toLocaleString('ar-DZ', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false });
    const href = `live.html#e=${encodeURIComponent(e.id)}`;
    el.innerHTML = `<a class="eventbar ${st}" href="${href}">
      <span class="eb-ico">${st === 'live' ? '🔴' : st === 'soon' ? '📣' : '🏆'}</span>
      <span class="eb-t"><b>${st === 'live' ? 'مباشر الآن: ' : ''}${esc(e.title)}</b><small>${st === 'live' ? 'الامتحان جارٍ — ادخل قبل الإغلاق' : st === 'soon' ? `${esc(when)} • امتحان وطني مجاني${e.registered ? ` • ${e.registered} مسجّلاً` : ''}` : 'النتائج ودوري الثانويات متاحة'}</small></span>
      ${st !== 'ended' ? `<span class="eb-cd" data-eb="${esc(st === 'live' ? e.ends_at : e.starts_at)}"></span>` : ''}
      <span class="eb-go">${st === 'live' ? 'ادخل الآن' : st === 'soon' ? 'سجّلني' : 'النتائج'}</span></a>`;
  }
  const tick = () => document.querySelectorAll('[data-eb]').forEach(x => { const ms = Date.parse(x.dataset.eb) - (Date.now() + skew); x.textContent = cd(ms); if (ms <= 0 && !x.dataset.done) { x.dataset.done = '1'; const host = x.closest('[data-eventbar]'); if (host) setTimeout(() => render(host), 1500); } });
  const mount = async () => {
    const els = [...document.querySelectorAll('[data-eventbar]:not([data-eb-on])')]; if (!els.length) return;
    els.forEach(el => el.setAttribute('data-eb-on', ''));
    await load(); els.forEach(render); tick();
  };
  setInterval(tick, 1000);
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
