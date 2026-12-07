"""يحدّد الجزء الذي يسبب خطأ تصريف داخل بيئة hall بتقسيمها عند كل \\khatwa.

python tools/bisect_tex.py <template-id> <out-dir>
"""
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
tid, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
s = (ROOT / "templates" / tid / "sujet.tex").read_text(encoding="utf-8")
pre = s[: s.index("\\begin{document}")]
b = s.index("\\begin{hall}")
body = s[s.index("]", b) + 1: s.index("\\end{hall}")]
chunks = re.split(r"(?=\\khatwa)", body)
env = dict(os.environ, TEXINPUTS=f".{os.pathsep}{ROOT / 'latex'}//{os.pathsep}")
for i, c in enumerate(chunks):
    doc = pre.replace("\\documentclass[", "\\documentclass[solution,", 1) + \
        "\\begin{document}\n\\begin{hall}\n" + c + "\n\\end{hall}\n\\end{document}\n"
    f = out / f"c{i}.tex"
    f.write_text(doc, encoding="utf-8")
    r = subprocess.run(["xelatex", "-interaction=nonstopmode", "-halt-on-error", f.name], cwd=out, env=env,
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        print(f"--- chunk {i} FAILS:\n{c[:600]}")
print("done", len(chunks), "chunks")
