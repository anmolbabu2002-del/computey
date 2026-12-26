// Scripts that play World 4 (Vector Valley) like a person: wrong first, then right.
const go = async (c, ms = 9000) => { await c.see('go', ms); await c.shot(); await c.tap('go'); await c.wait(500); };
const taps = async (c, ids, ms = 200) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
module.exports = {
  'what-is-a-vector': async c => {
    const b = await c.board(), u = Math.min((b.w - 44) / 6.4, b.h * .1), x0 = b.l + (b.w - u * 6) / 2, oy = b.t + b.h * .84, shoot = async (o, v) => c.path([[x0 + o * u, oy], [x0 + (o + v[0]) * u, oy - v[1] * u]], 10, 6);
    await shoot(0, [2, 3]); await c.wait(700); await c.shot(); await c.wait(900); await shoot(0, [3, 2]); await c.wait(700); await c.shot(); await c.wait(1900); await shoot(0, [1, 4]); await c.wait(2600); await shoot(3, [-2, 3]); await c.wait(600); await c.shot(); await go(c);
    await c.tap('mon-0'); await c.wait(300); await c.shot(); await c.tap('mon-2'); await c.wait(300); await c.shot(); await c.wait(2400); await taps(c, ['num-3', 'num-2', 'num-4']); await c.shot(); await c.tap('num-0'); await go(c);
    const p = await c.box('paper'), s = p.w / 5, at = (r, k) => [p.l + (k + .5) * s, p.t + (r + .5) * s]; await c.path([at(0, 1), at(1, 1)]); await c.path([at(0, 3), at(1, 3)]); await c.path([at(3, 0), at(4, 1), at(4, 3), at(3, 4)]); await c.shot(); await c.tap('unroll'); await c.wait(900); await c.shot(); await c.wait(1500); await c.tap('dim-10'); await c.wait(300); await c.shot(); await c.tap('dim-25'); await c.wait(1000); await go(c);
  },
  'add-subtract-stretch': async c => {
    const b = await c.board(), ch = (n, m, ox, oy, top, bot) => { const u = Math.min((b.w - 60) / n, b.h * (bot - top) / m), x0 = b.l + (b.w - u * n) / 2, y1 = b.t + b.h * bot; return (x, y) => [x0 + (ox + x) * u, y1 - (oy + y) * u]; }, tap = async p => { await c.p.mouse.click(p[0], p[1]); }; let f = ch(6, 5, 0, 0, .27, .77);
    await tap(f(1, 3)); await c.wait(1500); await c.shot(); await c.wait(2400); await tap(f(3, 4)); await c.wait(1700); await c.shot(); await c.wait(2200); await tap(f(2, 4)); await c.wait(4000);
    await c.shot(); await c.tap('wind-0'); await c.tap('wind-2'); await c.wait(1500); await c.shot(); await c.wait(1700); await c.tap('wind-0'); await c.tap('wind-1'); await c.wait(1500); await c.shot(); await c.wait(2200); await c.tap('wind-2'); await c.tap('wind-3'); await c.wait(3700); await go(c);
    await c.tap('mul--1'); await c.wait(900); await c.shot(); await c.wait(1300); for (const m of ['2', '-1', '0.5', '-2']) { await c.tap('mul-' + m); await c.wait(900); if (m === '-1') await c.shot(); await c.wait(1700); } await go(c);
    await c.shot(); await c.tap('way-0'); await c.wait(300); await c.shot(); await c.tap('way-1'); await c.wait(1300); await c.shot(); await c.wait(2300); await c.tap('way-0'); await c.tap('way-2'); await c.wait(3300); await go(c);
  },
  'how-long-is-an-arrow': async c => {
    const b = await c.board(), u = Math.min((b.w - 60) / 4, b.h * .1), x0 = b.l + (b.w - u * 4) / 2, y1 = b.t + b.h * .76, f = (x, y) => [x0 + x * u, y1 - y * u];
    await c.path([f(0, 0), f(0, 5), f(3, 5), f(3, 4)], 8, 4); await c.wait(400); await c.shot(); await c.wait(1300); await c.path([f(0, 0), f(3, 0), f(3, 4)], 8, 4); await c.wait(400); await c.shot(); await c.wait(1700); await c.path([f(0, 0), f(0, 2), f(3, 2), f(3, 4)], 8, 4); await c.wait(2400); await c.shot(); await c.tap('fare-−3'); await c.wait(300); await c.tap('fare-7'); await go(c);
    await c.tap('sq-0'); await c.wait(300); await c.shot(); await c.tap('sq-1'); await c.wait(1500); await c.shot(); await c.tap('len-7'); await c.tap('len-5'); await c.wait(2700); await c.shot(); await c.tap('len-14'); await c.wait(300); await c.tap('len-10'); await go(c);
    await c.shot(); await c.tap('gun-3'); await c.wait(800); await c.shot(); await c.wait(1400); await c.tap('gun-5'); await c.wait(800); await c.shot(); await c.wait(2400); await c.tap('fit-1'); await c.tap('fit-0'); await c.wait(300); await c.shot(); await c.tap('fit-2'); await c.wait(1700); await go(c);
  },
  'the-dot-product': async c => {
    await c.drag('team', .5, .53); await c.wait(1700); await c.shot(); await c.wait(1300); await c.tap('sum-10'); await c.tap('sum-16'); await c.wait(400); await c.shot(); await c.wait(2400); await c.drag('team', .5, .53); await c.wait(900); await c.shot(); await c.tap('sum-21'); await c.wait(300); await c.shot(); await c.tap('sum-11'); await go(c);
    await taps(c, ['like-0-1', 'like-1--2', 'like-2-2'], 100); await c.shot(); await c.tap('taste'); await c.wait(300); await c.tap('pizza-0'); await c.wait(300); await c.shot(); await c.tap('pizza-2'); await go(c);
    const b = await c.board(), u = Math.min(b.w * .115, b.h * .066), cx = b.l + b.w / 2, cy = b.t + b.h * .53, push = async (x, y) => { await c.path([[cx, cy], [cx + x * u, cy - y * u]], 8, 5); };
    await push(0, 2); await c.wait(1100); await c.shot(); await c.wait(1300); await push(3, 1); await c.wait(1000); await c.shot(); await c.wait(2100); await push(0, -3); await c.wait(3100); await push(-2, -1); await c.wait(1000); await c.shot(); await c.wait(2100); await push(-1, 2); await c.wait(1000); await c.shot(); await go(c);
  },
  'cosine-similarity': async c => {
    await c.tap('rec-0'); await c.wait(300); await c.shot(); await c.tap('rec-1'); await c.wait(500); await c.shot(); await c.wait(2200); await c.shot(); await c.tap('rec-2'); await c.wait(400); await c.shot(); await go(c);
    await c.tap('dancer-1'); await c.wait(300); await c.shot(); for (const d of [0, 2, 1]) { await c.tap('dancer-' + d); await c.wait(1700); } await go(c);
    await taps(c, ['rate-0--1', 'rate-1-1', 'rate-2-2', 'rate-3-1'], 100); await c.shot(); await c.tap('rated'); await c.wait(300); await c.tap('friend-1'); await c.wait(300); await c.shot(); await c.tap('friend-3'); await c.wait(1100); await go(c);
  },
  'shadows-and-right-angles': async c => {
    const b = await c.board(), u = Math.min((b.w - 70) / 5.6, b.h * .5 / 5.4), x0 = b.l + (b.w - u * 5) / 2, y0 = b.t + b.h * .82, tap = (x, y) => c.p.mouse.click(x, y); await tap(x0 + 4 * u, y0); await c.wait(300); await c.shot(); await tap(x0 + 3 * u, y0); await c.wait(400); await c.shot(); await c.wait(2200); await tap(x0, y0 - 4 * u); await c.wait(400); await c.shot(); await c.wait(2100);
    const v = Math.min(b.w / 6.2, b.h * .1), X = x => b.l + b.w * .06 + x * v, Y = y => b.t + b.h * .78 - y * v; await c.shot(); await tap(X(2), Y(1)); await c.wait(300); await c.shot(); await tap(X(3.3), Y(1.65)); await go(c);
    await c.shot(); await c.tap('guest-1'); await c.wait(300); await c.shot(); await c.tap('guest-0'); await c.wait(300); await c.shot(); await c.tap('guest-2'); await go(c);
    await c.tap('object'); await c.wait(300); await c.shot(); await c.tap('ido'); await c.wait(500); await c.shot(); await c.wait(1900); await c.tap('object'); await c.wait(2300); await c.tap('ido'); await c.wait(500); await c.shot(); await c.wait(1900); await c.tap('object'); await go(c);
  },
  'matrices': async c => {
    let b = await c.box('bar'), s = b.w / 4; const at = (r, k) => [b.l + (k + .5) * s, b.t + (r + .5) * s]; await c.path([at(0, 1), at(2, 1)]); await c.wait(300); await c.shot(); await c.path([at(1, 0), at(1, 3)]); await c.wait(500); await c.shot(); await c.wait(1600); await c.path([at(0, 2), at(2, 2)]); await c.wait(2000); const q = at(2, 1); await c.p.mouse.click(q[0], q[1]); await c.wait(500); await c.shot(); await c.wait(1500); await c.tap('sh-4'); await c.tap('sh-3'); await go(c);
    b = await c.box('mould'); s = b.w / 2; await c.shot(); let m = (r, k) => c.p.mouse.click(b.l + (k + .5) * s, b.t + (r + .5) * s); await m(0, 1); await c.wait(300); await m(2, 0); await c.wait(400); await c.shot(); await m(0, 1); await c.wait(2200); await c.shot(); await go(c);
    const o = await c.board(), t = Math.min((o.w - 60) / 3.6, o.h * .125), x0 = o.l + (o.w - t * 3) / 2, y0 = o.t + o.h * .29, to = (r, k) => [x0 + (k + .5) * t, y0 + (r + .5) * t]; await c.shot(); await c.drag('piece-0', ...to(1, 0), true); await c.wait(300); await c.shot(); await c.drag('piece-0', ...to(2, 0), true); await c.drag('piece-1', ...to(2, 1), true); await c.drag('piece-2', ...to(1, 0), true); await c.wait(1200); await go(c);
  },
  'matrix-times-vector': async c => {
    const o = await c.board(), h = Math.min(92, o.h * .118), Y = n => (o.h * .27 + n * (h + 8) + h / 2) / o.h; await c.drag('list', .5, Y(0)); await c.wait(900); await c.shot(); await c.wait(2500); await c.drag('list', .5, Y(1)); await c.wait(300); await c.tap('cost-13'); await c.wait(300); await c.shot(); await c.tap('cost-12'); await c.wait(1900); await c.drag('list', .5, Y(2)); await c.wait(300); await c.tap('cost-13'); await go(c);
    await c.shot(); await c.tap('neuron-1'); await c.wait(300); await c.tap('wt-7'); await c.wait(300); await c.shot(); await c.tap('wt-12'); await c.wait(300); await c.tap('neuron-0'); await c.tap('neuron-2'); await go(c);
    await c.shot(); await c.tap('id-0-1'); await c.tap('id-0-0'); await c.wait(300); await c.shot(); await c.tap('id-1-1'); await c.wait(1200); await go(c);
  },
  'matrix-multiplication': async c => {
    await c.tap('a-1-0'); await c.wait(300); await c.shot(); await c.tap('a-0-1'); await c.tap('b-1-0'); await c.wait(700); await c.shot(); await c.tap('box-5'); await c.wait(200); await c.tap('box-7'); await c.wait(1900); await c.tap('b-0-0'); await c.tap('a-1-1'); await c.wait(700); await c.tap('box-19'); await c.wait(300); await c.shot(); await c.wait(1600); await c.tap('a-1-0'); await c.tap('b-0-1'); await c.wait(700); await c.tap('box-8'); await go(c);
    await c.shot(); await c.tap('pipe-0'); await c.wait(300); await c.shot(); await c.tap('pipe-1'); await c.wait(500); await c.shot(); await c.tap('pipe-2'); await c.wait(500); await c.shot(); await go(c);
    await c.shot(); await c.tap('mach-turn'); await c.tap('mach-flip'); await c.wait(1000); await c.shot(); await c.wait(1300); await c.tap('mach-flip'); await c.tap('mach-turn'); await go(c);
  },
  'matrices-move-space': async c => {
    const b = await c.board(), u = Math.min(b.w / 6.4, b.h * .108), cx = b.l + b.w / 2, cy = b.t + b.h * .53, pull = async (a, z) => { await c.path([[cx + a[0] * u, cy - a[1] * u], [cx + z[0] * u, cy - z[1] * u]], 8, 5); await c.wait(300); };
    await pull([0, 1], [0, 2]); await c.shot(); await pull([0, 2], [0, 1]); await c.wait(300); await pull([1, 0], [2, 0]); await c.wait(300); await c.shot(); await c.wait(2000); await pull([1, 0], [-1, 0]); await c.shot(); await c.wait(2100); await c.shot(); await pull([0, 1], [1, 1]); await c.shot(); await c.wait(2100); await pull([0, 1], [-1, 0]); await pull([1, 0], [0, 1]); await c.wait(1800); await go(c);
    const v = Math.min(b.w / 6.4, b.h * .5 / 4.6), y = b.t + b.h * .5, tap = (p, q) => c.p.mouse.click(cx + p * v, y - q * v); await c.shot(); await tap(1, 1); await c.wait(300); await c.shot(); await tap(0, 1); await c.wait(800); await tap(-1, 0); await c.wait(300); await c.shot(); await tap(-2, 0); await go(c);
  },
  'tensors': async c => {
    const b = await c.board(), cx = b.l + b.w / 2, cy = b.t + b.h * .46, pull = async (x, y) => { await c.path([[cx, cy], [cx + x, cy + y]], 8, 5); await c.wait(500); };
    await c.shot(); await pull(0, 90); await pull(90, 0); await c.shot(); await pull(0, 90); await c.shot(); await pull(70, -70); await c.shot(); await c.wait(1100); await c.tap('ax-2'); await c.wait(300); await c.shot(); await c.tap('ax-3'); await go(c);
    await c.shot(); await c.drag('sheet-1', .5, .41); await c.wait(400); await c.drag('sheet-0', .5, .41); await c.wait(400); await c.shot(); await c.drag('sheet-2', .5, .41); await c.wait(500); await c.shot(); await c.wait(1300); await c.tap('px-64'); await c.wait(300); await c.shot(); await c.tap('px-192'); await go(c);
    await c.tap('tag-1'); await c.wait(300); await c.shot(); await c.tap('tag-0'); await c.wait(500); await c.tap('tag-2'); await c.wait(300); await c.shot(); await c.tap('tag-1'); await go(c);
    await c.shot(); await c.drag('stencil', .5, .4); await c.wait(500); await c.shot(); await c.wait(1900); await c.tap('prod-0'); await c.wait(300); await c.shot(); await c.tap('prod-1'); await go(c);
  },
  'systems-and-inverses': async c => {
    await c.shot(); await c.drag('bill', .5, .37); await c.wait(500); await c.shot(); await c.wait(700); await c.tap('key-4'); await c.wait(300); await c.shot(); await c.tap('key-3'); await c.wait(300); await c.tap('key-2'); await c.wait(500); await go(c);
    await c.shot(); await c.tap('do-left'); await c.wait(400); await c.tap('do-mirror'); await c.wait(1100); await c.shot(); await c.wait(1300); await c.tap('do-mirror'); await c.wait(400); await c.shot(); await c.tap('do-left'); await c.wait(800); await go(c);
    await c.shot(); await c.drag('k-T', .5, .45); await c.wait(400); await c.shot(); await c.drag('k-inv', .5, .45); await c.wait(500); await go(c);
    await c.shot(); await c.tap('door-0'); await c.wait(300); await c.shot(); await c.tap('door-1'); await c.wait(500); await go(c);
  },
  'determinants': async c => {
    await c.shot(); await c.tap('sheep-5'); await c.wait(300); await c.shot(); await c.tap('sheep-6'); await c.wait(900); await go(c);
    const b = await c.board(), s = Math.min(78, b.h * .115), cx = b.l + b.w / 2, cy = b.t + b.h * (b.h < 600 ? .455 : .38), dg = async k => { await c.path([[cx - k * s * .8, cy - s * .8], [cx + k * s * .8, cy + s * .8]], 8, 5); await c.wait(400); };
    await c.shot(); await dg(-1); await c.shot(); await dg(1); await c.shot(); await dg(-1); await c.shot(); await c.wait(1100); await c.shot(); await c.wait(2700); await dg(1); await dg(-1); await c.wait(600); await c.tap('det-10'); await c.wait(300); await c.shot(); await c.tap('det-6'); await c.wait(900); await go(c);
    await c.shot(); await c.tap('field-0'); await c.wait(300); await c.shot(); await c.tap('field-1'); await c.wait(700); await go(c);
    await c.wait(900); await c.shot(); await c.tap('why-less'); await c.wait(300); await c.shot(); await c.tap('why-flip'); await c.wait(500); await go(c);
  },
  'span-basis-and-rank': async c => {
    await c.shot(); await c.tap('th-0--1'); await c.wait(450); await c.shot(); await c.tap('th-0-1'); await c.wait(400); await taps(c, ['th-0-1', 'th-0-1'], 450); await c.shot(); await c.tap('th-1-1'); await c.wait(700); await c.shot(); await c.wait(2100); await taps(c, ['th-0-1', 'th-1-1', 'th-1-1'], 450); await go(c);
    await c.shot(); await c.tap('cry-1'); await c.wait(300); await c.shot(); await c.tap('cry-0'); await c.wait(300); await c.tap('cry-2'); await c.wait(300); await c.shot(); await c.wait(1500); await go(c);
    await c.shot(); await c.tap('part-0'); await c.wait(300); await c.shot(); await c.tap('part-2'); await c.wait(300); await go(c);
    await c.shot(); await c.tap('arrow-2'); await c.wait(700); await c.shot(); await c.wait(2100); await c.tap('dim-2'); await c.wait(300); await c.shot(); await c.tap('dim-3'); await go(c);
    await c.shot(); await c.tap('col-1'); await c.wait(300); await c.shot(); await c.tap('col-2'); await c.wait(400); await c.shot(); await c.tap('col-4'); await c.wait(1500); await go(c);
  },
  'lost-directions-new-axes': async c => {
    await c.shot(); await c.tap('ship-0'); await c.wait(1000); await c.shot(); await c.tap('ship-1'); await c.wait(300); await c.tap('ship-2'); await c.wait(2400); await c.shot(); await c.tap('out-0'); await c.wait(300); await c.shot(); await c.tap('out-1'); await go(c);
    await c.shot(); await c.tap('fly-1'); await c.wait(1100); await c.shot(); await c.tap('fly-0'); await c.wait(1100); await c.shot(); await c.tap('fly-2'); await c.wait(2400); await go(c);
    await c.shot(); await c.tap('beam-3'); await c.wait(300); await c.shot(); await c.tap('beam-2'); await c.wait(2100); await c.shot(); await c.tap('beam-3'); await c.wait(1900); await go(c);
    await c.shot(); await c.tap('adr-1'); await c.wait(300); await c.tap('glasses'); await c.wait(300); await c.shot(); await c.tap('adr-0'); await c.wait(300); await c.tap('adr-1'); await c.wait(300); await go(c);
  },
  'least-squares': async c => {
    await c.shot(); for (const i of [0, 1, 2, 3, 4]) { await c.tap('dot-' + i); await c.wait(150); if (i === 2) await c.shot(); } await c.shot(); await c.tap('letgo'); await c.wait(500); await c.shot(); await c.wait(3200); await go(c);
    await c.shot(); await c.tap('line-0'); await c.wait(300); await c.shot(); await c.tap('line-1'); await c.wait(500); await c.shot(); await c.wait(2100); await c.shot(); await c.tap('line-1'); await c.wait(200); await c.tap('line-0'); await c.wait(2300); await go(c);
    await c.shot(); await c.tap('part-inv'); await c.wait(300); await c.shot(); await c.tap('part-xy'); await c.wait(200); await c.tap('part-xx'); await c.wait(200); await c.shot(); await c.tap('part-inv'); await c.wait(400); await c.shot(); await c.tap('fire'); await c.wait(1700); await go(c);
    await c.shot(); await c.tap('tool-inv'); await c.wait(300); await c.shot(); await c.tap('tool-pinv'); await c.wait(300); await go(c);
  },
  'eigenvectors': async c => {
    await c.shot(); await c.tap('blow'); await c.wait(1300); await c.shot(); await c.tap('needle-0'); await c.wait(300); await c.shot(); await c.tap('needle-1'); await c.wait(300); await c.tap('needle-3'); await c.wait(300); await c.shot(); await go(c);
    await c.shot(); await c.tap('lay--1'); await c.wait(300); await taps(c, ['lay-1', 'lay-1'], 300); await c.shot(); await c.tap('lay-1'); await c.wait(500); await c.shot(); await c.wait(1800); await c.shot(); await taps(c, ['lay-1', 'lay--1', 'lay--1'], 300); await c.shot(); await go(c);
    await c.shot(); for (const i of [0, 1, 2, 3]) { await c.tap('hop'); await c.wait(500); if (i === 0) await c.shot(); await c.wait(700); } await c.shot(); await c.tap('duck-24'); await c.wait(300); await c.tap('duck-1'); await go(c);
    await c.shot(); await c.tap('d-0-1'); await c.wait(300); await c.shot(); await taps(c, ['d-0-0', 'd-1-1']); await c.wait(300); await c.tap('lost-12'); await c.wait(300); await c.shot(); await c.tap('lost-2'); await c.wait(300); await go(c);
  },
  'jump-a-hundred-steps': async c => {
    await c.shot(); await c.tap('roo-0'); await c.wait(220); await c.shot(); await c.wait(300); await taps(c, ['roo-0', 'roo-0', 'roo-1', 'roo-1'], 300); await c.shot(); await c.tap('roo-1'); await c.wait(1300); await c.tap('hop-20'); await c.wait(300); await c.shot(); await c.tap('hop-1024'); await go(c);
    await c.shot(); await c.tap('bub-1'); await c.wait(300); await c.shot(); await c.tap('bub-2'); await c.wait(300); await c.shot(); await c.tap('bub-4'); await c.wait(500); await c.shot(); await c.wait(1300); await c.shot(); await c.p.getByText('V¹⁰⁰ D V⁻¹', { exact: true }).first().click(); await c.wait(300); await c.p.getByText('V D¹⁰⁰ V⁻¹', { exact: true }).first().click(); await c.wait(300); await go(c);
    await c.shot(); await c.tap('leg-0'); await c.wait(300); await c.shot(); await c.tap('leg-2'); await c.wait(600); await c.tap('leg-1'); await c.wait(250); await c.shot(); await c.wait(400); await c.tap('leg-0'); await c.wait(600); await go(c);
    await c.shot(); await c.tap('mx-2'); await c.wait(300); await c.shot(); await c.tap('mx-1'); await c.wait(300); await go(c);
  },
  'numbers-that-turn': async c => {
    await c.shot(); await c.tap('mul-2'); await c.wait(700); await c.tap('mul-2'); await c.wait(300); await c.shot(); for (const m of ['i', 'i']) { await c.tap('mul-' + m); await c.wait(200); await c.shot(); await c.wait(500); } await c.shot(); await c.wait(1900); for (const m of ['i', '2']) { await c.tap('mul-' + m); await c.wait(700); } await c.shot(); await c.wait(1900); for (const m of ['i', 'i', 'i']) { await c.tap('mul-' + m); await c.wait(700); } await go(c);
    const b = await c.board(), u = Math.min((b.w - 24) / 7, b.h * .52 / 6), ox = b.l + b.w / 2 - u * .4, oy = b.t + b.h * .52, ice = async (x, y) => { await c.p.mouse.click(ox + x * u, oy - y * u); await c.wait(400); };
    await c.shot(); await ice(2, 3); await c.shot(); await ice(3, 2); await c.shot(); await c.wait(1400); await ice(-2, 1); await c.wait(1400); await ice(1, -2); await go(c);
    const R = Math.min(b.w * .34, b.h * .235), px = b.l + b.w / 2, py = b.t + b.h * .5, arc = (a, z) => Array.from({ length: 22 }, (_, i) => { const t = a + (z - a) * i / 21; return [px + R * Math.cos(t), py - R * Math.sin(t)]; });
    await c.shot(); await c.path(arc(0, 2.4), 2, 3); await c.wait(200); await c.shot(); await c.path(arc(2.4, 4.6), 2, 3); await c.path(arc(4.6, 6.35), 2, 3); await c.wait(1100); await c.tap('half-1'); await c.wait(300); await c.shot(); await c.tap('half-−1'); await go(c);
    await c.shot(); await c.tap('wave-0'); await c.wait(300); await c.shot(); await c.tap('wave-1'); await c.wait(300); await go(c); await c.shot(); await c.tap('sh-0'); await c.wait(300); await c.shot(); await c.tap('sh-1'); await c.wait(300); await c.shot(); await c.tap('sh-2'); await c.wait(500); await go(c);
  },
  'directions-of-data': async c => {
    const b = await c.board(), cx = b.l + b.w / 2, cy = b.t + b.h * .47, dr = async a => { await c.path([[cx - Math.cos(a) * 110, cy + Math.sin(a) * 110], [cx + Math.cos(a) * 110, cy - Math.sin(a) * 110]], 10, 5); await c.wait(300); };
    await c.wait(700); await c.shot(); await dr(-1); await c.shot(); await dr(.6); await c.shot(); await c.wait(2600); await dr(-1.05); await c.shot(); await c.wait(2600); await dr(-.4); await c.wait(1900); await go(c);
    await c.shot(); await c.tap('cloud-2'); await c.wait(300); await c.shot(); await c.tap('cloud-1'); await c.wait(400); await c.shot(); await c.wait(2600); await c.shot(); await c.tap('cloud-0'); await c.wait(200); await c.tap('cloud-1'); await c.wait(2700); await go(c);
    await c.shot(); await c.tap('pass-1'); await c.wait(400); await c.shot(); await c.tap('pass-2'); await c.wait(400); await go(c);
  },
  'svd': async c => {
    await c.shot(); await c.drag('patty', .5, .6); await c.wait(400); await c.shot(); await c.drag('bun', .5, .6); await c.wait(800); await c.shot(); await c.drag('patty', .5, .6); await c.wait(800); await c.shot(); await c.drag('bun', .5, .6); await c.wait(1200); await go(c);
    await c.shot(); await c.tap('pat-0'); await c.wait(300); await c.shot(); await c.tap('pat-2'); await c.wait(300); await go(c);
    await c.shot(); await c.tap('more'); await c.wait(200); await c.shot(); await c.tap('pic-mush'); await c.wait(300); await c.shot(); await c.tap('pic-cat'); await c.wait(400); await c.shot(); await c.wait(2600); await c.shot(); await c.tap('more'); await c.wait(200); await c.shot(); await c.tap('pic-umb'); await c.wait(400); await c.shot(); await c.wait(2500); await go(c);
    await c.shot(); await taps(c, ['bit-0', 'bit-1', 'bit-2']); await c.wait(900); await c.tap('sv-29'); await c.wait(300); await c.shot(); await c.tap('sv-87'); await c.wait(300); await go(c);
  },
  'take-a-matrix-apart': async c => {
    await c.shot(); await c.tap('row-0'); await c.wait(300); await c.shot(); await c.tap('row-2'); await c.wait(200); await c.tap('val-8'); await c.wait(300); await c.shot(); await c.tap('val-3'); await c.wait(400); await c.tap('row-1'); await c.wait(200); await c.tap('val-2'); await c.wait(400); await c.shot(); await c.tap('row-0'); await c.wait(200); await c.shot(); await c.tap('val-2'); await c.wait(1000); await go(c);
    await c.shot(); await c.tap('tool-ch'); await c.wait(300); await c.shot(); await c.tap('tool-lu'); await c.wait(300); await c.shot(); await c.wait(2300); await c.tap('tool-qr'); await c.wait(300); await c.shot(); await c.wait(2300); await c.shot(); await c.tap('tool-ch'); await c.wait(2500); await go(c);
    await c.shot(); await c.tap('table-0'); await c.wait(400); await c.shot(); await c.tap('table-1'); await c.wait(600); await c.shot(); await c.wait(1500); await c.tap('table-0'); await c.wait(300); await c.tap('table-1'); await c.wait(300); await go(c);
    await c.shot(); await taps(c, ['w-0-0', 'w-0-1', 'w-1-0', 'w-1-1']); await c.wait(400); await c.shot(); await c.wait(800); await c.tap('len-25'); await c.wait(300); await c.shot(); await c.tap('len-5'); await c.wait(300); await go(c);
  },
};
