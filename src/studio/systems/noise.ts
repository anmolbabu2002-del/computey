import { type System, stage } from './kit';
const DATA = `import math
import torch

def heart(t):
    x = 16 * math.sin(t) ** 3
    y = (13 * math.cos(t) - 5 * math.cos(2 * t)
         - 2 * math.cos(3 * t) - math.cos(4 * t))
    return x / 11, (y + 2) / 11

def ring(t):
    return 1.4 * math.cos(t), 1.4 * math.sin(t)

def star(t):
    r = 1.0 + 0.55 * math.cos(5 * t)
    return r * math.sin(t), r * math.cos(t)

SHAPES = {"heart": heart, "ring": ring, "star": star}

def dots(name, n):
    """n random points on a shape: these are the real pictures."""
    f = SHAPES[name]
    return torch.tensor([f(t) for t in (torch.rand(n) * 6.2832).tolist()])
`;
export const NOISE: System = {
  id: 'noise', name: 'Dream machine', e: '🌠', w: 'dream', lv: 5, color: '#A21CAF', live: 'noise', files: { 'shapes.py': DATA },
  pitch: 'A diffusion model, like the ones that paint pictures from text. Yours turns random dust into a heart.', end: 'Choose a shape, train, and watch dust fly together. This is how picture machines dream.',
  stages: [
    stage('fog.py', 'Add the fog', 'Diffusion first destroys. In T = 30 steps, a bit more noise each time. `keep[t]` is how much of the picture is left: the **running product** of (1 − beta). Then fog = √keep · x + √(1 − keep) · noise, in one jump.', `
import torch

T = 30
beta = torch.linspace(0.005, 0.3, T)
keep = «torch.cumprod(1 - beta, dim=0)»

def fog(x, t, noise):
    """x: points (n, 2), t: a step for each point (n)."""
    k = keep[t].reshape(-1, 1)
    «return k ** 0.5 * x + (1 - k) ** 0.5 * noise»
`, [['a little less each step', 'assert near(keep[0].item(), 0.995, 1e-4) and (keep[1:] < keep[:-1]).all(), keep[:3]'], ['at the end almost nothing is left', 'assert keep[-1].item() < 0.02, keep[-1].item()'], ['early: still sharp', 'import torch\nx = torch.ones(1, 2)\ny = fog(x, torch.tensor([0]), torch.zeros(1, 2))\nassert near(y[0, 0].item(), 0.995 ** 0.5, 1e-4), y'], ['the size stays the same', 'import torch\ntorch.manual_seed(0)\nx = torch.randn(2000, 2)\ny = fog(x, torch.full((2000,), 12), torch.randn(2000, 2))\nassert abs(y.std().item() - 1) < 0.08, y.std()']], ['`torch.cumprod(…, dim=0)` multiplies everything up to each place.', '`k ** 0.5 * x + (1 - k) ** 0.5 * noise`']),
    stage('eye.py', 'An eye for noise', 'The network sees a foggy point and the step, and guesses **which noise was added**. Bare numbers are hard to tell apart, so it also gets **waves** of them. Glue it all together with `torch.cat`: x, waves of x, and waves of u (both with `SPEEDS`).', `
import torch
import torch.nn as nn
from fog import T

SPEEDS = (1.5, 3, 6)

def waves(u, speeds):
    """Sines and cosines of u, as a list of tensors."""
    «return [f(u * k) for k in speeds
            for f in (torch.sin, torch.cos)]»

class Eye(nn.Module):
    def __init__(self, width=40):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(2 + 12 + 6, width),
            nn.SiLU(),
            nn.Linear(width, width),
            nn.SiLU(),
            nn.Linear(width, 2)
        )

    def forward(self, x, t):
        u = t.reshape(-1, 1) / T
        «parts = [x] + waves(x, SPEEDS) + waves(u, SPEEDS)
        return self.net(torch.cat(parts, dim=1))»
`, [['waves', 'import torch\nw = waves(torch.zeros(3, 1), (1, 2))\nassert len(w) == 4 and near(sum(a.sum().item() for a in w), 6), w'], ['a guess for each point', 'import torch\ny = Eye()(torch.zeros(5, 2), torch.arange(5))\nassert tuple(y.shape) == (5, 2), y.shape'], ['the step matters', 'import torch\ntorch.manual_seed(0)\ny = Eye()(torch.zeros(2, 2), torch.tensor([0, 25]))\nassert not torch.allclose(y[0], y[1], atol=1e-3), y'], ['the point matters', 'import torch\ntorch.manual_seed(0)\ny = Eye()(torch.tensor([[0.0, 0.0], [1.0, 1.0]]), torch.tensor([5, 5]))\nassert not torch.allclose(y[0], y[1], atol=1e-3), y']], ['Two loops in one list: for each speed k, and for each f in (sine, cosine), take `f(u * k)`.', 'Lists add up with +: `[x] + waves(x, SPEEDS) + …`. `torch.cat(parts, dim=1)` glues the 20 columns side by side.']),
    stage('study.py', 'Learn to see it', 'The training of every picture machine, in six lines: take real points, a **random step** for each, random noise, make fog, let the eye guess, compare the guess with the **noise** (mean squared error).', `
import torch
from fog import T, fog
from shapes import dots

def study(eye, name, opt, steps=20, size=128):
    total = 0
    for _ in range(steps):
        x = dots(name, size)
        t = torch.randint(0, T, (size,))
        «noise = torch.randn(size, 2)
        guess = eye(fog(x, t, noise), t)
        loss = ((guess - noise) ** 2).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        total += loss.item()»
    return total / steps
`, [['the loss goes down', 'import torch\nfrom eye import Eye\ntorch.manual_seed(0)\ne = Eye()\nopt = torch.optim.Adam(e.parameters(), lr=0.01)\na = study(e, "ring", opt, 5)\nfor _ in range(3):\n    b = study(e, "ring", opt, 20)\nassert 0.7 < a < 1.6 and b < a * 0.75, (a, b)']], ['`noise = torch.randn(size, 2)`, then `eye(fog(x, t, noise), t)` guesses it.', 'Loss: `((guess - noise) ** 2).mean()`. Then zero_grad, backward, step.']),
    stage('dream.py', 'Run it backwards', 'Now the magic. Start with pure noise. For t from the last step to 0: take out the guessed noise: `x = (x − beta / √(1 − keep) · guess) / √(1 − beta)`. Then add a pinch of new noise, `√beta · randn`, **except at t = 0**. Collect every picture on the way.', `
import torch
from fog import T, beta, keep

def dream(eye, n=150):
    x = torch.randn(n, 2)
    film = [x]
    with torch.no_grad():
        for t in reversed(range(T)):
            guess = eye(x, torch.full((n,), t))
            b, k = beta[t], keep[t]
            «x = (x - b / (1 - k) ** 0.5 * guess) / (1 - b) ** 0.5
            if t > 0:
                x = x + b ** 0.5 * torch.randn(n, 2)»
            film.append(x)
    return film
`, [['31 pictures', 'from eye import Eye\nf = dream(Eye(), 10)\nassert len(f) == 31 and tuple(f[-1].shape) == (10, 2), len(f)'], ['with a perfect eye', 'import torch\nfrom fog import keep\ntorch.manual_seed(0)\n# all real points are at (1, 1), so the noise can be worked out exactly\neye = lambda x, t: (x - keep[t].reshape(-1, 1) ** 0.5) / (1 - keep[t].reshape(-1, 1)) ** 0.5\ne = dream(eye, 20)[-1]\nassert torch.allclose(e, torch.ones(20, 2), atol=0.02), e[0]'], ['it dreams a ring', 'import torch\nfrom eye import Eye\nfrom study import study\ntorch.manual_seed(0)\ne = Eye()\nfor lr in (0.01, 0.003):\n    opt = torch.optim.Adam(e.parameters(), lr=lr)\n    study(e, "ring", opt, 150)\nr = (dream(e, 200)[-1] ** 2).sum(dim=1) ** 0.5\nfar = (r - 1.4).abs().mean().item()\nassert far < 0.3, far']], ['Copy the formula carefully: `(x - b / (1 - k) ** 0.5 * guess) / (1 - b) ** 0.5`', '`if t > 0:` add `b ** 0.5 * torch.randn(n, 2)`.']),
  ],
};
