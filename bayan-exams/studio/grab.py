# -*- coding: utf-8 -*-
"""يحفظ وثيقة استُخرجت من محادثة عامل دون إعادة كتابتها: يقرأها من سجل الجلسة نفسها.

في أداة المتصفح: javascript_tool يُرجع  '@@وسم@@' + نص كتلة الشيفرة + '@@END@@' + ' '.repeat(60000)
الحشو يجعل النتيجة تتجاوز حد الأداة فتُحفظ في ملف tool-results ولا تدخل سياق المنسّق أصلاً.
ثم:  python studio/grab.py <ملف النتيجة .txt أو سجل الجلسة .jsonl> وسم studio/inbox/p1/ملف.tex
"""
import json, pathlib, sys


def strings(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, dict):
        for v in o.values():
            yield from strings(v)
    elif isinstance(o, list):
        for v in o:
            yield from strings(v)


def main():
    src, tag, out = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3])
    files = [src] if src.is_file() else sorted(src.rglob("*.jsonl"), key=lambda p: p.stat().st_mtime)
    start, end, found = f"@@{tag}@@", "@@END@@", None
    for f in files:
        body = f.read_text(encoding="utf-8", errors="replace")
        for line in (body.splitlines() if f.suffix == ".jsonl" else [body]):
            if start not in line:
                continue
            for s in strings(json.loads(line)):
                s = s.strip()
                if not (s.startswith('"' + start) or s.startswith(start)):
                    continue
                if s.startswith('"'):                    # نتيجة JavaScript مرمّزة JSON
                    s = json.JSONDecoder().raw_decode(s)[0]
                if end in s:
                    found = s[len(start):s.index(end)]
    if not found or not ("\\documentclass" in found or "%%ENDSOL" in found):  # وثيقة كاملة أو كتل تمارين
        sys.exit(f"لم يُعثر على وثيقة بالوسم {tag}")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(found.replace(" ", " "), encoding="utf-8")
    print("saved", out, len(found))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
