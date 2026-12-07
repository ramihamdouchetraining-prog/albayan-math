"""يصرّف كل تمرين من قالب على حدة (مع الحلول) ويطبع التمارين التي تفشل وأول خطأ فيها.

python tools/bisect_exo.py <template-id> <out-dir>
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
pre = s[: s.index("\\begin{document}")].replace("\\documentclass[", "\\documentclass[solution,", 1)
exos = re.findall(r"\\begin\{exercice\}.*?\\end\{exercice\}", s, re.S)
env = dict(os.environ, TEXINPUTS=f".{os.pathsep}{ROOT / 'latex'}//{os.pathsep}{ROOT / 'templates' / tid}//{os.pathsep}")
for i, e in enumerate(exos, 1):
    f = out / f"e{i}.tex"
    f.write_text(pre + "\\begin{document}\n" + e + "\n\\end{document}\n", encoding="utf-8")
    r = subprocess.run(["xelatex", "-interaction=nonstopmode", "-halt-on-error", f.name], cwd=out, env=env,
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        log = (out / f"e{i}.log").read_text(encoding="utf-8", errors="replace")
        k = log.find("\n!")
        print(f"--- exercise {i} FAILS: {e[:80]!r}\n{log[k:k + 300]}")
print("done", len(exos))
