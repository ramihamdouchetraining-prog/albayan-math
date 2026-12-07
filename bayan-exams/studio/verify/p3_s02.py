# -*- coding: utf-8 -*-
"""تحقق مستقل من فرض محطة القياس (p3 s02): من معطيات نص التمارين.
python studio/verify/p3_s02.py"""
import sys
from sympy import Rational as R, symbols, limit, oo, sqrt, diff, simplify, solve, Poly

sys.stdout.reconfigure(encoding="utf-8")
x, m, a, b, c = symbols("x m a b c", real=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


# ت1: الجزء الثاني
right = (x**2 - 3 * x + 2) / (sqrt(x + 2) - 2)
ok(limit(right, x, 2, "+") == 4, "نهاية يمين 2")
ok(solve(2 * m + 2 - 4, m) == [1], "m")
# ت2: التنصيف
g = x**3 + 2 * x - 1
ok(g.subs(x, 0) == -1 and g.subs(x, 1) == 2, "الطرفان")
lo, hi, steps = R(0), R(1), []
for _ in range(3):
    mid = (lo + hi) / 2
    v = g.subs(x, mid)
    steps.append((mid, v))
    lo, hi = (lo, mid) if v > 0 else (mid, hi)
ok(steps == [(R(1, 2), R(1, 8)), (R(1, 4), R(-31, 64)), (R(3, 8), R(-101, 512))], "ثلاث خطوات")
ok((lo, hi) == (R(3, 8), R(1, 2)), "الحصر النهائي")
ok(min(k for k in range(1, 30) if R(1, 2**k) < R(1, 1000)) == 10, "عدد الخطوات")
# ت3: الدالة الناطقة
f = (x**3 - x**2 - x + 5) / (x - 1)**2
ok(limit(f, x, -oo) == -oo and limit(f, x, oo) == oo, "النهايتان")
ok(limit(f, x, 1, "-") == oo and limit(f, x, 1, "+") == oo, "العمودي")
num = Poly(simplify((f - (a * x + b + c / (x - 1)**2)) * (x - 1)**2).expand(), x)
ok(solve(num.coeffs(), [a, b, c]) == {a: 1, b: 1, c: 4}, "التفكيك")
d = diff(f, x)
ok(simplify(d - (x - 3) * (x**2 + 3) / (x - 1)**3) == 0, "المشتقة")
ok(f.subs(x, 3) == 5 and f.subs(x, -2) == R(-5, 9) and f.subs(x, -1) == 1 and f.subs(x, 2) == 7, "قيم")
for k, count in ((-10, 1), (0, 1), (R(49, 10), 1), (5, 2), (6, 3), (40, 3)):
    p = Poly(x**3 - x**2 - x + 5 - k * (x - 1)**2, x)
    ok(len({r for r in p.real_roots() if r != 1}) == count, f"عدد الحلول k={k}")
phi = f - (2 * x + 1)
ok(phi.subs(x, 2) == 2 and phi.subs(x, 3) == -2, "phi")
ok(len([r for r in Poly(simplify(phi * (x - 1)**2).expand(), x).real_roots() if 2 < r < 3]) == 1, "تقاطع وحيد")
print(f"p3 فرض محطة القياس: {n} فحصاً ناجحاً")
