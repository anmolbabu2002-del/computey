/** scikit-learn, small enough for a phone: same names, same options, same numbers. Written in Python and run by Computey's own interpreter. */
export const SK = String.raw`
import numpy as np
import re
from _fast import dist2, grow, leaf

class NotFittedError(ValueError):
    pass

def _no(who):
    raise NotFittedError(f"This {who} instance is not fitted yet. Call 'fit' with appropriate arguments before using this estimator.")

class csr:
    def __init__(self, a):
        self.a = a
        self.shape = a.shape
    def toarray(self):
        return self.a
    def __repr__(self):
        return f"<Compressed Sparse Row sparse matrix of dtype '{self.a.dtype}'\n\twith {int((self.a != 0).sum())} stored elements and shape {self.shape}>"

def _names(X):
    return [c for c in X.columns] if hasattr(X, 'columns') and all(isinstance(c, str) for c in X.columns) else None

def _X(X, who="", nan=False):
    if isinstance(X, csr):
        return X.a
    if hasattr(X, 'iloc') and not hasattr(X, 'columns'):
        raise ValueError(f"Expected a 2-dimensional container but got <class 'pandas.Series'> instead. Pass a DataFrame containing a single row (i.e. single sample) or a single column (i.e. single feature) instead.")
    a = np.asarray(X)
    if a.ndim == 0:
        raise ValueError(f"Expected 2D array, got scalar array instead:\narray={a}.\nReshape your data either using array.reshape(-1, 1) if your data has a single feature or array.reshape(1, -1) if it contains a single sample.")
    if a.ndim == 1:
        raise ValueError(f"Expected 2D array, got 1D array instead:\narray={a}.\nReshape your data either using array.reshape(-1, 1) if your data has a single feature or array.reshape(1, -1) if it contains a single sample.")
    if a.ndim > 2:
        raise ValueError(f"Found array with dim {a.ndim}, while dim <= 2 is required{' by ' + who if who else ''}.")
    a = a.astype(float)
    if not nan and np.isnan(a).any():
        raise ValueError(f"Input X contains NaN.\n{who} does not accept missing values encoded as NaN natively.")
    return a

def _same(X, y):
    if len(X) != len(y):
        raise ValueError(f"Found input variables with inconsistent numbers of samples: [{len(X)}, {len(y)}]")

def _y(y):
    a = np.asarray(y)
    return a.ravel() if a.ndim > 1 else a

class Base:
    P = {}
    A = 0
    def __init__(self, *a, **k):
        n = type(self).__name__
        if len(a) > self.A:
            raise TypeError(f"{n}.__init__() takes {'1 positional argument' if self.A == 0 else f'from 1 to {self.A + 1} positional arguments'} but {len(a) + 1} were given")
        for q in self.P:
            setattr(self, q, self.P[q])
        for q, v in zip(self.P, a):
            setattr(self, q, v)
        for q in k:
            if q not in self.P:
                raise TypeError(f"{n}.__init__() got an unexpected keyword argument '{q}'")
            setattr(self, q, k[q])
    def __repr__(self):
        r = []
        for q in self.P:
            v = getattr(self, q)
            if type(v) != type(self.P[q]) or repr(v) != repr(self.P[q]):
                r.append(f"{q}={v!r}")
        return f"{type(self).__name__}({', '.join(r)})"
    def get_params(self, deep=True):
        return {q: getattr(self, q) for q in self.P}
    def set_params(self, **k):
        for q in k:
            if q not in self.P:
                raise ValueError(f"Invalid parameter {q!r} for estimator {self!r}. Valid parameters are: {sorted(self.P)!r}.")
            setattr(self, q, k[q])
        return self
    def _need(self, q):
        if not hasattr(self, q):
            _no(type(self).__name__)
    def _note(self, X):
        n = _names(X)
        if n:
            self.feature_names_in_ = np.array(n)
        elif hasattr(self, 'feature_names_in_'):
            del self.feature_names_in_
    def _in(self, X, nan=False):
        n, old = _names(X), list(self.feature_names_in_) if hasattr(self, 'feature_names_in_') else None
        if n and old and n != old:
            new, gone = sorted([q for q in n if q not in old]), sorted([q for q in old if q not in n])
            m = "The feature names should match those that were passed during fit.\n"
            if new:
                m += "Feature names unseen at fit time:\n" + ''.join([f"- {q}\n" for q in new])
            if gone:
                m += "Feature names seen at fit time, yet now missing:\n" + ''.join([f"- {q}\n" for q in gone])
            if not new and not gone:
                m += "Feature names must be in the same order as they were in fit.\n"
            raise ValueError(m)
        X = _X(X, type(self).__name__, nan)
        if hasattr(self, 'n_features_in_') and X.shape[1] != self.n_features_in_:
            raise ValueError(f"X has {X.shape[1]} features, but {type(self).__name__} is expecting {self.n_features_in_} features as input.")
        return X
    def _start(self, X, y=None):
        self._note(X)
        X = _X(X, type(self).__name__)
        self.n_features_in_ = X.shape[1]
        if y is None:
            return X
        y = _y(y)
        _same(X, y)
        return X, y

def clone(m):
    return type(m)(**{q: (clone(v) if isinstance(v, Base) else v) for q, v in m.get_params().items()})

class Trans(Base):
    def fit_transform(self, X, y=None):
        return self.fit(X, y).transform(X)
    def _old(self, names=None):
        return list(names) if names is not None else list(self.feature_names_in_) if hasattr(self, 'feature_names_in_') else [f"x{j}" for j in range(self.n_features_in_)]
    def get_feature_names_out(self, names=None):
        return np.array(self._old(names))
    def set_output(self, transform=None):
        if transform == 'pandas':
            import pandas as pd
            def go(X, y=None):
                a = type(self).transform(self, X)
                return pd.DataFrame(a.a if isinstance(a, csr) else a, columns=list(self.get_feature_names_out()), index=X.index if hasattr(X, 'index') and hasattr(X, 'columns') else None)
            def both(X, y=None):
                self.fit(X, y)
                return go(X)
            self.transform, self.fit_transform = go, both
        return self

class Reg(Base):
    kind = 'reg'
    def score(self, X, y):
        return r2_score(y, self.predict(X))

class Clf(Base):
    kind = 'clf'
    def score(self, X, y):
        return accuracy_score(y, self.predict(X))
    def _labels(self, y):
        self.classes_ = np.unique(y)
        if len(self.classes_) < 2 and type(self).__name__ in ('LogisticRegression', 'GradientBoostingClassifier'):
            raise ValueError(f"This solver needs samples of at least 2 classes in the data, but the data contains only one class: {self.classes_[0]!r}")
        d = {c: i for i, c in enumerate(self.classes_.tolist())}
        return np.array([d[v] for v in y.tolist()])
    def predict(self, X):
        self._need('classes_')
        return self.classes_[np.argmax(self.predict_proba(X), axis=1)]

# ------------------------------------------------------------ linear models
class LinearRegression(Reg):
    P = {'fit_intercept': True}
    def fit(self, X, y):
        X, y = self._start(X, y)
        y = y.astype(float)
        if self.fit_intercept:
            mx, my = X.mean(axis=0), y.mean()
        else:
            mx, my = np.zeros(X.shape[1]), 0.0
        self.coef_ = np.linalg.pinv(X - mx) @ (y - my)
        self.intercept_ = my - mx @ self.coef_
        return self
    def predict(self, X):
        self._need('coef_')
        return self._in(X) @ self.coef_ + self.intercept_

class Ridge(LinearRegression):
    P = {'alpha': 1.0, 'fit_intercept': True}
    A = 1
    def fit(self, X, y):
        X, y = self._start(X, y)
        y = y.astype(float)
        mx, my = (X.mean(axis=0), y.mean()) if self.fit_intercept else (np.zeros(X.shape[1]), 0.0)
        Z = X - mx
        self.coef_ = np.linalg.solve(Z.T @ Z + self.alpha * np.eye(X.shape[1]), Z.T @ (y - my))
        self.intercept_ = my - mx @ self.coef_
        return self

class Lasso(LinearRegression):
    P = {'alpha': 1.0, 'fit_intercept': True, 'max_iter': 1000, 'tol': 0.0001}
    A = 1
    l1 = 1.0
    def fit(self, X, y):
        X, y = self._start(X, y)
        y = y.astype(float)
        n, d = X.shape
        mx, my = (X.mean(axis=0), y.mean()) if self.fit_intercept else (np.zeros(d), 0.0)
        Z = X - mx
        G, c = Z.T @ Z / n, Z.T @ (y - my) / n
        w, r = np.zeros(d), self.l1 if self.l1 == 1.0 else self.l1_ratio
        a, b = self.alpha * r, self.alpha * (1 - r)
        for it in range(self.max_iter):
            big = 0.0
            for j in range(d):
                if G[j, j] == 0:
                    continue
                q = c[j] - G[j] @ w + G[j, j] * w[j]
                v = np.sign(q) * max(abs(q) - a, 0) / (G[j, j] + b)
                big = max(big, abs(v - w[j]))
                w[j] = v
            if big < self.tol * 1e-3:
                break
        self.coef_, self.intercept_, self.n_iter_ = w, my - mx @ w, it + 1
        return self

class ElasticNet(Lasso):
    P = {'alpha': 1.0, 'l1_ratio': 0.5, 'fit_intercept': True, 'max_iter': 1000, 'tol': 0.0001}
    l1 = 0.5

def _soft(z):
    e = np.exp(z - z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

class LogisticRegression(Clf):
    P = {'C': 1.0, 'max_iter': 100, 'random_state': None, 'fit_intercept': True, 'solver': 'lbfgs', 'class_weight': None}
    def fit(self, X, y):
        X, y = self._start(X, y)
        t = self._labels(y)
        n, d = X.shape
        K = len(self.classes_)
        Z = np.hstack([X, np.ones((n, 1))]) if self.fit_intercept else X
        m = Z.shape[1]
        R = np.eye(m) / self.C
        if self.fit_intercept:
            R[d, d] = 1e-9
        s = np.ones(n)
        if self.class_weight == 'balanced':
            c = np.bincount(t)
            s = (n / (K * c))[t]
        elif self.class_weight is not None:
            s = np.array([self.class_weight.get(v, 1) for v in y.tolist()], dtype=float)
        if K == 2:
            w = np.zeros(m)
            for i in range(self.max_iter):
                p = 1 / (1 + np.exp(-np.clip(Z @ w, -500, 500)))
                g = Z.T @ (s * (p - t)) + R @ w
                step = np.linalg.solve((Z * (s * p * (1 - p))[:, None]).T @ Z + R, g)
                w = w - step
                if np.abs(step).max() < 1e-7:
                    break
            W = w[None, :]
        else:
            W = np.zeros((K, m))
            T = np.eye(K)[t]
            for i in range(self.max_iter):
                Q = _soft(Z @ W.T)
                g = ((Q - T) * s[:, None]).T @ Z + W @ R
                H = np.zeros((K * m, K * m))
                for a in range(K):
                    for b in range(a, K):
                        q = Q[:, a] * ((a == b) - Q[:, b]) * s
                        B = (Z * q[:, None]).T @ Z + (R if a == b else 0)
                        H[a * m:(a + 1) * m, b * m:(b + 1) * m] = B
                        H[b * m:(b + 1) * m, a * m:(a + 1) * m] = B.T
                step = np.linalg.solve(H, g.ravel()).reshape(K, m)
                W = W - step
                if np.abs(step).max() < 1e-6:
                    break
        self.n_iter_ = np.array([i + 1])
        self.coef_ = W[:, :d]
        self.intercept_ = W[:, d] if self.fit_intercept else np.zeros(len(W))
        return self
    def decision_function(self, X):
        self._need('coef_')
        z = self._in(X) @ self.coef_.T + self.intercept_
        return z[:, 0] if z.shape[1] == 1 else z
    def predict_proba(self, X):
        z = self.decision_function(X)
        if z.ndim == 1:
            p = 1 / (1 + np.exp(-np.clip(z, -500, 500)))
            return np.column_stack([1 - p, p])
        return _soft(z)

# ------------------------------------------------------------ neighbours and Bayes
class _KNN:
    P = {'n_neighbors': 5, 'weights': 'uniform'}
    A = 1
    def _near(self, X):
        self._need('_Xt')
        X = self._in(X)
        if self.n_neighbors > len(self._Xt):
            raise ValueError(f"Expected n_neighbors <= n_samples_fit, but n_neighbors = {self.n_neighbors}, n_samples_fit = {len(self._Xt)}, n_samples = {len(X)}")
        D = dist2(X, self._Xt)
        i = np.argsort(D, axis=1)[:, :self.n_neighbors]
        d = np.sqrt(np.sort(D, axis=1)[:, :self.n_neighbors])
        return d, i
    def kneighbors(self, X):
        return self._near(X)
    def _w(self, d):
        if self.weights != 'distance':
            return np.ones(d.shape)
        z = d == 0
        w = 1 / np.where(z, 1, d)
        return np.where(z.any(axis=1)[:, None], z.astype(float), w)

class KNeighborsClassifier(_KNN, Clf):
    def fit(self, X, y):
        X, y = self._start(X, y)
        self._t, self._Xt = self._labels(y), X
        return self
    def predict_proba(self, X):
        d, i = self._near(X)
        w, t = self._w(d), self._t[i]
        p = np.stack([(w * (t == k)).sum(axis=1) for k in range(len(self.classes_))], axis=1)
        return p / p.sum(axis=1, keepdims=True)

class KNeighborsRegressor(_KNN, Reg):
    def fit(self, X, y):
        X, y = self._start(X, y)
        self._t, self._Xt = y.astype(float), X
        return self
    def predict(self, X):
        d, i = self._near(X)
        w = self._w(d)
        return (w * self._t[i]).sum(axis=1) / w.sum(axis=1)

class GaussianNB(Clf):
    P = {'var_smoothing': 1e-09}
    def fit(self, X, y):
        X, y = self._start(X, y)
        t = self._labels(y)
        e = self.var_smoothing * X.var(axis=0).max()
        K = range(len(self.classes_))
        self.theta_ = np.array([X[t == k].mean(axis=0) for k in K])
        self.var_ = np.array([X[t == k].var(axis=0) + e for k in K])
        self.class_count_ = np.bincount(t).astype(float)
        self.class_prior_ = self.class_count_ / len(t)
        return self
    def predict_proba(self, X):
        self._need('theta_')
        X = self._in(X)
        L = [np.log(self.class_prior_[k]) - 0.5 * np.log(2 * np.pi * self.var_[k]).sum() - 0.5 * ((X - self.theta_[k]) ** 2 / self.var_[k]).sum(axis=1) for k in range(len(self.classes_))]
        return _soft(np.stack(L, axis=1))

class MultinomialNB(Clf):
    P = {'alpha': 1.0}
    def fit(self, X, y):
        X, y = self._start(X, y)
        t = self._labels(y)
        c = np.array([X[t == k].sum(axis=0) for k in range(len(self.classes_))])
        self.feature_count_, self.class_count_ = c, np.bincount(t).astype(float)
        self.feature_log_prob_ = np.log(c + self.alpha) - np.log((c + self.alpha).sum(axis=1, keepdims=True))
        self.class_log_prior_ = np.log(self.class_count_ / len(t))
        return self
    def predict_proba(self, X):
        self._need('feature_log_prob_')
        return _soft(self._in(X) @ self.feature_log_prob_.T + self.class_log_prior_)

class DummyClassifier(Clf):
    P = {'strategy': 'prior'}
    def fit(self, X, y):
        y = _y(y)
        self.class_prior_ = np.bincount(self._labels(y)) / len(y)
        return self
    def predict_proba(self, X):
        self._need('class_prior_')
        return np.tile(self.class_prior_, (len(X), 1))

class DummyRegressor(Reg):
    P = {'strategy': 'mean'}
    def fit(self, X, y):
        self.constant_ = np.median(y) if self.strategy == 'median' else np.mean(y)
        return self
    def predict(self, X):
        self._need('constant_')
        return np.full(len(X), self.constant_)

# ------------------------------------------------------------ trees and forests
def _seed(s):
    return np.random.randint(0, 1000000) if s is None else s

class _Tree:
    P = {'criterion': 'gini', 'max_depth': None, 'min_samples_split': 2, 'min_samples_leaf': 1, 'max_features': None, 'random_state': None}
    def _grow(self, X, t, K):
        f = X.shape[1]
        m = self.max_features
        m = f if m is None else max(1, int(np.sqrt(f))) if m == 'sqrt' else max(1, int(np.log2(f))) if m == 'log2' else max(1, int(m * f)) if isinstance(m, float) else m
        self.tree_ = grow(X, t, K, self.criterion, 1000 if self.max_depth is None else self.max_depth, self.min_samples_split, self.min_samples_leaf, m, _seed(self.random_state) if m < f else 0)
        self.feature_importances_ = self.tree_.importances
        return self
    def get_depth(self):
        self._need('tree_')
        return self.tree_.max_depth
    def get_n_leaves(self):
        self._need('tree_')
        return self.tree_.n_leaves
    def apply(self, X):
        self._need('tree_')
        return leaf(self.tree_, self._in(X), True)

class DecisionTreeClassifier(_Tree, Clf):
    def fit(self, X, y):
        X, y = self._start(X, y)
        t = self._labels(y)
        return self._grow(X, t, len(self.classes_))
    def predict_proba(self, X):
        self._need('tree_')
        return leaf(self.tree_, self._in(X))

class DecisionTreeRegressor(_Tree, Reg):
    P = {'criterion': 'squared_error', 'max_depth': None, 'min_samples_split': 2, 'min_samples_leaf': 1, 'max_features': None, 'random_state': None}
    def fit(self, X, y):
        X, y = self._start(X, y)
        return self._grow(X, y.astype(float), 0)
    def predict(self, X):
        self._need('tree_')
        return leaf(self.tree_, self._in(X))[:, 0]

def export_text(tree, feature_names=None, decimals=2):
    t, o = tree.tree_, []
    def go(i, d):
        s = '|   ' * d + '|--- '
        if t.feature[i] < 0:
            v = t.value[i]
            o.append(s + (f"class: {tree.classes_[int(np.argmax(v))]}" if hasattr(tree, 'classes_') else f"value: [{v[0]:.{decimals}f}]"))
            return
        n = feature_names[t.feature[i]] if feature_names is not None else f"feature_{t.feature[i]}"
        o.append(f"{s}{n} <= {t.threshold[i]:.{decimals}f}")
        go(t.children_left[i], d + 1)
        o.append(f"{s}{n} >  {t.threshold[i]:.{decimals}f}")
        go(t.children_right[i], d + 1)
    go(0, 0)
    return '\n'.join(o) + '\n'

class _Forest:
    P = {'n_estimators': 100, 'max_depth': None, 'min_samples_split': 2, 'min_samples_leaf': 1, 'max_features': 'sqrt', 'bootstrap': True, 'oob_score': False, 'random_state': None, 'n_jobs': None}
    A = 1
    def _many(self, X, t, K, crit):
        n, f = X.shape
        r = np.random.RandomState(_seed(self.random_state))
        T = DecisionTreeClassifier if K else DecisionTreeRegressor
        self.estimators_, imp = [], np.zeros(f)
        seen, votes = np.zeros(n), np.zeros((n, max(K, 1)))
        for i in range(self.n_estimators):
            m = T(max_depth=self.max_depth, min_samples_split=self.min_samples_split, min_samples_leaf=self.min_samples_leaf, max_features=self.max_features, random_state=int(r.randint(0, 2147483647)))
            m.n_features_in_ = f
            ix = r.randint(0, n, n) if self.bootstrap else np.arange(n)
            m._grow(X[ix], t[ix], K)
            if K:
                m.classes_ = np.arange(K)
            self.estimators_.append(m)
            imp += m.feature_importances_
            if self.oob_score:
                out = np.ones(n, dtype=bool)
                out[ix] = False
                votes[out] += leaf(m.tree_, X[out])
                seen[out] += 1
        self.feature_importances_ = imp / max(imp.sum(), 1e-12)
        if self.oob_score:
            ok = seen > 0
            self.oob_score_ = np.mean(np.argmax(votes[ok], axis=1) == t[ok]) if K else r2_score(t[ok], votes[ok][:, 0] / seen[ok])
        return self
    def _mean(self, X):
        self._need('estimators_')
        X = self._in(X)
        s = 0
        for m in self.estimators_:
            s = s + leaf(m.tree_, X)
        return s / len(self.estimators_)

class RandomForestClassifier(_Forest, Clf):
    def fit(self, X, y):
        X, y = self._start(X, y)
        t = self._labels(y)
        return self._many(X, t, len(self.classes_), 'gini')
    def predict_proba(self, X):
        return self._mean(X)

class RandomForestRegressor(_Forest, Reg):
    P = {'n_estimators': 100, 'max_depth': None, 'min_samples_split': 2, 'min_samples_leaf': 1, 'max_features': 1.0, 'bootstrap': True, 'oob_score': False, 'random_state': None, 'n_jobs': None}
    def fit(self, X, y):
        X, y = self._start(X, y)
        return self._many(X, y.astype(float), 0, 'squared_error')
    def predict(self, X):
        return self._mean(X)[:, 0]

class GradientBoostingRegressor(Reg):
    P = {'learning_rate': 0.1, 'n_estimators': 100, 'max_depth': 3, 'min_samples_split': 2, 'min_samples_leaf': 1, 'random_state': None}
    def fit(self, X, y):
        X, y = self._start(X, y)
        y = y.astype(float)
        self.init_, self.estimators_, self.train_score_ = y.mean(), [], []
        F = np.full(len(y), self.init_)
        for i in range(self.n_estimators):
            t = grow(X, y - F, 0, 'friedman_mse', self.max_depth, self.min_samples_split, self.min_samples_leaf, X.shape[1], 0)
            F = F + self.learning_rate * leaf(t, X)[:, 0]
            self.estimators_.append(t)
            self.train_score_.append(float(((y - F) ** 2).mean()))
        self.train_score_ = np.array(self.train_score_)
        return self._imp(X.shape[1])
    def _imp(self, f):
        s = sum([t.gains for t in self.estimators_], np.zeros(f))
        self.feature_importances_ = s / max(s.sum(), 1e-12)
        return self
    def staged_predict(self, X):
        self._need('estimators_')
        X, F, o = self._in(X), self.init_, []
        for t in self.estimators_:
            F = F + self.learning_rate * leaf(t, X)[:, 0]
            o.append(F)
        return o
    def predict(self, X):
        return self.staged_predict(X)[-1]

class GradientBoostingClassifier(Clf):
    P = GradientBoostingRegressor.P
    def fit(self, X, y):
        X, y = self._start(X, y)
        t = self._labels(y)
        if len(self.classes_) > 2:
            raise NotImplementedError("Computey's GradientBoostingClassifier only knows two classes for now")
        p0 = t.mean()
        self.init_, self.estimators_ = np.log(p0 / (1 - p0)), []
        F = np.full(len(t), self.init_)
        for i in range(self.n_estimators):
            p = 1 / (1 + np.exp(-F))
            m = grow(X, t - p, 0, 'friedman_mse', self.max_depth, self.min_samples_split, self.min_samples_leaf, X.shape[1], 0)
            at = leaf(m, X, True)
            for q in np.unique(at):
                k = at == q
                m.put(int(q), (t[k] - p[k]).sum() / max((p[k] * (1 - p[k])).sum(), 1e-12))
            F = F + self.learning_rate * leaf(m, X)[:, 0]
            self.estimators_.append(m)
        s = sum([m.gains for m in self.estimators_], np.zeros(X.shape[1]))
        self.feature_importances_ = s / max(s.sum(), 1e-12)
        return self
    def decision_function(self, X):
        self._need('estimators_')
        X = self._in(X)
        F = np.full(len(X), self.init_)
        for m in self.estimators_:
            F = F + self.learning_rate * leaf(m, X)[:, 0]
        return F
    def predict_proba(self, X):
        p = 1 / (1 + np.exp(-self.decision_function(X)))
        return np.column_stack([1 - p, p])

# ------------------------------------------------------------ clusters and components
class KMeans(Base):
    P = {'n_clusters': 8, 'init': 'k-means++', 'n_init': 'auto', 'max_iter': 300, 'random_state': None}
    A = 1
    def fit(self, X, y=None):
        X = self._start(X)
        n, k = len(X), self.n_clusters
        if n < k:
            raise ValueError(f"n_samples={n} should be >= n_clusters={k}.")
        r = np.random.RandomState(_seed(self.random_state))
        best = None
        given = not isinstance(self.init, str)
        for go in range(1 if given else 4 if self.n_init == 'auto' else self.n_init):
            if given:
                C = np.asarray(self.init).astype(float)
            elif self.init == 'random':
                C = X[r.permutation(n)[:k]]
            else:
                C = X[[int(r.randint(0, n))]]
                while len(C) < k:
                    d = dist2(X, C).min(axis=1)
                    s = d.sum()
                    C = np.vstack([C, X[int(r.choice(n, p=d / s)) if s > 0 else int(r.randint(0, n))]])
            for it in range(self.max_iter):
                D = dist2(X, C)
                l = np.argmin(D, axis=1)
                N = np.array([X[l == j].mean(axis=0) if (l == j).any() else C[j] for j in range(k)])
                same = np.allclose(N, C, rtol=0, atol=1e-10)
                C = N
                if same:
                    break
            D = dist2(X, C)
            cost = D.min(axis=1).sum()
            if best is None or cost < best[0] - 1e-9:
                best = (cost, C, np.argmin(D, axis=1), it + 1)
        self.inertia_, self.cluster_centers_, self.labels_, self.n_iter_ = best
        return self
    def predict(self, X):
        self._need('cluster_centers_')
        return np.argmin(dist2(self._in(X), self.cluster_centers_), axis=1)
    def fit_predict(self, X, y=None):
        return self.fit(X).labels_
    def transform(self, X):
        self._need('cluster_centers_')
        return np.sqrt(dist2(self._in(X), self.cluster_centers_))

class DBSCAN(Base):
    P = {'eps': 0.5, 'min_samples': 5}
    A = 1
    def fit(self, X, y=None):
        X = self._start(X)
        near = [np.nonzero(r)[0].tolist() for r in dist2(X, X) <= self.eps ** 2 + 1e-12]
        core = [len(q) >= self.min_samples for q in near]
        l, c = [-1] * len(X), 0
        for i in range(len(X)):
            if l[i] != -1 or not core[i]:
                continue
            todo = [i]
            l[i] = c
            while todo:
                for q in near[todo.pop()]:
                    if l[q] == -1:
                        l[q] = c
                        if core[q]:
                            todo.append(q)
            c += 1
        self.labels_ = np.array(l)
        self.core_sample_indices_ = np.array([i for i in range(len(X)) if core[i]], dtype=int)
        return self
    def fit_predict(self, X, y=None):
        return self.fit(X).labels_

class PCA(Trans):
    P = {'n_components': None, 'whiten': False, 'random_state': None}
    A = 1
    def fit(self, X, y=None):
        X = self._start(X)
        n, d = X.shape
        k = min(n, d)
        if isinstance(self.n_components, int) and self.n_components > k:
            raise ValueError(f"n_components={self.n_components} must be between 0 and min(n_samples, n_features)={k} with svd_solver='full'")
        self.mean_ = X.mean(axis=0)
        U, s, V = np.linalg.svd(X - self.mean_, full_matrices=False)
        V = V * np.sign(V[np.arange(len(V)), np.argmax(np.abs(V), axis=1)])[:, None]
        v = s ** 2 / (n - 1)
        q = v / v.sum()
        if self.n_components is None:
            m = k
        elif isinstance(self.n_components, float):
            m = int((np.cumsum(q) < self.n_components - 1e-12).sum()) + 1
        else:
            m = self.n_components
        self.n_components_, self.components_ = m, V[:m]
        self.explained_variance_, self.explained_variance_ratio_, self.singular_values_ = v[:m], q[:m], s[:m]
        return self
    def transform(self, X):
        self._need('components_')
        Z = (self._in(X) - self.mean_) @ self.components_.T
        return Z / np.sqrt(self.explained_variance_) if self.whiten else Z
    def inverse_transform(self, Z):
        self._need('components_')
        Z = np.asarray(Z)
        if self.whiten:
            Z = Z * np.sqrt(self.explained_variance_)
        return Z @ self.components_ + self.mean_

# ------------------------------------------------------------ getting data ready
class StandardScaler(Trans):
    P = {'with_mean': True, 'with_std': True}
    def fit(self, X, y=None):
        self._note(X)
        X = _X(X, 'StandardScaler', True)
        self.n_features_in_ = X.shape[1]
        self.mean_, self.var_ = np.nanmean(X, axis=0) if np.isnan(X).any() else X.mean(axis=0), np.nanvar(X, axis=0) if np.isnan(X).any() else X.var(axis=0)
        s = np.sqrt(self.var_)
        self.scale_ = np.where(s == 0, 1.0, s)
        return self
    def transform(self, X):
        self._need('mean_')
        X = self._in(X)
        return (X - (self.mean_ if self.with_mean else 0)) / (self.scale_ if self.with_std else 1)
    def inverse_transform(self, X):
        self._need('mean_')
        return _X(X) * (self.scale_ if self.with_std else 1) + (self.mean_ if self.with_mean else 0)

class MinMaxScaler(Trans):
    P = {'feature_range': (0, 1)}
    A = 1
    def fit(self, X, y=None):
        X = self._start(X)
        self.data_min_, self.data_max_ = X.min(axis=0), X.max(axis=0)
        r = self.data_max_ - self.data_min_
        self.scale_ = (self.feature_range[1] - self.feature_range[0]) / np.where(r == 0, 1, r)
        self.min_ = self.feature_range[0] - self.data_min_ * self.scale_
        return self
    def transform(self, X):
        self._need('scale_')
        return self._in(X) * self.scale_ + self.min_
    def inverse_transform(self, X):
        return (_X(X) - self.min_) / self.scale_

class LabelEncoder(Base):
    def fit(self, y):
        self.classes_ = np.unique(_y(y))
        return self
    def transform(self, y):
        self._need('classes_')
        d = {c: i for i, c in enumerate(self.classes_.tolist())}
        l = _y(y).tolist()
        new = [v for v in l if v not in d]
        if new:
            raise ValueError(f"y contains previously unseen labels: {sorted(set(new))}")
        return np.array([d[v] for v in l])
    def fit_transform(self, y):
        return self.fit(y).transform(y)
    def inverse_transform(self, t):
        return self.classes_[np.asarray(t)]

def _cols(X):
    if hasattr(X, 'columns'):
        return [X[c].tolist() for c in X.columns], [str(c) for c in X.columns]
    X = X if isinstance(X, list) else np.asarray(X).tolist()
    if len(X) and not isinstance(X[0], (list, tuple)):
        raise ValueError("Expected 2D array, got 1D array instead")
    n = len(X[0])
    return [[r[j] for r in X] for j in range(n)], [f"x{j}" for j in range(n)]

class OneHotEncoder(Trans):
    P = {'drop': None, 'sparse_output': True, 'handle_unknown': 'error'}
    def fit(self, X, y=None):
        self._note(X)
        c, self._n = _cols(X)
        self.n_features_in_ = len(c)
        self.categories_ = [np.array(sorted(set(q))) for q in c]
        return self
    def transform(self, X):
        self._need('categories_')
        c, _ = _cols(X)
        o = []
        for j in range(len(c)):
            k = self.categories_[j].tolist()
            if self.handle_unknown == 'error':
                new = [v for v in c[j] if v not in k]
                if new:
                    raise ValueError(f"Found unknown categories {sorted(set(new))} in column {j} during transform")
            if self.drop == 'first':
                k = k[1:]
            for v in k:
                o.append([1.0 if q == v else 0.0 for q in c[j]])
        a = np.array(o).T
        return csr(a) if self.sparse_output else a
    def get_feature_names_out(self, names=None):
        self._need('categories_')
        return np.array([f"{n}_{v}" for n, k in zip(self._n if names is None else names, self.categories_) for v in (k.tolist()[1:] if self.drop == 'first' else k.tolist())])

class PolynomialFeatures(Trans):
    P = {'degree': 2, 'interaction_only': False, 'include_bias': True}
    A = 1
    def fit(self, X, y=None):
        X = self._start(X)
        d, o = X.shape[1], []
        now = [()]
        for g in range(self.degree + 1):
            if g or self.include_bias:
                o += now
            now = [p + (j,) for p in now for j in range(p[-1] + (1 if self.interaction_only else 0) if p else 0, d)]
        self._c, self.n_output_features_ = o, len(o)
        return self
    def transform(self, X):
        self._need('_c')
        X = self._in(X)
        return np.stack([np.prod(X[:, list(c)], axis=1) if c else np.ones(len(X)) for c in self._c], axis=1)
    def get_feature_names_out(self, names=None):
        n = self._old(names)
        return np.array([' '.join([n[j] + (f"^{c.count(j)}" if c.count(j) > 1 else '') for j in sorted(set(c))]) or '1' for c in self._c])

def _gone(v):
    return v is None or (isinstance(v, float) and v != v)

class SimpleImputer(Trans):
    P = {'strategy': 'mean', 'fill_value': None}
    def fit(self, X, y=None):
        self._note(X)
        c, _ = _cols(X)
        self.n_features_in_ = len(c)
        r, self._text = [], any(isinstance(v, str) for q in c for v in q)
        if self._text and self.strategy in ('mean', 'median'):
            w = [v for q in c for v in q if isinstance(v, str)][0]
            raise ValueError(f"Cannot use {self.strategy} strategy with non-numeric data:\ncould not convert string to float: {w!r}")
        for q in c:
            v = [x for x in q if not _gone(x)]
            if self.strategy == 'constant':
                r.append(('missing_value' if self._text else 0.0) if self.fill_value is None else self.fill_value)
            elif self.strategy == 'most_frequent':
                k = sorted(set(v))
                r.append(k[int(np.argmax([v.count(x) for x in k]))])
            else:
                v = np.array(v, dtype=float)
                r.append(np.median(v) if self.strategy == 'median' else np.mean(v))
        self.statistics_ = np.array(r) if self._text else np.array(r, dtype=float)
        return self
    def transform(self, X):
        self._need('statistics_')
        if self._text:
            c, _ = _cols(X)
            f = self.statistics_.tolist()
            return np.array([[f[j] if _gone(v) else v for v in q] for j, q in enumerate(c)]).T
        X = self._in(X, True)
        return np.where(np.isnan(X), self.statistics_, X)

STOP = set("a about all an and are as at be been but by can do for from had has have he her his how i if in into is it its me my no not of on or our she so some than that the their them then there they this to up was we were what when which who will with would you your".split())

class CountVectorizer(Trans):
    P = {'lowercase': True, 'stop_words': None, 'ngram_range': (1, 1), 'max_features': None, 'min_df': 1, 'binary': False}
    def _tok(self, s):
        w = [q for q in re.findall(r"\b\w\w+\b", s.lower() if self.lowercase else s)]
        if self.stop_words is not None:
            stop = STOP if self.stop_words == 'english' else self.stop_words
            w = [q for q in w if q not in stop]
        a, b = self.ngram_range
        return [' '.join(w[i:i + n]) for n in range(a, b + 1) for i in range(len(w) - n + 1)]
    def _count(self, docs):
        V = self.vocabulary_
        a = np.zeros((len(docs), len(V)), dtype=int)
        for i, s in enumerate(docs):
            for t in self._tok(s):
                if t in V:
                    a[i, V[t]] = 1 if self.binary else a[i, V[t]] + 1
        return a
    def fit(self, docs, y=None):
        if isinstance(docs, str):
            raise ValueError("Iterable over raw text documents expected, string object received.")
        docs = list(docs)
        tf, df = {}, {}
        for s in docs:
            t = self._tok(s)
            for q in t:
                tf[q] = tf.get(q, 0) + 1
            for q in set(t):
                df[q] = df.get(q, 0) + 1
        w = sorted([q for q in tf if df[q] >= self.min_df])
        if self.max_features is not None:
            w = sorted(sorted(w, key=lambda q: -tf[q])[:self.max_features])
        if not w:
            raise ValueError("empty vocabulary; perhaps the documents only contain stop words")
        self.vocabulary_ = {q: i for i, q in enumerate(w)}
        self._after(docs)
        return self
    def _after(self, docs):
        pass
    def transform(self, docs):
        self._need('vocabulary_')
        return csr(self._count(list(docs)))
    def get_feature_names_out(self, names=None):
        self._need('vocabulary_')
        return np.array(sorted(self.vocabulary_))

class TfidfVectorizer(CountVectorizer):
    def _after(self, docs):
        d = (self._count(docs) > 0).sum(axis=0)
        self.idf_ = np.log((1 + len(docs)) / (1 + d)) + 1
    def transform(self, docs):
        self._need('vocabulary_')
        a = self._count(list(docs)) * self.idf_
        n = np.sqrt((a ** 2).sum(axis=1, keepdims=True))
        return csr(a / np.where(n == 0, 1, n))

# ------------------------------------------------------------ pipelines
class Pipeline(Base):
    P = {'steps': None, 'verbose': False}
    A = 1
    def __repr__(self):
        return "Pipeline(steps=[" + ', '.join([f"({n!r}, {m!r})" for n, m in self.steps]) + "])"
    @property
    def kind(self):
        return getattr(self.steps[-1][1], 'kind', None)
    @property
    def named_steps(self):
        return dict(self.steps)
    @property
    def classes_(self):
        return self.steps[-1][1].classes_
    def __getitem__(self, i):
        return dict(self.steps)[i] if isinstance(i, str) else self.steps[i][1]
    def __len__(self):
        return len(self.steps)
    def set_output(self, transform=None):
        for _, m in self.steps:
            if hasattr(m, 'set_output'):
                m.set_output(transform=transform)
        return self
    def get_params(self, deep=True):
        return {'steps': [(n, clone(m) if isinstance(m, Base) else m) for n, m in self.steps]}
    def set_params(self, **k):
        for q in k:
            n, _, p = q.partition('__')
            if n not in dict(self.steps):
                raise ValueError(f"Invalid parameter {n!r} for estimator {self!r}.")
            dict(self.steps)[n].set_params(**{p: k[q]})
        return self
    def _go(self, X):
        for n, m in self.steps[:-1]:
            X = m.transform(X)
        return X
    def fit(self, X, y=None):
        for n, m in self.steps[:-1]:
            X = m.fit_transform(X, y)
        m = self.steps[-1][1]
        if y is None:
            m.fit(X)
        else:
            m.fit(X, y)
        return self
    def predict(self, X):
        return self.steps[-1][1].predict(self._go(X))
    def get_feature_names_out(self, names=None):
        n = names
        for _, m in self.steps:
            n = m.get_feature_names_out() if isinstance(m, ColumnTransformer) else m.get_feature_names_out(n)
        return n
    def predict_proba(self, X):
        return self.steps[-1][1].predict_proba(self._go(X))
    def decision_function(self, X):
        return self.steps[-1][1].decision_function(self._go(X))
    def transform(self, X):
        return self.steps[-1][1].transform(self._go(X))
    def fit_transform(self, X, y=None):
        for n, m in self.steps[:-1]:
            X = m.fit_transform(X, y)
        return self.steps[-1][1].fit_transform(X, y)
    def score(self, X, y):
        return self.steps[-1][1].score(self._go(X), y)

def make_pipeline(*ms):
    n = [type(m).__name__.lower() for m in ms]
    return Pipeline([(q if n.count(q) == 1 else f"{q}-{n[:i + 1].count(q)}", m) for i, (q, m) in enumerate(zip(n, ms))])

class ColumnTransformer(Trans):
    P = {'transformers': None, 'remainder': 'drop'}
    A = 1
    def _take(self, X, c):
        return X[c] if hasattr(X, 'columns') else np.asarray(X)[:, c]
    def _all(self, X, fit):
        o = []
        if fit:
            self._seen = _names(X)
        for n, m, c in self.transformers:
            p = self._take(X, c)
            if m == 'drop':
                continue
            a = p if m == 'passthrough' else m.fit_transform(p) if fit else m.transform(p)
            o.append(_X(a, n, True))
        if self.remainder == 'passthrough' and hasattr(X, 'columns'):
            used = [q for _, _, c in self.transformers for q in c]
            o.append(_X(X[[q for q in X.columns if q not in used]], '', True))
        return np.hstack(o)
    def fit(self, X, y=None):
        self._all(X, True)
        self.ok_ = True
        return self
    def fit_transform(self, X, y=None):
        self.ok_ = True
        return self._all(X, True)
    def transform(self, X):
        self._need('ok_')
        return self._all(X, False)
    @property
    def named_transformers_(self):
        return {n: m for n, m, _ in self.transformers}
    def get_feature_names_out(self, names=None):
        self._need('ok_')
        o = []
        for n, m, c in self.transformers:
            q = [c] if isinstance(c, str) else [v if isinstance(v, str) else (self._seen[v] if self._seen else f"x{v}") for v in c]
            o += [f"{n}__{v}" for v in (q if m == 'passthrough' else m.get_feature_names_out() if hasattr(m, 'get_feature_names_out') else q)]
        if self.remainder == 'passthrough':
            used = [v for _, _, c in self.transformers for v in c]
            o += [f"remainder__{v}" for v in (self._seen or []) if v not in used]
        return np.array(o)

# ------------------------------------------------------------ splitting and testing
def _at(a, ix):
    if hasattr(a, 'iloc'):
        return a.iloc[ix]
    if isinstance(a, (list, tuple)):
        return [a[int(i)] for i in ix]
    return np.asarray(a)[ix]

def _strat(y, m, r):
    y = _y(y).tolist()
    n, k = len(y), sorted(set(y))
    if min([y.count(q) for q in k]) < 2:
        raise ValueError("The least populated classes in y have only 1 member, which is too few. The minimum number of groups for any class cannot be less than 2.")
    w = [y.count(q) * m / n for q in k]
    c = [int(q) for q in w]
    for j in sorted(range(len(k)), key=lambda j: c[j] - w[j])[:m - sum(c)]:
        c[j] += 1
    te, tr = [], []
    for q, u in zip(k, c):
        ix = [i for i in range(n) if y[i] == q]
        p = [ix[int(i)] for i in r.permutation(len(ix))]
        te += p[:u]
        tr += p[u:]
    return np.array(tr)[r.permutation(len(tr))], np.array(te)[r.permutation(len(te))]

def train_test_split(*arrays, test_size=None, train_size=None, random_state=None, shuffle=True, stratify=None):
    if not arrays:
        raise ValueError("At least one array required as input")
    n = len(arrays[0])
    for a in arrays:
        if len(a) != n:
            raise ValueError(f"Found input variables with inconsistent numbers of samples: {[len(a) for a in arrays]}")
    if test_size is None:
        test_size = 0.25 if train_size is None else (1 - train_size if isinstance(train_size, float) else n - train_size)
    m = int(np.ceil(test_size * n - 1e-9)) if isinstance(test_size, float) else test_size
    if m <= 0 or m >= n:
        raise ValueError(f"With n_samples={n}, test_size={test_size} and train_size={train_size}, the resulting train set will be empty. Adjust any of the aforementioned parameters.")
    r = np.random.RandomState(random_state) if random_state is not None else np.random
    if not shuffle:
        tr, te = np.arange(n - m), np.arange(n - m, n)
    elif stratify is not None:
        tr, te = _strat(stratify, m, r)
    else:
        p = r.permutation(n)
        te, tr = p[:m], p[m:]
    o = []
    for a in arrays:
        o += [_at(a, tr), _at(a, te)]
    return o

class KFold(Base):
    P = {'n_splits': 5, 'shuffle': False, 'random_state': None}
    A = 1
    def get_n_splits(self, X=None, y=None):
        return self.n_splits
    def split(self, X, y=None):
        n, k = len(X), self.n_splits
        if k > n:
            raise ValueError(f"Cannot have number of splits n_splits={k} greater than the number of samples: n_samples={n}.")
        ix = np.arange(n)
        if self.shuffle:
            (np.random if self.random_state is None else np.random.RandomState(self.random_state)).shuffle(ix)
        o, a = [], 0
        for i in range(k):
            b = a + n // k + (1 if i < n % k else 0)
            t = np.zeros(n, dtype=bool)
            t[ix[a:b]] = True
            o.append((np.nonzero(~t)[0], np.nonzero(t)[0]))
            a = b
        return o

class StratifiedKFold(KFold):
    def split(self, X, y=None):
        y, k = _y(y).tolist(), self.n_splits
        first = []
        for v in y:
            if v not in first:
                first.append(v)
        c = [y.count(v) for v in first]
        if k > max(c):
            raise ValueError(f"n_splits={k} cannot be greater than the number of members in each class.")
        order = [j for j in range(len(first)) for _ in range(c[j])]
        fold = np.zeros(len(y), dtype=int)
        r = np.random if self.random_state is None else np.random.RandomState(self.random_state)
        for j, v in enumerate(first):
            f = np.array([i for i in range(k) for _ in range(order[i::k].count(j))])
            if self.shuffle:
                r.shuffle(f)
            fold[np.array([q == v for q in y])] = f
        return [(np.nonzero(fold != i)[0], np.nonzero(fold == i)[0]) for i in range(k)]

SCORE = {
    'accuracy': lambda m, X, y: accuracy_score(y, m.predict(X)),
    'f1': lambda m, X, y: f1_score(y, m.predict(X)),
    'precision': lambda m, X, y: precision_score(y, m.predict(X)),
    'recall': lambda m, X, y: recall_score(y, m.predict(X)),
    'f1_macro': lambda m, X, y: f1_score(y, m.predict(X), average='macro'),
    'roc_auc': lambda m, X, y: roc_auc_score(y, m.predict_proba(X)[:, 1]),
    'neg_log_loss': lambda m, X, y: -log_loss(y, m.predict_proba(X)),
    'r2': lambda m, X, y: r2_score(y, m.predict(X)),
    'neg_mean_squared_error': lambda m, X, y: -mean_squared_error(y, m.predict(X)),
    'neg_root_mean_squared_error': lambda m, X, y: -root_mean_squared_error(y, m.predict(X)),
    'neg_mean_absolute_error': lambda m, X, y: -mean_absolute_error(y, m.predict(X)),
}

def _cv(m, cv):
    if cv is None or isinstance(cv, int):
        return (StratifiedKFold if getattr(m, 'kind', None) == 'clf' else KFold)(5 if cv is None else cv)
    return cv

def cross_val_score(estimator, X, y=None, scoring=None, cv=None):
    if scoring is not None and scoring not in SCORE:
        raise ValueError(f"{scoring!r} is not a valid scoring value. Use one of {sorted(SCORE)}")
    o = []
    for a, b in _cv(estimator, cv).split(X, y):
        m = clone(estimator).fit(_at(X, a), _at(y, a))
        o.append(m.score(_at(X, b), _at(y, b)) if scoring is None else SCORE[scoring](m, _at(X, b), _at(y, b)))
    return np.array(o, dtype=float)

class ParameterGrid:
    def __init__(self, g):
        self.g = g
    def __iter__(self):
        o = [{}]
        for k in sorted(self.g):
            o = [{**d, k: v} for d in o for v in self.g[k]]
        return iter(o)
    def __len__(self):
        return len(list(iter(self)))

class GridSearchCV(Base):
    P = {'estimator': None, 'param_grid': None, 'scoring': None, 'cv': None, 'n_jobs': None}
    A = 2
    def _tries(self):
        return list(ParameterGrid(self.param_grid))
    def fit(self, X, y=None):
        ps = self._tries()
        s = [cross_val_score(clone(self.estimator).set_params(**p), X, y, scoring=self.scoring, cv=self.cv) for p in ps]
        a = np.array([q.mean() for q in s])
        i = int(np.argmax(a))
        self.cv_results_ = {**{f'param_{k}': [p.get(k) for p in ps] for k in sorted(set([k for p in ps for k in p]))}, 'params': ps, **{f'split{j}_test_score': np.array([q[j] for q in s]) for j in range(len(s[0]))}, 'mean_test_score': a, 'std_test_score': np.array([q.std() for q in s]), 'rank_test_score': np.array([1 + int((a > v + 1e-12).sum()) for v in a])}
        self.best_index_, self.best_params_, self.best_score_ = i, ps[i], a[i]
        self.best_estimator_ = clone(self.estimator).set_params(**ps[i]).fit(X, y)
        return self
    def predict(self, X):
        self._need('best_estimator_')
        return self.best_estimator_.predict(X)
    def predict_proba(self, X):
        self._need('best_estimator_')
        return self.best_estimator_.predict_proba(X)
    def score(self, X, y):
        self._need('best_estimator_')
        return self.best_estimator_.score(X, y) if self.scoring is None else SCORE[self.scoring](self.best_estimator_, X, y)

class RandomizedSearchCV(GridSearchCV):
    P = {'estimator': None, 'param_distributions': None, 'n_iter': 10, 'scoring': None, 'cv': None, 'random_state': None, 'n_jobs': None}
    def _tries(self):
        a = list(ParameterGrid(self.param_distributions))
        r = np.random.RandomState(_seed(self.random_state))
        return [a[int(i)] for i in r.permutation(len(a))[:self.n_iter]]

def learning_curve(estimator, X, y, train_sizes=(0.1, 0.33, 0.55, 0.78, 1.0), cv=None, scoring=None):
    f = _cv(estimator, cv).split(X, y)
    n = [max(1, int(q * len(f[0][0]))) if q <= 1 else int(q) for q in train_sizes]
    tr, te = [], []
    for k in n:
        a, b = [], []
        for i, j in f:
            m = clone(estimator).fit(_at(X, i[:k]), _at(y, i[:k]))
            a.append(m.score(_at(X, i[:k]), _at(y, i[:k])))
            b.append(m.score(_at(X, j), _at(y, j)))
        tr.append(a)
        te.append(b)
    return np.array(n), np.array(tr), np.array(te)

# ------------------------------------------------------------ metrics
def _two(a, b):
    a, b = _y(a), _y(b)
    if len(a) != len(b):
        raise ValueError(f"Found input variables with inconsistent numbers of samples: [{len(a)}, {len(b)}]")
    return a, b

def accuracy_score(y_true, y_pred, normalize=True):
    a, b = _two(y_true, y_pred)
    if a.dtype != b.dtype and (b.dtype == float and not np.all(b == np.round(b))):
        raise ValueError("Classification metrics can't handle a mix of binary and continuous targets")
    return float((a == b).mean()) if normalize else int((a == b).sum())

def confusion_matrix(y_true, y_pred, labels=None):
    a, b = _two(y_true, y_pred)
    l = sorted(set(a.tolist() + b.tolist())) if labels is None else list(labels)
    p = list(zip(a.tolist(), b.tolist()))
    return np.array([[p.count((i, j)) for j in l] for i in l])

def _prf(y_true, y_pred, average, pos, zero):
    a, b = _two(y_true, y_pred)
    l = sorted(set(a.tolist() + b.tolist()))
    if average == 'binary':
        if len(l) > 2:
            raise ValueError("Target is multiclass but average='binary'. Please choose another average setting, one of [None, 'micro', 'macro', 'weighted'].")
        if pos not in l and len(l) == 2:
            raise ValueError(f"pos_label={pos} is not a valid label. It should be one of {l}")
        l = [pos]
    z, o = zero, []
    for k in l:
        t, g, r = int(((a == k) & (b == k)).sum()), int((b == k).sum()), int((a == k).sum())
        p, q = t / g if g else z, t / r if r else z
        o.append((p, q, 2 * t / (g + r) if g + r else z, r))
    if average == 'binary':
        return o[0]
    c = [np.array([float(v[i]) for v in o]) for i in range(4)]
    if average is None:
        return c
    if average == 'micro':
        m = accuracy_score(a, b)
        return m, m, m, len(a)
    w = c[3] / c[3].sum() if average == 'weighted' else np.ones(len(l)) / len(l)
    return float((c[0] * w).sum()), float((c[1] * w).sum()), float((c[2] * w).sum()), len(a)

def precision_score(y_true, y_pred, average='binary', pos_label=1, zero_division=0.0):
    return _prf(y_true, y_pred, average, pos_label, zero_division)[0]
def recall_score(y_true, y_pred, average='binary', pos_label=1, zero_division=0.0):
    return _prf(y_true, y_pred, average, pos_label, zero_division)[1]
def f1_score(y_true, y_pred, average='binary', pos_label=1, zero_division=0.0):
    return _prf(y_true, y_pred, average, pos_label, zero_division)[2]

def classification_report(y_true, y_pred, target_names=None, digits=2, zero_division=0.0):
    a, b = _two(y_true, y_pred)
    l = [str(q) for q in (sorted(set(a.tolist() + b.tolist())) if target_names is None else target_names)]
    p, r, f, s = _prf(a, b, None, 1, zero_division)
    w = max([len(q) for q in l] + [12])
    o = ' ' * (w + 1) + ''.join([f" {h:>9}" for h in ('precision', 'recall', 'f1-score', 'support')]) + '\n\n'
    for i in range(len(l)):
        o += f"{l[i]:>{w}}  {p[i]:>9.{digits}f} {r[i]:>9.{digits}f} {f[i]:>9.{digits}f} {int(s[i]):>9}\n"
    n = len(a)
    o += f"\n{'accuracy':>{w}}  {'':>9} {'':>9} {accuracy_score(a, b):>9.{digits}f} {n:>9}\n"
    for k in ('macro', 'weighted'):
        q = _prf(a, b, k, 1, zero_division)
        o += f"{k + ' avg':>{w}}  {q[0]:>9.{digits}f} {q[1]:>9.{digits}f} {q[2]:>9.{digits}f} {n:>9}\n"
    return o

def roc_curve(y_true, y_score):
    a, s = _two(y_true, y_score)
    a = (a == a.max()).astype(int)
    if a.min() == a.max():
        raise ValueError("Only one class present in y_true. ROC AUC score is not defined in that case.")
    t = np.unique(s)[::-1]
    P, N = a.sum(), len(a) - a.sum()
    tpr = np.array([0.0] + [float(((s >= q) & (a == 1)).sum() / P) for q in t])
    fpr = np.array([0.0] + [float(((s >= q) & (a == 0)).sum() / N) for q in t])
    return fpr, tpr, np.concatenate([[np.inf], t])

def auc(x, y):
    x, y = np.asarray(x), np.asarray(y)
    return float(((x[1:] - x[:-1]) * (y[1:] + y[:-1]) / 2).sum())

def roc_auc_score(y_true, y_score):
    f, t, _ = roc_curve(y_true, y_score)
    return auc(f, t)

def precision_recall_curve(y_true, y_score):
    a, s = _two(y_true, y_score)
    t = np.unique(s)
    p = [float((a[s >= q] == 1).mean()) for q in t]
    r = [float(((s >= q) & (a == 1)).sum() / (a == 1).sum()) for q in t]
    return np.array(p + [1.0]), np.array(r + [0.0]), t

def log_loss(y_true, y_pred):
    a, p = _y(y_true), np.asarray(y_pred)
    l = np.unique(a)
    if p.ndim == 1:
        p = np.column_stack([1 - p, p])
    p = np.clip(p, 2.220446049250313e-16, 1 - 2.220446049250313e-16)
    i = np.array([l.tolist().index(v) for v in a.tolist()])
    return float(-np.log(p[np.arange(len(a)), i]).mean())

def mean_squared_error(y_true, y_pred):
    a, b = _two(y_true, y_pred)
    return float(((a - b) ** 2).mean())
def root_mean_squared_error(y_true, y_pred):
    return mean_squared_error(y_true, y_pred) ** 0.5
def mean_absolute_error(y_true, y_pred):
    a, b = _two(y_true, y_pred)
    return float(np.abs(a - b).mean())
def r2_score(y_true, y_pred):
    a, b = _two(y_true, y_pred)
    t = ((a - a.mean()) ** 2).sum()
    e = ((a - b) ** 2).sum()
    return float(1 - e / t) if t else (1.0 if e == 0 else 0.0)

def silhouette_score(X, labels):
    X, l = _X(X), _y(labels)
    k = np.unique(l)
    if not 2 <= len(k) <= len(X) - 1:
        raise ValueError(f"Number of labels is {len(k)}. Valid values are 2 to n_samples - 1 (inclusive)")
    D = np.sqrt(dist2(X, X))
    M = np.stack([D[:, l == q].sum(axis=1) for q in k], axis=1)
    c = np.array([(l == q).sum() for q in k])
    o = []
    for i in range(len(X)):
        j = k.tolist().index(l[i])
        if c[j] == 1:
            o.append(0.0)
            continue
        a = M[i, j] / (c[j] - 1)
        b = min([M[i, q] / c[q] for q in range(len(k)) if q != j])
        o.append((b - a) / max(a, b))
    return float(np.mean(o))

# ------------------------------------------------------------ data to play with
class Bunch:
    def __init__(self, **k):
        for q in k:
            setattr(self, q, k[q])
        self._k = list(k)
    def keys(self):
        return self._k
    def __getitem__(self, q):
        if q not in self._k:
            raise KeyError(q)
        return getattr(self, q)
    def __contains__(self, q):
        return q in self._k
    def __repr__(self):
        return '{' + ', '.join([f"{q!r}: {getattr(self, q)!r}" for q in self._k]) + '}'

def load_iris(return_X_y=False, as_frame=False):
    X = np.array([int(IRIS[i:i + 2]) for i in range(0, 1200, 2)]).reshape(150, 4) / 10
    y = np.repeat([0, 1, 2], 50)
    n = ['sepal length (cm)', 'sepal width (cm)', 'petal length (cm)', 'petal width (cm)']
    if as_frame:
        import pandas as pd
        f = pd.DataFrame({c: X[:, j].tolist() for j, c in enumerate(n)})
        t = pd.Series(y.tolist(), name='target')
        if return_X_y:
            return f, t
        g = f.copy()
        g['target'] = y.tolist()
        return Bunch(data=f, target=t, frame=g, target_names=np.array(['setosa', 'versicolor', 'virginica']), feature_names=n)
    if return_X_y:
        return X, y
    return Bunch(data=X, target=y, target_names=np.array(['setosa', 'versicolor', 'virginica']), feature_names=n)

def load_digits(n_class=10, return_X_y=False, as_frame=False):
    X, y = np.array(DIG_X), np.array(DIG_Y)
    if n_class < 10:
        k = y < n_class
        X, y = X[k], y[k]
    n = [f'pixel_{i}_{j}' for i in range(8) for j in range(8)]
    if as_frame:
        import pandas as pd
        f = pd.DataFrame({c: X[:, j].tolist() for j, c in enumerate(n)})
        t = pd.Series(y.tolist(), name='target')
        if return_X_y:
            return f, t
        g = f.copy()
        g['target'] = y.tolist()
        return Bunch(data=f, target=t, frame=g, feature_names=n, target_names=np.arange(n_class), images=X.reshape(-1, 8, 8))
    if return_X_y:
        return X, y
    return Bunch(data=X, target=y, feature_names=n, target_names=np.arange(n_class), images=X.reshape(-1, 8, 8))

def _mix(X, y, r):
    ix = np.arange(len(X))
    r.shuffle(ix)
    return X[ix], y[ix]

def make_blobs(n_samples=100, n_features=2, centers=None, cluster_std=1.0, center_box=(-10.0, 10.0), shuffle=True, random_state=None):
    r = np.random if random_state is None else np.random.RandomState(random_state)
    if centers is None:
        centers = 3
    C = r.uniform(center_box[0], center_box[1], size=(centers, n_features)) if isinstance(centers, int) else np.asarray(centers).astype(float)
    k = len(C)
    X, y = [], []
    for i in range(k):
        n = n_samples // k + (1 if i < n_samples % k else 0)
        X.append(C[i] + (cluster_std if isinstance(cluster_std, (int, float)) else cluster_std[i]) * r.standard_normal((n, C.shape[1])))
        y += [i] * n
    X, y = np.vstack(X), np.array(y)
    return _mix(X, y, r) if shuffle else (X, y)

def make_moons(n_samples=100, shuffle=True, noise=None, random_state=None):
    r = np.random if random_state is None else np.random.RandomState(random_state)
    a = n_samples // 2
    b = n_samples - a
    u, v = np.linspace(0, np.pi, a), np.linspace(0, np.pi, b)
    X = np.vstack([np.column_stack([np.cos(u), np.sin(u)]), np.column_stack([1 - np.cos(v), 0.5 - np.sin(v)])])
    y = np.array([0] * a + [1] * b)
    if shuffle:
        X, y = _mix(X, y, r)
    if noise is not None:
        X = X + noise * r.standard_normal(X.shape)
    return X, y

def make_circles(n_samples=100, shuffle=True, noise=None, random_state=None, factor=0.8):
    r = np.random if random_state is None else np.random.RandomState(random_state)
    a = n_samples // 2
    b = n_samples - a
    u, v = np.linspace(0, 2 * np.pi, a, endpoint=False), np.linspace(0, 2 * np.pi, b, endpoint=False)
    X = np.vstack([np.column_stack([np.cos(u), np.sin(u)]), np.column_stack([np.cos(v), np.sin(v)]) * factor])
    y = np.array([0] * a + [1] * b)
    if shuffle:
        X, y = _mix(X, y, r)
    if noise is not None:
        X = X + noise * r.standard_normal(X.shape)
    return X, y
`;
/** Which name lives in which part of the library. */
export const SKP: Record<string, string> = {
  linear_model: 'LinearRegression Ridge Lasso ElasticNet LogisticRegression', neighbors: 'KNeighborsClassifier KNeighborsRegressor', naive_bayes: 'GaussianNB MultinomialNB', dummy: 'DummyClassifier DummyRegressor',
  tree: 'DecisionTreeClassifier DecisionTreeRegressor export_text', ensemble: 'RandomForestClassifier RandomForestRegressor GradientBoostingClassifier GradientBoostingRegressor', cluster: 'KMeans DBSCAN', decomposition: 'PCA',
  preprocessing: 'StandardScaler MinMaxScaler LabelEncoder OneHotEncoder PolynomialFeatures', impute: 'SimpleImputer', 'feature_extraction.text': 'CountVectorizer TfidfVectorizer', pipeline: 'Pipeline make_pipeline', compose: 'ColumnTransformer',
  model_selection: 'train_test_split KFold StratifiedKFold cross_val_score GridSearchCV RandomizedSearchCV ParameterGrid learning_curve',
  metrics: 'accuracy_score confusion_matrix precision_score recall_score f1_score classification_report roc_curve auc roc_auc_score precision_recall_curve log_loss mean_squared_error root_mean_squared_error mean_absolute_error r2_score silhouette_score',
  datasets: 'load_iris load_digits make_blobs make_moons make_circles', base: 'clone', exceptions: 'NotFittedError',
};
export const IRIS = '513514024930140247321302463115025036140254391704463414035034150244291402493115015437150248341602483014014330110158401202574415045439130451351403573817035138150354341702513715044636100251331705483419025030160250341604523515025234140247321602483116025434150452411501554214024931150250321202553513024936140144301302513415025035130345231303443213025035160651381904483014035138160246321402533715025033140270324714643245156931491555234013652846155728451363334716492433106629461352273914502035105930421560224010612947145629361367314414563045155827411062224515562539115932481861284013632549156128471264294313663044146828481467305017602945155726351055243811552437105827391260275116543045156034451667314715632344135630411355254013552644126130461458264012502333105627421357304212572942136229431351253011572841136333602558275119713059216329561865305822763066214925451773296318672558187236612565325120642753196830552157255020582851246432532365305518773867227726692360225015693257235628492077286720632749186733572172326018622848186130491864285621723058167428611979386420642856226328511561265614773061236334562464315518603048186931542167315624693151235827511968325923673357256730522363255019653052206234542359305118';
