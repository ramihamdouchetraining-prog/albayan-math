"""يزامن أرقام صفحات فضاء 4 متوسط مع فهرس الكتاب بعد أي إعادة ترجمة.

    python tools/4am/sync_4am_pages.py <الكتاب.toc>            # يعرض الفروق فقط
    python tools/4am/sync_4am_pages.py <الكتاب.toc> --write    # يكتبها في js/4am/book.js

يقرأ: صفحة كل سلسلة (الدرس، التمارين، الوضعيات)، وصفحات الاستراحات المرتبطة بالألعاب،
وصفحات دليل الاستعمال وجزأي الكتاب وقائمة التحقق.
"""
import io
import re
import sys
from pathlib import Path

BOOK_JS = Path(__file__).resolve().parents[2] / "js/4am/book.js"


def entries(toc):
    for m in re.finditer(r"\\contentsline \{(section|subsection)\}\{(.*)\}\{(\d+)\}\{[^}]*\}", toc):
        yield m.group(1), m.group(2), int(m.group(3))


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    toc = io.open(sys.argv[1], encoding="utf-8").read()
    series, rest, front, current = {}, {}, {}, None
    for level, title, page in entries(toc):
        if level == "section":
            m = re.match(r"\\numberline \{(\d+)\}", title)
            current = "s%02d" % int(m.group(1)) if m else None
            if current:
                series[current] = [page, None, None]
            m = re.match(r"استراحة (\d+):", title)
            if m:
                rest[int(m.group(1))] = page
            for key, head in (("guide", "دليل الاستعمال"), ("part1", "الجزء الأول"), ("part2", "الجزء الثاني"), ("checklist", "ملف الحسم")):
                if title.startswith(head):
                    front[key] = page
        elif current:
            if title.startswith("تمارين السلسلة"):
                series[current][1] = page
            elif title.startswith("وضعيات السلسلة"):
                series[current][2] = page
    problems = [k for k, v in series.items() if None in v]
    if len(series) != 14 or problems or len(front) != 4:
        sys.exit(f"فهرس غير متوقع: series={len(series)} ناقصة={problems} front={front}")

    old = io.open(BOOK_JS, encoding="utf-8").read()
    new = old
    for sid, p in series.items():
        new, n = re.subn(r"(\{ id: '%s',[^\n]*?p: )\[[^\]]*\]" % sid, r"\g<1>[%d, %d, %d]" % tuple(p), new)
        assert n == 1, sid
    for num, page in rest.items():
        new = re.sub(r"(rest: %d, p: )\d+" % num, r"\g<1>%d" % page, new)
    new, n = re.subn(r"pages: \{[^}]*\}", "pages: { guide: %(guide)d, part1: %(part1)d, part2: %(part2)d, checklist: %(checklist)d }" % front, new)
    assert n == 1

    if new == old:
        print("صفحات المنصة مطابقة للكتاب.")
        return
    for a, b in zip(old.splitlines(), new.splitlines()):
        if a != b:
            print("-", a.strip()[:150])
            print("+", b.strip()[:150])
    if "--write" in sys.argv:
        io.open(BOOK_JS, "w", encoding="utf-8", newline="\n").write(new)
        print("كُتبت. حدّث رقم نسخة sw.js قبل النشر.")
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
