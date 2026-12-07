"""يفكّ كل رمز QR في ملف كتاب 4 متوسط (من رسوم الـ PDF نفسها) ويتحقق أنه يفتح قسماً موجوداً في المنصة.

    python tools/4am/check_book_qr.py <الكتاب.pdf>

مفكّك QR صغير (الإصدارات 1–5، نمط البايتات) يقرأ المصفوفة ثم القناع ثم الكلمات، دون مكتبات إضافية غير PyMuPDF.
"""
import io
import re
import sys
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parents[2]
BLOCKS = {  # (version, level): [data codewords per block]
    (1, "L"): [19], (1, "M"): [16], (1, "Q"): [13], (1, "H"): [9],
    (2, "L"): [34], (2, "M"): [28], (2, "Q"): [22], (2, "H"): [16],
    (3, "L"): [55], (3, "M"): [44], (3, "Q"): [17] * 2, (3, "H"): [13] * 2,
    (4, "L"): [80], (4, "M"): [32] * 2, (4, "Q"): [24] * 2, (4, "H"): [9] * 4,
    (5, "L"): [108], (5, "M"): [43] * 2, (5, "Q"): [15, 15, 16, 16], (5, "H"): [11, 11, 12, 12],
}
MASKS = [lambda r, c: (r + c) % 2 == 0, lambda r, c: r % 2 == 0, lambda r, c: c % 3 == 0, lambda r, c: (r + c) % 3 == 0,
         lambda r, c: (r // 2 + c // 3) % 2 == 0, lambda r, c: (r * c) % 2 + (r * c) % 3 == 0,
         lambda r, c: ((r * c) % 2 + (r * c) % 3) % 2 == 0, lambda r, c: ((r + c) % 2 + (r * c) % 3) % 2 == 0]


def format_codes():
    out = {}
    for data in range(32):
        v = data << 10
        for bit in range(14, 9, -1):
            if v >> bit & 1:
                v ^= 0x537 << (bit - 10)
        out[((data << 10) | v) ^ 0x5412] = ("MLHQ"[data >> 3], data & 7)
    return out


def decode(m):
    n = len(m)
    ver = (n - 17) // 4
    pos = [(8, c) for c in (0, 1, 2, 3, 4, 5, 7, 8)] + [(r, 8) for r in (7, 5, 4, 3, 2, 1, 0)]
    word = 0
    for r, c in pos:
        word = word << 1 | m[r][c]
    code, (level, mask) = min(format_codes().items(), key=lambda kv: bin(kv[0] ^ word).count("1"))
    assert bin(code ^ word).count("1") <= 3, "unreadable format"

    def reserved(r, c):
        if (r < 9 and c < 9) or (r < 9 and c >= n - 8) or (r >= n - 8 and c < 9):
            return True
        if r == 6 or c == 6:
            return True
        if ver >= 2 and n - 9 <= r <= n - 5 and n - 9 <= c <= n - 5:
            return True
        return False

    bits, col, up = [], n - 1, True
    while col > 0:
        if col == 6:
            col -= 1
        for i in range(n):
            r = n - 1 - i if up else i
            for c in (col, col - 1):
                if not reserved(r, c):
                    bits.append(m[r][c] ^ int(MASKS[mask](r, c)))
        col -= 2
        up = not up
    words = [int("".join(map(str, bits[i:i + 8])), 2) for i in range(0, len(bits) // 8 * 8, 8)]
    sizes = BLOCKS[(ver, level)]
    blocks = [[] for _ in sizes]
    k = 0
    for i in range(max(sizes)):
        for b, size in enumerate(sizes):
            if i < size:
                blocks[b].append(words[k])
                k += 1
    stream = "".join(f"{w:08b}" for blk in blocks for w in blk)
    assert stream[:4] == "0100", "not byte mode: " + stream[:4]
    length = int(stream[4:12], 2)
    return bytes(int(stream[12 + 8 * i:20 + 8 * i], 2) for i in range(length)).decode("utf-8"), ver, level


def qr_matrices(page):
    rects = []
    for d in page.get_drawings():
        f = d.get("fill")
        r = d["rect"]
        if d["type"] == "s":
            # qrcode يرسم كل وحدة قطعةً رأسية سُمكها عرض الوحدة
            w = d.get("width") or 0
            if d.get("color") is None or max(d["color"]) > 0.05 or r.width > 0.01 or not 0.3 < w < 12:
                continue
            r = pymupdf.Rect(r.x0 - w / 2, r.y0, r.x0 + w / 2, r.y1)
        elif f is None or max(f) > 0.05:
            continue
        if 0.3 < r.width < 12 and 0.3 < r.height < 12:
            rects.append(r)
    groups = []
    for r in rects:
        grown = pymupdf.Rect(r.x0 - 4, r.y0 - 4, r.x1 + 4, r.y1 + 4)
        hit = [g for g in groups if g[0].intersects(grown)]
        box, items = pymupdf.Rect(r), [r]
        for g in hit:
            box |= g[0]
            items += g[1]
            groups.remove(g)
        groups.append((box, items))
    for box, items in groups:
        if len(items) < 120 or abs(box.width - box.height) > 1.5:
            continue
        # أعلى يسار: نمط التموضع عرضه 7 وحدات متصلة في الصف الأول
        top = sorted((r for r in items if r.y0 - box.y0 < 0.4), key=lambda r: r.x0)
        end = top[0].x1
        for r in top[1:]:
            if r.x0 <= end + 0.15:
                end = max(end, r.x1)
            else:
                break
        n = round(box.width / ((end - box.x0) / 7))
        n = min((21, 25, 29, 33, 37), key=lambda v: abs(v - n))
        u = box.width / n
        m = [[int(any(r.x0 - 0.02 <= box.x0 + (c + .5) * u <= r.x1 + 0.02 and r.y0 - 0.02 <= box.y0 + (row + .5) * u <= r.y1 + 0.02 for r in items))
              for c in range(n)] for row in range(n)]
        yield box, m


def main(pdf):
    book = io.open(ROOT / "js/4am/book.js", encoding="utf-8").read()
    series = set(re.findall(r"id: '(s\d\d)'", book))
    games = set(re.findall(r"\{ id: '([a-z]+)', icon", book))
    doc = pymupdf.open(pdf)
    base = "https://albayan-math.vercel.app/4am.html"
    found, bad = [], 0
    for i, page in enumerate(doc):
        for box, m in qr_matrices(page):
            try:
                url, ver, level = decode(m)
            except Exception as e:  # noqa: BLE001
                print(f"p{i + 1}: undecodable QR ({e})")
                bad += 1
                continue
            frag = url[len(base):] if url.startswith(base) else None
            ok = frag is not None and (frag == "" or frag == "#q=bem" or (frag.startswith("#q=") and frag[3:] in series)
                                       or (frag.startswith("#g=") and frag[3:] in games))
            linked = any(l.get("uri") == url for l in page.get_links())
            size_mm = box.width / 72 * 25.4
            print(f"p{i + 1}: {url}  v{ver}-{level} {size_mm:.1f}mm module={size_mm / len(m):.2f}mm link={'yes' if linked else 'NO'} {'OK' if ok else 'BAD'}")
            bad += (not ok) + (not linked)
            found.append(frag)
    missing = sorted(f"#q={s}" for s in series if f"#q={s}" not in found) + sorted(f"#g={g}" for g in games - {"lines"} if f"#g={g}" not in found)
    if "#q=bem" not in found:
        missing.append("#q=bem")
    print(f"pages={doc.page_count} qr={len(found)} problems={bad} missing={missing}")
    sys.exit(1 if bad or missing else 0)


if __name__ == "__main__":
    main(sys.argv[1])
