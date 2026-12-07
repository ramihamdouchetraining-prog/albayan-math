# -*- coding: utf-8 -*-
"""يطبع شيفرة رسم تمرين:  python studio/figs.py ملف.tex رقم"""
import re, sys, pathlib
from studio_import import parse

sys.stdout.reconfigure(encoding="utf-8")
e = parse(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))[int(sys.argv[2]) - 1]
for t in re.findall(r"\\begin\{tikzpicture\}.*?\\end\{tikzpicture\}", e["body"], re.S):
    print(t)
