// Scripts that play World 9 (Algorithm Forest) like a person: wrong first, then right.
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
module.exports = {
  'k-nearest-neighbours': async c => {
    await c.shot(); await wr(c, 'house-5', 'house-0'); await taps(c, ['house-1', 'house-2', 'house-3', 'house-4']); await c.wait(300); await wr(c, 'dish-🍣 sushi', 'dish-🍕 pizza'); await go(c);
    await c.tap('k-0'); await c.wait(900); await c.shot(); await c.tap('k-2'); await c.wait(900); await c.shot(); await c.tap('k-1'); await c.wait(900); await go(c);
    await c.shot(); await taps(c, ['album', 'album', 'album', 'album'], 300); await c.wait(700); await c.tap('who'); await c.wait(1200); await c.shot(); await c.wait(1700); await wr(c, 'when-while learning', 'when-when asked'); await c.wait(400); await go(c);
  },
  'the-curse-of-dimensions': async c => {
    await c.shot(); await c.tap('dim'); await c.wait(400); await c.shot(); await c.tap('dim'); await c.wait(1200); await wr(c, 'full-10 %', 'full-1 %'); await go(c);
    await c.shot(); await c.tap('many'); await c.wait(1800); await c.shot(); await c.tap('many'); await c.wait(1800); await wr(c, 'near-Yes, clearly', 'near-Hardly'); await go(c);
    await taps(c, ['zap', 'zap', 'zap', 'zap'], 250); await c.wait(500); await wr(c, 'face-by tonight', 'face-practically never'); await go(c);
    const b = await c.board(), sm = b.h < 600, R = Math.min(b.w * .42, b.h * (sm ? .235 : .245)), cy = b.h * (sm ? .6 : .55), pt = t => { const a = 1.2 + t * 9.4, r = .17 + t * .83; return [b.l + b.w / 2 + Math.cos(a) * r * R, b.t + cy + Math.sin(a) * r * R]; };
    await c.path([pt(0), pt(1)], 14, 6); await c.wait(300); await c.shot(); await c.wait(1700); await c.path(Array.from({ length: 81 }, (_, i) => pt(i / 80)), 9, 4); await c.wait(700); await go(c);
  },
  'naive-bayes': async c => {
    await c.shot(); await taps(c, ['word-0', 'word-1'], 600); await c.shot(); await c.tap('word-2'); await c.wait(1100); await wr(c, 'verdict-💌 real', 'verdict-🗑️ spam'); await go(c);
    await wr(c, 'zero-13', 'zero-0'); await c.shot(); await taps(c, ['jar-2', 'jar-0', 'jar-1'], 250); await c.wait(700); await go(c);
    await wr(c, 'student-1', 'student-0'); await c.wait(500); await go(c);
  },
  'lda-and-qda': async c => {
    await wr(c, 'peak-1', 'peak-0'); await c.shot(); await taps(c, ['peak-1', 'peak-1'], 400); await go(c);
    await wr(c, 'curve', 'line'); await c.shot(); await c.wait(1300); await wr(c, 'line', 'curve'); await c.wait(1300); await go(c);
    await c.tap('view-0'); await c.wait(1300); await c.shot(); await c.wait(1400); await c.tap('view-2'); await c.wait(1700); await go(c);
  },
  'decision-trees': async c => {
    await wr(c, 'quest-0', 'quest-1'); await c.wait(1100); await wr(c, 'quest-0', 'quest-1'); await c.wait(1100); await wr(c, 'quest-1', 'quest-0'); await c.wait(1300); await wr(c, 'more-6', 'more-4'); await go(c);
    await wr(c, 'drawer-0', 'drawer-1'); await wr(c, 'drawer-2', 'drawer-0'); await wr(c, 'half-0', 'half-0.5'); await go(c);
    await wr(c, 'gq-0', 'gq-1'); await wr(c, 'bits-0 bits', 'bits-1 bit'); await c.wait(400); await go(c);
  },
  'taming-a-tree': async c => {
    await c.shot(); await taps(c, ['grow', 'grow', 'grow'], 400); await c.wait(900); await wr(c, 'depth-4', 'depth-2'); await go(c);
    await wr(c, 'branch-1', 'branch-0'); await c.wait(300); await c.tap('branch-2'); await c.wait(700); await go(c);
    const sm = await small(c), y0 = sm ? .35 : .3, h = sm ? .42 : .45, Y = v => y0 + h - v / 75 * h, mv = (a, b) => line(c, [[.5, Y(a)], [.5, Y(b)]]);
    await mv(5, 50); await c.wait(300); await c.shot(); await mv(50, 20); await c.wait(400); await mv(5, 60); await c.wait(400); await c.shot(); await mv(5, 40); await c.wait(900); await wr(c, 'new-20', 'new-60'); await c.wait(300); await go(c);
  },
  'random-forests': async c => {
    await taps(c, ['guess-0', 'guess-1', 'guess-2']); await c.shot(); await taps(c, ['guess-3', 'guess-4', 'guess-5']); await c.wait(1100); await wr(c, 'best-the grandpa', 'best-the average'); await go(c);
    await taps(c, ['draw', 'draw', 'draw'], 250); await c.shot(); await taps(c, ['draw', 'draw', 'draw'], 250); await c.wait(900); await wr(c, 'row-0', 'row-3'); await c.tap('row-5'); await c.wait(800); await wr(c, 'same-the same', 'same-different ones'); await go(c);
    await c.shot(); await taps(c, ['lift', 'lift', 'lift'], 650); await c.wait(1100); await wr(c, 'why-no time', 'why-they’d all agree'); await c.wait(300); await go(c);
  },
  'boosting': async c => {
    await wr(c, 'stage-2', 'stage-1'); await c.wait(1200); await wr(c, 'stage-1', 'stage-0'); await c.wait(1200); await c.tap('stage-0'); await c.wait(1600); await go(c);
    await wr(c, 'team-0', 'team-1'); await c.wait(1200); await wr(c, 'love-photos', 'love-tables'); await go(c);
    await c.shot(); await c.tap('launch'); await c.wait(900); await c.tap('stop'); await c.wait(200); await c.shot(); await c.wait(2300); await c.shot(); await c.tap('stop'); await c.wait(900); await go(c);
  },
  'what-does-the-forest-think': async c => {
    await wr(c, 'pot-1', 'pot-0', 200); await taps(c, ['pot-1', 'pot-0', 'pot-0', 'pot-2']); await c.shot(); await taps(c, ['pot-1', 'pot-0']); await c.wait(800); await wr(c, 'top-shoes', 'top-clouds'); await go(c);
    await c.tap('col-0'); await c.wait(1300); await c.shot(); await c.wait(900); await c.tap('col-1'); await c.wait(2100); await c.tap('col-2'); await c.wait(2100); await wr(c, 'shoe-buy new shoes', 'shoe-shoes don’t matter'); await go(c);
    await wr(c, 'expert-0', 'expert-1'); await c.wait(300); await taps(c, ['expert-2', 'expert-0'], 500); await c.wait(500); await go(c);
  },
  'support-vector-machines': async c => {
    await c.shot(); await c.tap('plan-0'); await c.wait(1300); await c.shot(); await c.wait(1500); await c.tap('plan-1'); await c.wait(1300); await go(c);
    await c.tap('house-1'); await c.wait(300); await c.tap('house-0'); await c.wait(900); await c.shot(); await c.wait(1200); await c.tap('house-4'); await c.wait(900); await c.shot(); await c.wait(1200); await c.tap('house-7'); await c.wait(2700); await wr(c, 'who-all the houses', 'who-only the pillars'); await go(c);
    await c.shot(); await c.tap('strict'); await c.wait(1100); await c.shot(); await c.wait(1700); await c.tap('soft'); await c.wait(1200); await go(c);
    await wr(c, 'fine-1', 'fine-0'); await c.wait(300); await wr(c, 'pay-1', 'pay-2'); await c.wait(300); await go(c);
  },
  'the-kernel-trick': async c => {
    await c.shot(); await line(c, [[.12, .5], [.88, .5]]); await c.wait(300); await c.shot(); await c.wait(1200); await line(c, [[.5, .36], [.5, .72]]); await c.wait(1400); await c.tap('wand'); await c.wait(1900); await wr(c, 'sheet-0', 'sheet-1'); await c.wait(300); await go(c);
    await taps(c, ['step', 'step', 'step', 'step'], 300); await c.wait(800); await wr(c, 'sq-10', 'sq-25'); await go(c);
    await wr(c, 'fly-1', 'fly-0'); await c.wait(400); await c.shot(); await taps(c, ['fly-2', 'fly-1'], 500); await c.wait(400); await go(c);
  },
  'k-means': async c => {
    const b = await c.board(), sm = b.h < 600, s = Math.min(b.w - 36, b.h * (sm ? .47 : .49)), x0 = (b.w - s) / 2, y0 = b.h * (sm ? .335 : .28), K = [[.12, .22], [.3, .12], [.24, .38], [.42, .28], [.5, .5], [.66, .7], [.86, .6], [.74, .88], [.92, .84], [.58, .9]];
    let m = [[.24, .86], [.79, .17]]; await c.shot();
    for (let r = 0; r < 3; r++) { await c.tap('call'); await c.wait(500); await c.shot(); const a = near2(K, m); if (r === 2) break; m = [0, 1].map(j => { const q = K.filter((_, i) => a[i] === j); return [0, 1].map(d => q.reduce((t, v) => t + v[d], 0) / q.length); }); if (!r) { await c.drag('blanket-0', .5, .9); await c.wait(500); } for (const j of [0, 1]) { await c.drag('blanket-' + j, b.l + x0 + m[j][0] * s, b.t + y0 + m[j][1] * s, true); await c.wait(400); } }
    await go(c); await c.shot(); for (let i = 0; i < 6; i++) { await c.tap('more'); await c.wait(450); } await c.wait(700); await wr(c, 'el-5', 'el-2'); await c.wait(300); await wr(c, 'own-9 m', 'own-0 m'); await c.wait(300); await go(c);
  },
  'trees-of-clusters': async c => {
    await wr(c, 'gap-1', 'gap-0'); await taps(c, ['gap-2', 'gap-1'], 400); await c.shot(); await c.tap('gap-3'); await c.wait(400); await go(c);
    const sm = await small(c), b = await c.board(), Y = v => (sm ? .7 : .67) - 34 / b.h - v / 6.5 * (sm ? .3 : .33), mv = (a, z) => line(c, [[.86, Y(a)], [.86, Y(z)]]);
    await c.shot(); await mv(1.45, 2.5); await c.wait(300); await c.shot(); await mv(2.5, 4.5); await c.wait(400); await c.shot(); await c.wait(1100); await mv(4.5, 2.5); await c.wait(1500); await go(c);
    await wr(c, 'link0-2 m', 'link0-3 m'); await wr(c, 'link1-3 m', 'link1-6 m'); await go(c);
    await wr(c, 'cat', 'dog'); await c.wait(300); await wr(c, 'sign-above 0', 'sign-below 0'); await c.wait(300); await go(c);
  },
  'dbscan': async c => {
    await c.shot(); await c.tap('lamp-47'); await c.wait(300); await c.tap('lamp-5'); await c.wait(1100); await c.shot(); await c.wait(1500); await c.tap('lamp-30'); await c.wait(2600); await go(c);
    await wr(c, 'lamp-30', 'lamp-46'); await taps(c, ['lamp-47', 'lamp-48', 'lamp-49'], 300); await go(c);
    await c.tap('eps-0'); await c.wait(400); await c.shot(); await c.tap('eps-2'); await c.wait(400); await c.shot(); await c.tap('eps-1'); await c.wait(400); await wr(c, 'told-I did', 'told-nobody'); await c.wait(300); await go(c);
  },
  'gaussian-mixtures-and-em': async c => {
    const b = await c.board(), sm = b.h < 600, X = v => (44 + v * (b.w - 88)) / b.w, y = sm ? .56 : .53; await c.drag('thing', X(.1), y); await c.wait(500); await c.shot(); await c.drag('thing', X(.95), y); await c.wait(500); await c.drag('thing', X(.05), y); await c.wait(500); await c.drag('thing', X(.98), y); await c.wait(500); await c.drag('thing', X(.65), y); await c.wait(400); await go(c);
    await c.shot(); await wr(c, 'beat-1', 'beat-0'); await c.shot(); for (let i = 0; i < 5; i++) { await c.tap('beat-' + (i % 2 ? 0 : 1)); await c.wait(850); if (i === 0) await c.shot(); } await go(c);
    await taps(c, ['rain', 'rain', 'rain'], 300); await c.wait(700); await wr(c, 'from-copied', 'from-freshly made'); await go(c);
    await taps(c, ['tower', 'tower', 'tower', 'tower'], 300); await c.wait(700); await wr(c, 'tower-3', 'tower-1'); await c.wait(500); await go(c);
  },
  'pca-in-practice': async c => {
    await c.shot(); await wr(c, 'lamp-0', 'lamp-2'); await c.shot(); await c.tap('lamp-1'); await c.wait(400); await go(c);
    const b = await c.board(), sm = b.h < 600, R = Math.min(b.w * .46, b.h * (sm ? .235 : .25)) * .8, cy = b.h * (sm ? .57 : .53), e = [Math.cos(-.52) * R, Math.sin(-.52) * R], q = s => [(b.w / 2 + s * e[0]) / b.w, (cy + s * e[1]) / b.h];
    await line(c, [[.5, sm ? .42 : .38], [.52, sm ? .72 : .68]]); await c.wait(300); await c.shot(); await c.wait(900); await line(c, [q(-1), q(1)]); await c.wait(400); await wr(c, 'axis-1', 'axis-0'); await c.wait(300); await go(c);
    await c.shot(); await taps(c, ['juice-2'], 300); await c.tap('juice-0'); await c.wait(900); await c.tap('juice-1'); await c.wait(1300); await wr(c, 'many-5', 'many-2'); await c.wait(300); await go(c);
  },
  'maps-of-data': async c => {
    await c.shot(); await c.tap('peel'); await c.wait(800); await c.shot(); await c.tap('peel'); await c.wait(800); await c.tap('peel'); await c.wait(1400); await wr(c, 'torn-nothing', 'torn-it tore'); await go(c);
    const b = await c.board(), sm = b.h < 600, P = [[.24, .3], [.76, .26], [.52, .78]].map(([x, y]) => [(18 + x * (b.w - 36)) / b.w, (sm ? .32 : .27) + y * (sm ? .41 : .43)]); await c.shot(); for (const j of [0, 1, 0, 2, 1]) { await c.drag('newcomer', ...P[j]); await c.wait(500); if (!j) await c.shot(); } await go(c);
    await c.shot(); await c.tap('again'); await c.wait(1100); await c.tap('again'); await c.wait(1500); await wr(c, 'same-the gaps', 'same-the families'); await go(c);
    await c.shot(); for (const i of [0, 2, 1]) { await c.tap('perp-' + i); await c.wait(1200); await c.shot(); } await go(c);
    await c.shot(); await c.tap('race'); await c.wait(1000); await c.shot(); await c.wait(1700); await wr(c, 'big-t-SNE', 'big-UMAP'); await c.wait(300); await go(c);
  },
  'finding-oddballs': async c => {
    await wr(c, 'bug-3', 'bug-14'); await wr(c, 'bug-2', 'bug-21'); await wr(c, 'pay-0', 'pay-4'); await go(c);
    await c.shot(); for (let i = 0; i < 9 && !(await c.has('few-few cuts')); i++) { await c.tap('cut').catch(() => {}); await c.wait(500); if (i === 0 || i === 3) await c.shot(); } await c.wait(500); await wr(c, 'few-many cuts', 'few-few cuts'); await go(c);
    await wr(c, 'new-0', 'new-1'); await taps(c, ['new-3', 'new-4'], 300); await c.wait(500); await go(c);
  },
  'unmixing-the-world': async c => {
    const sm = await small(c); await c.shot(); await c.drag('pull', .5, sm ? .5 : .45); await c.wait(400); await c.drag('pull', .5, sm ? .76 : .72); await c.wait(700); await wr(c, 'mics-1', 'mics-2'); await go(c);
    await wr(c, 'part-1', 'part-0'); await taps(c, ['part-2', 'part-3', 'part-4'], 300); await go(c);
    await wr(c, 'rope-0', 'rope-10'); await c.tap('rope-11'); await c.wait(700); await go(c);
    await taps(c, ['bill-2', 'bill-0', 'bill-1', 'bill-3']); await c.shot(); await taps(c, ['bill-5', 'bill-7']); await c.wait(700); await wr(c, 'conf-40 %', 'conf-80 %'); await wr(c, 'lift-4×', 'lift-2×'); await c.wait(300); await go(c);
  },
  'time-series': async c => {
    await wr(c, 'photo-0', 'photo-1'); await taps(c, ['photo-3', 'photo-0', 'photo-2'], 300); await go(c);
    await wr(c, 'winter-1', 'summer-0'); await taps(c, ['summer-1', 'summer-2'], 300); await c.wait(1000); await wr(c, 'down', 'up'); await go(c);
    await wr(c, 'ma0-9', 'ma0-6'); await c.wait(500); await wr(c, 'ma1-7', 'ma1-9'); await c.wait(500); await wr(c, 'ma2-10', 'ma2-9'); await go(c);
    await wr(c, 'parrot-100', 'parrot-90'); await c.wait(1600); await wr(c, 'lag-60', 'lag-50'); await c.shot(); await taps(c, ['lag-80', 'lag-60'], 300); await c.wait(500); await go(c);
  },
  'forecasting-tools': async c => {
    await c.shot(); for (let i = 0; i < 7; i++) { await c.tap('shift'); await c.wait(380); if (i === 2) await c.shot(); } await c.wait(1100); await wr(c, 'week-it never repeats', 'week-it repeats weekly'); await go(c);
    await wr(c, 'water-1', 'water-0'); await c.wait(300); await wr(c, 'd1-+3', 'd1-+4'); await wr(c, 'd2-+9', 'd2-+2'); await go(c);
    await wr(c, 'jar-1', 'jar-0'); await c.wait(300); await taps(c, ['jar-2', 'jar-1'], 400); await go(c);
    await wr(c, 'week-3', 'week-0'); await taps(c, ['week-1', 'week-2'], 300); await c.shot(); await c.wait(1500); await taps(c, ['week-0', 'week-1', 'week-2', 'week-3'], 250); await c.wait(1600); await go(c);
  },
  'hidden-states': async c => {
    await wr(c, 'half0-20', 'half0-25'); await wr(c, 'half1-35', 'half1-30'); await wr(c, 'half2-10', 'half2-20'); await go(c);
    await wr(c, 'sky-1', 'sky-0'); await c.wait(300); await taps(c, ['sky-1', 'sky-0'], 500); await c.wait(300); await wr(c, 'hid-the umbrella', 'hid-the weather'); await go(c);
    await c.shot(); await taps(c, ['stone-0-0', 'stone-1-1', 'stone-2-1'], 250); await c.shot(); await c.wait(1600); await taps(c, ['stone-0-1', 'stone-1-1', 'stone-2-1'], 250); await c.wait(600); await go(c);
    await wr(c, 'blend-100 m', 'blend-108 m'); await c.wait(1700); await wr(c, 'loop-only measure', 'loop-guess, measure, mix'); await c.wait(300); await go(c);
  },
  'forecasting-grown-up': async c => {
    await wr(c, 'ing-3', 'ing-0'); await c.wait(500); await c.tap('ing-1'); await c.wait(800); await c.shot(); await c.tap('ing-2'); await c.wait(900); await go(c);
    const b = await c.board(), sm = b.h < 600, X = v => (22 + v * (b.w - 44)) / b.w, by = (sm ? .8 : .76) - .9 * (sm ? .15 : .16); await c.drag('note-0', X(.52), by); await c.wait(500); await c.shot(); for (const [i, v] of [.16, .52, .88].entries()) { await c.drag('note-' + i, X(v), by); await c.wait(400); } await go(c);
    await wr(c, 'less', 'more'); await c.wait(500); await wr(c, 'more', 'less'); await c.wait(500); await c.tap('less'); await c.wait(500); await go(c);
    await wr(c, 'book-0', 'book-1'); await go(c);
    await c.shot(); for (const i of [0, 2, 1]) { await c.tap('fan-' + i); await c.wait(1200); await c.shot(); } await go(c);
  },
  'recommenders': async c => {
    await wr(c, 'person-0', 'person-1'); await c.wait(300); await wr(c, 'ghost-💤 no', 'ghost-❤️ yes'); await go(c);
    await wr(c, 'film-1', 'film-2'); await c.wait(300); await go(c);
    await wr(c, 'fa-7', 'fa-10'); await wr(c, 'fb-9', 'fb-13'); await go(c);
    await wr(c, 'idea-1', 'idea-0'); await c.tap('idea-2'); await c.wait(1200); await wr(c, 'name-remote control', 'name-recommender'); await c.wait(300); await go(c);
  },
  'ranking': async c => {
    await wr(c, 'res-0', 'res-1'); await taps(c, ['res-2', 'res-0'], 300); await go(c);
    await taps(c, ['flip-0', 'flip-1', 'flip-2']); await c.shot(); await taps(c, ['flip-3', 'flip-4']); await c.wait(800); await wr(c, 'p5-30 %', 'p5-60 %'); await go(c);
    await wr(c, 'list-0', 'list-1'); await c.wait(300); await go(c);
    await c.shot(); await c.tap('swap'); await c.wait(1200); await c.shot(); await c.tap('swap'); await c.wait(2100); await wr(c, 'why-it was prettier', 'why-it was on top'); await go(c);
    await wr(c, 'who-0', 'who-1'); await c.wait(300); await c.tap('who-0'); await c.wait(700); await go(c);
  },
  'learning-to-rank': async c => {
    await wr(c, 'pt0-1', 'pt0-9'); await wr(c, 'pt1-9', 'pt1-5'); await wr(c, 'pt2-5', 'pt2-1'); await go(c);
    await wr(c, 'dog-1', 'dog-0'); await c.wait(300); await taps(c, ['dog-1', 'dog-0'], 500); await c.wait(300); await wr(c, 'order-🐶🦮🐩', 'order-🐩🦮🐶'); await go(c);
    await wr(c, 'line-0', 'line-1'); await go(c);
    await wr(c, 'swap-1', 'swap-0'); await c.wait(600); await c.tap('swap-1'); await c.wait(700); await go(c);
    await wr(c, 'mix-0', 'mix-1'); await c.wait(500); await go(c);
  },
};
