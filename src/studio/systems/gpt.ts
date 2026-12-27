import { type System, stage } from './kit';
const DATA = `TEXT = """the cat sat on the mat. the dog sat on the log.
the cat saw the dog. the dog saw the cat.
the cat ran to the tree. the dog ran to the tree.
the cat sat in the tree. the dog sat on the mat.
the sun set. the cat ran home. the dog ran home.
the cat ate the fish. the dog ate the meat.
"""
`;
export const GPT: System = {
  id: 'gpt', name: 'Tiny GPT', e: '🐣', w: 'llm', lv: 5, color: '#C2410C', live: 'gpt', files: { 'story.py': DATA },
  pitch: 'A real transformer with attention, written by you. It starts with babble and learns to write little sentences.', end: 'Press train and read along: from pure noise to its first sentences. That’s how every chatbot was born.',
  stages: [
    stage('letters.py', 'Letters to numbers', 'A network only knows numbers. `Letters(text)` collects all **different characters**, sorted. `encode` turns text into a list of places, `decode` turns it back.', `
class Letters:
    def __init__(self, text):
        self.all = «sorted(set(text))»
        self.at = {c: i for i, c in enumerate(self.all)}

    def __len__(self):
        return len(self.all)

    def encode(self, text):
        «return [self.at[c] for c in text]»

    def decode(self, ids):
        «return "".join(self.all[i] for i in ids)»
`, [['all different characters', 'assert Letters("hello").all == ["e", "h", "l", "o"], Letters("hello").all'], ['into numbers', 'assert Letters("hello").encode("hole") == [1, 3, 2, 0], Letters("hello").encode("hole")'], ['there and back', 'from story import TEXT\nl = Letters(TEXT)\nassert l.decode(l.encode("the cat")) == "the cat"']], ['`sorted(set(text))`', 'encode looks up `self.at[c]` for every character. decode joins `self.all[i]`.']),
    stage('batch.py', 'Cut out examples', 'Take `size` random pieces of `block` letters: that’s **x**. The answer **y** is the same piece, **moved on by one**: for every letter, the next one.', `
import torch

def batch(ids, size=12, block=16):
    """ids: a tensor with the whole text as numbers."""
    at = torch.randint(0, len(ids) - block, (size,)).tolist()
    «x = torch.stack([ids[i:i + block] for i in at])
    y = torch.stack([ids[i + 1:i + block + 1] for i in at])»
    return x, y
`, [['the right shape', 'import torch\nx, y = batch(torch.arange(100), 4, 8)\nassert tuple(x.shape) == (4, 8) and tuple(y.shape) == (4, 8), (x.shape, y.shape)'], ['y is one step ahead', 'import torch\nx, y = batch(torch.arange(100), 4, 8)\nassert (y == x + 1).all(), (x[0], y[0])']], ['One piece is `ids[i:i + block]`. `torch.stack([...])` puts pieces on top of each other.', 'For y both ends move on by one: `ids[i + 1:i + block + 1]`']),
    stage('attend.py', 'Attention', 'The heart of every GPT. Make queries, keys and values. Scores = q · kᵀ / √width. Letters must not **peek at the future**: set those scores to −∞ before the softmax. Then mix the values.', `
import torch
import torch.nn as nn

class Attention(nn.Module):
    def __init__(self, width):
        super().__init__()
        self.q = nn.Linear(width, width, bias=False)
        self.k = nn.Linear(width, width, bias=False)
        self.v = nn.Linear(width, width, bias=False)
        self.width = width

    def forward(self, x):
        T = x.shape[1]
        «s = self.q(x) @ self.k(x).transpose(1, 2)
        s = s / self.width ** 0.5
        past = torch.tril(torch.ones(T, T))
        s = s.masked_fill(past == 0, float("-inf"))
        return torch.softmax(s, dim=-1) @ self.v(x)»
`, [['same shape out', 'import torch\nassert tuple(Attention(8)(torch.randn(2, 5, 8)).shape) == (2, 5, 8)'], ['nobody sees the future', 'import torch\ntorch.manual_seed(0)\na = Attention(8)\nx = torch.randn(1, 5, 8)\nz = x.clone()\nz[0, 4] = 9.0\nassert torch.allclose(a(x)[0, :4], a(z)[0, :4], atol=1e-5), "a change at the end changed the letters before it"'], ['but they see the past', 'import torch\ntorch.manual_seed(0)\na = Attention(8)\nx = torch.randn(1, 5, 8)\nz = x.clone()\nz[0, 0] = 9.0\nassert not torch.allclose(a(x)[0, 4], a(z)[0, 4], atol=1e-3)']], ['`self.q(x) @ self.k(x).transpose(1, 2)` gives a T × T table of scores for each example.', '`torch.tril(torch.ones(T, T))` is 1 for the past, 0 for the future. `s.masked_fill(past == 0, float("-inf"))`']),
    stage('gpt.py', 'Put the GPT together', 'Each letter gets a vector, plus a vector for its **place**. Then a block: `x = x + attention(norm(x))`, `x = x + think(norm(x))`. The + is the shortcut that keeps slopes alive. Last, one score per letter.', `
import torch
import torch.nn as nn
from attend import Attention

class GPT(nn.Module):
    def __init__(self, letters, width=24, block=16):
        super().__init__()
        self.block = block
        self.what = nn.Embedding(letters, width)
        self.where = nn.Embedding(block, width)
        self.n1, self.n2 = nn.LayerNorm(width), nn.LayerNorm(width)
        self.attention = Attention(width)
        self.think = nn.Sequential(
            nn.Linear(width, 2 * width),
            nn.ReLU(),
            nn.Linear(2 * width, width)
        )
        self.out = nn.Linear(width, letters)

    def forward(self, ids):
        «x = self.what(ids) + self.where(torch.arange(ids.shape[1]))
        x = x + self.attention(self.n1(x))
        x = x + self.think(self.n2(x))
        return self.out(x)»
`, [['one score per letter', 'import torch\nm = GPT(20)\ny = m(torch.zeros(3, 7, dtype=torch.int64))\nassert tuple(y.shape) == (3, 7, 20), y.shape'], ['the place matters', 'import torch\ntorch.manual_seed(0)\ny = GPT(20)(torch.zeros(1, 4, dtype=torch.int64))\nassert not torch.allclose(y[0, 0], y[0, 3], atol=1e-3), "the same letter at another place should give other scores"'], ['no peeking', 'import torch\ntorch.manual_seed(0)\nm = GPT(20)\na, b = torch.tensor([[1, 2, 3, 4]]), torch.tensor([[1, 2, 3, 9]])\nassert torch.allclose(m(a)[0, :3], m(b)[0, :3], atol=1e-5)']], ['Letter and place are added: `self.what(ids) + self.where(torch.arange(ids.shape[1]))`', 'Two lines with shortcuts: `x = x + self.attention(self.n1(x))`, then the same with think and n2.']),
    stage('write.py', 'Teach it and let it write', '`learn` does `steps` training steps. Scores have the shape (size, block, letters), but cross entropy wants a flat list, so use `.flatten(0, 1)`. `write` adds one letter at a time: last scores ÷ temperature, softmax, **draw**.', `
import torch
import torch.nn.functional as F
from batch import batch

def learn(model, ids, opt, steps=20):
    total = 0
    for _ in range(steps):
        x, y = batch(ids, 12, model.block)
        «loss = F.cross_entropy(model(x).flatten(0, 1), y.flatten())
        opt.zero_grad()
        loss.backward()
        opt.step()
        total += loss.item()»
    return total / steps

def write(model, letters, start, n=40, heat=0.7):
    ids = letters.encode(start)
    with torch.no_grad():
        for _ in range(n):
            x = torch.tensor([ids[-model.block:]])
            «p = torch.softmax(model(x)[0, -1] / heat, dim=0)
            ids.append(torch.multinomial(p, 1).item())»
    return letters.decode(ids)
`, [['it learns', 'import torch\nfrom gpt import GPT\nfrom letters import Letters\nfrom story import TEXT\ntorch.manual_seed(0)\nl = Letters(TEXT)\nids = torch.tensor(l.encode(TEXT))\nm = GPT(len(l))\nopt = torch.optim.Adam(m.parameters(), lr=0.01)\na = learn(m, ids, opt, 5)\nfor _ in range(3):\n    b = learn(m, ids, opt, 10)\nassert a > 2 and b < a - 0.5, (a, b)'], ['it writes', 'import torch\nfrom gpt import GPT\nfrom letters import Letters\nfrom story import TEXT\nl = Letters(TEXT)\nt = write(GPT(len(l)), l, "the cat", 12)\nassert t.startswith("the cat") and len(t) == 19, repr(t)'], ['cold means: always the best letter', 'import torch\nfrom gpt import GPT\nfrom letters import Letters\nfrom story import TEXT\ntorch.manual_seed(0)\nl = Letters(TEXT)\nm = GPT(len(l))\nassert write(m, l, "the", 8, 0.001) == write(m, l, "the", 8, 0.001)']], ['`F.cross_entropy(model(x).flatten(0, 1), y.flatten())`, then the three lines you know.', 'Only the scores after the last letter matter: `model(x)[0, -1]`. Draw with `torch.multinomial(p, 1).item()`.']),
  ],
};
