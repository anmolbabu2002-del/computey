/** Programs for the vision and language worlds: the famous parts, written from scratch. */
import type { Exam } from './grade';
import { gap } from './maths';

export const SENSES: Record<string, Exam> = {
  // ------------------------------------------------------------ vision
  'vision/the-sliding-window': gap(`import numpy as np

def conv(img, k):
    s = k.shape[0]
    n = img.shape[0] - s + 1
    out = np.zeros((n, n))
    for i in range(n):
        for j in range(n):
            part = «img[i:i + s, j:j + s]»
            out[i, j] = «(part * k).sum()»
    return out

img = np.zeros((5, 5))
img[:, 3:] = 1
k = np.array([[-1, 0, 1]] * 3)
print(conv(img, k).astype(int))`, { c: 'convolution', say: 'Write a **convolution** yourself! Cut out the window at row i, column j. Multiply it with the kernel and add up.', want: '[[0 3 3]\n [0 3 3]\n [0 3 3]]', probe: 'print(conv(np.ones((4, 4)), np.ones((2, 2))).tolist() == [[4.0] * 3] * 3)', hint: ['The window: rows i to i + s, columns j to j + s.', 'img[i:i + s, j:j + s], then (part * k).sum()'], done: 'It lights up exactly at the edge. **Every vision network starts like this.**' }),
  'vision/padding-and-stride': gap(`def size(n, k, pad, stride):
    return «(n + 2 * pad - k) // stride + 1»

print(size(28, 3, 1, 1))
print(size(224, 7, 3, 2))
print(size(5, 3, 0, 1))`, { c: 'output-size-formula', say: 'How big is the output? Image n, kernel k, padding on **both** sides, then steps of size stride.', want: '28\n112\n3', probe: 'print(size(32, 5, 2, 2) == 16)', hint: ['With padding the image is n + 2 * pad wide.', '(n + 2 * pad - k) // stride + 1'], done: 'You’ll use this formula **every time** you build a CNN.' }),
  'vision/pooling': gap(`import numpy as np

def max_pool(x):
    h, w = x.shape
    out = np.zeros((h // 2, w // 2))
    for i in range(h // 2):
        for j in range(w // 2):
            block = x[«2 * i:2 * i + 2, 2 * j:2 * j + 2»]
            out[i, j] = «block.max()»
    return out

x = np.array([[1, 3, 2, 0], [5, 2, 1, 1],
              [0, 0, 7, 8], [1, 2, 6, 4]])
print(max_pool(x))`, { c: 'max-pooling', say: 'Shrink the picture to half its size: from every 2 × 2 block keep only the **strongest** number.', want: '[[5. 2.]\n [2. 8.]]', probe: 'print(max_pool(np.arange(16).reshape(4, 4)).tolist() == [[5.0, 7.0], [13.0, 15.0]])', hint: ['Block i, j starts at row 2 * i and column 2 * j.', 'x[2 * i:2 * i + 2, 2 * j:2 * j + 2] and block.max()'], done: 'A quarter of the numbers, and **all the strong signals** are still there.' }),
  'vision/many-channels': gap(`def normal(k, a, b):
    return «k * k * a * b»

def separable(k, a, b):
    one_each = «k * k * a»
    mix = «a * b»
    return one_each + mix

n, s = normal(3, 64, 128), separable(3, 64, 128)
print(n, s, round(n / s, 1))`, { c: 'depthwise-separable-convolution', say: 'Count the weights (no biases): k × k kernels, a channels in, b out. Then split: **one kernel per channel**, plus a 1 × 1 mix.', want: '73728 8768 8.4', hint: ['Normal: each of the b filters is k × k × a big.', 'Separable: k * k * a for the kernels, a * b for the 1 × 1 mix.'], done: 'Eight times fewer weights! **That’s how networks fit into phones.**' }),
  'vision/building-a-cnn': gap(`def receptive_field(layers):
    seen, jump = 1, 1
    for k, stride in layers:
        seen = seen + «(k - 1) * jump»
        jump = jump * «stride»
    return seen

print(receptive_field([(3, 1), (3, 1)]))
print(receptive_field([(3, 1), (2, 2), (3, 1), (2, 2)]))`, { c: 'receptive-field', say: 'How much of the photo does one neuron **see**? Each layer adds k − 1 steps, and strides make later steps longer.', want: '5\n10', probe: 'print(receptive_field([(3, 1)] * 3) == 7)', hint: ['A kernel of 3 adds 2 more steps, each “jump” pixels long.', '(k - 1) * jump, and jump grows by the stride.'], done: 'Two small kernels see as much as one big one, **with fewer weights**.' }),
  'vision/object-detection': gap(`def iou(a, b):
    x1, y1 = max(a[0], b[0]), max(a[1], b[1])
    x2, y2 = «min(a[2], b[2]), min(a[3], b[3])»
    both = «max(0, x2 - x1) * max(0, y2 - y1)»
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return both / «(area(a) + area(b) - both)»

print(iou([0, 0, 4, 4], [2, 0, 6, 4]))
print(iou([0, 0, 2, 2], [5, 5, 7, 7]))`, { c: 'intersection-over-union', say: 'Boxes are [left, top, right, bottom]. Overlap ÷ everything covered. And if they **don’t touch**, it must be 0!', want: '0.3333333333333333\n0.0', probe: 'print(iou([1, 1, 3, 3], [1, 1, 3, 3]) == 1.0)', hint: ['The overlap ends at the smaller right and the smaller bottom.', 'Don’t count the overlap twice: area(a) + area(b) - both'], done: 'Object detectors all over the world are **graded with this function**.' }),
  'vision/one-look-is-enough': gap(`def iou(a, b):
    w = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    h = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return w * h / (area(a) + area(b) - w * h)

def nms(boxes, scores, limit=0.5):
    todo = sorted(range(len(boxes)),
                  key=lambda i: «-scores[i]»)
    keep = []
    while todo:
        best = todo.pop(0)
        «keep.append(best)
        todo = [i for i in todo
                if iou(boxes[best], boxes[i]) < limit]»
    return keep

boxes = [[0, 0, 10, 10], [1, 0, 11, 10], [20, 20, 30, 30]]
print(nms(boxes, [0.7, 0.9, 0.8]))`, { c: 'non-maximum-suppression', say: 'Three boxes, two dogs. Take the **best** box, keep it, throw out all that overlap it too much. Repeat!', want: '[1, 2]', probe: 'print(nms([[0, 0, 2, 2], [0, 0, 2, 2], [0, 0, 2, 2]], [.1, .3, .2]) == [1])', hint: ['Best first means sorting by -scores[i].', 'todo = [i for i in todo if iou(boxes[best], boxes[i]) < limit]'], done: 'One box per dog. **YOLO ends with exactly this loop.**' }),
  'vision/masks-with-sharp-edges': gap(`import numpy as np

def dice(a, b):
    both = «(a * b).sum()»
    return «2 * both / (a.sum() + b.sum())»

true = np.array([[0, 1, 1], [0, 1, 1], [0, 0, 0]])
guess = np.array([[0, 1, 1], [0, 0, 1], [0, 0, 1]])
print(dice(true, guess))
print(dice(true, np.zeros((3, 3))))`, { c: 'dice-score', say: 'How well do two masks of 0s and 1s match? **Twice the overlap**, divided by the size of both.', want: '0.75\n0.0', probe: 'print(dice(np.ones((2, 2)), np.ones((2, 2))) == 1.0)', hint: ['a * b is 1 only where both are 1.', '2 * both / (a.sum() + b.sum())'], done: 'An empty mask gets 0, even if most pixels are right. **Doctors use this score.**' }),
  'vision/vision-transformers': gap(`import numpy as np

def patches(img, p):
    n = img.shape[0] // p
    out = []
    for i in range(n):
        for j in range(n):
            a, b = i * p, j * p
            piece = img[«a:a + p, b:b + p»]
            out.append(«piece.flatten()»)
    return np.array(out)

img = np.arange(16).reshape(4, 4)
x = patches(img, 2)
print(x.shape)
print(x)`, { c: 'image-patch', say: 'A vision transformer reads **patches** like words. Cut the image into p × p pieces and roll each out into one row.', want: '(4, 4)\n[[ 0  1  4  5]\n [ 2  3  6  7]\n [ 8  9 12 13]\n [10 11 14 15]]', probe: 'print(patches(np.zeros((8, 8)), 4).shape == (4, 16))', hint: ['A patch: rows a to a + p, columns b to b + p.', 'piece.flatten() turns a square into a row.'], done: 'A picture became a sentence of **four words**. Now attention can read it.' }),
  'vision/teach-yourself-to-see': gap(`import numpy as np

def simclr_loss(a, b, temp=0.5):
    a = a / np.linalg.norm(a, axis=1, keepdims=True)
    b = b / np.linalg.norm(b, axis=1, keepdims=True)
    sim = «a @ b.T / temp»
    e = np.exp(sim)
    p = e / e.sum(axis=1, keepdims=True)
    return «-np.log(np.diag(p)).mean()»

a = np.array([[1.0, 0.0], [0.0, 1.0]])
print(round(simclr_loss(a, a), 3))
print(round(simclr_loss(a, a[::-1]), 3))`, { c: 'simclr', say: 'Row i of a and row i of b show the **same photo**. Compare all with all, then reward the partners on the diagonal.', want: '0.127\n2.127', hint: ['All similarities at once: a @ b.T, divided by temp.', 'The partners are on the diagonal: -np.log(np.diag(p)).mean()'], done: 'Right partners: small loss. Swapped: big. **It learns to see without labels!**' }),
  'vision/clip': gap(`import numpy as np

def unit(x):
    return x / «np.linalg.norm(x, axis=-1, keepdims=True)»

photo = np.array([0.9, 0.1, 0.4])
words = ["a cat", "a car", "a tree"]
texts = np.array([[0.2, 0.9, 0.1],
                  [4.0, 0.3, 2.0],
                  [0.1, 0.4, 0.9]])
score = «unit(texts) @ unit(photo)»
print(score.round(2))
print("This is", words[«score.argmax()»])`, { c: 'zero-shot-classification', say: 'Photo and texts live in one space. Make all vectors **length 1**, compare them, and pick the best sentence.', want: '[0.34 1.   0.5 ]\nThis is a car', probe: 'print(abs(np.linalg.norm(unit(photo)) - 1) < 1e-9)', hint: ['Divide by the length along the last axis.', 'unit(texts) @ unit(photo) gives three scores, argmax finds the best.'], done: 'It never trained on “car” as a class. **You only wrote a sentence!**' }),
  'vision/faces-and-look-alikes': gap(`import numpy as np

known = {"Ada": np.array([0.9, 0.1, 0.2]),
         "Ben": np.array([0.1, 0.8, 0.3])}

def who(face, limit=0.9):
    best, name = -1, None
    for n, v in known.items():
        size = np.linalg.norm(face) * np.linalg.norm(v)
        cos = «face @ v / size»
        if cos > best:
            «best, name = cos, n»
    return name if «best >= limit» else "stranger"

print(who(np.array([0.8, 0.2, 0.2])))
print(who(np.array([0.5, 0.5, 0.9])))`, { c: 'face-recognition', say: 'Find the known face with the highest **cosine similarity**. Below the limit? Then it’s a stranger!', want: 'Ada\nstranger', probe: 'print(who(np.array([0.1, 0.9, 0.3])) == "Ben")', hint: ['The dot product, divided by both lengths (size).', 'Remember the best so far: best, name = cos, n'], done: 'The limit matters: **too low, and strangers walk in**.' }),
  'vision/what-did-it-look-at': gap(`import numpy as np

w = np.array([[0, 0, 0], [0, 3, 2], [0, 1, 0]])
def model(img):
    return (img * w).sum()

img = np.ones((3, 3))
heat = np.zeros((3, 3))
for i in range(3):
    for j in range(3):
        test = «img.copy()»
        test[i, j] = 0
        heat[i, j] = «model(img) - model(test)»
print(heat)`, { c: 'saliency-map', say: 'Which pixel does the model care about? **Cover each one** in turn and note how much the score drops.', want: '[[0. 0. 0.]\n [0. 3. 2.]\n [0. 1. 0.]]', same: ['heat'], hint: ['Work on a copy, or you destroy the picture.', 'The drop: model(img) - model(test)'], done: 'A map of what matters, **and you never looked inside the model**.' }),
  'vision/two-eyes-and-a-chase': gap(`import numpy as np

left = np.array([0, 0, 0, 0, 9, 5, 9, 0, 0, 0])
right = np.array([0, 9, 5, 9, 0, 0, 0, 0, 0, 0])
patch = left[4:7]

cost = []
for shift in range(5):
    other = right[«4 - shift:7 - shift»]
    cost.append(int(«np.abs(patch - other).sum()»))
d = int(np.argmin(cost))
focal, eyes = 600, 0.1
print(cost, d)
print(round(focal * eyes / «d», 1), "metres")`, { c: 'stereo-vision', say: 'Two eyes, one object. **Slide** the right picture until the patches match, then: distance = focal × eyes ÷ shift.', want: '[23, 14, 17, 0, 17] 3\n20.0 metres', same: ['d'], hint: ['In the right image, everything sits “shift” pixels further left.', 'Smaller difference, better match: np.abs(patch - other).sum()'], done: 'Near things jump more between your eyes. **Robots measure depth like this.**' }),
  'vision/eyes-before-deep-learning': gap(`import numpy as np

H = np.array([[1.0, 0.0, 2.0],
              [0.0, 1.0, 1.0],
              [0.0, 0.5, 1.0]])

def move(x, y):
    q = H @ «np.array([x, y, 1])»
    return «q[:2] / q[2]»

for x, y in [(0, 0), (4, 0), (0, 4), (4, 4)]:
    print((x, y), "->", move(x, y).round(2))`, { c: 'homography', say: 'Straighten a photo taken at an angle: put a **1** under the point, multiply by H, divide by the third number.', want: '(0, 0) -> [2. 1.]\n(4, 0) -> [6. 1.]\n(0, 4) -> [0.67 1.67]\n(4, 4) -> [2.   1.67]', hint: ['The point becomes [x, y, 1].', 'q[:2] / q[2] divides both by the third number.'], done: 'The far side got shorter: **perspective in one matrix**.' }),
  // ------------------------------------------------------------ language
  'lang/building-tokens': gap(`from collections import Counter

def pairs(words):
    c = Counter()
    for w in words:
        for a, b in «zip(w, w[1:])»:
            c[a, b] += 1
    return c

def merge(w, pair):
    out, i = [], 0
    while i < len(w):
        if tuple(w[i:i + 2]) == pair:
            «out.append(w[i] + w[i + 1])
            i += 2»
        else:
            out.append(w[i])
            i += 1
    return out

words = [list(w) for w in ["hug", "hugs", "bug", "mug"]]
for _ in range(2):
    best = pairs(words).most_common(1)[0][0]
    words = [merge(w, best) for w in words]
    print(best, words)`, { c: 'byte-pair-encoding', say: 'Build **BPE**, the tokeniser of GPT: count neighbouring pairs, glue the most common one. Do it twice.', want: "('u', 'g') [['h', 'ug'], ['h', 'ug', 's'], ['b', 'ug'], ['m', 'ug']]\n('h', 'ug') [['hug'], ['hug', 's'], ['b', 'ug'], ['m', 'ug']]", probe: 'print(merge(list("banana"), ("a", "n")) == ["b", "an", "an", "a"])', hint: ['Neighbours: zip(w, w[1:])', 'Glued: append both letters as one text, then jump 2 further.'], done: '“ug”, then “hug”: **real tokens, found by counting**.' }),
  'lang/bags-of-words': gap(`import math

docs = ["the cat sat", "the dog sat", "the cat ate fish"]
docs = [d.split() for d in docs]

def tfidf(word, doc):
    tf = doc.count(word) / len(doc)
    n = «sum(word in d for d in docs)»
    return tf * «math.log(len(docs) / n)»

for w in ["the", "cat", "fish"]:
    print(w, round(tfidf(w, docs[2]), 3))`, { c: 'tf-idf', say: 'Which words describe a text? Often **here**, rare elsewhere. In how many documents does the word appear? Then log(all ÷ n).', want: 'the 0.0\ncat 0.101\nfish 0.275', hint: ['word in d is True or False, and sum counts the Trues.', 'math.log(len(docs) / n)'], done: '“the” gets **0**, “fish” wins. No list of boring words needed!' }),
  'lang/predict-the-next-word': gap(`import math
from collections import Counter

text = "i like tea . i like cake . i love tea .".split()
pair = Counter(zip(text, text[1:]))
one = Counter(text[:-1])

def p(a, b):
    return «pair[a, b] / one[a]»

def perplexity(words):
    ps = [p(a, b) for a, b in zip(words, words[1:])]
    logs = [math.log(q) for q in ps]
    return «math.exp(-sum(logs) / len(logs))»

print(round(p("i", "like"), 2))
print(round(perplexity("i like tea .".split()), 2))`, { c: 'perplexity', say: 'A language model from counting! How often does b follow a? Then **perplexity**: exp of the average surprise.', want: '0.67\n1.44', probe: 'print(abs(p("i", "love") - 1 / 3) < 1e-9)', hint: ['How often the pair appeared, divided by how often a appeared.', 'math.exp(-sum(logs) / len(logs))'], done: 'About 1.4 choices per word. **GPT is measured with the same number.**' }),
  'lang/tidy-up-text': gap(`def edits(a, b):
    d = [[i + j if i * j == 0 else 0
          for j in range(len(b) + 1)]
         for i in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            differ = «a[i - 1] != b[j - 1]»
            d[i][j] = min(d[i - 1][j - 1] + differ,
                          «d[i - 1][j] + 1,
                          d[i][j - 1] + 1»)
    return d[-1][-1]

print(edits("cat", "cart"), edits("kitten", "sitting"))
words = ["house", "mouse", "horse"]
print(min(words, key=lambda w: edits("hosue", w)))`, { c: 'edit-distance', say: 'Fill the table: a swap is free if the letters **match**. Or delete, or insert, each costs 1. Keep the cheapest.', want: '1 3\nhouse', probe: 'print(edits("", "abc") == 3 and edits("abc", "abc") == 0)', hint: ['a[i - 1] != b[j - 1] counts as 1 when they differ.', 'Delete: d[i - 1][j] + 1. Insert: d[i][j - 1] + 1.'], done: 'You built a **spell checker**. The same table compares DNA.' }),
  'lang/the-classic-search-engine': gap(`docs = {1: "red apple pie", 2: "green apple",
        3: "apple juice", 4: "red wine"}

index = {}
for n, text in docs.items():
    for word in text.split():
        «index.setdefault(word, set()).add(n)»

def search(q):
    found = [index.get(w, set()) for w in q.split()]
    return sorted(«set.intersection(*found)»)

print(search("apple"))
print(search("red apple"))`, { c: 'inverted-index', say: 'Turn it round: for every **word**, the set of documents it’s in. A search for two words needs documents with both.', want: '[1, 2, 3]\n[1]', probe: 'print(search("red") == [1, 4] and search("blue") == [])', hint: ['index.setdefault(word, set()) gives the set, .add(n) puts n in.', 'set.intersection(*found) keeps what all sets share.'], done: 'No document is read during the search. **That’s why search engines are so fast.**' }),
  'lang/word-embeddings': gap(`import numpy as np

v = {"king": [0.9, 0.9, 0.1], "queen": [0.9, 0.1, 0.1],
     "man": [0.1, 0.9, 0.2], "woman": [0.1, 0.1, 0.2],
     "apple": [0.0, 0.5, 0.9]}
v = {w: np.array(x) for w, x in v.items()}

def close(x, skip):
    cos = lambda a, b: a @ b / (
        np.linalg.norm(a) * np.linalg.norm(b))
    rest = [w for w in v if w not in skip]
    return max(rest, key=«lambda w: cos(x, v[w])»)

x = «v["king"] - v["man"] + v["woman"]»
print(x.round(1), close(x, ["king", "man", "woman"]))`, { c: 'word-arithmetic', say: 'The famous trick: **king − man + woman**. Then find the word whose vector points most in that direction.', want: '[0.9 0.1 0.1] queen', hint: ['Vectors add and subtract like numbers.', 'max with key=lambda w: cos(x, v[w])'], done: 'Queen! **Meaning became geometry**, just from reading.' }),
  'lang/recurrent-networks': gap(`import numpy as np

W = np.array([[0.5, 0.0], [0.0, 0.5]])
U = np.array([[0.8, 0.0], [0.2, 0.8]])

def read(words):
    h = np.zeros(2)
    for x in words:
        h = «np.tanh(W @ x + U @ h)»
    return h

a, b = np.array([1, 0]), np.array([0, 1])
print(read([a, b]).round(3))
print(read([b, a]).round(3))`, { c: 'hidden-state', say: 'One step of an RNN: mix the **new word** (W) with the **old memory** (U), then tanh. The result is the new memory.', want: '[0.354 0.532]\n[0.462 0.354]', probe: 'print(np.allclose(read([a]), np.tanh([0.5, 0.0])))', hint: ['W @ x for the word, U @ h for the memory.', 'h = np.tanh(W @ x + U @ h)'], done: 'Same words, other order, **other memory**. A bag of words can’t do that.' }),
  'lang/lstm-and-gru': gap(`def lstm_step(memory, new, forget, take):
    kept = «forget * memory»
    added = «take * new»
    return kept + added

m = 10.0
m = lstm_step(m, 7, 1.0, 0.0)
print(m)
m = lstm_step(m, 4, 0.9, 0.5)
print(m)
m = lstm_step(m, 6, 0.0, 1.0)
print(m)`, { c: 'gate', say: 'Two **gates** between 0 and 1: how much old memory stays, and how much of the new goes in.', want: '10.0\n11.0\n6.0', hint: ['A gate of 0.9 keeps 90%: multiply.', 'forget * memory, and take * new'], done: 'Kept, blended, replaced: **three behaviours, one line of maths**.' }),
  'lang/queries-keys-values': gap(`import numpy as np

def attention(Q, K, V):
    scores = «Q @ K.T / np.sqrt(K.shape[1])»
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    weights = e / «e.sum(axis=1, keepdims=True)»
    return «weights @ V», weights

Q = np.array([[1.0, 2.0]])
K = np.array([[1.0, 2.0], [1.0, 0.0], [2.0, 1.0]])
V = np.array([[10.0], [0.0], [5.0]])
out, w = attention(Q, K, V)
print(w.round(2), out.round(2))`, { c: 'scaled-dot-product-attention', say: 'The formula behind ChatGPT: compare Q with all K, divide by √d, softmax over each **row**, then mix the values.', want: '[[0.64 0.04 0.32]] [[8.03]]', probe: 'print(np.allclose(attention(np.ones((2, 4)), np.ones((3, 4)), np.eye(3))[1], 1 / 3))', hint: ['K.T swaps rows and columns, d is K.shape[1].', 'Each row must add up to 1: e.sum(axis=1, keepdims=True)'], done: '**You just wrote attention.** Everything else is plumbing around it.' }),
  'lang/many-heads': gap(`import numpy as np

def softmax(x):
    e = np.exp(x)
    return e / e.sum(axis=1, keepdims=True)

n = 4
scores = np.ones((n, n))
future = np.triu(np.ones((n, n)), k=«1») == 1
scores[future] = «-np.inf»
print(softmax(scores).round(2))`, { c: 'causal-mask', say: 'No peeking at **future** words! Everything above the diagonal gets the score minus infinity, before the softmax.', want: '[[1.   0.   0.   0.  ]\n [0.5  0.5  0.   0.  ]\n [0.33 0.33 0.33 0.  ]\n [0.25 0.25 0.25 0.25]]', same: ['scores'], hint: ['np.triu keeps the upper triangle; k = 1 starts above the diagonal.', '-np.inf turns into exactly 0 after the softmax.'], done: 'Each word shares its attention only among **words already written**.' }),
  'lang/where-am-i': gap(`import numpy as np

def positions(n, d):
    P = np.zeros((n, d))
    for pos in range(n):
        for i in range(0, d, 2):
            a = pos / «10000 ** (i / d)»
            P[pos, i] = «np.sin(a)»
            P[pos, i + 1] = «np.cos(a)»
    return P

P = positions(50, 4)
print(P[0], P[1].round(2))
print(len({tuple(p) for p in P}))`, { c: 'sinusoidal-positions', say: 'Clock hands for word places: sine in the even columns, **cosine** in the odd ones. Later pairs turn slower.', want: '[0. 1. 0. 1.] [0.84 0.54 0.01 1.  ]\n50', probe: 'print(positions(8, 6).shape == (8, 6))', hint: ['The slowness of a pair: 10000 ** (i / d)', 'np.sin(a) and np.cos(a)'], done: '50 places, **50 different patterns**. No two seats look alike.' }),
  'lang/the-full-block': gap(`import numpy as np

rng = np.random.default_rng(0)
A, B = rng.normal(size=(4, 16)), rng.normal(size=(16, 4))

def norm(x):
    x = x - x.mean(-1, keepdims=True)
    return x / x.std(-1, keepdims=True)

def attend(x):
    e = np.exp(x @ x.T / 2)
    return e / e.sum(1, keepdims=True) @ x

def think(x):
    return «np.maximum(0, x @ A) @ B»

def block(x):
    x = x + «attend(norm(x))»
    x = «x + think(norm(x))»
    return x

x = rng.normal(size=(3, 4))
print(block(x).shape, block(block(x)).shape)`, { c: 'transformer-block', say: 'Put the **transformer block** together: norm, talk, add. Norm, think, add. think = × A, ReLU, × B.', want: '(3, 4) (3, 4)', probe: 'y = x + attend(norm(x))\nprint(np.allclose(block(x), y + np.maximum(0, norm(y) @ A) @ B))', hint: ['ReLU is np.maximum(0, …).', 'Both parts keep the shortcut: x = x + something(norm(x))'], done: 'Same shape in and out, so you can stack 100 of them. **That’s GPT!**' }),
  'lang/search-by-meaning': gap(`import numpy as np

texts = ["Reset your password", "Best pasta recipes",
         "I forgot my login", "Weather in Rome"]
E = np.array([[.9, .1, .0], [.0, .9, .3],
              [.8, .2, .1], [.1, .3, .9]])
E = E / np.linalg.norm(E, axis=1, keepdims=True)

def search(q, k=2):
    q = q / np.linalg.norm(q)
    scores = «E @ q»
    best = «np.argsort(-scores)[:k]»
    return [texts[i] for i in best]

print(search(np.array([1.0, 0.1, 0.1])))`, { c: 'bi-encoder', say: 'All texts are vectors already. Compare them with the question **in one go** and return the k best.', want: "['Reset your password', 'I forgot my login']", probe: 'print(search(np.array([0, .3, 1.0]), 1) == ["Weather in Rome"])', hint: ['One matrix times one vector: E @ q', 'Biggest first: np.argsort(-scores)[:k]'], done: 'Found by **meaning**: the word “password” isn’t even in the second hit.' }),
  'lang/choosing-the-next-word': gap(`import numpy as np

def top_p(probs, p):
    order = np.argsort(-probs)
    total = np.cumsum(probs[order])
    n = «int((total < p).sum()) + 1»
    keep = np.zeros(len(probs))
    keep[order[:n]] = probs[order[:n]]
    return «keep / keep.sum()»

words = ["mat", "sofa", "roof", "Tuesday"]
probs = np.array([0.5, 0.3, 0.15, 0.05])
print(top_p(probs, 0.75).round(2))
print(top_p(probs, 0.9).round(2))`, { c: 'top-k-and-top-p', say: 'Keep the **fewest** best words that together reach p, throw out the rest, and make the shares add up to 1 again.', want: '[0.62 0.37 0.   0.  ]\n[0.53 0.32 0.16 0.  ]', probe: 'print(np.allclose(top_p(probs, 0.4), [1, 0, 0, 0]))', hint: ['Count how many sums are still below p, plus one more.', 'keep / keep.sum()'], done: '“Tuesday” can’t happen any more. **Chatbots write with filters like this.**' }),
  'lang/is-this-text-any-good': gap(`from collections import Counter

def precision(guess, truth, n):
    def grams(w):
        return Counter(zip(*[w[i:] for i in range(n)]))
    g, t = grams(guess.split()), grams(truth.split())
    hits = sum(«min(c, t[k])» for k, c in g.items())
    return hits / «sum(g.values())»

truth = "the cat is on the mat"
print(precision("the cat sat on the mat", truth, 1))
print(precision("the cat sat on the mat", truth, 2))
print(precision("the the the the", truth, 1))`, { c: 'bleu', say: 'The heart of BLEU: how many word groups also appear in the truth? But **no cheating** by repeating a word!', want: '0.8333333333333334\n0.6\n0.5', hint: ['A group counts at most as often as it appears in the truth: min.', 'min(c, t[k]), divided by all groups of the guess.'], done: '“the the the the” only gets **half**. That’s what the min is for.' }),
  'lang/tags-and-trees': gap(`tags = ["O", "B", "I"]
bad = {("O", "I"): -99}   # I can't follow O

def best_path(scores):
    best = {t: (s, [t]) for t, s in zip(tags, scores[0])}
    for row in scores[1:]:
        new = {}
        for t, s in zip(tags, row):
            def via(q):
                return «best[q][0] + bad.get((q, t), 0)»
            old = max(tags, key=via)
            path = best[old][1] + [t]
            new[t] = «(via(old) + s, path)»
        best = new
    return max(best.values())[1]

print(best_path([[2, 1.5, 0], [0, 1, 3], [2, 0, 1]]))`, { c: 'conditional-random-field', say: 'Word by word, the best labels are O, I, O: impossible! Find the best **whole chain** instead (Viterbi).', want: "['B', 'I', 'O']", probe: 'print(best_path([[0, 3, 0], [0, 0, 3]]) == ["B", "I"])', hint: ['How good is it to come from q? Its score so far, plus the penalty for q → t.', 'Remember the new total and the path: (via(old) + s, path)'], done: 'B, I, O. **It changed its mind about word 1** because of word 2.' }),
  'lang/sound-and-speech': gap(`import numpy as np

n = 64
t = np.arange(n) / n
sound = np.sin(2 * np.pi * 5 * t)
sound = sound + 0.5 * np.sin(2 * np.pi * 12 * t)

power = []
for f in range(n // 2):
    a = (sound * «np.cos(2 * np.pi * f * t)»).sum()
    b = (sound * «np.sin(2 * np.pi * f * t)»).sum()
    power.append(«np.hypot(a, b)» / (n / 2))
power = np.array(power).round(2)
print(np.nonzero(power)[0], power[power > 0])`, { c: 'fourier-transform', say: 'Which waves hide in the sound? Compare it with a **pure wave** of every frequency f. Big sum: it’s in there!', want: '[ 5 12] [1.  0.5]', same: ['power'], hint: ['A pure wave: np.cos(2 * np.pi * f * t), and the same with sin.', 'np.hypot(a, b) joins both into one strength.'], done: '5 and 12, with their loudness. **You took a sound apart!**' }),
  'lang/talk-to-me': gap(`def collapse(s):
    out = ""
    last = ""
    for c in s:
        if «c != last and c != "_"»:
            out += c
        last = «c»
    return out

print(collapse("hhee_ll_loo"))
print(collapse("cca_att"))`, { c: 'ctc-loss', say: 'From sound slices to text: a letter counts if it **differs from the one before** and isn’t a blank.', want: 'hello\ncaat', probe: 'print(collapse("__") == "" and collapse("aa_a") == "aa")', hint: ['Two conditions, joined with and.', 'last always remembers the current character, blanks too.'], done: 'The blank saved the double l. **Many speech recognisers end like this.**' }),
};
