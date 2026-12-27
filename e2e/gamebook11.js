// Scripts that play the later lessons of Worlds 1 to 9 like a person: wrong first, then right.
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
  'the-long-road': async c => {
    await steps(c, ['ask-0', 'ask-1'], 700); await wr(c, 'curtain-1', 'curtain-0', 700); await c.shot(); await go(c);
    await c.wait(700); await c.tap('right'); await c.wait(1200); await c.shot(); for (let i = 0; i < 60 && !(await c.has('go')); i++) { const t = await c.say(); if (i > 9) await c.tap(/1950|1990|2022/.test(t) ? 'left' : 'right').catch(() => 0); await c.wait(500); if (i === 14) await c.shot(); } await go(c);
  },
  'practice-and-exam': async c => {
    await c.drag('pic-7', .5, .75); await c.wait(500); await c.shot(); await c.tap('pic-0'); await c.wait(700); await c.shot(); await go(c); await wr(c, 'exam-0', 'exam-1', 600); await go(c); await c.tap('exam'); await c.wait(500); await wr(c, 'hire-Polly', 'hire-Ollie', 500); await go(c);
  },
  'the-fair-share': async c => {
    await steps(c, ['kid-2', 'kid-0'], 350); await c.shot(); await c.tap('kid-0'); await c.wait(600); await go(c); await wr(c, 'line-7', 'line-5', 1500); await go(c); await wr(c, 'valley-3', 'valley-4', 1500); await steps(c, ['valley-6', 'valley-5', 'valley-8'], 1600); await go(c);
  },
  'stand-up-straight': async c => {
    await c.shot(); const s = await small(c), y = s ? .85 : .81; for (const x of [.8, .65, .5]) { await line(c, [[x, y], [x - .16, y]], 14); } await c.shot(); await line(c, [[.36, y], [.3, y]], 8); await c.wait(500); await go(c);
    await c.tap('straight'); await c.wait(1100); await c.shot(); await c.wait(1900); await wr(c, 'sum-5', 'sum-7', 900); await go(c); await c.shot(); const m = s ? .6 : .57; await line(c, [[.24, m - .1], [.36, m - .12], [.5, m - .06], [.6, m]], 12); await c.wait(500); await wr(c, 'twelve-Yes, turn more', 'twelve-No, 10 is the most', 600); await go(c);
    await wr(c, 'link-2', 'link-0', 1400); await c.tap('link-1'); await c.wait(1400); await c.tap('link-1'); await c.wait(1300); await go(c);
  },
  'every-pair-at-once': async c => {
    const s = await small(c), b = await c.board(), z = Math.min(s ? 66 : 86, b.w * .22), X = i => .5 + i * (z + 6) / b.w, Y = i => (s ? .44 : .41) + (i * (z + 6) + z / 2) / b.h; await c.drag('num-15', X(1), Y(1)); await c.wait(400); await c.shot(); for (const [v, x, y] of [[15, 0, 1], [10, 0, 0], [21, 1, 1], [14, 1, 0]]) { await c.drag('num-' + v, X(x), Y(y)); await c.wait(450); } await c.shot(); await c.wait(700); await wr(c, 'six-5', 'six-6', 800); await go(c);
    await steps(c, ['sky-0-0', 'sky-1-2', 'sky-3-5', 'sky-4-0', 'sky-6-4'], 250); await c.shot(); await c.wait(900); await wr(c, 'fifty-1,000', 'fifty-50', 800); await go(c);
    const fz = Math.min(b.w * .3, b.h * .17), fx = i => .5 + (i ? 1 : -1) * (fz / 2 + 3) / b.w, fy = i => (s ? .36 : .33) + (fz / 2 + i * (fz + 6)) / b.h; for (const i of [0, 1, 2, 3]) { await c.drag('worker-' + i, fx(i % 2), fy(i >> 1)); await c.wait(400); } await c.wait(700); await c.shot(); await c.wait(1900); await wr(c, 'why-To lose the zeros', 'why-To share the work', 600); await go(c);
  },
  'slices-sheets-and-stretches': async c => {
    await steps(c, ['chop', 'chop'], 400); await c.shot(); await steps(c, ['chop', 'chop', 'chop'], 400); await c.shot(); await c.wait(1200); await wr(c, 'two-15', 'two-8', 700); await go(c);
    await taps(c, [0, 1, 2, 3, 4, 5].map(i => 'tile-' + i)); await c.shot(); await taps(c, [6, 7, 8].map(i => 'tile-' + i)); await c.wait(1000); await wr(c, 'ten-4', 'ten-10', 700); await go(c); await c.shot(); const b = await c.board(), s = b.h < 600, z = Math.min(b.w * .34, b.h * .185), x = .13 + z / b.w, y = (s ? .36 : .33) + z / b.h; await line(c, [[x, y], [x + z / b.w * .4, y + z / b.h * .4]]); await c.wait(500); await c.shot(); await line(c, [[x, y], [x + z / b.w, y + z / b.h]], 20); await c.wait(1700); await wr(c, 'paint-4', 'paint-2', 1000); await wr(c, 'one-More than 1', 'one-Still 1', 700); await go(c);
  },
  'up-to-here': async c => {
    const y = .5; for (let x = .06; x < .98; x += .1) { await line(c, [[x, y], [Math.min(.985, x + .1), y]], 10); if (x > .4 && x < .5) await c.shot(); } await c.wait(500); await wr(c, 'taller-70%', 'taller-30%', 800); await go(c); await wr(c, 'cm-163', 'cm-187', 500); await c.shot(); await c.wait(1000); await c.tap('cm-175'); await c.wait(1500); await c.tap('cm-163'); await c.wait(1500); await go(c); await wr(c, 'crowd-1', 'crowd-0', 1200); await wr(c, 'crowd-1', 'crowd-2', 1000); await go(c);
  },
  'lopsided-and-spiky': async c => {
    await wr(c, 'tail-0', 'tail-2', 1100); await steps(c, ['tail-0', 'tail-1', 'tail-2'], 1100); await c.shot(); await c.tap('tail-0'); await c.wait(1100); await go(c); await c.wait(2800); await c.tap('wilda'); await c.wait(300); await c.shot(); await c.see('share-0', 25000); await c.wait(300); await wr(c, 'share-0', 'share-1', 600); await go(c);
    const s = await small(c); await c.drag('pow-2', .5, s ? .46 : .43); await c.wait(400); await c.shot(); await c.drag('pow-2', .2, s ? .46 : .43); await c.wait(400); await c.drag('pow-3', .5, s ? .46 : .43); await c.wait(400); await c.drag('pow-4', .8, s ? .46 : .43); await c.wait(500); await go(c);
  },
  'how-long-until-it-happens': async c => {
    for (let i = 0; i < 22; i++) { await c.tap('roll'); await c.wait([1, 2, 13, 16, 17, 21].includes(i) ? 850 : 130); if (i === 9) await c.shot(); } await c.wait(500); await wr(c, 'avg-1', 'avg-6', 1100); await wr(c, 'third-9', 'third-18', 900); await go(c);
    for (let i = 0; i < 90; i++) { if (await c.has('mails-12')) break; await c.tap('bus'); await c.wait(180); if (i === 40) await c.shot(); } await wr(c, 'mails-7', 'mails-12', 800); await go(c); await c.tap('bag0-5 of 10'); await c.wait(1500); await wr(c, 'bag1-5 of 9', 'bag1-4 of 9', 1500); await c.tap('bag2-3 of 8'); await c.wait(1500); await go(c);
  },
  'averages-that-add-up': async c => {
    await steps(c, Array(3).fill('mix'), 300); await c.shot(); await steps(c, Array(9).fill('mix'), 250); await c.shot(); await c.wait(1100); await wr(c, 'dice-24', 'dice-14', 900); await go(c); await c.tap('shop-0'); await c.wait(2600); await c.shot(); await c.wait(1700); await c.tap('shop-1'); await c.wait(3200); await wr(c, 'nine-1', 'nine-9', 800); await go(c); await steps(c, ['group-0', 'group-1'], 400); await c.wait(900); await wr(c, 'twenty-35', 'twenty-20', 700); await go(c);
  },
  'tests-without-a-bell': async c => {
    await steps(c, ['mix', 'mix'], 250); await c.shot(); await steps(c, ['mix', 'mix', 'mix', 'mix'], 200); await c.see('pv-3', 9000); await c.wait(400); await c.shot(); const b = (await c.p.evaluate(() => [...document.querySelectorAll('[data-testid^="pv-0.0"]')].map(e => e.dataset.testid)))[0]; await wr(c, 'pv-3', b, 900); await go(c);
    await wr(c, 'person-1', 'person-3', 250); await steps(c, ['person-4', 'person-0', 'person-2', 'person-1'], 250); await c.wait(1000); await wr(c, 'calm-The t-test', 'calm-The rank test', 700); await go(c);
    await line(c, [[.1, .55], [.2, .55]]); await c.wait(300); await c.shot(); for (const x of [.36, .38, .4, .42, .44]) { if (await c.has('ks-0.3')) break; await line(c, [[x - .08, .55], [x, .55]]); await c.wait(250); } await c.see('ks-0.3'); await wr(c, 'ks-1.1', 'ks-0.3', 700); await go(c);
  },
  'two-ways-to-be-wrong': async c => {
    for (const [i, a] of [0, 1, 2, 0, 2, 1].entries()) { await c.tap('door'); await c.wait(300); if (!i) await wr(c, 'judge-2', 'judge-0'); else await c.tap('judge-' + a); if (i === 1) await c.shot(); await c.wait(1150); } await go(c);
    await steps(c, [13, 38, 52, 71, 96].map(i => 'room-' + i), 200); await c.wait(800); await wr(c, 'five-0', 'five-5', 1000); await wr(c, 'twenty-80', 'twenty-20', 900); await go(c);
    for (const y of [.4, .52, .63, .74]) { await line(c, [[.06, y - .02], [.95, y - .02]], 14); await line(c, [[.95, y + .02], [.06, y + .02]], 14); } await c.shot(); await c.see('ten-10', 4000).catch(async () => { for (const y of [.36, .44, .56, .68, .78]) await line(c, [[.04, y], [.97, y]], 14); }); await wr(c, 'ten-40', 'ten-10', 700); await go(c);
  },
  'believe-look-update': async c => {
    await c.tap('door-3'); await c.wait(400); await c.shot(); await c.tap('door-6'); await c.wait(400); await c.tap('door-4'); await c.wait(400); await c.shot(); for (let i = 0; i < 6 && !(await c.has('post-Prior')); i++) { await c.tap('door-5'); await c.wait(900); } await wr(c, 'post-Prior', 'post-Posterior', 900); await go(c);
    await wr(c, 'box-1', 'box-4'); await steps(c, [3, 5, 2, 6, 1].map(i => 'box-' + i), 250); await c.wait(1000); await wr(c, 'say-It’s exactly the middle', 'say-It’s in there with 95% probability', 700); await go(c);
    for (let i = 0; i < 8; i++) { await c.tap('coin-0'); await c.wait(120); if (i === 2) await c.shot(); } await c.wait(2600); await wr(c, 'mix-0.8', 'mix-0.6', 700); await go(c); await wr(c, 'shop-2', 'shop-0', 1800); await go(c);
  },
  'more-ways-to-guess': async c => {
    await steps(c, [0, 1, 2, 3].map(i => 'watch-' + i), 150); await c.shot(); await steps(c, ['watch-4', 'watch-5'], 200); await c.wait(300); await c.drag('mean', .22, (await small(c)) ? .45 : .42); await c.wait(1500); await wr(c, 'five-5', 'five-0.2', 700); await go(c);
    await steps(c, ['fire', 'fire'], 300); await c.shot(); await steps(c, ['fire', 'fire', 'fire'], 300); await c.wait(1200); await wr(c, 'ruler-Yes, with enough data', 'ruler-No, it stays wrong', 700); await go(c); await wr(c, 'ramp-0', 'ramp-2', 1200); await c.shot(); await c.wait(1500); await wr(c, 'err-0.1', 'err-0.3', 700); await go(c);
    await steps(c, [0, 1, 2].map(i => 'artist-' + i), 300); await c.shot(); await steps(c, ['artist-3', 'artist-4'], 300); await c.wait(1500); await wr(c, 'artist-3', 'artist-2', 1100); await wr(c, 'twelve-1', 'twelve-12', 700); await go(c);
  },
  'the-right-picture': async c => {
    await wr(c, 'chart-1', 'chart-0', 700); await c.shot(); await c.wait(700); await steps(c, ['chart-1', 'chart-2', 'chart-3'], 1300); await go(c); await c.shot(); await line(c, [[.5, .5], [.5, .6]]); await c.wait(300); await c.shot(); await line(c, [[.5, .5], [.5, .8]]); await c.wait(1500); await wr(c, 'fifty-All the numbers are wrong', 'fifty-Differences look too big', 700); await go(c);
    await wr(c, 'cell-1-1', 'cell-0-0', 300); await steps(c, ['cell-1-1', 'cell-0-1', 'cell-2-0', 'cell-0-0', 'cell-1-0', 'cell-2-1'], 300); await c.wait(900); await wr(c, 'oslo-75', 'oslo-135', 700); await go(c); await wr(c, 'gauge-0', 'gauge-1'); await steps(c, [3, 5, 6, 7].map(i => 'gauge-' + i), 250); await c.wait(800); await go(c);
  },
  'fill-gaps-like-a-pro': async c => {
    await wr(c, 'folk-3', 'folk-0'); await steps(c, ['folk-1', 'folk-2'], 250); await c.wait(900); await wr(c, 'bo-39', 'bo-43', 700); await go(c); await wr(c, 'col-1', 'col-0'); await steps(c, [1, 0, 1, 0, 1, 0, 1].map(i => 'col-' + i), 250); await c.wait(1000); await wr(c, 'how-Always the mean', 'how-A small model on the other columns', 700); await go(c);
    await steps(c, [0, 0, 1, 1].map(i => 'gap-' + i), 200); await c.shot(); await steps(c, [0, 0, 0, 1, 1, 1].map(i => 'gap-' + i), 200); await c.wait(800); await wr(c, 'gap-0', 'gap-1', 900); await wr(c, 'same-All five are wrong', 'same-The gaps hardly matter', 700); await go(c);
  },
  'the-missing-planes': async c => {
    await c.tap('land'); await c.wait(300); await c.shot(); await c.wait(400); await steps(c, ['land', 'land'], 700); const y = (await small(c)) ? .52 : .49; await c.drag('plate', .8, y); await c.wait(400); await c.shot(); await c.drag('plate', .5, y - .13); await c.wait(500); await c.shot(); await c.wait(1000); await wr(c, 'who-The founders’ names', 'who-Everyone else who left school', 700); await go(c);
    await c.tap('spot-0'); await c.wait(1300); await c.shot(); await c.tap('spot-2'); await c.wait(2700); await wr(c, 'bank-Those who paid back', 'bank-Those it refused', 700); await go(c); await c.tap('page-0'); await c.wait(300); await c.tap('rules'); await c.wait(300); await wr(c, 'page-1', 'page-0', 300); await c.tap('page-2'); await c.wait(300); await c.shot(); await c.wait(1700); await c.tap('page-2'); await c.wait(2000); await c.tap('page-4'); await c.wait(900); await go(c);
  },
};
