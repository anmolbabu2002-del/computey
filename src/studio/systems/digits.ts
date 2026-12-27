import { type System, stage } from './kit';
const DATA = `import torch
from sklearn.datasets import load_digits

def digits(n=700):
    """Real handwriting: n pictures to learn from, 300 to test."""
    d = load_digits()
    X = torch.tensor(d.data / 16, dtype=torch.float32)
    y = torch.tensor(d.target)
    return X[:n], y[:n], X[-300:], y[-300:]
`;
export const DIGITS: System = {
  id: 'digits', name: 'Handwriting reader', e: '✍️', w: 'neuron', lv: 4, color: '#6236C6', live: 'digits', files: { 'data.py': DATA },
  pitch: 'A neural network in PyTorch that you train on real handwriting. Then you draw with your finger, and it reads.', end: 'Train it, then draw a number. This is your own network reading your own hand!',
  stages: [
    stage('net.py', 'Build the network', 'Each picture has 8 × 8 = **64** pixels. Build `Net`: a layer from 64 to 32, a **ReLU**, and a layer from 32 to **10** scores, one per digit.', `
import torch
import torch.nn as nn

class Net(nn.Module):
    def __init__(self):
        super().__init__()
        «self.inp = nn.Linear(64, 32)
        self.out = nn.Linear(32, 10)»

    def forward(self, x):
        «return self.out(torch.relu(self.inp(x)))»
`, [['ten scores for each picture', 'import torch\nassert tuple(Net()(torch.zeros(5, 64)).shape) == (5, 10), Net()(torch.zeros(5, 64)).shape'], ['2,410 numbers to learn', 'n = sum(p.numel() for p in Net().parameters())\nassert n == 2410, n'], ['it has a bend', 'import torch\ntorch.manual_seed(0)\nm = Net()\nx = torch.randn(1, 64)\nz = m(torch.zeros(1, 64))\nassert ((m(x) - z) + (m(-x) - z)).abs().sum() > 0.01, "without ReLU it is only a straight line"']], ['In `__init__` make both layers with `nn.Linear(…)` and store them in self.', 'In forward: first layer, `torch.relu`, second layer.']),
    stage('train.py', 'Train in batches', 'The famous loop. Go through the data `epochs` times, in **mixed order**, `batch` pictures at a time. For each batch: loss, zero_grad, backward, step. Return the mean loss of every epoch.', `
import torch
import torch.nn as nn

def train(model, X, y, epochs=6, batch=50, lr=0.01):
    opt = torch.optim.Adam(model.parameters(), lr=lr)
    loss_fn = nn.CrossEntropyLoss()
    curve = []
    for e in range(epochs):
        total = 0
        order = torch.randperm(len(X))
        for i in range(0, len(X), batch):
            pick = order[i:i + batch]
            «loss = loss_fn(model(X[pick]), y[pick])
            opt.zero_grad()
            loss.backward()
            opt.step()
            total += loss.item() * len(pick)»
        curve.append(total / len(X))
    return curve
`, [['the loss goes down', 'import torch\nfrom net import Net\nfrom data import digits\ntorch.manual_seed(0)\nX, y, _, _ = digits(200)\nc = train(Net(), X, y, 4)\nassert len(c) == 4 and c[-1] < c[0] * 0.8, c'], ['the first loss is about 2.3', 'import torch\nfrom net import Net\nfrom data import digits\ntorch.manual_seed(0)\nX, y, _, _ = digits(100)\nc = train(Net(), X, y, 1, 100, 0.0)\nassert 2 < c[0] < 2.8, c']], ['`loss = loss_fn(model(X[pick]), y[pick])`: the predictions first, then the truth.', 'Then `opt.zero_grad()`, `loss.backward()`, `opt.step()`. Add `loss.item() * len(pick)` to total.']),
    stage('test.py', 'Test it honestly', '`accuracy(model, X, y)`: the share of pictures it reads right. `mixups(model, X, y)`: a dictionary that counts each mistake as **(truth, answer)**, for example `(9, 7): 3`.', `
import torch

def accuracy(model, X, y):
    «with torch.no_grad():
        return (model(X).argmax(dim=1) == y).float().mean().item()»

def mixups(model, X, y):
    count = {}
    with torch.no_grad():
        said = model(X).argmax(dim=1)
    «for t, p in zip(y.tolist(), said.tolist()):
        if t != p:
            count[(t, p)] = count.get((t, p), 0) + 1»
    return count
`, [['accuracy', 'import torch\nm = lambda x: x\nX = torch.eye(4)\nassert near(accuracy(m, X, torch.tensor([0, 1, 2, 0])), 0.75), accuracy(m, X, torch.tensor([0, 1, 2, 0]))'], ['a plain number', 'import torch\nassert isinstance(accuracy(lambda x: x, torch.eye(2), torch.tensor([0, 1])), float), "use .item() at the end"'], ['counts the mix-ups', 'import torch\nassert mixups(lambda x: x, torch.eye(4), torch.tensor([0, 1, 0, 0])) == {(0, 2): 1, (0, 3): 1}, mixups(lambda x: x, torch.eye(4), torch.tensor([0, 1, 0, 0]))']], ['The answer is the place of the highest score: `model(X).argmax(dim=1)`', 'Compare with y, turn it into floats, take the mean, then `.item()`.']),
    stage('read.py', 'Read one drawing', 'The app hands over 64 numbers from 0 to 1. `read(model, pixels)` returns the **chances** for all ten digits as a list. `say` returns the digit, or **None** when the best chance is below 0.5.', `
import torch

def read(model, pixels):
    x = torch.tensor([pixels], dtype=torch.float32)
    «with torch.no_grad():
        return torch.softmax(model(x)[0], dim=0).tolist()»

def say(chances, limit=0.5):
    «best = max(range(10), key=lambda d: chances[d])
    return best if chances[best] >= limit else None»
`, [['ten chances, sum 1', 'import torch\nfrom net import Net\nc = read(Net(), [0.0] * 64)\nassert len(c) == 10 and near(sum(c), 1, 1e-4), c'], ['says the digit', 'assert say([0, 0, 0, 0.9, 0.1, 0, 0, 0, 0, 0]) == 3'], ['knows when it doesn’t know', 'assert say([0.1] * 10) is None'], ['reads new handwriting', 'import torch\nfrom net import Net\nfrom train import train\nfrom data import digits\ntorch.manual_seed(0)\nX, y, A, b = digits(700)\nm = Net()\ntrain(m, X, y, 12)\nok = sum(say(read(m, A[i].tolist()), 0) == b[i].item() for i in range(100))\nassert ok >= 82, f"{ok} of 100"']], ['`torch.softmax(model(x)[0], dim=0)` turns the ten scores into chances.', 'say: find the place of the highest chance, and return it only if it reaches the limit.']),
  ],
};
