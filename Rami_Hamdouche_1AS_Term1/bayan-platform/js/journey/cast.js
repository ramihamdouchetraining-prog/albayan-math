/* شخصيات رحلة البكالوريا (مستقلة عن أبطال 4 متوسط):
   زيد وريم تلميذان في الثانوي، والأستاذ إدريس مرشدهما.
   الرسوم بأسلوب المانهوا، وُلّدت على Hugging Face (FLUX.1 Krea [dev]) ثم قُصّت بـ tools/journey/cutout_cast.py
   إلى img/cast/<who>-<mood>.webp و ‎-bust.webp. وصف التوليد في docs/rihla-cast.md.

   B.cast(who, mood, {prop, bust}) → عنصر حيّ: تنفّس وتمايل خفيف، قفزة وتلويح عند الفرح،
   ميل الرأس وفقاعة «؟» عند التفكير، والنظرة تميل نحو الإصبع (--lx/--ly يضبطهما js/4am/heroes.js لكل .hero-svg).
   الحركة كلها في css/journey.css (.cast …) وتتوقف مع prefers-reduced-motion. */
(function () {
  'use strict';
  const B = window.BAYAN = window.BAYAN || {};
  /* أبعاد الصور (لحجز المكان قبل التحميل) */
  const SIZE = {
    'zaid-idle': [194, 640], 'zaid-happy': [234, 640], 'zaid-think': [203, 640],
    'reem-idle': [275, 640], 'reem-happy': [267, 640], 'reem-think': [390, 640],
    'idris-idle': [281, 640], 'idris-happy': [285, 640], 'idris-think': [234, 640],
  };
  const PROPS = {
    star: '<svg viewBox="0 0 40 40"><path d="M20 3l5.2 10.6 11.7 1.7-8.5 8.3 2 11.6L20 29.7 9.6 35.2l2-11.6-8.5-8.3 11.7-1.7z" fill="#F6B62B" stroke="#C98A12" stroke-width="2" stroke-linejoin="round"/></svg>',
    bulb: '<svg viewBox="0 0 40 40"><circle cx="20" cy="16" r="11" fill="#FFC93C" stroke="#D99A13" stroke-width="2"/><rect x="14.5" y="26" width="11" height="8" rx="2" fill="#8D96A8"/><path d="M16 17l2-4 2 4 2-4 2 4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    crown: '<svg viewBox="0 0 40 40"><path d="M5 30L3 11l9 7 8-12 8 12 9-7-2 19z" fill="#F6B62B" stroke="#B7832A" stroke-width="2" stroke-linejoin="round"/><rect x="5" y="30" width="30" height="5" rx="1.5" fill="#E0A82E" stroke="#B7832A" stroke-width="1.6"/><circle cx="20" cy="22" r="3" fill="#2bb3a3"/><circle cx="11" cy="24" r="2" fill="#e06a6a"/><circle cx="29" cy="24" r="2" fill="#e06a6a"/></svg>',
    plan: '<svg viewBox="0 0 40 40"><rect x="5" y="8" width="30" height="24" rx="3" fill="#1D3557"/><rect x="7" y="10" width="26" height="19" rx="2" fill="#F4EAD2"/><path d="M20 10v19M10 15h7M10 20h7M23 15h7M23 20h5" stroke="#8C7E60" stroke-width="1.4"/></svg>',
  };
  B.castNames = { zaid: 'زيد', reem: 'ريم', idris: 'الأستاذ إدريس' };
  B.cast = (who, mood = 'idle', opt = {}) => {
    if (!B.castNames[who]) who = 'zaid';
    const pic = mood === 'happy' ? 'happy' : mood === 'think' || mood === 'sad' ? 'think' : 'idle';
    const file = `${who}-${pic}${opt.bust ? '-bust' : ''}`;
    const [w, h] = opt.bust ? [256, 280] : SIZE[`${who}-${pic}`];
    const prop = PROPS[opt.prop] ? `<span class="cs-prop ${opt.prop}">${PROPS[opt.prop]}</span>` : '';
    const bubble = mood === 'think' && !opt.bust ? '<span class="cs-bubble" aria-hidden="true">؟</span>' : '';
    return `<span class="hero-svg cast ${who} ${mood}${opt.bust ? ' bust' : ' full'}" role="img" aria-label="${B.castNames[who]}">`
      + `<span class="cs-all"><img src="img/cast/${file}.webp" width="${w}" height="${h}" alt="" decoding="async" draggable="false"></span>${prop}${bubble}</span>`;
  };
  /* مشاهد عريضة (مانهوا) تفتتح محطات خاصة: تمرين البكالوريا والكنز */
  const SCENES = {
    board: ['scene-board', 'الأستاذ إدريس يكتب على السبورة تمرين الامتحان'],
    book: ['scene-book', 'ريم تفتح كتاب الرياضيات فتتطاير منه الرموز'],
  };
  B.castScene = (key, caption) => {
    const s = SCENES[key]; if (!s) return '';
    return `<figure class="rj-scene ${key}"><img src="img/cast/${s[0]}.webp" width="960" height="640" alt="${s[1]}" decoding="async" draggable="false">`
      + `${caption ? `<figcaption>${caption}</figcaption>` : ''}<span class="rj-scene-glint" aria-hidden="true"></span></figure>`;
  };
})();
