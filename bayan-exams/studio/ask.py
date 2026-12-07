# -*- coding: utf-8 -*-
"""يركّب نص الطلب من قالب ودفعة.

python studio/ask.py p1 gemini-serie            → build/studio/p1-gemini-serie.txt
python studio/ask.py p1 contre --doc ملف.tex    → طلب تدقيق خصم لوثيقة كتبها العامل الآخر
"""
import argparse, json, pathlib, re

STUDIO = pathlib.Path(__file__).resolve().parent
OUT = STUDIO.parent / "build" / "studio"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("batch")
    ap.add_argument("job")
    ap.add_argument("--doc")
    a = ap.parse_args()
    b = json.loads((STUDIO / "batches" / f"{a.batch}.json").read_text(encoding="utf-8"))
    job = {"prompt": "contre-expertise"} if a.job == "contre" else b["jobs"][a.job]
    text = (STUDIO / "prompts" / f"{job['prompt']}.md").read_text(encoding="utf-8")
    values = {k: v for k, v in b.items() if k != "jobs"} | job
    values["CONTRAT"] = (STUDIO / "prompts" / "contrat.md").read_text(encoding="utf-8")
    if a.doc:
        values["DOC"] = pathlib.Path(a.doc).read_text(encoding="utf-8")
    text = re.sub(r"\{\{(\w+)\}\}", lambda m: values[m.group(1)], text)
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f"{a.batch}-{a.job}.txt"
    out.write_text(text, encoding="utf-8")
    print(out, len(text))


if __name__ == "__main__":
    main()
