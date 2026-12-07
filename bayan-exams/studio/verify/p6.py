# -*- coding: utf-8 -*-
"""حل مستقل لمواضيع p6 من نصوص الأسئلة وحدها."""
import sympy as sp
from sympy import Rational as R

x, y = sp.symbols("x y", real=True)
n_ok = 0


def ok(cond, label):
    global n_ok
    assert bool(cond), label
    n_ok += 1


def eq(a, b, label):
    ok(sp.simplify(a - b) == 0, label)


def count_on(expr, lo, hi, N=200001):
    """عدد تغيرات الإشارة وأصفار الشبكة لدالة عددية على [lo,hi]."""
    f = sp.lambdify(x, expr, "math")
    roots, prev = 0, None
    for i in range(N):
        v = f(lo + (hi - lo) * i / (N - 1))
        s = 0 if abs(v) < 1e-12 else (1 if v > 0 else -1)
        if s == 0:
            if prev != 0:
                roots += 1
        elif prev not in (None, 0) and s != prev:
            roots += 1
        prev = s
    return roots


# ---------- «ورقة التحقيق» ----------
f1 = (x - R(1, 2)) ** 2 - R(1, 16)
ok(f1.subs(x, 0) * f1.subs(x, 1) > 0 and f1.subs(x, R(1, 4)) == 0, "ادعاء 1 خاطئ")
ok(sp.diff(x**3, x).subs(x, 0) == 0, "ادعاء 2 خاطئ")
ok(sp.limit(sp.exp(-x), x, sp.oo) == 0, "ادعاء 3 خاطئ")
C, t = sp.symbols("C t")
eq(sp.diff(2 + C * sp.exp(-2 * t), t), -2 * (2 + C * sp.exp(-2 * t)) + 4, "ادعاء 4 صحيح")
ok(len(sp.solve(x**3 - x, x)) == 3, "ادعاء 5 خاطئ")
g = x**3 - 3 * x
ok(sorted(sp.solve(sp.diff(g, x), x)) == [-1, 1], "g'")
ok((g.subs(x, -1), g.subs(x, 1), g.subs(x, -2), g.subs(x, 2)) == (2, -2, -2, 2), "قيم g")
for k, n in [(-3, 0), (-2, 2), (0, 3), (R(3, 2), 3), (2, 2), (3, 0)]:
    r = [s for s in sp.Poly(g - k, x).real_roots(multiple=False) if -2 <= s[0] <= 2]
    ok(len(r) == n, f"g=k {k}")
for a, b in [(-2, -1), (-1, 0), (1, 2)]:
    ok((g.subs(x, a) - 1) * (g.subs(x, b) - 1) < 0, "قيمة 1")
f = (x**2 + 1) / (x - 1)
eq(f, x + 1 + 2 / (x - 1), "تفكيك")
h = x**2 - 2 * x - 1
eq(sp.diff(f, x), h / (x - 1) ** 2, "f'")
al, be = 1 - sp.sqrt(2), 1 + sp.sqrt(2)
eq(sp.radsimp(f.subs(x, al)), 2 - 2 * sp.sqrt(2), "f(alpha)")
eq(sp.radsimp(f.subs(x, be)), 2 + 2 * sp.sqrt(2), "f(beta)")
eq(f.subs(x, 2 - x), 4 - f, "تناظر")
ok(set(sp.solve(f + 2, x)) == {-1 - sp.sqrt(2), -1 + sp.sqrt(2)}, "f=-2")
ok(set(sp.solve(f - 6, x)) == {3 - sp.sqrt(2), 3 + sp.sqrt(2)}, "f=6")
for k, n in [(-3, 2), (2 - 2 * sp.sqrt(2), 1), (2, 0), (2 + 2 * sp.sqrt(2), 1), (6, 2)]:
    d = sp.expand((-k) ** 2 - 4 * (1 + k))
    ok((2 if d > 0 else 1 if sp.simplify(d) == 0 else 0) == n, f"f=k {k}")

# ---------- «ملف الأرشيف» ----------
gx = 8 * x / (x**2 + 4)
ok((gx.subs(x, -2), gx.subs(x, 2), sp.diff(gx, x).subs(x, 0)) == (-2, 2, 2), "g المرسومة")
ok(sorted(sp.solve(sp.diff(gx, x), x)) == [-2, 2], "مماسان أفقيان")
F = sp.exp(gx)
ok(sp.limit(F, x, sp.oo) == 1 and sp.limit(F, x, -sp.oo) == 1, "نهايتا F")
eq(sp.diff(F, x).subs(x, 0), 2, "مماس F")
for k, n in [(0.1, 0), (0.5, 2), (1.0000, 1), (3.0, 2), (7.5, 0)]:
    ok(count_on(F - k, -4000.0, 4000.0, 400001) == n, f"F=k {k}")
h2 = 3 * sp.exp(-x / 3) + 2
eq(3 * sp.diff(h2, x) + h2, 2, "المعادلة")
ok(h2.subs(x, 0) == 5, "شرط ابتدائي")
eq((h2.subs(x, x + 1) - 2) * sp.exp(R(1, 3)), h2 - 2, "علاقة الجذر التكعيبي")
eq(h2.subs(x, 3), 2 + 3 / sp.E, "حد المتراجحة")
ok(sp.diff(h2, x).subs(x, 0) < 0, "اتجاه المتراجحة x<=3")
w = (sp.cbrt(x) - 2) / (x - 8)
ok(abs(float(w.subs(x, 8 + R(1, 10**7)).evalf(30)) - 1 / 12) < 1e-7, "m")
L = sp.cbrt(x**3 + 3 * x**2) - x
ok(abs(float(L.subs(x, 10**8).evalf(40)) - 1) < 1e-7, "L")
p = x**3 + 2 * x - 4
ok((p.subs(x, 1), p.subs(x, 2), p.subs(x, R(3, 2)), p.subs(x, R(5, 4))) == (-1, 8, R(19, 8), R(29, 64)), "تنصيف")
fr = sp.sqrt(x**2 - 2 * x - 8)
eq(fr.subs(x, 2 - x), fr, "محور التناظر")
ok(sp.limit(fr - (x - 1), x, sp.oo) == 0 and sp.limit(fr - (1 - x), x, -sp.oo) == 0, "مقاربان")
ok(sp.limit(fr / (x - 4), x, 4, "+") == sp.oo, "نصف مماس عمودي")
eq(sp.diff(fr, x), (x - 1) / fr, "f'")
eq(fr.subs(x, 6) + sp.diff(fr, x).subs(x, 6) * (x - 6), R(5, 4) * x - R(7, 2), "مماس 6")
for i in range(1, 400):
    v = 4 + i / 20
    ok(float(sp.diff(fr, x).subs(x, v)) > 1, "f'>1")
    if i > 60:
        break


def sols(m):
    out = []
    for r in sp.solve(sp.Eq(x**2 - 2 * x - 8, (x - 1 + m) ** 2), x):
        if (r <= -2 or r >= 4) and r - 1 + m >= 0:
            out.append("L" if r <= -2 else "R")
    return out


for m, exp_ in [(-4, []), (-3, ["R"]), (-1, ["R"]), (0, []), (2, []), (3, ["L"]), (5, ["L"])]:
    ok(sols(m) == exp_, f"المناقشة m={m} {sols(m)}")
ok(sp.sqrt(x**2 - 2 * abs(x) - 8).subs(x, -6) == fr.subs(x, 6), "زوجية k")

# ---------- «رقعة الاستدلال» ----------
a, b = sp.symbols("a b")
ok(sp.solve([a + b - 1, a - 2], [a, b]) == {a: 2, b: -1}, "a b")
ok(R(7, 5) ** 2 < 2 < R(3, 2) ** 2, "حصر جذر 2")
Fq = 1 / (1 + x)
c = (sp.sqrt(5) - 1) / 2
eq(sp.radsimp(Fq.subs(x, c)), c, "النقطة الصامدة")
ok(Fq.subs(x, R(3, 5)) - R(3, 5) == R(1, 40) and Fq.subs(x, R(2, 3)) - R(2, 3) == -R(1, 15), "حصر")
prev = 0
for n in range(1, 41):
    u = sp.Poly(x**n + x - 1, x)
    roots = [float(r.evalf()) for r in u.real_roots()]
    pos = [r for r in roots if 0 < r < 1]
    ok(len(pos) == 1, "u_n وحيد")
    un = pos[0]
    ok(un > prev, "متزايدة")
    prev = un
    ok(n * (1 - un) ** 2 <= un + 1e-12 and un >= 1 - n**-0.5 - 1e-12, "متراجحة وحصر")
    if n % 2:
        ok(len(roots) == 1, "فردي: حل وحيد")
    else:
        ok(len(roots) == 2 and -2 < min(roots) < -1, "زوجي: حلان")

# ---------- «المرصد الفلكي» ----------
a, b, C, x0, y0 = sp.symbols("a b C x0 y0", nonzero=True)
gen = (y0 + b / a) * sp.exp(a * (x - x0)) - b / a
eq(sp.diff(gen, x), a * gen + b, "حل بشرط ابتدائي")
eq(gen.subs(x, x0), y0, "الشرط")
k = sp.symbols("k")
ok(set(sp.solve(k * (1 - 2 * k), k)) == {0, R(1, 2)}, "الحلول الثابتة")
fl = sp.exp(x) / (2 * (sp.exp(x) + 1))
eq(sp.diff(fl, x), fl * (1 - 2 * fl), "E'")
ok(fl.subs(x, 0) == R(1, 4) and sp.limit(fl, x, sp.oo) == R(1, 2) and sp.limit(fl, x, -sp.oo) == 0, "نهايتا f")
t = sp.symbols("t", real=True)
v = 40 * sp.exp(-t / 4) + 20
m_, k_, g_ = 40, 10, 5
eq(m_ * sp.diff(v, t), m_ * g_ - k_ * v, "حركة المسبار")
ok(v.subs(t, 0) == 60 and sp.diff(v, t).subs(t, 0) == -10 and 60 - 10 * 4 == 20, "المماس يمر من B")
eq((v - 20).subs(t, t + 4) * sp.E, v - 20, "t+4")
eq((v - 20).subs(t, t + 2) * sp.sqrt(sp.E), v - 20, "t+2")
t0 = sp.solve(v - 25, t)[0]
ok(8 < float(t0) < 12, "t0")
eq(sp.diff(v, t).subs(t, t0), -R(5, 4), "v'(t0)")
fe = (x**2 + x - 1) * sp.exp(-x)
eq(sp.diff(fe, x), -(x + 1) * (x - 2) * sp.exp(-x), "f'")
ok(fe.subs(x, -1) == -sp.E and sp.simplify(fe.subs(x, 2) - 5 * sp.exp(-2)) == 0, "حدّيتان")
ok(sp.limit(fe, x, sp.oo) == 0 and sp.limit(fe, x, -sp.oo) == sp.oo, "نهايتا f")
ok(sp.diff(fe, x).subs(x, 0) == 2 and fe.subs(x, 0) == -1, "مماس 0")
for mv, n in [(-3.0, 0), (-1.0, 2), (0.0, 2), (0.3, 3), (1.0, 1)]:
    ok(count_on(fe - mv, -8.0, 25.0, 330001) == n, f"f=m {mv}")
eq(sp.diff(fe, x) + fe, (2 * x + 1) * sp.exp(-x), "حل خاص")
yg = fe + C * sp.exp(-x)
ok(sp.solve(sp.diff(yg, x).subs(x, R(1, 2)), C) == [R(9, 4)], "C")
gg = yg.subs(C, R(9, 4))
eq(sp.diff(gg, x), -(x - R(1, 2)) ** 2 * sp.exp(-x), "g'")
eq(sp.diff(gg, x, 2), (x - R(1, 2)) * (x - R(5, 2)) * sp.exp(-x), "g''")
eq(gg.subs(x, R(1, 2)), 2 * sp.exp(-R(1, 2)), "ترتيب الانعطاف")

print("p6:", n_ok, "فحصاً ناجحاً")
