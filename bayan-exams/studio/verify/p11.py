# -*- coding: utf-8 -*-
"""حل مستقل لموضوعي ورقة p11 (علوم تجريبية) من نصوص الأسئلة، ثم مطابقة التنقيط (bacq/bacmark)."""
import math, pathlib, re
import sympy as sp
from sympy import Rational as R

x, t, th, C, h = sp.symbols("x t th C h", real=True)
E = sp.E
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


def nroots(f, lo, hi):
    return len(sign_changes(f, lo, hi))


# ===================================================== الموضوع الأول
eq((sp.exp(2 * x) - 1) / (sp.exp(x) + 1), sp.exp(x) - 1, "A1-1")
p = (x + 1) * sp.exp(x)
ok(p.subs(x, 0) == 1 and sp.diff(p, x).subs(x, 0) == 2, "A1-2")
ok(nroots(lambda s: s**3 + s - 1, -10, 10) == 1, "A1-3")
y = 2 + sp.exp(2 * x)
eq(sp.diff(y, x), 2 * y - 4, "A1-4")
ok(y.subs(x, 0) == 3, "A1-4 شرط")
# فرن الخزف
T1 = 20 + 80 * (1 - sp.exp(-t)) / (1 - sp.exp(-1))
theta = 20 + 80 / (1 - sp.exp(-1))
eq(sp.diff(T1, t), theta - T1, "A2 تسخين")
T2 = 20 + 80 * sp.exp(1 - t)
eq(sp.diff(T2, t), 20 - T2, "A2 تبريد")
eq(T1.subs(t, 0), 20, "A2 T0")
eq(T1.subs(t, 1), 100, "A2 T1")
eq(T2.subs(t, 1), 100, "A2 وصل")
eq(sp.diff(T1, t).subs(t, 1), 80 / (E - 1), "A2 يسار")
eq(sp.diff(T2, t).subs(t, 1), -80, "A2 يمين")
ok(abs(float(T2.subs(t, 2)) - 49.44) < 0.02 and abs(20 + 80 * 0.368 - 49.44) < 1e-9, "A2 T2")
# دالة جذرية
f = lambda s: s + math.sqrt(s * s - 1)
ok(sp.limit(x + sp.sqrt(x**2 - 1) - 2 * x, x, sp.oo) == 0, "A3 مقارب")
ok(all(f(1 + k / 10) < 2 * (1 + k / 10) for k in range(200)), "A3 تحت")
ok(f(1) == 1 and abs(f(5 / 3) - 3) < 1e-12 and nroots(lambda s: f(s) - 3 * s + 2, 1.000001, 40) == 1, "A3 تقاطع")
for m, k in [(0.5, 0), (1, 1), (1.5, 1), (1.99, 1), (2, 0), (3, 0)]:
    found = sum(abs(f(s) - m * s) < 1e-12 for s in [1.0]) + nroots(lambda s: f(s) - m * s, 1.0000001, 60)
    ok(found == k, f"A3 مناقشة {m}: {found}")
# المسألة
fx = x + (x + 1) * sp.exp(-x)
g = sp.exp(x) - x
eq(sp.diff(fx, x), sp.exp(-x) * g, "A4 المشتقة")
ff = sp.lambdify(x, fx, "math")
r = sign_changes(ff, -3, 5)
ok(len(r) == 1 and -0.7 < r[0] < -0.6, "A4 ألفا")
ok(1.82 < math.exp(0.6) < 1.83 and 2.01 < math.exp(0.7) < 2.02, "A4 الحصران")
ok(-0.7 + 0.3 * 2.02 < 0 < -0.6 + 0.4 * 1.82, "A4 الإشارتان")
ok(fx.subs(x, 0) == 1 and sp.diff(fx, x).subs(x, 0) == 1, "A4 المماس")
d = lambda s: (s + 1) * math.exp(-s)
for m, k in [(-3, 1), (0, 1), (0.5, 2), (1, 1), (1.5, 0)]:
    found = 1 if m == 1 else nroots(lambda s: d(s) - m, -6, 40.00013)
    ok(found == k, f"A4 مناقشة {m}: {found}")
ok(d(0) == 1 and all(d(s / 100) < 1 for s in range(-300, 1000) if s), "A4 العظمى")

# ===================================================== الموضوع الثاني
ok(sp.limit(sp.exp(-x), x, sp.oo) == 0, "B1-1")
u = x + 2 + 1 / x
eq(u.subs(x, x) + u.subs(x, -x), 4, "B1-2 المركز (0;2)")
ok(math.exp(2) - 3 * math.e + 2 > 0, "B1-3")
v = x * sp.exp(-x)
ok(sp.solve(sp.diff(v, x), x) == [1] and v.subs(x, 1) == sp.exp(-1), "B1-4")
# قراءة بيانية
f2 = x + 1 + sp.exp(-x)
ok(f2.subs(x, 0) == 2 and sp.diff(f2, x).subs(x, 0) == 0, "B2")
ok(sp.limit(f2 - x, x, sp.oo) == 1, "B2 مقارب")
# ناطقة
q = (x**2 + 1) / (x - 1)
eq(q, x + 1 + 2 / (x - 1), "B3 الشكل")
eq(sp.diff(q, x), ((x - 1) ** 2 - 2) / (x - 1) ** 2, "B3 المشتقة")
eq(q.subs(x, 1 - sp.sqrt(2)), 2 - 2 * sp.sqrt(2), "B3 قيمة 1")
eq(q.subs(x, 1 + sp.sqrt(2)), 2 + 2 * sp.sqrt(2), "B3 قيمة 2")
ok(q.subs(x, 0) == -1 and sp.diff(q, x).subs(x, 0) == -1, "B3 المماس")
# المسألة
F = x + 4 / (1 + sp.exp(x))
eq(F + F.subs(x, -x), 4, "B4 التناظر")
eq(sp.diff(F, x), ((sp.exp(x) - 1) / (sp.exp(x) + 1)) ** 2, "B4 المشتقة")
Ff = sp.lambdify(x, F, "math")
r = sign_changes(Ff, -10, 10)
ok(len(r) == 1 and -4 < r[0] < -3, "B4 ألفا")
for m, k in [(-1, 0), (0, 0), (2, 1), (3.9, 1), (4, 0), (5, 0)]:
    ok(nroots(lambda s: 4 / (1 + math.exp(s)) - m, -30, 30.00013) == k, f"B4 مناقشة {m}")

# ===================================================== التنقيط
IN = pathlib.Path(__file__).resolve().parents[1] / "inbox" / "p11"


def num(s):
    return float(s.replace("{,}", ".").replace(",", "."))


for name in ["notion-a-final.tex", "notion-b-final.tex"]:
    s = (IN / name).read_text(encoding="utf-8")
    bodies = re.findall(r"^%%EXO points=0?(\d+)", s, re.M)
    sols = re.findall(r"^%%SOL\n(.*?)^%%ENDSOL", s, re.M | re.S)
    ok([int(p) for p in bodies] == [4, 4, 5, 7] and len(sols) == 4, f"{name} البنية")
    ok(not re.search(r"\\ln\b|\\log\b|\\int\b|u_n", s), f"{name} خارج المنهاج")
    for k, (sol, p) in enumerate(zip(sols, bodies), 1):
        parts = re.split(r"\\bacq\{([0-9{},]+)\}", sol)
        ok(not re.search(r"\\bacmark", parts[0]), f"{name} ت{k} علامة قبل أول سؤال")
        total = 0
        for n_q, (tot, chunk) in enumerate(zip(parts[1::2], parts[2::2]), 1):
            got = sum(num(v) for v in re.findall(r"\\bacmark\{([0-9{},]+)\}", chunk))
            ok(abs(got - num(tot)) < 1e-9, f"{name} ت{k} س{n_q}: {got} != {tot}")
            total += num(tot)
        ok(abs(total - int(p)) < 1e-9, f"{name} ت{k}: {total} != {p}")

print("OK", n_ok)
