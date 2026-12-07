#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""E2E Test Runner for Bayan Platform BAC 2017 Archive Project.

Covers all 10 BAC 2017 examination documents across 4 sequential tiers:
  Tier 1: Feature Coverage (Files & Assets Existence, check_pts execution)
  Tier 2: Boundary & Corner Cases (20/20 pts split, exercise counts, quality charter, page limits)
  Tier 3: Cross-Feature Combinations & Schema Validation (meta.json, taxonomy, macros, sessions)
  Tier 4: Real-World Acceptance & Platform Integration (build pipeline, catalog, platform suites)

Usage:
  python bayan-exams/tests/test_e2e_bac2017.py
  python bayan-exams/tests/test_e2e_bac2017.py --tier 1
  python bayan-exams/tests/test_e2e_bac2017.py --doc 3as-bac2017-se
  python bayan-exams/tests/test_e2e_bac2017.py --fast
  python bayan-exams/tests/test_e2e_bac2017.py --json-report report.json
"""

import argparse
from dataclasses import asdict, dataclass
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
from typing import Any, Dict, List, Optional, Tuple

# Reconfigure stdout/stderr to utf-8 for Windows console support
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

# Path Configuration
SCRIPT_DIR = Path(__file__).resolve().parent
BAYAN_EXAMS_DIR = SCRIPT_DIR.parent
WORKSPACE_ROOT = BAYAN_EXAMS_DIR.parent
TEMPLATES_DIR = BAYAN_EXAMS_DIR / "templates"
CHECK_PTS_SCRIPT = BAYAN_EXAMS_DIR / "tools" / "check_pts.py"
BUILD_SCRIPT = BAYAN_EXAMS_DIR / "tools" / "build.py"
AUDIT_SCRIPT = BAYAN_EXAMS_DIR / "tools" / "audit.py"

# Platform directories (support both standard and nested layout)
PLATFORM_DIR_CANDIDATES = [
    WORKSPACE_ROOT / "Rami_Hamdouche_1AS_Term1" / "bayan-platform",
    WORKSPACE_ROOT / "bayan-platform",
]
BAYAN_PLATFORM_DIR = next((p for p in PLATFORM_DIR_CANDIDATES if p.exists()), PLATFORM_DIR_CANDIDATES[0])
ASATIDA_DIR = BAYAN_PLATFORM_DIR / "asatida"
SITE_OUT = ASATIDA_DIR / "t"
CATALOG_PATH = ASATIDA_DIR / "data" / "catalog.json"
EXERCISES_PATH = ASATIDA_DIR / "data" / "exercises.json"

# =====================================================================
# Document Registry (All 10 Target BAC 2017 Documents)
# =====================================================================

DOCUMENTS: Dict[str, Dict[str, Any]] = {
    "3as-bac2017-se": {
        "stream_code": "se",
        "stream_name": "علوم تجريبية",
        "session": "regular",
        "session_str": "2017",
        "duration": "03 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2017b-se": {
        "stream_code": "se",
        "stream_name": "علوم تجريبية",
        "session": "exceptional",
        "session_str": "الدورة الاستثنائية 2017",
        "duration": "03 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2017-m": {
        "stream_code": "m",
        "stream_name": "رياضيات",
        "session": "regular",
        "session_str": "2017",
        "duration": "04 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2017b-m": {
        "stream_code": "m",
        "stream_name": "رياضيات",
        "session": "exceptional",
        "session_str": "الدورة الاستثنائية 2017",
        "duration": "04 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2017-tm": {
        "stream_code": "tm",
        "stream_name": "تقني رياضي",
        "session": "regular",
        "session_str": "2017",
        "duration": "04 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2017b-tm": {
        "stream_code": "tm",
        "stream_name": "تقني رياضي",
        "session": "exceptional",
        "session_str": "الدورة الاستثنائية 2017",
        "duration": "04 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2017-ge": {
        "stream_code": "ge",
        "stream_name": "تسيير واقتصاد",
        "session": "regular",
        "session_str": "2017",
        "duration": "03 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2017b-ge": {
        "stream_code": "ge",
        "stream_name": "تسيير واقتصاد",
        "session": "exceptional",
        "session_str": "الدورة الاستثنائية 2017",
        "duration": "03 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2017-lph": {
        "stream_code": "lph",
        "stream_name": "آداب وفلسفة / لغات أجنبية",
        "session": "regular",
        "session_str": "2017",
        "duration": "02 سا و30 د",
        "exos_per_sujet": 3,
        "total_exos": 6,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": [6.0, 6.0, 8.0],
    },
    "3as-bac2017b-lph": {
        "stream_code": "lph",
        "stream_name": "آداب وفلسفة / لغات أجنبية",
        "session": "exceptional",
        "session_str": "الدورة الاستثنائية 2017",
        "duration": "02 سا و30 د",
        "exos_per_sujet": 3,
        "total_exos": 6,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": [6.0, 6.0, 8.0],
    },
}

# Reference documents for cross-validation and self-verification
REFERENCE_DOCUMENTS: Dict[str, Dict[str, Any]] = {
    "3as-bac2019-m": {
        "stream_code": "m",
        "stream_name": "رياضيات",
        "session": "regular",
        "session_str": "2019",
        "duration": "04 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2019-lph": {
        "stream_code": "lph",
        "stream_name": "آداب وفلسفة / لغات أجنبية",
        "session": "regular",
        "session_str": "2019",
        "duration": "02 سا و30 د",
        "exos_per_sujet": 3,
        "total_exos": 6,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": [6.0, 6.0, 8.0],
    },
    "3as-bac2019-ge": {
        "stream_code": "ge",
        "stream_name": "تسيير واقتصاد",
        "session": "regular",
        "session_str": "2019",
        "duration": "03 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2019-tm": {
        "stream_code": "tm",
        "stream_name": "تقني رياضي",
        "session": "regular",
        "session_str": "2019",
        "duration": "04 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
    "3as-bac2018-se": {
        "stream_code": "se",
        "stream_name": "علوم تجريبية",
        "session": "regular",
        "session_str": "2018",
        "duration": "03 سا و30 د",
        "exos_per_sujet": 4,
        "total_exos": 8,
        "points_per_sujet": 20.0,
        "total_points": 40.0,
        "pts_distribution": None,
    },
}

# Canonical 3AS chapters accepted by Bayan platform taxonomy
VALID_3AS_CHAPTERS = {
    "المتتاليات العددية", "الدوال العددية", "الدوال الأسية واللوغاريتمية", "الدالة الأسية",
    "الدالة اللوغاريتمية", "النهايات والاستمرارية", "الاشتقاقية ودراسة الدوال", "الاشتقاقية",
    "الدوال الأصلية والحساب التكاملي", "الحساب التكاملي", "المعادلات التفاضلية",
    "الهندسة في الفضاء", "الأعداد المركبة", "الأعداد المركبة والتحويلات النقطية",
    "الاحتمالات", "الحساب التوافقي والاحتمالات", "القسمة في Z والحساب", "الموافقات والقسمة في Z",
    "الحساب: القسمة في ℤ والموافقات", "الموافقات", "التشابه المستوي", "التشابه المباشر",
    "الإحصاء", "الإحصاء والتعديل", "الإحصاء والانحدار الخطي", "الرياضيات المالية", "دراسة دالة"
}

FORBIDDEN_TAGS = {
    "حلول مفصلة", "حلول مفصّلة", "تمارين بكالوريا", "نماذج البكالوريا", "أسئلة متعددة الاختيارات"
}

STREAM_ALIASES = {
    "se": ["علوم تجريبية"],
    "m": ["رياضيات"],
    "tm": ["تقني رياضي"],
    "ge": ["تسيير واقتصاد"],
    "lph": [
        "آداب وفلسفة / لغات أجنبية",
        "آداب وفلسفة، لغات أجنبية",
        "آداب وفلسفة",
        "لغات أجنبية"
    ],
}

# =====================================================================
# Result Tracking & Data Models
# =====================================================================

@dataclass
class CheckResult:
    check_id: str
    name: str
    tier: int
    doc_id: str
    status: str  # "PASS", "FAIL", "SKIP", "ERROR"
    message: str = ""
    duration_ms: float = 0.0

class TestReport:
    def __init__(self):
        self.results: List[CheckResult] = []
        self.start_time = time.time()
        self.end_time: float = 0.0

    def add(self, result: CheckResult) -> None:
        self.results.append(result)

    @property
    def total(self) -> int:
        return len(self.results)

    @property
    def passed(self) -> int:
        return sum(1 for r in self.results if r.status == "PASS")

    @property
    def failed(self) -> int:
        return sum(1 for r in self.results if r.status in ("FAIL", "ERROR"))

    @property
    def skipped(self) -> int:
        return sum(1 for r in self.results if r.status == "SKIP")

    def to_dict(self) -> Dict[str, Any]:
        return {
            "summary": {
                "total": self.total,
                "passed": self.passed,
                "failed": self.failed,
                "skipped": self.skipped,
                "duration_seconds": round((self.end_time or time.time()) - self.start_time, 2),
            },
            "results": [asdict(r) for r in self.results],
        }

# =====================================================================
# Helper Functions
# =====================================================================

def normalize_num(s: str) -> float:
    return float(s.replace(",", ".").replace("{", "").replace("}", "").strip())

def strip_tex_comments(tex: str) -> str:
    return re.sub(r"(?<!\\)%.*", "", tex)

def parse_sujet_sections(clean_tex: str) -> Tuple[Optional[str], Optional[str]]:
    m1 = re.search(r"\\sujetbac\{الأول\}(.*?)(?=\\finsujetbac|\\sujetbac\{الثاني\})", clean_tex, re.S)
    m2 = re.search(r"\\sujetbac\{الثاني\}(.*?)(?=\\finsujetbac|\\end\{document\})", clean_tex, re.S)
    return (m1.group(1) if m1 else None, m2.group(1) if m2 else None)

def extract_exercise_points(sec_tex: str) -> List[float]:
    EX_RE = re.compile(r"\\begin\{exercice\}\[([\d.,]+)\]")
    return [normalize_num(p) for p in EX_RE.findall(sec_tex)]

def get_content_stats(tex: str) -> Tuple[int, int]:
    body = tex[tex.find(r"\begin{document}"):] if r"\begin{document}" in tex else tex
    body = strip_tex_comments(body)
    for env in ("solution", "hall"):
        body = re.sub(r"\\begin\{%s\}.*?\\end\{%s\}" % (env, env), "", body, flags=re.S)
    n_exo = body.count(r"\begin{exercice}")
    n_q = len(re.findall(r"\\item\b", body))
    return n_exo, n_q

def get_pdf_page_count(pdf_path: Path) -> int:
    pdfinfo = shutil.which("pdfinfo")
    if pdfinfo:
        try:
            res = subprocess.run([pdfinfo, str(pdf_path)], capture_output=True, text=True, timeout=10)
            m = re.search(r"Pages:\s+(\d+)", res.stdout)
            if m:
                return int(m.group(1))
        except Exception:
            pass
    try:
        data = pdf_path.read_bytes()
        pages = re.findall(rb"/Type\s*/Page\b", data)
        if pages:
            return len(pages)
        m = re.search(rb"/Count\s+(\d+)", data)
        if m:
            return int(m.group(1))
    except Exception:
        pass
    return 0

def find_pdf_file(doc_id: str, filename: str) -> Optional[Path]:
    candidates = [
        SITE_OUT / doc_id / filename,
        TEMPLATES_DIR / doc_id / filename,
        BAYAN_EXAMS_DIR / "build" / doc_id / filename,
    ]
    for c in candidates:
        if c.exists() and c.is_file():
            return c
    return None

def get_doc_spec(doc_id: str) -> Optional[Dict[str, Any]]:
    if doc_id in DOCUMENTS:
        return DOCUMENTS[doc_id]
    if doc_id in REFERENCE_DOCUMENTS:
        return REFERENCE_DOCUMENTS[doc_id]
    return None

# =====================================================================
# Tier 1: Feature Coverage (Files & Assets Existence, check_pts)
# =====================================================================

def run_tier_1(doc_id: str, spec: Dict[str, Any], report: TestReport) -> None:
    tdir = TEMPLATES_DIR / doc_id
    t0 = time.time()

    # T1.1: Directory Existence
    t_start = time.time()
    if tdir.exists() and tdir.is_dir():
        report.add(CheckResult("T1.1", "Directory Existence", 1, doc_id, "PASS",
                               f"Template directory exists at {tdir}", (time.time() - t_start) * 1000))
    else:
        report.add(CheckResult("T1.1", "Directory Existence", 1, doc_id, "FAIL",
                               f"Template directory missing: {tdir}", (time.time() - t_start) * 1000))

    # T1.2: Statement File (sujet.tex)
    t_start = time.time()
    sujet_path = tdir / "sujet.tex"
    if not sujet_path.is_file():
        report.add(CheckResult("T1.2", "Statement File Existence", 1, doc_id, "FAIL",
                               f"sujet.tex missing: {sujet_path}", (time.time() - t_start) * 1000))
    else:
        try:
            content = sujet_path.read_text(encoding="utf-8")
            if len(content.strip()) < 100:
                report.add(CheckResult("T1.2", "Statement File Content", 1, doc_id, "FAIL",
                                       f"sujet.tex too small ({len(content)} bytes)", (time.time() - t_start) * 1000))
            else:
                missing_tags = []
                for tag in [r"\documentclass[bac]{bayan-exam}", r"\session{", r"\niveau{", r"\duree{", r"\titre{", r"\begin{document}"]:
                    if tag not in content:
                        missing_tags.append(tag)
                if missing_tags:
                    report.add(CheckResult("T1.2", "Statement File Mandatory Tags", 1, doc_id, "FAIL",
                                           f"sujet.tex missing mandatory tags: {', '.join(missing_tags)}", (time.time() - t_start) * 1000))
                else:
                    report.add(CheckResult("T1.2", "Statement File Mandatory Tags", 1, doc_id, "PASS",
                                           "sujet.tex contains all mandatory tags", (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T1.2", "Statement File Read", 1, doc_id, "ERROR",
                                   f"Error reading sujet.tex: {e}", (time.time() - t_start) * 1000))

    # T1.3: Solution File (corrige.tex)
    t_start = time.time()
    corr_path = tdir / "corrige.tex"
    if not corr_path.is_file():
        report.add(CheckResult("T1.3", "Solution File Existence", 1, doc_id, "FAIL",
                               f"corrige.tex missing: {corr_path}", (time.time() - t_start) * 1000))
    else:
        try:
            c_content = corr_path.read_text(encoding="utf-8")
            if r"\PassOptionsToClass{solution}{bayan-exam}" not in c_content:
                report.add(CheckResult("T1.3", "Solution Wrapper Tag", 1, doc_id, "FAIL",
                                       "corrige.tex missing \\PassOptionsToClass{solution}{bayan-exam}", (time.time() - t_start) * 1000))
            elif r"\input{sujet}" not in c_content:
                report.add(CheckResult("T1.3", "Solution Wrapper Input", 1, doc_id, "FAIL",
                                       "corrige.tex missing \\input{sujet}", (time.time() - t_start) * 1000))
            else:
                report.add(CheckResult("T1.3", "Solution Wrapper Integrity", 1, doc_id, "PASS",
                                       "corrige.tex contains valid wrapper commands", (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T1.3", "Solution File Read", 1, doc_id, "ERROR",
                                   f"Error reading corrige.tex: {e}", (time.time() - t_start) * 1000))

    # T1.4: Metadata File (meta.json)
    t_start = time.time()
    meta_path = tdir / "meta.json"
    if not meta_path.is_file():
        report.add(CheckResult("T1.4", "Metadata File Existence", 1, doc_id, "FAIL",
                               f"meta.json missing: {meta_path}", (time.time() - t_start) * 1000))
    else:
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            if not isinstance(meta, dict):
                report.add(CheckResult("T1.4", "Metadata JSON Parsing", 1, doc_id, "FAIL",
                                       "meta.json is not a valid JSON dictionary", (time.time() - t_start) * 1000))
            elif meta.get("id") != doc_id:
                report.add(CheckResult("T1.4", "Metadata ID Match", 1, doc_id, "FAIL",
                                       f"meta.json id '{meta.get('id')}' != folder name '{doc_id}'", (time.time() - t_start) * 1000))
            else:
                report.add(CheckResult("T1.4", "Metadata ID Match", 1, doc_id, "PASS",
                                       f"meta.json parsed successfully and id matches '{doc_id}'", (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T1.4", "Metadata JSON Read/Parse", 1, doc_id, "ERROR",
                                   f"Error parsing meta.json: {e}", (time.time() - t_start) * 1000))

    # T1.5: Points Validator Execution (tools/check_pts.py)
    t_start = time.time()
    if not sujet_path.is_file():
        report.add(CheckResult("T1.5", "check_pts.py Execution", 1, doc_id, "FAIL",
                               f"Cannot execute check_pts.py: sujet.tex missing for {doc_id}", (time.time() - t_start) * 1000))
    else:
        try:
            env = dict(os.environ)
            env["PYTHONIOENCODING"] = "utf-8"
            proc = subprocess.run([sys.executable, str(CHECK_PTS_SCRIPT), doc_id],
                                  cwd=str(BAYAN_EXAMS_DIR), capture_output=True, text=True,
                                  encoding="utf-8", env=env, timeout=15)
            if proc.returncode == 0 and f"OK  {doc_id}" in proc.stdout:
                report.add(CheckResult("T1.5", "check_pts.py Execution", 1, doc_id, "PASS",
                                       f"check_pts.py reported OK for {doc_id}", (time.time() - t_start) * 1000))
            else:
                out_summary = (proc.stdout + " " + proc.stderr).strip().replace("\n", " ")
                report.add(CheckResult("T1.5", "check_pts.py Execution", 1, doc_id, "FAIL",
                                       f"check_pts.py failed (exit {proc.returncode}): {out_summary}", (time.time() - t_start) * 1000))
        except subprocess.TimeoutExpired:
            report.add(CheckResult("T1.5", "check_pts.py Execution", 1, doc_id, "ERROR",
                                   f"check_pts.py timed out for {doc_id}", (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T1.5", "check_pts.py Execution", 1, doc_id, "ERROR",
                                   f"Error running check_pts.py: {e}", (time.time() - t_start) * 1000))

# =====================================================================
# Tier 2: Boundary & Corner Cases (Points split, exercise counts, page limits)
# =====================================================================

def run_tier_2(doc_id: str, spec: Dict[str, Any], report: TestReport, fast: bool = False) -> None:
    tdir = TEMPLATES_DIR / doc_id
    sujet_path = tdir / "sujet.tex"

    # Pre-check sujet.tex
    if not sujet_path.is_file():
        for check_id, name in [
            ("T2.1", "Independent Subject Points Split (20.0 + 20.0 = 40.0)"),
            ("T2.2", "Exact Exercise Count & Distribution"),
            ("T2.3", "Quality Charter Audit (exercises >= 6, items >= 25)"),
        ]:
            report.add(CheckResult(check_id, name, 2, doc_id, "FAIL",
                                   f"Cannot verify {name}: sujet.tex missing for {doc_id}"))
    else:
        try:
            content = sujet_path.read_text(encoding="utf-8")
            clean = strip_tex_comments(content)
            s1_tex, s2_tex = parse_sujet_sections(clean)

            # T2.1: Independent Subject Points Split
            t_start = time.time()
            if not s1_tex or not s2_tex:
                report.add(CheckResult("T2.1", "Independent Subject Points Split", 2, doc_id, "FAIL",
                                       "Could not delimit Sujet 1 (\\sujetbac{الأول}) and Sujet 2 (\\sujetbac{الثاني}) boundaries",
                                       (time.time() - t_start) * 1000))
            else:
                s1_pts = extract_exercise_points(s1_tex)
                s2_pts = extract_exercise_points(s2_tex)
                s1_total = sum(s1_pts)
                s2_total = sum(s2_pts)
                doc_total = s1_total + s2_total

                errors = []
                if abs(s1_total - 20.0) > 1e-6:
                    errors.append(f"Sujet 1 points sum {s1_total:g} != 20.0")
                if abs(s2_total - 20.0) > 1e-6:
                    errors.append(f"Sujet 2 points sum {s2_total:g} != 20.0")
                if abs(doc_total - 40.0) > 1e-6:
                    errors.append(f"Document total points sum {doc_total:g} != 40.0")

                if errors:
                    report.add(CheckResult("T2.1", "Independent Subject Points Split", 2, doc_id, "FAIL",
                                           "; ".join(errors), (time.time() - t_start) * 1000))
                else:
                    report.add(CheckResult("T2.1", "Independent Subject Points Split", 2, doc_id, "PASS",
                                           f"Sujet 1 ({s1_total:g} pts) + Sujet 2 ({s2_total:g} pts) = {doc_total:g} pts",
                                           (time.time() - t_start) * 1000))

            # T2.2: Exact Exercise Count & Distribution
            t_start = time.time()
            if not s1_tex or not s2_tex:
                report.add(CheckResult("T2.2", "Exact Exercise Count & Distribution", 2, doc_id, "FAIL",
                                       "Could not delimit subjects for exercise count verification", (time.time() - t_start) * 1000))
            else:
                s1_pts = extract_exercise_points(s1_tex)
                s2_pts = extract_exercise_points(s2_tex)
                expected_per_sujet = spec["exos_per_sujet"]
                errors = []

                if len(s1_pts) != expected_per_sujet:
                    errors.append(f"Sujet 1 has {len(s1_pts)} exercises (expected {expected_per_sujet})")
                if len(s2_pts) != expected_per_sujet:
                    errors.append(f"Sujet 2 has {len(s2_pts)} exercises (expected {expected_per_sujet})")

                if spec.get("pts_distribution"):
                    exp_dist = sorted(spec["pts_distribution"])
                    if sorted(s1_pts) != exp_dist:
                        errors.append(f"Sujet 1 point distribution {s1_pts} != {exp_dist}")
                    if sorted(s2_pts) != exp_dist:
                        errors.append(f"Sujet 2 point distribution {s2_pts} != {exp_dist}")

                if errors:
                    report.add(CheckResult("T2.2", "Exact Exercise Count & Distribution", 2, doc_id, "FAIL",
                                           "; ".join(errors), (time.time() - t_start) * 1000))
                else:
                    report.add(CheckResult("T2.2", "Exact Exercise Count & Distribution", 2, doc_id, "PASS",
                                           f"Sujet 1: {len(s1_pts)} exos {s1_pts}, Sujet 2: {len(s2_pts)} exos {s2_pts}",
                                           (time.time() - t_start) * 1000))

            # T2.3: Quality Charter Audit (exercises >= 6, items >= 25)
            t_start = time.time()
            n_exo, n_q = get_content_stats(content)
            min_exo = spec["total_exos"]
            errors = []
            if n_exo < min_exo:
                errors.append(f"Exercise count {n_exo} < minimum {min_exo}")
            if n_q < 25:
                errors.append(f"Question items count {n_q} < quality charter minimum 25")

            if errors:
                report.add(CheckResult("T2.3", "Quality Charter Audit", 2, doc_id, "FAIL",
                                       "; ".join(errors), (time.time() - t_start) * 1000))
            else:
                report.add(CheckResult("T2.3", "Quality Charter Audit", 2, doc_id, "PASS",
                                       f"Verified quality charter: {n_exo} exercises, {n_q} question items",
                                       (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T2.1-3", "Subject & Quality Parsing", 2, doc_id, "ERROR",
                                   f"Unexpected error analyzing sujet.tex: {e}"))

    # T2.4: Statement Page Limit (sujet.pdf <= 6 pages)
    t_start = time.time()
    sujet_pdf = find_pdf_file(doc_id, "sujet.pdf")
    if sujet_pdf:
        n_pages = get_pdf_page_count(sujet_pdf)
        if 1 <= n_pages <= 6:
            report.add(CheckResult("T2.4", "Statement Page Limit (<= 6)", 2, doc_id, "PASS",
                                   f"sujet.pdf has {n_pages} pages (limit <= 6)", (time.time() - t_start) * 1000))
        else:
            report.add(CheckResult("T2.4", "Statement Page Limit (<= 6)", 2, doc_id, "FAIL",
                                   f"sujet.pdf has {n_pages} pages, strictly exceeds limit of 6 pages", (time.time() - t_start) * 1000))
    elif fast:
        report.add(CheckResult("T2.4", "Statement Page Limit (<= 6)", 2, doc_id, "SKIP",
                               f"{doc_id}: sujet.pdf not yet compiled (skipped in fast mode)", (time.time() - t_start) * 1000))
    else:
        report.add(CheckResult("T2.4", "Statement Page Limit (<= 6)", 2, doc_id, "FAIL",
                               f"{doc_id}: sujet.pdf not found (run build.py or use --fast)", (time.time() - t_start) * 1000))

    # T2.5: Solution Page Limit (corrige.pdf <= 14 pages)
    t_start = time.time()
    corr_pdf = find_pdf_file(doc_id, "corrige.pdf")
    if corr_pdf:
        n_pages = get_pdf_page_count(corr_pdf)
        if 1 <= n_pages <= 14:
            report.add(CheckResult("T2.5", "Solution Page Limit (<= 14)", 2, doc_id, "PASS",
                                   f"corrige.pdf has {n_pages} pages (limit <= 14)", (time.time() - t_start) * 1000))
        else:
            report.add(CheckResult("T2.5", "Solution Page Limit (<= 14)", 2, doc_id, "FAIL",
                                   f"corrige.pdf has {n_pages} pages, strictly exceeds limit of 14 pages", (time.time() - t_start) * 1000))
    elif fast:
        report.add(CheckResult("T2.5", "Solution Page Limit (<= 14)", 2, doc_id, "SKIP",
                               f"{doc_id}: corrige.pdf not yet compiled (skipped in fast mode)", (time.time() - t_start) * 1000))
    else:
        report.add(CheckResult("T2.5", "Solution Page Limit (<= 14)", 2, doc_id, "FAIL",
                               f"{doc_id}: corrige.pdf not found (run build.py or use --fast)", (time.time() - t_start) * 1000))

# =====================================================================
# Tier 3: Cross-Feature Combinations & Schema Validation
# =====================================================================

def run_tier_3(doc_id: str, spec: Dict[str, Any], report: TestReport) -> None:
    tdir = TEMPLATES_DIR / doc_id
    meta_path = tdir / "meta.json"
    sujet_path = tdir / "sujet.tex"

    # T3.1: meta.json Strict Schema Validation (All 13 fields)
    t_start = time.time()
    if not meta_path.is_file():
        report.add(CheckResult("T3.1", "meta.json Full Schema", 3, doc_id, "FAIL",
                               f"meta.json missing for {doc_id}", (time.time() - t_start) * 1000))
    else:
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            mandatory_fields = [
                "id", "title", "level", "stream", "term", "type",
                "design", "duration", "chapters", "lang", "difficulty",
                "summary", "source"
            ]
            missing_fields = [f for f in mandatory_fields if f not in meta]
            schema_errors = []

            if missing_fields:
                schema_errors.append(f"Missing mandatory fields: {', '.join(missing_fields)}")

            if meta.get("level") != "3AS":
                schema_errors.append(f"level '{meta.get('level')}' != '3AS'")
            if meta.get("type") != "موضوع رسمي":
                schema_errors.append(f"type '{meta.get('type')}' != 'موضوع رسمي'")
            if meta.get("design") != "bac":
                schema_errors.append(f"design '{meta.get('design')}' != 'bac'")
            if meta.get("lang") != "ar":
                schema_errors.append(f"lang '{meta.get('lang')}' != 'ar'")
            if meta.get("term") != 3:
                schema_errors.append(f"term '{meta.get('term')}' != 3")

            # Stream matching
            allowed_streams = STREAM_ALIASES.get(spec["stream_code"], [spec["stream_name"]])
            if meta.get("stream") not in allowed_streams:
                schema_errors.append(f"stream '{meta.get('stream')}' not in {allowed_streams}")

            if meta.get("duration") != spec["duration"]:
                schema_errors.append(f"duration '{meta.get('duration')}' != '{spec['duration']}'")

            if meta.get("difficulty") not in (1, 2, 3):
                schema_errors.append(f"difficulty '{meta.get('difficulty')}' not in (1, 2, 3)")

            if "summary" in meta and (not isinstance(meta["summary"], str) or len(meta["summary"].strip()) < 10):
                schema_errors.append("summary is empty or too short (< 10 chars)")

            if "source" in meta and (not isinstance(meta["source"], str) or len(meta["source"].strip()) < 5):
                schema_errors.append("source is empty or too short (< 5 chars)")

            if schema_errors:
                report.add(CheckResult("T3.1", "meta.json Full Schema", 3, doc_id, "FAIL",
                                       "; ".join(schema_errors), (time.time() - t_start) * 1000))
            else:
                report.add(CheckResult("T3.1", "meta.json Full Schema", 3, doc_id, "PASS",
                                       "All 13 fields valid and conforming to Bayan schema", (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T3.1", "meta.json Full Schema", 3, doc_id, "ERROR",
                                   f"Error validating meta.json schema: {e}", (time.time() - t_start) * 1000))

    # T3.2: Canonical Taxonomy Compliance
    t_start = time.time()
    if not meta_path.is_file():
        report.add(CheckResult("T3.2", "Canonical Taxonomy Compliance", 3, doc_id, "FAIL",
                               f"Cannot check taxonomy: meta.json missing for {doc_id}", (time.time() - t_start) * 1000))
    else:
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            chapters = meta.get("chapters", [])
            tax_errors = []

            if not isinstance(chapters, list) or len(chapters) < 2:
                tax_errors.append(f"chapters must be a list with >= 2 entries, got {chapters}")
            else:
                for ch in chapters:
                    if ch in FORBIDDEN_TAGS:
                        tax_errors.append(f"Forbidden non-chapter tag in chapters: '{ch}'")
                    elif ch not in VALID_3AS_CHAPTERS:
                        tax_errors.append(f"Unrecognized chapter '{ch}' (not in 3AS canonical taxonomy)")

            if tax_errors:
                report.add(CheckResult("T3.2", "Canonical Taxonomy Compliance", 3, doc_id, "FAIL",
                                       "; ".join(tax_errors), (time.time() - t_start) * 1000))
            else:
                report.add(CheckResult("T3.2", "Canonical Taxonomy Compliance", 3, doc_id, "PASS",
                                       f"Validated {len(chapters)} canonical chapters: {', '.join(chapters)}",
                                       (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T3.2", "Canonical Taxonomy Compliance", 3, doc_id, "ERROR",
                                   f"Error checking taxonomy: {e}", (time.time() - t_start) * 1000))

    # T3.3: Macro Security & Pure Figures Check
    t_start = time.time()
    if not sujet_path.is_file():
        report.add(CheckResult("T3.3", "Macro Security & Pure Figures", 3, doc_id, "FAIL",
                               f"Cannot check macros: sujet.tex missing for {doc_id}", (time.time() - t_start) * 1000))
    else:
        try:
            content = sujet_path.read_text(encoding="utf-8")
            clean = strip_tex_comments(content)
            sec_errors = []

            if r"\includegraphics" in clean:
                sec_errors.append("Disallowed macro \\includegraphics found in sujet.tex (use TikZ/pgfplots only)")
            if r"\write18" in clean:
                sec_errors.append("Disallowed macro \\write18 found in sujet.tex")

            doc_body_idx = clean.find(r"\begin{document}")
            if doc_body_idx != -1:
                body = clean[doc_body_idx:]
                if r"\input{" in body:
                    sec_errors.append("Disallowed \\input found inside sujet.tex document body")

            # Check presence of TikZ/pgfplots figures or mathematical notation
            has_figures = any(tag in clean for tag in [
                r"\begin{tikzpicture}", r"tikzpicture", r"tkzTab", r"\begin{axis}",
                r"\begin{figltr}", r"\begin{LTR}"
            ])
            # Figures may or may not be in every subject, but statement must compile without external images
            if sec_errors:
                report.add(CheckResult("T3.3", "Macro Security & Pure Figures", 3, doc_id, "FAIL",
                                       "; ".join(sec_errors), (time.time() - t_start) * 1000))
            else:
                report.add(CheckResult("T3.3", "Macro Security & Pure Figures", 3, doc_id, "PASS",
                                       "No disallowed macros (\\includegraphics, \\write18, body \\input); pure LaTeX code",
                                       (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T3.3", "Macro Security & Pure Figures", 3, doc_id, "ERROR",
                                   f"Error verifying macros: {e}", (time.time() - t_start) * 1000))

    # T3.4: Global Session & ID Integrity
    t_start = time.time()
    if not sujet_path.is_file():
        report.add(CheckResult("T3.4", "Session & ID Integrity", 3, doc_id, "FAIL",
                               f"Cannot check session integrity: sujet.tex missing for {doc_id}", (time.time() - t_start) * 1000))
    else:
        try:
            content = sujet_path.read_text(encoding="utf-8")
            sess_errors = []

            if spec["session"] == "regular":
                if "-bac2017-" not in doc_id and "-bac201" not in doc_id:
                    sess_errors.append(f"Regular session doc ID '{doc_id}' missing '-bac2017-'")
                if "2017" in doc_id and "استثنائية" in content:
                    sess_errors.append("Regular session sujet.tex must not contain 'استثنائية'")
            elif spec["session"] == "exceptional":
                if "-bac2017b-" not in doc_id:
                    sess_errors.append(f"Exceptional session doc ID '{doc_id}' missing '-bac2017b-'")
                if "استثنائية" not in content and "الاستثنائية" not in content:
                    sess_errors.append("Exceptional session sujet.tex must declare 'الاستثنائية' in header")

            if sess_errors:
                report.add(CheckResult("T3.4", "Session & ID Integrity", 3, doc_id, "FAIL",
                                       "; ".join(sess_errors), (time.time() - t_start) * 1000))
            else:
                report.add(CheckResult("T3.4", "Session & ID Integrity", 3, doc_id, "PASS",
                                       f"Session '{spec['session']}' matches document ID format and official LaTeX header",
                                       (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult("T3.4", "Session & ID Integrity", 3, doc_id, "ERROR",
                                   f"Error checking session integrity: {e}", (time.time() - t_start) * 1000))

# =====================================================================
# Tier 4: Real-World Acceptance & Platform Integration
# =====================================================================

def run_tier_4_document(doc_id: str, spec: Dict[str, Any], report: TestReport) -> None:
    tdir = TEMPLATES_DIR / doc_id
    t_start = time.time()

    if not (tdir / "sujet.tex").is_file():
        report.add(CheckResult("T4.1", "Build Pipeline & Artifact Verification", 4, doc_id, "FAIL",
                               f"Cannot build: template source missing at {tdir}", (time.time() - t_start) * 1000))
        return

    # 1. Execute build.py for this document
    try:
        env = dict(os.environ)
        env["PYTHONIOENCODING"] = "utf-8"
        proc = subprocess.run([sys.executable, str(BUILD_SCRIPT), doc_id],
                              cwd=str(BAYAN_EXAMS_DIR), capture_output=True, text=True,
                              encoding="utf-8", env=env, timeout=120)
        if proc.returncode != 0:
            out_summary = (proc.stdout + " " + proc.stderr).strip().replace("\n", " ")
            report.add(CheckResult("T4.1", "Build Pipeline Execution", 4, doc_id, "FAIL",
                                   f"build.py failed (exit {proc.returncode}): {out_summary}", (time.time() - t_start) * 1000))
            return
    except subprocess.TimeoutExpired:
        report.add(CheckResult("T4.1", "Build Pipeline Execution", 4, doc_id, "ERROR",
                               f"build.py timed out after 120s for {doc_id}", (time.time() - t_start) * 1000))
        return
    except Exception as e:
        report.add(CheckResult("T4.1", "Build Pipeline Execution", 4, doc_id, "ERROR",
                               f"Error executing build.py: {e}", (time.time() - t_start) * 1000))
        return

    # 2. Verify platform output artifacts in asatida/t/<doc_id>
    out_dir = SITE_OUT / doc_id
    artifact_errors = []
    if not out_dir.exists():
        artifact_errors.append(f"Platform output directory {out_dir} was not created")
    else:
        for fname in ["sujet.pdf", "corrige.pdf", "sujet.tex", f"{doc_id}.zip"]:
            if not (out_dir / fname).exists():
                artifact_errors.append(f"Missing build artifact: {fname}")

        # Check preview images
        sujet_previews = list(out_dir.glob("sujet-*.jpg"))
        if not sujet_previews:
            artifact_errors.append("No sujet preview images (sujet-1.jpg, ...) generated")

        # 3. Verify ZIP archive manifest
        zip_path = out_dir / f"{doc_id}.zip"
        if zip_path.exists():
            import zipfile
            try:
                with zipfile.ZipFile(zip_path, "r") as z:
                    names = set(z.namelist())
                    for req in ["sujet.tex", "corrige.tex", "bayan-exam.cls", "sujet.pdf", "corrige.pdf", "README.txt"]:
                        if req not in names:
                            artifact_errors.append(f"ZIP package missing required entry: {req}")
            except Exception as e:
                artifact_errors.append(f"Error reading ZIP package: {e}")

    # 4. Verify catalog.json registration
    if CATALOG_PATH.exists():
        try:
            cat_data = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
            entry = next((t for t in cat_data.get("templates", []) if t.get("id") == doc_id), None)
            if not entry:
                artifact_errors.append(f"Document {doc_id} not registered in catalog.json")
            else:
                if entry.get("level") != "3AS":
                    artifact_errors.append(f"catalog.json level '{entry.get('level')}' != '3AS'")
                if entry.get("pages", {}).get("sujet", 0) > 6:
                    artifact_errors.append(f"catalog.json sujet pages {entry.get('pages', {}).get('sujet')} > 6")
        except Exception as e:
            artifact_errors.append(f"Error checking catalog.json: {e}")
    else:
        artifact_errors.append(f"catalog.json not found at {CATALOG_PATH}")

    # 5. Verify exercises.json export
    if EXERCISES_PATH.exists():
        try:
            exo_data = json.loads(EXERCISES_PATH.read_text(encoding="utf-8"))
            exos = [e for e in exo_data.get("exercises", []) if e.get("doc") == doc_id or e.get("id", "").startswith(f"{doc_id}#")]
            expected_exos = spec["total_exos"]
            if len(exos) != expected_exos:
                artifact_errors.append(f"exercises.json has {len(exos)} exercises for {doc_id} (expected {expected_exos})")
            for exo in exos:
                if exo.get("hasSolution") is not True:
                    artifact_errors.append(f"Exercise {exo.get('id')} hasSolution is not True")
                if exo.get("questions", 0) < 1:
                    artifact_errors.append(f"Exercise {exo.get('id')} questions count < 1")
        except Exception as e:
            artifact_errors.append(f"Error checking exercises.json: {e}")
    else:
        artifact_errors.append(f"exercises.json not found at {EXERCISES_PATH}")

    if artifact_errors:
        report.add(CheckResult("T4.1", "Build Pipeline & Artifact Verification", 4, doc_id, "FAIL",
                               "; ".join(artifact_errors), (time.time() - t_start) * 1000))
    else:
        report.add(CheckResult("T4.1", "Build Pipeline & Artifact Verification", 4, doc_id, "PASS",
                               f"Build succeeded, all artifacts generated and validated for {doc_id}",
                               (time.time() - t_start) * 1000))

def run_tier_4_platform_suites(report: TestReport) -> None:
    platform_tests = [
        ("bac.test.js", ["node", "tests/bac.test.js"]),
        ("bank.test.js", ["node", "tests/bank.test.js"]),
        ("e2e_3as_subjects.test.js", ["node", "tests/e2e_3as_subjects.test.js"]),
        ("e2e_platform.test.js", ["node", "tests/e2e_platform.test.js", "--level", "3as"]),
    ]

    for tname, cmd in platform_tests:
        t_start = time.time()
        try:
            proc = subprocess.run(cmd, cwd=str(BAYAN_PLATFORM_DIR), capture_output=True,
                                  text=True, encoding="utf-8", timeout=60)
            if proc.returncode == 0:
                report.add(CheckResult(f"T4.2-{tname}", f"Platform Test Suite: {tname}", 4, "platform", "PASS",
                                       f"{tname} passed 100% cleanly", (time.time() - t_start) * 1000))
            else:
                out_summary = (proc.stdout + " " + proc.stderr).strip().replace("\n", " ")
                report.add(CheckResult(f"T4.2-{tname}", f"Platform Test Suite: {tname}", 4, "platform", "FAIL",
                                       f"{tname} failed (exit {proc.returncode}): {out_summary[:300]}",
                                       (time.time() - t_start) * 1000))
        except subprocess.TimeoutExpired:
            report.add(CheckResult(f"T4.2-{tname}", f"Platform Test Suite: {tname}", 4, "platform", "ERROR",
                                   f"{tname} timed out after 60s", (time.time() - t_start) * 1000))
        except Exception as e:
            report.add(CheckResult(f"T4.2-{tname}", f"Platform Test Suite: {tname}", 4, "platform", "ERROR",
                                   f"Error executing {tname}: {e}", (time.time() - t_start) * 1000))

# =====================================================================
# Main CLI & Runner Entrypoint
# =====================================================================

def main() -> int:
    parser = argparse.ArgumentParser(
        description="E2E Test Runner for Bayan Platform BAC 2017 Archive Project."
    )
    parser.add_argument(
        "--tier", type=int, choices=[1, 2, 3, 4], default=None,
        help="Run only tests for the specified tier (1, 2, 3, or 4). Default: all tiers."
    )
    parser.add_argument(
        "--doc", "--subject", type=str, default=None, dest="doc",
        help="Filter execution to a specific document ID (e.g., 3as-bac2017-se)."
    )
    parser.add_argument(
        "--fast", action="store_true", default=False,
        help="Fast pre-compilation mode: skips compiled PDF page count checks if PDFs are not yet built."
    )
    parser.add_argument(
        "--json-report", type=str, default=None,
        help="Path to write structured JSON report with test counts and diagnostics."
    )
    args = parser.parse_args()

    # Determine target documents
    if args.doc:
        spec = get_doc_spec(args.doc)
        if not spec:
            print(f"Error: Unrecognized document ID '{args.doc}'.")
            print(f"Available BAC 2017 targets: {', '.join(DOCUMENTS.keys())}")
            print(f"Available reference targets: {', '.join(REFERENCE_DOCUMENTS.keys())}")
            return 2
        targets = {args.doc: spec}
    else:
        targets = DOCUMENTS

    tiers_to_run = [args.tier] if args.tier is not None else [1, 2, 3, 4]

    report = TestReport()

    print("=" * 70)
    print("  BAYAN PLATFORM — BAC 2017 ARCHIVE E2E TEST SUITE")
    print("=" * 70)
    print(f"  Target Document(s): {', '.join(targets.keys())}")
    print(f"  Tiers to Execute:   {', '.join(f'Tier {t}' for t in tiers_to_run)}")
    print(f"  Fast Mode:          {'Enabled (skips uncompiled PDFs)' if args.fast else 'Disabled'}")
    print("=" * 70)

    # Execute Tier 1
    if 1 in tiers_to_run:
        print("\n▶ [TIER 1] Feature Coverage — File & Asset Presence (5 checks / doc)")
        for doc_id, spec in targets.items():
            print(f"  Checking Document [{doc_id}] ({spec['stream_name']}):")
            run_tier_1(doc_id, spec, report)
            doc_results = [r for r in report.results if r.doc_id == doc_id and r.tier == 1]
            for r in doc_results:
                sym = "✔ PASS" if r.status == "PASS" else ("⚠ SKIP" if r.status == "SKIP" else "✖ FAIL")
                print(f"    {sym}: {r.check_id} {r.name}: {r.message}")

    # Execute Tier 2
    if 2 in tiers_to_run:
        print("\n▶ [TIER 2] Boundary & Corner Cases — Points Split, Exercise Counts & Limits")
        for doc_id, spec in targets.items():
            print(f"  Checking Document [{doc_id}] ({spec['stream_name']}):")
            run_tier_2(doc_id, spec, report, fast=args.fast)
            doc_results = [r for r in report.results if r.doc_id == doc_id and r.tier == 2]
            for r in doc_results:
                sym = "✔ PASS" if r.status == "PASS" else ("⚠ SKIP" if r.status == "SKIP" else "✖ FAIL")
                print(f"    {sym}: {r.check_id} {r.name}: {r.message}")

    # Execute Tier 3
    if 3 in tiers_to_run:
        print("\n▶ [TIER 3] Cross-Feature Combinations & Schema Validation")
        for doc_id, spec in targets.items():
            print(f"  Checking Document [{doc_id}] ({spec['stream_name']}):")
            run_tier_3(doc_id, spec, report)
            doc_results = [r for r in report.results if r.doc_id == doc_id and r.tier == 3]
            for r in doc_results:
                sym = "✔ PASS" if r.status == "PASS" else ("⚠ SKIP" if r.status == "SKIP" else "✖ FAIL")
                print(f"    {sym}: {r.check_id} {r.name}: {r.message}")

    # Execute Tier 4
    if 4 in tiers_to_run:
        print("\n▶ [TIER 4] Real-World Acceptance & Platform Integration")
        for doc_id, spec in targets.items():
            print(f"  Building & Verifying Document [{doc_id}] ({spec['stream_name']}):")
            run_tier_4_document(doc_id, spec, report)
            doc_results = [r for r in report.results if r.doc_id == doc_id and r.tier == 4]
            for r in doc_results:
                sym = "✔ PASS" if r.status == "PASS" else ("⚠ SKIP" if r.status == "SKIP" else "✖ FAIL")
                print(f"    {sym}: {r.check_id} {r.name}: {r.message}")

        print("  Running Platform Test Suites:")
        run_tier_4_platform_suites(report)
        plat_results = [r for r in report.results if r.doc_id == "platform" and r.tier == 4]
        for r in plat_results:
            sym = "✔ PASS" if r.status == "PASS" else ("⚠ SKIP" if r.status == "SKIP" else "✖ FAIL")
            print(f"    {sym}: {r.check_id} {r.name}: {r.message}")

    report.end_time = time.time()
    elapsed = report.end_time - report.start_time

    # Summary
    print("\n" + "=" * 70)
    print("                      TEST SUITE SUMMARY")
    print("=" * 70)
    print(f"  Total Checks:    {report.total}")
    print(f"  Passed:          {report.passed}")
    print(f"  Failed / Error:  {report.failed}")
    print(f"  Skipped:         {report.skipped}")
    print(f"  Duration:        {elapsed:.2f}s")
    print("=" * 70)

    # Optional JSON Report
    if args.json_report:
        report_path = Path(args.json_report)
        report_path.parent.mkdir(parents=True, exist_ok=True)
        report_path.write_text(json.dumps(report.to_dict(), indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"JSON test report saved to: {report_path.resolve()}")

    return 0 if report.failed == 0 else 1

if __name__ == "__main__":
    sys.exit(main())
