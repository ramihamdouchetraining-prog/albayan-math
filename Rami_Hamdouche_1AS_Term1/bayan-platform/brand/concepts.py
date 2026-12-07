"""منصة البيان — مفاهيم الشعار (طريقة skill logo-generator: viewBox 0 0 100 100، currentColor، عنصران كحد أقصى).
يُنتج: brand/svg/*.svg و brand/logo-concepts.html
"""
import io, os, math, json

HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE, 'svg'), exist_ok=True)
GOLD = '#E9A93B'

def star8(cx, cy, r):
    """نجمة ثمانية مكوّنة من مربعين (زخرفة الكتاب)."""
    a = r / math.sqrt(2)
    sq1 = f'{cx-a:.2f},{cy-a:.2f} {cx+a:.2f},{cy-a:.2f} {cx+a:.2f},{cy+a:.2f} {cx-a:.2f},{cy+a:.2f}'
    sq2 = f'{cx:.2f},{cy-r:.2f} {cx+r:.2f},{cy:.2f} {cx:.2f},{cy+r:.2f} {cx-r:.2f},{cy:.2f}'
    return sq1, sq2

def rays():
    out = []
    for k in range(8):
        a = math.radians(k * 45 - 90); L = 40 if k % 2 == 0 else 31
        out.append(f'<line x1="{50+15*math.cos(a):.2f}" y1="{50+15*math.sin(a):.2f}" x2="{50+L*math.cos(a):.2f}" y2="{50+L*math.sin(a):.2f}"/>')
    return '\n    '.join(out)

s1, s2 = star8(50, 50, 38)
grid = '\n    '.join(f'<circle cx="{x}" cy="{y}" r="3.2"/>' for y in (26, 42, 58, 74) for x in (26, 42, 58, 74) if (x, y) != (58, 58))

V = [
  ('ba-point', 'ب: المنحنى ونقطته',
   'حرف الباء مرسوماً كمنحنى دالة (قطع مكافئ) ونقطته تحته: المنحنى هو الرياضيات، والنقطة هي «الجواب الصحيح» الذي يقود إليه الكتاب. يقرأه العربي «ب» والرياضي «منحنى ونقطة».',
   f'''<path d="M12 34 C12 58 24 64 50 64 C76 64 88 58 88 34" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>
    <circle cx="50" cy="82" r="7" fill="{GOLD}"/>'''),
  ('star-seal', 'النجمة الثمانية',
   'النجمة الثمانية التي تزيّن أغلفة سلسلة البيان، بخط رفيع منضبط، تتوسطها نقطة ذهبية: التراث الهندسي الإسلامي والدقة الرياضية في رمز واحد.',
   f'''<g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round">
    <polygon points="{s1}"/>
    <polygon points="{s2}"/>
  </g>
  <circle cx="50" cy="50" r="6.5" fill="{GOLD}"/>'''),
  ('tangent', 'المماس',
   'منحنى ومماسه عند نقطة: لحظة «الفهم» حين يلامس التلميذ الفكرة في نقطة واحدة دقيقة. رمز للاشتقاق والتحليل، وهما قلب برنامج البكالوريا.',
   f'''<path d="M15 75 Q55 75 85 20" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <line x1="25" y1="82.9" x2="80" y2="39.6" stroke="{GOLD}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="52.5" cy="61.25" r="6" fill="currentColor"/>'''),
  ('radical', 'الجذر',
   'علامة الجذر بضربة واحدة واثقة، تنتهي بنقطة ذهبية: «نذهب إلى جذر المشكلة». الخط العلوي الطويل مساحة الوضوح (البيان).',
   f'''<path d="M12 56 L26 50 L40 80 L58 22 L84 22" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="84" cy="40" r="6" fill="{GOLD}"/>'''),
  ('diagnosis', 'التشخيص',
   'شبكة نقاط منتظمة (المنهاج) تكشف فيها نقطة ذهبية واحدة الثغرة: هذا بالضبط ما تفعله المنصة. هادئ، تقني، ويعمل جيداً بحجم صغير.',
   f'''<g fill="currentColor">
    {grid}
  </g>
  <circle cx="58" cy="58" r="6.5" fill="none" stroke="{GOLD}" stroke-width="3"/>'''),
  ('clarity', 'الإشعاع',
   'ثماني أشعة متناوبة الطول حول نقطة مركزية: «البيان» لغةً هو الوضوح والإشراق. الأشعة الثمانية تحيل إلى النجمة الثمانية دون رسمها.',
   f'''<g stroke="currentColor" stroke-width="5" stroke-linecap="round">
    {rays()}
  </g>
  <circle cx="50" cy="50" r="7" fill="{GOLD}"/>'''),
  ('seal-ba', 'الختم',
   'دائرة مفتوحة (ختم الأستاذ) يسكنها حرف الباء ونقطته: يصلح شارةً للكتب والشهادات وأيقونةً للتطبيق، ويمدّ الختم الموجود أسفل المنصة.',
   f'''<circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-dasharray="200 39" transform="rotate(115 50 50)"/>
    <path d="M27 40 C27 54 34 57 50 57 C66 57 73 54 73 40" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <circle cx="50" cy="70" r="5.2" fill="{GOLD}"/>'''),
  ('book-ba', 'الكتاب',
   'كتاب مفتوح تتشكل صفحتاه من قوسين، ونقطة ذهبية تحتهما تجعل الشكل كله «ب»: الكتاب هو العلاج، والمنصة هي النقطة التي تدل عليه.',
   f'''<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M50 64 C40 54 28 50 14 52 L14 30 C28 28 40 32 50 42"/>
    <path d="M50 64 C60 54 72 50 86 52 L86 30 C72 28 60 32 50 42"/>
  </g>
  <circle cx="50" cy="80" r="6" fill="{GOLD}"/>'''),
]

for vid, name, why, body in V:
    io.open(os.path.join(HERE, 'svg', f'{vid}.svg'), 'w', encoding='utf-8').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" color="#0B2545">\n  {body}\n</svg>\n')

cards = []
for i, (vid, name, why, body) in enumerate(V, 1):
    svg = lambda cls: f'<svg viewBox="0 0 100 100" class="{cls}">{body}</svg>'
    cards.append(f'''<article class="cc">
  <div class="stage light">{svg('lg')}</div>
  <div class="row3">
    <div class="tile navy">{svg('md')}</div>
    <div class="tile app">{svg('md')}</div>
    <div class="tile tiny"><span>{svg('s32')}</span><span>{svg('s16')}</span></div>
  </div>
  <h2><b>{i}</b> {name}</h2>
  <p>{why}</p>
  <code>brand/svg/{vid}.svg</code>
</article>''')

html = f'''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>مفاهيم شعار البيان</title>
<style>
@font-face {{ font-family: Amiri; src: url(../fonts/Amiri-Bold.ttf); font-weight: 700; }}
:root {{ --navy:#0B2545; --gold:#E9A93B; --paper:#F7F4EC; --line:#E6DECC; --muted:#6a7489; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; background: var(--paper); color: var(--navy); font: 15px/1.8 "Segoe UI", Tahoma, sans-serif; }}
header {{ background: var(--navy); color: #fff; padding: 28px 24px; border-bottom: 3px solid var(--gold); }}
header h1 {{ font: 700 34px/1.3 Amiri, serif; margin: 0; }} header p {{ margin: 6px 0 0; opacity: .85; }}
main {{ max-width: 1200px; margin: 0 auto; padding: 24px 16px 60px; display: grid; gap: 18px; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); }}
.cc {{ background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 14px; display: grid; gap: 10px; box-shadow: 0 2px 10px rgba(11,37,69,.06); }}
.stage {{ border-radius: 14px; display: grid; place-items: center; aspect-ratio: 1.35; }} .stage.light {{ background: #fff; border: 1px solid var(--line); color: var(--navy); }}
.lg {{ width: 62%; height: auto; }}
.row3 {{ display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }}
.tile {{ border-radius: 12px; display: grid; place-items: center; aspect-ratio: 1; }}
.tile.navy {{ background: var(--navy); color: #fff; }} .tile.app {{ background: linear-gradient(145deg, #f6cf7e, #E9A93B); color: var(--navy); border-radius: 22%; }}
.tile.navy svg circle[fill="#E9A93B"], .tile.app svg [fill="#E9A93B"] {{ }}
.tile.tiny {{ background: #fff; border: 1px solid var(--line); color: var(--navy); gap: 4px; grid-auto-flow: column; }}
.md {{ width: 62%; }} .s32 {{ width: 32px; height: 32px; }} .s16 {{ width: 16px; height: 16px; }}
.tile.app svg [fill="#E9A93B"] {{ fill: var(--navy); }} .tile.app svg [stroke="#E9A93B"] {{ stroke: var(--navy); }}
h2 {{ font: 700 22px/1.3 Amiri, serif; margin: 2px 0 0; display: flex; gap: 8px; align-items: center; }}
h2 b {{ width: 28px; height: 28px; border-radius: 50%; background: var(--navy); color: #fff; display: grid; place-items: center; font: 700 14px/1 "Segoe UI"; }}
p {{ margin: 0; color: #3b4a62; font-size: 14px; }} code {{ font-size: 11px; color: var(--muted); direction: ltr; text-align: left; }}
</style></head><body>
<header><h1>مفاهيم شعار «البيان»</h1><p>8 اتجاهات مختلفة. كل بطاقة: على الأبيض • على الكحلي • أيقونة تطبيق • بحجم 32 و 16 بكسل (اختبار الأيقونة في المتصفح).</p></header>
<main>
{"".join(cards)}
</main></body></html>
'''
io.open(os.path.join(HERE, 'logo-concepts.html'), 'w', encoding='utf-8').write(html)
print('ok', len(V))
