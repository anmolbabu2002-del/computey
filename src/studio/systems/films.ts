import { type System, stage } from './kit';
const DATA = `# Stars from 1 to 5, 0 means: not seen yet.
FILMS = ["Moon Pirates", "Robot Summer", "Star Diner", "Laser Cats",
         "Rainy Paris", "Two Letters", "The Bakery", "Slow Dance",
         "Cellar Door", "Night Bus", "The Twins", "Cold Lake"]
KIND = ["space", "space", "space", "space", "love", "love", "love",
        "love", "scary", "scary", "scary", "scary"]
#         space       love        scary
PEOPLE = [
    [5, 4, 5, 0, 1, 2, 0, 1, 3, 0, 2, 3],
    [4, 5, 0, 5, 2, 0, 1, 1, 2, 3, 0, 2],
    [5, 0, 4, 5, 0, 1, 2, 2, 0, 2, 3, 3],
    [0, 5, 5, 4, 1, 1, 0, 2, 3, 2, 2, 0],
    [1, 2, 0, 1, 5, 4, 5, 0, 1, 1, 0, 2],
    [2, 0, 1, 1, 4, 5, 0, 5, 0, 1, 2, 1],
    [0, 1, 2, 2, 5, 0, 5, 4, 2, 0, 1, 1],
    [1, 1, 1, 0, 0, 5, 4, 5, 1, 2, 1, 0],
    [3, 2, 0, 2, 1, 0, 2, 1, 5, 5, 4, 0],
    [2, 0, 3, 3, 0, 1, 1, 2, 4, 5, 0, 5],
    [0, 3, 2, 2, 2, 1, 0, 1, 5, 0, 5, 4],
    [3, 2, 2, 0, 1, 2, 1, 0, 0, 4, 5, 5],
]
`;
export const FILMS: System = {
  id: 'films', name: 'Film matcher', e: '🍿', w: 'forest', lv: 2, color: '#C9366B', live: 'films', files: { 'films.py': DATA },
  pitch: 'Rate a few films and it finds people with your taste. The idea that made Netflix and Spotify.', end: 'Curtain up! Rate some films and see what your own matcher suggests.',
  stages: [
    stage('taste.py', 'Take off the mean', 'One person gives 5 stars to everything, another never more than 3. Make them comparable: `centre(r)` takes the **mean of the seen films** off each seen film. Unseen films (0) stay 0.', `
import numpy as np

def centre(r):
    r = np.array(r, dtype=float)
    seen = r > 0
    «if seen.any():
        r[seen] -= r[seen].mean()
    return r»
`, [['the mean goes', 'assert near(centre([5, 3, 1]), [2, 0, -2]), centre([5, 3, 1])'], ['unseen stays 0', 'assert near(centre([4, 0, 2]), [1, 0, -1]), centre([4, 0, 2])'], ['nothing seen', 'assert near(centre([0, 0]), [0, 0]), centre([0, 0])']], ['`r[seen]` picks only the seen films. Take off their mean: `r[seen] -= r[seen].mean()`', 'If nobody rated anything, the mean of nothing is nan. Check `if seen.any():` first.']),
    stage('twins.py', 'Find taste twins', '`alike(a, b)` is the **cosine** of two centred rows (0 if one of them is all zeros). `twins(me, people, k)` returns the places of the k most alike people, best first.', `
import numpy as np
from taste import centre

def alike(a, b):
    a, b = centre(a), centre(b)
    «size = np.linalg.norm(a) * np.linalg.norm(b)
    return float(a @ b / size) if size else 0.0»

def twins(me, people, k=3):
    «s = [alike(me, p) for p in people]
    return sorted(range(len(s)), key=lambda i: -s[i])[:k]»
`, [['same taste is 1', 'assert near(alike([5, 1, 3], [4, 2, 3]), 1), alike([5, 1, 3], [4, 2, 3])'], ['opposite taste is −1', 'assert near(alike([5, 1], [1, 5]), -1), alike([5, 1], [1, 5])'], ['no opinion is 0', 'assert near(alike([3, 3], [5, 1]), 0), alike([3, 3], [5, 1])'], ['a space fan finds space fans', 'from films import PEOPLE\nt = twins([5, 5, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0], PEOPLE, 4)\nassert sorted(t) == [0, 1, 2, 3], t']], ['Cosine: `a @ b` divided by both lengths. Guard against dividing by 0.', 'Work out all scores in a list, then sort the **places**: `sorted(range(len(s)), key=lambda i: -s[i])`']),
    stage('guess.py', 'Guess the stars', '`guess(me, people, film, k)`: take the k best twins **who saw this film**. Weighted mean of their centred stars (weight = how alike), added to your own mean. Nobody left? Then just your mean.', `
import numpy as np
from taste import centre
from twins import alike

def guess(me, people, film, k=4):
    me = np.array(me, dtype=float)
    mine = me[me > 0].mean() if (me > 0).any() else 3.0
    ps = [(alike(me, p), centre(p)[film]) for p in people
          if p[film] > 0]
    «ps = [q for q in sorted(ps, reverse=True)[:k] if q[0] > 0]
    if not ps:
        return mine
    total = sum(w * r for w, r in ps) / sum(w for w, r in ps)
    return float(np.clip(mine + total, 1, 5))»
`, [['one twin', 'assert near(guess([5, 1, 0], [[5, 1, 3]], 2), 3), guess([5, 1, 0], [[5, 1, 3]], 2)'], ['people who disagree don’t count', 'assert near(guess([5, 1, 0], [[1, 5, 5]], 2), 3), guess([5, 1, 0], [[1, 5, 5]], 2)'], ['between 1 and 5', 'from films import PEOPLE\nme = [5, 5, 0, 0, 5, 0, 0, 0, 1, 0, 0, 0]\nassert all(1 <= guess(me, PEOPLE, f) <= 5 for f in range(12))'], ['a space fan loves Laser Cats', 'from films import PEOPLE\nme = [5, 5, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0]\na, b = guess(me, PEOPLE, 3), guess(me, PEOPLE, 6)\nassert a > 4 and b < 2.5, (a, b)']], ['`sorted(ps, reverse=True)[:k]` gives the most alike people first. Throw away weights that are not above 0.', 'Weighted mean: `sum(w * r) / sum(w)`. Then `np.clip(mine + total, 1, 5)`.']),
    stage('recommend.py', 'Recommend', 'The last piece: `recommend(me, n)` guesses **every film you haven’t seen** and returns the n best as pairs (film number, guess), best first.', `
from films import FILMS, PEOPLE
from guess import guess

def recommend(me, n=3):
    «new = [(f, guess(me, PEOPLE, f)) for f in range(len(FILMS))
           if me[f] == 0]
    new.sort(key=lambda p: -p[1])
    return new[:n]»
`, [['only new films', 'me = [5, 5, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0]\nassert all(me[f] == 0 for f, _ in recommend(me, 9)), recommend(me, 9)'], ['best first', 'r = recommend([5, 5, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0], 3)\nassert len(r) == 3 and r[0][1] >= r[1][1] >= r[2][1], r'], ['a love story fan', 'from films import KIND\nr = recommend([1, 0, 0, 0, 5, 5, 0, 0, 1, 0, 0, 0], 2)\nassert [KIND[f] for f, _ in r] == ["love", "love"], r']], ['A list of pairs: `(f, guess(me, PEOPLE, f))` for every f with `me[f] == 0`.', 'Sort by the second part, biggest first: `new.sort(key=lambda p: -p[1])`']),
  ],
};
