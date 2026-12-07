"""يلفّ العبارات اللاتينية متعددة الكلمات داخل نص عربي بـ \\LR{} حتى لا ينعكس ترتيب كلماتها."""
from pathlib import Path

T = Path(__file__).resolve().parent.parent / "templates"
FIX = {
    "bahth-fibonacci": [
        ("«Liber Abaci»", "«\\LR{Liber Abaci}»"),
        ("\\item Leonardo Pisano (Fibonacci), \\textit{Liber Abaci}, 1202.",
         "\\item \\LR{Leonardo Pisano (Fibonacci), \\textit{Liber Abaci}, 1202.}"),
        ("\\item D. E. Knuth, \\textit{The Art of Computer Programming}, Vol. 1, §1.2.8.",
         "\\item \\LR{D. E. Knuth, \\textit{The Art of Computer Programming}, Vol. 1, §1.2.8.}"),
        ("\\item H. Vogel, «A better way to construct the sunflower head», \\textit{Mathematical Biosciences}, 1979.",
         "\\item \\LR{H. Vogel, \"A better way to construct the sunflower head\", \\textit{Mathematical Biosciences}, 1979.}"),
    ],
    "bahth-fractals": [
        ("\\item H. von Koch, «Sur une courbe continue sans tangente…», \\textit{Arkiv för Matematik}, 1904.",
         "\\item \\LR{H. von Koch, \"Sur une courbe continue sans tangente…\", \\textit{Arkiv för Matematik}, 1904.}"),
        ("\\item B. Mandelbrot, \\textit{The Fractal Geometry of Nature}, Freeman, 1982.",
         "\\item \\LR{B. Mandelbrot, \\textit{The Fractal Geometry of Nature}, Freeman, 1982.}"),
        ("توثيق مكتبة \\texttt{lindenmayersystems} في دليل TikZ \\& PGF.",
         "توثيق مكتبة \\LR{lindenmayersystems} في دليل \\LR{TikZ \\& PGF}."),
    ],
    "bahth-pi": [
        ("\\item J. Arndt, C. Haenel, \\textit{Pi Unleashed}, Springer, 2001.",
         "\\item \\LR{J. Arndt, C. Haenel, \\textit{Pi Unleashed}, Springer, 2001.}"),
    ],
    "bahth-khawarizmi": [
        ("\\item R. Rashed, \\textit{Al-Khwārizmī: The Beginnings of Algebra}, Saqi Books, 2009.",
         "\\item \\LR{R. Rashed, \\textit{Al-Khwārizmī: The Beginnings of Algebra}, Saqi Books, 2009.}"),
    ],
}
for tid, pairs in FIX.items():
    p = T / tid / "sujet.tex"
    s = p.read_text(encoding="utf-8")
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f"{tid}: not found: {old[:50]}")
        s = s.replace(old, new)
    p.write_text(s, encoding="utf-8")
    print("ok", tid)
