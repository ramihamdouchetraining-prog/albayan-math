"""تدقيق المكتبة وفق ميثاق الجودة دون تصريف: يطبع لكل قالب عدد التمارين والأسئلة والحكم.

python tools/audit.py          (القوالب التي لا تحقق الحد الأدنى تظهر بعلامة ✗)
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build import TEMPLATES, content_stats, is_open, ob, quality_for  # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
bad = 0
for d in sorted(TEMPLATES.iterdir()):
    if not (d / "meta.json").exists():
        continue
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
    if is_open(d, meta):                 # مساهمة بصنف حر: عدّ عام، والمراجعة البشرية تكفي
        info = ob.analyze(d, meta)
        e, q = ob.generic_stats((d / info["main"]).read_text(encoding="utf-8", errors="replace"))
    else:
        e, q = content_stats((d / "sujet.tex").read_text(encoding="utf-8"))
    me, mq = quality_for(meta)
    ok = (e >= me and q >= mq) or (meta["type"] == "سلسلة تمارين" and e >= 6) or bool(meta.get("reviewed"))
    bad += not ok
    print(f"{'✓' if ok else '✗'} {d.name:32} {meta['type']:14} تمارين={e:2} أسئلة={q:3}")
print(f"\n{bad} قالباً دون الحد الأدنى")
