/** Programs for the worlds of learning by reward and of running models for real. */
import type { Exam } from './grade';
import { gap } from './maths';

export const AGENTS: Record<string, Exam> = {
  // ------------------------------------------------------------ learning by reward
  'reward/the-rules-of-the-game': gap(`import numpy as np

# robot battery: full, low, empty
P = np.array([[0.7, 0.3, 0.0],
              [0.2, 0.5, 0.3],
              [0.0, 0.0, 1.0]])

now = np.array([1.0, 0.0, 0.0])
for hour in range(1, 4):
    now = «now @ P»
    print(hour, now.round(3))
print("rows add up to", «P.sum(axis=1)»)`, { c: 'stochastic-transition', say: 'Row = where you are, column = where you may **end up**. What are the chances for the battery after 1, 2 and 3 hours?', want: '1 [0.7 0.3 0. ]\n2 [0.55 0.36 0.09]\n3 [0.457 0.345 0.198]\nrows add up to [1. 1. 1.]', hint: ['Chances times transition table: now @ P', 'Add up along each row: axis=1'], done: 'Only the present counts, not the past. **That’s the Markov property.**' }),
  'reward/now-or-later': gap(`def returns(rewards, gamma):
    G, out = 0.0, []
    for r in «reversed(rewards)»:
        G = «r + gamma * G»
        out.append(round(G, 2))
    return out[::-1]

print(returns([0, 0, 10], 0.9))
print(returns([1, 1, 1, 1], 0.5))`, { c: 'discount-factor', say: 'What is each moment worth? Walk **backwards**: today’s reward plus gamma times everything that follows.', want: '[8.1, 9.0, 10.0]\n[1.88, 1.75, 1.5, 1.0]', probe: 'print(returns([5], 0.9) == [5.0] and returns([1, 1], 1.0) == [2.0, 1.0])', hint: ['reversed(rewards) starts at the end.', 'G = r + gamma * G'], done: 'One pass, all returns. Forwards you’d need **a loop inside a loop**.' }),
  'reward/how-good-is-it-here': gap(`import numpy as np

# start -> hall -> goal (stays, no more reward)
P = np.array([[0.5, 0.5, 0.0],
              [0.0, 0.2, 0.8],
              [0.0, 0.0, 1.0]])
r = np.array([-1.0, 8.0, 0.0])
gamma = 0.9

V = np.linalg.solve(«np.eye(3) - gamma * P», «r»)
print(V.round(2))
print(np.allclose(V, «r + gamma * P @ V»))`, { c: 'bellman-equation', say: 'The **Bellman equation** is V = r + γPV. Bring all V to one side and it’s just linear equations. Then check it.', want: '[6.16 9.76 0.  ]\nTrue', same: ['V'], hint: ['(I - γP) V = r, and I is np.eye(3).', 'The check is the equation itself: r + gamma * P @ V'], done: 'School algebra solved a **whole world** in one line.' }),
  'reward/planning-ahead': gap(`R = [-1, -1, -10, -1, 20]     # 2 is a swamp, 4 is home
gamma = 0.9

def look(V, s, move):
    s2 = min(max(s + move, 0), 4)
    return «R[s2] + gamma * V[s2]»

V = [0.0] * 5
for sweep in range(100):
    for s in range(4):
        V[s] = «max(look(V, s, -1), look(V, s, +1))»

plan = ""
for s in range(4):
    plan += "<" if look(V, s, -1) > look(V, s, 1) else ">"
print([round(v, 1) for v in V], plan)`, { c: 'value-iteration', say: '**Value iteration**: a place is as good as its best move. Reward of the next place plus γ times its value. Repeat!', want: '[3.8, 5.3, 17.0, 20.0, 0.0] >>>>', hint: ['One move: R[s2] + gamma * V[s2]', 'The better of left (-1) and right (+1): max(…)'], done: 'It walks **through the swamp**, because home is worth it. Nobody told it to.' }),
  'reward/search-before-you-move': gap(`seen = 0

def best(node, me, a=-99, b=99):
    global seen
    if isinstance(node, int):
        seen += 1
        return node
    for child in node:
        v = best(child, not me, a, b)
        if me:
            a = «max(a, v)»
        else:
            b = «min(b, v)»
        if «a >= b»:
            break
    return a if me else b

tree = [[3, 5, 9], [2, 8, 7], [1, 6, 4]]
print(best(tree, True), "looked at", seen, "of 9")`, { c: 'alpha-beta-pruning', say: 'I choose the biggest, you the smallest. a: what I’m sure of, b: what you’re sure of. If they **cross**, stop looking!', want: '3 looked at 5 of 9', probe: 'print(best([[4, 6], [5, 9]], True) == 5)', hint: ['I raise a, you lower b.', 'As soon as a >= b, the rest can’t matter.'], done: 'Same move, only 5 of 9 looked at. **Chess engines live from this.**' }),
  'reward/explore-or-exploit': gap(`import numpy as np

rng = np.random.default_rng(0)
true = np.array([0.3, 0.5, 0.7])
wins, plays = np.zeros(3), np.zeros(3)

for t in range(1, 1001):
    if t <= 3:
        arm = t - 1
    else:
        bonus = «np.sqrt(2 * np.log(t) / plays)»
        arm = «np.argmax(wins / plays + bonus)»
    plays[arm] += 1
    wins[arm] += «rng.random() < true[arm]»
print(np.argmax(plays), plays[2] > 600, wins.sum() > 580)`, { c: 'upper-confidence-bound', say: '**UCB**: play the machine with the best average plus a **bonus for the unknown**: √(2 · log t ÷ plays).', want: '2 True True', hint: ['Rarely played means a big bonus.', 'A win has the chance true[arm]: rng.random() < true[arm]'], done: 'It tried all three, then stuck with the best. **No luck involved.**' }),
  'reward/curious-minds': gap(`import numpy as np

rng = np.random.default_rng(1)
true = [0.3, 0.5, 0.7]
good, bad = np.ones(3), np.ones(3)

for _ in range(1000):
    dream = «rng.beta(good, bad)»
    arm = «np.argmax(dream)»
    if rng.random() < true[arm]:
        «good[arm] += 1»
    else:
        «bad[arm] += 1»

plays = good + bad - 2
print(np.argmax(plays), plays[2] > 700)
print((good / (good + bad))[2].round(1))`, { c: 'thompson-sampling', say: '**Thompson sampling**: draw a possible win rate for each machine from its beta curve. Play the best dream. Then learn.', want: '2 True\n0.7', hint: ['rng.beta takes both arrays and gives three draws.', 'Won: good goes up. Lost: bad goes up.'], done: 'Unsure machines sometimes dream big, so they get a chance. **Elegant!**' }),
  'reward/let-it-evolve': gap(`import random

random.seed(3)
goal = "MACHINE LEARNING"
abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ "

def fit(s):
    return «sum(a == b for a, b in zip(s, goal))»

def child(mum, dad):
    s = [random.choice(p) for p in «zip(mum, dad)»]
    i = random.randrange(len(s))
    if random.random() < 0.5:
        s[i] = random.choice(abc)
    return "".join(s)

pop = ["".join(random.choices(abc, k=16))
       for _ in range(60)]
for g in range(80):
    pop.sort(key=fit, reverse=True)
    top = «pop[:12]»
    pop = top + [child(*random.sample(top, 2))
                 for _ in range(48)]
best = max(pop, key=fit)
print(best if fit(best) > 13 else "not yet")`, { c: 'genetic-algorithm', say: 'Breed a sentence! **Fitness** = letters in the right place. Keep the 12 best, mix two parents, mutate now and then.', want: 'MACHINE LEARNING', hint: ['Compare letter by letter: zip(s, goal)', 'The list is sorted, so the best are pop[:12].'], done: 'No slopes, no plan. **Only selection and luck.**' }),
  'reward/learn-from-every-step': gap(`V = {"park": 0.0, "shop": 0.0, "home": 0.0}
alpha, gamma = 0.5, 1.0

walks = [[("park", -1, "shop"), ("shop", 9, "home")]] * 3

for walk in walks:
    for s, r, s2 in walk:
        surprise = «r + gamma * V[s2] - V[s]»
        V[s] = «V[s] + alpha * surprise»
    print(V)`, { c: 'temporal-difference-learning', say: '**TD learning**: you expected V[s], but got r and landed in s2. Learn half of the surprise, right after every step.', want: "{'park': -0.5, 'shop': 4.5, 'home': 0.0}\n{'park': 1.5, 'shop': 6.75, 'home': 0.0}\n{'park': 3.625, 'shop': 7.875, 'home': 0.0}", same: ['V'], hint: ['What it now looks like: r + gamma * V[s2]. Minus what you expected.', 'V[s] + alpha * surprise'], done: 'See how the good news **creeps back** from the shop to the park?' }),
  'reward/q-learning': gap(`import random

random.seed(0)
Q = [[0.0, 0.0] for _ in range(6)]   # left, right
for game in range(200):
    s = 0
    while s != 5:
        if random.random() < 0.2:
            a = random.randrange(2)
        else:
            a = «0 if Q[s][0] > Q[s][1] else 1»
        s2 = max(0, s - 1) if a == 0 else s + 1
        r = 10 if s2 == 5 else -1
        goal = «r + 0.9 * max(Q[s2])»
        Q[s][a] += 0.5 * («goal - Q[s][a]»)
        s = s2
print([round(max(q), 1) for q in Q])
print(all(q[1] > q[0] for q in Q[:5]))`, { c: 'q-learning', say: '**Q-learning** in a corridor with the prize at 5. The goal of an update: reward plus 0.9 × the **best** of the next place.', want: '[3.1, 4.6, 6.2, 8.0, 10.0, 0.0]\nTrue', hint: ['Greedy: the move with the bigger Q.', 'goal = r + 0.9 * max(Q[s2])'], done: 'Nobody showed it the way. **It found the prize by falling over it.**' }),
  'reward/dqn': gap(`import numpy as np

rng = np.random.default_rng(0)
r = np.array([1.0, 0.0, 5.0])
done = np.array([0, 0, 1])
Q_next = np.array([[2.0, 3.0], [4.0, 1.0], [9.0, 9.0]])

target = r + 0.9 * «Q_next.max(axis=1)» * «(1 - done)»
print(target)

truth = np.zeros(10)       # all moves are worth 0
noisy = truth + rng.normal(size=(5000, 10))
print(round(«noisy.max(axis=1).mean()», 1))`, { c: 'overestimation-bias', say: 'Targets for a DQN: best next Q, but **nothing after the end**. Then see what max does to pure noise: every truth is 0!', want: '[3.7 3.6 5. ]\n1.5', same: ['target'], hint: ['The best move per row: max(axis=1)', 'After the end counts nothing: times (1 - done)'], done: 'The max of noise is **1.5, not 0**. That’s why plain DQNs are too optimistic.' }),
  'reward/upgrades-for-a-champion': gap(`import numpy as np

rng = np.random.default_rng(0)
online = rng.normal(size=(5000, 10))   # truth: all 0
target = rng.normal(size=(5000, 10))
rows = np.arange(5000)

plain = target.max(axis=1)
pick = «online.argmax(axis=1)»
double = «target[rows, pick]»
print(round(plain.mean(), 1), abs(double.mean()) < 0.05)

value, adv = 5.0, np.array([[1.0, 2.0, 3.0]])
print(value + «adv - adv.mean(axis=1, keepdims=True)»)`, { c: 'double-dqn', say: '**Double DQN**: one network picks the move, the other one judges it. Then the duelling trick: value plus advantage minus its mean.', want: '1.5 True\n[[4. 5. 6.]]', same: ['double'], hint: ['The online network picks: argmax. The target network judges that pick.', 'adv - adv.mean(axis=1, keepdims=True)'], done: 'Two honest liars rarely make **the same mistake**. The optimism is gone.' }),
  'reward/policy-gradients': gap(`import numpy as np

rng = np.random.default_rng(0)
pay = np.array([1.0, 2.0, 5.0])
w = np.zeros(3)
base = 0.0

for _ in range(1500):
    p = np.exp(w) / np.exp(w).sum()
    a = rng.choice(3, p=p)
    r = pay[a] + rng.normal()
    grad = «-p»
    «grad[a] += 1»
    w += 0.05 * «(r - base)» * grad
    base += 0.05 * (r - base)
print(np.argmax(p), p.max() > 0.9)`, { c: 'policy-gradient', say: '**REINFORCE**: the slope of log p(a) is 1 at the chosen move, minus p everywhere. Weight it by how much better than usual it was.', want: '2 True', hint: ['Start with -p, then add 1 at the move a.', 'Better than usual: r - base'], done: 'Good moves become likely, bad ones fade. **The seed of ChatGPT’s training.**' }),
  'reward/actor-and-critic': gap(`import numpy as np

def ppo_loss(new, old, adv, eps=0.2):
    ratio = «np.exp(new - old)»
    fence = «np.clip(ratio, 1 - eps, 1 + eps)»
    return -«np.minimum(ratio * adv, fence * adv)».mean()

old, good = np.log([0.5]), np.array([1.0])
for p in [0.5, 0.6, 0.9]:
    print(p, round(ppo_loss(np.log([p]), old, good), 2))
print(round(ppo_loss(np.log([0.9]), old, -good), 2))`, { c: 'ppo', say: '**PPO**: how much likelier is the move now? A ratio from log-probabilities. More than 20% change earns nothing extra.', want: '0.5 -1.0\n0.6 -1.2\n0.9 -1.2\n1.8', probe: 'print(abs(ppo_loss(np.zeros(2), np.zeros(2), np.array([1.0, 3.0])) + 2) < 1e-9)', hint: ['The difference of logs is the log of the ratio: np.exp(new - old)', 'Always the more careful of the two: np.minimum'], done: 'From 0.6 on, more change brings nothing. **Small, safe steps.**' }),
  'reward/the-fine-print-of-deep-rl': gap(`def gae(rewards, values, gamma=0.9, lam=0.8):
    adv, out = 0.0, []
    for t in reversed(range(len(rewards))):
        soon = gamma * values[t + 1]
        delta = «rewards[t] + soon - values[t]»
        adv = «delta + gamma * lam * adv»
        out.append(round(adv, 3))
    return out[::-1]

r, v = [0, 0, 10], [2, 4, 7, 0]
print(gae(r, v))
print(gae(r, v, lam=0))
print(gae(r, v, lam=1))`, { c: 'generalised-advantage-estimation', say: '**GAE**, backwards: today’s surprise plus γ · λ times the advantage of tomorrow. λ mixes short and long sight.', want: '[4.811, 4.46, 3.0]\n[1.6, 2.3, 3.0]\n[6.1, 5.0, 3.0]', hint: ['Surprise: the reward, plus what comes soon, minus what you expected.', 'adv = delta + gamma * lam * adv'], done: 'λ = 0 trusts the critic, λ = 1 only what really happened. **0.95 is popular.**' }),
  'reward/alphago-and-world-models': gap(`import math
import random

random.seed(0)
win = {"a": 0.4, "b": 0.6, "c": 0.55}   # secret
W, N = {m: 0 for m in win}, {m: 0 for m in win}

def uct(m, total):
    if N[m] == 0:
        return float("inf")
    curious = «math.sqrt(math.log(total) / N[m])»
    return «W[m] / N[m]» + 1.4 * curious

for total in range(1, 2001):
    m = max(win, key=«lambda m: uct(m, total)»)
    «N[m] += 1
    W[m] += random.random() < win[m]»
print(max(N, key=N.get), N["a"] < N["b"])`, { c: 'monte-carlo-tree-search', say: 'The heart of **MCTS**: pick by win rate plus curiosity, play to the end by dice, write down the result. 2,000 times.', want: 'b True', probe: 'print(sum(N.values()) == 2000)', hint: ['Win rate: W[m] / N[m]. Curiosity: root of log(total) / N[m].', 'After each game: N[m] += 1, and W[m] += won or not.'], done: 'The most visited move wins. **AlphaGo did this on every branch of the tree.**' }),
  'reward/even-cleverer-agents': gap(`import random

random.seed(0)
def train(dreams):
    Q, model, steps = {}, {}, 0
    q = lambda s, a: Q.get((s, a), 0.0)
    def learn(s, a, r, s2):
        goal = r + 0.9 * max(q(s2, -1), q(s2, 1))
        Q[s, a] = q(s, a) + 0.5 * (goal - q(s, a))
    for game in range(12):
        s = 0
        while s != 8:
            a = random.choice([-1, 1])
            gap = q(s, 1) - q(s, -1)
            if gap and random.random() < 0.9:
                a = 1 if gap > 0 else -1
            s2 = max(0, s + a)
            r = float(s2 == 8)
            learn(s, a, r, s2)
            model[s, a] = «(r, s2)»
            for _ in range(dreams):
                old = «random.choice(list(model))»
                «learn(*old, *model[old])»
            s, steps = s2, steps + 1
    return steps
print(train(10) < train(0))`, { c: 'dyna', say: '**Dyna** learns twice: from real steps, and from **dreamed** ones. Remember what each move led to, then replay 10 at random.', want: 'True', hint: ['Store what came out: (r, s2)', 'old is the pair (s, a): learn(*old, *model[old])'], done: 'Fewer real steps, because it **practises in its head**.' }),
  // ------------------------------------------------------------ running models for real
  'ship/keep-track-of-everything': gap(`import hashlib

def version(rows):
    text = "\\n".join(«sorted(rows)»)
    code = hashlib.sha256(«text.encode()»)
    return code.hexdigest()[:8]

monday = ["ada,36", "bob,41", "cy,29"]
shuffled = ["cy,29", "ada,36", "bob,41"]
tuesday = ["ada,36", "bob,42", "cy,29"]
print(version(monday) == version(shuffled))
print(version(monday) == version(tuesday))`, { c: 'data-versioning', say: 'Give a dataset a **fingerprint**. The order of the rows shouldn’t matter, but a single changed number must.', want: 'True\nFalse', probe: 'print(len(version(["x"])) == 8)', hint: ['Sort first, then any order gives the same text.', 'Hashes eat bytes: text.encode()'], done: 'One digit changed, another fingerprint. **Now you know which data trained which model.**' }),
  'ship/test-your-ml': gap(`rules = {"age": (0, 120), "price": (0, 10_000)}

def problems(row):
    bad = []
    for name, (low, high) in rules.items():
        v = «row.get(name)»
        if v is None:
            bad.append(name + " is missing")
        elif «not low <= v <= high»:
            bad.append(name + " is out of range")
    return bad

rows = [{"age": 31, "price": 20},
        {"age": 310, "price": 9},
        {"age": 50}, {"age": 0, "price": -1}]
for r in rows:
    print(«problems(r) or "ok"»)`, { c: 'data-validation', say: 'A bouncer for data! Nothing may be **missing** or outside its limits. An empty list of problems means ok.', want: "ok\n['age is out of range']\n['price is missing']\n['price is out of range']", probe: 'print(problems({}) == ["age is missing", "price is missing"])', hint: ['row.get(name) gives None if it isn’t there.', 'An empty list counts as False, so: problems(r) or "ok"'], done: 'Bad rows stop at the door. **Most ML disasters start with bad data.**' }),
  'ship/keys-and-conductors': gap(`needs = {"report": ["train"],
         "train": ["clean", "labels"],
         "clean": ["download"], "labels": ["download"],
         "download": []}

def order(needs):
    done = []
    while len(done) < len(needs):
        ready = [t for t in needs if t not in done
                 and «all(n in done for n in needs[t])»]
        if not ready:
            raise ValueError("a circle!")
        «done.extend(sorted(ready))»
    return done

print(order(needs))
try:
    order({"a": ["b"], "b": ["a"]})
except ValueError as e:
    print(e)`, { c: 'workflow-orchestration', say: 'Be the conductor: a job is **ready** when everything it needs is done. Run the ready ones, look again.', want: "['download', 'clean', 'labels', 'train', 'report']\na circle!", hint: ['all(n in done for n in needs[t])', 'Add all ready jobs to the end of done.'], done: 'Airflow in ten lines. **And it even notices circles.**' }),
  'ship/thousands-at-once': gap(`import heapq

def finish_time(jobs, servers):
    busy = [(0, s) for s in range(servers)]
    heapq.heapify(busy)
    last = 0
    for job in jobs:
        free_at, s = «heapq.heappop(busy)»
        end = «free_at + job»
        heapq.heappush(busy, «(end, s)»)
        last = max(last, end)
    return last

jobs = [5, 1, 1, 1, 5, 1, 1, 1]
for n in [1, 2, 4]:
    print(n, "servers:", finish_time(jobs, n), "s")`, { c: 'load-balancer', say: 'A **load balancer**: each job goes to the server that’s free first. The heap always hands you that one.', want: '1 servers: 16 s\n2 servers: 8 s\n4 servers: 6 s', probe: 'print(finish_time([3, 3, 3], 3) == 3)', hint: ['heappop takes out the smallest: the server that is free first.', 'It’s free again at free_at + job.'], done: 'Twice the servers, about half the time. Until **one long job** sets the limit.' }),
  'ship/letters-calls-and-limits': gap(`class Limiter:
    def __init__(self, rate, size):
        self.rate, self.size = rate, size
        self.coins, self.last = size, 0.0

    def allow(self, now):
        new = «(now - self.last) * self.rate»
        self.coins = «min(self.size, self.coins + new)»
        self.last = now
        if self.coins >= 1:
            «self.coins -= 1
            return True»
        return False

gate = Limiter(rate=1, size=3)
times = [0, 0, 0, 0, 1, 1, 9, 9, 9, 9]
print([gate.allow(t) for t in times])`, { c: 'rate-limiting', say: 'A purse of 3 coins that refills by **1 per second** but never overflows. Every request costs a coin. No coin, no answer.', want: '[True, True, True, False, True, False, True, True, True, False]', hint: ['New coins: seconds passed times the rate.', 'Never more than the size: min(self.size, …)'], done: 'Short bursts are fine, floods aren’t. **Every big API has this gate.**' }),
  'ship/faster-please': gap(`import numpy as np

rng = np.random.default_rng(0)
ms = rng.normal(50, 5, 10_000)
ms[:200] = 900               # 2% hit a sleepy server

print("mean", round(ms.mean()))
for p in [50, 95, 99]:
    print("p" + str(p), round(«np.percentile(ms, p)»))

def one_slow(parts, share=0.02):
    return «1 - (1 - share) ** parts»
print(round(one_slow(1), 2), round(one_slow(100), 2))`, { c: 'tail-latency', say: 'The average hides the pain. Print the **percentiles**. Then: a page asks 100 servers. How likely is at least one slow?', want: 'mean 67\np50 50\np95 59\np99 900\n0.02 0.87', hint: ['np.percentile(ms, p)', 'All fast: (1 - share) ** parts. At least one slow is the rest.'], done: '2% slow servers, but **87% of the pages are slow**. That’s why p99 matters.' }),
  'ship/release-without-fear': gap(`import hashlib

def group(user, share):
    h = hashlib.md5(user.encode()).hexdigest()
    number = «int(h, 16) % 100»
    return "new" if «number < share» else "old"

users = [f"user{i}" for i in range(2000)]
five = {u for u in users if group(u, 5) == "new"}
twenty = {u for u in users if group(u, 20) == "new"}
print(group("ada", 5) == group("ada", 5))
print(60 < len(five) < 140, 340 < len(twenty) < 460)
print(«five <= twenty»)`, { c: 'canary-release', say: 'Show the new model to 5% of users, then 20%. Each user must **always land in the same group**, so don’t roll dice: hash!', want: 'True\nTrue True\nTrue', hint: ['int(h, 16) reads the hash as a number, % 100 gives 0 to 99.', 'Is one set inside the other? five <= twenty'], done: 'Whoever saw the new one **keeps seeing it**. Calm users, clean numbers.' }),
  'ship/the-world-moves-on': gap(`import numpy as np

def psi(old, new, bins=10):
    edges = np.quantile(old, np.linspace(0, 1, bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    a = np.histogram(old, edges)[0] / len(old)
    b = np.histogram(new, edges)[0] / len(new)
    a, b = np.clip(a, 1e-4, 1), np.clip(b, 1e-4, 1)
    return «((b - a) * np.log(b / a)).sum()»

rng = np.random.default_rng(0)
train = rng.normal(0, 1, 5000)
for name, x in [("same", rng.normal(0, 1, 5000)),
                ("moved", rng.normal(0.8, 1, 5000))]:
    s = psi(train, x)
    print(name, «"drift!" if s > 0.2 else "calm"»)`, { c: 'population-stability-index', say: 'Has the world changed? **PSI**: over all bins, (new − old) · log(new ÷ old), summed. Above 0.2: ring the bell.', want: 'same calm\nmoved drift!', probe: 'print(abs(psi(train, train)) < 1e-9)', hint: ['a and b are the shares per bin, old and new.', '((b - a) * np.log(b / a)).sum()'], done: 'You’ll know **before** your users do. No labels needed!' }),
  'ship/watch-it-closely': gap(`def alarms(values, limit, patience=3):
    out, streak = [], 0
    for i, v in enumerate(values):
        streak = «streak + 1 if v < limit else 0»
        if «streak == patience»:
            out.append(i)
    return out

acc = [.92, .91, .79, .93, .78, .77, .76, .75, .91, .7]
print(len([v for v in acc if v < 0.8]), "bad days")
print(alarms(acc, 0.8))`, { c: 'alert-fatigue', say: 'An alarm for every bad day, and soon nobody listens. Ring only after **three bad ones in a row**, and only once.', want: '6 bad days\n[6]', probe: 'print(alarms([0] * 6, 1) == [2] and alarms([0, 0, 1, 0, 0], 1) == [])', hint: ['A bad day makes the streak longer, a good one sets it to 0.', 'Exactly equal to patience means: only one alarm per streak.'], done: 'Six bad days, **one alarm that matters**.' }),
  'ship/feature-stores': gap(`# (customer, day, orders so far)
history = [("ada", 1, 0), ("ada", 5, 3), ("ada", 9, 8),
           ("bo", 2, 1)]

def feature(who, day):
    known = [(d, v) for w, d, v in history
             if w == who and «d <= day»]
    return «max(known)[1] if known else None»

examples = [("ada", 6), ("ada", 9), ("bo", 1)]
for who, day in examples:
    print(who, day, feature(who, day))`, { c: 'point-in-time-correctness', say: 'Build training data without cheating: on day 6, what did we know **back then**? The latest value that isn’t from the future.', want: 'ada 6 3\nada 9 8\nbo 1 None', probe: 'print(feature("bo", 99) == 1 and feature("cy", 5) is None)', hint: ['Only days up to that day: d <= day', 'max(known) is the latest pair, [1] its value.'], done: '3, not 8! **Peeking into the future is the most common silent bug in ML.**' }),
  'ship/llms-in-production': gap(`cases = [("refund?", ["14 days", "receipt"]),
         ("open on sunday?", ["closed"]),
         ("ship to norway?", ["yes"])]

v1 = {"refund?": "Within 14 days, with receipt.",
      "open on sunday?": "We are closed.",
      "ship to norway?": "No idea."}
v2 = {**v1, "ship to norway?": "Yes!", "refund?": "Sure!"}

def passed(bot):
    return {q for q, words in cases
            if «all(w in bot[q].lower() for w in words)»}

old, new = passed(v1), passed(v2)
print(len(old), len(new))
print("broken:", «old - new»)
print("release" if «not old - new» else "stop")`, { c: 'regression-set', say: 'New prompt, same questions. The score is equal, but did something **break** that worked before? Then don’t release.', want: "2 2\nbroken: {'refund?'}\nstop", hint: ['Every word must appear in the answer: all(…)', 'Sets can subtract: old - new'], done: '2 of 3 both times, and yet it’s worse. **Only a fixed set of cases shows that.**' }),
  'ship/remember-and-fall-back': gap(`calls = []

def big(q):
    calls.append("big")
    raise TimeoutError

def small(q):
    calls.append("small")
    return "short answer"

cache = {}
def ask(q, tries=2):
    key = «q.lower().strip(" ?!")»
    if key in cache:
        return cache[key]
    for model in «[big] * tries + [small]»:
        try:
            cache[key] = «model(q)»
            return cache[key]
        except TimeoutError:
            pass
    return "Sorry, try again later."

print(ask("What is ML?"), calls)
print(ask("what is ml"), len(calls))`, { c: 'fallback', say: 'The big model is down! Try it twice, then fall back to the small one. And **remember** answers, whatever the capitals.', want: "short answer ['big', 'big', 'small']\nshort answer 3", hint: ['The key: small letters, without ? and ! and spaces at the ends.', 'A list of models to try in order: [big] * tries + [small]'], done: 'The user never noticed. And the second question was **free**.' }),
  'ship/promises-to-your-users': gap(`def budget(goal, days=30):
    minutes = days * 24 * 60
    return «(1 - goal) * minutes»

for goal in [0.99, 0.999, 0.9999]:
    print(goal, round(budget(goal), 1), "min per month")

outages = [12, 9, 15]
left = «budget(0.999) - sum(outages)»
print(round(left, 1))
print("ship it" if «left > 10» else "careful!")`, { c: 'error-budget', say: 'You promise 99.9%. How many minutes may you be **down** per month? Subtract the outages. Release only with more than 10 left.', want: '0.99 432.0 min per month\n0.999 43.2 min per month\n0.9999 4.3 min per month\n7.2\ncareful!', hint: ['The allowed share is 1 - goal, times all minutes.', 'What’s left: budget minus the sum of the outages.'], done: 'Not “never fail”, but **how much failing is fine**. That ends many quarrels.' }),
  'ship/inside-a-gpu': gap(`def gb(numbers, bits):
    return numbers * bits / 8 / 1e9

def cache(layers, heads, size, tokens, bits=16):
    return gb(«2 * layers * heads * size * tokens», bits)

weights = 7e9
for bits in [32, 16, 4]:
    print(bits, "bits:", «gb(weights, bits)», "GB")
one = cache(32, 32, 128, 4096)
print("cache per user:", round(one, 1), "GB")
free = 24 - gb(weights, 16)
print("users on a 24 GB card:", «int(free // one)»)`, { c: 'gpu-memory', say: 'Does it fit? A KV cache holds a key **and** a value: 2 × layers × heads × size × tokens. How many users share the card?', want: '32 bits: 28.0 GB\n16 bits: 14.0 GB\n4 bits: 3.5 GB\ncache per user: 2.1 GB\nusers on a 24 GB card: 4', hint: ['Key and value: that’s the 2.', 'How often does one user fit into the free memory? //'], done: 'The weights fit, but **the users don’t**. Now you can plan hardware.' }),
  'ship/share-the-work': gap(`import numpy as np

n = 4
g = np.arange(16.0).reshape(n, n)   # row = one GPU
truth = g.sum(axis=0)

for step in range(n - 1):
    old = g.copy()
    for i in range(n):
        part = (i - step) % n
        g[«(i + 1) % n», part] += «old[i, part]»
for step in range(n - 1):
    old = g.copy()
    for i in range(n):
        part = (i + 1 - step) % n
        g[(i + 1) % n, part] = «old[i, part]»
print(g[0], np.allclose(g, truth))`, { c: 'all-reduce', say: '**Ring all-reduce**: four GPUs in a circle want the total. Each hands one part to its **neighbour**, who adds it. Then pass on the results.', want: '[24. 28. 32. 36.] True', hint: ['The neighbour of i is (i + 1) % n.', 'What travels is the part of the sender: old[i, part]'], done: 'Each GPU sent the same small amount, **no matter how many GPUs join**.' }),
  'ship/cut-the-giant': gap(`import numpy as np

rng = np.random.default_rng(0)
x = rng.normal(size=(2, 6))
A, B = rng.normal(size=(6, 8)), rng.normal(size=(8, 3))
whole = np.maximum(0, x @ A) @ B

# GPU 0 gets the first half of the hidden layer
total = 0
for gpu in range(2):
    part = slice(gpu * 4, gpu * 4 + 4)
    h = np.maximum(0, x @ «A[:, part]»)
    total = total + «h @ B[part]»
print(np.allclose(whole, total))
print(A[:, :4].size + B[:4].size, "of", A.size + B.size)`, { c: 'tensor-parallelism', say: 'A layer too big for one GPU: cut A by **columns** and B by **rows**. Each GPU works alone, then add both results.', want: 'True\n36 of 72', same: ['total'], hint: ['Columns: A[:, part]. Rows: B[part].', 'Hidden numbers times the matching rows of B.'], done: 'Not one digit differs, and each GPU holds **half**. Giant models live this way.' }),
  'ship/memory-tricks': gap(`import numpy as np

rng = np.random.default_rng(0)
X, y = rng.normal(size=(32, 3)), rng.normal(size=32)
w = np.zeros(3)

def grad(X, y):
    return 2 * X.T @ (X @ w - y) / len(y)

full = grad(X, y)

total, parts = np.zeros(3), 4
for i in range(parts):
    a = slice(i * 8, i * 8 + 8)
    total += «grad(X[a], y[a]) / parts»
w = w - 0.1 * «total»
print(np.allclose(full, total), w.round(3))`, { c: 'gradient-accumulation', say: '32 examples don’t fit into memory, 8 do. **Collect** the slopes of four small batches, each divided by 4, then take one step.', want: 'True [-0.02  -0.006  0.035]', same: ['total', 'w'], hint: ['Each small mean counts one quarter.', 'Only one step at the end, with the total.'], done: 'Exactly the slope of the big batch. **Time instead of memory.**' }),
  'ship/split-it-even-further': gap(`import numpy as np

def top(g, k):
    out = np.zeros_like(g)
    big = «np.argsort(-np.abs(g))[:k]»
    out[big] = g[big]
    return out

g = np.array([0.9, -0.1, 0.4, 0.3, -0.05])
rest, sent = np.zeros(5), np.zeros(5)
for step in range(20):
    want = «g + rest»
    msg = top(want, 1)
    rest = «want - msg»
    sent += msg
print((sent / 20).round(1))`, { c: 'gradient-compression', say: 'Send only the **biggest** number of each slope vector. What you don’t send, remember, and add it next time.', want: '[ 0.9 -0.1  0.4  0.2 -0. ]', probe: 'print(top(np.array([1.0, -5.0, 2.0]), 2).tolist() == [0.0, -5.0, 2.0])', hint: ['Biggest without sign: argsort of -np.abs(g)', 'The rest is what you wanted to send minus what you sent.'], done: 'One fifth of the traffic, and over time **nothing gets lost**.' }),
  'ship/design-a-whole-system': gap(`users = 2_000_000
asks_per_day = 5
per_day = users * asks_per_day
average = per_day / 86_400
peak = «average * 3»

ms, batch = 40, 8            # one GPU, 8 at a time
per_gpu = «1000 / ms * batch»
gpus = -(-peak // (per_gpu * 0.7))
cost = «gpus * 2 * 24 * 30»
print(round(average), "per second, peak", round(peak))
print(int(gpus), "GPUs")
each = cost / (per_day * 30)
print(f"{each * 1000:.3f} dollars per 1,000")`, { c: 'back-of-envelope-estimate', say: 'The classic interview question! The peak is **3 × average**. A GPU does 8 requests in 40 ms and costs 2 dollars an hour.', want: '116 per second, peak 347\n3 GPUs\n0.014 dollars per 1,000', same: ['peak', 'per_gpu', 'cost'], hint: ['How many times 40 ms fit into 1000 ms? Each time 8 requests.', 'GPUs × 2 dollars × 24 hours × 30 days.'], done: 'Three GPUs for two million people! **Rough sums beat gut feelings.**' }),
};
