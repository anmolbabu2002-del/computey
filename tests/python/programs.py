#@ numbers
print(1 + 2, 7 // 2, -7 // 2, 7 % 3, -7 % 3, 7 / 2, 6 / 2, 2 ** 10, 2 ** -1, 2 ** 100)
print(0.1 + 0.2, 1e16, 1e15, 1.0, 100.0, 1e-5, 0.0001, 1.5e300 * 10, -0.0, 3.14)
print(7.5 // 2, -7.5 % 2, 5.0 % 3, 1_000_000, 0b101, 0xff, 1e3, .5, 5.)
print(round(2.5), round(3.5), round(2.675, 2), round(1.005, 2), round(0.125, 2), round(0.375, 2), round(1234.5678, -2), round(1250, -2), round(1350, -2), round(-2.5))
print(int("42") + 1, int(3.9), int(-3.9), float("2.5"), float("1e3"), str(3) + "4", int("ff", 16), bool(0), bool("a"), bool([]))
print(abs(-3), abs(-3.5), max(3, 1, 2), min([4, 2, 8]), sum([1, 2, 3]), sum([0.1] * 10), divmod(17, 5), pow(2, 10), pow(3, 4, 5))
print(True + True, True and 0, None or "x", not None, 1 < 2 < 3, 1 < 3 < 2, 3 == 3.0, "a" < "b", 5 & 3, 5 | 3, 5 ^ 3, ~5, 1 << 4, 256 >> 2)
print(type(1), type(1.0), type("a"), type(True), type(None), type([]), type({}), type(()), type(set()), type(print), type(len))
#@ strings
s = "Hello, World"
print(s[0], s[-1], s[0:5], s[7:], s[::-1], s[::2], len(s), s.upper(), s.lower(), s.replace("l", "L"), s.find("W"), s.find("z"))
print("  hi  ".strip() + "|", "a,b,c".split(","), "a b  c".split(), "-".join(["x", "y"]), "abc" * 3, "b" in "abc", "z" not in "abc")
print("It's", 'say "hi"', repr("It's"), repr('a\nb'), ["a'b", 'c"d', "e\\f"], "tab\there")
print("title case".title(), "hello".capitalize(), "abc".isalpha(), "123".isdigit(), "a1".isalnum(), "Hi".startswith("H"), "Hi".endswith("i"), "banana".count("a"))
print("42".zfill(5), "x".ljust(4) + "|", "x".rjust(4), "x".center(5, "*"), "ab".center(5) + "|", "abc".center(6)+"|", "a\nb\n".splitlines(), "a=b=c".partition("="), "a-b-c".rsplit("-", 1), "a b c".split(" ", 1))
print(ord("A"), chr(97), "".join(sorted("hello")), "%d items cost %.2f" % (3, 4.5), "%s and %r" % ("a", "b"), "%5d|%-5d|%05d" % (42, 42, 42), "{} {}".format(1, 2), "{1} {0}".format(1, 2), "{x:.1f}".format(x=2.55))
print("""multi
line""")
print("a", "b", sep="-", end="!\n")
print()
print("snake_case_name".split("_"), "x".join("abc"), "Aa".swapcase(), "é".encode())
#@ fstrings
name, n, x = "Ada", 7, 3.14159
print(f"{name} is {n}", f"{n + 1}", f"{x:.2f}", f"{x:8.3f}|", f"{x:<8.2f}|", f"{x:^9.1f}|", f"{n:03d}", f"{n:>5}", f"{name:>6}|{name:<6}|{name:^7}|", f"{name!r}")
print(f"{1234567:,}", f"{1234567.891:,.2f}", f"{0.256:.1%}", f"{0.5:%}", f"{12345.678:e}", f"{12345.678:.2e}", f"{0.00001234:g}", f"{1e10:g}", f"{123456789:g}", f"{5:b}", f"{255:x}", f"{255:#x}", f"{n=}", f"{x=:.2f}", f"{{braces}}")
print(f"{'nested'} {name[0]} {[i for i in range(3)]} { {'a': 1}['a'] }", f"{n:+d}", f"{-n:+d}", f"{3.0}", f"{2.5:.0f}", f"{3.5:.0f}", f"{True}", f"{None}", f"{n:5.1f}|")
w = 10
print(f"{name:>{w}}", f"{x:{w}.{2}f}", f"{'yes' if n > 5 else 'no'}", f"{0.1:.20f}", f"{1/3:.3}", f"{100.0:.3}", f"{name:*^9}", f"{1e-7}", f"{12:<4}|")
#@ lists
a = [3, 1, 2]
a.append(5); a.insert(1, 9); print(a, len(a), a[1:3], a[-1], a[::-1])
a.sort(); print(a); a.reverse(); print(a); print(a.pop(), a.pop(0), a); a.remove(3); print(a, a.index(5), a.count(5))
b = a; b.append(100); print(a is b, a); c = a[:]; c.append(1); print(a == c, a, c)
m = [[1, 2], [3, 4]]; m[0][1] = 20; print(m, m[1][0], [r[0] for r in m]); del a[0]; print(a)
print([1, 2] + [3], [0] * 3, 2 in [1, 2], sorted([3, 1, 2], reverse=True), sorted(["bb", "a", "ccc"], key=len), list("abc"), list(range(5)), list(range(2, 10, 3)), list(range(5, 0, -1)))
a = [1, 2, 3, 4, 5]; a[1:3] = [20, 30, 40]; print(a); a[::2] = [0, 0, 0]; print(a); del a[1:3]; print(a); a += [7]; a.extend((8, 9)); print(a)
first, *rest = [1, 2, 3]; print(first, rest); *init, last = "abc"; print(init, last); x, (y, z) = 1, (2, 3); print(x, y, z); x, y = y, x; print(x, y)
t = (1,); print(t, (1, 2) + (3,), (), t[0], tuple([1, 2])); print([1, [2, [3]]], [None, True, 1.5, "s"], [[]] * 2)
print(any([0, 1]), all([1, 0]), list(zip([1, 2, 3], "ab")), list(enumerate("ab")), list(enumerate("ab", 1)), list(map(str, [1, 2])), list(filter(None, [0, 1, 2])), list(reversed([1, 2])), max([(1, "b"), (1, "a")]), max("abc", key=ord), min([], default=0))
#@ dicts
d = {"a": 1, "b": 2}
d["c"] = 3; print(d, d["a"], d.get("z"), d.get("z", 0), "a" in d, len(d), list(d), list(d.values()), list(d.items()))
for k, v in d.items(): print(k, v)
del d["a"]; print(d, d.pop("b"), d, d.keys(), d.values(), d.items()); d.update({"x": 9}, y=8); print(d); d.setdefault("q", []).append(1); print(d)
print({**d, "x": 0}, {1: "one", 2.5: "f", (1, 2): "t", None: 0}, dict([("k", 1)]), dict(a=1), {k: v * 2 for k, v in {"m": 1}.items()})
counts = {}
for ch in "banana": counts[ch] = counts.get(ch, 0) + 1
print(counts, sorted(counts), sorted(counts.items(), key=lambda kv: -kv[1]), max(counts, key=counts.get), {"a": 1} == {"a": 1.0}, {1: "a", True: "b"})
s = {3, 1, 2, 3}; print(s, len(s), 2 in s, s | {9}, s & {1, 2}, s - {1}, s ^ {1, 7}, {1} <= s, set(), sorted(set("hello"))); s.add(5); s.discard(1); print(s)
from collections import Counter, defaultdict, deque
c = Counter("mississippi"); print(c, c.most_common(2), c["z"], c["s"], sum(c.values())); g = defaultdict(list); g["a"].append(1); print(g, dict(g), g["b"]); q = deque([1, 2, 3]); q.append(4); q.appendleft(0); print(q.popleft(), q.pop(), q, len(q), q[0], list(q))
#@ control
for i in range(3):
    if i == 1: continue
    print(i, end=" ")
else:
    print("done")
n = 10
while n > 0:
    n -= 3
    if n == 4: break
else: print("never")
print(n)
def fizz(n):
    if n % 15 == 0: return "FizzBuzz"
    elif n % 3 == 0: return "Fizz"
    elif n % 5 == 0: return "Buzz"
    else: return n
print([fizz(i) for i in range(1, 16)])
x = 5; print("big" if x > 3 else "small"); print([i * j for i in range(3) for j in range(3) if i != j], {i % 3 for i in range(9)}, sum(i for i in range(5)), [[0] * 2 for _ in range(2)])
total = 0
for a, b in [(1, 2), (3, 4)]:
    total += a * b
print(total); i = 0
while True:
    i += 1
    if i > 5: break
print(i); print((y := 5) + 1, y)
#@ functions
def greet(name="you", *args, sep=", ", **kw):
    """Says hello."""
    return f"hi {name}" + sep + str(args) + str(kw)
print(greet(), greet("Bo", 1, 2, sep="; ", z=3), greet.__doc__, greet.__name__)
def add(a, b=2): return a + b
print(add(1), add(1, 5), add(b=1, a=0), add(*[1, 2]), add(**{"a": 1, "b": 9})); print((lambda x, y=1: x * y)(4, 2), add)  if False else print("skip")
def outer():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc
f = outer(); f(); print(f(), f())
def fact(n): return 1 if n <= 1 else n * fact(n - 1)
print(fact(20), [fact(i) for i in range(6)]); total = 0
def bump():
    global total
    total += 5
bump(); bump(); print(total)
def nothing(): pass
print(nothing())
def bad(x, seen=[]): seen.append(x); return seen
bad(1); print(bad(2)); fs = [lambda i=i: i for i in range(3)]; print([g() for g in fs])
def gen(n):
    for i in range(n):
        yield i * i
    return
r = gen(5)
for v in r:
    if v > 0: break
print(next(r), list(r), list(gen(4)), sum(gen(4)), next(gen(3))); it = gen(3); print(next(it), next(it), next(it), next(it, "end"))
def evens():
    n = 0
    while True:
        yield n
        n += 2
import itertools
print(list(itertools.islice(evens(), 4)), [x for x, _ in zip(evens(), range(3))]); print(list(x * 2 for x in [1, 2]))
from functools import lru_cache, reduce
@lru_cache(maxsize=None)
def fib(n): return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(80), fib.cache_info(), reduce(lambda a, b: a * b, [1, 2, 3, 4]))
def deco(f):
    def w(*a): return "<" + f(*a) + ">"
    return w
@deco
def hey(n): return "hey " + n
print(hey("Al"))
#@ classes
class Dog:
    kind = "dog"
    def __init__(self, name, age=1):
        self.name = name
        self.age = age
    def bark(self): return f"{self.name} says woof"
    def __repr__(self): return f"Dog({self.name!r})"
    def __eq__(self, o): return self.name == o.name
    def __lt__(self, o): return self.age < o.age
    @property
    def human(self): return self.age * 7
    @staticmethod
    def hi(): return "hi"
    @classmethod
    def pup(cls, n): return cls(n, 0)
d = Dog("Rex", 3); print(d, d.bark(), d.kind, d.human, Dog.hi(), Dog.pup("Bo").age, [d], str(d), d == Dog("Rex"), Dog.kind, isinstance(d, Dog), type(d).__name__)
class Puppy(Dog):
    def __init__(self, name):
        super().__init__(name, 0)
        self.tiny = True
    def bark(self): return super().bark() + " (tiny)"
p = Puppy("Pip"); print(p.bark(), p.age, p.tiny, isinstance(p, Dog), issubclass(Puppy, Dog), sorted([d, p]), hasattr(p, "tiny"), getattr(p, "none", "?")); p.age += 2; print(p.age, vars(p))
class Vec:
    def __init__(s, *v): s.v = v
    def __add__(s, o): return Vec(*[a + b for a, b in zip(s.v, o.v)])
    def __mul__(s, k): return Vec(*[a * k for a in s.v])
    def __rmul__(s, k): return s * k
    def __len__(s): return len(s.v)
    def __getitem__(s, i): return s.v[i]
    def __iter__(s): return iter(s.v)
    def __str__(s): return "Vec" + str(s.v)
    def __call__(s, x): return x + 1
    def __contains__(s, x): return x in s.v
    def __bool__(s): return any(s.v)
v = Vec(1, 2) + Vec(3, 4) * 2; print(v, 3 * v, len(v), v[0], list(v), v(1), 10 in v, bool(Vec(0)))
class Model:
    def fit(self, X, y): self.mean_ = sum(y) / len(y); return self
    def predict(self, X): return [self.mean_ for _ in X]
print(Model().fit([1, 2], [3, 5]).predict([0, 0, 0]))
class Count:
    n = 0
    def __init__(self): Count.n += 1
    def __enter__(self): print("in"); return self
    def __exit__(self, *a): print("out")
Count(); Count(); print(Count.n)
with Count() as c: print("body", c.n)
class It:
    def __init__(s): s.i = 0
    def __iter__(s): return s
    def __next__(s):
        s.i += 1
        if s.i > 3: raise StopIteration
        return s.i
print(list(It()), [x for x in It()])
#@ errors
def t(f):
    try: f()
    except Exception as e: print(type(e).__name__, "|", e)
L, D = [1, 2], {"a": 1}
t(lambda: 1 / 0); t(lambda: L[5]); t(lambda: D["b"]); t(lambda: "a" + 1); t(lambda: 1 + "a"); t(lambda: int("x")); t(lambda: float("1,2")); t(lambda: undefined_name); t(lambda: L.foo); t(lambda: len(5)); t(lambda: "abc"[9]); t(lambda: None.x); t(lambda: L + (1,)); t(lambda: "a" * "b"); t(lambda: [1] < ["a"]); t(lambda: sorted([1, "a"])); t(lambda: max([])); t(lambda: 5()); t(lambda: 5[0]); t(lambda: {[1]: 2}); t(lambda: L["a"]); t(lambda: [].pop()); t(lambda: L.remove(9)); t(lambda: L.index(9)); t(lambda: next(iter([]))); t(lambda: 1 % 0); t(lambda: 1.0 / 0); t(lambda: 1 // 0); t(lambda: -"a"); t(lambda: list(5)); t(lambda: open("nope.txt")); t(lambda: ", ".join([1])); t(lambda: range(1.5)); t(lambda: {}.pop("k")); t(lambda: (1, 2).foo); t(lambda: "x".foo)
def two(a, b): return a
t(lambda: two(1)); t(lambda: two()); t(lambda: two(1, 2, 3)); t(lambda: two(1, 2, c=3)); t(lambda: two(1, a=2))
def u1():
    a, b = [1, 2, 3]
def u2():
    a, b = [1]
def u3():
    print(zz); zz = 1
def u4(): assert 1 > 2, "no way"
def u5(): assert False
t(u1); t(u2); t(u3); t(u4); t(u5)
class MyErr(ValueError): pass
try: raise MyErr("mine", 2)
except ValueError as e: print(repr(e), e.args, isinstance(e, MyErr))
finally: print("finally")
try:
    try: raise KeyError("k")
    except KeyError as e: print("got", e); raise
except LookupError as e: print("outer", repr(e))
def f():
    try: return "try"
    finally: print("cleanup")
print(f())
try: x = 1
except ValueError: print("no")
else: print("else runs")
def rec(n): return rec(n + 1)
try: rec(0)
except RecursionError as e: print(type(e).__name__)
try: int("abc")
except (TypeError, ValueError): print("tuple catch")
#@ modules
import math, random, json, re, copy, statistics
print(math.pi, math.sqrt(16), math.floor(-1.5), math.ceil(1.2), math.factorial(5), math.log(math.e), math.log2(8), math.log10(1000), math.exp(0), math.sin(0), math.hypot(3, 4), math.comb(5, 2), math.inf, math.gcd(12, 18), math.isclose(0.1 + 0.2, 0.3), math.log(8, 2), math.prod([2, 3]))
random.seed(42); print(random.random(), random.randint(1, 10), random.choice("abcdef"), random.uniform(1, 2), random.gauss(0, 1), random.gauss(0, 1), random.sample(range(100), 5), random.randrange(0, 100, 5), random.choices([1, 2, 3], k=4), random.choices("ab", weights=[1, 9], k=5))
l = list(range(10)); random.shuffle(l); print(l); random.seed(0); print([random.randint(1, 6) for _ in range(10)]); random.seed("hi") if False else None
print(json.dumps({"a": [1, 2.5, None, True], "b": "é\n"}), json.dumps([1, {"x": 2}], indent=2), json.loads('{"k": [1, 2.0, "s", null, false], "n": -3e2}'), json.dumps({1: 2}), json.dumps([]))
try: json.loads("{bad}")
except ValueError as e: print(e)
try: json.loads('{"a": 1,}')
except ValueError as e: print(type(e).__name__)
print(re.findall(r"\d+", "a1 b22 c333"), re.findall(r"(\w+)@(\w+)", "x@y z@w"), re.sub(r"\s+", " ", "a   b\n c"), re.search(r"b(\d)", "ab7").group(1), re.match("z", "a"), re.split(r"[,;]", "a,b;c"), re.search("o", "foo"), re.sub(r"(\w)(\d)", r"\2\1", "a1b2"), bool(re.fullmatch(r"[a-z]+", "abc")), re.findall(r"^\w+", "hi there"), re.search(r"(?P<y>\d{4})", "in 2024").group("y"))
a = [1, [2]]; b = copy.deepcopy(a); b[1].append(3); c = copy.copy(a); c[1].append(9); print(a, b, c); print(statistics.mean([1, 2, 3, 4]), statistics.median([3, 1, 2]), statistics.stdev([1, 2, 3, 4]), statistics.mode([1, 1, 2]))
import itertools as it, heapq
print(list(it.combinations("abc", 2)), list(it.permutations([1, 2, 3], 2)), list(it.product([0, 1], repeat=2)), list(it.chain([1], [2, 3])), list(it.accumulate([1, 2, 3]))); h = [5, 1, 4]; heapq.heapify(h); heapq.heappush(h, 0); print(heapq.heappop(h), heapq.heappop(h), heapq.nsmallest(2, [3, 1, 2]))
#@ algorithms
def bs(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1
print(bs(list(range(0, 100, 3)), 42), bs([1, 2], 5))
def msort(a):
    if len(a) <= 1: return a
    m = len(a) // 2; l, r = msort(a[:m]), msort(a[m:]); out = []
    while l and r: out.append(l.pop(0) if l[0] <= r[0] else r.pop(0))
    return out + l + r
print(msort([5, 2, 9, 1, 5, 6]))
def lev(a, b):
    d = [[i + j if i * j == 0 else 0 for j in range(len(b) + 1)] for i in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            d[i][j] = min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] != b[j-1]))
    return d[-1][-1]
print(lev("kitten", "sitting")); tree = {"v": 1, "kids": [{"v": 2, "kids": []}, {"v": 3, "kids": [{"v": 4, "kids": []}]}]}
def dfs(t):
    yield t["v"]
    for k in t["kids"]: yield from dfs(k)
print(list(dfs(tree))); from collections import deque
def bfs(t):
    q, out = deque([t]), []
    while q:
        n = q.popleft(); out.append(n["v"]); q.extend(n["kids"])
    return out
print(bfs(tree)); primes = [n for n in range(2, 50) if all(n % d for d in range(2, int(n ** 0.5) + 1))]; print(primes)
w = 0.0
for step in range(50):
    grad = 2 * (w - 3); w -= 0.1 * grad
print(round(w, 4), w); xs, ys = [1, 2, 3, 4], [3, 5, 7, 9]; mx, my = sum(xs) / 4, sum(ys) / 4; b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs); print(b, my - b * mx)
#@ files
with open("t.txt", "w") as f:
    f.write("name,age\nAda,36\nAlan,41\n")
with open("t.txt") as f:
    head = f.readline().strip().split(",")
    rows = [line.strip().split(",") for line in f]
print(head, rows, open("t.txt").read().count("\n")); import csv
with open("t.txt") as f: print([dict(r) for r in csv.DictReader(f)])
#@ np-basic
import numpy as np
a = np.array([1, 2, 3]); print(a, repr(a), a.shape, a.dtype, a * 2, a + a, a ** 2, a / 2, a > 1, a.sum(), a.mean(), a.max(), a.argmax(), len(a), a[0], a[-1], a[1:], a[a > 1], a[[0, 2]])
b = np.array([[1, 2, 3], [4, 5, 6]]); print(b); print(repr(b)); print(b.shape, b.ndim, b.size, b.T, b[0], b[:, 1], b[1, 2], b[1][2], b.sum(axis=0), b.sum(axis=1), b.mean(axis=0), b.reshape(3, 2), b.reshape(-1), b.reshape(3, -1), b[b > 2], b[:, None].shape, b.max(axis=1, keepdims=True))
print(np.zeros(3), np.ones((2, 2)), np.arange(5), np.arange(0, 1, 0.25), np.linspace(0, 1, 5), np.eye(2), np.full((2, 2), 7), np.arange(6).reshape(2, 3)); print(np.array([1.5, 2, 3.25]), np.array([0.1, 0.22, 0.333]), np.array([1e-5, 1, 1000.0]), np.array([1e10, 1.0]), np.array([1/3, 2/3]), np.array([-1.0, 2.5]), np.array([np.nan, 1.0]), np.array([np.inf, 1.5, -2]), np.array([True, False]), np.array(["a", "bcd"]), np.array([100000.0, 1.5]))
print(np.array([1, 2.5]).dtype, np.array([1, 2]).astype(float), np.array([1.9, -1.9]).astype(int), np.array(["1", "2"]).astype(int), np.array([1, 2], dtype=np.float32), repr(np.array([1, 2], dtype=np.float32)), repr(np.array([1.5, 2.0])), repr(np.array(["a", "b"])), np.array([1, 2], dtype="int32").nbytes, np.zeros((10, 10), dtype=np.float32).nbytes)
c = np.arange(12).reshape(3, 4); print(c, c[1:, :2], c[::2], c[:, -1], c[[0, 2], [1, 3]], c[c % 2 == 0]); v = c[0]; v[0] = 99; print(c[0, 0]); w = c[0].copy(); w[0] = 5; print(c[0, 0]); c[c > 5] = 0; print(c); c[1] = 7; print(c); c[:, 0] += 1; print(c)
print(a @ a, b @ b.T, np.dot(b, a), a + np.array([[10], [20]]), b + a, b * np.array([[1], [2]]), (b - b.mean(axis=0)) / b.std(axis=0)); print(np.arange(24).reshape(2, 3, 4)); print(np.arange(2000)); print(np.arange(30)); print(np.arange(30) / 7); print(repr(np.arange(30))); print(np.ones((40, 40)))
#@ np-more
import numpy as np
print(np.exp(np.array([0, 1])), np.sqrt([1, 4, 9]), np.log(np.array([1, np.e])), np.maximum(0, np.array([-1, 2])), np.where(np.array([1, -1]) > 0, 1, 0), np.concatenate([np.array([1]), np.array([2, 3])]), np.vstack([[1, 2], [3, 4]]), np.hstack([[1], [2]]), np.stack([[1, 2], [3, 4]], axis=1), np.unique([3, 1, 1]), np.argsort([3, 1, 2]), np.sort([3, 1, 2]), np.cumsum([1, 2, 3]), np.clip([1, 5, 9], 2, 6), np.outer([1, 2], [3, 4]))
print(np.linalg.norm([3, 4]), np.linalg.inv(np.array([[2.0, 0], [0, 4]])), round(np.linalg.det(np.array([[1, 2], [3, 4]])), 6), np.linalg.solve(np.array([[2, 1], [1, 3]]), np.array([3, 5])), np.round(np.linalg.eigvalsh(np.array([[2, 1], [1, 2]])), 6), np.allclose([1.0], [1.0 + 1e-9]), np.percentile([1, 2, 3, 4], 50), np.median([1, 3, 2]), np.histogram([1, 1, 2, 5], bins=2), np.bincount([0, 1, 1, 3]))
def t(f):
    try: f()
    except Exception as e: print(type(e).__name__, "|", e)
A, B = np.ones((2, 3)), np.ones((2, 2)); t(lambda: A + B); t(lambda: A @ B); t(lambda: A.reshape(4, 2)); t(lambda: A[5]); t(lambda: A[0, 9]); t(lambda: A[0, 0, 0]); t(lambda: np.dot(A, B)); t(lambda: bool(A > 0)); t(lambda: A.sum(axis=3)); t(lambda: np.concatenate([A, B])); t(lambda: A.foo); t(lambda: np.array([1, 2]) + "a") if False else None; t(lambda: np.linalg.inv(np.zeros((2, 2)))); t(lambda: A[np.array([True, False, True])])
np.random.seed(42); print(np.random.rand(3), np.random.randn(3), np.random.randint(0, 10, 5), np.random.randint(1, 7), np.random.normal(5, 2, 2), np.random.uniform(0, 1, (2, 2)), np.random.permutation(5), np.random.choice([10, 20, 30], 4), np.random.choice(5, 3, replace=False), np.random.choice(3, 5, p=[0.1, 0.2, 0.7])); x = np.arange(5); np.random.shuffle(x); print(x); np.random.seed(0); print(np.random.randn(2, 3), np.random.random()); m = np.arange(6).reshape(3, 2); np.random.shuffle(m); print(m)
r = np.random.default_rng(42); print(r.random(3), r.integers(0, 10, 5), r.random()); r = np.random.default_rng(0); print(r.integers(1, 7, size=6), r.permutation(4), np.random.default_rng(123456789012).random())
i = np.array([1, 2, 3]); j = i; j += 1; print(i, i.tolist(), i.any(), (i == j).all(), -i, i % 2, i // 2, 1 / i, 2 ** i, np.abs([-1, 2]), i.astype(bool), ~(i > 2), (i > 1) & (i < 4), (i < 3) | (i > 3)); print(i.std(), i.var(), i.min(), i.cumsum(), i.dot(i), np.mean([[1, 2], [3, 4]], axis=1), np.expand_dims(i, 0).shape, np.squeeze(np.ones((1, 3))).shape, np.tile([1, 2], 2), np.repeat([1, 2], 2), np.flip([1, 2, 3]), np.diff([1, 4, 9]), np.array_equal(i, j), np.einsum("ij,jk->ik", np.ones((2, 2)), np.eye(2)), np.zeros((0,)), np.sum(np.array([0.1] * 10)), np.sum(np.linspace(0, 1, 101)), np.array(5), np.mean(np.array([0.1, 0.2, 0.3])))
X = np.array([[1.0, 2], [3, 4], [5, 6]]); y = np.array([1.0, 2, 3]); w = np.zeros(2); b = 0.0
for _ in range(100):
    p = X @ w + b; g = p - y; w -= 0.01 * X.T @ g / 3; b -= 0.01 * g.mean()
print(w.round(4), round(b, 4), ((X @ w + b - y) ** 2).mean().round(6)); print(X / X.sum(axis=1, keepdims=True), np.array([[0.5, 100.25], [-3, 4]]), np.array([[1e-9, 1]]), np.array([0.001, 123.0]), np.array([0.001, 1.0]), np.array([[True, False]]), np.random.seed(1))
z = np.exp([1.0, 2, 3]); print(z / z.sum(), 1 / (1 + np.exp(-np.array([-2.0, 0, 2])))); print(np.float64(2.5) if False else 2.5, np.array([1.0, 2.0]) == 1, np.nan == np.nan, np.isnan(np.array([1, np.nan])), np.arange(3)[None].shape, np.arange(10)[-3:], np.arange(10)[::-1], np.arange(4).reshape(2, 2)[::-1])
#@ odds
import numpy as np
x = 10
x += 5; x -= 3; x *= 2; x //= 5; x **= 2; x %= 7; print(x); a = b = [1]; a.append(2); print(b)
print([*range(3), *"ab"], {*[1, 2], 3}, (*[1], 2), [1, 2, 3][-2:], "abcdef"[1:5:2], "abc"[-5:2], [1, 2, 3][5:], (1, 2, 3)[::-1])
print("yes" if [] else "no", [] == [], [] is [], (1,) == (1,), 1 in {1: 2}, "k" in {"k": 1}, not (1 and 0), 1 != 2, "" or "default", 0 or [] or None)
print(1 if True else 2 if False else 3, (lambda *a, **k: (a, k))(1, 2, z=3), [lambda: 1][0](), -2 ** 2, (-2) ** 2, 2 ** 3 ** 2, 10 - 5 - 2, not True == False, 7 // 2 * 2 + 7 % 2)
if x: print("one line"); print("two")
for i in range(2): print(i); continue
matrix = [[1, 2, 3],
          [4, 5, 6]]
print([list(r) for r in zip(*matrix)], sum(sum(r) for r in matrix), [x for r in matrix for x in r if x % 2]); long = (1 +
    2 +
    3); print(long); s = "a" "b"; print(s, 'a\'b', "\u00e9", r"\n", len("\n"))
print("%.3f" % 2.0, "%5.1f|" % 3.14159, "%e" % 12345.678, "%g" % 0.00001, "100%%" % (), "%x" % 255, str(1.0), str(1e100), 1e22, 123456789.123456789, 1/3, 2/3, 10/3, 1e-4, 12345678901234567890.0)
print(f"{'a' + 'b'}", f"{x!s:>4}", f"{[1, 2]}", f"{ {'k': 1} }", f"{3:.2f}", f"{3:,.1f}", f"{-3.5:08.2f}", f"{1e5:,}", f"{0:.0%}", f"{'abc':.2}", f"{12.0:g}", f"{1234567890.0}", f"{0.1 + 0.2:.17g}")
def kw(a, *, b=1, c): return a, b, c
print(kw(1, c=3), kw(a=1, b=2, c=4)); d = {"b": 1, "a": 2}; print(sorted(d), sorted(d.items()), sorted(d, key=d.get), min(d, key=d.get), sorted("Banana"), sorted([("b", 1), ("a", 2)], key=lambda t: t[1]), list(d.items())[0])
def g():
    x = yield 1
    print("got", x)
    yield 2
for v in g(): print(v)
class A:
    def __init__(self): self.items = {}
    def __setitem__(self, k, v): self.items[k] = v
    def __getitem__(self, k): return self.items[k]
    def __iadd__(self, o): self.items["n"] = o; return self
    def __neg__(self): return "neg"
    def __hash__(self): return 7
    def __eq__(self, o): return True
q = A(); q["x"] = 1; q += 5; print(q.items, q["x"], -q, len({q: 1, A(): 2})); print(A.__name__, q.__class__.__name__)
class Shape:
    def area(self): raise NotImplementedError("later")
class Sq(Shape):
    def __init__(self, s): self.s = s
    def area(self): return self.s ** 2
print([s.area() for s in [Sq(2), Sq(3)]])
try: Shape().area()
except NotImplementedError as e: print("NIE", e)
class T:
    def __init__(self): self._v = 1
    @property
    def v(self): return self._v
    @v.setter
    def v(self, x): self._v = x * 2
o = T(); o.v = 5; print(o.v)
try: o.nope
except AttributeError as e: print(e)
i = 0
while i < 3:
    i += 1
    try:
        if i == 2: continue
        print("i", i)
    finally: print("f", i)
print([(i, j) for i, j in enumerate("ab")], dict(zip("ab", [1, 2])), {v: k for k, v in {"a": 1}.items()}, " ".join(w.capitalize() for w in "a bc".split()), sum(1 for _ in range(4)))
nested = {"u": {"v": [1, {"w": 2}]}}; print(nested["u"]["v"][1]["w"]); nested["u"]["v"][1]["w"] += 1; print(nested)
print(isinstance(1, (int, str)), isinstance(True, int), isinstance(1.0, float), callable(print), type([]) == list, type(1) is int, int == int, str(int), type(ValueError("a")))
del i
try: print(i)
except NameError as e: print(e)
print(bin(10), hex(255), int("1010", 2), round(3.14159, 3), round(10), 5 // 0.3, -5 // 2, 5 % -3, 1e308 * 10, float("inf") > 1, float("nan") == float("nan"), 0.1 * 3, 1.1 + 2.2, 3 * 1.1, sum([0.1, 0.2, 0.3]), 4.35 * 100)
b = np.array([[1.0, 2.0], [3.0, 4.0]]); b[0, 0] = 5; b[1] += 1; print(b, b.tolist(), b.flatten(), b.sum(), b * b, b.T @ b, b.mean(axis=1), b.argmax(axis=1), b[b.argmax(axis=0), [0, 1]], np.where(b > 2, b, 0), b.min(axis=0)); X = np.array([[1, 0], [0, 1], [1, 1]]); print(X @ np.array([2, 3]), X[X[:, 0] == 1], X.shape[0], X.sum(), (X == 1).sum(axis=0), (X == 1).mean()); y = np.array([0, 1, 1]); p = np.array([0, 1, 0]); print((y == p).mean(), np.mean(y == p), np.sum((y - p) ** 2) / len(y), y[y == 1].size)
print(np.arange(1, 4) * 1.5, np.array([1, 2, 3]) / 3, np.array([10, 20, 30]) - np.array([10, 20, 30]).mean(), np.sqrt(16), np.exp(1), np.pi, np.array([[1, 2], [3, 4]]).dtype, np.ones(3) * 2, np.zeros((2, 3)), np.random.seed(3), np.random.rand(2, 2)); print(np.array([1200.5, 3.25, 0.5]), np.array([1e6, 2e6]), np.array([123456.789, 0.1]), np.array([99999999.0, 1.0]), np.array([1.123456789, 2.1]), np.array([0.5]), np.array([1e8]), np.array([1.0, 1e16]), np.array([5e-5]), np.array([[1.5, 2], [10, 200]]), np.array([2.0, 3.0]) ** 0.5)
#@ pandas
import pandas as pd
import numpy as np
df = pd.DataFrame({"name": ["Ada", "Bo", "Cy", "Di"], "age": [36, 22, 41, 29], "city": ["Rome", "Oslo", "Rome", "Oslo"], "score": [9.5, 7.25, 8.0, 6.0]})
print(df); print(df.shape, list(df.columns), len(df)); print(df["age"]); print(df["age"].mean(), df["age"].max(), df["score"].sum()); print(df[df["age"] > 30]); print(df[(df["age"] > 25) & (df["city"] == "Oslo")])
print(df[["name", "score"]].head(2)); print(df.groupby("city")["score"].mean()); print(df.groupby("city").size()); print(df["city"].value_counts()); print(df.sort_values("age")); print(df.sort_values("score", ascending=False).head(1)["name"]); df["old"] = df["age"] > 35; print(df); df["half"] = df["age"] / 2; print(df["half"].tolist(), df.loc[0, "name"], df.iloc[1]["name"], df.iloc[-1, 1]); print(df.iloc[0]); print(df.loc[df["age"] < 30, "name"].tolist()); print(df.drop(columns=["old", "half"]))
o = pd.DataFrame({"city": ["Rome", "Oslo", "Bern"], "land": ["Italy", "Norway", "Swiss"]}); print(df[["name", "city"]].merge(o, on="city")); print(o.merge(df[["name", "city"]], on="city", how="left"))
m = pd.DataFrame({"a": [1.0, np.nan, 3.0], "b": ["x", "y", "z"]}); print(m); print(m.isna().sum()); print(m.dropna()); print(m["a"].fillna(m["a"].mean())); print(m.fillna(0)); print(df["age"].describe()); print(df["name"].str.upper().tolist(), df["name"].apply(len).tolist(), df["city"].unique().tolist(), df["city"].nunique()); print(df.groupby("city")["age"].agg(["mean", "max"])); print(df[["age", "score"]].mean()); print(df[df["age"] > 99]); print(pd.Series([1, 2, 3])); print(pd.Series([0.1, 0.25, 100.0])); print(df["age"] * 2 + 1); print(df[["age", "score"]].describe())
try: df["nope"]
except KeyError as e: print("KeyError", e)
#@ with
from contextlib import contextmanager, suppress
class Door:
    def __init__(self, n, eat=False): self.n, self.eat = n, eat
    def __enter__(self): print("open", self.n); return self
    def __exit__(self, t, v, tb): print("close", self.n, t.__name__ if t else None, v); return self.eat
with Door(1) as a, Door(2) as b: print(a.n + b.n)
with Door(3, True): raise ValueError("oops")
print("still here")
try:
    with Door(4): 1 / 0
except ZeroDivisionError as e: print("caught", e)
def f():
    with Door(5): return "back"
print(f())
for i in range(3):
    with Door(i):
        if i == 1: continue
        if i == 2: break
@contextmanager
def tag(n):
    print(f"<{n}>")
    try: yield n.upper()
    finally: print(f"</{n}>")
with tag("b") as t: print(t)
try:
    with tag("i"): raise KeyError("x")
except KeyError as e: print("KeyError", e)
@contextmanager
def calm():
    try: yield
    except ValueError as e: print("swallowed", e)
with calm(): raise ValueError("big fish")
with suppress(ZeroDivisionError): 1 / 0
print("end")
def talk():
    x = yield "hi"
    while True: x = yield f"you said {x}"
g = talk(); print(next(g), g.send("tea"), g.send(3))
def two():
    r = yield from one()
    print("got", r); yield 9
def one(): yield 1; yield 2; return "done"
print(list(two()))
#@ threads
import threading, time
from concurrent.futures import ThreadPoolExecutor, as_completed
def nap(n): time.sleep(n); return n * 10
t = time.perf_counter(); r = [nap(.02) for _ in range(3)]; print(r, round(time.perf_counter() - t, 1) >= 0)
def clock(f): t = time.perf_counter(); f(); return time.perf_counter() - t
def pool():
    with ThreadPoolExecutor(max_workers=5) as ex: print(list(ex.map(nap, [.2] * 5)))
print(clock(pool) < .5, clock(lambda: [nap(.05) for _ in range(4)]) >= .2)
box = []; lock = threading.Lock()
def add(n):
    with lock: box.append(n)
ts = [threading.Thread(target=add, args=(i,)) for i in range(4)]
for t in ts: t.start()
for t in ts: t.join()
print(sorted(box), ts[0].is_alive())
with ThreadPoolExecutor(3) as ex:
    fs = {ex.submit(nap, n): n for n in (.12, .02, .07)}
    print([fs[f] for f in as_completed(fs)])
    bad = ex.submit(lambda: 1 / 0)
try: bad.result()
except ZeroDivisionError as e: print("late", e)
#@ async
import asyncio, time
async def egg(n, s):
    print("start", n); await asyncio.sleep(s); print("ready", n); return n * 2
async def main():
    t = time.perf_counter()
    print(await asyncio.gather(egg(1, .1), egg(2, .02), egg(3, .06)))
    print(time.perf_counter() - t < .3)
    x = await egg(4, 0); print(x + await egg(5, 0))
    job = asyncio.create_task(egg(6, .01)); print("busy"); await asyncio.sleep(0); print(job.done()); print(await job, job.done())
    try: await asyncio.wait_for(egg(7, 5), timeout=.02)
    except asyncio.TimeoutError: print("too slow")
    gate = asyncio.Semaphore(2)
    async def shy(i):
        async with gate:
            print("in", i); await asyncio.sleep(.02)
        return i
    print(await asyncio.gather(*[shy(i) for i in range(5)]))
    q = asyncio.Queue()
    async def cook():
        for d in "abc": await asyncio.sleep(.01); await q.put(d)
        await q.put(None)
    async def eat():
        out = []
        while True:
            d = await q.get()
            if d is None: break
            out.append(d)
        return out
    r = await asyncio.gather(cook(), eat()); print(r)
    async def boom(): raise ValueError("no eggs")
    try: await asyncio.gather(egg(8, 0), boom())
    except ValueError as e: print("oh", e)
    print(await asyncio.gather(boom(), egg(9, 0), return_exceptions=True))
    return "bye"
print(asyncio.run(main()))
class Pan:
    async def __aenter__(self): print("hot"); return self
    async def __aexit__(self, *a): print("cold")
async def fry():
    async with Pan(): print("fry")
asyncio.run(fry())
#@ small-floats
import numpy as np
a = np.array([0.1, 0.2, 0.3], dtype=np.float32)
print(a, a.dtype, a[0], a.sum(), a + a, a * 2, a.astype(np.float64), a.nbytes, float(a[0]))
print(np.float32(0.1) + np.float32(0.2), np.float32(16777216) + np.float32(1), np.float16(2049), np.float16(0.1), float(np.float16(0.1)))
print(np.finfo(np.float32).eps, np.finfo(np.float16).max, np.finfo(np.float32).max, np.finfo(np.float16).eps, np.iinfo(np.int8).max, np.iinfo("uint8").min)
print(np.float16(60000) * 2, np.array([1e-8, 70000.0], np.float16), np.array([1.0, 2.0], np.float32) / 3, np.float32(0.1) == 0.1, type(a[0]).__name__, type(a.mean()).__name__)
print(f"{np.float32(0.1):.12f}", f"{0.1:.20f}", 0.1 + 0.2 == 0.3, np.isclose(0.1 + 0.2, 0.3), max(a), sum(a), round(a[1], 2), {a[0]: 1}, repr(a), repr(a[0]))
print(np.log(np.array([1e-30], np.float32)), np.prod(np.full(100, 0.01)), np.prod(np.full(200, 0.01)), np.sum(np.log(np.full(200, 0.01))), np.linspace(0, 1, 4, dtype=np.float32))
#@ sqlite
import sqlite3
con = sqlite3.connect("shop.db"); cur = con.cursor()
cur.execute("CREATE TABLE cats (id INTEGER PRIMARY KEY, name TEXT, age INTEGER, kg REAL)")
cur.execute("INSERT INTO cats (name, age, kg) VALUES (?, ?, ?)", ("Milo", 3, 4.5)); print(cur.lastrowid, cur.rowcount, con.in_transaction)
cur.executemany("INSERT INTO cats (name, age, kg) VALUES (:n, :a, :k)", [{"n": "Luna", "a": 1, "k": None}, {"n": "Tiger", "a": 9, "k": 6.1}]); print(cur.rowcount); con.commit(); print(con.in_transaction)
for row in cur.execute("SELECT * FROM cats ORDER BY age"): print(row)
print(cur.execute("SELECT name FROM cats WHERE age > ?", (2,)).fetchall(), cur.fetchone(), [d[0] for d in con.execute("SELECT name, COUNT(*) AS n FROM cats").description])
print(con.execute("SELECT AVG(kg), SUM(age) FROM cats").fetchone(), con.execute("SELECT * FROM cats").fetchmany(2))
for q in ["SELECT * FROM dogs", "SELEC 1", "INSERT INTO cats VALUES (1, 'x', 1, 1)", "SELECT ?", "SELECT 1; SELECT 2"]:
    try: con.execute(q)
    except sqlite3.Error as e: print(type(e).__name__)
con.execute("DELETE FROM cats"); print(con.execute("SELECT COUNT(*) FROM cats").fetchone()); con.rollback(); print(con.execute("SELECT COUNT(*) FROM cats").fetchone())
try:
    with con: con.execute("DELETE FROM cats"); raise ValueError("stop")
except ValueError as e: print(e, con.execute("SELECT COUNT(*) FROM cats").fetchone()[0])
con.execute("UPDATE cats SET age = age + 1 WHERE name = 'Milo'"); con.close()
con = sqlite3.connect("shop.db"); print(con.execute("SELECT age FROM cats WHERE name = 'Milo'").fetchone())
con.row_factory = sqlite3.Row; r = con.execute("SELECT * FROM cats").fetchone(); print(r["name"], r[2], r.keys(), len(r), tuple(r)[1:])
