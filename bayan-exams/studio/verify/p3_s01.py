# -*- coding: utf-8 -*-
"""تحقق مستقل من فرض المخطط المعماري (p3 s01). python studio/verify/p3_s01.py"""
import sys
from sympy import Rational as R, symbols, limit, oo, sqrt, diff, simplify, solve, Poly, N

sys.stdout.reconfigure(encoding="utf-8")
x, k = symbols("x k", real=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


f = x + 1 + 1 / (x - 1)
ok(limit(f, x, 1, "-") == -oo and limit(f, x, 1, "+") == oo, "العمودي")
ok(limit(f, x, -oo) == -oo and limit(f, x, oo) == oo, "اللانهاية")
ok(limit(f - x - 1, x, oo) == 0 == limit(f - x - 1, x, -oo), "المائل")
ok(simplify(diff(f, x) - x * (x - 2) / (x - 1)**2) == 0 and f.subs(x, 0) == 0 and f.subs(x, 2) == 4, "المشتقة")
for v, count in ((-5, 2), (R(-1, 10), 2), (0, 1), (1, 0), (R(39, 10), 0), (4, 1), (R(41, 10), 2), (9, 2)):
    p = Poly((x + 1 - v) * (x - 1) + 1, x)
    ok(len(set(p.real_roots())) == count, f"عدد الحلول {v}")
g = sqrt(x**2 + 4 * x + 5) - x
ok(limit(g, x, oo) == 2 and limit(g + 2 * x + 2, x, -oo) == 0, "المقاربان")
for v in (-100, -3, -2, 0, 7, 100):
    ok(N(g.subs(x, v) - 2) > 0 and N((g + 2 * x + 2).subs(x, v)) > 0 and N(diff(g, x).subs(x, v)) < 0, f"الوضع والرتابة {v}")
ok(N(g.subs(x, -3)) > 3 > N(g.subs(x, -1)) and g.subs(x, -2) == 3, "g(x)=3")
ok(solve(sqrt(x**2 + 4 * x + 5) - x - 3, x) == [-2], "الحل وحيد")
print(f"p3 فرض المخطط: {n} فحصاً ناجحاً")
