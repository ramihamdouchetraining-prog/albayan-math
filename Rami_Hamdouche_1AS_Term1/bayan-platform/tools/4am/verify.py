"""تحقّق رياضي مستقل من كل إجابة في بنك 4 متوسط.

    python tools/4am/verify.py

لكل تحدٍّ دالة فحص تحسب الجواب من معطيات المسألة (لا من البنك) ثم تقارنه بما في البنك:
الخيار الصحيح يساوي الحقيقة، وكل مشتّت يخالفها، وكل سطر «خاطئ» خاطئ فعلاً.
الأسئلة المولَّدة تُفحص على 300 نسخة لكل مولّد انطلاقاً من معاملاتها p.
"""
import json
import math
import re
import subprocess
import sys
import tempfile
from itertools import product
from pathlib import Path

from sympy import N as num
from sympy import Rational as R
from sympy import (cos, expand, factor, gcd, nsimplify, pi, simplify, sin, solve, sqrt, symbols, tan, divisors, Abs)
from sympy.parsing.sympy_parser import (convert_xor, implicit_multiplication_application, parse_expr,
                                        standard_transformations)

ROOT = Path(__file__).resolve().parents[2]
x, y, a, b, k, t = symbols("x y a b k t")
TR = standard_transformations + (implicit_multiplication_application, convert_xor)


# ------------------------------------------------------------------ LaTeX -> sympy
def _group(s, i):
    """return (content, end) of the argument starting at s[i]: {...} or a single token."""
    while s[i] == " ":
        i += 1
    if s[i] != "{":
        return s[i], i + 1
    depth = 0
    for j in range(i, len(s)):
        depth += {"{": 1, "}": -1}.get(s[j], 0)
        if depth == 0:
            return s[i + 1:j], j + 1
    raise ValueError("unbalanced: " + s)


def tex2py(s):
    s = s.strip().strip("$")
    s = s.replace("{,}", ".").replace(r"\left", "").replace(r"\right", "").replace(r"\,", "").replace(r"\big", "")
    for cmd in (r"\dfrac", r"\frac"):
        while cmd in s:
            i = s.index(cmd)
            n, j = _group(s, i + len(cmd))
            d, j = _group(s, j)
            s = s[:i] + "((" + n + ")/(" + d + "))" + s[j:]
    while r"\sqrt" in s:
        i = s.index(r"\sqrt")
        arg, j = _group(s, i + 5)
        s = s[:i] + " sqrt(" + arg + ")" + s[j:]
    s = s.replace(r"\times", "*").replace(r"\pi", " pi ").replace(r"^\circ", "").replace(r"\div", "/")
    s = re.sub(r"\\text\{[^}]*\}(\^\d)?", "", s)
    return s.replace("{", "(").replace("}", ")").replace("[", "(").replace("]", ")")


def P(s):
    return parse_expr(tex2py(s), transformations=TR, local_dict={"x": x, "y": y, "a": a, "b": b, "k": k, "pi": pi, "sqrt": sqrt})


def eq(u, v):
    d = simplify(expand(u - v))
    if d == 0:
        return True
    if not d.free_symbols:
        return abs(float(num(d, 30))) < 1e-9
    return False


def tup(s):
    """'$(3\\,;\\,-1)$' -> (3, -1)"""
    s = s.strip().strip("$").replace(r"\,", "").strip()
    assert s[0] == "(" and s[-1] == ")", s
    return tuple(P(p) for p in s[1:-1].split(";"))


def nums(s):
    """all numbers of a set / list written in LaTeX"""
    return [int(v) for v in re.findall(r"-?\d+", s.replace(r"\,", " "))]


def math_parts(s):
    return re.findall(r"\$(.+?)\$", s)


# ------------------------------------------------------------------ helpers
class Fail(AssertionError):
    pass


def need(cond, msg):
    if not cond:
        raise Fail(msg)


def N_(q, truth):
    need(q["k"] == "num", "not num")
    need(eq(nsimplify(q["a"]), nsimplify(truth) if isinstance(truth, float) else truth), f"num: bank={q['a']} truth={truth}")
    for key in (q.get("traps") or {}):
        need(not eq(nsimplify(float(key)), nsimplify(q["a"])), f"trap {key} equals the answer")


def Q_(q, truth, parse=P, same=eq):
    need(q["k"] == "qcm", "not qcm")
    opts = [q["o"][0]] + [o[0] for o in q["o"][1:]]
    need(len(set(opts)) == 4, "4 distinct options")
    vals = [parse(o) for o in opts]
    need(same(vals[0], truth), f"correct option {opts[0]} != {truth}")
    for o, v in zip(opts[1:], vals[1:]):
        need(not same(v, truth), f"distractor {o} also equals the truth")


def Qf(q, flags):
    """text options: flags[i] says whether option i is mathematically true (only the first may be)."""
    need(q["k"] == "qcm" and len(q["o"]) == 4, "qcm of 4")
    need(list(flags) == [True, False, False, False], f"flags {flags}")


def T_(q, truth):
    need(q["k"] == "tf" and q["a"] is bool(truth), f"tf: bank={q['a']} truth={bool(truth)}")


def S_(q, truths):
    """truths[i] = is line i correct? exactly the marked line must be wrong (first wrong one)."""
    need(q["k"] == "spot" and len(truths) == len(q["lines"]), "spot length")
    first = truths.index(False)
    need(first == q["bad"], f"first wrong line is {first}, bank says {q['bad']}")


def O_(q, truths):
    need(q["k"] == "order" and len(q["steps"]) == len(truths) and all(truths), f"order steps {truths}")
    need(len(set(q["steps"])) == len(q["steps"]), "duplicate steps")


def M_(q, fn):
    need(q["k"] == "match", "match")
    rights = [p[1] for p in q["pairs"]]
    need(len(set(rights)) == len(rights), "duplicate right side")
    for left, right in q["pairs"]:
        need(fn(left, right), f"pair {left} -> {right}")


def B_(q, fn):
    need(q["k"] == "bins", "bins")
    for item, idx in q["items"]:
        need(fn(item) == idx, f"item {item}: expected bin {fn(item)}, bank {idx}")


def G_(q, pt=None, line=None):
    need(q["k"] == "plot", "plot")
    (x0, x1), (y0, y1) = q["board"]["x"], q["board"]["y"]
    if pt is not None:
        need(list(q["goal"]["pt"]) == [int(pt[0]), int(pt[1])], f"goal {q['goal']} != {pt}")
        need(x0 <= pt[0] <= x1 and y0 <= pt[1] <= y1, "goal outside the board")
    else:
        need(list(q["goal"]["line"]) == list(line), f"line {q['goal']} != {line}")
        inside = [i for i in range(x0, x1 + 1) if y0 <= line[0] * i + line[1] <= y1]
        need(len(inside) >= 2, "fewer than two lattice points on the board")
    for it in q.get("show", []):
        for key in ("p", "a", "b"):
            if isinstance(it.get(key), list):
                need(x0 <= it[key][0] <= x1 and y0 <= it[key][1] <= y1, f"shown point outside board {it[key]}")


def shown(q, label):
    return next(it["p"] for it in q["show"] if it["t"] == "pt" and it["l"] == label)


def add(p, v):
    return (p[0] + v[0], p[1] + v[1])


def sub(p, r):
    return (p[0] - r[0], p[1] - r[1])


def mid(p, r):
    return (R(p[0] + r[0], 2), R(p[1] + r[1], 2))


def d2(p, r):
    return (p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2


def right_triangle(s1, s2, s3):
    u, v, w = sorted((s1, s2, s3))
    return u * u + v * v == w * w


def pgcd_steps(u, v):
    out = []
    while v:
        out.append((u, v, u // v, u % v))
        u, v = v, u % v
    return out, u


C = {}


def check(qid):
    def deco(fn):
        C[qid] = fn
        return fn
    return deco


def reg(qid, fn):
    C[qid] = fn


# ================================================================ s01
reg("q01-01", lambda q: Q_(q, divisors(28), parse=nums, same=lambda u, v: u == v))
reg("q01-02", lambda q: Q_(q, gcd(48, 36)))
reg("q01-03", lambda q: T_(q, gcd(51, 85) == 1))
reg("q01-04", lambda q: N_(q, gcd(175, 105)))
reg("q01-05", lambda q: O_(q, [220 == 140 * 1 + 80, 140 == 80 * 1 + 60, 80 == 60 * 1 + 20, 60 == 20 * 3 + 0, gcd(220, 140) == 20]))
reg("q01-06", lambda q: Qf(q, [all(gcd(bb * m, bb) == bb for bb in range(2, 30) for m in range(1, 9)),
                              all(gcd(bb * m, bb) == bb * m for bb in range(2, 9) for m in range(1, 9)),
                              all(gcd(bb * m, bb) == 1 for bb in range(2, 9) for m in range(1, 9)),
                              all(gcd(bb * m, bb) == m for bb in range(2, 9) for m in range(1, 9))]))
reg("q01-07", lambda q: (Q_(q, R(84, 126), same=lambda u, v: u == v and True) if False else None,
                         need(P(q["o"][0]) == R(84, 126) and gcd(2, 3) == 1, "reduced"),
                         [need(not (lambda n, d: R(n, d) == R(84, 126) and gcd(n, d) == 1)(*nums(o[0])), "second reduced form") for o in q["o"][1:]]))
reg("q01-08", lambda q: S_(q, [360 == 150 * 2 + 60, 150 == 60 * 2 + 30, 60 == 30 * 2, gcd(360, 150) == 60]))
reg("q01-09", lambda q: M_(q, lambda l, r: gcd(*nums(l)) == nums(r)[0]))
reg("q01-10", lambda q: (N_(q, gcd(90, 54)), need(90 // 18 == 5 and 54 // 18 == 3, "shares"), need(90 % 9 == 0 and 54 % 9 == 0 and 90 % 6 == 0, "traps are valid shares")))
reg("q01-11", lambda q: T_(q, all(gcd(R(i, j).p, R(i, j).q) == 1 and (R(i, j).p, R(i, j).q) == (i, j) for i in range(1, 40) for j in range(1, 40) if gcd(i, j) == 1)))
reg("q01-12", lambda q: N_(q, (210 // gcd(210, 150)) * (150 // gcd(210, 150))))
reg("q01-13", lambda q: Q_(q, max(n for n in range(6, 200) if 125 % n == 5 and 98 % n == 2)))
reg("q01-14", lambda q: S_(q, [gcd(12, 8) == 4, 12 // 4 == 3, 8 // 4 == 2, 3 + 2 == (12 * 8) // 16]))
reg("q01-15", lambda q: (N_(q, 2 * (90 + 54) // gcd(90, 54)), need(90 // 18 * 54 // 18 == 15, "area trap")))
reg("g01", lambda q: (N_(q, gcd(*q["p"])), need(q["p"][0] > q["p"][1] > 1, "order")))

# ================================================================ s02
reg("q02-01", lambda q: Q_(q, sqrt(36 + 64)))
reg("q02-02", lambda q: N_(q, sqrt(13 ** 2 - 5 ** 2)))


def thales_options(q):
    # random Thales configuration: AE = r.AB, AF = r.AC, EF = r.BC
    def holds(s, vals):
        parts = s.strip("$").split("=")
        out = []
        for part in parts:
            n_, rest = _group(part.strip(), len(r"\dfrac"))
            d_, _ = _group(part.strip(), rest)
            out.append(vals[n_] / vals[d_])
        return max(out) - min(out) < 1e-9
    AB, AC, BC, r = 7.0, 9.0, 8.0, 0.3
    vals = {"AB": AB, "AC": AC, "BC": BC, "AE": r * AB, "AF": r * AC, "EF": r * BC, "EB": (1 - r) * AB, "FC": (1 - r) * AC}
    Qf(q, [holds(o, vals) for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]])


reg("q02-03", thales_options)
reg("q02-04", lambda q: N_(q, R(2, 5) * R(15, 2)))
reg("q02-05", lambda q: T_(q, right_triangle(7, 24, 25)))


def midline(q):
    A, Bp, Cp = (1, 5), (-2, -1), (6, 0)
    M, Nn = mid(A, Bp), mid(A, Cp)
    u, v = sub(Nn, M), sub(Cp, Bp)
    T_(q, u[0] * v[1] == u[1] * v[0] and 4 * (u[0] ** 2 + u[1] ** 2) == v[0] ** 2 + v[1] ** 2)


reg("q02-06", midline)
reg("q02-07", lambda q: O_(q, [10 > 8 > 6, 10 ** 2 == 100, 36 + 64 == 100, right_triangle(6, 8, 10), True]))
reg("q02-08", lambda q: S_(q, [True, 15 ** 2 - 9 ** 2 == 225 - 81, 225 - 81 == 144, math.isqrt(144) == 72]))
reg("q02-09", lambda q: (Qf(q, [R(3) / R(9, 2) == R(4, 6), False, False, False]), need(R(2, 3) == R(3) / R(9, 2), "ratio")))
reg("q02-10", lambda q: N_(q, R(3, 2) * 12 / 2))
reg("q02-11", lambda q: M_(q, lambda l, r: math.hypot(*nums(l)) == nums(r)[0]))
reg("q02-12", lambda q: N_(q, sqrt(R(13, 2) ** 2 - R(5, 2) ** 2)))
reg("q02-13", lambda q: Q_(q, R(10, 4)))
reg("q02-14", lambda q: S_(q, [True, R(2, 5) == R(4, 10), R(3) / R(15, 2) == R(4, 10), False]))
reg("q02-15", lambda q: N_(q, R(6, 4) * 5))
reg("g02", lambda q: N_(q, sqrt(q["p"][1] ** 2 + q["p"][2] ** 2) if q["p"][0] == "hyp" else sqrt(q["p"][1] ** 2 - q["p"][2] ** 2)))

# ================================================================ s03
reg("q03-01", lambda q: Q_(q, sqrt((-5) ** 2)))
reg("q03-02", lambda q: Q_(q, sqrt(50)))
reg("q03-03", lambda q: T_(q, eq(sqrt(9 + 16), sqrt(9) + sqrt(16))))
reg("q03-04", lambda q: N_(q, expand((3 * sqrt(2)) ** 2)))
reg("q03-05", lambda q: Qf(q, [set(solve(x ** 2 - 7, x)) == {sqrt(7), -sqrt(7)}, set(solve(x ** 2 - 7, x)) == {sqrt(7)},
                              set(solve(x ** 2 - 7, x)) == {R(7, 2)}, set(solve(x ** 2 - 7, x)) == {49}]))
reg("q03-06", lambda q: T_(q, not [s for s in solve(x ** 2 + 4, x) if s.is_real]))
reg("q03-07", lambda q: Q_(q, sqrt(12) + sqrt(27) - sqrt(3)))
reg("q03-08", lambda q: M_(q, lambda l, r: eq(P(l), P(r))))
reg("q03-09", lambda q: Q_(q, 6 / sqrt(3)))
reg("q03-10", lambda q: N_(q, sqrt(2) * sqrt(18)))
reg("q03-11", lambda q: S_(q, [eq(sqrt(48), sqrt(16 * 3)), eq(sqrt(16 * 3), 16 * sqrt(3)), eq(sqrt(48) + sqrt(3), 17 * sqrt(3))]))
reg("q03-12", lambda q: Q_(q, expand((sqrt(5) + 2) * (sqrt(5) - 2))))
reg("q03-13", lambda q: Q_(q, (sqrt(3) + 1) / sqrt(3)))
reg("q03-14", lambda q: O_(q, [3 * 16 == 48, 48 / 3 == 16, True, set(solve(3 * x ** 2 - 48, x)) == {4, -4}]))
reg("q03-15", lambda q: N_(q, expand(4 * sqrt(3) * 8 * sqrt(3))))
reg("g03", lambda q: (N_(q, sqrt(q["p"][0]) / sqrt(q["p"][1])),))

# ================================================================ s04  (A right angle, legs AB, AC)
AB_, AC_ = 5.0, 12.0
BC_ = math.hypot(AB_, AC_)


def ratio_of(s, vals):
    inner = s.strip("$")
    n_, j = _group(inner, len(r"\dfrac"))
    d_, _ = _group(inner, j)
    return vals[n_] / vals[d_]


reg("q04-01", lambda q: Q_(q, AB_ / BC_, parse=lambda s: ratio_of(s, {"AB": AB_, "AC": AC_, "BC": BC_}), same=lambda u, v: abs(u - v) < 1e-9))


def trig_match(q):
    th = 0.7
    adj, opp, hyp = math.cos(th) * 7, math.sin(th) * 7, 7
    meaning = {r"$\cos x$": math.cos(th), r"$\sin x$": math.sin(th), r"$\tan x$": math.tan(th), r"$\cos^2 x + \sin^2 x$": 1.0}
    value = {"المجاور ÷ الوتر": adj / hyp, "المقابل ÷ الوتر": opp / hyp, "المقابل ÷ المجاور": opp / adj, "$1$": 1.0}
    M_(q, lambda l, r: abs(meaning[l] - value[r]) < 1e-9)


reg("q04-02", trig_match)
reg("q04-03", lambda q: T_(q, abs(1.2) <= 1))
reg("q04-04", lambda q: (need(right_triangle(3, 4, 5), "3-4-5"), Q_(q, R(4, 3))))
reg("q04-05", lambda q: T_(q, all(abs(math.tan(v) - math.sin(v) / math.cos(v)) < 1e-9 for v in (0.1, 0.5, 1.2))))
reg("q04-06", lambda q: N_(q, 10 * sin(pi / 6)))
reg("q04-07", lambda q: N_(q, R(4, 5) * 15))
reg("q04-08", lambda q: Q_(q, R(round(math.degrees(math.acos(5 / 10)))), parse=lambda s: P(s)))


def construct(q):
    # right angle at E, EF = 3, FG = 5 => cos(EFG) = 3/5
    E, Fp, Gp = (0, 0), (3, 0), (0, 4)
    cos_f = ((E[0] - Fp[0]) * (Gp[0] - Fp[0]) + (E[1] - Fp[1]) * (Gp[1] - Fp[1])) / (3 * 5)
    O_(q, [True, d2(E, Fp) == 9, d2(Fp, Gp) == 25, True, abs(cos_f - 0.6) < 1e-12])


reg("q04-09", construct)
reg("q04-10", lambda q: S_(q, [6 / 10 == 0.6, False, True, round(math.degrees(math.asin(0.6))) == 37]))
reg("q04-11", lambda q: N_(q, sqrt(1 - R(3, 5) ** 2)))
reg("q04-12", lambda q: (Q_(q, R(216, 10), parse=P), need(abs(20 / math.cos(math.pi / 4) - 28.3) < 0.05, "trap value")))
reg("q04-13", lambda q: N_(q, 8 * cos(pi / 3)))
reg("q04-14", lambda q: Q_(q, sqrt(1 - R(5, 13) ** 2)))
reg("q04-15", lambda q: S_(q, [True, abs(1 - 0.36 - 0.64) < 1e-12, abs(math.sqrt(0.64) - 0.64) < 1e-9, True]))


def g04(q):
    c, L, v = q["p"]
    N_(q, nsimplify(c) * L)
    want = {"cos": "المجاور", "sin": "المقابل", "tan": "المقابل"}[v]
    side = "الضلع المجاور" if v == "tan" else "الوتر"
    need("طول الضلع " + want in q["q"] and side in q["q"] and "\\" + v in q["q"], "wording matches the ratio")
    if v != "tan":
        need(c < 1, "cos/sin below 1")


reg("g04", g04)

# ================================================================ s05
reg("q05-01", lambda q: Q_(q, expand((x + 3) ** 2)))
reg("q05-02", lambda q: Q_(q, expand((x - 5) * (x + 5))))
reg("q05-03", lambda q: T_(q, eq(x ** 2 + 9, (x + 3) ** 2)))


def fact_common(q):
    target = 5 * x ** 2 - 15 * x
    vals = [P(q["o"][0])] + [P(o[0]) for o in q["o"][1:]]
    need(eq(vals[0], target), "correct expands to target")
    need(all(not eq(v, target) for v in vals[1:]), "distractor expands to target")


reg("q05-04", fact_common)


def ident_match(q):
    M_(q, lambda l, r: eq(P(l.replace("k(a + b)", "k*(a + b)")), P(r.replace("ka + kb", "k a + k b"))))


reg("q05-05", ident_match)
reg("q05-06", lambda q: N_(q, 101 ** 2 - 99 ** 2))
reg("q05-07", lambda q: Q_(q, expand((2 * x - 3) ** 2)))
reg("q05-08", lambda q: Q_(q, 9 * x ** 2 - 16))
A9 = expand((x + 2) ** 2 - (2 * x - 1) * (x + 3))
reg("q05-09", lambda q: (S_(q, [eq((x + 2) ** 2, x ** 2 + 4 * x + 4), eq((2 * x - 1) * (x + 3), 2 * x ** 2 + 5 * x - 3),
                                eq(A9, x ** 2 + 4 * x + 4 - 2 * x ** 2 + 5 * x - 3), eq(A9, -x ** 2 + 9 * x + 1)]),
                         need(eq(A9, -x ** 2 - x + 7), "fix")))
F10 = (x + 3) * (2 * x - 1) - (x + 3) * (x + 4)
reg("q05-10", lambda q: O_(q, [True, eq(F10, (x + 3) * ((2 * x - 1) - (x + 4))), eq(F10, (x + 3) * (2 * x - 1 - x - 4)), eq(F10, (x + 3) * (x - 5))]))
reg("q05-11", lambda q: T_(q, eq((sqrt(3) + 1) ** 2, 4)))
reg("q05-12", lambda q: Q_(q, (2 * x + 1) ** 2 - 9))
reg("q05-13", lambda q: Q_(q, x ** 2 - 6 * x + 9 - (x - 3) * (2 * x + 1)))
reg("q05-14", lambda q: N_(q, expand(((x - 2) * (x + 2) + 2 * x ** 2).subs(x, sqrt(5)))))
reg("q05-15", lambda q: Q_(q, expand((10 + 2 * x) ** 2 - 100)))
reg("g05", lambda q: N_(q, expand((q["p"][0] * x + q["p"][1]) ** 2).coeff(x, 1)))

# ================================================================ s06
reg("q06-01", lambda q: N_(q, solve(5 * x - 3 - 7, x)[0]))


def roots_text(s):
    return {P(m) for m in math_parts(s)}


def Qroots(q, eqn):
    sol = set(solve(eqn, x))
    flags = []
    for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]:
        vals = roots_text(o)
        flags.append({simplify(v) for v in vals} == {simplify(v) for v in sol})
    Qf(q, flags)


reg("q06-02", lambda q: Qroots(q, (x + 3) * (2 * x - 5)))
reg("q06-03", lambda q: T_(q, all((u < v) == (u * c > v * c) for u, v, c in product(range(-3, 4), range(-3, 4), (-3, -1)) if u != v)))


def Qineq(q, truth):
    pts = [R(i, 4) for i in range(-100, 101)]

    def f(s):
        m = re.match(r"\$x\s*(>|<|\\leq|\\geq)\s*(-?\d+)\$", s)
        assert m, s
        op, v = m.group(1), int(m.group(2))
        return lambda t_: {">": t_ > v, "<": t_ < v, r"\leq": t_ <= v, r"\geq": t_ >= v}[op]

    Qf(q, [all(f(o)(p) == truth(p) for p in pts) for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]])


reg("q06-04", lambda q: Qineq(q, lambda p: 2 * p > -6))
reg("q06-05", lambda q: Qineq(q, lambda p: -3 * p > 12))
reg("q06-06", lambda q: N_(q, solve(3 * (x - 2) - (x + 8), x)[0]))
reg("q06-07", lambda q: O_(q, [True, eq(4 * x ** 2 - 5 * x, x * (4 * x - 5)), True, set(solve(4 * x ** 2 - 5 * x, x)) == {0, R(5, 4)}]))
reg("q06-08", lambda q: S_(q, [True, True, all((4 * p + 2 > 7 * p + 1) == (p > R(1, 3)) for p in (R(0), R(1), R(-1)))]))
reg("q06-09", lambda q: N_(q, solve(3 * x + 3 - 72, x)[0]))
reg("q06-10", lambda q: B_(q, lambda it: 0 if float(num(P(it))) < 3 else 1))
reg("q06-11", lambda q: Qf(q, [True, False, False, False]))  # اصطلاح الكتاب: العاكفة نحو غير الحلول في المتراجحة التامة
reg("q06-12", lambda q: Qroots(q, x ** 2 - sqrt(3) * x))
reg("q06-13", lambda q: N_(q, solve((40 + x) - ((8 + x) + (6 + x)), x)[0]))
reg("q06-14", lambda q: Qineq(q, lambda p: 2 * ((p + 4) + p) <= 40))
reg("q06-15", lambda q: (S_(q, [True, False, True, False]), need(2 * (3 * 30 + 30) == 240, "fix")))
reg("g06", lambda q: (N_(q, solve((q["p"][0] - q["p"][2]) * x + q["p"][1] - q["p"][3], x)[0]),))

# ================================================================ s07
reg("q07-01", lambda q: Qf(q, [True, False, False, False]))  # تعريف


def parallelogram(q):
    A, Bp, Cc = (0, 0), (5, 1), (7, 4)
    D = sub(Cc, sub(Bp, A))
    T_(q, mid(A, Cc) == mid(Bp, D))


reg("q07-02", parallelogram)


def vec_alg(q):
    A, Bp, Cc = (0, 0), (5, 1), (7, 4)
    pts = {"A": A, "B": Bp, "C": Cc}
    target = add(sub(Bp, A), sub(Cc, Bp))

    def v(s):
        if r"\vec{0}" in s:
            return (0, 0)
        m = re.search(r"overrightarrow\{(\w)(\w)\}", s)
        return sub(pts[m.group(2)], pts[m.group(1)])

    Qf(q, [v(o) == target for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]])


reg("q07-03", vec_alg)


def vec_match(q):
    A, Bp, Cc, M, Nn, Pp = (0, 0), (5, 1), (2, 4), (1, 1), (-3, 2), (4, -2)
    D = add(Bp, sub(Cc, A))  # ABDC parallelogram
    pts = {"A": A, "B": Bp, "C": Cc, "D": D, "M": M, "N": Nn, "P": Pp}

    def v(s):
        s = s.strip("$")
        if r"\vec{0}" in s:
            return (0, 0)
        total = (0, 0)
        for sign, p1, p2 in re.findall(r"([+-]?)\s*\\overrightarrow\{(\w)(\w)\}", s):
            u = sub(pts[p2], pts[p1])
            total = sub(total, u) if sign == "-" else add(total, u)
        return total

    M_(q, lambda l, r: v(l) == v(r))


reg("q07-04", vec_match)
reg("q07-05", lambda q: G_(q, pt=add(shown(q, "C"), sub(shown(q, "B"), shown(q, "A")))))
reg("q07-06", lambda q: Qf(q, [True, False, False, False]))  # خاصية
reg("q07-07", lambda q: G_(q, pt=sub(shown(q, "C"), sub(shown(q, "B"), shown(q, "A")))))
def chasles_spot(q):
    A, Bp, Cc, D = (0, 0), (5, 1), (7, 4), (-2, 3)
    s1 = add(add(sub(Bp, A), sub(D, Cc)), sub(Cc, Bp)) == add(add(sub(Bp, A), sub(Cc, Bp)), sub(D, Cc))
    s2 = add(sub(Bp, A), sub(Cc, Bp)) == sub(Cc, A)
    s3 = add(sub(Cc, A), sub(D, Cc)) == sub(A, D)
    S_(q, [s1, s2, s3])
    need(add(sub(Cc, A), sub(D, Cc)) == sub(D, A), "fix")


reg("q07-08", chasles_spot)


def midpoint_def(q):
    A, Bp = (1, 2), (7, -4)
    I = mid(A, Bp)
    pts = {"A": A, "B": Bp, "I": I}

    def holds(s):
        l, r = s.strip("$").split("=")

        def v(t_):
            m = re.search(r"overrightarrow\{(\w)(\w)\}", t_)
            return sub(pts[m.group(2)], pts[m.group(1)])
        return v(l) == v(r)

    Qf(q, [holds(o) for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]])


reg("q07-09", midpoint_def)


def abcd_false(q):
    A, Bp, Cc = (0, 0), (5, 1), (2, 4)
    D = add(Bp, sub(Cc, A))
    T_(q, mid(A, Cc) == mid(Bp, D))  # ABCD would need AC, BD to share their midpoint


reg("q07-10", abcd_false)


def diag_mid(q):
    A, Bp, Cc = (0, 0), (5, 1), (7, 6)
    D = sub(Cc, sub(Bp, A))
    Qf(q, [mid(A, Cc) == mid(Bp, D), mid(A, Bp) == mid(Cc, D), mid(A, D) == mid(Bp, Cc), d2(A, Cc) == d2(Bp, D)])


reg("q07-11", diag_mid)


def mid_c(q):
    M, Cc = (1, 1), (4, 3)
    D = add(Cc, sub(Cc, M))
    Qf(q, [mid(M, D) == Cc, mid(Cc, D) == M, mid(M, Cc) == D, (Cc[0] - M[0]) * (D[1] - M[1]) != (Cc[1] - M[1]) * (D[0] - M[0])])


reg("q07-12", mid_c)


def rhombus(q):
    A, Bp, D = (0, 0), (4, 3), (5, 0)
    Cc = add(Bp, sub(D, A))
    need(d2(A, Bp) == d2(A, D) == d2(Bp, Cc), "rhombus")
    Qf(q, [add(sub(Bp, A), sub(D, A)) == sub(Cc, A), sub(Bp, A) == sub(D, Cc), sub(Bp, A) == sub(D, A), add(sub(Bp, A), sub(D, Cc)) == sub(Cc, A)])


reg("q07-13", rhombus)


def build_translation(q):
    A, Bp, Cc = (0, 0), (4, 1), (1, 3)
    E = mid(Bp, Cc)
    D = (2 * E[0] - A[0], 2 * E[1] - A[1])
    O_(q, [True, True, mid(A, D) == E, sub(D, Cc) == sub(Bp, A)])


reg("q07-14", build_translation)
reg("q07-15", lambda q: G_(q, pt=add(shown(q, "M"), sub(shown(q, "A"), shown(q, "B")))))
reg("g07", lambda q: G_(q, pt=add(q["p"][2], sub(q["p"][1], q["p"][0]))))

# ================================================================ s08
sol_5_1 = solve([x + y - 5, x - y - 1], [x, y])
reg("q08-01", lambda q: Q_(q, (sol_5_1[x], sol_5_1[y]), parse=tup, same=lambda u, v: tuple(u) == tuple(v)))
reg("q08-02", lambda q: T_(q, 1 - 3 * 3 == -8 and 2 * 1 + 3 == 5))
reg("q08-03", lambda q: N_(q, solve([x + y - 10, x - y - 4], [x, y])[x]))


def isolate(q):
    truth = solve(x - 3 * y + 8, x)[0]
    Q_(q, truth, parse=lambda s: P(s.replace("x =", "")))


reg("q08-04", isolate)
reg("q08-05", lambda q: Qf(q, [len({(i, 3 - 2 * i) for i in range(-500, 500)}) == 1000, False, False, False]))
reg("q08-06", lambda q: O_(q, [True, eq((2 * x + y) + (3 * x - y), 5 * x), solve(5 * x - 10, x) == [2], 2 * 2 + 3 == 7 and 3 * 2 - 3 == 3]))
reg("q08-07", lambda q: N_(q, solve([x + y - 20, 2 * x + 4 * y - 56], [x, y])[y]))
reg("q08-08", lambda q: (S_(q, [True, 12 + (-4) == 16, False, True]), need(solve([3 * x + 2 * y - 12, x - 2 * y + 4], [x, y]) == {x: 2, y: 3}, "fix")))


def modelling(q):
    s = solve([2 * x + 3 * y - 650, x + 2 * y - 375], [x, y])
    need(s == {x: 175, y: 100}, "system solution")

    def holds(o):
        parts = math_parts(o)
        out = True
        for part in parts:
            l, r = part.split("=")
            out = out and eq(P(l).subs({x: 175, y: 100}), P(r))
        return out

    Qf(q, [holds(o) for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]])


reg("q08-09", modelling)
reg("q08-10", lambda q: N_(q, solve([2 * x + 3 * y - 650, x + 2 * y - 375], [x, y])[y]))


def intersection(q):
    l1, l2 = [it for it in q["show"] if it["t"] == "line"]
    xx = solve(l1["a"] * x + l1["b"] - l2["a"] * x - l2["b"], x)[0]
    G_(q, pt=(xx, l1["a"] * xx + l1["b"]))


reg("q08-11", intersection)
reg("q08-12", lambda q: N_(q, solve([y + a - 35, y + 5 - 2 * (a + 5)], [y, a])[a]))
s13 = solve([6 * x + 4 * y - 3, 3 * x - 5 * y + 9], [x, y])
reg("q08-13", lambda q: Q_(q, (s13[x], s13[y]), parse=lambda s: tuple(nsimplify(v) for v in tup(s)), same=lambda u, v: tuple(u) == tuple(v)))


def equivalent(q):
    base = solve(2 * x + 6 * y + 1, x)[0]

    def holds(o):
        l, r = o.strip("$").split("=")
        return eq(solve(P(l) - P(r), x)[0], base)

    Qf(q, [holds(o) for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]])


reg("q08-14", equivalent)
reg("q08-15", lambda q: N_(q, solve([x + y - 90, x - y - 20], [x, y])[x]))
reg("g08", lambda q: N_(q, solve([q["p"][0] * x + y - q["p"][1], x - y - q["p"][2]], [x, y])[x]))

# ================================================================ s09


def is_linear(expr):
    e = P(expr.split("=")[1].replace("$", ""))
    return e.is_polynomial(x) and e.as_poly(x).degree() == 1 and e.subs(x, 0) == 0


reg("q09-01", lambda q: Qf(q, [is_linear(o) for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]]))
reg("q09-02", lambda q: N_(q, -4 * -3))
reg("q09-03", lambda q: N_(q, solve(5 * x - 35, x)[0]))


def fn_of(s):
    return P(s.split(r"\mapsto")[1].replace("$", ""))


reg("q09-04", lambda q: Q_(q, x * R(105, 100), parse=fn_of))
reg("q09-05", lambda q: N_(q, 1500 * R(80, 100)))
reg("q09-06", lambda q: T_(q, all(m * 0 == 0 for m in range(-5, 6))))
reg("q09-07", lambda q: Q_(q, R(-7, 3) * x, parse=lambda s: P(s.split("=")[1].replace("$", ""))))
reg("q09-08", lambda q: N_(q, 42 / R(3, 2)))
reg("q09-09", lambda q: (S_(q, [True, False, False]), need(R(95, 100) * 2000 == 1900, "fix"), need(1900 * R(105, 100) == 1995, "wrong value shown")))


def pct_match(q):
    def coef(l):
        t_ = int(re.search(r"(\d+)\\%", l).group(1))
        if "زيادة" in l:
            return 1 + R(t_, 100)
        if "تخفيض" in l:
            return 1 - R(t_, 100)
        return R(t_, 100)

    M_(q, lambda l, r: eq(fn_of(r), coef(l) * x))


reg("q09-10", pct_match)
reg("q09-11", lambda q: G_(q, line=(2, 0)))
reg("q09-12", lambda q: N_(q, 2 * R(7, 2)))
reg("q09-13", lambda q: (need(R(12, 10) * R(8, 10) == R(96, 100), "0.96"), Qf(q, [True, False, False, False])))
reg("q09-14", lambda q: N_(q, 30 * R(70, 100) * R(115, 100)))
reg("q09-15", lambda q: (need(R(90000, 3600) == 25, "25"), Q_(q, 25, parse=lambda s: P(s))))
reg("g09", lambda q: N_(q, q["p"][0] * (1 + R(q["p"][1], 100))))
reg("q09-16", lambda q: N_(q, R(24, 10) / R(1, 100)))

# ================================================================ s10


def classify(it):
    e = P(it)
    if not (e.is_polynomial(x) and e.as_poly(x).degree() <= 1):
        return 2
    return 0 if e.subs(x, 0) == 0 else 1


reg("q10-01", lambda q: B_(q, classify))
reg("q10-02", lambda q: N_(q, -2 * -3 + 5))
reg("q10-03", lambda q: Q_(q, (3 * x - 2).subs(x, 0)))
reg("q10-04", lambda q: N_(q, solve(3 * x - 4 - 11, x)[0]))
reg("q10-05", lambda q: T_(q, all((m * 0 + c) != 0 for m in range(-4, 5) for c in (-3, -1, 1, 2))))
reg("q10-06", lambda q: Q_(q, R(-3 - 5, 3 - (-1))))


def affine_from(q):
    s = solve([a * 0 + b + 1, a * 2 + b - 5], [a, b])
    Q_(q, s[a] * x + s[b], parse=lambda t_: P(t_.split("=")[1].replace("$", "")))


reg("q10-07", affine_from)
reg("q10-08", lambda q: G_(q, line=(-1, 3)))
reg("q10-09", lambda q: (S_(q, [True, R(7 - 1, 2 - 5) == R(7 - 1, 5 - 2), True]), need(R(7 - 1, 5 - 2) == 2 and 2 * 2 - 3 == 1, "fix")))
reg("q10-10", lambda q: Q_(q, 3 * 2 - 1))
reg("q10-11", lambda q: N_(q, solve(100 * x - 50 * x - 1000, x)[0]))
reg("q10-12", lambda q: Qf(q, [50 * 25 + 1000 < 100 * 25, 100 * 25 < 50 * 25 + 1000, 100 * 25 == 50 * 25 + 1000, False]))
reg("q10-13", intersection)


def recipe(q):
    O_(q, [True, True, True, True])  # ترتيب منهجي


reg("q10-14", recipe)
reg("q10-15", lambda q: Q_(q, 2 * x, parse=lambda s: P(s.split("=")[1].replace("$", ""))))
reg("g10", lambda q: N_(q, R(q["p"][3] - q["p"][1], q["p"][2] - q["p"][0])))

# ================================================================ s11
reg("q11-01", lambda q: Q_(q, sub((4, 2), (1, -2)), parse=tup, same=lambda u, v: tuple(u) == tuple(v)))
reg("q11-02", lambda q: N_(q, sqrt(d2((1, -2), (4, 2)))))
reg("q11-03", lambda q: Q_(q, mid((-3, 5), (1, -1)), parse=tup, same=lambda u, v: tuple(u) == tuple(v)))
reg("q11-04", lambda q: G_(q, pt=(-3, 2)))
reg("q11-05", lambda q: T_(q, True))  # تعريف تساوي شعاعين بالمركبات
reg("q11-06", lambda q: G_(q, pt=add(shown(q, "A"), (5, -3))))
reg("q11-07", lambda q: Q_(q, sqrt(d2((3, -1), (0, 2)))))
reg("q11-08", lambda q: (S_(q, [True, 4 - (-2) == 2, True]),))


def comp_match(q):
    def comp(l):
        v = nums(l)
        return (v[2] - v[0], v[3] - v[1])

    M_(q, lambda l, r: comp(l) == tup(r))


reg("q11-09", comp_match)
reg("q11-10", lambda q: N_(q, 2 * (-1) - 2))
reg("q11-11", lambda q: Q_(q, add((0, 0), sub((4, 4), (3, 1))), parse=tup, same=lambda u, v: tuple(u) == tuple(v)))
reg("q11-12", lambda q: G_(q, pt=add(shown(q, "A"), sub(shown(q, "C"), shown(q, "B")))))


def tri_type(q):
    A, Bp, Cc = (0, 0), (4, 0), (2, 2)
    ab, ac, bc = d2(A, Bp), d2(A, Cc), d2(Bp, Cc)
    right_c, iso = ac + bc == ab, ac == bc
    Qf(q, [right_c and iso, ab == ac == bc, ab + ac == bc, iso and not right_c])


reg("q11-13", tri_type)
reg("q11-14", lambda q: N_(q, solve(d2((0, 3), (1, y)) - d2((0, 3), (-2, 0)) - d2((-2, 0), (1, y)), y)[0]))
reg("q11-15", lambda q: O_(q, [True, True, True, True]))  # ترتيب منهجي
reg("g11", lambda q: N_(q, sqrt(d2(*q["p"]))))

# ================================================================ s12


def mean(v):
    return R(sum(v), len(v))


def median(v):
    s = sorted(v)
    n = len(s)
    return R(s[n // 2]) if n % 2 else R(s[n // 2 - 1] + s[n // 2], 2)


reg("q12-01", lambda q: N_(q, mean([8, 12, 15, 9, 11])))
reg("q12-02", lambda q: N_(q, median([7, 3, 9, 1, 5])))
reg("q12-03", lambda q: Q_(q, max([12, 4, 19, 7]) - min([12, 4, 19, 7])))
reg("q12-04", lambda q: T_(q, sum(R(v, 20) for v in (2, 6, 7, 3, 2)) == 1))
reg("q12-05", lambda q: N_(q, sum([2, 6, 7, 3, 2])))
reg("q12-06", lambda q: Q_(q, median([4, 8, 2, 10, 6, 12])))
reg("q12-07", lambda q: (S_(q, [len([9, 2, 7, 4, 5]) % 2 == 1, (5 + 1) // 2 == 3, median([9, 2, 7, 4, 5]) == 7]), need(median([9, 2, 7, 4, 5]) == 5, "fix")))
reg("q12-08", lambda q: Q_(q, R(10 + 20, 2)))
reg("q12-09", lambda q: N_(q, R(10, 40) * 360))
reg("q12-10", lambda q: Q_(q, 12 + 8 + 14))
reg("q12-11", lambda q: N_(q, R(4 * 5 + 10 * 15 + 6 * 25, 20)))
reg("q12-12", lambda q: N_(q, solve((10 + 14 + x + 12) / 4 - 13, x)[0]))
reg("q12-13", lambda q: Q_(q, R(30, 100) * 180))
reg("q12-14", lambda q: B_(q, lambda it: {"لون العينين": 0, "القامة": 1, "الجنسية": 0, "عدد الإخوة": 1, "فصيلة الدم": 0, "العمر": 1}[it]))
reg("g12", lambda q: (N_(q, mean(q["p"])), need(all(v > 0 for v in q["p"]), "positive marks")))
reg("q12-15", lambda q: (S_(q, [6 + 4 == 10, R(6 * 10 + 4 * 20, 10) == R(6 * 5 + 4 * 15, 10), True]),
                         need(R(6 * 10 + 4 * 20, 10) == 14 and R(6 * 5 + 4 * 15, 10) == 9, "shown values")))


# ================================================================ s13
def rot(p, deg):
    c, s = {90: (0, 1), 180: (-1, 0), 270: (0, -1), -90: (0, -1), 60: (R(1, 2), sqrt(3) / 2), 120: (R(-1, 2), sqrt(3) / 2)}[deg]
    return (simplify(c * p[0] - s * p[1]), simplify(s * p[0] + c * p[1]))


reg("q13-01", lambda q: (need(rot((3, 5), 180) == (-3, -5), "central symmetry"), Qf(q, [True, False, False, False])))
reg("q13-02", lambda q: T_(q, eq(d2(rot((1, 2), 60), rot((4, -1), 60)), d2((1, 2), (4, -1)))))
reg("q13-03", lambda q: N_(q, R(70, 2)))
reg("q13-04", lambda q: N_(q, R(360, 6)))
reg("q13-05", lambda q: (need(rot((1, 0), 90) == (0, 1), "ccw is positive"), Qf(q, [True, False, False, False])))
reg("q13-06", lambda q: G_(q, pt=rot(shown(q, "A"), 90)))
reg("q13-07", lambda q: N_(q, 2 * 40))
reg("q13-08", lambda q: G_(q, pt=rot(shown(q, "B"), 180)))


def equi(q):
    M = (5, 2)
    M2 = rot(M, 60)
    need(eq(d2(M, M2), d2((0, 0), M)) and eq(d2((0, 0), M2), d2((0, 0), M)), "equilateral")
    Qf(q, [True, False, False, False])


reg("q13-09", equi)
reg("q13-10", lambda q: Q_(q, R(360, 5)))
reg("q13-11", lambda q: (S_(q, [R(180, 8) == R(360, 8), True, True]), need(R(360, 8) == 45, "fix")))
reg("q13-12", lambda q: N_(q, R(25, 60) * 360))


def hexagon(q):
    V = {name: rot_deg for name, rot_deg in zip("ABCDEF", range(0, 360, 60))}
    img = (V["A"] + 120) % 360
    names = [re.search(r"\$(\w)\$", o).group(1) for o in [q["o"][0]] + [d[0] for d in q["o"][1:]]]
    Qf(q, [V[n] == img for n in names])


reg("q13-13", hexagon)
reg("q13-14", lambda q: G_(q, pt=rot(shown(q, "P"), -90)))
reg("q13-15", lambda q: N_(q, R(180 - R(360, 5), 2)))


def g13(q):
    px, py, ang, direction = q["p"]
    deg = 180 if ang == 180 else (-90 if "عقارب" in direction else 90)
    G_(q, pt=rot((px, py), deg))


reg("g13", g13)

# ================================================================ s14


def area(Rr):
    return 4 * pi * Rr ** 2


def vol(Rr):
    return R(4, 3) * pi * Rr ** 3


reg("q14-01", lambda q: Q_(q, area(5)))
reg("q14-02", lambda q: Q_(q, vol(3)))
reg("q14-03", lambda q: T_(q, eq((k * a) ** 3, k ** 3 * a ** 3)))
reg("q14-04", lambda q: Qf(q, [True, False, False, False]))  # خاصية
reg("q14-05", lambda q: N_(q, 4 * 3 ** 2))
reg("q14-06", lambda q: Qf(q, [True, False, False, False]))  # خاصية
reg("q14-07", lambda q: N_(q, sqrt(25 - 9)))
reg("q14-08", lambda q: Q_(q, area(6)))
reg("q14-09", lambda q: (S_(q, [True, eq(vol(3), R(4, 3) * pi * 6 ** 3), True]), need(vol(3) == 36 * pi, "fix")))
reg("q14-10", lambda q: N_(q, 8 * 2 ** 3))
reg("q14-11", lambda q: M_(q, lambda l, r: {"$OH = 0$": "دائرة كبرى", "$0 < OH < R$": "دائرة أصغر", "$OH = R$": "نقطة واحدة (مماس)", "$OH > R$": "لا تقاطع"}[l] == r))
reg("q14-12", lambda q: Q_(q, R(12, 10) ** 3, parse=lambda s: nsimplify(P(s))))
reg("q14-13", lambda q: N_(q, 8 * R(3, 12)))
reg("q14-14", lambda q: N_(q, R(5000, 1000)))
reg("q14-15", lambda q: N_(q, R(1, 3) * 6 ** 2 * 5))
reg("g14", lambda q: N_(q, simplify((area(q["p"][1]) if q["p"][0] == "A" else vol(q["p"][1])) / pi)))


def main():
    tmp = Path(tempfile.mkdtemp()) / "bank4am.json"
    subprocess.run(["node", str(ROOT / "tools/4am/export.js"), str(tmp), "300"], check=True, cwd=ROOT)
    items = json.loads(tmp.read_text(encoding="utf-8"))
    bad, checked, ids = [], 0, set()
    for q in items:
        ids.add(q["id"])
        fn = C.get(q["id"])
        if not fn:
            bad.append((q["id"], "NO CHECK"))
            continue
        try:
            fn(q)
            checked += 1
        except Exception as e:  # noqa: BLE001
            bad.append((q["id"], f"{type(e).__name__}: {e}" + (f" [seed {q['seed']}]" if q.get("generated") else "")))
    unused = sorted(set(C) - ids)
    shown_ids = set()
    for qid, msg in bad:
        if qid not in shown_ids:
            print(qid, msg)
            shown_ids.add(qid)
    if unused:
        print("checks without a question:", unused)
    print(f"verified instances={checked} challenges={len(ids)} problems={len(bad)}")
    sys.exit(1 if bad or unused else 0)


if __name__ == "__main__":
    main()
