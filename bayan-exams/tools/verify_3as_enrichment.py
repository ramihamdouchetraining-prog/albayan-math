#!/usr/bin/env python3
"""Comprehensive deduplication, design-system, and quality verifier for 3AS SE enrichment templates.

Usage:
    python bayan-exams/tools/verify_3as_enrichment.py [targets ...] [options]

Exit codes:
    0 = PASS
    1 = FAIL (verification errors, or warnings with --strict)
    2 = CLI / target-count error
"""
from __future__ import annotations

import argparse
import fnmatch
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
DEFAULT_TEMPLATES_ROOT = ROOT / "bayan-exams" / "templates"
DEFAULT_ENRICH_DIR = ROOT / "Rami_Hamdouche_1AS_Term1" / "bayan-platform"
DEFAULT_NORMEXO_JS = DEFAULT_ENRICH_DIR / "js" / "normexo.js"
CHECK_PTS_PY = ROOT / "bayan-exams" / "tools" / "check_pts.py"

ENRICH_ID_RE = re.compile(r"^3as-(t[123]-se|bac-tajribi-se)-\d{2}$")
VALID_DESIGNS = {"classique", "couleur", "cadre", "colonnes", "bac", "moderne"}
VALID_TYPES = {"فرض", "اختبار", "امتحان تجريبي"}
REQUIRED_META = ["id", "title", "level", "type", "term", "duration", "chapters", "lang"]

SE_CHAPTERS = {
    "النهايات والاستمرارية",
    "الاشتقاقية ودراسة الدوال",
    "الدالة الأسية",
    "الدالة اللوغاريتمية",
    "المتتاليات العددية",
    "الدوال الأصلية والحساب التكاملي",
    "المعادلات التفاضلية",
    "الأعداد المركبة والتحويلات النقطية",
    "الهندسة في الفضاء",
    "الاحتمالات",
}
FORBIDDEN_CHAPTERS = {
    "الحساب: القسمة في ℤ والموافقات",
    "الإحصاء والتعديل",
}
TITLE_TRAP_PATTERNS = [
    (re.compile(r"Z"), "uppercase 'Z' triggers الحساب in taxonomy.py"),
    (re.compile(r"القسمة|موافق|بواقي|ديوفانتية|غوص|تعداد|تشفير"), "Arithmetic keyword triggers الحساب in taxonomy.py"),
    (re.compile(r"إحصاء|تعديل|انحدار"), "Statistics keyword triggers الإحصاء والتعديل in taxonomy.py"),
]

HEADER_CMDS_RE = re.compile(
    r"^\\(etablissement|enseignant|anneescolaire|niveau|duree|titre|axe|theme|session|sujetunique)\b.*$",
    re.M,
)
DOC_CLS_RE = re.compile(r"^\\documentclass\[([^\]]+)\]\{bayan-exam\}\s*$", re.M)
THEME_RE = re.compile(r"^\\theme(?:\[([0-9A-Fa-f]{6})\])?\{([0-9A-Fa-f]{6})\}\s*$", re.M)
DESIGN_PAIR_RE = re.compile(r"^pair-(0[1-9]|[1-3][0-9]|40)$")

EX_RE = re.compile(r"\\begin\{exercice\}(\[[^\]]*\])?(\[[^\]]*\])?(.*?)\\end\{exercice\}", re.S)
SOL_RE = re.compile(r"\\begin\{solution\}(.*?)\\end\{solution\}", re.S)
HALL_RE = re.compile(r"\\begin\{hall\}(.*?)\\end\{hall\}", re.S)
PTS_RE = re.compile(r"\\(?:pts|nuqta)\{([\d.,]+)\}")

ZONE2_HOOK_PATTERNS = [
    ("shipout", re.compile(r"\\AddToHook\{shipout/background\}")),
    ("entete", re.compile(r"\\def\\bx@entete@")),
    ("tcbset_exo", re.compile(r"\\tcbset\{bx@exo")),
    ("modtitle", re.compile(r"\\def\\bx@modtitle")),
    ("exotitle", re.compile(r"\\def\\bx@exotitle")),
    ("renew_exo", re.compile(r"\\RenewDocumentEnvironment\{exercice\}")),
    ("fancy", re.compile(r"\\fancy(head|foot)\[")),
    ("geometry", re.compile(r"\\newgeometry\{")),
    ("sujetbac", re.compile(r"\\renewcommand\\sujetbac")),
]

DEFINING_FORMULA_RES = [
    re.compile(r"(?:[fghkpq]|P|Q|R|H|G|F)(?:_\{?[^}=]+\}?)?\([a-zA-Z]\)\s*=\s*([^,;،\n]+)"),
    re.compile(r"[uvw]_\{?n\+1\}?\s*=\s*([^,;،\n]+)"),
    re.compile(r"z_[A-Z]\s*=\s*([^,;،\n]+)"),
    re.compile(r"z\^[234][^,;،\n=]*=\s*0"),
    re.compile(r"y''?\s*[+\-=][^,;،\n]+"),
]
MATH_CHUNK_RE = re.compile(
    r"\$\$(.*?)\$\$|\\\[(.*?)\\\]|\\\((.*?)\\\)|\$([^$]+)\$",
    re.S,
)
GENERIC_FORMULAS = {"u_{n+1}=f(u_n)", "u_{n+1}=g(u_n)", "v_{n+1}=f(v_n)", "u_n+1=f(u_n)", "f(u_n)", "g(u_n)", "f(v_n)"}


def strip_comments(tex: str) -> str:
    return re.sub(r"(?<!\\)%.*", "", tex)


def strip_solutions(tex: str) -> str:
    s = SOL_RE.sub("", tex)
    s = HALL_RE.sub("", s)
    return s


def norm_text(s: str) -> str:
    s = strip_comments(s)
    s = strip_solutions(s)
    s = s.replace(r"\dfrac", r"\frac").replace(r"\tfrac", r"\frac")
    s = s.replace(r"\e", "e").replace(r"\mathrm{e}", "e")
    s = s.replace(r"\im", "i").replace(r"\ii", "i").replace(r"\mathrm{i}", "i")
    s = s.replace(r"\leqslant", r"\le").replace(r"\geqslant", r"\ge")
    s = s.replace("{,}", ",")
    for tok in (r"\displaystyle", r"\limits", r"\left", r"\right", r"\,", r"\;", r"\!", r"\quad", r"\qquad", r"\par", r"\noindent"):
        s = s.replace(tok, "")
    s = re.sub(r"[\u064B-\u0652\u0640]", "", s)
    s = re.sub(r"[أإآ]", "ا", s).replace("ة", "ه").replace("ى", "ي")
    s = re.sub(r"[\s\$.,،:؛;؟?!«»\"'()\[\]{}\-–—]+", "", s)
    return s.lower()


def strip_tikzpicture(s: str) -> str:
    return re.sub(r"\\begin\{tikzpicture\}.*?\\end\{tikzpicture\}", "", s, flags=re.S)


def norm_formula(s: str) -> str:
    s = s.replace(r"\dfrac", r"\frac").replace(r"\tfrac", r"\frac")
    s = s.replace(r"\e", "e").replace(r"\mathrm{e}", "e")
    s = s.replace(r"\im", "i").replace(r"\ii", "i").replace(r"\mathrm{i}", "i")
    s = s.replace(r"\leqslant", r"\le").replace(r"\geqslant", r"\ge")
    s = s.replace("{,}", ",")
    for tok in (r"\displaystyle", r"\limits", r"\left", r"\right", r"\,", r"\;", r"\!"):
        s = s.replace(tok, "")
    return re.sub(r"\s+", "", s).lower().rstrip(".,;:")


def extract_formulas(stmt: str, min_len: int, rhs_min_len: int | None = None) -> set[str]:
    clean = strip_tikzpicture(strip_comments(strip_solutions(stmt)))
    math_chunks = [
        next(g for g in m.groups() if g is not None)
        for m in MATH_CHUNK_RE.finditer(clean)
    ]
    rhs_floor = min(min_len, 8) if rhs_min_len is None else rhs_min_len
    found: set[str] = set()
    for chunk in math_chunks:
        for f_re in DEFINING_FORMULA_RES:
            for m in f_re.finditer(chunk):
                nf = norm_formula(m.group(0))
                if nf not in GENERIC_FORMULAS and len(nf) >= min_len:
                    found.add(nf)
                if m.lastindex:
                    rhs = norm_formula(m.group(1))
                    if rhs not in GENERIC_FORMULAS and len(rhs) >= rhs_floor:
                        found.add(f"RHS:{rhs}")
    return found


def ngrams(s: str, n: int) -> set[str]:
    if len(s) < n:
        return {s} if s else set()
    return {s[i : i + n] for i in range(len(s) - n + 1)}


def jaccard(a: set[str], b: set[str]) -> float:
    if not a or not b:
        return 0.0
    inter = len(a & b)
    if inter == 0:
        return 0.0
    return inter / (len(a) + len(b) - inter)


def extract_exercises(tex: str) -> list[dict]:
    clean = strip_comments(tex)
    out = []
    for idx, m in enumerate(EX_RE.finditer(clean), 1):
        pts = (m.group(1) or "[]")[1:-1].strip()
        title = (m.group(2) or "[]")[1:-1].strip()
        body = m.group(3).strip("\n")
        stmt = strip_solutions(body)
        sol = "".join(SOL_RE.findall(body))
        out.append({"n": idx, "pts": pts, "title": title, "body": body, "stmt": stmt, "sol": sol})
    return out


def load_enrich_py_exercises(enrich_root: Path) -> list[dict]:
    if not (enrich_root / "tools" / "enrichment" / "enrich_3as.py").exists():
        return []
    sys.path.insert(0, str(enrich_root))
    try:
        from tools.enrichment.enrich_3as import EXERCISES_3AS  # type: ignore
    except Exception:
        return []
    out = []
    for ex in EXERCISES_3AS:
        body = ex.get("tex", "")
        stmt = strip_solutions(strip_comments(body))
        out.append({
            "id": f"enrich_3as:{ex.get('doc', '?')}#{ex.get('n', '?')}",
            "doc": f"enrich_3as:{ex.get('doc', '?')}",
            "stmt": stmt,
        })
    return out


def resolve_targets(templates_root: Path, patterns: list[str], all_3as: bool) -> list[str]:
    dirs = sorted(p.name for p in templates_root.iterdir() if p.is_dir() and (p / "sujet.tex").exists())
    if all_3as:
        return [d for d in dirs if d.startswith("3as")]
    if not patterns:
        return [d for d in dirs if ENRICH_ID_RE.match(d)]
    matched: list[str] = []
    for d in dirs:
        if any(fnmatch.fnmatchcase(d, pat) for pat in patterns):
            matched.append(d)
    return matched


def check_balanced_braces_and_envs(tex: str) -> tuple[bool, str]:
    clean = strip_comments(tex)
    depth = 0
    i = 0
    n = len(clean)
    while i < n:
        c = clean[i]
        if c == "\\":
            i += 2
            continue
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth < 0:
                return False, "unmatched closing brace '}'"
        i += 1
    if depth != 0:
        return False, f"unclosed braces (depth={depth})"

    stack: list[str] = []
    for m in re.finditer(r"\\(begin|end)\{([^}]+)\}", clean):
        kind, env = m.group(1), m.group(2)
        if kind == "begin":
            stack.append(env)
        else:
            if not stack or stack[-1] != env:
                return False, f"mismatched environment \\end{{{env}}}"
            stack.pop()
    if stack:
        return False, f"unclosed environment(s): {stack}"
    return True, ""


def extract_non_tikz_math(s: str) -> list[str]:
    clean = strip_tikzpicture(strip_comments(s))
    return [
        next(g for g in m.groups() if g is not None)
        for m in MATH_CHUNK_RE.finditer(clean)
    ]


BATCH_SPECS: dict[str, tuple[str, int, tuple[int, int] | None]] = {
    "t1": ("3as-t1-se-*", 20, (1, 10)),
    "t2": ("3as-t2-se-*", 20, (11, 20)),
    "t3": ("3as-t3-se-*", 20, (21, 30)),
    "bac": ("3as-bac-tajribi-se-*", 20, (31, 40)),
    "all": ("3as-*", 80, (1, 40)),
}


def expected_pair_range(tid: str) -> tuple[int, int] | None:
    if tid.startswith("3as-t1-se-"):
        return (1, 10)
    if tid.startswith("3as-t2-se-"):
        return (11, 20)
    if tid.startswith("3as-t3-se-"):
        return (21, 30)
    if tid.startswith("3as-bac-tajribi-se-"):
        return (31, 40)
    return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify 3AS SE enrichment templates")
    parser.add_argument("targets", nargs="*", help="Template IDs or fnmatch globs (default: 80 enrichment IDs)")
    parser.add_argument("--targets", nargs="+", dest="targets_opt", default=[], help="Optional template IDs or fnmatch globs (merged with positional targets)")
    parser.add_argument("--batch", choices=["t1", "t2", "t3", "bac", "all"], default=None, help="Select enrichment batch (t1|t2|t3|bac|all)")
    parser.add_argument("--templates-root", type=Path, default=DEFAULT_TEMPLATES_ROOT)
    parser.add_argument("--baseline-root", type=Path, default=None, help="Root for baseline corpus (defaults to --templates-root)")
    parser.add_argument("--all-3as", action="store_true", help="Audit all 3as* templates under --templates-root")
    parser.add_argument("--corpus-glob", default="3as*", help="Glob for baseline templates under --baseline-root")
    parser.add_argument("--no-enrich-py", action="store_true", help="Skip indexing enrich_3as.py exercises")
    parser.add_argument("--ngram-n", type=int, default=5)
    parser.add_argument("--jaccard-warn", type=float, default=0.48)
    parser.add_argument("--jaccard-fail", type=float, default=0.60)
    parser.add_argument("--doc-jaccard-fail", type=float, default=0.45)
    parser.add_argument("--formula-min-len", type=int, default=12)
    parser.add_argument("--require-count", type=int, default=None)
    parser.add_argument("--allow-partial-pairs", action="store_true")
    parser.add_argument("--check-pts", action="store_true")
    parser.add_argument("--check-normexo", action="store_true")
    parser.add_argument("--strict", action="store_true")
    parser.add_argument("--json-report", type=Path, default=None)
    args = parser.parse_args()

    templates_root = args.templates_root.resolve()
    baseline_root = (args.baseline_root or args.templates_root).resolve()
    if not templates_root.is_dir():
        print(f"ERROR: templates root not found: {templates_root}", file=sys.stderr)
        return 2

    patterns = [*args.targets, *args.targets_opt]
    effective_require_count = args.require_count
    if args.batch:
        if args.batch != "all" and not patterns:
            patterns = [BATCH_SPECS[args.batch][0]]
        if effective_require_count is None and not args.allow_partial_pairs:
            effective_require_count = BATCH_SPECS[args.batch][1]

    targets = resolve_targets(templates_root, patterns, args.all_3as)
    if effective_require_count is not None and len(targets) != effective_require_count:
        print(f"ERROR: resolved {len(targets)} target(s), expected {effective_require_count}", file=sys.stderr)
        return 2
    if not targets:
        print("ERROR: no matching target templates resolved", file=sys.stderr)
        return 2

    errors: list[dict] = []
    warnings: list[dict] = []
    similarities: list[dict] = []

    def add_err(tid: str, code: str, msg: str) -> None:
        errors.append({"template": tid, "code": code, "message": msg})

    def add_warn(tid: str, code: str, msg: str) -> None:
        warnings.append({"template": tid, "code": code, "message": msg})

    # 1. Index baseline corpus (excluding resolved target IDs when same root or matching name)
    target_set = set(targets)
    baseline_exos: list[dict] = []
    baseline_docs: dict[str, dict] = {}
    if baseline_root.is_dir():
        for p in sorted(baseline_root.iterdir()):
            if not p.is_dir() or not fnmatch.fnmatchcase(p.name, args.corpus_glob):
                continue
            if p.name in target_set:
                continue
            bank = p / "bank.tex"
            sujet = p / "sujet.tex"
            src = bank if bank.exists() else sujet
            if not src.exists():
                continue
            raw = src.read_text(encoding="utf-8", errors="replace")
            exos = extract_exercises(raw)
            doc_concat = ""
            for ex in exos:
                nt = norm_text(ex["stmt"])
                doc_concat += nt
                if len(nt) >= 30:
                    baseline_exos.append({
                        "id": f"{p.name}#{ex['n']}",
                        "doc": p.name,
                        "norm": nt,
                        "sha": hashlib.sha256(nt.encode("utf-8")).hexdigest(),
                        "grams": ngrams(nt, args.ngram_n),
                        "formulas": extract_formulas(ex["stmt"], args.formula_min_len),
                    })
            if len(doc_concat) >= 60:
                baseline_docs[p.name] = {"norm": doc_concat, "grams": ngrams(doc_concat, args.ngram_n)}

    if not args.no_enrich_py:
        for ex in load_enrich_py_exercises(DEFAULT_ENRICH_DIR):
            nt = norm_text(ex["stmt"])
            if len(nt) >= 30:
                baseline_exos.append({
                    "id": ex["id"],
                    "doc": ex["doc"],
                    "norm": nt,
                    "sha": hashlib.sha256(nt.encode("utf-8")).hexdigest(),
                    "grams": ngrams(nt, args.ngram_n),
                    "formulas": extract_formulas(ex["stmt"], args.formula_min_len),
                })

    # 2. Validate each target template (Zone 1, Zone 2, Zone 3, meta.json, corrige.tex) and extract dedup records
    target_exos: list[dict] = []
    target_docs: dict[str, dict] = {}
    pair_records: dict[str, list[dict]] = {}

    for tid in targets:
        tdir = templates_root / tid
        sujet_path = tdir / "sujet.tex"
        corrige_path = tdir / "corrige.tex"
        meta_path = tdir / "meta.json"
        raw_tex = sujet_path.read_text(encoding="utf-8", errors="replace")

        is_enrichment = bool(ENRICH_ID_RE.match(tid)) or not args.all_3as

        # --- corrige.tex ---
        if not corrige_path.exists():
            add_err(tid, "MISSING_CORRIGE", "corrige.tex does not exist")
        else:
            ctex = strip_comments(corrige_path.read_text(encoding="utf-8", errors="replace"))
            if r"\PassOptionsToClass{solution}{bayan-exam}" not in ctex or r"\input{sujet}" not in ctex:
                add_err(tid, "INVALID_CORRIGE", "corrige.tex must contain \\PassOptionsToClass{solution}{bayan-exam} and \\input{sujet}")

        # --- meta.json ---
        meta: dict = {}
        if not meta_path.exists():
            add_err(tid, "MISSING_META", "meta.json does not exist")
        else:
            try:
                meta = json.loads(meta_path.read_text(encoding="utf-8"))
            except Exception as exc:
                add_err(tid, "INVALID_META_JSON", f"failed to parse meta.json: {exc}")

        if meta:
            missing = [k for k in REQUIRED_META if k not in meta]
            if missing:
                add_err(tid, "MISSING_META_FIELDS", f"missing fields: {missing}")
            if meta.get("id") != tid:
                add_err(tid, "META_ID_MISMATCH", f"meta.id={meta.get('id')!r} != dirname {tid!r}")
            if meta.get("level") != "3AS":
                add_err(tid, "META_LEVEL_INVALID", f"meta.level={meta.get('level')!r} != '3AS'")
            if meta.get("lang") != "ar":
                add_err(tid, "META_LANG_INVALID", f"meta.lang={meta.get('lang')!r} != 'ar'")
            if is_enrichment and meta.get("stream") != "علوم تجريبية":
                add_err(tid, "META_STREAM_INVALID", f"meta.stream={meta.get('stream')!r} != 'علوم تجريبية'")
            if is_enrichment and meta.get("type") not in VALID_TYPES:
                add_err(tid, "META_TYPE_INVALID", f"meta.type={meta.get('type')!r} not in {sorted(VALID_TYPES)}")
            if meta.get("term") not in (1, 2, 3):
                add_err(tid, "META_TERM_INVALID", f"meta.term={meta.get('term')!r} not in (1,2,3)")
            if is_enrichment and meta.get("difficulty") not in (1, 2, 3):
                add_err(tid, "META_DIFFICULTY_INVALID", f"meta.difficulty={meta.get('difficulty')!r} not in (1,2,3)")
            if is_enrichment and not str(meta.get("summary", "")).strip():
                add_err(tid, "META_SUMMARY_MISSING", "meta.summary is required and non-empty")

            chaps = meta.get("chapters")
            if not isinstance(chaps, list) or not chaps:
                add_err(tid, "META_CHAPTERS_EMPTY", "meta.chapters must be a non-empty list")
            elif is_enrichment:
                if not (2 <= len(chaps) <= 4):
                    add_err(tid, "META_CHAPTERS_COUNT", f"expected 2-4 chapters, got {len(chaps)}")
                for ch in chaps:
                    if ch in FORBIDDEN_CHAPTERS or ch not in SE_CHAPTERS:
                        add_err(tid, "NON_SE_CHAPTER", f"chapter {ch!r} is not a valid 3AS SE canonical chapter")

        # --- Zone 1: Preamble cleanliness ---
        doc_idx = raw_tex.find(r"\begin{document}")
        cls_preset = None
        theme_val = None
        if doc_idx < 0:
            add_err(tid, "MISSING_BEGIN_DOCUMENT", "\\begin{document} not found")
        else:
            head = raw_tex[:doc_idx]
            cls_matches = list(DOC_CLS_RE.finditer(head))
            if not cls_matches:
                add_err(tid, "INVALID_DOCUMENTCLASS", "Zone 1 must have single-line \\documentclass[<preset>]{bayan-exam} at column 0")
            else:
                cls_preset = cls_matches[0].group(1).strip()
                if cls_preset not in VALID_DESIGNS:
                    add_err(tid, "INVALID_DESIGN_PRESET", f"preset {cls_preset!r} not in {sorted(VALID_DESIGNS)}")
                if meta and meta.get("design") != cls_preset:
                    add_err(tid, "DESIGN_META_MISMATCH", f"meta.design={meta.get('design')!r} != \\documentclass[{cls_preset}]")

                after_cls = head[cls_matches[0].end():]
                leftover = "\n".join(
                    l for l in HEADER_CMDS_RE.sub("", after_cls).splitlines()
                    if l.strip() and not l.lstrip().startswith("%")
                ).strip()
                if leftover:
                    add_err(tid, "PREAMBLE_MACRO_LEAK", f"non-HEADER_CMDS lines before \\begin{{document}}: {leftover[:160]!r}")

            # Validate \theme lines
            theme_lines = [l for l in head.splitlines() if l.lstrip().startswith(r"\theme")]
            if is_enrichment and not theme_lines:
                add_err(tid, "MISSING_THEME", "\\theme[ACCENT]{MAIN} is required in Zone 1")
            for tl in theme_lines:
                tm = THEME_RE.match(tl.strip())
                if not tm:
                    add_err(tid, "INVALID_THEME", f"invalid \\theme syntax: {tl.strip()!r}")
                else:
                    theme_val = (tm.group(1) or "", tm.group(2)).__str__()
                    theme_val = f"{(tm.group(1) or '').upper()}|{tm.group(2).upper()}"

        # --- Zone 2: Paired Visual Design Compliance ---
        if is_enrichment and doc_idx >= 0:
            after_doc = raw_tex[doc_idx + len(r"\begin{document}"):]
            m_ent = re.search(r"\\entete\b", after_doc)
            search_from = m_ent.end() if m_ent else 0
            m_first = re.search(r"\\(begin\{exercice\}|sujetbac\{)", after_doc[search_from:])
            zone2 = after_doc[: search_from + m_first.start()] if m_first else after_doc
            zone2_clean = strip_comments(zone2).strip()

            if r"\entete" not in zone2_clean:
                add_err(tid, "MISSING_ENTETE", "Zone 2 must invoke \\entete")

            hooks_found = [name for name, pat in ZONE2_HOOK_PATTERNS if pat.search(zone2_clean)]
            if len(hooks_found) < 2 and len(zone2_clean) < 150:
                add_err(tid, "TRIVIAL_ZONE2_DESIGN", f"Zone 2 lacks paired visual customization (hooks={hooks_found})")

            if r"\def\bx@entete@" in zone2_clean:
                if r"\bx@fulltitle" not in zone2_clean and r"\ifbx@sol" not in zone2_clean:
                    add_err(tid, "MISSING_SOL_GUARD", "Custom \\bx@entete@... in Zone 2 must honor \\ifbx@sol or use \\bx@fulltitle")

            if cls_preset == "colonnes" and "breakable" in zone2_clean and ("tcolorbox" in zone2_clean or "bx@exo" in zone2_clean):
                add_err(tid, "COLONNES_BREAKABLE_ERROR", "Under [colonnes], Zone 2 must not use breakable tcolorbox")

            if cls_preset in ("couleur", "cadre") and (r"\tcbset{bx@exo" in zone2_clean or "tcolorbox" in zone2_clean):
                m_exo_style = re.search(r"\\tcbset\{bx@exo[^}]*\.\s*style=\{(.*?)\}\}", zone2_clean, re.S)
                if m_exo_style and "breakable" not in m_exo_style.group(1):
                    add_err(tid, "MISSING_BREAKABLE_ERROR", "Custom bx@exo tcolorbox style must include 'breakable'")

            if r"\renewcommand\sujetbac" in zone2_clean and r"\sujetbac{" in zone2_clean:
                add_err(tid, "LITERAL_SUJETBAC_IN_MACRO", "Zone 2 \\renewcommand\\sujetbac must not contain literal '\\sujetbac{'")

            dp = meta.get("design_pair", "") if meta else ""
            if not isinstance(dp, str) or not DESIGN_PAIR_RE.match(dp):
                add_err(tid, "INVALID_DESIGN_PAIR", f"meta.design_pair={dp!r} must match ^pair-(0[1-9]|[1-3][0-9]|40)$")
            else:
                pnum = int(dp.split("-")[1])
                exp_range = expected_pair_range(tid)
                if exp_range and not (exp_range[0] <= pnum <= exp_range[1]):
                    add_err(tid, "DESIGN_PAIR_TERM_MISMATCH", f"{tid} uses {dp}, expected pair-{exp_range[0]:02d}..{exp_range[1]:02d}")
                z2_norm = re.sub(r"\s+", " ", zone2_clean).strip()
                pair_records.setdefault(dp, []).append({
                    "tid": tid,
                    "design": cls_preset or "",
                    "theme": theme_val or "",
                    "zone2_sha": hashlib.sha256(z2_norm.encode("utf-8")).hexdigest(),
                })

        # --- Zone 3: Exercise Bodies & QUALITY_3AS ---
        zone3 = raw_tex[doc_idx:] if doc_idx >= 0 else raw_tex
        zone3_clean = strip_comments(zone3)
        for forb_name, forb_re in (
            ("FORBIDDEN_INCLUDEGRAPHICS", re.compile(r"\\includegraphics\b")),
            ("FORBIDDEN_INPUT", re.compile(r"\\input\b")),
            ("FORBIDDEN_WRITE18", re.compile(r"\\write18\b")),
            ("FORBIDDEN_SOURCE_LINE", re.compile(r"المصدر\s*:")),
        ):
            if forb_re.search(zone3_clean):
                add_err(tid, forb_name, f"Zone 3 contains forbidden pattern {forb_name}")

        exos = extract_exercises(raw_tex)
        if is_enrichment:
            mtype = meta.get("type", "")
            q_min = {"فرض": (2, 8), "اختبار": (4, 18), "امتحان تجريبي": (6, 30)}.get(mtype, (0, 0))
            n_items = sum(len(re.findall(r"\\item\b", ex["stmt"])) for ex in exos)
            if len(exos) < q_min[0] or n_items < q_min[1]:
                add_err(tid, "QUALITY_3AS_FAIL", f"{mtype}: {len(exos)} exos, {n_items} items < min {q_min}")
            if mtype == "امتحان تجريبي":
                n_sb = len(re.findall(r"\\sujetbac\{", zone3_clean))
                if n_sb != 2:
                    add_err(tid, "MOCK_BAC_SUJET_COUNT", f"امتحان تجريبي must have 2 \\sujetbac{{...}}, found {n_sb}")
                if len(exos) != 8:
                    add_warn(tid, "MOCK_BAC_EXO_COUNT", f"expected 8 exercises in Mock Bac, found {len(exos)}")

        doc_concat = ""
        for ex in exos:
            if is_enrichment:
                if not ex["pts"] or not re.match(r"^\d+(?:[.,]\d+)?$", ex["pts"]):
                    add_err(tid, "MISSING_OR_INVALID_EXO_PTS", f"ex#{ex['n']}: invalid [pts]={ex['pts']!r}")
                if len(ex["title"]) > 45:
                    add_err(tid, "TITLE_TOO_LONG", f"ex#{ex['n']}: title length {len(ex['title'])} > 45")
                for trap_re, trap_msg in TITLE_TRAP_PATTERNS:
                    if ex["title"] and trap_re.search(ex["title"]):
                        add_warn(tid, "TITLE_TAXONOMY_TRAP", f"ex#{ex['n']} title {ex['title']!r}: {trap_msg}")
                if not ex["sol"].strip():
                    add_err(tid, "MISSING_SOLUTION", f"ex#{ex['n']}: missing \\begin{{solution}}...\\end{{solution}}")
                elif not PTS_RE.search(ex["sol"]):
                    add_err(tid, "MISSING_SOLUTION_PTS", f"ex#{ex['n']}: solution has no \\pts{{...}} or \\nuqta{{...}}")

                for mc in extract_non_tikz_math(ex["body"]):
                    if re.search(r"\d\.\d", mc):
                        add_warn(tid, "ASCII_DECIMAL_WARN", f"ex#{ex['n']}: decimal dot in non-TikZ math {mc[:50]!r}; prefer '{{,}}'")

            nt = norm_text(ex["stmt"])
            doc_concat += nt
            if len(nt) >= 30:
                target_exos.append({
                    "id": f"{tid}#{ex['n']}",
                    "doc": tid,
                    "norm": nt,
                    "sha": hashlib.sha256(nt.encode("utf-8")).hexdigest(),
                    "grams": ngrams(nt, args.ngram_n),
                    "formulas": extract_formulas(ex["stmt"], args.formula_min_len),
                })

        if len(doc_concat) >= 60:
            target_docs[tid] = {"norm": doc_concat, "grams": ngrams(doc_concat, args.ngram_n)}

        # Optional --check-normexo per exercise
        if args.check_normexo:
            if not DEFAULT_NORMEXO_JS.exists():
                add_err(tid, "MISSING_NORMEXO_JS", f"normexo.js not found at {DEFAULT_NORMEXO_JS}")
            else:
                bodies = [ex["body"] for ex in exos]
                node_script = (
                    f"const n=require({json.dumps(str(DEFAULT_NORMEXO_JS))});"
                    "const inp=JSON.parse(require('fs').readFileSync(0,'utf8'));"
                    "const out=inp.map((b,i)=>{const r=n.normalize(b);return {i:i+1,tex:r.tex,notes:r.notes};});"
                    "process.stdout.write(JSON.stringify(out));"
                )
                nr = subprocess.run(
                    ["node", "-e", node_script],
                    input=json.dumps(bodies, ensure_ascii=False),
                    capture_output=True, text=True, encoding="utf-8",
                )
                if nr.returncode != 0:
                    add_err(tid, "NORMEXO_RUNTIME_ERROR", f"node normexo.js failed: {nr.stderr.strip()}")
                else:
                    try:
                        parsed = json.loads(nr.stdout)
                        for item in parsed:
                            if not item["tex"].strip():
                                add_err(tid, "NORMEXO_EMPTY_OUTPUT", f"ex#{item['i']}: normexo returned empty output")
                            ok_bal, bal_err = check_balanced_braces_and_envs(item["tex"])
                            if not ok_bal:
                                add_err(tid, "NORMEXO_UNBALANCED", f"ex#{item['i']}: {bal_err}")
                    except Exception as exc:
                        add_err(tid, "NORMEXO_PARSE_ERROR", str(exc))

    # 3. Pair consistency & cross-pair distinctness
    pair_coverage: dict[str, dict] = {}
    seen_design_theme: dict[tuple[str, str], str] = {}
    seen_zone2_sha: dict[str, str] = {}
    for dp, recs in sorted(pair_records.items()):
        tids = [r["tid"] for r in recs]
        pair_coverage[dp] = {"count": len(recs), "templates": tids, "design": recs[0]["design"], "theme": recs[0]["theme"]}
        if len(recs) > 2:
            add_err(tids[0], "PAIR_OVERFLOW", f"{dp} has {len(recs)} templates ({tids}), max 2 allowed")
        elif len(targets) >= 2 and not args.allow_partial_pairs and len(recs) != 2:
            add_err(tids[0], "PAIR_COUNT_MISMATCH", f"{dp} has {len(recs)} template(s) ({tids}), expected 2 (use --allow-partial-pairs if incremental)")
        if len(recs) == 2:
            r0, r1 = recs[0], recs[1]
            if r0["design"] != r1["design"] or r0["theme"] != r1["theme"] or r0["zone2_sha"] != r1["zone2_sha"]:
                add_err(r1["tid"], "PAIR_INCONSISTENT", f"{dp} members {r0['tid']} & {r1['tid']} differ in design/theme/Zone 2 wrapper")

        dt_key = (recs[0]["design"], recs[0]["theme"])
        if dt_key in seen_design_theme and seen_design_theme[dt_key] != dp:
            add_err(recs[0]["tid"], "PAIR_DESIGN_COLLISION", f"{dp} shares (design, theme)={dt_key} with {seen_design_theme[dt_key]}")
        else:
            seen_design_theme[dt_key] = dp

        z_sha = recs[0]["zone2_sha"]
        if z_sha in seen_zone2_sha and seen_zone2_sha[z_sha] != dp:
            add_err(recs[0]["tid"], "PAIR_ZONE2_COLLISION", f"{dp} shares identical Zone 2 wrapper with {seen_zone2_sha[z_sha]}")
        else:
            seen_zone2_sha[z_sha] = dp

    if args.batch and not args.allow_partial_pairs:
        p_range = BATCH_SPECS[args.batch][2]
        if p_range:
            for pnum in range(p_range[0], p_range[1] + 1):
                dp_name = f"pair-{pnum:02d}"
                if dp_name not in pair_coverage:
                    add_err("GLOBAL", "MISSING_BATCH_PAIR", f"batch {args.batch!r} missing expected design_pair {dp_name}")

    # 4. 3-Layer Deduplication: Target vs Baseline AND Pairwise among Targets
    def compare_exo_pair(a: dict, b: dict) -> None:
        if a["sha"] == b["sha"]:
            add_err(a["doc"], "EXACT_DUPLICATE", f"{a['id']} == {b['id']} (normalized SHA-256 match)")
            return
        jac = jaccard(a["grams"], b["grams"])
        if jac >= args.jaccard_fail:
            add_err(a["doc"], "NEAR_DUPLICATE", f"{a['id']} vs {b['id']}: {args.ngram_n}-gram Jaccard={jac:.3f} >= {args.jaccard_fail}")
            similarities.append({"a": a["id"], "b": b["id"], "jaccard": round(jac, 4), "level": "error"})
        elif jac >= args.jaccard_warn:
            add_warn(a["doc"], "HIGH_SIMILARITY", f"{a['id']} vs {b['id']}: {args.ngram_n}-gram Jaccard={jac:.3f} >= {args.jaccard_warn}")
            similarities.append({"a": a["id"], "b": b["id"], "jaccard": round(jac, 4), "level": "warn"})
        f_overlap = sorted(a["formulas"] & b["formulas"])
        if f_overlap:
            add_err(a["doc"], "FORMULA_COLLISION", f"{a['id']} vs {b['id']} share defining formula(s): {f_overlap[:3]}")

    # Target vs Baseline
    for tx in target_exos:
        for bx in baseline_exos:
            compare_exo_pair(tx, bx)

    # Target vs Target pairwise
    for i in range(len(target_exos)):
        for j in range(i + 1, len(target_exos)):
            compare_exo_pair(target_exos[i], target_exos[j])

    # Document-level 5-gram Jaccard
    t_doc_ids = sorted(target_docs)
    for tid in t_doc_ids:
        td = target_docs[tid]
        for bid, bd in baseline_docs.items():
            dj = jaccard(td["grams"], bd["grams"])
            if dj >= args.doc_jaccard_fail:
                add_err(tid, "TOPIC_DUPLICATE", f"doc {tid} vs baseline {bid}: doc {args.ngram_n}-gram Jaccard={dj:.3f} >= {args.doc_jaccard_fail}")
                similarities.append({"a": tid, "b": bid, "jaccard": round(dj, 4), "level": "doc_error"})
    for i in range(len(t_doc_ids)):
        for j in range(i + 1, len(t_doc_ids)):
            a_id, b_id = t_doc_ids[i], t_doc_ids[j]
            dj = jaccard(target_docs[a_id]["grams"], target_docs[b_id]["grams"])
            if dj >= args.doc_jaccard_fail:
                add_err(a_id, "TOPIC_DUPLICATE", f"doc {a_id} vs {b_id}: doc {args.ngram_n}-gram Jaccard={dj:.3f} >= {args.doc_jaccard_fail}")
                similarities.append({"a": a_id, "b": b_id, "jaccard": round(dj, 4), "level": "doc_error"})

    # 5. Optional --check-pts (uses bayan-exams/tools/check_pts.py directly)
    if args.check_pts:
        if not CHECK_PTS_PY.exists():
            add_err("GLOBAL", "MISSING_CHECK_PTS", f"check_pts.py not found at {CHECK_PTS_PY}")
        else:
            if templates_root == DEFAULT_TEMPLATES_ROOT.resolve():
                cmd = [sys.executable, str(CHECK_PTS_PY), *targets]
            else:
                inline = (
                    "import sys, pathlib; "
                    f"sys.path.insert(0, {json.dumps(str(CHECK_PTS_PY.parent))}); "
                    "import check_pts; "
                    f"check_pts.ROOT = pathlib.Path({json.dumps(str(templates_root))}); "
                    f"ids = {json.dumps(targets)}; "
                    "ok = all([check_pts.check(t) for t in ids]); "
                    "sys.exit(0 if ok else 1)"
                )
                cmd = [sys.executable, "-c", inline]
            pr = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
            if pr.returncode != 0:
                for line in (pr.stdout + "\n" + pr.stderr).splitlines():
                    if line.startswith("ERR "):
                        bad_tid = line.split()[1] if len(line.split()) > 1 else "GLOBAL"
                        add_err(bad_tid, "CHECK_PTS_FAIL", line)
                if not any(e["code"] == "CHECK_PTS_FAIL" for e in errors):
                    add_err("GLOBAL", "CHECK_PTS_FAIL", (pr.stdout + pr.stderr).strip()[:300])

    # Summary & Reporting
    status = "PASS"
    exit_code = 0
    if errors or (args.strict and warnings):
        status = "FAIL"
        exit_code = 1

    report = {
        "status": status,
        "summary": {
            "templates_checked": len(targets),
            "target_exercises_indexed": len(target_exos),
            "baseline_exercises_indexed": len(baseline_exos),
            "errors": len(errors),
            "warnings": len(warnings),
            "pairs_found": len(pair_coverage),
        },
        "errors": errors,
        "warnings": warnings,
        "similarities": similarities,
        "pair_coverage": pair_coverage,
    }

    if args.json_report:
        args.json_report.parent.mkdir(parents=True, exist_ok=True)
        args.json_report.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print(
        f"[{status}] checked={len(targets)} templates ({len(target_exos)} exos vs {len(baseline_exos)} baseline) "
        f"| errors={len(errors)} warnings={len(warnings)} pairs={len(pair_coverage)}"
    )
    for e in errors[:25]:
        print(f"  ERR  [{e['template']}] {e['code']}: {e['message']}")
    if len(errors) > 25:
        print(f"  ... ({len(errors) - 25} more errors)")
    for w in warnings[:15]:
        print(f"  WARN [{w['template']}] {w['code']}: {w['message']}")
    if len(warnings) > 15:
        print(f"  ... ({len(warnings) - 15} more warnings)")

    return exit_code


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
