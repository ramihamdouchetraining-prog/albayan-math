# -*- coding: utf-8 -*-
"""تحقق مستقل من اختبار الصحيفة العلمية (p5 s04): من معطيات نص التمارين.
python studio/verify/p5_s04.py"""
import sys
from sympy import (Rational as R, Symbol, limit, oo, exp, diff, simplify, solve, dsolve, Function,
                   Eq, cbrt, sqrt, cos, N, nsolve, Poly)

sys.stdout.reconfigure(encoding="utf-8")
x = Symbol("x", real=True)
t = Symbol("t", real=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


# ت1: T(0)=100، مقارب 20، المماس عند A يمر بـ B(4;20)
y = Function("y")
slope = R(20 - 100, 4)
a = slope / (100 - 20)          # T'(0)=a(T(0)-20)
b = -20 * a
ok(a == R(-1, 4) and b == 5, "a, b")
T = dsolve(Eq(y(t).diff(t), a * y(t) + b), y(t), ics={y(0): 100}).rhs
ok(simplify(T - (80 * exp(-t / 4) + 20)) == 0, "T")
Rf = T - 20
ok(simplify(Rf.subs(t, t + 4) - Rf / exp(1)) == 0 and simplify(Rf.subs(t, t + 1) - Rf / exp(R(1, 4))) == 0, "R")
ok(N(T.subs(t, 4)) > 40 > N(T.subs(t, 8)), "حصر t0")
t0 = nsolve(T - 40, 5)
t1 = nsolve(-diff(T, t) - 5, 5)
ok(abs(t0 - t1) < 1e-12 and 4 < t0 < 8, "t1 = t0")
# ت2
phi = (cbrt(x) - 1) / (x - 1)
for v in (R(1, 8), 8, 27):
    ok(abs(N(phi.subs(x, v) - 1 / (cbrt(v)**2 + cbrt(v) + 1))) < 1e-12, "phi")
ok(abs(N(phi.subs(x, 1 + R(1, 10**8))) - 1 / 3) < 1e-6, "k")
ok(limit(sqrt(x**2 + 4 * x + 5) + x, x, -oo) == -2, "L1")
ok(abs(N((2 * 10**7 + cos(10**14)) / (10**7 + 1)) - 2) < 1e-6, "L2")
q = x**3 + x - 5
ok(q.subs(x, 1) == -3 and q.subs(x, 2) == 5 and q.subs(x, R(3, 2)) == R(-1, 8) and q.subs(x, R(7, 4)) == R(135, 64), "تنصيف")
# المسألة
g = exp(x) + 2 * x - 4
al = nsolve(g, 0.85)
ok(R(8, 10) < al < R(9, 10), "ألفا")
f = x + 1 + 2 * (1 - x) * exp(-x)
ok(limit(f, x, oo) == oo and limit(f, x, -oo) == oo, "نهايتا f")
ok(limit(f - x - 1, x, oo) == 0 and f.subs(x, 1) == 2 and f.subs(x, 0) == 3, "المقارب وقيم")
ok(simplify(diff(f, x) - g * exp(-x)) == 0, "f'")
fa = N(f.subs(x, al))
ok(abs(fa - N((3 - al**2) / (2 - al))) < 1e-12 and 1.82 < fa < 2.15 and abs(fa - 1.98) < 0.01, "f(alpha)")
ok(solve(diff(f, x) - 1, x) == [2], "المماس الموازي")
ok(simplify(f.subs(x, 2) + (x - 2) - (x + 1 - 2 * exp(-2))) == 0, "معادلة T")
ok(simplify(diff(f, x, 2) - 2 * (3 - x) * exp(-x)) == 0 and simplify(f.subs(x, 3) - (4 - 4 * exp(-3))) == 0, "الانعطاف")
h = f - x
ok(abs(N(h.subs(x, 2)) - N(1 - 2 * exp(-2))) < 1e-12 and h.subs(x, 1) == 1 and limit(h, x, oo) == 1 and limit(h, x, -oo) == oo, "h")


def count(m):
    pts = [-6 + i / 200 for i in range(0, 8000)]
    vals = [N(h.subs(x, R(round(p * 200), 200)), 15) - m for p in pts[::4]]
    return sum(1 for u, v in zip(vals, vals[1:]) if u * v < 0)


ok([count(R(1, 2)), count(R(9, 10)), count(R(3, 2))] == [0, 2, 1], "المناقشة")
ok(diff(f, x).subs(x, 0) == -3, "الزاوية")
print(f"p5 اختبار الصحيفة العلمية: {n} فحصاً ناجحاً")
