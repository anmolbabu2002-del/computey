"""Builds assets/fonts/ComputeySigns.ttf: small raised and lowered letters and a few maths signs that our
heading font lacks, drawn from Fredoka's own letters so they match. Needs fontTools. Fredoka is under the SIL OFL."""
import math, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

src = TTFont('node_modules/@expo-google-fonts/fredoka/700Bold/Fredoka_700Bold.ttf')
gs, cmap, hm = src.getGlyphSet(), src.getBestCmap(), src['hmtx']
upm, os2, hh = src['head'].unitsPerEm, src['OS/2'], src['hhea']
xh, cap = os2.sxHeight, os2.sCapHeight
glyphs, adv, cm = {'.notdef': TTGlyphPen(None).glyph()}, {'.notdef': (upm // 2, 0)}, {}

def add(ch, parts, width):
    """parts: (letter, scale, x, y) or a function that draws."""
    pen = TTGlyphPen(None)
    for p in parts:
        if callable(p): p(pen)
        else:
            c, k, x, y = p
            gs[cmap[ord(c)]].draw(TransformPen(pen, (k, 0, 0, k, x, y)))
    n = 'u%04X' % ord(ch); glyphs[n] = pen.glyph(); adv[n] = (round(width), 0); cm[ord(ch)] = n

w = lambda c: hm[cmap[ord(c)]][0]
def small(ch, base, k, y): add(ch, [(base, k, 0, y)], w(base) * k)
K = .62; UP = cap - cap * K + 90; DOWN = -cap * .2
for ch, b in zip('⁰¹²³⁴⁵⁶⁷⁸⁹ᵀ', '0123456789T'): small(ch, b, K, UP)
for ch, b in zip('⁽⁾', '()'): small(ch, b, K, UP + 30)
for ch, b in zip('⁻⁺', '−+'): small(ch, b, K, UP + 10)
for ch, b in zip('ˣⁿᵃ', 'xna'): small(ch, b, K * 1.06, cap - xh * K * 1.06 + 90)
for ch, b in zip('₀₁₂₃₄₅₆₇₈₉₊₋', '0123456789+−'): small(ch, b, K, DOWN)
for ch, b in zip('ᵢⱼₙₖₜ', 'ijnkt'): small(ch, b, K * 1.06, DOWN)

def poly(pts, rev=False):
    pts = pts[::-1] if rev else pts
    def f(pen):
        pen.moveTo(tuple(map(round, pts[0]))); [pen.lineTo(tuple(map(round, p))) for p in pts[1:]]; pen.closePath()
    return f
circle = lambda cx, cy, r, rev=False: poly([(cx + r * math.cos(-t * math.tau / 40), cy + r * math.sin(-t * math.tau / 40)) for t in range(40)], rev)
def bar(x0, y0, x1, y1, t):
    """A line with round ends."""
    a = math.atan2(y1 - y0, x1 - x0); r = t / 2; p = []
    for (cx, cy), s in (((x1, y1), a + math.pi / 2), ((x0, y0), a - math.pi / 2)): p += [(cx + r * math.cos(s - i * math.pi / 10), cy + r * math.sin(s - i * math.pi / 10)) for i in range(11)]
    return poly(p)
T = upm * .105
for ch, n, d in (('⅛', '1', '8'), ('⅔', '2', '3')):
    k = .56; a = w(n) * k; x = a + cap * .3
    add(ch, [(n, k, 0, cap * (1 - k)), bar(a - cap * .02, 0, a + cap * .34, cap, T * .72), (d, k, x, 0)], x + w(d) * k)
s = upm * .66; m = upm * .06; c = cap / 2
add('⊙', [circle(m + s / 2, c, s / 2), circle(m + s / 2, c, s / 2 - T * .8, True), circle(m + s / 2, c, T * .72)], s + 2 * m)
add('⊕', [circle(m + s / 2, c, s / 2), circle(m + s / 2, c, s / 2 - T * .8, True), bar(m + T, c, m + s - T, c, T * .8), bar(m + s / 2, c - s / 2 + T, m + s / 2, c + s / 2 - T, T * .8)], s + 2 * m)
t = T / 2; W = upm * .6
add('∇', [bar(m + t, cap - t, m + W - t, cap - t, T), bar(m + W - t, cap - t, m + W / 2, t, T), bar(m + W / 2, t, m + t, cap - t, T)], W + 2 * m)
def cup(up):
    r = W / 2 - t; cx = m + W / 2; p = lambda a, q: (cx + q * math.cos(a), (t + r if up else cap - t - r) + (-1 if up else 1) * q * math.sin(a))
    arc = [bar(*p(i * math.pi / 16, r), *p((i + 1) * math.pi / 16, r), T) for i in range(16)]; e = cap - t if up else t; y = t + r if up else cap - t - r
    return arc + [bar(cx - r, y, cx - r, e, T), bar(cx + r, y, cx + r, e, T)]
add('∪', cup(True), W + 2 * m); add('∩', cup(False), W + 2 * m)
add('‖', [bar(m * 2, -60, m * 2, cap + 60, T * .8), bar(m * 2 + T * 1.9, -60, m * 2 + T * 1.9, cap + 60, T * .8)], m * 4 + T * 1.9)
add('′', [bar(m * 1.6, cap * .72, m * 1.6 + 60, cap + 40, T * .82)], m * 3.4 + 40)
add('″', [bar(m * 1.6 + i * T * 1.55, cap * .72, m * 1.6 + 60 + i * T * 1.55, cap + 40, T * .82) for i in (0, 1)], m * 3.4 + 40 + T * 1.55)

fb = FontBuilder(upm, isTTF=True); fb.setupGlyphOrder(list(glyphs)); fb.setupCharacterMap(cm); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(adv)
fb.setupHorizontalHeader(ascent=hh.ascent, descent=hh.descent, lineGap=hh.lineGap)
fb.setupNameTable({'familyName': 'Computey Signs', 'styleName': 'Regular', 'psName': 'ComputeySigns', 'copyright': 'Based on Fredoka, Copyright 2016 The Fredoka Project Authors. SIL Open Font License 1.1.'})
fb.setupOS2(sTypoAscender=os2.sTypoAscender, sTypoDescender=os2.sTypoDescender, sTypoLineGap=os2.sTypoLineGap, usWinAscent=os2.usWinAscent, usWinDescent=os2.usWinDescent); fb.setupPost()
fb.save('assets/fonts/ComputeySigns.ttf'); print(len(cm), 'signs', ''.join(map(chr, cm)))
