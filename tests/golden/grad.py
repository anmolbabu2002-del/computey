# Every slope that backward() finds is compared with one measured by wiggling the input.
import torch
import torch.nn as nn
import torch.nn.functional as F
torch.manual_seed(1)
D = torch.float64
bad = 0
def check(name, f, *shapes, pos=False):
    global bad
    xs = [torch.randn(*s).to(D) for s in shapes]
    if pos:
        xs = [x.abs() + 0.5 for x in xs]
    for x in xs:
        x.requires_grad_()
    y = f(*xs)
    w = torch.randn(*y.shape).to(D) if y.dim() else torch.tensor(1.0, dtype=D)
    (y * w).sum().backward()
    h = 1e-5
    for x in xs:
        g, fl = x.grad.flatten(), x.detach().view(-1)
        for i in range(fl.numel()):
            o = fl[i].item()
            with torch.no_grad():
                fl[i] = o + h
                a = (f(*xs) * w).sum().item()
                fl[i] = o - h
                b = (f(*xs) * w).sum().item()
                fl[i] = o
            n = (a - b) / (2 * h)
            if abs(n - g[i].item()) > 1e-4 * max(1, abs(n)):
                bad += 1
                print('WRONG', name, n, g[i].item())
                return
    print(name, 'ok')
t = torch.tensor([1, 0, 2])
for n in 'exp sin cos tanh sigmoid relu abs neg square gelu silu softplus'.split():
    check(n, lambda x: getattr(x, n)(), (2, 3))
for n in 'log log2 log10 log1p sqrt'.split():
    check(n, lambda x: getattr(x, n)(), (2, 3), pos=True)
check('add', lambda a, b: a + b, (2, 3), (3,))
check('sub', lambda a, b: a - b, (3,), (2, 1))
check('mul', lambda a, b: a * b, (2, 3), (2, 1))
check('div', lambda a, b: a / b, (2, 3), (3,), pos=True)
check('pow', lambda a, b: a ** b, (2, 3), (3,), pos=True)
check('scalars', lambda a: 2 / a - 3 * a ** 3 + (1 - a) / 4, (4,), pos=True)
check('maximum', lambda a, b: torch.maximum(a, b) + torch.minimum(a, 2 * b), (2, 3), (3,))
check('matmul', lambda a, b: a @ b, (2, 3), (3, 4))
check('batched', lambda a, b: a @ b, (2, 2, 3), (3, 2))
check('vector', lambda a, b: a @ b, (2, 3), (3,))
check('dot', lambda a, b: a @ b, (3,), (3,))
check('sum', lambda x: x.sum(dim=1) * x.sum(), (2, 3))
check('mean', lambda x: x.mean(dim=(0, 2)) + x.mean(), (2, 3, 2))
check('var', lambda x: x.var(dim=1) + x.std(), (2, 4))
check('norm', lambda x: x.norm(dim=1) + x.norm(), (2, 4))
check('max', lambda x: x.max(dim=1).values + x.min(), (2, 4))
check('softmax', lambda x: x.softmax(-1), (2, 4))
check('softmax0', lambda x: x.softmax(0), (3, 2))
check('log_softmax', lambda x: x.log_softmax(1), (2, 4, 2))
check('view', lambda x: x.view(3, 2) * x.reshape(-1).view(3, 2), (2, 3))
check('permute', lambda x: x.permute(2, 0, 1).flatten(1) @ torch.ones(4, 1, dtype=D), (2, 2, 3))
check('index', lambda x: x[0, 1:] * x[1, :2] + x[t[:2], 0], (3, 3))
check('gather', lambda x: x.gather(1, torch.tensor([[0, 2], [1, 1]])), (2, 3))
check('cat', lambda a, b: torch.cat([a, b * 2], dim=1), (2, 1), (2, 2))
check('stack', lambda a, b: torch.stack([a, b], dim=1), (2, 3), (2, 3))
check('split', lambda x: x.split(2, dim=1)[1] * x.chunk(2, dim=0)[0][:, :1], (2, 4))
check('expand', lambda x: x.expand(3, 2) * x.repeat(3, 1), (1, 2))
check('where', lambda a, b: torch.where(a > 0, a * 2, b), (2, 3), (3,))
check('masked_fill', lambda x: x.masked_fill(x > 0, 0.0), (2, 3))
check('tril', lambda x: x.tril() + 2 * x.triu(1), (3, 3))
check('cumsum', lambda x: x.cumsum(1), (2, 3))
check('cumprod', lambda x: x.cumprod(1), (2, 3))
check('cumprod0', lambda x: torch.cumprod(x, dim=0), (3, 2))
check('clamp', lambda x: x.clamp(-0.5, 0.5), (2, 4))
check('einsum', lambda a, b: torch.einsum('bqd,bkd->bqk', a, b), (2, 2, 3), (2, 2, 3))
check('conv', lambda x, w, b: F.conv2d(x, w, b, stride=2, padding=1), (2, 2, 4, 4), (3, 2, 3, 3), (3,))
check('maxpool', lambda x: F.max_pool2d(x, 2), (1, 2, 4, 4))
check('avgpool', lambda x: F.avg_pool2d(x, 2), (1, 2, 4, 4))
check('cross_entropy', lambda x: F.cross_entropy(x, t), (3, 4))
check('smoothing', lambda x: F.cross_entropy(x, t, label_smoothing=0.1), (3, 4))
check('mse', lambda a, b: F.mse_loss(a, b), (3,), (3,))
check('huber', lambda a, b: F.smooth_l1_loss(a, b), (6,), (6,))
check('bce', lambda x: F.binary_cross_entropy_with_logits(x, torch.tensor([1.0, 0.0, 1.0], dtype=D)), (3,))
check('kl', lambda x: F.kl_div(x.log_softmax(1), torch.tensor([[0.2, 0.8], [0.5, 0.5]], dtype=D), reduction='batchmean'), (2, 2))
check('attention', lambda q, k, v: F.scaled_dot_product_attention(q, k, v, is_causal=True), (1, 3, 2), (1, 3, 2), (1, 3, 2))
check('cosine', lambda a, b: F.cosine_similarity(a, b), (2, 3), (2, 3))
ln = nn.LayerNorm(3).to(D)
ln.weight.data, ln.bias.data = ln.weight.data.double(), ln.bias.data.double()
check('layernorm', lambda x: ln(x), (2, 3))
bn = nn.BatchNorm1d(3)
bn.weight.data, bn.bias.data = bn.weight.data.double(), bn.bias.data.double()
check('batchnorm', lambda x: bn(x), (4, 3))
print('wrong:', bad)
