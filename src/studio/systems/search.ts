import { type System, stage } from './kit';
const DOCS = `# A tiny encyclopedia. Every entry: (title, text)
DOCS = [
    ("Axolotl", "The axolotl is a salamander from lakes near Mexico City. It can grow back lost legs, and even parts of its heart and brain. It keeps its feathery gills for its whole life."),
    ("Octopus", "An octopus has three hearts and blue blood. Most of its nerve cells sit in its arms, so each arm can feel and act on its own."),
    ("Honey bee", "Honey bees dance to tell others where flowers are. A bee visits thousands of flowers for one spoon of honey. Honey can stay good for many years."),
    ("Blue whale", "The blue whale is the largest animal that ever lived. It eats tiny shrimps called krill. Its heart weighs more than a grown man."),
    ("Emperor penguin", "Emperor penguins live in Antarctica. The father keeps the egg warm on his feet for about two months and eats nothing in that time."),
    ("Giraffe", "Giraffes are the tallest animals on land. They have seven neck bones, exactly as many as people. They sleep very little."),
    ("Bat", "Bats are the only mammals that can truly fly. Many of them find their way in the dark with echoes: they shout and listen."),
    ("Camel", "A camel stores fat in its hump, not water. It can go for many days without drinking, and then drink a bathtub in minutes."),
    ("Woodpecker", "A woodpecker hammers on trees to find insects and to call others. It can hit the wood about twenty times in one second."),
    ("Sloth", "Sloths move so slowly that algae grow in their fur. They come down from their tree about once a week."),
    ("Elephant", "Elephants talk with deep sounds that people cannot hear. They use their trunk to breathe, drink, smell and lift things."),
    ("Spider", "Spider silk is, for its weight, stronger than steel. Spiders have eight legs and most of them have eight eyes."),
]
`;
export const SEARCH: System = {
  id: 'search', name: 'Answer engine', e: '🔎', w: 'llm', lv: 3, color: '#2F7DE1', live: 'search', files: { 'docs.py': DOCS },
  pitch: 'Search with BM25, then hand the best passages to a chatbot. It’s called RAG, and nearly every company builds one.', end: 'Ask your encyclopedia something. Watch it find, rank and quote!',
  stages: [
    stage('cut.py', 'Cut into passages', 'Long texts are cut into passages that **overlap**, so nothing is torn apart. `cut(text, size, lap)`: size words each, and each passage starts size − lap words after the last. Stop when the end is reached.', `
def cut(text, size=20, lap=5):
    ws = text.split()
    out = []
    «start = 0
    while start < len(ws):
        out.append(" ".join(ws[start:start + size]))
        if start + size >= len(ws):
            break
        start += size - lap»
    return out
`, [['short text, one passage', 'assert cut("a b c", 5, 2) == ["a b c"], cut("a b c", 5, 2)'], ['they overlap', 'assert cut("a b c d e f g", 4, 1) == ["a b c d", "d e f g"], cut("a b c d e f g", 4, 1)'], ['nothing gets lost', 't = " ".join(str(i) for i in range(57))\nassert {w for p in cut(t, 10, 3) for w in p.split()} == set(t.split())'], ['no useless last piece', 'assert len(cut("a b c d", 4, 2)) == 1, cut("a b c d", 4, 2)']], ['A while loop: take `ws[start:start + size]`, then move start on by `size - lap`.', 'When `start + size >= len(ws)`, the text is used up: break.']),
    stage('index.py', 'Rare words count more', '“the” is everywhere, “krill” only once. For N passages: `idf = log((N − n + 0.5) / (n + 0.5) + 1)`, where n is the number of passages **with** the word. Return a dictionary for all words.', `
from math import log

def words(text):
    clean = "".join(c if c.isalnum() else " " for c in text)
    out = []
    for w in clean.lower().split():
        out.append(w[:-1] if w.endswith("s") and len(w) > 3 else w)
    return out

def idf(passages):
    N, count = len(passages), {}
    «for p in passages:
        for w in set(words(p)):
            count[w] = count.get(w, 0) + 1
    return {w: log((N - n + 0.5) / (n + 0.5) + 1)
            for w, n in count.items()}»
`, [['rare beats common', 'i = idf(["the cat", "the dog", "the fish"])\nassert i["cat"] > i["the"], i'], ['the exact number', 'assert near(idf(["a b", "a"])["b"], np.log(2)), idf(["a b", "a"])["b"]'], ['twice in one passage counts once', 'assert near(idf(["b b b", "a"])["b"], np.log(2)), idf(["b b b", "a"])']], ['Count in how many passages each word is: go through `set(words(p))`, so each word counts once per passage.', 'At the end a dictionary: `{w: log((N - n + 0.5) / (n + 0.5) + 1) for w, n in count.items()}`']),
    stage('rank.py', 'Rank with BM25', 'The formula of nearly every search engine. For each word of the question that is in the passage (c times): add `idf · c · 2.5 / (c + 1.5 · (0.25 + 0.75 · length / mean length))`. Then `best` returns the k top passages as (score, place), only above 0.', `
from index import idf, words

def bm25(question, passage, table, mean):
    ws = words(passage)
    s = 0
    «for w in set(words(question)):
        c = ws.count(w)
        if c:
            long = 0.25 + 0.75 * len(ws) / mean
            s += table[w] * c * 2.5 / (c + 1.5 * long)»
    return s

def best(question, passages, k=3):
    table = idf(passages)
    mean = sum(len(words(p)) for p in passages) / len(passages)
    «s = [(bm25(question, p, table, mean), i)
         for i, p in enumerate(passages)]
    s = [q for q in s if q[0] > 0]
    return sorted(s, key=lambda q: (-q[0], q[1]))[:k]»
`, [['no shared word, no points', 'assert bm25("zebra", "a b", {"a": 1, "b": 1}, 2) == 0'], ['the exact number', 'x = bm25("a", "a b", {"a": 1, "b": 1}, 2)\nassert near(x, 1), x'], ['finds the penguin', 'from docs import DOCS\nr = best("Who keeps the penguin egg warm?", [t for _, t in DOCS])\nassert DOCS[r[0][1]][0] == "Emperor penguin", r'], ['finds the whale', 'from docs import DOCS\nr = best("What is the largest animal?", [t for _, t in DOCS])\nassert DOCS[r[0][1]][0] == "Blue whale", r'], ['unknown words find nothing', 'assert best("quantum", ["a b", "c d"]) == []']], ['`ws.count(w)` is c. Leave out words with c = 0, they might not be in the table.', 'In best: a list of (score, place) for each passage, sorted by the score, biggest first, and only scores above 0.']),
    stage('answer.py', 'Build the prompt', 'A chatbot invents things unless you give it sources. `prompt(question, hits)`: one line per hit, `[1] text`, `[2] text` …, then an empty line, then `Question: …`. The first line tells it the rule. **No hits? Return None**, so your app can say “I don’t know”.', `
from docs import DOCS
from rank import best

RULE = "Answer only from the sources. Quote them like [1]."

def prompt(question, hits):
    «if not hits:
        return None
    lines = [RULE]
    for i, h in enumerate(hits):
        lines.append(f"[{i + 1}] {h}")
    return "\\n".join(lines) + "\\n\\nQuestion: " + question»

def ask(question, k=2):
    """The titles that were found, and the finished prompt."""
    texts = [t for _, t in DOCS]
    hits = [i for _, i in best(question, texts, k)]
    names = [DOCS[i][0] for i in hits]
    return names, prompt(question, [texts[i] for i in hits])
`, [['rule, sources, question', 'p = prompt("Why?", ["Because.", "So."])\nassert p == RULE + "\\n[1] Because.\\n[2] So.\\n\\nQuestion: Why?", p'], ['no hits, no prompt', 'assert prompt("Why?", []) is None'], ['the whole machine', 'names, p = ask("How many hearts does an octopus have?")\nassert names[0] == "Octopus" and "[1] An octopus" in p, names']], ['Collect the lines in a list and join them with `"\\n".join(lines)`.', '`enumerate(hits)` starts at 0, but the sources start at [1].']),
  ],
};
