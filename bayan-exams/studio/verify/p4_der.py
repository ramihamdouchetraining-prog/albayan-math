# -*- coding: utf-8 -*-
"""تحقق مستقل من ملخص الاشتقاقية (p4 gemini-der): الأمثلة والفخاخ والاختبار الذاتي.
python studio/verify/p4_der.py"""
import sys
from sympy import (Rational as R, Symbol, limit, oo, sqrt, exp, diff, simplify, solve, Poly, Abs, N, nsolve)

sys.stdout.reconfigure(encoding="utf-8")
x = Symbol("x", real=True)
h = Symbol("h", positive=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


def zero(e):
    return simplify(e) == 0


# المحور 1
u = sqrt(x**2 + 3)
ok(limit((u - 2) / (x - 1), x, 1) == R(1, 2), "نهاية بالعدد المشتق")
f = 1 / sqrt(x)
ok(f.subs(x, 4) == R(1, 2) and diff(f, x).subs(x, 4) == R(-1, 16), "التقريب عند 4")
ok(R(1, 2) - R(1, 16) * R(8, 100) == R(495, 1000), "قيمة 0.495")
ok(abs(N(1 / sqrt(R(408, 100))) - 0.495) < 1e-3, "دقة التقريب")
ok((2 * x * (x - 1) + 1).expand() == 2 * x**2 - 2 * x + 1, "فخ المماس")
# المحور 2
ok(limit(((2 + h) - 1) * h / h, h, 0) == 1 and limit(((2 - h) - 1) * h / (-h), h, 0) == -1, "زاوية عند 2")
g = (x - 3) * sqrt(x - 1)
ok(limit(g.subs(x, 1 + h) / h, h, 0, "+") == -oo, "نصف مماس عمودي نحو الأسفل")
# المحور 3
p = x**3 / 3 - x**2 + 1
ok(p.subs(x, 0) == 1 and p.subs(x, 2) == R(-1, 3) and p.subs(x, 1) == R(1, 3), "منحنى الحديات")
w = sqrt(x**2 + 2 * x + 5)
ok(solve(diff(w, x), x) == [-1] and w.subs(x, -1) == 2, "القيمة الصغرى 2")
f = (x - 1) * exp(-x)
ok(zero(diff(f, x) - (2 - x) * exp(-x)) and zero(diff(f, x, 2) - (x - 3) * exp(-x)), "المشتقتان")
ok(f.subs(x, 2) == exp(-2) and f.subs(x, 3) == 2 * exp(-3), "العظمى والانعطاف")
ok(zero(diff((x - 1)**3, x) - 3 * (x - 1)**2), "فخ المكعب")
# المحور 4
f = (x**3 + 1) / (x**2 + 1)
ok(zero(f - x - (1 - x) / (x**2 + 1)), "التفكيك")
ok(zero(diff(f, x) - x * (x**3 + 3 * x - 2) / (x**2 + 1)**2), "المشتقة والمساعدة")
al = nsolve(x**3 + 3 * x - 2, 0.6)
ok(0 < al < 1 and abs(al - 0.60) < 0.01, "ألفا")
ok(abs(N(f.subs(x, al)) - N(3 * (1 - al) / (al**2 + 1))) < 1e-12, "تبسيط f(alpha)")
ok(f.subs(x, 0) == 1 and f.subs(x, 1) == 1, "قيم")
# المحور 5
f = x**2 - 2 * x + 4
x0 = Symbol("x0", real=True)
eq = (diff(f, x).subs(x, x0) * (0 - x0) + f.subs(x, x0)).expand()
ok(eq == 4 - x0**2, "المماسان من O")
ok(diff(f, x).subs(x, 2) == 2 and diff(f, x).subs(x, -2) == -6, "الميلان")
for m, c in ((-8, 2), (-6, 1), (-1, 0), (0, 0), (2, 1), (3, 2)):
    ok(len(set(Poly(f - m * x, x).real_roots())) == c, f"دورانية m={m}")
for m, c in ((R(1), 0), (R(7, 4), 1), (R(2), 2)):
    ok(len(set(Poly(f - x - m, x).real_roots())) == c, f"مائلة m={m}")
ok(f.subs(x, R(3, 2)) == R(13, 4), "نقطة التماس")
# المحور 6
f = (2 * x - 2) / (x + 1)
ok(zero(f - (2 - 4 / (x + 1))) and zero(diff(f, x) - 4 / (x + 1)**2), "الدالة")
ok(diff(f, x).subs(x, 1) == 1 and diff(f, x).subs(x, 0) == 4 and f.subs(x, 0) == -2 and limit(f, x, oo) == 2, "التحويلات")
ok(f.subs(x, 1) == 0, "k(-1)")
# الاختبار الذاتي
u = sqrt(4 + x)
ok(limit((u - 2) / x, x, 0) == R(1, 4), "س1")
ok(abs(N(sqrt(R(408, 100))) - 2.02) < 1e-3, "س1 تقريب")
ok(limit((3 + h) * h / h, h, 0) == 3 and limit((3 - h) * h / (-h), h, 0) == -3, "س2")
g = sqrt(x**2 - 4 * x + 8)
ok(solve(diff(g, x), x) == [2] and g.subs(x, 2) == 2, "س3")
p = x**3 - 6 * x**2 + 9 * x + 1
ok(solve(diff(p, x, 2), x) == [2] and p.subs(x, 2) == 3 and diff(p, x).subs(x, 2) == -3, "س4")
ok(zero(-3 * (x - 2) + 3 - (-3 * x + 9)), "س4 المماس")
H = (x**2 - 2 * x + 2) / (x - 1)
ok(zero(H - (x - 1 + 1 / (x - 1))) and zero(H.subs(x, 2 - x) + H), "س5")
F = x**2 + 2 * exp(-x)
ok(zero(diff(F, x) - 2 * (x - exp(-x))), "س6 المشتقة")
al = nsolve(x - exp(-x), 0.5)
ok(0 < al < 1 and abs(N(F.subs(x, al)) - N(al**2 + 2 * al)) < 1e-12, "س6 تبسيط")
q = x**2 + 4
ok((2 * x0 * (0 - x0) + x0**2 + 4).expand() == 4 - x0**2, "س7")
for m, c in ((-5, 2), (-4, 1), (0, 0), (4, 1), (5, 2)):
    ok(len(set(Poly(q - m * x, x).real_roots())) == c, f"س8 m={m}")
ok(Abs(x - 2).subs(x, 2) == 0 and (Abs(x) - 2).subs(x, 0) == -2, "س8 الزاويتان")
print(f"p4 ملخص الاشتقاقية: {n} فحصاً ناجحاً")
