"""خلفية رياضية متكررة (بلاطة 320×320) بلونين: حبر كحلي للوضع الفاتح، وذهبي للوضع الداكن والأبطال."""
import io, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def tile(color, op):
    T = f'font-family="Cambria Math, Times New Roman, serif" font-style="italic" fill="{color}"'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
<g fill="none" stroke="{color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity="{op}">
  <!-- مجموع ريمان -->
  <path d="M20 112 H124 M22 114 V30"/>
  <path d="M22 104 C52 100 74 64 122 40"/>
  <path d="M32 112 V99 H52 V112 M52 99 V89 H72 V112 M72 89 V74 H92 V112 M92 74 V56 H112 V112"/>
  <!-- منحنى غاوس -->
  <path d="M24 232 C58 232 62 176 84 176 C106 176 110 232 144 232 M20 232 H148"/>
  <path d="M84 178 V232" stroke-dasharray="3 4"/>
  <!-- مثلث ودائرته الداخلية -->
  <path d="M178 250 L262 250 L212 176 Z"/>
  <circle cx="216" cy="225" r="21"/>
  <!-- حجر نرد -->
  <rect x="268" y="18" width="34" height="34" rx="7"/>
  <!-- منحنى جيبي -->
  <path d="M150 290 C165 266 180 266 195 290 S225 314 240 290 S270 266 285 290 S300 314 312 302"/>
  <!-- مكعب -->
  <path d="M250 96 L272 84 L294 96 L294 120 L272 132 L250 120 Z M250 96 L272 108 L294 96 M272 108 V132"/>
  <!-- محوران ومتجه -->
  <path d="M24 300 L64 270 M64 270 L55 271 M64 270 L62 279"/>
</g>
<g {T} opacity="{op}">
  <text x="168" y="92" font-size="62">∫</text>
  <text x="198" y="74" font-size="15">f(x) dx</text>
  <text x="150" y="146" font-size="16">e<tspan dy="-7" font-size="11">iπ</tspan><tspan dy="7"> + 1 = 0</tspan></text>
  <text x="22" y="160" font-size="34" font-style="normal">Σ</text>
  <text x="50" y="152" font-size="13">1/n² = π²/6</text>
  <text x="272" y="182" font-size="18">√2</text>
  <text x="84" y="290" font-size="14">a² + b² = c²</text>
  <text x="200" y="40" font-size="14">P(A|B)</text>
</g>
<g fill="{color}" opacity="{op}"><circle cx="277" cy="27" r="2.6"/><circle cx="285" cy="35" r="2.6"/><circle cx="293" cy="43" r="2.6"/></g>
</svg>
'''

io.open(os.path.join(ROOT, 'img', 'pattern-ink.svg'), 'w', encoding='utf-8').write(tile('#0B2545', '0.09'))
io.open(os.path.join(ROOT, 'img', 'pattern-gold.svg'), 'w', encoding='utf-8').write(tile('#E9A93B', '0.16'))
print('ok')
