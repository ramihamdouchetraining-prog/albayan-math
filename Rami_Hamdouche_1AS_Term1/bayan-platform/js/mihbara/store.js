/* محبرة البيان — مخزن الوثائق المحلي ونموذج الورقة (يعمل في المتصفح وفي Node).
   الوثيقة: { head, exos:[{title, points, lines, blocks:[{t, text, fig?, svg?}]}] } */
(function (root) {
  'use strict';
  const geo = () => (typeof module !== 'undefined' && module.exports ? require('./board/core.js') : root.MihbaraGeo);
  const lib = () => (typeof module !== 'undefined' && module.exports ? require('./figures/lib.js') : root.MihbaraFig);
  const KEY = 'mihbara.docs.v1', OLD = 'mihbara.doc.v1';
  const TYPES = ['p', 'q', 'h', 'm', 'tab', 'fig', 'n', 's', 'br', 'x'];
  const SRC = /^[a-z0-9-]{1,60}#\d{1,3}$/;
  const HEAD = ['etab', 'ens', 'niveau', 'duree', 'titre', 'year'];
  const str = (v, max) => String(v == null ? '' : v).slice(0, max);
  const newId = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const exo = () => ({ title: '', points: '', lines: 0, blocks: [{ t: 'p', text: '' }, { t: 'q', text: '' }] });
  const blank = () => ({ head: { etab: '', ens: '', niveau: '', duree: 'ساعة واحدة', titre: 'فرض الفصل الأول', year: '2026/2027' }, exos: [exo()] });

  /* يُمرَّر عليه كل ما يأتي من ملف أو من التخزين: لا يبقى إلا ما نعرفه */
  function clean(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.exos)) throw new Error('ملف غير صالح');
    const head = {};
    for (const k of HEAD) head[k] = str(d.head && d.head[k], 200);
    const exos = d.exos.slice(0, 50).map((x) => ({
      title: str(x && x.title, 200), ...(SRC.test(String((x && x.src) || '')) ? { src: x.src } : {}), points: str(x && x.points, 10), lines: Math.max(0, Math.min(20, Math.round(+(x && x.lines) || 0))),
      blocks: (Array.isArray(x && x.blocks) ? x.blocks : []).slice(0, 300).filter((b) => b && TYPES.includes(b.t)).map((b) => {
        const o = { t: b.t, text: str(b.text, 20000) };
        // نقاط السؤال، والحل الخام وصورة التمرين الخام (من بنك البيان)
        if ((b.t === 'q' || b.t === 'h') && /^\d{1,2}([.,]\d{1,2})?$/.test(String(b.pts || ''))) o.pts = String(b.pts).replace(',', '.');
        if (b.t === 's' && b.raw === true) o.raw = true;
        if (b.t === 'x' && /^x\/[0-9a-f]{6,40}\.jpg$/.test(String(b.img || ''))) o.img = b.img;
        if (b.t === 'fig') {
          if (lib().valid(b.fig)) o.fig = { tpl: b.fig.tpl, p: lib().params(b.fig.tpl, b.fig.p) };
          else try { o.fig = geo().validate(JSON.parse(JSON.stringify(b.fig))); } catch (e) { o.fig = { v: 1, objects: [] }; }
          o.svg = str(b.svg, 400000);
        }
        return o;
      }),
    }));
    return { head, exos: exos.length ? exos : [exo()] };
  }

  function open(storage) {
    let state = null;
    try { state = JSON.parse(storage.getItem(KEY)); } catch (e) { state = null; }
    const docs = [];
    for (const it of (state && Array.isArray(state.docs) ? state.docs : [])) {
      try { docs.push({ id: str(it.id, 40) || newId(), name: str(it.name, 120) || 'وثيقة', updated: +it.updated || 0, doc: clean(it.doc), ...(/^(4AM|1AS|2AS|3AS)$/.test(it.lvl) ? { lvl: it.lvl } : {}) }); } catch (e) { /* وثيقة تالفة: نتخطاها */ }
    }
    if (!docs.length) {
      let first = null;
      try { first = clean(JSON.parse(storage.getItem(OLD))); } catch (e) { first = null; }   // ورقة النسخة السابقة
      docs.push({ id: newId(), name: (first && first.head.titre) || 'وثيقتي الأولى', updated: Date.now(), doc: first || blank() });
    }
    const active = docs.some((x) => x.id === (state && state.active)) ? state.active : docs[0].id;

    const api = {
      docs, active,
      current: () => api.docs.find((x) => x.id === api.active),
      save() { storage.setItem(KEY, JSON.stringify({ active: api.active, docs: api.docs })); },
      add(name, doc) { const it = { id: newId(), name: str(name, 120) || 'وثيقة جديدة', updated: Date.now(), doc: doc ? clean(doc) : blank() }; api.docs.unshift(it); api.active = it.id; return it; },
      remove(id) {
        const i = api.docs.findIndex((x) => x.id === id);
        if (i < 0) return;
        api.docs.splice(i, 1);
        if (!api.docs.length) api.add('وثيقة جديدة');
        if (api.active === id) api.active = api.docs[0].id;
      },
    };
    return api;
  }

  const api = { open, clean, blank, exo, TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MihbaraStore = api;
})(typeof window !== 'undefined' ? window : globalThis);
