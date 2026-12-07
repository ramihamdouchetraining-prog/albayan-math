# -*- coding: utf-8 -*-
"""يعرض تمارين تسليم دون رسوماته (للتحقق):  python studio/show.py ملف.tex [رقم] [--sol]"""
import re, sys, pathlib
from studio_import import parse

sys.stdout.reconfigure(encoding="utf-8")
a = [x for x in sys.argv[1:] if x != "--sol"]
for i, e in enumerate(parse(pathlib.Path(a[0]).read_text(encoding="utf-8")), 1):
    if len(a) > 1 and int(a[1]) != i:
        continue
    t = e["sol" if "--sol" in sys.argv else "body"]
    t = re.sub(r"\\begin\{tikzpicture\}.*?\\end\{tikzpicture\}", lambda m: "[رسم]", t, flags=re.S)
    t = re.sub(r"\\(begin|end)\{(center|LTR)\}\n?|\\(small|medskip|smallskip)\b", "", t)
    print(f"===== {i}: {e.get('title')}\n" + re.sub(r"\n\s*\n+", "\n", re.sub(r"(?m)^[ \t]+", "", t)))
