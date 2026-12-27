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
};
