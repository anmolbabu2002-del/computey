/** torch.nn, torch.optim and torch.utils.data, written in Python on top of torch.ts. */
export const NN = String.raw`
import math
import _torch as torch

class no_grad:
    def __call__(self, f):
        def go(*a, **k):
            with no_grad():
                return f(*a, **k)
        return go
    def __enter__(self):
        self.was = torch._grad(False)
    def __exit__(self, *a):
        torch._grad(self.was)

Parameter = torch._Parameter

class Module:
    def __init__(self):
        self.training = True
    def __call__(self, *a, **k):
        if not hasattr(self, 'training'):
            raise AttributeError("cannot assign module before Module.__init__() call")
        return self.forward(*a, **k)
    def forward(self, *a):
        raise NotImplementedError(f'Module [{type(self).__name__}] is missing the required "forward" function')
    def named_children(self):
        return [(k, v) for k, v in vars(self).items() if isinstance(v, Module)]
    def children(self):
        return [v for _, v in self.named_children()]
    def modules(self):
        o = [self]
        for c in self.children():
            o += c.modules()
        return o
    def named_parameters(self, prefix=''):
        if not hasattr(self, 'training'):
            raise AttributeError("cannot assign module before Module.__init__() call")
        o = [(prefix + k, v) for k, v in vars(self).items() if torch._isparam(v)]
        for k, c in self.named_children():
            o += c.named_parameters(prefix + k + '.')
        return o
    def parameters(self):
        o = []
        for _, p in self.named_parameters():
            if not any([p is q for q in o]):
                o.append(p)
        return iter(o)
    def register_buffer(self, name, t):
        setattr(self, name, t)
        self._buffers = getattr(self, '_buffers', []) + [name]
    def state_dict(self, prefix=''):
        o = {prefix + k: v.detach() for k, v in vars(self).items() if torch._isparam(v)}
        for k in getattr(self, '_buffers', []):
            o[prefix + k] = getattr(self, k)
        for k, c in self.named_children():
            o.update(c.state_dict(prefix + k + '.'))
        return o
    def load_state_dict(self, d, strict=True):
        me = self.state_dict()
        miss, more = [k for k in me if k not in d], [k for k in d if k not in me]
        if strict and (miss or more):
            s = f"Error(s) in loading state_dict for {type(self).__name__}:"
            if miss:
                s += "\n\tMissing key(s) in state_dict: " + ', '.join([f'"{k}"' for k in miss]) + ". "
            if more:
                s += "\n\tUnexpected key(s) in state_dict: " + ', '.join([f'"{k}"' for k in more]) + ". "
            raise RuntimeError(s)
        for k in me:
            if k in d:
                if me[k].shape != d[k].shape:
                    raise RuntimeError(f"Error(s) in loading state_dict for {type(self).__name__}:\n\tsize mismatch for {k}: copying a param with shape {d[k].shape} from checkpoint, the shape in current model is {me[k].shape}.")
                me[k].copy_(d[k])
        return '<All keys matched successfully>' if not miss and not more else (miss, more)
    def train(self, mode=True):
        self.training = mode
        for c in self.children():
            c.train(mode)
        return self
    def eval(self):
        return self.train(False)
    def zero_grad(self, set_to_none=True):
        for p in self.parameters():
            p.grad = None
    def requires_grad_(self, on=True):
        for p in self.parameters():
            p.requires_grad = on
        return self
    def to(self, *a, **k):
        return self
    def cpu(self):
        return self
    def apply(self, f):
        for c in self.children():
            c.apply(f)
        f(self)
        return self
    def extra_repr(self):
        return ''
    def __repr__(self):
        c = self.named_children()
        if not c:
            return f"{type(self).__name__}({self.extra_repr()})"
        o = []
        for k, m in c:
            o.append(f"  ({k}): " + repr(m).replace('\n', '\n  '))
        return f"{type(self).__name__}(\n" + '\n'.join(o) + '\n)'

class Linear(Module):
    def __init__(self, in_features, out_features, bias=True):
        super().__init__()
        self.in_features, self.out_features = in_features, out_features
        b = 1 / math.sqrt(in_features)
        self.weight = Parameter(torch.empty(out_features, in_features).uniform_(-b, b))
        self.bias = Parameter(torch.empty(out_features).uniform_(-b, b)) if bias else None
    def forward(self, x):
        y = x @ self.weight.T
        return y if self.bias is None else y + self.bias
    def extra_repr(self):
        return f"in_features={self.in_features}, out_features={self.out_features}, bias={self.bias is not None}"

class Bilinear(Module):
    pass

class Identity(Module):
    def forward(self, x):
        return x
class ReLU(Module):
    def __init__(self, inplace=False):
        super().__init__()
    def forward(self, x):
        return x.relu()
class Sigmoid(Module):
    def forward(self, x):
        return x.sigmoid()
class Tanh(Module):
    def forward(self, x):
        return x.tanh()
class GELU(Module):
    def forward(self, x):
        return x.gelu()
    def extra_repr(self):
        return "approximate='none'"
class SiLU(Module):
    def forward(self, x):
        return x.silu()
class LeakyReLU(Module):
    def __init__(self, negative_slope=0.01):
        super().__init__()
        self.negative_slope = negative_slope
    def forward(self, x):
        return torch._leaky(x, self.negative_slope)
    def extra_repr(self):
        return f"negative_slope={self.negative_slope}"
class Softmax(Module):
    def __init__(self, dim=-1):
        super().__init__()
        self.dim = dim
    def forward(self, x):
        return x.softmax(self.dim)
    def extra_repr(self):
        return f"dim={self.dim}"
class LogSoftmax(Softmax):
    def forward(self, x):
        return x.log_softmax(self.dim)

class Flatten(Module):
    def __init__(self, start_dim=1, end_dim=-1):
        super().__init__()
        self.start_dim, self.end_dim = start_dim, end_dim
    def forward(self, x):
        return x.flatten(self.start_dim, self.end_dim)
    def extra_repr(self):
        return f"start_dim={self.start_dim}, end_dim={self.end_dim}"

class Dropout(Module):
    def __init__(self, p=0.5, inplace=False):
        super().__init__()
        if p < 0 or p > 1:
            raise ValueError(f"dropout probability has to be between 0 and 1, but got {p}")
        self.p = p
    def forward(self, x):
        return dropout(x, self.p, self.training)
    def extra_repr(self):
        return f"p={self.p}, inplace=False"

class Sequential(Module):
    def __init__(self, *ms):
        super().__init__()
        ms = list(ms[0].items()) if len(ms) == 1 and isinstance(ms[0], dict) else [(str(i), m) for i, m in enumerate(ms)]
        for k, m in ms:
            if not isinstance(m, Module):
                raise TypeError(f"{m!r} is not a Module subclass")
            setattr(self, k, m)
    def forward(self, x):
        for m in self.children():
            x = m(x)
        return x
    def __getitem__(self, i):
        c = self.children()
        return Sequential(*c[i]) if isinstance(i, slice) else c[i]
    def __len__(self):
        return len(self.children())
    def __iter__(self):
        return iter(self.children())
    def append(self, m):
        setattr(self, str(len(self)), m)
        return self
class ModuleList(Sequential):
    def __init__(self, ms=()):
        super().__init__(*ms)
    def forward(self, x):
        raise NotImplementedError('Module [ModuleList] is missing the required "forward" function')

class Embedding(Module):
    def __init__(self, num_embeddings, embedding_dim, padding_idx=None):
        super().__init__()
        self.num_embeddings, self.embedding_dim = num_embeddings, embedding_dim
        self.weight = Parameter(torch.randn(num_embeddings, embedding_dim))
    def forward(self, x):
        return embedding(x, self.weight)
    def extra_repr(self):
        return f"{self.num_embeddings}, {self.embedding_dim}"

class LayerNorm(Module):
    def __init__(self, normalized_shape, eps=1e-05):
        super().__init__()
        self.normalized_shape = (normalized_shape,) if isinstance(normalized_shape, int) else tuple(normalized_shape)
        self.eps = eps
        self.weight, self.bias = Parameter(torch.ones(*self.normalized_shape)), Parameter(torch.zeros(*self.normalized_shape))
    def forward(self, x):
        d = tuple(range(-len(self.normalized_shape), 0))
        m = x.mean(dim=d, keepdim=True)
        v = ((x - m) ** 2).mean(dim=d, keepdim=True)
        return (x - m) / (v + self.eps).sqrt() * self.weight + self.bias
    def extra_repr(self):
        return f"{self.normalized_shape}, eps={self.eps}, elementwise_affine=True"

class RMSNorm(Module):
    def __init__(self, normalized_shape, eps=1e-06):
        super().__init__()
        self.eps = eps
        self.weight = Parameter(torch.ones(normalized_shape))
    def forward(self, x):
        return x / ((x ** 2).mean(dim=-1, keepdim=True) + self.eps).sqrt() * self.weight

class _BN(Module):
    def __init__(self, num_features, eps=1e-05, momentum=0.1):
        super().__init__()
        self.num_features, self.eps, self.momentum = num_features, eps, momentum
        self.weight, self.bias = Parameter(torch.ones(num_features)), Parameter(torch.zeros(num_features))
        self.register_buffer('running_mean', torch.zeros(num_features))
        self.register_buffer('running_var', torch.ones(num_features))
        self.register_buffer('num_batches_tracked', torch.tensor(0))
    def forward(self, x):
        if x.shape[1] != self.num_features:
            raise RuntimeError(f"running_mean should contain {x.shape[1]} elements not {self.num_features}")
        s = [1, self.num_features] + [1] * (x.dim() - 2)
        if self.training:
            n = x.numel() // self.num_features
            if n == 1:
                raise ValueError(f"Expected more than 1 value per channel when training, got input size {x.shape}")
            d = tuple([i for i in range(x.dim()) if i != 1])
            m = x.mean(dim=d, keepdim=True)
            v = ((x - m) ** 2).mean(dim=d, keepdim=True)
            with no_grad():
                self.running_mean.copy_((1 - self.momentum) * self.running_mean + self.momentum * m.flatten())
                self.running_var.copy_((1 - self.momentum) * self.running_var + self.momentum * v.flatten() * n / (n - 1))
                self.num_batches_tracked.copy_(self.num_batches_tracked + 1)
        else:
            m, v = self.running_mean.view(s), self.running_var.view(s)
        return (x - m) / (v + self.eps).sqrt() * self.weight.view(s) + self.bias.view(s)
    def extra_repr(self):
        return f"{self.num_features}, eps={self.eps}, momentum={self.momentum}, affine=True, track_running_stats=True"
class BatchNorm1d(_BN):
    pass
class BatchNorm2d(_BN):
    pass

class Conv2d(Module):
    def __init__(self, in_channels, out_channels, kernel_size, stride=1, padding=0, bias=True):
        super().__init__()
        k = kernel_size
        self.in_channels, self.out_channels, self.kernel_size, self.stride, self.padding = in_channels, out_channels, k, stride, (k - 1) // 2 if padding == 'same' else padding
        b = 1 / math.sqrt(in_channels * k * k)
        self.weight = Parameter(torch.empty(out_channels, in_channels, k, k).uniform_(-b, b))
        self.bias = Parameter(torch.empty(out_channels).uniform_(-b, b)) if bias else None
    def forward(self, x):
        return torch._conv(x, self.weight, self.bias, self.stride, self.padding)
    def extra_repr(self):
        k = self.kernel_size
        return f"{self.in_channels}, {self.out_channels}, kernel_size=({k}, {k}), stride=({self.stride}, {self.stride})" + (f", padding=({self.padding}, {self.padding})" if self.padding else '') + ('' if self.bias is not None else ', bias=False')
class MaxPool2d(Module):
    avg = False
    def __init__(self, kernel_size, stride=None):
        super().__init__()
        self.kernel_size, self.stride = kernel_size, stride or kernel_size
    def forward(self, x):
        return torch._pool(x, self.kernel_size, self.stride, self.avg)
    def extra_repr(self):
        return f"kernel_size={self.kernel_size}, stride={self.stride}, padding=0" + ('' if self.avg else ', dilation=1, ceil_mode=False')
class AvgPool2d(MaxPool2d):
    avg = True
class AdaptiveAvgPool2d(Module):
    def __init__(self, output_size):
        super().__init__()
        if output_size not in (1, (1, 1)):
            raise NotImplementedError("Computey's AdaptiveAvgPool2d only knows output size 1 for now")
    def forward(self, x):
        return x.mean(dim=(-2, -1), keepdim=True)
    def extra_repr(self):
        return 'output_size=1'

# ------------------------------------------------------------ functions
def relu(x):
    return x.relu()
def gelu(x):
    return x.gelu()
def silu(x):
    return x.silu()
def tanh(x):
    return x.tanh()
def sigmoid(x):
    return x.sigmoid()
def softplus(x):
    return x.softplus()
def logsigmoid(x):
    return -(-x).softplus()
def leaky_relu(x, negative_slope=0.01):
    return torch._leaky(x, negative_slope)
def softmax(x, dim=-1):
    return x.softmax(dim)
def log_softmax(x, dim=-1):
    return x.log_softmax(dim)
def linear(x, w, b=None):
    return x @ w.T if b is None else x @ w.T + b
def dropout(x, p=0.5, training=True):
    if not training or p == 0:
        return x
    return x * (torch.rand_like(x) >= p).float() / (1 - p) if p < 1 else x * 0
def embedding(x, w):
    if x.dtype != torch.int64:
        raise RuntimeError(f"Expected tensor for argument #1 'indices' to have one of the following scalar types: Long, Int; but got torch.FloatTensor instead (while checking arguments for embedding)")
    if x.numel() and (x.max() >= w.shape[0] or x.min() < 0):
        raise IndexError("index out of range in self")
    return w[x]
def one_hot(x, num_classes=-1):
    n = int(x.max()) + 1 if num_classes == -1 else num_classes
    return (x.unsqueeze(-1) == torch.arange(n)).long()
def cosine_similarity(a, b, dim=1):
    return (a * b).sum(dim=dim) / (a.norm(dim=dim) * b.norm(dim=dim)).clamp(min=1e-8)
def normalize(x, dim=1):
    return x / x.norm(dim=dim, keepdim=True).clamp(min=1e-12)
def pad_none():
    pass
def conv2d(x, w, bias=None, stride=1, padding=0):
    return torch._conv(x, w, bias, stride, padding)
def max_pool2d(x, k, stride=None):
    return torch._pool(x, k, stride or k, False)
def avg_pool2d(x, k, stride=None):
    return torch._pool(x, k, stride or k, True)
def scaled_dot_product_attention(q, k, v, attn_mask=None, is_causal=False):
    s = q @ k.transpose(-2, -1) / math.sqrt(q.shape[-1])
    if is_causal:
        n = s.shape[-1]
        s = s.masked_fill(torch.triu(torch.ones(n, n), 1) == 1, float('-inf'))
    if attn_mask is not None:
        s = s.masked_fill(attn_mask == 0, float('-inf')) if attn_mask.dtype == torch.bool else s + attn_mask
    return s.softmax(-1) @ v

def _red(x, r):
    return x.mean() if r == 'mean' else x.sum() if r == 'sum' else x
def _shape(a, b):
    if a.shape != b.shape:
        raise RuntimeError(f"The size of tensor a ({list(a.shape)}) must match the size of tensor b ({list(b.shape)}): check that prediction and target have the same shape")
def mse_loss(a, b, reduction='mean'):
    _shape(a, b)
    return _red((a - b) ** 2, reduction)
def l1_loss(a, b, reduction='mean'):
    _shape(a, b)
    return _red((a - b).abs(), reduction)
def smooth_l1_loss(a, b, reduction='mean', beta=1.0):
    d = (a - b).abs()
    return _red(torch.where(d < beta, 0.5 * d ** 2 / beta, d - 0.5 * beta), reduction)
def nll_loss(x, y, reduction='mean', ignore_index=-100):
    if y.dtype != torch.int64:
        raise RuntimeError(f"expected scalar type Long but found {'Float' if y.dtype == torch.float32 else 'Double'}")
    if x.dim() == 1:
        x, y = x.unsqueeze(0), y.view(1)
    if x.dim() > 2:
        x = x.permute(0, *range(2, x.dim()), 1).reshape(-1, x.shape[1])
        y = y.reshape(-1)
    if len(x) != len(y):
        raise ValueError(f"Expected input batch_size ({len(x)}) to match target batch_size ({len(y)}).")
    ok = y != ignore_index
    if not bool(ok.all()):
        x, y = x[ok], y[ok]
    if y.numel() and (y.max() >= x.shape[1] or y.min() < 0):
        raise IndexError(f"Target {int(y.max())} is out of bounds.")
    return _red(-x[torch.arange(len(y)), y], reduction)
def cross_entropy(x, y, reduction='mean', label_smoothing=0.0, ignore_index=-100):
    d = 1 if x.dim() > 1 else 0
    lp = x.log_softmax(d)
    if y.dtype != torch.int64 or y.shape == x.shape:
        if y.shape != x.shape:
            raise RuntimeError(f"expected scalar type Long but found {'Float' if y.dtype == torch.float32 else 'Double'}")
        return _red(-(lp * y).sum(dim=d), reduction)
    a = nll_loss(lp, y, reduction, ignore_index)
    return a if not label_smoothing else (1 - label_smoothing) * a + label_smoothing * _red(-lp.mean(dim=d), reduction)
def binary_cross_entropy(p, y, reduction='mean'):
    _shape(p, y)
    if p.numel() and (p.max() > 1 or p.min() < 0):
        raise RuntimeError("all elements of input should be between 0 and 1")
    return _red(-(y * p.log().clamp(min=-100) + (1 - y) * (1 - p).log().clamp(min=-100)), reduction)
def binary_cross_entropy_with_logits(x, y, reduction='mean', pos_weight=None):
    if x.shape != y.shape:
        raise ValueError(f"Target size ({y.shape}) must be the same as input size ({x.shape})")
    w = 1 if pos_weight is None else pos_weight
    return _red((1 - y) * x + (1 + (w - 1) * y) * (-x).softplus(), reduction)
def kl_div(x, y, reduction='mean'):
    d = torch.where(y > 0, y * (y.clamp(min=1e-38).log() - x), 0.0 * x)
    return d.sum() / len(x) if reduction == 'batchmean' else _red(d, reduction)

class _Loss(Module):
    def __init__(self, reduction='mean', **k):
        super().__init__()
        self.reduction, self._k = reduction, k
class MSELoss(_Loss):
    def forward(self, a, b):
        return mse_loss(a, b, self.reduction)
class L1Loss(_Loss):
    def forward(self, a, b):
        return l1_loss(a, b, self.reduction)
class SmoothL1Loss(_Loss):
    def forward(self, a, b):
        return smooth_l1_loss(a, b, self.reduction)
class CrossEntropyLoss(_Loss):
    def forward(self, a, b):
        return cross_entropy(a, b, self.reduction, **self._k)
class NLLLoss(_Loss):
    def forward(self, a, b):
        return nll_loss(a, b, self.reduction)
class BCELoss(_Loss):
    def forward(self, a, b):
        return binary_cross_entropy(a, b, self.reduction)
class BCEWithLogitsLoss(_Loss):
    def forward(self, a, b):
        return binary_cross_entropy_with_logits(a, b, self.reduction, **self._k)

def clip_grad_norm_(ps, max_norm):
    ps = [p for p in ([ps] if isinstance(ps, torch.Tensor) else list(ps)) if p.grad is not None]
    n = sum([(p.grad ** 2).sum() for p in ps], torch.tensor(0.0)).sqrt()
    c = min(1.0, float(max_norm / (n + 1e-6)))
    if c < 1:
        for p in ps:
            p.grad.mul_(c)
    return n

def _fan(t):
    r = 1
    for q in t.shape[2:]:
        r *= q
    return t.shape[1] * r, t.shape[0] * r
@no_grad()
def xavier_uniform_(t):
    a, b = _fan(t)
    q = math.sqrt(6 / (a + b))
    return t.uniform_(-q, q)
@no_grad()
def xavier_normal_(t):
    a, b = _fan(t)
    return t.normal_(0, math.sqrt(2 / (a + b)))
@no_grad()
def kaiming_uniform_(t, a=0, nonlinearity='relu'):
    q = math.sqrt(6 / ((1 + a * a) * _fan(t)[0]))
    return t.uniform_(-q, q)
@no_grad()
def kaiming_normal_(t, a=0, nonlinearity='relu'):
    return t.normal_(0, math.sqrt(2 / ((1 + a * a) * _fan(t)[0])))
@no_grad()
def zeros_(t):
    return t.zero_()
@no_grad()
def ones_(t):
    return t.fill_(1)
@no_grad()
def constant_(t, v):
    return t.fill_(v)
@no_grad()
def normal_(t, mean=0.0, std=1.0):
    return t.normal_(mean, std)
@no_grad()
def uniform_(t, a=0.0, b=1.0):
    return t.uniform_(a, b)

# ------------------------------------------------------------ optimisers
class Optimizer:
    def __init__(self, params, d):
        ps = list(params)
        if not ps:
            raise ValueError("optimizer got an empty parameter list")
        if not isinstance(ps[0], dict):
            ps = [{'params': ps}]
        self.param_groups = [{**d, **g, 'params': list(g['params'])} for g in ps]
        self.state = {}
    def zero_grad(self, set_to_none=True):
        for g in self.param_groups:
            for p in g['params']:
                p.grad = None
    def step(self, closure=None):
        with no_grad():
            for i, g in enumerate(self.param_groups):
                for j, p in enumerate(g['params']):
                    if p.grad is not None:
                        self._one(p, p.grad, g, self.state.setdefault((i, j), {}))
    def state_dict(self):
        return {'state': self.state, 'param_groups': [{k: v for k, v in g.items() if k != 'params'} for g in self.param_groups]}
    def load_state_dict(self, d):
        self.state = d['state']
        for g, h in zip(self.param_groups, d['param_groups']):
            g.update(h)
    def __repr__(self):
        o = f"{type(self).__name__} (\n"
        for i, g in enumerate(self.param_groups):
            o += f"Parameter Group {i}\n" + ''.join([f"    {k}: {g[k]}\n" for k in sorted(g) if k != 'params'])
        return o + ')'

class SGD(Optimizer):
    def __init__(self, params, lr=0.001, momentum=0, weight_decay=0, nesterov=False):
        super().__init__(params, dict(lr=lr, momentum=momentum, weight_decay=weight_decay, nesterov=nesterov))
    def _one(self, p, g, o, s):
        if o['weight_decay']:
            g = g + o['weight_decay'] * p
        if o['momentum']:
            s['b'] = g.clone() if 'b' not in s else o['momentum'] * s['b'] + g
            g = g + o['momentum'] * s['b'] if o['nesterov'] else s['b']
        p.sub_(g, alpha=o['lr'])

class Adam(Optimizer):
    cut = False
    def __init__(self, params, lr=0.001, betas=(0.9, 0.999), eps=1e-08, weight_decay=0):
        super().__init__(params, dict(lr=lr, betas=betas, eps=eps, weight_decay=weight_decay))
    def _one(self, p, g, o, s):
        a, b = o['betas']
        if o['weight_decay']:
            if self.cut:
                p.mul_(1 - o['lr'] * o['weight_decay'])
            else:
                g = g + o['weight_decay'] * p
        t = s['t'] = s.get('t', 0) + 1
        s['m'] = (1 - a) * g if t == 1 else a * s['m'] + (1 - a) * g
        s['v'] = (1 - b) * g * g if t == 1 else b * s['v'] + (1 - b) * g * g
        p.sub_(s['m'] / (1 - a ** t) / ((s['v'] / (1 - b ** t)).sqrt() + o['eps']), alpha=o['lr'])
class AdamW(Adam):
    cut = True
    def __init__(self, params, lr=0.001, betas=(0.9, 0.999), eps=1e-08, weight_decay=0.01):
        super().__init__(params, lr, betas, eps, weight_decay)
class RMSprop(Optimizer):
    def __init__(self, params, lr=0.01, alpha=0.99, eps=1e-08, weight_decay=0, momentum=0):
        super().__init__(params, dict(lr=lr, alpha=alpha, eps=eps, weight_decay=weight_decay, momentum=momentum))
    def _one(self, p, g, o, s):
        if o['weight_decay']:
            g = g + o['weight_decay'] * p
        s['v'] = (1 - o['alpha']) * g * g + (o['alpha'] * s['v'] if 'v' in s else 0)
        q = g / (s['v'].sqrt() + o['eps'])
        if o['momentum']:
            q = s['b'] = q + (o['momentum'] * s['b'] if 'b' in s else 0)
        p.sub_(q, alpha=o['lr'])
class Adagrad(Optimizer):
    def __init__(self, params, lr=0.01, eps=1e-10):
        super().__init__(params, dict(lr=lr, eps=eps))
    def _one(self, p, g, o, s):
        s['v'] = g * g + (s['v'] if 'v' in s else 0)
        p.sub_(g / (s['v'].sqrt() + o['eps']), alpha=o['lr'])

class LRScheduler:
    def __init__(self, optimizer):
        self.optimizer = optimizer
        self.base_lrs = [g['lr'] for g in optimizer.param_groups]
        self.last_epoch = 0
        self._set()
    def _set(self):
        for g, b in zip(self.optimizer.param_groups, self.base_lrs):
            g['lr'] = self._lr(b, self.last_epoch)
        self._last = [g['lr'] for g in self.optimizer.param_groups]
    def step(self):
        self.last_epoch += 1
        self._set()
    def get_last_lr(self):
        return self._last
class StepLR(LRScheduler):
    def __init__(self, optimizer, step_size, gamma=0.1):
        self.step_size, self.gamma = step_size, gamma
        super().__init__(optimizer)
    def _lr(self, b, t):
        return b * self.gamma ** (t // self.step_size)
class ExponentialLR(LRScheduler):
    def __init__(self, optimizer, gamma):
        self.gamma = gamma
        super().__init__(optimizer)
    def _lr(self, b, t):
        return b * self.gamma ** t
class CosineAnnealingLR(LRScheduler):
    def __init__(self, optimizer, T_max, eta_min=0.0):
        self.T_max, self.eta_min = T_max, eta_min
        super().__init__(optimizer)
    def _lr(self, b, t):
        return self.eta_min + (b - self.eta_min) * (1 + math.cos(math.pi * t / self.T_max)) / 2
class LambdaLR(LRScheduler):
    def __init__(self, optimizer, lr_lambda):
        self.f = lr_lambda
        super().__init__(optimizer)
    def _lr(self, b, t):
        return b * self.f(t)

# ------------------------------------------------------------ data
class Dataset:
    def __getitem__(self, i):
        raise NotImplementedError
class TensorDataset(Dataset):
    def __init__(self, *tensors):
        if any([len(t) != len(tensors[0]) for t in tensors]):
            raise AssertionError("Size mismatch between tensors")
        self.tensors = tensors
    def __getitem__(self, i):
        return tuple([t[i] for t in self.tensors])
    def __len__(self):
        return len(self.tensors[0])
class Subset(Dataset):
    def __init__(self, dataset, indices):
        self.dataset, self.indices = dataset, list(indices)
    def __getitem__(self, i):
        return self.dataset[self.indices[i]]
    def __len__(self):
        return len(self.indices)
def random_split(dataset, lengths):
    n = len(dataset)
    if sum(lengths) <= 1.0001:
        lengths = [int(n * q) for q in lengths]
        for i in range(n - sum(lengths)):
            lengths[i % len(lengths)] += 1
    if sum(lengths) != n:
        raise ValueError("Sum of input lengths does not equal the length of the input dataset!")
    p, a, o = torch.randperm(n).tolist(), 0, []
    for q in lengths:
        o.append(Subset(dataset, p[a:a + q]))
        a += q
    return o
def default_collate(b):
    f = b[0]
    if isinstance(f, torch.Tensor):
        return torch.stack(b)
    if isinstance(f, (tuple, list)):
        return [default_collate([q[i] for q in b]) for i in range(len(f))]
    if isinstance(f, dict):
        return {k: default_collate([q[k] for q in b]) for k in f}
    return list(b) if isinstance(f, str) else torch.tensor(b)
class DataLoader:
    def __init__(self, dataset, batch_size=1, shuffle=False, drop_last=False, collate_fn=None, num_workers=0):
        self.dataset, self.batch_size, self.shuffle, self.drop_last, self.collate_fn = dataset, batch_size, shuffle, drop_last, collate_fn
    def __len__(self):
        n = len(self.dataset)
        return n // self.batch_size if self.drop_last else (n + self.batch_size - 1) // self.batch_size
    def __iter__(self):
        n, d = len(self.dataset), self.dataset
        ix = torch.randperm(n) if self.shuffle else torch.arange(n)
        for i in range(len(self)):
            b = ix[i * self.batch_size:(i + 1) * self.batch_size]
            if isinstance(d, TensorDataset) and self.collate_fn is None:
                yield [t[b] for t in d.tensors]
            else:
                yield (self.collate_fn or default_collate)([d[j] for j in b.tolist()])
`;
const LOSS = 'mse_loss l1_loss smooth_l1_loss nll_loss cross_entropy binary_cross_entropy binary_cross_entropy_with_logits kl_div';
export const NNP: Record<string, string> = {
  'nn': 'Module Parameter Linear Identity ReLU Sigmoid Tanh GELU SiLU LeakyReLU Softmax LogSoftmax Flatten Dropout Sequential ModuleList Embedding LayerNorm RMSNorm BatchNorm1d BatchNorm2d Conv2d MaxPool2d AvgPool2d AdaptiveAvgPool2d MSELoss L1Loss SmoothL1Loss CrossEntropyLoss NLLLoss BCELoss BCEWithLogitsLoss',
  'nn.functional': `relu gelu silu tanh sigmoid softplus logsigmoid leaky_relu softmax log_softmax linear dropout embedding one_hot cosine_similarity normalize conv2d max_pool2d avg_pool2d scaled_dot_product_attention ${LOSS}`,
  'nn.init': 'xavier_uniform_ xavier_normal_ kaiming_uniform_ kaiming_normal_ zeros_ ones_ constant_ normal_ uniform_', 'nn.utils': 'clip_grad_norm_', 'optim': 'Optimizer SGD Adam AdamW RMSprop Adagrad', 'optim.lr_scheduler': 'StepLR ExponentialLR CosineAnnealingLR LambdaLR', 'utils.data': 'Dataset TensorDataset Subset DataLoader random_split',
};
