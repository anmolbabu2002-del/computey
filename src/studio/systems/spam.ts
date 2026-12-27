import { type System, stage } from './kit';
const MAILS = `# (text, is it spam?)  Half of it is rubbish, as in real life.
MAILS = [
    ("WIN a FREE phone now! Click here", 1),
    ("Free money, claim your prize today", 1),
    ("You have won 1000 dollars! Claim now", 1),
    ("Cheap pills, free delivery, buy now", 1),
    ("URGENT: click to save your account", 1),
    ("Limited offer! Buy cheap watches now", 1),
    ("Your prize is waiting, click here", 1),
    ("Earn money from home, free offer", 1),
    ("Congratulations winner! Claim your gift", 1),
    ("Hot offer: free gift card for you", 1),
    ("Act now! Free trial, no money needed", 1),
    ("Click here to win a new car", 1),
    ("Buy now and win a free holiday", 1),
    ("Urgent offer, cheap loans, click now", 1),
    ("You are our lucky winner today", 1),
    ("Lunch tomorrow at noon?", 0),
    ("Here are the notes from the meeting", 0),
    ("Happy birthday! See you on Sunday", 0),
    ("Can you send me the report today?", 0),
    ("The train is late, see you at eight", 0),
    ("Thanks for the lovely dinner", 0),
    ("Your homework is due on Friday", 0),
    ("Photos from our holiday in Spain", 0),
    ("Meeting moved to Monday at nine", 0),
    ("Mum is asking when you come home", 0),
    ("The kids are home, please call", 0),
    ("Here is the recipe you asked for", 0),
    ("Are you free on Sunday for a walk?", 0),
    ("Please read the report before Monday", 0),
    ("The library book is due tomorrow", 0),
]
# Mails the model has never seen, to test it honestly.
TEST = [
    ("Claim your free prize now", 1),
    ("Cheap offer, click to buy", 1),
    ("Win money today", 1),
    ("Lucky you! Free gift, act now", 1),
    ("Dinner on Friday at eight?", 0),
    ("Please send the photos from Sunday", 0),
    ("Are you home today?", 0),
    ("Notes for the Monday meeting", 0),
]
`;
export const SPAM: System = {
  id: 'spam', name: 'Spam guard', e: '📬', w: 'forest', lv: 2, color: '#E8573F', live: 'spam', files: { 'mails.py': MAILS },
  pitch: 'A mail filter that learns from 30 mails and then sorts your inbox by itself.', end: 'Your guard is on duty. Write a mail yourself and try to fool it!',
  stages: [
    stage('words.py', 'Cut mails into words', 'A computer can’t compare “FREE!” with “free”. Write `words(text)`: **small letters**, everything that is no letter or digit becomes a space, then a list of words.', `
def words(text):
    «clean = ""
    for c in text.lower():
        clean += c if c.isalnum() else " "
    return clean.split()»
`, [['a simple mail', 'assert words("Hello you") == ["hello", "you"], words("Hello you")'], ['signs vanish', 'assert words("FREE!! Click-here.") == ["free", "click", "here"], words("FREE!! Click-here.")'], ['nothing stays nothing', 'assert words(" ... ") == [], words(" ... ")']], ['Go through `text.lower()` letter by letter. `c.isalnum()` is True for letters and digits.', 'Build a new text with a space instead of every sign, then `.split()`.']),
    stage('learn.py', 'Learn from mails', 'Learning is counting! `learn(mails)` gets pairs (text, 1 or 0). Return a dictionary: **"spam"** and **"ham"** hold how often each word appeared there, **"mails"** the number of [ham, spam] mails.', `
from words import words

def learn(mails):
    model = {"spam": {}, "ham": {}, "mails": [0, 0]}
    «for text, spam in mails:
        model["mails"][spam] += 1
        count = model["spam" if spam else "ham"]
        for w in words(text):
            count[w] = count.get(w, 0) + 1»
    return model
`, [['counts the mails', 'assert learn([("a", 1), ("b", 0), ("c", 0)])["mails"] == [2, 1], learn([("a", 1), ("b", 0), ("c", 0)])["mails"]'], ['counts the words', 'm = learn([("win win now", 1), ("now", 0)])\nassert m["spam"] == {"win": 2, "now": 1} and m["ham"] == {"now": 1}, m'], ['the real mails', 'from mails import MAILS\nm = learn(MAILS)\nassert m["mails"] == [15, 15] and m["spam"]["free"] == 7, m["spam"].get("free")']], ['`for text, spam in mails:` gives you both parts.', 'Choose the right dictionary first: `count = model["spam" if spam else "ham"]`. Then `count[w] = count.get(w, 0) + 1`.']),
    stage('judge.py', 'Judge a new mail', 'Naive Bayes! For each word, add `log(chance in spam / chance in ham)` to a **score**. Chance = (count + 1) / (all words there + V), so nothing is ever zero. Last, squash the score to 0…1.', `
from math import exp, log
from words import words

def score(model, word):
    """How strongly one word points to spam (+) or not (-)."""
    s, h = model["spam"], model["ham"]
    V = len(set(s) | set(h))
    «a = (s.get(word, 0) + 1) / (sum(s.values()) + V)
    b = (h.get(word, 0) + 1) / (sum(h.values()) + V)
    return log(a / b)»

def chance(model, text):
    """The chance that a mail is spam."""
    ham, spam = model["mails"]
    total = log(spam / ham)
    «for w in words(text):
        total += score(model, w)
    return 1 / (1 + exp(-total))»
`, [['spam words are positive', 'from learn import learn\nm = learn([("win now", 1), ("hi mum", 0)])\nassert score(m, "win") > 0 > score(m, "mum"), (score(m, "win"), score(m, "mum"))'], ['the exact number', 'from learn import learn\nm = learn([("win now", 1), ("hi mum", 0)])\nassert near(score(m, "win"), np.log(2)), score(m, "win")'], ['an unknown word is neutral', 'from learn import learn\nm = learn([("win now", 1), ("hi mum", 0)])\nassert near(chance(m, "zebra"), 0.5), chance(m, "zebra")'], ['real mails', 'from learn import learn\nfrom mails import MAILS\nm = learn(MAILS)\nassert chance(m, "free prize, click now") > 0.99, chance(m, "free prize, click now")\nassert chance(m, "see you at the meeting") < 0.1, chance(m, "see you at the meeting")']], ['`s.get(word, 0) + 1` divided by `sum(s.values()) + V`. The same for h, and then `log(a / b)`.', 'In chance: add the score of every word, then `1 / (1 + exp(-total))`.']),
    stage('guard.py', 'Decide and explain', 'A good mail in the bin is worse than spam in the inbox. So `guard` says **"spam"** only from 90% on, otherwise **"inbox"**. And `why` returns the **3 most suspicious words**, worst first.', `
from judge import chance, score
from words import words

def guard(model, text, limit=0.9):
    «return "spam" if chance(model, text) >= limit else "inbox"»

def why(model, text):
    «ws = sorted(set(words(text)))
    ws.sort(key=lambda w: score(model, w), reverse=True)
    return ws[:3]»
`, [['sorts correctly', 'from learn import learn\nfrom mails import MAILS\nm = learn(MAILS)\nassert guard(m, "Win free money now") == "spam" and guard(m, "Dinner on Sunday?") == "inbox"'], ['the limit counts', 'from learn import learn\nfrom mails import MAILS\nm = learn(MAILS)\nassert guard(m, "Dinner on Sunday?", limit=0) == "spam"'], ['it can explain', 'from learn import learn\nfrom mails import MAILS\nm = learn(MAILS)\nw = why(m, "the meeting is free now")\nassert w[0] == "now" and len(w) == 3, w'], ['8 of 8 new mails', 'from learn import learn\nfrom mails import MAILS, TEST\nm = learn(MAILS)\nright = sum((guard(m, t, 0.5) == "spam") == bool(s) for t, s in TEST)\nassert right == 8, f"{right} of 8"']], ['One line is enough: `return "spam" if … else "inbox"`', 'Sort the words by `score(model, w)`, biggest first, and keep `[:3]`.']),
  ],
};
