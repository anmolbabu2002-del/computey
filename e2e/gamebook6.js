// Scripts that play World 6 (Chance Canyon) like a person: wrong first, then right.
const go = async (c, ms = 9000) => { await c.see('go', ms); await c.shot(); await c.tap('go'); await c.wait(500); };
const taps = async (c, ids, ms = 200) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
/** wrong answer, photo, right answer */
const wr = async (c, a, b, ms = 300) => { await c.tap(a); await c.wait(ms); await c.shot(); await c.tap(b); await c.wait(ms); };
const swipe = async (c, d, ms = 700) => { await c.see('swipe'); await c.wait(350); const b = await c.box('swipe'); await c.path([[b.x, b.y], [b.x + d * b.w * .85, b.y]], 16, 6); await c.wait(ms); };
/** tap a spot of the board, given in fractions or pixels */
const dot = async (c, x, y, ms = 250) => { const b = await c.board(); await c.path([[b.l + (x <= 1 ? x * b.w : x), b.t + (y <= 1 ? y * b.h : y)], [b.l + (x <= 1 ? x * b.w : x) + 1, b.t + (y <= 1 ? y * b.h : y)]]); await c.wait(ms); };
module.exports = {
  'what-are-the-odds': async c => {
    const b = await c.board(), sm = b.h < 600, R = Math.min(b.w * .37, b.h * .205), cy = b.h * (sm ? .51 : .47); let a = 0;
    const slice = async j => { const w = a + (j + .5) * Math.PI / 4; await dot(c, b.w / 2 + R * .6 * Math.cos(w), cy + R * .6 * Math.sin(w), 150); };
    const land = j => { a = -Math.PI / 2 - (j + .5) * Math.PI / 4; };
    await c.tap('spin'); await c.wait(400); await c.shot(); await slice(1); await slice(2); await c.tap('spin'); await c.wait(3400); await c.shot(); land(0);
    for (const j of [0, 1, 2, 5]) await slice(j); await c.tap('spin'); await c.wait(3400); await c.shot(); land(2);
    for (let j = 0; j < 8; j++) await slice(j); await c.tap('spin'); await c.wait(3300); await go(c);
    await c.shot(); await c.tap('duck-0'); await c.wait(300); await c.shot(); await taps(c, ['duck-2', 'duck-5', 'duck-8'], 400); await c.wait(500); await wr(c, 'comp-1.3', 'comp-0.7'); await go(c);
    await c.shot(); for (let i = 0; i < 5; i++) { if (!(await c.has('toss'))) break; await c.tap('toss'); await c.wait(1100); if (i === 0) await c.shot(); for (const x of ['CF', 'CC', 'CF', 'FC', 'FF'].slice(i, i + 1)) if (await c.has('box-' + x)) await c.tap('box-' + x); await c.wait(600); } await c.wait(600); await wr(c, 'cc-1/3', 'cc-1/4'); await go(c);
  },
  'and-or': async c => {
    const b = await c.board(), sm = b.h < 600, s = Math.min(b.w * .68, b.h * .42), x0 = (b.w - s) / 2 + 18, y0 = b.h * (sm ? .36 : .29);
    await c.tap('rain'); await c.wait(1000); await c.shot(); await c.tap('rain'); await c.wait(1000); await dot(c, x0 + s * .8, y0 + s * .8); await c.shot(); await dot(c, x0 + s * .2, y0 + s * .15); await wr(c, 'and-0.8', 'and-0.15'); await go(c);
    for (let i = 0; i < 5; i++) { await c.tap('flip'); await c.wait(850); } await c.wait(500); await wr(c, 'mem-less than ½', 'mem-exactly ½'); await swipe(c, -1); await c.shot(); await swipe(c, 1); await swipe(c, -1); await swipe(c, 1); await swipe(c, -1); await go(c);
    await c.shot(); await c.tap('kid-1'); await c.wait(300); await c.shot(); await taps(c, [0, 2, 3, 4, 6, 7, 9].map(i => 'kid-' + i), 160); await c.wait(900); await c.shot(); await wr(c, 'yes', 'no', 500); await taps(c, ['kid-2', 'kid-6'], 400); await c.wait(500); await wr(c, 'rule-5 × 4', 'rule-5 + 4 − 2'); await go(c);
  },
  'given-that': async c => {
    await wr(c, 'first-3 of 12', 'first-5 of 12'); await c.wait(400); await c.shot(); await c.tap('sus-0'); await c.wait(300); await taps(c, [1, 3, 4, 7, 8, 10].map(i => 'sus-' + i), 180); await c.wait(700); await wr(c, 'given-5 of 6', 'given-3 of 6'); await go(c);
    await c.shot(); await c.tap('ani-2'); await c.wait(300); await taps(c, [0, 1, 3, 4, 5, 6, 8, 9].map(i => 'ani-' + i), 150); await c.wait(700); await wr(c, 'dog-8 of 10', 'dog-2 of 8'); await c.wait(500); await wr(c, 'leg-1/4', 'leg-1'); await go(c);
    await c.shot(); await c.tap('search'); await c.wait(3500); await c.shot(); await wr(c, 'ten-1 of 1,000', 'ten-1 of 10'); await c.wait(500); await wr(c, 'guilty', 'doubt'); await go(c);
  },
  'tables-of-two': async c => {
    const b = await c.board(), sm = b.h < 600, u = Math.min((b.w - 40) / 4.2, b.h * .13), x0 = b.l + (b.w - u * 4) / 2, y0 = b.t + b.h * (sm ? .34 : .29);
    const sweep = r => c.path([[x0 + u * 1.3, y0 + u * (r + 1.5)], [x0 + u * 3.7, y0 + u * (r + 1.5)]], 12, 8);
    await c.path([[x0 + u * 1.3, y0 + u * 1.5], [x0 + u * 2.2, y0 + u * 1.5]], 12, 8); await c.wait(400); await sweep(0); await c.wait(400); await c.shot(); await sweep(1); await c.wait(400); await wr(c, 'tea-0.3', 'tea-0.4'); await go(c);
    await c.shot(); await c.tap('gate'); await c.wait(1300); await c.shot(); await c.wait(1800); await wr(c, 'train-60', 'train-6'); await wr(c, 'bike-20', 'bike-2'); await wr(c, 'all-15 %', 'all-8 %'); await go(c);
    await c.shot(); for (let i = 0; i < 4; i++) { await c.tap('day'); await c.wait(350); } await c.shot(); await c.tap('curtain'); await c.wait(600); await wr(c, 'ind-yes, a lot', 'ind-no, nothing'); await go(c);
    const N = [[.24, sm ? .39 : .33], [.76, sm ? .39 : .33], [.5, sm ? .58 : .53], [.5, sm ? .79 : .75]].map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), arrow = async (i, j) => { await c.path([N[i], N[j]], 12, 6); await c.wait(350); };
    await c.shot(); await arrow(2, 0); await c.shot(); await arrow(0, 2); await arrow(1, 2); await arrow(2, 3); await c.wait(700); await wr(c, 'back-forwards', 'back-backwards'); await go(c);
  },
  'bayes-rule': async c => {
    await c.shot(); for (const o of ['guess-90 %', 'guess-96 %', 'guess-50 %', 'guess-25 %', 'guess-100 %']) if (await c.has(o)) { await c.tap(o); break; } await c.wait(600); await c.shot(); await c.tap('test'); await c.wait(2600); await c.shot(); await c.tap('look'); await c.wait(1800); await wr(c, 'four-96 %', 'four-25 %'); await go(c);
    await c.shot(); for (const s of ['red', 'red', 'blue']) { await c.tap('bag'); await c.wait(500); if (s === 'blue') { await c.tap('red'); await c.wait(300); await c.shot(); } await c.tap(s); await c.wait(1100); } await wr(c, 'name-posterior', 'name-prior'); await go(c);
    const b = await c.board(), sm = b.h < 600, cw = Math.min(118, b.w * .33), y1 = b.h * (sm ? .38 : .32), S = [[b.w / 2 - cw * .62, y1], [b.w / 2 + cw * .62, y1], [b.w / 2, y1 + 96]], d = async (i, s) => { await c.drag('num-' + i, b.l + S[s][0], b.t + S[s][1], true); await c.wait(400); };
    await c.shot(); await d(1, 0); await c.shot(); await d(0, 0); await d(1, 2); await d(2, 1); await c.wait(700); await wr(c, 'sum-4', 'sum-0.25'); await go(c);
  },
  'random-variables': async c => {
    await c.tap('gift'); await c.wait(500); await c.shot(); await c.wait(900); await c.tap('gift'); await c.wait(1400); await c.tap('gift'); await c.wait(1600); await c.tap('th-0'); await c.wait(300); await c.shot(); await taps(c, ['th-1', 'th-2', 'th-5'], 300); await c.wait(700); await go(c);
    await taps(c, ['ch-0', 'ch-1', 'ch-2'], 350); await c.shot(); await c.tap('ch-1'); await c.wait(300); await c.tap('ch-3'); await c.wait(1300); await wr(c, 'more-Yes', 'more-No, it’s full'); await go(c);
    await c.shot(); await c.tap('spot-5'); await c.wait(1000); await c.shot(); await c.tap('spot-3'); await c.wait(1900); await wr(c, 'play', 'walk'); await go(c);
  },
  'spread': async c => {
    for (let i = 0; i < 4; i++) { await c.tap('bal-0'); await c.wait(1100); await c.tap('bal-1'); if (i === 2) { await c.wait(500); await c.shot(); } await c.wait(1100); } await c.wait(600); await wr(c, 'bal-1', 'bal-0'); await go(c);
    await c.shot(); await taps(c, ['land-0', 'land-1', 'land-2', 'land-3'], 300); await c.shot(); await c.wait(1900); await wr(c, 'avg-100', 'avg-25'); await c.wait(300); await wr(c, 'root-12.5', 'root-5'); await c.wait(500); await go(c);
    await c.shot(); await c.tap('hop'); await c.wait(700); await c.tap('stop'); await c.wait(400); await c.shot(); await c.tap('hop'); await c.wait(700); await c.tap('hop'); await c.wait(700); await c.tap('stop'); await c.wait(1700); await c.shot(); await c.tap('hop'); await c.wait(700); await c.tap('stop'); await c.wait(1700); await wr(c, 'odd-1', 'odd-0'); await c.wait(500); await go(c);
  },
  'the-bell-curve': async c => {
    await c.tap('drop'); await c.wait(500); await c.shot(); await c.wait(900); await c.tap('drop'); await c.wait(1400); await c.tap('drop'); await c.wait(1500); await wr(c, 'bin-0', 'bin-3', 400); await c.wait(3900); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('curtain'); await c.wait(800); await c.shot(); } await c.wait(1300); await wr(c, 'order-38 – 42', 'order-36 – 44'); await wr(c, 'rare-1 in 20', 'rare-almost never'); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('exact'); await c.wait(400); if (i === 1) await c.shot(); } await c.wait(1700); await wr(c, 'height', 'area'); await c.wait(400); await go(c);
  },
  'a-zoo-of-distributions': async c => {
    await taps(c, [0, 1, 2, 3, 4, 5].map(i => 'cage-' + i), 250); await go(c);
    const b = await c.board(), sm = b.h < 600, w = (b.w - 40) / 2, h = Math.min(150, b.h * .155), y = b.h * (sm ? .3 : .25), at = i => [b.l + 15 + (i % 2) * (w + 10) + w / 2, b.t + y + Math.floor(i / 2) * (h + 9) + h / 2];
    await c.shot(); await c.drag('visitor', ...at(3), true); await c.wait(300); await c.shot(); for (const i of [1, 0, 2, 3, 5, 4]) { await c.drag('visitor', ...at(i), true); await c.wait(1000); } await go(c);
    await c.shot(); await wr(c, 'who-0', 'who-2'); await c.wait(1500); await c.shot(); await c.tap('who-5'); await c.wait(1700); await c.shot(); await c.tap('who-1'); await c.wait(1900); await go(c);
  },
  'more-useful-shapes': async c => {
    await c.tap('cast'); await c.wait(300); await c.shot(); await c.wait(500); await c.tap('cast'); await c.wait(1100); await c.tap('cast'); await c.wait(8000); await wr(c, 'short-long ones', 'short-short ones'); await wr(c, 'mem-0 min', 'mem-5 min'); await go(c);
    for (const [i, r] of [[0, 0], [1, 0], [2, 1], [3, 0]]) { await c.tap('throw'); await c.wait(900); if (i === 2) { await c.tap('rod-0'); await c.wait(300); await c.shot(); } await c.tap('rod-' + r); await c.wait(400); } await c.wait(800); await wr(c, 'count-Beta(3, 1)', 'count-Beta(4, 2)'); await c.tap('more'); await c.wait(1800); await go(c);
    await wr(c, 'leg-0', 'leg-1'); await go(c); const sm = (await c.board()).h < 600, F = [[.27, sm ? .43 : .38], [.74, sm ? .43 : .38], [.5, sm ? .65 : .61]];
    await c.shot(); await c.drag('mx-2', ...F[2]); await c.wait(300); await c.shot(); await c.drag('mx-1', ...F[0]); await c.wait(300); await c.drag('mx-2', ...F[1]); await c.wait(300); await c.drag('mx-0', ...F[2]); await c.wait(700); await go(c);
  },
  'heavy-tails': async c => {
    await c.tap('fish'); await c.wait(700); await c.shot(); await c.wait(2700); await wr(c, 'mean-stays the same', 'mean-drops a lot'); await go(c);
    await wr(c, 'z2-1,100', 'z2-600'); await c.wait(500); await wr(c, 'z3-300', 'z3-400'); await c.wait(500); await wr(c, 'z4-200', 'z4-300'); await c.wait(500); await wr(c, 'z10-600', 'z10-120'); await go(c);
    await c.shot(); await c.tap('glasses'); await c.wait(800); await c.shot(); await c.wait(1000); await wr(c, 'log-each step: + 10', 'log-each step: × 10'); await go(c);
    for (let i = 0; i < 3; i++) { await c.tap('fish'); await c.wait(1500); if (i === 0) await c.shot(); } await c.wait(1700); await wr(c, 'sh-0', 'sh-1'); await go(c);
    await c.shot(); await taps(c, ['share', 'share', 'share'], 350); await wr(c, 'crew0-α = 50', 'crew0-α = 0.1'); await c.wait(1100); await taps(c, ['share', 'share', 'share'], 350); await wr(c, 'crew1-α = 0.1', 'crew1-α = 50'); await c.wait(1200); await go(c);
  },
  'moving-together': async c => {
    const sm = (await c.board()).h < 600, y = sm ? [.36, .535, .71] : [.31, .5, .69];
    await c.shot(); await c.drag('medal-plus', .7, y[0]); await c.wait(300); await c.shot(); await c.drag('medal-minus', .7, y[0]); await c.wait(300); await c.drag('medal-plus', .7, y[1]); await c.wait(300); await c.drag('medal-zero', .7, y[2]); await c.wait(400); await go(c);
    await wr(c, 'card-0', 'card-1'); await c.shot(); await c.wait(1300); await wr(c, 'card-1', 'card-0'); await c.wait(1500); await wr(c, 'card-0.9', 'card--0.9'); await c.wait(1500); await wr(c, 'card-1', 'card-0.6'); await c.wait(1500); await go(c);
    await c.shot(); await c.tap('curtain'); await c.wait(500); await wr(c, 'pup-0', 'pup-1'); await go(c);
    await c.shot(); await swipe(c, 1); await c.shot(); for (const d of [-1, 1, -1, 1]) await swipe(c, d); await c.wait(600); await go(c);
  },
  'which-kind-of-together': async c => {
    await c.tap('sock-2'); await c.wait(300); await c.shot(); await taps(c, [1, 3, 0, 4, 2].map(i => 'sock-' + i), 250); await c.wait(1400); await wr(c, 'pear-exactly 1', 'pear-about 0.9'); await c.wait(1700); await wr(c, 'spear-0.5', 'spear-1'); await go(c);
    await c.shot(); await taps(c, ['age-0', 'age-1', 'age-2'], 500); await c.shot(); await c.wait(1700); await wr(c, 'left-even more', 'left-almost nothing'); await go(c);
    await c.shot(); await c.tap('it-0-🧣'); await c.wait(300); await c.tap('it-0-🧦'); await c.wait(300); await c.tap('it-1-🧤'); await c.wait(900); await wr(c, 'all-8', 'all-6'); await wr(c, 'jac-1/2', 'jac-1/3'); await go(c);
    await c.shot(); await wr(c, 'frog-0', 'frog-1'); await c.wait(500); await go(c);
  },
  'middle-ground': async c => {
    await c.tap('guest-4'); await c.wait(300); await c.shot(); await taps(c, [1, 2, 3, 4, 5].map(i => 'guest-' + i), 250); await c.wait(1300); await wr(c, 'guest-4', 'guest-3'); await go(c);
    await c.shot(); await c.tap('door'); await c.wait(2000); await wr(c, 'typ-Yes', 'typ-No, the median does'); await wr(c, 'bil-jump up, too', 'bil-stay at 3.5'); await go(c);
    await c.shot(); await wr(c, 'run-9', 'run-18'); await c.wait(400); await c.tap('run-10'); await c.wait(500); await go(c);
    await c.shot(); await wr(c, 'saw-4', 'saw-3'); await c.tap('saw-9'); await c.wait(300); await c.tap('saw-6'); await c.wait(1100); await wr(c, 'part-2', 'part-1'); await c.wait(300); await wr(c, 'iqr-29', 'iqr-6'); await go(c);
  },
  'samples-and-populations': async c => {
    const b = await c.board(), sm = b.h < 600, R = Math.min(b.w * .38, b.h * .21), cx = b.l + b.w / 2, cy = b.t + b.h * (sm ? .55 : .5), ring = n => Array.from({ length: n * 14 }, (_, i) => [cx + Math.cos(i / 14 * 6.283) * R * .65, cy + Math.sin(i / 14 * 6.283) * R * .65]);
    await c.tap('taste'); await c.wait(400); await c.shot(); await c.path(ring(1), 18, 4); await c.shot(); await c.path(ring(3), 18, 4); await c.wait(500); await c.shot(); await c.tap('taste2'); await c.wait(600); await c.shot(); await c.wait(1100); await wr(c, 'name-the population', 'name-the sample'); await go(c);
    await c.shot(); await c.tap('net'); await c.wait(600); await c.shot(); await c.wait(1000); await wr(c, 'huge-Yes, I saw them', 'huge-No, look at the holes'); await c.wait(300); await c.shot(); await c.tap('net-0'); await c.wait(1700); await c.shot(); await c.tap('net-1'); await c.wait(1700); await go(c);
    await wr(c, 'mic-0', 'mic-2'); await go(c);
    await c.shot(); await c.tap('ten'); await c.wait(1600); await wr(c, 'where-still up there', 'where-near 50 %'); await c.wait(4000); await wr(c, 'makeup-Yes, it did', 'makeup-No, they just drowned'); await go(c);
  },
  'the-central-limit-theorem': async c => {
    for (let i = 0; i < 3; i++) { await c.tap('roll'); await c.wait(800); } await c.shot(); await c.tap('roll'); await c.wait(3000); await wr(c, 'flat-like a bell', 'flat-pretty flat'); await go(c);
    await c.shot(); await c.tap('pair-1-1'); await c.wait(300); await c.shot(); await taps(c, [1, 2, 3, 4, 5, 6].map(i => `pair-${i}-${7 - i}`), 200); await c.wait(1000); await wr(c, 'twelve-6', 'twelve-1'); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('more'); await c.wait(500); await c.shot(); } await c.wait(1200); await wr(c, 'any-something else', 'any-a bell again'); await go(c);
    await c.shot(); await c.tap('quarter'); await c.wait(2700); await wr(c, 'se-0.2', 'se-2'); await c.wait(400); await go(c);
  },
  'how-sure-are-you': async c => {
    await c.tap('throw'); await c.wait(500); await c.tap('throw'); await c.wait(500); await c.shot(); await c.tap('throw'); await c.wait(3000); await c.shot(); await wr(c, 'hoop-3', 'hoop-12'); await wr(c, 'moves-the truth', 'moves-the hoop'); await go(c);
    const sm = (await c.board()).h < 600, y = sm ? [.37, .5, .63] : [.33, .47, .61]; await c.shot(); await c.drag('ppl-0', .5, y[1]); await c.wait(300); await c.shot(); for (const i of [0, 1, 2]) { await c.drag('ppl-' + i, .5, y[i]); await c.wait(300); } await go(c);
    await c.shot(); for (let i = 0; i < 5; i++) { await c.tap('pouch'); await c.wait(500); if (i === 0) await c.shot(); if (i === 1) { await c.drag('marble', .5, .93); await c.wait(400); await c.shot(); } await c.drag('marble', .5, sm ? .46 : .4); await c.wait(500); } await c.wait(600); await c.shot(); await c.tap('many'); await c.wait(2700); await wr(c, 'show-new data', 'show-how unsure I am'); await go(c);
  },
  'real-or-just-luck': async c => {
    await c.shot(); for (let i = 0; i < 5; i++) { await c.tap('match'); await c.wait(900); if (i === 1) await c.shot(); } await c.wait(1100); await wr(c, 'null-He’s a genius', 'null-It’s only luck'); await wr(c, 'p-50 %', 'p-about 3 %'); await go(c);
    const sm = (await c.board()).h < 600, l = sm ? .56 : .52; await c.shot(); await wr(c, 'after', 'before', 400); await c.shot(); await c.drag('result', .5, l - .1); await c.wait(300); await c.shot(); await c.drag('result', .3, l + .1); await c.wait(700); await c.drag('result', .5, l - .1); await c.wait(700); await c.drag('result', .7, l + .1); await c.wait(700); await go(c);
    await c.shot(); await taps(c, [0, 1, 2, 3, 4].map(i => 'bean-' + i), 200); await c.wait(1000); await c.shot(); await c.wait(1700); await wr(c, 'believe-Sure!', 'believe-Wait a minute…'); await wr(c, 'one-none', 'one-about one'); await wr(c, 'honest-only show grey', 'honest-show all 20 tests'); await go(c);
  },
  'which-test-do-i-use': async c => {
    const sm = (await c.board()).h < 600, y = sm ? .44 : .39, x = [.18, .5, .82]; await c.shot(); await c.drag('job', x[2], y); await c.wait(300); await c.shot(); for (const j of [0, 1, 2, 0, 2]) { await c.drag('job', x[j], y); await c.wait(1100); } await go(c);
    const b = await c.board(), y0 = sm ? .35 : .3, pt = (s, j) => [b.l + b.w * (s ? .76 : .24), b.t + b.h * (y0 + (j + .5) * .098)], ord = [2, 0, 4, 1, 3]; await c.shot(); await c.path([pt(0, 0), pt(1, 0)], 12, 6); await c.wait(300); await c.shot(); for (let i = 0; i < 5; i++) { await c.path([pt(0, i), pt(1, ord.indexOf(i))], 12, 6); await c.wait(300); } await c.wait(900); await wr(c, 'work-you can’t tell', 'work-all five lost 3 or 4'); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('cut'); await c.wait(350); } await c.wait(800); await wr(c, 'each-0.05', 'each-0.005'); await go(c); await c.shot(); await wr(c, 'pill-0', 'pill-1'); await c.wait(500); await go(c);
  },
  'a-b-testing': async c => {
    await wr(c, 'how-0', 'how-2'); await c.tap('guest'); await c.wait(500); await c.shot(); await c.wait(700); await c.tap('guest'); await c.wait(1300); await c.tap('guest'); await c.wait(4600); await wr(c, 'only-the people', 'only-the mint'); await go(c);
    await c.shot(); await c.tap('guests-0'); await c.wait(700); await c.shot(); await c.wait(800); await c.tap('guests-2'); await c.wait(1600); await wr(c, 'none-Yes', 'none-No, net too coarse'); await go(c);
    await c.shot(); await c.tap('day'); await c.wait(2000); await wr(c, 'gauge-0', 'gauge-1'); await wr(c, 'yes', 'nofix'); await c.wait(500); await go(c);
  },
  'a-b-tests-for-grown-ups': async c => {
    await c.shot(); await c.tap('bake'); await c.wait(3500); await c.shot(); await c.tap('peek'); await c.wait(400); await c.shot(); await c.wait(1900); await c.tap('bake'); await c.wait(9000); await wr(c, 'alarm-stay at 5 %', 'alarm-grow to 20 % and up'); await go(c);
    await c.shot(); await c.tap('stop'); await c.wait(400); await c.shot(); await c.tap('carry'); await c.wait(1900); await c.shot(); await c.tap('stop'); await c.wait(500); await c.shot(); await c.wait(1500); await go(c);
    await c.shot(); await taps(c, [0, 1, 2, 3, 4].map(i => 'pack-' + i), 200); await c.wait(1700); await wr(c, 'see-No', 'see-Yes, all up a bit'); await go(c);
    await c.shot(); await c.tap('disc'); await c.wait(2100); await wr(c, 'who-bad luck', 'who-group B'); await go(c);
    await c.shot(); await c.tap('weeks'); await c.wait(2700); const sm = (await c.board()).h < 600; await c.drag('lens', .2, sm ? .55 : .5); await c.wait(300); await c.shot(); await c.drag('lens', .78, sm ? .63 : .58); await c.wait(700); await go(c);
  },
  'maximum-likelihood': async c => {
    await wr(c, 'coin-2', 'coin-1'); await go(c); const b = await c.board(), sm = b.h < 600, Y = b.t + b.h * (sm ? .6 : .55), X = v => b.l + 26 + v * (b.w - 52);
    await c.shot(); await c.path([[X(.1), Y], [X(.45), Y]], 10, 8); await c.shot(); await c.tap('flag'); await c.wait(300); await c.shot(); await c.path([[X(.5), Y], [X(.95), Y], [X(.7), Y]], 10, 8); await c.tap('flag'); await c.wait(300); await go(c);
    await c.shot(); await c.tap('mul'); await c.wait(400); await c.shot(); await c.wait(2700); await c.shot(); await c.tap('log'); await c.wait(2400); await wr(c, 'top-it moves', 'top-it stays'); await go(c);
    await wr(c, 'two-50 %', 'two-100 %'); await c.tap('band'); await c.wait(1500); await c.shot(); await c.tap('lots'); await c.wait(1700); await wr(c, 'win-experience', 'win-the data'); await c.wait(500); await go(c);
  },
  'how-much-can-data-tell-you': async c => {
    await taps(c, ['arch-0', 'arch-1', 'arch-0', 'arch-1'], 250); await c.wait(900); await wr(c, 'arch-1', 'arch-0'); await go(c); await c.shot(); await c.tap('third'); await c.wait(300); await wr(c, 'less-too much', 'less-too little'); await wr(c, 'div-4', 'div-2'); await c.wait(1100); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('lemon'); await c.wait(400); if (i === 1) await c.shot(); } await c.wait(900); await wr(c, 'order-Yes', 'order-No, just the count'); await go(c); await wr(c, 'peak-0', 'peak-1'); await wr(c, 'floor-100', 'floor-1/100'); await go(c);
    const y = (await c.board()).h < 600 ? .48 : .43; await c.shot(); await c.drag('guest', .5, y); await c.wait(500); await c.drag('guest', .5, y); await c.wait(500); await c.drag('guest', .5, y); await c.wait(300); await c.shot(); await c.drag('guest', .95, .75); await c.wait(500); await c.drag('guest', .5, y); await c.wait(500); await c.drag('guest', .5, y); await c.wait(700); await go(c);
  },
  'entropy': async c => {
    await c.tap('chest-0'); await c.wait(150); await c.tap('ask'); await c.wait(400); await c.shot(); await taps(c, ['chest-1', 'chest-2', 'chest-3'], 150); await c.shot(); await c.tap('ask'); await c.wait(500); await c.shot(); await c.wait(900); await taps(c, ['chest-4', 'chest-5'], 150); await c.tap('ask'); await c.wait(1400); await c.tap('chest-4'); await c.wait(150); await c.tap('ask'); await c.wait(1400); await wr(c, 'sixteen-6', 'sixteen-4'); await go(c);
    await wr(c, 'bits-10', 'bits-0', 400); await c.wait(1500); await wr(c, 'bits-0', 'bits-1', 700); await c.shot(); await c.wait(1300); await wr(c, 'bits-1', 'bits-10', 1000); await c.shot(); await c.wait(900); await go(c);
    await c.shot(); for (let i = 0; i < 4; i++) { await c.tap('day'); await c.wait(300); } await c.wait(700); await wr(c, 'town-0', 'town-1'); await wr(c, 'bent-higher', 'bent-lower'); await c.wait(500); await go(c);
  },
  'cross-entropy-and-kl': async c => {
    await taps(c, ['red', 'red', 'red'], 150); await c.shot(); for (let i = 0; i < 4; i++) { await c.tap('fight'); await c.wait(500); if (i === 1) await c.shot(); } await c.wait(2000); await wr(c, 'best-10', 'best-7 or 8'); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('punch'); await c.wait(1000); if (i === 1) await c.shot(); } await c.wait(1200); await wr(c, 'inf-5', 'inf-∞'); await go(c);
    await c.shot(); await c.tap('fly'); await c.wait(1500); await wr(c, 'extra-2.5', 'extra-0.9'); await wr(c, 'zero-1', 'zero-0'); await c.wait(500); await go(c);
  },
  'more-ways-to-compare': async c => {
    await c.shot(); await c.tap('tower-3'); await c.wait(300); await c.shot(); await c.tap('tower-0'); await c.wait(200); await c.shot(); await c.tap('tower-1'); await c.wait(200); await c.tap('tower-3'); await c.wait(200); await taps(c, ['tower-0', 'tower-3', 'tower-0', 'tower-3'], 200); await c.wait(900); await wr(c, 'tv-0.6', 'tv-0.3'); await go(c);
    await wr(c, 'fair-Yes', 'fair-No'); const y = (await c.board()).h < 600 ? .57 : .52; await c.shot(); await c.drag('fire', .25, y); await c.wait(300); await c.shot(); await c.drag('fire', .5, y); await c.wait(500); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('copy'); await c.wait(400); await c.shot(); } await c.wait(800); await wr(c, 'back-Yes', 'back-No, it’s gone'); await go(c);
    await c.shot(); await c.tap('letter'); await c.wait(400); await wr(c, 'left-3 bits', 'left-1 bit'); await go(c);
    for (let i = 0; i < 12; i++) await c.tap('box-' + (i < 6 ? 0 : i % 4)); await c.wait(300); await c.shot(); await c.wait(900); for (let i = 0; i < 12; i++) await c.tap('box-' + i % 4); await c.wait(700); await go(c);
  },
  'shared-information': async c => {
    for (const i of [0, 0, 1, 1, 2, 2]) { await c.tap('wall-' + i); await c.wait(250); } await c.wait(1000); await wr(c, 'wall-0', 'wall-1'); await wr(c, 'bit-6 bits', 'bit-1 bit'); await go(c);
    await c.tap('rain'); await c.wait(1100); await c.shot(); await c.tap('rain'); await c.wait(1100); await c.tap('rain'); await c.wait(3300); await wr(c, 'pi-0.79', 'pi-3.14'); await go(c);
    await c.shot(); await wr(c, 'pad-2', 'pad-1'); await c.wait(900); await c.shot(); await c.tap('pad-2'); await c.wait(1100); await c.tap('pad-0'); await c.wait(1100); await c.tap('pad-1'); await c.wait(1500); await wr(c, 'mem-Yes', 'mem-No, the pad will do'); await c.wait(300); await go(c);
  },
  'clever-dice': async c => {
    for (const [i, j] of [0, 1, 2].entries()) { if (!i) await c.shot(); await c.tap('fire'); await c.wait(1000); if (i === 1) { await c.tap('step-0'); await c.wait(300); await c.shot(); } await c.tap('step-' + j); await c.wait(1200); } await go(c);
    await c.shot(); await c.tap('darts'); await c.wait(2100); await c.shot(); const id = async p => c.p.evaluate(q => [...document.querySelectorAll('[data-testid^="' + q + '"]')].map(e => e.dataset.testid), p); await c.tap((await id('good-'))[0]); await c.wait(300); for (const i of await id('bad-')) { await c.tap(i); await c.wait(120); } await c.wait(1000); await wr(c, 'most-everywhere alike', 'most-under the peaks'); await go(c);
    await c.shot(); await wr(c, 'wt-0', 'wt-2'); await c.wait(300); await c.tap('wt-0'); await c.wait(400); await c.tap('wt-1'); await c.wait(400); await go(c);
    const b = await c.board(), sm = b.h < 600, cx = b.w / 2, cy = b.h * (sm ? .56 : .52), A = Math.min(b.w * .4, b.h * .24), B = A * .38, C = Math.cos(-.7), S = Math.sin(-.7), q = (x, y) => ((x * C + y * S) / A) ** 2 + ((-x * S + y * C) / B) ** 2; let pt = [-.5 * A, .42 * A];
    await c.shot(); await dot(c, cx + pt[0] + 3, cy + pt[1] - A * .9); await c.shot(); for (let n = 0; n < 6; n++) { const h = n % 2 === 0; let best = pt; for (let d = -A * 2; d < A * 2; d += 3) { const m = h ? [pt[0] + d, pt[1]] : [pt[0], pt[1] + d]; if (q(...m) < .8 && Math.hypot(m[0] - pt[0], m[1] - pt[1]) > Math.hypot(best[0] - pt[0], best[1] - pt[1])) best = m; } pt = best; await dot(c, cx + pt[0], cy + pt[1], 600); if (n === 2) await c.shot(); } await c.wait(600); await wr(c, 'one-jump at random', 'one-one axis at a time'); await go(c);
  },
  'where-do-chains-settle': async c => {
    for (let i = 0; i < 10; i++) { await c.tap('hour'); await c.wait(i === 4 ? 1500 : 650); if (i === 1 || i === 6) await c.shot(); } await c.wait(700); await wr(c, 'same-something new', 'same-the same shares'); await go(c);
    await c.shot(); await c.tap('surf'); await c.wait(3000); await wr(c, 'page-1', 'page-0'); await go(c);
    await wr(c, 'stay', 'hop'); await c.wait(1300); await c.shot(); await c.tap('hop'); await c.wait(1500); await wr(c, 'hop', 'stay'); await c.wait(900); await c.tap('hop'); await c.wait(1500); await go(c);
    await c.shot(); await c.tap('lead'); await c.wait(3300); await wr(c, 'far-100 steps', 'far-10 steps'); await c.wait(300); await c.shot(); await c.tap('zoom'); await c.wait(600); await c.shot(); await c.tap('zoom'); await c.wait(1700); await wr(c, 'smooth-Yes', 'smooth-No, never'); await c.wait(300); await go(c);
  },
  'famous-guarantees': async c => {
    const b = await c.board(), sm = b.h < 600, X = v => b.l + b.w / 2 + v * b.w * .4, Y = v => b.t + b.h * (sm ? .7 : .68) - v * v * b.h * (sm ? .32 : .36), mv = async (a, z) => { await c.path([[X(a), Y(a)], [X((a + z) / 2), Y((a + z) / 2)], [X(z), Y(z)]], 9, 6); await c.wait(500); };
    await c.shot(); await mv(-.9, -.3); await c.shot(); await mv(.5, 1); await mv(-.3, -1); await c.wait(1600); await wr(c, 'avg-9', 'avg-13'); await go(c);
    await c.shot(); await c.tap('fence'); await c.wait(800); await c.shot(); await c.tap('fence'); await c.wait(1200); await wr(c, 'nine-1/3', 'nine-1/9'); await go(c);
    await c.tap('more'); await c.wait(300); await c.shot(); await c.tap('more'); await c.wait(1000); await wr(c, 'four-1 in 4,000', 'four-1 in 10,000'); await go(c);
    await c.shot(); for (let i = 0; i < 5; i++) { await c.tap('pud-' + i); await c.wait(700); if (i === 2) await c.shot(); } await c.wait(700); await wr(c, 'five-25 %', 'five-5 %'); await c.wait(300); await go(c);
  },
};
