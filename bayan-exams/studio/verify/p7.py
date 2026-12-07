# -*- coding: utf-8 -*-
"""حل مستقل لموضوعي p7 من نصوص الأسئلة وحدها، ثم مطابقة التنقيط مع الملفين النهائيين."""
import math, pathlib, re
import sympy as sp
from sympy import Rational as R

x, t, u = sp.symbols("x t u", real=True)
m = sp.symbols("m", positive=True)
n_ok = 0


def ok(cond, label):
    global n_ok
    assert bool(cond), label
    n_ok += 1


def eq(a, b, label):
    ok(sp.simplify(a - b) == 0, label)


def zeros(f, lo, hi, N=60000):
    """أصفار دالة عددية على [lo,hi] بتغيّر الإشارة مع التنصيف."""
    out, a, fa = [], lo, f(lo)
    for i in range(1, N + 1):
        b = lo + (hi - lo) * i / N
        fb = f(b)
        if fb == 0:
            out.append(b)
        elif fa != 0 and (fa > 0) != (fb > 0):
            p, q = a, b
            for _ in range(80):
                c = (p + q) / 2
                if (f(c) > 0) == (fa > 0):
                    p = c
                else:
                    q = c
            out.append((p + q) / 2)
        a, fa = b, fb
    return out


# =============== «الزخرفة الأندلسية» ===============
a, b, c = sp.symbols("a b c")
gen = (a * t + b) * sp.exp(c * t)
cond = [gen.subs(t, 0), sp.diff(gen, t).subs(t, 0) - 1,
        sp.simplify(sp.diff(gen, t).subs(t, 1) * sp.exp(-c))]
sols = [s for s in sp.solve(cond, [a, b, c], dict=True) if s[a] != 0 and s[c] != 0]
ok(sols == [{a: 1, b: 0, c: -1}], "إعادة بناء phi وحيدة")
phi = t * sp.exp(-t)
ok(sp.limit(phi, t, sp.oo) == 0 and sp.limit(phi, t, -sp.oo) == -sp.oo, "نهايتا phi")
eq(sp.diff(phi, t), (1 - t) * sp.exp(-t), "phi'")
fphi = lambda s: s * math.exp(-s)
r = zeros(lambda s: fphi(s) - 0.25, -5, 30)
ok(len(r) == 2 and 0 < r[0] < 1 and 2 < r[1] < 3, "alpha1 alpha2")
for k, n in [(-2.0, 1), (-0.1, 1), (0.1, 2), (0.3, 2), (0.4, 0), (1.0, 0)]:
    ok(len(zeros(lambda s: fphi(s) - k, -6, 40)) == n, f"phi=k {k}")
ok(1 / math.e < 0.4, "2/5 فوق الذروة")

h = 1 - sp.exp(-u)
eq(sp.diff(h, u) + h, 1, "h حل")
ok(h.subs(u, 0) == 0, "h(0)")
eq(1 - h.subs(u, R(1, 3)), sp.exp(-R(1, 3)), "الجذر التكعيبي")
C = sp.symbols("C")
v = C * sp.exp(-u) + 1
ok(sp.solve(sp.diff(v, u).subs(u, 0), C) == [0], "قيمة حدية عند 0 تفرض الثبات")
ok(all(math.exp(s / 100) > 1 + s / 100 for s in range(1, 3000)), "e^u>1+u")
E = (1 - 1 / x) / sp.E
gam = sp.exp(-x / (x - 1))
ok(sp.limit(gam, x, 1, "+") == 0 and sp.limit(gam, x, sp.oo) == sp.exp(-1)
   and sp.limit(E, x, sp.oo) == sp.exp(-1), "نهايات E و gamma")
eq((E - gam).subs(x, 1 + 1 / u), (sp.exp(u) - 1 - u) / (sp.E * (1 + u) * sp.exp(u)), "الفرق بدلالة u")
fE = lambda s: (1 - 1 / s) / math.e
fg = lambda s: math.exp(-s / (s - 1))
ok(all(fE(1 + k / 50) > fg(1 + k / 50) for k in range(1, 3000)), "E فوق gamma")
ok(0.005 < fE(6) - fg(6) < 0.006, "الفرق عند 6 أقل من 0,006 لا من 0,005")

fm = m * (x - 1) * sp.exp(-m * x)
ok(fm.subs(x, 1) == 0, "A")
ok(len(zeros(lambda s: (s - 1) * math.exp(-s) - 2 * (s - 1) * math.exp(-2 * s), -3, 8)) == 2, "C1 و C2 تلتقيان مرتين")
ok(abs((math.log(2) - 1) * math.exp(-math.log(2)) - 3 * (math.log(2) - 1) * math.exp(-3 * math.log(2))) > 1e-3,
   "الجذر الزائف لا يمر به C3")
ok(sp.limit(fm.subs(m, 2), x, -sp.oo) == -sp.oo and sp.limit(fm.subs(m, R(1, 3)), x, sp.oo) == 0, "نهايتا f_m")
eq(sp.diff(fm, x), m * (1 + m - m * x) * sp.exp(-m * x), "f_m'")
xm = 1 + 1 / m
eq(fm.subs(x, xm), sp.exp(-(m + 1)), "الذروة")
eq(sp.expand_power_exp(gam.subs(x, xm)), sp.exp(-(m + 1)), "المحل الهندسي")
eq(E - fm, (x - 1) / x * (1 / sp.E - phi.subs(t, m * x)), "فرق الغلاف")
for mv in [0.3, 0.7, 1.0, 1.8, 4.0]:
    d = lambda s: fE(s) - mv * (s - 1) * math.exp(-mv * s)
    for k in range(1, 4000):
        s = k / 200 + 1e-4
        if abs(s - 1) < 1e-2 or abs(s - 1 / mv) < 1e-2:
            continue
        ok_sign = (d(s) > 0) == (s > 1)
        assert ok_sign, (mv, s)
    n_ok += 1
    ok(abs(d(1)) < 1e-12 and abs(d(1 / mv)) < 1e-12, "نقطتا الاشتراك A و T_m")
eq(fm.subs(x, 1 / m), (1 - m) / sp.E, "T_m")
eq(sp.diff(fm, x).subs(x, 1 / m), sp.diff(E, x).subs(x, 1 / m), "نفس المماس")
eq(sp.diff(fm, x, 2), m**2 * (m * x - m - 2) * sp.exp(-m * x), "f''")
eq(fm.subs(x, 1 + 2 / m), 2 * sp.exp(-(m + 2)), "I_m")
for mv, n in [(0.2, 2), (0.9, 2), (1.1, 0), (3.0, 0)]:
    ok(len(zeros(lambda s: mv * (s - 1) * math.exp(-mv * s) - math.exp(-2), -2, 120)) == n, f"f_m=e^-2 {mv}")
ok(sp.simplify(fm.subs({m: 1, x: 2}) - sp.exp(-2)) == 0, "حالة m=1")
fQ = lambda s: s * math.exp(-2 * s)
ok(len(zeros(lambda s: fQ(s) - 0.2, 1e-6, 30)) == 0, "Q: لا منحنى")
mp = zeros(lambda s: fQ(s) - 0.125, 1e-6, 30)
ok(len(mp) == 2 and 0 < mp[0] < 0.5 and 1 < mp[1] < 1.5, "P: منحنيان")
d2 = lambda s: s * (1 - s) * math.exp(-2 * s)
ok(d2(mp[0]) > 0 > d2(mp[1]), "اتجاه المنحنيين عند 2")
ok(1 / (2 * math.e) < 0.2, "Q فوق الغلاف")
for val, ref in [(math.exp(-2), .135), (0.5 / math.e, .184), (math.exp(-1.5), .223)]:
    ok(abs(val - ref) < 6e-4, "إحداثيات الرسم")

# =============== «سجل الرحالة» ===============
H = lambda s: 1 + s * math.sin(1 / s)
Rr = lambda s: 1 + s * math.sin(2 / s)
for k in range(1, 20000):
    s = k / 1000
    assert 1 - s - 1e-12 <= H(s) <= 1 + s + 1e-12 and 1 - s - 1e-12 <= Rr(s) <= 1 + s + 1e-12
n_ok += 1
for k in (3, 50, 10**4):
    s1, s2 = 2 / (math.pi / 2 + 2 * k * math.pi), 2 / (3 * math.pi / 2 + 2 * k * math.pi)
    ok(abs(Rr(s1) - 1 - s1) < 1e-12 and abs(Rr(s2) - 1 + s2) < 1e-12, "R تلمس الحاجزين")
    y1, y2 = 1 / (math.pi / 2 + 2 * k * math.pi), 1 / (3 * math.pi / 2 + 2 * k * math.pi)
    ok((H(y1) - 1) / y1 > .999 and (H(y2) - 1) / y2 < -.999, "لا نهاية للنسبة")
ok(abs(Rr(2 / math.pi) - H(2 / math.pi)) > .5, "R ليست H")
g = sp.exp(t) - 1 - t
eq(sp.diff(g, t), sp.exp(t) - 1, "g'")
for k in range(0, 3000):
    s = k / 100
    assert 1 - s - 1e-12 <= math.exp(-s) <= 1 / (1 + s) + 1e-12
    assert math.exp(s) >= 1 + s + s * s / 2 - 1e-12
    if k:
        assert 0 < math.exp(-1 / s) <= 2 * s * s
n_ok += 3
P = x**3 + x - 1
ok(P.subs(x, R(13, 20)) == R(-603, 8000) and P.subs(x, R(7, 10)) == R(43, 1000), "إشارتان")
ok(P.subs(x, R(27, 40)) == R(-1117, 64000) and P.subs(x, R(11, 16)) == R(51, 4096), "التنصيف")
ok(R(11, 16) - R(27, 40) == R(1, 80), "السعة")
ok(P.subs(x, R(137, 200)) == R(51353, 8000000), "P(0,685)")
al = float(sp.Poly(P, x).real_roots()[0].evalf(30))
ok(len(sp.Poly(P, x).real_roots()) == 1 and 0.675 < al < 0.685, "المدور 0,68")
ok(P.subs(x, R(7, 20)) == R(-4857, 8000), "مثال مضاد")
ok(abs(al - .35) < .35 < 4857 / 8000, "الاستنتاج منقوض")
fP = lambda s: s**3 + s - 1
for i in range(0, 101):
    for j in range(i + 1, 101):
        lo, hi = i / 100, j / 100
        if fP(lo) < 0 < fP(hi):
            mid = (lo + hi) / 2
            assert abs(fP(mid)) <= 4 * abs(mid - al) + 1e-12 <= 2 * (hi - lo) + 2e-12
n_ok += 1
Gm1 = lambda s: math.exp(-1 / s) * math.sin(math.exp(1 / s))  # G(alpha-s)-1
for s in (1.0, .3, .1, .05):
    ok(abs(Gm1(s)) <= 2 * s * s and abs(Gm1(s) / s) <= 2 * s, "الحصر عند الوصل")
for delta in (1.0, .2, .05):
    k = int(math.exp(1 / delta) / (2 * math.pi)) + 1
    sp_, sm_ = (1 / math.log(w + 2 * k * math.pi) for w in (math.pi / 2, 3 * math.pi / 2))
    ok(sp_ < delta and sm_ < delta and Gm1(sp_) > 0 > Gm1(sm_), "المنحنى في الجهتين")

# =============== التنقيط في الملفين النهائيين ===============
IN = pathlib.Path(__file__).resolve().parents[1] / "inbox" / "p7"


def num(s):
    return float(s.replace("{,}", "."))


for name, pts in [("gemini-s10", [5, 5, 10]), ("notion-s11", [6, 5, 9])]:
    s = (IN / f"{name}-final.tex").read_text(encoding="utf-8")
    ok([int(p) for p in re.findall(r"^%%EXO points=0?(\d+)", s, re.M)] == pts, f"{name} نقاط التمارين")
    ok(sum(pts) == 20, "المجموع 20")
    bodies = re.findall(r"^%%EXO.*?\n(.*?)^%%ENDEXO", s, re.M | re.S)
    solu = re.findall(r"^%%SOL\n(.*?)^%%ENDSOL", s, re.M | re.S)
    ok(len(bodies) == len(solu) == 3, "ثلاثة تمارين بحلولها")
    for body, sol, p in zip(bodies, solu, pts):
        if name == "notion-s11":
            for part, label in [(body, "الموضوع"), (sol, "الحل")]:
                got = sum(num(v) for v in re.findall(r"\\hfill\s*\\\(([0-9{},]+)\\\) ن", part))
                ok(abs(got - p) < 1e-9, f"{name} {label}: {got} != {p}")
        else:
            got = sum(num(v) for v in re.findall(r"\(\$([0-9{},]+)\$ ن\):\}", sol))
            ok(abs(got - p) < 1e-9, f"{name} الحل: {got} != {p}")

print("OK", n_ok)
