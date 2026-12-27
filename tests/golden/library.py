import math, itertools, functools, bisect, operator, heapq, string, statistics, collections, random
from collections import namedtuple, ChainMap, Counter
from itertools import groupby, pairwise, zip_longest
from operator import itemgetter
from bisect import bisect_left, insort
import numpy as np
print([round(math.erf(x), 12) for x in [-3, -1, 0, .3, 1, 2.3, 2.5, 4]], [f"{math.erfc(x):.10e}" for x in [-1, 0.5, 2.5, 5, 10]])
print([round(math.gamma(x), 9) for x in [1, 5, .5, 2.5, 7.3, -1.5]], [round(math.lgamma(x), 9) for x in [1, 5, .5, 100.5]], math.isqrt(10**30 + 5), math.lcm(4, 6, 10), math.fmod(-7, 3), math.copysign(3, -0.0), math.modf(2.5), math.sinh(1), math.cosh(1), math.atanh(.5), math.frexp(10), math.expm1(1e-5))
print([(k, list(g)) for k, g in groupby("aaabbc")], [(k, [x for x in g]) for k, g in groupby([1, 3, 2, 4, 5], key=lambda x: x % 2)])
print(list(pairwise([1, 2, 3])), list(zip_longest([1, 2], "abc", fillvalue="-")), list(itertools.takewhile(lambda x: x < 3, [1, 2, 3, 1])), list(itertools.dropwhile(lambda x: x < 3, [1, 2, 3, 1])), list(itertools.starmap(pow, [(2, 3), (3, 2)])), list(itertools.compress("abc", [1, 0, 1])), list(itertools.batched("abcde", 2)), list(itertools.combinations_with_replacement("ab", 2)), list(itertools.filterfalse(None, [0, 1, 2])))
print(sorted(["bb", "a", "ccc"], key=functools.cmp_to_key(lambda a, b: len(b) - len(a))))
a = [1, 3, 3, 5]; insort(a, 4); print(a, bisect_left(a, 3), bisect.bisect(a, 3))
print(sorted([("b", 2), ("a", 3)], key=itemgetter(1)), itemgetter(0, 2)([5, 6, 7]), functools.reduce(operator.mul, [2, 3, 4]))
h = [1, 4, 9]; print(heapq.heappushpop(h, 0), heapq.heapreplace(h, 7), h, list(heapq.merge([1, 5], [2, 3])))
print(string.hexdigits, string.Template("Hi $name, ${x} $$5").substitute(name="Bo", x=3), string.capwords("a big dog"), len(string.printable))
P = namedtuple("Point", "x y"); p = P(1, y=2); q = p._replace(x=9)
print(p, q, p.x + p[1], p == (1, 2), p._asdict(), [*p], len(p), {p: 1}[P(1, 2)]); x, y = p; print(x, y, sorted([q, p]))
try: p.x = 3
except AttributeError as e: print(e)
try: P(1)
except TypeError as e: print(e)
c = ChainMap({"a": 1}, {"a": 2, "b": 3}); print(c["a"], c["b"], len(c), "z" in c)
d = [1.5, 2.5, 2.5, 4, 8]; print(statistics.fmean(d), round(statistics.geometric_mean(d), 9), round(statistics.harmonic_mean(d), 9), statistics.median_low([1, 2, 3, 4]), statistics.median_high([1, 2, 3, 4]), statistics.multimode("aabbc"), statistics.quantiles(d), statistics.quantiles(d, n=5, method="inclusive"), round(statistics.correlation(d, d[::-1]), 9), statistics.linear_regression([1, 2, 3], [2, 4, 7]))
N = statistics.NormalDist(10, 2); print(round(N.cdf(12), 9), round(N.pdf(10), 9), round(N.inv_cdf(.975), 9), N, N.zscore(13))
print(dict.fromkeys("ab", 0), dict.fromkeys([1, 2]), "a-b-c".rpartition("-"), "abc".translate(str.maketrans("ab", "xy", "c")), (7).bit_count(), (3).real, "a\tb".expandtabs(4))
s = {1, 2, 3}; s.difference_update([1]); s.intersection_update({3, 4}); print(s)
print(np.r_[1:4, 0, [7, 8]], np.c_[np.array([1, 2]), np.array([3, 4])], np.r_[np.array([1., 2]), np.array([3.])])
print(round(np.arccosh(2.), 9), np.arcsinh([1., 2]), round(np.arctanh(.5), 9), np.cbrt(27.), np.exp2(3), np.trunc([-1.5, 1.5]), np.sinc([0, .5]))
print(np.fliplr([[1, 2], [3, 4]]), np.flatnonzero([0, 1, 1]), np.floor_divide([7, 8], 3), np.logical_xor([1, 0], [1, 1]), np.nanargmax([1, np.nan, 5]), np.nanpercentile([1, np.nan, 3], 50), np.tri(3), np.vander([1, 2, 3]), np.setxor1d([1, 2, 3], [2, 5]), np.logaddexp(1., 2.))
print(np.tensordot(np.ones((2, 3, 4)), np.ones((4, 3)), axes=([2, 1], [0, 1])), np.tensordot(np.arange(3), np.arange(3), 1), np.indices((2, 3)), np.correlate([1, 2, 3], [0, 1]), np.histogram2d([0, 1, 1], [0, 0, 1], bins=2)[0])
print(np.clip([1, 5, 9], [2, 2, 2], [8, 8, 8]), np.clip(np.array([1., 5.]), None, np.array([.5, 6.])), np.clip([1, 9], 2, 8))
g = np.random.default_rng(3); print(g.normal([0, 10], .5), g.normal([[1.], [2.]], [1, 2]), g.uniform([0, 5], [1, 6]), g.normal([0, 9], 1, size=(2, 2)), round(g.normal(), 9), round(g.uniform(2, 3), 9))
np.random.seed(0); print(np.random.normal([0, 100], 1), np.random.uniform(0, [1, 100]))
import argparse, dataclasses, bisect
print(type({}) is dict, type([]) is list, type(3) == int, isinstance(2, int), {type(x).__name__ for x in [1]} == {"int"}, type("a") is type("b"), list.append is not None)
import copy, hashlib, pandas as pd
from pandas.api.types import is_numeric_dtype
r = random.Random(5); random.seed(5); print(r.random() == random.random(), r.randrange(10), r.choice("abc"), round(random.Random("x").random(), 12)); random.seed("hé"); print(round(random.random(), 12), hashlib.sha512(("ab" * 90).encode()).hexdigest())
A = np.arange(12.).reshape(4, 3) ** 2; print(np.cov(A, rowvar=False).round(3), np.cov(A[0], A[1]).round(3), np.cov(A[:, 0], ddof=0), np.cov(A.T, bias=True)[0, 0], np.linalg.svd(np.diag([3., 1.]), compute_uv=False))
x = [1]; y = [x, x]; z = copy.deepcopy(y); z[0].append(5); a = []; a.append(a); b = copy.deepcopy(a); print(z, y, b[0] is b, isinstance(slice(1), slice))
s = pd.Series([1, 2], index=["a", "b"]); t = pd.Series([3, 4], index=["b", "c"]); print(pd.DataFrame({"s": s, "t": t})); print(pd.DataFrame({"s": s, "k": 0})); print(pd.DataFrame({"x": [1, 2]}, index=["p", "q"]), is_numeric_dtype(s), is_numeric_dtype(pd.Series(["a"])))
g = pd.DataFrame({"u": ["b", "a", "b"], "p": [1., 2, 3]}).groupby("u"); print(pd.DataFrame({"n": g["p"].count(), "s": g["p"].sum()}))
