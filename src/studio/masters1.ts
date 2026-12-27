/** Master tests, worlds 3 to 10: three whole programs per world, written from an empty page. */
import { type Master, t } from './masters';

export const MASTERS1: Master[] = [
  { w: 'code', name: 'Python master', e: '🐍', parts: [
    t('shop', 'The little shop', 2, 'Write a class `Shop`. `add(name, n, price)` puts in goods; adding again raises the number and sets the **new price**. `sell(name, n)` returns the money and lowers the number. Not enough or unknown? `raise ValueError`. `worth()` is the value of everything left.', `class Shop:
    def __init__(self):
        self.goods = {}
    def add(self, name, n, price):
        have = self.goods.get(name, (0, 0))[0]
        self.goods[name] = (have + n, price)
    def sell(self, name, n):
        have, price = self.goods.get(name, (0, 0))
        if n > have or n <= 0:
            raise ValueError("not enough " + name)
        self.goods[name] = (have - n, price)
        return n * price
    def worth(self):
        return sum(n * p for n, p in self.goods.values())`, [['selling gives the right money', 's = Shop()\ns.add("tea", 10, 3)\nassert s.sell("tea", 4) == 12\nassert s.worth() == 18, s.worth()'], ['adding again: new price for all', 's = Shop()\ns.add("tea", 2, 3)\ns.add("tea", 1, 5)\nassert s.worth() == 15, s.worth()'], ['never more than there is', 's = Shop()\ns.add("tea", 1, 3)\nfor name, n in [("tea", 2), ("gold", 1)]:\n    try:\n        s.sell(name, n)\n    except ValueError:\n        continue\n    assert False, "no ValueError for " + name\nassert s.worth() == 3, "a failed sale must not change anything"'], ['two shops don’t share goods', 'a, b = Shop(), Shop()\na.add("tea", 1, 3)\nassert b.worth() == 0, "both shops share one shelf"']], ['A dictionary inside the object: name → (number, price).', 'Create the dictionary in `__init__`, not above it, or all shops share it.', 'In `sell`, check first, change afterwards.'], ['code/classes-and-objects', 'code/errors-are-friends']),
    t('logbook', 'The broken logbook', 3, 'Text with lines like `ada,12`. `report(text)` returns a dictionary: name → **average**, rounded to 2 places. Skip empty and **broken lines** (no comma, or no number). Spaces and capitals in names don’t matter. Best average first, equal ones by name.', `def report(text):
    seen = {}
    for line in text.splitlines():
        parts = line.split(",")
        if len(parts) != 2:
            continue
        name = parts[0].strip().lower()
        try:
            value = float(parts[1])
        except ValueError:
            continue
        seen.setdefault(name, []).append(value)
    mean = {k: round(sum(v) / len(v), 2) for k, v in seen.items()}
    return dict(sorted(mean.items(), key=lambda p: (-p[1], p[0])))`, [['simple averages', 'r = report("ada,1\\nada,2\\nbo,5")\nassert r == {"ada": 1.5, "bo": 5}, r'], ['broken lines are skipped', 'r = report("ada,1\\n\\nhello\\nbo,x\\nada,3,4\\ncy, 2.5 ")\nassert r == {"ada": 1.0, "cy": 2.5}, r'], ['Ada and ada are one person', 'r = report(" Ada,1\\nada ,3")\nassert r == {"ada": 2.0}, r'], ['the order', 'r = list(report("bo,1\\nada,1\\ncy,9"))\nassert r == ["cy", "ada", "bo"], r'], ['nothing in, nothing out', 'assert report("") == {}']], ['One dictionary with a **list** of numbers per name.', '`try: float(…)` and `except ValueError: continue`', 'Sort by `(-average, name)`, then make a `dict` again.'], ['code/errors-are-friends', 'code/files-json-and-the-web']),
    t('lru', 'The forgetful memory', 4, 'A famous interview question. `Cache(size)` keeps at most `size` things. `get(k)` returns the value, or `None`. `put(k, v)` stores it. When it’s full, the thing that was **used longest ago** is thrown out. Both `get` and `put` count as use.', `class Cache:
    def __init__(self, size):
        self.size, self.d = size, {}
    def get(self, k):
        if k not in self.d:
            return None
        v = self.d.pop(k)
        self.d[k] = v
        return v
    def put(self, k, v):
        self.d.pop(k, None)
        self.d[k] = v
        if len(self.d) > self.size:
            self.d.pop(next(iter(self.d)))`, [['stores and finds', 'c = Cache(2)\nc.put("a", 1)\nassert c.get("a") == 1 and c.get("z") is None'], ['the oldest one goes', 'c = Cache(2)\nfor i, k in enumerate("abc"):\n    c.put(k, i)\nassert c.get("a") is None and c.get("b") == 1 and c.get("c") == 2'], ['reading counts as use', 'c = Cache(2)\nc.put("a", 1)\nc.put("b", 2)\nc.get("a")\nc.put("c", 3)\nassert c.get("a") == 1, "a was just used, so b had to go"\nassert c.get("b") is None'], ['writing again counts as use', 'c = Cache(2)\nc.put("a", 1)\nc.put("b", 2)\nc.put("a", 9)\nc.put("c", 3)\nassert c.get("a") == 9 and c.get("b") is None'], ['fast with 3,000 things', 'c = Cache(1500)\nfor i in range(3000):\n    c.put(i, i)\nassert c.get(1499) is None and c.get(1500) == 1500']], ['A dictionary remembers the order in which keys were added.', 'Used? Take it out and put it in again: now it’s the newest.', '`next(iter(d))` is the oldest key.'], ['code/think-like-an-algorithm']),
  ] },
  { w: 'linalg', name: 'Vector master', e: '📐', parts: [
    t('gauss', 'Solve it by hand', 4, '`solve(A, b)` finds x with A · x = b by **elimination**, without `np.linalg`. In each column, first swap the row with the **biggest** number (without sign) to the top. If that number is (almost) 0, `raise ValueError`. A and b must stay unchanged.', `import numpy as np

def solve(A, b):
    A = np.array(A, dtype=float)
    b = np.array(b, dtype=float)
    n = len(b)
    for c in range(n):
        p = c + int(np.argmax(np.abs(A[c:, c])))
        if abs(A[p, c]) < 1e-12:
            raise ValueError("no single solution")
        A[[c, p]], b[[c, p]] = A[[p, c]], b[[p, c]]
        for r in range(c + 1, n):
            f = A[r, c] / A[c, c]
            A[r] -= f * A[c]
            b[r] -= f * b[c]
    x = np.zeros(n)
    for r in range(n - 1, -1, -1):
        x[r] = (b[r] - A[r] @ x) / A[r, r]
    return x`, [['two by two', 'x = solve([[2, 1], [1, 3]], [3, 5])\nassert near(x, [0.8, 1.4]), x'], ['a 0 at the top left', 'x = solve([[0, 1], [1, 0]], [2, 3])\nassert near(x, [3, 2]), x'], ['a random 8 × 8', 'r = np.random.default_rng(0)\nA, x = r.normal(size=(8, 8)), r.normal(size=8)\nassert near(solve(A, A @ x), x, 1e-8)'], ['no single solution', 'try:\n    solve([[1, 2], [2, 4]], [1, 2])\nexcept ValueError:\n    pass\nelse:\n    assert False, "the rows are copies: raise ValueError"'], ['your input stays as it was', 'A, b = np.array([[0., 1], [1, 0]]), np.array([2., 3])\nsolve(A, b)\nassert near(A, [[0, 1], [1, 0]]) and near(b, [2, 3]), "you changed A or b"']], ['Work on copies: `np.array(A, dtype=float)`', 'Swap two rows: `A[[c, p]] = A[[p, c]]`. The same for b!', 'At the end, go from the last row up: subtract what you know, divide.'], ['linalg/systems-and-inverses'], [[/^(?![\s\S]*linalg)/, 'Without np.linalg, please: this is about how it works inside.']]),
    t('power', 'The strongest direction', 4, '`top(A, k)` returns the k **biggest eigenvalues** of a symmetric matrix and their vectors (as columns). Method: multiply a random vector by A again and again, always back to length 1. Then remove what you found: A − λ · v · vᵀ. No `np.linalg.eig…`', `import numpy as np

def top(A, k=1, steps=500):
    A = np.array(A, dtype=float)
    rng = np.random.default_rng(0)
    values, vectors = [], []
    for _ in range(k):
        v = rng.normal(size=len(A))
        for _ in range(steps):
            v = A @ v
            v = v / np.linalg.norm(v)
        lam = float(v @ A @ v)
        values.append(lam)
        vectors.append(v)
        A = A - lam * np.outer(v, v)
    return np.array(values), np.array(vectors).T`, [['the biggest one', 'v, _ = top([[2, 0], [0, 5]], 1)\nassert near(v, [5], 1e-6), v'], ['A · v = λ · v', 'A = np.array([[4., 1], [1, 3]])\nl, V = top(A, 2)\nassert near(A @ V, V * l, 1e-5), "that is not an eigenvector"'], ['three of a 6 × 6', 'r = np.random.default_rng(1)\nM = r.normal(size=(6, 6))\nM = M @ M.T\nl, V = top(M, 3)\nassert near(l, np.sort(np.linalg.eigvalsh(M))[::-1][:3], 1e-3), l'], ['length 1 and right angles', 'l, V = top([[5, 1, 0], [1, 3, 1], [0, 1, 1]], 2)\nassert near(V.T @ V, np.eye(2), 1e-4), V.T @ V']], ['One round: `v = A @ v`, then divide by its length.', 'The eigenvalue belonging to v: `v @ A @ v`', '`A - lam * np.outer(v, v)` makes the next one the strongest.'], ['linalg/eigenvectors'], [[/^(?![\s\S]*\beig)/, 'Without the ready-made eig functions, please.']]),
    t('squash', 'The picture squeezer', 3, '`squash(A, k)` returns the best copy of A made from only **k directions** (use the SVD), and the share of A’s energy it keeps: the kept singular values squared ÷ all squared. `needed(A, share)` returns the **smallest** k that keeps at least that share.', `import numpy as np

def squash(A, k):
    U, s, Vt = np.linalg.svd(np.array(A, dtype=float), full_matrices=False)
    B = U[:, :k] * s[:k] @ Vt[:k]
    return B, float((s[:k] ** 2).sum() / (s ** 2).sum())

def needed(A, share):
    s = np.linalg.svd(np.array(A, dtype=float), compute_uv=False)
    kept = np.cumsum(s ** 2) / (s ** 2).sum()
    return int(np.argmax(kept >= share - 1e-12)) + 1`, [['one direction is enough here', 'A = np.outer([1, 2, 3], [1, 0, 2])\nB, e = squash(A, 1)\nassert near(B, A) and near(e, 1), e'], ['the error is what’s missing', 'r = np.random.default_rng(0)\nA = r.normal(size=(6, 5))\nB, e = squash(A, 2)\nassert near(((A - B) ** 2).sum() / (A ** 2).sum(), 1 - e), e'], ['only k directions', 'A = np.random.default_rng(2).normal(size=(5, 5))\nassert np.linalg.matrix_rank(squash(A, 3)[0]) == 3'], ['how many are needed', 'A = np.diag([3., 2., 1.])\nr = [needed(A, x) for x in (0.6, 0.9, 1.0)]\nassert r == [1, 2, 3], r']], ['`np.linalg.svd(A, full_matrices=False)` gives U, s, Vt.', 'k columns of U, times k values, times k rows of Vt.', '`np.cumsum(s ** 2)` grows; take the first place that reaches the share.'], ['linalg/svd']),
  ] },
  { w: 'calc', name: 'Slope master', e: '⛰️', parts: [
    t('newton', 'Newton’s jump', 3, '`root(f, df, x)` finds where f is 0: jump to `x - f(x) / df(x)` until |f(x)| < 1e-10. Slope 0, or not there after 100 jumps? `raise ValueError`. Then `sqrt(a)`, using **your** root and no `**` 0.5: for which x is x² − a = 0?', `def root(f, df, x):
    for _ in range(100):
        y = f(x)
        if abs(y) < 1e-10:
            return x
        slope = df(x)
        if slope == 0:
            break
        x = x - y / slope
    raise ValueError("no root found")

def sqrt(a):
    if a == 0:
        return 0.0
    return root(lambda x: x * x / a - 1, lambda x: 2 * x / a, max(a, 1.0))`, [['x² = 2', 'r = root(lambda x: x * x - 2, lambda x: 2 * x, 1.0)\nassert near(r, 2 ** 0.5, 1e-9), r'], ['a cubic', 'r = root(lambda x: x ** 3 - x - 2, lambda x: 3 * x * x - 1, 1.5)\nassert near(r ** 3 - r - 2, 0, 1e-9), r'], ['nothing to find', 'for f, d in [(lambda x: x * x + 1, lambda x: 2 * x), (lambda x: 5.0, lambda x: 0.0)]:\n    try:\n        root(f, d, 0.7)\n    except ValueError:\n        continue\n    assert False, "x*x + 1 is never 0: raise ValueError"'], ['your own square root', 'for a in [9, 2, 0.25, 1e6, 0]:\n    assert near(sqrt(a), a ** 0.5, 1e-4), (a, sqrt(a))']], ['A loop of at most 100 rounds; after it, `raise`.', 'Return as soon as `abs(f(x)) < 1e-10`.', 'For sqrt: f(x) = x² − a, slope 2x, start at max(a, 1).'], ['calc/how-steep-is-it'], [[/^(?![\s\S]*(0\.5|1 *\/ *2|import))/, 'No ready-made roots: use your own function.']]),
    t('dual', 'Slopes for free', 5, 'Write a class `Dual(v, d)`: a number that carries its **slope** along. Support `+`, `-`, `*`, `/` and `**` (whole powers), also mixed with plain numbers on **either side**. Then `slope(f, x)` runs f once and returns the exact derivative.', `class Dual:
    def __init__(self, v, d=0.0):
        self.v, self.d = v, d
    def __add__(self, o):
        o = lift(o)
        return Dual(self.v + o.v, self.d + o.d)
    def __mul__(self, o):
        o = lift(o)
        return Dual(self.v * o.v, self.d * o.v + self.v * o.d)
    def __truediv__(self, o):
        o = lift(o)
        return Dual(self.v / o.v, (self.d * o.v - self.v * o.d) / o.v ** 2)
    def __pow__(self, n):
        return Dual(self.v ** n, n * self.v ** (n - 1) * self.d)
    def __neg__(self):
        return self * -1
    def __sub__(self, o):
        return self + lift(o) * -1
    def __rsub__(self, o):
        return lift(o) - self
    def __rtruediv__(self, o):
        return lift(o) / self
    __radd__, __rmul__ = __add__, __mul__

def lift(x):
    return x if isinstance(x, Dual) else Dual(x)

def slope(f, x):
    return f(Dual(x, 1.0)).d`, [['x² at 3', 'assert near(slope(lambda x: x ** 2, 3), 6), slope(lambda x: x ** 2, 3)'], ['product rule', 'assert near(slope(lambda x: x * (x + 1), 2), 5), slope(lambda x: x * (x + 1), 2)'], ['numbers on the left', 'assert near(slope(lambda x: 3 + 2 * x, 5), 2)\nassert near(slope(lambda x: 10 - x, 5), -1), slope(lambda x: 10 - x, 5)\nassert near(slope(lambda x: 1 / x, 2), -0.25), slope(lambda x: 1 / x, 2)'], ['a wild one', 'f = lambda x: (x ** 3 - 2 * x) / (x * x + 1)\nh = 1e-6\nassert near(slope(f, 1.7), (f(1.7 + h) - f(1.7 - h)) / (2 * h), 1e-5), slope(f, 1.7)'], ['a loop works too', 'def f(x):\n    y = x\n    for _ in range(5):\n        y = y * x\n    return y\nassert near(slope(f, 1.1), 6 * 1.1 ** 5, 1e-6), slope(f, 1.1)']], ['Every operation returns a new `Dual`: first the value, then the rule for the slope.', '`3 + x` calls `x.__radd__(3)`. A helper that turns plain numbers into `Dual(x, 0)` saves work.', 'Division: (u′ · v − u · v′) ÷ v²'], ['calc/more-slope-rules']),
    t('decay', 'Fit the cooling tea', 4, 'Tea cools like y = a · e^(−b · x). `fit(x, y)` finds a and b by **gradient descent** on the mean squared error, with slopes you worked out yourself. x and y are arrays, a is between 0 and 5, b between 0 and 2. Start where you like.', `import numpy as np

def fit(x, y, lr=0.05, steps=6000):
    a, b = 1.0, 0.5
    for _ in range(steps):
        e = np.exp(-b * x)
        miss = a * e - y
        da = 2 * (miss * e).mean()
        db = 2 * (miss * -a * x * e).mean()
        a, b = a - lr * da, b - lr * db
    return a, b`, [['finds a = 2, b = 0.5', 'x = np.linspace(0, 5, 40)\na, b = fit(x, 2 * np.exp(-0.5 * x))\nassert near([a, b], [2, 0.5], 0.02), (a, b)'], ['finds a = 4, b = 1.3', 'x = np.linspace(0, 5, 40)\na, b = fit(x, 4 * np.exp(-1.3 * x))\nassert near([a, b], [4, 1.3], 0.05), (a, b)'], ['noise doesn’t matter much', 'x = np.linspace(0, 5, 60)\ny = 3 * np.exp(-0.8 * x) + np.random.default_rng(0).normal(0, 0.05, 60)\na, b = fit(x, y)\nassert near([a, b], [3, 0.8], 0.15), (a, b)']], ['The miss: `a * np.exp(-b * x) - y`', 'Chain rule: ∂/∂a gives 2 · miss · e^(−bx). ∂/∂b gives 2 · miss · a · e^(−bx) · (−x).', 'Update both at the same time, a few thousand small steps.'], ['calc/gradient-descent', 'calc/the-chain-rule'], [[/^(?![\s\S]*(polyfit|scipy|sklearn))/, 'With your own gradient descent, please.']]),
  ] },
  { w: 'prob', name: 'Chance master', e: '🎲', parts: [
    t('ab', 'Was it luck?', 3, 'A website test. `ab(wins_a, n_a, wins_b, n_b)` returns the **difference** of the rates (b − a), the **z-value** and the two-sided **p-value**. Spread under “no difference”: √(p(1−p)(1/n_a + 1/n_b)), with p the rate of both together. `math.erf` helps.', `import math

def ab(wins_a, n_a, wins_b, n_b):
    diff = wins_b / n_b - wins_a / n_a
    p = (wins_a + wins_b) / (n_a + n_b)
    spread = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))
    z = diff / spread if spread else 0.0
    return diff, z, 1 - math.erf(abs(z) / math.sqrt(2))`, [['the difference', 'assert near(ab(10, 100, 15, 100)[0], 0.05), ab(10, 100, 15, 100)'], ['the z-value', 'assert near(ab(200, 1000, 250, 1000)[1], 2.677, 1e-2), ab(200, 1000, 250, 1000)'], ['the p-value', 'assert near(ab(200, 1000, 250, 1000)[2], 0.00743, 1e-3), ab(200, 1000, 250, 1000)'], ['the same both ways', 'assert near(ab(30, 90, 45, 95)[2], ab(45, 95, 30, 90)[2])'], ['no difference at all', 'assert near(ab(5, 50, 5, 50), [0, 0, 1]), ab(5, 50, 5, 50)'], ['nobody ever clicked', 'assert near(ab(0, 50, 0, 50), [0, 0, 1]), "with 0 wins the spread is 0: don’t divide"']], ['The pooled rate: all wins ÷ all visitors.', 'The share of a bell curve further out than |z|: 1 − erf(|z| ÷ √2)', 'What if the spread is 0? Then z is 0.'], ['prob/a-b-testing']),
    t('mix', 'Two hidden bells', 5, 'Heights of two kinds of plants, mixed. `em(x, steps)` finds both bell curves with the **EM algorithm** and returns `(means, stds, shares)`, sorted by mean. Guess who belongs to whom, then update means, spreads and shares by these weights. Repeat.', `import numpy as np

def em(x, steps=200):
    x = np.array(x, dtype=float)
    m = np.percentile(x, [10, 90])
    s = np.array([x.std(), x.std()])
    w = np.array([0.5, 0.5])
    for _ in range(steps):
        p = w / s * np.exp(-(x[:, None] - m) ** 2 / (2 * s ** 2))
        p = p / p.sum(axis=1, keepdims=True)
        n = p.sum(axis=0)
        m = (p * x[:, None]).sum(axis=0) / n
        s = np.sqrt((p * (x[:, None] - m) ** 2).sum(axis=0) / n)
        w = n / len(x)
    o = np.argsort(m)
    return m[o], s[o], w[o]`, [['two clear groups', 'r = np.random.default_rng(0)\nx = np.r_[r.normal(0, 1, 300), r.normal(10, 1, 300)]\nm, s, w = em(x)\nassert near(m, [0, 10], 0.3), m'], ['different spreads', 'r = np.random.default_rng(1)\nx = np.r_[r.normal(0, 1, 400), r.normal(8, 2, 400)]\nm, s, w = em(x)\nassert near(s, [1, 2], 0.3), s'], ['different sizes', 'r = np.random.default_rng(2)\nx = np.r_[r.normal(5, 1, 200), r.normal(12, 1, 600)]\nm, s, w = em(x)\nassert near(w, [0.25, 0.75], 0.05), w'], ['they overlap', 'r = np.random.default_rng(3)\nx = np.r_[r.normal(0, 1, 800), r.normal(4, 1, 800)]\nm, s, w = em(x)\nassert near(m, [0, 4], 0.35), m']], ['Start with two means far apart, such as two percentiles.', 'Weight: share ÷ spread · e^(−(x − mean)² ÷ 2 · spread²). Then let each row add up to 1.', 'New mean: weighted average. Never use the old mean for the new spread.'], ['forest/gaussian-mixtures-and-em']),
    t('shuffle', 'Shuffle the labels', 3, '`p_value(a, b, times, seed)`: mix all values, deal them again into two groups of the same sizes, and look at the **gap of the means** (without sign). The p-value is (gaps at least as big as the real one **+ 1**) ÷ (times + 1). Use `np.random.default_rng(seed)`.', `import numpy as np

def p_value(a, b, times=2000, seed=0):
    rng = np.random.default_rng(seed)
    a, b = np.array(a, dtype=float), np.array(b, dtype=float)
    real = abs(a.mean() - b.mean())
    x, n = np.concatenate([a, b]), len(a)
    hits = 0
    for _ in range(times):
        x = rng.permutation(x)
        hits += abs(x[:n].mean() - x[n:].mean()) >= real - 1e-12
    return (hits + 1) / (times + 1)`, [['a huge difference', 'p = p_value([1, 2, 3, 2, 1, 2, 3], [9, 8, 9, 10, 9, 8, 9])\nassert p < 0.01, p'], ['no difference', 'p = p_value([1, 2, 3, 4], [1, 2, 3, 4])\nassert p > 0.9, p'], ['something in between', 'p = p_value([5, 7, 6, 9, 8, 7], [6, 8, 9, 10, 9, 7], times=1500)\nassert 0.08 < p < 0.35, p'], ['never exactly 0', 'assert p_value([0] * 20, [9] * 20, times=99) == 0.01, p_value([0] * 20, [9] * 20, times=99)'], ['same seed, same answer', 'assert p_value([1, 5, 3], [4, 6, 8], 200, 7) == p_value([1, 5, 3], [4, 6, 8], 200, 7)']], ['One long array with all values, shuffled each round.', 'The first len(a) are the new a, the rest is b.', 'The +1 counts the real order itself, so p is never 0.'], ['prob/tests-without-a-bell']),
  ] },
  { w: 'data', name: 'Data master', e: '🧺', parts: [
    t('prep', 'The honest kitchen', 5, 'A class `Prep` for a table. `fit(df)` learns from training data, `transform(df)` returns a NumPy array. **Number columns**: missing → training median, then standardise with training mean and std (std 0: divide by 1). **Text columns**: one column per kind seen in training, alphabetical; unknown kinds: all 0.', `import numpy as np
import pandas as pd

class Prep:
    def fit(self, df):
        self.num, self.cat = {}, {}
        for c in df.columns:
            if pd.api.types.is_numeric_dtype(df[c]):
                mid = df[c].median()
                x = df[c].fillna(mid)
                self.num[c] = (mid, x.mean(), x.std(ddof=0) or 1.0)
            else:
                self.cat[c] = sorted(df[c].dropna().unique())
        return self
    def transform(self, df):
        out = []
        for c, (mid, m, s) in self.num.items():
            out.append(((df[c].fillna(mid) - m) / s).to_numpy())
        for c, kinds in self.cat.items():
            for k in kinds:
                out.append((df[c] == k).to_numpy().astype(float))
        return np.array(out, dtype=float).T`, [['numbers get mean 0 and spread 1', 'd = pd.DataFrame({"a": [1.0, 2, 3, 6]})\nX = Prep().fit(d).transform(d)\nassert near(X.mean(), 0) and near(X.std(), 1), X'], ['missing becomes the training median', 'd = pd.DataFrame({"a": [1.0, 2, 9, None]})\np = Prep().fit(d)\nassert near(p.transform(d)[3], p.transform(pd.DataFrame({"a": [2.0]}))[0])'], ['no peeking at the test data', 'p = Prep().fit(pd.DataFrame({"a": [0.0, 2]}))\nX = p.transform(pd.DataFrame({"a": [101.0, 101.0]}))\nassert near(X, [[100], [100]]), X'], ['text turns into switches', 'd = pd.DataFrame({"c": ["b", "a", "b"]})\nX = Prep().fit(d).transform(d)\nassert near(X, [[0, 1], [1, 0], [0, 1]]), X'], ['an unknown kind', 'p = Prep().fit(pd.DataFrame({"c": ["a", "b"]}))\nX = p.transform(pd.DataFrame({"c": ["zebra", "b"]}))\nassert near(X, [[0, 0], [0, 1]]), X'], ['a column that never changes', 'd = pd.DataFrame({"a": [5.0, 5, 5], "c": ["x", "y", "x"]})\nX = Prep().fit(d).transform(d)\nassert X.shape == (3, 3) and np.isfinite(X).all(), X']], ['`pd.api.types.is_numeric_dtype(df[c])` tells numbers from text.', 'Everything `transform` needs must be stored in `fit`.', 'Collect the columns in a list, then `np.array(list).T`.'], ['data/missing-values', 'data/data-leakage']),
    t('visits', 'Who will come back?', 4, 'A table with `user`, `day` (a number) and `price`. `features(df, today)` returns one row per user, sorted by name and with the user as **index**: `count`, `spent`, `last` (days since the last purchase) and `pace` (mean days **between** purchases, 0 if only one). Ignore everything after today!', `import pandas as pd

def features(df, today):
    df = df[df["day"] <= today].sort_values(["user", "day"])
    df["gap"] = df.groupby("user")["day"].diff()
    g = df.groupby("user")
    out = pd.DataFrame({"count": g["day"].count(), "spent": g["price"].sum()})
    out["last"] = today - g["day"].max()
    out["pace"] = g["gap"].mean().fillna(0)
    return out`, [['count and money', 'd = pd.DataFrame({"user": ["b", "a", "b"], "day": [1, 2, 5], "price": [3.0, 4, 5]})\nf = features(d, 9)\nassert list(f.index) == ["a", "b"] and list(f["count"]) == [1, 2] and near(f["spent"], [4, 8]), f'], ['days since the last one', 'd = pd.DataFrame({"user": ["a", "a"], "day": [7, 3], "price": [1.0, 1]})\nassert features(d, 10)["last"].iloc[0] == 3, features(d, 10)'], ['the pace', 'd = pd.DataFrame({"user": ["a", "a", "a", "b"], "day": [9, 1, 3, 4], "price": [1.0] * 4})\nassert near(features(d, 10)["pace"], [4, 0]), features(d, 10)'], ['the future is secret', 'd = pd.DataFrame({"user": ["a", "a", "z"], "day": [1, 20, 30], "price": [2.0, 100, 1]})\nf = features(d, 10)\nassert len(f) == 1 and near(f["spent"], [2]), "you used purchases from after today"']], ['First throw out the rows with day > today.', 'Sort, then `groupby("user")["day"].diff()` gives the gaps.', '`fillna(0)` for users with only one purchase.'], ['data/feature-engineering']),
    t('oof', 'Encode without cheating', 5, 'Replace each city by the **average y** of that city, but never let a row see its own y! `encode(c, y, k)`: row i belongs to fold **i % k**. Use only the **other folds**, pulled towards their overall mean g: (sum + 10 · g) ÷ (count + 10). Return an array.', `import numpy as np

def encode(c, y, k=5):
    c, y = np.array(c), np.array(y, dtype=float)
    fold = np.arange(len(y)) % k
    out = np.zeros(len(y))
    for f in range(k):
        rest = fold != f
        g = y[rest].mean()
        for i in np.where(fold == f)[0]:
            same = rest & (c == c[i])
            out[i] = (y[same].sum() + 10 * g) / (same.sum() + 10)
    return out`, [['by hand', 'e = encode(["a", "a", "b", "a"], [1, 0, 1, 1], 2)\nassert near(e[0], (1 + 5) / 12), e'], ['nobody sees their own y', 'c, y = ["a"] * 6, [0, 0, 1, 0, 1, 1]\nz = [1] + y[1:]\nassert near(encode(c, y, 3)[0], encode(c, z, 3)[0]), "row 0 changed when its own y changed"'], ['a city seen only once', 'e = encode(["x", "b", "b", "b"], [1, 0, 0, 1], 2)\nassert near(e[0], 0.5), e'], ['useless codes stay useless', 'r = np.random.default_rng(0)\nc, y = np.arange(200), r.integers(0, 2, 200)\nassert abs(np.corrcoef(encode(c, y), y)[0, 1]) < 0.3, "that is a leak"']], ['`fold = np.arange(n) % k`, and for each fold the others: `fold != f`.', 'g is also computed from the other folds only.', 'Unknown city: sum 0, count 0, so only g remains.'], ['data/data-leakage', 'data/too-many-categories']),
  ] },
  { w: 'classic', name: 'Model master', e: '🏛️', parts: [
    t('ridge', 'The calm line', 3, 'A class `Ridge(alpha)` like the one in scikit-learn. `fit(X, y)` solves (XᵀX + α · I) w = Xᵀy and returns `self`; `predict(X)` answers. The **intercept must not be punished**: subtract the means of X and y first. Store `coef_` and `intercept_`.', `import numpy as np

class Ridge:
    def __init__(self, alpha=1.0):
        self.alpha = alpha
    def fit(self, X, y):
        X, y = np.array(X, dtype=float), np.array(y, dtype=float)
        mx, my = X.mean(axis=0), y.mean()
        A, b = X - mx, y - my
        n = X.shape[1]
        self.coef_ = np.linalg.solve(A.T @ A + self.alpha * np.eye(n), A.T @ b)
        self.intercept_ = my - mx @ self.coef_
        return self
    def predict(self, X):
        return np.array(X) @ self.coef_ + self.intercept_`, [['a perfect line', 'm = Ridge(1e-9).fit([[0], [1], [2]], [5, 7, 9])\nassert near(m.coef_, [2], 1e-5) and near(m.intercept_, 5, 1e-5), (m.coef_, m.intercept_)'], ['strong α: weights near 0, mean stays', 'm = Ridge(1e9).fit([[0], [1], [2]], [50, 70, 90])\nassert near(m.predict([[0], [9]]), [70, 70], 0.01), m.predict([[0], [9]])'], ['like the real one', 'from sklearn.linear_model import Ridge as Real\nr = np.random.default_rng(0)\nX = r.normal(size=(40, 3))\ny = X @ [1, -2, 0.5] + 4 + r.normal(size=40)\na, b = Ridge(3.0).fit(X, y), Real(alpha=3.0).fit(X, y)\nassert near(a.coef_, b.coef_, 1e-5) and near(a.intercept_, b.intercept_, 1e-5), a.coef_'], ['twin columns don’t break it', 'm = Ridge(1.0).fit([[1, 1], [2, 2], [3, 3]], [1, 2, 3])\nassert near(m.coef_[0], m.coef_[1]), m.coef_']], ['Centre first: X − mean, y − mean.', '`np.linalg.solve(A.T @ A + alpha * np.eye(n), A.T @ b)`', 'Intercept: mean of y minus means of X times the weights.'], ['classic/ridge-keep-it-small']),
    t('soft', 'Three flowers, one model', 4, 'Softmax regression from scratch. `fit(X, y, steps, lr)` returns `(W, b)` for as many classes as y has (0, 1, 2 …). `predict(X, W, b)` returns the class numbers. It has to reach **95 %** on the iris flowers (already standardised). No sklearn models!', `import numpy as np

def probs(X, W, b):
    z = X @ W + b
    e = np.exp(z - z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

def fit(X, y, steps=500, lr=0.5):
    X, y = np.array(X, dtype=float), np.array(y)
    n, k = len(y), y.max() + 1
    W, b, Y = np.zeros((X.shape[1], k)), np.zeros(k), np.eye(k)[y]
    for _ in range(steps):
        miss = (probs(X, W, b) - Y) / n
        W = W - lr * X.T @ miss
        b = b - lr * miss.sum(axis=0)
    return W, b

def predict(X, W, b):
    return (np.array(X) @ W + b).argmax(axis=1)`, [['two simple groups', 'X, y = [[-2.0], [-1], [1], [2]], [0, 0, 1, 1]\nassert list(predict(X, *fit(X, y))) == y'], ['it needs the bias', 'X, y = [[5.0], [6], [7], [8]], [0, 0, 1, 1]\nassert list(predict(X, *fit(X, y, 6000, 0.1))) == y, "all inputs are positive: do you use b?"'], ['95 % on the flowers', 'from sklearn.datasets import load_iris\nX, y = load_iris(return_X_y=True)\nX = (X - X.mean(axis=0)) / X.std(axis=0)\nW, b = fit(X, y)\na = (predict(X, W, b) == y).mean()\nassert a >= 0.95, a'], ['huge inputs don’t explode', 'X = np.array([[1000.0], [-1000.0]])\nW, b = fit(X, [1, 0], 5, 0.5)\nassert np.isfinite(W).all(), W']], ['Row by row: `e ** (z − biggest z)`, divided by the sum.', 'The slope is lovely: Xᵀ · (probabilities − truth) ÷ n', '`np.eye(k)[y]` turns labels into 0/1 rows.'], ['classic/more-than-two-classes'], [[/^(?![\s\S]*(linear_model|LogisticRegression))/, 'Build it yourself, without the ready-made model.']]),
    t('judge', 'The fair judge', 4, '`cv(make, X, y, k, seed)` returns k accuracies. **Stratified**: shuffle each class (`default_rng(seed)`), deal its rows out in turn over the k folds. `make()` gives a **fresh** model with fit and predict. Then `better(a, b)`: True only if the mean gap a − b is more than 2 standard errors of the paired gaps.', `import numpy as np

def cv(make, X, y, k=5, seed=0):
    X, y = np.array(X), np.array(y)
    rng = np.random.default_rng(seed)
    fold = np.zeros(len(y), dtype=int)
    for c in np.unique(y):
        rows = rng.permutation(np.where(y == c)[0])
        fold[rows] = np.arange(len(rows)) % k
    out = []
    for f in range(k):
        m = make()
        m.fit(X[fold != f], y[fold != f])
        out.append(float((m.predict(X[fold == f]) == y[fold == f]).mean()))
    return out

def better(a, b):
    d = np.array(a) - np.array(b)
    return bool(d.mean() > 2 * d.std(ddof=1) / len(d) ** 0.5)`, [['each class is in each fold', 'class M:\n    def fit(self, X, y):\n        assert sorted(np.bincount(y)) == [8, 32], np.bincount(y)\n    def predict(self, X):\n        assert len(X) == 10, len(X)\n        return np.zeros(len(X))\ncv(M, np.zeros((50, 1)), [0] * 40 + [1] * 10, 5)'], ['nobody is tested on training rows', 'class M:\n    def fit(self, X, y):\n        self.s = set(X[:, 0])\n    def predict(self, X):\n        assert not self.s & set(X[:, 0]), "a test row was in the training data"\n        return np.zeros(len(X))\ncv(M, np.arange(30).reshape(-1, 1), [0, 1] * 15, 3)'], ['a fresh model every time', 'n = []\nclass M:\n    def __init__(self):\n        n.append(1)\n    def fit(self, X, y): pass\n    def predict(self, X): return np.zeros(len(X))\na = cv(M, np.zeros((20, 1)), [0, 1] * 10, 4)\nassert len(n) == 4 and near(a, [0.5] * 4), (len(n), a)'], ['clearly better', 'assert better([.9, .91, .92, .9, .91], [.8, .82, .8, .81, .8]) is True'], ['just luck', 'assert better([.9, .7, .8, .95, .6], [.8, .75, .82, .7, .79]) is False']], ['Give every row a fold number; per class: `np.arange(n) % k` for the shuffled rows.', 'Call `make()` inside the loop.', 'Standard error: `d.std(ddof=1) / sqrt(len(d))` for the gaps d = a − b.'], ['classic/cross-validation']),
  ] },
  { w: 'forest', name: 'Forest master', e: '🌳', parts: [
    t('tree', 'Grow a whole tree', 5, 'A class `Tree(depth)` with `fit(X, y)` (returns `self`) and `predict(X)`. In each node try every column and every cut **halfway between neighbouring values**, and take the split with the lowest weighted **Gini**. Stop at the depth, when a node is pure, or when nothing can be cut. A leaf answers with its most common class.', `import numpy as np

def gini(y):
    p = np.bincount(y) / len(y)
    return 1 - (p ** 2).sum()

class Tree:
    def __init__(self, depth=3):
        self.depth = depth
    def fit(self, X, y):
        self.root = self.grow(np.array(X, dtype=float), np.array(y), self.depth)
        return self
    def grow(self, X, y, depth):
        leaf = int(np.bincount(y).argmax())
        if depth == 0 or gini(y) == 0:
            return leaf
        best = None
        for j in range(X.shape[1]):
            v = np.unique(X[:, j])
            for cut in (v[1:] + v[:-1]) / 2:
                left = X[:, j] <= cut
                n = left.sum()
                g = (n * gini(y[left]) + (len(y) - n) * gini(y[~left])) / len(y)
                if best is None or g < best[0]:
                    best = (g, j, cut, left)
        if best is None:
            return leaf
        _, j, cut, left = best
        a = self.grow(X[left], y[left], depth - 1)
        b = self.grow(X[~left], y[~left], depth - 1)
        return j, cut, a, b
    def one(self, x):
        node = self.root
        while isinstance(node, tuple):
            j, cut, a, b = node
            node = a if x[j] <= cut else b
        return node
    def predict(self, X):
        return np.array([self.one(x) for x in np.array(X, dtype=float)])`, [['one cut is enough', 't = Tree(1).fit([[1], [2], [8], [9]], [0, 0, 1, 1])\nassert list(t.predict([[0], [4.9], [5.1], [99]])) == [0, 0, 1, 1], t.predict([[0], [4.9], [5.1], [99]])'], ['the right column', 't = Tree(1).fit([[5, 1], [1, 2], [4, 8], [2, 9]], [0, 0, 1, 1])\nassert list(t.predict([[9, 0], [0, 9]])) == [0, 1]'], ['a staircase needs depth 2', 'X, y = [[1], [2], [3], [4], [5], [6]], [0, 0, 1, 1, 0, 0]\nassert (Tree(2).fit(X, y).predict(X) == y).all()\nassert not (Tree(1).fit(X, y).predict(X) == y).all(), "depth 1 may only cut once"'], ['nothing to cut', 'assert list(Tree(3).fit([[1], [1], [1]], [2, 2, 0]).predict([[1]])) == [2]'], ['the flowers', 'from sklearn.datasets import load_iris\nX, y = load_iris(return_X_y=True)\nX, y = X[::2], y[::2]\na = (Tree(3).fit(X, y).predict(X) == y).mean()\nassert a > 0.95, a']], ['Recursion: a function that returns either a class or (column, cut, left part, right part).', 'Weighted Gini: (n_left · gini_left + n_right · gini_right) ÷ n', 'To predict, walk down from the root until you reach a plain number.'], ['forest/decision-trees'], [[/^(?![\s\S]*sklearn\.tree)/, 'Grow your own, without the ready-made tree.']]),
    t('boost', 'Learn from mistakes', 5, 'Gradient boosting for one input. `fit(x, y, rounds, lr)` starts with the mean of y. Each round, find the best **stump** (one cut, two means) for what’s **still missing**, and add lr times its answer. `predict(model, x)` returns the sum of all.', `import numpy as np

def stump(x, r):
    best = None
    v = np.unique(x)
    for cut in (v[1:] + v[:-1]) / 2:
        a, b = r[x <= cut], r[x > cut]
        err = ((a - a.mean()) ** 2).sum() + ((b - b.mean()) ** 2).sum()
        if best is None or err < best[0]:
            best = (err, cut, a.mean(), b.mean())
    return best[1:]

def fit(x, y, rounds=50, lr=0.3):
    x, y = np.array(x, dtype=float), np.array(y, dtype=float)
    stumps, now = [], np.full(len(y), y.mean())
    for _ in range(rounds):
        c, a, b = stump(x, y - now)
        stumps.append((c, lr * a, lr * b))
        now = now + np.where(x <= c, lr * a, lr * b)
    return y.mean(), stumps

def predict(model, x):
    start, stumps = model
    x = np.array(x, dtype=float)
    out = np.full(len(x), start)
    for c, a, b in stumps:
        out = out + np.where(x <= c, a, b)
    return out`, [['no rounds: just the mean', 'assert near(predict(fit([1, 2], [3, 5], 0), [7]), [4])'], ['one full step', 'm = fit([1, 2, 8, 9], [0, 0, 6, 6], 1, 1.0)\nassert near(predict(m, [1, 9]), [0, 6]), predict(m, [1, 9])'], ['a wave', 'x = np.linspace(0, 6, 40)\ny = np.sin(x)\ne = ((predict(fit(x, y, 80), x) - y) ** 2).mean()\nassert e < 0.005, e'], ['more rounds, smaller error', 'x = np.linspace(0, 6, 30)\ny = np.sin(x)\ne = [((predict(fit(x, y, n), x) - y) ** 2).mean() for n in (1, 5, 25)]\nassert e[0] > e[1] > e[2], e'], ['small steps are slower', 'x = np.linspace(0, 6, 30)\ny = np.sin(x)\ne = [((predict(fit(x, y, 5, l), x) - y) ** 2).mean() for l in (0.05, 0.5)]\nassert e[0] > e[1], e']], ['What’s missing: y minus the current answer. The next stump learns exactly that.', 'A stump: try all cuts between neighbours; each side answers with its mean.', 'Store for each round: cut, lr · left mean, lr · right mean.'], ['forest/boosting'], [[/^(?![\s\S]*sklearn)/, 'Without sklearn this time.']]),
    t('dbscan', 'Islands in the sea', 4, '`islands(X, eps, least)` is **DBSCAN**: a point with at least `least` points within distance eps (itself counts) is a **core**. Cores that reach each other form an island; near non-cores join it. Everything else is −1. Number the islands 0, 1, 2 … in the order in which their first core appears.', `import numpy as np

def islands(X, eps, least):
    X = np.array(X, dtype=float)
    far = np.sqrt(((X[:, None] - X[None]) ** 2).sum(axis=2))
    near_ = [np.where(row <= eps)[0] for row in far]
    core = [len(n) >= least for n in near_]
    label, k = [-1] * len(X), 0
    for i in range(len(X)):
        if not core[i] or label[i] != -1:
            continue
        label[i], todo = k, [i]
        while todo:
            for j in near_[todo.pop()]:
                if label[j] == -1:
                    label[j] = k
                    if core[j]:
                        todo.append(j)
        k += 1
    return label`, [['two islands', 'r = islands([[0], [1], [2], [10], [11], [12]], 1.1, 2)\nassert list(r) == [0, 0, 0, 1, 1, 1], r'], ['a lonely point', 'r = islands([[0], [1], [50]], 1.5, 2)\nassert list(r) == [0, 0, -1], r'], ['a chain is one island', 'assert set(islands([[i, 0] for i in range(12)], 1, 3)) == {0}'], ['the edge joins, but doesn’t lead on', 'r = islands([[0], [1], [2], [3], [4.5]], 1, 3)\nassert list(r) == [0, 0, 0, 0, -1], r'], ['two moons, no k needed', 'r = np.random.default_rng(0)\nt = np.linspace(0, np.pi, 40)\nX = np.r_[np.c_[np.cos(t), np.sin(t)], np.c_[1 - np.cos(t), 0.4 - np.sin(t)]]\nl = islands(X, 0.25, 3)\nassert set(l[:40]) == {0} and set(l[40:]) == {1}, l']], ['First the neighbours of every point, then who is a core.', 'Spread with a to-do list: only cores add their neighbours to it.', 'Give a label the moment you find a point, so nobody is visited twice.'], ['forest/dbscan'], [[/^(?![\s\S]*sklearn)/, 'Without sklearn this time.']]),
  ] },
  { w: 'neuron', name: 'Neuron master', e: '🧠', parts: [
    t('net', 'A network from nothing', 5, 'Only NumPy! A class `Net(sizes, seed)`, for example `Net([2, 16, 1])`: **any number of layers**, tanh in between, a plain last layer. `forward(X)` gives the outputs. `train(X, y, steps, lr)` does backpropagation on the mean squared error (mean over all numbers) and returns the list of losses.', `import numpy as np

class Net:
    def __init__(self, sizes, seed=0):
        rng = np.random.default_rng(seed)
        self.W = [rng.normal(size=(a, b)) / a ** 0.5 for a, b in zip(sizes, sizes[1:])]
        self.b = [np.zeros(b) for b in sizes[1:]]
    def layers(self, X):
        h = [np.array(X, dtype=float)]
        for i, (W, b) in enumerate(zip(self.W, self.b)):
            z = h[-1] @ W + b
            h.append(np.tanh(z) if i + 1 < len(self.W) else z)
        return h
    def forward(self, X):
        return self.layers(X)[-1]
    def train(self, X, y, steps=500, lr=0.1):
        y = np.array(y, dtype=float).reshape(len(y), -1)
        losses = []
        for _ in range(steps):
            h = self.layers(X)
            losses.append(float(((h[-1] - y) ** 2).mean()))
            g = 2 * (h[-1] - y) / y.size
            for i in range(len(self.W) - 1, -1, -1):
                dW, db = h[i].T @ g, g.sum(axis=0)
                g = (g @ self.W[i].T) * (1 - h[i] ** 2)
                self.W[i] -= lr * dW
                self.b[i] -= lr * db
        return losses`, [['the shapes', 'assert Net([3, 5, 4, 2]).forward(np.zeros((7, 3))).shape == (7, 2)'], ['one layer learns a line', 'X = np.linspace(-1, 1, 20).reshape(-1, 1)\nn = Net([1, 1])\nn.train(X, 3 * X[:, 0] + 1, 500, 0.3)\nassert near(n.forward([[2.0]]), 7, 0.05), n.forward([[2.0]])'], ['XOR', 'X, y = [[0, 0], [0, 1], [1, 0], [1, 1]], [0, 1, 1, 0]\nn = Net([2, 8, 1])\nl = n.train(X, y, 2500, 0.3)\nassert l[-1] < 0.02, l[-1]'], ['two hidden layers', 'x = np.linspace(-2, 2, 40).reshape(-1, 1)\nl = Net([1, 16, 16, 1]).train(x, np.sin(2 * x[:, 0]), 1500, 0.1)\nassert l[-1] < 0.03, l[-1]'], ['the loss list is honest', 'n = Net([1, 1])\nfirst = float(((n.forward([[1.0], [2.0]])[:, 0] - [1, 0]) ** 2).mean())\nassert near(n.train([[1.0], [2.0]], [1, 0], 3, 0.01)[0], first)']], ['Forward: remember the output of every layer in a list.', 'Start with g = 2 · (answer − y) ÷ size. For each layer from the back: dW = hᵀ · g.', 'Going one layer down: g · Wᵀ, times the slope of tanh, 1 − h². Use the **old** W for that.'], ['neuron/backpropagation'], [[/^(?![\s\S]*torch)/, 'Only NumPy, please.']]),
    t('norm', 'The two-faced layer', 4, 'A class `BatchNorm(n, momentum=0.9)` with `forward(x, train)`. In training: use mean and variance **of the batch**, and update running ones (`momentum · old + (1 − momentum) · new`; start with 0 and 1). Later: use the running ones. Then × `gamma` (ones) + `beta` (zeros). Add 1e-5 under the root.', `import numpy as np

class BatchNorm:
    def __init__(self, n, momentum=0.9):
        self.gamma, self.beta = np.ones(n), np.zeros(n)
        self.mean, self.var = np.zeros(n), np.ones(n)
        self.m = momentum
    def forward(self, x, train=True):
        x = np.array(x, dtype=float)
        if train:
            mean, var = x.mean(axis=0), x.var(axis=0)
            self.mean = self.m * self.mean + (1 - self.m) * mean
            self.var = self.m * self.var + (1 - self.m) * var
        else:
            mean, var = self.mean, self.var
        return self.gamma * (x - mean) / np.sqrt(var + 1e-5) + self.beta`, [['mean 0, spread 1 in training', 'x = np.random.default_rng(0).normal(5, 3, (200, 4))\ny = BatchNorm(4).forward(x, True)\nassert near(y.mean(axis=0), 0, 1e-6) and near(y.std(axis=0), 1, 1e-3), y.mean(axis=0)'], ['gamma and beta work', 'b = BatchNorm(1)\nb.gamma[:] = 2\nb.beta[:] = 7\ny = b.forward([[1.0], [3.0]], True)\nassert near(y, [[5], [9]], 1e-3), y'], ['fresh and in use: nothing changes', 'assert near(BatchNorm(2).forward([[3.0, -4.0]], False), [[3, -4]], 1e-3), "running mean 0, variance 1"'], ['it remembers the training', 'b = BatchNorm(1)\nfor _ in range(200):\n    b.forward([[8.0], [12.0]], True)\ny = b.forward([[12.0]], False)\nassert near(y, [[1]], 1e-2), y'], ['using it teaches it nothing', 'b = BatchNorm(1)\nb.forward([[100.0]], False)\nassert near(b.forward([[1.0]], False), [[1]], 1e-3), "the running numbers moved outside training"']], ['Two pairs of numbers: of this batch, and the slowly moving ones.', 'Means per **column**: axis=0.', 'Outside training, only read the running numbers, never write them.'], ['neuron/normalisation-layers']),
    t('stop', 'Stop at the right time', 4, 'Real PyTorch. `train(model, opt, X, y, Xv, yv, patience, most)`: at most `most` rounds with MSE loss. After each step, measure the validation loss **without gradients**. If it hasn’t improved for `patience` rounds, stop and **bring back the best weights**. Return the best validation loss (a float) and the number of rounds.', `import copy
import torch
from torch import nn

def train(model, opt, X, y, Xv, yv, patience=10, most=500):
    loss_fn = nn.MSELoss()
    best, keep, wait, n = float("inf"), None, 0, 0
    while n < most and wait < patience:
        n += 1
        model.train()
        opt.zero_grad()
        loss_fn(model(X), y).backward()
        opt.step()
        model.eval()
        with torch.no_grad():
            v = loss_fn(model(Xv), yv).item()
        if v < best:
            best, wait = v, 0
            keep = copy.deepcopy(model.state_dict())
        else:
            wait += 1
    model.load_state_dict(keep)
    return best, n`, [['it learns a line', 'torch.manual_seed(0)\nX = torch.linspace(-1, 1, 20).reshape(-1, 1)\nm = nn.Linear(1, 1)\nb, n = train(m, torch.optim.SGD(m.parameters(), lr=0.2), X, 2 * X + 1, X, 2 * X + 1, 10, 300)\nassert b < 1e-3, b'], ['it stops early', 'torch.manual_seed(0)\nX = torch.linspace(-1, 1, 20).reshape(-1, 1)\nm = nn.Linear(1, 1)\nb, n = train(m, torch.optim.SGD(m.parameters(), lr=0.2), X, 2 * X, X, -2 * X, 5, 300)\nassert n < 30, n'], ['the best weights are back', 'torch.manual_seed(1)\nX = torch.linspace(-1, 1, 20).reshape(-1, 1)\nm = nn.Linear(1, 1)\nb, n = train(m, torch.optim.SGD(m.parameters(), lr=0.1), X, 3 * X, X, 1.5 * X, 5, 300)\nwith torch.no_grad():\n    v = ((m(X) - 1.5 * X) ** 2).mean().item()\nassert near(v, b, 1e-5), (v, b)'], ['never more than `most` rounds', 'm = nn.Linear(1, 1)\nX = torch.ones(4, 1)\nassert train(m, torch.optim.SGD(m.parameters(), lr=1e-4), X, 5 * X, X, 5 * X, 10, 7)[1] == 7']], ['The five steps: `zero_grad`, forward, loss, `backward`, `step`.', '`with torch.no_grad():` for the validation loss, `.item()` makes it a float.', '`copy.deepcopy(model.state_dict())`, or your “best” weights go on changing.'], ['neuron/dropout-and-friends']),
  ] },
];
