// Scripts that play World 8 (Classic machine learning) like a person: wrong first, then right.
const go = async (c, ms = 9000) => { await c.see('go', ms); await c.wait(500); await c.shot(); await c.tap('go'); await c.wait(500); };
const taps = async (c, ids, ms = 200) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
/** wrong answer, photo, right answer */
const wr = async (c, a, b, ms = 300) => { await c.tap(a); await c.wait(ms); await c.shot(); await c.tap(b); await c.wait(ms); };
const swipe = async (c, d, ms = 700) => { await c.see('swipe'); await c.wait(350); const b = await c.box('swipe'); await c.path([[b.x, b.y], [b.x + d * b.w * .85, b.y]], 16, 6); await c.wait(ms); };
/** a line across the board, in fractions of it */
const line = async (c, pts, n = 10, ms = 6) => { const b = await c.board(); await c.path(pts.map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), n, ms); };
const poke = async (c, x, y) => line(c, [[x, y], [x + .002, y]]);
const small = async c => (await c.board()).h < 600;
module.exports = {
  'linear-regression': async c => {
    const b = await c.board(), sm = b.h < 600, y0 = sm ? .35 : .3, h = sm ? .42 : .43, Y = v => y0 + (1 - v) * h, x0 = 26 / b.w, x1 = 1 - x0;
    await line(c, [[x0, Y(.5)], [x1, Y(.55)]]); await c.wait(300); await c.shot(); await c.wait(700); await line(c, [[x0, Y(.16)], [x1, Y(.9)]]); await go(c);
    await taps(c, ['veg-0', 'veg-1', 'veg-2', 'veg-3']); await c.shot(); await taps(c, ['veg-4', 'veg-5']); await c.wait(300); await c.shot(); await c.tap('letgo'); await c.wait(2300); await wr(c, 'band-the price', 'band-the miss'); await go(c);
    await c.shot(); await taps(c, ['scoop', 'scoop', 'scoop'], 500); await c.wait(600); await wr(c, 'weight-€3', 'weight-€2'); await wr(c, 'bias-€0', 'bias-€1'); await wr(c, 'five-€10', 'five-€11'); await c.wait(300); await go(c);
  },
  'how-wrong-are-we': async c => {
    await c.shot(); await taps(c, ['stone-0', 'stone-1', 'stone-2'], 300); await c.wait(700); await wr(c, 'mae-4 m', 'mae-2 m'); await c.wait(300); await taps(c, ['sq-0', 'sq-1', 'sq-2'], 300); await c.wait(700); await wr(c, 'mse-2', 'mse-6'); await go(c);
    await c.shot(); await wr(c, 'root-3', 'root-2.4'); await c.wait(300); await wr(c, 'ben', 'ada'); await go(c);
    const b = await c.board(), sm = b.h < 600, s = Math.min(b.w - 70, b.h * (sm ? .43 : .44)), x0 = (b.w - s) / 2, y0 = b.h * (sm ? .34 : .29); for (const r of [.15, .4, .65]) { await c.path([[b.l + x0 + s * .06, b.t + y0 + s * r], [b.l + x0 + s * .94, b.t + y0 + s * r]], 12, 5); if (r === .4) await c.shot(); } await c.wait(500); await wr(c, 'r2-0.2', 'r2-0.8'); await c.wait(300); await go(c);
  },
  'many-clues-at-once': async c => {
    await c.shot(); await c.tap('clue-0'); await c.wait(900); await c.shot(); await c.wait(1300); await taps(c, ['clue-1', 'clue-2'], 2100); await wr(c, 'room-+5', 'room-+2'); await go(c);
    await wr(c, 'stop-14', 'stop-10'); await c.wait(1800); await c.shot(); await c.wait(2200); await go(c); await c.shot(); for (let i = 0; i < 6; i++) { await c.tap('water'); await c.wait(350); if (i % 2) await c.shot(); } await c.wait(500); await wr(c, 'why-plants hate water', 'why-each glass helps'); await c.wait(300); await go(c);
  },
  'bending-the-line': async c => {
    await c.shot(); await wr(c, 'tilt', 'lift'); await c.wait(900); await c.tap('sq'); await c.wait(1300); await go(c); const sm = await small(c), rh = sm ? .15 : .155, b = await c.board(), y = r => (sm ? .32 : .27) + r * (rh + 8 / b.h) + rh / 2;
    await c.shot(); await c.drag('pow-0', .5, y(0)); await c.wait(300); await c.shot(); await c.drag('pow-0', .5, y(1)); await c.wait(300); await c.drag('pow-1', .5, y(2)); await c.wait(300); await c.drag('pow-2', .5, y(0)); await c.wait(500); await go(c); await c.shot(); await wr(c, 'wild', 'calm'); await c.wait(1000); await go(c);
  },
  'the-regression-family': async c => {
    const sm = await small(c), y0 = sm ? .34 : .29, h = sm ? .42 : .44; await line(c, [[.92, y0 + h * .55], [.92, y0 + h * .35]]); await c.wait(300); await c.shot(); await line(c, [[.92, y0 + h * .5], [.92, y0 + 2 / 800]]); await c.wait(400); await wr(c, 'calm-squared', 'calm-Huber'); await go(c);
    await c.shot(); await wr(c, 'min-5', 'min-8'); await go(c); await c.shot(); await wr(c, 'shape-0', 'shape-1'); await c.wait(300); await c.tap('shape-2'); await c.wait(400); await c.tap('shape-0'); await c.wait(400); await go(c);
    await c.shot(); await taps(c, ['gam-0', 'gam-1'], 400); await c.wait(900); await wr(c, 'voice-temperature', 'voice-weekday'); await go(c); await wr(c, 'call0-Huber', 'call0-Survival'); await c.wait(700); await wr(c, 'call1-GAM', 'call1-Quantile'); await c.wait(700); await wr(c, 'call2-GLM', 'call2-Survival'); await c.wait(500); await go(c);
  },
  'how-long-does-it-last': async c => {
    await c.shot(); await c.tap('next'); await c.wait(700); await c.shot(); await c.tap('next'); await c.wait(1100); await wr(c, 'least-exactly 2 days', 'least-at least 2 days'); await go(c); await wr(c, 'k1-20 %', 'k1-80 %'); await c.wait(400); await wr(c, 'k2-Yes', 'k2-No'); await c.wait(400); await wr(c, 'k3-75 %', 'k3-64 %'); await go(c);
    await wr(c, 'man-1', 'man-0'); await taps(c, ['man-3', 'man-4', 'man-7', 'man-8']); await c.wait(600); await wr(c, 'haz-1 in 2', 'haz-1 in 5'); await go(c); await c.shot(); await c.tap('cox-0'); await c.wait(700); await c.shot(); await c.tap('cox-1'); await c.wait(700); await c.tap('cox-2'); await c.wait(900); await go(c);
  },
  'logistic-regression': async c => {
    for (let i = 0; i < 8; i++) { await c.tap('cat'); await c.wait(330); if (i === 1 || i === 6) await c.shot(); } await go(c); const b = await c.board(), sm = b.h < 600, y1 = sm ? .71 : .66, h = sm ? .23 : .24, X = n => (50 + (n - .4) / 8.2 * (b.w - 74)) / b.w;
    await poke(c, X(4), y1 - h * .4); await c.wait(300); await c.shot(); await poke(c, X(8.1), y1 - h * 1.14); await c.wait(200); await poke(c, X(.9), y1 + h * .15); await c.wait(400); await c.shot(); await c.tap('squash'); await c.wait(1500); await wr(c, 'read-88 strokes', 'read-88 % purr'); await go(c);
    await c.shot(); await line(c, [[X(2), y1 - h * .5], [X(3), y1 - h * .5]]); await c.wait(300); await c.shot(); await line(c, [[X(3), y1 - h * .5], [X(4.5), y1 - h * .5]]); await c.wait(500); await wr(c, 'three-purr', 'three-scratch'); await c.wait(300); await go(c);
  },
  'learning-from-being-wrong': async c => {
    await c.shot(); await c.tap('sure-50'); await c.wait(1700); await c.shot(); await c.tap('sure-90'); await c.wait(1700); await c.tap('sure-99'); await c.wait(700); await c.shot(); await c.wait(1200); await wr(c, 'dry-soaked', 'dry-almost dry'); await go(c);
    await wr(c, 'up', 'down'); await wr(c, 'pull0-+0.1', 'pull0-+0.9'); await c.wait(1700); await wr(c, 'down', 'up'); await wr(c, 'pull1-+0.8', 'pull1-−0.8'); await c.wait(1700); await go(c); await wr(c, 'odds-8', 'odds-4'); await c.wait(400); await c.shot(); await c.tap('spot-0'); await c.wait(900); await c.shot(); await c.tap('spot-2.2'); await c.wait(900); await go(c);
  },
  'more-than-two-classes': async c => {
    await c.shot(); await taps(c, ['score-0', 'score-1', 'score-2'], 300); await c.shot(); await c.tap('pour'); await c.wait(1500); await wr(c, 'full-3 %', 'full-100 %'); await go(c); await c.shot(); await wr(c, 'taster-0', 'taster-1'); await c.wait(900); await c.shot(); await c.tap('taster-0'); await c.wait(900); await go(c);
    await wr(c, 'lab-1', 'lab-0'); await taps(c, ['lab-2', 'lab-4']); await c.wait(900); await wr(c, 'soft-Yes', 'soft-No'); await c.wait(300); await go(c);
  },
  'the-confusion-matrix': async c => {
    const b = await c.board(), sm = b.h < 600, lw = b.w < 350 ? 50 : 60, u = (b.w - 24 - lw) / 2, X = k => (12 + lw + (k % 2 + .5) * u) / b.w, Y = k => (sm ? .39 : .34) + (Math.floor(k / 2) + .5) * (sm ? .165 : .155); await c.shot(); await c.drag('case', X(1), Y(1)); await c.wait(300); await c.shot();
    for (const k of [0, 2, 3, 1, 0, 3]) { await c.drag('case', X(k), Y(k)); await c.wait(500); } await go(c); await wr(c, 'cell-1', 'cell-0'); await c.tap('cell-3'); await c.wait(700); await wr(c, 'acc-60 %', 'acc-85 %'); await go(c); await c.shot(); await wr(c, 'buy-1', 'buy-0'); await c.wait(500); await go(c);
  },
  'precision-and-recall': async c => {
    await taps(c, ['swim-0', 'swim-1', 'swim-2', 'swim-3', 'swim-5']); await c.shot(); await c.tap('haul'); await c.wait(1200); await wr(c, 'prec-4 of 8', 'prec-4 of 5'); await c.wait(400); await wr(c, 'rec-4 of 5', 'rec-4 of 8'); await go(c);
    for (const i of [0, 1, 2]) { await c.tap('net-' + i); await c.wait(900); await c.shot(); } await c.wait(500); await wr(c, 'trade-rises too', 'trade-falls'); await go(c); await wr(c, 'job0-precision', 'job0-recall'); await c.wait(900); await wr(c, 'job1-recall', 'job1-precision'); await c.wait(900); await c.tap('job2-precision'); await c.wait(900); await go(c);
  },
  'f1-and-friends': async c => {
    await c.shot(); await c.tap('car-0'); await c.wait(1100); await c.shot(); await c.wait(1300); if (await c.has('car-1') && !await c.has('f1-0.5')) { await c.tap('car-1'); await c.wait(2400); } await wr(c, 'f1-0.75', 'f1-0.67'); await go(c); await wr(c, 'pit-1', 'pit-2'); await c.wait(300); await go(c);
    await taps(c, ['team-0', 'team-1', 'team-2'], 300); await c.wait(700); await wr(c, 'macro-96', 'macro-70'); await go(c); await c.shot(); await wr(c, 'bill-0', 'bill-2'); await c.wait(500); await go(c);
  },
  'roc-and-auc': async c => {
    await wr(c, 'right', 'up'); await taps(c, ['up'], 300); await wr(c, 'up', 'right'); await c.shot(); await taps(c, ['up', 'right', 'right'], 300); await go(c); await c.shot(); await c.tap('fill'); await c.wait(1000); await c.shot(); await c.wait(1100); await wr(c, 'area-0.5', 'area-0.89'); await go(c);
    await wr(c, 'side-1', 'side-0'); await c.wait(400); await wr(c, 'side-0', 'side-1'); await c.wait(300); await c.tap('side-0'); await c.wait(1300); await wr(c, 'coin-all', 'coin-half'); await c.wait(300); await go(c);
  },
  'can-you-trust-90': async c => {
    for (let i = 0; i < 10; i++) { await c.tap('day-' + i); if (i === 5) await c.shot(); } await c.wait(700); await wr(c, 'frog-a show-off', 'frog-honest'); await c.wait(1000); await c.shot(); for (let i = 0; i < 10; i++) await c.tap('day-' + i); await c.wait(700); await wr(c, 'parrot-honest', 'parrot-a show-off'); await go(c);
    await c.shot(); await wr(c, 'col-1', 'col-4'); await c.wait(200); await c.shot(); await taps(c, ['col-2', 'col-3']); await go(c); await c.shot(); await c.tap('cool-4'); await c.wait(1100); await c.shot(); await c.wait(1300); await c.tap('cool-2'); await c.wait(1400); await go(c);
  },
  'scores-for-special-cases': async c => {
    await wr(c, 'gauge-0', 'gauge-1'); await go(c); await wr(c, 'kappa-0.25', 'kappa-0.5'); await go(c); await wr(c, 'brier-0.4', 'brier-0.04'); await go(c); await wr(c, 'off-0', 'off-1'); await c.wait(400); await wr(c, 'mean-60 %', 'mean-30 %'); await go(c);
    await wr(c, 'lamp-2', 'lamp-0'); await c.shot(); await c.tap('lamp-1'); await c.wait(900); await go(c);
  },
  'too-simple-too-wild': async c => {
    await c.shot(); for (const i of [0, 1, 2]) { await c.tap('knit-' + i); await c.wait(300); await c.shot(); } await c.tap('night'); await c.wait(1700); await wr(c, 'knit-1', 'knit-2'); await c.wait(300); await wr(c, 'name-underfitting', 'name-overfitting'); await go(c); await c.shot(); await c.tap('curtain-0'); await c.wait(300); await c.tap('curtain-1'); await c.wait(900); await wr(c, 'gap-70', 'gap-29'); await go(c);
    const b = await c.board(), y = b.h < 600 ? .47 : .42, X = k => (12 + (k + .5) * (b.w - 24) / 3) / b.w; await c.drag('model', X(1), y); await c.wait(300); await c.shot(); for (const k of [2, 0, 1]) { await c.drag('model', X(k), y); await c.wait(500); } await go(c);
  },
  'bias-and-variance': async c => {
    await c.shot(); for (let i = 0; i < 5; i++) { await c.tap('fire'); await c.wait(330); } await wr(c, 'hand', 'sight'); await c.wait(1100); for (let i = 0; i < 5; i++) { await c.tap('fire'); await c.wait(330); } await wr(c, 'sight', 'hand'); await c.wait(1100); await go(c);
    await wr(c, 'var', 'bias'); await c.wait(300); await wr(c, 'bias', 'var'); await c.wait(300); await c.tap('bias'); await c.wait(400); await go(c); await c.wait(900); await c.shot(); await wr(c, 'tower-1', 'tower-2'); await c.wait(300); await wr(c, 'noise-bias', 'noise-the noise'); await c.wait(300); await go(c);
  },
  'cross-validation': async c => {
    await c.shot(); await c.tap('scout-0'); await c.wait(500); await c.shot(); await c.wait(700); await wr(c, 'scout-0', 'scout-3'); await c.wait(1000); await taps(c, ['scout-1', 'scout-2', 'scout-4'], 1150); await go(c); await wr(c, 'bar-0', 'bar-3'); await c.wait(400); await wr(c, 'mean-80', 'mean-82'); await go(c);
    await c.shot(); for (let i = 0; i < 6; i++) { await c.tap('ant-' + i); if (i === 2) await c.shot(); } await c.wait(800); await wr(c, 'hundred-5 ×', 'hundred-100 ×'); await c.wait(300); await go(c);
  },
  'ridge-keep-it-small': async c => {
    await c.shot(); await c.tap('kite-0'); await c.wait(200); await c.shot(); await c.tap('kite-1'); await c.wait(1300); await wr(c, 'calm-more data', 'calm-calmer weights'); await go(c); await wr(c, 'team-0', 'team-1'); await c.wait(300); await go(c); await c.shot(); await c.tap('string-0'); await c.wait(1500); await c.shot(); await c.wait(1300); await c.tap('string-2'); await c.wait(800); await c.shot(); await c.wait(1400); await c.tap('string-1'); await c.wait(2000); await go(c);
  },
  'lasso-throw-it-out': async c => {
    await c.shot(); await c.tap('wave'); await c.wait(400); await c.shot(); await c.tap('wave'); await c.wait(1100); await wr(c, 'gone-size, garden', 'gone-door, house no.'); await go(c); await c.shot(); for (let i = 0; i < 4; i++) { await c.tap('barrel'); await c.wait(300); } await c.shot(); await c.wait(500); await wr(c, 'never-Yes', 'never-Never'); await go(c);
    await c.shot(); await taps(c, ['w-0', 'w-17', 'w-34', 'w-52', 'w-66', 'w-88'], 150); await go(c); await c.tap('l1'); await c.wait(400); await c.shot(); await c.wait(1500); await c.tap('mix'); await c.wait(900); await go(c);
  },
  'tuning-the-knobs': async c => {
    await c.shot(); await swipe(c, 1); await c.shot(); for (const d of [-1, 1, -1, 1]) await swipe(c, d); await c.wait(300); await go(c); await c.shot(); await c.tap('grid'); await c.wait(1100); await c.shot(); await c.wait(1900); await wr(c, 'cols-9', 'cols-3'); await c.wait(300); await c.tap('random'); await c.wait(1000); await c.shot(); await c.wait(2600); await go(c);
    await c.tap('strip-0'); await c.wait(300); await wr(c, 'strip-0', 'strip-1'); await c.wait(300); await c.shot(); await c.wait(1500); await wr(c, 'strip-0', 'strip-3'); await c.wait(200); await c.tap('strip-0'); await c.wait(1900); await go(c);
  },
  'stop-the-losers-early': async c => {
    await c.shot(); await c.tap('lap'); await c.wait(1300); await wr(c, 'turtle-3', 'turtle-2'); await taps(c, ['turtle-0', 'turtle-4', 'turtle-6']); await c.wait(200); await c.shot(); await c.tap('lap'); await c.wait(1300); await taps(c, ['turtle-1', 'turtle-5']); await c.tap('lap'); await c.wait(1300); await c.tap('turtle-7'); await c.wait(300); await go(c);
    await c.shot(); await wr(c, 'look-0', 'look-2'); await c.wait(300); await wr(c, 'many-guess', 'many-run several races'); await go(c); await wr(c, 'pop-0', 'pop-1'); await c.wait(600); await c.shot(); await c.wait(1500); await c.tap('pop-3'); await c.wait(2000); await go(c);
    await c.shot(); await wr(c, 'peb-0', 'peb-5'); await c.wait(300); await c.shot(); await taps(c, ['peb-5'], 500); await c.shot(); await c.tap('peb-5'); await c.wait(1000); await wr(c, 'how-a derivative', 'how-trial and error'); await c.wait(300); await go(c);
  },
  'start-simple': async c => {
    await wr(c, 'teddy-50 %', 'teddy-90 %'); await c.wait(1100); await wr(c, 'party', 'hmm'); await go(c); await wr(c, 'key-0', 'key-1'); await go(c); await wr(c, 'ride-2', 'ride-0'); await c.wait(1300); await wr(c, 'ride-0', 'ride-1'); await c.wait(1300); await c.tap('ride-2'); await c.wait(1400); await go(c);
    await c.wait(700); await wr(c, 'model', 'data'); await c.wait(1300); await wr(c, 'data', 'model'); await c.wait(900); await go(c);
  },
};
