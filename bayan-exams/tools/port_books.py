#!/usr/bin/env python3
"""نقل مواضيع كتب «البيان» إلى مكتبة المواضيع (templates/).

المصادر (مسارات نسبية إلى V12/):
  * Rami_Hamdouche_1AS_Term1/exams/exam_NN.tex  و  Term2  → 20 اختباراً للسنة الأولى بحلول مفصّلة
  * Rami_Hamdouche_BAC_3AS_v13/exams/exam_{se,tm,m}_NN.tex → أوراق بكالوريا تجريبية (موضوعان للاختيار)
  * Rami_Hamdouche_BAC_3AS_v13/standard_models/sm_<محور>_*.tex → سلاسل «نماذج البكالوريا» حسب المحور

لا يُعدَّل أي ملف في الكتب: نقرأ فقط ونكتب في templates/. أوامر الكتب (\\nuqta، \\khatwa، hall…)
معرّفة في طبقة التوافق آخر latex/bayan-exam.cls، لذلك يُنقل المتن كما هو تقريباً.

الاستعمال:  python tools/port_books.py            (يكتب/يحدّث القوالب المنقولة)
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # bayan-exams/
V12 = ROOT.parent
T = ROOT / "templates"
BOOK1 = {1: V12 / "Rami_Hamdouche_1AS_Term1", 2: V12 / "Rami_Hamdouche_1AS_Term2"}
BAC = V12 / "Rami_Hamdouche_BAC_3AS_v13"

ORD = ["", "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر"]
TERM = {1: "الفصل الأول", 2: "الفصل الثاني", 3: "الفصل الثالث"}
# تناوب التصاميم والألوان حتى لا تتشابه الوثائق المنقولة
DESIGNS = ["classique", "couleur", "cadre", "couleur", "classique", "cadre"]
THEMES = ["0E7C86", "7A1F3D", "1565C0", "2E7D4F", "6A1B9A", "A4462A", "283593", "00695C", "5D4037", "37474F"]
TRACK = {"trackRescue": 1, "trackMastery": 2, "trackElite": 3}
TRACK_AR = {1: "مسار التدارك", 2: "مسار التحكّم", 3: "مسار التميّز"}

HEADER = """%% =====================================================================
%%  مكتبة البيان للمواضيع — {what}
%%  المصدر: {source}
%%  صرّف بـ XeLaTeX. لإظهار الحل وسلّم التنقيط: صرّف الملف corrige.tex
%%  غيّر اسم المؤسسة واسمك أدناه؛ والتصميم من خيارات \\documentclass:
%%    classique | couleur | cadre | colonnes | bac   (و \\theme{{HEX}} للون)
%% =====================================================================
"""


# ------------------------------------------------------------------ أدوات تحليل
def read_args(s: str, i: int, n: int, optional: bool = False):
    """يقرأ [اختياري] ثم n وسيطاً بين أقواس معقوفة متوازنة ابتداءً من الموضع i."""
    opt = None
    while i < len(s) and s[i] in " \t":
        i += 1
    if optional and i < len(s) and s[i] == "[":
        j = s.index("]", i)
        opt, i = s[i + 1:j], j + 1
    args = []
    for _ in range(n):
        while s[i] in " \t\n":
            i += 1
        assert s[i] == "{", s[i:i + 40]
        depth, j = 0, i
        while True:
            if s[j] == "{" and s[j - 1] != "\\":
                depth += 1
            elif s[j] == "}" and s[j - 1] != "\\":
                depth -= 1
                if depth == 0:
                    break
            j += 1
        args.append(s[i + 1:j])
        i = j + 1
    return opt, args, i


def env_body(s: str, env: str, start: int = 0):
    """يعيد (الوسيط الاختياري، المتن، موضع النهاية) لأول بيئة env بعد start، أو None."""
    b = s.find("\\begin{" + env + "}", start)
    if b < 0:
        return None
    i = b + len("\\begin{" + env + "}")
    opt = None
    if s[i:i + 1] == "[":
        j = s.index("]", i)
        opt, i = s[i + 1:j], j + 1
    e = s.index("\\end{" + env + "}", i)
    return opt, s[i:e].strip("\n"), e + len("\\end{" + env + "}")


def strip_comment_header(s: str) -> str:
    lines = s.splitlines()
    while lines and (lines[0].startswith("%") or not lines[0].strip()):
        lines.pop(0)
    return "\n".join(lines)


def points(raw: str | None) -> str:
    """«04.5 نقاط» → 4.5 ؛ «06 نقاط» → 6"""
    if not raw:
        return ""
    m = re.search(r"\d+(?:[.,]\d+)?", raw)
    if not m:
        return ""
    v = float(m.group(0).replace(",", "."))
    return str(int(v)) if v == int(v) else str(v)


def convert_exercises(s: str):
    """يحوّل bacexercise إلى exercice ويجمع المحاور ومستوى الصعوبة."""
    topics, level = [], 0
    out, i = [], 0
    tag = "\\begin{bacexercise}"
    while True:
        k = s.find(tag, i)
        if k < 0:
            out.append(s[i:])
            break
        out.append(s[i:k])
        opt, (title, topic, badge), j = read_args(s, k + len(tag), 3, optional=True)
        topic = topic.strip()
        topics.append(topic)
        for name, lv in TRACK.items():
            if name in badge:
                level = max(level, lv)
        out.append(f"\\begin{{exercice}}[{points(opt)}][{topic}]")
        i = j
    body = "".join(out).replace("\\end{bacexercise}", "\\end{exercice}")
    return body, topics, level


def clean(s: str) -> str:
    s = re.sub(r"\\label\{[^}]*\}", "", s)
    s = re.sub(r"\\(clearpage|bacendofsubject|bacinteha|bacturnpage|baciqlib)\b", "", s)
    return re.sub(r"\n{3,}", "\n\n", s).strip("\n")


def write(tid: str, tex: str, meta: dict, corrige_note: str):
    d = T / tid
    d.mkdir(parents=True, exist_ok=True)
    # الصور المرجعية في الكتاب (assets/…) تُنسخ بجانب الموضوع، فيصير الملف مستقلاً داخل ZIP و Overleaf
    for name in set(re.findall(r"\{assets/([^}]+)\}", tex)):
        src = BAC / "assets" / name
        if src.exists():
            (d / name).write_bytes(src.read_bytes())
    tex = tex.replace("{assets/", "{")
    # \input نحو ملفات أخرى من الكتاب (نماذج منقولة أصلاً في سلاسلها الخاصة) لا معنى له هنا
    tex = re.sub(r"^.*\\input\{(standard_models|chapters|exams)/[^}]*\}.*\n?", "", tex, flags=re.M)
    (d / "sujet.tex").write_text(tex, encoding="utf-8")
    (d / "corrige.tex").write_text(
        f"% {corrige_note}\n% صرّف هذا الملف بـ XeLaTeX (في Overleaf: Menu > Main document > corrige.tex)\n"
        "\\PassOptionsToClass{solution}{bayan-exam}\n\\input{sujet}\n", encoding="utf-8")
    (d / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("  +", tid)


def preamble(design: str, k: int, *, etab="ثانوية", niveau, duree, titre, extra="") -> str:
    theme = f"\\theme[E9A93B]{{{THEMES[k % len(THEMES)]}}}\n" if design == "couleur" else ""
    return (f"\\documentclass[{design}]{{bayan-exam}}\n{theme}\n"
            f"\\etablissement{{{etab} ....................................}}\n"
            "\\enseignant{.............................}\n"
            "\\anneescolaire{2026/2025}\n"
            f"\\niveau{{{niveau}}}\n\\duree{{{duree}}}\n{extra}\\titre{{{titre}}}\n\n")


# ------------------------------------------------------------------ 1) اختبارات السنة الأولى
def port_1as():
    k = 0
    for term, book in BOOK1.items():
        for f in sorted((book / "exams").glob("exam_[0-9][0-9].tex")):
            n = int(f.stem[-2:])
            raw = strip_comment_header(f.read_text(encoding="utf-8"))
            h = raw.index("\\bacHeader")
            _, (stream, duree, _coef, _title), j = read_args(raw, h + len("\\bacHeader"), 4)
            body = raw[j:]
            hb = body.find("\\begin{hall}")
            sujet, hall = (body[:hb], body[hb:]) if hb >= 0 else (body, "")
            sujet, topics, lvl = convert_exercises(clean(sujet))
            hall = clean(hall)
            design = DESIGNS[k % len(DESIGNS)]
            titre = f"الاختبار التجريبي {ORD[n]} — {TERM[term]}"
            tid = f"1as-kitab-t{term}-{n:02d}"
            tex = (HEADER.format(what=f"اختبار تجريبي للسنة الأولى ثانوي ({TERM[term]})",
                                 source=f"كتاب «البيان» للسنة الأولى ثانوي — {TERM[term]}، الموضوع التجريبي {n}")
                   + "%% الحل المفصّل (بيئة hall) يظهر في التصحيح فقط، وكذلك علامات \\nuqta.\n"
                   + preamble(design, k, niveau=stream.strip(), duree=duree.strip(), titre=titre)
                   + "\\begin{document}\n\\entete\n\n" + sujet + "\n\n\\finsujet\n\n" + hall + "\n\\end{document}\n")
            lv = lvl or 2
            meta = {
                "id": tid, "title": f"اختبار تجريبي {n} ({TERM[term]}) — " + "، ".join(topics[:2]),
                "level": "1AS", "stream": stream.strip(), "term": term, "type": "اختبار",
                "design": design, "duration": duree.strip(), "chapters": topics, "lang": "ar",
                "difficulty": lv, "source": f"كتاب البيان 1AS — {TERM[term]}",
                "summary": f"من كتاب «البيان» ({TRACK_AR[lv]}): " + "؛ ".join(topics)
                           + ". مع الحل المفصّل خطوة بخطوة، المصائد الشائعة وسلّم التنقيط لكل سؤال.",
            }
            write(tid, tex, meta, "الحل المفصّل وسلّم التنقيط")
            k += 1


# ------------------------------------------------------------------ 2) أوراق البكالوريا التجريبية
BAC_STREAM = {"se": ("علوم تجريبية", "03 سا و30 د"), "tm": ("تقني رياضي", "04 سا و30 د"),
              "m": ("رياضيات", "04 سا و30 د")}
BAC_PAIRS = [("se", ["01", "02"]), ("se", ["03"]), ("tm", ["01", "02"]), ("tm", ["03"]),
             ("m", ["01", "02"]), ("m", ["03", "04"])]


def bac_subject(code: str, num: str):
    raw = strip_comment_header((BAC / "exams" / f"exam_{code}_{num}.tex").read_text(encoding="utf-8"))
    h = raw.index("\\bacHeader")
    _, args, j = read_args(raw, h + len("\\bacHeader"), 4)
    body, topics, _ = convert_exercises(clean(raw[j:]))
    return args, body, topics


def port_bac():
    for k, (code, nums) in enumerate(BAC_PAIRS):
        stream, duree = BAC_STREAM[code]
        parts, chapters = [], []
        unique = len(nums) == 1
        for idx, num in enumerate(nums, 1):
            _, body, topics = bac_subject(code, num)
            chapters += topics
            if unique:
                parts.append(body + "\n\n\\finsujet\n")
            else:
                last = idx == len(nums)
                parts.append(f"\\sujetbac{{{ORD[idx]}}}\n\n{body}\n\n\\finsujetbac{'[]' if last else ''}{{{ORD[idx]}}}\n")
        tid = f"3as-kitab-bac-{code}-{'-'.join(nums)}"
        uniq_cmd = "\\sujetunique\n" if unique else ""
        extra = "\\session{جوان 2026}\n" + uniq_cmd
        tex = (HEADER.format(what=f"بكالوريا تجريبية — شعبة {stream}",
                             source="كتاب «البيان في رياضيات البكالوريا»، المواضيع التجريبية "
                                    + " و ".join(f"{code.upper()} {n}" for n in nums))
               + "%% سلّم التنقيط مفصّل لكل سؤال (\\nuqta) ويظهر في corrige.pdf.\n"
               + preamble("bac", k, niveau=stream, duree=duree, titre="اختبار في مادة: الرياضيات", extra=extra)
               + "\\begin{document}\n\\entete\n\n" + "\n".join(parts) + "\\end{document}\n")
        uniq_chapters = list(dict.fromkeys(chapters))
        meta = {
            "id": tid,
            "title": f"بكالوريا تجريبية — {stream}" + (" (موضوعان للاختيار)" if not unique else " (موضوع واحد)"),
            "level": "3AS", "stream": stream, "term": 3, "type": "امتحان تجريبي", "design": "bac",
            "duration": duree.replace("سا", "ساعات").replace(" و", " و "), "chapters": uniq_chapters[:8],
            "lang": "ar", "difficulty": 3, "source": "كتاب البيان في رياضيات البكالوريا",
            "summary": "على نمط ورقة البكالوريا، من مواضيع كتاب «البيان» التجريبية: "
                       + "؛ ".join(uniq_chapters[:6]) + ". سلّم التنقيط مفصّل لكل سؤال في ملف التصحيح.",
        }
        write(tid, tex, meta, "سلّم التنقيط المفصّل")


# ------------------------------------------------------------------ 3) سلاسل نماذج البكالوريا
SM_TOPICS = {
    "seq": ("المتتاليات العددية", 1, "colonnes"), "func": ("دراسة الدوال", 1, "cadre"),
    "exp": ("الدالة الأسية", 2, "couleur"), "log": ("الدالة اللوغاريتمية", 2, "classique"),
    "int": ("الدوال الأصلية والحساب التكاملي", 3, "couleur"), "cplx": ("الأعداد المركبة", 2, "cadre"),
    "geom": ("الهندسة في الفضاء", 3, "classique"), "prob": ("الاحتمالات", 3, "couleur"),
}  # الموافقات (نموذجان فقط) مغطاة بسلسلة الوحدة 12 من بنك التمارين


def bank_entry(s: str, start: int, stop: int) -> str:
    """يحوّل مدخلاً واحداً (\\banktitle + نص + hall + ما بعده من فخاخ) إلى تمرين بحلّه."""
    seg = s[start:stop]
    _, (code, title, where, _lvl), j = read_args(seg, len("\\banktitle"), 4)
    title = re.sub(r"^النموذج المعياري الأسمى:\s*", "", title.strip())
    if "\\begin{bankq}" in seg:
        q = env_body(seg, "bankq", j)
        src_line = seg[j:seg.index("\\begin{bankq}", j)].strip()
    else:  # صيغة «نص الباك»: \begin{nassbac}{العنوان}{الشارة} … \end{nassbac}
        b = seg.index("\\begin{nassbac}", j)
        _, (ntitle, _badge), k2 = read_args(seg, b + len("\\begin{nassbac}"), 2)
        e = seg.index("\\end{nassbac}", k2)
        q = (None, seg[k2:e].strip("\n"), e + len("\\end{nassbac}"))
        src_line = "{\\small\\color{ramiGray}\\textbf{المصدر:} " + where.strip() + " — " + ntitle + "}"
    hall = env_body(seg, "hall", q[2])
    tail = clean(re.sub(r"\\rneedspace\{[^}]*\}|\\phantomsection", "", seg[hall[2]:])) if hall else ""
    tail = re.split(r"\\subsection\*|\\section\*", tail)[0].strip()
    if not src_line:
        src_line = "{\\small\\color{ramiGray}" + where.strip() + "}"
    sol = (f"\\begin{{solution}}\n{hall[1]}\n{tail}\n\\end{{solution}}\n") if hall else ""
    return (f"%% ---------------------------------------------------------- {code}\n"
            f"\\begin{{exercice}}[][{title}]\n{src_line}\\par\\smallskip\n{q[1]}\n{sol}\\end{{exercice}}\n")


# ------------------------------------------------------------------ 4) بنك تمارين البكالوريا حسب الوحدات
# الوحدة → (الفصل في التدرج، الشعب المعنية)
BANK_UNITS = {
    0: (1, "علوم تجريبية / رياضيات / تقني رياضي"), 1: (1, "علوم تجريبية / رياضيات / تقني رياضي"),
    2: (1, "علوم تجريبية / رياضيات / تقني رياضي"), 3: (1, "رياضيات / تقني رياضي"),
    4: (2, "علوم تجريبية / رياضيات / تقني رياضي"), 5: (2, "علوم تجريبية / رياضيات / تقني رياضي"),
    6: (2, "علوم تجريبية / رياضيات / تقني رياضي"), 7: (1, "علوم تجريبية / رياضيات / تقني رياضي"),
    8: (3, "علوم تجريبية / رياضيات / تقني رياضي"), 9: (2, "علوم تجريبية / رياضيات / تقني رياضي"),
    10: (3, "علوم تجريبية / رياضيات / تقني رياضي"), 11: (3, "علوم تجريبية / رياضيات / تقني رياضي"),
    12: (1, "رياضيات / تقني رياضي"),
}
BANK_DESIGNS = ["cadre", "couleur", "classique", "colonnes", "couleur", "cadre", "classique"]
PER_DOC = 8   # أكبر عدد من التمارين في وثيقة واحدة؛ الوحدات الأكبر تُقسم إلى أجزاء


def port_bank():
    s = (BAC / "chapters" / "bank" / "exercise_bank.tex").read_text(encoding="utf-8")
    units = list(re.finditer(r"\\subsection\*\{وحدة (\d+): ([^}]*)\}", s))
    # 1) جمع تمارين كل وحدة
    per_unit = []
    for ui, m in enumerate(units):
        end = units[ui + 1].start() if ui + 1 < len(units) else len(s)
        starts = [m.end() + mm.start() for mm in re.finditer(r"\\banktitle", s[m.end():end])] + [end]
        entries = [bank_entry(s, a, b) for a, b in zip(starts, starts[1:])]
        if entries:
            per_unit.append((int(m.group(1)), m.group(2).strip(), entries))
    # 2) دمج الوحدات الصغيرة المتتالية (أقل من 4 تمارين) في وثيقة واحدة
    groups, buf = [], []
    for unit, name, entries in per_unit:
        buf.append((unit, name, entries))
        if sum(len(e) for *_, e in buf) >= 6:
            groups.append(buf)
            buf = []
    if buf:
        groups[-1] += buf
    k = 0
    for grp in groups:
        unit = grp[0][0]
        name = "، ".join(n for _, n, _ in grp)
        entries = [x for *_, e in grp for x in e]
        chunks = [entries[i:i + PER_DOC] for i in range(0, len(entries), PER_DOC)]
        # تجنّب جزء أخير صغير جداً: يُدمج مع السابق
        if len(chunks) > 1 and len(chunks[-1]) < 5:
            last = chunks.pop()
            chunks[-1] += last
        term, streams = BANK_UNITS.get(unit, (1, "علوم تجريبية / رياضيات / تقني رياضي"))
        for ci, chunk in enumerate(chunks, 1):
            design = BANK_DESIGNS[k % len(BANK_DESIGNS)]
            part = f" — الجزء {ORD[ci]}" if len(chunks) > 1 else ""
            tid = f"3as-bank-u{unit:02d}" + (f"-{ci}" if len(chunks) > 1 else "")
            titre = f"بنك تمارين البكالوريا: {name}{part}"
            tex = (HEADER.format(what=f"سلسلة من بنك تمارين البكالوريا — الوحدة {unit}: {name}{part}",
                                 source="كتاب «البيان في رياضيات البكالوريا»، بنك التمارين المحلولة")
                   + "%% كل تمرين: المصدر + النص، والحل المفصّل (مع التذكير والفخاخ) يظهر في corrige.pdf فقط.\n"
                   + preamble(design, k + 1, niveau="3 ثانوي — " + streams, duree="", titre=titre,
                              extra=f"\\axe{{الوحدة {unit}: {name}}}\n")
                     .replace(f"\\documentclass[{design}]", f"\\documentclass[serie,{design}]")
                   + "\\begin{document}\n\\entete\n\n" + "\n".join(chunk) + "\n\\finsujet\n\\end{document}\n")
            meta = {
                "id": tid, "title": f"بنك البكالوريا — {name}{part}", "level": "3AS", "stream": streams,
                "term": term, "type": "سلسلة تمارين", "design": design, "duration": f"{len(chunk)} تمارين",
                "chapters": [name, "تمارين بكالوريا", "حلول مفصّلة"], "lang": "ar", "difficulty": 3,
                "source": "كتاب البيان في رياضيات البكالوريا — بنك التمارين",
                "summary": f"{len(chunk)} تمارين محلولة من بنك كتاب «البيان» في «{name}»: بكالوريات جزائرية وأجنبية "
                           "ومسائل أصلية، مع حل مفصّل وتذكير وفخاخ شائعة في ملف التصحيح.",
            }
            write(tid, tex, meta, "الحلول المفصّلة")
            k += 1


def port_models():
    for k, (key, (name, term, design)) in enumerate(SM_TOPICS.items()):
        files = sorted((BAC / "standard_models").glob(f"sm_{key}_*.tex"))
        exos, sources = [], []
        for f in files:
            s = f.read_text(encoding="utf-8")
            t = s.index("\\banktitle")
            _, (code, title, where, _lvl), j = read_args(s, t + len("\\banktitle"), 4)
            title = re.sub(r"^النموذج المعياري الأسمى:\s*", "", title.strip())
            if "\\begin{bankq}" in s:
                q = env_body(s, "bankq", j)
                src_line = s[j:s.index("\\begin{bankq}", j)].strip()
            else:  # صيغة «نص الباك»: \begin{nassbac}{العنوان}{الشارة} … \end{nassbac}
                b = s.index("\\begin{nassbac}", j)
                _, (ntitle, _badge), k2 = read_args(s, b + len("\\begin{nassbac}"), 2)
                e = s.index("\\end{nassbac}", k2)
                q = (None, s[k2:e].strip("\n"), e + len("\\end{nassbac}"))
                src_line = "{\\small\\color{ramiGray}\\textbf{المصدر:} " + where.strip() + " — " + ntitle + "}"
            hall = env_body(s, "hall", q[2])
            sources.append(re.sub(r"\\\w+|[{}]", "", where).strip())
            sol = f"\\begin{{solution}}\n{hall[1]}\n\\end{{solution}}\n" if hall else ""
            exos.append(f"%% ---------------------------------------------------------- {code}\n"
                        f"\\begin{{exercice}}[][{title.strip()}]\n{src_line}\\par\\smallskip\n"
                        f"{q[1]}\n{sol}\\end{{exercice}}\n")
        tid = f"3as-namadhij-{key}"
        streams = "علوم تجريبية / رياضيات / تقني رياضي"
        extra = f"\\axe{{{name}}}\n"
        tex = (HEADER.format(what=f"سلسلة نماذج البكالوريا — {name}",
                             source="كتاب «البيان في رياضيات البكالوريا»، قسم النماذج المعيارية")
               + "%% كل تمرين: نص بكالوريا سابقة (مذكور مصدره) + حل مفصّل يظهر في corrige.pdf فقط.\n"
               + preamble(design, k + 3, niveau="3 ثانوي — " + streams, duree="", titre=f"سلسلة نماذج البكالوريا: {name}", extra=extra)
                 .replace(f"\\documentclass[{design}]", f"\\documentclass[serie,{design}]")
               + "\\begin{document}\n\\entete\n\n" + "\n".join(exos) + "\n\\finsujet\n\\end{document}\n")
        meta = {
            "id": tid, "title": f"سلسلة نماذج البكالوريا — {name}", "level": "3AS", "stream": streams,
            "term": term, "type": "سلسلة تمارين", "design": design, "duration": f"{len(files)} تمارين",
            "chapters": [name, "نماذج البكالوريا", "حلول مفصّلة"], "lang": "ar", "difficulty": 3,
            "source": "كتاب البيان في رياضيات البكالوريا",
            "summary": f"{len(files)} تمارين من بكالوريات سابقة في محور «{name}» مختارة في كتاب «البيان»، "
                       "لكل منها حل مفصّل مع التذكير والفخاخ الشائعة وطرق بديلة.",
        }
        write(tid, tex, meta, "الحلول المفصّلة")


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    port_1as()
    port_bac()
    port_models()
    port_bank()
