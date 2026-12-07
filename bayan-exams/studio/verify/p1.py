# -*- coding: utf-8 -*-
"""تحقق مستقل من دفعة p1: كل نتيجة تُعاد من معطيات نص التمرين لا من حل العامل.
python studio/verify/p1.py"""
import pathlib, re, sys
from sympy import Rational as R, S, sqrt, symbols, solve, simplify, Interval, solveset, solve_univariate_inequality as ineq

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
x, u, v, a, b, m = symbols("x u v a b m", real=True)
n = 0


def ok(c, label):
    global n
    assert c, label
    n += 1


# ——— Gemini 1: ثلاثة مسارات من A(-1,-1) إلى D(8,5)
f, g = 2 * sqrt(x + 1) - 1, R(2, 3) * x - R(1, 3)
c = solve(a * 81 - 1 - 5, a)[0]
h = c * (x + 1) ** 2 - 1
for fn in (f, g, h):
    ok(fn.subs(x, -1) == -1 and fn.subs(x, 8) == 5, "طرفا المسار")
ok(c == R(2, 27), "c")
E = simplify((f - g).subs(x, u**2 - 1).subs(sqrt(u**2), u))
ok(simplify(E - (-R(2, 3) * (u - R(3, 2)) ** 2 + R(3, 2))) == 0, "E(u)")
ok((f - g).subs(x, R(5, 4)) == R(3, 2), "الفجوة العظمى")
ok(all((f - g).subs(x, R(k, 20)).evalf() <= 1.5 + 1e-12 for k in range(-20, 161)), "عظمى")
ok((f - g).subs(x, 2).evalf() > (f - g).subs(x, 4).evalf(), "E(2)>E(4)")
# ——— Gemini 2: الظل
hh = 4 + (2 - 4) / x * 6                       # المستقيم L(0,4) M(x,2) عند X=6
ok(simplify(hh - (4 - 12 / x)) == 0 and solve(hh, x) == [3], "h")
ok(simplify((hh.subs(x, b) - hh.subs(x, a)) / (b - a) - 12 / (a * b)) == 0, "T")
ok(hh.subs(x, 4) - hh.subs(x, 3) == 1 and (hh.subs(x, 6) - hh.subs(x, 4)) / 2 == R(1, 2), "السرعتان")
ok(solve(hh - 1, x) == [4] and solve(hh - R(8, 5), x) == [5], "اللوحة")
ok(sqrt(17).evalf() < 4.2, "المقارنة")
# ——— Gemini 3: العدسة
d = 2 * x / (x - 2)
ok(simplify(1 / x + 1 / d - R(1, 2)) == 0 and simplify(d.subs(x, d) - x) == 0, "d(d(x))")
ok(solve(d - x, x) == [0, 4] and solve(d - 10, x) == [R(5, 2)], "d=x و d=10")
# ——— Gemini 4: المدفع
p = -(x - 4) ** 2 / 4 + 6
ok(p.subs(x, 0) == 2 == p.subs(x, 8) and p.subs(x, 4) > R(11, 2) and p.subs(x, 6) < R(26, 5), "المسار")
ok(ineq(p > 5, x, relational=False) == Interval.open(2, 6), "فوق الدرون")
ga = -a * (x - 4) ** 2 + 2 + 16 * a
ok(ga.subs(x, 0) == 2 and ga.subs({x: 4, a: R(7, 16)}) == 9, "المعايرة")
ok([ga.subs({x: 4, a: t}) for t in (R(3, 8), R(1, 2))] == [8, 10], "طرفا المجال")
# ——— Notion 1: اللعبة
P1, P2 = (1 - x) ** 2, 1 - x**2
ok(simplify(P2 - P1 - 2 * x * (1 - x)) == 0, "الفرق")
ok([s for s in solve(P1 - R(3, 4), x) if 0 <= s <= 1] == [1 - sqrt(3) / 2], "المسار العلوي")
ok([s for s in solve(P2 - R(3, 4), x) if 0 <= s <= 1] == [R(1, 2)], "المسار السفلي")
# ——— Notion 2: الشيفرة
code = {0: "ب", R(1, 4): "ر", R(1, 2): "ه", 1: "ا", 2: "ن"}
ok("".join(code[c_] for c_ in (S(0), R(1, 2) ** 2, sqrt(R(1, 4)), sqrt(1), 1 / R(1, 2))) == "برهان", "برهان")
ok(set(solve(x**2 - R(1, 4), x)) == {R(-1, 2), R(1, 2)} and solve(sqrt(x) - R(1, 2), x) == [R(1, 4)], "حلول")
# ——— Notion 3: الحديقة
A = x * (10 - x)
ok(ineq(A >= 16, x, relational=False) == Interval(2, 8) and A.subs(x, 1) == 9 and A.subs(x, 5) == 25, "الحديقة")
# ——— Notion 4: الثقب
gg = 1 / ((2 * x + 1) / (x + 1))
ok(simplify(gg - (R(1, 2) + 1 / (4 * (x + R(1, 2))))) == 0, "شكل g")
ok(simplify(gg.subs(x, v) - gg.subs(x, u) - (u - v) / (4 * (u + R(1, 2)) * (v + R(1, 2)))) == 0, "الفرق")
ok(solve(gg - R(1, 2), x) == [] and solveset((x + 1) - 0, x) == {-1}, "المخرجان المستحيلان")
ok(gg.subs(x, -2) == R(1, 3) and gg.subs(x, 0) == 1, "المثال المضاد")
# ——— ملخص الدوال المرجعية: المهارة المحلولة وأمثلة الفخاخ وأجوبة الاختبار الذاتي
x0 = symbols("x0", real=True)
ok(ineq((2 - x) / (x + 1) <= 0, x, relational=False) == Interval.open(-S.Infinity, -1).union(Interval(2, S.Infinity)), "مهارة المتراجحة")
ok(solveset(1 / x - 2 >= 0, x, S.Reals) == Interval.Lopen(0, R(1, 2)), "فخ 5")
f1 = 1 / (x - 3)
ok(f1.subs(x, 2) == -1 and f1.subs(x, 4) == 1, "اختبار 1")
g2 = 3 * (x + 4) ** 2 - 7
ok(simplify(g2 - (3 * x**2).subs(x, x + 4) + 7) == 0 and g2.subs(x, -4) == -7, "اختبار 2")
h3 = -5 / (x + 1)
ok(-sqrt(11) < R(-32, 10) < -1 and (h3.subs(x, -sqrt(11)) - h3.subs(x, R(-32, 10))).evalf() < 0, "اختبار 3")
ok(simplify((3 * x + 1) / (x + 2) - (3 - 5 / (x + 2))) == 0, "اختبار 4")
q5 = 2 * sqrt(x) + 1
T = lambda s, t: (q5.subs(x, t) - q5.subs(x, s)) / (t - s)
ok(T(1, 4) == R(2, 3) and T(4, 9) == R(2, 5), "اختبار 5")
P = x**2 - 6 * x + 5
ok(simplify(P - ((x - 3) ** 2 - 4)) == 0 and set(solve(P, x)) == {1, 5} and ineq(P < 0, x, relational=False) == Interval.open(1, 5), "اختبار 6")
print(f"p1: {n} فحصاً ناجحاً")
