/** Programs for the maths worlds: vectors, slopes, chance. Everything between « and » is left for the learner. */
import type { Exam } from './grade';

const CUT = /«([\s\S]*?)»/g;
/** The note that marks a gap of several lines. */
export const HERE = 'your code here';
/** One program holds both the task and its solution. A gap over several lines becomes a note. */
export const gap = (src: string, o: Omit<Exam, 'start' | 'sol'>): Exam => ({ ...o, sol: src.replace(CUT, '$1'), start: src.replace(CUT, (_, a: string) => (a.includes('\n') ? '# ' + HERE + ` (${a.split('\n').length} lines)` : '____')) });

export const MATHS: Record<string, Exam> = {
  // ------------------------------------------------------------ vectors and matrices
  'linalg/how-long-is-an-arrow': gap(`import numpy as np

def length(v):
    return «np.sqrt((v ** 2).sum())»

def unit(v):
    return «v / length(v)»

v = np.array([3.0, 4.0])
print(length(v), unit(v))`, { c: 'l2-norm', say: 'Measure arrows! `length`: square, add up, take the root. `unit`: the same direction, but exactly **1** long.', want: '5.0 [0.6 0.8]', probe: 'print(abs(length(np.array([1.0, 2.0, 2.0])) - 3) < 1e-9)\nprint(abs(length(unit(np.array([5.0, -7.0, 1.0]))) - 1) < 1e-9)', hint: ['v ** 2 squares every number, .sum() adds them, np.sqrt takes the root.', 'unit: divide v by its own length.'], done: 'Pythagoras for **any number of dimensions**, in one line.' }),
  'linalg/the-dot-product': gap(`def dot(a, b):
    total = 0
    for x, y in zip(a, b):
        «total += x * y»
    return total

grades = [90, 70, 80]
weights = [0.5, 0.2, 0.3]
print(«dot(grades, weights)»)`, { c: 'weighted-sum', say: 'Write the dot product yourself: multiply pairs, add up. Then use it for the **weighted grade**.', want: '83.0', probe: 'print(dot([1, 2], [3, 4]) == 11)\nprint(dot([], []) == 0)', hint: ['In the loop: total += x * y', 'Then: dot(grades, weights)'], done: 'This one little loop is what a GPU does **trillions of times** a second.' }),
  'linalg/cosine-similarity': gap(`import numpy as np

def cos(a, b):
    return «a @ b / (np.linalg.norm(a) * np.linalg.norm(b))»

you = np.array([5, 1, 0])
films = {"Space Cats": np.array([9, 2, 1]),
         "Sad Songs": np.array([0, 3, 9]),
         "Cook Off": np.array([2, 9, 2])}
best = max(films, key=lambda f: «cos(you, films[f])»)
print(best)`, { c: 'cosine-similarity', say: 'You like action, a bit of comedy, no drama. Write `cos` and let it find **your film**!', want: 'Space Cats', probe: 'print(abs(cos(np.array([1, 0]), np.array([0, 2]))) < 1e-9)\nprint(abs(cos(np.array([1, 2]), np.array([10, 20])) - 1) < 1e-9)', hint: ['Dot product divided by both lengths. np.linalg.norm(a) is the length.', 'key=lambda f: cos(you, films[f])'], done: 'A film recommender in **ten lines**. Search engines use the same formula.' }),
  'linalg/matrix-times-vector': gap(`def times(A, x):
    out = []
    for row in A:
        «out.append(sum(a * b for a, b in zip(row, x)))»
    return out

prices = [2, 3, 5]
orders = [[1, 0, 2], [0, 4, 0]]
print(times(orders, prices))`, { c: 'matrix-vector-product', say: 'Two orders, three prices. Each **row** meets the vector and gives one number: a dot product per row.', want: '[12, 12]', probe: 'print(times([[1, 2], [3, 4], [5, 6]], [1, 1]) == [3, 7, 11])', hint: ['For each row: multiply pairs with x and add them up.', 'out.append(sum(a * b for a, b in zip(row, x)))'], done: 'Both orders cost 12. And **one layer of a network** is just this.' }),
  'linalg/matrix-multiplication': gap(`def matmul(A, B):
    n, m, k = len(A), len(B[0]), len(B)
    C = [[0] * m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            for q in range(k):
                C[i][j] += «A[i][q] * B[q][j]»
    return C

print(matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]]))`, { c: 'matrix-multiplication', say: 'The famous **three loops**! Which two numbers meet for the place in row i and column j?', want: '[[19, 22], [43, 50]]', probe: 'print(matmul([[1, 2, 3]], [[1], [1], [1]]) == [[6]])\nprint(matmul([[1], [2]], [[3, 4]]) == [[3, 4], [6, 8]])', hint: ['Walk along row i of A and down column j of B.', 'A[i][q] * B[q][j]'], done: 'Now you know what **@** does, and why the inner sizes must match.' }),
  'linalg/systems-and-inverses': gap(`import numpy as np

# 2 coffees + 1 cake  = 8
# 1 coffee  + 3 cakes = 9
A = np.array(«[[2, 1], [1, 3]]»)
b = np.array(«[8, 9]»)
x = np.linalg.solve(A, b)
print(x)`, { c: 'system-of-equations', say: 'Two bills, two secret prices. Write them as a matrix `A` and a vector `b`, and let NumPy **solve** it.', want: '[3. 2.]', same: ['x'], hint: ['One row per bill, one column per thing: coffee, cake.', 'A = [[2, 1], [1, 3]] and b = [8, 9]'], done: 'Coffee 3, cake 2. NumPy solves **a thousand unknowns** just as easily.' }),
  'linalg/least-squares': gap(`import numpy as np

x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([3.1, 4.9, 7.2, 8.8])
A = np.column_stack([x, np.ones(4)])
w = np.linalg.solve(«A.T @ A», «A.T @ y»)
print(w.round(2))`, { c: 'normal-equation', say: 'No line hits all four points. Find the **best** one with the normal equation: (AᵀA) w = Aᵀy.', want: '[1.94 1.15]', same: ['w'], hint: ['The transpose of A is A.T, and @ multiplies.', 'np.linalg.solve(A.T @ A, A.T @ y)'], done: 'Slope 1.94, start 1.15: **linear regression by hand**, no library needed.' }),
  'linalg/eigenvectors': gap(`import numpy as np

A = np.array([[2.0, 1.0], [1.0, 2.0]])
v = np.array([1.0, 0.0])
for _ in range(50):
    «v = A @ v»
    «v = v / np.linalg.norm(v)»
print(v.round(3), round(v @ A @ v, 3))`, { c: 'eigenvector', say: 'Find an eigenvector with brute force: 50 times, push `v` through **A**, then shrink it back to length 1.', want: '[0.707 0.707] 3.0', must: [[/A\s*@\s*v|A\.dot\(v\)/, 'Push v through the matrix: A @ v.']], hint: ['First v = A @ v', 'Then v = v / np.linalg.norm(v)'], done: 'It always settles on the **strongest direction**. Google ranked the web like this!' }),
  'linalg/directions-of-data': gap(`import numpy as np

X = np.array([[1, 2], [2, 4.1], [3, 5.9], [4, 8]])
Z = «X - X.mean(axis=0)»
C = «Z.T @ Z / (len(X) - 1)»
print(C.round(2))`, { c: 'covariance-matrix', say: 'Build the **covariance matrix**: centre each column, then ZᵀZ divided by n − 1.', want: '[[1.67 3.3 ]\n [3.3  6.54]]', same: ['Z', 'C'], hint: ['X - X.mean(axis=0) centres every column.', 'Z.T @ Z / (len(X) - 1)'], done: 'This little table is all **PCA** needs. The next lessons build on it.' }),
  // ------------------------------------------------------------ slopes
  'calc/how-steep-is-it': gap(`def slope(f, x, h=1e-5):
    return «(f(x + h) - f(x - h)) / (2 * h)»

print(round(slope(lambda x: x ** 2, 3), 3))
print(round(slope(lambda x: x ** 3, 2), 3))`, { c: 'derivative', say: 'Measure the slope of **any** function: look a tiny bit right, a tiny bit left. Height difference ÷ distance.', want: '6.0\n12.0', probe: 'print(abs(slope(lambda x: 5 * x, 100) - 5) < 1e-3)\nimport math\nprint(abs(slope(math.sin, 0) - 1) < 1e-3)', hint: ['Height difference: f(x + h) - f(x - h). The distance is 2 * h.', '(f(x + h) - f(x - h)) / (2 * h)'], done: 'x² at 3 gives 6, x³ at 2 gives 12. **No rule needed**, only two peeks.' }),
  'calc/the-gradient': gap(`import numpy as np

def gradient(f, w, h=1e-5):
    g = np.zeros(len(w))
    for i in range(len(w)):
        step = np.zeros(len(w))
        «step[i] = h»
        g[i] = «(f(w + step) - f(w - step)) / (2 * h)»
    return g

f = lambda w: w[0] ** 2 + 10 * w[1]
print(gradient(f, np.array([3.0, 5.0])).round(3))`, { c: 'gradient', say: 'A gradient is one slope **per direction**. Wiggle only number i, and measure as before.', want: '[ 6. 10.]', probe: 'print(np.allclose(gradient(lambda w: w[0] * w[1] * w[2], np.array([1.0, 2.0, 3.0])), [6, 3, 2], atol=1e-3))', hint: ['step[i] = h moves only one number.', 'g[i] = (f(w + step) - f(w - step)) / (2 * h)'], done: 'Works for 2 numbers or 2 million. **Backpropagation** is only much faster.' }),
  'calc/areas-and-integrals': gap(`def area(f, a, b, n=1000):
    width = «(b - a) / n»
    total = 0
    for i in range(n):
        x = a + (i + 0.5) * width
        total += «f(x) * width»
    return total

print(round(area(lambda x: x ** 2, 0, 3), 3))`, { c: 'integral', say: 'Cut the area under a curve into **1,000 thin strips**. How wide is each? How big is each?', want: '9.0', probe: 'print(abs(area(lambda x: 2, 1, 5) - 8) < 1e-6)\nprint(abs(area(lambda x: x, 0, 4) - 8) < 1e-6)', hint: ['All strips together are b − a wide: (b - a) / n', 'Height times width: f(x) * width'], done: 'Exactly what the formula says: 3³ / 3 = 9. **Areas are only sums.**' }),
  'calc/taylor-s-zoom-lens': gap(`def root(n):
    x = n
    for _ in range(20):
        f = x * x - n
        slope = «2 * x»
        x = «x - f / slope»
    return x

print(round(root(2), 6))
print(round(root(81), 6))`, { c: 'newton-s-method', say: 'Find square roots like Newton: f(x) = x² − n should be 0. Slide down the **tangent**: x − f ÷ slope.', want: '1.414214\n9.0', must: [[/^(?![\s\S]*(sqrt|\*\* *0\.5))/, 'Without sqrt, please. Newton can do it alone!']], hint: ['The slope of x² − n is 2 * x.', 'x = x - f / slope'], done: 'Correct digits **double** with every step. Pocket calculators work like this.' }),
  'calc/gradient-descent': gap(`def slope(w):
    return 2 * (w - 3)

w = 10.0
lr = 0.1
for step in range(100):
    «w = w - lr * slope(w)»
print(round(w, 4))`, { c: 'gradient-descent', say: 'The most important line of machine learning! Step **downhill** 100 times: against the slope, times `lr`.', want: '3.0', must: [[/slope\(w\)/, 'Ask for the slope at your place: slope(w).']], hint: ['Downhill means minus the slope.', 'w = w - lr * slope(w)'], done: 'It rolled from 10 to the valley at **3**. This line trains every network on Earth.' }),
  'calc/stochastic-gradient-descent': gap(`import numpy as np

rng = np.random.default_rng(0)
x = rng.random(500)
y = 4 * x
w = 0.0
for epoch in range(20):
    mix = rng.permutation(500)
    for i in range(0, 500, 50):
        k = «mix[i:i + 50]»
        slope = «(2 * (w * x[k] - y[k]) * x[k]).mean()»
        w -= 0.5 * slope
print(round(w, 2))`, { c: 'mini-batch', say: 'Learn y = 4x in **batches of 50**. Take the next 50 mixed places as `k`, then the mean slope of only those.', want: '4.0', hint: ['A slice of the mixed places: mix[i:i + 50]', 'Mean of 2 * (w * x[k] - y[k]) * x[k]'], done: '10 steps per epoch instead of one. **That’s why big data can be learned.**' }),
  'calc/momentum': gap(`import numpy as np

def slope(w):
    return np.array([1.0, 25.0]) * w

def run(beta):
    w, v = np.array([10.0, 1.0]), np.zeros(2)
    for _ in range(100):
        v = «beta * v + slope(w)»
        w = «w - 0.03 * v»
    return np.abs(w).max()

print("without:", round(run(0.0), 3))
print("with:", round(run(0.8), 3))`, { c: 'momentum', say: 'Give the ball **weight**: `v` keeps `beta` of its old speed and adds the slope. Then w moves by 0.03 · v.', want: 'without: 0.476\nwith: 0.0', probe: 'print(run(0.5) < run(0.2) < run(0.0))', hint: ['v = beta * v + slope(w)', 'w = w - 0.03 * v'], done: 'Same number of steps, and it arrives. **Rolling beats walking.**' }),
  'calc/staying-on-the-road': gap(`import numpy as np

def lse(x):
    m = x.max()
    return «m + np.log(np.exp(x - m).sum())»

print(lse(np.array([1.0, 2.0])).round(4))
print(lse(np.array([1000.0, 1000.0])).round(4))`, { c: 'log-sum-exp-trick', say: 'np.exp(1000) is **infinite**! Take the largest number m out first, and add it again at the end.', want: '2.3133\n1000.6931', probe: 'print(abs(lse(np.array([-2000.0, -2000.0])) + 1999.3069) < 1e-3)', hint: ['Inside: np.exp(x - m). The largest power is then exp(0) = 1.', 'm + np.log(np.exp(x - m).sum())'], done: 'No more infinity. Every **softmax** in every library uses this trick.' }),
  // ------------------------------------------------------------ chance
  'prob/what-are-the-odds': gap(`import numpy as np

rng = np.random.default_rng(2)
a = rng.integers(1, 7, 100000)
b = «rng.integers(1, 7, 100000)»
chance = «(a + b == 7).mean()»
print(round(chance, 2))`, { c: 'probability', say: 'Roll **two dice** 100,000 times. How often do they make a 7? Roll `b`, then take the mean of the True and False.', want: '0.17', hint: ['b is made just like a.', '(a + b == 7).mean() is the share of sevens.'], done: '1/6 ≈ 0.17. When the maths is too hard, **just play it 100,000 times**.' }),
  'prob/bayes-rule': gap(`def bayes(prior, hit, false_alarm):
    sick = prior * hit
    healthy = «(1 - prior) * false_alarm»
    return «sick / (sick + healthy)»

print(round(bayes(0.01, 0.9, 0.09), 3))`, { c: 'bayes-rule', say: '1% are ill. The test finds 90% of them, but also alarms for 9% of the healthy. **Positive! How likely are you ill?**', want: '0.092', probe: 'print(abs(bayes(0.5, 0.8, 0.8) - 0.5) < 1e-9)\nprint(bayes(1, 0.5, 0.5) == 1)', hint: ['Healthy people with an alarm: (1 - prior) * false_alarm', 'Share of the ill among all alarms: sick / (sick + healthy)'], done: 'Only **9%**! Most doctors guess 90. You can compute it now.' }),
  'prob/spread': gap(`def mean(xs):
    return sum(xs) / len(xs)

def std(xs):
    m = mean(xs)
    var = «mean([(x - m) ** 2 for x in xs])»
    return «var ** 0.5»

print(std([2, 4, 4, 4, 5, 5, 7, 9]))`, { c: 'standard-deviation', say: 'Spread by hand: the **mean of the squared distances** to the mean, then the root.', want: '2.0', probe: 'print(std([5, 5, 5]) == 0)\nprint(std([1, 3]) == 1)', hint: ['mean() also works for a list of squares: mean([(x - m) ** 2 for x in xs])', 'The root: var ** 0.5'], done: 'You just built **np.std**. Exactly 2.0!' }),
  'prob/samples-and-populations': gap(`import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(3)
rolls = rng.integers(1, 7, 2000)
n = np.arange(1, 2001)
running = «rolls.cumsum() / n»
plt.plot(running)
plt.axhline(3.5)
plt.show()`, { c: 'law-of-large-numbers', say: 'Watch the **law of large numbers**: after each roll, the mean of all rolls so far. `cumsum()` adds up as it goes.', same: ['running'], test: ({ figs: [f] }) => (f ? null : 'Keep the plot, please.'), hint: ['rolls.cumsum() is the sum after 1, 2, 3 … rolls.', 'Divide it by n: rolls.cumsum() / n'], done: 'Wild at first, then it **clings to 3.5**. That’s why more data helps.' }),
  'prob/how-sure-are-you': gap(`import numpy as np

rng = np.random.default_rng(0)
waits = np.array([3, 5, 4, 12, 6, 5, 7, 3, 9, 6])
means = []
for _ in range(2000):
    x = rng.choice(waits, «len(waits)», replace=«True»)
    means.append(x.mean())
low, high = np.percentile(means, [«2.5», 97.5])
print(round(low, 1), round(high, 1))`, { c: 'bootstrap', say: 'Only 10 waiting times! **Bootstrap**: draw 10 of them again and again, with putting back. The middle 95% is your range.', test: ({ vars: v }) => (typeof v.low !== 'number' || Math.abs(v.low - 4.5) > .25 || typeof v.high !== 'number' || Math.abs(v.high - 7.6) > .35 ? 'The range should be about 4.5 to 7.7. Size 10, put back, and the middle 95%.' : null), hint: ['As many as there are: len(waits). Putting back means replace=True.', '95% in the middle leaves 2.5 on each side.'], done: '“Between 4.5 and 7.7 minutes, probably.” **Honest numbers have a range.**' }),
  'prob/maximum-likelihood': gap(`import numpy as np

heads, tails = 7, 3
p = np.linspace(0.01, 0.99, 99)
log_l = «heads * np.log(p) + tails * np.log(1 - p)»
best = p[«log_l.argmax()»]
print(round(best, 2))`, { c: 'log-likelihood', say: '7 heads, 3 tails. Which coin explains that best? Work out the **log-likelihood** for 99 coins and pick the top.', want: '0.7', same: ['log_l'], hint: ['Each head adds log(p), each tail adds log(1 − p).', 'argmax() gives the place of the largest value.'], done: 'The best coin is 0.7, just like 7 out of 10. **Training a model is the same search.**' }),
  'prob/entropy': gap(`import math

def entropy(ps):
    return «-sum(p * math.log2(p) for p in ps if p > 0)»

print(entropy([0.5, 0.5]))
print(entropy([0.25] * 4))
print(round(entropy([0.9, 0.1]), 3))`, { c: 'entropy', say: 'How many **yes/no questions** does a surprise cost? Minus the sum of p · log2(p). Careful: log of 0 is forbidden!', want: '1.0\n2.0\n0.469', probe: 'print(abs(entropy([1.0, 0.0])) == 0)', hint: ['sum(p * math.log2(p) for p in ps if p > 0)', 'And a minus in front.'], done: 'A coin: 1 bit. Four doors: 2 bits. **Decision trees** choose their questions with this.' }),
  'prob/cross-entropy-and-kl': gap(`import math

def cross(p, q):
    pairs = [(a, b) for a, b in zip(p, q) if a > 0]
    return -sum(a * math.log(b) for a, b in pairs)

def kl(p, q):
    return «cross(p, q) - cross(p, p)»

cat = [1, 0, 0]
print(round(cross(cat, [0.7, 0.2, 0.1]), 3))
print(round(cross(cat, [0.01, 0.98, 0.01]), 3))
print(round(kl([0.5, 0.5], [0.9, 0.1]), 3))`, { c: 'kl-divergence', say: '**KL** is the extra price for believing q when p is true: cross-entropy of p with q, minus that of p with itself.', want: '0.357\n4.605\n0.511', probe: 'print(kl([0.3, 0.7], [0.3, 0.7]) == 0)\nprint(kl([0.5, 0.5], [0.9, 0.1]) != kl([0.9, 0.1], [0.5, 0.5]))', hint: ['p with itself is cross(p, p).', 'cross(p, q) - cross(p, p)'], done: 'Sure and wrong costs **4.6**, a good guess only 0.36. That’s how networks learn.' }),
  'prob/shared-information': gap(`import numpy as np

rng = np.random.default_rng(1)
x, y = rng.random(200000), rng.random(200000)
inside = «x ** 2 + y ** 2 < 1»
print(round(«4 * inside.mean()», 2))`, { c: 'monte-carlo', say: 'Find **π** with darts! Which of 200,000 darts land in the quarter circle? Their share times 4 is π.', want: '3.14', hint: ['Inside the circle: x ** 2 + y ** 2 < 1', '4 * inside.mean()'], done: 'π from pure chance! **Monte Carlo** solves problems no formula can.' }),
  'prob/where-do-chains-settle': gap(`import numpy as np

# column j: where people on page j go next
M = np.array([[0.0, 0.5, 1.0],
              [0.5, 0.0, 0.0],
              [0.5, 0.5, 0.0]])
rank = np.ones(3) / 3
for _ in range(50):
    «rank = 0.85 * M @ rank + 0.15 / 3»
print(rank.round(2))`, { c: 'pagerank', say: 'Rank three web pages! 50 times: 85% follow a link (M @ rank), 15% jump to **any** of the 3 pages.', want: '[0.43 0.23 0.33]', must: [[/M\s*@\s*rank|M\.dot\(rank\)/, 'Follow the links with M @ rank.']], hint: ['Following links: 0.85 * M @ rank', 'Jumping anywhere adds 0.15 / 3 to each page.'], done: 'This little loop made **Google** famous.' }),
};
