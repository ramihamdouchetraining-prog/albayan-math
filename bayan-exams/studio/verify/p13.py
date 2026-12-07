# -*- coding: utf-8 -*-
"""تحقق مستقل من الموجة 10: موضوع تقني رياضي وخريطتا الجذر النوني وحالات عدم التعيين. يُشغَّل من bayan-exams."""
import math
import sys

import sympy as sp

sys.stdout.reconfigure(encoding="utf-8")
x, t, L = sp.symbols("x t L", real=True)
n = [0, 0]


def ok(c, label):
    n[0 if c else 1] += 1
    if not c:
        print("FAIL", label)


def same(a, b, label, pts=(0.37, 1.21, 2.83), var=x):
    d = [abs(float((a - b).subs(var, sp.Rational(str(p))).evalf(30))) for p in pts]
    ok(max(d) < 1e-12, label)


def lim(e, to, val, label, d="+-", var=x):
    got = sp.limit(e, var, to) if to in (sp.oo, -sp.oo) else sp.limit(e, var, to, d)
    ok(got == val, f"{label}: {got}")


grid = lambda a, b, N=2000: [a + (b - a) * i / N for i in range(N + 1)]
R = sp.Rational

# ───── التمرين 1: المحرك
J, k, G = sp.symbols("J k G", positive=True)
w = G / k * (1 - sp.exp(-k * t / J))
ok(sp.simplify(J * sp.diff(w, t) + k * w - G) == 0 and w.subs(t, 0) == 0, "حل المعادلة")
slope = sp.diff(w, t).subs(t, 0)
ok(sp.simplify(sp.solve(slope * t - G / k, t)[0] - J / k) == 0, "المماس يقطع المقارب عند tau")
tau, winf, Jv = R(4, 10), 100, R(2, 10)
kv = Jv / tau
Gv = kv * winf
ok(kv == R(1, 2) and Gv == 50, "k و Gamma")
om = 100 * (1 - sp.exp(-R(5, 2) * t))
ok(sp.simplify(Jv * sp.diff(om, t) + kv * om - Gv) == 0, "omega")
t0 = math.log(10) / 2.5
ok(0.8 < t0 < 1.0, "حصر t0")
ok(abs(float(sp.diff(om, t).subs(t, t0)) - 25) < 1e-9, "التسارع 25")
ok(abs(50 * 100 * (1 - math.exp(-2.5 * 0.1)) - 5000 * (1 - 1 / math.e ** 0.25)) < 1e-9, "t1=0.1")
ok(abs(math.e ** 2 - 7.39) < 0.005 and abs(math.e ** 2.5 - 12.18) < 0.005, "القيم المعطاة")

# ───── التمرين 2
g = lambda v: math.sqrt(math.exp(2 * v) - 2 * math.exp(v) + 1)
ok(all(abs(g(v) - abs(math.exp(v) - 1)) < 1e-9 for v in grid(-4, 3, 300)), "g=|e^x-1|")
ok(abs(g(-30) - 1) < 1e-9, "نهاية g في -oo")
lim((sp.exp(x) - 1) / x, 0, 1, "يمين", "+")
lim(-(sp.exp(x) - 1) / x, 0, -1, "يسار", "-")
lim(1 / (2 * sp.sqrt(x + 1)), sp.oo, 0, "h'")
lim(sp.sqrt(x + 1), sp.oo, sp.oo, "h")
ok(all(v ** (1 / 3) - 1 < (v - 1) / 3 for v in grid(1.001, 60)), "متباينة الجذر التكعيبي")
ok(1.06 ** (1 / 3) < 1.02, "1.06")
same(sp.diff((x - 1) / 3 - (x ** R(1, 3) - 1), x), (1 - x ** R(-2, 3)) / 3, "d'")

# ───── التمرين 3: الكابل
C = 5 * sp.sqrt(x ** 2 + 9) - 3 * x + 24
same(C, 5 * sp.sqrt(x ** 2 + 9) + 3 * (8 - x), "C")
dC = sp.diff(C, x)
same(dC, (5 * x - 3 * sp.sqrt(x ** 2 + 9)) / sp.sqrt(x ** 2 + 9), "C'")
same(dC, (16 * x ** 2 - 81) / (sp.sqrt(x ** 2 + 9) * (5 * x + 3 * sp.sqrt(x ** 2 + 9))), "C' بالمرافق")
x0 = R(9, 4)
ok(C.subs(x, x0) == 36 and C.subs(x, 0) == 39 and float(C.subs(x, 8)) > 40, "القيم")
ok(min(float(C.subs(x, v)) for v in grid(0, 8, 400)) >= 36 - 1e-9, "الصغرى")
ok(sorted(sp.solve(8 * x ** 2 - 39 * x + 28, x)) == [R(7, 8), 4], "جذرا الميزانية")
Cf = sp.lambdify(x, C, "math")
ok(all((Cf(v) <= 37 + 1e-12) == (0.875 - 1e-9 <= v <= 4 + 1e-9) for v in grid(0, 8, 3200)), "مجال الميزانية")
for Lv in (0.5, 1.7, 2.25, 3.0, 8.0, 15.0):
    cl = lambda v: 5 * math.sqrt(v * v + 9) + 3 * (Lv - v)
    best = min(grid(0, Lv, 40000), key=cl)
    xo = Lv if Lv <= 2.25 else 2.25
    cm = 5 * math.sqrt(Lv * Lv + 9) if Lv <= 2.25 else 3 * Lv + 12
    ok(abs(best - xo) < 1e-3 and abs(cl(xo) - cm) < 1e-9, f"المناقشة L={Lv}")
ok(x0 / sp.sqrt(x0 ** 2 + 9) == R(3, 5), "زاوية الانكسار")

# ───── التمرين 4: المسألة
f = 4 * x + 1 + 2 / (sp.exp(x) - 1)
same(f, 4 * x - 1 + 2 * sp.exp(x) / (sp.exp(x) - 1), "الصيغة الثانية")
same(f.subs(x, -x), -f, "فردية")
lim(f, 0, sp.oo, "0+", "+")
lim(f, 0, -sp.oo, "0-", "-")
lim(f - 4 * x - 1, sp.oo, 0, "مقارب 1")
lim(f - 4 * x + 1, -sp.oo, 0, "مقارب 2")
same(sp.diff(f, x), 2 * (2 * sp.exp(x) - 1) * (sp.exp(x) - 2) / (sp.exp(x) - 1) ** 2, "f'", pts=(-1.4, 0.37, 2.2))
same(sp.diff(f, x, 2), 2 * sp.exp(x) * (sp.exp(x) + 1) / (sp.exp(x) - 1) ** 3, "f''", pts=(-1.4, 0.37, 2.2))
al = math.log(2)
ok(0.69 < al < 0.70 and abs(math.exp(0.69) - 1.99) < 0.005 and abs(math.exp(0.70) - 2.01) < 0.005, "alpha")
ok(abs(float(f.subs(x, al)) - (4 * al + 3)) < 1e-12, "f(alpha)")
ok(5.76 < 4 * al + 3 < 5.80 and round(4 * al + 3, 2) == 5.77, "حصر f(alpha)")
ff = lambda v: 4 * v + 1 + 2 / math.expm1(v)


def roots(fun, a=-12, b=12, N=240001):
    c, prev, pv = 0, None, None
    for i in range(N):
        v = a + (b - a) * i / (N - 1)
        if abs(v) < 1e-9:
            prev = None
            continue
        y = fun(v)
        if prev is not None and (y == 0 or y * prev < 0) and not (pv < 0 < v):
            c += 1
        prev, pv = y, v
    return c


M = 4 * al + 3
for mv, want in ((0, 0), (5.7, 0), (-5.7, 0), (6.5, 2), (-6.5, 2), (20, 2)):
    ok(roots(lambda v: ff(v) - mv) == want, f"f=m عند {mv}")
for mv, want in ((-1, 0), (0, 0), (1, 0), (1.5, 1), (-1.5, 1), (4, 1)):
    ok(roots(lambda v: ff(v) - 4 * v - mv) == want, f"f=4x+m عند {mv}")
for mv, sign in ((3, 1), (-3, -1)):
    r = math.log((mv + 1) / (mv - 1))
    ok(r * sign > 0 and abs(ff(r) - 4 * r - mv) < 1e-9, "إشارة الحل")
ok(roots(lambda v: ff(abs(v)) - 7) == 4, "أربعة حلول")

# ───── خريطة الجذر النوني
u = x ** 2 + 1
same(sp.diff(u ** R(1, 5), x), sp.diff(u, x) / (5 * (u ** R(1, 5)) ** 4), "مشتقة الجذر")
a, b = sp.symbols("a b")
ok(sp.expand((a - b) * (a ** 2 + a * b + b ** 2) - a ** 3 + b ** 3) == 0, "متطابقة المكعبين")
same((x ** R(1, 3) - 1) / (x - 1), 1 / (x ** R(2, 3) + x ** R(1, 3) + 1), "المرافق")
lim((x ** R(1, 3) - 1) / (x - 1), 1, R(1, 3), "1/3")
lim((x ** R(2, 3) - 1) / (x - 1), 1, R(2, 3), "2/3")
lim(x ** R(1, 4) / x, 0, sp.oo, "الجذر الرابع عند 0", "+")
ok(all(abs(abs(v) ** 2 - (v ** 6) ** (1 / 3)) < 1e-9 for v in (-2, 2)) and abs((2 ** 6) ** (1 / 3) - 4) < 1e-9, "الحلان")

# ───── خريطة حالات عدم التعيين
lim(sp.sqrt(x ** 2 + x) - x, sp.oo, R(1, 2), "مرافق")
lim(x * sp.exp(-x), sp.oo, 0, "تزايد")
lim((3 * x ** 2 - x + 1) / (2 * x ** 2 + 4), sp.oo, R(3, 2), "كسرية")
lim((x ** 2 - 1) / (x - 1), 1, 2, "عامل")
lim((sp.exp(x) - 1) / x, 0, 1, "عدد مشتق")
lim(x ** 2 / x, 0, 0, "0/0+ أ", "+")
lim(x / x ** 2, 0, sp.oo, "0/0+ ب", "+")
lim(x * (sp.sqrt(x ** 2 + 1) - x), sp.oo, R(1, 2), "ربط 1")
lim((sp.exp(x) - 1) * (x + 1) / x, 0, 1, "ربط 2")
lim((x ** 2 + 1) * sp.exp(-x), sp.oo, 0, "ربط 3")

print(f"OK {n[0]}  FAIL {n[1]}")
sys.exit(1 if n[1] else 0)
