import { type System, stage } from './kit';
const DATA = `import math
import random

def beat(t):
    """The healthy hum of a wind turbine at the time t."""
    return 50 + 6 * math.sin(t / 5) + random.gauss(0, 1)

def hour(n=120, seed=0):
    random.seed(seed)
    return [beat(t) for t in range(n)]
`;
export const WATCH: System = {
  id: 'watch', name: 'Machine doctor', e: '🌬️', w: 'ship', lv: 3, color: '#0E7490', live: 'watch', files: { 'turbine.py': DATA },
  pitch: 'It listens to a wind turbine day and night, learns what healthy sounds like, and rings before something breaks.', end: 'The turbine is running. Break it with your finger and see how fast your doctor notices!',
  stages: [
    stage('guess.py', 'Guess the next value', 'What should come next? Look for the past moment that looks most like **now**. Compare the last `w` values with every earlier window (sum of squared differences). Return the value that came **after** the best match.', `
def guess(past, w=6):
    now = past[-w:]
    best, found = float("inf"), past[-1]
    for i in range(len(past) - 2 * w):
        «d = sum((a - b) ** 2 for a, b in zip(past[i:i + w], now))
        if d < best:
            best, found = d, past[i + w]»
    return found
`, [['a pattern that repeats', 'assert guess([1, 2, 3, 4] * 5, 3) == 1, guess([1, 2, 3, 4] * 5, 3)'], ['and one step later', 'assert guess([1, 2, 3, 4] * 5 + [1], 3) == 2, guess([1, 2, 3, 4] * 5 + [1], 3)'], ['the real turbine', 'from turbine import hour\nx = hour()\ne = [abs(guess(x[:i]) - x[i]) for i in range(80, 120)]\nassert sum(e) / 40 < 2.5, sum(e) / 40']], ['A window that starts at i: `past[i:i + w]`. Compare with now using zip.', 'If the distance is smaller than the best one so far, remember both: the distance and `past[i + w]`.']),
    stage('strange.py', 'How strange is it?', 'Is an error of 3 a lot? That depends on the usual errors! `strange(errors, e)` returns **(e − median) / spread**, where spread = 1.48 · the median distance from the median. This spread isn’t fooled by single wild values. Never divide by less than 0.1.', `
from statistics import median

def strange(errors, e):
    «m = median(errors)
    spread = 1.48 * median([abs(x - m) for x in errors])
    return (e - m) / max(spread, 0.1)»
`, [['usual is about 0', 'assert near(strange([1, 2, 3], 2), 0), strange([1, 2, 3], 2)'], ['the exact number', 'assert near(strange([1, 2, 3], 6), 4 / 1.48), strange([1, 2, 3], 6)'], ['one wild value fools nobody', 'a, b = strange([1, 2, 3, 2, 1, 2], 9), strange([1, 2, 3, 2, 1, 900], 9)\nassert b > 4, (a, b)'], ['no division by zero', 'assert near(strange([2, 2, 2], 3), 10), strange([2, 2, 2], 3)']], ['`median` is imported already. First m, then the median of all `abs(x - m)`.', '`max(spread, 0.1)` keeps you safe from dividing by zero.']),
    stage('alarm.py', 'Ring at the right time', 'One spike is a hiccup. `Alarm` rings only after **3 strange values in a row** (above `limit`), and it stops only after **5 calm ones in a row**. `step(s)` returns True while it rings.', `
class Alarm:
    def __init__(self, limit=4, need=3, calm=5):
        self.limit, self.need, self.calm = limit, need, calm
        self.bad = self.good = 0
        self.on = False

    def step(self, s):
        «if s > self.limit:
            self.bad, self.good = self.bad + 1, 0
        else:
            self.bad, self.good = 0, self.good + 1
        if self.bad >= self.need:
            self.on = True
        if self.good >= self.calm:
            self.on = False
        return self.on»
`, [['one spike: silence', 'a = Alarm()\nassert [a.step(s) for s in [0, 9, 0, 9, 9, 0]] == [False] * 6'], ['three in a row: ring', 'a = Alarm()\nassert [a.step(s) for s in [9, 9, 9, 9]] == [False, False, True, True]'], ['calms down slowly', 'a = Alarm()\nr = [a.step(s) for s in [9, 9, 9, 0, 0, 0, 0, 0, 0]]\nassert r == [False, False, True, True, True, True, True, False, False], r'], ['a relapse starts the count again', 'a = Alarm()\nr = [a.step(s) for s in [9, 9, 9, 0, 0, 0, 0, 9, 0, 0, 0, 0]]\nassert all(r[2:]), r']], ['Two counters: a strange value raises `self.bad` and sets `self.good` to 0. A calm value does the opposite.', 'After that, two ifs switch `self.on`. Return it at the end.']),
    stage('doctor.py', 'The doctor on duty', 'Put it together. For each new value `x`: guess, error = |x − guess|, how strange, alarm. While it’s strange, **don’t learn from it**: remember the guess instead of x, or the broken machine becomes the new normal!', `
from alarm import Alarm
from guess import guess
from strange import strange

class Doctor:
    def __init__(self, healthy):
        self.past = list(healthy)
        n = len(self.past)
        self.errors = [abs(guess(self.past[:i]) - self.past[i])
                       for i in range(n - 40, n)]
        self.alarm = Alarm()

    def listen(self, x):
        """Returns (guess, how strange, is it ringing?)"""
        «g = guess(self.past)
        s = strange(self.errors, abs(x - g))
        if s > self.alarm.limit:
            self.past.append(g)
        else:
            self.past.append(x)
            self.errors = self.errors[1:] + [abs(x - g)]
        self.past = self.past[-120:]
        return g, s, self.alarm.step(s)»
`, [['healthy: silence', 'import random\nfrom turbine import beat, hour\nd = Doctor(hour())\nrandom.seed(5)\nr = [d.listen(beat(t))[2] for t in range(120, 170)]\nassert not any(r), "rang without a reason"'], ['broken: it rings fast', 'import random\nfrom turbine import beat, hour\nd = Doctor(hour())\nrandom.seed(5)\nr = [d.listen(beat(t) + 14)[2] for t in range(120, 130)]\nassert any(r[:5]), r'], ['it doesn’t get used to it', 'import random\nfrom turbine import beat, hour\nd = Doctor(hour())\nrandom.seed(5)\nr = [d.listen(beat(t) + 14)[2] for t in range(120, 160)]\nassert all(r[5:]), r'], ['back to normal', 'import random\nfrom turbine import beat, hour\nd = Doctor(hour())\nrandom.seed(5)\nfor t in range(120, 135):\n    d.listen(beat(t) + 14)\nr = [d.listen(beat(t))[2] for t in range(135, 155)]\nassert not any(r[-8:]), r']], ['`g = guess(self.past)`, `s = strange(self.errors, abs(x - g))`, and at the end `return g, s, self.alarm.step(s)`', 'If `s > self.alarm.limit`, append g to the past. Otherwise append x, and slide the errors on: `self.errors[1:] + [abs(x - g)]`']),
  ],
};
