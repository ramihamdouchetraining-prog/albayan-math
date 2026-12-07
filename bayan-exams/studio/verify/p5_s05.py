# -*- coding: utf-8 -*-
"""تحقق مستقل من اختبار خريطة التضاريس (p5 s05): من معطيات نص التمارين.
python studio/verify/p5_s05.py"""
import sys
from sympy import (Rational as R, Symbol, limit, oo, exp, diff, simplify, solve, dsolve, Function,
                   Eq, cbrt, N, nsolve, E)

sys.stdout.reconfigure(encoding="utf-8")
x = Symbol("x", real=True)
t = Symbol("t", real=True)
m = Symbol("m", real=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


# ق1
p = x**3 + x - 1
ok(p.subs(x, 0) == -1 and p.subs(x, 1) == 1 and p.subs(x, R(1, 2)) == R(-3, 8), "p")
be = nsolve(p, 0.7)
ok(R(1, 2) < be < 1 and abs(N(be - cbrt(1 - be))) < 1e-12, "بيتا")
ga = nsolve(exp(3 * x) + exp(x) - 1, -0.4)
ok(-1 < ga < 0 and abs(N(exp(ga) - be)) < 1e-12, "غاما")
for v, s in ((-1.0, True), (float(ga) - 0.01, True), (float(ga) + 0.01, False), (0.5, False)):
    ok(bool(N(exp(3 * v) + exp(v) - 1) <= 0) == s, "المتراجحة")
# ق2
y = Function("y")
sol = dsolve(Eq(y(t).diff(t), -2 * y(t) + 4), y(t), ics={y(0): 1}).rhs
ok(simplify(sol - (2 - exp(-2 * t))) == 0, "الحل")
ok(solve(Eq(sol, 2 + (1 - 2) * exp(-2)), t) == [1], "t=1")
ok(limit(sol, t, oo) == 2 and solve(Eq(sol, 2), t) == [], "دون بلوغ")
# ق3
f = x + m * x * exp(-x)
ok(f.subs(x, 0) == 0 and solve(f.subs(m, 1) - f.subs(m, 0), x) == [0], "النقطة الثابتة")
ok(limit((f - x).subs(m, 3), x, oo) == 0, "المقارب")
ok([limit(f.subs(m, k), x, -oo) for k in (2, 0, -2)] == [-oo, -oo, oo], "النهاية عند -∞")
q = (x - 1) * exp(-x)
ok(simplify(diff(q, x) - (2 - x) * exp(-x)) == 0 and q.subs(x, 2) == exp(-2), "q")
ok(limit(q, x, oo) == 0 and limit(q, x, -oo) == -oo, "نهايتا q")
ok(simplify(diff(f, x) - (1 - m * q)) == 0, "المشتقة")


def sign_changes(k):
    d = diff(f, x).subs(m, k)
    vals = [N(d.subs(x, R(i, 20)), 20) for i in range(-120, 241) if i != 40]
    return sum(1 for u, v in zip(vals, vals[1:]) if u * v < 0)


for k, c in ((-3, 1), (0, 0), (3, 0), (E**2, 0), (8, 2), (30, 2)):
    ok(sign_changes(k) == c, f"القيم الحدية m={k}")
F = f.subs(m, E**2)
ok(simplify(F.subs(x, 2) - 4) == 0 and simplify(diff(F, x).subs(x, 2)) == 0, "(2;4)")
ok(limit(F, x, -oo) == -oo and limit(F, x, oo) == oo and limit(F / x, x, -oo) == oo, "نهايتا الحالة")
ok(N(F.subs(x, 0)) < 3 < N(F.subs(x, 1)) and simplify(F.subs(x, 1) - 1 - E) == 0, "f=3")
ok(simplify(f.subs(m, 5) - f.subs(m, 2) - 3 * x * exp(-x)) == 0, "الوضع النسبي")
# سلم التنقيط
ok(sum([1, 1, 1, R(5, 4), R(3, 4)]) == 5 and sum([R(1, 2), 1, R(3, 4), R(3, 4), 1]) == 4, "سلم 1 و2")
ok(sum([1, R(5, 4), R(3, 4), 1, 2, R(1, 2), 2, 1, R(3, 2)]) == 11, "سلم 3")
print(f"p5 اختبار خريطة التضاريس: {n} فحصاً ناجحاً")
