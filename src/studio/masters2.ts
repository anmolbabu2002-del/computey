/** Master tests, worlds 11 to 18: three whole programs per world, written from an empty page. */
import { type Master, t } from './masters';

export const MASTERS2: Master[] = [
  { w: 'vision', name: 'Vision master', e: '👁️', parts: [
    t('conv3', 'The real picture layer', 4, '`conv(x, w, b, stride, pad)` in NumPy, exactly like `nn.Conv2d`. x is one picture (channels, height, width), w holds the filters (filters, channels, k, k), b one number per filter. Pad with zeros on all sides. Return (filters, new height, new width).', `import numpy as np

def conv(x, w, b, stride=1, pad=0):
    x = np.pad(np.array(x, dtype=float), ((0, 0), (pad, pad), (pad, pad)))
    w, b = np.array(w, dtype=float), np.array(b, dtype=float)
    n, _, k, _ = w.shape
    H = (x.shape[1] - k) // stride + 1
    W = (x.shape[2] - k) // stride + 1
    out = np.zeros((n, H, W))
    for i in range(H):
        for j in range(W):
            r, c = i * stride, j * stride
            piece = x[:, r:r + k, c:c + k]
            out[:, i, j] = (w * piece).sum(axis=(1, 2, 3)) + b
    return out`, [['one filter by hand', 'x = [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]]\nr = conv(x, [[[[1, 0], [0, 1]]]], [0])\nassert near(r, [[[6, 8], [12, 14]]]), r'], ['the new size', 'r = conv(np.zeros((3, 9, 7)), np.zeros((5, 3, 3, 3)), np.zeros(5), 2, 1)\nassert r.shape == (5, 5, 4), r.shape'], ['colours are added up', 'r = conv(np.ones((3, 2, 2)), np.ones((1, 3, 2, 2)), [0.5])\nassert near(r, [[[12.5]]]), r'], ['like the real one', 'import torch\ng = np.random.default_rng(0)\nx, w, b = g.normal(size=(2, 6, 7)), g.normal(size=(4, 2, 3, 3)), g.normal(size=4)\nT = lambda a: torch.tensor(a, dtype=torch.float32)\nr = torch.nn.functional.conv2d(T(x)[None], T(w), T(b), stride=2, padding=1)[0].numpy()\nassert near(conv(x, w, b, 2, 1), r, 1e-4)']], ['`np.pad(x, ((0, 0), (pad, pad), (pad, pad)))` leaves the channels alone.', 'New height: (height + 2 · pad − k) // stride + 1', 'All filters at once: `(w * piece).sum(axis=(1, 2, 3)) + b`'], ['vision/many-channels', 'vision/padding-and-stride'], [[/^(?![\s\S]*(torch|scipy))/, 'With NumPy only, please.']]),
    t('mean-ap', 'Grade a detector', 5, '`ap(found, truth, least)`: found is a list of `(image, score, box)`, truth of `(image, box)`, a box is (x1, y1, x2, y2). Best score first, each find takes the **best free** true box in its image with IoU ≥ `least`: a hit. Otherwise it’s a miss. Return the **average precision**: the sum of precision at each hit ÷ number of true boxes.', `def iou(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    both = max(w, 0) * max(h, 0)
    area = lambda q: (q[2] - q[0]) * (q[3] - q[1])
    return both / (area(a) + area(b) - both)

def ap(found, truth, least=0.5):
    free = [True] * len(truth)
    hits, total = 0, 0.0
    ranked = sorted(found, key=lambda f: -f[1])
    for n, (image, _, box) in enumerate(ranked, start=1):
        best, at = least, None
        for i, (im, true) in enumerate(truth):
            if im == image and free[i] and iou(box, true) >= best:
                best, at = iou(box, true), i
        if at is not None:
            free[at] = False
            hits += 1
            total += hits / n
    return total / len(truth)`, [['everything found', 'assert near(ap([("a", .9, (0, 0, 2, 2))], [("a", (0, 0, 2, 2))]), 1)'], ['nothing found', 'assert ap([], [("a", (0, 0, 2, 2))]) == 0'], ['a miss at the top costs a lot', 'f = [("a", .9, (5, 5, 6, 6)), ("a", .8, (0, 0, 2, 2))]\nassert near(ap(f, [("a", (0, 0, 2, 2))]), 0.5), ap(f, [("a", (0, 0, 2, 2))])'], ['twice the same box: only one hit', 'f = [("a", .9, (0, 0, 2, 2)), ("a", .8, (0, 0, 2, 2)), ("a", .7, (4, 4, 6, 6))]\nr = ap(f, [("a", (0, 0, 2, 2)), ("a", (4, 4, 6, 6))])\nassert near(r, (1 + 2 / 3) / 2), r'], ['another picture doesn’t count', 'assert ap([("b", .9, (0, 0, 2, 2))], [("a", (0, 0, 2, 2))]) == 0'], ['the best free box, and the limit', 'f = [("a", .9, (0, 0, 10, 10)), ("a", .8, (0, 0, 10, 7))]\nt = [("a", (0, 0, 10, 7)), ("a", (0, 0, 10, 10))]\nassert near(ap(f, t, 0.6), 1), "the first find must take the box it fits best"\nassert near(ap(f[1:], t[1:], 0.75), 0), ap(f[1:], t[1:], 0.75)']], ['IoU: overlap ÷ (both areas − overlap). No overlap: width or height below 0.', 'Remember which true boxes are still free.', 'At every hit, add hits so far ÷ finds looked at so far.'], ['vision/object-detection']),
    t('eye', 'Train your own eye', 5, 'Real PyTorch. Write `class Eye(nn.Module)`: pictures (n, 1, 8, 8) in, 10 scores out, with **at least one Conv2d**. And `train(model, X, y)`: teach it with Adam in small random batches. On 300 digits it has never seen it must reach **90 %**. Don’t take longer than needed: it runs on your phone!', `import torch
from torch import nn

class Eye(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(1, 8, 3), nn.ReLU(), nn.MaxPool2d(2),
            nn.Flatten(), nn.Linear(72, 10))
    def forward(self, x):
        return self.net(x)

def train(model, X, y):
    opt = torch.optim.Adam(model.parameters(), lr=0.02)
    loss_fn = nn.CrossEntropyLoss()
    model.train()
    for _ in range(8):
        order = torch.randperm(len(X))
        for i in range(0, len(X), 32):
            pick = order[i:i + 32]
            opt.zero_grad()
            loss_fn(model(X[pick]), y[pick]).backward()
            opt.step()
    return model`, [['the shape of the answer', 'assert tuple(Eye()(torch.zeros(3, 1, 8, 8)).shape) == (3, 10)'], ['it has a Conv2d', 'assert any(isinstance(m, nn.Conv2d) for m in Eye().modules())'], ['90 % on new digits', 'from sklearn.datasets import load_digits\nd = load_digits()\nX = torch.tensor(d.images / 16, dtype=torch.float32).unsqueeze(1)\ny = torch.tensor(d.target)\ntorch.manual_seed(0)\nm = Eye()\ntrain(m, X[:800], y[:800])\nm.eval()\nwith torch.no_grad():\n    a = (m(X[800:1100]).argmax(1) == y[800:1100]).float().mean().item()\nassert a >= 0.9, f"it gets {a:.0%} right"']], ['One layer of 8 filters, ReLU, MaxPool, Flatten and one Linear is enough.', 'A 3 × 3 filter on 8 × 8 gives 6 × 6; after pooling 3 × 3. So 8 · 9 = 72 numbers.', '`torch.randperm(len(X))` gives a new random order every epoch.'], ['vision/building-a-cnn']),
  ] },
  { w: 'lang', name: 'Language master', e: '💬', parts: [
    t('wer', 'Count the wrong words', 3, '`wer(truth, heard)` grades speech recognition. The fewest **word** changes (swap, add, leave out) that turn one sentence into the other, divided by the number of words in truth. Capitals and extra spaces don’t matter. Then `corpus(pairs)`: all changes of all pairs ÷ all true words.', `def changes(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, start=1):
        old, row = row, [i]
        for j, y in enumerate(b, start=1):
            swap = old[j - 1] + (x != y)
            row.append(min(swap, old[j] + 1, row[j - 1] + 1))
    return row[-1]

def wer(truth, heard):
    a, b = truth.lower().split(), heard.lower().split()
    return changes(a, b) / len(a)

def corpus(pairs):
    pairs = [(a.lower().split(), b.lower().split()) for a, b in pairs]
    return sum(changes(a, b) for a, b in pairs) / sum(len(a) for a, _ in pairs)`, [['all right', 'assert wer("Hello  there", "hello there") == 0'], ['one swap', 'assert near(wer("the cat sat", "the hat sat"), 1 / 3), wer("the cat sat", "the hat sat")'], ['a missing word shifts nothing', 'assert near(wer("a b c d", "a c d"), 1 / 4), wer("a b c d", "a c d")'], ['extra words can go over 100 %', 'assert near(wer("yes", "yes yes yes"), 2), wer("yes", "yes yes yes")'], ['heard nothing', 'assert near(wer("a b", ""), 1)'], ['many sentences', 'r = corpus([("a", "b"), ("a b c d e f g h i", "a b c d e f g h i")])\nassert near(r, 0.1), "not the average of the rates: long sentences count more"']], ['A table: changes needed for the first i words of a and the first j of b.', 'Each cell: the smallest of swap (+1 only if different), leave out (+1), add (+1).', 'The bottom right cell is the answer.'], ['lang/sound-and-speech']),
    t('beam', 'Keep the best paths', 4, 'Beam search. `step(words)` returns a dictionary: next word → probability. `beam(step, width, most)` starts with `[]` and keeps the `width` best unfinished paths by **sum of log probabilities**. `"<end>"` finishes a path. Return the words (without `<end>`) of the finished or longest path with the best sum **÷ length** (count `<end>`).', `import math

def beam(step, width=3, most=10):
    live, done = [([], 0.0)], []
    for _ in range(most):
        grown = []
        for words, score in live:
            for w, p in step(words).items():
                if p > 0:
                    grown.append((words + [w], score + math.log(p)))
        grown.sort(key=lambda x: -x[1])
        live = []
        for words, score in grown[:width]:
            (done if words[-1] == "<end>" else live).append((words, score))
        if not live:
            break
    best = max(done + live, key=lambda x: x[1] / len(x[0]))[0]
    return [w for w in best if w != "<end>"]`, [['one clear road', 'road = ["i", "am", "here", "<end>"]\nassert beam(lambda w: {road[len(w)]: 0.9, "x": 0.1}, 1) == ["i", "am", "here"]'], ['greedy walks into the trap', 'T = {"": {"nice": .6, "good": .4}, "nice": {"a": .3, "b": .3, "c": .4}, "good": {"day": 1.0}}\nf = lambda w: T.get(w[-1] if w else "", {"<end>": 1.0})\nassert beam(f, 2) == ["good", "day"], beam(f, 2)\nassert beam(f, 1) == ["nice", "c"], beam(f, 1)'], ['it stops at the limit', 'assert beam(lambda w: {"ha": 1.0}, 2, 4) == ["ha"] * 4'], ['impossible words', 'assert beam(lambda w: {"no": 0.0, "<end>": 1.0} if w else {"yes": 1.0}, 3) == ["yes"], "skip words with probability 0"'], ['longer answers get a fair chance', 'f = lambda w: {"<end>": .5, "a": .5} if not w else ({"b": .9, "x": .1} if w == ["a"] else {"<end>": 1.0})\nassert beam(f, 4) == ["a", "b"], beam(f, 4)']], ['A path is a pair: (words, sum of logs). Start with `([], 0.0)`.', 'Each round: grow every live path by every word, sort, keep `width`.', 'Finished paths go to their own list. At the end compare score ÷ length.'], ['lang/choosing-the-next-word']),
    t('block', 'A Transformer block', 5, 'In PyTorch: `class Block(nn.Module)` with `Block(d, heads)`. Input and output (batch, time, d). **Pre-norm**: x + attention(norm(x)), then x + mlp(norm(x)); the MLP is d → 4d → d with GELU. **Masked**: no word may see later ones. Build attention yourself from Linear layers, matrix products and softmax.', `import torch
from torch import nn

class Block(nn.Module):
    def __init__(self, d, heads):
        super().__init__()
        self.h = heads
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.qkv, self.out = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))
    def attend(self, x):
        B, T, d = x.shape
        q, k, v = self.qkv(x).chunk(3, dim=-1)
        q, k, v = [a.reshape(B, T, self.h, d // self.h).transpose(1, 2) for a in (q, k, v)]
        s = q @ k.transpose(-2, -1) / (d // self.h) ** 0.5
        later = torch.triu(torch.ones(T, T), diagonal=1) == 1
        s = s.masked_fill(later, float("-inf"))
        y = torch.softmax(s, dim=-1) @ v
        return self.out(y.transpose(1, 2).reshape(B, T, d))
    def forward(self, x):
        x = x + self.attend(self.n1(x))
        return x + self.mlp(self.n2(x))`, [['same shape in and out', 'assert tuple(Block(12, 3)(torch.randn(2, 5, 12)).shape) == (2, 5, 12)'], ['nobody sees the future', 'torch.manual_seed(0)\nb, x = Block(8, 2), torch.randn(1, 6, 8)\ny = x.clone()\ny[0, 4:] = 9.0\nassert near(b(x)[0, :4].tolist(), b(y)[0, :4].tolist(), 1e-4), "words 0 to 3 changed when 4 and 5 changed"'], ['earlier words do matter', 'torch.manual_seed(0)\nb, x = Block(8, 2), torch.randn(1, 6, 8)\ny = x.clone()\ny[0, 0] = torch.randn(8)\nassert not near(b(x)[0, 5].tolist(), b(y)[0, 5].tolist(), 1e-4), "the last word never looked at the first one"'], ['all weights learn', 'b = Block(8, 2)\nb(torch.randn(2, 4, 8)).pow(2).sum().backward()\nassert all(p.grad is not None for p in b.parameters())'], ['the right number of weights', 'n = sum(p.numel() for p in Block(8, 2).parameters())\nassert 840 <= n <= 910, n']], ['Reshape to (batch, heads, time, d ÷ heads) with `reshape` and `transpose(1, 2)`.', 'Scores: q @ kᵀ ÷ √(d ÷ heads). Set the places above the diagonal to −∞ before softmax.', 'Then transpose back, reshape to (batch, time, d) and one more Linear.'], ['lang/the-full-block', 'lang/many-heads'], [[/^(?![\s\S]*(MultiheadAttention|TransformerEncoder|scaled_dot_product))/, 'Build the attention yourself, without the ready-made one.']]),
  ] },
  { w: 'llm', name: 'LLM master', e: '🚀', parts: [
    t('cache', 'Fast with a memory', 5, 'One attention head in NumPy, with d × d matrices Wq, Wk, Wv. `full(X, Wq, Wk, Wv)` computes masked attention for all rows at once. `class Head(Wq, Wk, Wv)` has `step(x)`: **one new row** in, its output back. It keeps old keys and values and must give exactly the same answers.', `import numpy as np

def soft(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def full(X, Wq, Wk, Wv):
    X = np.array(X, dtype=float)
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    s = Q @ K.T / K.shape[1] ** 0.5
    s = np.where(np.tril(np.ones(s.shape)) == 1, s, -np.inf)
    return soft(s) @ V

class Head:
    def __init__(self, Wq, Wk, Wv):
        self.W, self.K, self.V = (Wq, Wk, Wv), [], []
    def step(self, x):
        q, k, v = [np.array(x, dtype=float) @ W for W in self.W]
        self.K.append(k)
        self.V.append(v)
        s = np.array(self.K) @ q / len(k) ** 0.5
        return soft(s) @ np.array(self.V)`, [['the first row sees only itself', 'I = np.eye(2)\nassert near(full([[1, 0], [0, 1]], I, I, I)[0], [1, 0]), full([[1, 0], [0, 1]], I, I, I)'], ['by hand', 'I = np.eye(2)\nw = np.exp(2 ** -0.5)\nassert near(full([[1, 0], [0, 1]], I, I, I)[1], [1 / (1 + w), w / (1 + w)])'], ['step by step = all at once', 'r = np.random.default_rng(0)\nX, W = r.normal(size=(7, 4)), r.normal(size=(3, 4, 4))\nh = Head(*W)\nassert near([h.step(x) for x in X], full(X, *W), 1e-8)'], ['it only computes the new row', 'r = np.random.default_rng(1)\nW = r.normal(size=(3, 4, 4))\nh = Head(*W)\nfor x in r.normal(size=(5, 4)):\n    h.step(x)\nold = h.step(np.ones(4))\nW *= 0\nassert not near(h.step(np.zeros(4)), 0), "old keys and values must be kept, not computed again"'], ['two texts don’t mix', 'I = np.eye(2)\na, b = Head(I, I, I), Head(I, I, I)\na.step([5, 5])\nassert near(b.step([1, 0]), [1, 0]), "each head needs its own memory"']], ['Scores: Q · Kᵀ ÷ √d, everything above the diagonal −∞, softmax per row, times V.', 'In `step`, compute q, k, v for one row; append k and v to lists.', 'No mask needed in `step`: later rows aren’t there yet.'], ['llm/the-memory-trick']),
    t('lora', 'Small change, big model', 4, 'In PyTorch: `class LoRA(nn.Module)` with `LoRA(base, r, alpha)` around an `nn.Linear`. The base is **frozen**. Add A (r × in, small random) and B (out × r, zeros): output = base(x) + x · Aᵀ · Bᵀ · alpha ÷ r. `merged()` returns a plain `nn.Linear` with the change built in.', `import torch
from torch import nn

class LoRA(nn.Module):
    def __init__(self, base, r=4, alpha=8):
        super().__init__()
        self.base, self.k = base, alpha / r
        for p in base.parameters():
            p.requires_grad = False
        out, into = base.weight.shape
        self.A = nn.Parameter(torch.randn(r, into) * 0.02)
        self.B = nn.Parameter(torch.zeros(out, r))
    def forward(self, x):
        return self.base(x) + x @ self.A.T @ self.B.T * self.k
    def merged(self):
        out, into = self.base.weight.shape
        new = nn.Linear(into, out)
        with torch.no_grad():
            new.weight.copy_(self.base.weight + self.B @ self.A * self.k)
            new.bias.copy_(self.base.bias)
        return new`, [['at first nothing changes', 'b, x = nn.Linear(6, 3), torch.randn(5, 6)\nassert near(LoRA(b, 2, 4)(x).tolist(), b(x).tolist(), 1e-5)'], ['only A and B learn', 'm = LoRA(nn.Linear(6, 3), 2, 4)\nn = sum(p.numel() for p in m.parameters() if p.requires_grad)\nassert n == 2 * 6 + 3 * 2, n'], ['it really learns', 'torch.manual_seed(0)\nm = LoRA(nn.Linear(4, 2), 2, 4)\nw = m.base.weight.clone()\nx = torch.randn(40, 4)\ny = x[:, :2] * 2\no = torch.optim.Adam([p for p in m.parameters() if p.requires_grad], lr=0.05)\nl = []\nfor _ in range(120):\n    o.zero_grad()\n    e = ((m(x) - y) ** 2).mean()\n    e.backward()\n    o.step()\n    l.append(e.item())\nassert l[-1] < l[0] / 10, (l[0], l[-1])\nassert near(w.tolist(), m.base.weight.tolist()), "the base must not move"'], ['merged gives the same answers', 'torch.manual_seed(1)\nm = LoRA(nn.Linear(5, 3), 2, 6)\nwith torch.no_grad():\n    m.B += torch.randn(3, 2)\nx = torch.randn(4, 5)\nassert type(m.merged()) is nn.Linear and near(m.merged()(x).tolist(), m(x).tolist(), 1e-4)']], ['Freeze: `p.requires_grad = False` for every parameter of the base.', '`nn.Parameter(...)` for A and B, so they are found and trained.', 'Merged weight: base + B @ A · alpha ÷ r. Copy inside `torch.no_grad()`.'], ['llm/fine-tune-on-a-budget']),
    t('dpo', 'Which answer is better?', 5, 'In PyTorch. `logp(logits, ids, mask)`: logits (batch, time, words); **logits at t predict ids at t + 1**. Add up the log probabilities of the true next words where the mask **of that word** is 1. `dpo(good, bad, ref_good, ref_bad, beta)`: mean of −log σ(β · ((good − bad) − (ref_good − ref_bad))).', `import torch
import torch.nn.functional as F

def logp(logits, ids, mask):
    logs = F.log_softmax(logits[:, :-1], dim=-1)
    each = logs.gather(2, ids[:, 1:].unsqueeze(2)).squeeze(2)
    return (each * mask[:, 1:]).sum(dim=1)

def dpo(good, bad, ref_good, ref_bad, beta=0.1):
    gap = (good - bad) - (ref_good - ref_bad)
    return -F.logsigmoid(beta * gap).mean()`, [['a model that knows nothing', 'import math\nr = logp(torch.zeros(1, 4, 5), torch.tensor([[0, 1, 2, 3]]), torch.ones(1, 4))\nassert tuple(r.shape) == (1,) and near(r.item(), -3 * math.log(5), 1e-4), r'], ['shifted by one', 'l = torch.zeros(1, 3, 4)\nl[0, 0, 2] = 50\nl[0, 1, 1] = 50\nr = logp(l, torch.tensor([[3, 2, 1]]), torch.ones(1, 3))\nassert near(r.item(), 0, 1e-4), "the scores at place 0 are about word 1"'], ['the question doesn’t count', 'import math\nr = logp(torch.zeros(1, 4, 5), torch.tensor([[0, 1, 2, 3]]), torch.tensor([[0.0, 0, 1, 1]]))\nassert near(r.item(), -2 * math.log(5), 1e-4), r'], ['no opinion: log 2', 'z = torch.zeros(3)\nassert near(dpo(z, z, z, z).item(), 0.6931, 1e-3)'], ['better than the old model: smaller loss', 'g, b = torch.tensor([-1.0]), torch.tensor([-9.0])\nz = torch.zeros(1)\nassert near(dpo(g, b, z, z, 0.5).item(), 0.01815, 1e-3), dpo(g, b, z, z, 0.5)\nassert near(dpo(g, b, g, b, 0.5).item(), 0.6931, 1e-3), "compare with the old model too"'], ['it pushes the right way', 'g = torch.tensor([-2.0], requires_grad=True)\ndpo(g, torch.tensor([-2.0]), torch.zeros(1), torch.zeros(1)).backward()\nassert g.grad.item() < 0, g.grad']], ['Drop the last scores and the first word: `logits[:, :-1]` belongs to `ids[:, 1:]`.', '`logs.gather(2, ids.unsqueeze(2)).squeeze(2)` picks one word per place.', '`F.logsigmoid` is safer than the log of a sigmoid.'], ['llm/dpo-and-constitutions']),
  ] },
  { w: 'dream', name: 'Dream master', e: '🎨', parts: [
    t('vae', 'Squeeze, dream, redraw', 4, 'In PyTorch: `class VAE(nn.Module)` with `VAE(n, z)`. `encode(x)` returns (mean, logvar), each (batch, z). `sample(mean, logvar)` = mean + e^(logvar ÷ 2) · noise. `forward(x)` returns (picture, mean, logvar). And `loss(x, out, mean, logvar)`: squared errors + KL = −½ Σ(1 + logvar − mean² − e^logvar), **summed, ÷ batch**.', `import torch
from torch import nn

class VAE(nn.Module):
    def __init__(self, n, z, hidden=32):
        super().__init__()
        self.body = nn.Sequential(nn.Linear(n, hidden), nn.ReLU())
        self.mean, self.logvar = nn.Linear(hidden, z), nn.Linear(hidden, z)
        self.decode = nn.Sequential(nn.Linear(z, hidden), nn.ReLU(), nn.Linear(hidden, n))
    def encode(self, x):
        h = self.body(x)
        return self.mean(h), self.logvar(h)
    def sample(self, mean, logvar):
        return mean + torch.exp(logvar / 2) * torch.randn_like(mean)
    def forward(self, x):
        mean, logvar = self.encode(x)
        return self.decode(self.sample(mean, logvar)), mean, logvar

def loss(x, out, mean, logvar):
    miss = ((x - out) ** 2).sum()
    kl = -0.5 * (1 + logvar - mean ** 2 - logvar.exp()).sum()
    return (miss + kl) / len(x)`, [['the shapes', 'o, m, v = VAE(7, 2)(torch.randn(5, 7))\nassert tuple(o.shape) == (5, 7) and tuple(m.shape) == (5, 2) and tuple(v.shape) == (5, 2)'], ['a perfect copy costs only KL', 'z = torch.zeros(2, 3)\nassert near(loss(z, z, z, z).item(), 0)\nassert near(loss(z, z, z + 1, z).item(), 1.5), loss(z, z, z + 1, z)'], ['spread costs too', 'z = torch.zeros(1, 1)\nassert near(loss(z, z, z, z + 2).item(), 0.5 * (2.718281828 ** 2 - 3), 1e-3)'], ['the samples are right', 'torch.manual_seed(0)\ns = VAE(3, 1).sample(torch.full((4000, 1), 5.0), torch.full((4000, 1), 1.3863))\nassert near([s.mean().item(), s.std().item()], [5, 2], 0.15), (s.mean().item(), s.std().item())'], ['it learns', 'torch.manual_seed(0)\nX = torch.randn(64, 1) @ torch.tensor([[2.0, -1.0, 3.0, 1.0]])\nm = VAE(4, 1)\no = torch.optim.Adam(m.parameters(), lr=0.01)\nl = []\nfor _ in range(150):\n    o.zero_grad()\n    e = loss(X, *m(X))\n    e.backward()\n    o.step()\n    l.append(e.item())\nassert l[-1] < l[0] / 2, (l[0], l[-1])']], ['Two heads on one body: one Linear for the mean, one for logvar.', '`torch.randn_like(mean)` is the noise. The slope flows through mean and logvar.', '`.sum()` everything, then divide by `len(x)`.'], ['dream/a-smooth-dream-world']),
    t('ddpm', 'Out of the fog', 5, 'Diffusion in NumPy. `plan(T)` returns β (even steps from 1e-4 to 0.05) and ᾱ (running product of 1 − β). `fog(x, t, ab, e)` = √ᾱ_t · x + √(1 − ᾱ_t) · e. `dream(guess, n, T, seed)` starts with n random numbers and walks back from T − 1 to 0; `guess(x, t)` returns the noise it sees. No fresh noise in the last step (t = 0).', `import numpy as np

def plan(T):
    b = np.linspace(1e-4, 0.05, T)
    return b, np.cumprod(1 - b)

def fog(x, t, ab, e):
    return np.sqrt(ab[t]) * x + np.sqrt(1 - ab[t]) * e

def dream(guess, n, T=200, seed=0):
    rng = np.random.default_rng(seed)
    b, ab = plan(T)
    x = rng.normal(size=n)
    for t in range(T - 1, -1, -1):
        e = guess(x, t)
        x = (x - b[t] / np.sqrt(1 - ab[t]) * e) / np.sqrt(1 - b[t])
        if t > 0:
            x = x + np.sqrt(b[t]) * rng.normal(size=n)
    return x`, [['the plan', 'b, ab = plan(100)\nassert near([b[0], b[-1], ab[0]], [1e-4, 0.05, 0.9999]) and len(ab) == 100 and ab[-1] < 0.1, ab[-1]'], ['fog keeps the spread', 'r = np.random.default_rng(0)\n_, ab = plan(200)\nx = fog(r.normal(size=5000), 90, ab, r.normal(size=5000))\nassert near(x.std(), 1, 0.04), x.std()'], ['all data is 3: it finds 3', '_, ab = plan(200)\ng = lambda x, t: (x - np.sqrt(ab[t]) * 3) / np.sqrt(1 - ab[t])\nassert near(dream(g, 50), 3, 0.05), dream(g, 50)[:3]'], ['a bell around 2 with spread 0.5', '_, ab = plan(200)\ng = lambda x, t: np.sqrt(1 - ab[t]) * (x - np.sqrt(ab[t]) * 2) / (ab[t] * 0.25 + 1 - ab[t])\nx = dream(g, 4000)\nassert near([x.mean(), x.std()], [2, 0.5], 0.05), (x.mean(), x.std())'], ['same seed, same dream', 'g = lambda x, t: x * 0.1\nassert near(dream(g, 5, 50, 3), dream(g, 5, 50, 3)) and not near(dream(g, 5, 50, 3), dream(g, 5, 50, 4))']], ['`np.cumprod(1 - b)` is ᾱ.', 'One step back: (x − β ÷ √(1 − ᾱ) · e) ÷ √(1 − β)', 'Then add √β · fresh noise, but not when t is 0.'], ['dream/the-maths-of-diffusion']),
    t('fid', 'Grade the artist', 4, '`fid(A, B)`: how far apart are two clouds of feature rows? |mean A − mean B|² + trace(Ca + Cb − 2 · √(Ca · Cb)). C are the covariance matrices (`np.cov(…, rowvar=False)`). Trick: the trace of √(Ca · Cb) is the sum of the **square roots of the eigenvalues** of Ca · Cb.', `import numpy as np

def fid(A, B):
    A, B = np.array(A, dtype=float), np.array(B, dtype=float)
    Ca, Cb = np.cov(A, rowvar=False), np.cov(B, rowvar=False)
    w, V = np.linalg.eigh(Ca)
    R = V * np.sqrt(np.maximum(w, 0)) @ V.T
    e = np.linalg.eigvalsh(R @ Cb @ R)
    both = np.sqrt(np.maximum(e, 0)).sum()
    gap = A.mean(axis=0) - B.mean(axis=0)
    return float(gap @ gap + np.trace(Ca) + np.trace(Cb) - 2 * both)`, [['the same cloud: 0', 'A = np.random.default_rng(0).normal(size=(200, 4))\nassert near(fid(A, A), 0, 1e-5), fid(A, A)'], ['only moved', 'A = np.random.default_rng(0).normal(size=(200, 3))\nassert near(fid(A, A + [1, 2, 2]), 9, 1e-5), fid(A, A + [1, 2, 2])'], ['only wider', 'A = np.random.default_rng(1).normal(size=(300, 3))\nA = A - A.mean(axis=0)\nassert near(fid(A, 3 * A), 4 * np.trace(np.cov(A, rowvar=False)), 1e-4), fid(A, 3 * A)'], ['the same both ways', 'r = np.random.default_rng(2)\nA, B = r.normal(size=(90, 4)), r.normal(size=(70, 4)) @ r.normal(size=(4, 4))\nassert near(fid(A, B), fid(B, A), 1e-4)'], ['a bad artist gets more', 'r = np.random.default_rng(3)\nA, B, C = r.normal(size=(500, 3)), r.normal(size=(500, 3)), r.normal(1, 2, (500, 3))\nassert fid(A, B) < 0.1 < 1 < fid(A, C), (fid(A, B), fid(A, C))']], ['trace(Ca + Cb) is simply trace(Ca) + trace(Cb).', 'Safer than the eigenvalues of Ca · Cb: with R = √Ca, use those of R · Cb · R. It’s symmetric and has the same ones.', '√Ca: `eigh` gives w and V; then V · √w · Vᵀ. Tiny negative numbers become 0.'], ['dream/grade-the-artist']),
  ] },
  { w: 'reward', name: 'Reward master', e: '🏆', parts: [
    t('grid', 'The perfect plan', 3, 'A map of text rows: `.` floor, `#` wall, `G` goal, `X` trap. Moving into G pays 1, into X −1, and both end the game; other steps cost 0.04. Walls and edges: you stay (it still costs). `plan(rows, gamma)` finds the values by **value iteration** and returns `(V, best)`: dictionaries with (row, column) → value and → one of "UDLR", for floor only.', `MOVES = {"U": (-1, 0), "D": (1, 0), "L": (0, -1), "R": (0, 1)}

def plan(rows, gamma=0.9):
    cell = {(r, c): x for r, row in enumerate(rows) for c, x in enumerate(row)}
    floor = [p for p, x in cell.items() if x == "."]
    V = {p: 0.0 for p in floor}
    def worth(p, m):
        q = (p[0] + MOVES[m][0], p[1] + MOVES[m][1])
        x = cell.get(q, "#")
        if x == "G":
            return 1
        if x == "X":
            return -1
        return -0.04 + gamma * V[p if x == "#" else q]
    while True:
        new = {p: max(worth(p, m) for m in MOVES) for p in floor}
        far = max(abs(new[p] - V[p]) for p in floor)
        V = new
        if far < 1e-9:
            break
    return V, {p: max(MOVES, key=lambda m: worth(p, m)) for p in floor}`, [['next to the goal', 'V, b = plan([".G"])\nassert near(V[(0, 0)], 1) and b == {(0, 0): "R"}, (V, b)'], ['two steps away', 'V, b = plan(["..G"])\nassert near(V[(0, 0)], -0.04 + 0.9), V'], ['around the wall', 'V, b = plan([".#G", "..."])\nassert b == {(0, 0): "D", (1, 0): "R", (1, 1): "R", (1, 2): "U"}, b'], ['away from the trap', 'V, b = plan(["X.....G"])\nassert set(b.values()) == {"R"}, b'], ['a big map ends too', 'V, b = plan(["." * 9] * 8 + ["." * 8 + "G"], 0.95)\nassert len(V) == 80 and near(V[(0, 0)], 0.95 ** 15 - 0.04 * (1 - 0.95 ** 15) / 0.05, 1e-6), V[(0, 0)]']], ['One dictionary (row, column) → sign. Everything not in it is a wall.', 'New value: the best of the four moves, from the **old** values. Repeat until nothing moves.', 'Into the goal: just 1. Else −0.04 + gamma · value of the next cell.'], ['reward/planning-ahead']),
    t('gae', 'Fair praise', 5, 'The heart of PPO in NumPy. `gae(r, v, done, last, gamma, lam)`: δ_t = r_t + γ · v_(t+1) · (1 − done_t) − v_t, and A_t = δ_t + γ · λ · (1 − done_t) · A_(t+1). `last` is the value after the end. Return (A, A + v). `ppo(new, old, A, clip)`: new and old are **log** probabilities; return the loss, −mean(min(ratio · A, clipped ratio · A)).', `import numpy as np

def gae(r, v, done, last, gamma=0.99, lam=0.95):
    v = np.array(v, dtype=float)
    A, a, after = np.zeros(len(r)), 0.0, last
    for t in range(len(r) - 1, -1, -1):
        go = 1 - done[t]
        delta = r[t] + gamma * after * go - v[t]
        a = delta + gamma * lam * go * a
        A[t], after = a, v[t]
    return A, A + v

def ppo(new, old, A, clip=0.2):
    A = np.array(A, dtype=float)
    ratio = np.exp(np.array(new) - np.array(old))
    safe = np.clip(ratio, 1 - clip, 1 + clip)
    return float(-np.minimum(ratio * A, safe * A).mean())`, [['λ = 0: only one step ahead', 'A, _ = gae([1, 1], [0.5, 0.2], [0, 0], 0.4, 0.9, 0.0)\nassert near(A, [1 + 0.18 - 0.5, 1 + 0.36 - 0.2]), A'], ['λ = 1: the whole sum', 'A, R = gae([1, 2, 3], [0, 0, 0], [0, 0, 1], 99, 0.5, 1.0)\nassert near(A, [1 + 1 + 0.75, 2 + 1.5, 3]) and near(R, A), A'], ['nothing leaks over the end of a game', 'A, _ = gae([0, 5], [0, 0], [1, 0], 0, 0.9, 0.9)\nassert near(A, [0, 5]), A'], ['what the critic should learn', 'A, R = gae([1], [0.3], [1], 7)\nassert near(R, [1]), R'], ['no change: minus the mean', 'assert near(ppo([-1, -1], [-1, -1], [2, 4]), -3)'], ['too much is cut off', 'assert near(ppo([0.0], [-1.0], [2.0]), -2.4), ppo([0.0], [-1.0], [2.0])\nassert near(ppo([0.0], [-1.0], [-2.0]), 2 * np.e, 1e-4), "a bad move that got likelier must hurt fully"']], ['Walk **backwards**: the last step first.', 'Keep two things for the step before: a and the value.', 'ratio = e^(new − old). The minimum is taken per step, before the mean.'], ['reward/actor-and-critic', 'reward/upgrades-for-a-champion']),
    t('mcts', 'The thinking tree', 5, 'Tic-tac-toe. A board is a string of 9 signs, `"X.O......"`. `best(board, me, rounds, seed)` returns the best free place (0 to 8) for `me` by **Monte Carlo tree search**: walk down by UCB, add one new position, play a random game to the end, and pass the result back up. It must win when it can and block when it has to.', `import math
import random

LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]

def winner(b):
    for i, j, k in LINES:
        if b[i] != "." and b[i] == b[j] == b[k]:
            return b[i]
    return None if "." in b else "="

def put(b, i, who):
    return b[:i] + who + b[i + 1:]

class Node:
    def __init__(self, b, who):
        self.b, self.who, self.n, self.w, self.kids = b, who, 0, 0.0, {}
        self.todo = [] if winner(b) else [i for i in range(9) if b[i] == "."]

def best(board, me, rounds=300, seed=0):
    rng, other = random.Random(seed), {"X": "O", "O": "X"}
    root = Node(board, me)
    for _ in range(rounds):
        node, path = root, [root]
        while not node.todo and node.kids:
            top = math.log(node.n)
            node = max(node.kids.values(), key=lambda k: k.w / k.n + 1.4 * math.sqrt(top / k.n))
            path.append(node)
        if node.todo:
            i = node.todo.pop(rng.randrange(len(node.todo)))
            node.kids[i] = Node(put(node.b, i, node.who), other[node.who])
            node = node.kids[i]
            path.append(node)
        b, who = node.b, node.who
        while not winner(b):
            b = put(b, rng.choice([i for i in range(9) if b[i] == "."]), who)
            who = other[who]
        end = winner(b)
        for k in path:
            k.n += 1
            k.w += 0.5 if end == "=" else float(end == other[k.who])
    return max(root.kids, key=lambda i: root.kids[i].n)`, [['wins when it can', 'assert best("XX.OO....", "X") == 2, best("XX.OO....", "X")\nassert best("XX.OO.X..", "O") == 5'], ['blocks when it has to', 'assert best("XX..O....", "O") == 2, best("XX..O....", "O")'], ['only free places', 'assert best("XOXOXO.XO", "X") == 6'], ['sees two moves ahead', 'r = best("X...O...X", "O", 700)\nassert r in (1, 3, 5, 7), f"place {r} loses: X then threatens twice"'], ['it uses its rounds well', 'import random as R\nr, lost = R.Random(1), 0\nfor g in range(3):\n    b, who = ".........", "X"\n    while not any(b[i] != "." and b[i] == b[j] == b[k] for i, j, k in [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]) and "." in b:\n        i = best(b, "O", 150, g) if who == "O" else r.choice([i for i in range(9) if b[i] == "."])\n        b, last = b[:i] + who + b[i + 1:], who\n        who = "O" if who == "X" else "X"\n    lost += last == "X" and any(b[i] == b[j] == b[k] == "X" for i, j, k in [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)])\nassert lost == 0, "it lost against someone who plays at random"']], ['A node knows: board, whose turn, visits, wins, children, moves not tried yet.', 'UCB: wins ÷ visits + 1.4 · √(ln(parent visits) ÷ visits)', 'Count a win for the player who **moved into** the node, a draw as ½. In the end take the child with the most visits.'], ['reward/alphago-and-world-models', 'reward/search-before-you-move']),
  ] },
  { w: 'ship', name: 'Launch master', e: '🛳️', parts: [
    t('drift', 'Has the world changed?', 3, '`psi(train, live, bins)`: cut the training values into bins of equal **count** (quantiles), and compare the shares: Σ (live − train) · ln(live ÷ train). Values outside the training range belong to the first or last bin; a share is at least 0.0001. `alarm(train, live)`: "ok" under 0.1, "watch" under 0.25, else "act".', `import numpy as np

def psi(train, live, bins=10):
    cuts = np.quantile(np.array(train, dtype=float), np.linspace(0, 1, bins + 1)[1:-1])
    def shares(x):
        n = np.bincount(np.searchsorted(cuts, np.array(x, dtype=float)), minlength=bins)
        return np.maximum(n / len(x), 1e-4)
    a, b = shares(train), shares(live)
    return float(((b - a) * np.log(b / a)).sum())

def alarm(train, live):
    p = psi(train, live)
    return "ok" if p < 0.1 else "watch" if p < 0.25 else "act"`, [['no change', 'x = np.random.default_rng(0).normal(size=1000)\nassert near(psi(x, x), 0) and alarm(x, x) == "ok", psi(x, x)'], ['new numbers from the same world', 'r = np.random.default_rng(1)\nassert psi(r.normal(size=2000), r.normal(size=2000)) < 0.05'], ['by hand, two bins', 'p = psi([1, 2, 3, 4], [1, 1, 1, 9], 2)\nassert near(p, 0.25 * np.log(1.5) - 0.25 * np.log(0.5), 1e-6), p'], ['moved a little, moved a lot', 'r = np.random.default_rng(2)\na = r.normal(size=4000)\ns = [alarm(a, r.normal(m, 1, 4000)) for m in (0.05, 0.42, 1.0)]\nassert s == ["ok", "watch", "act"], s'], ['values nobody has ever seen', 'p = psi(np.arange(100), [500] * 50)\nassert np.isfinite(p) and p > 2, p']], ['`np.quantile(train, [0.1, 0.2, …, 0.9])` gives the inner cuts.', '`np.searchsorted(cuts, x)` says which bin; everything outside lands in the first or last.', 'Count with `np.bincount(…, minlength=bins)`, then at least 1e-4.'], ['ship/the-world-moves-on']),
    t('batcher', 'The waiting room', 4, 'A GPU answers up to `size` questions at once, in `work` ms. `serve(arrive, size, wait, work)`: arrival times, sorted. When the GPU is free, a batch starts as soon as it’s **full**, or when its first question has waited `wait` ms. Return each question’s delay (finish − arrival).', `def serve(arrive, size, wait, work):
    out, free, i, n = [], 0, 0, len(arrive)
    while i < n:
        limit = max(free, arrive[i] + wait)
        full = max(free, arrive[i + size - 1]) if i + size <= n else limit
        start = min(limit, full)
        j = i
        while j < n and j - i < size and arrive[j] <= start:
            j += 1
        free = start + work
        out += [free - a for a in arrive[i:j]]
        i = j
    return out`, [['one question waits, then runs', 'assert serve([5], 4, 10, 20) == [30], serve([5], 4, 10, 20)'], ['a full batch starts at once', 'assert serve([0, 1, 2], 3, 50, 10) == [12, 11, 10], serve([0, 1, 2], 3, 50, 10)'], ['two batches', 'r = serve([0, 1, 2, 3], 2, 100, 10)\nassert r == [11, 10, 19, 18], r'], ['while it’s busy, more come in', 'r = serve([0, 5, 6, 7], 8, 0, 100)\nassert r == [100, 195, 194, 193], r'], ['too late for this bus', 'r = serve([0, 50], 2, 10, 5)\nassert r == [15, 15], r'], ['no batching, long queue', 'r = serve([0] * 5, 1, 0, 10)\nassert r == [10, 20, 30, 40, 50], r'], ['nobody came', 'assert serve([], 4, 10, 10) == []']], ['Two possible starts: the first question’s patience ends, or the last seat is taken.', 'Both only count once the GPU is free: `max(free, …)`.', 'Then take everybody who is there at the start, at most `size`.'], ['ship/thousands-at-once']),
    t('ring', 'Pass it around the ring', 5, 'n GPUs each have an array; all need the **sum**. `ring(arrays)`: cut each into n pieces (`np.array_split`). For n − 1 rounds, each GPU passes one piece to its right neighbour, who **adds** it. Then n − 1 rounds in which finished pieces go around and are **copied**. Return (list of results, how many numbers GPU 0 sent).', `import numpy as np

def ring(arrays):
    n, sent = len(arrays), 0
    parts = [[p.copy() for p in np.array_split(np.array(a, dtype=float), n)] for a in arrays]
    for phase in range(2):
        for step in range(n - 1):
            mail = []
            for g in range(n):
                i = (g - step + phase) % n
                mail.append((i, parts[g][i].copy()))
            sent += len(mail[0][1])
            for g in range(n):
                i, piece = mail[g]
                right = (g + 1) % n
                if phase == 0:
                    parts[right][i] = parts[right][i] + piece
                else:
                    parts[right][i] = piece
    return [np.concatenate(p) for p in parts], sent`, [['two GPUs', 'r, _ = ring([[1, 2], [10, 20]])\nassert near(r, [[11, 22], [11, 22]]), r'], ['five GPUs, all get the sum', 'A = np.random.default_rng(0).normal(size=(5, 12))\nr, _ = ring(list(A))\nassert len(r) == 5 and all(near(x, A.sum(axis=0), 1e-9) for x in r), r[0]'], ['little to send', 'for n in (2, 4, 8):\n    _, s = ring([np.ones(80)] * n)\n    assert s == 2 * (n - 1) * 80 // n, f"{n} GPUs: {s} numbers sent"'], ['pieces of different sizes', 'r, _ = ring([np.arange(7.0)] * 3)\nassert near(r[2], 3 * np.arange(7)), r'], ['alone: nothing to do', 'r, s = ring([[1.0, 2]])\nassert near(r[0], [1, 2]) and s == 0'], ['the inputs stay the same', 'A = [np.ones(4), np.ones(4)]\nring(A)\nassert near(A, 1), "you changed the arrays you were given"']], ['In a round everybody sends at the same time: first collect all letters, then deliver.', 'Adding: in round s, GPU g sends piece (g − s) mod n.', 'Afterwards GPU g owns the finished piece (g + 1) mod n, so in the copy rounds it sends (g + 1 − s) mod n.'], ['ship/share-the-work', 'ship/split-it-even-further'], [[/array_split/, 'Cut the arrays with np.array_split: the point is to send small pieces.']]),
  ] },
  { w: 'trust', name: 'Trust master', e: '🛡️', parts: [
    t('shapley', 'Who earned it?', 4, 'Exact Shapley values. `shapley(f, x, base)`: f takes a list of numbers. A feature that is “out” gets its value from `base`. Each feature’s share is its **average extra** over all orders in which features can join; group by size with the weight s! · (n − s − 1)! ÷ n!. Return a list.', `import math
from itertools import combinations

def shapley(f, x, base):
    n, out = len(x), []
    def value(team):
        return f([x[i] if i in team else base[i] for i in range(n)])
    for i in range(n):
        rest, total = [j for j in range(n) if j != i], 0.0
        for s in range(n):
            w = math.factorial(s) * math.factorial(n - s - 1) / math.factorial(n)
            for team in combinations(rest, s):
                total += w * (value(team + (i,)) - value(team))
        out.append(total)
    return out`, [['a plain sum', 'r = shapley(lambda v: 2 * v[0] - 3 * v[1], [1, 1], [0, 0])\nassert near(r, [2, -3]), r'], ['teamwork is shared fairly', 'r = shapley(lambda v: v[0] * v[1], [2, 3], [0, 0])\nassert near(r, [3, 3]), r'], ['all shares make the whole', 'f = lambda v: v[0] * v[1] + max(v[2], v[3]) ** 2\nx, b = [1, 2, 3, 4], [0.5, 0, 1, 1]\nassert near(sum(shapley(f, x, b)), f(x) - f(b)), sum(shapley(f, x, b))'], ['useless ones get nothing', 'r = shapley(lambda v: v[0] ** 2, [3, 7, 9], [1, 0, 0])\nassert near(r, [8, 0, 0]), r'], ['three in a team', 'r = shapley(lambda v: float(min(v) > 0), [1, 1, 1], [0, 0, 0])\nassert near(r, [1 / 3] * 3), r']], ['A helper `value(team)`: f with x for team members, base for the others.', '`itertools.combinations(rest, s)` gives all teams of size s without feature i.', 'Add weight · (value with i − value without i).'], ['trust/shap-and-lime']),
    t('dpsgd', 'Learn, but keep secrets', 5, 'Private training of a yes/no model in NumPy (no bias). `grads(w, X, y)`: **one gradient per row**, (σ(x · w) − y) · x. `private(g, clip, noise, rng)`: shrink rows **longer** than clip to length clip, add them up, add bell-curve noise with spread noise · clip, divide by the number of rows. `train(X, y, clip, noise, lr, steps, seed)` returns w.', `import numpy as np

def grads(w, X, y):
    p = 1 / (1 + np.exp(-X @ w))
    return (p - y)[:, None] * X

def private(g, clip, noise, rng):
    size = np.linalg.norm(g, axis=1, keepdims=True)
    g = g * np.minimum(1, clip / np.maximum(size, 1e-12))
    total = g.sum(axis=0) + rng.normal(size=g.shape[1]) * noise * clip
    return total / len(g)

def train(X, y, clip=1.0, noise=1.0, lr=0.5, steps=200, seed=0):
    X, y = np.array(X, dtype=float), np.array(y, dtype=float)
    rng, w = np.random.default_rng(seed), np.zeros(X.shape[1])
    for _ in range(steps):
        w = w - lr * private(grads(w, X, y), clip, noise, rng)
    return w`, [['one gradient per row', 'g = grads(np.zeros(2), np.array([[2.0, 0], [0, 4]]), np.array([1, 0]))\nassert near(g, [[-1, 0], [0, 2]]), g'], ['long rows are cut, short ones stay', 'g = private(np.array([[3.0, 4], [0.3, 0]]), 1.0, 0.0, np.random.default_rng(0))\nassert near(g, [(0.6 + 0.3) / 2, 0.4]), g'], ['the noise has the right size', 'r = np.random.default_rng(0)\nz = np.array([private(np.zeros((10, 1)), 2.0, 3.0, r)[0] for _ in range(3000)])\nassert near(z.std(), 0.6, 0.05), z.std()'], ['no single person can do much', 'X = np.random.default_rng(1).normal(size=(50, 2))\ny = (X[:, 0] > 0) * 1.0\nX[0] = [1e6, 1e6]\nr = [private(grads(np.zeros(2), X[i:], y[i:]), 1.0, 0.0, np.random.default_rng(0)) * (50 - i) for i in (0, 1)]\nassert np.linalg.norm(r[0] - r[1]) <= 1.0001, "one row moved the sum by more than clip"'], ['still a useful model', 'r = np.random.default_rng(2)\nX = r.normal(size=(400, 2))\ny = (X @ [2, -1] > 0) * 1.0\nw = train(X, y)\na = ((X @ w > 0) == (y > 0)).mean()\nassert a > 0.93, a']], ['`(p - y)[:, None] * X` makes one row per person.', 'Factor per row: min(1, clip ÷ length). Lengths: `np.linalg.norm(g, axis=1, keepdims=True)`', 'Noise goes on the **sum**, once per number, then divide.'], ['trust/noise-as-a-shield', 'trust/count-without-seeing']),
    t('conformal', 'Honest doubt', 4, '`limit(P, y, miss)`: P are probabilities on fresh data (rows × classes), y the truth. Score = 1 − probability of the true class. Return the **k-th smallest** score, k = ⌈(n + 1)(1 − miss)⌉, or 1.0 if k > n. `sets(P, q)`: for each row, the list of classes with 1 − p ≤ q. The truth is then in the list in at least 1 − miss of all cases!', `import math
import numpy as np

def limit(P, y, miss=0.1):
    P, n = np.array(P, dtype=float), len(y)
    scores = np.sort(1 - P[np.arange(n), y])
    k = math.ceil((n + 1) * (1 - miss) - 1e-9)
    return float(scores[k - 1]) if k <= n else 1.0

def sets(P, q):
    return [[c for c, p in enumerate(row) if 1 - p <= q + 1e-12] for row in np.array(P)]`, [['by hand', 'P = [[.9, .1], [.8, .2], [.7, .3], [.4, .6]]\nassert near(limit(P, [0, 0, 0, 0], 0.4), 0.3), limit(P, [0, 0, 0, 0], 0.4)'], ['too little data: be careful', 'assert limit([[.9, .1]], [0], 0.1) == 1.0'], ['sure or unsure', 'assert sets([[.9, .05, .05], [.5, .45, .05]], 0.6) == [[0], [0, 1]], sets([[.9, .05, .05], [.5, .45, .05]], 0.6)'], ['the promise holds', 'r = np.random.default_rng(0)\nz = r.normal(size=(3000, 4)) * 1.5\nP = np.exp(z) / np.exp(z).sum(axis=1, keepdims=True)\ny = np.array([r.choice(4, p=p) for p in P])\nq = limit(P[:1500], y[:1500], 0.1)\nok = np.mean([t in s for t, s in zip(y[1500:], sets(P[1500:], q))])\nassert 0.87 < ok < 0.93, ok'], ['even when the model lies', 'r = np.random.default_rng(1)\nP = np.tile([0.98, 0.01, 0.01], (1000, 1))\ny = r.choice(3, 1000, p=[0.6, 0.3, 0.1])\nq = limit(P[:500], y[:500], 0.05)\nok = np.mean([t in s for t, s in zip(y[500:], sets(P[500:], q))])\nassert ok >= 0.94, ok']], ['`P[np.arange(n), y]` picks the probability of the truth in each row.', 'Sort the scores; the k-th smallest has index k − 1.', 'Use a tiny tolerance when you compare, computers round.'], ['trust/i-m-not-sure']),
  ] },
  { w: 'frontier', name: 'Frontier master', e: '🔭', parts: [
    t('gcn', 'Friends know best', 5, 'In PyTorch: `clean(A)` returns D^(−½) (A + I) D^(−½), D = row sums of A + I. `class GCN(nn.Module)` with `GCN(n, hidden, classes)` and `forward(X, L)`: L · Linear(X), ReLU, L · Linear. `teach(model, X, L, y, known, steps)`: train only on the nodes in `known`, and return the class of **every** node.', `import torch
from torch import nn

def clean(A):
    A = A + torch.eye(len(A))
    d = A.sum(dim=1) ** -0.5
    return d.unsqueeze(1) * A * d.unsqueeze(0)

class GCN(nn.Module):
    def __init__(self, n, hidden, classes):
        super().__init__()
        self.a, self.b = nn.Linear(n, hidden), nn.Linear(hidden, classes)
    def forward(self, X, L):
        return L @ self.b(torch.relu(L @ self.a(X)))

def teach(model, X, L, y, known, steps=100):
    opt = torch.optim.Adam(model.parameters(), lr=0.05)
    loss_fn = nn.CrossEntropyLoss()
    for _ in range(steps):
        opt.zero_grad()
        loss_fn(model(X, L)[known], y[known]).backward()
        opt.step()
    with torch.no_grad():
        return model(X, L).argmax(dim=1)`, [['clean by hand', 'L = clean(torch.tensor([[0.0, 1], [1, 0]]))\nassert near(L.tolist(), [[0.5, 0.5], [0.5, 0.5]], 1e-5), L\nL = clean(torch.tensor([[0.0, 1, 1], [1, 0, 0], [1, 0, 0]]))\nassert near(L[0, 1].item(), 6 ** -0.5, 1e-5), L'], ['two layers reach two steps', 'torch.manual_seed(0)\nA = torch.zeros(4, 4)\nfor i in range(3):\n    A[i, i + 1] = A[i + 1, i] = 1\nm, L, X = GCN(3, 16, 2), clean(A), torch.ones(4, 3)\nY = X.clone()\nY[3] = torch.tensor([5.0, -3.0, 4.0])\na, b = m(X, L), m(Y, L)\nassert near(a[0].tolist(), b[0].tolist(), 1e-5), "node 0 is 3 steps away from node 3"\nassert not near(a[1].tolist(), b[1].tolist(), 1e-5), "node 1 is 2 steps away and should notice"'], ['two known names are enough', 'torch.manual_seed(1)\nn = 24\nA = torch.zeros(n, n)\nfor i in range(n):\n    for j in range(i):\n        same = (i < 12) == (j < 12)\n        if (same and (i * 7 + j * 3) % 5 < 3) or (not same and i * j % 53 == 7):\n            A[i, j] = A[j, i] = 1\ny = torch.tensor([0] * 12 + [1] * 12)\nr = teach(GCN(n, 8, 2), torch.eye(n), clean(A), y, [0, 23], 80)\nassert (r == y).float().mean().item() > 0.9, r'], ['unknown answers stay secret', 'torch.manual_seed(2)\nA = torch.tensor([[0.0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]])\nr = teach(GCN(4, 8, 2), torch.eye(4), clean(A), torch.tensor([0, 1, 1, 0]), [0, 2], 60)\nassert r.tolist() == [0, 0, 1, 1], "did you train on nodes that are not in known?"']], ['`d = A.sum(dim=1) ** -0.5`, then multiply rows and columns by it.', 'L @ (…) mixes every node with its neighbours.', 'Loss only on `model(X, L)[known]` and `y[known]`.'], ['frontier/networks-on-networks', 'frontier/more-from-networks']),
    t('gp', 'All curves at once', 4, 'A Gaussian process in NumPy. `kernel(a, b, size)` = e^(−(a − b)² ÷ (2 · size²)) for all pairs. `gp(x, y, new, size, noise)` returns mean and spread at the new places: mean = Kₛᵀ · (K + noise² · I)⁻¹ · y; variance = 1 − the diagonal of Kₛᵀ · (K + noise² · I)⁻¹ · Kₛ. Then `ask(x, y, places)`: the place with the biggest **spread**.', `import numpy as np

def kernel(a, b, size=1.0):
    a, b = np.array(a, dtype=float), np.array(b, dtype=float)
    return np.exp(-(a[:, None] - b[None, :]) ** 2 / (2 * size ** 2))

def gp(x, y, new, size=1.0, noise=0.1):
    K = kernel(x, x, size) + noise ** 2 * np.eye(len(x))
    Ks = kernel(x, new, size)
    G = np.linalg.solve(K, Ks)
    var = 1 - (Ks * G).sum(axis=0)
    return G.T @ np.array(y, dtype=float), np.sqrt(np.maximum(var, 0))

def ask(x, y, places):
    return places[int(np.argmax(gp(x, y, places)[1]))]`, [['the kernel', 'K = kernel([0, 1], [0, 1, 3], 1)\nassert K.shape == (2, 3) and near(K[0], [1, np.exp(-0.5), np.exp(-4.5)]), K'], ['through the points, and sure there', 'm, s = gp([0, 2], [1, -1], [0, 2], 1.0, 1e-4)\nassert near(m, [1, -1], 1e-3) and near(s, 0, 1e-2), (m, s)'], ['far away: no idea', 'm, s = gp([0, 1], [5, 5], [100], 1.0)\nassert near(m, [0]) and near(s, [1]), (m, s)'], ['a sine from 8 points', 'x = np.linspace(0, 6, 8)\nt = np.linspace(0.5, 5.5, 20)\nm, s = gp(x, np.sin(x), t, 1.0, 0.01)\nassert abs(m - np.sin(t)).max() < 0.05, abs(m - np.sin(t)).max()'], ['asks where it knows least', 'assert ask([0, 1, 5], [0, 0, 0], [0.5, 3.0, 4.9]) == 3.0']], ['All pairs: `a[:, None] - b[None, :]`', '`np.linalg.solve(K, Ks)` instead of the inverse.', 'The diagonal of KₛᵀG without the whole matrix: `(Ks * G).sum(axis=0)`'], ['frontier/draw-all-possible-curves']),
    t('causal', 'What if nobody took it?', 5, 'Sicker people get the medicine more often, so comparing averages is wrong. `naive(t, y)`: mean with − mean without. `effect(X, t, y)`: **doubly robust**. Fit lines for y on the treated (m1) and on the others (m0), and a logistic model for p = P(t = 1), kept in 0.02…0.98. Mean of m1 − m0 + t(y − m1) ÷ p − (1 − t)(y − m0) ÷ (1 − p). Use sklearn.', `import numpy as np
from sklearn.linear_model import LinearRegression, LogisticRegression

def naive(t, y):
    t, y = np.array(t), np.array(y, dtype=float)
    return float(y[t == 1].mean() - y[t == 0].mean())

def effect(X, t, y):
    X, t, y = np.array(X, dtype=float), np.array(t), np.array(y, dtype=float)
    m1 = LinearRegression().fit(X[t == 1], y[t == 1]).predict(X)
    m0 = LinearRegression().fit(X[t == 0], y[t == 0]).predict(X)
    p = LogisticRegression().fit(X, t).predict_proba(X)[:, 1]
    p = np.clip(p, 0.02, 0.98)
    one = m1 + t * (y - m1) / p
    zero = m0 + (1 - t) * (y - m0) / (1 - p)
    return float((one - zero).mean())`, [['the naive way', 'assert near(naive([1, 1, 0], [3, 5, 1]), 3)'], ['the naive way is fooled', 'r = np.random.default_rng(0)\nX = r.normal(size=(1500, 1))\nt = (r.random(1500) < 1 / (1 + np.exp(-2 * X[:, 0]))).astype(int)\ny = 2 * t - 3 * X[:, 0] + r.normal(size=1500)\nassert naive(t, y) < 0 and near(effect(X, t, y), 2, 0.25), (naive(t, y), effect(X, t, y))'], ['no effect at all', 'r = np.random.default_rng(1)\nX = r.normal(size=(1500, 2))\nt = (r.random(1500) < 1 / (1 + np.exp(-X[:, 0]))).astype(int)\ny = 4 * X[:, 0] + X[:, 1] + r.normal(size=1500)\nassert abs(effect(X, t, y)) < 0.25, effect(X, t, y)'], ['one model wrong? The other one helps', 'r = np.random.default_rng(2)\nX = r.normal(size=(3000, 1))\nt = (r.random(3000) < 1 / (1 + np.exp(-X[:, 0]))).astype(int)\ny = t + X[:, 0] ** 2 + 2 * X[:, 0] + r.normal(size=3000) * 0.5\nassert near(effect(X, t, y), 1, 0.25), effect(X, t, y)']], ['Fit m1 on the rows with t = 1 only, but predict for **everybody**.', '`predict_proba(X)[:, 1]` is p. Then `np.clip`.', 'The extra terms repair the line where it is wrong, weighted by 1 ÷ p.'], ['frontier/how-much-did-it-do', 'frontier/cause-meets-machine-learning']),
  ] },
];
