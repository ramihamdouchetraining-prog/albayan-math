# -*- coding: utf-8 -*-
"""يتحقق أن مجموع \\pts في حل كل تمرين يساوي نقاط التمرين، وأن مجموع التمارين 20.

python tools/check_pts.py 4am-t1-fard-pgcd-b 4am-t1-ikhtibar-b ...   (أو دون وسائط: كل القوالب)
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent / "templates"
EX = re.compile(r"\\begin\{exercice\}\[([\d.,]*)\](.*?)\\end\{exercice\}", re.S)
PTS = re.compile(r"\\(?:pts|nuqta)\{([\d.,]+)\}")


def num(s):
    return float(s.replace(",", "."))


def check(tid):
    tex = (ROOT / tid / "sujet.tex").read_text(encoding="utf-8")
    tex = re.sub(r"(?<!\\)%.*", "", tex)
    meta_path = ROOT / tid / "meta.json"
    t_type = json.loads(meta_path.read_text(encoding="utf-8")).get("type", "") if meta_path.exists() else ""
    is_series = "serie" in tid or t_type == "سلسلة تمارين"
    bad, total = [], 0.0
    for i, (p_str, body) in enumerate(EX.findall(tex), 1):
        sol = "".join(re.findall(r"\\begin\{solution\}(.*?)\\end\{solution\}", body, re.S))
        pts_list = PTS.findall(sol)
        s = sum(num(x) for x in pts_list)
        if not p_str:
            if not is_series:
                bad.append(f"تمرين {i}: نقطة التمرين مفقودة (السلم {s:g})")
            elif "kitab" in tid and pts_list:
                bad.append(f"تمرين {i}: تمارين غير منقّطة لا تقبل \\pts داخل الحل ({s:g})")
            continue
        p = num(p_str); total += p
        if abs(s - p) > 1e-6:
            bad.append(f"تمرين {i}: السلم {s:g} ≠ {p:g}")
    sujets = max(1, len(re.findall(r"\\sujetbac\{", tex)))   # البكالوريا: 20 نقطة لكل موضوع
    if abs(total - 20 * sujets) > 1e-6 and not is_series:
        bad.append(f"المجموع {total:g} ≠ {20 * sujets}")
    print(("OK  " if not bad else "ERR ") + tid + ("" if not bad else " — " + "; ".join(bad)))
    return not bad


if __name__ == "__main__":
    ids = sys.argv[1:] or sorted(p.name for p in ROOT.iterdir() if (p / "sujet.tex").exists())
    ok = all([check(t) for t in ids])
    sys.exit(0 if ok else 1)
