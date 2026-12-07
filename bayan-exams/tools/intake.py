"""استقبال مساهمة أستاذ متطوّع: حزمة ZIP (من «مُجهِّز المساهمة» في المنصة أو يدوية) → templates/<id>/.

python tools/intake.py contrib.zip                 # فحص فقط: ماذا وجدنا؟ هل يُصرَّف؟
python tools/intake.py contrib.zip --accept        # نسخ إلى templates/ ثم البناء
python tools/intake.py contrib.zip --accept --id 3as-musahama-dawal --reviewed

الحزمة: ملفات الأستاذ كما هي (أي صنف، أي حزم، مجلدات صور…) + ملف bayan.json الذي يولّده المُجهِّز:
  {"schema":1, "title":…, "level":"3AS", "stream":…, "term":2, "type":"اختبار", "duration":…,
   "chapters":[…], "lang":"ar", "summary":…, "author":{"name":…, "school":…, "wilaya":…, "contact":…},
   "main":"exam.tex", "corrige":"exam-corr.tex" | null, "corrigeToggle":null, "engine":"xelatex",
   "license":"CC BY-NC-SA 4.0", "consent":true}
بيانات التواصل (contact) تبقى في meta.json للمراجِع ولا تُنشر في الفهرس (انظر PRIVATE_META في build.py).

الأمان: يُرفض أي مسار مطلق أو فيه «..»، والامتدادات غير المعروفة، وما يتجاوز 25 م.ب أو 300 ملف.
التصريف نفسه يتم دون shell-escape (openbuild.compile_any).
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath

sys.path.insert(0, str(Path(__file__).resolve().parent))
import openbuild as ob  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
TEMPLATES = ROOT / "templates"
ALLOWED = {".tex", ".ltx", ".cls", ".sty", ".bib", ".bst", ".bbx", ".cbx", ".def", ".cfg", ".clo", ".fd",
           ".png", ".jpg", ".jpeg", ".pdf", ".eps", ".tikz", ".pgf", ".dat", ".csv", ".txt", ".md",
           ".ttf", ".otf", ".json"}
MAX_BYTES, MAX_FILES = 25 * 1024 * 1024, 300
LEVELS = {"4AM", "1AS", "2AS", "3AS"}
TYPES = {"فرض", "اختبار", "امتحان تجريبي", "سلسلة تمارين", "ملخص درس", "كتيّب", "بحث"}


def safe_members(z: zipfile.ZipFile) -> list[tuple[zipfile.ZipInfo, str]]:
    out, total = [], 0
    infos = [i for i in z.infolist() if not i.is_dir()]
    if len(infos) > MAX_FILES:
        raise ValueError(f"عدد الملفات {len(infos)} يتجاوز {MAX_FILES}")
    for i in infos:
        name = i.filename.replace("\\", "/")
        p = PurePosixPath(name)
        if p.is_absolute() or ".." in p.parts or re.match(r"^[A-Za-z]:", name):
            raise ValueError(f"مسار غير آمن: {name}")
        if p.parts[0] in ("__MACOSX",) or p.name.startswith("."):
            continue
        if p.suffix.lower() not in ALLOWED:
            raise ValueError(f"امتداد غير مقبول: {name}")
        total += i.file_size
        if total > MAX_BYTES:
            raise ValueError("الحجم الإجمالي يتجاوز 25 م.ب")
        out.append((i, name))
    # إن كانت كل الملفات داخل مجلد واحد (ضغط مجلد كامل) نزيل هذا المستوى
    tops = {PurePosixPath(n).parts[0] for _, n in out}
    if len(tops) == 1 and all(len(PurePosixPath(n).parts) > 1 for _, n in out):
        out = [(i, str(PurePosixPath(*PurePosixPath(n).parts[1:]))) for i, n in out]
    return out


def slug_id(meta: dict) -> str:
    lvl = (meta.get("level") or "x").lower()
    stamp = datetime.now(timezone.utc).strftime("%y%m%d%H%M")
    return f"{lvl}-musahama-{stamp}"


def to_meta(b: dict, tid: str, reviewed: bool) -> dict:
    if b.get("level") not in LEVELS:
        raise ValueError(f"المستوى غير معروف: {b.get('level')}")
    if b.get("type") not in TYPES:
        raise ValueError(f"النوع غير معروف: {b.get('type')}")
    if not b.get("consent"):
        raise ValueError("المساهم لم يوافق على شروط النشر (consent)")
    author = b.get("author") or {}
    meta = {
        "id": tid, "title": b["title"].strip(), "level": b["level"], "stream": b.get("stream", ""),
        "term": int(b.get("term") or 1), "type": b["type"], "design": "libre",
        "duration": b.get("duration", ""), "chapters": [c for c in b.get("chapters", []) if c][:8],
        "lang": b.get("lang", "ar"), "difficulty": int(b.get("difficulty") or 2),
        "summary": b.get("summary", ""), "open": True,
        "source": "مساهمة: " + author.get("name", "أستاذ متطوّع"),
        "author": author, "license": b.get("license", "CC BY-NC-SA 4.0"),
    }
    for k in ("main", "corrige", "corrigeToggle", "engine"):
        if b.get(k):
            meta[k] = b[k]
    if reviewed:
        meta["reviewed"] = True
    return meta


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("zip")
    ap.add_argument("--accept", action="store_true", help="انسخ إلى templates/ ثم ابنِ")
    ap.add_argument("--id")
    ap.add_argument("--reviewed", action="store_true", help="راجعتُ الوثيقة بنفسي (يتجاوز العدّ الآلي)")
    args = ap.parse_args()

    tmp = ROOT / "build" / "_intake"
    if tmp.exists():
        shutil.rmtree(tmp)
    tmp.mkdir(parents=True)
    with zipfile.ZipFile(args.zip) as z:
        for info, name in safe_members(z):
            target = tmp / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(z.read(info))

    bj = tmp / "bayan.json"
    b = json.loads(bj.read_text(encoding="utf-8")) if bj.exists() else {}
    if not b:
        print("! لا يوجد bayan.json: املأ البيانات في meta.json يدوياً بعد النسخ.")
    info = ob.analyze(tmp, b)
    texts = (tmp / info["main"]).read_text(encoding="utf-8", errors="replace")
    n_exo, n_q = ob.generic_stats(texts)
    print("— تقرير المساهمة —")
    print(f"  العنوان   : {b.get('title', '؟')}  ({b.get('level', '؟')} · {b.get('type', '؟')})")
    print(f"  المؤلف    : {(b.get('author') or {}).get('name', '؟')}")
    print(f"  الرئيسي   : {info['main']}   الصنف: {info['cls']}   المحرّك: {info['engine']}")
    print(f"  التصحيح   : {info['corrigeMode']} {info['corrige'] or ''}")
    print(f"  المحتوى   : {n_exo} تمارين، {n_q} سؤالاً (عدّ آلي)")
    if not args.accept:
        print("\nللقبول: أعد الأمر مع --accept (و --reviewed إن راجعت المحتوى بنفسك).")
        return

    tid = args.id or slug_id(b)
    dest = TEMPLATES / tid
    if dest.exists():
        sys.exit(f"المجلد {dest} موجود؛ اختر --id آخر")
    shutil.copytree(tmp, dest)
    if bj.exists():
        (dest / "bayan.json").unlink()
    meta = to_meta(b, tid, args.reviewed)
    (dest / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\n+ نُسخت إلى templates/{tid}/ — البناء:")
    r = subprocess.run([sys.executable, str(ROOT / "tools" / "build.py"), tid])
    sys.exit(r.returncode)


if __name__ == "__main__":
    main()
