# -*- coding: utf-8 -*-
"""Milestone 2 Enrichment Runner: Injects 250 graded model exercises, updates catalog streams, and compiles previews."""

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "asatida" / "data"
EXERCISES_PATH = DATA_DIR / "exercises.json"
CATALOG_PATH = DATA_DIR / "catalog.json"
EXO_PREVIEWS_SCRIPT = BASE_DIR.parent.parent / "bayan-exams" / "tools" / "exo_previews.py"

# Import all enrichment modules
from tools.enrichment.enrich_4am import EXERCISES_4AM
from tools.enrichment.enrich_1as import EXERCISES_1AS
from tools.enrichment.enrich_2as import EXERCISES_2AS
from tools.enrichment.enrich_3as import EXERCISES_3AS

ALL_NEW_EXERCISES = EXERCISES_4AM + EXERCISES_1AS + EXERCISES_2AS + EXERCISES_3AS


def run_injection():
    print(f"=== Starting Curriculum Bank Enrichment ===")
    print(f"New exercises to inject: {len(ALL_NEW_EXERCISES)}")
    print(f"  - 4AM: {len(EXERCISES_4AM)}")
    print(f"  - 1AS: {len(EXERCISES_1AS)}")
    print(f"  - 2AS: {len(EXERCISES_2AS)}")
    print(f"  - 3AS: {len(EXERCISES_3AS)}")

    # Load current exercises.json
    with open(EXERCISES_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    print(f"  Loaded exercises.json with {len(data.get('exercises', []))} exercises")

    existing_exos = data.get("exercises", [])
    existing_ids = {e["id"] for e in existing_exos}

    added = 0
    skipped = 0
    for ex in ALL_NEW_EXERCISES:
        doc_id = ex["doc"]
        n = ex["n"]
        exo_id = f"{doc_id}#{n}"
        if exo_id in existing_ids:
            skipped += 1
            continue

        body = ex["tex"].strip("\n")

        # Compute question count: count \item outside solution
        body_no_sol = re.sub(r"\\begin\{solution\}.*?\\end\{solution\}", "", body, flags=re.S)
        body_no_sol = re.sub(r"\\begin\{hall\}.*?\\end\{hall\}", "", body_no_sol, flags=re.S)
        items = re.findall(r"\\item\b", body_no_sol)
        n_q = max(1, len(items))

        # Kind determination
        head300 = ex.get("title", "") + body[:300]
        kind = ("qcm" if re.search(r"اختيار من متعدد|QCM", head300) else
                "vf" if re.search(r"صحيح أم خطأ|بصحيح أو خطأ|«صحيح» أو «خطأ»|Vrai ou faux", head300) else "")

        has_sol = "\\begin{solution}" in body or "\\begin{hall}" in body
        fig = bool(re.search(r"tikzpicture|tkzTab|begin\{axis\}", body))

        clean_ex = {
            "id": exo_id,
            "doc": doc_id,
            "n": n,
            "points": ex.get("points", "05"),
            "title": ex.get("title", ""),
            "fig": fig,
            "kind": kind,
            "questions": n_q,
            "hasSolution": has_sol,
            "chapters": ex.get("chapters", [])[:4],
            "tex": body
        }
        existing_exos.append(clean_ex)
        existing_ids.add(exo_id)
        added += 1

    print(f"Added {added} new exercises (total now: {len(existing_exos)})")

    # Update streams for broadened documents
    stream_updates = {
        "2as-serie-mutatalyat": "علوم تجريبية / رياضيات / تقني رياضي / تسيير واقتصاد / آداب وفلسفة",
        "2as-t1-ikhtibar-dawal": "علوم تجريبية / آداب وفلسفة",
        "2as-serie-ishtiqaq": "علوم تجريبية / رياضيات / تقني رياضي",
        "3as-serie-ousiya-log": "علوم تجريبية / رياضيات / تقني رياضي",
    }
    for doc_id, stream_val in stream_updates.items():
        if doc_id in data["docs"]:
            data["docs"][doc_id]["stream"] = stream_val

    # Save exercises.json
    with open(EXERCISES_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print("  Saved updated exercises.json")

    # Update catalog.json
    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        cat_data = json.load(f)

    for template in cat_data.get("templates", []):
        t_id = template.get("id")
        if t_id in stream_updates:
            template["stream"] = stream_updates[t_id]

    with open(CATALOG_PATH, "w", encoding="utf-8") as f:
        json.dump(cat_data, f, ensure_ascii=False, indent=2)
    print("  Saved updated catalog.json")

    # If new exercises were added or previews need syncing, run exo_previews.py
    missing_previews = any("img" not in ex for ex in existing_exos)
    if added > 0 or missing_previews:
        print("  Synchronizing previews via exo_previews.py...")
        if EXO_PREVIEWS_SCRIPT.exists():
            subprocess.run([sys.executable, str(EXO_PREVIEWS_SCRIPT)], check=True)

    print(f"=== Injection Complete. Total exercises: {len(existing_exos)} ===")


if __name__ == "__main__":
    run_injection()
