"""Synthesises every Computey sound effect from scratch (no samples, no third-party audio).
Run: python3 scripts/make_sounds.py   ->  writes assets/sounds/*.wav
"""
import numpy as np, wave, os
SR = 32000
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def hz(n):  # midi -> Hz
    return 440 * 2 ** ((n - 69) / 12)
def t(d): return np.arange(int(SR * d)) / SR

def bell(n, d=0.5, v=1.0, bright=1.0):
    """Marimba-meets-glass: warm fundamental, quick shimmering partials."""
    x, f = t(d), hz(n)
    y = np.sin(2*np.pi*f*x) * np.exp(-x*7/d*0.8)
    y += .42*bright*np.sin(2*np.pi*f*2.0*x) * np.exp(-x*11/d)
    y += .22*bright*np.sin(2*np.pi*f*3.01*x) * np.exp(-x*16/d)
    y += .12*bright*np.sin(2*np.pi*f*5.02*x) * np.exp(-x*26/d)
    y += .10*np.sin(2*np.pi*f*.5*x) * np.exp(-x*9/d)
    a = int(.003*SR); y[:a] *= np.linspace(0, 1, a)
    return v*y

def pluck(n, d=0.35, v=1.0):
    x, f = t(d), hz(n)
    y = sum(np.sin(2*np.pi*f*k*x)/k**1.6*np.exp(-x*(6+3*k)/d) for k in range(1, 7))
    a = int(.002*SR); y[:a] *= np.linspace(0, 1, a)
    return v*y*.7

def brass(n, d=0.4, v=1.0):
    x, f = t(d), hz(n)
    vib = 1 + .003*np.sin(2*np.pi*5.5*x)
    y = sum(np.sin(2*np.pi*f*k*np.cumsum(vib)/SR)/k**1.25 for k in range(1, 9))
    env = np.minimum(1, x/.025) * np.minimum(1, np.maximum(0, (d-x))/.09)
    return v*.34*y*env

def sweep(f0, f1, d, v=1.0, curve=1.0):
    x = t(d); p = (x/d)**curve
    f = f0*(f1/f0)**p
    y = np.sin(2*np.pi*np.cumsum(f)/SR)
    env = np.minimum(1, x/.006)*np.exp(-x*3.2/d)
    return v*y*env

def noise(d, v=1.0, lo=.05, decay=5):
    x = t(d); n = rng.standard_normal(len(x)); y = np.zeros_like(n); s = 0
    for i, k in enumerate(n):
        s += lo*(k-s); y[i] = s
    return v*y/np.max(np.abs(y))*np.exp(-x*decay/d)

def mix(*parts, tail=.12):
    end = max(int(s*SR)+len(y) for s, y in parts) + int(tail*SR)
    o = np.zeros(end)
    for s, y in parts:
        i = int(s*SR); o[i:i+len(y)] += y
    return o

def room(y, amt=.16):
    o = y.copy()
    for ms, g in ((23, .5), (37, .38), (53, .27), (79, .18), (113, .1)):
        k = int(ms/1000*SR); o[k:] += amt*g*2*y[:-k]
    return o

def save(name, y, peak=.72, rev=.16):
    y = room(y, rev); y = np.tanh(y/np.max(np.abs(y))*1.05); y = y/np.max(np.abs(y))*peak
    f = int(.012*SR); y[-f:] *= np.linspace(1, 0, f)
    with wave.open(os.path.join(OUT, name+'.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y*32767).astype('<i2').tobytes())

# --- answers: the pitch climbs one scale step per combo level
for i, root in enumerate((76, 78, 80, 81, 83)):
    save(f'correct{i+1}', mix((0, bell(root, .26, .75)), (.095, bell(root+7, .55, 1.0)), (.095, bell(root+12, .4, .22+.05*i))))
save('wrong', mix((0, pluck(55, .22, .9)), (0, sweep(210, 150, .2, .5)), (.13, pluck(50, .38, 1.0)), (.13, sweep(165, 105, .3, .6))), peak=.6, rev=.08)
save('combo', mix(*[(i*.055, bell(n, .4, .7+.05*i)) for i, n in enumerate((79, 83, 86, 91, 95))]))
# --- interface
save('tap', mix((0, sweep(900, 520, .05, 1)), tail=.01), peak=.34, rev=0)
save('select', mix((0, sweep(480, 880, .07, 1)), (0, pluck(84, .07, .3)), tail=.02), peak=.4, rev=.05)
save('match', mix((0, bell(84, .2, .8)), (.05, bell(91, .3, .8))), peak=.55)
save('tick', mix((0, bell(96, .06, 1)), tail=.01), peak=.28, rev=0)
save('whoosh', mix((0, noise(.32, 1, .22, 3)*np.sin(np.linspace(0, np.pi, int(SR*.32)))), tail=.02), peak=.3)
# --- rewards
save('gem', mix((0, bell(88, .12, .8)), (.07, bell(95, .55, 1))), peak=.6)
save('heart', mix((0, sweep(520, 190, .3, 1, .7)), (.05, pluck(48, .3, .5))), peak=.55)
save('heal', mix((0, sweep(300, 760, .25, .7)), (.14, bell(84, .4, .8)), (.2, bell(88, .4, .7))), peak=.6)
save('unlock', mix((0, noise(.06, .5, .5, 6)), (.06, bell(72, .3, .8)), (.15, bell(79, .3, .8)), (.24, bell(84, .7, 1))))
save('chest', mix((0, noise(.18, .5, .12, 3)), (.12, sweep(220, 330, .16, .4)), *[(.3+i*.05, bell(n, .5, .6)) for i, n in enumerate((76, 81, 83, 88, 93, 95))]))
save('streak', mix((0, noise(.5, .55, .1, 4)), (.02, sweep(180, 700, .4, .4)), (.3, brass(67, .3, .7)), (.3, brass(71, .3, .6)), (.3, brass(74, .3, .6)), (.48, brass(79, .6, .8)), (.48, bell(91, .7, .7))))
F = lambda s, ns, d, v=.6: [(s, brass(n, d, v)) for n in ns] + [(s, bell(ns[-1]+12, d+.25, .45))]
save('complete', mix(*F(0, (60, 64, 67), .13), *F(.14, (60, 64, 67), .13), *F(.28, (65, 69, 72), .24), *F(.54, (67, 72, 76), .75, .7), *[(.62+i*.06, bell(n, .5, .35)) for i, n in enumerate((84, 88, 91, 96))]))
save('perfect', mix(*F(0, (60, 64, 67), .11), *F(.12, (62, 65, 69), .11), *F(.24, (64, 67, 72), .11), *F(.36, (65, 69, 74), .22), *F(.6, (67, 72, 76, 79), 1.0, .62), *[(.66+i*.05, bell(n, .6, .35)) for i, n in enumerate((84, 88, 91, 96, 100, 103))]))
save('levelup', mix(*[(i*.075, pluck(n, .3, .8)) for i, n in enumerate((60, 64, 67, 72, 76, 79))], *F(.47, (72, 76, 79, 84), .8, .5)))
# --- boss battles
save('boss', mix((0, brass(43, .34, .9)), (0, brass(50, .34, .6)), (.38, brass(42, .34, .9)), (.38, brass(49, .34, .6)), (.76, brass(41, .8, 1)), (.76, brass(47, .8, .7)), (.76, noise(.5, .5, .05, 4))), peak=.62)
save('hit', mix((0, noise(.12, .9, .35, 6)), (0, sweep(420, 90, .2, .9)), (.05, bell(79, .3, .5))), peak=.65)
save('win', mix(*F(0, (55, 62, 67), .16), *F(.18, (55, 62, 67), .08), *F(.28, (57, 64, 69), .16), *F(.46, (59, 66, 71), .16), *F(.66, (60, 67, 72, 76), 1.2, .62), *[(.72+i*.06, bell(n, .7, .32)) for i, n in enumerate((84, 91, 96, 100, 103, 108))]))
print(len(os.listdir(OUT)), 'sounds,', sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))//1024, 'KB')
