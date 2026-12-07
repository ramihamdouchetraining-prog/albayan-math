#!/usr/bin/env python3
"""مكتبة البيان للمواضيع — خط البناء.

لكل مجلد في templates/ يحتوي meta.json:
  1. يصرّف sujet.tex و corrige.tex بـ XeLaTeX (مرتين لأجل LastPage)
  2. يرفض الموضوع إن تجاوز صفحتين (ورقة واحدة recto-verso) أو فشل تصريفه
  3. يولّد صور المعاينة (JPEG) لكل صفحة
  4. يجمع ملف ZIP: المصادر + الصنف + الخطوط + PDF + README
  5. يكتب site/data/catalog.json

الاستعمال:
  python tools/build.py            # يبني ما تغيّر فقط
  python tools/build.py --force    # يعيد بناء الكل
  python tools/build.py 1as-t1-fard1-adad   # قالب واحد
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import openbuild as ob  # noqa: E402  المحرّك المفتوح (أي صنف وأي محرّك)

ROOT =Path(__file__).resolve().parent.parent
TEMPLATES = ROOT / "templates"
LATEX = ROOT / "latex"
FONTS = ROOT / "latex" / "fonts"
# المخرجات تُكتب مباشرة في «فضاء الأساتذة» داخل منصة البيان (أو المسار في BAYAN_SITE)
SITE = Path(os.environ.get("BAYAN_SITE") or
            ROOT.parent / "Rami_Hamdouche_1AS_Term1" / "bayan-platform" / "asatida")
OUT = SITE / "t"
WORK = ROOT / "build"
CACHE = WORK / "cache.json"

# الموضوع: ورقة واحدة (وجهاً وظهراً) ؛ السلسلة: حتى 6 صفحات
# (حد صفحات الموضوع، حد صفحات التصحيح). التصحيح المفصّل طويل عمداً، لذلك حدّه تنبيه فقط.
LIMITS = {"default": (2, 10), "سلسلة تمارين": (6, 24), "ملخص درس": (8, 8),
          "كتيّب": (20, 20), "بحث": (12, 12), "امتحان تجريبي": (6, 12),
          "موضوع رسمي": (6, 14)}
PREVIEW_WIDTH = 900

# ميثاق الجودة: الحد الأدنى لعدد التمارين والأسئلة في نص الموضوع (دون الحلول).
# «الأسئلة» = عدد \item في النص. القيم مستوحاة من بنية الفروض والاختبارات الجزائرية
# (فرض: تمرينان أو ثلاثة؛ اختبار: ثلاثة أو أربعة؛ البكالوريا: أربعة لكل موضوع).
QUALITY = {
    "فرض": (2, 7),
    "اختبار": (3, 10),
    "امتحان تجريبي": (3, 10),
    "موضوع رسمي": (3, 10),
    "سلسلة تمارين": (4, 10),
}
# السنة الثالثة ثانوي تُقاس بنماذج البكالوريا: اختبار من أربعة تمارين على الأقل،
# وبكالوريا تجريبية بموضوعين كاملين (أربعة تمارين لكل موضوع، أو ثلاثة لشعبة الآداب).
QUALITY_3AS = {
    "فرض": (2, 8),
    "اختبار": (4, 18),
    "امتحان تجريبي": (6, 30),
    "موضوع رسمي": (6, 25),       # البكالوريا الرسمية: موضوعان (ثلاثة تمارين لكل موضوع في الآداب)
}


def quality_for(meta: dict) -> tuple[int, int]:
    """الحد الأدنى (تمارين، أسئلة) لوثيقة حسب نوعها ومستواها.
    الوثائق المنقولة من الكتب (المصدر «كتاب») تُعامَل بالحد العام لأنها تُنقل كما هي."""
    if meta.get("level") == "3AS" and not meta["id"].startswith("3as-kitab"):
        if meta["type"] in QUALITY_3AS:
            return QUALITY_3AS[meta["type"]]
    return QUALITY.get(meta["type"], (0, 0))


def content_stats(tex: str) -> tuple[int, int]:
    """يعدّ التمارين والأسئلة في نص الموضوع، بعد حذف الحلول والتعليقات."""
    body = tex[tex.find("\\begin{document}"):]
    body = re.sub(r"(?<!\\)%.*", "", body)
    for env in ("solution", "hall"):
        body = re.sub(r"\\begin\{%s\}.*?\\end\{%s\}" % (env, env), "", body, flags=re.S)
    return body.count("\\begin{exercice}"), len(re.findall(r"\\item\b", body))
BUILD_JUNK = {".aux", ".log", ".pdf", ".out", ".toc", ".fls", ".fdb_latexmk", ".xdv"}
REQUIRED_META = ["id", "title", "level", "type", "term", "duration", "chapters", "lang"]


def tool(name: str) -> str:
    path = shutil.which(name)
    if not path:
        sys.exit(f"لم يُعثر على {name}: ثبّت TeX Live وأضفه إلى PATH")
    return path


XELATEX = tool("xelatex")
PDFINFO = tool("pdfinfo")
PDFTOPPM = tool("pdftoppm")


def texlive_version() -> str:
    out = subprocess.run([XELATEX, "--version"], capture_output=True, text=True).stdout
    m = re.search(r"TeX Live (\d{4})", out)
    return m.group(1) if m else "?"


def tree_hash(paths: list[Path]) -> str:
    h = hashlib.sha256()
    for p in sorted(paths):
        h.update(p.name.encode())
        h.update(p.read_bytes())
    return h.hexdigest()[:16]


def pages(pdf: Path) -> int:
    out = subprocess.run([PDFINFO, str(pdf)], capture_output=True, text=True).stdout
    m = re.search(r"Pages:\s+(\d+)", out)
    return int(m.group(1)) if m else 0


def compile_tex(workdir: Path, name: str) -> tuple[bool, str]:
    env = dict(os.environ)
    env["TEXINPUTS"] = f".{os.pathsep}{LATEX}//{os.pathsep}"
    log = ""
    for _ in range(2):
        r = subprocess.run(
            [XELATEX, "-interaction=nonstopmode", "-halt-on-error", f"{name}.tex"],
            cwd=workdir, capture_output=True, text=True, env=env,
            encoding="utf-8", errors="replace",
        )
        if r.returncode != 0:
            logf = workdir / f"{name}.log"
            log = logf.read_text(encoding="utf-8", errors="replace") if logf.exists() else r.stdout
            errs = [l for l in log.splitlines() if l.startswith("!")]
            idx = log.find("\n!")
            return False, "\n".join(errs[:3]) + "\n" + log[idx:idx + 400]
    log = (workdir / f"{name}.log").read_text(encoding="utf-8", errors="replace")
    missing = sorted(set(re.findall(r"Missing character: There is no (.+?) in font", log)))
    if missing:
        return False, "حروف لا يدعمها الخط (تختفي من PDF): " + "، ".join(missing)
    return True, ""


def render(pdf: Path, dest: Path, prefix: str) -> list[str]:
    from PIL import Image  # pip install pillow

    for old in dest.glob(f"{prefix}-*.jpg"):
        old.unlink()
    tmp = WORK / "_png" / f"{dest.name}-{prefix}"
    tmp.mkdir(parents=True, exist_ok=True)
    # -r محسوبة لعرض PREVIEW_WIDTH على ورقة A4 (8.27 بوصة)؛ PNG مدعوم في xpdf و poppler
    subprocess.run([PDFTOPPM, "-png", "-r", str(round(PREVIEW_WIDTH / 8.27)), str(pdf),
                    str(tmp / "p")], check=True, capture_output=True)
    pngs = sorted(tmp.glob("p-*.png"), key=lambda p: int(p.stem.rsplit("-", 1)[1]))
    names = []
    for i, png in enumerate(pngs, 1):
        target = dest / f"{prefix}-{i}.jpg"
        Image.open(png).convert("RGB").save(target, "JPEG", quality=82, optimize=True, progressive=True)
        names.append(target.name)
    shutil.rmtree(tmp)
    return names


README = """مكتبة البيان للمواضيع — {title}
================================================

محتوى الملف:
  sujet.tex        نص الموضوع (المصدر)
  corrige.tex      التصحيح النموذجي وسلّم التنقيط (يستدعي sujet.tex)
  bayan-exam.cls   الصنف الموحّد (الترويسة، التمارين، الحلول)
  sujet.pdf       الموضوع جاهزاً للطباعة
  corrige.pdf      التصحيح جاهزاً

التصريف:
  المحرّك: XeLaTeX (إلزامي بسبب العربية)
  - TeXstudio / TeXworks: اختر XeLaTeX ثم صرّف sujet.tex أو corrige.tex
  - سطر الأوامر: xelatex sujet.tex  (مرتين لترقيم الصفحات)
  - Overleaf: Menu > Compiler > XeLaTeX
              ولإظهار التصحيح: Menu > Main document > corrige.tex

التعديل:
  - اكتب اسم المؤسسة واسمك في \\etablissement{{...}} و \\enseignant{{...}} أعلى sujet.tex
  - غيّر التصميم: \\documentclass[couleur]{{bayan-exam}} أو [cadre] أو [classique]
    واللون: \\theme{{0E7C86}}
  - الخط Amiri يأتي مع TeX Live و Overleaf؛ إن نقص عندك فهو في القالب الفارغ على المنصة
  - كل تمرين داخل \\begin{{exercice}}[النقاط] ... \\end{{exercice}}
  - الحلول داخل \\begin{{solution}} ... \\end{{solution}} ولا تظهر إلا في corrige
  - \\pts{{0.5}} يضع علامة سلّم التنقيط في آخر السطر

تم التحقق من التصريف: TeX Live {tl} — {date}
المعرّف: {id}
"""


def build_one(tdir: Path, tl: str, cache: dict, force: bool) -> dict:
    meta = json.loads((tdir / "meta.json").read_text(encoding="utf-8"))
    missing = [k for k in REQUIRED_META if k not in meta]
    if missing:
        raise ValueError(f"{tdir.name}: حقول ناقصة في meta.json: {missing}")
    if meta["id"] != tdir.name:
        raise ValueError(f"{tdir.name}: المعرّف في meta.json لا يطابق اسم المجلد")
    if is_open(tdir, meta):
        return build_open(tdir, meta, tl, cache, force)

    sources = [p for p in tdir.iterdir() if p.is_file() and p.suffix.lower() not in BUILD_JUNK
               and not p.name.endswith(".synctex.gz")]
    shared = [LATEX / "bayan-exam.cls"]
    digest = tree_hash(sources + shared)
    dest = OUT / meta["id"]
    entry_prev = cache.get(meta["id"])
    if not force and entry_prev and entry_prev.get("hash") == digest and (dest / f"{meta['id']}.zip").exists():
        print(f"  = {meta['id']} (دون تغيير)")
        return entry_prev["entry"]

    n_exo, n_q = content_stats((tdir / "sujet.tex").read_text(encoding="utf-8"))
    min_exo, min_q = quality_for(meta)
    # سلسلة من ستة تمارين فأكثر مقبولة ولو كانت أسئلتها نصية (دون \item)
    rich_series = meta["type"] == "سلسلة تمارين" and n_exo >= 6
    if not rich_series and (n_exo < min_exo or n_q < min_q):
        raise RuntimeError(f"{meta['id']}: محتوى فقير ({n_exo} تمارين، {n_q} سؤالاً)؛ "
                           f"الحد الأدنى لـ«{meta['type']}»: {min_exo} تمارين و {min_q} سؤالاً")

    work = WORK / meta["id"]
    if work.exists():
        shutil.rmtree(work)
    shutil.copytree(tdir, work)

    for name in ("sujet", "corrige"):
        ok, err = compile_tex(work, name)
        if not ok:
            raise RuntimeError(f"{meta['id']}/{name}.tex فشل التصريف:\n{err}")

    n_sujet = pages(work / "sujet.pdf")
    n_corr = pages(work / "corrige.pdf")
    max_sujet, max_corr = LIMITS.get(meta["type"], LIMITS["default"])
    if n_sujet > max_sujet:
        raise RuntimeError(f"{meta['id']}: الموضوع {n_sujet} صفحات (الحد {max_sujet})")
    if n_corr > max_corr:
        print(f"  ! {meta['id']}: التصحيح {n_corr} صفحات (أكثر من {max_corr})")

    dest.mkdir(parents=True, exist_ok=True)
    prev_sujet = render(work / "sujet.pdf", dest, "sujet")
    prev_corr = render(work / "corrige.pdf", dest, "corrige")
    for f in ("sujet.pdf", "corrige.pdf", "sujet.tex"):
        shutil.copy2(work / f, dest / f)

    date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    zpath = dest / f"{meta['id']}.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(sources):
            if p.name != "meta.json":
                z.write(p, p.name)
        z.write(LATEX / "bayan-exam.cls", "bayan-exam.cls")
        # خط Amiri موجود في TeX Live و Overleaf: لا نكرّره في كل موضوع (يُرفق في القالب الفارغ فقط)
        z.write(work / "sujet.pdf", "sujet.pdf")
        z.write(work / "corrige.pdf", "corrige.pdf")
        z.writestr("README.txt", README.format(title=meta["title"], tl=tl, date=date, id=meta["id"]))

    entry = {
        **meta,
        "engine": meta.get("engine", "xelatex"),
        "pages": {"sujet": n_sujet, "corrige": n_corr},
        "stats": {"exercises": n_exo, "questions": n_q},
        "previews": {"sujet": prev_sujet, "corrige": prev_corr},
        "zip": f"t/{meta['id']}/{zpath.name}",
        "zipSize": zpath.stat().st_size,
        "verified": {"texlive": tl, "date": date},
    }
    cache[meta["id"]] = {"hash": digest, "entry": entry}
    print(f"  + {meta['id']}: موضوع {n_sujet}ص، تصحيح {n_corr}ص")
    return entry


#: ---------------------------------------------------------------- المسار المفتوح (أي صنف، أي محرّك)
# انظر tools/openbuild.py: الاستنتاج الآلي، العدّ العام، والتصريف بأي محرّك دون shell-escape.
PRIVATE_META = ("contact", "email", "phone")      # بيانات تواصل المساهم: لا تُنشر في الفهرس أبداً


def is_open(tdir: Path, meta: dict) -> bool:
    """وثيقة «مفتوحة» = لا تستعمل الصنف الموحّد في sujet.tex، أو صرّح meta بذلك."""
    if meta.get("open") or meta.get("main") or meta.get("engine"):
        return True
    sujet = tdir / "sujet.tex"
    return not sujet.exists() or ob.doc_class(sujet.read_text(encoding="utf-8", errors="replace")) != "bayan-exam"


def build_open(tdir: Path, meta: dict, tl: str, cache: dict, force: bool) -> dict:
    sources = sorted(p for p in tdir.rglob("*") if p.is_file() and p.suffix.lower() not in BUILD_JUNK
                     and not p.name.endswith(".synctex.gz") and not p.name.startswith("_"))
    h = hashlib.sha256()
    for p in sources + [LATEX / "bayan-exam.cls"]:
        h.update(str(p.relative_to(tdir) if p.is_relative_to(tdir) else p.name).encode())
        h.update(p.read_bytes())
    digest = "o" + h.hexdigest()[:15]
    dest = OUT / meta["id"]
    prev = cache.get(meta["id"])
    if not force and prev and prev.get("hash") == digest and (dest / f"{meta['id']}.zip").exists():
        print(f"  = {meta['id']} (دون تغيير)")
        return prev["entry"]

    info = ob.analyze(tdir, meta)
    work = WORK / meta["id"]
    if work.exists():
        shutil.rmtree(work)
    shutil.copytree(tdir, work)
    env = dict(os.environ)
    env["TEXINPUTS"] = f".{os.pathsep}{LATEX}//{os.pathsep}"   # الصنف الموحّد متاح أيضاً لمن يريده

    ok, err, pdf_s = ob.compile_any(work, info["main"], info["engine"], env)
    if not ok:
        raise RuntimeError(f"{meta['id']}/{info['main']} فشل التصريف ({info['engine']}):\n{err}")
    pdf_c = None
    if info["corrigeMode"] != "none":
        rel = info["corrige"] if info["corrigeMode"] == "file" else ob.make_toggle_file(work, info["main"], info["corrige"])
        ok, err, pdf_c = ob.compile_any(work, rel, info["engine"], env)
        if not ok:
            raise RuntimeError(f"{meta['id']}/{rel} فشل تصريف التصحيح:\n{err}")

    main_tex = (work / info["main"]).read_text(encoding="utf-8", errors="replace")
    n_exo, n_q = content_stats(main_tex) if info["cls"] == "bayan-exam" else ob.generic_stats(main_tex)
    bank = tdir / "bank.tex"          # تصميم حرّ + تمارين مستخرجة بصيغة الصنف الموحّد (studio/)
    if bank.exists():
        n_exo, n_q = content_stats(bank.read_text(encoding="utf-8"))
    min_exo, min_q = quality_for(meta)
    if n_exo == 0:
        if not meta.get("reviewed"):
            raise RuntimeError(f"{meta['id']}: لم يُتعرَّف على التمارين في صنف «{info['cls']}»؛ "
                               "راجع الوثيقة يدوياً ثم أضف \"reviewed\": true إلى meta.json")
    elif n_exo < min_exo or n_q < min_q:
        if not (meta["type"] == "سلسلة تمارين" and n_exo >= 6) and not meta.get("reviewed"):
            raise RuntimeError(f"{meta['id']}: محتوى فقير ({n_exo} تمارين، {n_q} سؤالاً)؛ "
                               f"الحد الأدنى لـ«{meta['type']}»: {min_exo} و {min_q} (أو مراجعة بشرية reviewed)")

    n_sujet = pages(pdf_s)
    n_corr = pages(pdf_c) if pdf_c else 0
    max_sujet, max_corr = LIMITS.get(meta["type"], LIMITS["default"])
    max_sujet = meta.get("maxSujet", max_sujet)      # وثيقة حرّة مطوّلة عمداً (مواضيع النخبة)
    if n_sujet > max_sujet:
        raise RuntimeError(f"{meta['id']}: الموضوع {n_sujet} صفحات (الحد {max_sujet})")
    if n_corr > max_corr:
        print(f"  ! {meta['id']}: التصحيح {n_corr} صفحات (أكثر من {max_corr})")

    dest.mkdir(parents=True, exist_ok=True)
    prev_s = render(pdf_s, dest, "sujet")
    prev_c = render(pdf_c, dest, "corrige") if pdf_c else []
    shutil.copy2(pdf_s, dest / "sujet.pdf")
    if pdf_c:
        shutil.copy2(pdf_c, dest / "corrige.pdf")
    elif (dest / "corrige.pdf").exists():
        (dest / "corrige.pdf").unlink()
    shutil.copy2(work / info["main"], dest / "sujet.tex")          # تبويب «الكود» في المعاينة

    date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    author = meta.get("author") or {}
    zpath = dest / f"{meta['id']}.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for p in sources:
            if p.name not in ("meta.json", "bayan.json"):
                z.write(p, str(p.relative_to(tdir)).replace("\\", "/"))
        main_dir = str(Path(info["main"]).parent).replace("\\", "/").strip(".")
        z.write(pdf_s, (main_dir + "/" if main_dir else "") + Path(info["main"]).stem + ".pdf")
        if pdf_c:
            z.write(pdf_c, (main_dir + "/" if main_dir else "") + "corrige.pdf")
        z.writestr("README.txt", ob.README_OPEN.format(
            title=meta["title"], cls=info["cls"], main=info["main"], main_name=Path(info["main"]).name,
            corr=info["corrige"] if info["corrigeMode"] == "file" else
            ("مفتاح داخل الملف الرئيسي: " + info["corrige"] if pdf_c else "لا يوجد"),
            engine=info["engine"], engine_name=ob.ENGINE_NAMES[info["engine"]], tl=tl, date=date, id=meta["id"],
            author_line=("المؤلف: " + " — ".join(x for x in (author.get("name"), author.get("school"),
                                                           author.get("wilaya")) if x) + "\n") if author else ""))

    public_author = {k: v for k, v in author.items() if k not in PRIVATE_META} if author else None
    entry = {
        **{k: v for k, v in meta.items() if k not in PRIVATE_META and k != "author"},
        "open": True, "engine": info["engine"], "cls": info["cls"], "main": info["main"],
        "hasCorrige": bool(pdf_c),
        "pages": {"sujet": n_sujet, "corrige": n_corr},
        "stats": {"exercises": n_exo, "questions": n_q} if n_exo else None,
        "previews": {"sujet": prev_s, "corrige": prev_c},
        "zip": f"t/{meta['id']}/{zpath.name}",
        "zipSize": zpath.stat().st_size,
        "verified": {"texlive": tl, "date": date},
    }
    if public_author:
        entry["author"] = public_author
    cache[meta["id"]] = {"hash": digest, "entry": entry}
    print(f"  + {meta['id']}: [{info['cls']} · {info['engine']}] موضوع {n_sujet}ص، تصحيح {n_corr}ص")
    return entry


HEADER_CMDS = re.compile(r"^\\(etablissement|enseignant|anneescolaire|niveau|duree|titre|axe|theme|session|"
                         r"sujetunique)\b.*$", re.M)


def export_exercises(catalog: list[dict]) -> None:
    """يصدّر كل تمرين (نصه وحلّه) إلى data/exercises.json لمُركِّب المواضيع في المنصة.

    لكل وثيقة نحفظ أيضاً أوامرها الخاصة (المعرّفة قبل \\begin{document}) حتى يعمل التمرين
    إذا نُقل إلى موضوع جديد.
    """
    docs, exos = {}, []
    by_id = {e["id"]: e for e in catalog}
    for tid, e in by_id.items():
        bank = TEMPLATES / tid / "bank.tex"      # وثيقة حرّة التصميم لا تدخل البنك إلا عبر bank.tex
        if (e.get("open") and not bank.exists()) or e["lang"] != "ar" or e["type"] in ("بحث", "كتيّب", "ملخص درس"):
            continue
        tex = (bank if e.get("open") else TEMPLATES / tid / "sujet.tex").read_text(encoding="utf-8")
        head = tex[:tex.index("\\begin{document}")]
        cls_line = re.search(r"^\\documentclass.*$", head, re.M)                  # السطر الفعلي لا تعليق يذكره
        head = head[cls_line.end():]
        macros = "\n".join(l for l in HEADER_CMDS.sub("", head).splitlines()
                           if l.strip() and not l.lstrip().startswith("%")).strip()
        docs[tid] = {"title": e["title"], "level": e["level"], "stream": e.get("stream", ""),
                     "term": e["term"], "type": e["type"], "macros": macros,
                     "difficulty": e.get("difficulty", 2), "design": e.get("design", "classique"),
                     "book": tid.startswith(("1as-kitab", "3as-kitab", "3as-bank", "3as-namadhij", "4am-kitab")),
                     "thumb": f"t/{tid}/{e['previews']['sujet'][0]}"}
        for i, m in enumerate(re.finditer(r"\\begin\{exercice\}(\[[^\]]*\])?(\[[^\]]*\])?(.*?)\\end\{exercice\}",
                                          tex, re.S), 1):
            pts = (m.group(1) or "[]")[1:-1].strip()
            title = (m.group(2) or "[]")[1:-1].strip()
            body = m.group(3).strip("\n")
            if "\\includegraphics" in body:      # يحتاج صورة من مجلد الوثيقة: لا يُنقل إلى موضوع مُركَّب
                continue
            n_q = len(re.findall(r"\\item\b", re.sub(r"\\begin\{solution\}.*?\\end\{solution\}", "", body, flags=re.S)))
            # نوع التمرين (للتصفية في المُركِّب): اختيار من متعدد، صحيح/خطأ، أو تمرين كلاسيكي
            head300 = title + body[:300]
            kind = ("qcm" if re.search(r"اختيار من متعدد|QCM", head300) else
                    "vf" if re.search(r"صحيح أم خطأ|بصحيح أو خطأ|«صحيح» أو «خطأ»|Vrai ou faux", head300) else "")
            exos.append({"id": f"{tid}#{i}", "doc": tid, "n": i, "points": pts, "title": title,
                         "fig": bool(re.search(r"tikzpicture|tkzTab|begin\{axis\}", body)), "kind": kind,
                         "questions": n_q, "hasSolution": "\\begin{solution}" in body or "\\begin{hall}" in body,
                         "chapters": e.get("chapters", [])[:4], "tex": body})
    out = {"generated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "docs": docs, "exercises": exos}
    (SITE / "data").mkdir(parents=True, exist_ok=True)
    (SITE / "data" / "exercises.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    shutil.copy2(LATEX / "bayan-exam.cls", SITE / "bayan-exam.cls")   # يستعمله المُركِّب في ملف ZIP و Overleaf
    print(f"  + بنك المُركِّب: {len(exos)} تمريناً من {len(docs)} وثيقة")



def reapply_platform_steps(stage: str) -> None:
    """يعيد تطبيق ما يضيفه مسار الإثراء (Antigravity) مباشرة في ملفات المنصة المولَّدة.

    exercises.json و catalog.json يُكتبان من جديد في كل بناء، فتضيع تمارين الإثراء وحلول
    المعالجة. سكربتاهما يقبلان إعادة التشغيل (يتخطيان الموجود)، فنشغّلهما بعد كل كتابة:
      tools/remediation/remediate.py     — حلول كتب 1AS/3AS، النقاط الناقصة، التمارين المنقّحة
      tools/enrichment/enrich_runner.py  — تمارين البنك الإضافية + تحديث الشعب في الفهرس
      tools/enrichment/taxonomy.py       — توحيد المحاور على منهاج كل مستوى (آخراً، بعد كل إضافة)
    stage: "exercises" (بعد export_exercises، قبل صور المعاينة) أو "catalog" (بعد كتابة الفهرس).
    """
    platform = SITE.parent
    steps = [("tools.remediation.remediate", "tools/remediation/remediate.py"),
             ("tools.enrichment.enrich_runner", "tools/enrichment/enrich_runner.py"),
             ("tools.enrichment.taxonomy", "tools/enrichment/taxonomy.py")]
    if stage == "catalog":
        steps = steps[1:]            # المعالجة لا تمس الفهرس
    for mod, path in steps:
        if not (platform / path).exists():
            continue
        r = subprocess.run([sys.executable, "-m", mod], cwd=platform, capture_output=True,
                           text=True, encoding="utf-8", errors="replace")
        tail = (r.stdout or r.stderr).strip().splitlines()[-1:] or [""]
        print(f"  + {path} ({stage}): {'تم' if r.returncode == 0 else 'فشل'} — {tail[0][:100]}")
        if r.returncode != 0:
            raise RuntimeError(path + ": " + r.stderr[-1500:])


def build_starter(tl: str) -> None:
    """قالب فارغ + الصنف + الخطوط: ليكتب الأستاذ موضوعه الخاص."""
    src = ROOT / "starter"
    work = WORK / "_starter"
    if work.exists():
        shutil.rmtree(work, ignore_errors=True)
    shutil.copytree(src, work, dirs_exist_ok=True)
    for name in ("sujet", "corrige"):
        ok, err = compile_tex(work, name)
        if not ok:
            raise RuntimeError(f"starter/{name}.tex:\n{err}")
    date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    with zipfile.ZipFile(OUT / "bayan-exam-starter.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(src.iterdir()):
            z.write(p, p.name)
        z.write(LATEX / "bayan-exam.cls", "bayan-exam.cls")
        for font in sorted(FONTS.glob("*")):
            z.write(font, font.name)
        z.write(work / "sujet.pdf", "sujet.pdf")
        z.writestr("README.txt", README.format(title="قالب فارغ", tl=tl, date=date, id="starter"))
    print("  + bayan-exam-starter.zip")


def main() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("only", nargs="*")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("-j", "--jobs", type=int, default=max(2, (os.cpu_count() or 2) // 2))
    args = ap.parse_args()

    WORK.mkdir(exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    cache = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}
    tl = texlive_version()
    dirs = sorted(d for d in TEMPLATES.iterdir() if (d / "meta.json").exists())
    if args.only:
        dirs = [d for d in dirs if d.name in args.only]
    print(f"TeX Live {tl} — {len(dirs)} قالب")

    entries, errors = [], []

    def job(d: Path):
        try:
            return build_one(d, tl, cache, args.force)
        except Exception as exc:  # noqa: BLE001
            errors.append(str(exc))
            return None

    with ThreadPoolExecutor(args.jobs) as pool:
        entries = [e for e in pool.map(job, dirs) if e]

    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
    try:
        build_starter(tl)
    except Exception as exc:  # noqa: BLE001
        errors.append(f"starter: {exc}")

    # الفهرس يضم كل القوالب المبنية (حتى عند بناء قالب واحد)
    all_entries = {e["id"]: e for e in (c["entry"] for c in cache.values())}
    existing = {d.name for d in TEMPLATES.iterdir() if (d / "meta.json").exists()}
    catalog = sorted((e for k, e in all_entries.items() if k in existing),
                     key=lambda e: (e["level"], e["term"], e["id"]))
    export_exercises(catalog)
    reapply_platform_steps("exercises")   # تمارين الإثراء وحلول المعالجة تعود قبل توليد صورها
    import exo_previews  # صور معاينة كل تمرين (مخزّنة: لا يُصيَّر إلا الجديد)
    exo_previews.run()
    # حذف مخرجات قوالب أُزيلت
    for stale in OUT.iterdir():
        if stale.is_dir() and stale.name not in existing:
            shutil.rmtree(stale)
    (SITE / "data").mkdir(exist_ok=True)
    (SITE / "data" / "catalog.json").write_text(
        json.dumps({"generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                    "texlive": tl, "templates": catalog}, ensure_ascii=False, indent=1),
        encoding="utf-8")
    reapply_platform_steps("catalog")

    if errors:
        print("\nأخطاء:")
        for e in errors:
            print(" ✗", e)
        sys.exit(1)
    print(f"تم: {len(catalog)} قالب في الفهرس")


if __name__ == "__main__":
    main()
