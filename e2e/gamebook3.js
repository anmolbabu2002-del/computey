// World 3, played like a person would.
const go = async (c, ms = 14000) => { await c.see('go', ms); await c.wait(450); await c.shot(); await c.tap('go'); await c.wait(300); };
const type = async (c, id, s) => { await c.see(id); await c.p.locator(`[data-testid="${id}"]`).first().fill(s); await c.wait(150); };
const at = async (c, id, fx, fy) => { const b = await c.box(id); await c.p.mouse.click(b.l + b.w * fx, b.t + b.h * fy, { delay: 40 }); };
/** Drops one thing onto another. */
const onto = async (c, id, id2, dx = 0, dy = 0) => { await c.see(id2); const b = await c.box(id2); await c.drag(id, b.x + dx, b.y + dy, true); };
module.exports = {
  'hello-python': async c => {
    await type(c, 'type', 'Sam is a "star"'); await c.shot(); await c.tap('go'); await c.wait(500); await c.shot(); await type(c, 'type', 'meow'); await c.tap('again'); await c.wait(300); await c.tap('go');
    await c.wait(500); await c.tap('run'); await c.wait(500); await c.shot(); for (let k = 0; k < 3; k++) { await c.see('quote'); await c.tap("quote"); if (k === 2) { await c.tap('quote'); await c.tap('run'); await c.wait(400); await c.shot(); await c.tap('quote'); } await c.tap('run'); await c.wait(500); await c.shot(); await c.wait(2100); }
    await c.tap('run'); await c.wait(3000); const o = await c.board(), hh = Math.min(54, o.h * .078), Y = i => o.t + o.h * .6 + i * hh; await c.shot(); const mv = async (n, to) => { const b = await c.box('joke-' + n); await c.path([[b.x, b.y], [b.x, Y(to)]], 8, 6); await c.wait(500); }; await mv(0, 0); await mv(1, 1); await mv(2, 2); await c.shot(); await c.tap('run'); await c.wait(1300); await c.shot(); await go(c);
    await c.wait(300); await c.tap('run'); await c.wait(1500); await c.shot(); await c.wait(2500); await c.tap('ln-2'); await c.tap('run'); await c.wait(1200); await c.shot(); await go(c, 9000);
  },
  'variables': async c => {
    const J = [['7', .27], ['3', .73], ['2', .27], ['2', .73]]; let i = 0; for (const [v, x] of J) { if (i === 3) { await c.drag('val-3', x, .4); await c.wait(500); await c.shot(); } await c.drag('val-' + v, x, .4); await c.wait(500); if (i !== 1) await c.shot(); await c.wait(1900); i++; }
    for (let k = 0; k < 3; k++) { await c.tap('jar'); await c.wait(250); if (!k) await c.shot(); await c.tap('plus1'); await c.wait(250); if (!k) await c.shot(); await c.drag('held', .5, .38); await c.wait(700); }
    await c.tap('gap-1'); await c.wait(400); await c.shot(); await c.wait(1900); await c.tap('word-0'); await c.tap('word-1'); await c.shot(); await c.tap('word-2'); await c.tap('gap-1'); await c.tap('gap-2'); await c.wait(400); await c.shot(); await c.wait(1900);
    for (const [k, v] of ['yes', 'no', 'no', 'yes', 'no'].entries()) { if (k === 1) { await c.tap('legal-yes'); await c.wait(300); await c.shot(); } await c.tap('legal-' + v); await c.wait(1500); } await go(c);
  },
  'types-of-data': async c => {
    const o = await c.board(), bw = Math.min(o.w - 28, 380), z = bw * .34, T = { int: [-1, -1], float: [1, -1], str: [-1, 1], bool: [1, 1] }, put = async t => { await c.drag('block', o.l + o.w / 2 + T[t][0] * bw * .23, o.t + o.h * .4 + T[t][1] * (z * .5 + 8), true); await c.wait(400); };
    await put('int'); await c.shot(); await c.wait(1500); for (const t of ['float', 'str', 'bool']) { await put(t); await c.wait(1500); } await put('int'); await c.shot(); await put('str'); await c.wait(1500); await put('float'); await c.wait(1700);
    await c.shot(); await c.tap('bet-1'); await c.wait(900); await c.shot(); await c.wait(2300); await c.tap('bet-0'); await c.wait(3200); await c.tap('bet-2'); await c.wait(900); await c.shot(); await c.wait(2400);
    await c.tap('stamp-int'); await c.wait(700); await c.shot(); await c.wait(1700); await c.tap('stamp-int'); await c.wait(600); await c.shot(); await c.wait(1800); await c.tap('stamp-float'); await c.wait(2700); await c.tap('stamp-str'); await c.wait(2700);
    for (const [n, a] of [[2, 1], [2, 2], [4, 0]]) { for (let k = 0; k < n; k++) { await c.tap('tray'); await c.wait(250); } if (n !== 4) await c.shot(); await c.tap('left-' + a); await c.wait(400); if (n === 4) await c.shot(); await c.wait(1900); } await go(c);
  },
  'making-decisions': async c => {
    const run = async (k, shots) => { await c.tap('op-' + k); await c.tap('send'); await c.wait(700); if (shots) await c.shot(); await c.wait(1300); }; await c.tap('op-0'); await c.tap('send'); await c.wait(6400); await c.shot(); await c.wait(1300);
    const N = [4, 3, 4, 3, 3], A = [1, 1, 1, 1, 1]; for (let i = 0; i < 5; i++) { if (i === 1) { await c.tap('op-0'); await c.tap('send'); await c.wait(500); await c.shot(); await c.wait(1500); } await run(A[i], true); await c.wait(N[i] * 1330 - 1100); await c.shot(); await c.wait(2100); }
    await c.see('ind-0'); await c.wait(300); await c.tap('run'); await c.wait(900); await c.shot(); await c.tap('ind-0'); await c.tap('ind-1'); await c.shot(); await c.tap('run'); await go(c);
  },
  'loops': async c => {
    const b = await c.box('crank'), R = b.h / 3; const turn = async (from, to) => { const pts = []; for (let t = from; t <= to; t += .3) pts.push([b.x + Math.cos(t) * R, b.y + Math.sin(t) * R]); await c.path(pts, 2, 8); }; await turn(0, 7); await c.shot(); await turn(0, 14); await go(c);
    await c.shot(); await c.tap('rng-0'); await c.wait(1300); await c.shot(); await c.wait(2000); await c.tap('rng-1'); await c.wait(2100); await c.shot(); await c.wait(1900); await c.tap('rng-1'); await c.wait(4300); await c.tap('rng-0'); await c.wait(1900); await c.shot(); await c.wait(1900);
    await c.tap('run'); await c.wait(1500); await c.shot(); await c.tap('brake'); await c.wait(500); await c.shot(); await c.tap('fix-1'); await c.wait(500); await c.tap('fix-0'); await c.wait(1200); await c.shot(); await go(c, 9000);
  },
  'lists': async c => {
    await c.shot(); await c.tap('item-1'); await c.wait(500); await c.shot(); await c.wait(500); for (const k of [2, 0, 5, 4]) { await c.tap('item-' + k); await c.wait(500); if (k === 5) await c.shot(); await c.wait(1500); }
    const cut = async k => { const b = await c.box('belt'), x = b.l + 12 + k * (b.w - 24) / 6; await c.path([[x, b.t + 10], [x + 3, b.t + b.h - 15]], 8, 10); await c.wait(350); }; await c.shot(); await cut(2); await c.shot(); await cut(1); await cut(3); await c.shot(); await c.wait(2300); await cut(2); await c.wait(2400); await cut(4); await c.shot(); await c.wait(2400);
    await c.shot(); await c.tap('do-a'); await c.wait(1300); await c.tap('do-q'); await c.wait(500); await c.shot(); await c.wait(1000); await c.tap('do-p'); await c.wait(1300); await c.tap('do-l'); await go(c);
  },
  'dictionaries': async c => {
    for (let k = 0; k < 6; k++) { await c.tap('dr-' + k); await c.wait(200); if (k === 3) await c.shot(); } await c.wait(300); await c.shot(); await c.wait(2700); await c.tap('dr-1'); await c.wait(400); await c.shot(); await c.wait(700); await c.tap('dr-5'); await c.wait(400); await c.shot(); await c.wait(1900); await c.tap('dr-8'); await c.wait(2300);
    await c.tap('ghost'); await c.wait(900); await c.shot(); await c.drag('pizza', .5, .45); await go(c); await c.shot(); const o = await c.board(); let first = true; for (const k of [0, 1, 2, 0, 3, 0, 1, 4]) { if (first) { const b = await c.box('cnt-0'); await c.drag('word', b.x, b.y, true); first = false; } else await c.tap('cnt-' + k); await c.wait(400); if (k === 3) await c.shot(); await c.wait(900); } await go(c);
    for (let k = 0; k < 6; k++) { await c.tap('ball-' + k); await c.wait(350); if (k === 2) await c.shot(); await c.wait(600); } await c.wait(800); await c.shot(); await c.tap('len-5'); await c.wait(400); await c.tap('len-3'); await go(c); void o;
  },
  'functions': async c => {
    for (const f of ['ham', 'cheese']) { for (const x of ['white', 'butter', f, 'white']) { await c.tap('add-' + x); await c.wait(180); } await c.shot(); await c.wait(1300); }
    await c.shot(); await c.tap('piece-0'); await c.wait(500); const b = await c.box('piece-1'), o = await c.board(); await c.drag('piece-1', b.x, o.t + o.h * .47, true); await go(c); await c.tap('call-1'); await c.wait(500); await c.shot(); await c.wait(900); for (const k of [0, 1, 1, 0]) { await c.tap('call-' + k); await c.wait(900); await c.shot(); await c.wait(1700); }
    await c.tap('run'); await c.wait(900); await c.shot(); const r = await c.box('ret'); await c.drag('ret', r.x, o.t + o.h * .6, true); await c.wait(300); await c.shot(); await c.tap('run'); await go(c);
  },
  'list-comprehensions': async c => {
    let b = await c.box('press'); await c.path([[b.x, b.y], [b.x, b.y + 90]], 8, 6); await c.shot(); b = await c.box('press'); await c.path([[b.x, b.y], [b.x, b.y + 330]], 8, 6); await go(c);
    await c.tap('run'); await c.wait(1500); await c.shot(); await c.wait(2300); await c.tap('press-2'); await c.tap('run'); await c.wait(3200); await c.shot(); await c.wait(1900); await c.tap('sieve-1'); await c.tap('run'); await c.wait(3000); await c.shot(); await c.wait(1900); await c.tap('press-1'); await c.tap('sieve-2'); await c.tap('run'); await c.wait(3000); await c.shot(); await c.wait(2100);
    b = await c.box('zip'); await c.path([[b.x, b.y], [b.x, b.y + 130]], 8, 6); await c.shot(); b = await c.box('zip'); await c.path([[b.x, b.y], [b.x, b.y + 380]], 8, 6); await c.wait(300); await c.shot(); await c.wait(2700); for (let k = 0; k < 4; k++) await c.tap('bib-' + k); await c.wait(700); await c.shot(); await c.tap('who-0'); await c.tap('who-1'); await go(c);
  },
  'classes-and-objects': async c => {
    await at(c, 'dough', .22, .3); await c.wait(300); await at(c, 'dough', .25, .35); await c.wait(300); await c.shot(); await at(c, 'dough', .75, .3); await c.wait(300); await at(c, 'dough', .5, .75); await c.wait(1300); await c.shot(); await c.tap('cls-0'); await c.tap('cls-1'); await go(c);
    const o = await c.board(), X = n => o.l + 10 + (n + .5) * (o.w - 20) / 3, put = async n => { await c.drag('tool', X(n), o.t + o.h * .43, true); await c.wait(500); await c.shot(); }; await put(0); await put(1); await c.wait(2000); await put(2); await c.wait(2000); await put(0); await c.wait(2100);
    await c.tap('ask'); await c.wait(500); await c.shot(); for (let k = 0; k < 3; k++) { await c.drag('ex-' + k, .5, .43); await c.wait(300); if (k === 1) await c.shot(); } await c.tap('ask'); await c.wait(400); await c.shot(); await c.tap('say-60'); await c.tap('say-80'); await go(c);
  },
  'errors-are-friends': async c => {
    await c.tap('rep-0'); await c.wait(500); await c.shot(); await c.tap('rep-3'); await c.wait(500); await c.shot(); await c.tap('ln-1'); await c.wait(900); await c.tap('ln-3'); await c.wait(500); await c.shot(); await c.wait(2100); await c.tap('rep-3'); await c.wait(300); await c.tap('ln-3'); await c.wait(400); await c.shot(); await c.wait(600); await c.tap('ln-2'); await c.wait(2500); await c.tap('rep-3'); await c.wait(300); await c.shot(); await c.tap('ln-1'); await c.wait(2600);
    await c.tap('run'); await c.wait(900); await c.shot(); await c.tap('f'); await c.tap('run'); await c.wait(900); await c.shot(); await c.wait(2100); await c.tap('fmt-0'); await c.wait(700); await c.shot(); await c.wait(300); await c.tap('fmt-2'); await c.wait(800); await c.shot(); await c.wait(2000);
    await c.tap('show'); await c.wait(1700); await c.shot(); await c.wait(1200); await c.shot(); await c.drag('net', .5, .56); await c.wait(300); await c.tap('show'); await c.wait(1900); await c.shot(); await go(c, 9000);
  },
  'arrays': async c => {
    await c.tap('list'); await c.wait(500); await c.shot(); await c.tap('arr'); await c.wait(600); await c.shot(); await c.wait(1900); await c.shot(); await c.tap('plus-0'); await c.tap('plus-1'); await go(c);
    const draw = async (r, k) => { const b = await c.box('draw'), z = b.w / 5; await c.path([[b.l + z / 2, b.t + z / 2], [b.l + z * (k - .5), b.t + z * (r - .5)]], 8, 6); await c.wait(300); }; await draw(3, 2); await c.shot(); await c.wait(900); await draw(2, 3); await c.shot(); await c.wait(2100); await draw(4, 2); await c.wait(2300); await draw(1, 5); await c.wait(2300);
    let R = 1, C = 6; const pull = async (r, k) => { const b = await c.box('corner'), cup = await c.box('cup-0'); await c.path([[b.x, b.y], [b.x + (k - C) * cup.w, b.y + (r - R) * cup.w]], 6, 6); R = r; C = k; await c.wait(350); }; await c.shot(); await pull(2, 4); await c.shot(); await pull(3, 4); await c.shot(); await c.wait(2100); await pull(2, 6); await c.shot(); await c.wait(2100); await pull(6, 2); await c.shot(); await c.wait(2400);
    await c.tap('cup-5'); await c.tap('cup-6'); await c.wait(500); await c.shot(); await c.tap('sh-12x1'); await c.tap('sh-5x3'); await go(c);
  },
  'vectorisation': async c => {
    for (let k = 0; k < 12; k++) { await c.p.locator(`[data-testid="n-${k}"]`).first().click({ force: true }); await c.wait(90); if (k === 7) await c.shot(); } await c.wait(1300); await c.shot(); await c.tap('turbo'); await c.wait(600); await go(c);
    await c.tap('car-0'); await c.tap('car-1'); await c.tap('check'); await c.wait(500); await c.shot(); await c.tap('car-0'); await c.tap('car-3'); await c.tap('car-5'); await c.tap('check'); await c.wait(500); await c.shot(); await c.tap('cut'); await c.wait(700); await c.shot(); await c.wait(1900); await c.tap('sum-303'); await c.tap('sum-3'); await go(c);
    const sw = async ax => { const b = await c.box('rack'); await c.path(ax ? [[b.x - 90, b.y], [b.x + 60, b.y + 4]] : [[b.x, b.y - 90], [b.x + 4, b.y + 60]], 8, 6); await c.wait(700); }; await sw(1); await c.shot(); await sw(0); await c.shot(); await c.wait(2200); await sw(1); await c.shot(); await c.wait(2200); await c.shot(); await sw(1); await c.wait(2200); await sw(0); await c.shot(); await c.wait(2200); await go(c);
  },
  'broadcasting': async c => {
    await c.drag('strip', .5, .4); await c.wait(500); await c.shot(); await c.wait(1300); await c.shot(); await c.wait(1300); await c.tap('row-a'); await c.wait(300); await c.shot(); await c.tap('row-ok'); await c.wait(2000); await c.shot(); await c.drag('strip', .4, .42); await c.wait(1000); await c.shot(); await c.wait(1300); await go(c);
    await c.shot(); let i = 0; for (const s of ['signal', 'static', 'signal', 'signal', 'static']) { await c.drag('shape', .5, .44); await c.see(s); await c.wait(300); if (i === 1) { await c.tap('signal'); await c.wait(400); await c.shot(); } if (i === 3) await c.shot(); await c.tap(s); await c.wait(700); if (i < 2) await c.shot(); await c.wait(1900); i++; } await c.tap('cure-1'); await c.wait(500); await c.shot(); await c.tap('cure-0'); await go(c);
  },
  'randomness-and-seeds': async c => {
    for (let k = 0; k < 3; k++) { await c.tap('pot-' + k); await c.wait(300); } await go(c); await c.drag('pk-7', .28, .45); await c.wait(400); await c.drag('pk-42', .72, .45); await c.wait(900); await c.shot(); await c.wait(1300); await c.drag('pk-42', .28, .45); await c.wait(300); await c.drag('pk-42', .72, .45); await c.wait(900); await go(c);
    await c.tap('try-3'); await c.wait(900); await c.shot(); await c.tap('try-21'); await c.wait(1000); await go(c); const sh = async n => { const b = await c.box('box'), p = []; for (let k = 0; k < n; k++) p.push([b.x + (k % 2 ? 60 : -60), b.y]); await c.path(p, 16, 6); }; await c.shot(); await sh(9); await c.wait(700); await c.shot(); await c.wait(1500); for (let k = 0; k < 4; k++) await c.tap('pic-' + k); await c.wait(600); await c.shot(); await sh(9); await c.wait(600); await c.shot(); await c.wait(2300); await c.tap('shf-0'); await c.wait(400); await c.shot(); await c.tap('shf-1'); await go(c);
  },
  'pandas-tables': async c => {
    await c.tap('col-hat'); await c.wait(500); await c.shot(); await c.wait(1700); await c.tap('row-1'); await c.wait(300); await c.tap('row-2'); await c.wait(500); await c.shot(); await c.wait(1900); await c.tap('shape-0'); await c.wait(300); await c.tap('shape-1'); await c.wait(2100);
    const f = async (k, o, v) => { await c.tap('col-' + k); await c.tap('op-' + o); await c.tap('val-' + v); await c.tap('run'); await c.wait(900); await c.shot(); }; await c.shot(); await f('height', 0, 1); await f('height', 2, 1); await c.wait(1900); await f('hat', 1, 1); await c.wait(1900); await f('city', 1, 0); await c.wait(1900); await go(c);
  },
  'group-and-join': async c => {
    const X = { red: .18, blue: .5, green: .82 }; let i = 0; for (const k of ['red', 'blue', 'red', 'green', 'blue', 'red', 'green']) { if (i === 1) { await c.drag('sock', .82, .6); await c.wait(300); } await c.drag('sock', X[k], .6); await c.wait(250); if (i === 3) await c.shot(); i++; } await c.wait(1100); await c.shot(); await c.wait(2200); await c.tap('agg-count'); await c.wait(400); await c.shot(); await c.tap('agg-mean'); await go(c);
    await c.shot(); await c.drag('own-2', .18, .4); await c.wait(500); await c.drag('own-2', .5, .4); await c.wait(300); await c.drag('own-1', .18, .4); await c.wait(1000); await c.shot(); await c.tap('how-inner'); await c.wait(500); await c.shot(); await c.tap('how-left'); await go(c);
    await c.tap('sql-1'); await c.wait(400); await c.shot(); for (const k of [0, 1, 2]) await c.tap('sql-' + k); await c.wait(900); await c.shot(); await c.wait(2100); for (const k of [0, 1, 2]) await c.tap('sql-' + k); await c.wait(900); await c.shot(); await c.wait(2100); await go(c);
  },
  'plots-that-talk': async c => {
    const o = await c.board(), bw = Math.min(88, (o.w - 24) / 4), X = v => o.l + o.w / 2 - bw * 2 + (Math.floor((v - 150) / 10) + .5) * bw; await c.drag('ball', X(172), o.t + o.h * .5, true); await c.wait(400); for (const v of [152, 171, 164, 168, 183]) { await c.drag('ball', X(v), o.t + o.h * .5, true); await c.wait(350); if (v === 164) await c.shot(); } await c.wait(4200); await c.shot(); await c.tap('bin-2'); await c.wait(300); await c.tap('bin-1'); await c.wait(500); await go(c);
    await c.shot(); await c.drag('pic-hist', .8, .25); await c.wait(400); await c.shot(); await c.drag('pic-scatter', .8, .25); await c.wait(400); await c.drag('pic-line', .8, .42); await c.wait(400); await c.shot(); await c.drag('pic-hist', .8, .58); await c.wait(1500); await go(c);
    await c.shot(); const b = await c.box('axis'); await c.path([[b.l + 60, b.t + 60], [b.l + 62, b.t + 160]], 8, 6); await c.shot(); await c.path([[b.l + 60, b.t + 120], [b.l + 62, b.t + 420]], 8, 6); await go(c); await c.tap('his-2'); await c.wait(400); await c.shot(); await c.tap('his-1'); await go(c);
  },
  'files-json-and-the-web': async c => {
    for (let k = 0; k < 4; k++) { await c.tap('book'); await c.wait(250); } await c.shot(); await c.tap('cl-hope'); await c.tap('cl-with'); await go(c); await c.tap('ch-3'); await c.wait(250); await c.shot(); await c.tap('ch-6'); await c.wait(900); await c.shot(); await c.wait(1900); await c.tap('ch-10'); await c.wait(400); await c.shot(); await c.tap('ch-2'); await c.tap('ch-5'); await c.wait(900); await c.shot(); await c.wait(1900);
    await c.tap('box-1'); await c.wait(300); await c.tap('box-0'); await c.wait(400); await c.shot(); await c.tap('box-1'); await c.wait(400); await c.shot(); await c.tap('box-1'); await go(c); for (let k = 0; k < 3; k++) { await c.tap('url-' + k); await c.wait(700); } await c.shot(); await c.wait(1300); await c.tap('mean-2'); await c.wait(300); await c.shot(); await c.tap('mean-1'); await c.wait(1800); await c.tap('mean-0'); await c.wait(1800);
    const f = await c.box('flies'), P = i => [f.l + (i % 3 + .5) * f.w / 3, f.t + (Math.floor(i / 3) + .5) * f.h / 2]; await c.path([P(0), P(1)], 8, 6); await c.wait(300); await c.shot(); await c.path([P(2), P(2)], 8, 6); await c.path([P(4), P(4)], 8, 6); await c.wait(500); await c.shot(); await c.wait(2100); await c.tap('net-2'); await c.wait(700); await c.shot(); await c.tap('net-1'); await go(c);
  },
  'how-fast-is-it': async c => {
    await c.tap('race'); await c.wait(1000); await c.shot(); await c.wait(1300); await c.tap('grow'); await c.wait(400); await c.tap('race'); await c.wait(2300); await c.shot(); await c.tap('more-0'); await c.tap('more-2'); await c.wait(2100); await c.shot(); await c.tap('bigo-1'); await c.tap('bigo-0'); await go(c);
    const h = s => [...s].reduce((a, k) => a + k.charCodeAt(0) - 64, 0) % 6; await c.tap('hash'); await c.wait(300); await c.shot(); await c.tap('hook-' + (h('ANA') + 1) % 6); await c.wait(300); await c.tap('hook-' + h('ANA')); await c.wait(300); await c.tap('hash'); await c.tap('hook-' + h('BO')); await c.tap('hash'); await c.tap('hook-' + h('CY')); await c.wait(1900); await c.shot(); await c.tap('hash'); await c.tap('hook-' + h('BO')); await c.wait(300); await go(c);
    await c.shot(); await c.tap('gb-0'); await c.tap('gb-2'); await c.wait(300); await c.tap('shut'); await c.wait(500); await c.shot(); await c.tap('dt-1'); await c.wait(300); await c.shot(); await c.tap('shut'); await go(c);
  },
  'think-like-an-algorithm': async c => {
    const b = await c.box('line'), X = n => b.l + 20 + (n - .5) / 63 * (b.w - 40), Y = b.t + 90; let lo = 1, hi = 63, k = 0; while (k < 9) { const m = (lo + hi) >> 1; await c.path([[X(m) - 20, Y], [X(m), Y]], 8, 6); k++; if (k === 2) await c.shot(); if (lo === hi) break; await c.wait(250); if (await c.p.evaluate(() => document.body.innerText.includes('Higher!'))) lo = m + 1; else hi = m - 1; } await c.wait(400); await go(c);
    for (let i = 0; i < 3; i++) { await c.tap('doll'); await c.wait(250); if (i === 1) await c.shot(); } await c.shot(); for (let i = 0; i < 4; i++) { await c.tap('doll'); await c.wait(250); if (i === 2) await c.shot(); } await c.wait(1100); await c.shot(); await c.tap('base-1'); await c.tap('base-0'); await go(c);
    await c.tap('note-0'); await c.tap('note-1'); await c.wait(600); await c.shot(); await c.tap('note-0'); await c.tap('note-2'); await c.wait(300); for (let i = 1; i < 5; i++) { await c.tap('note-' + i); await c.tap('note-' + (i + 1)); await c.wait(500); if (i === 2) await c.shot(); } await c.wait(700); await go(c);
    for (let i = 0; i < 3; i++) { await c.tap('lever'); await c.wait(600); if (i === 1) await c.shot(); } await c.wait(900); await c.shot(); await c.tap('made-0'); await c.tap('made-1'); await go(c);
  },
  'stacks-queues-and-trees': async c => {
    await c.tap('cake-1'); await c.wait(300); await c.shot(); await c.tap('cake-3'); await c.wait(300); await c.tap('cake-2'); await c.wait(300); await c.tap('cake-1'); await c.wait(500); await go(c); await c.tap('guest-1'); await c.wait(300); await c.tap('guest-0'); await c.wait(500); await c.shot(); await c.tap('guest-0'); await c.wait(300); await c.tap('guest-0'); await c.wait(700); await go(c);
    await c.tap('room-3'); await c.wait(300); await c.shot(); await c.tap('room-0'); await c.wait(1700); await c.tap('room-4'); await c.wait(1700); for (const i of [0, 1, 3, 2, 3, 4, 5, 6]) { await c.tap('room-' + i); await c.wait(150); } await c.wait(600); await c.shot(); await c.wait(2000); for (const i of [0, 1, 3, 4, 2, 5, 6]) { await c.tap('room-' + i); await c.wait(150); if (i === 4) await c.shot(); } await c.wait(700); await c.shot(); await go(c);
    await c.tap('right'); await c.wait(300); await c.shot(); for (const s of ['left', 'right', 'right', 'left', 'left', 'right']) { await c.tap(s); await c.wait(250); if (s === 'right') await c.shot(); } await c.wait(500); await go(c);
  },
  'the-notebook': async c => {
    await c.tap('card-1'); await c.wait(300); await c.shot(); for (let i = 0; i < 3; i++) await c.tap('card-' + i); await c.wait(500); await c.shot(); await c.wait(1500); await c.tap('card-2'); await c.wait(300); await c.tap('card-1'); await c.wait(400); await c.shot(); await c.tap('card-2'); await c.wait(500); await c.shot(); await c.tap('card-1'); await c.wait(1300); await c.shot(); await c.tap('empty'); await go(c);
  },
  'the-terminal': async c => {
    await c.drag('tool-count', .36, .47); await c.drag('tool-cat', .65, .47); await c.wait(1300); await c.shot(); await c.wait(3200); await c.shot(); await c.drag('tool-cat', .36, .47); await c.wait(300); await c.shot(); await c.drag('tool-count', .65, .47); await c.wait(2600); await c.shot(); await c.wait(1800); await c.drag('tool-count', .65, .47); await c.drag('tool-uniq', .36, .47); await c.wait(2500); await go(c);
  },
  'programs-with-settings': async c => {
    await c.tap('opt-big'); await c.tap('start'); await c.wait(1000); await c.shot(); await c.wait(1400); await c.tap('opt-big'); await c.tap('start'); await c.wait(1000); await c.shot(); await c.wait(1600); await c.tap('opt-big'); await c.wait(200); await c.shot(); await c.tap('start'); await c.wait(1000); await c.shot(); await c.wait(1700); await c.tap('opt-sweet'); await c.tap('opt-big'); await c.wait(200); await c.shot(); await c.tap('start'); await go(c);
  },
  'git-save-points': async c => {
    await c.tap('git-commit'); await c.wait(300); await c.shot(); for (let i = 0; i < 3; i++) { if (i) await c.tap('git-paint'); await c.tap('git-add'); await c.wait(150); if (i === 1) await c.shot(); await c.tap('git-commit'); await c.wait(300); } await c.wait(1700); await c.shot(); await c.tap('com-0'); await c.wait(300); await c.tap('com-2'); await c.wait(400); await go(c);
  },
  'branches-and-teams': async c => {
    await c.tap('split'); await c.wait(500); await c.shot(); await c.tap('end-🚀'); await c.wait(1100); await c.shot(); await c.tap('join'); await c.wait(1000); await c.shot(); await c.wait(1900); await c.shot(); await c.tap('hat-1'); await go(c);
  },
  'a-box-for-every-project': async c => {
    await c.shot(); await c.tap('both'); await c.wait(1300); await c.shot(); await c.wait(1500); await c.shot(); await c.drag('fish-old', .27, .4); await c.wait(400); await c.drag('fish-new', .73, .4); await c.wait(700); await go(c);
  },
  'clean-code-tests-debugging': async c => {
    const b = await c.box('mud'), p = []; for (let y = 0; y < 6; y++) { p.push([b.l + (y % 2 ? b.w - 6 : 6), b.t + (y + .5) * b.h / 6]); p.push([b.l + (y % 2 ? 6 : b.w - 6), b.t + (y + .5) * b.h / 6]); } await c.path(p.slice(0, 4), 16, 4); await c.shot(); await c.path(p.slice(4), 16, 4); await c.wait(500); await c.shot(); await c.tap('same-false'); await c.tap('same-true'); await go(c);
    await c.tap('night'); await c.wait(2300); await c.shot(); await c.tap('trap-0'); await c.wait(300); await c.shot(); await c.tap('trap-1'); await c.wait(500); await c.shot(); await c.wait(2300); await c.tap('when-end'); await c.wait(300); await c.shot(); await c.tap('when-auto'); await go(c);
    for (let i = 0; i < 5; i++) { await c.tap('step'); await c.wait(120); if (i === 2) await c.shot(); } await c.wait(300); await c.shot(); await c.tap('ln-1'); await c.wait(300); await c.tap('ln-3'); await c.wait(400); await c.shot(); await c.tap('fix'); await go(c);
  },
};
