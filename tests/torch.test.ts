/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { run } from '../src/py/run';

const go = (src: string) => { const r = run(src, { limit: 4e6, ms: 60000 }); assert.equal(r.err, undefined, r.err?.text); return r.out; }, G = 'tests/golden/';
for (const f of readdirSync(G).filter(x => /^sk_.*\.py$/.test(x))) test(`${f}: the same output as real scikit-learn`, () => assert.equal(go(readFileSync(G + f, 'utf8')), readFileSync(G + f.replace('.py', '.txt'), 'utf8')));
test('every slope that backward() finds is right', () => assert.match(go(readFileSync(G + 'grad.py', 'utf8')), /wrong: 0\n$/));
test('seeds give the numbers PyTorch documents', () => {
  const s = (n: number, e: string) => go(`import torch\ntorch.manual_seed(${n})\nprint(${e})`).trim();
  assert.equal(s(0, 'torch.rand(3)'), 'tensor([0.4963, 0.7682, 0.0885])'); assert.equal(s(0, 'torch.randn(3)'), 'tensor([ 1.5410, -0.2934, -2.1788])'); assert.equal(s(42, 'torch.randn(4)'), 'tensor([0.3367, 0.1288, 0.2345, 0.2303])');
});
test('a network learns XOR, can be saved and loaded, and mistakes are explained like in PyTorch', () => {
  const o = go(`import torch
import torch.nn as nn
torch.manual_seed(3)
X = torch.tensor([[0.0, 0], [0, 1], [1, 0], [1, 1]])
y = torch.tensor([0, 1, 1, 0])
class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.a = nn.Linear(2, 8)
        self.b = nn.Linear(8, 2)
    def forward(self, x):
        return self.b(torch.relu(self.a(x)))
m = Net()
opt = torch.optim.AdamW(m.parameters(), lr=0.05)
for e in range(150):
    loss = nn.functional.cross_entropy(m(X), y)
    opt.zero_grad()
    loss.backward()
    nn.utils.clip_grad_norm_(m.parameters(), 1.0)
    opt.step()
print(m(X).argmax(1).tolist(), loss.item() < 0.05)
torch.save(m.state_dict(), 'm.pt')
k = Net()
print(k.load_state_dict(torch.load('m.pt')), torch.equal(k(X), m(X)))
w = torch.tensor([1.0, 2.0], requires_grad=True)
for f in (lambda: m(torch.ones(1, 3)), lambda: w.add_(1), lambda: (w * 2).backward(), lambda: nn.Linear(2, 2)(torch.tensor([[1, 2]]))):
    try:
        f()
    except RuntimeError as e:
        print(e)
for xb, yb in torch.utils.data.DataLoader(torch.utils.data.TensorDataset(X, y), batch_size=3):
    print(xb.shape, yb)`);
  assert.equal(o, `[0, 1, 1, 0] True
<All keys matched successfully> True
mat1 and mat2 shapes cannot be multiplied (1x3 and 2x8)
a leaf Variable that requires grad is being used in an in-place operation.
grad can be implicitly created only for scalar outputs
mat1 and mat2 must have the same dtype, but got Long and Float
torch.Size([3, 2]) tensor([0, 1, 1])
torch.Size([1, 2]) tensor([0])
`);
});
test('mistakes inside a library point at your own line', () => { const r = run('from sklearn.linear_model import LinearRegression\nm = LinearRegression()\n\nm.predict([[1]])\n'); assert.equal(r.err?.line, 4); assert.equal(r.err?.type, 'NotFittedError'); });
test('a copied model is a model of its own, and parts of a Sequential can be picked', () => {
  const r = run('import copy, torch\nfrom torch import nn\nm = nn.Sequential(nn.Linear(2, 3), nn.ReLU(), nn.Linear(3, 1))\nc = copy.deepcopy(m)\nwith torch.no_grad():\n    c[0].weight += 1\nprint(bool((m[0].weight == c[0].weight).all()), len(list(c.parameters())), c[0].weight.requires_grad, len(m[:2]))\nc(torch.ones(1, 2)).sum().backward()\nprint(c[2].weight.grad is None, m[2].weight.grad is None)\nprint(isinstance(m[0].weight, nn.Parameter), isinstance(torch.ones(1), nn.Parameter), nn.Parameter(torch.ones(2)).requires_grad)\nprint(round(float(torch.nn.functional.logsigmoid(torch.tensor(-1.0))), 4))');
  assert.equal(r.err, undefined); assert.equal(r.out, 'False 4 True 2\nFalse True\nTrue False True\n-1.3133\n');
});
