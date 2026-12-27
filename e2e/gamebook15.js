// Scripts that play the lessons of World 14 like a person: wrong first, then right.
const go = async (c, ms = 9000) => { await c.see('go', ms); await c.wait(500); await c.shot(); await c.tap('go'); await c.wait(500); };
const taps = async (c, ids, ms = 200) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
/** wrong answer, photo, right answer */
const wr = async (c, a, b, ms = 300) => { await c.tap(a); await c.wait(ms); await c.shot(); await c.tap(b); await c.wait(ms); };
const swipe = async (c, d, ms = 700) => { await c.see('swipe'); await c.wait(350); const b = await c.box('swipe'); await c.path([[b.x, b.y], [b.x + d * b.w * .85, b.y]], 16, 6); await c.wait(ms); };
/** a line across the board, in fractions of it */
const line = async (c, pts, n = 10, ms = 6) => { const b = await c.board(); await c.path(pts.map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), n, ms); };
const poke = async (c, x, y) => line(c, [[x, y], [x + .002, y]]);
const small = async c => (await c.board()).h < 600;
/** a tap or a line inside one thing, in fractions of it */
const on = async (c, id, pts, n = 10) => { const b = await c.box(id); await c.path((pts.length > 1 ? pts : [pts[0], [pts[0][0] + .002, pts[0][1]]]).map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), n, 6); };
/** waits for a finished picture before it goes on */
const pick = async (c, ids, ms) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
module.exports = {
  'judge-or-artist': async c => {
    await swipe(c, 1, 900); await c.shot(); for (const d of [-1, 1, 1, -1]) await swipe(c, d, 900); await go(c);
    await on(c, 'meadow', [[.85, .15]]); await c.wait(400); await c.shot(); for (const q of [[.3, .3], [.72, .7], [.25, .4]]) { await on(c, 'meadow', [q]); await c.wait(300); } await c.wait(400); await go(c);
    await taps(c, ['swing', 'swing', 'swing'], 250); await c.shot(); await taps(c, ['swing', 'swing'], 250); await wr(c, 'cat-0', 'cat-2', 500); await go(c);
    await wr(c, 'gal-0', 'gal-1', 400); await c.tap('gal-2'); await c.wait(500); await go(c);
  },
  'squeeze-and-redraw': async c => {
    const s = await small(c); await c.drag('photo', .5, s ? .52 : .48); await c.wait(500); await c.shot(); await c.tap('redraw'); await c.wait(600); await go(c);
    await on(c, 'facemap', [[.3, .3], [.6, .2], [.86, .16]]); await c.wait(500); await c.shot(); await on(c, 'facemap', [[.86, .16], [.5, .8], [.16, .84]]); await c.wait(500); await on(c, 'facemap', [[.16, .84], [.5, .5]]); await c.wait(500); await go(c);
    await wr(c, 'px-0', 'px-8', 400); await taps(c, ['px-19', 'px-33'], 300); await c.wait(300); await go(c);
    await c.drag('clean', .27, s ? .43 : .4); await c.wait(500); await c.shot(); await c.drag('clean', .73, s ? .43 : .4); await c.wait(300); await c.drag('dirty', .27, s ? .43 : .4); await c.wait(1200); await go(c);
  },
  'a-smooth-dream-world': async c => {
    await c.tap('gap'); await c.wait(500); await c.shot(); await taps(c, ['pt-0', 'pt-1', 'pt-2', 'pt-3', 'pt-4', 'pt-5'], 150); await c.wait(400); await c.shot(); await c.tap('gap'); await c.wait(500); await go(c);
    await c.tap('band-0'); await c.wait(400); await c.shot(); await c.tap('band-0'); await c.wait(200); await wr(c, 'band-1', 'balance', 400); await c.tap('band-1'); await c.wait(300); await c.tap('balance'); await c.wait(500); await go(c);
    const s = await small(c); await c.tap('roll'); await c.wait(1300); await c.shot(); await c.drag('die', .5, s ? .7 : .68); await c.wait(500); await c.shot(); await c.tap('roll'); await c.wait(1300); await go(c);
    await wr(c, 'mor-3', 'mor-0', 400); await taps(c, ['mor-1', 'mor-2', 'mor-3', 'mor-4'], 250); await c.wait(1500); await c.shot(); await go(c);
  },
  'two-networks-at-war': async c => {
    await wr(c, 'fake', 'real', 400); await c.wait(900); await wr(c, 'real', 'fake', 400); await c.wait(900); await pick(c, ['fake', 'real'], 1300); await c.shot(); await c.tap('fake'); await c.wait(1300); await go(c);
    await c.tap('dice'); await c.wait(400); await wr(c, 'fix-stamp', 'fix-ears', 400); await wr(c, 'fix-ears', 'fix-stamp', 400); await wr(c, 'fix-ears', 'fix-number', 500); await go(c);
    await c.tap('up-0'); await c.wait(300); await wr(c, 'up-0', 'up-1', 400); await taps(c, ['up-0', 'up-1', 'up-0', 'up-1', 'up-0', 'up-1'], 250); await c.wait(300); await go(c);
    await wr(c, 'tag-cat', 'tag-fish', 300); await c.tap('make'); await c.wait(500); await c.shot(); await c.wait(1300); await taps(c, ['tag-house', 'make'], 200); await c.wait(1700); await taps(c, ['tag-cat', 'make'], 200); await c.wait(1700); await go(c);
  },
  'when-the-game-breaks': async c => {
    for (const i of [0, 1, 2]) for (let k = 0; k < 4; k++) await c.tap('gum-' + i); await c.wait(200); await wr(c, 'gum-0', 'gum-1', 500); await go(c);
    await pick(c, ['hill-0'], 900); await c.shot(); await pick(c, ['hill-1', 'hill-2'], 1300); await wr(c, 'hill-0', 'hill-1', 500); await go(c);
    const v = [2, 2, 0, 0, 0], R = [0, 0, 1, 2, 1], sum = (a, i) => a.slice(0, i + 1).reduce((s, q) => s + q, 0); await c.tap('pile-0'); v[0]--; v[1]++; await c.wait(200); for (let k = 0; k < 9; k++) { const i = [3, 2, 1, 0].find(j => v[j] > 0 && sum(v, j) > sum(R, j)); await c.tap('pile-' + i); v[i]--; v[i + 1]++; if (k === 4) await c.shot(); } await c.wait(400); await go(c);
    await wr(c, 'kid-0', 'kid-1', 500); await go(c);
  },
  'from-horse-to-zebra': async c => {
    await c.tap('sk-0'); await c.wait(200); await wr(c, 'ph-1', 'ph-0', 400); await taps(c, ['sk-1', 'ph-1', 'sk-2', 'ph-2'], 250); await c.wait(300); await go(c);
    await wr(c, 'trip-0', 'trip-1', 500); await go(c);
    await c.tap('sw-0'); await c.wait(400); await c.shot(); await taps(c, ['sw-1', 'sw-2'], 300); await c.shot(); await c.tap('tidy'); await c.wait(400); await taps(c, ['sw-2', 'sw-0'], 300); await c.shot(); await taps(c, ['sw-2', 'sw-1'], 300); await c.wait(300); await go(c);
    await wr(c, 'stop', 'more', 400); await taps(c, ['more', 'more'], 300); await wr(c, 'stop', 'less', 400); await c.tap('stop'); await c.wait(500); await go(c);
  },
  'one-piece-at-a-time': async c => {
    await wr(c, 'wool-0', 'wool-1', 300); await taps(c, ['wool-2', 'wool-0', 'wool-0', 'wool-1'], 200); await c.shot(); await taps(c, ['wool-2', 'wool-0', 'wool-1'], 200); await c.wait(400); await go(c);
    await wr(c, 'tile-0', 'tile-1', 300); await taps(c, ['tile-4', 'tile-7', 'tile-3', 'tile-0'], 150); await c.shot(); await taps(c, ['tile-5', 'tile-6', 'tile-2', 'tile-6'], 150); await c.wait(400); await go(c);
    await wr(c, 'dough-1', 'dough-0', 750); await c.shot(); await pick(c, ['dough-2', 'dough-3'], 800); await c.shot(); await c.tap('undo'); await c.wait(2100); await go(c);
    await taps(c, ['link-0', 'link-1', 'link-2', 'link-3'], 200); await wr(c, 'li-25 %', 'li-10 %', 900); await go(c);
  },
  'a-book-of-tiny-tiles': async c => {
    await wr(c, 'paint-1', 'paint-0', 500); await c.shot(); await c.wait(900); await pick(c, ['paint-2', 'paint-3', 'paint-4'], 1300); await go(c);
    await wr(c, 'bk-1', 'bk-5', 300); await taps(c, ['bk-2', 'bk-0', 'bk-3'], 200); await c.wait(200); await c.shot(); await c.tap('send'); await c.wait(500); await go(c);
    await wr(c, 'mask-1', 'mask-0', 300); await taps(c, ['mask-3', 'mask-12', 'mask-15'], 150); await c.wait(900); await wr(c, 'mask-5', 'mask-1', 300); await taps(c, ['mask-2', 'mask-4', 'mask-7', 'mask-13', 'mask-14'], 150); await c.wait(900); await go(c);
    await wr(c, 'jump-2', 'jump-1', 300); await taps(c, ['jump-2', 'jump-4'], 300); await c.shot(); await c.tap('jump-8'); await c.wait(400); await go(c);
  },
  'hills-and-valleys': async c => {
    await c.drag('thing', .25, .72); await c.wait(500); await c.drag('thing', .75, .72); await c.wait(400); await c.shot(); await c.drag('thing', .5, .58); await c.wait(500); await c.drag('thing', .75, .72); await c.wait(500); await c.shot(); await c.drag('thing', .5, .58); await c.wait(500); await go(c);
    await taps(c, ['day-0', 'day-1'], 250); await c.shot(); await c.tap('day-2'); await c.wait(400); await wr(c, 'day-0', 'dream-0', 400); await taps(c, ['dream-1'], 250); await c.wait(300); await go(c);
    await wr(c, 'dir-2', 'dir-3', 300); await taps(c, ['dir-3', 'dir-1'], 250); await c.shot(); await taps(c, ['dir-3', 'dir-1', 'dir-1'], 250); await c.wait(600); await go(c);
  },
  'follow-the-arrows': async c => {
    const F = [[.2, .2, .42, .4], [.78, .26, .6, .5], [.26, .8, .16, .56], [.84, .82, .7, .72]]; await on(c, 'field', [[.42, .4], [.7, .3]]); await c.wait(400); await c.shot(); for (const [a, b, x, y] of F) { await on(c, 'field', [[x, y], [a, b]]); await c.wait(400); } await go(c);
    await taps(c, ['walk', 'walk', 'walk'], 100); await c.shot(); await taps(c, ['walk', 'walk', 'walk'], 100); await c.wait(300); await c.shot(); await pick(c, ['from-0', 'from-1', 'from-2'], 800); await go(c);
  },
  'diffusion': async c => {
    await taps(c, ['picture', 'picture', 'picture'], 250); await c.shot(); await taps(c, ['picture', 'picture', 'picture'], 250); await c.wait(300); await go(c);
    await wr(c, 'noise-0', 'noise-1', 700); await c.shot(); await c.wait(1400); await wr(c, 'noise-0', 'noise-2', 700); await c.wait(1300); await go(c);
    await wr(c, 'strip-0', 'strip-1', 400); await c.tap('strip-2'); await c.wait(500); await go(c);
  },
  'the-maths-of-diffusion': async c => {
    await wr(c, 'fl-50 %', 'fl-40 %', 1200); await wr(c, 'floor-1', 'floor-3', 500); await go(c);
    await c.tap('force-1'); await c.tap('sail'); await c.wait(1900); await c.shot(); await c.tap('force-1'); await c.tap('force-0'); await c.tap('sail'); await c.wait(2700); await c.tap('force-0'); await c.tap('force-1'); await c.tap('sail'); await c.wait(1700); await c.shot(); await c.wait(1000); await c.tap('force-0'); await c.tap('sail'); await c.wait(1700); await c.shot(); await go(c);
    const b = await c.box('hold'); await c.p.mouse.move(b.x, b.y); await c.p.mouse.down(); await c.wait(1800); await c.shot(); await c.wait(3400); await c.p.mouse.up(); await c.wait(300); await go(c);
    await pick(c, ['boat', 'boat', 'boat'], 1250); await wr(c, 'river-0', 'river-1', 500); await go(c);
  },
  'say-what-you-want': async c => {
    await taps(c, ['w-cat', 'w-by day', 'paint'], 200); await c.wait(1700); await c.shot(); await c.wait(1200); await taps(c, ['w-cat', 'w-at night', 'paint'], 200); await c.wait(900); await c.shot(); await c.wait(2600); await taps(c, ['w-house', 'w-in pink', 'paint'], 200); await c.wait(3400); await go(c);
    await wr(c, 'right', 'more', 400); await taps(c, ['more', 'more'], 300); await c.shot(); await wr(c, 'right', 'less', 400); await c.tap('right'); await c.wait(400); await go(c);
    await taps(c, ['wall', 'wall', 'wall', 'wall', 'wall', 'wall'], 90); await c.wait(300); await c.shot(); await c.tap('shrink'); await c.wait(400); await taps(c, ['wall', 'wall'], 200); await c.shot(); await taps(c, ['wall', 'wall'], 200); await c.wait(900); await go(c);
  },
  'not-this-but-like-that': async c => {
    const s = await small(c), y = s ? .49 : .46; await c.drag('wd-1', .82, y); await c.wait(400); await c.shot(); for (const i of [0, 2, 3]) { await c.drag('wd-' + i, .82, y); await c.wait(400); } await go(c);
    await on(c, 'canvas', [[.03, .6], [.4, .5]]); await c.wait(300); await on(c, 'canvas', [[.02, .75], [.25, .4], [.45, .65], [.7, .28], [.98, .7]]); await c.wait(300); await c.shot(); await c.tap('sty-winter'); await c.wait(500); await c.shot(); await c.tap('sty-desert'); await c.wait(500); await go(c);
  },
  'edit-and-remix': async c => {
    await on(c, 'photo', [[.5, .65], [.6, .65]]); await c.wait(200); await c.tap('redo'); await c.wait(400); await c.shot(); await on(c, 'photo', [[.4, .58], [.95, .58], [.95, .72], [.42, .72], [.42, .84], [.95, .84], [.95, .5], [.45, .5]], 14); await c.wait(200); await c.shot(); await c.tap('redo'); await c.wait(400); await go(c);
    await c.tap('snow'); await c.wait(700); await c.tap('stop'); await c.wait(500); await c.shot(); await c.tap('snow'); await c.wait(3200); await c.shot(); await c.tap('stop'); await c.wait(500); await go(c);
    await wr(c, 'alb-1', 'alb-0', 300); await taps(c, ['alb-2', 'alb-3', 'alb-5'], 200); await c.wait(500); await c.tap('rex'); await c.wait(500); await go(c);
    await wr(c, 'spell-1', 'spell-0', 400); await c.wait(1300); await c.tap('spell-1'); await c.wait(1600); await c.shot(); await c.tap('spell-2'); await c.wait(1600); await go(c);
  },
  'teach-it-your-style': async c => {
    const s = await small(c), y = s ? .51 : .48; await c.drag('cart-2', .78, y); await c.wait(500); await c.shot(); await c.wait(1300); await c.drag('cart-1', .78, y); await c.wait(500); await c.shot(); await c.wait(1600); await c.drag('cart-0', .78, y); await c.wait(500); await c.shot(); await c.wait(1500); await go(c);
    await wr(c, 'ref-2', 'ref-1', 500); await c.wait(900); if (await c.has('ref-1')) await c.tap('ref-1'); await c.wait(1900); await c.shot(); await c.tap('ref-0'); await c.wait(1900); await go(c);
    await c.tap('lucky'); await c.wait(2600); await c.shot(); await c.wait(700); const b = await c.box('tape'); await c.p.mouse.move(b.x, b.y); await c.p.mouse.down(); await c.wait(900); await c.shot(); await c.wait(1600); await c.p.mouse.up(); await c.wait(300); await c.tap('play'); await c.wait(2000); await go(c);
  },
  'faster-and-beyond': async c => {
    await c.tap('walk'); await c.wait(400); await c.shot(); for (let i = 1; i < 16; i++) if (![1, 5, 10].includes(i)) await c.tap('stone-' + i); await c.tap('walk'); await c.wait(1700); await c.shot(); if (await c.has('walk')) { await c.tap('stone-1'); await c.tap('stone-14'); await c.tap('walk'); await c.wait(1700); } await go(c);
    await on(c, 'roads', [[.2, .08], [.1, .6], [.8, .93]], 8); await c.wait(300); await c.shot(); await c.wait(900); for (const [a, b] of [[.2, .8], [.5, .2], [.8, .5]]) { await on(c, 'roads', [[a, .09], [b, .91]]); await c.wait(500); } await go(c);
    await wr(c, 'part-2', 'part-0', 300); await c.tap('part-1'); await c.wait(200); await c.shot(); await taps(c, ['part-2', 'part-3'], 300); await c.wait(300); await go(c);
    await wr(c, 'film-1', 'film-2', 400); await c.tap('film-4'); await c.wait(1200); await c.shot(); await c.wait(1700); await go(c);
  },
  'shorter-roads-out-of-the-fog': async c => {
    await c.tap('set'); await c.wait(2300); await c.shot(); await c.tap('sw-size'); await c.tap('set'); await c.wait(1300); await c.shot(); await c.tap('sw-dice'); await c.tap('set'); await c.wait(1300); await go(c);
    await taps(c, ['end-0', 'end-3'], 200); await c.shot(); await taps(c, ['end-2', 'end-4'], 200); await c.wait(500); await go(c);
    await c.tap('fall'); await c.wait(2300); await taps(c, ['fan-right', 'fan-right', 'fan-right'], 100); await c.tap('fall'); await c.wait(900); await c.shot(); await c.wait(2300); await taps(c, ['fan-left', 'fan-left', 'fan-left'], 100); await c.tap('fall'); await c.wait(3200); await go(c);
  },
  'sound-shape-and-film': async c => {
    await c.tap('listen'); await c.wait(700); await c.shot(); await c.wait(2000); await wr(c, 'key-4', 'key-1', 250); await taps(c, ['key-3', 'key-5'], 220); await c.shot(); await c.tap('key-2'); await c.wait(2300); await c.tap('listen'); await c.wait(2600); await taps(c, ['key-4', 'key-4', 'key-2', 'key-1'], 220); await c.wait(2100); await go(c);
    await taps(c, ['key-5', 'key-4', 'key-3', 'key-2', 'key-1'], 150); await c.wait(2700); await c.shot(); await taps(c, ['key-1', 'key-2', 'key-3', 'key-4', 'key-5'], 150); await c.wait(1500); await c.shot(); await c.wait(2700); await taps(c, ['key-5', 'key-4', 'key-3', 'key-2', 'key-1'], 150); await c.wait(4200); await go(c);
    await taps(c, ['plot-1', 'plot-1'], 100); await c.shot(); await taps(c, ['plot-1', 'plot-2', 'plot-2', 'plot-3'], 100); await c.wait(500); await go(c);
    await on(c, 'empty', [[.2, .8]]); await c.wait(200); await c.shot(); await c.tap('film'); await c.wait(2100); await on(c, 'empty', [[.7, .3]]); await c.wait(200); await c.tap('film'); await c.wait(900); await c.shot(); await c.wait(1300); await on(c, 'empty', [[.7, .43]]); await c.wait(200); await c.shot(); await c.tap('film'); await c.wait(2100); await go(c);
  },
  'real-or-fake': async c => {
    const s = await small(c); await pick(c, ['bell-0'], 800); await c.shot(); await pick(c, ['bell-1', 'bell-2'], 800); const y0 = s ? .35 : .33, rh = s ? .15 : .145; await c.drag('medal', .5, y0 + rh * .45); await c.wait(500); await c.shot(); await c.drag('medal', .5, y0 + rh * 1.45); await c.wait(500); await go(c);
    await wr(c, 'pic-3', 'pic-1', 300); await taps(c, ['pic-3', 'pic-0', 'pic-2'], 250); await c.wait(300); await go(c);
    await wr(c, 'msg-2', 'msg-1', 300); await taps(c, ['msg-3', 'msg-4'], 300); await c.shot(); await wr(c, 'act-2', 'act-1', 400); await go(c);
    await on(c, 'lamp', [[.3, .4], [.6, .5]]); await c.wait(300); await c.shot(); await c.tap('its'); await c.wait(300); await c.tap('tab-1'); await c.wait(200); await on(c, 'lamp', [[.3, .3], [.6, .5]]); await c.wait(300); await c.shot(); await c.tap('its'); await c.wait(500); await go(c);
  },
  'grade-the-artist': async c => {
    await taps(c, ['art-0', 'art-1', 'art-3', 'art-6'], 150); await c.shot(); await c.tap('judge'); await c.wait(400); await taps(c, ['art-1', 'art-3', 'art-6'], 150); await taps(c, ['art-2', 'art-5', 'art-7'], 150); await c.tap('judge'); await c.wait(500); await go(c);
    await wr(c, 'copy-1', 'copy-0', 400); await wr(c, 'ruler-0', 'ruler-1', 400); await c.wait(1700); await c.tap('copy-1'); await c.wait(300); await c.shot(); await c.tap('ruler-1'); await c.wait(2100); await go(c);
    await wr(c, 'made-0', 'made-2', 400); await wr(c, 'zoo-0', 'zoo-2', 300); await taps(c, ['zoo-4', 'zoo-5'], 250); await c.wait(400); await go(c);
  },
};
