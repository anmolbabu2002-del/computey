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
  'instruction-tuning': async c => {
    const sm = await small(c), y = i => (sm ? .35 : .34) + i * (sm ? .125 : .105); await c.drag('card-3', .74, y(0)); await c.wait(500); await c.shot(); for (const k of [0, 1, 2]) { await c.drag('card-' + k, .74, y(k)); await c.wait(500); } await c.shot(); await c.wait(1300); await c.wait(900); await go(c);
    await swipe(c, -1, 500); await c.shot(); await swipe(c, 1); await swipe(c, -1); await swipe(c, 1); await swipe(c, -1); await c.wait(1300); await c.shot(); await go(c);
    await c.tap('note-0'); await c.wait(1300); await c.shot(); await c.wait(1700); await c.drag('note-2', .76, .55); await c.wait(1300); await c.shot(); await c.wait(1500); await c.tap('note-0'); await c.wait(2800); await go(c);
    await c.tap('tk-1'); await c.wait(400); await c.shot(); await taps(c, ['tk-6', 'tk-7', 'tk-8', 'tk-9'], 300); await c.wait(600); await go(c);
  },
  'learning-from-feedback': async c => {
    await wr(c, 'pick-0', 'pick-1', 500); await c.shot(); await c.wait(1300); await c.tap('pick-0'); await c.wait(1800); await c.tap('pick-1'); await c.wait(1800); await go(c);
    await wr(c, 'rank-1', 'rank-2', 500); await c.shot(); await c.tap('rank-0'); await c.wait(300); await c.tap('rank-1'); await c.wait(700); await go(c);
    await wr(c, 'more', 'less', 900); await taps(c, ['less', 'more', 'less', 'more', 'less'], 800); await go(c);
  },
  'when-the-critic-gets-fooled': async c => {
    await taps(c, ['pie-0', 'pie-0', 'pie-0'], 150); await c.shot(); await taps(c, ['pie-0', 'pie-0', 'pie-0'], 150); await c.wait(400); await c.shot(); await c.wait(2000); await taps(c, ['pie-2', 'pie-2', 'pie-1', 'pie-3', 'pie-2'], 200); await c.wait(1100); await wr(c, 'fix-Train longer with it', 'fix-Let people check the critic', 900); await go(c);
    await swipe(c, 1, 500); await c.shot(); for (const d of [-1, 1, -1, 1, -1]) await swipe(c, d); await go(c);
  },
  'dpo-and-constitutions': async c => {
    await wr(c, 'pipe-3', 'pipe-1', 500); await c.tap('pipe-2'); await c.wait(500); await c.shot(); await c.drag('pairs', .5, (await small(c)) ? .764 : .79); await c.wait(500); await go(c);
    await c.drag('law-1', .5, .48); await c.wait(500); await c.shot(); await c.drag('law-0', .5, .48); await c.wait(500); await c.shot(); await c.wait(1900); await c.tap('law-1'); await c.wait(2300); await c.tap('law-2'); await c.wait(2300); await wr(c, 'ai-Nobody', 'ai-An AI', 1000); await go(c);
    await wr(c, 'stop', 'open', 500); await c.shot(); await c.wait(900); for (const k of ['stop', 'gate', 'open', 'stop']) { await c.tap(k); await c.wait(1300); } await go(c);
  },
  'reward-every-step': async c => {
    await wr(c, 'step-3', 'step-1', 500); await c.tap('step-2'); await c.wait(900); await go(c);
    for (let i = 0; i < 8; i++) { await c.tap('cast'); await c.wait(150); if (i === 3) await c.shot(); } await c.wait(500); await wr(c, 'fish-3', 'fish-6', 600); await c.shot(); await c.wait(1000); await wr(c, 'pr-Nothing', 'pr-8 times the work', 500); await c.wait(700);
    await wr(c, 'pg-0-0', 'pg-0-1', 400); await c.tap('pg-1-0'); await c.wait(300); await c.tap('pg-2-2'); await c.wait(500); await c.shot(); await c.tap('book'); await c.wait(1800); await go(c);
    await wr(c, 'down', 'up', 400); await c.shot(); await c.wait(900); await c.tap('down'); await c.wait(1200); await c.tap('up'); await c.wait(1300); await wr(c, 'pa-Yes, three pairs', 'pa-No, only single ones', 900); await go(c);
  },
  'fine-tune-on-a-budget': async c => {
    await taps(c, ['row-0', 'row-1', 'col-1'], 150); await c.shot(); await taps(c, ['row-1', 'row-2', 'row-3', 'col-2', 'col-4'], 150); await c.wait(700); await wr(c, 'nr-25', 'nr-10', 1000); await go(c);
    await c.drag('cart-0', .68, .5); await c.wait(400); await c.shot(); for (const k of [1, 2, 0]) { await c.drag('cart-' + k, .68, .5); await c.wait(500); if (k === 1) await c.shot(); await c.wait(1700); } await go(c);
    await c.drag('giant', .72, .6); await c.wait(500); await c.shot(); await c.tap('giant'); await c.wait(300); await c.tap('giant'); await c.wait(300); await c.shot(); await c.drag('giant', .72, .75); await c.wait(500); await c.shot(); await c.drag('bag', .72, .78); await c.wait(700); await go(c);
  },
  'steer-without-training': async c => {
    const mp = async pts => { const b = await c.box('wordmap'); await c.path(pts.map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), 8, 5); }; await c.wait(300); await mp([[.5, .32], [.25, .3], [.3, .8]]); await c.wait(200); await c.shot(); await mp([[.3, .8], [.7, .7], [.53, .6]]); await c.wait(600); await go(c);
    await c.tap('send'); await c.wait(900); await c.shot(); await c.wait(1700); await taps(c, ['floor-1', 'floor-2', 'floor-3', 'floor-4'], 200); await c.wait(1200); await c.shot(); await c.wait(1600); await go(c);
    const pl = async pts => { const b = await c.box('plane'); await c.path(pts.map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), 8, 5); }; await pl([[.8, .22], [.2, .75]]); await c.wait(400); await c.shot(); await pl([[.2, .75], [.8, .22]]); await c.wait(500); await c.shot(); await c.tap('push-2'); await c.wait(300); await c.tap('keep'); await c.wait(500); await c.shot(); await c.tap('push-1'); await c.wait(300); await c.shot(); await c.tap('keep'); await c.wait(700); await go(c);
  },
  'smaller-and-faster': async c => {
    await wr(c, 'shelf-0', 'shelf-1', 400); await taps(c, ['shelf-3', 'shelf-0', 'shelf-2'], 250); await c.shot(); await c.tap('shelf-1'); await c.wait(1100); await wr(c, 'bi-4', 'bi-2', 1000); await go(c);
    await wr(c, 'pic-1', 'pic-0', 500); await c.shot(); await c.wait(1100); await c.tap('pic-2'); await c.wait(1600); await c.tap('pic-1'); await c.wait(1600); await go(c);
    const cut = async x => { const b = await c.box('threads'); await c.path([[b.l + (x - .035) * b.w, b.t + .5 * b.h], [b.l + (x + .035) * b.w, b.t + .52 * b.h]], 3, 8); await c.wait(250); }, X = i => .07 + i * .1075; await cut(X(0)); await c.shot(); await c.wait(1100); await cut(X(1)); await cut(X(3)); await c.shot(); { const b = await c.box('threads'); await c.path([[b.l + (X(3) + .04) * b.w, b.t + .4 * b.h], [b.l + (X(4) + .04) * b.w, b.t + .45 * b.h]], 3, 8); } await c.wait(250); await cut(X(6)); await cut(X(8)); await c.wait(900); await go(c);
  },
  'fit-it-on-your-laptop': async c => {
    const sm = await small(c); await c.drag('nib', .3, sm ? .4 : .37); await c.wait(300); await c.tap('nib'); await c.wait(300); await c.shot(); await c.tap('nib'); await c.wait(300); await c.tap('nib'); await c.wait(1200); await wr(c, 'gb-7 GB', 'gb-3.5 GB', 900); await go(c);
    await wr(c, 'to-3', 'to-2', 400); await c.shot(); await c.drag('crumb', .5, sm ? .5 : .47); await c.wait(500); await c.shot(); await c.tap('to-4'); await c.wait(400); await c.tap('crumb'); await c.wait(400); await c.tap('to-1'); await c.wait(600); await go(c);
    await wr(c, 'vase-0', 'vase-1', 500); await c.tap('vase-4'); await c.wait(600); await go(c);
    await c.drag('thing-1', .5, .44); await c.wait(400); await c.shot(); for (const k of [0, 2, 4]) { await c.drag('thing-' + k, .5, .44); await c.wait(400); } await c.shot(); await c.wait(1000); await c.tap('box'); await c.wait(800); await go(c);
  },
  'models-that-think': async c => {
    await c.tap('cent-10'); await c.wait(500); await c.shot(); await wr(c, 'think-3', 'think-0', 300); await taps(c, ['think-1', 'think-2', 'think-3'], 300); await c.wait(900); await go(c);
    for (let i = 0; i < 6; i++) await c.tap('q-0'); for (let i = 0; i < 6; i++) await c.tap('q-1'); await c.shot(); await c.tap('run'); await c.wait(500); await c.shot(); await c.wait(1500); await c.tap('q-0'); for (let i = 0; i < 4; i++) await c.tap('q-1'); for (let i = 0; i < 7; i++) await c.tap('q-2'); await c.shot(); await c.tap('run'); await c.wait(700); await go(c);
    await wr(c, 'task-1', 'task-0', 400); await taps(c, ['task-2', 'task-3'], 400); await go(c);
    for (let i = 0; i < 5; i++) { await c.tap('ask'); await c.wait(250); } await c.wait(400); await wr(c, 'pile-36', 'pile-42', 600); await go(c);
  },
};
