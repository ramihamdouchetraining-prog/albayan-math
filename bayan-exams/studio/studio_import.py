# -*- coding: utf-8 -*-
"""استوديو البيان: يفحص تسليم عامل (وثيقة LaTeX حرّة) ويحوّله إلى قالب في المكتبة.

python studio/studio_import.py studio/inbox/p1/x.tex --meta studio/inbox/p1/x.json [--check]

  --meta   بطاقة الوثيقة (حقول meta.json: id, title, level, stream, term, type, chapters, summary, difficulty)
  --check  فحص فقط دون كتابة القالب

الوثيقة تُنشر كما صمّمها العامل (المسار المفتوح)، والتمارين المعلَّمة بـ %%EXO … %%SOL تُنسخ
إلى bank.tex بصيغة الصنف الموحّد فتدخل مُركِّب المواضيع. تُفحص تمارين البنك كما سيركّبها المُركِّب:
normexo.js ثم XeLaTeX بالخيار murakkab.

reviewed لا يُكتب true إلا بخيار --verified، ولا يُستعمل إلا بعد حلّ مستقل للتمارين.
"""
from __future__ import annotations

import argparse, json, os, re, shutil, subprocess, sys
from pathlib import Path

STUDIO = Path(__file__).resolve().parent
ROOT = STUDIO.parent
TEMPLATES, LATEX = ROOT / "templates", ROOT / "latex"
PLATFORM = ROOT.parent / "Rami_Hamdouche_1AS_Term1" / "bayan-platform"
WORK = ROOT / "build" / "studio"

FORBIDDEN = [r"\\includegraphics", r"\\input\b", r"\\include\b", r"\\write18", r"\\openout", r"\\openin",
             r"\\directlua", r"\\catcode", r"\{minted\}", r"remember picture\s*,\s*shell"]
# أنماط خارج المنهاج حسب المستوى (تنبيه يقرّره المراجِع)
OUT_OF_SCOPE = {"1AS": [r"\\Delta(?![a-zA-Z])", r"المشتق", r"[fgh]'\s*\(", r"\\lim(?![a-zA-Z])", r"النهاية", r"المميّ?ز"],
                # الفصل الأول للشعب العلمية حسب التدرّج الافتراضي (js/bac/book.js): حتى الدالة الأسية
                "3AS-T1": [r"\\ln(?![a-zA-Z])", r"\\log(?![a-zA-Z])", r"اللوغاريتم", r"\\int(?![a-zA-Z])", r"(?:دالة|دوال|الدالة|الدوال) الأصلية",
                           r"لوبيتال", r"\\mathbb\{C\}"]}
BODY_ENVS = {"enumerate", "itemize", "center", "tabular", "tikzpicture", "axis", "LTR", "align", "align*",
             "equation", "equation*", "cases", "array", "pmatrix", "vmatrix","scope", "aligned", "gather*", "matrix", "split"}
EXO = re.compile(r"^[ \t]*%%EXO\b([^\n]*)\n(.*?)^[ \t]*%%ENDEXO[^\n]*$", re.M | re.S)
SOL = re.compile(r"^[ \t]*%%SOL\b[^\n]*\n(.*?)^[ \t]*%%ENDSOL[^\n]*$", re.M | re.S)
ATTR = re.compile(r'(\w+)\s*=\s*(?:"([^"]*)"|(\S+))')


def bac_plain(sol: str) -> str:
    """أوامر العلامات في قالب البكالوريا (studio/bac) تتحول إلى نص عادي في بنك التمارين."""
    sol = re.sub(r"\\bacq\{[^{}]*\}[ \t]*", "", sol)

    def mark(m):
        v = m.group(1).replace(",", "{,}").replace("×", r"\(\times\)")
        return "\\hfill\\textbf{(%s ن)}" % v

    return re.sub(r"\\bacmark\{((?:[^{}]|\{,\})*)\}", mark, sol)


def parse(tex: str) -> list[dict]:
    exos = list(EXO.finditer(tex))
    sols = list(SOL.finditer(tex))
    out = []
    for i, m in enumerate(exos):
        end = exos[i + 1].start() if i + 1 < len(exos) else len(tex)
        sol = next((s.group(1) for s in sols if m.end() <= s.start() < end), "")
        attrs = {k: a or b for k, a, b in ATTR.findall(m.group(1))}
        out.append({**attrs, "body": m.group(2).strip("\n"), "sol": bac_plain(sol.strip("\n"))})
    return out


def custom_names(tex: str) -> tuple[set[str], set[str], set[str]]:
    """أوامر وبيئات وألوان عرّفها العامل في وثيقته (ممنوعة داخل التمارين)."""
    cmds = set(re.findall(r"\\(?:re)?(?:new|provide)command\*?\s*\{?\\([a-zA-Z]+)", tex))
    cmds |= set(re.findall(r"\\def\\([a-zA-Z]+)", tex))
    cmds |= set(re.findall(r"\\NewDocumentCommand\s*\{?\\([a-zA-Z]+)", tex))
    envs = set(re.findall(r"\\(?:new|renew)(?:environment|tcolorbox)\*?(?:\[[^\]]*\])?\{([^}]+)\}", tex))
    envs |= set(re.findall(r"\\NewDocumentEnvironment\{([^}]+)\}", tex))
    cols = set(re.findall(r"\\(?:definecolor|colorlet)\{([^}]+)\}", tex))
    return cmds - {"UseMathForPositioningText"}, envs, cols


MATH = re.compile(r"\\\((.*?)\\\)|\\\[(?![\d.])(.*?)\\\]|\$\$(.*?)\$\$|(?<![\\$])\$(?!\$)(.*?)(?<!\\)\$", re.S)


def math_commas(tex: str) -> tuple[str, int]:
    """الفاصلة العربية «،» داخل صيغة رياضية تختفي من PDF (خط الرياضيات لا يملكها)."""
    count = 0

    def fix(m):
        nonlocal count
        s = m.group(0)
        outside = re.sub(r"\\(text|RL|textarabic|mbox)\{[^{}]*\}", "", s)
        if "،" not in outside:
            return s
        parts = re.split(r"(\\(?:text|RL|textarabic|mbox)\{[^{}]*\})", s)
        for i in range(0, len(parts), 2):
            count += parts[i].count("،")
            parts[i] = parts[i].replace("،", ",")
        return "".join(parts)

    return MATH.sub(fix, tex), count


def braces(s: str) -> int:
    s = re.sub(r"(?<!\\)%.*", "", s)
    s = re.sub(r"\\[{}\\]", "", s)
    return s.count("{") - s.count("}")


def lint(tex: str, exos: list[dict], meta: dict) -> tuple[list[str], list[str]]:
    errors, warns = [], []
    code = re.sub(r"(?<!\\)%.*", "", tex)
    errors += [f"أمر ممنوع: {p}" for p in FORBIDDEN if re.search(p, code)]
    if "\\documentclass" not in code or "\\end{document}" not in code:
        errors.append("الوثيقة غير كاملة")
    if meta["type"] != "ملخص درس":
        if not exos:
            errors.append("لا توجد علامات %%EXO")
        if "BayanSol" not in code:
            errors.append("لا يوجد مفتاح \\BayanSol")
    cmds, envs, cols = custom_names(code)
    for i, e in enumerate(exos, 1):
        if not e["sol"]:
            errors.append(f"تمرين {i}: دون حل")
        for part in ("body", "sol"):
            s = re.sub(r"(?<!\\)%.*", "", e[part])
            if braces(s):
                errors.append(f"تمرين {i} ({part}): أقواس غير متوازنة")
            used = sorted(c for c in cmds if re.search(r"\\%s(?![a-zA-Z])" % c, s))
            if used:
                errors.append(f"تمرين {i} ({part}): أوامر خاصة بالوثيقة: {used}")
            bad_env = sorted(set(re.findall(r"\\begin\{([^}]+)\}", s)) - BODY_ENVS)
            if bad_env:
                warns.append(f"تمرين {i} ({part}): بيئات غير معتادة: {bad_env}")
            bad_col = sorted(c for c in cols if re.search(r"(?<![a-zA-Z])%s(?![a-zA-Z])" % re.escape(c), s))
            if bad_col:
                errors.append(f"تمرين {i} ({part}): ألوان خاصة: {bad_col}")
    if re.search(r"\\mathbf\{[^{}]*\\(Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Phi|Psi|Omega)(?![a-zA-Z])", code):
        errors.append("حرف يوناني كبير داخل \\mathbf: يختفي من PDF (أخرجه من \\mathbf)")
    scope = OUT_OF_SCOPE.get(f"{meta['level']}-T{meta.get('term')}", OUT_OF_SCOPE.get(meta["level"], []))
    for p in scope:
        hits = len(re.findall(p, code))
        if hits:
            warns.append(f"احتمال خروج عن المنهاج: «{p}» ({hits})")
    return errors, warns


def shingles(tex: str, n: int = 6) -> set[tuple]:
    words = re.findall(r"[\u0621-\u064A]{2,}", re.sub(r"[\u064B-\u0652\u0640]", "", tex))
    return {tuple(words[i:i + n]) for i in range(len(words) - n + 1)}


def originality(exos: list[dict], tid: str) -> list[str]:
    """نسبة سلاسل الكلمات الست المشتركة مع أقرب تمرين في بنك المنصة (كشف التكرار لا الأفكار)."""
    bank = json.loads((PLATFORM / "asatida" / "data" / "exercises.json").read_text(encoding="utf-8"))["exercises"]
    others = [(x["id"], shingles(x["tex"].split("\\begin{solution}")[0])) for x in bank if x["doc"] != tid]
    report = []
    for i, e in enumerate(exos, 1):
        mine = shingles(e["body"])
        if not mine:
            continue
        best = max(((len(mine & s) / len(mine), k) for k, s in others), default=(0, "-"))
        report.append(f"تمرين {i}: أقصى تشابه {best[0]:.0%}" + (f" مع {best[1]}" if best[0] > 0.15 else ""))
    return report


def bank_tex(exos: list[dict], meta: dict) -> str:
    parts = [f"% يولّده studio_import.py من {meta['id']}/sujet.tex — لا تعدّله بل أعد الاستيراد",
             "\\documentclass{bayan-exam}", "\\begin{document}", ""]
    for e in exos:
        parts += [f"\\begin{{exercice}}[{e.get('points', '')}][{e.get('title', '')}]", e["body"],
                  "\\begin{solution}", e["sol"], "\\end{solution}", "\\end{exercice}", ""]
    return "\n".join(parts + ["\\end{document}", ""])


def check_murakkab(exos: list[dict], tid: str) -> list[str]:
    """يصرّف كل تمرين وحده كما سيخرج من المُركِّب. يعيد قائمة الإخفاقات."""
    wd = WORK / tid
    wd.mkdir(parents=True, exist_ok=True)
    items = [e["body"] + "\n\\begin{solution}\n" + e["sol"] + "\n\\end{solution}" for e in exos]
    (wd / "items.json").write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
    js = ("const fs=require('fs');const N=require(process.argv[1]);"
          "const a=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));"
          "fs.writeFileSync(process.argv[3],JSON.stringify(a.map(t=>{const r=N.normalize(t);"
          "return typeof r==='string'?r:r.tex})))")
    subprocess.run(["node", "-e", js, str(PLATFORM / "js" / "normexo.js"), str(wd / "items.json"),
                    str(wd / "norm.json")], check=True)
    fails = []
    env = dict(os.environ, TEXINPUTS=f".{os.pathsep}{LATEX}//{os.pathsep}")
    for i, (e, t) in enumerate(zip(exos, json.loads((wd / "norm.json").read_text(encoding="utf-8"))), 1):
        f = wd / f"ex{i}.tex"
        f.write_text("\\documentclass[murakkab,solution]{bayan-exam}\n\\begin{document}\n"
                     f"\\begin{{exercice}}[{e.get('points', '')}][{e.get('title', '')}]\n{t}\n"
                     "\\end{exercice}\n\\end{document}\n", encoding="utf-8")
        r = subprocess.run(["xelatex", "-interaction=nonstopmode", "-halt-on-error", "-no-shell-escape", f.name],
                           cwd=wd, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
        log = (wd / f"ex{i}.log").read_text(encoding="utf-8", errors="replace")
        if r.returncode:
            k = log.find("\n!")
            fails.append(f"تمرين {i}: " + log[k:k + 300].strip())
        elif "Missing character" in log:
            fails.append(f"تمرين {i}: حروف ناقصة في الخط")
        else:
            wide = [float(x) for x in re.findall(r"Overfull \\hbox \(([\d.]+)pt", log)]
            if wide and max(wide) > 15:
                fails.append(f"تمرين {i}: تنبيه — سطر يتجاوز العرض بـ {max(wide):.0f}pt")
    return fails


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("raw")
    ap.add_argument("--meta", required=True)
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--verified", action="store_true")
    a = ap.parse_args()
    meta = json.loads(Path(a.meta).read_text(encoding="utf-8"))
    tex = Path(a.raw).read_text(encoding="utf-8").replace("\r\n", "\n")
    if "UseMathForPositioningText" not in tex:
        tex = re.sub(r"(\\documentclass[^\n]*\n)", r"\1\\providecommand\\UseMathForPositioningText{}" + "\n", tex, 1)
    tex, n = re.subn(r"\\setmainlanguage\{arabic\}", lambda m: r"\setmainlanguage[numerals=maghrib]{arabic}", tex)
    if n:
        print(" ~ صُحّح: الأرقام المغاربية (numerals=maghrib)")
    tex, n = math_commas(tex)
    if n:
        print(f" ~ صُحّح: فاصلة عربية داخل صيغة رياضية ({n})")
    exos = parse(tex)
    errors, warns = lint(tex, exos, meta)
    print(f"== {meta['id']}: {len(exos)} تمارين")
    for e in errors:
        print(" ✗", e)
    for w in warns:
        print(" !", w)
    if exos:
        for line in originality(exos, meta["id"]):
            print("  ", line)
        for f in check_murakkab(exos, meta["id"]):
            print(" ✗ المُركِّب:", f)
            if "تنبيه" not in f:
                errors.append(f)
    if errors:
        sys.exit(f"رُفض: {len(errors)} خطأ")
    if a.check:
        return
    d = TEMPLATES / meta["id"]
    d.mkdir(exist_ok=True)
    (d / "sujet.tex").write_text(tex, encoding="utf-8")
    if exos:
        (d / "bank.tex").write_text(bank_tex(exos, meta), encoding="utf-8")
    full = {"lang": "ar", "difficulty": 2, "design": "classique", "duration": "ساعة",
            **meta, "open": True, "main": "sujet.tex", "engine": "xelatex", "reviewed": a.verified}
    if exos:
        full["corrigeToggle"] = "\\def\\BayanSol{1}"
    (d / "meta.json").write_text(json.dumps(full, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(" + القالب:", d)


if __name__ == "__main__":
    main()
