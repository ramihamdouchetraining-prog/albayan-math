# -*- coding: utf-8 -*-
"""تحقق مستقل من موضوعي النخبة (رياضيات، علوم تجريبية). يُشغَّل من bayan-exams."""
import math
import sys

import sympy as sp

sys.stdout.reconfigure(encoding="utf-8")
x, t, m, k = sp.symbols("x t m k", real=True)
E, R3 = math.e, math.sqrt(3)
n = [0, 0]


def ok(c, label):
    n[0 if c else 1] += 1
    if not c:
        print("FAIL", label)


def same(a, b, label, pts=(0.37, 1.21, 2.83), var=x):
    d = [abs(float((a - b).subs(var, sp.Rational(str(p))).evalf(30))) for p in pts]
    ok(max(d) < 1e-12, label)


def lim(e, to, val, label, d="+-"):
    L = sp.limit(e, x, to, d) if to not in (sp.oo, -sp.oo) else sp.limit(e, x, to)
    ok(L == val, f"{label}: {L}")


grid = lambda a, b, N=2000: [a + (b - a) * i / N for i in range(N + 1)]

# ───── رياضيات: التمرين 1
f = 2 * sp.exp(x) / (sp.exp(2 * x) + 1)
same(f.subs(x, -x), f, "زوجية")
ok(f.subs(x, 0) == 1, "f(0)")
lim(f, sp.oo, 0, "f+")
lim(f, -sp.oo, 0, "f-")
same(sp.diff(f, x), 2 * sp.exp(x) * (1 - sp.exp(2 * x)) / (sp.exp(2 * x) + 1) ** 2, "f'")
same(sp.diff(f, x, 2), 2 * sp.exp(x) * (sp.exp(4 * x) - 6 * sp.exp(2 * x) + 1) / (sp.exp(2 * x) + 1) ** 3, "f''")
al = math.log(1 + math.sqrt(2))
ok(0 < al < 1 and abs(2 / (math.exp(al) + math.exp(-al)) - math.sqrt(2) / 2) < 1e-12, "الانعطاف")
q = (sp.exp(x - x ** 2 / 2) + sp.exp(-x - x ** 2 / 2)) / 2
same(q, sp.exp(-x ** 2 / 2) / f, "q")
psi = (1 - x) * sp.exp(x) - (1 + x) * sp.exp(-x)
same(sp.diff(q, x), sp.exp(-x ** 2 / 2) * psi / 2, "q'")
same(sp.diff(psi, x), -x * (sp.exp(x) - sp.exp(-x)), "psi'")
ok(all(math.exp(-v * v / 2) < 1 / math.cosh(v) for v in grid(0.01, 6)), "g<f")
gap = 1 / math.cosh(.5) - math.exp(-.125)
ok(0.0043 < gap < 0.0044, "الفرق عند 0.5")
# فصل الزوجية عند x=1: (c-1)(e^2-1)=0
c = sp.symbols("c", positive=True)
ok(sp.solve(sp.Eq(sp.E ** 2 + c, 1 + c * sp.E ** 2), c) == [1], "c=1")
# ───── رياضيات: التمرين 2
u = (sp.exp(x) - 1) / x - 1
lim(u, 0, 0, "u0")
lim(u, -sp.oo, -1, "u-")
lim(u, sp.oo, sp.oo, "u+")
phi = (x - 1) * sp.exp(x) + 1
same(sp.diff(u, x), phi / x ** 2, "u'")
same(sp.diff(phi, x), x * sp.exp(x), "phi'")
ok(abs(float(u.subs(x, -1)) + math.exp(-1)) < 1e-12 and abs(float(u.subs(x, 1)) - (E - 2)) < 1e-12, "u(±1)")
C = sp.symbols("C")
y = C * sp.exp(m * x) - 2 / m
ok(sp.simplify(sp.diff(y, x) - m * y - 2) == 0, "ODE")
# ───── رياضيات: التمرين 3
g = sp.real_root(x ** 3 + 3 * x ** 2, 3)
G = lambda v: (v ** 3 + 3 * v ** 2) ** (1 / 3)
gp = lambda v: (v + 2) / (v * (v + 3) ** 2) ** (1 / 3)
ok(all(abs((G(v + 1e-6) - G(v - 1e-6)) / 2e-6 - gp(v)) < 1e-5 for v in (0.4, 1, 3, 9)), "g'")
ok(sp.expand((x + 2) ** 3 - x * (x + 3) ** 2) == 3 * x + 8, "مكعبين")
ok(sp.expand((x + 1) ** 3 - x ** 3 - 3 * x ** 2) == 3 * x + 1, "تحت المقارب")
h = (x + 2) ** 3 / (x * (x + 3) ** 2)
ok(sp.simplify(sp.diff(h, x) + 6 * (x + 2) ** 2 / (x ** 2 * (x + 3) ** 3)) == 0, "h'")
ok(sp.simplify(h - 1 - (3 * x + 8) / (x * (x + 3) ** 2)) == 0, "h طريق ثان")
ok(h.subs(x, sp.Rational(1, 2)) == sp.Rational(125, 49) and h.subs(x, 1) == sp.Rational(27, 16), "h قيم")
ok(sp.Rational(27, 16) < sp.Rational(125, 64) < sp.Rational(125, 49), "حصر x_{5/4}")
ok(abs((G(1e6) - 1e6) - 1) < 1e-4, "f1 -> 1")
for mv in (1.1, 1.25, 2, 3):
    r = 3 / (mv ** 3 - 1)
    ok(abs(G(r) - mv * r) < 1e-9, f"جذر f_m {mv}")
for mv in (-1, 0, .5, 1):
    ok(all(G(v) - mv * v > 0 for v in grid(0.001, 50)), f"لا جذر {mv}")
# ───── رياضيات: المسألة
F = x - 3 + 6 / (sp.exp(x) + 1)
Ff = lambda v: v - 3 + 6 / (math.exp(v) + 1)
same(F, x + 3 - 6 * sp.exp(x) / (sp.exp(x) + 1), "شكل ثان")
same(F.subs(x, -x), -F, "فردية")
same(sp.diff(F, x), (sp.exp(2 * x) - 4 * sp.exp(x) + 1) / (sp.exp(x) + 1) ** 2, "F'")
same(sp.diff(F, x, 2), 6 * sp.exp(x) * (sp.exp(x) - 1) / (sp.exp(x) + 1) ** 3, "F''")
a = math.log(2 + R3)
ok(1.3 < a < 1.4 and abs(Ff(a) - (a - R3)) < 1e-12, "alpha")
ok(-0.44 < a - R3 < -0.33, "حصر f(alpha)")
ok(Ff(2) < 0 < Ff(3), "beta")
ok(abs(math.exp(1.3) - 3.67) < .01 and abs(math.exp(1.4) - 4.06) < .01, "معطيات")
sv = [Ff(v) / v for v in grid(0.001, 60)]
ok(all(p < q_ for p, q_ in zip(sv, sv[1:])) and -0.5 < sv[0] and sv[-1] < 1, "s متزايدة")


def count(mv):
    pts = grid(-400, 400, 160001)
    v = [Ff(p) - mv * p for p in pts]
    return sum(1 for i in range(len(v) - 1) if v[i] * v[i + 1] < 0) + sum(1 for z in v if z == 0)


for mv, exp in ((-2, 1), (-0.5, 1), (-0.3, 3), (0, 3), (0.9, 3), (1, 1), (2, 1)):
    ok(count(mv) == exp, f"عدد الحلول m={mv}: {count(mv)}")
fk = x - k / 2 + k / (sp.exp(x) + 1)
ok(sp.simplify(sp.diff(fk, x) - ((sp.exp(x) - 1) ** 2 + (4 - k) * sp.exp(x)) / (sp.exp(x) + 1) ** 2) == 0, "f_k'")

# ───── علوم تجريبية: المفاعل
C1 = 4 * (1 - sp.exp(-t))
C2 = 2 + (2 - 4 / sp.E) * sp.exp(1 - t)
ok(sp.simplify(sp.diff(C1, t) - (4 - C1)) == 0 and sp.simplify(sp.diff(C2, t) - (2 - C2)) == 0, "ODE C")
ok(sp.simplify(C1.subs(t, 1) - C2.subs(t, 1)) == 0, "استمرارية")
c1 = 4 * (1 - 1 / E)
cs = 3 - 2 / E
ok(c1 > 2 and 2 < cs < c1 and 4 * (1 - E ** -.5) < 2, "قيم C")
ok(0.5 < math.log(2) < 1, "tau")
ok(abs(float(sp.diff(C1, t).subs(t, 1)) - 4 / E) < 1e-12 and abs(float(sp.diff(C2, t).subs(t, 1)) - (4 / E - 2)) < 1e-12, "مشتقتان")
# ───── علوم تجريبية: المقارب-المماس
gg = sp.exp(x) + 2 * x - x ** 2
ff = x + x ** 2 * sp.exp(-x)
same(sp.diff(ff, x), sp.exp(-x) * gg, "f'")
gn = lambda v: math.exp(v) + 2 * v - v * v
ok(gn(-.4) < 0 < gn(-.3), "alpha SE")
r = float(sp.nsolve(gg, -0.35))
fa = r + r * r * math.exp(-r)
ok(abs(fa - r * (r - 1) / (r - 2)) < 1e-12 and -7 / 30 < fa < -39 / 230, "f(alpha) SE")
ph = t * (t - 1) / (t - 2)
ok(sp.simplify(sp.diff(ph, t) - (t ** 2 - 4 * t + 2) / (t - 2) ** 2) == 0, "phi'")
ok(ph.subs(t, sp.Rational(-2, 5)) == sp.Rational(-7, 30) and ph.subs(t, sp.Rational(-3, 10)) == sp.Rational(-39, 230), "phi أطراف")
same(sp.diff(x ** 2 * sp.exp(-x), x), x * (2 - x) * sp.exp(-x), "d'")

# ───── علوم تجريبية: التمرينان الجديدان
fa_ = x + (x + 1) * sp.exp(-x)
ok(fa_.subs(x, 0) == 1 and sp.diff(fa_, x).subs(x, 0) == 1, "A والمماس")
H = x + (1 + x - x ** 2) * sp.exp(-x)
ok(H.subs(x, 0) == 1 and sp.diff(H, x).subs(x, 0) == 1 and len(sp.solve(1 + x - x ** 2, x)) == 2, "H")
vp = (x - 1) * sp.exp(x)
ok(sp.simplify(sp.diff(vp, x) - x * sp.exp(x)) == 0 and vp.subs(x, 0) == -1 and vp.subs(x, 1) == 0, "phi")
ok(abs(float(vp.subs(x, -1)) + 2 / E) < 1e-12 and -1 < -2 / E, "phi(-1)")
# ───── تقني رياضي: الدارة
u = 3 + 9 * sp.exp(-t / 2)
i_ = sp.Rational(3, 5) * (1 - sp.exp(-t / 2))
ok(sp.simplify(u - (12 - 15 * i_)) == 0 and sp.simplify(2 * sp.diff(u, t) + u - 3) == 0, "u_b")
ok(sp.simplify(40 * sp.diff(i_, t) + 20 * i_ - 12) == 0, "ODE i")
ok(float(u.subs(t, 0) + sp.diff(u, t).subs(t, 0) * 2) == 3, "B(2;3)")
t0 = 2 * math.log(3)
ok(2 < t0 < 2.4 and abs(float(u.subs(t, t0)) - 6) < 1e-12 and abs(float(sp.diff(u, t).subs(t, t0)) + 1.5) < 1e-12, "t0")
PL = 40 * i_ * sp.diff(i_, t)
t1 = 2 * math.log(2)
ok(sp.simplify(PL - sp.Rational(36, 5) * (sp.exp(-t / 2) - sp.exp(-t))) == 0 and abs(float(PL.subs(t, t1)) - 1.8) < 1e-12 and 1 < t1 < 2, "P_L")
ok(abs(15 * float(i_.subs(t, t1)) - 4.5) < 1e-12, "u_R0(t1)")
# ───── تقني رياضي: الاشتقاقية والخزان
p0 = (x ** 2 - 2 * x) * sp.sqrt(x)
ok(sp.simplify(sp.diff(p0, x) - sp.sqrt(x) * (5 * x - 6) / 2) == 0, "f0'")
cost = lambda v: v * v + 8 / v
x0 = 4 ** (1 / 3)
ok(abs(cost(x0) - 6 * 2 ** (1 / 3)) < 1e-12 and abs(8 / x0 ** 2 - 2 * x0) < 1e-12, "الأبعاد المثلى")
ok(abs(cost(1.6) - 7.56) < 1e-12 and cost(1.5) > 7.56 > cost(x0) and 1.26 ** 3 > 2, "الوهم")
ok(0 < cost(1.6) - cost(x0) < 0.000752 and 1e-3 / cost(x0) < 0.00014, "الفارق")
ok(abs((-0.8 + math.sqrt(5.64)) ** 3 - 7.56 * (-0.8 + math.sqrt(5.64)) + 8) < 1e-12, "x2")
kv = 2 * math.sqrt(2)
ok(abs(8 / (2 / kv ** (1 / 3)) ** 2 - 4) < 1e-12, "k")
# ───── تقني رياضي: المسألة
Q = (x * sp.exp(x) + 3) / (sp.exp(x) + 1)
same(Q, x + (3 - x) / (sp.exp(x) + 1), "شكل 1")
same(Q, 3 + (x - 3) * sp.exp(x) / (sp.exp(x) + 1), "شكل 2")
gq = sp.exp(x) + x - 2
same(sp.diff(Q, x), sp.exp(x) * gq / (sp.exp(x) + 1) ** 2, "f' TM")
aq = float(sp.nsolve(gq, 0.4))
ok(0.4 < aq < 0.5 and abs(float(Q.subs(x, aq)) - aq - 1) < 1e-12, "alpha TM")
bq = float(sp.nsolve((x - 4) * sp.exp(x) - 1, 4.02))
ok(4 < bq < 4.1 and abs(float(Q.subs(x, bq)) - 4) < 1e-12 and abs(float(sp.diff(Q, x).subs(x, bq)) - 1) < 1e-12, "beta TM")
ok(abs(float(Q.subs(x, 0)) - 1.5) < 1e-12 and float(sp.diff(Q, x).subs(x, 0)) == -0.25, "f(0)")
fk2 = (x * sp.exp(x) + k) / (sp.exp(x) + 1)
ok(sp.simplify(sp.diff(fk2, x) - sp.exp(x) * (sp.exp(x) + x + 1 - k) / (sp.exp(x) + 1) ** 2) == 0, "f_k' TM")
for kk in (-2, 0.2, 1 / E, 1, 5):
    ak = float(sp.nsolve(sp.exp(x) + x + 1 - kk, 0))
    val = float(fk2.subs({x: ak, k: kk}))
    ok(abs(val - ak - 1) < 1e-10 and (val > 1e-9) == (kk > 1 / E + 1e-9), f"ذروة k={kk}")

print(f"{n[0]} OK, {n[1]} FAIL")
sys.exit(1 if n[1] else 0)
