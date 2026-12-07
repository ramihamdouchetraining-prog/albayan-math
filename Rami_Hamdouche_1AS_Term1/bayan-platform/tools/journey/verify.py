"""تحقّق رياضي مستقل (sympy) من أجوبة رحلة البيان، بما فيها النسخ المولَّدة.

    python tools/journey/verify.py [all|u4] [عدد البذور]

لكل عنصر يحمل chk:
  expr/ans     : العبارة تساوي الجواب
  solve/sols   : حلول المعادلة f(x)=0 في ℝ هي sols بالضبط (والجواب ans منها)
  ineq/set     : حلول f(x) ≤ 0 هي المجال set
  deriv/ans    : مشتقة f هي ans
  vt           : إشارات f' على المجالات، وقيم f ونهاياتها عند xs
  tangent      : معادلة المماس عند at
  area         : أصغر n ≥ 1 يحقق F(n) ≥ 1/2
  roots/count  : عدد حلول f(x)=0 في ℝ
ثم يتحقق أن جواب المنصة a (بصيغة لوحة المفاتيح) يساوي جواب sympy، وأن الفخاخ لا تساويه.
"""
import io
import json
import re
import subprocess
import sys
from pathlib import Path

import sympy as sp
from sympy.parsing.sympy_parser import (convert_xor, implicit_multiplication_application, parse_expr,
                                        standard_transformations)

ROOT = Path(__file__).resolve().parents[2]
x = sp.Symbol('x', real=True)
TR = standard_transformations + (implicit_multiplication_application, convert_xor)
LOC = {'x': x, 'e': sp.E, 'E': sp.E, 'pi': sp.pi, 'ln': sp.log, 'log': sp.log, 'exp': sp.exp, 'sqrt': sp.sqrt, 'oo': sp.oo,
       'binomial': sp.binomial, 'factorial': sp.factorial, 'Abs': sp.Abs, 'cbrt': sp.cbrt, 'root': sp.root, 'Mod': sp.Mod,
       'cos': sp.cos, 'sin': sp.sin, 'tan': sp.tan, 'I': sp.I, 're': sp.re, 'im': sp.im, 'arg': sp.arg, 'Rational': sp.Rational}
LATEX = {'-\\infty': -sp.oo, '+\\infty': sp.oo, '\\frac{1}{e}': sp.exp(-1), 'e': sp.E, '\\dfrac{1}{2e}': sp.exp(-1) / 2}


def P(s):
    """صيغة sympy (chk) أو صيغة لوحة المفاتيح (a)."""
    return parse_expr(str(s), local_dict=LOC, transformations=TR)


def equal(a, b):
    d = sp.simplify(a - b)
    if d == 0:
        return True
    pts = [-2.37, -1.13, 0.29, 1.37, 3.07]
    try:
        return all(abs(complex(sp.N(d.subs(x, p)))) < 1e-9 for p in pts)
    except (TypeError, ValueError):
        return False


def lat(v):
    v = v.strip()
    return LATEX[v] if v in LATEX else sp.Rational(v)


def check(r):
    c, errs, ans = r['chk'], [], None
    if 'expr' in c:
        ans = P(c['ans'])
        if not equal(P(c['expr']), ans):
            errs.append('expr != ans')
    if 'limit' in c:
        ans = P(c['ans'])
        got = sp.limit(P(c['limit']), x, P(c['at']), c.get('dir', '+-') if c.get('dir') else '+-') if P(c['at']).is_finite else sp.limit(P(c['limit']), x, P(c['at']))
        if got != ans and sp.simplify(got - ans) != 0:
            errs.append(f'limit {got} != {ans}')
    if 'integral' in c:
        ans = P(c['ans'])
        got = sp.integrate(P(c['integral']), (x, P(c['a']), P(c['b'])))
        if not equal(sp.nsimplify(got), ans) and abs(float(got - ans)) > 1e-12:
            errs.append(f'integral {got} != {ans}')
    if 'antideriv' in c:
        ans = P(c['ans'])
        if not equal(sp.diff(ans, x), P(c['antideriv'])):
            errs.append('antiderivative')
    if 'mulorder' in c:  # أصغر d > 0 يحقق a^d ≡ 1 [m]
        ans = P(c['ans'])
        if sp.n_order(int(c['mulorder']), int(c['mod'])) != ans:
            errs.append('multiplicative order')
    if 'bracket' in c:
        f = P(c['bracket'])
        lo, hi = sp.Rational(c['lo']), sp.Rational(c['hi'])
        if not (f.subs(x, lo) < 0 < f.subs(x, hi) or f.subs(x, lo) > 0 > f.subs(x, hi)):
            errs.append('no sign change in bracket')
        if not sp.diff(f, x).subs(x, (lo + hi) / 2).is_positive and not sp.diff(f, x).subs(x, (lo + hi) / 2).is_negative:
            errs.append('bracket: f not monotonic')
        ans = P(c['ans'])
    if 'rec' in c:
        u = sp.nsimplify(P(c['u0']))
        f = sp.Lambda(sp.Symbol('u'), parse_expr(c['rec'], local_dict={**LOC, 'u': sp.Symbol('u')}, transformations=TR))
        for _ in range(int(c['n'])):
            u = sp.nsimplify(f(u))
        ans = P(c['ans'])
        if sp.simplify(u - ans) != 0:
            errs.append(f'u_n = {u} != {ans}')
    if 'solve' in c:
        f, sols = P(c['solve']), [P(s) for s in c['sols']]
        got = sp.solveset(sp.Eq(f, 0), x, sp.S.Reals)
        if isinstance(got, sp.FiniteSet):  # شروط الوجود: كل وسيط ln موجب تماماً، وكل جذر زوجي لعدد غير سالب
            def defined(g):
                return all(sp.simplify(a.args[0].subs(x, g)) > 0 for a in f.atoms(sp.log)) and \
                    all(sp.simplify(p.base.subs(x, g)) >= 0 for p in f.atoms(sp.Pow) if p.exp.is_Rational and p.exp.q % 2 == 0)
            got = sp.FiniteSet(*[g for g in got if defined(g)])
        if not isinstance(got, sp.FiniteSet) or len(got) != len(sols) or not all(any(equal(g, s) for s in sols) for g in got):
            errs.append(f'solutions {got} != {sols}')
        ans = P(c['ans']) if 'ans' in c else (sols[0] if len(sols) == 1 else None)
    if 'ineq' in c:
        got = sp.solve_univariate_inequality(P(c['ineq']) <= 0, x, relational=False)
        if c['set'].startswith('['):
            a, b = map(sp.Rational, c['set'].strip('[]').split(','))
            want = sp.Interval(a, b)
        else:
            want = sp.sympify(c['set'], locals={'oo': sp.oo, 'Interval': sp.Interval, 'Union': sp.Union})
        if got != want:
            errs.append(f'inequality {got} != {want}')
        if 'ans' in c:
            ans = P(c['ans'])
    if 'deriv' in c:
        ans = P(c['ans'])
        if not equal(sp.diff(P(c['deriv']), x), ans):
            errs.append('derivative')
    if 'tangent' in c:
        f, a0 = P(c['tangent']), P(c['at'])
        t = sp.diff(f, x).subs(x, a0) * (x - a0) + f.subs(x, a0)
        ans = P(c['ans'])
        if not equal(sp.expand(t), ans):
            errs.append(f'tangent {t}')
    if 'vt' in c:
        f = P(c['vt'])
        fp = sp.simplify(sp.diff(f, x))
        xs = [P(v) for v in c['xs']]
        for i, v in enumerate(c['vals']):
            want = P(v)
            if xs[i] in (sp.oo, -sp.oo):
                got = sp.limit(f, x, xs[i])
            elif i == 0 or i == len(xs) - 1:  # طرف مفتوح: نهاية من جهة واحدة
                got = sp.limit(f, x, xs[i], '+' if i == 0 else '-')
            else:
                got = f.subs(x, xs[i])
            if sp.simplify(got - want) != 0 and got != want:
                errs.append(f'value at {xs[i]}: {got} != {want}')
        zeros = sp.solveset(sp.Eq(fp, 0), x, sp.S.Reals)
        if not set(zeros).issubset(set(xs[1:-1])):
            errs.append(f"f' zeros {zeros} not in xs")
        for i, s in enumerate(c['signs']):
            lo, hi = xs[i], xs[i + 1]
            mid = (lo + hi) / 2 if lo.is_finite and hi.is_finite else (hi - 1 if lo == -sp.oo else lo + 1)
            if (sp.N(fp.subs(x, mid)) > 0) != (s == '+'):
                errs.append(f"sign on interval {i}")
        if r.get('vt'):
            vt = r['vt']
            if vt['signs'] != c['signs']:
                errs.append('vt signs differ from chk')
            for i, v in enumerate(vt['vals']):
                if sp.simplify(lat(v) - P(c['vals'][i])) != 0 and lat(v) != P(c['vals'][i]):
                    errs.append(f'vt value {i}: {v} vs {c["vals"][i]}')
    if 'area' in c:
        F = P(c['area'])
        n = next(k for k in range(1, 100) if sp.N(F.subs(x, k)) >= sp.Rational(1, 2))
        ans = sp.Integer(n)
        if ans != P(c['ans']):
            errs.append(f'smallest n is {n}')
    if 'roots' in c:
        g = sp.lambdify(x, P(c['roots']), 'math')
        grid = [-20 + i * 0.001 for i in range(60001)]
        vals = [g(t) for t in grid]
        n = sum(1 for a, b in zip(vals, vals[1:]) if a == 0 or a * b < 0)
        if n != c['count']:
            errs.append(f'{n} roots, expected {c["count"]}')
    # جواب المنصة
    if r.get('a') is not None and ans is not None and r['k'] in ('mathin', 'num'):
        if not equal(P(str(r['a'])), ans):
            errs.append(f"platform answer {r['a']} != {ans}")
        for t in r.get('traps') or []:
            if equal(P(t), ans):
                errs.append(f'trap {t} equals the answer')
    return errs


def main():
    unit = sys.argv[1] if len(sys.argv) > 1 else 'all'
    seeds = sys.argv[2] if len(sys.argv) > 2 else '25'
    out = subprocess.run(['node', str(ROOT / 'tools/journey/export.js'), unit, seeds], capture_output=True, check=True)
    rows = json.loads(out.stdout.decode('utf-8'))
    bad = 0
    for r in rows:
        errs = check(r)
        if errs:
            bad += 1
            print(f"✗ {r['id']} (seed {r['seed']}): " + '; '.join(errs))
    ids = sorted({r['id'] for r in rows})
    print(f'{unit}: {len(ids)} عنصراً، {len(rows)} نسخة، {bad} مشكلة')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    main()
