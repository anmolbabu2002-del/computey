import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

d = load_digits()
print(d.data.shape, d.images.shape, d.target.shape)
print(d.data.dtype, d.target.dtype, d.data.min(), d.data.max())
print(d.target[:20])
print(d.images[0])
print(np.bincount(d.target))
X, y = load_digits(return_X_y=True)
print(X.sum(), y.sum(), round(float(X.std()), 4))
X[0] = 0
print(load_digits().data[0].sum())
a, b = load_digits(n_class=3, return_X_y=True)
print(a.shape, set(b.tolist()))
f = load_digits(as_frame=True)
print(f.frame.shape, list(f.frame.columns)[:3], f.frame['target'].iloc[5])
X, y = load_digits(return_X_y=True)
A, B, c, e = train_test_split(X / 16, y, test_size=0.25, random_state=0)
k = KNeighborsClassifier(3).fit(A[:400], c[:400])
print(round(k.score(B[:100], e[:100]), 3))
