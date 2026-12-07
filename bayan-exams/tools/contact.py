"""لوحة مصغّرات لمراجعة بصرية سريعة: python tools/contact.py <glob> <out.png> [cols]"""
import sys
from pathlib import Path
from PIL import Image

pattern, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
site = Path(__file__).resolve().parents[2] / "Rami_Hamdouche_1AS_Term1" / "bayan-platform" / "asatida" / "t"
files = sorted(site.glob(pattern))
w = 450
thumbs = []
for f in files:
    im = Image.open(f)
    thumbs.append(im.resize((w, int(im.height * w / im.width))))
h = max(t.height for t in thumbs)
rows = (len(thumbs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (w + 10), rows * (h + 10)), "#888")
for i, t in enumerate(thumbs):
    sheet.paste(t, ((i % cols) * (w + 10), (i // cols) * (h + 10)))
sheet.save(out)
print(len(thumbs), "images", [f.parent.name for f in files])
