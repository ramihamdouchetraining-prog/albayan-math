# -*- coding: utf-8 -*-
"""ورقة تلامس لكل صفحات PDF:  python studio/sheet.py file.pdf [dpi]  → file-sheet.png"""
import subprocess, sys, tempfile, pathlib
from PIL import Image
pdf = pathlib.Path(sys.argv[1]).resolve(); dpi = sys.argv[2] if len(sys.argv) > 2 else "55"
with tempfile.TemporaryDirectory() as t:
    subprocess.run(["pdftoppm", "-png", "-r", dpi, str(pdf), str(pathlib.Path(t) / "p")], check=True)
    ims = [Image.open(f).convert("RGB") for f in sorted(pathlib.Path(t).glob("p-*.png"))]
    cols = min(3, len(ims)); rows = -(-len(ims) // cols); w, h = ims[0].size
    sheet = Image.new("RGB", (cols * (w + 8), rows * (h + 8)), "#777")
    for i, im in enumerate(ims):
        sheet.paste(im, ((cols - 1 - i % cols) * (w + 8), (i // cols) * (h + 8)))   # من اليمين إلى اليسار
    out = pdf.with_name(pdf.stem + "-sheet.png"); sheet.save(out); print(out, len(ims))
