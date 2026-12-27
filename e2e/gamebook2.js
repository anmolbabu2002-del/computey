// World 2, played like a person would.
const go = async (c, ms = 14000) => { await c.see('go', ms); await c.wait(500); await c.shot(); await c.tap('go'); await c.wait(300); };
const at = async (c, id, fx, fy) => { const b = await c.box(id); await c.p.mouse.click(b.l + b.w * fx, b.t + b.h * fy, { delay: 40 }); };
const stroke = async (c, pts, n = 10) => { await c.path(pts, n, 5); };
module.exports = {
  'the-number-line': async c => {
    const o = await c.board(), X = (n, lo = -5, hi = 5) => o.l + 26 + (n - lo) / (hi - lo) * (o.w - 52), y = o.t + o.h * .56;
    let at0 = 0; for (const n of [3, -2, -4]) { await stroke(c, [[X(at0), y - 10], [X(n), y - 10]]); at0 = n; await c.wait(500); await c.shot(); await c.wait(1300); }
    await c.see('gap-2'); await c.wait(400); await c.shot(); await c.tap('gap-1'); await c.wait(500); await c.shot(); await c.tap('gap-2'); await c.wait(1100); await c.shot(); await stroke(c, [[X(2.2, 2, 3), y - 10], [X(2.5, 2, 3), y - 10]]); await c.wait(600); await c.shot(); await c.see('gap--2', 9000); await c.wait(700); await c.tap('gap--2'); await c.wait(1100); await stroke(c, [[X(-1, -2, -1), y - 10], [X(-1.3, -2, -1), y - 10]]); await c.wait(700); await c.shot();
    await c.see('big-no', 9000); await c.wait(300); await c.shot(); await c.tap('big-ok'); await go(c);
  },
  'order-of-operations': async c => {
    await c.tap('op-+'); await c.wait(400); await c.shot(); await c.tap('op-×'); await c.wait(500); await c.tap('op-+'); await c.wait(700); await c.shot(); await c.wait(1700);
    await c.tap('op-+'); await c.wait(300); await c.tap('op-×'); await c.wait(2400); await c.shot(); await c.tap('op-^'); await c.wait(400); await c.shot(); await c.tap('op-×'); await c.wait(400); await c.tap('op-−'); await c.wait(2500);
    await c.shot(); await c.tap('hid'); await c.wait(500); await c.shot(); await c.tap('x'); await c.wait(400); await c.tap('hid'); await c.wait(400); await c.tap('op-+'); await c.wait(2500); await c.shot(); await c.tap('hid'); await c.wait(300); await c.tap('x'); await c.wait(300); await c.tap('op-+'); await c.wait(500); await c.tap('hid'); await go(c);
  },
  'fractions-and-percent': async c => {
    const ord = [[1, 1], [2, 3], [1, 1], [2, 1], [2, 3], [3, 5]]; let i = 0;
    for (const [ch, n] of ord) { for (let k = 0; k < ch; k++) { await c.tap('chop'); await c.wait(150); } if (i === 1) { await c.tap('slice-0'); await c.tap('serve'); await c.wait(500); await c.shot(); await c.tap('slice-0'); } for (let k = 0; k < n; k++) await c.tap('slice-' + k); await c.wait(200); if (i === 0 || i === 5) await c.shot(); await c.tap('serve'); await c.wait(700); await c.shot(); await c.wait(1600); i++; }
    await c.see('same-ok-0'); await c.wait(700); await c.shot(); for (const k of ['ok-0', 'no-1', 'ok-2', 'ok-4']) { await c.tap('same-' + k); await c.wait(200); } await go(c);
  },
  'powers-and-roots': async c => {
    const swipe = async () => { const b = await c.box('paper'); await stroke(c, [[b.x + 60, b.y + 60], [b.x - 90, b.y - 90]], 14); await c.wait(500); };
    for (let k = 0; k < 3; k++) { await swipe(); if (k < 2) await c.shot(); } await c.see('bet-32'); await c.wait(300); await c.shot(); await c.tap('bet-10'); await c.wait(300); await c.tap('bet-32'); await c.wait(500); await swipe(); await swipe(); await c.wait(1200); await c.shot(); await c.wait(2600); await go(c);
    await c.wait(300); await c.shot(); for (let k = 0; k < 3; k++) await swipe(); await c.see('zero-1'); await c.wait(300); await c.shot(); await c.tap('zero-0'); await c.tap('zero-1'); await c.wait(500); await swipe(); await c.shot(); await swipe(); await go(c);
    for (const n of [3, 4, 7]) { await c.see('plot'); await c.wait(400); const b = await c.box('plot'), S = b.w - 24, u = S / 8; await stroke(c, [[b.l + u, b.t + u], [b.l + n * u, b.t + n * u]], 10); await c.wait(500); await c.shot(); await c.wait(1600); } await go(c);
  },
  'logarithms': async c => {
    const chop = async n => { for (let k = 0; k < n; k++) { await c.tap('chop'); await c.wait(480); } };
    await chop(1); await c.shot(); await chop(2); await go(c); await c.tap('cut-2'); await c.wait(300); await c.shot(); await c.tap('cut-3'); await chop(3); await go(c); await c.tap('cut-5'); await chop(5); await go(c); await c.wait(300); await c.shot(); await c.tap('cut-0'); await go(c);
    await c.wait(500); await go(c); await c.wait(900); await c.shot(); const o = await c.board(), x = 26 + Math.log10(25000) / 7 * (o.w - 60); await c.drag('whale', x / o.w, .5); await c.wait(500); await go(c);
  },
  'huge-and-tiny-numbers': async c => {
    const o = await c.board(); let z = 0; for (const e of [2, 7, -3, -7]) { let d = e - z; const y0 = o.t + o.h * .55; while (Math.abs(d) > .1) { const s = Math.sign(d) * Math.min(4, Math.abs(d)); await stroke(c, [[o.x, y0 + s * 31], [o.x, y0 - s * 31]], 8); d -= s; await c.wait(350); if (Math.abs(d) > .1) await c.wait(300); } z = e; await c.wait(300); await c.shot(); await c.wait(2000); }
    await c.see('left'); await c.shot(); for (let k = 0; k < 3; k++) await c.tap('left'); await c.tap('check'); await c.wait(400); await c.shot(); await c.tap('left'); await c.tap('check'); await c.wait(2300); for (let k = 0; k < 3; k++) await c.tap('right'); await c.tap('check'); await c.wait(400); await c.shot(); await c.wait(1900); for (let k = 0; k < 2; k++) await c.tap('left'); await c.tap('check'); await c.wait(2300);
    for (let k = 0; k < 5; k++) { await c.tap('pay'); await c.wait(250); if (k === 1) await c.shot(); } await c.see('e-ok'); await c.wait(300); await c.shot(); await c.tap('e-ok'); await go(c);
  },
  'letters-for-numbers': async c => {
    for (let k = 0; k < 6; k++) { await c.tap('box'); await c.wait(250); if (k === 0) await c.shot(); } await go(c); await c.tap('same-1'); await c.wait(400); await c.shot(); await c.tap('same-2'); await go(c);
    await c.tap('wl'); await c.wait(500); await c.shot(); await c.tap('wr'); await c.wait(300); for (let k = 0; k < 2; k++) { await c.tap('wl'); await c.tap('wr'); } await c.wait(500); await c.shot(); await c.tap('xbox'); await c.wait(700); await c.shot(); await c.see('share', 9000); await c.wait(300); await c.shot(); await c.tap('share'); await c.wait(300); await c.tap('xbox'); await c.wait(2400); await c.tap('wr'); await c.tap('wl'); await c.tap('share'); await c.wait(300); await c.tap('xbox'); await go(c);
  },
  'functions-are-machines': async c => {
    for (const k of [0, 1, 2, 0]) { await c.tap('feed-' + k); await c.wait(500); if (k === 1) await c.shot(); await c.wait(1000); } await go(c);
    for (const m of [0, 1, 0, 1, 1]) { await c.tap('mach-' + m); await c.wait(450); } await c.see('tag'); await c.wait(300); await c.shot(); await c.drag('tag', .26, .36); await c.wait(400); await c.drag('tag', .74, .36); await go(c);
    const put = async ids => { for (const k of ids) { await c.drag('m-' + k, .37, .4); await c.wait(300); } await c.shot(); await c.tap('run'); await c.wait(900); await c.shot(); await c.wait(ids.length * 800 + 2300); };
    await c.wait(300); await c.shot(); await put([0, 1]); await put([1, 0]); await put([1, 0]); await put([2, 1, 0]); await go(c);
  },
  'the-coordinate-plane': async c => {
    const dig = async (x, y) => { await c.see('island'); await at(c, 'island', (x + 5.5) / 11, (5.5 - y) / 11); await c.wait(1200); }; await dig(2, 3); await c.shot(); await dig(3, 2); await c.shot(); await c.wait(1500); for (const [x, y] of [[1, 4], [-4, 3], [-2, -3], [0, -4]]) { await dig(x, y); if (x === -4 || !x) await c.shot(); await c.wait(1500); }
    const S = 0, dot = async (x, y) => { const b = await c.box('chart'); const s = b.w - 20; await c.p.mouse.click(b.l + 10 + x / 10 * s, b.t + 10 + (1 - y / 10) * s, { delay: 40 }); await c.wait(500); }; await c.see('chart'); await c.wait(300); await c.shot(); await dot(1, 1); await dot(3, 4); await c.shot(); await dot(4, 3); await dot(6, 5); await c.wait(1300); await c.shot(); await dot(9, 8); await dot(2, 8); await go(c);
  },
  'straight-lines': async c => {
    const o = await c.board(), W = o.w, w = W - 74, h = Math.min(o.h * .56, w * 1.25), X = x => o.l + 46 + x * w / 6, Y = y => o.t + o.h * .2 + h - y * h / 8;
    const run = async (a, m, x) => { await stroke(c, [[X(0), Y(a)], [X(x), Y(a + m * x)]], 8); await c.wait(500); }; await c.shot(); await run(6, -.5, 5); await c.shot(); await c.wait(1900); await run(6, -1, 5); await c.shot(); await c.wait(3000); await run(1, 1, 5); await c.wait(300); await c.shot(); await c.wait(2800); await run(0, 2, 3.5); await c.wait(3100); await run(7, -.5, 5); await c.shot(); await c.wait(3100); await c.shot(); await run(2, .5, 5); await c.shot(); await c.wait(3000); await go(c);
  },
  'curves': async c => {
    const o = await c.board(), u = Math.min(o.h * .052, 42); const pull = async h => { await c.see('knob'); await c.wait(420); const b = await c.box('knob'); await stroke(c, [[b.x, b.y], [b.x, b.y - h * u]], 9); await c.wait(500); }; await pull(4); await c.shot(); await pull(6); await c.shot(); await pull(9); await pull(1); await c.shot(); await pull(4); await pull(9); await c.wait(1700); await c.shot(); await go(c);
    for (let k = 0; k < 4; k++) { await c.tap('day'); await c.wait(200); if (k === 2) await c.shot(); } await c.see('q-16'); await c.wait(300); await c.shot(); await c.tap('q-10'); await c.wait(300); await c.tap('q-16'); await c.wait(300); for (let k = 0; k < 3; k++) { await c.tap('day'); await c.wait(200); } await go(c); await c.wait(300); await c.shot(); await c.tap('bet-1'); await c.wait(2600); await c.shot(); await go(c);
  },
  'the-s-curve-and-friends': async c => {
    const F = [x => (x < 0 ? 0 : 1), x => 1 / (1 + Math.exp(-1.1 * x)), x => Math.max(0, x) / 5]; for (let i = 0; i < 3; i++) { await c.see('draw'); await c.wait(400); const b = await c.box('draw'), W = c.W, w = b.w - 72, h = b.h - 110, P = (x, v) => [b.l + 48 + (x + 5) / 10 * w, b.t + 50 + (1 - v) * h + (Math.random() - .5) * 8]; if (!i) { await stroke(c, [P(-5, 1), P(5, 0)], 12); await c.wait(900); await c.shot(); await c.wait(300); } await stroke(c, Array.from({ length: 41 }, (_, k) => -5 + k / 4).map(x => P(x, F[i](x))), 12); await c.wait(900); await c.shot(); await c.see('feed-ok'); await c.wait(400); await c.shot(); await c.tap('feed-ok'); await go(c); } await go(c);
  },
  'circles-and-waves': async c => {
    const o = await c.board(), R = Math.min(o.w * .28, o.h * .16), cx = o.l + o.w / 2, cy = o.t + o.h * .36; await stroke(c, Array.from({ length: 61 }, (_, k) => k / 60 * 6.45).map(t => [cx + Math.cos(t) * R, cy - Math.sin(t) * R]), 8); await c.wait(400); await c.shot(); await c.tap('spot-right'); await c.wait(500); await c.shot(); await c.tap('spot-top'); await c.wait(500); await c.tap('spot-right'); await go(c);
    for (let k = 0; k < 7; k++) { await c.tap('rope'); await c.wait(150); if (k === 2 || k === 5) await c.shot(); } await c.see('rad-180'); await c.wait(300); await c.shot(); await c.tap('rad-180'); await c.tap('rad-3.14'); await go(c);
    let f = 1; for (const t of [2, 5, 8]) { await c.wait(400); const b = await c.box('squeeze'); await stroke(c, [[b.x + 60, b.y], [b.x + 60 - (t - f) * 30, b.y]], 6); f = t; await c.wait(500); await c.shot(); await c.wait(1700); } await go(c);
  },
  'sigma-add-them-all': async c => {
    const sweep = async (a, z) => { const b = await c.box('rod'), cw = (b.w - 44) / 6, X = k => b.l + 22 + (k - .5) * cw; await stroke(c, [[X(a), b.y], [X(z), b.y]], 8); }; await c.shot(); await sweep(1, 3); await c.wait(1100); await c.shot(); await c.wait(4000); await sweep(1, 5); await c.wait(500); await c.shot(); await sweep(3, 5); await c.wait(5200); await sweep(1, 4); await c.wait(1500); await c.shot(); await c.wait(4200); await sweep(2, 4); await c.wait(2200); await c.shot(); await c.wait(3500); await c.shot(); await sweep(1, 6); await c.see('mean-1'); await c.wait(400); await c.shot(); await c.tap('mean-0'); await c.tap('mean-1'); await go(c);
  },
  'subscripts-and-indexes': async c => {
    await c.tap('house-2'); await c.wait(400); await c.shot(); for (const k of [3, 5, 1, 3]) { await c.tap('house-' + k); await c.wait(500); if (k === 1) await c.shot(); await c.wait(1100); } await go(c);
    const sw = async (dr, dc) => { const b = await c.box('lift'); for (let k = 0; k < Math.abs(dr); k++) { await stroke(c, [[b.x, b.y], [b.x, b.y + Math.sign(dr) * 60]], 12); await c.wait(200); } for (let k = 0; k < Math.abs(dc); k++) { await stroke(c, [[b.x, b.y], [b.x + Math.sign(dc) * 60, b.y]], 12); await c.wait(200); } }; let p = [1, 1]; const to = async (r, k) => { await sw(r - p[0], k - p[1]); p = [r, k]; await c.wait(300); await c.tap('knock'); await c.wait(500); await c.shot(); await c.wait(1100); };
    await c.shot(); await to(3, 2); await to(2, 3); await to(3, 2); await to(4, 1); await to(1, 4); await c.see('cell-24'); await c.tap('cell-42').catch(() => {}); await c.tap('cell-24'); await go(c);
  },
  'sets-and-symbols': async c => {
    const o = await c.board(), r = Math.min(o.w * .29, o.h * .2) / o.w, y = .42; await c.drag('animal', .5 - r * 1.1, y); await c.wait(400); await c.shot(); await c.drag('animal', .5 - r * 1.1, y); await c.wait(400); await c.drag('animal', .5 + r * 1.1, y); await c.wait(400); await c.drag('animal', .5, y); await c.wait(400); await c.drag('animal', .1, .2); await c.wait(500); await c.drag('animal', .5, y); await go(c);
    const pour = async xs => { for (const x of xs) { const b = await c.box('paint'); await c.p.mouse.click(b.l + (.5 + x * r) * b.w, b.y, { delay: 40 }); await c.wait(200); } await c.tap('done'); await c.wait(500); await c.shot(); await c.wait(1500); }; await c.shot(); await pour([0]); await pour([0]); await pour([-1.1, 1.1]).catch(() => {}); if (await c.has('done')) { await c.wait(200); } 
    await c.wait(200); for (let k = 0; k < 6 && !await c.has('iou-1'); k++) { const s = await c.say(); const u = /∪|OR/.test(s), have = 0; const b = await c.box('paint'); if (u) await pour([-1.1, 0, 1.1]); else await pour([0]); }
    await c.see('iou-1'); await c.wait(400); await c.shot(); await c.tap('iou-0'); await c.tap('iou-1'); await go(c);
  },
  'counting-choices': async c => {
    const sw = async (a, b) => { await c.tap('seat-' + a); await c.tap('seat-' + b); await c.wait(300); }; await sw(0, 1); await c.shot(); await sw(1, 2); await sw(0, 1); await sw(1, 2); await c.shot(); await sw(0, 1); await go(c);
    for (let k = 0; k < 5; k++) { await c.tap('friend-' + ((k * 2) % 5)); await c.wait(200); if (k === 2) await c.shot(); } await c.see('five-120'); await c.wait(300); await c.shot(); await c.tap('five-20'); await c.tap('five-120'); await go(c);
    await c.tap('cup-0'); await c.wait(300); await c.shot(); await c.tap('cup-1'); await c.wait(400); for (const [a, b] of [[0, 3], [1, 5], [2, 4]]) { await c.tap('cup-' + a); await c.tap('cup-' + b); await c.wait(400); } await go(c);
    for (const d of [1, -1, 1, -1, 1]) { await c.see('swipe'); await c.wait(500); const b = await c.box('swipe'); await c.p.mouse.move(b.x, b.y); await c.p.mouse.down(); for (let j = 1; j <= 8; j++) { await c.p.mouse.move(b.x + d * 20 * j, b.y); await c.wait(10); } if (!c._k) { c._k = 1; await c.shot(); } await c.p.mouse.up(); await c.wait(700); } await go(c);
  },
  'distance-and-biggest': async c => {
    const o = await c.board(), top = o.t + o.h * .24, ln = (o.h * .62) / 3; await c.shot(); let y = o.t + o.h * .55; const fly = async k => { const t = top + (k + .5) * ln; await stroke(c, [[o.x, y], [o.x, t]], 10); y = t; };
    const ok = [2, 0, 1, 0, 1, 2, 1, 0], key = ['far is −4', '|3|', '> 5', '≤ 2', 'max: how', 'argmax: at', 'robot is unsure', '2 − 7']; let bad = 0; const seen = new Set(); for (let k = 0; k < 200 && !await c.has('go'); k++) { const s = await c.say(), i = key.findIndex(q => s.includes(q)); if (i < 0) { await c.wait(200); continue; } if (i === 1 && !bad) { bad = 1; await fly(1); await c.wait(3200); await c.shot(); } await fly(ok[i]); if (!seen.has(i)) { seen.add(i); if (i % 2 === 0) { await c.wait(900); await c.shot(); } } await c.wait(350); } await go(c);
  },
  'how-good-is-it': async c => {
    for (let i = 0; i < 5; i++) { await c.tap('ball'); await c.wait(1150); if (i === 2) await c.shot(); }
    await c.tap('acc-100 %'); await c.wait(400); await c.shot(); await c.tap('acc-80 %'); await c.wait(500); await go(c);
    for (const i of [0, 1, 2]) { await c.tap('rope-' + i); await c.wait(250); } await c.wait(700); await c.tap('cmp-Me: 5 m'); await c.wait(400); await c.shot(); await c.tap('cmp-Them: 2 m'); await c.wait(500); await go(c);
    for (let i = 0; i < 4; i++) { await c.tap('train'); await c.wait(750); } await go(c);
  },
};
