"""يصرّف موضوعاً واحداً بالتصاميم الثلاثة للمقارنة البصرية.

python tools/styletest.py <template-id> <out-dir>
"""
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
tid, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
src = (ROOT / "templates" / tid / "sujet.tex").read_text(encoding="utf-8")
env = dict(os.environ, TEXINPUTS=f".{os.pathsep}{ROOT / 'latex'}//{os.pathsep}")
for style in ("classique", "couleur", "cadre"):
    for sol in ("", "solution,"):
        name = f"{style}{'-sol' if sol else ''}"
        text = src.replace(r"\documentclass{bayan-exam}", r"\documentclass[" + sol + style + "]{bayan-exam}", 1)
        text = text.replace(r"\documentclass[fr]{bayan-exam}", r"\documentclass[fr," + sol + style + "]{bayan-exam}", 1)
        (out / f"{name}.tex").write_text(text, encoding="utf-8")
        for _ in range(2):
            r = subprocess.run(["xelatex", "-interaction=nonstopmode", "-halt-on-error", f"{name}.tex"],
                               cwd=out, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
        log = (out / f"{name}.log").read_text(encoding="utf-8", errors="replace")
        errs = [l for l in log.splitlines() if l.startswith("!")]
        print(name, "OK" if r.returncode == 0 else "FAIL", errs[:2])
        if r.returncode == 0:
            subprocess.run(["pdftoppm", "-png", "-r", "60", f"{name}.pdf", name], cwd=out)
