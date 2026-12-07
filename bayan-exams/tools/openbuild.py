"""المحرّك المفتوح: استقبال وثيقة LaTeX مكتوبة بأي صنف وأي محرّك، وتصريفها بطريقة منتظمة.

المبدأ: لا نفرض على الأستاذ المتطوّع صنفاً ولا حزماً ولا بنية. نطلب فقط ما يكفي لتصريف عمله
وعرضه بانتظام في المكتبة. كل ما يمكن استنتاجه يُستنتج آلياً، وما يكتبه الأستاذ في meta.json
(أو bayan.json الذي يولّده «مُجهِّز المساهمة» في المنصة) يتقدّم دائماً على الاستنتاج.

ما يُستنتج من الملفات:
  main      الملف الرئيسي: الملف الذي فيه \\documentclass و \\begin{document}
            (أولوية الأسماء: sujet، main، exam، examen، devoir، ثم الأكبر حجماً)
  corrige   ملف التصحيح إن وُجد (اسم فيه corrig، correction، solution، sol، hall، tashih، حل)
            أو «مفتاح» يُظهر الحلول في الملف نفسه (corrigeToggle)، مثل:
              bayan-exam → \\PassOptionsToClass{solution}{bayan-exam}
              exam       → \\PassOptionsToClass{answers}{exam}
            أو لا تصحيح (مقبول: يُعرض الموضوع وحده)
  engine    من التعليق السحري «% !TEX program = xelatex» ، وإلا من الحزم:
            fontspec / polyglossia / bidi / arabxetex / xepersian → xelatex
            luacode / luabidi / \\directlua / babel مع fontspec في LuaTeX → lualatex
            وإلا pdflatex (مثل arabtex أو inputenc مع arabi)
  cls       الصنف المستعمل (للعرض فقط: «صنف حر: exam»)

ما نتحقق منه في كل وثيقة مهما كان صنفها:
  - التصريف دون أخطاء، مع تمريرات إضافية عند الحاجة (المراجع والفهارس) و bibtex/biber آلياً
  - shell-escape معطَّل دائماً (لا ينفّذ ملف مساهَم به أي أمر على الخادم)
  - لا حروف ناقصة في الخط (XeLaTeX/LuaLaTeX)
  - عدد الصفحات ضمن حدود النوع، وكثافة المحتوى إن أمكن التعرّف على التمارين
    (وإلا فلا بد من مراجعة بشرية: "reviewed": true في meta.json)
"""
from __future__ import annotations

import re
import shutil
import subprocess
from pathlib import Path

ENGINES = ("pdflatex", "xelatex", "lualatex")
TEX_EXT = {".tex", ".ltx"}
MAIN_PRIORITY = ("sujet", "main", "exam", "examen", "devoir", "test", "serie", "document")
CORR_RX = re.compile(r"(corrig|correction|solution|\bsol\b|_sol|-sol|hall|tashih|reponse|حل|تصحيح)", re.I)
# مفاتيح إظهار الحلول المعروفة لأصناف شائعة (تُضاف قبل \input للملف الرئيسي)
KNOWN_TOGGLES = {
    "bayan-exam": r"\PassOptionsToClass{solution}{bayan-exam}",
    "exam": r"\PassOptionsToClass{answers}{exam}",
}


def strip_comments(tex: str) -> str:
    return re.sub(r"(?<!\\)%.*", "", tex)


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8", errors="replace")


def tex_files(root: Path) -> list[Path]:
    return sorted(p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in TEX_EXT
                  and not p.name.startswith("_"))


def is_document(p: Path) -> bool:
    s = strip_comments(read(p))
    return bool(re.search(r"\\documentclass", s)) and "\\begin{document}" in s


def doc_class(tex: str) -> str:
    m = re.search(r"\\documentclass\s*(\[[^\]]*\])?\s*\{([^}]+)\}", strip_comments(tex))
    return m.group(2).strip() if m else "?"


def find_main(root: Path, meta: dict) -> Path:
    if meta.get("main"):
        p = root / meta["main"]
        if not p.exists():
            raise FileNotFoundError(f"الملف الرئيسي «{meta['main']}» غير موجود")
        return p
    docs = [p for p in tex_files(root) if is_document(p)]
    plain = [p for p in docs if not CORR_RX.search(p.stem)] or docs
    if not plain:
        raise FileNotFoundError("لا يوجد ملف .tex فيه \\documentclass و \\begin{document}")
    for name in MAIN_PRIORITY:
        for p in plain:
            if p.stem.lower() == name:
                return p
    return max(plain, key=lambda p: p.stat().st_size)


def find_corrige(root: Path, meta: dict, main: Path) -> tuple[str, str | None]:
    """يعيد (النمط، القيمة): ("file", مسار) أو ("toggle", سطر TeX) أو ("none", None)."""
    if meta.get("corrige"):
        return "file", meta["corrige"]
    if meta.get("corrigeToggle"):
        return "toggle", meta["corrigeToggle"]
    # وثيقة تصحيح مستقلة، أو غلاف قصير يستدعي الملف الرئيسي (\input{sujet}) بعد تفعيل الحلول
    wraps = re.compile(r"\\(input|include)\s*\{\s*%s(\.tex)?\s*\}" % re.escape(main.stem))
    for p in tex_files(root):
        if p != main and CORR_RX.search(p.stem) and (is_document(p) or wraps.search(strip_comments(read(p)))):
            return "file", str(p.relative_to(root)).replace("\\", "/")
    cls = doc_class(read(main))
    if cls in KNOWN_TOGGLES and re.search(r"\\begin\{solution|\\begin\{solutionorbox|\\begin\{hall", read(main)):
        return "toggle", KNOWN_TOGGLES[cls]
    return "none", None


def detect_engine(texts: list[str]) -> str:
    joined = "\n".join(texts)
    m = re.search(r"%\s*!\s*TEX\s+(?:TS-)?program\s*=\s*(\w+)", joined, re.I)
    if m and m.group(1).lower() in ENGINES:
        return m.group(1).lower()
    code = strip_comments(joined)
    if re.search(r"\\(usepackage|RequirePackage)(\[[^\]]*\])?\{[^}]*\b(luacode|luabidi|luatexja|lua-ul)\b", code) \
            or "\\directlua" in code:
        return "lualatex"
    if re.search(r"\\(usepackage|RequirePackage)(\[[^\]]*\])?\{[^}]*\b(fontspec|polyglossia|bidi|arabxetex|xepersian|"
                 r"xunicode|unicode-math)\b", code) or re.search(r"\\documentclass(\[[^\]]*\])?\{bayan-exam\}", code):
        return "xelatex"
    return "pdflatex"


def analyze(root: Path, meta: dict) -> dict:
    main = find_main(root, meta)
    mode, corr = find_corrige(root, meta, main)
    texts = [read(p) for p in tex_files(root)] + [read(p) for p in root.rglob("*.cls")] \
        + [read(p) for p in root.rglob("*.sty")]
    engine = meta.get("engine") or detect_engine(texts)
    if engine not in ENGINES:
        raise ValueError(f"محرّك غير معروف: {engine}")
    return {"main": str(main.relative_to(root)).replace("\\", "/"), "corrigeMode": mode, "corrige": corr,
            "engine": engine, "cls": doc_class(read(main))}


# ------------------------------------------------------------------ كثافة المحتوى (لأي صنف)
SOL_ENVS = r"(solution|solutions|solutionorbox|solutionordottedlines|correction|corrige|corrigé|hall|reponse|proof)"
EXO_PATTERNS = [
    r"\\begin\{(exercice|exercise|exo|ex|exercice\*|exercise\*|tamrin|probleme|problem)\}",
    r"\\(exo|Exo|exercice|Exercice|exercise|Exercise|EXO)\b(?![a-zA-Z])",
    r"\\(sub)?section\*?\{[^}]*(Exercice|Exercise|Probl[eè]me|التمرين|تمرين|المسألة)",
]


def generic_stats(tex: str) -> tuple[int, int]:
    """يعدّ التمارين والأسئلة في نص لا يستعمل بالضرورة صنف المكتبة.

    التمارين: بيئات وأوامر شائعة (exercice، exercise، exo…)، أو عناوين أقسام «Exercice/التمرين»،
    أو \\question في الصنف exam (والأسئلة الفرعية \\part). الأسئلة: \\item و \\part و \\subpart.
    """
    body = tex[tex.find("\\begin{document}"):] if "\\begin{document}" in tex else tex
    body = strip_comments(body)
    body = re.sub(r"\\begin\{%s\}.*?\\end\{%s\}" % (SOL_ENVS, r"\1"), "", body, flags=re.S)
    if re.search(r"\\(titled)?question\b", body):
        n_exo = len(re.findall(r"\\(titled)?question\b", body))
        n_q = len(re.findall(r"\\(sub)?part\b|\\item\b", body))
        return n_exo, max(n_q, n_exo)
    n_exo = max(len(re.findall(p, body)) for p in EXO_PATTERNS)
    return n_exo, len(re.findall(r"\\item\b", body))


# ------------------------------------------------------------------ التصريف
def _run(cmd: list[str], cwd: Path, env: dict) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True,
                          encoding="utf-8", errors="replace", timeout=300)


def compile_any(workdir: Path, rel: str, engine: str, env: dict) -> tuple[bool, str, Path | None]:
    """يصرّف ملفاً بالمحرّك المطلوب حتى تستقر المراجع (3 تمريرات على الأكثر)."""
    src = workdir / rel
    cwd, name = src.parent, src.stem
    exe = shutil.which(engine)
    if not exe:
        return False, f"المحرّك {engine} غير مثبّت", None
    base = [exe, "-interaction=nonstopmode", "-halt-on-error", "-file-line-error", "-no-shell-escape", src.name]
    log_path = cwd / f"{name}.log"
    for i in range(3):
        r = _run(base, cwd, env)
        log = read(log_path) if log_path.exists() else r.stdout
        if r.returncode != 0:
            errs = [l for l in log.splitlines() if l.startswith("!") or re.match(r"^\S+:\d+: ", l)]
            k = log.find("\n!")
            return False, "\n".join(errs[:4]) + ("\n" + log[k:k + 400] if k >= 0 else ""), None
        if i == 0:                       # المراجع: bibtex أو biber مرة واحدة بعد التمريرة الأولى
            aux = cwd / f"{name}.aux"
            if (cwd / f"{name}.bcf").exists() and shutil.which("biber"):
                _run([shutil.which("biber"), name], cwd, env)
            elif aux.exists() and "\\bibdata" in read(aux) and shutil.which("bibtex"):
                _run([shutil.which("bibtex"), name], cwd, env)
            continue
        if not re.search(r"Rerun to get|Label\(s\) may have changed|rerunfilecheck|Please rerun", log):
            break
    if engine != "pdflatex":
        missing = sorted(set(re.findall(r"Missing character: There is no (.+?) in font", log)))
        if missing:
            return False, "حروف لا يدعمها الخط (تختفي من PDF): " + "، ".join(missing[:12]), None
    pdf = cwd / f"{name}.pdf"
    return pdf.exists(), "" if pdf.exists() else "لم يُنتَج ملف PDF", pdf if pdf.exists() else None


def make_toggle_file(workdir: Path, main_rel: str, toggle: str) -> str:
    """ملف تصحيح يُفعّل مفتاح الحلول ثم يستدعي الملف الرئيسي كما هو."""
    main = workdir / main_rel
    f = main.parent / "_corrige.tex"
    f.write_text(f"% يولّده المحرّك المفتوح: يُظهر الحلول ثم يستدعي {main.name}\n{toggle}\n\\input{{{main.stem}}}\n",
                 encoding="utf-8")
    return str(f.relative_to(workdir)).replace("\\", "/")


README_OPEN = """مكتبة البيان للمواضيع — {title}
================================================
{author_line}
هذه الوثيقة مكتوبة بصنف حرّ ({cls}) ونُشرت كما كتبها صاحبها، بعد التحقق من تصريفها.

  الملف الرئيسي : {main}
  التصحيح       : {corr}
  المحرّك        : {engine_name}

التصريف:
  - TeXstudio / TeXworks: اختر {engine_name} ثم صرّف {main}
  - سطر الأوامر: {engine} {main_name}   (مرتين لترقيم الصفحات والمراجع)
  - Overleaf: Menu > Compiler > {engine_name} ، و Main document > {main}

تم التحقق من التصريف: TeX Live {tl} — {date}
المعرّف: {id}
"""
ENGINE_NAMES = {"pdflatex": "pdfLaTeX", "xelatex": "XeLaTeX", "lualatex": "LuaLaTeX"}
