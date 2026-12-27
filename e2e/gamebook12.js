// Scripts that play the lessons of World 11 like a person: wrong first, then right.
const go = async (c, ms = 9000) => { await c.see('go', ms); await c.wait(500); await c.shot(); await c.tap('go'); await c.wait(500); };
const taps = async (c, ids, ms = 200) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
/** wrong answer, photo, right answer */
const wr = async (c, a, b, ms = 300) => { await c.tap(a); await c.wait(ms); await c.shot(); await c.tap(b); await c.wait(ms); };
const swipe = async (c, d, ms = 700) => { await c.see('swipe'); await c.wait(350); const b = await c.box('swipe'); await c.path([[b.x, b.y], [b.x + d * b.w * .85, b.y]], 16, 6); await c.wait(ms); };
/** a line across the board, in fractions of it */
const line = async (c, pts, n = 10, ms = 6) => { const b = await c.board(); await c.path(pts.map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), n, ms); };
const poke = async (c, x, y) => line(c, [[x, y], [x + .002, y]]);
const small = async c => (await c.board()).h < 600;
const near2 = (K, c) => K.map(([x, y]) => (Math.hypot(x - c[0][0], y - c[0][1]) < Math.hypot(x - c[1][0], y - c[1][1]) ? 0 : 1));
const steps = async (c, ids, ms = 500) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
module.exports = {
  'a-picture-is-a-grid': async c => {
    await c.shot(); await steps(c, ['dive', 'dive'], 600); await c.shot(); await c.tap('dive'); await c.wait(1200); await c.shot(); await c.wait(900); await wr(c, 'count-56', 'count-784', 700); await go(c);
    await c.tap('lamp-2'); await c.wait(300); await c.shot(); await taps(c, ['lamp-2', 'lamp-0', 'lamp-1']); await c.shot(); await c.wait(1400); await taps(c, ['lamp-1', 'lamp-2']); await c.shot(); await c.wait(1400); await taps(c, ['lamp-0', 'lamp-1', 'lamp-2']); await c.shot(); await c.wait(1400); await wr(c, 'rgb-10,000', 'rgb-30,000', 700); await go(c);
    await c.shot(); await c.tap('mess'); await c.wait(500); await c.shot(); await c.tap('mess'); await c.wait(1900); await wr(c, 'know-How bright they are', 'know-Which pixels are neighbours', 700); await go(c);
  },
  'the-sliding-window': async c => {
    await line(c, [[.25, .4], [.75, .4], [.75, .45], [.25, .45]], 14); await c.shot(); for (let y = .34; y < .66 && (await c.has('where-Where its pattern is')) === false; y += .035) await line(c, [[.18, y], [.82, y]], 14); await c.wait(1500); await wr(c, 'where-Where it’s darkest', 'where-Where its pattern is', 700); await go(c);
    await taps(c, ['mul-0', 'mul-1', 'mul-2', 'mul-3', 'mul-4']); await c.shot(); await taps(c, ['mul-5', 'mul-6', 'mul-7', 'mul-8']); await c.wait(1300); await c.shot(); await c.tap('wall'); await c.wait(400); await wr(c, 'wall-45', 'wall-0', 700); await go(c);
    await wr(c, 'map-0', 'map-4', 400); await c.shot(); await c.wait(900); await c.tap('map-6'); await c.wait(1200); await c.tap('map-2'); await c.wait(1200); await wr(c, 'w5-10', 'w5-25', 700); await go(c);
  },
  'edges-blurs-sharpening': async c => {
    await c.shot(); await wr(c, 'filter-1', 'filter-0', 500); await c.shot(); await c.wait(1300); await c.tap('filter-1'); await c.wait(400); await c.shot(); await c.wait(1300); await c.tap('filter-2'); await c.wait(400); await c.shot(); await c.wait(1300); await go(c);
    await wr(c, 'glass-0', 'glass-1', 500); await c.shot(); await c.wait(1300); await c.tap('glass-0'); await c.wait(1700); await go(c);
    await c.shot(); await c.tap('learn'); await c.wait(1100); await c.shot(); await c.see('who-Training', 25000); await wr(c, 'who-An expert', 'who-Training', 700); await go(c);
  },
  'padding-and-stride': async c => {
    await c.tap('land-0'); await c.wait(400); await c.shot(); await taps(c, ['land-1', 'land-2', 'land-3']); await c.shot(); await taps(c, ['land-4', 'land-5']); await c.wait(1400); await go(c);
    await c.shot(); await steps(c, ['side-0', 'side-1', 'side-2', 'side-3'], 350); await c.wait(1300); await wr(c, 'one-0', 'one-1', 700); await go(c);
    await wr(c, 'hop-2', 'hop-3', 400); await c.shot(); await steps(c, ['hop-5', 'hop-7'], 400); await c.wait(1400); await wr(c, 'half-Add padding 2', 'half-Use stride 2', 700); await go(c);
    await wr(c, 'bite0-12', 'bite0-6', 900); await c.tap('bite1-3'); await c.wait(900); await c.tap('bite2-4'); await c.wait(900); await wr(c, 'own-5', 'own-7', 700); await go(c);
  },
  'pooling': async c => {
    await wr(c, 'sumo-00', 'sumo-01', 400); await steps(c, ['sumo-12', 'sumo-20', 'sumo-23'], 400); await c.wait(1300); await wr(c, 'w32-30', 'w32-16', 700); await go(c);
    await wr(c, 'rice-8', 'rice-5', 900); await c.shot(); await c.wait(1900); await wr(c, 'learn-4', 'learn-None', 700); await go(c);
    await c.tap('fly-05'); await c.wait(300); await c.shot(); await steps(c, ['fly-23', 'fly-32', 'fly-33'], 300); await c.shot(); await c.wait(1300); await wr(c, 'box-Saying “there’s a cat”', 'box-Drawing a box around the cat', 700); await go(c);
  },
  'many-channels': async c => {
    await wr(c, 'knife-1', 'knife-3', 400); await c.shot(); await c.wait(1100); await c.tap('knife-5'); await c.wait(1600); await wr(c, 'out-3', 'out-128', 700); await go(c);
    await c.tap('mix-0'); await c.wait(300); await c.shot(); await c.tap('mix-1'); await c.wait(300); await c.shot(); await c.tap('mix-2'); await c.wait(1900); await wr(c, 'around-Yes', 'around-No', 700); await go(c);
    await c.shot(); await steps(c, ['full', 'sep'], 500); await c.shot(); await c.tap('sep'); await c.wait(1900); await wr(c, 'use-On a supercomputer only', 'use-On a phone or drone', 700); await go(c);
  },
  'building-a-cnn': async c => {
    await wr(c, 'part-decide', 'part-look', 600); await c.shot(); await c.tap('part-bend'); await c.wait(600); await c.shot(); await c.tap('part-shrink'); await c.wait(600); await c.shot(); await steps(c, ['part-look', 'part-bend'], 600); await c.shot(); await steps(c, ['part-shrink'], 600); await c.shot(); await c.tap('part-decide'); await c.wait(700); await go(c);
    await steps(c, ['floor-1', 'floor-2'], 400); await c.shot(); await steps(c, ['floor-3', 'floor-4'], 400); await c.wait(1300); await wr(c, 'two-More weights, same view', 'two-Fewer weights, one more bend', 700); await go(c);
    await c.shot(); await c.tap('unroll'); await c.wait(1200); await c.shot(); await c.wait(2100); await wr(c, 'len-40', 'len-512', 700); await go(c);
  },
  'the-hall-of-fame': async c => {
    await wr(c, 'lab-cat', 'lab-dog', 400); await steps(c, ['lab-ladybird', 'lab-fish', 'lab-mushroom'], 400); await c.shot(); await c.tap('lab-cat'); await c.wait(1500); await wr(c, 'year-4', 'year-2', 600); await go(c);
    await c.tap('net-3'); await c.wait(300); await steps(c, ['net-1'], 300); await c.shot(); await steps(c, ['net-2'], 300); await c.shot(); await c.tap('net-3'); await c.wait(400); await c.shot(); await c.wait(1500); await wr(c, 'why-Labels are missing', 'why-Things come in all sizes', 700); await go(c);
    await wr(c, 'por-1', 'por-3', 600); await steps(c, ['por-0', 'por-1', 'por-2'], 600); await go(c);
    await taps(c, Array(6).fill('water-0')); await c.wait(900); await c.shot(); await c.wait(1700); await taps(c, ['water-0', 'water-1', 'water-2', 'water-0', 'water-1', 'water-2']); await c.shot(); await c.wait(1600); await wr(c, 'use-Only deeper', 'use-All three in balance', 700); await go(c);
  },
  'smarter-blocks': async c => {
    await steps(c, ['layer-3', 'layer-2'], 300); await c.shot(); await steps(c, ['layer-1', 'layer-0'], 300); await c.wait(1400); await wr(c, 'eight-8', 'eight-7', 700); await go(c);
    await c.shot(); await taps(c, ['up-0', 'down-1', 'up-2']); await c.shot(); await c.tap('down-3'); await c.wait(1700); await wr(c, 'what-Each pixel', 'what-Each channel', 700); await go(c);
    await taps(c, ['pump', 'pump']); await c.shot(); await taps(c, ['pump', 'pump', 'pump']); await c.wait(1200); await wr(c, 'mid-22', 'mid-96', 700); await go(c);
    await steps(c, ['part-0', 'part-1'], 400); await c.shot(); await steps(c, ['part-2', 'part-3'], 400); await c.wait(1600); await wr(c, 'show-Convolutions are finished', 'show-Training tricks matter a lot', 700); await go(c);
  },
  'transfer-learning': async c => {
    const y = (await small(c)) ? [.38, .58] : [.33, .54]; await c.drag('head', .5, y[1]); await c.wait(400); await c.shot(); await c.drag('head', .5, y[0]); await c.wait(500); await c.shot(); await c.wait(1100); await wr(c, 'xray-No, start from zero', 'xray-Yes, edges are edges', 700); await go(c);
    await c.tap('train'); await c.wait(400); await c.shot(); await c.wait(1700); await taps(c, ['lock-1', 'lock-2', 'lock-3']); await c.shot(); await c.tap('train'); await c.wait(1700); await wr(c, 'many-11 million', 'many-2,565', 700); await go(c);
    await c.tap('tool-0'); await c.wait(300); await c.shot(); await c.wait(1700); await steps(c, Array(4).fill('tool-1'), 350); await c.wait(1300); await wr(c, 'why-To save electricity', 'why-To keep what it knows', 700); await go(c);
    await swipe(c, 1); await c.wait(400); await c.shot(); await swipe(c, -1); await swipe(c, 1); await c.shot(); await swipe(c, -1); await swipe(c, 1); await c.wait(500); await go(c);
  },
  'trickier-practice-pictures': async c => {
    const y = (await small(c)) ? .36 : .31; await line(c, [[.25, y], [.4, y + .08]]); await c.wait(300); await c.shot(); const b = await c.board(), w = Math.min(b.w * .7, b.h * (b.h < 600 ? .36 : .38)) / 24, x0 = b.w / 2 - 12 * w, y0 = b.h * (b.h < 600 ? .34 : .29); await line(c, [[(x0 + 11.5 * w) / b.w, (y0 + 11.5 * w) / b.h], [(x0 + 22.5 * w) / b.w, (y0 + 22.5 * w) / b.h]]); await c.wait(500); await c.shot(); await c.wait(1300); await wr(c, 'lab-25%', 'lab-75%', 700); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('lever'); await c.wait(1200); await c.shot(); } await c.wait(1200); await wr(c, 'set-14', 'set-2', 700); await go(c);
    await taps(c, ['view-0', 'view-1']); await c.shot(); await c.tap('view-2'); await c.wait(1100); await wr(c, 'mean-225%', 'mean-75%', 900); await wr(c, 'cost-4 times the training', 'cost-4 times the computing', 700); await go(c);
  },
  'object-detection': async c => {
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w - 24, b.h * (sm ? .46 : .48)), x0 = b.w / 2 - w / 2, y0 = b.h * (sm ? .33 : .28), P = (a, d) => [(x0 + a * w) / b.w, (y0 + d * w) / b.h];
    await c.shot(); await line(c, [P(.5, .2), P(.95, .7)], 14); await c.wait(400); await c.shot(); await line(c, [P(.17, .42), P(.55, .81)], 14); await c.shot(); await c.wait(1900); await wr(c, 'four-2', 'four-4', 700); await go(c);
    await wr(c, 'tile-0', 'tile-1'); await taps(c, ['tile-2', 'tile-5', 'tile-6']); await c.shot(); await c.wait(1000); await taps(c, [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'tile-' + i)); await c.shot(); await c.wait(900); await wr(c, 'half-2', 'half-0.5', 700); await go(c);
    await wr(c, 'missed', 'found', 600); await c.shot(); await taps(c, ['missed', 'found'], 600); await c.shot(); await taps(c, ['missed', 'found'], 600); await c.wait(900); await wr(c, 'at-How sure the model is', 'at-The IoU a box needs', 700); await go(c);
  },
  'one-look-is-enough': async c => {
    await c.shot(); await taps(c, [0, 1, 2, 3, 4, 5].map(i => 'spot-' + i)); await c.shot(); await c.wait(1100); await c.tap('flash'); await c.wait(600); await c.shot(); await c.wait(1500); await wr(c, 'slow-It sees no colours', 'slow-It checks every proposal', 900);
    await wr(c, 'frame-wide', 'frame-tall', 400); await c.shot(); await c.wait(1300); await wr(c, 'frame-tall', 'frame-wide', 400); await c.wait(1400); await c.tap('frame-square'); await c.wait(1500); await go(c);
    await c.shot(); await wr(c, 'box-3', 'box-0', 800); await c.shot(); await c.tap('box-3'); await c.wait(900); await c.shot(); await c.wait(1200); await wr(c, 'hug-One is out of focus', 'hug-Their boxes overlap a lot', 700); await go(c);
  },
  'pixel-by-pixel': async c => {
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w - 24, b.h * (sm ? .46 : .5)), x0 = b.w / 2 - w / 2, y0 = b.h * (sm ? .31 : .27), P = (a, d) => [(x0 + a * w) / b.w, (y0 + d * w) / b.h];
    await c.shot(); for (const [k, r] of [[1, [.2, .3, .4, .5, .6, .7, .8]], [0, [.05, .17, .3, .42, .55, .67]], [2, [.8, .92]]]) { await c.tap('crayon-' + k); if (k === 1) { await line(c, [P(.05, .05), P(.3, .05)], 8); await c.wait(200); await c.shot(); } for (const y of r) await line(c, [P(.03, y), P(.97, y)], 9); await c.wait(300); await c.shot(); }
    await c.wait(900); await go(c); await c.shot(); await c.tap('stamp'); await c.wait(500); await wr(c, 'lazy-It took too long', 'lazy-It missed the only tumour', 700); await go(c);
    await c.shot(); await taps(c, [0, 1, 2, 3, 4].map(i => 'sheep-' + i)); await c.shot(); await c.wait(1500); await wr(c, 'cells-Semantic', 'cells-Instance', 700); await go(c);
  },
  'masks-with-sharp-edges': async c => {
    await c.shot(); await steps(c, ['sub', 'sub'], 400); await c.shot(); await steps(c, ['sub', 'sub'], 500); await c.shot(); await taps(c, ['rope-0', 'rope-2'], 400); await c.shot(); await steps(c, ['rope-1', 'rope-0'], 500); await c.shot(); await c.wait(1300); await wr(c, 'ropes-The name of the cat', 'ropes-The fine details', 700); await go(c);
    const y = await small(c) ? .64 : .59; await c.shot(); await c.drag('num-0', .31, y); await c.wait(400); await c.shot(); await c.drag('num-1', .31, y); await c.drag('num-0', .6, y); await c.drag('num-2', .85, y); await c.shot(); await c.wait(1200); await wr(c, 'val-1.6', 'val-0.8', 700); await go(c);
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w - 24, b.h * .48), P = (a, d) => [(b.w / 2 - w / 2 + a * w) / b.w, (b.h * (sm ? .31 : .27) + d * w) / b.h];
    await c.shot(); await poke(c, ...P(.55, .08)); await c.wait(300); await c.shot(); await poke(c, ...P(.27, .76)); await c.wait(500); await c.shot(); await poke(c, ...P(.3, .2)); await c.wait(400); await poke(c, ...P(.74, .58)); await c.wait(400); await c.shot(); await c.wait(1500); await wr(c, 'new-Only works for cats', 'new-Outlines things it can’t name', 700); await go(c);
  },
  'boxes-at-every-size': async c => {
    await c.shot(); await wr(c, 'map-2', 'map-0', 700); await c.wait(1100); await c.shot(); await c.tap('map-1'); await c.wait(1300); await c.tap('map-2'); await c.wait(500); await c.shot(); await c.wait(1100); await wr(c, 'small-The coarsest map', 'small-The finest map', 700); await go(c);
    await c.shot(); await c.tap('cut-0'); await c.wait(700); await c.shot(); await c.tap('cut-1'); await c.wait(700); await c.shot(); await c.wait(1300); await wr(c, 'round-It took far too long', 'round-Outlines were some pixels off', 700); await go(c);
    await c.shot(); await taps(c, ['guest-0', 'q-1', 'guest-0', 'q-3', 'guest-0'], 350); await c.shot(); await taps(c, ['guest-1', 'q-0', 'guest-2'], 350); await c.wait(1500); await wr(c, 'nms-Labelled photos', 'nms-Cleaning up double boxes', 700); await go(c);
    await c.shot(); await wr(c, 'st-0', 'st-1', 400); await taps(c, ['st-2', 'st-4'], 400); await c.shot(); await c.wait(1300); await wr(c, 'own-The sky', 'own-Each car', 700); await go(c);
  },
  'pixel-magic': async c => {
    const b = await c.board(), sm = b.h < 600, z = Math.min(Math.min(b.w * .075, b.h * .042) * 1.3, b.w * .092), w = Math.min(b.w * .5, b.h * .34), x0 = b.w * .04, yS = b.h * (sm ? .35 : .31) + w / 2 - z * 2, P = (i, j) => [(x0 + (j + .5) * z) / b.w, (yS + (i + .5) * z) / b.h];
    await c.shot(); await poke(c, ...P(0, 1)); await c.wait(300); await c.shot(); await poke(c, ...P(0, 3)); for (const r of [1, 2, 3]) await line(c, [P(r, 0), P(r, 3)], 6); await c.wait(300); await c.shot(); await c.wait(1300); await wr(c, 'wide-8', 'wide-32', 900); await wr(c, 'when-To say “cat”', 'when-To outline a cat', 700); await go(c);
    await c.shot(); await line(c, [[.55, .5], [.72, .58]], 8); await c.shot(); await line(c, [[.52, .5], [.98, .78]], 8); await c.wait(500); await c.shot(); await c.wait(1500); await wr(c, 'five-9', 'five-5', 700); await go(c);
    const Y = sm ? .48 : .43, X = i => (12 + (i + .5) * (b.w - 24) / 11) / b.w; await c.shot(); await poke(c, X(3), Y); await c.wait(400); await c.shot(); await poke(c, X(4), Y); await c.wait(300); await poke(c, X(8), Y); await c.wait(1000); await wr(c, 'nine-6', 'nine-9', 900); await go(c);
  },
  'sharper-and-in-another-style': async c => {
    await c.shot(); await steps(c, ['ai-0', 'ai-1'], 600); await c.shot(); await c.tap('ai-2'); await c.wait(1800); await wr(c, 'trust-Yes, they’re sharp now', 'trust-No, they may be invented', 700); await go(c);
    await c.shot(); await wr(c, 'pic-1', 'pic-0', 400); await c.wait(1300); await c.shot(); await c.tap('feat'); await c.wait(1900); await wr(c, 'what-Single pixels', 'what-Edges and patterns', 700); await go(c);
    const y = await small(c) ? .7 : .68; await c.shot(); await c.drag('art-0', .5, y); await c.wait(300); await c.shot(); await c.drag('art-1', .5, y); await c.wait(1100); await c.shot(); await c.tap('sort'); await c.wait(500); await swipe(c, 1); await c.shot(); for (const d of [-1, 1, -1, 1, -1]) await swipe(c, d, 800); await c.wait(700); await go(c);
  },
  'vision-transformers': async c => {
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w * .74, b.h * .42), x0 = b.w / 2 - w / 2, y0 = b.h * (sm ? .34 : .3);
    await c.shot(); for (const k of [1, 2, 3]) await line(c, [[(x0 + k * w / 4) / b.w, y0 / b.h], [(x0 + k * w / 4) / b.w, (y0 + w) / b.h]], 12); await c.shot(); for (const k of [1, 2, 3]) await line(c, [[x0 / b.w, (y0 + k * w / 4) / b.h], [(x0 + w) / b.w, (y0 + k * w / 4) / b.h]], 12); await c.wait(1100); await wr(c, 'side-16', 'side-14', 700); await go(c);
    await c.shot(); await c.tap('code'); await c.wait(300); await c.shot(); const o = [4, 7, 1, 8, 0, 5, 3, 6, 2]; for (let i = 0; i < 9; i++) while (o[i] !== i) { const j = o[i]; await c.tap('piece-' + i); await c.tap('piece-' + j); [o[i], o[j]] = [o[j], o[i]]; } await c.shot(); await c.wait(1300); await wr(c, 'pos-To make them prettier', 'pos-Or the order is lost', 700); await go(c);
    await c.shot(); await steps(c, ['amt-0', 'amt-1'], 500); await c.shot(); await c.tap('amt-2'); await c.wait(600); await c.shot(); await c.wait(1300); await wr(c, 'who-ViT', 'who-CNN', 700); await go(c);
    await c.shot(); await c.tap('win'); await c.wait(500); await c.shot(); await c.tap('shift'); await c.wait(700); await c.shot(); await c.wait(1900); await wr(c, 'four-2 times', 'four-4 times', 700); await go(c);
  },
  'learning-without-labels': async c => {
    const sm = await small(c), y0 = sm ? .31 : .28, h = sm ? .46 : .5; await c.shot(); await c.drag('crop-1', .32, y0 + h * .36); await c.wait(300); await c.shot(); await c.drag('crop-3', .82, y0 + h * .78); await c.drag('crop-2', .62, y0 + h * .82); await c.wait(400); await c.shot(); if (!await c.has('neg-Different photos')) { await c.wait(1500); if (!await c.has('neg-Different photos')) await c.drag('crop-0', .15, y0 + h * .15); } await c.wait(1700); await wr(c, 'neg-Darker copies', 'neg-Different photos', 700); await go(c);
    await c.shot(); await wr(c, 'is-fish', 'is-mush', 400); await c.wait(1500); await c.shot(); await c.tap('is-fish'); await c.wait(2000); await c.shot(); await c.tap('is-cat'); await c.wait(1900); await wr(c, 'vis-147', 'vis-49', 700); await go(c);
    await c.shot(); const t = sm ? .36 : .32, e = sm ? .72 : .72; await line(c, [[.3, t], [.6, e]], 12); await c.wait(300); await c.shot(); await line(c, [[.7, t], [.3, e]], 12); await c.wait(1900); await c.shot(); await line(c, [[.85, t], [.15, e]], 12); await c.wait(500); await c.shot(); if (!await c.has('tell-The features are great')) { await c.wait(1300); if (!await c.has('tell-The features are great')) await line(c, [[.75, t], [.25, e]], 12); } await c.wait(1500); await wr(c, 'tell-The features are useless', 'tell-The features are great', 700); await go(c);
  },
  'teach-yourself-to-see': async c => {
    await c.shot(); await taps(c, ['card-0', 'card-5']); await c.shot(); for (const i of [0, 1, 2, 3]) await taps(c, ['card-' + i, 'card-' + (i + 4)]); await c.shot(); await c.wait(1300); await wr(c, 'two-100', 'two-200', 900); await wr(c, 'big-Less memory', 'big-More opposites', 700); await go(c);
    const b = await c.board(), sm = b.h < 600, y0 = sm ? .31 : .28, h = sm ? .5 : .54; await c.shot(); const lead = async (x, y) => { await c.path([[b.l + .5 * b.w, b.t + (y0 + h * .5) * b.h], [b.l + x * b.w, b.t + (y0 + h * y) * b.h]], 30, 4); await c.wait(1900); }; await lead(.78, .78); await c.shot(); await lead(.24, .2); await lead(.78, .22); await c.wait(1300); await wr(c, 'slow-It saves memory', 'slow-Old vectors stay comparable', 700); await go(c);
    const m = sm ? .5 : .46; for (const a of [['fish', 'dog'], ['house'], ['fish']]) { await line(c, [[.3, m - .08], [.7, m - .08], [.7, m + .06], [.3, m + .06]], 8); await c.wait(200); await c.shot(); for (const x of a) { await c.tap('th-' + x); await c.wait(300); } await c.shot(); await c.wait(1700); } await go(c);
    await c.shot(); await taps(c, ['net-0', 'net-1', 'net-2'], 350); await c.shot(); await wr(c, 'net-2', 'net-1', 500); await c.wait(1500); await wr(c, 'see-The loss keeps growing', 'see-The vectors are all alike', 700); await go(c);
  },
  'clip': async c => {
    const sm = await small(c), y0 = sm ? .31 : .28, h = sm ? .4 : .44; await c.shot(); await c.drag('photo', .8, y0 + h * .25); await c.wait(300); await c.shot(); await c.drag('photo', .25, y0 + h * .3); await c.wait(500); await c.shot(); await c.drag('photo', .25, y0 + h * .7); await c.wait(500); await c.drag('photo', .75, y0 + h * .7); await c.wait(500); await go(c);
    await c.shot(); await taps(c, ['w-cat', 'w-house', 'w-bird'], 300); await c.wait(600); await c.shot(); await c.tap('row-0'); await c.wait(200); await c.tap('w-car'); await c.wait(900); await c.shot(); await c.wait(1500); await wr(c, 'cos-Letters in common', 'cos-The angle of their arrows', 700); await go(c);
    await c.shot(); await c.drag('label', .5, sm ? .47 : .42); await c.wait(700); await c.shot(); await c.wait(1600); await wr(c, 'reads-It hates apples', 'reads-It reads words in photos', 700); await go(c);
  },
  'guess-the-missing-meaning': async c => {
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w - 40, b.h * (sm ? .44 : .46)), x0 = b.w / 2 - w / 2, y0 = b.h * (sm ? .32 : .28), P = (a, d) => [(x0 + a * w) / b.w, (y0 + d * w) / b.h];
    await c.shot(); await c.drag('word-0', ...P(.62, .26)); await c.wait(300); await c.shot(); await c.drag('word-0', ...P(.17, .84)); await c.drag('word-1', ...P(.62, .26)); await c.drag('word-2', ...P(.18, .2)); await c.wait(300); await c.shot(); await c.wait(1300); await wr(c, 'jepa-Every hidden pixel', 'jepa-A vector for the part', 700); await go(c);
    await c.shot(); await wr(c, 'cell-0-0', 'cell-0-2'); await taps(c, ['cell-1-3', 'cell-2-0', 'cell-3-1'], 300); await c.shot(); await c.wait(1100); await wr(c, 'many-4', 'many-16', 700); await go(c);
    const y = (b.h * (sm ? .43 : .39) + Math.min(b.w * .24, b.h * .13) + (sm ? 38 : 60)) / b.h; await c.shot(); for (const i of [0, 1, 2]) { await c.drag('head-' + i, [.2, .5, .8][i], y); await c.wait(500); } await c.shot(); await c.wait(1200); await wr(c, 'plan-A new giant from scratch', 'plan-A small layer on the giant', 700); await go(c);
  },
  'pictures-that-talk': async c => {
    await c.shot(); await wr(c, 'say-Seven', 'say-A', 300); await taps(c, ['say-cat', 'say-sits', 'say-next to', 'say-a car'], 300); await c.shot(); await c.wait(1300); await wr(c, 'who-The encoder', 'who-The decoder', 700); await go(c);
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w - 40, b.h * (sm ? .46 : .48)), P = (a, d) => [(b.w / 2 - w / 2 + a * w) / b.w, (b.h * (sm ? .35 : .31) + d * w) / b.h]; await c.shot(); await poke(c, ...P(.3, .2)); await c.wait(300); await c.shot(); await poke(c, ...P(.27, .78)); await c.wait(1600); await poke(c, ...P(.3, .2)); await c.wait(400); await c.shot(); await c.wait(1200); await poke(c, ...P(.74, .4)); await c.wait(1600); await wr(c, 'ban-0', 'ban-1', 500); await c.shot(); await go(c);
    await c.shot(); await c.tap('tok-7'); await c.wait(300); await c.shot(); await c.tap('layout'); await c.wait(400); await c.shot(); await wr(c, 'tok-9', 'tok-7', 500); await c.wait(1200); await wr(c, 'why-Numbers can’t be read', 'why-The layout has meaning', 700); await go(c);
    await c.shot(); await wr(c, 'mug-0', 'mug-2', 400); await c.shot(); await c.wait(1100); await c.tap('mug-0'); await c.wait(1500); await c.tap('mug-3'); await c.wait(1500); await wr(c, 'out-A new sentence', 'out-A box around it', 700); await go(c);
  },
  'faces-and-look-alikes': async c => {
    await c.shot(); await wr(c, 'face-1', 'face-2', 500); await c.shot(); await c.wait(1500); await c.tap('face-0'); await c.wait(1800); await wr(c, 'new-Yes, with all faces', 'new-No, add one vector', 700); await go(c);
    await c.shot(); await taps(c, ['photo', 'photo', 'photo', 'photo'], 400); await c.shot(); await c.wait(900); await c.tap('margin'); await c.wait(500); await c.shot(); await taps(c, ['photo', 'photo', 'photo', 'photo'], 400); await c.shot(); await c.wait(1000); await wr(c, 'margin-It makes faces rounder', 'margin-It makes training stricter', 700); await go(c);
    await c.shot(); await wr(c, 'lamp-3', 'lamp-0'); await taps(c, ['lamp-1', 'lamp-2', 'lamp-4'], 300); await c.wait(1100); await wr(c, 'p5-0.4', 'p5-0.8', 700); await go(c);
  },
  'what-did-it-look-at': async c => {
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w * .74, b.h * .42), P = (a, d) => [(b.w / 2 - w / 2 + a * w) / b.w, (b.h * (sm ? .33 : .29) + d * w) / b.h]; await c.shot(); await line(c, [P(.5, .9), P(.8, .9)], 10); await c.shot(); await line(c, [P(.8, .85), P(.7, .5), P(.3, .45), P(.35, .52)], 6); await c.wait(400); await c.shot(); await c.wait(1800); await wr(c, 'sal-How bright each pixel is', 'sal-How each pixel moves the score', 700); await go(c);
    await c.shot(); await steps(c, ['swap-0', 'swap-1', 'swap-0'], 400); await c.shot(); await c.wait(1000); await wr(c, 'acc-0', 'acc-1', 500); await c.shot(); await c.wait(1500); await wr(c, 'xray-A new disease', 'xray-To recognise the hospital', 700); await go(c);
    await c.shot(); await wr(c, 'bad', 'good', 500); await c.shot(); await c.tap('bad'); await c.wait(500); await c.shot(); await steps(c, ['good', 'bad'], 500); await c.wait(300); await go(c);
    await c.shot(); await steps(c, ['wx-1', 'wx-2'], 400); await c.shot(); await c.tap('wx-3'); await c.wait(500); await c.shot(); await c.wait(1300); await wr(c, 'bird-The birds have changed', 'bird-Phone photos look different', 700); await go(c);
  },
  'video-3d-and-beyond': async c => {
    const b = await c.board(), sm = b.h < 600, w = b.w - 28, h = b.h * (sm ? .43 : .46), P = (a, d) => [(14 + a * w) / b.w, (b.h * (sm ? .33 : .29) + d * h) / b.h]; await c.shot(); await line(c, [P(.2, .62), P(.2, .85)], 10); await c.wait(300); await c.shot(); await line(c, [P(.2, .62), P(.45, .3)], 10); await c.wait(300); await line(c, [P(.82, .82), P(.66, .82)], 8); await c.wait(300); await c.shot(); await c.wait(1300); await wr(c, 'wall-Everywhere', 'wall-On the ball only', 700); await go(c);
    const y = (b.h * (sm ? .33 : .29) + b.h * (sm ? .28 : .31) + (sm ? 40 : 60)) / b.h; await c.shot(); await c.tap('door-Closing'); await c.wait(300); await line(c, [[.06, y], [.96, y]], 8); await c.shot(); await wr(c, 'door-Opening', 'door-Closing', 500); await c.wait(1100); await wr(c, 'times-4', 'times-16', 700); await go(c);
    const u = b.h * (sm ? .105 : .115), cx = b.w * .44, fy = b.h * (sm ? .74 : .7), a = .162, k = [cx + u * Math.sin(a * .75), fy - u * Math.cos(a * .75)], hp = [k[0] - u * 1.05 * Math.sin(a * 1.15), k[1] - u * 1.05 * Math.cos(a * 1.15)], F = q => [q[0] / b.w, q[1] / b.h]; await c.shot(); await c.drag('jt-0', ...F([cx, fy])); await c.wait(300); await c.shot(); await c.drag('jt-0', ...F(hp)); await c.drag('jt-1', ...F(k)); await c.drag('jt-2', ...F([cx, fy])); await c.wait(700); await c.shot(); await line(c, [[.45, .45], [.45, .72]], 10); await c.wait(400); await c.shot(); await c.wait(1500); await wr(c, 'needs-The person’s name', 'needs-Pose estimation', 700); await go(c);
  },
  'depth-worlds-and-words': async c => {
    await c.shot(); await wr(c, 'dep-1', 'dep-0'); await taps(c, ['dep-1', 'dep-2', 'dep-3'], 300); await c.wait(300); await c.shot(); await c.wait(1300); await wr(c, 'clue-The size of the file', 'clue-Size, overlap and haze', 700); await go(c);
    await c.shot(); await c.tap('snap'); await c.wait(300); await c.shot(); for (let i = 0; i < 6 && await c.has('snap'); i++) { await line(c, [[.8, .5], [.2, .5]], 12); await c.tap('snap'); await c.wait(300); } await c.shot(); await line(c, [[.85, .5], [.15, .5]], 6); await line(c, [[.85, .5], [.15, .5]], 6); await line(c, [[.85, .5], [.15, .5]], 6); await c.wait(300); await c.shot(); await go(c);
    await c.shot(); await wr(c, 'oth-🌻', 'reg-0'); await taps(c, ['reg-1', 'reg-2'], 300); await c.wait(1200); await c.shot(); await wr(c, 'let-O', 'let-C', 500); await c.shot(); await steps(c, ['let-A', 'let-F', 'let-E'], 500); await c.wait(700); await go(c);
  },
  'clouds-of-points': async c => {
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w - 28, b.h * .52), ox = (b.w / 2 - w / 2 + .54 * w) / b.w, oy = (b.h * (sm ? .28 : .27) + .62 * w) / b.h, C = n => Array.from({ length: n + 1 }, (_, i) => [ox + Math.cos(i / n * 6.6) * .22, oy + Math.sin(i / n * 6.6) * .22 * b.w / b.h]); await c.shot(); await line(c, C(24).slice(0, 12), 8); await c.shot(); await line(c, C(24), 6); await c.wait(600); await c.shot(); await c.wait(1500); await wr(c, 'echo-60 m', 'echo-30 m', 700); await go(c);
    await c.shot(); await line(c, [[.8, .5], [.3, .5]], 8); await c.shot(); await wr(c, 'cloud-2', 'cloud-0', 500); await c.wait(1100); await line(c, [[.8, .5], [.4, .5]], 8); await c.shot(); await c.tap('cloud-1'); await c.wait(1300); await go(c);
    await c.shot(); await c.tap('vox-1'); await c.wait(400); await c.shot(); await c.tap('vox-2'); await c.wait(500); await c.shot(); await c.wait(1500); await wr(c, 'mio-300', 'mio-1,000,000', 700); await go(c);
    await c.shot(); await steps(c, ['shuffle', 'shuffle'], 500); await c.shot(); await wr(c, 'fn-1', 'fn-0'); await c.tap('fn-2'); await c.wait(1400); await wr(c, 'why-To know the colour', 'why-To know the distance', 700); await go(c);
  },
  'vision-in-the-wild': async c => {
    await c.shot(); await taps(c, ['scan-0', 'scan-1', 'scan-4']); await c.tap('check'); await c.wait(300); await c.shot(); await taps(c, ['scan-0', 'scan-11']); await c.shot(); await c.tap('check'); await c.wait(1600); await wr(c, 'leak-Nothing at all', 'leak-The patient, not the illness', 700); await go(c);
    await c.shot(); const d = { r: 'dr→', l: 'dr←', u: 'dr↑', d: 'dr↓' }; await c.tap(d.u); let n = 0; for (const k of 'rrrrdldrlldrllluuu') { await c.tap(d[k]); if (++n === 8) await c.shot(); if (n === 15) await c.shot(); } await c.wait(400); await c.shot(); await c.wait(1800); await wr(c, 'loop-The robot can rest', 'loop-Small errors get corrected', 700); await go(c);
    const b = await c.board(), sm = b.h < 600, r = Math.min(b.w * .3, b.h * .17), A = t => [.5 + Math.cos(t) * r * 1.3 / b.w, (sm ? .53 : .48) + Math.sin(t) * r * 1.3 / b.h]; await c.shot(); await line(c, [A(0), A(.4), A(.79)], 8); await c.wait(300); await c.shot(); await line(c, [A(-.5), A(-1.5), A(-2.35)], 8); await c.wait(400); await c.shot(); await c.wait(1100); await wr(c, 'seven-4', 'seven-7', 700); await go(c);
    await c.shot(); await wr(c, 'frm-3', 'frm-0'); await taps(c, ['frm-1', 'frm-2', 'frm-3'], 300); await c.wait(300); await c.shot(); await c.wait(1400); await wr(c, 'video-Is there a chair?', 'video-Sitting down or standing up?', 700); await go(c);
  },
  'eyes-before-deep-learning': async c => {
    const b = await c.board(), sm = b.h < 600, w = Math.min(b.w * .74, b.h * .42), P = (r, q) => [(b.w / 2 - w / 2 + (q + 2.5) / 32 * w) / b.w, (b.h * (sm ? .3 : .28) + (r + 2.5) / 32 * w) / b.h]; await c.shot(); await poke(c, ...P(20, 14)); await c.wait(300); await c.shot(); await poke(c, ...P(3, 5)); await c.wait(500); await c.shot(); await c.wait(2000); await poke(c, ...P(22, 20)); await c.wait(500); await c.shot(); await c.wait(2000); await poke(c, ...P(16, 9)); await c.wait(500); await c.shot(); await c.wait(2100); await wr(c, 'best-The middle of the sky', 'best-The corner of a window', 700); await go(c);
    await c.shot(); await wr(c, 'rose-0', 'rose-2', 500); await c.wait(1500); await c.shot(); await c.tap('rose-0'); await c.wait(1800); await go(c);
    const v = Math.min(b.w - 48, b.h * .47), Q = (x, y) => [(b.w / 2 - v / 2 + x * v) / b.w, (b.h * (sm ? .31 : .28) + y * v) / b.h]; await c.shot(); await c.drag('cor-0', ...Q(.36, .1)); await c.drag('cor-1', ...Q(.92, .27)); await c.shot(); await c.drag('cor-2', ...Q(.71, .93)); await c.drag('cor-3', ...Q(.06, .63)); await c.wait(1500); await c.shot(); await c.wait(2000); await wr(c, 'four-2', 'four-4', 700); await go(c);
  },
  'two-eyes-and-a-chase': async c => {
    await c.shot(); await steps(c, ['eye-1', 'eye-0', 'eye-1', 'eye-0'], 200); await c.shot(); await wr(c, 'light-2', 'light-1', 400); await c.tap('light-0'); await c.wait(1500); await wr(c, 'thirty-12', 'thirty-30', 700); await go(c);
    await c.shot(); await c.tap('drive'); await c.wait(1200); await c.shot(); await c.wait(2600); await c.tap('car-0'); await c.wait(1600); await c.tap('drive'); await c.wait(3600); await wr(c, 'car-1', 'drive', 600); await c.wait(3600); await c.tap('car-0'); await c.wait(1500); await wr(c, 'apart-Their colour', 'apart-Where each was heading', 700); await go(c);
    const s = await small(c), y0 = s ? .31 : .28, h = s ? .46 : .5, b = await c.board(), Y = (a, k) => y0 + h * (a + k * (.7 + 6 / b.w - .06)); await c.wait(2600); await c.shot(); await poke(c, .75, Y(.12, .62) - .1); await c.wait(2400); await c.shot(); await c.wait(1000); await c.wait(2600); await poke(c, .75, Y(.12, .62)); await c.wait(2000); await c.shot(); await c.wait(1200); await c.wait(2700); await poke(c, .75, Y(.86, -.6)); await c.wait(3300); await wr(c, 'kal-Starting the film again', 'kal-Predicting its path', 700); await go(c);
  },
  'old-school-eyes': async c => {
    await c.shot(); await wr(c, 'tool-1', 'tool-0', 400); await c.shot(); await c.tap('tool-1'); await c.wait(400); await c.shot(); await c.tap('tool-2'); await c.wait(400); await c.shot(); await c.tap('tool-3'); await c.wait(500); await c.shot(); await go(c);
    await c.shot(); await wr(c, 'hog-fish', 'hog-house', 400); await c.shot(); await c.wait(1500); await c.shot(); await c.tap('hog-fish'); await c.wait(1900); await wr(c, 'trunk-Flat edges', 'trunk-Upright edges', 700); await go(c);
    await c.shot(); for (let i = 0; i < 12; i++) { if (await c.has('fast-Most patches fail early')) break; await c.tap('patch-' + i); await c.wait(60); } await c.wait(300); await c.shot(); await c.wait(2400); await wr(c, 'fast-It skips the eyes', 'fast-Most patches fail early', 700); await go(c);
    await c.shot(); await line(c, [[.5, .7], [.5, .5]], 8); await c.shot(); await line(c, [[.5, .7], [.5, .45]], 8); await c.shot(); await line(c, [[.5, .8], [.5, .4]], 8); await c.wait(500); await c.shot(); await c.wait(1400); await wr(c, 'wall-In the deepest valley', 'wall-Where two lakes meet', 700); await go(c);
  },
};
