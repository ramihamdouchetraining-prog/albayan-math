/* =====================================================================
   أبطال البيان — رسم SVG بعمق (2.5D): لَبيب، نُهى، المنبّه ذَكي
   نفس ملامح وألوان رسومات الكتاب، مع إضاءة وظلال وطبقات تتحرك بعمق
   وعيون تتبع إصبع التلميذ. بلا صور ولا مكتبات (يعمل دون اتصال).
     BAYAN.hero(من، المزاج، خيارات)
       المزاج : idle | happy | sad | think
       خيارات : prop = bulb | lens | plan | shield | star    (أداة في اليد)
                bust = true                                   (الرأس والكتفان، للأحجام الصغيرة)
   ===================================================================== */
(() => {
  'use strict';
  const B = window.BAYAN = window.BAYAN || {};
  const INK = '#1B2238';

  /* ---------------- لوحة التدرّجات (تُحقن مرة واحدة في الصفحة) ---------------- */
  const stops = list => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('');
  const rad = (id, cx, cy, r, list) => `<radialGradient id="bh-${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;
  const lin = (id, x2, y2, list) => `<linearGradient id="bh-${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
  const url = id => `url(#bh-${id})`;
  const DEFS = [
    rad('skin', .39, .33, .74, [[0, '#FFEEDF'], [.5, '#F8D6B7'], [.84, '#EDBD98'], [1, '#D59A74']]),
    rad('limb', .36, .3, .8, [[0, '#FCE2CB'], [.7, '#EDBD98'], [1, '#CF936E']]),
    rad('blush', .5, .5, .5, [[0, '#EE6F55', .5], [1, '#EE6F55', 0]]),
    rad('shade', .5, .5, .5, [[0, '#06142A', .36], [.65, '#06142A', .17], [1, '#06142A', 0]]),
    rad('glow', .5, .5, .5, [[0, '#FFE39A', .95], [.55, '#FFC94F', .35], [1, '#FFC94F', 0]]),
    rad('teal', .34, .16, 1, [[0, '#3CCBCD'], [.42, '#14929C'], [.78, '#0B6C77'], [1, '#05414C']]),
    lin('tealD', .3, 1, [[0, '#0F7F89'], [1, '#064650']]),
    rad('blue', .34, .16, 1, [[0, '#3E6EAA'], [.42, '#1A4175'], [.8, '#102A50'], [1, '#081732']]),
    rad('navy', .37, .24, .86, [[0, '#3B70AC'], [.38, '#17406F'], [.78, '#0B2545'], [1, '#050F22']]),
    rad('purple', .34, .22, .9, [[0, '#A999E2'], [.42, '#6F5EAB'], [.8, '#51447F'], [1, '#2F2757']]),
    lin('drape', .5, 1, [[0, '#8171C0'], [.55, '#5A4B92'], [1, '#392F68']]),
    lin('hair', .55, 1, [[0, '#56607F'], [.36, '#2A324A'], [1, '#0E121D']]),
    lin('gold', .75, 1, [[0, '#FFEAB4'], [.42, '#EFB348'], [1, '#AE6C0E']]),
    lin('orange', .4, 1, [[0, '#FF9A5C'], [.5, '#DD632A'], [1, '#9E3C14']]),
    rad('cream', .4, .3, .8, [[0, '#FFFFFF'], [.65, '#FBF5E8'], [1, '#DDCFB0']]),
    lin('eye', 0, 1, [[0, '#C9D1E2'], [.32, '#FFFFFF'], [1, '#F4F6FB']]),
    rad('brown', .5, .72, .7, [[0, '#B07A4E'], [.45, '#5C3620'], [1, '#1E0F07']]),
    rad('aqua', .5, .74, .7, [[0, '#7BF0EA'], [.45, '#13929C'], [1, '#04343F']]),
    rad('lens', .34, .28, .8, [[0, '#FFFFFF', .92], [.45, '#A9E4F2', .6], [1, '#2C86AD', .75]]),
    lin('glass', 1, 1, [[0, '#FFFFFF', .38], [.45, '#FFFFFF', .04], [1, '#9FD8FF', .18]]),
  ].join('');

  /* ---------------- ملامح مشتركة ---------------- */
  const line = (d, color, w, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const shape = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const oval = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const dot = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
  const sparkle = (x, y, s) => `<path class="hr-spark" d="M${x} ${y - s}Q${x + s * .18} ${y - s * .18} ${x + s} ${y}Q${x + s * .18} ${y + s * .18} ${x} ${y + s}Q${x - s * .18} ${y + s * .18} ${x - s} ${y}Q${x - s * .18} ${y - s * .18} ${x} ${y - s}Z" fill="${url('gold')}"/>`;

  const eye = (x, y, mood, lashes) => {
    if (mood === 'happy') return line(`M${x - 11} ${y + 4}q11 -15 22 0`, INK, 4.4) + (lashes ? line(`M${x + (x < 100 ? -11 : 11)} ${y + 3}l${x < 100 ? -5 : 5} -2`, INK, 2.4) : '');
    const dx = mood === 'think' ? 2.6 : 0, dy = mood === 'think' ? -3 : mood === 'sad' ? 2.4 : 0, side = x < 100 ? -1 : 1;
    return `<g class="hr-eye">${oval(x, y, 11.6, 13.4, url('eye'), 'stroke="#7C5A4C" stroke-opacity=".28" stroke-width="1.2"')}<g class="hr-pupil">${dot(x + dx, y + dy + .6, 8.2, url('brown'))}${dot(x + dx, y + dy + .6, 4.3, '#0B0603')}${dot(x + dx + 3, y + dy - 3, 2.9, '#fff')}${dot(x + dx - 3, y + dy + 3.8, 1.3, '#fff', 'opacity=".85"')}</g>${line(`M${x - 11.6} ${y - 3}q11.6 -16 23.2 0`, '#4A2C20', lashes ? 3 : 2, `opacity="${lashes ? 1 : .6}"`)}${lashes ? line(`M${x + side * 11} ${y - 5}l${side * 5} -4M${x + side * 8} ${y - 9}l${side * 3} -4`, '#2A1A14', 2.2) : ''}</g>`;
  };
  const brows = (x1, x2, y, mood, col, w = 4.2) => {
    const d = {
      idle: `M${x1 - 10} ${y}q10 -6 20 -1M${x2 - 10} ${y - 1}q10 -5 20 1`,
      happy: `M${x1 - 10} ${y - 2}q10 -8 20 -3M${x2 - 10} ${y - 5}q10 -5 20 3`,
      sad: `M${x1 - 10} ${y + 4}q9 -1 19 -8M${x2 - 9} ${y - 4}q10 7 19 8`,
      think: `M${x1 - 10} ${y + 2}q10 -3 20 0M${x2 - 10} ${y - 5}q10 -9 20 -2`,
    }[mood];
    return line(d, col, w);
  };
  const mouth = (x, y, mood) => ({
    idle: line(`M${x - 11} ${y}q11 11 22 0`, '#7E3427', 3.6) + line(`M${x - 4} ${y + 10}q4 2 8 0`, '#C98563', 2, 'opacity=".6"'),
    happy: shape(`M${x - 16} ${y - 4}Q${x} ${y + 1} ${x + 16} ${y - 4}Q${x + 15} ${y + 18} ${x} ${y + 18}Q${x - 15} ${y + 18} ${x - 16} ${y - 4}Z`, '#7C1B2D') + oval(x, y + 12.6, 8.4, 4.4, '#EC6F75') + shape(`M${x - 13.6} ${y - 3}Q${x} ${y + 1} ${x + 13.6} ${y - 3}L${x + 11.6} ${y + 2.6}Q${x} ${y + 6} ${x - 11.6} ${y + 2.6}Z`, '#fff'),
    sad: line(`M${x - 10} ${y + 9}q10 -11 20 0`, '#7E3427', 3.6),
    think: line(`M${x - 8} ${y + 5}q9 -1 15 -5`, '#7E3427', 3.6),
  }[mood]);
  const nose = y => line(`M96 ${y}q4.5 5.5 10 .4`, '#C4815C', 2.6) + oval(103, y - 3.4, 2.6, 1.8, '#fff', 'opacity=".65"');
  const blush = y => oval(68, y, 14, 9, url('blush')) + oval(132, y, 14, 9, url('blush'));
  const moodExtra = mood => {
    if (mood === 'think') return `<g class="hr-think">${[[160, 58, 4], [172, 42, 6.4], [183, 20, 9.4]].map(([x, y, r]) => dot(x, y, r, url('cream'), `stroke="${url('gold')}" stroke-width="2"`)).join('')}</g>`;
    if (mood === 'sad') return shape('M146 104c-6 9 -8 14 0 17c8 -3 6 -8 0 -17Z', '#79C9F2', 'class="hr-tear"') + dot(144.5, 114, 1.8, '#fff');
    if (mood === 'happy') return sparkle(24, 56, 11) + sparkle(30, 128, 7) + sparkle(178, 64, 8);
    return '';
  };

  /* ---------------- الأدوات ---------------- */
  const PROPS = {
    bulb: () => `<g class="hr-prop">${dot(167, 88, 33, url('glow'), 'class="hr-glow"')}${shape('M155 108C142 96 144 68 167 68C190 68 192 96 179 108L177 114H157Z', url('gold'), 'stroke="#B87714" stroke-width="2"')}${line('M159 92l5 -9 4 9 4 -9 4 9', '#fff', 2.4)}${oval(157, 82, 4, 7, '#fff', 'opacity=".7" transform="rotate(28 157 82)"')}<rect x="156" y="113" width="22" height="11" rx="3" fill="#8A93A6"/>${line('M157 117h20M157 121h20', '#4E576B', 1.4)}</g>`,
    lens: () => `<g class="hr-prop">${line('M163 128L168 108', '#0B2545', 9)}${dot(170, 88, 22, url('lens'))}${dot(170, 88, 22, 'none', `stroke="${url('gold')}" stroke-width="6"`)}${line('M160 88l7 8 13 -15', '#17935B', 5)}${line('M157 80q4 -9 13 -10', '#fff', 3)}</g>`,
    star: () => `<g class="hr-prop">${dot(168, 94, 31, url('glow'), 'class="hr-glow"')}${shape('M168 68L175.6 84.4 193.4 86.4 180.2 98.6 183.8 116.2 168 107.4 152.2 116.2 155.8 98.6 142.6 86.4 160.4 84.4Z', url('gold'), 'stroke="#B87714" stroke-width="2.2" stroke-linejoin="round"')}${line('M161 88l6 -12', '#fff', 3, 'opacity=".75"')}</g>`,
    plan: () => `<g class="hr-prop">${oval(166, 183, 32, 6, url('shade'))}<g transform="rotate(7 165 142)"><rect x="139" y="108" width="52" height="68" rx="7" fill="${url('cream')}" stroke="#0B2545" stroke-width="2.4"/>${shape('M139 122V115Q139 108 146 108H184Q191 108 191 115V122Z', url('tealD'))}<rect x="155" y="102" width="20" height="11" rx="4" fill="${url('gold')}" stroke="#8C5A0C" stroke-width="1.2"/>${[['#17935B', 136], ['#DD632A', 150], ['#6F5EAB', 164]].map(([c, y]) => line(`M147 ${y}l4 4 7 -8`, c, 3.2) + line(`M164 ${y}h19`, '#5B6784', 3, 'opacity=".6"')).join('')}</g>${dot(141, 166, 10.4, url('limb'), 'stroke="#9C6244" stroke-opacity=".55" stroke-width="1.4"')}${line('M139 161q6 -1 10 3', '#9C6244', 1.6, 'opacity=".55"')}</g>`,
    shield: () => `<g class="hr-prop">${shape('M146 146L169 137 192 146C192 176 183 193 169 202C155 193 146 176 146 146Z', url('teal'), `stroke="${url('gold')}" stroke-width="5" stroke-linejoin="round"`)}${shape('M152 150L169 144V193C159 185 152 172 152 150Z', '#fff', 'opacity=".16"')}${line('M158 168l8 9 15 -18', '#fff', 5.4)}</g>`,
  };

  /* ---------------- الجسم الإنساني المشترك ---------------- */
  const TORSO = 'M46 224C42 182 56 155 84 146H116C144 155 158 182 154 224C136 233 64 233 46 224Z';
  const EDGE = 'stroke="#04162A" stroke-opacity=".48" stroke-width="2" stroke-linejoin="round"';
  const armDown = (side, fill) => {
    const g = shape('M64 158C43 167 33 192 37 207C44 216 59 214 63 205C59 192 62 182 71 174Z', url(fill), EDGE) + line('M38 201Q49 209 62 200', '#04101F', 3.4, 'opacity=".34"') + line('M52 170C45 178 41 188 41 196', '#fff', 2.2, 'opacity=".24"') + dot(49.5, 212.5, 10.4, url('limb'), 'stroke="#9C6244" stroke-opacity=".45" stroke-width="1.4"');
    return side === 'l' ? g : `<g transform="matrix(-1 0 0 1 200 0)">${g}</g>`;
  };
  const armUp = fill => shape('M135 160C156 170 175 157 175 133L155 128C154 141 148 148 132 147Z', url(fill), EDGE) + line('M155 134Q165 141 175 138', '#04101F', 3.4, 'opacity=".34"') + line('M139 154C154 158 164 149 166 136', '#fff', 2.4, 'opacity=".2"') + dot(164, 128, 10.6, url('limb'));

  const labib = (mood, prop) => ({
    back: shape('M52 98C38 56 60 22 100 22C142 21 164 56 148 98C151 114 142 124 134 126H66C56 120 49 112 52 98Z', url('hair')),
    torso: shape('M66 152C66 130 134 130 134 152C128 170 72 170 66 152Z', url('tealD'))
      + shape(TORSO, url('teal'))
      + shape('M47 213Q100 227 153 213L154 224Q100 242 46 224Z', url('tealD'))
      + line('M70 222L79 196H121L130 222', '#043B44', 2.4, 'opacity=".55"') + line('M80 199H120', '#8CF0EE', 1.4, 'opacity=".35"')
      + line('M151 212C150 186 140 164 121 151', '#8CF0EE', 2.6, 'opacity=".55"')
      + armDown('l', 'teal') + (prop ? armUp('teal') : armDown('r', 'teal'))
      + shape('M87 124H113V147Q100 158 87 147Z', url('limb')) + oval(100, 144, 27, 9, url('shade'))
      + shape('M75 147L100 172 125 147 113 142 100 157 87 142Z', url('gold'), 'stroke="#9A6410" stroke-width="1.4" stroke-linejoin="round"')
      + line('M89 163C87 176 84 186 86 197M111 163C113 176 116 186 114 197', url('gold'), 3.6) + dot(86, 200, 3.6, '#B87714') + dot(114, 200, 3.6, '#B87714')
      + dot(131, 181, 11.4, url('gold'), 'stroke="#8C5A0C" stroke-width="1.6"') + `<text x="131" y="186" font-size="15" font-weight="800" font-family="serif" text-anchor="middle" fill="#0B2545">π</text>` + line('M123.5 176q3 -4 8 -4.4', '#fff', 1.8, 'opacity=".8"'),
    skull: [48, 152].map(x => oval(x, 98, 10.5, 13.5, url('limb')) + line(`M${x - 2} 92q${x < 100 ? -5 : 9} 6 ${x < 100 ? 1 : 3} 12`, '#C4815C', 2, 'opacity=".7"')).join('')
      + oval(100, 93, 51, 52, url('skin')) + line('M142 120C132 136 116 145 100 145', '#FFD9B0', 2, 'opacity=".55"')
      + line('M64 71C68 86 94 90 107 77C117 83 129 80 134 72', '#B9785A', 6, 'opacity=".26"'),
    face: blush(115) + eye(79, 98, mood) + eye(121, 98, mood) + nose(109) + mouth(100, 123, mood) + brows(79, 121, 74, mood, '#232A40', 4.6)
      + [79, 121].map(x => dot(x, 98, 19, url('glass'), 'stroke="#10223F" stroke-width="3.6"') + line(`M${x - 13} ${93}q3 -9 12 -11`, '#fff', 2.8, 'opacity=".75"')).join('')
      + line('M97.6 94.5q2.4 -4.4 4.8 0M60 95L50 91M140 95L150 91', '#10223F', 3.4),
    front: shape('M48 99C38 52 62 23 100 23C141 21 166 52 152 99C150 82 144 70 132 66C127 73 116 76 106 71C94 85 70 81 65 66C56 73 51 83 48 99Z', url('hair'))
      + shape('M78 30C86 12 108 6 128 15C139 20 142 27 143 33C132 25 122 24 116 27C103 22 90 24 78 30Z', url('hair'))
      + line('M70 45C82 33 99 30 114 34', '#8894BC', 4, 'opacity=".55"') + line('M63 60C72 47 84 43 96 45M120 46C133 50 142 61 145 74', '#8894BC', 2.4, 'opacity=".4"') + line('M96 17q16 -6 32 4', '#8894BC', 2.4, 'opacity=".6"'),
  });

  const nuha = (mood, prop) => ({
    back: shape('M100 24C50 24 38 73 43 113C45 142 56 166 83 178C96 184 118 183 133 173C152 160 161 135 156 108C163 60 148 24 100 24Z', url('purple'))
      + line('M146 58C157 82 157 112 150 136', '#D5CAFF', 3, 'opacity=".5"') + line('M60 64C68 44 82 35 98 33', '#D5CAFF', 3.4, 'opacity=".4"'),
    torso: shape(TORSO, url('blue')) + shape('M83 148L100 202 117 148Z', url('cream'))
      + line('M83 148L100 202 117 148', '#6F8FC0', 2, 'opacity=".6"') + line('M151 212C150 186 140 164 121 151', '#8DB4EC', 2.6, 'opacity=".55"')
      + [210, 222].map(y => dot(100, y, 4.4, url('gold'), 'stroke="#8C5A0C" stroke-width="1"')).join('')
      + armDown('l', 'blue') + (prop ? shape('M138 158C154 166 160 178 154 190L139 184C141 176 138 172 131 168Z', url('blue')) : armDown('r', 'blue')),
    skull: oval(100, 99, 42.5, 45.5, url('skin'), 'stroke="#3B2A5E" stroke-opacity=".34" stroke-width="5"'),
    face: blush(114) + eye(82, 98, mood, true) + eye(118, 98, mood, true) + nose(110) + mouth(100, 122, mood) + brows(82, 118, 78, mood, '#33233A', 3.4),
    front: shape('M59 84C65 56 81 50 100 50C119 50 135 56 141 84C130 70 115 66 100 66C85 66 70 70 59 84Z', url('gold'))
      + shape('M55.5 92C53 52 76 40 100 40C124 40 147 52 144.5 92C140 66 122 55 100 55C78 55 60 66 55.5 92Z', url('purple'))
      + line('M60 80C65 62 80 54.5 100 54.5C120 54.5 135 62 140 80', '#2B2150', 2, 'opacity=".35"')
      + shape('M59 112C66 138 84 154 106 153C124 152 138 140 145 118C157 137 154 164 134 177C110 192 78 184 63 160C54 146 52 126 59 112Z', url('drape'))
      + line('M67 143C82 164 114 169 138 151', '#C4B8F4', 2.6, 'opacity=".55"') + line('M63 128C68 146 80 158 96 163', '#C4B8F4', 2, 'opacity=".34"') + line('M84 176C104 182 124 177 138 166', '#2B2150', 2.4, 'opacity=".4"'),
  });

  const dhaki = (mood, prop) => {
    const wing = side => {
      const g = shape('M44 128C17 134 9 168 24 196C42 186 52 162 50 134Z', url('blue')) + line('M24 190C30 178 33 166 33 152M33 186C41 174 44 162 43 148', '#7FA9E0', 2.2, 'opacity=".5"');
      return `<g class="wing ${side}">${side === 'l' ? g : `<g transform="matrix(-1 0 0 1 200 0)">${g}</g>`}</g>`;
    };
    const owlEye = x => {
      const rim = dot(x, 103, 30.5, url('gold'), 'stroke="#8C5A0C" stroke-width="1.4"') + dot(x, 103, 24.5, url('eye')) + line(`M${x - 24} ${90}q6 -13 20 -15`, '#fff', 2.4, 'opacity=".75"');
      if (mood === 'happy') return rim + line(`M${x - 15} 109q15 -23 30 0`, '#0B2545', 6.4);
      const dx = mood === 'think' ? 5 : 0, dy = mood === 'think' ? -6 : mood === 'sad' ? 6 : 0;
      return `${rim}<g class="hr-eye"><g class="hr-pupil">${dot(x + dx, 104 + dy, 15.4, url('aqua'))}${dot(x + dx, 104 + dy, 8.6, '#020B14')}${dot(x + dx + 5.4, 98 + dy, 5, '#fff')}${dot(x + dx - 5, 111 + dy, 2.2, '#fff', 'opacity=".85"')}</g></g>`;
    };
    return {
      back: [false, true].map(flip => `<g${flip ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}>${shape('M50 94L32 42Q58 48 82 64Z', url('blue'))}${line('M40 52Q54 58 66 68', '#8DB4EC', 2.4, 'opacity=".5"')}</g>`).join(''),
      torso: [76, 124].map(x => oval(x, 222, 18, 8.6, url('gold'), 'stroke="#8C5A0C" stroke-width="1.4"') + line(`M${x - 6} 219v8M${x + 6} 219v8`, '#8C5A0C', 1.6, 'opacity=".7"')).join('')
        + wing('l') + (prop ? '' : wing('r'))
        + shape('M100 54C148 54 167 100 167 147C167 197 139 221 100 221C61 221 33 197 33 147C33 100 52 54 100 54Z', url('navy'))
        + line('M161 132C165 170 151 202 125 215', '#86BCF0', 3.2, 'opacity=".55"')
        + oval(100, 180, 43, 37, url('cream'))
        + [[76, 160], [100, 156], [124, 160]].map(([x, y]) => line(`M${x - 9} ${y}q9 8 18 0`, '#C9B78F', 2, 'opacity=".75"')).join('')
        + shape('M88 199H119L88 168Z', '#13929C', 'fill-opacity=".14" stroke="#0E7C86" stroke-width="3.6" stroke-linejoin="round"') + line('M88 190h9v9', '#0E7C86', 2.4)
        + (prop ? shape('M156 128C184 132 192 156 178 178C164 176 152 160 150 134Z', url('blue')) : ''),
      skull: oval(100, 105, 64, 43, '#4C86C4', 'opacity=".16"'),
      face: owlEye(70) + owlEye(130) + brows(70, 130, mood === 'think' ? 66 : 70, mood, url('gold'), 5.6)
        + (mood === 'happy' ? shape('M91 126Q100 148 109 126Z', '#8C2A18') : '')
        + shape(`M87 121Q100 112 113 121Q108 ${mood === 'happy' ? 129 : 135} 100 ${mood === 'happy' ? 132 : 141}Q92 ${mood === 'happy' ? 129 : 135} 87 121Z`, url('gold'), 'stroke="#A5561A" stroke-width="1.6" stroke-linejoin="round"') + line('M93 119q6 -3.6 12 -1', '#fff', 2, 'opacity=".8"'),
      front: oval(100, 152, 30, 8, url('shade'))
        + shape('M73 141Q71 152 73 164L100 153 127 164Q129 152 127 141L100 150Z', url('orange'), 'stroke="#8A3410" stroke-width="1.4" stroke-linejoin="round"') + dot(100, 151.6, 7.4, url('gold'), 'stroke="#8C5A0C" stroke-width="1.4"')
        + oval(100, 66, 36, 8, url('shade'))
        + shape('M69 45H131V62Q100 74 69 62Z', url('blue'))
        + shape('M34 41L100 15 166 41 100 62Z', url('navy'), `stroke="${url('gold')}" stroke-width="3.6" stroke-linejoin="round"`)
        + shape('M41 41L100 18 159 41 100 33Z', '#fff', 'opacity=".11"')
        + `<g class="hr-tassel">${line('M100 39C74 38 46 42 36 50L32 74', url('gold'), 3.2)}${dot(32, 76, 4.4, url('gold'))}${shape('M26.5 78H37.5L40 95Q32 100 24 95Z', url('gold'))}${line('M29 83l-2 12M32 83v13M35 83l2 12', '#8C5A0C', 1.2, 'opacity=".7"')}</g>`
        + dot(100, 39, 5.4, url('gold'), 'stroke="#8C5A0C" stroke-width="1"'),
    };
  };

  B.heroNames = { labib: 'لَبيب', nuha: 'نُهى', dhaki: 'المنبّه ذَكي' };
  B.heroDefs = DEFS;
  const draw = { labib, nuha, dhaki };
  B.hero = (who, mood = 'idle', opt = {}) => {
    if (!draw[who]) who = 'labib';
    const prop = PROPS[opt.prop] ? opt.prop : '', p = draw[who](mood, prop);
    return `<svg viewBox="${opt.bust ? '26 6 148 162' : '0 0 200 240'}" class="hero-svg ${who} ${mood}${opt.bust ? ' bust' : ''}" role="img" aria-label="${B.heroNames[who]}">${opt.bust ? '' : oval(100, 228, 70, 10.5, url('shade'))}`
      /* الخلفية (الشعر، الحجاب، الأذنان) خلف الجذع لكنها تتمايل مع الرأس */
      + `<g class="hr-body"><g class="hr-head"><g class="hr-back">${p.back}</g></g><g class="hr-torso">${p.torso}</g>`
      + `<g class="hr-head">${p.skull}<g class="hr-face">${p.face}</g><g class="hr-front">${p.front}</g></g>`
      + `${prop ? PROPS[prop]() : ''}</g>${moodExtra(mood)}</svg>`;
  };

  /* ---------------- الحقن والنظرة التي تتبع الإصبع ---------------- */
  if (typeof document !== 'undefined' && document.body) {
    if (!document.getElementById('bh-defs')) document.body.insertAdjacentHTML('afterbegin', `<svg id="bh-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>${DEFS}</defs></svg>`);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let px = 0, py = 0, frame = 0, rest = 0;
      const clamp = v => Math.max(-1, Math.min(1, v)).toFixed(2);
      const look = () => {
        frame = 0;
        document.querySelectorAll('.hero-svg').forEach(s => {
          const r = s.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
          s.style.setProperty('--lx', clamp((px - r.left - r.width / 2) / 170));
          s.style.setProperty('--ly', clamp((py - r.top - r.height * 0.42) / 170));
        });
      };
      const follow = e => {
        px = e.clientX; py = e.clientY;
        if (!frame) frame = requestAnimationFrame(look);
        clearTimeout(rest); rest = setTimeout(() => document.querySelectorAll('.hero-svg').forEach(s => { s.style.removeProperty('--lx'); s.style.removeProperty('--ly'); }), 2200);
      };
      addEventListener('pointermove', follow, { passive: true });
      addEventListener('pointerdown', follow, { passive: true });
    }
  }

  /* جمل الأبطال أثناء اللعب */
  B.says = {
    start: ['هيا نبدأ! اقرأ السؤال مرتين قبل أن تجيب.', 'خطوة خطوة… أنا معك.', 'ركّز: كل تحدٍّ يخفي فكرة من الكتاب.'],
    ok: ['أحسنت! تعليل سليم.', 'رائع، هذا ما يريده المصحّح!', 'ممتاز! واصل.', 'إصابة دقيقة!', 'هكذا تُنتزع النقاط!'],
    combo: ['سلسلة نارية! 🔥', 'لا أحد يوقفك الآن!', 'عقل رياضي متّقد!'],
    bad: ['لا بأس… الخطأ المصحَّح اليوم نقطة مكسوبة غداً.', 'انظر الشرح، ثم انتقم من السؤال!', 'هذا الفخ يقع فيه كثيرون. صار معروفاً لديك.'],
    shield: ['درعي حماك! لم تخسر قلباً.'],
  };
})();
