"""Trains the small neural network behind the "Digit Detective" lab on scikit-learn's bundled handwritten digits,
augmented with shifts, thickness and contrast so finger drawings work too. Writes src/content/digitnet.json.
Run: python3 scripts/train_digits.py"""
import json, os, numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
rng = np.random.default_rng(0)
X, y = load_digits(return_X_y=True); X = X.reshape(-1, 8, 8) / 16.0
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=.2, random_state=0, stratify=y)
def norm(im):
    """Centre the ink and scale to full contrast: exactly what the app does to a drawing."""
    out = np.zeros_like(im)
    for i, a in enumerate(im):
        s = a.sum()
        if s <= 0: continue
        r = (a.sum(1) @ np.arange(8)) / s; c = (a.sum(0) @ np.arange(8)) / s
        out[i] = np.roll(np.roll(a, int(np.floor(3.5 - r + .5)), 0), int(np.floor(3.5 - c + .5)), 1)
    return out / np.maximum(out.max((1, 2), keepdims=True), 1e-6)
def aug(im):
    o = im.copy(); n = len(o)
    for i in range(n):
        a = o[i]; k = rng.random()
        if k < .3: a = np.maximum(a, .75 * np.roll(a, rng.integers(-1, 2), rng.integers(0, 2)))   # thicker strokes
        elif k < .45: a = np.clip(a * 1.8 - .5, 0, 1)                                                # thinner, harder strokes
        if rng.random() < .35: a = np.clip(a * 2.2, 0, 1)
        sh = rng.integers(-1, 2, 2); o[i] = np.roll(np.roll(a, sh[0], 0), sh[1], 1)
    return norm(np.clip(o + rng.normal(0, .05, o.shape), 0, 1))
H = 48; W1 = rng.normal(0, np.sqrt(2/64), (64, H)); b1 = np.zeros(H); W2 = rng.normal(0, np.sqrt(1/H), (H, 10)); b2 = np.zeros(10)
P = [W1, b1, W2, b2]; M = [np.zeros_like(p) for p in P]; V = [np.zeros_like(p) for p in P]; t = 0
EP = 90
for ep in range(EP):
    A = aug(Xtr).reshape(-1, 64); idx = rng.permutation(len(A)); lr = .004 * .5 * (1 + np.cos(np.pi * ep / EP)) + 1e-5
    for s in range(0, len(A), 64):
        j = idx[s:s+64]; x, k = A[j], ytr[j]; h = np.maximum(0, x @ W1 + b1); z = h @ W2 + b2; p = np.exp(z - z.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
        d = p; d[np.arange(len(k)), k] -= 1; d /= len(k); g2 = h.T @ d + 1e-4 * W2; e = (d @ W2.T) * (h > 0); G = [x.T @ e + 1e-4 * W1, e.sum(0), g2, d.sum(0)]; t += 1
        for q in range(4): M[q] = .9*M[q] + .1*G[q]; V[q] = .999*V[q] + .001*G[q]**2; P[q] -= lr * (M[q]/(1-.9**t)) / (np.sqrt(V[q]/(1-.999**t)) + 1e-8)
f = lambda a: ((np.maximum(0, norm(a).reshape(-1, 64) @ W1 + b1) @ W2 + b2).argmax(1))
print('held-out accuracy', (f(Xte) == yte).mean().round(4))
r = lambda a: np.round(a, 3).tolist()
sample = [int(np.where(yte == d)[0][0]) for d in range(10)]
json.dump({'w1': r(W1.T), 'b1': r(b1), 'w2': r(W2.T), 'b2': r(b2), 'acc': round(float((f(Xte) == yte).mean()), 4), 'samples': [np.round(Xte[i], 2).tolist() for i in sample]}, open(os.path.join(os.path.dirname(__file__), '..', 'src', 'content', 'digitnet.json'), 'w'), separators=(',', ':'))
