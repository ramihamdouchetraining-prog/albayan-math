# -*- coding: utf-8 -*-
"""تحقق مستقل من ملخص النهايات (p3): الأمثلة المحلولة والفخاخ وأجوبة الاختبار الذاتي.
python studio/verify/p3_fiche.py"""
import sys
from sympy import Rational as R, S, symbols, limit, oo, sqrt, sin, cos, simplify, diff, N

sys.stdout.reconfigure(encoding="utf-8")
x, h = symbols("x h", real=True)
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


# ——— الأمثلة
ok(limit(sqrt(4 * x**2 - 3 * x + 1) + 2 * x, x, -oo) == R(3, 4), "جذرية عند -∞")
ok(limit(sqrt(x**2 + 1) / x, x, -oo) == -1, "فخ الجذر")
for v in (2, 3, 10, 57, 1000.5):
    ok(N((2 * v - 1) / (v + 1)) <= N((2 * v + cos(v**2)) / (v + sin(v))) <= N((2 * v + 1) / (v - 1)), "الحصر")
ok(limit((2 * x - 1) / (x + 1), x, oo) == 2 == limit((2 * x + 1) / (x - 1), x, oo), "طرفا الحصر")
ok(limit(sqrt((9 * x**2 + 1) / (x**2 + 4)), x, -oo) == 3, "المركبة")
f = sqrt(x**2 + 4 * x + 5)
ok(limit(f + x + 2, x, -oo) == 0, "مقارب مائل")
for v in (-1000, -10, -2, 0, 5):
    ok(N((f + x + 2).subs(x, v)) > 0, "الوضع النسبي")
g = 2 + (x - 1) / (x**2 + 1)
ok(g.subs(x, 1) == 2 and limit(g, x, oo) == 2, "منحنى يقطع مقاربه")
ok(limit((sqrt(x + 3) - 2) / (x - 1), x, 1) == R(1, 4), "التمديد")
q = x**3 + 3 * x - 2
ok(q.subs(x, 0) == -2 and q.subs(x, 1) == 2 and q.subs(x, R(1, 2)) == R(-3, 8) and q.subs(x, R(3, 4)) == R(43, 64), "التنصيف")
f = (x**2 - 2 * x + 5) / (x - 1)
ok(simplify(f - (x - 1 + 4 / (x - 1))) == 0, "التفكيك")
ok(simplify(f.subs(x, 2 - x) + f) == 0, "مركز التناظر (1;0)")
ok(simplify(diff(f, x) - (x - 3) * (x + 1) / (x - 1)**2) == 0, "المشتقة")
ok(f.subs(x, -1) == -4 and f.subs(x, 3) == 4 and f.subs(x, 0) == -5, "قيم")
ok(limit(f, x, 1, "+") == oo and limit(f, x, 1, "-") == -oo, "العمودي")
k = x * sqrt(x - 1)
ok(limit(k.subs(x, 1 + h) / h, h, 0, "+") == oo, "نصف مماس عمودي")
ok(simplify(diff(k, x) - (3 * x - 2) / (2 * sqrt(x - 1))) == 0, "مشتقة x√(x-1)")
# منحنيا الحصر في الرسم: 1-1/x <= 1+sin(3.2x)/x <= 1+1/x
ok(all(abs(float(sin(R(32, 10) * R(i, 10)))) <= 1 for i in range(9, 76)), "رسم الحصر")

# ——— الاختبار الذاتي
ok(limit(sqrt(x**2 + 6 * x + 2) + x, x, -oo) == -3, "س1")
ok(limit((3 * x - sin(x)) / (x + 2), x, oo) == 3 and sqrt(3 + 1) == 2, "س2")
ok(limit((sqrt(1 + 3 * x) - 1) / x, x, 0) == R(3, 2) == diff(sqrt(1 + 3 * x), x).subs(x, 0), "س3")
f = (2 * x**2 - 3 * x + 2) / (x - 1)
ok(simplify(f - (2 * x - 1) - 1 / (x - 1)) == 0, "س4")
ok(limit((x**2 - 9) / (sqrt(x + 1) - 2), x, 3) == 24, "س5")
c = x**3 + x - 3
ok(c.subs(x, 1) == -1 and c.subs(x, 2) == 7 and c.subs(x, R(3, 2)) == R(15, 8), "س6")
ok(limit(sqrt((2 + h)**2 - 4) / h, h, 0, "+") == oo, "س7")
p = x**3 - 3 * x**2 + 3 * x + 1
ok(simplify(diff(p, x) - 3 * (x - 1)**2) == 0 and simplify(diff(p, x, 2) - 6 * x + 6) == 0 and p.subs(x, 1) == 2, "س8")
print(f"p3 ملخص النهايات: {n} فحصاً ناجحاً")
