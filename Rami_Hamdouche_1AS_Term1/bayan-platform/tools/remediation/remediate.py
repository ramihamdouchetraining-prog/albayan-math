# -*- coding: utf-8 -*-
"""
Main Milestone 1 Remediation Engine (R1).
Executes:
1. Extraction & connection of 60 solutions for 1AS books from \\begin{hall} blocks.
2. Connection of 40 solutions for 3AS BAC book documents.
3. Standardizing all 231 empty-point exercises.
4. Curating superficial / short exercises into rich multi-step exam questions.
5. Recalculating question counts and verifying schema validity.
"""

import json
import os
import re
from pathlib import Path

from .points_map_data import get_standardized_point
from .curated_exos_data import CURATED_EXERCISES
from .bac_solutions_data import BAC_SOLUTIONS
try:
    from .enriched_solutions_data import ENRICHED_SOLUTIONS
except ImportError:
    from tools.remediation.enriched_solutions_data import ENRICHED_SOLUTIONS

PLATFORM_DIR = Path(__file__).resolve().parent.parent.parent
EXERCISES_PATH = PLATFORM_DIR / "asatida" / "data" / "exercises.json"
TEMPLATES_DIR = PLATFORM_DIR / "asatida" / "t"


def extract_hall_solutions(sujet_path: Path) -> list[str] | None:
    if not sujet_path.exists():
        return None
    content = sujet_path.read_text(encoding="utf-8")
    hall = re.search(r"\\begin\{hall\}(?:\[.*?\])?(.*?)\\end\{hall\}", content, re.S)
    if not hall:
        return None
    hbody = hall.group(1).strip()
    khatwa_matches = list(re.finditer(r"\\khatwa\{([^}]+)\}", hbody))
    if len(khatwa_matches) != 3:
        return None
    sols = []
    for i in range(3):
        start = khatwa_matches[i].start()
        end = khatwa_matches[i + 1].start() if i < 2 else len(hbody)
        sols.append(hbody[start:end].strip())
    return sols


def count_questions(tex: str) -> int:
    # Remove solution block
    clean_tex = re.sub(r"\\begin\{solution\}.*?\\end\{solution\}", "", tex, flags=re.S)
    clean_tex = re.sub(r"\\begin\{hall\}.*?\\end\{hall\}", "", clean_tex, flags=re.S)
    items = re.findall(r"\\item\b", clean_tex)
    if items:
        return len(items)
    # Fallback: check numbered items like "1)" or "1." or "أ)"
    sub_q = re.findall(r"(?:^|\s)(?:\d+[\.\)]|[أ-ي][\.\)])", clean_tex)
    return max(1, len(sub_q))


def run_remediation():
    print("==================================================")
    print("Starting Milestone 1 Remediation (R1)...")
    print("==================================================")

    data = json.loads(EXERCISES_PATH.read_text(encoding="utf-8"))
    exercises = data["exercises"]
    print(f"Loaded {len(exercises)} exercises from exercises.json.")

    # ---------------- 1. Remediate 1AS Book Solutions (60 exercises) ----------------
    sol_1as_count = 0
    for prefix in ["1as-kitab-t1", "1as-kitab-t2"]:
        for n in range(1, 11):
            doc_id = f"{prefix}-{n:02d}"
            sujet_path = TEMPLATES_DIR / doc_id / "sujet.tex"
            sols = extract_hall_solutions(sujet_path)
            if not sols:
                print(f"WARNING: Could not extract 3 solutions for {doc_id}!")
                continue
            for ex in exercises:
                if ex["doc"] == doc_id and 1 <= ex["n"] <= 3:
                    sol_body = sols[ex["n"] - 1]
                    sol_body = re.sub(r"(?<!\\leavevmode)\\radarnuqta", r"\\leavevmode\\radarnuqta", sol_body)
                    # Append solution if not already present
                    if "\\begin{solution}" not in ex["tex"]:
                        ex["tex"] = ex["tex"].strip() + f"\n\\begin{{solution}}\n{sol_body}\n\\end{{solution}}"
                    else:
                        ex["tex"] = re.sub(r"(?<!\\leavevmode)\\radarnuqta", r"\\leavevmode\\radarnuqta", ex["tex"])
                    ex["hasSolution"] = True
                    sol_1as_count += 1
    print(f"[Task 1A] Connected solutions for {sol_1as_count} 1AS book exercises.")

    # ---------------- 2. Remediate 3AS BAC Book Solutions (40 exercises) ----------------
    sol_3as_count = 0
    for ex in exercises:
        eid = ex["id"]
        if eid in BAC_SOLUTIONS:
            sol_body = BAC_SOLUTIONS[eid].strip()
            if "\\begin{solution}" not in ex["tex"]:
                ex["tex"] = ex["tex"].strip() + f"\n\\begin{{solution}}\n{sol_body}\n\\end{{solution}}"
            ex["hasSolution"] = True
            sol_3as_count += 1
    print(f"[Task 1B] Connected solutions for {sol_3as_count} 3AS BAC book exercises.")

    # ---------------- 3. Curate Superficial / Short Exercises (23 exercises) ----------------
    curated_count = 0
    for ex in exercises:
        eid = ex["id"]
        if eid in CURATED_EXERCISES:
            cur = CURATED_EXERCISES[eid]
            ex["title"] = cur["title"]
            ex["points"] = cur["points"]
            ex["tex"] = cur["tex"]
            ex["hasSolution"] = True
            curated_count += 1
    print(f"[Task 3] Curated and enriched {curated_count} superficial exercises into multi-step problems.")

    # ---------------- 3B. Inject Model Enriched Solutions (Streams 1-4) ----------------
    enriched_count = 0
    for ex in exercises:
        eid = ex["id"]
        if eid in ENRICHED_SOLUTIONS:
            new_sol = ENRICHED_SOLUTIONS[eid].strip()
            # Strip any accidental outer \begin{solution}...\end{solution} from new_sol
            m_outer = re.match(r"^\\begin\{solution\}\s*(.*?)\s*\\end\{solution\}$", new_sol, re.S)
            if m_outer:
                new_sol = m_outer.group(1).strip()
            sol_block = f"\\begin{{solution}}\n{new_sol}\n\\end{{solution}}"
            clean_tex = re.sub(r"\s*\\begin\{solution\}.*?\\end\{solution\}", "", ex["tex"], flags=re.S)
            ex["tex"] = clean_tex.rstrip() + f"\n{sol_block}"
            ex["hasSolution"] = True
            enriched_count += 1
    print(f"[Task 3B] Injected {enriched_count} model enriched solutions across Streams 1-4.")

    # ---------------- 4. Standardize Missing Points (231 exercises) ----------------
    standardized_pts_count = 0
    for ex in exercises:
        if not ex.get("points") or ex["points"].strip() == "":
            std_pt = get_standardized_point(ex["doc"], ex["n"], ex.get("points", ""))
            ex["points"] = std_pt
            standardized_pts_count += 1
    print(f"[Task 2] Standardized missing points for {standardized_pts_count} exercises.")

    # ---------------- 5. Recalculate Question Counts & Verify ----------------
    for ex in exercises:
        ex["questions"] = count_questions(ex["tex"])
        # Ensure kind is consistent
        clean_text = ex["title"] + ex["tex"][:300]
        if re.search(r"اختيار من متعدد|QCM", clean_text):
            ex["kind"] = "qcm"
        elif re.search(r"صحيح أم خطأ|بصحيح أو خطأ|«صحيح» أو «خطأ»|Vrai ou faux", clean_text):
            ex["kind"] = "vf"
        else:
            ex["kind"] = ""

    # Check stats
    no_sol = [e for e in exercises if not e.get("hasSolution")]
    no_pts = [e for e in exercises if not e.get("points")]
    short = [e for e in exercises if len(e.get("tex", "")) < 250]
    one_q = [e for e in exercises if e.get("questions", 0) <= 1]

    print("\n--- Diagnostic Stats After Remediation ---")
    print(f"Total exercises: {len(exercises)}")
    print(f"Exercises with hasSolution == False: {len(no_sol)}")
    print(f"Exercises with empty points: {len(no_pts)}")
    print(f"Short exercises (<250 chars): {len(short)}")
    print(f"Exercises with questions <= 1: {len(one_q)}")

    # Write back to exercises.json
    EXERCISES_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Successfully saved updated exercises to {EXERCISES_PATH}.")


if __name__ == "__main__":
    run_remediation()
