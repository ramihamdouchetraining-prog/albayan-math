# -*- coding: utf-8 -*-
"""تحقق مستقل من ملخص الدالة الأسية (p3): الأمثلة والفخاخ وأجوبة الاختبار. python studio/verify/p3_exp.py"""
import sys
from sympy import E, Rational as R, symbols, limit, oo, exp, diff, simplify, solve, Function, dsolve, N

sys.stdout.reconfigure(encoding="utf-8")
x, t, C = symbols("x t C", real=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


def zero(e, pts=(-2.3, -0.7, 0.4, 1.9)):
    return all(abs(N(e.subs(x, p))) < 1e-9 for p in pts)


A = (exp(2 * x) - exp(-2 * x)) / (exp(x) + exp(-x))
ok(zero(A - exp(x) + exp(-x)), "A")
B = (exp(x) - 1) / (exp(x) + 1)
ok(zero(B + B.subs(x, -x)), "B فردية")
ok(solve(exp(2 * x) + exp(x) - 2, x) == [0], "معادلة")
for v, s in ((-0.1, 1), (0, 0), (0.5, -1), (1, 0), (1.1, 1)):
    val = N((exp(2 * x) - (E + 1) * exp(x) + E).subs(x, v))
    ok(abs(val) < 1e-9 if s == 0 else val * s > 0, f"متراجحة {v}")
ok(limit(exp(2 * x) - 5 * x**3 * exp(x), x, oo) == oo, "ن1")
ok(limit(x**2 * exp(-3 * x), x, oo) == 0, "ن2")
ok(limit((exp(2 * x - 2) - 1) / (x**2 - 1), x, 1) == 1, "ن3")
ok(limit((exp(3 * x) - 1) / x, x, 0) == 3 and limit((exp(x) - 1) / x, x, oo) == oo, "الفخ")
f = exp(2 * x - x**2)
ok(zero(f.subs(x, 2 - x) - f) and zero(diff(f, x) - 2 * (1 - x) * f) and f.subs(x, 1) == E and f.subs(x, 0) == 1 == f.subs(x, 2), "الجرسية")
f = 4 * exp(1 - x / 2) + 3
ok(zero(2 * diff(f, x) + f - 3) and diff(f, x).subs(x, 2) == -2 and f.subs(x, 2) == 7, "شرط المماس")
w = 2 * exp(-x) + 2
ok(zero(diff(w, x) + w - 2) and w.subs(x, 0) == 4, "حزمة الحلول")
w = C * exp(2 * x) - R(3, 2)
ok(simplify(2 * diff(w, x) - 4 * w - 6) == 0, "فخ المعامل")
T = 60 * exp(-x / 5) + 20
ok(zero(5 * diff(T, x) + T - 20) and T.subs(x, 0) == 80 and diff(T, x).subs(x, 0) == -12 and solve(-12 * t + 80 - 20, t) == [5], "التبريد")
ok(N(T.subs(x, 5)) > 40 > N(T.subs(x, 10)), "العتبة")
# الاختبار الذاتي
ok(zero((exp(x) - exp(-x)) / (exp(x) + exp(-x)) - 1 + 2 / (exp(2 * x) + 1)), "س1")
ok(sorted(solve(x**2 - 3 - 2 * x, x)) == [-1, 3], "س2")
ok(zero(exp(2 * x) + (1 - E) * exp(x) - E - (exp(x) + 1) * (exp(x) - E)), "س3")
ok(limit((exp(x) - x**2) / (2 * exp(x) + 3 * x), x, oo) == R(1, 2) and limit((x**2 - 3 * x) * exp(x), x, -oo) == 0, "س4")
ok(limit((exp(4 * x) - exp(x)) / x, x, 0) == 3, "س5")
f = (2 - x) * exp(x)
ok(solve(diff(f, x), x) == [1] and f.subs(x, 1) == E and solve(diff(f, x, 2), x) == [0] and f.subs(x, 0) == 2, "س6")
g = 3 * exp(3 * x) - 2
ok(zero(diff(g, x) - 3 * g - 6) and g.subs(x, 0) == 1, "س7")
M = 4 * exp(x / 2)
ok(zero(diff(M, x) - M / 2) and N(M.subs(x, 2)) < 20 < N(M.subs(x, 4)), "س8")
print(f"p3 ملخص الأسية: {n} فحصاً ناجحاً")
