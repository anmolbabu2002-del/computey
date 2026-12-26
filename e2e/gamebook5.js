// Scripts that play World 5 (Slope Summit) like a person: wrong first, then right.
const go = async (c, ms = 9000) => { await c.see('go', ms); await c.shot(); await c.tap('go'); await c.wait(500); };
const taps = async (c, ids, ms = 200) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
/** wrong answer, photo, right answer */
const wr = async (c, a, b, ms = 300) => { await c.tap(a); await c.wait(ms); await c.shot(); await c.tap(b); await c.wait(ms); };
module.exports = {
  'how-steep-is-it': async c => {
    await wr(c, 'ramp-0', 'ramp-1', 400); await c.shot(); await c.wait(1700); await wr(c, 'per-48 m', 'per-3 m'); await go(c);
    await c.shot(); await c.tap('zoom'); await c.wait(800); await c.tap('zoom'); await c.wait(800); await c.shot(); await c.tap('zoom'); await c.wait(1600); await wr(c, 'board-0', 'board-1'); await go(c);
    const m = x => 2.1 + 1.55 * Math.sin(x * 1.02 - .35), b = await c.board(), u = b.w / 6.2, vy = Math.min(u, b.h * .085), y0 = b.h * (b.h < 600 ? .73 : .68), at = x => [b.l + x * u, b.t + y0 - m(x) * vy];
    await c.shot(); await c.drag('flag-0', ...at(3.4), true); await c.wait(400); await c.shot(); await c.drag('flag-0', ...at(1), true); await c.wait(300); await c.drag('flag-1', ...at(1.9), true); await c.wait(300); await c.shot(); await c.drag('flag-2', ...at(3.4), true); await go(c);
  },
  'closer-and-closer': async c => {
    await c.tap('half'); await c.wait(700); await c.shot(); await c.wait(700); for (let i = 0; i < 5; i++) { await c.tap('half'); await c.wait(1250); } await c.wait(700); await wr(c, 'lim-1 cm', 'lim-0 cm'); await go(c);
    await c.shot(); for (let i = 0; i < 7; i++) { await c.tap('cake'); await c.wait(150); if (i === 2) await c.shot(); } await c.wait(1100); await wr(c, 'sum-infinite', 'sum-2'); await go(c);
    await c.wait(2600); await c.shot(); await c.tap('fly-1'); await c.wait(300); await c.shot(); await c.tap('fly-0'); await c.wait(300); await c.tap('fly-3'); await c.wait(500); await go(c);
  },
  'slope-shortcuts': async c => {
    const cut = async () => { await c.drag('power', .32, (await c.board()).h < 600 ? .5 : .47); await c.wait(300); };
    await c.tap('snip'); await c.wait(300); await c.shot(); await cut(); await c.shot(); await c.tap('snip'); await c.wait(400); await c.shot(); await c.wait(1900); await cut(); await c.tap('snip'); await c.wait(2200); await cut(); await c.tap('snip'); await c.wait(300); await c.shot(); await c.wait(1900); await go(c);
    await wr(c, 'cut-5x', 'cut-10x'); await c.tap('cut-3'); await c.wait(300); await wr(c, 'cut-7', 'cut-0'); await c.wait(1700); await wr(c, 'at-20', 'at-13'); await go(c);
    await c.shot(); await c.tap('same-0'); await c.wait(400); await c.shot(); await c.tap('same-1'); await c.wait(400); await c.shot(); await c.tap('same-2'); await c.wait(500); await go(c);
  },
  'the-chain-rule': async c => {
    await wr(c, 'turn-5', 'turn-6', 400); await c.wait(1200); await c.shot(); await c.wait(1500); await go(c);
    await c.shot(); await c.tap('belt-2'); await c.wait(200); await c.tap('belt-5'); await c.wait(800); await c.shot(); await c.wait(1500); await c.tap('belt-3'); await c.wait(200); await c.tap('belt-4'); await c.wait(2200); await go(c);
    await wr(c, 'd0-2', 'd0-2 · 🪆'); await c.wait(300); await wr(c, 'd1-1', 'd1-3'); await c.wait(300); await wr(c, 'd2-5 · (3x + 1)', 'd2-6 · (3x + 1)'); await go(c);
    await c.shot(); await c.tap('pass'); await c.wait(300); await c.tap('pass'); await c.wait(300); await c.tap('pass'); await c.wait(1100); await wr(c, 'w-0.3', 'w-0.001'); await go(c);
  },
  'more-slope-rules': async c => {
    await c.tap('pool-3'); await c.wait(400); await c.shot(); await c.tap('pool-1'); await c.wait(300); await c.tap('pool-2'); await c.wait(1700); await wr(c, 'pool-2.4', 'pool-14'); await go(c);
    const b = await c.board(), p = x => [b.l + b.w * (.5 - x * .085), b.t + b.h * .5]; await c.shot(); await c.path([p(4.6), p(3)]); await c.wait(400); await c.shot(); await c.path([p(3), p(.2)]); await c.wait(1400); await go(c);
    await c.shot(); await c.tap('relu-0'); await c.wait(300); await c.shot(); for (const v of [1, 0, 1, 0, 1]) { await c.tap('relu-' + v); await c.wait(300); if (!v) await c.shot(); await c.wait(700); } await go(c);
    await wr(c, 'sl-2', 'sl-1', 400); await go(c);
  },
  'partial-derivatives': async c => {
    await c.tap('term-0'); await c.wait(300); await c.shot(); await c.tap('term-2'); await c.wait(400); await c.shot(); await wr(c, 'ray-2a + 5', 'ray-2a'); await c.wait(1900); await c.tap('term-0'); await c.wait(300); await c.tap('ray-3y²'); await c.wait(1900); await c.shot(); await c.tap('term-2'); await c.wait(300); await wr(c, 'ray-1', 'ray-7'); await c.wait(1900); await go(c);
    await c.shot(); await c.tap('tile-1-2'); await c.wait(300); await c.shot(); await wr(c, 'w0-+1', 'w0-+3'); await wr(c, 'w1-+1', 'w1-−1'); await go(c);
    await c.shot(); for (const i of [0, 1, 2]) { await c.tap('wire-' + i); await c.wait(400); if (i === 1) await c.shot(); await c.wait(800); } await c.wait(1100); await wr(c, 'wire-0', 'wire-1'); await go(c);
  },
  'the-gradient': async c => {
    const b = await c.board(), u = Math.min(b.w * .16, b.h * .1), ox = b.l + b.w * .24, oy = b.t + b.h * (b.h < 600 ? .79 : .72); await c.wait(3500); await c.shot(); await c.path([[ox, oy], [ox + 2 * u, oy - 3 * u]]); await c.wait(400); await c.shot(); await c.path([[ox, oy], [ox + 3 * u, oy - 2 * u]]); await c.wait(300); await go(c);
    await wr(c, 'rings-0', 'rings-1', 400); await c.shot(); await wr(c, 'side-East', 'side-West'); await go(c);
    const v = Math.min(b.w / 6.4, b.h * .1), cx = b.l + b.w / 2, cy = b.t + b.h * (b.h < 600 ? .62 : .56); let p = [-2.35, 1.15]; const pull = async (d, l = 1.2) => { const n = Math.hypot(...d); await c.path([[cx + p[0] * v, cy - p[1] * v], [cx + (p[0] + d[0] / n * l) * v, cy - (p[1] + d[1] / n * l) * v]], 8, 6); }, G = () => [-p[0], -2.4 * p[1]];
    await c.shot(); await pull([1, 1]); await c.wait(400); await c.shot(); for (let i = 0; i < 7; i++) { const d = G(), L = Math.hypot(...d), s = Math.min(.95, L * .5); await pull(d); p = [p[0] + d[0] / L * s, p[1] + d[1] / L * s]; await c.wait(620); if (Math.hypot(...p) < .62) break; } await c.shot(); await c.wait(1300);
    p = [.45, .35]; await c.shot(); for (let i = 0; i < 2; i++) { const d = G().map(z => -z), L = Math.hypot(...d); await pull(d); p = [p[0] + d[0] / L * .85, p[1] + d[1] / L * .85]; await c.wait(700); } await c.wait(700); await go(c);
  },
  'jacobian-and-hessian': async c => {
    for (const i of [0, 1, 2]) { await c.tap('but-' + i); await c.wait(500); if (!i) await c.shot(); await c.wait(900); } await wr(c, 'j1-3 × 2', 'j1-2 × 3'); await wr(c, 'j2-🍅', 'j2-🧄'); await go(c);
    await wr(c, 'smile', 'frown'); await c.wait(1800); await c.shot(); await c.tap('smile'); await c.wait(1900); await c.tap('frown'); await c.wait(1700); await wr(c, 'cube-6', 'cube-12'); await go(c);
    await wr(c, 'snack-2', 'snack-0'); await c.tap('snack-2'); await c.wait(300); await c.shot(); await c.tap('snack-1'); await c.wait(1900); await wr(c, 'hs-2,000', 'hs-1,000,000'); await go(c);
  },
  'slopes-of-whole-matrices': async c => {
    const y = (await c.board()).h < 600 ? .58 : .53; await c.drag('blk-1', .17, y); await c.wait(300); await c.shot(); await c.drag('blk-1', .5, y); await c.wait(200); await c.drag('blk-2', .83, y); await c.wait(200); await c.shot(); await c.drag('blk-0', .17, y); await c.wait(1100); await wr(c, 'all-w', 'all-x'); await go(c);
    await c.shot(); await taps(c, ['cell-00', 'cell-01', 'cell-10']); await c.shot(); await c.tap('cell-11'); await c.wait(1500); await wr(c, 'twin-Ax', 'twin-2Ax'); await go(c);
    await wr(c, 'fl-2', 'fl-0'); await c.tap('fl-1'); await c.wait(200); await c.tap('fl-2'); await c.wait(300); await c.shot(); await c.tap('fl-3'); await c.wait(1700); await wr(c, 'cols-800', 'cols-8'); await go(c);
  },
  'areas-and-integrals': async c => {
    const b = await c.board(), sw = async () => c.path([[b.l + b.w * .08, b.t + b.h * .6], [b.l + b.w * .92, b.t + b.h * .62]], 5, 3); await sw(); await c.wait(300); await c.shot(); await c.wait(1500); await sw(); await c.wait(300); await c.shot(); await c.wait(1500); await sw(); await c.wait(300); await c.shot(); await c.wait(900); await wr(c, 'wall-infinity', 'wall-true area'); await go(c);
    await c.shot(); await c.tap('drive'); await c.wait(1300); await c.shot(); await c.wait(1100); await wr(c, 'km-53 km', 'km-150 km'); await go(c);
    await wr(c, 'tape-2', 'tape-x²'); await c.wait(300); await c.tap('tape-x³'); await c.wait(300); await c.shot(); await c.tap('tape-eˣ'); await c.wait(1700); await wr(c, 'tot-100', 'tot-1'); await go(c);
  },
  'taylor-s-zoom-lens': async c => {
    await wr(c, 'bean-108 cm', 'bean-104 cm'); await c.wait(1700); await wr(c, 'year-Yes', 'year-No'); await go(c);
    await wr(c, 'pc-2', 'pc-0'); await c.tap('pc-1'); await c.wait(300); await c.tap('pc-2'); await c.wait(300); await c.shot(); await c.tap('pc-3'); await c.wait(400); await c.shot(); await c.wait(1500); await wr(c, 'more-less well', 'more-further out'); await go(c);
    await wr(c, 'land-4', 'land-7', 400); await c.shot(); await c.wait(3500); await c.shot(); await c.wait(1900); await wr(c, 'why-the slope', 'why-the bends'); await go(c);
  },
  'valleys-peaks-and-saddles': async c => {
    const b = await c.board(), rain = async f => { await c.p.mouse.click(b.l + b.w * f, b.t + b.h * .45); await c.wait(500); }; await rain(.07); await c.shot(); await c.wait(900); for (const f of [.3, .5, .72, .9, .97]) { await rain(f); await c.wait(900); } await c.shot(); await c.wait(1300); await c.shot();
    const lf = x => 1.6 + .06 * (x - 4.9) ** 2 + .62 * Math.sin(2.35 * x + .3); let m = 0; for (let x = 0; x < 8; x += .02) if (lf(x) < lf(m)) m = x; await rain(1.92 / 8); await c.shot(); await rain(m / 8); await go(c);
    await c.shot(); await c.tap('path-0'); await c.wait(600); await c.shot(); await c.wait(1700); await c.tap('path-1'); await c.wait(3500); await wr(c, 'kind-0', 'kind-2'); await go(c);
    await c.tap('rope-yes'); await c.wait(1000); await c.shot(); await c.wait(2700); await c.tap('rope-yes'); await c.wait(1800); await c.shot(); await c.wait(1700); await c.tap('rope-yes'); await c.wait(3600); await go(c);
  },
  'gradient-descent': async c => {
    await c.tap('left'); await c.wait(300); await c.shot(); for (const s of ['right', 'right', 'right', 'left', 'left']) { await c.tap(s); await c.wait(900); } await c.wait(1000); await wr(c, 'why-tired ball', 'why-less slope'); await go(c);
    await c.shot(); await c.tap('card-2'); await c.wait(300); await c.shot(); await c.tap('card-0'); await c.wait(200); await c.tap('card-1'); await c.wait(200); await c.tap('card-3'); await c.wait(1300); await c.shot(); await c.wait(1900); await c.tap('card-2'); await c.wait(2200); await c.shot(); await c.wait(2200); await go(c);
    await wr(c, 'nw-4.8', 'nw-3.2'); await c.wait(1800); await wr(c, 'nw-2.4', 'nw-2.56'); await c.wait(4200); await go(c);
    await c.shot(); await c.tap('run'); await c.wait(700); await c.shot(); await c.tap('fix-3'); await c.wait(300); await c.shot(); await c.tap('fix-4'); await c.wait(300); await c.shot(); await c.tap('run'); await c.wait(500); await go(c);
  },
  'the-learning-rate': async c => {
    for (const i of [0, 1, 2]) { await c.tap('walk-' + i); await c.wait(1500); await c.shot(); await c.wait(3200); } await wr(c, 'pick-🐜 0.02', 'pick-🚶 0.5'); await go(c);
    await c.wait(500); await wr(c, 'diag-1', 'diag-0'); await c.wait(2400); await c.shot(); await c.tap('diag-2'); await c.wait(2400); await c.shot(); await c.tap('diag-1'); await c.wait(2400); await c.shot(); await c.tap('diag-3'); await c.wait(1100); await wr(c, 'nan-10× bigger', 'nan-10× smaller'); await go(c);
    await taps(c, ['door-0', 'door-1', 'door-2']); await c.shot(); await taps(c, ['door-3', 'door-4']); await c.wait(1000); await wr(c, 'btw-0.1 – 0.01', 'btw-0.01 – 0.001'); await wr(c, 'zoom-0.05', 'zoom-0.003'); await go(c);
  },
  'stochastic-gradient-descent': async c => {
    await c.tap('taste-1'); await c.wait(1000); await c.shot(); await c.wait(1200); await c.shot(); await c.wait(1900); await c.tap('taste-0'); await c.wait(300); await go(c);
    await c.shot(); await c.tap('pack'); await c.wait(300); await c.tap('pack'); await c.wait(700); await c.shot(); await c.wait(300); await c.tap('pack'); await c.wait(1000); await c.tap('pack'); await c.wait(1500); await wr(c, 'ep1-12 steps', 'ep1-3 steps'); await wr(c, 'ep2-100', 'ep2-10'); await go(c);
    await c.shot(); await c.tap('bet-all the data'); await c.wait(1800); await c.shot(); await c.wait(2100); await wr(c, 'avg-always', 'avg-on average'); await go(c);
    const b = await c.board(), th = async d => { const y = b.t + b.h * .56; await c.path([[b.l + b.w / 2, y], [b.l + b.w * (.5 + d * .35), y]], 14, 6); await c.wait(500); }; await c.shot(); await th(-1); await c.shot(); await th(1); await th(-1); await c.shot(); await th(-1); await th(1); await go(c);
  },
  momentum: async c => {
    await c.tap('slide'); await c.wait(1800); await c.shot(); await c.wait(2100); await wr(c, 'zz-the finish', 'zz-the other wall'); await c.shot(); await c.tap('push-0'); await c.wait(200); await c.tap('push-2'); await c.wait(300); await c.shot(); await c.tap('push-0'); await c.wait(200); await c.tap('push-1'); await c.wait(300); await c.tap('push-5'); await c.wait(300); await c.shot(); await c.tap('push-2'); await c.wait(200); await c.tap('push-3'); await c.wait(1100); await go(c);
    await wr(c, 'spd-9', 'spd-10'); await c.wait(2400); await wr(c, 'spd-−4', 'spd-5'); await c.wait(2400); await go(c);
    await c.tap('beta-0'); await c.wait(3500); await c.shot(); await c.wait(1600); await c.tap('beta-2'); await c.wait(2000); await c.shot(); await c.wait(4000); await c.tap('beta-1'); await c.wait(3700); await wr(c, 'zero-free fall', 'zero-plain descent'); await go(c);
  },
  'staying-on-the-road': async c => {
    const b = await c.board(), u = Math.min((b.w - 60) / 9.6, b.h * .43 / 9), y0 = b.h * (b.h < 600 ? .79 : .76), to = async w => { await c.drag('corner', b.l + 30 + w * u, b.t + y0 - (10 - w) * u, true); await c.wait(300); }; await c.shot(); await to(7); await c.shot(); await to(4); await c.shot(); await to(5); await go(c);
    await c.shot(); await c.tap('fine-0'); await c.wait(700); await c.shot(); await c.tap('fine-2'); await c.wait(900); await c.shot(); await c.tap('fine-1'); await c.wait(2000); await wr(c, 'reg-how fast we learn', 'reg-how strict we are'); await go(c);
    await c.shot(); await taps(c, ['key-0', 'key-1', 'key-2', 'key-3'], 300); await c.shot(); await c.wait(1200); await wr(c, 'inf-1', 'inf-NaN'); await go(c);
    await c.shot(); await wr(c, 'sub-998', 'sub-1000'); await c.wait(2400); await wr(c, 'same-Yes', 'same-No'); await go(c);
  },
  'smarter-ways-down': async c => {
    await c.shot(); await c.tap('nudge'); await c.wait(500); await wr(c, 'sus-1', 'sus-0'); await c.tap('sus-2'); await c.wait(1500); await go(c);
    await c.shot(); await c.tap('roof-3-1'); await c.wait(300); await c.shot(); await taps(c, ['roof-4-1', 'roof-2-1'], 300); await c.shot(); await taps(c, ['roof-2-3', 'roof-1-3'], 300); await go(c);
    await wr(c, 'agent-1', 'agent-0', 400); await c.shot(); await c.tap('agent-1'); await c.wait(300); await go(c);
    await c.shot(); await taps(c, ['ceil', 'floor', 'ceil'], 500); await c.shot(); await taps(c, ['floor', 'ceil', 'floor'], 500); await c.wait(800); await wr(c, 'gap-Still unknown', 'gap-It’s 7'); await go(c);
    await c.shot(); await c.tap('letrun'); await c.wait(1400); await wr(c, 'wall-0', 'wall-1'); await c.shot(); await wr(c, 'lim-a bit', 'lim-not at all'); await go(c);
  },
  'how-far-should-i-step': async c => {
    for (const i of [5, 1, 3, 4]) { await c.tap('len-' + i); await c.wait(500); if (i === 1) await c.shot(); await c.wait(700); } await c.wait(500); await wr(c, 'len-4', 'len-3'); await go(c);
    await c.shot(); await c.tap('swing'); await c.wait(1300); await wr(c, 'take', 'half'); await c.tap('swing'); await c.wait(1300); await c.shot(); await c.tap('half'); await c.wait(300); await c.tap('swing'); await c.wait(1300); await c.shot(); if (await c.has('take')) await c.tap('take'); await c.wait(1800); await wr(c, 'hv-0.25', 'hv-0.125'); await go(c);
    await wr(c, 'st-no', 'st-yes'); await c.shot(); await c.wait(1300); await wr(c, 'st-yes', 'st-no'); await c.wait(1400); await c.tap('st-yes'); await c.wait(1400); await c.tap('st-no'); await c.wait(1400); await go(c);
    await wr(c, 'cir-narrow', 'cir-wide', 600); await c.shot(); await c.tap('cir-wide'); await c.wait(600); await wr(c, 'cir-wide', 'cir-narrow', 600); await go(c);
  },
  'corners-limits-and-trade-offs': async c => {
    await wr(c, 'plank-0', 'plank-1', 400); await c.tap('plank-2'); await c.wait(1400); await go(c);
    await wr(c, 'shr-2', 'shr-0.3'); await c.wait(1500); await go(c);
    await c.tap('cone-0.5'); await c.wait(2500); await c.shot(); await c.wait(1400); await c.tap('cone-2'); await c.wait(1200); await c.shot(); await c.wait(2600); await c.tap('cone-1'); await c.wait(2500); await go(c);
    await c.shot(); await c.tap('watch'); await c.wait(3300); await wr(c, 'cg-9', 'cg-3'); await go(c);
    await c.shot(); await c.tap('shake-0'); await c.wait(1600); await c.shot(); await c.tap('shake-1'); await c.wait(1600); await c.shot(); await c.tap('shake-2'); await c.wait(1600); await c.tap('shake-0'); await c.wait(1600); await go(c);
    await c.shot(); await c.tap('phone-0'); await c.wait(300); await c.shot(); await taps(c, ['phone-3', 'phone-4', 'phone-5']); await c.wait(1100); await go(c);
  },
};
