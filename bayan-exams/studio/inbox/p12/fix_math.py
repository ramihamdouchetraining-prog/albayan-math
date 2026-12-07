# -*- coding: utf-8 -*-
"""إصلاحات المنسّق على موضوع النخبة (رياضيات) ثم إدراج اسم الأستاذ."""
import pathlib
import sys

from name import put

here = pathlib.Path(__file__).parent
s = (here / "gemini-math-v1.tex").read_text(encoding="utf-8")


def rep(old, new, count=1):
    global s
    assert s.count(old) >= 1, old
    s = s.replace(old, new, count)


rep(r"حيث لا يتعدّى الفرق بينهما $0{,}0043$ عند $x = 0{,}5$.",
    r"حيث لا يتعدّى الفرق بينهما $0{,}0044$ على هذا المجال (يبلغ أقصاه عند طرفيه).")
a = s.index(r"\textbf{الفخّ المقصود:} نسيان فصل الحالة $m \le 0$")
b = s.index("\n", a)
s = s[:a] + (r"\textbf{الفخّ المقصود:} نسيان أنّ $x = 0$ حلّ دوماً قبل القسمة على $x^2$، "
             r"ثمّ القسمة على $m^3 - 1$ دون فصل الحالة $m = 1$، أو قبول $x = \dfrac{3}{m^3-1}$ السالب لمّا $m < 1$.\\") + s[b:]
# رسم أقصر قليلاً كي يبقى الموضوع في ثلاث صفحات
rep("width=11.6cm, height=4.45cm,", "width=11.0cm, height=4.0cm,")
rep(chr(92)+"textcolor{acadwine}{("+chr(92)+"pts"+chr(92)+" "+chr(92)+"RL{ن})}", chr(92)+"textcolor{acadwine}{"+chr(92)+"RL{("+chr(92)+"pts"+chr(92)+" ن)}}")
# إخراج في ثلاث صفحات
B = chr(92)
rep("[left=1.45cm, right=1.45cm, top=1.20cm, bottom=1.35cm, headheight=14pt]", "[left=1.30cm, right=1.30cm, top=1.08cm, bottom=1.22cm, headheight=14pt, footskip=16pt]")
rep(B + "setlength{" + B + "parskip}{2.6pt}", B + "setlength{" + B + "parskip}{1.6pt}" + B + "linespread{0.965}")
rep("itemsep=2.2pt, topsep=2.2pt", "itemsep=1.2pt, topsep=1.4pt")
rep(B + "begin{tikzpicture}[x=1cm, y=1cm]" + chr(10) + "            % ", B + "begin{tikzpicture}[x=0.975cm, y=1cm]" + chr(10) + "            % ")
rep("at (axis cs:0.24, 1.11) {$A$}", "at (axis cs:-0.22, 1.11) {$A$}")
a = s.index(B + "newcommand{" + B + "AcadDivider}")
b = s.index("% ترويسة ونهاية التصحيح", a)
s = s[:a] + B + "newcommand{" + B + "AcadDivider}{" + B + "par" + B + "vspace{1pt}}" + chr(10) + chr(10) + s[b:]
# رأس التمرين لا يبقى وحيداً في أسفل الصفحة
rep('\\newcommand{\\AcadExoHeader}[4]{%\n', '\\newcommand{\\AcadExoHeader}[4]{%\n    \\needspace{8\\baselineskip}%\n')
rep('\\usepackage{fancyhdr}', '\\usepackage{fancyhdr}\n\\usepackage{needspace}')
(here / "gemini-math-final.tex").write_text(put(s), encoding="utf-8")
print("ok")
