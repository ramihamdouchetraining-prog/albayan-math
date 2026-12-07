# -*- coding: utf-8 -*-
"""حل مستقل لموضوعي ورقة p10 (تسيير واقتصاد) من نصوص الأسئلة، ثم مطابقة التنقيط (bacq/bacmark)."""
import math, pathlib, re
import sympy as sp
from sympy import Rational as R

x, n = sp.symbols("x n", real=True)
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


def seq(u0, step, N):
    u = [u0]
    for _ in range(N):
        u.append(step(u[-1]))
    return u


# ===================================================== الموضوع الأول
# ت1: حسابية، فوائد مركبة، نهاية، مجموع هندسي (القيم المعتمدة في الحل)
ok(R(54080) == 50000 * R(104, 100) ** 2, "A1 فائدة مركبة")
# ت2: v = 2 - u
# ت3: القرض C(n+1) = 1.05 C(n) - 23000
C = seq(R(100000), lambda c: R(105, 100) * c - 23000, 6)
ok(C[1] == 82000, "A3 C1")
ok(R(105, 100) * 460000 - 23000 == 460000, "A3 النقطة الصامدة")
for k in range(7):
    ok(C[k] == 460000 - 360000 * R(105, 100) ** k, f"A3 عبارة C{k}")
ok(C[5] == R("538.6375") and C[6] == R("-22434.430625"), "A3 C5 C6")
ok(C[5] * R(105, 100) == R("565.569375"), "A3 الدفعة الأخيرة")
cost = 5 * 23000 + C[5] * R(105, 100) - 100000
ok(abs(float(cost) - 15565.57) < 0.01, "A3 كلفة العرض الأول")
ok(abs(20000 - float(cost) - 4434.43) < 0.01, "A3 الفرق")
# ت4
g = x**2 - 2 * x
f = x + 1 + 1 / (x - 1)
eq(sp.diff(f, x), g / (x - 1) ** 2, "A4 المشتقة")
ok(f.subs(x, 0) == 0 and f.subs(x, 2) == 4, "A4 القيمتان الحديتان")
eq(f.subs(x, 3) + sp.diff(f, x).subs(x, 3) * (x - 3), R(3, 4) * x + R(9, 4), "A4 المماس")
for m, k in [(-3, 2), (0, 1), (2, 0), (4, 1), (7, 2)]:
    ok(len([s for s in sp.solve(sp.Eq(f, m), x) if s.is_real]) == k, f"A4 مناقشة {m}")
ok(sp.limit(f, x, 1, "+") == sp.oo and sp.limit(f, x, 1, "-") == -sp.oo, "A4 مقارب عمودي")
ok(sp.limit(f - x - 1, x, sp.oo) == 0, "A4 مقارب مائل")

# ===================================================== الموضوع الثاني
# ت1
ok(sum(2 * 3**k for k in range(5)) == 242 and 2 * 3**2 == 18, "B1-1")
ok(all(R(3 * k + 4, k + 3) > R(3 * k + 1, k + 2) for k in range(50)), "B1-2")
eq((2 * x**2 - 3 * x + 5) / (x - 2) - (2 * x + 1), 7 / (x - 2), "B1-3")
CT1 = 2 * x**2 + 10 * x + 50
ok(sp.diff(CT1, x).subs(x, 10) == 50 and CT1.subs(x, 10) / 10 == 35, "B1-4")
# ت2
u = [500 + 50 * k for k in range(40)]
v = [500 * R(108, 100) ** k for k in range(40)]
ok(v[1] == 540 and v[2] == R("583.2"), "B2-1")
ok(all(v[k] < u[k] for k in range(1, 7)) and all(v[k] > u[k] for k in range(7, 40)), "B2-4أ")
d = [v[k] - u[k] for k in range(40)]
ok(all(d[k + 2] - d[k + 1] > d[k + 1] - d[k] for k in range(38)) and 0.08 * v[7] - 50 > 18, "B2 الفرق")
for k in range(12):
    ok(sum(u[: k + 1]) == (k + 1) * (500 + 25 * k), f"B2 S{k}")
    ok(sum(v[: k + 1]) == 6250 * (R(108, 100) ** (k + 1) - 1), f"B2 T{k}")
for k, val in [(6, 1.5869), (7, 1.7138), (10, 2.1589), (11, 2.3316)]:
    ok(round(1.08**k, 4) == val, f"B2 جدول {k}")
ok(sum(v[:10]) < sum(u[:10]) and sum(v[:11]) > sum(u[:11]), "B2-4ب")
# ت3
w = seq(R(2000), lambda s: R(8, 10) * s + 600, 40)
ok(w[1] == 2200 and w[2] == 2360 and (w[2] - w[0]) / w[0] == R(18, 100), "B3-1")
ok(all(w[k] == 3000 - 1000 * R(8, 10) ** k for k in range(40)), "B3-2")
ok(all(w[k + 1] > w[k] for k in range(39)), "B3-3")
ok(min(k for k in range(40) if w[k] > 2850) == 9, "B3-4")
for k, val in [(7, 0.2097), (8, 0.1678), (9, 0.1342), (10, 0.1074)]:
    ok(round(0.8**k, 4) == val, f"B3 جدول {k}")
# ت4
CT = 2 * x**3 - 18 * x**2 + 60 * x + 50
ok(CT.subs(x, 0) == 50 and CT.subs(x, 5) == 150, "B4 قراءة")
Cm = sp.diff(CT, x)
eq(Cm, 6 * (x - 3) ** 2 + 6, "B4 الحدية")
CM = CT / x
eq(sp.diff(CM, x), 2 * (x - 5) * (2 * x**2 + x + 5) / x**2, "B4 مشتقة المتوسطة")
ok(CM.subs(x, 5) == 30 and CM.subs(x, 10) == 85 and Cm.subs(x, 5) == 30 and Cm.subs(x, 6) == 60, "B4 قيم")
B = 60 * x - CT
eq(B, -2 * x**3 + 18 * x**2 - 50, "B4 الربح")
ok([B.subs(x, s) for s in (0, 5, 6, 10)] == [-50, 150, 166, -250], "B4 قيم الربح")
Bf = sp.lambdify(x, B, "math")
r = sign_changes(Bf, 0, 10.00013)
ok(len(r) == 2 and 1.8 < r[0] < 1.9 and 8.6 < r[1] < 8.7, "B4 الجذران")
for s, val in [(1.8, -3.344), (1.9, 1.262), (8.6, 9.168), (8.7, -4.586)]:
    ok(abs(Bf(s) - val) < 1e-9, f"B4 B({s})")

# ===================================================== التنقيط
IN = pathlib.Path(__file__).resolve().parents[1] / "inbox" / "p10"


def num(s):
    return float(s.replace("{,}", ".").replace(",", "."))


for name in ["notion-a-final.tex", "gemini-b-final.tex"]:
    s = (IN / name).read_text(encoding="utf-8")
    bodies = re.findall(r"^%%EXO points=0?(\d+)", s, re.M)
    sols = re.findall(r"^%%SOL\n(.*?)^%%ENDSOL", s, re.M | re.S)
    ok([int(p) for p in bodies] == [4, 4, 5, 7] and len(sols) == 4, f"{name} البنية")
    ok(not re.search(r"\\ln\b|\\log\b|e\^|\\int\b", s), f"{name} خارج المنهاج")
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
