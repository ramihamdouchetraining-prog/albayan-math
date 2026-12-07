# -*- coding: utf-8 -*-
"""تحقق مستقل من دفعة p2 (معادلة مستقيم والجمل): كل نتيجة تُعاد من معطيات نص التمرين لا من حل العامل.
python studio/verify/p2.py"""
import itertools, sys
from sympy import Rational as R, S, symbols, solve, simplify, linsolve, Matrix, EmptySet, expand

sys.stdout.reconfigure(encoding="utf-8")
x, y, m, a, b, c, u, v = symbols("x y m a b c u v")
n = 0


def ok(cond, label):
    global n
    assert cond, label
    n += 1


def line(P, Q):
    """المستقيم المار بنقطتين: (a, b, c) في ax+by+c=0"""
    return (Q[1] - P[1], P[0] - Q[0], (Q[0] - P[0]) * P[1] - (Q[1] - P[1]) * P[0])


def on(L, P):
    return simplify(L[0] * P[0] + L[1] * P[1] + L[2]) == 0


def same(L, M):
    return Matrix([L, M]).rank() == 1


def meet(e1, e2):
    return solve([e1, e2], [x, y], dict=True)


# ——— Gemini 1: القطارات
D1, D2 = line((0, 0), (5, 300)), line((1, 300), (4, 0))
ok(same(D1, (60, -1, 0)) and same(D2, (-100, -1, 400)), "معادلتا القطارين")
I = meet(y - 60 * x, y + 100 * x - 400)[0]
ok((I[x], I[y]) == (R(5, 2), 150), "I")
D3 = (60, -1, -60)
ok(on(D3, (1, 0)) and meet(y - 60 * x, 60 * x - y - 60) == [], "D3 يوازي D1")
ok(60 * 3 - 60 == 120 < 150 and solve(60 * x - 60 - 150, x) == [R(7, 2)], "T3 والجسر")
ok(on(line((1, 30), (4, 270)), (R(5, 2), 150)), "ادعاء المراقب صحيح")
# ——— Gemini 2: الميناء
d1 = line((-3, 1), (0, 3))
ok(same(d1, (2, -3, 9)) and on(d1, (6, 7)) and not on(d1, (5, 6)), "d1 و R و C")
K = meet(2 * x - 3 * y + 9, x + 2 * y - 13)[0]
ok((K[x], K[y]) == (3, 5) and 0 < K[x] < 6 and Matrix([[2, -3], [1, 2]]).det() == 7, "K")
ok(on((2, -3, -8), (4, 0)) and same((-4, 6, -18), d1), "d3 و d4")
# ——— Gemini 3: التسعيرات
s = solve([10 * a + b - 9, 30 * a + b - 15], [a, b])
ok(s[a] == R(3, 10) and s[b] == 6, "الصيغة 2")
f = [lambda t: R(6, 10) * t, lambda t: s[a] * t + s[b], lambda t: S(18)]
ok(f[0](20) == f[1](20) == 12 and f[1](40) == f[2](40) == 18, "M و N")
for t in range(0, 51):
    best = min(range(3), key=lambda i: f[i](t))
    ok(f[best](t) == f[0 if t <= 20 else 1 if t <= 40 else 2](t), f"الأوفر عند {t}")
s = solve([u + v - 45, 400 * u + 700 * v - 22500], [u, v])
ok(s[u] == 30 and s[v] == 15 and 22500 - 18000 == 4500, "الطرود")
# ——— Gemini 4: عائلة المستقيمات
Dm = (m - 1) * x + (2 * m + 1) * y - (5 * m - 2)
ok(simplify(Dm.subs({x: 3, y: 1})) == 0, "النقطة الثابتة")
ok(solve([Dm.subs(m, 0), Dm.subs(m, 1)], [x, y]) == {x: 3, y: 1}, "وحدانيتها")
ok(expand(Dm.subs(m, 1)) == 3 * y - 3 and solve(Dm.subs(m, R(-1, 2)), x) == [3], "موازيان للمحورين")
ok(simplify(Dm.subs({m: R(2, 5), x: 0, y: 0})) == 0 and solve(Dm.subs(m, R(2, 5)), y) == [x / 3], "عبر المبدأ")
det = Matrix([[2, -1], [m - 1, 2 * m + 1]]).det()
ok(expand(det - (5 * m + 1)) == 0, "المحدد")
ok(meet(2 * x - y + 1, Dm.subs(m, R(-1, 5))) == [], "توازٍ تام")
sol = solve([2 * x - y + 1, Dm], [x, y])
ok(simplify(sol[x] - (3 * m - 3) / (5 * m + 1)) == 0 and simplify(sol[y] - (11 * m - 5) / (5 * m + 1)) == 0, "x_m و y_m")
ok(solve(Dm.subs({x: 1, y: 3}), m) == [-2], "m=-2")

# ——— Notion 1: السجل
pts = {"A": (-2, -1), "B": (0, 1), "C": (2, 4), "D": (4, 5)}
ok(same(line(pts["A"], pts["B"]), (1, -1, 1)) and not on((1, -1, 1), pts["C"]), "AB")
ok(on(line(pts["A"], pts["C"]), (0, R(3, 2))) and same(line(pts["A"], pts["C"]), (R(5, 4), -1, R(3, 2))), "AC")
triples = [t for t in itertools.combinations(pts, 3) if on(line(pts[t[0]], pts[t[1]]), pts[t[2]])]
ok(triples == [("A", "B", "D")], "ثلاث قراءات مستقيمة وحيدة")
ok(on((1, -1, 1), (5, 6)) and not on((1, -1, 1), (3, 5)) and on((1, -1, 1), (2, 3)), "E و F و x=2")
# ——— Notion 2: الإلغاء
e1, e2 = m * x + y - 1, 2 * x + (m - 1) * y - 1
ok(expand(Matrix([[m, 1], [2, m - 1]]).det() - (m - 2) * (m + 1)) == 0, "محدد الجملة")
ok(expand((e1 - e2) - (m - 2) * (x - y)) == 0, "الطرح")
ok(simplify(e1.subs(m, 2) - e2.subs(m, 2)) == 0 and e1.subs({m: 2, x: 0, y: 1}) == 0, "m=2 منطبقان")
ok(meet(e1.subs(m, -1), e2.subs(m, -1)) == [], "m=-1 لا حل")
sol = solve([e1, e2], [x, y])
ok(simplify(sol[x] - 1 / (m + 1)) == 0 and simplify(sol[y] - 1 / (m + 1)) == 0, "الحل العام")
ok(e1.subs({m: 2, x: R(1, 3), y: R(1, 3)}) == 0, "(1/3;1/3)")
# ——— Notion 3: الميزان
s = solve([x + y - 17, 2 * x + 5 * y - 55], [x, y])
ok(s[x] == 10 and s[y] == 7 and 11 * 2 + 6 * 5 == 52 and Matrix([[1, 1], [2, 5]]).det() == 3, "الصندوق")
possible = {2 * i + 5 * (17 - i) for i in range(18)}
ok(possible == {T for T in range(0, 200) if 34 <= T <= 85 and (T - 34) % 3 == 0}, "القيم الممكنة لـ T")
ok(56 not in possible and 58 in possible and 2 * 9 + 5 * 8 == 58, "56 و 58")
# ——— Notion 4: الرسائل
msg = {"I": 2 * x + y - 8, "II": x - y - 1, "III": x - 2}
P = {k: meet(msg[k[0]], msg[k[1]])[0] for k in (("I", "II"), ("I", "III"), ("II", "III"))}
pq = [(p[x], p[y]) for p in P.values()]
ok(pq == [(3, 2), (2, 4), (2, 1)], "P Q R")
ok([p for p in pq if sum(p) == 5] == [(3, 2)] and msg["III"].subs(x, 3) != 0, "المزوّرة III")
ok([sum(p) for p in pq] == [5, 6, 3], "قيم s")
# ——— ملخص الدرس: الأمثلة وأجوبة الاختبار الذاتي
ok(on(line((0, 1), (1, 3)), (2, 5)) and same(line((0, 1), (1, 3)), (2, -1, 1)), "مثال المستقيم")
ok(2 * 2 - 1 * 4 == 0 and not on(line((1, 1), (3, 2)), (5, 4)) and on(line((1, 1), (3, 2)), (5, 3)), "مثال الاستقامية")
ok(same((4, -2, 2), (2, -1, 1)) and not same((2, -1, -3), (2, -1, 1)) and on((2, -1, 1), (2, 5)), "ثلاثة أحكام")
s = solve([x + y - 5, 2 * x - y - 1], [x, y])
ok(s == {x: 2, y: 3} and 1 * (-1) - 1 * 2 == -3 and 5 * (-1) - 1 * 1 == -6 and 1 * 1 - 5 * 2 == -9, "الطرق الثلاث")
ok(meet(x + y - 5, 2 * x + 2 * y - 8) == [] and same((1, 1, -5), (2, 2, -10)), "حالتا D=0")
ok(solve(2 * x - 3 * y + 6, y) == [R(2, 3) * x + 2] and 2 * 3 - 3 * 2 == 0, "اختبار 1")
ok(solve(3 * x - 6, x) == [2], "اختبار 2")
ok(not on(line((0, 0), (2, 1)), (4, 3)), "اختبار 3")
ok(solve([x + y - 5, x - y - 1], [x, y]) == {x: 3, y: 2}, "اختبار 4")
ok(same((1, 1, -2), (2, 2, -4)), "اختبار 5")
print(f"p2: {n} فحصاً ناجحاً")
