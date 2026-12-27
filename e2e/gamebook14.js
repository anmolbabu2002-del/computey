// Scripts that play the lessons of World 13 like a person: wrong first, then right.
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
  'pretraining': async c => {
    await wr(c, 'gs-0', 'gs-1', 700); await c.shot(); await c.wait(1100); for (const k of [0, 2, 0]) { await c.tap('gs-' + k); await c.wait(1700); } await wr(c, 'self-Yes, for each word', 'self-No, the text has the answers', 900); await go(c);
    await c.tap('roll'); let first = true, last = '', n = 0; const m = c.p.mouse; for (const t0 = Date.now(); Date.now() - t0 < 60000;) { if (await c.has('cop-It memorises them')) break; const e = await c.p.$('[data-testid="page"]'); if (e) { const l = await e.getAttribute('aria-label').catch(() => null), b = await e.boundingBox().catch(() => null); if (l && b && b.x < c.W * .55 && b.x > c.W * .2) { if (first && !/junk/.test(l)) { first = false; await m.click(b.x + b.width / 2, b.y + 40); await c.shot(); } else if (/junk/.test(l) && !(n === 0 && !(n = 1))) { await m.click(b.x + b.width / 2, b.y + 40); if (last !== l) { last = l; await c.shot(); } } } } await c.wait(90); }
    await wr(c, 'cop-They cost money', 'cop-It memorises them', 900); await go(c);
    await c.tap('send'); await c.wait(3300); await c.shot(); await c.tap('more'); await c.tap('send'); await c.wait(3300); await wr(c, 'con-It doesn’t know Paris', 'con-It only continues text', 900); await go(c);
  },
  'the-data-recipe': async c => {
    await taps(c, ['in-0', 'in-0', 'in-3', 'in-3'], 80); await c.wait(300); await c.shot(); await taps(c, ['in-0', 'in-0', 'in-0', 'in-1', 'in-1', 'in-2', 'in-2'], 80); await c.wait(400); await c.shot(); await c.wait(1200); await wr(c, '200-20', '200-200', 900); await go(c);
    await c.tap('sv-0'); await c.wait(1700); await c.shot(); await c.tap('sv-2'); await c.wait(1700); await c.shot(); await c.tap('sv-1'); await c.wait(1700); await c.shot(); await c.wait(1500); await wr(c, 'str-Files get too big', 'str-Dialects and topics vanish', 900); await go(c);
    const y = (await small(c)) ? .45 : .41; await c.drag('best', .19, y); await c.wait(1500); await c.shot(); await c.drag('best', .81, y); await c.wait(1500); await c.shot(); await go(c);
    await c.tap('crank'); await c.wait(2700); await wr(c, 'tk-0', 'tk-1'); await taps(c, ['tk-3', 'tk-5']); await c.wait(1400); await wr(c, 'fil-The printing', 'fil-The filtering', 900); await go(c);
  },
  'scaling-laws': async c => {
    const sm = await small(c), W = (await c.board()).w, x = (W - 40) / W; await poke(c, x, .48); await c.tap('train'); await c.wait(1700); await c.shot(); await c.wait(1200); await poke(c, x, sm ? .669 : .647); await c.tap('train'); await c.wait(1700); await c.shot(); await c.wait(1500); await wr(c, 'lab-Needing no GPUs', 'lab-Knowing before paying', 900); await go(c);
    await c.tap('rb-0'); await c.wait(300); await c.shot(); await c.tap('rb-2'); await c.tap('rb-1'); await c.wait(1300); await wr(c, '140-27', '140-140', 900); await go(c);
    for (let i = 0; i < 5; i++) { await c.tap('grow'); await c.wait(200); } await c.shot(); await c.wait(900); await c.shot(); await c.tap('flip'); await c.wait(900); await c.shot(); await c.wait(1300); await wr(c, 'sud-The model was asleep', 'sud-Only perfect sums counted', 900); await go(c);
    const H = (await c.board()).h, cw = (W - 30) / 11, y0 = (sm ? .45 : .41) * H, P = []; for (let i = 19; i > 3; i--) { const q = i + 1; P.push([(15 + (q % 11 + .5) * cw) / W, (y0 + Math.floor(q / 11) * 44) / H]); } await line(c, P.slice(0, 8), 5, 12); await c.shot(); await line(c, P.slice(7), 5, 12); await c.wait(300); await c.shot(); await c.wait(1100); await wr(c, '100k-5', '100k-100,000', 900); await go(c);
  },
  'inside-a-modern-llm': async c => {
    const sm = await small(c), W = (await c.board()).w, cw = (W - 28) / 12; for (const f of [3, 1, 5, 8]) { await c.drag('pair', (14 + (f + 2) * cw) / W, sm ? .73 : .67); await c.wait(500); await c.shot(); } await c.wait(1500); await wr(c, 'ang-Where they stand', 'ang-The angle between them', 900); await go(c);
    await c.shot(); await c.tap('sq0'); await c.wait(300); await c.tap('sq1'); await c.wait(300); await wr(c, '5-25', '5-5', 900); await c.shot(); await c.tap('dim'); await c.wait(500); await wr(c, 'lm-0', 'lm-2', 700); await c.shot(); await c.wait(1200); await c.tap('lm-1'); await c.wait(1900); await go(c);
    await wr(c, 'doc-2', 'doc-0'); await c.tap('doc-1'); await c.wait(400); await c.shot(); await c.wait(1100); await taps(c, ['doc-2', 'doc-3']); await c.wait(1400); await taps(c, ['doc-4', 'doc-6']); await c.wait(1400); await wr(c, '25-8%', '25-25%', 900); await wr(c, 'ch-Storing it', 'ch-Computing', 900); await go(c);
  },
  'the-memory-trick': async c => {
    for (let i = 0; i < 7; i++) { await c.tap('nxt'); await c.wait(150); if (i % 3 === 0) await c.shot(); } await c.wait(1200); await wr(c, 'nm-“Kim, of course!”', 'nm-It can’t see it any more', 900); await go(c);
    await taps(c, ['kv-0', 'kv-1'], 350); await taps(c, ['kv-0', 'kv-1', 'kv-2'], 350); await c.shot(); await taps(c, ['kv-0', 'kv-1', 'kv-2', 'kv-3'], 350); await c.shot(); await c.tap('keep'); await c.wait(400); await taps(c, ['kv-4', 'kv-5', 'kv-6', 'kv-7'], 500); await c.shot(); await c.wait(1000); await wr(c, 'one-100', 'one-1', 900); await wr(c, 'mem-Quality', 'mem-Memory', 900); await go(c);
    await wr(c, 'nb-0', 'nb-1'); await taps(c, ['nb-2', 'nb-3', 'nb-5']); await c.shot(); await taps(c, ['nb-6', 'nb-7']); await c.wait(1500); await wr(c, '4-24', '4-4', 900); await go(c);
  },
  'shorter-looks-longer-texts': async c => {
    await wr(c, 'nd-1-4', 'nd-1-2'); await c.tap('nd-2-4'); await c.wait(200); await c.shot(); await c.tap('nd-3-6'); await c.tap('nd-4-8'); await c.wait(500); await c.shot(); await c.wait(1300); await wr(c, '100-10', '100-100', 900); await go(c);
    await c.tap('pack'); await c.wait(400); await c.tap('pack'); await c.wait(400); await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('leave'); await c.wait(400); } await c.wait(700); await c.shot(); await c.wait(1900); for (const k of ['leave', 'pack', 'leave', 'pack', 'leave']) { await c.tap(k); await c.wait(400); } await c.wait(700); await c.shot(); await c.wait(1500); await wr(c, 'sum-A copy of everything', 'sum-A compact summary', 900); await go(c);
  },
  'under-newer-hoods': async c => {
    for (let i = 0; i < 6; i++) { await c.tap('pump'); await c.wait(200); if (i === 2) await c.shot(); } await c.wait(1200); for (let i = 0; i < 9; i++) { await c.tap('user'); await c.wait(80); if (i === 4) await c.shot(); } await c.wait(300); await c.shot(); await c.wait(1100); await wr(c, 'un-When training ends', 'un-When the model looks at it', 700); await c.shot(); await c.wait(400); await go(c);
    await wr(c, 'aw-you', 'aw-to'); await c.tap('aw-you'); await c.wait(400); await c.shot(); await c.wait(1200); await taps(c, ['aw-little', 'aw-star']); await c.wait(1500); await taps(c, ['aw-time', 'aw-there']); await c.wait(1500); await wr(c, 'bo-No more mistakes', 'bo-Faster writing', 900); await go(c);
  },
  'endless-pages': async c => {
    await c.tap('ring'); await c.wait(1700); await c.shot(); await c.wait(1800); await c.tap('hs-4'); await c.wait(1700); await c.shot(); await c.wait(1700); await wr(c, '20-950', '20-20', 900); await go(c);
    const sm = await small(c), W = (await c.board()).w, y = sm ? .62 : .56; await c.drag('rul', .7, y); await c.wait(300); await c.shot(); await c.drag('rul', (22 + (W - 60) / 4) / W, y); await c.wait(400); await c.shot(); await c.wait(1300); await go(c);
    await c.tap('mem'); await c.wait(1900); await c.shot(); await c.wait(5300); await c.shot(); for (const k of [3, 4, 8]) { await c.tap('mm-' + k); await c.wait(400); await c.shot(); await c.wait(1100); } await wr(c, 'wh-In the middle', 'wh-Start or end', 900); await go(c);
  },
};
