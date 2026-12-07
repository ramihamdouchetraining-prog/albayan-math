# -*- coding: utf-8 -*-
"""تحقق مستقل من فرض دفتر المخبر (p4 s03). python studio/verify/p4_s03.py"""
import sys
from sympy import E, Rational as R, symbols, limit, oo, exp, log, diff, simplify, solve, N

sys.stdout.reconfigure(encoding="utf-8")
x, t, a = symbols("x t a", real=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


ok(solve(exp(2 * x - 1) - exp(x + 2), x) == [3], "ت1-1")
ok(N(exp(3) - exp(3)) == 0 and N(exp(3.3) - exp(3.1)) > 0 > N(exp(2.7) - exp(2.9)), "ت1-2")
ok(sorted(solve(exp(2 * x) - 3 * exp(x) + 2, x), key=lambda s: N(s)) == [0, log(2)], "ت1-4")
for v, s in ((-0.1, 1), (0.3, -1), (0.8, 1)):
    ok(N((exp(2 * x) - 3 * exp(x) + 2).subs(x, v)) * s > 0, "ت1-5")
ok(simplify(exp(x) + exp(-x) - 2 - (exp(x) - 1)**2 / exp(x)) == 0, "ت1-6")
f = x + (x + 1) * exp(-x)
ok(limit(f, x, oo) == oo and limit(f, x, -oo) == -oo and limit(f - x, x, oo) == 0, "ت2 نهايات")
ok(solve(f - x, x) == [-1], "التقاطع")
ok(simplify(diff(f, x) - exp(-x) * (exp(x) - x)) == 0, "المشتقة")
ok(f.subs(x, 0) == 1 and f.subs(x, -1) == -1, "قيم")
ok(solve(diff(f, x) - 1, x) == [0], "المماس الموازي")
h = exp(x) - x
ok(solve(diff(h, x), x) == [0] and h.subs(x, 0) == 1, "h")
T = 20 + 60 * exp(-t / 10)
ok(simplify(diff(T, t) + T / 10 - 2) == 0 and T.subs(t, 0) == 80 and limit(T, t, oo) == 20, "التبريد")
ok(abs(N(T.subs(t, 10)) - 42.07) < 0.01, "T(10)")
ok(solve(T - 20 - 60 * exp(-2), t) == [20], "اللحظة")
ok(N((T.subs(t, 0) - T.subs(t, 10)) - (T.subs(t, 10) - T.subs(t, 20))) > 0, "المقارنة")
ok(R("0.75") * 2 + 1 + R("1.25") * 2 + 1 == 6 and 1 + R("1.5") * 3 + R("1.25") * 2 == 8 and 1 + R("1.5") + 1 + R("0.75") * 2 + 1 == 6, "التنقيط")
print(f"p4 فرض دفتر المخبر: {n} فحصاً ناجحاً")
