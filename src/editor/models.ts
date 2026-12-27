/** Programs for the data and classic machine learning worlds. Everything between « and » is left for the learner. */
import type { Exam } from './grade';
import { gap } from './maths';

export const MODELS: Record<string, Exam> = {
  // ------------------------------------------------------------ data
  'data/outliers': gap(`import numpy as np

x = np.array([21, 23, 22, 25, 24, 20, 26, 23, 240])
q1, q3 = np.percentile(x, [25, 75])
iqr = q3 - q1
low, high = «q1 - 1.5 * iqr», «q3 + 1.5 * iqr»
odd = «x[(x < low) | (x > high)]»
print(odd)`, { c: 'iqr-rule', say: 'Somebody typed 240 °C! Catch it with the **IQR rule**: more than 1.5 × iqr below q1 or above q3.', want: '[240]', same: ['low', 'high'], hint: ['low = q1 - 1.5 * iqr, high = q3 + 1.5 * iqr', 'x[(x < low) | (x > high)]: the | means “or”.'], done: 'Found! Now decide: typing mistake, or a **real** strange day?' }),
  'data/scaling': gap(`import numpy as np
from sklearn.preprocessing import StandardScaler

train = np.array([[1.0, 1000], [2.0, 3000], [3.0, 2000]])
test = np.array([[2.0, 5000.0]])
sc = StandardScaler()
A = sc.«fit_transform»(train)
B = sc.«transform»(test)
print(A.mean(axis=0).round(2), B.round(2))`, { c: 'standardisation', say: 'Scale both. But the scaler may only **learn** (fit) from the training data. The test data is only transformed!', same: ['A', 'B'], hint: ['Training data: fit_transform. It learns the mean and the spread.', 'Test data: transform. It uses what it learned before.'], done: 'No peeking at the test data. **Many published papers got this wrong!**' }),
  'data/encoding-categories': gap(`import pandas as pd

df = pd.DataFrame({"pet": ["cat", "dog", "cat", "fish"],
                   "size": ["S", "L", "M", "S"]})
hot = pd.get_dummies(df["pet"]).«astype(int)»
df["size"] = df["size"].map(«{"S": 0, "M": 1, "L": 2}»)
print(hot)
print(df["size"].tolist())`, { c: 'one-hot-encoding', say: 'Pets have no order: **one-hot** columns, as 0 and 1. But S, M, L do: map them to 0, 1, 2.', probe: 'print(df["size"].tolist() == [0, 2, 1, 0])\nprint([str(q) for q in hot["cat"]] == ["1", "0", "1", "0"])', hint: ['astype(int) turns True into 1.', 'A dictionary inside map: {"S": 0, "M": 1, "L": 2}'], done: 'Words are numbers now, and **no pet is “bigger”** than another.' }),
  'data/feature-engineering': gap(`import numpy as np

hour = np.array([0, 6, 12, 18, 23])
angle = 2 * np.pi * «hour / 24»
x, y = np.cos(angle), np.sin(angle)

def far(i, j):
    return np.hypot(x[i] - x[j], y[i] - y[j])

print(round(far(0, 4), 2), round(far(0, 2), 2))`, { c: 'cyclical-encoding', say: '23:00 and 0:00 are neighbours, but 23 and 0 look far apart. Put the hours **on a clock**: which part of a day is each?', want: '0.26 2.0', same: ['x', 'y'], hint: ['A day has 24 hours.', 'hour / 24 is the part of the circle.'], done: 'Midnight and 23:00 are close, noon is opposite. **One good feature beats a big model.**' }),
  'data/train-validation-test': gap(`import numpy as np
from sklearn.model_selection import train_test_split

X, y = np.arange(1000).reshape(-1, 1), np.arange(1000)
rest, test, y_rest, y_test = train_test_split(
    X, y, test_size=«200», random_state=0)
train, val, y_train, y_val = train_test_split(
    «rest», «y_rest», test_size=«200», random_state=0)
print(len(train), len(val), len(test))`, { c: 'validation-set', say: 'Cut 1,000 examples into **600** for training, **200** for validation, **200** for the final test. Two cuts!', want: '600 200 200', same: ['test', 'train'], hint: ['test_size can be a share (0.2) or a number (200).', 'The second cut splits the rest: rest, y_rest'], done: 'Practice, dress rehearsal, premiere. **The test set is opened once.**' }),
  'data/imbalanced-data': gap(`import numpy as np
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)
a, b = rng.normal(0, 1, 950), rng.normal(2, 1, 50)
X = np.concatenate([a, b]).reshape(-1, 1)
y = np.array([0] * 950 + [1] * 50)
for w in [None, "«balanced»"]:
    m = LogisticRegression(class_weight=w).fit(X, y)
    found = «m.predict(X)[y == 1].mean()»
    print(w, round(found, 2))`, { c: 'class-weights', say: 'Only 5% are frauds. How many does the model find? The mean prediction **where y is 1**. Then try balanced weights.', test: ({ vars: v }) => (typeof v.found !== 'number' || v.found < .7 || v.found > .95 ? 'With balanced weights it should find about 85% of the frauds.' : null), hint: ['class_weight="balanced" makes rare examples count more.', 'm.predict(X)[y == 1].mean()'], done: 'From about 1 in 5 to **more than 8 in 10** frauds, with one word.' }),
  'data/pipelines': gap(`import numpy as np
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X = np.array([[1, 200], [2, np.nan], [8, 900], [9, 800]])
y = [0, 0, 1, 1]
model = make_pipeline(«SimpleImputer(),
                      StandardScaler(),
                      LogisticRegression()»)
model.fit(X, y)
print(model.predict([[np.nan, 850], [1.5, 300]]))`, { c: 'pipeline', say: 'One **pipeline**, three stations: fill the gaps, scale, then the model. In this order!', want: '[1 0]', probe: 'print([n for n, _ in model.steps] == ["simpleimputer", "standardscaler", "logisticregression"])', hint: ['Three things with commas, each with round brackets.', 'SimpleImputer(), StandardScaler(), LogisticRegression()'], done: 'New data runs through **all the stations by itself**. Nothing can be forgotten.' }),
  // ------------------------------------------------------------ classic machine learning
  'classic/linear-regression': gap(`import numpy as np
from sklearn.linear_model import LinearRegression

size = np.array([[30], [50], [70], [90]])
rent = np.array([400, 580, 790, 970])
model = LinearRegression()
«model.fit(size, rent)»
price = «model.predict([[60]])»
print(model.coef_.round(2), price.round(0))`, { c: 'linear-regression', say: 'Four flats and their rents. **Fit** a line, then **predict** the rent of a flat with 60 m².', want: '[9.6] [685.]', hint: ['Learning is one line: model.fit(size, rent)', 'predict wants a table, so two brackets: model.predict([[60]])'], done: 'Each extra m² costs 9.60. **Your first scikit-learn model!**' }),
  'classic/how-wrong-are-we': gap(`import numpy as np

y = np.array([3.0, 5.0, 8.0, 10.0])
p = np.array([2.0, 5.0, 9.0, 13.0])
mse = «((y - p) ** 2).mean()»
mae = «np.abs(y - p).mean()»
lazy = «((y - y.mean()) ** 2).mean()»
r2 = 1 - mse / lazy
print(mse, mae, round(r2, 2))`, { c: 'mean-squared-error', say: 'Grade a model by hand: the mean **squared** error, the mean **absolute** error, and R² against just saying the mean.', want: '2.75 1.25 0.62', hint: ['Squares: ((y - p) ** 2).mean(). Absolute: np.abs(y - p).mean()', 'R² compares with always guessing y.mean().'], done: 'The one big miss of 3 hurts the squared error **most of all**.' }),
  'classic/logistic-regression': gap(`import numpy as np
from sklearn.linear_model import LogisticRegression

hours = np.array([[1], [2], [3], [4], [5], [6]])
passed = np.array([0, 0, 0, 1, 1, 1])
model = LogisticRegression().fit(hours, passed)
chance = model.«predict_proba»([[3.5], [6]])[:, «1»]
print(chance.round(2))`, { c: 'logistic-regression', say: 'Who passes the exam? Ask for the **chances**, not only yes or no. Column 1 is the chance of passing.', want: '[0.5  0.94]', hint: ['The method is called predict_proba.', 'Column 0 is “failed”, column 1 is “passed”.'], done: 'Exactly in the middle: 50%. That’s where the **decision boundary** sits.' }),
  'classic/learning-from-being-wrong': gap(`import numpy as np

def log_loss(y, p):
    p = np.clip(p, 1e-15, 1 - 1e-15)
    good = y * np.log(p) + «(1 - y) * np.log(1 - p)»
    return «-good.mean()»

y = np.array([1, 0, 1])
print(round(log_loss(y, np.array([0.9, 0.1, 0.8])), 3))
print(round(log_loss(y, np.array([0.9, 0.1, 0.01])), 3))`, { c: 'log-loss', say: 'For y = 1 the price is −log(p), for y = 0 it’s −log(1 − p). Write **both in one line** and take the mean.', want: '0.145\n1.605', probe: 'print(abs(log_loss(np.array([1]), np.array([0.5])) - 0.6931) < 1e-3)', hint: ['y * np.log(p) only counts when y is 1. (1 − y) switches the other one on.', '(1 - y) * np.log(1 - p), and then -good.mean()'], done: 'One cocky mistake makes it **11 times worse**. Confident and wrong is expensive!' }),
  'classic/more-than-two-classes': gap(`import numpy as np

def softmax(z):
    e = np.exp(«z - z.max()»)
    return «e / e.sum()»

p = softmax(np.array([2.0, 1.0, 0.1]))
print(p.round(3), round(p.sum(), 6))`, { c: 'softmax', say: 'Three scores in, three chances out. e to the power of each, divided by the sum. Take the **max** off first, for safety!', want: '[0.659 0.242 0.099] 1.0', probe: 'print(np.allclose(softmax(np.array([1000.0, 1000.0])), 0.5))', hint: ['z - z.max() keeps the powers small.', 'e / e.sum() makes them add up to 1.'], done: 'The last step of **every classifier and every chatbot**.' }),
  'classic/the-confusion-matrix': gap(`y    = [1, 0, 1, 1, 0, 0, 1, 0]
pred = [1, 0, 0, 1, 1, 0, 1, 0]
tp = sum(a == 1 and b == 1 for a, b in zip(y, pred))
fp = sum(«a == 0 and b == 1» for a, b in zip(y, pred))
fn = sum(«a == 1 and b == 0» for a, b in zip(y, pred))
tn = sum(a == 0 and b == 0 for a, b in zip(y, pred))
print(tp, fp, fn, tn)`, { c: 'confusion-matrix', say: 'a is the truth, b the prediction. Count **false alarms** (fp) and the ones we **missed** (fn).', want: '3 1 1 3', hint: ['False positive: we said 1, but the truth is 0.', 'False negative: we said 0, but the truth is 1.'], done: 'Four numbers that tell **much more** than “75% right”.' }),
  'classic/precision-and-recall': gap(`def scores(tp, fp, fn):
    precision = «tp / (tp + fp)»
    recall = «tp / (tp + fn)»
    f1 = 2 * precision * recall / (precision + recall)
    return precision, recall, f1

p, r, f = scores(tp=30, fp=10, fn=20)
print(p, r, round(f, 3))`, { c: 'precision', say: 'A spam filter: 30 caught, 10 false alarms, 20 missed. **Precision**: how many alarms were right? **Recall**: how many spams found?', want: '0.75 0.6 0.667', hint: ['All alarms are tp + fp.', 'All real spams are tp + fn.'], done: '3 of 4 alarms are right, but 4 of 10 spams **slip through**.' }),
  'classic/roc-and-auc': gap(`import numpy as np
from sklearn.metrics import roc_auc_score

y = np.array([0, 0, 1, 0, 1, 1])
s = np.array([0.1, 0.4, 0.35, 0.2, 0.8, 0.7])
pos, neg = s[y == 1], s[y == 0]
wins = 0
for a in pos:
    for b in neg:
        «wins += a > b»
auc = wins / «(len(pos) * len(neg))»
print(round(auc, 3), round(roc_auc_score(y, s), 3))`, { c: 'auc', say: 'AUC is a **duel**: take one 1 and one 0. How often does the 1 get the higher score? Count all pairs.', want: '0.889 0.889', hint: ['A win is when a > b. True counts as 1.', 'There are len(pos) * len(neg) pairs.'], done: 'Your ten lines and scikit-learn agree: **8 of 9 duels** won.' }),
  'classic/cross-validation': gap(`from sklearn.datasets import load_iris
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

X, y = load_iris(return_X_y=True)
for k in [1, 5, 50, 100]:
    model = KNeighborsClassifier(k)
    s = cross_val_score(«model, X, y, cv=5»)
    print(k, round(«s.mean()», 3))`, { c: 'k-fold-cross-validation', say: 'Which k is best for the flowers? Give each model **5 exams** with `cv=5` and print the mean score.', test: ({ out }) => (/^5 0\.97/m.test(out) && /^100 0\.\d/m.test(out) ? null : 'k = 5 should reach about 0.973. Use cv=5 and the mean.'), hint: ['cross_val_score(model, X, y, cv=5)', 'It gives five scores. s.mean() is their mean.'], done: 'k = 5 wins, k = 100 is **far too blurry**. No test data was touched.' }),
  'classic/ridge-keep-it-small': gap(`import numpy as np

def ridge(X, y, lam):
    n = X.shape[1]
    A = X.T @ X + «lam * np.eye(n)»
    return np.linalg.solve(A, X.T @ y)

rng = np.random.default_rng(0)
X = rng.standard_normal((8, 6))
y = X[:, 0] + 0.5 * rng.standard_normal(8)
for lam in [0, 1, 100]:
    print(lam, np.abs(ridge(X, y, lam)).sum().round(2))`, { c: 'ridge-regression', say: 'Ridge is the normal equation plus **λ on the diagonal**. Add `lam` times the identity matrix `np.eye(n)`.', probe: 'from sklearn.linear_model import Ridge\nprint(np.allclose(ridge(X, y, 3.0), Ridge(3.0, fit_intercept=False).fit(X, y).coef_))', test: ({ vars: v }) => (v.X ? null : ''), hint: ['np.eye(n) has ones on the diagonal.', 'lam * np.eye(n)'], done: 'The bigger λ, the **smaller the weights**. And it matches scikit-learn exactly!' }),
  'classic/tuning-the-knobs': gap(`from sklearn.datasets import load_iris
from sklearn.model_selection import GridSearchCV
from sklearn.tree import DecisionTreeClassifier

X, y = load_iris(return_X_y=True)
grid = {"max_depth": [1, 2, 3, 5],
        "min_samples_leaf": [1, 5, 20]}
search = GridSearchCV(
    DecisionTreeClassifier(random_state=0), «grid, cv=5»)
«search.fit(X, y)»
print(search.best_params_, round(search.best_score_, 2))`, { c: 'grid-search', say: 'Let the computer turn the knobs: try **all 12 combinations** with 5 folds each, and print the best.', test: ({ out }) => (/max_depth.*0\.9[5-9]/.test(out) ? null : 'Hand over the grid with cv=5, then call search.fit(X, y).'), hint: ['GridSearchCV(model, grid, cv=5)', 'It only starts with search.fit(X, y).'], done: '60 models trained while you blinked. **Drink tea, let it search.**' }),
  'classic/start-simple': gap(`import numpy as np
from sklearn.dummy import DummyClassifier

y = np.array([0] * 95 + [1] * 5)
X = np.zeros((100, 1))
lazy = DummyClassifier(strategy="«most_frequent»")
lazy.fit(X, y)
print(«lazy.score(X, y)»)`, { c: 'baseline', say: 'Before any clever model: how good is the **laziest** one, which always says the most frequent class?', want: '0.95', hint: ['The strategy is called most_frequent.', 'lazy.score(X, y) is the share it gets right.'], done: '95% for doing nothing! **Whoever sells you 95% here sells you hot air.**' }),
  // ------------------------------------------------------------ the forest
  'forest/k-nearest-neighbours': gap(`import numpy as np

def knn(X, y, new, k=3):
    far = «np.sqrt(((X - new) ** 2).sum(axis=1))»
    near = «far.argsort()[:k]»
    votes = y[near].tolist()
    return max(set(votes), key=votes.count)

X = np.array([[1, 1], [1, 2], [2, 1], [8, 8], [9, 8]])
y = np.array(["cat", "cat", "cat", "dog", "dog"])
print(knn(X, y, np.array([2, 2])))
print(knn(X, y, np.array([7, 9])))`, { c: 'k-nearest-neighbours', say: 'A whole classifier! Work out the **distance** from `new` to every point, take the k nearest, let them vote.', want: 'cat\ndog', probe: 'print(knn(np.array([[0.0], [1.0], [10.0]]), np.array([5, 5, 7]), np.array([9.0]), 1) == 7)', hint: ['Distance per row: np.sqrt(((X - new) ** 2).sum(axis=1))', 'argsort() sorts the places by distance: far.argsort()[:k]'], done: 'No training at all, only **neighbours**. You wrote a real classifier!' }),
  'forest/decision-trees': gap(`import numpy as np

def gini(y):
    p = np.bincount(y) / len(y)
    return «1 - (p ** 2).sum()»

age = np.array([5, 7, 9, 20, 30, 40])
likes = np.array([1, 1, 1, 0, 0, 1])
best = (9, None)
for cut in [6, 8, 15, 25, 35]:
    a, b = likes[age < cut], likes[age >= cut]
    mix = «(len(a) * gini(a) + len(b) * gini(b)) / 6»
    best = min(best, (mix, cut))
print(best[1], round(best[0], 3))`, { c: 'gini-impurity', say: 'Find the best question “age below …?”. **Gini** is 1 minus the squared shares. Weigh both sides by their size.', want: '15 0.222', probe: 'print(gini(np.array([1, 1, 1])) == 0)\nprint(gini(np.array([0, 1])) == 0.5)', hint: ['1 - (p ** 2).sum()', '(len(a) * gini(a) + len(b) * gini(b)) / 6'], done: 'A tree does nothing else, **again and again**, on each side.' }),
  'forest/boosting': gap(`import numpy as np
from sklearn.tree import DecisionTreeRegressor

x = np.linspace(0, 6, 60).reshape(-1, 1)
y = np.sin(x).ravel()
guess = np.zeros(60)
for i in range(30):
    rest = «y - guess»
    tree = DecisionTreeRegressor(max_depth=2).fit(x, rest)
    guess = guess + 0.3 * «tree.predict(x)»
print(round(np.abs(y - guess).mean(), 3) < 0.02)`, { c: 'gradient-boosting', say: 'Boosting by hand: each tiny tree learns only what is **still wrong**. Then add 0.3 of its answer.', want: 'True', hint: ['What’s still wrong is y - guess.', 'tree.predict(x) is the answer of the new tree.'], done: '30 weak little trees became **one strong team**. XGBoost works like this.' }),
  'forest/k-means': gap(`import numpy as np

X = np.array([[1, 1], [2, 1], [1, 2],
              [8, 8], [9, 8], [8, 9.0]])
C = X[[0, 1]].copy()
for _ in range(10):
    d = ((X[:, None] - C[None]) ** 2).sum(axis=2)
    who = «d.argmin(axis=1)»
    for k in range(2):
        C[k] = «X[who == k].mean(axis=0)»
print(who, C.round(1).tolist())`, { c: 'k-means', say: 'Two steps, again and again: every point picks its **nearest** centre, then each centre moves to the **mean** of its points.', want: '[0 0 0 1 1 1] [[1.3, 1.3], [8.3, 8.3]]', hint: ['d.argmin(axis=1): the place of the smallest distance in each row.', 'X[who == k].mean(axis=0)'], done: 'Two groups found, although **nobody told it** what to look for.' }),
  'forest/time-series': gap(`import numpy as np

sold = np.array([10, 12, 30, 11, 13, 33, 12, 14, 36.0])
naive = «sold[:-1]»
season = «sold[:-3]»
a = np.abs(sold[1:] - naive).mean()
b = np.abs(sold[3:] - season).mean()
print("naive:", a.round(1), "season:", b.round(1))`, { c: 'naive-forecast', say: 'Every 3rd day is market day. Forecast 1: **like yesterday**. Forecast 2: **like three days ago**. Slice both!', want: 'naive: 13.2 season: 1.7', hint: ['Everything but the last one: sold[:-1]', 'Three days ago: sold[:-3]'], done: 'The rhythm wins by far. **Always beat these two** before you try anything fancy.' }),
  'forest/recommenders': gap(`import numpy as np

# rows: people, columns: films, 0 = not seen
R = np.array([[5, 4, 0, 1], [5, 5, 4, 1], [1, 2, 1, 5.0]])

def cos(a, b):
    return a @ b / np.linalg.norm(a) / np.linalg.norm(b)

me = R[0]
w = np.array([cos(me, R[1]), cos(me, R[2])])
guess = «(w * R[1:, 2]).sum() / w.sum()»
print(w.round(2), round(guess, 1))`, { c: 'collaborative-filtering', say: 'Would **you** (row 0) like film 2? Average the others’ ratings of it, but let similar people count more: weight `w`.', want: '[0.87 0.5 ] 2.9', hint: ['The others’ ratings of film 2 are R[1:, 2].', 'Weighted mean: (w * R[1:, 2]).sum() / w.sum()'], done: 'People like you know what you’ll like. **That’s how Netflix began.**' }),
  'forest/ranking': gap(`import numpy as np

def dcg(rel):
    place = np.arange(1, len(rel) + 1)
    return «(rel / np.log2(place + 1)).sum()»

def ndcg(rel):
    rel = np.array(rel, dtype=float)
    ideal = «np.sort(rel)[::-1]»
    return dcg(rel) / dcg(ideal)

print(round(ndcg([3, 2, 0, 1]), 3))
print(round(ndcg([0, 1, 2, 3]), 3))`, { c: 'ndcg', say: 'Grade a search page: each hit counts less further down, ÷ log2(place + 1). Then compare with the **ideal** order.', want: '0.985\n0.614', probe: 'print(ndcg([3, 2, 1]) == 1)', hint: ['rel / np.log2(place + 1), then the sum.', 'Ideal: sorted from high to low, np.sort(rel)[::-1]'], done: 'The same hits, only upside down: **0.61**. The first place matters most!' }),
};
