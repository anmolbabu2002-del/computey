/** The Python that starts each finished app from your files. Kept apart from the screens, so tests can run it. */
import type { LiveKind } from '../systems';
const AGENT_SETUP = `from agent import agent
from brain import brain
from parse import parse
from safe import belt
from tools import TOOLS
_say = {}
_said = []
class _Ask(Exception):
    pass
def _think(q, notes):
    line = brain(q, notes)
    _said.append(line)
    return line
def _allow(name, text):
    k = name + "|" + text
    if k not in _say:
        raise _Ask(k)
    return _say[k]
def _go(q):
    _said.clear()
    kit = belt({**TOOLS, "delete": lambda t: "deleted " + t}, ["delete"], _allow)
    try:
        a, notes = agent(q, kit, _think)
        return {"a": a, "said": list(_said), "notes": [list(n) for n in notes], "ask": None}
    except _Ask as e:
        return {"a": "", "said": list(_said), "notes": [], "ask": str(e)}
`;
const DIGITS_SETUP = 'import torch\nfrom data import digits\nfrom net import Net\nfrom train import train\nfrom test import accuracy, mixups\nfrom read import read, say\n_X, _y, _A, _b = digits()\n_net = Net()\n';
const FILMS_SETUP = 'from films import FILMS, PEOPLE\nfrom recommend import recommend\nfrom twins import twins, alike\nfrom guess import guess\n';
const GPT_SETUP = `import torch
from gpt import GPT
from letters import Letters
from story import TEXT
from write import learn, write
def _new(text):
    global _l, _ids, _m, _o
    _l = Letters(text)
    _ids = torch.tensor(_l.encode(text))
    _m = GPT(len(_l))
    _o = torch.optim.Adam(_m.parameters(), lr=0.01)
    return sum(p.numel() for p in _m.parameters())
def _write(start, heat, n=70):
    start = "".join(c for c in start if c in _l.at)[-60:] or _l.all[-1]
    return write(_m, _l, start, n, heat)
_size = _new(TEXT)
`;
const MAZE_SETUP = 'import random\nfrom run import run\n_q = {}\n';
const NOISE_SETUP = `import torch
from fog import fog, T
from shapes import dots
from eye import Eye
from study import study
from dream import dream
def _list(x):
    return [[round(a, 2), round(b, 2)] for a, b in x.tolist()]
def _new(name):
    global _eye, _opt, _name, _n
    _eye, _name, _n = Eye(), name, 0
    _opt = torch.optim.Adam(_eye.parameters(), lr=0.01)
def _study():
    global _opt, _n
    l = study(_eye, _name, _opt, 10, 256)
    _n += 10
    if _n in (200, 400):
        _opt = torch.optim.Adam(_eye.parameters(), lr=0.6 / _n)
    return l
def _fog():
    x = dots(_name, 200)
    e = torch.randn(200, 2)
    return [_list(x)] + [_list(fog(x, torch.full((200,), t), e)) for t in range(T)]
_new("heart")
`;
const SEARCH_SETUP = 'from docs import DOCS\nfrom rank import best\nfrom index import words\nfrom cut import cut\nfrom answer import ask, prompt\n_own = {}\n';
const SPAM_SETUP = 'from learn import learn\nfrom guard import guard, why\nfrom judge import chance, score\nfrom words import words\nfrom mails import MAILS\n_post = list(MAILS)\n_m = learn(_post)\n';
const WATCH_SETUP = 'import math\nimport random\nfrom turbine import beat, hour\nfrom doctor import Doctor\n_d = Doctor(hour())\nrandom.seed()\n';
export const SETUP: Record<LiveKind, string> = { agent: AGENT_SETUP, digits: DIGITS_SETUP, films: FILMS_SETUP, gpt: GPT_SETUP, maze: MAZE_SETUP, noise: NOISE_SETUP, search: SEARCH_SETUP, spam: SPAM_SETUP, watch: WATCH_SETUP };
