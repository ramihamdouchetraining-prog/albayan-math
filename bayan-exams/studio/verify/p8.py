# -*- coding: utf-8 -*-
"""حل مستقل لموضوعي p8 من نصوص الأسئلة وحدها، ثم مطابقة التنقيط مع الملفين النهائيين."""
import math, pathlib, re
import sympy as sp
from sympy import Rational as R

x, t = sp.symbols("x t", real=True)
a, b, c, lam = sp.symbols("a b c lam", real=True)
n_ok = 0


def ok(cond, label):
    global n_ok
    assert bool(cond), label
    n_ok += 1


def eq(p, q, label):
    ok(sp.simplify(p - q) == 0, label)


def sign_changes(f, lo, hi, N=40000):
    out, prev = [], None
    for i in range(N + 1):
        s = lo + (hi - lo) * i / N
        v = f(s)
        if abs(v) < 1e-14:
            continue
        sg = v > 0
        if prev is not None and sg != prev:
            out.append(s)
        prev = sg
    return out


# =============== «لوحة الدائرة الإلكترونية» ===============
gen = (a * x**2 + b * x + c) * sp.exp(-x)
sol = sp.solve([gen.subs(x, 0) - 2, sp.diff(gen, x).subs(x, 0) + 2, gen.subs(x, 1) - 3 / sp.E], [a, b, c], dict=True)
ok(sol == [{a: 1, b: 0, c: 2}], "إعادة بناء f0")
f0 = (x**2 + 2) * sp.exp(-x)
eq(sp.diff(f0, x), -((x - 1) ** 2 + 1) * sp.exp(-x), "f0'")
ok(sp.limit(f0, x, sp.oo) == 0 and sp.limit(f0, x, -sp.oo) == sp.oo, "نهايتا f0")
F0 = sp.lambdify(x, f0, "math")
ok(F0(1) > 1 > F0(2), "حصر alpha")
eq(sp.diff(f0, x, 2), (x - 2) ** 2 * sp.exp(-x), "f0''")
d = f0 - (sp.diff(f0, x).subs(x, 2) * (x - 2) + f0.subs(x, 2))
D = sp.lambdify(x, d, "math")
ok(all(D(2 + k / 200) > 0 for k in range(-800, 801) if abs(k) > 2), "C0 فوق T2")
ok(max(D(1.5 + k / 100) for k in range(101)) < 0.001, "الفرق أقل من 0,001")
f1 = sp.diff(f0, x)
eq(f1.subs(x, 2), -2 * sp.exp(-2), "K1")

n_ = sp.symbols("n", positive=True, integer=True)
P = x**2 + 2
f = f0
for n in range(0, 9):
    Pn = (x - n) ** 2 + 2 - n
    eq(P, Pn, f"P_{n}")
    eq(f, (-1) ** n * Pn * sp.exp(-x), f"f_{n}")
    roots = sign_changes(sp.lambdify(x, Pn, "math"), n - 6.0, n + 6.01)
    ok(bool(roots) == (n >= 3), f"تغير إشارة P_{n}")
    ext = sign_changes(sp.lambdify(x, sp.diff(f, x), "math"), n - 5.0, n + 7.013)
    ok(len(ext) == (2 if n >= 2 else 0), f"قيم حدية f_{n}: {len(ext)}")
    for r, s in zip(ext, (n + 1 - math.sqrt(max(n - 1, 0)), n + 1 + math.sqrt(max(n - 1, 0)))):
        ok(abs(r - s) < 1e-2, f"a_n b_n {n}")
        ok(abs(float(f.subs(x, s)) - (-1) ** n * 2 * (s - n) * math.exp(-s)) < 1e-9, f"قيمة حدية {n}")
    infl = sign_changes(sp.lambdify(x, sp.diff(f, x, 2), "math"), n - 4.0, n + 9.017)
    ok(len(infl) == (2 if n >= 1 else 0), f"انعطاف f_{n}: {len(infl)}")
    if n >= 1:
        xm, xp = n + 2 - math.sqrt(n), n + 2 + math.sqrt(n)
        ok(abs(infl[0] - xm) < 1e-2 and abs(infl[1] - xp) < 1e-2, f"فاصلتا الانعطاف {n}")
        ym, yp = (float(f.subs(x, v)) for v in (xm, xp))
        ok(abs(ym - (-1) ** n * (6 - 4 * math.sqrt(n)) * math.exp(-xm)) < 1e-9, f"ترتيب I- {n}")
        ok(abs(yp - (-1) ** n * (6 + 4 * math.sqrt(n)) * math.exp(-xp)) < 1e-9, f"ترتيب I+ {n}")
        ok((ym * yp > 0) == (n <= 2) and ym != 0, f"الجهة {n}")
        ok(n + 3 - math.sqrt(n + 1) > xm, f"تزايد x- {n}")
    y_n = (-1) ** n * (2 - n) * sp.exp(-x)
    eq(f - y_n, (-1) ** n * (x - n) ** 2 * sp.exp(-x), f"f-y {n}")
    ok(sp.solve(sp.simplify((sp.diff(f, x) + f) * sp.exp(x)), x) == [n], f"تماس وحيد {n}")
    P = sp.expand(P - sp.diff(P, x))
    f = sp.diff(f, x)

C = sp.symbols("C")
h = 2 + 2 * sp.exp(-x)
eq(sp.diff(h, x) + h, 2, "h")
ok(h.subs(x, 0) == 4, "h(0)")
for n in (1, 2, 5):
    ok(abs(float(h.subs(x, R(1, n)) - 2 - 2 * sp.exp(-R(1, n)))) < 1e-12, "حد المتراجحة")
v = C * sp.exp(-x) + 2
eq(sp.diff(v, x, 2), C * sp.exp(-x), "لا انعطاف")
Q = sp.Function("Q")(x)
eq(sp.diff(Q * sp.exp(-x), x) + Q * sp.exp(-x), sp.diff(Q, x) * sp.exp(-x), "g_P")
F = (a * x**2 + 2) * sp.exp(-x)
ok(F.subs(x, 0) == 2 and sp.diff(F, x).subs(x, 0) == -2, "شروط F")
eq(sp.diff(F, x, 2), (a * (x - 2) ** 2 + 2 * (1 - a)) * sp.exp(-x), "F''")
for av in [-3, -0.5, 0, 0.3, 0.999, 1, 1.001, 2, 7]:
    g = lambda s: av * (s - 2) ** 2 + 2 * (1 - av)
    vals = [g(-40 + k / 500) for k in range(60001)]
    zero_no_change = min(abs(q) for q in vals) < 1e-9 and not (min(vals) < -1e-9 and max(vals) > 1e-9)
    ok(zero_no_change == (av == 1), f"a={av}")
for s, ref in [(1.5, .056), (4, .073), (4 - math.sqrt(2), .026), (4 + math.sqrt(2), .052), (7, .023)]:
    ok(abs((s - 2) ** 2 * math.exp(-s) - ref) < 6e-4, "قيم رسم f2")

# =============== «ورقة الورشة» ===============
bb = R(183, 10) - 3 * x
ok(sp.solve(bb - 4, x) == [R(143, 30)], "حد المجال")
V = sp.expand(20 * x * bb)
eq(V, 366 * x - 60 * x**2, "V")
ok(V.subs(x, 3) == 558 and V.subs(x, R(31, 10)) == 558, "القراءتان")
ok(sp.solve(sp.diff(V, x), x) == [R(61, 20)] and V.subs(x, R(61, 20)) == R(11163, 20), "القمة")
ok(sp.diff(V, x).subs(x, 3) == 6 and sp.diff(V, x).subs(x, R(31, 10)) == -6, "V'")
ok(abs(558.15 - 558) < 0.25, "التقريب إلى 0,5")
ok((V.subs(x, 1), V.subs(x, 2), V.subs(x, 4), V.subs(x, R(9, 2))) == (306, 492, 504, 432), "قيم الحصر")
ok(V.subs(x, R(143, 30)) < 450, "لا حل بعد 4,5")
r = [s for s in sp.solve(V - 450, x) if 1 <= s <= R(143, 30)]
ok(len(r) == 2 and 1 < min(r) < 2 and 4 < max(r) < 4.5, "حلان")
ok(V.subs(x, R(51, 20)) == V.subs(x, R(71, 20)) == R(10863, 20), "بناء ارتفاعين")
Vl = 20 * lam * x * (R(183, 10) * lam - 3 * x)
eq(Vl, lam**3 * V.subs(x, x / lam), "التشابه")
ok(sp.solve(R(183, 10) * lam - 4 - 3, lam) == [R(70, 183)], "أصغر معامل مقبول")
l0c = R(450) / R(11163, 20)
ok(l0c == R(3000, 3721) and R(93, 100) ** 3 < l0c < R(94, 100) ** 3, "lambda0")
l0 = float(l0c) ** (1 / 3)
x0 = 3.05 * l0
ok(2.8 < x0 < 2.9 and 18.3 * l0 - 3 * x0 >= 4, "x0 بين تدريجتين")
best = max(float(Vl.subs({lam: l0, x: R(k, 10)})) for k in range(10, 48) if 18.3 * l0 - 0.3 * k >= 4)
ok(best < 450, "الآلة لا تحقق الشرط عند lambda0")
v47 = Vl.subs({lam: R(47, 50), x: R(29, 10)})
ok(v47 == R(5794113, 12500) and v47 > 450, "الاقتراح")
ok(R(183, 10) * R(47, 50) - R(87, 10) == R(4251, 500), "العرض")
roots = [float(s) for s in sp.solve(Vl.subs(x, R(29, 10)) - 450, lam) if s > 0.6]
ok(len(roots) == 1 and l0 < roots[0] < 0.94 and 18.3 * roots[0] - 8.7 >= 4, "معامل أصغر")
grid = {k: V.subs(x, R(k, 10)) for k in range(10, 48)}
top = max(grid.values())
ok(top == 558 and [k for k in grid if grid[k] == top] == [30, 31], "أفضل حجم قابل للقص")

# =============== التنقيط في الملفين النهائيين ===============
IN = pathlib.Path(__file__).resolve().parents[1] / "inbox" / "p8"


def num(s):
    return float(s.replace("{,}", "."))


for name, pts in [("gemini-s12", [5, 5, 10]), ("notion-s13", [10, 10])]:
    s = (IN / f"{name}-final.tex").read_text(encoding="utf-8")
    ok([int(p) for p in re.findall(r"^%%EXO points=0?(\d+)", s, re.M)] == pts, f"{name} نقاط التمارين")
    ok(sum(pts) == 20, "المجموع 20")
    bodies = re.findall(r"^%%EXO.*?\n(.*?)^%%ENDEXO", s, re.M | re.S)
    solu = re.findall(r"^%%SOL\n(.*?)^%%ENDSOL", s, re.M | re.S)
    ok(len(bodies) == len(solu) == len(pts), "كل تمرين بحله")
    for body, sol, p in zip(bodies, solu, pts):
        if name == "notion-s13":
            for part, label in [(body, "الموضوع"), (sol, "الحل")]:
                got = sum(num(v) for v in re.findall(r"\\hfill\s*\\\(([0-9{},]+)\\\) ن", part))
                ok(abs(got - p) < 1e-9, f"{name} {label}: {got} != {p}")
        else:
            got = sum(num(v) for v in re.findall(r"\\item \\textbf\{\(\$([0-9{},]+)\$ ن\)\}", body))
            ok(abs(got - p) < 1e-9, f"{name} الموضوع: {got} != {p}")
            got = sum(num(v) for v in re.findall(r"\(\$([0-9{},]+)\$ ن\):\}", sol))
            top_only = sum(num(v) for v in re.findall(r"\\item \\textbf\{(?!مثال|الاستحالة)[^\n]*?\(\$([0-9{},]+)\$ ن\):\}", sol))
            ok(abs(top_only - p) < 1e-9, f"{name} الحل: {top_only} != {p} (كل العناوين {got})")

print("OK", n_ok)
