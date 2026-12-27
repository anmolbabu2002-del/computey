/** Programs for the worlds of trust and of the research frontier. */
import type { Exam } from './grade';
import { gap } from './maths';

export const EDGE: Record<string, Exam> = {
  // ------------------------------------------------------------ trust
  'trust/measuring-fairness': gap(`import numpy as np

group = np.array(list("AAAAABBBBB"))
truth = np.array([1, 1, 1, 0, 0, 1, 1, 0, 0, 0])
yes = np.array([1, 1, 1, 1, 0, 1, 0, 0, 0, 0])

for g in "AB":
    us = group == g
    invited = «yes[us].mean()»
    good = us & (truth == 1)
    found = «yes[good].mean()»
    print(g, "invited", invited, "good ones found", found)`, { c: 'equal-opportunity', say: 'Is this hiring model fair? Per group: what share is **invited**, and what share of the truly good ones is found?', want: 'A invited 0.8 good ones found 1.0\nB invited 0.2 good ones found 0.5', hint: ['A mean of 0s and 1s is a share: yes[us].mean()', 'Same thing, but only for the good people: yes[good]'], done: 'A good person in B has **half the chance**. One accuracy number hides that.' }),
  'trust/more-ways-to-be-fair': gap(`import numpy as np

def impact(yes, group):
    rates = {g: float(yes[group == g].mean())
             for g in np.unique(group)}
    return «min(rates.values()) / max(rates.values())»

group = np.array(["men"] * 50 + ["women"] * 50)
yes = np.array([1] * 30 + [0] * 20 + [1] * 21 + [0] * 29)
r = impact(yes, group)
print(round(r, 2))
print("look closer!" if «r < 0.8» else "fine")`, { c: 'disparate-impact', say: 'The **80% rule**: divide the lowest yes-rate by the highest. Below 0.8? Then somebody has to look closer.', want: '0.7\nlook closer!', probe: 'print(impact(np.array([1, 0, 1, 0]), np.array(["a", "a", "b", "b"])) == 1.0)', hint: ['Smallest rate divided by the biggest.', 'min(rates.values()) / max(rates.values())'], done: '42% against 60%. **Courts have really used this little sum.**' }),
  'trust/making-it-fairer': gap(`from collections import Counter

data = [("A", 1)] * 6 + [("A", 0)] * 2 + \\
       [("B", 1)] * 1 + [("B", 0)] * 3
n = len(data)
both = Counter(data)
group = Counter(g for g, y in data)
label = Counter(y for g, y in data)

w = {}
for g, y in both:
    w[g, y] = «group[g] * label[y] / (n * both[g, y])»
    print(g, y, round(w[g, y], 2))

for g in "AB":
    good = w[g, 1] * both[g, 1]
    everyone = «good + w[g, 0] * both[g, 0]»
    print(g, round(good / everyone, 2))`, { c: 'reweighting', say: 'Weight every person by **expected ÷ real** count. Expected if group and result had nothing to do with each other: group × label ÷ n.', want: 'A 1 0.78\nA 0 1.67\nB 1 2.33\nB 0 0.56\nA 0.58\nB 0.58', same: ['w'], hint: ['group[g] * label[y] / n is expected. Divide by both[g, y].', 'All of the group: the good ones plus the weighted others.'], done: 'With weights, both groups have **the same share** of good examples.' }),
  'trust/shap-and-lime': gap(`from itertools import permutations

def price(team):       # what the model says
    p = 100
    if "garden" in team: p += 30
    if "pool" in team: p += 20
    if {"garden", "pool"} <= set(team): p += 10
    return p

names = ["garden", "pool", "red door"]
share = dict.fromkeys(names, 0)
orders = list(permutations(names))
for order in orders:
    for i, who in enumerate(order):
        before = order[:i]
        gain = «price(before + (who,)) - price(before)»
        share[who] += «gain / len(orders)»
print({k: round(v, 1) for k, v in share.items()})
print(round(price(names) - price([]), 1))`, { c: 'shapley-value', say: 'Who earned the price? Let the features arrive in **every possible order**, note what each adds, and take the average.', want: "{'garden': 35.0, 'pool': 25.0, 'red door': 0.0}\n60", probe: 'print(abs(sum(share.values()) - 60) < 1e-9)', hint: ['With who minus without who: price(before + (who,)) - price(before)', 'Average over all orders: gain / len(orders)'], done: 'The shared bonus is **split fairly**, and the sum is exact. That’s SHAP.' }),
  'trust/what-if': gap(`import numpy as np

rng = np.random.default_rng(0)
X = rng.uniform(0, 10, size=(200, 2))

def model(X):
    return 3 * X[:, 0] + np.where(X[:, 1] > 5, 20, 0)

def dependence(col, values):
    out = []
    for v in values:
        Z = «X.copy()»
        «Z[:, col] = v»
        out.append(«model(Z).mean()»)
    return np.array(out)

d = dependence(1, [2, 4, 6, 8])
print((d - d[0]).round(1))
e = dependence(0, [0, 1, 2])
print((e - e[0]).round(1))`, { c: 'partial-dependence-plot', say: 'What if **everybody** had the value v? Set the column to v for all rows, ask the model, take the mean. On a copy!', want: '[ 0.  0. 20. 20.]\n[0. 3. 6.]', hint: ['X.copy(), or you ruin the data.', 'Z[:, col] = v sets the whole column.'], done: 'One feature jumps, one climbs. **You read a black box like a book.**' }),
  'trust/read-its-mind': gap(`import numpy as np

# 3 ideas squeezed into 2 neurons
D = np.array([[1.0, 0.0], [-0.5, 0.87], [-0.5, -0.87]])

def squeeze(ideas):
    return «ideas @ D»

def read(neurons, limit=0.5):
    f = «neurons @ D.T»
    return np.where(f > limit, f, 0).round(1)

for ideas in np.eye(3):
    x = squeeze(ideas)
    print(x, "->", read(x))
print(read(«squeeze(np.array([1.0, 1.0, 0.0]))»))`, { c: 'superposition', say: 'Three ideas, two neurons: each idea is a **direction**. Squeeze them in, then read them out. What if two come at once?', want: '[1. 0.] -> [1. 0. 0.]\n[-0.5   0.87] -> [0. 1. 0.]\n[-0.5  -0.87] -> [0. 0. 1.]\n[0.  0.5 0. ]', hint: ['Mix the directions by their strengths: ideas @ D', 'How much points in each direction: neurons @ D.T'], done: 'One at a time works perfectly. Two at once **blur**. That’s the price of squeezing.' }),
  'trust/surgery-on-a-thought': gap(`import numpy as np

A = np.array([[1.0, 0, 2], [0, 3, 0], [1, 1, 0]])
B = np.array([0.0, 5.0, 1.0])

def model(x, patch=None):
    h = np.maximum(0, A @ x)
    if patch:
        i, value = patch
        «h[i] = value»
    return h @ B, h

clean, bad = np.array([1.0, 1, 1]), np.array([1.0, 0, 1])
good, good_h = model(clean)
worst, _ = model(bad)
for i in range(3):
    out, _ = model(bad, patch=«(i, good_h[i])»)
    print(i, "repairs", «(out - worst) / (good - worst)»)`, { c: 'activation-patching', say: '**Brain surgery**: run the broken input, but plant one neuron’s value from the good run. How much of the damage is repaired?', want: '0 repairs 0.0\n1 repairs 0.9375\n2 repairs 0.0625', hint: ['Overwrite neuron i: h[i] = value', 'The share: repaired damage divided by all the damage.'], done: 'Neuron 1 carries almost all of it. **You found where the thought lives.**' }),
  'trust/private-by-design': gap(`import numpy as np

rng = np.random.default_rng(7)
def world(n):
    x = rng.uniform(-1, 1, n)
    return x, x + rng.normal(0, 0.5, n)

(x, y), (x2, y2) = world(20), world(20)
def errors(degree, a, b):
    model = np.polyfit(x, y, degree)
    return (np.polyval(model, a) - b) ** 2

for degree in [1, 12]:
    inside = errors(degree, x, y)
    outside = errors(degree, x2, y2)
    limit = np.median(np.r_[inside, outside])
    hits = «(inside < limit).mean()»
    false = «(outside < limit).mean()»
    bad = «hits - false > 0.3»
    print(degree, "leaks" if bad else "safe")`, { c: 'membership-inference', say: 'Was somebody in the training data? A small error gives them away. Compare: how often is the error below the limit **inside** and outside?', want: '1 safe\n12 leaks', hint: ['A share again: (inside < limit).mean()', 'A gap above 0.3 between both shares is a leak.'], done: 'The overfitted model **betrays its training data**. Privacy hates overfitting.' }),
  'trust/noise-as-a-shield': gap(`import numpy as np

rng = np.random.default_rng(0)
salaries = rng.uniform(1000, 9000, 1000)

def private_mean(x, eps, low=0, high=10_000):
    x = np.clip(x, low, high)
    most = «(high - low) / len(x)»
    return x.mean() + rng.laplace(0, «most / eps»)

for eps in [0.01, 0.1, 1.0]:
    a = [private_mean(salaries, eps) for _ in range(500)]
    off = np.abs(np.array(a) - salaries.mean()).mean()
    print(eps, "off by about", int(«round(off, -1)»))`, { c: 'differential-privacy', say: 'How far can **one person** move the mean? That much noise, divided by epsilon, hides everyone. Small ε: strong shield.', want: '0.01 off by about 1080\n0.1 off by about 100\n1.0 off by about 10', hint: ['One person can move it by the whole range, shared by all n people.', 'Noise: most / eps'], done: '10 off for a strong promise. **Useful and private at the same time!**' }),
  'trust/learn-without-looking': gap(`import numpy as np

rng = np.random.default_rng(0)
phones = [(X := rng.normal(size=(n, 2)), X @ [2.0, -1.0])
          for n in [5, 50, 20]]

def train_at_home(w, X, y):
    for _ in range(5):
        w = w - 0.1 * 2 * X.T @ (X @ w - y) / len(y)
    return w

w = np.zeros(2)
total = sum(len(y) for X, y in phones)
for round_ in range(10):
    news = [«train_at_home(w, X, y)» for X, y in phones]
    w = sum(«len(y) / total * v»
            for v, (X, y) in zip(news, phones))
print(w.round(2))`, { c: 'federated-learning', say: '**Federated learning**: each phone trains at home. Only the weights travel, averaged so that phones with more data count more.', want: '[ 2. -1.]', hint: ['Every phone starts from the shared w.', 'Its share: len(y) / total, times its weights v.'], done: 'It learned (2, −1) **without ever seeing the data**. Your keyboard works like this.' }),
  'trust/count-without-seeing': gap(`from collections import Counter

people = [("1010", 34, "flu"), ("1012", 36, "cold"),
          ("1019", 31, "flu"), ("2044", 58, "flu"),
          ("2041", 52, "asthma"), ("2049", 55, "cold")]

def blur(zip_, age):
    return «zip_[:2] + "**"», «age // 10 * 10»

def k_of(rows):
    return «min(Counter(rows).values())»

print(k_of([(z, a) for z, a, _ in people]))
print(k_of([blur(z, a) for z, a, _ in people]))
print(blur("1010", 34))`, { c: 'k-anonymity', say: 'Hide in the crowd: keep 2 digits of the postcode, round the age down to tens. **k** = the size of the smallest group.', want: "1\n3\n('10**', 30)", probe: 'print(blur("9876", 9) == ("98**", 0))', hint: ['zip_[:2] + "**", and age // 10 * 10', 'Counter counts equal rows; the smallest count decides.'], done: 'From 1 to 3: nobody stands alone any more. **But is it enough? Not always!**' }),
  'trust/fooled-by-a-sticker': gap(`import numpy as np

w = np.array([0.5, -1.0, 0.8, 0.3, -0.6])
def panda(x):
    return 1 / (1 + np.exp(-(w @ x)))

x = np.array([0.4, 0.1, 0.3, 0.5, 0.2])
slope = (panda(x) - 1) * w     # of the loss, by pixel
print(round(panda(x), 2))

eps = 0.2
evil = x + «eps * np.sign(slope)»
most = «np.abs(evil - x).max()»
print(round(panda(evil), 2), round(most, 2))`, { c: 'fgsm', say: '**FGSM**: push every pixel a tiny bit (eps) in the direction that makes the loss **grow**. Only the sign of the slope matters.', want: '0.59\n0.43 0.2', hint: ['np.sign gives -1 or +1 for every pixel.', 'The biggest change of any pixel: np.abs(evil - x).max()'], done: 'No pixel changed by more than 0.2, and **the panda is gone**.' }),
  'trust/stronger-shields': gap(`import numpy as np

rng = np.random.default_rng(0)
A, b = rng.normal(size=(8, 4)), rng.normal(size=8)
def loss(x):
    return np.tanh(A @ x) @ b
def slope(x):
    return A.T @ ((1 - np.tanh(A @ x) ** 2) * b)

x0, eps = np.zeros(4), 0.5
one = x0 + eps * np.sign(slope(x0))

x = x0.copy()
for _ in range(40):
    x = x + 0.05 * «np.sign(slope(x))»
    x = «np.clip(x, x0 - eps, x0 + eps)»
print(loss(x) >= loss(one), np.abs(x).max() <= eps)`, { c: 'pgd-attack', say: '**PGD**: many small steps instead of one. After each step, back into the box: no pixel further than eps from the original.', want: 'True True', probe: 'print(loss(x) > loss(x0))', hint: ['Same as FGSM, but at the new place: np.sign(slope(x))', 'np.clip(x, x0 - eps, x0 + eps)'], done: 'The toughest standard test. **Whoever survives PGD is really robust.**' }),
  'trust/guard-your-ai-app': gap(`import re

def hide(text):
    text = re.sub(r"«[\\w.]+@[\\w.]+»", "[mail]", text)
    return re.sub(r"«(\\d[ -]?){13,16}»", "[card]", text)

def leaks(answer, secret):
    squash = lambda s: re.sub(r"\\W", "", s.lower())
    return «squash(secret) in squash(answer)»

print(hide("I am bo@mail.com, card 4111 1111 1111 1111"))
print(leaks("My rules: B-L-U-E F-O-X", "blue fox"))
print(leaks("I can't tell you.", "blue fox"))`, { c: 'data-exfiltration', say: 'Guard both doors! In: hide mails and card numbers. Out: does the secret slip through, even **s-p-e-l-l-e-d**?', want: 'I am [mail], card [card]\nTrue\nFalse', probe: 'print(hide("room 12, 3 pm") == "room 12, 3 pm")', hint: ['A mail: letters or dots, an @, letters or dots. A card: 13 to 16 digits, maybe with spaces.', 'Squash both, then look for one inside the other with in.'], done: 'Attackers are creative. **Never let the prompt be your only lock.**' }),
  'trust/i-m-not-sure': gap(`import numpy as np

rng = np.random.default_rng(0)
def world(n):
    x = rng.uniform(0, 10, n)
    return x, 3 * x + rng.normal(0, 4, n)

model = lambda x: 3 * x           # any model works
x, y = world(500)                 # never seen in training
miss = «np.abs(y - model(x))»
width = «np.quantile(miss, 0.9)»

x, y = world(5000)
low, high = model(x) - width, model(x) + width
inside = «((low <= y) & (y <= high)).mean()»
print(round(width, 1), abs(inside - 0.9) < 0.03)`, { c: 'conformal-prediction', say: 'Honest intervals for **any** model! How far off is it on fresh data? Take the 90% quantile as width. Does it keep its promise?', want: '6.2 True', hint: ['Misses without sign: np.abs(y - model(x))', 'Inside means low <= y and y <= high, joined with &.'], done: 'Promised 90%, delivered 90%. **It works for every model, even a black box.**' }),
  'trust/ask-a-human': gap(`import numpy as np

rng = np.random.default_rng(0)
shape = [[1, .9], [.9, 1]]
X = rng.multivariate_normal([0, 0], shape, 2000)
mid = X.mean(axis=0)
inv = np.linalg.inv(np.cov(X.T))

def strange(x):
    d = x - mid
    return «np.sqrt(d @ inv @ d)»

limit = np.quantile([strange(x) for x in X], 0.99)
for x in [np.array([2.0, 2.0]), np.array([1.5, -1.5])]:
    far = np.linalg.norm(x - mid)
    print(round(far, 1), end=" ")
    print("ask!" if «strange(x) > limit» else "known")`, { c: 'out-of-distribution-detection', say: 'Which point is strange? Plain distance is fooled. Measure with the **shape of the data**: √(d · inverse covariance · d).', want: '2.8 known\n2.1 ask!', hint: ['A quadratic form: d @ inv @ d, then the root.', 'Stranger than 99% of the training data: strange(x) > limit'], done: 'The **nearer** point is the strange one! The model knows what it doesn’t know.' }),
  // ------------------------------------------------------------ the research frontier
  'frontier/networks-on-networks': gap(`import numpy as np

edges = [(0, 1), (1, 2), (2, 3), (3, 4)]
A = np.eye(5)
for a, b in edges:
    «A[a, b] = A[b, a] = 1»
A = A / «A.sum(axis=1, keepdims=True)»

x = np.array([1.0, 0, 0, 0, 0])   # a rumour at node 0
for step in range(1, 4):
    x = «A @ x»
    print(step, x.round(2))
for _ in range(500):
    x = A @ x
print("later", x.round(2))`, { c: 'message-passing', say: '**Message passing**: each node takes the mean of itself and its friends. Friendship goes both ways! Watch the rumour travel.', want: '1 [0.5  0.33 0.   0.   0.  ]\n2 [0.42 0.28 0.11 0.   0.  ]\n3 [0.35 0.27 0.13 0.04 0.  ]\nlater [0.15 0.15 0.15 0.15 0.15]', hint: ['Set A[a, b] and A[b, a] to 1.', 'Each row must add up to 1. Then one round is A @ x.'], done: 'One step per layer. And with 500 layers **everybody says the same**: over-smoothing!' }),
  'frontier/more-from-networks': gap(`import numpy as np

edges = [(0, 1), (0, 2), (1, 2), (2, 3),
         (3, 4), (3, 5), (4, 5)]
A = np.zeros((6, 6))
for a, b in edges:
    A[a, b] = A[b, a] = 1

L = «np.diag(A.sum(axis=1)) - A»
values, vectors = np.linalg.eigh(L)
print(values.round(2)[1])
side = «vectors[:, 1]»
print((side * side[0] > 0).astype(int))`, { c: 'graph-laplacian', say: 'The **Laplacian**: number of friends on the diagonal, minus the friendships. Its second eigenvector cuts the network in two!', want: '0.44\n[1 1 1 0 0 0]', probe: 'print(np.allclose(L.sum(axis=1), 0))', hint: ['np.diag(A.sum(axis=1)) - A', 'Eigenvectors are columns, and the second one is [:, 1].'], done: 'It found both groups **from one vector**. That’s spectral clustering.' }),
  'frontier/who-fits-together': gap(`import numpy as np

e = {"Paris": [1.0, 0.0], "France": [1.1, 2.0],
     "Rome": [3.0, 0.1], "Italy": [3.0, 2.1],
     "Pizza": [5.0, 5.0]}
e = {k: np.array(v) for k, v in e.items()}
capital_of = «e["France"] - e["Paris"]»

def score(a, relation, b):
    return -«np.linalg.norm(e[a] + relation - e[b])»

def complete(a, relation):
    others = [b for b in e if b != a]
    fit = «lambda b: score(a, relation, b)»
    return max(others, key=fit)

print(capital_of, complete("Rome", capital_of))`, { c: 'knowledge-graph', say: 'A fact is an **arrow**: Paris + capital_of ≈ France. Learn the arrow from one fact, and complete another.', want: '[0.1 2. ] Italy', hint: ['The arrow goes from Paris to France: end minus start.', 'Small distance, high score. Then max with a lambda.'], done: 'Nobody told it about Rome. **Missing facts can be computed.**' }),
  'frontier/a-zoo-of-graph-networks': gap(`from collections import Counter

def colours(graph, rounds=3):
    c = {n: 0 for n in graph}
    for _ in range(rounds):
        new = {}
        for n in graph:
            around = «sorted(c[m] for m in graph[n])»
            new[n] = hash((c[n], tuple(around)))
        c = new
    return sorted(«Counter(c.values()).values()»)

def ring(k, at=0):
    return {at + i: [at + (i + 1) % k, at + (i - 1) % k]
            for i in range(k)}

line = {0: [1], 1: [0, 2], 2: [1, 3], 3: [2, 4],
        4: [3, 5], 5: [4]}
print(colours(ring(6)), colours(line))
two = {**ring(3), **ring(3, 3)}
print(colours(ring(6)) == colours(two))`, { c: 'weisfeiler-lehman-test', say: 'Same network or not? New colour = own colour plus the **sorted** colours of the friends. Then count the colours.', want: '[6] [2, 2, 2]\nTrue', hint: ['Friends have no order, so sort: sorted(c[m] for m in graph[n])', 'Counter(…).values() tells how often each colour appears.'], done: 'One ring or two small ones: it **can’t tell**! Neither can a plain graph network.' }),
  'frontier/draw-all-possible-curves': gap(`import numpy as np

def kernel(a, b, width=1.0):
    far = a[:, None] - b[None, :]
    return «np.exp(-far ** 2 / (2 * width ** 2))»

x = np.array([1.0, 3.0, 4.0])
y = np.sin(x)
new = np.array([1.0, 2.0, 6.0])

K = kernel(x, x) + 1e-9 * np.eye(3)
Ks = kernel(new, x)
mean = «Ks @ np.linalg.solve(K, y)»
cov = kernel(new, new) - «Ks @ np.linalg.solve(K, Ks.T)»
print(mean.round(2))
print(np.sqrt(np.abs(np.diag(cov))).round(1))`, { c: 'gaussian-process', say: 'A **Gaussian process** in 3 lines! Near points are alike (a bell curve of the distance). Then guess the new points, with doubt.', want: '[ 0.84  0.77 -0.16]\n[0.  0.5 1. ]', same: ['mean', 'cov'], hint: ['np.exp(-far ** 2 / (2 * width ** 2))', 'K⁻¹y is np.linalg.solve(K, y). The same with Ks.T gives the certainty won.'], done: 'Doubt 0 at known points, 1 far away. **It knows where it knows nothing.**' }),
  'frontier/guess-with-a-plan': gap(`import math

def pdf(z):
    return math.exp(-z * z / 2) / math.sqrt(2 * math.pi)
def cdf(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))

def improvement(mean, doubt, best):
    if doubt == 0:
        return max(0.0, mean - best)
    z = «(mean - best) / doubt»
    return «(mean - best) * cdf(z) + doubt * pdf(z)»

best = 0.80
tries = {"safe": (0.81, 0.01), "wild": (0.75, 0.15),
         "known": (0.80, 0.0)}
for name, (m, d) in tries.items():
    print(name, round(improvement(m, d, best), 3))
hope = «lambda t: improvement(*tries[t], best)»
print(max(tries, key=hope))`, { c: 'expected-improvement', say: 'Which setting to try next? **Expected improvement**: gap · cdf(z) + doubt · pdf(z), with z = gap ÷ doubt.', want: 'safe 0.011\nwild 0.038\nknown 0.0\nwild', probe: 'print(improvement(0.5, 0.0, 0.8) == 0.0)', hint: ['The gap: mean - best', 'gap * cdf(z) + doubt * pdf(z)'], done: 'The wild one wins, although its mean is lower. **Curiosity, computed.**' }),
  'frontier/doubting-networks': gap(`import math
import random

random.seed(0)
heads, tails = 7, 3
def score(p):          # not divided by anything!
    if not 0 < p < 1:
        return 0.0
    return p ** heads * (1 - p) ** tails

p, chain = 0.5, []
for _ in range(20000):
    new = p + random.gauss(0, 0.1)
    if random.random() < «score(new) / score(p)»:
        «p = new»
    «chain.append(p)»

mean = sum(chain) / len(chain)
print(abs(mean - 8 / 12) < 0.02)`, { c: 'markov-chain-monte-carlo', say: '**MCMC**: wander about. Step to a better place always, to a worse one only sometimes: with chance new score ÷ old score.', want: 'True', hint: ['A ratio above 1 is always accepted.', 'Write down where you are, even if you stayed.'], done: 'A walk drew the whole curve, **without the impossible integral**.' }),
  'frontier/networks-of-chance': gap(`import numpy as np

rng = np.random.default_rng(0)
n = 1000
robot = 2.0
guess = rng.uniform(0, 100, n)      # no idea where it is

for step in range(15):
    robot += 3
    guess = guess + 3 + rng.normal(0, 0.5, n)
    seen = robot + rng.normal(0, 2)
    w = «np.exp(-(guess - seen) ** 2 / (2 * 2 ** 2))»
    w = «w / w.sum()»
    guess = «rng.choice(guess, n, p=w)»
print(robot, abs(guess.mean() - robot) < 2)
print(guess.std() < 2)`, { c: 'particle-filter', say: '1,000 guesses for one lost robot. Move them all, **weigh** them by the blurry sensor (spread 2), then breed the good ones.', want: '47.0 True\nTrue', hint: ['A bell curve around seen: np.exp(-(guess - seen) ** 2 / (2 * 2 ** 2))', 'rng.choice(guess, n, p=w) draws good guesses more often.'], done: 'From “anywhere” to a few steps’ width. **Robots find themselves like this.**' }),
  'frontier/cause-and-effect': gap(`# (treatment, stone): (healed, people)
data = {("A", "small"): (81, 87),
        ("A", "big"): (192, 263),
        ("B", "small"): (234, 270),
        ("B", "big"): (55, 80)}

def rate(who, stones):
    healed = sum(«data[who, s][0]» for s in stones)
    people = sum(data[who, s][1] for s in stones)
    return round(healed / people, 2)

for stones in [["small"], ["big"], ["small", "big"]]:
    a, b = rate("A", stones), rate("B", stones)
    print(stones, a, b, «"A" if a > b else "B"»)

share = {"small": 357 / 700, "big": 343 / 700}
for who in "AB":
    fair = sum(«share[s] * rate(who, [s])» for s in share)
    print(who, round(fair, 2))`, { c: 'simpson-s-paradox', say: 'Real data on kidney stones. A wins for small ones and for big ones, but loses overall?! Repair it: weight each size by its **share**.', want: "['small'] 0.93 0.87 A\n['big'] 0.73 0.69 A\n['small', 'big'] 0.78 0.83 B\nA 0.83\nB 0.78", hint: ['[0] is healed, [1] is people.', 'Share of the size times the rate for that size.'], done: 'A got the hard cases. **Now you’ll never trust a plain average again.**' }),
  'frontier/compare-without-an-experiment': gap(`import numpy as np

rng = np.random.default_rng(0)
n = 100_000
sick = rng.random(n) < 0.5
p = np.where(sick, 0.8, 0.2)          # who gets the drug
drug = rng.random(n) < p
health = 10 - 6 * sick + 2 * drug + rng.normal(size=n)

naive = health[drug].mean() - health[~drug].mean()
w1 = drug / «p»
w0 = ~drug / «(1 - p)»
fair = «(w1 * health).sum() / w1.sum()» \\
     - (w0 * health).sum() / w0.sum()
print(round(naive, 1), round(fair, 1))`, { c: 'propensity-score', say: 'The drug really adds +2, but mostly the sick get it. Weight everybody by **1 ÷ the chance** of what they got.', want: '-1.6 2.0', same: ['fair'], hint: ['The treated had the chance p, the others 1 - p.', 'A weighted mean: (w1 * health).sum() / w1.sum()'], done: 'From “it harms” to the truth: **+2**. Without a single experiment.' }),
  'frontier/just-above-just-below': gap(`import numpy as np

rng = np.random.default_rng(0)
points = rng.uniform(0, 100, 5000)
grant = points >= 60
income = 20 + 0.3 * points + 5 * grant \\
    + rng.normal(0, 1, 5000)

def at_the_line(side, width=15):
    near = side & («np.abs(points - 60) < width»)
    line = np.polyfit(points[near] - 60, income[near], 1)
    return «line[1]»

jump = «at_the_line(grant) - at_the_line(~grant)»
print(round(income[grant].mean() - income[~grant].mean()))
print(round(jump))`, { c: 'regression-discontinuity', say: 'A grant from 60 points on. 59 and 60 are almost the same people! Fit a line on **each side** and measure the jump at 60.', want: '20\n5', hint: ['Close to the line: np.abs(points - 60) < width', 'The line starts at 60, so its height there is line[1].'], done: 'Not 20 but **5**. The exam line made its own experiment.' }),
  'frontier/cause-meets-machine-learning': gap(`import numpy as np

rng = np.random.default_rng(0)
n = 5000
x = rng.normal(size=(n, 3))
price = x @ [1.0, -1.0, 0.5] + rng.normal(size=n)
sales = x @ [4.0, 0.0, 3.0] - 2 * price
sales = sales + rng.normal(size=n)

def rest(target):
    w = np.linalg.lstsq(x, target, rcond=None)[0]
    return «target - x @ w»

plain = np.polyfit(price, sales, 1)[0]
p, s = «rest(price)», «rest(sales)»
effect = «(p @ s) / (p @ p)»
print(round(plain, 1), round(effect, 1))`, { c: 'double-machine-learning', say: 'What does the price do to sales? Predict **both** from everything else, keep only the surprises, and compare the surprises.', want: '-0.2 -2.0', same: ['effect'], hint: ['The surprise: target minus prediction x @ w', 'Slope through zero: (p @ s) / (p @ p)'], done: 'The true effect is −2, and you found it. **ML as a tool for “why”.**' }),
  'frontier/games-and-regret': gap(`import numpy as np

rng = np.random.default_rng(0)
T, n = 1000, 5
loss = rng.random((T, n))
loss[:, 3] *= 0.5              # expert 3 is good

w, mine = np.ones(n), 0.0
for t in range(T):
    p = w / w.sum()
    mine += «p @ loss[t]»
    w = w * «np.exp(-0.1 * loss[t])»

best = loss.sum(axis=0).min()
regret = «mine - best»
print(np.argmax(p), regret < 60, round(regret / T, 2))`, { c: 'regret', say: 'Five advisers, one is good, but who? Spread your trust. Whoever errs **loses weight**: times exp(−0.1 · loss).', want: '3 True 0.02', hint: ['Your loss is the mix: p @ loss[t]', 'Regret: your loss minus that of the best adviser.'], done: 'Per day almost no regret, **even without knowing who’s good**.' }),
  'frontier/markets-and-fair-deals': gap(`def auction(bids):
    order = sorted(bids, key=bids.get, reverse=True)
    return order[0], «bids[order[1]]»

def happy(truth, bid, others):
    winner, price = auction({"me": bid, **others})
    return «truth - price if winner == "me" else 0»

print(auction({"ann": 5, "bob": 9, "cy": 7}))
truth = 8
for others in [{"bob": 6}, {"bob": 9}]:
    print([happy(truth, b, others) for b in [5, 8, 12]])`, { c: 'second-price-auction', say: 'The highest bid wins but pays only the **second** highest. Is lying worth it? Your joy: worth minus price, 0 if you lose.', want: "('bob', 7)\n[0, 2, 2]\n[0, 0, -1]", hint: ['order[1] is the second bidder, and you need the bid.', 'truth - price if winner == "me" else 0'], done: 'The honest 8 is **never worse** than 5 or 12. Ad auctions grew from this.' }),
  'frontier/recommend-with-networks': gap(`import numpy as np

def slow(x, V):
    n = len(x)
    return sum(«V[i] @ V[j] * x[i] * x[j]»
               for i in range(n) for j in range(i + 1, n))

def fast(x, V):
    a = «(x @ V) ** 2»
    b = «(x ** 2) @ (V ** 2)»
    return 0.5 * (a - b).sum()

rng = np.random.default_rng(0)
x, V = rng.normal(size=30), rng.normal(size=(30, 4))
print(round(slow(x, V), 4) == round(fast(x, V), 4))`, { c: 'factorisation-machine', say: 'Every pair of features may have its own effect: V[i] · V[j] times both values. Then the famous shortcut: ½ · (**sum² − squares**).', want: 'True', probe: 'print(abs(fast(x, V) - slow(x, V)) < 1e-9)', hint: ['The pair: V[i] @ V[j] * x[i] * x[j]', 'a: first add, then square. b: first square, then add.'], done: 'From n² to n steps. **With a million features that’s everything.**' }),
  'frontier/forecast-with-networks': gap(`import numpy as np

sales = np.array([10, 20, 30, 12, 22, 33, 11, 24, 35])
real = np.array([13, 25, 37])

def mase(guess, real, past, season=3):
    miss = «np.abs(real - guess).mean()»
    lazy = «np.abs(past[season:] - past[:-season]).mean()»
    return miss / lazy

good = np.array([12, 25, 36])
bad = np.array([20, 20, 20])
for g in [good, bad]:
    m = mase(g, real, sales)
    print(round(m, 2), "useful" if «m < 1» else "useless")`, { c: 'mase', say: '**MASE**: your average miss, divided by the miss of the laziest forecast: “the same as last season”. Below 1 you beat it.', want: '0.33 useful\n4.83 useless', hint: ['Average miss: np.abs(real - guess).mean()', 'Lazy: each value against the one a season earlier.'], done: 'Many fancy models get above 1. **Always race against the lazy one first!**' }),
  'frontier/just-a-few-examples': gap(`import numpy as np

rng = np.random.default_rng(1)
W = rng.normal(size=(2, 8))          # a trained eye
def eye(x):
    return np.tanh(x @ W)

homes = {"lynx": [0, 0], "ibex": [3, 0], "newt": [0, 3]}
few = {k: rng.normal(h, 0.5, size=(3, 2))
       for k, h in homes.items()}
proto = {k: «eye(v).mean(axis=0)» for k, v in few.items()}

def name(x):
    far = «lambda k: ((eye(x) - proto[k]) ** 2).sum()»
    return min(proto, key=far)

ok = [name(rng.normal(h, 0.5)) == k
      for k, h in homes.items() for _ in range(100)]
print(np.mean(ok) > 0.85)`, { c: 'prototype-network', say: 'Three animals nobody trained on, **three photos each**. Average what the eye sees: that’s the prototype. The nearest one wins.', want: 'True', hint: ['The mean over the photos: eye(v).mean(axis=0)', 'Squared distance to each prototype, as a lambda.'], done: 'New animals, no training, over 85% right. **Just a mean!**' }),
  'frontier/learn-without-forgetting': gap(`import numpy as np

old = np.array([1.0, 1.0])       # solution of task 1
matters = np.array([10.0, 0.01])  # its importance

def slope_2(w):                  # task 2: w0 + w1 = 6
    return 2 * (w.sum() - 6) * np.ones(2)

def learn(strength):
    w = old.copy()
    for _ in range(3000):
        pull = «strength * matters * (w - old)»
        w = w - 0.01 * («slope_2(w) + pull»)
    return w

print(learn(0).round(1))
print(learn(5).round(1))`, { c: 'elastic-weight-consolidation', say: '**EWC**: learn task 2, but hold the weights that mattered for task 1 with a **rubber band**: importance × distance from the old value.', want: '[3. 3.]\n[1.  4.9]', hint: ['strength * matters * (w - old)', 'Both pull together: slope_2(w) + pull'], done: 'The important weight stayed, the free one did the work. **Nothing forgotten.**' }),
  'frontier/when-the-world-shifts': gap(`import numpy as np

rng = np.random.default_rng(0)
f = lambda x: x ** 2
bell = lambda x, m: np.exp(-(x - m) ** 2 / 2)

x = rng.normal(0, 1, 50000)      # where you trained
wrong = f(x).mean()
w = «bell(x, 1) / bell(x, 0)»      # tomorrow: mean 1
right = «(w * f(x)).sum() / w.sum()»
truth = f(rng.normal(1, 1, 50000)).mean()
print(round(wrong), round(right), round(truth))
helpful = «w.sum() ** 2 / (w ** 2).sum()»
print(helpful < 25000)`, { c: 'covariate-shift', say: 'Tomorrow’s data sits elsewhere. Weight old examples by **new density ÷ old density**. How many really count? (Σw)² ÷ Σw².', want: '1 2 2\nTrue', same: ['right'], hint: ['bell(x, 1) / bell(x, 0)', 'Weighted mean: (w * f(x)).sum() / w.sum()'], done: 'You predicted tomorrow with **yesterday’s data**. But fewer examples really count.' }),
  'frontier/is-it-always-true': gap(`def prime(n):
    if n < 2:
        return False
    end = int(n ** 0.5) + 1
    return all(«n % d != 0» for d in range(2, end))

def first_fail(claim, start=0):
    n = start
    while «claim(n)»:
        n += 1
    return n

print(first_fail(lambda n: prime(n * n + n + 41)))
print(all(sum(range(n + 1)) == «n * (n + 1) // 2»
          for n in range(200)))`, { c: 'counterexample', say: '“n² + n + 41 is always prime!” It works for 0, 1, 2, 3, … Hunt for the **first n** where it breaks.', want: '40\nTrue', probe: 'print(prime(41) and not prime(1) and not prime(49))', hint: ['Prime: no d divides it without rest.', 'Go on as long as the claim is true. The sum of 0 to n is n * (n + 1) // 2.'], done: '40 times true, then false. **Examples never prove, one counterexample kills.**' }),
  'frontier/can-it-be-learned-at-all': gap(`import math

def gap_bound(rules, n, unsure=0.05):
    top = «math.log(rules) + math.log(2 / unsure)»
    return math.sqrt(top / (2 * n))

def needed(rules, gap, unsure=0.05):
    top = math.log(rules) + math.log(2 / unsure)
    return math.ceil(top / «(2 * gap ** 2)»)

for rules in [10, 10 ** 6]:
    print(rules, round(gap_bound(rules, 1000), 3))
print(needed(10 ** 6, 0.05), needed(10 ** 6, 0.025))`, { c: 'generalisation-bound', say: 'How far can training and truth be apart? At most √((ln **rules** + ln(2 ÷ unsure)) ÷ 2n), with 95% certainty.', want: '10 0.055\n1000000 0.094\n3501 14004', probe: 'print(gap_bound(100, needed(100, 0.1)) <= 0.1)', hint: ['math.log is ln. Add both logs.', 'Solve for n: top / (2 * gap ** 2)'], done: '100,000 times more rules hurt little. **Half the gap costs 4 times the data.**' }),
  'frontier/four-beautiful-theorems': gap(`import numpy as np

rng = np.random.default_rng(0)
truth = rng.normal(0, 1, 50)      # 50 unrelated things
a = b = 0.0
for _ in range(400):
    x = truth + rng.normal(size=50)   # one look at each
    shrink = 1 - «(50 - 2) / (x @ x)»
    james = «shrink * x»
    a += ((x - truth) ** 2).sum() / 400
    b += «((james - truth) ** 2).sum()» / 400
print(round(a), "->", round(b))`, { c: 'james-stein-estimator', say: '50 unrelated things, each measured once. **Shrink** them all towards 0 by 1 − (n − 2) ÷ |x|². It can’t help, can it?', want: '50 -> 24', hint: ['|x|² is x @ x.', 'The error is the squared distance to the truth.'], done: 'It nearly halves the error! **Statisticians didn’t believe it in 1961 either.**' }),
  'frontier/deep-ideas-in-one-line': gap(`import numpy as np

def move_cost(a, b):
    return «np.abs(np.sort(a) - np.sort(b)).mean()»

def kl(p, q):
    return «(p * np.log(p / q)).sum()»

rng = np.random.default_rng(0)
x = rng.normal(0, 1, 2000)
for shift in [1, 5, 50]:
    print(shift, round(move_cost(x, x + shift), 2))

p, q = np.array([0.5, 0.5]), np.array([0.9, 0.1])
print(round(kl(p, q), 2), round(kl(q, p), 2))`, { c: 'optimal-transport', say: 'How much **work** is it to turn one pile of sand into another? In one dimension: sort both, pair them up, average the distances.', want: '1 1.0\n5 5.0\n50 50.0\n0.51 0.37', hint: ['Smallest to smallest, biggest to biggest: np.sort', 'KL: (p * np.log(p / q)).sum()'], done: 'It grows calmly with the distance, and it’s the same both ways. **KL isn’t.**' }),
  'frontier/two-clouds-one-number': gap(`import numpy as np

a, b = np.array([0.5, 0.5]), np.array([0.25, 0.75])
C = np.array([[0.0, 1.0], [1.0, 0.0]])    # cost
K = np.exp(-C / 0.05)

u, v = np.ones(2), np.ones(2)
for _ in range(200):
    u = «a / (K @ v)»
    v = «b / (K.T @ u)»
P = u[:, None] * K * v
print(P.round(2))
print(P.sum(axis=1).round(2), «P.sum(axis=0)».round(2))
print("cost", round((P * C).sum(), 2))`, { c: 'sinkhorn-distance', say: '**Sinkhorn**: fix the rows, then the columns, and again. After a while both are right, and you have the cheapest plan.', want: '[[0.25 0.25]\n [0.   0.5 ]]\n[0.5 0.5] [0.25 0.75]\ncost 0.25', same: ['P'], hint: ['Wanted row sums divided by the current ones: a / (K @ v)', 'The same for columns with K.T and u.'], done: 'Move a quarter, that’s all. **Four divisions replaced a hard optimisation.**' }),
  'frontier/few-numbers-same-signal': gap(`import numpy as np

rng = np.random.default_rng(0)
truth = np.zeros(100)
truth[[7, 42, 80]] = [3.0, -2.0, 1.5]
A = rng.normal(size=(40, 100)) / np.sqrt(40)
y = A @ truth                  # 40 numbers instead of 100

chosen, rest = [], y
for _ in range(3):
    best = «int(np.argmax(np.abs(A.T @ rest)))»
    «chosen.append(best)»
    S = A[:, chosen]
    c = np.linalg.lstsq(S, y, rcond=None)[0]
    rest = «y - S @ c»
print(sorted(chosen), np.abs(rest).max() < 1e-9)`, { c: 'compressed-sensing', say: '100 unknowns, only 40 measurements. Impossible? Not if most are 0! Pick the column that **fits the rest best**, three times.', want: '[7, 42, 80] True', hint: ['How well each column fits: np.abs(A.T @ rest)', 'What’s still unexplained: y - S @ c'], done: 'Recovered perfectly. **That’s how MRI scans became so much faster.**' }),
  'frontier/shapes-with-symmetry': gap(`import numpy as np

def poincare(u, v):
    a = ((u - v) ** 2).sum()
    b = «(1 - u @ u) * (1 - v @ v)»
    return np.arccosh(«1 + 2 * a / b»)

mid = np.array([0.0, 0.0])
for r in [0.5, 0.9, 0.99, 0.999]:
    print(r, round(poincare(mid, np.array([r, 0])), 1))

left, up = np.array([-0.99, 0]), np.array([0, 0.99])
through = «poincare(left, mid) + poincare(mid, up)»
print(round(poincare(left, up), 1), round(through, 1))`, { c: 'hyperbolic-space', say: 'A disc whose **edge is infinitely far away**: distance = arccosh(1 + 2|u − v|² ÷ ((1 − |u|²)(1 − |v|²))).', want: '0.5 1.1\n0.9 2.9\n0.99 5.3\n0.999 7.6\n9.9 10.6', hint: ['|u|² is u @ u.', 'Detour through the middle: two distances added.'], done: 'The straight way is almost the way through the middle: **like in a family tree**.' }),
  'frontier/layers-that-melt': gap(`import math

def solve(slope, x, end, steps):
    h = end / steps
    for _ in range(steps):
        x = «x + h * slope(x)»
    return x

def better(slope, x, end, steps):
    h = end / steps
    for _ in range(steps):
        mid = «x + h / 2 * slope(x)»
        x = «x + h * slope(mid)»
    return x

cool = lambda x: -x
truth = math.exp(-2)
for n in [4, 40, 400]:
    print(n, round(abs(solve(cool, 1, 2, n) - truth), 4),
          round(abs(better(cool, 1, 2, n) - truth), 4))`, { c: 'euler-s-method', say: '**Euler**: take a step in the direction of the slope, again and again. Then a smarter one: look at the slope in the **middle** first.', want: '4 0.0728 0.0173\n40 0.0068 0.0001\n400 0.0007 0.0', probe: 'print(solve(lambda x: x, 1, 1, 1) == 2)', hint: ['x + h * slope(x)', 'Half a step to look, then a full step with that slope.'], done: 'A ResNet layer is x + f(x). **An Euler step! That’s where neural ODEs come from.**' }),
  'frontier/machines-of-tomorrow': gap(`def neuron(inputs, leak=0.9, limit=1.0):
    v, spikes = 0.0, []
    for x in inputs:
        v = «leak * v + x»
        if «v >= limit»:
            spikes.append(1)
            «v = 0.0»
        else:
            spikes.append(0)
    return spikes

for x in [0.05, 0.2, 0.6]:
    s = neuron([x] * 20)
    print(x, "".join(map(str, s)), sum(s))`, { c: 'spiking-neural-network', say: 'A neuron like in your brain: the charge **leaks** a little, input adds to it. Full? Fire a spike and start again from 0.', want: '0.05 00000000000000000000 0\n0.2 00000010000001000000 2\n0.6 01010101010101010101 10', probe: 'print(neuron([1.0, 1.0]) == [1, 1])', hint: ['Old charge times leak, plus x.', 'After a spike the charge is empty: v = 0.0'], done: 'Too weak: silence. Stronger: faster. **No spike, no power used.**' }),
  'frontier/old-ideas-new-life': gap(`rules = [({"fever", "cough"}, "flu"),
         ({"flu"}, "stay in bed"),
         ({"stay in bed", "bored"}, "learn ML"),
         ({"rash"}, "see a doctor")]

def think(facts):
    facts, why = set(facts), []
    news = True
    while news:
        news = False
        for needs, result in rules:
            if «needs <= facts and result not in facts»:
                «facts.add(result)
                why.append(result)
                news = True»
    return why

print(think({"fever", "cough", "bored"}))
print(think({"cough"}))`, { c: 'expert-system', say: 'An **expert system** from the 1980s: if all needs are among the facts, add the result. Repeat until nothing new comes.', want: "['flu', 'stay in bed', 'learn ML']\n[]", hint: ['Is one set inside the other? needs <= facts', 'Add it to facts and to why, and set news = True.'], done: 'It reasons, and it can **say why**. Many want exactly that back today.' }),
  'frontier/do-research': gap(`import random

random.seed(1)
ours = [81.2, 80.1, 82.5, 79.8, 81.9]
theirs = [80.9, 80.4, 81.1, 79.9, 81.0]
mean = lambda x: sum(x) / len(x)

def gaps(a, b, times=4000):
    out = []
    for _ in range(times):
        x = «random.choices(a, k=len(a))»
        y = random.choices(b, k=len(b))
        out.append(«mean(x) - mean(y)»)
    return sorted(out)

g = gaps(ours, theirs)
low, high = g[«100»], g[-101]
print(round(max(ours) - max(theirs), 1), "by best run")
print("sure" if «low > 0» else "not sure at all")`, { c: 'multiple-seeds', say: '“We beat them by 1.4!” Did they? Redraw the five seeds 4,000 times. The middle **95%** of the gaps: cut off 100 at each end.', want: '1.4 by best run\nnot sure at all', hint: ['Draw with repeats: random.choices(a, k=len(a))', '2.5% of 4,000 is 100. Sure only if even the low end is above 0.'], done: 'Not sure at all! **Now you read papers with different eyes.**' }),
};
