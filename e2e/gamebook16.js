// Scripts that play the lessons of World 15 like a person: wrong first, then right.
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
/** waits after every tap */
const pick = async (c, ids, ms) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
module.exports = {
  'trial-and-error': async c => {
    await pick(c, ['sign-0', 'sign-3', 'sign-1'], 150); await c.shot(); await pick(c, ['sign-1', 'sign-1', 'sign-2', 'sign-2'], 120); await c.shot(); await pick(c, ['sign-1', 'sign-2', 'sign-3', 'sign-3', 'sign-3'], 120); await c.wait(300); await go(c);
    await wr(c, 'word-0', 'word-1', 300); await c.shot(); await c.tap('word-0'); await c.tap('word-2'); await c.wait(1400); await taps(c, ['word-1', 'word-2'], 200); await c.tap('word-0'); await c.wait(1400); await go(c);
    await taps(c, ['lever-0', 'lever-1', 'lever-2', 'lever-0', 'lever-0', 'lever-1', 'lever-1', 'lever-2'], 150); await c.shot(); await wr(c, 'its-0', 'its-1', 400); await go(c);
    await wr(c, 'frame-4', 'frame-3', 300); await taps(c, ['frame-6'], 200); await c.shot(); await c.tap('frame-11'); await c.wait(400); await go(c);
  },
  'the-rules-of-the-game': async c => {
    await pick(c, ['penguin', 'penguin', 'penguin', 'penguin', 'penguin'], 750); await c.shot(); await c.tap('many'); await c.wait(1900); await wr(c, 'ic-never', 'ic-about 20 %', 500); await go(c);
    const s = await small(c), y = s ? .84 : .8; await c.drag('mem-0', .5, y); await c.wait(400); await c.shot(); await c.drag('mem-1', .5, y); await c.wait(300); await c.drag('mem-3', .5, y); await c.wait(400); await go(c);
    await wr(c, 'part-c', 'part-f1', 1000); await pick(c, ['part-s', 'part-d', 'part-c'], 1000); await go(c);
  },
  'who-decides-and-what-do-you-see': async c => {
    await c.tap('march'); await c.wait(3600); await c.shot(); const N = [3, 3, 0, 0, 0, 0, 0, 3, 0], a = [1, 2, 0, 0, 0, 1, 2, 1, 1], R = [3, 2, 0, 1]; for (const k of [0, 1, 3, 5, 6, 7, 8]) while (a[k] !== N[k]) { await c.tap(`cell-${k % 3}-${Math.floor(k / 3)}`); a[k] = R[a[k]]; } await c.shot(); await c.tap('march'); await c.wait(700); await c.shot(); await c.wait(2300); await go(c);
    await c.tap('shuffle'); await c.wait(1500); await c.shot(); await c.wait(1700); await c.tap('cup-0'); await c.wait(600); await c.tap('shuffle'); await c.wait(3300); await c.shot(); for (const q of [0, 1, 2]) if (await c.has('cup-' + q)) { await c.tap('cup-' + q); await c.wait(300); } await c.wait(2000); if (!(await c.has('shuffle'))) await c.wait(1200); await c.shot(); await c.tap('shuffle'); await c.wait(4600); await c.shot(); await c.tap('cup-1'); await c.wait(150); await c.tap('sure'); await c.wait(300); await c.tap('cup-2'); await c.wait(150); if (await c.has('sure')) await c.tap('sure'); await c.wait(1600); await go(c);
  },
  'now-or-later': async c => {
    await wr(c, 'field-0', 'field-2', 200); await taps(c, ['field-3', 'field-4'], 150); await c.shot(); await c.tap('field-5'); await c.wait(400); await go(c);
    await c.tap('way-1'); await c.wait(1000); await c.shot(); await c.wait(2100); await c.tap('way-0'); await c.wait(2700); await c.tap('way-1'); await c.wait(3700); await c.shot(); await c.tap('way-1'); await c.wait(3100); await go(c);
    await taps(c, ['cell-1-3', 'cell-4-1'], 150); await c.tap('fetch'); await c.wait(2100); await c.shot(); await taps(c, ['cell-2-2', 'cell-3-2'], 150); await c.shot(); await c.tap('fetch'); await c.wait(3000); await go(c);
  },
  'how-good-is-it-here': async c => {
    await wr(c, 'cell-0-2', 'cell-3-0', 300); await taps(c, ['cell-2-1', 'cell-0-2'], 250); await c.wait(300); await go(c);
    await wr(c, 'val-95', 'val-90', 300); await taps(c, ['val-81'], 250); await c.shot(); await taps(c, ['val-73', 'val-66'], 250); await c.wait(300); await go(c);
    await wr(c, 'q-1', 'q-0', 400); await taps(c, ['q-0'], 300); await c.shot(); for (let i = 0; i < 6 && !(await c.has('go')); i++) { for (const d of [0, 3]) if (await c.has('q-' + d)) { await c.tap('q-' + d); await c.wait(350); } } await c.wait(500); await go(c);
  },
  'planning-ahead': async c => {
    await wr(c, 'cell-0-0', 'cell-3-0', 200); await c.tap('cell-4-1'); await c.wait(500); await c.shot(); await taps(c, ['cell-2-0', 'cell-3-1', 'cell-4-2'], 150); await c.wait(500); await taps(c, ['cell-1-0', 'cell-3-2', 'cell-4-3'], 150); await c.wait(900); await c.shot(); await c.wait(3500); await go(c);
    await wr(c, 'cell-0-0', 'cell-2-0', 300); await taps(c, ['cell-3-2', 'cell-2-2'], 250); await c.wait(300); await c.shot(); if (await c.has('judge')) await c.tap('judge'); await c.wait(500); for (const k of ['cell-1-2', 'cell-0-2', 'cell-0-1']) if (!(await c.has('judge')) && !(await c.has('go'))) { await c.tap(k); await c.wait(350); } await c.shot(); if (await c.has('judge')) await c.tap('judge'); await c.wait(1100); await go(c);
    await c.tap('car-1'); await c.wait(1700); await c.shot(); await c.wait(2100); await c.tap('car-0'); await c.wait(3900); await c.tap('car-0'); await c.wait(1700); await c.shot(); await c.wait(2100); await c.tap('car-1'); await c.wait(3900); await go(c);
  },
  'search-before-you-move': async c => {
    await c.tap('tile-1'); await c.wait(400); await c.shot(); await c.tap('tile-1'); await c.wait(200); for (const t of ['5', '4', '1', '2', '3']) { await c.tap('tile-' + t); await c.wait(250); } await c.wait(300); await c.shot(); await go(c);
    await taps(c, ['leaf-0-0', 'leaf-0-1', 'leaf-0-2'], 200); await c.tap('leaf-1-0'); await c.wait(200); await c.shot(); await c.tap('leaf-1-1'); await c.wait(300); await c.shot(); await c.tap('cut-1'); await c.wait(300); await wr(c, 'cut-2', 'leaf-2-0', 300); await c.tap('cut-2'); await c.wait(400); await go(c);
    const t = async (k, n) => { for (let i = 0; i < n; i++) await c.tap('land-' + k); }; await t('A', 1); await t('B', 1); await t('C', 2); await c.wait(200); await c.shot(); await t('D', 3); await t('E', 1); await t('F', 1); await t('G', 2); await c.wait(200); await c.shot(); await t('B', 1); await c.wait(600); await go(c);
  },
  'explore-or-exploit': async c => {
    await swipe(c, -1, 700); await c.shot(); await swipe(c, 1, 900); await swipe(c, -1, 900); await swipe(c, 1, 900); await swipe(c, -1, 900); await go(c);
    for (let i = 0; i < 14; i++) { await c.tap('pond-' + (i % 4)); if (i === 5) await c.shot(); } await c.wait(300); await c.shot(); await wr(c, 'pond-0', 'pond-0', 200); for (let i = 0; i < 3; i++) await c.tap('pond-2'); await c.wait(200); await c.tap('pond-2'); await c.wait(500); await go(c);
    await c.tap('robot-0'); await c.wait(3000); await c.shot(); await c.tap('robot-1'); await c.wait(3000); await go(c);
    for (let i = 0; i < 14 && !(await c.has('go')); i++) { await c.tap('bar-' + (i % 3)); await c.wait(120); if (i === 3) await c.shot(); } await c.wait(400); await go(c);
  },
};
