import { type System, stage } from './kit';
const MAP = `# S start, G goal, # wall, X lava, . floor
MAP = ["S..#....",
       ".#.#.##.",
       ".#...#..",
       ".####..X",
       "......#.",
       ".##X..#.",
       ".#..#...",
       "...#...G"]
`;
export const MAZE: System = {
  id: 'maze', name: 'Maze runner', e: '🐹', w: 'reward', lv: 3, color: '#B7791F', live: 'maze', files: { 'map.py': MAP },
  pitch: 'A hamster that nobody tells the way. It tries, falls into lava, and learns from rewards until it runs perfectly.', end: 'Tap the floor to build walls and lava, then let your hamster learn. Can you make a maze it can’t solve?',
  stages: [
    stage('world.py', 'Build the world', 'A world has rules. `move(rows, place, action)` returns **(new place, reward, done)**. Walls and edges: stay where you are, −1. Floor: −1. Lava `X`: −50, done. Goal `G`: +50, done. A place is (row, column).', `
STEPS = [(-1, 0), (0, 1), (1, 0), (0, -1)]  # up right down left

def find(rows, sign):
    for r, row in enumerate(rows):
        if sign in row:
            return r, row.index(sign)

def move(rows, place, action):
    r = place[0] + STEPS[action][0]
    c = place[1] + STEPS[action][1]
    «inside = 0 <= r < len(rows) and 0 <= c < len(rows[0])
    if not inside or rows[r][c] == "#":
        return place, -1, False
    if rows[r][c] == "X":
        return (r, c), -50, True
    if rows[r][c] == "G":
        return (r, c), 50, True
    return (r, c), -1, False»
`, [['floor', 'assert move(["S.", ".G"], (0, 0), 1) == ((0, 1), -1, False), move(["S.", ".G"], (0, 0), 1)'], ['the edge stops you', 'assert move(["S.", ".G"], (0, 0), 0) == ((0, 0), -1, False), move(["S.", ".G"], (0, 0), 0)\nassert move(["S.", ".G"], (0, 0), 3) == ((0, 0), -1, False), "careful: row[-1] is the last one!"'], ['walls stop you', 'assert move(["S#", ".G"], (0, 0), 1) == ((0, 0), -1, False)'], ['goal and lava', 'assert move(["S.", "XG"], (0, 1), 2) == ((1, 1), 50, True)\nassert move(["S.", "XG"], (0, 0), 2) == ((1, 0), -50, True)']], ['Check the edge first: `0 <= r < len(rows) and 0 <= c < len(rows[0])`. A negative index would silently wrap round.', 'Then one `if` for each sign: `#`, `X`, `G`, and at the end the floor.']),
    stage('choose.py', 'Explore or trust', 'Always doing what looks best means never finding anything better. `choose(q, place, eps)`: with the chance **eps** a random action (0 to 3), otherwise the best known one. Unknown places have the values [0, 0, 0, 0].', `
import random

def values(q, place):
    return q.setdefault(place, [0.0, 0.0, 0.0, 0.0])

def choose(q, place, eps):
    «if random.random() < eps:
        return random.randrange(4)
    v = values(q, place)
    return v.index(max(v))»
`, [['trusts what it knows', 'assert choose({(0, 0): [1, 5, 2, 0]}, (0, 0), 0) == 1'], ['explores everything', 'import random\nrandom.seed(1)\ns = {choose({(0, 0): [1, 5, 2, 0]}, (0, 0), 1) for _ in range(60)}\nassert s == {0, 1, 2, 3}, s'], ['a bit of both', 'import random\nrandom.seed(2)\nn = sum(choose({(0, 0): [1, 5, 2, 0]}, (0, 0), 0.4) == 1 for _ in range(400))\nassert 240 < n < 320, n'], ['new places work', 'assert choose({}, (3, 3), 0) in (0, 1, 2, 3)']], ['`random.random() < eps` is True with the chance eps. Then `random.randrange(4)`.', '`v.index(max(v))` is the place of the biggest value.']),
    stage('learn.py', 'Learn from a step', 'The Q-learning rule. The **target** is the reward, plus 0.95 · the best value of the next place (if it isn’t over). Move the old value a bit towards it: `old + lr · (target − old)`.', `
from choose import values

def update(q, place, action, reward, new, done, lr=0.3):
    «target = reward
    if not done:
        target += 0.95 * max(values(q, new))
    v = values(q, place)
    v[action] += lr * (target - v[action])»
`, [['the end of the road', 'q = {}\nupdate(q, (0, 0), 1, 50, (0, 1), True, 0.5)\nassert near(q[(0, 0)], [0, 25, 0, 0]), q'], ['good news travels back', 'q = {(0, 1): [0, 40, 0, 0]}\nupdate(q, (0, 0), 1, -1, (0, 1), False, 0.5)\nassert near(q[(0, 0)][1], 18.5), q'], ['over means over', 'q = {(0, 1): [0, 40, 0, 0]}\nupdate(q, (0, 0), 1, -50, (0, 1), True, 1)\nassert near(q[(0, 0)][1], -50), q']], ['Start with `target = reward`. Only if it isn’t done, add `0.95 * max(values(q, new))`.', '`v = values(q, place)` is the list itself: changing `v[action]` changes q.']),
    stage('run.py', 'One whole run', '`run(rows, q, eps)`: start at S, choose, move, update, until it’s done or after `most` steps. Return all places you passed, **S included**.', `
from choose import choose
from learn import update
from world import find, move

def run(rows, q, eps=0.2, most=80, lr=0.3):
    place = find(rows, "S")
    path = [place]
    for _ in range(most):
        «a = choose(q, place, eps)
        new, reward, done = move(rows, place, a)
        update(q, place, a, reward, new, done, lr)
        place = new
        path.append(place)
        if done:
            break»
    return path
`, [['starts at S and stops in time', 'p = run(["S..", "...", "..G"], {}, 1, 7)\nassert p[0] == (0, 0) and len(p) <= 8, p'], ['a corridor in 200 runs', 'import random\nrandom.seed(0)\nq = {}\nfor _ in range(200):\n    run(["S...G"], q)\np = run(["S...G"], q, 0)\nassert p == [(0, 0), (0, 1), (0, 2), (0, 3), (0, 4)], p'], ['the real maze', 'import random\nfrom map import MAP\nfrom world import find\nrandom.seed(0)\nq = {}\nfor _ in range(500):\n    run(MAP, q)\np = run(MAP, q, 0)\nassert p[-1] == find(MAP, "G") and len(p) < 24, (p[-1], len(p))']], ['Four lines in the right order: choose, move, update, then go to the new place.', 'Don’t forget `path.append(place)`, and `break` when it’s done.']),
  ],
};
