"""اختبار مُركِّب المواضيع: يجمع تمارين من مصادر مختلفة كما تفعل الصفحة، ثم يصرّف الموضوع والتصحيح.

python tools/test_composer.py <out-dir> [عدد عشوائي من التمارين=0] [id ...]
بلا معرّفات: يأخذ تمريناً من كل نوع مصدر (اختبار، سلسلة بنك، بكالوريا، 1AS).
"""
import json
import os
import random
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT.parent / "Rami_Hamdouche_1AS_Term1" / "bayan-platform" / "asatida"
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
n_rand = int(sys.argv[2]) if len(sys.argv) > 2 else 0
data = json.loads((SITE / "data" / "exercises.json").read_text(encoding="utf-8"))
ex = {x["id"]: x for x in data["exercises"]}
ids = sys.argv[3:] or ["2as-t3-ikhtibar-ihsa-ihtimal#2", "3as-bank-u10-1#3", "3as-kitab-bac-se-01-02#1"]
if n_rand:
    random.seed(7); ids = random.sample(list(ex), n_rand)
docs = list(dict.fromkeys(ex[i]["doc"] for i in ids))
macros = "\n".join(data["docs"][d]["macros"] for d in docs if data["docs"][d]["macros"]).replace("\\newcommand", "\\providecommand")
body = "\n".join(f"\\begin{{exercice}}[{ex[i]['points']}][{ex[i]['title']}]\n{ex[i]['tex']}\n\\end{{exercice}}\n" for i in ids)
tex = ("\\documentclass[couleur]{bayan-exam}\n\\theme{0E7C86}\n\\etablissement{ثانوية}\\enseignant{أ.}\\niveau{اختبار}"
       "\\duree{ساعتان}\\titre{موضوع مركّب للاختبار}\n" + macros + "\n\\begin{document}\n\\entete\n" + body + "\\finsujet\n\\end{document}\n")
(out / "sujet.tex").write_text(tex, encoding="utf-8")
(out / "corrige.tex").write_text("\\PassOptionsToClass{solution}{bayan-exam}\n\\input{sujet}\n", encoding="utf-8")
(out / "bayan-exam.cls").write_bytes((SITE / "bayan-exam.cls").read_bytes())
ok = True
for name in ("sujet", "corrige"):
    for _ in range(2):
        r = subprocess.run(["xelatex", "-interaction=nonstopmode", "-halt-on-error", f"{name}.tex"], cwd=out,
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
    log = (out / f"{name}.log").read_text(encoding="utf-8", errors="replace")
    k = log.find("\n!")
    print(name, "OK" if r.returncode == 0 else "FAIL " + log[k:k + 300])
    ok &= r.returncode == 0
print("ids:", ids)
sys.exit(0 if ok else 1)
