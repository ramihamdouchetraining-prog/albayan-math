# -*- coding: utf-8 -*-
"""نص وثيقة دون مقدمتها ورسوماتها وزخرفتها (لقراءة ملخص درس):  python studio/text.py ملف.tex"""
import re, sys, pathlib

sys.stdout.reconfigure(encoding="utf-8")
s = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
s = s[s.index(r"\begin{document}"):]
s = re.sub(r"\\begin\{tikzpicture\}.*?\\end\{tikzpicture\}", lambda m: "[FIG]", s, flags=re.S)
s = re.sub(r"(?m)^[ \t]*%.*\n", "", s)
s = re.sub(r"(?m)^[ \t]*\\(vspace|begin\{minipage\}|end\{minipage\}|begin\{LTR\}|end\{LTR\}|hfill|centering).*\n", "", s)
s = re.sub(r"(?m)^[ \t]+", "", s)
print(re.sub(r"\n\s*\n+", "\n", s))
