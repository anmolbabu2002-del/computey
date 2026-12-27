/** The rest of the standard modules, written in Python. Loaded only when somebody asks for a name the quick version doesn’t have. */
import type { V } from './values';

/** The error function, to full precision: a series near zero, a fraction far away. */
export const erf = (x: number): number => (Math.abs(x) < 2.4 ? series(x) : x > 0 ? 1 - erfc(x) : erfc(-x) - 1);
const series = (x: number) => { let t = x, s = x; for (let n = 1; n < 200 && Math.abs(t) > 1e-18 * Math.abs(s); n++) { t *= 2 * x * x / (2 * n + 1); s += t; } return 2 / Math.sqrt(Math.PI) * Math.exp(-x * x) * s; };
export const erfc = (x: number): number => { if (x < 2.4) return 1 - erf(x); if (x > 27) return 0; let f = 0; for (let n = 80; n > 0; n--) f = n / 2 / (x + f); return Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + f); };
const LC = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export const lgamma = (x: number): number => { if (x === 1 || x === 2) return 0; if (x < .5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); x -= 1; const t = x + 7.5; let a = LC[0]; for (let i = 1; i < 9; i++) a += LC[i] / (x + i); return .5 * Math.log(2 * Math.PI) + (x + .5) * Math.log(t) - t + Math.log(a); };
export const gamma = (x: number): number => { if (Number.isInteger(x) && x > 0 && x < 171) { let r = 1; for (let i = 2; i < x; i++) r *= i; return r; } if (x < .5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x)); if (x > 171.7) return Infinity; let r = 1; while (x > 2) { x -= 1; r *= x; } x -= 1; const t = x + 7.5; let a = LC[0]; for (let i = 1; i < 9; i++) a += LC[i] / (x + i); return r * Math.sqrt(2 * Math.PI) * t ** (x + .5) * Math.exp(-t) * a; };
export const isqrt = (n: bigint): bigint => { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; };

/** A sum without rounding errors: small leftovers are kept apart until the end (Shewchuk). */
export const fsum = (xs: number[]): number => { const p: number[] = []; for (let x of xs) { let i = 0; for (let y of p) { if (Math.abs(x) < Math.abs(y)) [x, y] = [y, x]; const hi = x + y, lo = y - (hi - x); if (lo) p[i++] = lo; x = hi; } p.length = i; p.push(x); } let n = p.length, hi = 0, lo = 0; if (!n) return 0; hi = p[--n]; while (n > 0) { const x = hi, y = p[--n]; hi = x + y; lo = y - (hi - x); if (lo) break; } if (n > 0 && ((lo < 0 && p[n - 1] < 0) || (lo > 0 && p[n - 1] > 0))) { const y = lo * 2, x = hi + y; if (y === x - hi) hi = x; } return hi; };

export const MORE: Record<string, string> = {
  math: String.raw`
def fmod(x, y):
    if y == 0:
        raise ValueError('math domain error')
    r = abs(x) % abs(y)
    return float(-r if x < 0 else r)
def copysign(x, y):
    return float(-abs(x) if y < 0 or str(float(y))[0] == '-' else abs(x))
def modf(x):
    w = int(x)
    return (x - w, float(w))
def lcm(*a):
    r = 1
    for x in a:
        if x == 0:
            return 0
        y, z = abs(r), abs(x)
        while z:
            y, z = z, y % z
        r = abs(r * x) // y
    return r
def sumprod(p, q):
    return sum([a * b for a, b in zip(p, q, strict=True)])
def frexp(x):
    if x == 0:
        return (0.0, 0)
    e = 0
    m = abs(x)
    while m >= 1:
        m, e = m / 2, e + 1
    while m < 0.5:
        m, e = m * 2, e - 1
    return (-m if x < 0 else m, e)
def ldexp(m, e):
    return float(m * 2.0 ** e)
def remainder(x, y):
    return x - y * round(x / y)
`,
  itertools: String.raw`
def groupby(it, key=None):
    have, old, box = False, None, []
    for x in it:
        k = x if key is None else key(x)
        if have and k == old:
            box.append(x)
        else:
            if have:
                yield old, iter(box)
            have, old, box = True, k, [x]
    if have:
        yield old, iter(box)
def pairwise(it):
    first, old = True, None
    for x in it:
        if not first:
            yield old, x
        first, old = False, x
def batched(it, n):
    if n < 1:
        raise ValueError('n must be at least one')
    box = []
    for x in it:
        box.append(x)
        if len(box) == n:
            yield tuple(box)
            box = []
    if box:
        yield tuple(box)
def starmap(f, it):
    for a in it:
        yield f(*a)
def takewhile(f, it):
    for x in it:
        if not f(x):
            break
        yield x
def dropwhile(f, it):
    go = False
    for x in it:
        if go or not f(x):
            go = True
            yield x
def filterfalse(f, it):
    for x in it:
        if not (f(x) if f else x):
            yield x
def compress(it, on):
    for x, y in zip(it, on):
        if y:
            yield x
def zip_longest(*its, fillvalue=None):
    its = [list(i) for i in its]
    for i in range(max([len(x) for x in its], default=0)):
        yield tuple([x[i] if i < len(x) else fillvalue for x in its])
def combinations_with_replacement(it, r):
    p = list(it)
    def go(start, left):
        if left == 0:
            yield ()
            return
        for i in range(start, len(p)):
            for rest in go(i, left - 1):
                yield (p[i],) + rest
    yield from go(0, r)
def tee(it, n=2):
    a = list(it)
    return tuple([iter(a) for _ in range(n)])
`,
  functools: String.raw`
def cmp_to_key(f):
    class K:
        def __init__(self, v):
            self.v = v
        def __lt__(self, o):
            return f(self.v, o.v) < 0
        def __gt__(self, o):
            return f(self.v, o.v) > 0
        def __eq__(self, o):
            return f(self.v, o.v) == 0
    return K
def total_ordering(c):
    def le(a, b): return a < b or a == b
    def gt(a, b): return not (a < b or a == b)
    def ge(a, b): return not a < b
    if hasattr(c, '__lt__'):
        c.__le__, c.__gt__, c.__ge__ = le, gt, ge
    return c
class cached_property:
    def __new__(cls, f):
        name = '_cached_' + f.__name__
        def get(self):
            if not hasattr(self, name):
                setattr(self, name, f(self))
            return getattr(self, name)
        return property(get)
`,
  bisect: String.raw`
def bisect_left(a, x, lo=0, hi=None, *, key=None):
    hi = len(a) if hi is None else hi
    while lo < hi:
        m = (lo + hi) // 2
        if (a[m] if key is None else key(a[m])) < x:
            lo = m + 1
        else:
            hi = m
    return lo
def bisect_right(a, x, lo=0, hi=None, *, key=None):
    hi = len(a) if hi is None else hi
    while lo < hi:
        m = (lo + hi) // 2
        if x < (a[m] if key is None else key(a[m])):
            hi = m
        else:
            lo = m + 1
    return lo
def insort_left(a, x, lo=0, hi=None, *, key=None):
    a.insert(bisect_left(a, x if key is None else key(x), lo, hi, key=key), x)
def insort_right(a, x, lo=0, hi=None, *, key=None):
    a.insert(bisect_right(a, x if key is None else key(x), lo, hi, key=key), x)
bisect, insort = bisect_right, insort_right
`,
  operator: String.raw`
def itemgetter(*k):
    if len(k) == 1:
        return lambda o: o[k[0]]
    return lambda o: tuple([o[i] for i in k])
def attrgetter(*k):
    def one(o, n):
        for p in n.split('.'):
            o = getattr(o, p)
        return o
    if len(k) == 1:
        return lambda o: one(o, k[0])
    return lambda o: tuple([one(o, i) for i in k])
def methodcaller(n, *a, **k):
    return lambda o: getattr(o, n)(*a, **k)
def add(a, b): return a + b
def sub(a, b): return a - b
def mul(a, b): return a * b
def truediv(a, b): return a / b
def floordiv(a, b): return a // b
def mod(a, b): return a % b
def pow(a, b): return a ** b
def matmul(a, b): return a @ b
def neg(a): return -a
def pos(a): return +a
def abs(a): return a if a >= 0 else -a
def lt(a, b): return a < b
def le(a, b): return a <= b
def eq(a, b): return a == b
def ne(a, b): return a != b
def gt(a, b): return a > b
def ge(a, b): return a >= b
def and_(a, b): return a & b
def or_(a, b): return a | b
def xor(a, b): return a ^ b
def not_(a): return not a
def truth(a): return bool(a)
def is_(a, b): return a is b
def is_not(a, b): return a is not b
def contains(a, b): return b in a
def concat(a, b): return a + b
def getitem(a, i): return a[i]
def countOf(a, b): return sum([1 for x in a if x == b])
`,
  heapq: String.raw`
def _sink(h):
    i, x, n = 0, h[0], len(h)
    while 2 * i + 1 < n:
        c = 2 * i + 1
        if c + 1 < n and not h[c] < h[c + 1]:
            c += 1
        h[i], i = h[c], c
    h[i] = x
    while i > 0 and x < h[(i - 1) // 2]:
        h[i], i = h[(i - 1) // 2], (i - 1) // 2
    h[i] = x
def heappushpop(h, x):
    if h and h[0] < x:
        x, h[0] = h[0], x
        _sink(h)
    return x
def heapreplace(h, x):
    y = h[0]
    h[0] = x
    _sink(h)
    return y
def merge(*its, key=None, reverse=False):
    a = []
    for i in its:
        a.extend(i)
    yield from sorted(a, key=key, reverse=reverse)
`,
  string: String.raw`
hexdigits, octdigits, whitespace = '0123456789abcdefABCDEF', '01234567', ' \t\n\r\x0b\x0c'
printable = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!"#$%&\'()*+,-./:;<=>?@[\\]^_` + '`' + String.raw`{|}~ \t\n\r\x0b\x0c'
def capwords(s, sep=None):
    return (sep or ' ').join([w.capitalize() for w in s.split(sep)])
class Template:
    def __init__(self, t):
        self.template = t
    def _do(self, k, safe):
        import re
        def put(m):
            n = m.group(1) or m.group(2)
            if m.group(0) == '$$':
                return '$'
            if n not in k:
                if safe:
                    return m.group(0)
                raise KeyError(n)
            return str(k[n])
        return re.sub(r'\$\$|\$([a-zA-Z_]\w*)|\$\{([a-zA-Z_]\w*)\}', put, self.template)
    def substitute(self, d=None, **k):
        return self._do({**(d or {}), **k}, False)
    def safe_substitute(self, d=None, **k):
        return self._do({**(d or {}), **k}, True)
`,
  collections: String.raw`
def namedtuple(typename, field_names, *, defaults=None, rename=False):
    names = tuple(field_names.replace(',', ' ').split() if isinstance(field_names, str) else field_names)
    extra = dict(zip(names[len(names) - len(defaults or ()):], defaults or ()))
    class T:
        _fields = names
        def __init__(self, *a, **k):
            if len(a) > len(names):
                raise TypeError(f'{typename}.__new__() takes {len(names) + 1} positional arguments but {len(a) + 1} were given')
            v = {**extra, **dict(zip(names, a)), **k}
            gone = [n for n in names if n not in v]
            if gone:
                raise TypeError(f"{typename}.__new__() missing {len(gone)} required positional argument{'s' if len(gone) > 1 else ''}: " + ' and '.join([repr(g) for g in gone]))
            for n in v:
                if n not in names:
                    raise TypeError(f"{typename}.__new__() got an unexpected keyword argument {n!r}")
            self.__dict__.update({n: v[n] for n in names})
        def __setattr__(self, n, v):
            raise AttributeError("can't set attribute")
        def _t(self):
            return tuple([getattr(self, n) for n in names])
        def __iter__(self):
            return iter(self._t())
        def __getitem__(self, i):
            return self._t()[i]
        def __len__(self):
            return len(names)
        def __eq__(self, o):
            return self._t() == (o._t() if hasattr(o, '_t') else o)
        def __lt__(self, o):
            return self._t() < (o._t() if hasattr(o, '_t') else o)
        def __hash__(self):
            return hash(self._t())
        def __contains__(self, x):
            return x in self._t()
        def __repr__(self):
            return typename + '(' + ', '.join([f'{n}={getattr(self, n)!r}' for n in names]) + ')'
        def _asdict(self):
            return {n: getattr(self, n) for n in names}
        def _replace(self, **k):
            return T(**{**self._asdict(), **k})
        @classmethod
        def _make(cls, it):
            return T(*it)
    T.__name__ = typename
    return T
class ChainMap:
    def __init__(self, *maps):
        self.maps = list(maps) or [{}]
    def __getitem__(self, k):
        for m in self.maps:
            if k in m:
                return m[k]
        raise KeyError(k)
    def __setitem__(self, k, v):
        self.maps[0][k] = v
    def get(self, k, default=None):
        return self[k] if k in self else default
    def __contains__(self, k):
        return any([k in m for m in self.maps])
    def __iter__(self):
        d = {}
        for m in reversed(self.maps):
            d.update(m)
        return iter(d)
    def __len__(self):
        return len(list(iter(self)))
    def keys(self):
        return list(iter(self))
    def items(self):
        return [(k, self[k]) for k in self]
`,
  statistics: String.raw`
import math
class StatisticsError(ValueError):
    pass
def fmean(data, weights=None):
    d = list(data)
    if not d:
        raise StatisticsError('fmean requires at least one data point')
    if weights is None:
        return math.fsum(d) / len(d)
    w = list(weights)
    return math.fsum([a * b for a, b in zip(d, w)]) / math.fsum(w)
def geometric_mean(data):
    return math.exp(fmean([math.log(x) for x in data]))
def harmonic_mean(data):
    d = list(data)
    return len(d) / sum([1 / x for x in d])
def median_low(data):
    d = sorted(data)
    return d[(len(d) - 1) // 2]
def median_high(data):
    d = sorted(data)
    return d[len(d) // 2]
def multimode(data):
    c = {}
    for x in data:
        c[x] = c.get(x, 0) + 1
    m = max(c.values(), default=0)
    return [k for k in c if c[k] == m]
def quantiles(data, *, n=4, method='exclusive'):
    d = sorted(data)
    k = len(d)
    out = []
    for i in range(1, n):
        if method == 'inclusive':
            j, r = divmod(i * (k - 1), n)
            out.append((d[j] * (n - r) + d[j + 1] * r) / n)
        else:
            j = min(max(i * (k + 1) // n, 1), k - 1)
            r = i * (k + 1) - j * n
            out.append((d[j - 1] * (n - r) + d[j] * r) / n)
    return out
def covariance(x, y):
    a, b = fmean(x), fmean(y)
    return math.fsum([(p - a) * (q - b) for p, q in zip(x, y)]) / (len(x) - 1)
def correlation(x, y):
    a, b = fmean(x), fmean(y)
    s = math.fsum([(p - a) * (q - b) for p, q in zip(x, y)])
    return s / math.sqrt(math.fsum([(p - a) ** 2 for p in x]) * math.fsum([(q - b) ** 2 for q in y]))
class LinearRegression:
    def __init__(self, slope, intercept):
        self.slope, self.intercept = slope, intercept
    def __iter__(self):
        return iter((self.slope, self.intercept))
    def __getitem__(self, i):
        return (self.slope, self.intercept)[i]
    def __repr__(self):
        return f'LinearRegression(slope={self.slope!r}, intercept={self.intercept!r})'
def linear_regression(x, y):
    a, b = fmean(x), fmean(y)
    s = math.fsum([(p - a) * (q - b) for p, q in zip(x, y)]) / math.fsum([(p - a) ** 2 for p in x])
    return LinearRegression(s, b - s * a)
class NormalDist:
    def __init__(self, mu=0.0, sigma=1.0):
        if sigma < 0:
            raise StatisticsError('sigma must be non-negative')
        self.mean, self.stdev = float(mu), float(sigma)
    @classmethod
    def from_samples(cls, data):
        d = list(data)
        m = fmean(d)
        return cls(m, math.sqrt(math.fsum([(x - m) ** 2 for x in d]) / (len(d) - 1)))
    @property
    def variance(self):
        return self.stdev ** 2
    def pdf(self, x):
        z = (x - self.mean) / self.stdev
        return math.exp(-z * z / 2) / (self.stdev * math.sqrt(2 * math.pi))
    def cdf(self, x):
        return 0.5 * (1 + math.erf((x - self.mean) / (self.stdev * math.sqrt(2))))
    def inv_cdf(self, p):
        if p <= 0 or p >= 1:
            raise StatisticsError('p must be in the range 0.0 < p < 1.0')
        lo, hi = -40.0, 40.0
        for _ in range(200):
            m = (lo + hi) / 2
            if 0.5 * (1 + math.erf(m / math.sqrt(2))) < p:
                lo = m
            else:
                hi = m
        return self.mean + self.stdev * (lo + hi) / 2
    def zscore(self, x):
        return (x - self.mean) / self.stdev
    def __add__(self, o):
        return NormalDist(self.mean + o.mean, math.hypot(self.stdev, o.stdev)) if isinstance(o, NormalDist) else NormalDist(self.mean + o, self.stdev)
    def __mul__(self, k):
        return NormalDist(self.mean * k, self.stdev * abs(k))
    def __repr__(self):
        return f'NormalDist(mu={self.mean!r}, sigma={self.stdev!r})'
`,
  numpy: String.raw`
import numpy as np
def arcsinh(x): return np.log(np.asarray(x) + np.sqrt(np.asarray(x) ** 2 + 1))
def copy(a): return np.array(a)
def fliplr(m): return np.asarray(m)[:, ::-1]
def flatnonzero(a): return np.nonzero(np.asarray(a).ravel())[0]
def floor_divide(a, b): return np.asarray(a) // b
def fmax(a, b): return np.where(np.isnan(a), b, np.where(np.isnan(b), a, np.maximum(a, b)))
def fmin(a, b): return np.where(np.isnan(a), b, np.where(np.isnan(b), a, np.minimum(a, b)))
def logical_xor(a, b): return np.asarray(a).astype(bool) != np.asarray(b).astype(bool)
def heaviside(x, h): return np.where(np.asarray(x) > 0, 1.0, np.where(np.asarray(x) < 0, 0.0, h))
def logaddexp(a, b): return np.maximum(a, b) + np.log1p(np.exp(-np.abs(np.asarray(a) - b)))
def nanargmax(a): return np.argmax(np.where(np.isnan(a), -np.inf, a))
def nanargmin(a): return np.argmin(np.where(np.isnan(a), np.inf, a))
def nanpercentile(a, q):
    a = np.asarray(a).ravel()
    return np.percentile(a[~np.isnan(a)], q)
def nanquantile(a, q):
    a = np.asarray(a).ravel()
    return np.quantile(a[~np.isnan(a)], q)
def nanvar(a): return np.nanstd(a) ** 2
def tri(n, m=None, k=0): return np.tril(np.ones((n, m or n)), k)
def vander(x, N=None, increasing=False):
    x = np.asarray(x)
    N = N or len(x)
    return np.stack([x ** (i if increasing else N - 1 - i) for i in range(N)], axis=1)
def diagonal(a, offset=0): return np.diag(a, offset)
def diagflat(v, k=0): return np.diag(np.asarray(v).ravel(), k)
def ediff1d(a): return np.diff(np.asarray(a).ravel())
def setxor1d(a, b):
    a, b = np.unique(a), np.unique(b)
    return np.sort(np.concatenate([a[~np.isin(a, b)], b[~np.isin(b, a)]]))
def indices(shape):
    r, c = shape
    return np.stack([np.repeat(np.arange(r), c).reshape(r, c), np.tile(np.arange(c), r).reshape(r, c)])
def tensordot(a, b, axes=2):
    a, b = np.asarray(a), np.asarray(b)
    if isinstance(axes, int):
        x, y = list(range(a.ndim - axes, a.ndim)), list(range(axes))
    else:
        x, y = [[q] if isinstance(q, int) else list(q) for q in axes]
        x, y = [q % a.ndim for q in x], [q % b.ndim for q in y]
    p, q = [i for i in range(a.ndim) if i not in x], [i for i in range(b.ndim) if i not in y]
    n = 1
    for i in x:
        n *= a.shape[i]
    r = a.transpose(p + x).reshape(-1, n) @ b.transpose(y + q).reshape(n, -1)
    s = [a.shape[i] for i in p] + [b.shape[i] for i in q]
    return r.reshape(s) if s else r[0, 0]
def correlate(a, v, mode='valid'): return np.convolve(a, np.asarray(v)[::-1], mode)
def histogram2d(x, y, bins=10):
    ex = np.linspace(np.min(x), np.max(x), bins + 1)
    ey = np.linspace(np.min(y), np.max(y), bins + 1)
    i = np.clip(np.searchsorted(ex, x, side='right') - 1, 0, bins - 1)
    j = np.clip(np.searchsorted(ey, y, side='right') - 1, 0, bins - 1)
    return np.bincount(i * bins + j, minlength=bins * bins).reshape(bins, bins).astype(float), ex, ey
`,
};
/** Modules that exist only here. */
export const NEW = ['bisect', 'operator'];
export const isName = (k: string, v: V, mod: (v: V) => boolean) => k[0] !== '_' && !mod(v);
