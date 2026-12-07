# -*- coding: utf-8 -*-
"""تحقق مستقل من ملخص الجذر النوني (p5 gemini-jidr) وأسئلة الربط في خريطة الاشتقاقية.
python studio/verify/p5_jidr.py"""
import sys
from sympy import (Rational as R, Symbol, limit, oo, sqrt, diff, simplify, solve, N, root, exp, Poly)

sys.stdout.reconfigure(encoding="utf-8")
x = Symbol("x", positive=True)
r = Symbol("r", real=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


def near(a, b):
    return abs(N(a - b, 30)) < 1e-20


# أمثلة
ok(near(root(16, 3) * root(2, 6) / sqrt(2), 2), "A=2")
ok(N(root(5, 3)) < N(root(9, 4)), "X<Y")
ok(simplify(x**R(2, 3) * x**R(-1, 6) / sqrt(x) - 1) == 0, "E=1")
ok(all(near(root(v, 3)**2 - 5 * root(v, 3) + 6, 0) for v in (8, 27)), "S={8;27}")
ok(sorted(solve((2 * r - 1)**4 - 16, r)[:4], key=str) and (2 * R(3, 2) - 1)**4 == 16 and (2 * R(-1, 2) - 1)**4 == 16, "(2x-1)^4")
ok((2 * R(-1) - 1)**4 == 81 and (2 * 2 - 1)**4 == 81, "المتراجحة")
ok((R(-4) + 2)**3 == -8 and 15 - 7 == 8, "تكعيب")
f = x**R(1, 3) - x / 3
ok(near(f.subs(x, 1), R(2, 3)) and near(f.subs(x, 3 * sqrt(3)), 0) and solve(diff(f, x), x) == [1], "دراسة f")
ok(limit(f, x, oo) == -oo, "نهاية f")
ok(N(root(10, 5)) < N(root(4, 3)), "v<u")
L = (2 * x**R(2, 3) - 5 * sqrt(x) + 1) / (x**R(2, 3) + 4 * x**R(1, 4))
ok(limit(L, x, oo) == 2, "L=2")
t = Symbol("t", positive=True)
ok(limit((t**2 - 1) / (t**3 - 1), t, 1) == R(2, 3), "2/3")
ok(abs(N(root(10**18 + 6 * 10**12, 3) - 10**6, 40) - 2) < 1e-5, "نهاية 2")
ok(near(diff(x**R(1, 3), x).subs(x, 8), R(1, 12)), "1/12")
# الاختبار الذاتي
ok(near(root(27, 4) * root(3, 12) / root(3, 3), sqrt(3)), "س1")
ok(N(root(4, 4)) < N(root(3, 3)), "س1 مقارنة")
ok(simplify((x**R(3, 4))**2 * x**R(1, 6) / x**R(2, 3) - x) == 0, "س2")
ok(solve((r - 3)**4 - 81, r)[:2] and {0, 6} <= set(solve((r - 3)**4 - 81, r)) and (2 * (-2) + 1)**3 == -27, "س3")
ok(all(near(sqrt(v) - 5 * root(v, 4) + 4, 0) for v in (1, 256)), "س4")
g = x**R(1, 4)
ok(g.subs(x, 16) == 2 and diff(g, x).subs(x, 16) == R(1, 32), "س5")
h = (r**2 - 4 * r + 12)
ok(solve(diff(h, r), r) == [2] and h.subs(r, 2) == 8, "س6")
ok(limit((t**3 - 1) / (t**4 - 1), t, 1) == R(3, 4), "س7")
v = 10**6
ok(abs(N(root(8 * v**3 + 12 * v**2 + 1, 3) - 2 * v, 40) - 1) < 1e-5, "س8")
# خريطة الاشتقاقية: أسئلة الربط
y = Symbol("y", real=True)
ok(diff(y**3, y).subs(y, 0) == 0 and diff(y**3, y, 2) == 6 * y, "خريطة 1")
ok(solve(y**2 - 1, y) == [-1, 1] and solve(y**2, y) == [0], "خريطة 2")
ok(limit(exp(y), y, -oo) == 0 and solve(exp(y), y) == [], "خريطة 3")
ok(simplify(y**2 - (2 * r * y - r**2) - (y - r)**2) == 0, "المماس")
print(f"p5 ملخص الجذر النوني + الخريطة: {n} فحصاً ناجحاً")
