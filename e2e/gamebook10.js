// Scripts that play World 10 (neural networks) like a person: wrong first, then right.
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
  'meet-the-neuron': async c => {
    await c.tap('ice'); await c.wait(300); await c.tap('pepper'); await c.wait(300); await c.tap('flower'); await c.wait(1100); await c.shot(); await c.wait(1600); await c.tap('ice'); await wr(c, 'does-Guess', 'does-Weigh, add, decide'); await go(c);
    await c.tap('nose-1'); await c.tap('blow'); await c.wait(300); await c.shot(); await taps(c, ['nose-1', 'nose-0', 'blow']); await c.wait(500); await c.shot(); await c.wait(1700); await taps(c, ['nose-0', 'nose-1', 'blow']); await c.wait(2200); await taps(c, ['nose-0', 'blow']); await c.wait(2100); await go(c);
    await wr(c, 'sum-2', 'sum-0.5'); await c.wait(900); await wr(c, 'one', 'zero'); await c.wait(1000); await c.tap('one'); await c.wait(300); await c.shot(); await c.wait(1300); await c.tap('zero'); await c.wait(1000); await go(c);
  },
  'logic-with-neurons': async c => {
    await c.drag('stone-0.5', .82, .42); await c.wait(2300); await c.shot(); await c.wait(1800); await c.drag('stone-1.5', .82, .42); await c.wait(4000); await go(c);
    await c.tap('stone-2.5'); await c.wait(3200); await c.shot(); await c.wait(2800); await c.tap('stone-0.5'); await c.wait(4000); await go(c);
    await wr(c, 'shut', 'open'); await c.wait(400); await c.tap('open'); await c.wait(400); await c.tap('shut'); await c.wait(900); await wr(c, 'name-OR', 'name-NAND'); await go(c);
  },
  'activation-functions': async c => {
    await taps(c, ['add', 'add', 'add'], 400); await c.wait(700); await wr(c, 'need-One more straight one', 'need-One with a bend'); await go(c);
    await wr(c, 'cu-gelu', 'cu-relu', 900); await wr(c, 'cu-sigmoid', 'cu-tanh', 900); await c.tap('cu-gelu'); await c.wait(900); await c.tap('cu-sigmoid'); await c.wait(900); await go(c);
    await c.shot(); await c.tap('flip'); await c.wait(400); await c.shot(); await c.tap('flip'); await c.wait(300); await wr(c, 'n-1', 'n-2'); await wr(c, 'save-Remove its bias', 'save-Leak a little below zero'); await go(c);
  },
  'more-ways-to-bend': async c => {
    await taps(c, ['turn', 'turn', 'turn'], 500); await c.wait(900); await wr(c, 'leak-0', 'leak-−0.5'); await go(c);
    const y = (await small(c)) ? [.62, .69] : [.6, .65]; await line(c, [[.85, .4], [.05, .7]]); await c.wait(300); await c.shot(); await line(c, [[.8, .5], [.62, .5]]); await c.wait(400); await c.shot(); await line(c, [[.8, .5], [.459, .6]]); await c.wait(400); await wr(c, 'far-−6', 'far-almost 0'); await go(c);
    await c.shot(); await c.tap('send'); await wr(c, 'end-none', 'end-plus'); await go(c);
  },
  'the-xor-puzzle': async c => {
    await c.tap('sw-0'); await c.wait(300); await c.shot(); await c.tap('sw-1'); await c.wait(300); await c.tap('sw-0'); await c.wait(1000); await wr(c, 'when-One or both up', 'when-Exactly one up'); await go(c);
    const z = await small(c); await line(c, [[.1, .5], [.9, .52]]); await c.wait(300); await line(c, [[.2, .75], [.5, .3]]); await c.wait(300); await c.shot(); await line(c, z ? [[.45, .32], [.9, .62]] : [[.5, .3], [.95, .6]]); await c.wait(1500); await wr(c, 'line-Yes, a steep one', 'line-No, never'); await go(c);
    await c.tap('h-1'); await c.tap('check'); await c.wait(300); await c.shot(); await taps(c, ['h-0', 'check']); await c.wait(300); await c.shot(); await c.wait(1500); await taps(c, ['h-0', 'check']); await c.wait(1800); await taps(c, ['h-1', 'check']); await c.wait(1700); await go(c);
    const X = l => .13 + l * .247, Y = (l, n) => { const S = [2, 3, 2, 1]; return (z ? .36 : .31) + (z ? .4 : .42) * (n + .5 + (3 - S[l]) / 2) / 3; }; await line(c, [[X(0), Y(0, 0)], [X(2), Y(2, 1)]]); await c.wait(300); await c.shot();
    for (const [l, a, b] of [[0, 0, 2], [1, 1, 1], [1, 2, 0], [2, 1, 0]]) { await line(c, [[X(l), Y(l, a)], [X(l + 1), Y(l + 1, b)]]); await c.wait(300); } await c.shot(); await wr(c, 'count-5', 'count-6'); await go(c);
  },
  'going-deep': async c => {
    const z = await small(c), b = await c.board(), cs = Math.min((b.w - 40) / 4, b.h * .155), x0 = (b.w - cs * 4) / 2, y0 = b.h * (z ? .36 : .33), XY = i => [b.l + x0 + cs * (i % 4 + .5), b.t + y0 + cs * (Math.floor(i / 4) + .5)];
    for (const [a, d] of [[0, 1], [2, 3]]) { await c.drag('t-' + a, ...XY(d), true); await c.wait(300); } await c.drag('t-4', ...XY(3), true); await c.wait(300); await c.shot(); for (const [a, d] of [[4, 5], [6, 7], [1, 5], [3, 7]]) { await c.drag('t-' + a, ...XY(d), true); await c.wait(350); } await c.shot(); await c.drag('t-5', ...XY(7), true); await go(c);
    await taps(c, Array.from({ length: 8 }, (_, i) => 'hole-' + i), 60); await c.wait(900); await wr(c, 'wide-No, never', 'wide-Yes, with enough neurons'); await c.wait(900); await c.tap('fold'); await c.wait(300); await c.tap('fold'); await c.wait(300); await c.shot(); await c.tap('fold'); await c.wait(300); await c.tap('fold'); await c.wait(400); await c.shot(); await c.wait(1200); await wr(c, 'five-10', 'five-32'); await go(c);
    await taps(c, ['rule-0', 'rule-1'], 600); await c.shot(); await c.tap('rule-2'); await c.wait(1900); await wr(c, 'who-The camera', 'who-Nobody: it finds them'); await go(c);
  },
  'the-forward-pass': async c => {
    await c.wait(600); await wr(c, 's0-2', 's0-3'); await c.wait(1700); await c.shot(); await wr(c, 's1-1', 's1-−1'); await c.wait(1900); await wr(c, 's2-3 and −1', 's2-3 and 0'); await c.wait(400); await c.shot(); await c.wait(1500); await wr(c, 's3-5', 's3-6'); await c.wait(1500); await go(c);
    await c.drag('wag-64-128', .73, .44); await c.wait(300); await c.shot(); await c.drag('wag-784-128', .73, .44); await c.wait(900); await c.shot(); await c.wait(1300); await c.tap('wag-128-10'); await c.wait(2200); await go(c);
    await wr(c, 'chance-Yes', 'chance-No, one is negative'); await c.wait(900); await wr(c, 'win-🦊 fox', 'win-🐱 cat'); await go(c);
  },
  'backpropagation': async c => {
    const m = async f => { const b = await c.box('letter'), o = await c.board(); await c.path([[b.x, b.y], [b.x - o.w * f, b.y]], 14, 6); await c.wait(400); };
    await m(.49); await c.shot(); await m(.247); await wr(c, 'm2-1', 'm2-2'); await c.wait(900); await m(.247); await wr(c, 'm1-5', 'm1-6'); await c.wait(900); await m(.247); await wr(c, 'm0-10', 'm0-24'); await c.wait(900); await go(c);
    await taps(c, ['let-0', 'let-1'], 400); await c.wait(700); await wr(c, 'sum-5', 'sum-3'); await go(c);
    for (let i = 0; i < 6; i++) { await c.tap('ing-' + i); await c.wait(500); if (i === 2) await c.shot(); } await c.wait(500); await wr(c, 'walks-1,000', 'walks-1'); await c.wait(900); await wr(c, 'reuse-Throws them away', 'reuse-Uses them again'); await go(c);
  },
  'do-it-by-hand': async c => {
    const ty = async s => { for (const x of s) await c.p.click(`[data-testid="k-${x === '-' ? 'neg' : x === '.' ? 'dot' : x}"]`); await c.wait(150); await c.p.click('[data-testid="k-ok"]'); await c.wait(500); };
    await ty('5'); await c.shot(); await ty('6'); await c.shot(); await ty('9'); await ty('6'); await c.shot(); await ty('-6'); await ty('-18'); await ty('2.9'); await c.shot(); await ty('8.7'); await go(c);
    await c.tap('st-measure'); await c.wait(300); await c.shot(); for (let i = 0; i < 3; i++) { await taps(c, ['st-predict', 'st-measure', 'st-blame', 'st-adjust'], 80); if (!i) await c.shot(); } await go(c);
  },
  'a-slope-made-of-mistakes': async c => {
    await wr(c, 'b0-−1', 'b0-−0.3'); await c.wait(1100); await wr(c, 'b1-−0.2', 'b1-0.2'); await c.wait(1100); await c.tap('b2-0.1'); await c.wait(1300); await wr(c, 'sum-1', 'sum-0'); await go(c);
    await c.shot(); await c.tap('pull'); await c.wait(500); await c.tap('pull'); await c.wait(1200); await wr(c, 'zero-1', 'zero-0'); await go(c);
    await taps(c, ['up', 'up'], 300); await c.shot(); await c.tap('up'); await c.wait(500); await c.shot(); await c.wait(1100); await wr(c, 'sub-1 and 0', 'sub-0 and −1'); await c.wait(800); await wr(c, 'hand-Chances', 'hand-Raw scores'); await go(c);
  },
  'autograd': async c => {
    await taps(c, ['stop-1', 'stop-2'], 300); await c.shot(); await c.tap('stop-3'); await c.wait(1000); await wr(c, 'map-A prettier forest', 'map-A map of the maths'); await c.wait(1000); await c.tap('stop-1'); await c.wait(300); await c.shot(); await taps(c, ['stop-2', 'stop-1'], 500); await c.shot(); await c.tap('stop-0'); await c.wait(1000); await go(c);
    await c.shot(); await c.tap('walk'); await wr(c, 'pile-−2', 'pile-−20'); await c.wait(1100); await wr(c, 'clear-Walk faster', 'clear-Empty the basket'); await c.wait(1000); await c.shot(); await c.tap('walk'); await go(c);
    await wr(c, 'bread-no', 'bread-yes', 400); await c.wait(1300); await c.tap('bread-no'); await c.wait(400); await c.shot(); await c.wait(1300); await c.tap('bread-no'); await c.wait(1500); await go(c);
  },
  'batches-and-epochs': async c => {
    await c.tap('sail'); await c.wait(400); await c.shot(); await c.wait(1200); await c.tap('sail'); await c.wait(1500); await c.tap('sail'); await c.wait(1900); await wr(c, 'steps-8', 'steps-3'); await go(c);
    await wr(c, 'boat-1', 'boat-0'); await c.wait(1000); await c.tap('boat-2'); await c.wait(1100); await c.tap('boat-1'); await c.wait(1100); await wr(c, 'boat-2', 'boat-1'); await c.wait(1000); await go(c);
    await c.tap('dr-back'); await c.wait(300); await c.shot(); for (let i = 0; i < 3; i++) { await taps(c, ['dr-predict', 'dr-loss', 'dr-zero', 'dr-back', 'dr-step'], 60); if (i < 1) await c.shot(); } await go(c);
    await c.wait(3000); await c.shot(); await c.wait(3800); await c.p.click('[data-testid="ep-9"]'); await c.wait(300); await c.shot(); await c.p.click('[data-testid="ep-5"]'); await go(c);
  },
  'vanishing-and-exploding': async c => {
    await taps(c, ['kid-1', 'kid-2', 'kid-3'], 150); await c.shot(); await taps(c, ['kid-4', 'kid-5'], 150); await c.wait(900); await wr(c, 'fifty-50', 'fifty-practically 0'); await c.wait(1100); await wr(c, 'sig-Grows', 'sig-Fades even faster'); await go(c);
    await taps(c, ['kid-1', 'kid-2', 'kid-3', 'kid-4', 'kid-5'], 300); await c.shot(); await c.wait(1200); await wr(c, 'what-Nothing', 'what-They exploded'); await c.wait(1100); await wr(c, 'one-10', 'one-1'); await go(c);
    await taps(c, ['learn', 'learn'], 300); await c.shot(); await c.tap('learn'); await c.wait(900); await wr(c, 'tie-Train longer', 'tie-Roll dice first'); await c.wait(1000); await c.shot(); await c.wait(1700); await wr(c, 'size-Gigantic ones', 'size-Small ones'); await go(c);
  },
  'the-right-start': async c => {
    await c.shot(); await c.tap('vol-1'); await c.wait(300); await c.shot(); await c.tap('vol-0.25'); await c.wait(1700); await wr(c, 'vol-0.25', 'vol-0.0625'); await c.wait(1600); await wr(c, 'var-1/8', 'var-¼'); await go(c);
    await c.tap('relu'); await wr(c, 'twice-All of them silent', 'twice-The rest twice as loud'); await c.wait(800); await wr(c, 'tanh-He', 'tanh-Xavier'); await go(c);
    await c.tap('mt-stretch'); await c.wait(1900); await c.shot(); await c.tap('mt-turn'); await c.wait(1900); await c.shot(); await c.tap('mt-squash'); await c.wait(2000); await wr(c, 'mt-stretch', 'mt-turn'); await c.wait(500); await wr(c, 'same-One number is forbidden', 'same-Else all neurons are twins'); await go(c);
  },
  'better-optimisers': async c => {
    await c.tap('go-sgdbig'); await c.wait(1900); await c.shot(); await c.tap('go-sgdsmall'); await c.wait(1900); await c.shot(); await c.wait(1500); await wr(c, 'need-One perfect size', 'need-A size for each way'); await go(c);
    await wr(c, 'div0-100', 'div0-1'); await c.wait(1000); await wr(c, 'div1-0.01', 'div1-1'); await c.wait(1000); await go(c);
    await c.drag('ig-back', .5, .42); await c.wait(300); await c.shot(); await c.drag('ig-mom', .5, .42); await c.wait(300); await c.tap('ig-rms'); await c.wait(3400); await wr(c, 'w-Wide', 'w-Weight decay'); await c.wait(1000); await wr(c, 'safe-SGD, rate 10', 'safe-AdamW, rate 3e-4'); await go(c);
  },
  'the-optimiser-zoo': async c => {
    await c.tap('run'); await c.wait(1300); await c.shot(); await c.wait(2000); await wr(c, 'where-Behind it', 'where-A bit ahead'); await c.wait(1000); await c.tap('run'); await c.wait(1200); await c.shot(); await c.wait(1700); await go(c);
    for (let i = 0; i < 8; i++) { await c.tap('step'); if (i === 3) await c.shot(); } await c.wait(800); await wr(c, 'why-It forgot the way', 'why-Its book gets heavier'); await c.wait(1000); await wr(c, 'root-7', 'root-5'); await go(c);
    await wr(c, 'fa-2', 'fa-0'); await c.drag('fa-1', .4, .45); await c.wait(300); await c.shot(); await taps(c, ['fa-2', 'fa-3'], 300); await go(c);
  },
  'lion-and-muon': async c => {
    await swipe(c, -1); await c.shot(); await c.wait(300); await swipe(c, 1); await swipe(c, -1); await swipe(c, -1); await c.shot(); await swipe(c, 1); await c.wait(900); await wr(c, 'far-Huge, then tiny', 'far-Always the same'); await go(c);
    await poke(c, .17, .6); await c.wait(300); await c.shot(); await poke(c, .6, .6); await poke(c, .85, .6); await c.wait(900); await wr(c, 'for-Single bias numbers', 'for-Hidden weight matrices'); await go(c);
    const z = await small(c), b = await c.board(), y0 = z ? .38 : .34, h = z ? .34 : .38, q = t => [(40 + t * (b.w - 78)) / b.w, y0 + (1 - Math.cos(Math.PI * t)) / 2 * h]; await line(c, [q(0), q(.1), q(.2), q(.3), q(.4)], 8, 4); await c.wait(200); await c.shot(); await line(c, [.4, .5, .6, .7, .8, .9, 1].map(q), 8, 4); await wr(c, 'half-0.1', 'half-0.2'); await go(c);
  },
  'big-batches-big-steps': async c => {
    await wr(c, 'rate1-0.05', 'rate1-0.2'); await c.wait(900); await wr(c, 'rate2-8', 'rate2-0.8'); await c.wait(900); await go(c);
    await c.shot(); await c.tap('test'); await c.wait(400); await c.drag('bt-0', .3, .6); await c.wait(300); await c.shot(); await c.drag('bt-1', .77, .6); await c.wait(300); await c.tap('bt-0'); await c.wait(1100); await wr(c, 'what-Age and colour', 'what-Weights and step'); await go(c);
    await c.tap('knob-0'); await c.wait(300); await c.shot(); await taps(c, ['knob-1', 'knob-1'], 300); await c.wait(1600); await wr(c, 'far-Never', 'far-Far'); await c.wait(900); await wr(c, 'near-Far', 'near-A tiny bit'); await go(c);
    await wr(c, 'full-300', 'full-20,000'); await c.wait(900); await c.shot(); await c.tap('squeeze'); await wr(c, 'small-2,000', 'small-300'); await go(c);
  },
  'learning-rate-schedules': async c => {
    await wr(c, 'gear-5', 'gear-1'); await c.wait(1500); await wr(c, 'gear-1', 'gear-5'); await c.wait(1500); await c.tap('gear-1'); await c.wait(1500); await go(c);
    await taps(c, ['brake', 'brake', 'brake'], 200); await c.wait(600); await wr(c, 'third-0.02', 'third-0.0125'); await c.wait(1100); await wr(c, 'stuck-Raise it tenfold', 'stuck-Lower the rate'); await go(c);
    for (let i = 0; i < 6; i++) { await c.tap('more'); if (i === 2) await c.shot(); } await c.wait(1300); await wr(c, 'rate-4', 'rate-3'); await c.tap('next'); await wr(c, 'nan-Too low', 'nan-Far too high'); await go(c);
  },
};
