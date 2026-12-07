"""قصّ شخصيات رحلة البكالوريا من صور Hugging Face (خلفية رمادية فاتحة مسطّحة) إلى WebP شفافة.

    python tools/journey/cutout_cast.py <مجلد الصور الخام>

لكل صورة <who>-<mood>.webp (zaid/reem/idris × idle/happy) يكتب في img/cast/:
  <who>-<mood>.webp       الجسم كاملاً (ارتفاع 640) بخلفية شفافة
  <who>-<mood>-bust.webp  الرأس والكتفان (256×280) للبطاقات الصغيرة
الطريقة: نعلّم البكسلات القريبة من لون الخلفية (أو البيضاء: الهالة البيضاء حول الرسم)،
ونملأ انطلاقاً من حواف الصورة؛ ما لم يصله الملء هو الشخصية (الخطوط الداكنة تحمي الثوب الأبيض).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'img' / 'cast'
# مناطق تُمحى قبل القصّ (كتابة أضافها النموذج خارج الشخصية): (x0, y0, x1, y1) بإحداثيات الصورة الأصلية
ERASE = {'zaid-idle': [(495, 960, 580, 1015)], 'idris-idle': [(595, 600, 670, 830)], 'idris-happy': [(505, 955, 768, 1070)]}
# سماحية لون الخلفية (الافتراضي 14)؛ أضيق حيث ظلال الثوب الأبيض قريبة من رمادي الخلفية
TOL = {'idris-think': 5}
LOOSE = {'idris-idle': 0.55}


def cut(src: Path):
    name = src.stem
    im = Image.open(src).convert('RGB')
    a = np.asarray(im).astype(int)
    h, w, _ = a.shape
    corners = np.array([a[4, 4], a[4, w - 5], a[h - 5, 4], a[h - 5, w - 5]])
    bg = np.median(corners, axis=0)
    near_bg = np.abs(a - bg).max(axis=2) <= TOL.get(name, 14)
    sat = a.max(axis=2) - a.min(axis=2)
    whiteish = (a.min(axis=2) >= 236) & (sat <= 12)
    # الأبيض لا يُعدّ خلفية إلا قرب الرمادي (الهالة شريط رفيع)، فلا يتسرّب الملء إلى ثوب أبيض يلمس حافة الصورة
    near = Image.fromarray(np.where(near_bg, 255, 0).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MaxFilter(9))
    whiteish &= np.asarray(near) > 0
    if name in LOOSE:  # هالة بيضاء أعرض حول الرأس والكتفين: عتبة أوسع في الجزء العلوي فقط (خط الثوب السفلي باهت)
        rows = int(h * LOOSE[name])
        whiteish[:rows] |= (a[:rows].min(axis=2) >= 226) & (sat[:rows] <= 14)
    cand = near_bg | whiteish
    for (x0, y0, x1, y1) in ERASE.get(name, []):
        cand[y0:y1, x0:x1] = True
    m = Image.fromarray(np.where(cand, 255, 0).astype('uint8')).copy()  # copy: fromarray يعطي صورة للقراءة فقط فيُتجاهَل الملء
    for x in range(0, w, 3):
        for y in (0, h - 1):
            if m.getpixel((x, y)) == 255:
                ImageDraw.floodfill(m, (x, y), 128)
    for y in range(0, h, 3):
        for x in (0, w - 1):
            if m.getpixel((x, y)) == 255:
                ImageDraw.floodfill(m, (x, y), 128)
    bgmask = np.asarray(m) == 128
    for (x0, y0, x1, y1) in ERASE.get(name, []):
        bgmask[y0:y1, x0:x1] = True
    # نُبقي الجسم المتصل الأكبر فقط (نبذر من بكسل معتم في وسط الصورة) فتسقط البقع المعزولة
    fg = Image.fromarray(np.where(bgmask, 0, 255).astype('uint8')).copy()
    ys, xs = np.nonzero(~bgmask[int(h * 0.3):int(h * 0.5)])
    k = int(np.argmin(np.abs(xs - w // 2)))
    ImageDraw.floodfill(fg, (int(xs[k]), int(ys[k]) + int(h * 0.3)), 128)
    bgmask = np.asarray(fg) != 128
    alpha = Image.fromarray(np.where(bgmask, 0, 255).astype('uint8'))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    rgba = im.copy()
    rgba.putalpha(alpha)
    box = alpha.point(lambda v: 255 if v > 40 else 0).getbbox()
    body = rgba.crop(box)
    bw, bh = body.size
    full = body.resize((round(bw * 640 / bh), 640), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    full.save(OUT / f'{name}.webp', 'WEBP', quality=86, method=6)
    # الرأس: مركز البكسلات المعتمة في أعلى 14% من الجسم
    am = np.asarray(body.getchannel('A')) > 128
    top = am[: max(1, int(bh * 0.14))]
    cx = int(np.nonzero(top)[1].mean()) if top.any() else bw // 2
    side = int(bh * 0.36)
    x0 = max(0, min(bw - side, cx - side // 2))
    bust = body.crop((x0, 0, x0 + side, int(side * 1.09))).resize((256, 280), Image.LANCZOS)
    bust.save(OUT / f'{name}-bust.webp', 'WEBP', quality=86, method=6)
    print(f'{name}: full {full.size}, bust 256x280, kept {100 * (1 - bgmask.mean()):.0f}% of pixels')


if __name__ == '__main__':
    for f in sorted(Path(sys.argv[1]).glob('*-*.webp')):
        if f.stem.split('-')[0] in ('zaid', 'reem', 'idris') and f.stem.count('-') == 1:
            cut(f)
