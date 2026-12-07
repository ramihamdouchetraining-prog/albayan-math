# -*- coding: utf-8 -*-
"""يركّب ورقة بكالوريا تجريبية كاملة (موضوعان، 3 صفحات لكل منهما) من ملفين فيهما تمارين العاملين.

python studio/bac/assemble.py studio/inbox/p9/paper.json studio/inbox/p9/paper-final.tex

paper.json: {"pages": 1 أو 2 أو 3 (لكل موضوع)، "exos": عدد التمارين (4 افتراضاً)،
            "single": true لاختبار بموضوع واحد، "macros": {"bacexamtitle": "…"} لتغيير نصوص الرأس،
            "stream": "تقني رياضي", "duration": "04 سا و 30 د",
             "sujets": [{"file": "a.tex", "size": [12, 19], "solsize": [10.5, 16]}, ...]}
ملف كل موضوع: بعدد التمارين كتلُ %%EXO … %%ENDEXO يتبع كلاً منها %%SOL … %%ENDSOL (ما خارجها يُهمل).
سطر «%%PAGE» بين الكتل أو داخل متن تمرين يفرض صفحة جديدة في ورقة الموضوع.
"""
import json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
NAMES = ["الأول", "الثاني"]
ORD = ["الأول", "الثاني", "الثالث", "الرابع"]
BLOCK = re.compile(r"^(%%PAGE)[^\n]*$|^%%EXO\b([^\n]*)\n(.*?)^%%ENDEXO[^\n]*$\s*^%%SOL[^\n]*\n(.*?)^%%ENDSOL[^\n]*$",
                   re.M | re.S)


def size(pair):
    return "\\fontsize{%s}{%s}\\selectfont" % tuple(pair)


def main():
    cfg_path, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    head = (HERE / "head.tex").read_text(encoding="utf-8")
    head = head.replace("\\newcommand\\bacstream{تقني رياضي}", "\\newcommand\\bacstream{%s}" % cfg["stream"])
    per = cfg.get("pages", 3)
    head = head.replace("\\newcommand\\bacpagestext{(03) صفحات}",
                        "\\newcommand\\bacpagestext{%s}" % {1: "(01) صفحة واحدة", 2: "(02) صفحتين", 3: "(03) صفحات"}[per])
    single, count = cfg.get("single", False), cfg.get("exos", 4)
    macros = "".join("\\renewcommand\\%s{%s}\n" % kv for kv in cfg.get("macros", {}).items())
    parts = [head, macros, "\\begin{document}"]

    def only(mode, text):
        cond = "\\ifdefined\\BayanSol\n%s\n\\fi" if mode == "sol" else "\\ifdefined\\BayanSol\\else\n%s\n\\fi"
        parts.append(cond % text)

    for k, s in enumerate(cfg["sujets"]):
        name = NAMES[k]
        tex = (cfg_path.parent / s["file"]).read_text(encoding="utf-8").replace("\r\n", "\n")
        if k:
            parts.append("\\newpage")
        else:
            only("sujet", "\\bacentete{%s}%s" % (cfg["duration"], "" if single else "\n\\bacchoix"))
        body = size(s.get("size", [12, 19])) + s.get("extra", "")
        line = "{\\centering\\bachead\\bfseries\\normalsize %s\\par}\\vskip3pt"
        if single:
            title = line % ("يحتوي الموضوع على " + "\\bacpagestext")
        elif per == 1:
            title = ("{\\centering\\bachead\\bfseries\\Large الموضوع %s\\par}\\vskip-1pt\n" % name
                     + line % ("يحتوي الموضوع %s على \\bacpagestext\\ (الصفحة %d من 2)" % (name, k + 1)))
        else:
            title = "\\bactitresujet{%s}{%d}{%d}{%d}" % (name, per * k + 1, per * k + per, 2 * per)
        only("sujet", title + "\n" + body)
        only("sol", "\\renewcommand\\bacsujetname{%s}\n%s" % (name, size(s.get("solsize", [10.5, 16]))))
        n = 0
        for m in BLOCK.finditer(tex):
            if m.group(1):
                only("sujet", "\\newpage")
                continue
            attrs, exo, answer = m.group(2), m.group(3).rstrip(), m.group(4).rstrip()
            if n >= count:
                sys.exit(f"الموضوع {name}: أكثر من {count} تمارين")
            pts = re.search(r"points=\"?(\d+)", attrs).group(1).zfill(2)
            # علامتا %% تعليقان: يقرأهما studio_import، والشرط يختار ما يُطبع
            only("sujet", "\\bacexo{%s}{%s}\n%%%%EXO%s\n%s\n%%%%ENDEXO" % (ORD[n], pts, attrs, exo))
            only("sol", "\\bacsolexo{%s}{%s}\n%%%%SOL\n%s\n%%%%ENDSOL" % (ORD[n], pts, answer))
            n += 1
        if n != count:
            sys.exit(f"الموضوع {name}: {n} تمارين بدل {count}")
        only("sujet", "\\bacfin{%s}" % ("" if single else name))
    parts.append("\\end{document}\n")
    out.write_text("\n".join(parts), encoding="utf-8")
    print(out)


if __name__ == "__main__":
    main()
