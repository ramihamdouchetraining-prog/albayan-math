# -*- coding: utf-8 -*-
"""يكتب meta.json و corrige.tex لقالب جديد من سطر JSON واحد.

python tools/new_meta.py '{"id": "...", "title": "...", ...}'
"""
import json, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent / "templates"
m = json.loads(sys.argv[1])
d = ROOT / m["id"]
assert (d / "sujet.tex").exists(), "اكتب sujet.tex أولاً"
m.setdefault("lang", "ar")
m.setdefault("difficulty", 2)
order = ["id", "title", "level", "stream", "term", "type", "design", "duration", "chapters", "lang", "difficulty", "summary"]
m = {k: m[k] for k in order if k in m} | {k: v for k, v in m.items() if k not in order}
(d / "meta.json").write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
(d / "corrige.tex").write_text(
    f"% التصحيح النموذجي وسلّم التنقيط — {m['title']}\n\\PassOptionsToClass{{solution}}{{bayan-exam}}\n\\input{{sujet}}\n",
    encoding="utf-8")
print("ok", m["id"])
