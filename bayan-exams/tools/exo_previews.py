"""صور معاينة لتمارين بنك المُركِّب: كل تمرين يُصرَّف وحده بالصنف الموحّد ويُقصّ صورةً.

الاستعمال (يستدعيه build.py بعد تصدير البنك، ويمكن تشغيله وحده):
    python tools/exo_previews.py            # يصيّر الناقص فقط (مخزّن حسب بصمة المحتوى)
    python tools/exo_previews.py --force    # يعيد الكل

لماذا صور لا HTML؟ لأن التمارين فيها أشكال TikZ وجداول تغيّرات ورسوم بيانية لا يعرضها المتصفح؛
الصورة هي ما سيطبعه الأستاذ فعلاً. وكل الصور بعرض واحد (عرض نص A4) حتى تُرصّ في «المعاينة الحية»
للموضوع بنفس المقياس، فيرى الأستاذ تقريباً أمينا لعدد الصفحات.

المخرجات: asatida/x/<بصمة>.jpg (نص التمرين) و <بصمة>-s.jpg (مع الحل)، وحقلا img و imgH (الارتفاع
بالنسبة إلى العرض) في data/exercises.json. التمرين الذي يفشل تصريفه منفرداً يبقى دون صورة
(تعرضه الواجهة نصاً بـ KaTeX).
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LATEX = ROOT / "latex"
SITE = Path(os.environ.get("BAYAN_SITE") or ROOT.parent / "Rami_Hamdouche_1AS_Term1" / "bayan-platform" / "asatida")
OUT = SITE / "x"
WORK = ROOT / "build" / "_exo"
DPI = 100            # عرض نص A4 (≈ 18.4 سم) ≈ 725 بكسل
QUALITY = 70

TEMPLATE = r"""{opt}\documentclass[classique]{{bayan-exam}}
\geometry{{paperheight=110cm,top=0.4cm,bottom=0.4cm}}
{macros}
% دون عنوان «التمرين الأول (5 نقاط)»: المعاينة الحية ترسمه بترقيمها ونقاطها وتصميمها
\makeatletter\def\bx@exotitle#1#2{{}}\makeatother
\begin{{document}}
\thispagestyle{{empty}}\pagestyle{{empty}}
\begin{{exercice}}[{pts}][{title}]
{tex}
\end{{exercice}}
\end{{document}}
"""


def key_of(ex: dict, macros: str, cls_hash: str) -> str:
    h = hashlib.sha1()
    for part in (cls_hash, macros, ex["tex"], ex.get("points", ""), ex.get("title", "")):
        h.update(part.encode("utf-8"))
    return h.hexdigest()[:14]


def crop(png: Path, dest: Path) -> float:
    """يقصّ الفراغ أسفل الصورة وأعلاها فقط (العرض ثابت) ويعيد نسبة الارتفاع إلى العرض."""
    from PIL import Image, ImageChops
    im = Image.open(png).convert("RGB")
    bg = Image.new("RGB", im.size, (255, 255, 255))
    box = ImageChops.difference(im, bg).getbbox()
    if box:
        top, bottom = max(0, box[1] - 10), min(im.height, box[3] + 12)
        im = im.crop((0, top, im.width, bottom))
    im.save(dest, "JPEG", quality=QUALITY, optimize=True, progressive=True)
    return round(im.height / im.width, 4)


def render_one(job: tuple) -> tuple[str, float | None, str]:
    k, ex, macros, solution = job
    name = k + ("-s" if solution else "")
    dest = OUT / f"{name}.jpg"
    work = WORK / name
    work.mkdir(parents=True, exist_ok=True)
    tex = TEMPLATE.format(opt=r"\PassOptionsToClass{solution}{bayan-exam}" if solution else "",
                          macros=macros, pts=ex.get("points", ""), title=ex.get("title", ""), tex=ex["tex"])
    (work / "e.tex").write_text(tex, encoding="utf-8")
    env = dict(os.environ, TEXINPUTS=f".{os.pathsep}{LATEX}//{os.pathsep}")
    for _ in range(2):
        try:
            r = subprocess.run(["xelatex", "-interaction=nonstopmode", "-halt-on-error", "-no-shell-escape", "e.tex"],
                               cwd=work, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180)
        except subprocess.TimeoutExpired:                 # تمرين عالق (أو جهاز نائم): فشل لهذا التمرين وحده
            shutil.rmtree(work, ignore_errors=True)
            return name, None, "timeout"
        if r.returncode:
            log = (work / "e.log").read_text(encoding="utf-8", errors="replace") if (work / "e.log").exists() else r.stdout
            i = log.find("\n!")
            shutil.rmtree(work, ignore_errors=True)
            return name, None, log[i:i + 160].strip()
    subprocess.run(["pdftoppm", "-png", "-r", str(DPI), "-f", "1", "-l", "1", "e.pdf", "p"], cwd=work, check=True,
                   capture_output=True)
    png = next(work.glob("p*.png"))
    ratio = crop(png, dest)
    shutil.rmtree(work, ignore_errors=True)
    return name, ratio, ""


def run(force: bool = False, jobs: int | None = None) -> None:
    path = SITE / "data" / "exercises.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    cls_hash = hashlib.sha1((LATEX / "bayan-exam.cls").read_bytes()).hexdigest()[:10]
    meta_path = OUT / "_ratios.json"                     # نسب الارتفاع المحفوظة (لتفادي إعادة القراءة)
    ratios = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() and not force else {}
    todo, keys = [], {}
    for ex in data["exercises"]:
        macros = data["docs"][ex["doc"]].get("macros", "")
        k = key_of(ex, macros, cls_hash)
        keys[ex["id"]] = k
        for sol in ([False, True] if ex.get("hasSolution") else [False]):
            name = k + ("-s" if sol else "")
            jpg = OUT / f"{name}.jpg"
            if not force and jpg.exists() and name not in ratios:   # صورة موجودة من تشغيل سابق انقطع: نقرأ نسبتها فقط
                from PIL import Image
                with Image.open(jpg) as im:
                    ratios[name] = round(im.height / im.width, 4)
            if force or not jpg.exists() or name not in ratios:
                todo.append((k, ex, macros, sol))
    print(f"  معاينات التمارين: {len(todo)} للتصيير من {sum(1 + bool(e.get('hasSolution')) for e in data['exercises'])}")
    fails = []
    if todo:
        with ThreadPoolExecutor(jobs or max(2, (os.cpu_count() or 2) - 1)) as pool:
            for i, (name, ratio, err) in enumerate(pool.map(render_one, todo), 1):
                if ratio is None:
                    fails.append(f"{name}: {err}")
                    ratios.pop(name, None)
                else:
                    ratios[name] = ratio
                if i % 50 == 0:
                    print(f"    … {i}/{len(todo)}")
    # تنظيف الصور اليتيمة (تمارين حُذفت أو تغيّر محتواها)
    live = {k + s for k in keys.values() for s in ("", "-s")}
    for f in OUT.glob("*.jpg"):
        if f.stem not in live:
            f.unlink()
    ratios = {k: v for k, v in ratios.items() if k in live}
    meta_path.write_text(json.dumps(ratios), encoding="utf-8")
    for ex in data["exercises"]:
        k = keys[ex["id"]]
        if k in ratios:
            ex["img"], ex["imgH"] = f"x/{k}.jpg", ratios[k]
        if k + "-s" in ratios:
            ex["imgS"], ex["imgSH"] = f"x/{k}-s.jpg", ratios[k + "-s"]
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    ok = sum(1 for e in data["exercises"] if "img" in e)
    size = sum(f.stat().st_size for f in OUT.glob("*.jpg")) / 1048576
    print(f"  + معاينات: {ok}/{len(data['exercises'])} تمريناً بصورة ({size:.1f} م.ب)" + (f"، {len(fails)} فشلت" if fails else ""))
    for f in fails[:8]:
        print("    ! " + f)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    run(force="--force" in sys.argv)
