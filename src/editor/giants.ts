/** Programs for the worlds of language models and generated pictures: every big idea in a few lines. */
import type { Exam } from './grade';
import { gap } from './maths';

export const GIANTS: Record<string, Exam> = {
  // ------------------------------------------------------------ large language models
  'llm/pretraining': gap(`def clean(text):
    return " ".join(«text.lower().split()»)

pages = ["Cats sleep a lot.", "WIN MONEY NOW",
         "cats   sleep a lot.", "Tea is hot.",
         "Cats sleep a LOT."]
seen, corpus = set(), []
for page in pages:
    key = clean(page)
    if «key in seen or "money" in key»:
        continue
    «seen.add(key)»
    corpus.append(page)
print(corpus)`, { c: 'deduplication', say: 'Clean the web! Skip spam and copies, even with **other spaces or capitals**. Remember every key you’ve seen.', want: "['Cats sleep a lot.', 'Tea is hot.']", hint: ['text.lower().split() makes small words without spare spaces.', 'Skip if key in seen or "money" in key, otherwise seen.add(key).'], done: 'Two pages left of five. **Real web data shrinks just like that.**' }),
  'llm/scaling-laws': gap(`import numpy as np

size = np.array([1e6, 1e7, 1e8, 1e9])
loss = np.array([4.00, 3.27, 2.66, 2.18])

x, y = «np.log10(size)», «np.log10(loss)»
slope, start = np.polyfit(x, y, 1)

def predict(n):
    return 10 ** («start + slope * np.log10(n)»)

print(round(slope, 3))
print(round(predict(1e11), 2))`, { c: 'scaling-law', say: 'Four cheap runs, one very expensive plan. Fit a **straight line through the logs** and predict the loss for 100 billion.', want: '-0.088\n1.45', probe: 'print(abs(predict(1e8) - 2.67) < 0.03)', hint: ['Both axes are logarithmic: np.log10 of size and loss.', '10 ** undoes the logarithm: start + slope * np.log10(n)'], done: 'You know the result **before paying a cent** for the big run.' }),
  'llm/inside-a-modern-llm': gap(`import numpy as np

def turn(v, pos, speed=0.5):
    a = «pos * speed»
    R = np.array([[np.cos(a), -np.sin(a)],
                  [np.sin(a), np.cos(a)]])
    return «R @ v»

q, k = np.array([1.0, 0.0]), np.array([1.0, 0.5])
for i, j in [(2, 5), (40, 43), (2, 9)]:
    print(i, j, round(«turn(q, i) @ turn(k, j)», 3))`, { c: 'rope', say: '**RoPE**: turn query and key by their position. Then take the dot product, and watch what happens at equal distance.', want: '2 5 -0.428\n40 43 -0.428\n2 9 -0.761', probe: 'print(np.allclose(turn(q, 0), q))', hint: ['The later the word, the bigger the angle: pos * speed', 'Turn both, then multiply: turn(q, i) @ turn(k, j)'], done: '2 and 5, 40 and 43: **same score**. Only the distance counts.' }),
  'llm/the-memory-trick': gap(`import numpy as np

rng = np.random.default_rng(1)
Wq, Wk, Wv = rng.normal(size=(3, 4, 4))
keys, values = [], []

def step(x):
    «keys.append(x @ Wk)
    values.append(x @ Wv)»
    K, V = np.array(keys), np.array(values)
    s = K @ («x @ Wq») / 2
    w = np.exp(s - s.max())
    return w / w.sum() @ V

words = rng.normal(size=(5, 4))
for x in words:
    out = step(x)
print(len(keys), out.round(2))`, { c: 'kv-cache', say: 'Build a **KV cache**: for each new word, work out its key and value once and keep them. Only the newest word asks (x @ Wq).', want: '5 [-0.67  0.96  0.3   0.28]', hint: ['keys.append(x @ Wk) and values.append(x @ Wv)', 'The question of the new word: x @ Wq'], done: 'No old word was ever computed twice. **Every chatbot does this.**' }),
  'llm/instruction-tuning': gap(`chat = [("system", "Be brief."),
        ("user", "2 + 2?"),
        ("assistant", "4")]

text, learn = "", ""
for who, words in chat:
    head = f"<|{who}|>"
    text += «head + words + "<|end|>"»
    mark = "1" if «who == "assistant"» else "0"
    learn += «"0" * len(head) + mark * (len(words) + 7)»
print(text)
print(learn.count("1"), len(text) == len(learn))`, { c: 'chat-template', say: 'A chat is one long text with **markers**. And only the assistant’s words count for learning: 1 there, 0 elsewhere.', want: '<|system|>Be brief.<|end|><|user|>2 + 2?<|end|><|assistant|>4<|end|>\n8 True', hint: ['Marker, words, then "<|end|>".', 'The head is never learned: "0" * len(head). "<|end|>" has 7 characters.'], done: 'One wrong marker and the best model talks nonsense. **Now you know why.**' }),
  'llm/learning-from-feedback': gap(`import numpy as np

# length, politeness, correct?  each row: better - worse
D = np.array([[-1, 0, 1], [0, 1, 0],
              [2, 0, 1], [-2, 1, 1]])
w = np.zeros(3)
for _ in range(500):
    p = «1 / (1 + np.exp(-(D @ w)))»
    grad = «((p - 1)[:, None] * D).mean(axis=0)»
    w = w - 0.5 * grad

def reward(answer):
    return np.array(answer) @ w

print(reward([1, 1, 1]) > reward([9, 0, 0]))`, { c: 'reward-model', say: 'Train a critic from pairs. p is the chance that the **better** answer wins: a sigmoid of the reward gap D @ w. Aim: p = 1.', want: 'True', test: ({ vars: v }) => (Array.isArray(v.p) && (v.p as number[]).every(q => q > .9) ? null : 'After training, every better answer should win with more than 90%.'), hint: ['Sigmoid: 1 / (1 + np.exp(-(D @ w)))', 'Error (p - 1) times the inputs D, then the mean over the pairs.'], done: 'It learned that being **correct and polite** beats rambling.' }),
  'llm/dpo-and-constitutions': gap(`import math

def dpo(good, bad, good_old, bad_old, beta=0.5):
    gain_good = «good - good_old»
    gain_bad = «bad - bad_old»
    x = beta * (gain_good - gain_bad)
    return «-math.log(1 / (1 + math.exp(-x)))»

print(round(dpo(-5, -5, -5, -5), 3))
print(round(dpo(-3, -8, -5, -5), 3))
print(round(dpo(-8, -3, -5, -5), 3))`, { c: 'dpo', say: 'The **DPO loss** from log-probabilities: how much did the good answer gain over the old model, and how much the bad one?', want: '0.693\n0.079\n2.579', hint: ['Gain: new log-probability minus the old one.', '-log of a sigmoid: -math.log(1 / (1 + math.exp(-x)))'], done: 'Good up, bad down: the loss falls. **No reward model needed.**' }),
  'llm/reward-every-step': gap(`import random

random.seed(4)
def model():
    return random.choice([11, 12, 12, 13, 14, 15])

def judge(answer):
    return -abs(answer - 12)

def best_of(n):
    tries = «[model() for _ in range(n)]»
    return «max(tries, key=judge)»

def hits(n):
    good = [best_of(n) == 12 for _ in range(1000)]
    return sum(good) / 1000

print(hits(1) < 0.4, hits(8) > 0.9)`, { c: 'best-of-n', say: 'A model that’s right one time in three. Let it **try n times** and keep the answer the judge likes best.', want: 'True True', hint: ['A list of n answers: [model() for _ in range(n)]', 'max(tries, key=judge)'], done: 'From 33% to over 90%, **without any training**. It only costs 8 times as much.' }),
  'llm/fine-tune-on-a-budget': gap(`import numpy as np

rng = np.random.default_rng(0)
d, r = 1000, 8
W = rng.normal(size=(d, d))
A = rng.normal(size=(r, d))
B = np.zeros((d, r))

def layer(x, scale=2.0):
    return x @ W.T + «scale * (x @ A.T @ B.T)»

x = rng.normal(size=(1, d))
print(np.allclose(layer(x), x @ W.T))
small, big = «A.size + B.size», W.size
print(small, big, f"{small / big:.1%}")`, { c: 'lora', say: '**LoRA**: W stays frozen. Next to it runs a thin path, x → A → B. How many numbers are trained?', want: 'True\n16000 1000000 1.6%', probe: 'B[:] = 1.0\nprint(np.allclose(layer(x) - x @ W.T, 2 * (x @ A.T).sum()))', hint: ['Through the thin path: x @ A.T @ B.T, times scale.', 'Only A and B are trained: A.size + B.size'], done: '1.6% of the weights. And with B = 0 it **starts exactly like the old model**.' }),
  'llm/smaller-and-faster': gap(`import numpy as np

w = np.array([0.82, -1.27, 0.03, 0.5, -0.64])

scale = «np.abs(w).max() / 127»
small = «np.round(w / scale)».astype(np.int8)
back = «small * scale»

print(small)
print(back.round(2))
print(w.nbytes, "->", small.nbytes, "bytes")
print(np.abs(w - back).max() <= scale / 2)`, { c: 'quantisation', say: 'Squeeze weights into **8 bits**: the biggest one becomes ±127. Divide by the scale, round, and later multiply back.', want: '[  82 -127    3   50  -64]\n[ 0.82 -1.27  0.03  0.5  -0.64]\n40 -> 5 bytes\nTrue', same: ['small', 'back'], hint: ['The scale: np.abs(w).max() / 127', 'There: np.round(w / scale). Back: small * scale'], done: 'Eight times smaller, and the error is **never more than half a step**.' }),
  'llm/models-that-think': gap(`import random
from collections import Counter

random.seed(0)
def think():
    if random.random() < 0.55:
        return 42
    return random.choice([40, 41, 43, 44])

def vote(n):
    answers = [think() for _ in range(n)]
    return «Counter(answers).most_common(1)[0][0]»

def score(n, rounds=500):
    right = «[vote(n) == 42 for _ in range(rounds)]»
    return sum(right) / rounds

for n, goal in [(1, 0.5), (5, 0.7), (25, 0.97)]:
    print(n, score(n) > goal)`, { c: 'self-consistency', say: 'Right 55% of the time, wrong in many different ways. Let it think n times and take the **majority**. Then measure.', want: '1 True\n5 True\n25 True', hint: ['Counter counts, most_common(1) gives [(answer, count)].', 'A list of True and False: [vote(n) == 42 for _ in range(rounds)]'], done: '25 thoughts, over 97% right. **Mistakes disagree, the truth repeats.**' }),
  'llm/averages-and-shortcuts': gap(`import numpy as np

def advantages(rewards):
    r = np.array(rewards, dtype=float)
    return «(r - r.mean()) / (r.std() + 1e-8)»

group = [1, 0, 0, 1, 0, 0, 0, 0]
a = advantages(group)
print(a.round(2))
print(«advantages([1, 1, 1, 1])».round(2))`, { c: 'grpo', say: 'The idea of **GRPO**: 8 answers to one question. How much better is each than its group? Mean 0, spread 1.', want: '[ 1.73 -0.58 -0.58  1.73 -0.58 -0.58 -0.58 -0.58]\n[0. 0. 0. 0.]', probe: 'print(abs(a.mean()) < 1e-6 and abs(a.std() - 1) < 1e-6)', hint: ['Subtract the mean, divide by the standard deviation.', '1e-8 avoids dividing by zero when all are equal.'], done: 'All right or all wrong teaches **nothing**. Medium-hard questions teach the most!' }),
  'llm/fence-the-words': gap(`import numpy as np

def min_p(probs, share):
    limit = «share * probs.max()»
    keep = np.where(«probs >= limit», probs, 0)
    return keep / keep.sum()

sure = np.array([0.90, 0.06, 0.03, 0.01])
open_ = np.array([0.30, 0.28, 0.22, 0.20])
print(min_p(sure, 0.1).round(2))
print(min_p(open_, 0.1).round(2))`, { c: 'min-p-sampling', say: '**Min-p**: a word may stay if it’s at least 10% as likely as the best one. The fence moves with the model’s confidence.', want: '[1. 0. 0. 0.]\n[0.3  0.28 0.22 0.2 ]', hint: ['The limit hangs on the best word: share * probs.max()', 'Keep probs where probs >= limit, otherwise 0.'], done: 'Sure? Hardly any choice. Unsure? **All doors open.**' }),
  'llm/look-it-up-first': gap(`def chunks(words, size, overlap):
    step = «size - overlap»
    return [words[i:i + size]
            for i in range(0, len(words) - overlap, step)]

text = ("the shop opens at nine . pets are welcome . "
        "you can return shoes for thirty days .").split()
parts = chunks(text, 8, 2)

def find(question):
    q = set(question.lower().split())
    return max(parts, key=«lambda p: len(q & set(p))»)

question = "Can I return shoes"
best = " ".join(find(question))
print(len(parts), "pieces")
print(f"Read this: {best}. Answer: {question}?")`, { c: 'chunking', say: 'The first half of RAG: cut the text into pieces that **overlap**, then find the piece sharing most words with the question.', want: '3 pieces\nRead this: pets are welcome . you can return shoes. Answer: Can I return shoes?', hint: ['Each piece starts size - overlap words after the last.', 'Shared words: len(q & set(p))'], done: 'This piece goes into the prompt. **Now the model can look it up instead of guessing.**' }),
  'llm/finding-neighbours-fast': gap(`by_words = ["b", "a", "d", "c"]
by_meaning = ["c", "b", "e", "a"]

def fuse(lists, k=60):
    score = {}
    for ranking in lists:
        for place, doc in enumerate(ranking, start=1):
            old = «score.get(doc, 0)»
            score[doc] = «old + 1 / (k + place)»
    return sorted(score, key=«score.get», reverse=True)

print(fuse([by_words, by_meaning]))`, { c: 'hybrid-search', say: 'Two searches, two rankings. Join them: every list gives a document **1 ÷ (60 + place)** points.', want: "['b', 'c', 'a', 'd', 'e']", probe: 'print(fuse([["x", "y"], ["y"]]) == ["y", "x"])', hint: ['The old points, or 0: score.get(doc, 0). Then add 1 / (k + place).', 'Sort the documents by their points: key=score.get'], done: 'Good in **both** lists wins. This trick is called reciprocal rank fusion.' }),
  'llm/shrink-the-search': gap(`import numpy as np

rng = np.random.default_rng(3)
X = rng.normal(size=(2000, 16))
q = X[7] + 0.1 * rng.normal(size=16)
planes = rng.normal(size=(16, 6))

def bucket(v):
    return tuple(«v @ planes > 0»)

table = {}
for i, x in enumerate(X):
    «table.setdefault(bucket(x), []).append(i)»

near = table.get(bucket(q), [])
best = min(near, key=lambda i: np.linalg.norm(X[i] - q))
print(best, len(near) < 150)`, { c: 'locality-sensitive-hashing', say: 'Random planes cut space into rooms. Which **side** of each plane is v on? Then search only the room of your question.', want: '1190 True', same: ['best'], hint: ['The side of all six planes at once: v @ planes > 0', 'table.setdefault(bucket(x), []).append(i)'], done: 'Found number 7 and looked at **a fraction** of the 2,000 vectors.' }),
  'llm/agents': gap(`import json

def weather(city):
    return {"Oslo": -3, "Rome": 18}[city]
def add(a, b):
    return a + b
tools = {"weather": weather, "add": add}

def fake_model(log):
    if len(log) == 1:
        return '{"tool": "weather", "args": ["Rome"]}'
    if len(log) == 2:
        return '{"tool": "add", "args": [18, 5]}'
    return '{"answer": "' + str(log[-1]) + '"}'

log = ["Rome in degrees, plus 5?"]
while True:
    move = «json.loads(fake_model(log))»
    if "answer" in move:
        break
    result = «tools[move["tool"]](*move["args"])»
    «log.append(result)»
print(log, move["answer"])`, { c: 'tool-use', say: 'The whole secret of an **agent**: the model writes JSON, your code runs the tool, and the result goes back into the log.', want: "['Rome in degrees, plus 5?', 18, 23] 23", hint: ['json.loads turns the text into a dictionary.', 'Pick the function by name, unpack the arguments with *.'], done: 'Model, tool, result, repeat. **Every agent is this loop.**' }),
  'llm/plug-it-in': gap(`import json

def check(text):
    try:
        d = json.loads(text)
    except «ValueError»:
        return None, "That is not JSON."
    if «not isinstance(d.get("age"), int)»:
        return None, "age must be a number."
    return d, None

replies = ['Sure! {"name": "Bo"}',
           '{"name": "Bo", "age": "7"}',
           '{"name": "Bo", "age": 7}']
prompt = "Give me JSON."
for reply in replies:
    data, problem = check(reply)
    print(problem or data)
    if data:
        break
    «prompt += " " + problem»
print(prompt)`, { c: 'structured-output', say: 'Never trust a model’s output! Check it. If something’s wrong, **tell the model what** and let it try again.', want: "That is not JSON.\nage must be a number.\n{'name': 'Bo', 'age': 7}\nGive me JSON. That is not JSON. age must be a number.", hint: ['Broken JSON raises a ValueError.', 'isinstance(d.get("age"), int) is True only for whole numbers.'], done: 'Check, complain, retry. **That’s how AI becomes reliable software.**' }),
  'llm/how-good-is-it-really': gap(`def expected(a, b):
    return «1 / (1 + 10 ** ((b - a) / 400))»

def play(a, b, a_wins, k=32):
    change = k * («a_wins - expected(a, b)»)
    return a + change, «b - change»

print(round(expected(1700, 1500), 2))
print(play(1500, 1500, 1))
a, b = play(1700, 1500, 0)
print(round(a), round(b))`, { c: 'elo-rating', say: 'Rank chatbots like chess players: the expected result from the gap of points, then learn from the **surprise**.', want: '0.76\n(1516.0, 1484.0)\n1676 1524', hint: ['1 / (1 + 10 ** ((b - a) / 400))', 'What one gains, the other loses: b - change'], done: 'Losing to a weaker one costs much more. **Chatbot leaderboards work like this.**' }),
  'llm/serving-millions': gap(`big = "the cat sat on the warm mat".split()

def small_model(so_far, n):
    guess = "the cat sat on a warm mat".split()
    return guess[len(so_far):len(so_far) + n]

out, calls = [], 0
while len(out) < len(big):
    draft = small_model(out, 4)
    calls += 1
    for word in draft:
        if «word != big[len(out)]»:
            break
        «out.append(word)»
    if len(out) < len(big):
        out.append(«big[len(out)]»)
print(" ".join(out))
print(calls, "calls for", len(out), "words")`, { c: 'speculative-decoding', say: 'A small model drafts 4 words, the big one checks them **in one call**. Keep them up to the first mistake, then fix that word.', want: 'the cat sat on the warm mat\n2 calls for 7 words', hint: ['big[len(out)] is the word the big model wants next.', 'Stop at the first difference, append the good ones.'], done: 'Same text, far fewer calls. **Faster, and not a bit worse.**' }),
  // ------------------------------------------------------------ generated pictures
  'dream/squeeze-and-redraw': gap(`import numpy as np

rng = np.random.default_rng(0)
hidden = rng.normal(size=(200, 2))
X = hidden @ rng.normal(size=(2, 8))

U, s, Vt = np.linalg.svd(X, full_matrices=False)
def encode(x, k):
    return «x @ Vt[:k].T»
def decode(z, k):
    return «z @ Vt[:k]»

for k in [1, 2, 3]:
    back = decode(encode(X, k), k)
    err = «((X - back) ** 2).mean()»
    print(k, encode(X, k).shape, err < 1e-9)`, { c: 'reconstruction-loss', say: 'Squeeze 8 numbers into k, blow them up again and measure the **reconstruction loss**. How small may the middle be?', want: '1 (200, 1) False\n2 (200, 2) True\n3 (200, 3) True', hint: ['Down: x @ Vt[:k].T. Up again: z @ Vt[:k]', 'The mean of the squared differences.'], done: 'Two numbers are enough. **The code found the hidden truth of the data.**' }),
  'dream/a-smooth-dream-world': gap(`import numpy as np

rng = np.random.default_rng(0)
def sample(mean, log_var, n):
    noise = rng.normal(size=n)
    return «mean + np.exp(log_var / 2) * noise»

def kl(mean, log_var):
    var = np.exp(log_var)
    return -0.5 * («1 + log_var - mean ** 2 - var»)

z = sample(3.0, np.log(4.0), 100000)
print(round(z.mean(), 1), round(z.std(), 1))
print(kl(0.0, 0.0), round(kl(3.0, np.log(4.0)), 2))`, { c: 'reparameterisation-trick', say: 'The trick of the VAE: sample = mean + **spread × noise**. The spread is exp(log_var ÷ 2). Then the KL penalty.', want: '3.0 2.0\n-0.0 5.31', hint: ['Dice first, then stretch and shift: mean + np.exp(log_var / 2) * noise', 'KL: 1 + log_var - mean ** 2 - var'], done: 'The dice are outside now, so **slopes can flow through the sampling**.' }),
  'dream/two-networks-at-war': gap(`import numpy as np

def judge_loss(real, fake):
    return -(np.log(real) + «np.log(1 - fake)»).mean()

def artist_loss(fake):
    return «-np.log(fake)».mean()

half = np.array([0.5, 0.5])
sharp = np.array([0.9, 0.95]), np.array([0.05, 0.1])
for real, fake in [sharp, (half, half)]:
    print(round(judge_loss(real, fake), 2),
          round(artist_loss(fake), 2))`, { c: 'discriminator', say: 'real and fake: how sure the judge is that a picture is **genuine**. The judge wants real = 1, fake = 0. The artist: fake = 1!', want: '0.16 2.65\n1.39 0.69', hint: ['The judge is happy when 1 - fake is close to 1.', 'The artist wants fake near 1: -np.log(fake)'], done: 'When one laughs, the other cries. **At 1.39 the judge can only guess.**' }),
  'dream/one-piece-at-a-time': gap(`import numpy as np

a, b = 2.0, 1.0       # x = a * z + b

def log_normal(z):
    return -0.5 * z ** 2 - 0.5 * np.log(2 * np.pi)

def log_p(x):
    z = «(x - b) / a»
    return log_normal(z) - «np.log(abs(a))»

xs = np.linspace(-20, 20, 4001)
area = np.exp(log_p(xs)).sum() * 0.01
print(round(area, 3), round(np.exp(log_p(1.0)), 3))`, { c: 'exact-likelihood', say: 'A tiny **normalising flow**: go back from x to z. Stretching space by a makes it thinner, so subtract log |a|.', want: '1.0 0.199', probe: 'print(abs(log_p(3.0) - (log_normal(1.0) - np.log(2))) < 1e-9)', hint: ['Undo x = a * z + b: (x - b) / a', 'np.log(abs(a))'], done: 'The area is exactly **1**: a real probability, not just a score.' }),
  'dream/a-book-of-tiny-tiles': gap(`import numpy as np

book = np.array([[0.0, 0.0], [1.0, 1.0],
                 [0.0, 1.0], [1.0, 0.0]])
patches = np.array([[0.1, 0.9], [0.9, 0.8],
                    [0.2, 0.1], [0.7, 0.2]])

far = np.array([[«((p - t) ** 2).sum()» for t in book]
                for p in patches])
codes = «far.argmin(axis=1)»
rebuilt = «book[codes]»
print(codes)
print(np.abs(patches - rebuilt).max().round(1))`, { c: 'vector-quantisation', say: 'Replace every patch by its **nearest tile** in the book. Then the whole picture is just a short row of numbers.', want: '[2 1 0 3]\n0.3', same: ['codes', 'rebuilt'], hint: ['Squared distance: ((p - t) ** 2).sum()', 'Nearest tile per row: far.argmin(axis=1), then look it up in the book.'], done: 'A picture as **tokens**. Now a language model can write pictures!' }),
  'dream/follow-the-arrows': gap(`import numpy as np

rng = np.random.default_rng(0)
hills = np.array([-3.0, 3.0])

def score(x):
    p = np.exp(-(x[:, None] - hills) ** 2 / 2)
    w = p / p.sum(axis=1, keepdims=True)
    return «(w * (hills - x[:, None])).sum(axis=1)»

x = rng.uniform(-8, 8, 2000)
step = 0.1
for _ in range(300):
    noise = rng.normal(size=x.size)
    x = x + «step * score(x) + np.sqrt(2 * step) * noise»
print(round(np.abs(x).mean()))
print((np.abs(x) < 1).mean() < 0.1)`, { c: 'score-matching', say: 'Start anywhere, **follow the arrows** uphill with a little noise. The arrow points to the hills, weighted by w.', want: '3\nTrue', hint: ['Arrow to each hill: hills - x[:, None], times its weight w, summed.', 'x + step * score(x) + np.sqrt(2 * step) * noise'], done: '2,000 lost points landed on two hills. **That’s how AI draws from noise.**' }),
  'dream/diffusion': gap(`import numpy as np

rng = np.random.default_rng(0)
x = np.array([1.0, -1.0] * 500)
start = x.copy()
beta = 0.05

for step in range(1, 101):
    noise = rng.normal(size=x.size)
    x = «np.sqrt(1 - beta) * x + np.sqrt(beta) * noise»
    if step in (1, 20, 100):
        left = «np.corrcoef(start, x)[0, 1]»
        print(step, round(left, 1), round(x.std(), 1))`, { c: 'forward-process', say: 'The way **into the fog**: each step keeps √(1 − β) of the picture and adds √β of noise. How much is left?', want: '1 1.0 1.0\n20 0.6 1.0\n100 0.1 1.0', hint: ['np.sqrt(1 - beta) * x + np.sqrt(beta) * noise', 'np.corrcoef gives a table; the number you want is at [0, 1].'], done: 'After 100 steps: pure noise, and the size stayed **1** all the time.' }),
  'dream/the-maths-of-diffusion': gap(`import numpy as np

beta = np.linspace(0.0001, 0.02, 1000)
keep = «np.cumprod(1 - beta)»

def jump(x0, t, noise):
    a, b = np.sqrt(keep[t]), np.sqrt(1 - keep[t])
    return «a * x0 + b * noise»

def undo(xt, t, noise):
    a, b = np.sqrt(keep[t]), np.sqrt(1 - keep[t])
    return «(xt - b * noise) / a»

rng = np.random.default_rng(0)
x0, noise = np.array([0.5, -1.0, 2.0]), rng.normal(size=3)
xt = jump(x0, 400, noise)
print(keep[[0, 400, 999]].round(2))
print(undo(xt, 400, noise).round(2))`, { c: 'closed-form-noising', say: 'Jump straight to step t! keep is the **product** of all (1 − β) so far. Then go back, if you know the noise.', want: '[1.   0.19 0.  ]\n[ 0.5 -1.   2. ]', hint: ['A running product: np.cumprod(1 - beta)', 'a is for the picture, b for the noise. And back: take b * noise away, divide by a.'], done: 'Know the noise, know the picture. **That’s why the network only guesses noise.**' }),
  'dream/say-what-you-want': gap(`import numpy as np

def guide(free, prompt, w):
    return free + «w * (prompt - free)»

free = np.array([0.2, 0.1])
prompt = np.array([0.4, 0.0])
for w in [0, 1, 7.5]:
    print(w, guide(free, prompt, w).round(2))`, { c: 'classifier-free-guidance', say: 'Guess the noise twice: without a prompt and with it. Then go **further** in the direction the prompt pulls.', want: '0 [0.2 0.1]\n1 [0.4 0. ]\n7.5 [ 1.7  -0.65]', probe: 'print(np.allclose(guide(np.zeros(2), np.ones(2), 3), 3))', hint: ['The pull of the prompt: prompt - free', 'w times that, added to free.'], done: '0 ignores you, 1 listens, 7.5 **exaggerates**. That’s the slider in every image app.' }),
  'dream/shorter-roads-out-of-the-fog': gap(`import numpy as np

keep = np.cumprod(1 - np.linspace(0.0001, 0.02, 1000))
a, b = np.sqrt(keep), np.sqrt(1 - keep)
target = np.array([1.5, -0.5])

def network(x, t):   # a perfect noise guesser
    return (x - a[t] * target) / b[t]

x = np.random.default_rng(1).normal(size=2)
steps = [999, 749, 499, 249, 0]
for t, nxt in zip(steps, steps[1:]):
    e = network(x, t)
    x0 = «(x - b[t] * e) / a[t]»
    x = «a[nxt] * x0 + b[nxt] * e»
print(x.round(2))`, { c: 'ddim', say: '**DDIM**: 4 giant steps instead of 1,000. Guess the clean picture x0, then mix it with less noise for the next stop.', want: '[ 1.5  -0.49]', hint: ['Take the noise out, then undo the shrinking: (x - b[t] * e) / a[t]', 'Same recipe as noising, but at step nxt: a[nxt] * x0 + b[nxt] * e'], done: 'Almost there in **four steps**. That’s why pictures now appear in seconds.' }),
  'dream/faster-and-beyond': gap(`import numpy as np

rng = np.random.default_rng(0)
noise = rng.normal(size=(500, 2))
data = noise + np.array([5.0, 2.0])

def training_pair(x0, x1, t):
    xt = «(1 - t) * x0 + t * x1»
    speed = «x1 - x0»
    return xt, speed

xt, speed = training_pair(noise, data, 0.5)
print(speed[0], xt.mean(axis=0).round(1))

x = noise
for _ in range(2):
    x = «x + 0.5 * speed»
print(np.allclose(x, data))`, { c: 'flow-matching', say: '**Flow matching**: straight roads from noise to picture. Where are you at time t, and how fast must you go?', want: '[5. 2.] [2.4 1. ]\nTrue', hint: ['A mix: (1 - t) of the noise, t of the picture.', 'The speed of a straight road: x1 - x0. Then half a step, twice.'], done: 'Straight roads need **few steps**. The newest image models drive like this.' }),
  'dream/real-or-fake': gap(`import numpy as np

rng = np.random.default_rng(0)
def fid(a, b):
    middle = «a.mean() - b.mean()»
    spread = «a.std() - b.std()»
    return middle ** 2 + spread ** 2

real = rng.normal(0, 1, 5000)
good = rng.normal(0.1, 1, 5000)
boring = rng.normal(0, 0.1, 5000)
for x in [good, boring]:
    print(round(fid(real, x), 1))`, { c: 'fid', say: 'FID in one dimension: compare whole **piles** of pictures. Squared gap of the means plus squared gap of the spreads.', want: '0.0\n0.8', probe: 'print(fid(real, real) == 0)', hint: ['a.mean() - b.mean()', 'a.std() - b.std()'], done: 'Perfect but always the same? **Caught!** The spread gives it away.' }),
};
