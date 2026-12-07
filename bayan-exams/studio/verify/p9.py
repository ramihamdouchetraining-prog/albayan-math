# -*- coding: utf-8 -*-
"""حل مستقل لموضوعي ورقة p9 من نصوص الأسئلة وحدها، ثم مطابقة التنقيط (bacq/bacmark) مع الملفين النهائيين."""
import math, pathlib, re
import sympy as sp
from sympy import Rational as R

x, t, E, tau, K = sp.symbols("x t E tau K", real=True)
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


def num_roots(f, lo, hi, N=40000):
    return len(sign_changes(f, lo, hi, N))


# ===================================================== الموضوع الأول
# ت1
ok(sp.limit(sp.sqrt(4 * x**2 + 3 * x + 1) + 2 * x, x, -sp.oo) == R(-3, 4), "ت1-1")
F = lambda s: math.exp(2 * s) + (1 - math.e**2) * math.exp(s) - math.e**2
r = sign_changes(F, -20, 8)
ok(len(r) == 1 and abs(r[0] - 2) < 1e-3, "ت1-2")
for s in [-0.6, -0.5, 0, 1.5, 1.6]:
    ok(((2 * s - 1) ** 4 <= 16) == (-0.5 <= s <= 1.5), "ت1-3")
d = (x - 2) ** 2 * (x + 1) * sp.exp(-x)
ok(len(sign_changes(sp.lambdify(x, d, "math"), -6, 9)) == 1, "ت1-4 قيمة حدية واحدة")
d2 = sp.lambdify(x, sp.diff(d, x), "math")
ok(d2(1.99) * d2(2.01) < 0, "ت1-4 انعطاف عند 2")
# ت2
u1 = E * (1 - sp.exp(-t / tau))
eq(tau * sp.diff(u1, t) + u1, E, "ت2-1")
ok(sp.solve(sp.diff(u1, t).subs(t, 0) * t - E, t) == [tau], "ت2-2")
u1n = u1.subs({E: 12, tau: 2})
u2 = 12 * (1 - sp.exp(-2)) * sp.exp(-(t - 4) / 2)
eq(2 * sp.diff(u2, t) + u2, 0, "ت2 E2")
eq(u2.subs(t, 4), u1n.subs(t, 4), "ت2 استمرارية")
eq(u2, 12 * (sp.exp(2) - 1) * sp.exp(-t / 2), "ت2 K")
eq(sp.diff(u1n, t).subs(t, 4), 6 * sp.exp(-2), "ت2 يسار")
eq(sp.diff(u2, t).subs(t, 4), 6 * sp.exp(-2) - 6, "ت2 يمين")
eq(u2.subs(t, t + 2), u2 / sp.E, "ت2 u(t+2)")
ok(float(u2.subs(t, 6)) > 3 > float(u2.subs(t, 8)), "ت2 حصر t1")
ok(abs(float(u2.subs(t, 6)) - 3.82) < 0.01 and abs(float(u2.subs(t, 8)) - 1.4) < 0.01, "ت2 قيم")
# ت3
f = (x - 2) * sp.sqrt(x + 1)
ok(sp.limit(f / (x + 1), x, -1, "+") == -sp.oo, "ت3 نصف مماس")
eq(sp.diff(f, x), 3 * x / (2 * sp.sqrt(x + 1)), "ت3 f'")
ok(f.subs(x, 0) == -2 and f.subs(x, 3) == 2 and float(f.subs(x, R(7, 2))) > 3, "ت3 حصر alpha")
eq(sp.diff(f, x).subs(x, 3) * (x - 3) + 2, R(9, 4) * x - R(19, 4), "ت3 مماس")
g = (x**2 - 2) * sp.sqrt(x**2 + 1)
eq(sp.diff(g, x), 3 * x**3 / sp.sqrt(x**2 + 1), "ت3 g'")
G = sp.lambdify(x, g - 3, "math")
rr = sign_changes(G, -10, 10.0003)
ok(len(rr) == 2 and math.sqrt(3) < rr[1] < 2 and abs(rr[0] + rr[1]) < 1e-3, "ت3 حلان")
# ت4
gg = 1 - x * sp.exp(x)
eq(sp.diff(gg, x), -(x + 1) * sp.exp(x), "ت4 g'")
al = float(sp.nsolve(gg, 0.55))
ok(0.5 < al < 0.6 and num_roots(sp.lambdify(x, gg, "math"), -30, 5) == 1, "ت4 alpha")
f = x + 1 + (1 - x) * sp.exp(x)
eq(sp.diff(f, x), gg, "ت4 f'=g")
ok(sp.limit(f, x, -sp.oo) == -sp.oo and sp.limit(f, x, sp.oo) == -sp.oo, "ت4 نهايتان")
ok(abs(float(f.subs(x, al)) - (al + 1 / al)) < 1e-12 and 2.26 < al + 1 / al < 2.50 and abs(al + 1 / al - 2.33) < 0.01, "ت4 f(alpha)")
ok(f.subs(x, 0) == 2 and sp.diff(f, x).subs(x, 0) == 1, "ت4 مماس")
eq(f.subs(x, -1), 2 / sp.E, "ت4 انعطاف")
for m, exp_neg, exp_pos, zero in [(2.5, 0, 0, False), (1.7, 1, 1, False), (1.2, 1, 1, False), (1.0, 0, 1, False), (0.2, 0, 1, False), (-4, 0, 1, False)]:
    h = lambda s, m=m: (1 - s) * math.exp(s) + 1 - m
    roots = sign_changes(h, -40, 8.00013)
    ok(sum(1 for q in roots if q < -1e-6) == exp_neg and sum(1 for q in roots if q > 1e-6) == exp_pos, f"ت4 مناقشة m={m}: {roots}")

# ===================================================== الموضوع الثاني
# ت1
m = sp.symbols("m", real=True)
ok(sp.limit(sp.exp(1 / (1 + sp.exp(x))), x, -sp.oo) == sp.E, "B1-1")
u = (x**2 + 1) / (x - 1)
eq(u.subs(x, 1 + t) + u.subs(x, 1 - t), 4, "B1-2 المركز (1;2)")
y = 2 * (sp.exp(2 * x) - 1)
eq(sp.diff(y, x), 2 * y + 4, "B1-3")
ok(y.subs(x, 0) == 0, "B1-3 شرط")
ok(all(math.exp(s / 100) > s / 100 for s in range(-2000, 2000)), "B1-4")
# ت2
ok(abs(-(54 ** (1 / 3)) * 4 ** (1 / 3) + 6) < 1e-9 and sp.Integer(16) ** R(3, 4) / sp.Integer(8) ** R(2, 3) == 2, "B2-1")
eq((x - 2) * (x**2 + 2 * x + 3), x**3 - x - 6, "B2-2")
ok(2 * math.sqrt(2) < 3 and math.sqrt(2) - 1 < 2 - math.sqrt(2), "B2-3")
ok((7 + 1) ** (1 / 3) - 2 < 1e-12, "B2-4")
psi = lambda s: s ** (1 / 3) - s
tm = 1 / (3 * math.sqrt(3))
ok(abs(psi(1 / 8) - 3 / 8) < 1e-12 and 1 / 8 < tm and psi(tm) > 3 / 8, "B2-5")
for mv in [0.001, 0.1, 0.2, 0.3, 0.374]:
    ok(num_roots(lambda s: psi(s) - mv, 1e-12, 1, 200000) == 2, f"B2-6 m={mv}")
# ت3
f = x * sp.exp(x + 2) + 2
fp = sp.diff(f, x)
eq(fp, (x + 1) * sp.exp(x + 2), "B3 f' = المنحنى المرسوم")
ok(fp.subs(x, -1) == 0 and fp.subs(x, -2) == -1 and f.subs(x, 0) == 2 and f.subs(x, -2) == 0, "B3 قراءات")
eq(f.subs(x, -1), 2 - sp.E, "B3 مماس أفقي")
ok(sp.limit(f, x, -sp.oo) == 2, "B3 نهاية")
F = sp.lambdify(x, f, "math")
for s in [-9, -4, -2.1, -1.9, 0, 1]:
    ok((F(s) - (-s - 2) > 0) == (s > -2), f"B3 وضع {s}")
for mv, k in [(-1, 0), (0, 2), (1.5, 2), (1.99, 2), (2, 1), (5, 1)]:
    ok(num_roots(lambda s: F(s) - mv, -40, 3.00017) == k, f"B3 مناقشة {mv}")
# ت4
g = sp.exp(x) + x + 1
al = float(sp.nsolve(g, -1.3))
ok(-1.5 < al < -1.25, "B4 alpha")
f = x + 1 - (x + 2) * sp.exp(-x)
eq(sp.diff(f, x), sp.exp(-x) * g, "B4 f'")
eq(sp.diff(f, x, 2), -x * sp.exp(-x), "B4 f''")
ok(sp.limit(f, x, -sp.oo) == sp.oo and sp.limit(f - x - 1, x, sp.oo) == 0, "B4 نهايات")
fa = float(f.subs(x, al))
ok(abs(fa - (al + 2 + 1 / (al + 1))) < 1e-12 and -13 / 4 < fa < -3 / 2, "B4 f(alpha)")
eq(f.subs(x, -1), -sp.E, "B4 مماس مواز")
ok(f.subs(x, 0) == -1 and sp.diff(f, x).subs(x, 0) == 2, "B4 مماس الانعطاف")
F = sp.lambdify(x, f, "math")
rr = sign_changes(F, -8, 8.00011)
ok(len(rr) == 2 and -3 < rr[0] < -2 and 0 < rr[1] < 1, "B4 جذران")
for mv, k in [(-2, 0), (-1.5, 2), (0, 2), (0.99, 2), (1, 1), (3, 1)]:
    ok(num_roots(lambda s: F(s) - s - mv, -30, 30.00013) == k, f"B4 مناقشة {mv}")
ok(min(F(s / 100) for s in range(-245, 321)) > -3 and F(-2.45) < 4 and F(3.2) < 4, "B4 نافذة الرسم")

# ===================================================== التنقيط
IN = pathlib.Path(__file__).resolve().parents[1] / "inbox" / "p9"


def num(s):
    return float(s.replace("{,}", ".").replace(",", "."))


for name in ["gemini-a-final.tex", "notion-b-final.tex"]:
    s = (IN / name).read_text(encoding="utf-8")
    bodies = re.findall(r"^%%EXO points=0?(\d+)", s, re.M)
    sols = re.findall(r"^%%SOL\n(.*?)^%%ENDSOL", s, re.M | re.S)
    ok([int(p) for p in bodies] == [4, 4, 5, 7] and len(sols) == 4, f"{name} البنية")
    for k, (sol, p) in enumerate(zip(sols, bodies), 1):
        parts = re.split(r"\\bacq\{([0-9{},]+)\}", sol)
        ok(not re.search(r"\\bacmark", parts[0]), f"{name} ت{k} علامة قبل أول سؤال")
        total = 0
        for q, (tot, chunk) in enumerate(zip(parts[1::2], parts[2::2]), 1):
            got = sum(num(v) for v in re.findall(r"\\bacmark\{([0-9{},]+)\}", chunk))
            ok(abs(got - num(tot)) < 1e-9, f"{name} ت{k} س{q}: {got} != {tot}")
            total += num(tot)
        ok(abs(total - int(p)) < 1e-9, f"{name} ت{k}: {total} != {p}")

print("OK", n_ok)
