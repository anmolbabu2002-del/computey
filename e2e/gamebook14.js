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
  'fresh-from-the-lab': async c => {
    await wr(c, 'page-1', 'page-2', 400); await taps(c, ['page-5', 'page-4'], 400); await go(c);
    await c.tap('copy'); await c.wait(500); await c.shot(); await c.tap('copy'); await c.wait(400); await c.tap('copy'); await c.wait(1500); await wr(c, 'sv-Copy more often', 'sv-Keep real texts in', 1100); await go(c);
    await wr(c, 'spine-1', 'spine-0', 400); await taps(c, ['spine-2', 'spine-4'], 400); await go(c);
  },
  'averages-and-shortcuts': async c => {
    await wr(c, 'av-8', 'av-5', 1000); await wr(c, 'ans-0', 'ans-1', 400); await c.tap('ans-3'); await c.wait(500); await go(c);
    const sm = await small(c), y = v => (sm ? .79 : .77) - v * (sm ? .041 : .043); await c.drag('level', .5, y(7)); await c.wait(400); await c.shot(); for (const v of [4, 6, 6]) { await c.drag('level', .5, y(v)); await c.wait(600); await c.shot(); await c.wait(1500); } await go(c);
    await taps(c, ['sq-0', 'sq-1', 'sq-2'], 420); await c.shot(); await c.tap('sq-3'); await c.wait(1100); await wr(c, 'tr-4', 'tr-16', 1300); await taps(c, ['sq-0', 'sq-2'], 420); await c.shot(); await taps(c, ['sq-8', 'sq-15'], 420); await c.wait(700); await go(c);
  },
  'strange-new-models': async c => {
    await c.tap('gap-7'); await wr(c, 'word-1', 'word-7', 300); for (const i of [2, 1, 4, 6]) { await c.tap('gap-' + i); await c.tap('word-' + i); await c.wait(150); } await go(c);
    await wr(c, 'str-1', 'str-0', 300); await taps(c, ['str-2', 'str-5'], 300); await go(c);
    await wr(c, 'isnt', 'is', 400); await c.wait(1100); await wr(c, 'is', 'isnt', 400); await c.wait(1100); await c.tap('is'); await c.wait(1500); await go(c);
    await c.drag('mail', .73, .5); await c.wait(400); await c.shot(); for (const x of [.27, .73, .27, .73]) { await c.drag('mail', x, .5); await c.wait(400); } await c.wait(1000); await wr(c, 'co-22', 'co-40', 1000); await go(c);
  },
  'prompting-well': async c => {
    await wr(c, 'piece-1', 'piece-0', 400); await taps(c, ['piece-2', 'piece-4'], 500); await go(c);
    await c.tap('code-puppy'); await c.wait(300); await c.shot(); await c.tap('examples'); await c.wait(600); await wr(c, 'code-puppy', 'code-god', 400); await c.wait(1300); await c.tap('examples'); await c.wait(500); await c.tap('code-orange'); await c.wait(1700); await c.tap('examples'); await c.wait(500); await c.shot(); await c.tap('code-+'); await c.wait(1700); await go(c);
    await c.wait(600); await c.shot(); await c.tap('cot'); await c.wait(500); await wr(c, 'tile-8', 'tile-6', 400); await c.tap('tile-11'); await c.wait(500); await go(c);
  },
  'prompts-like-a-pro': async c => {
    await c.drag('hat-0', .5, .48); await c.wait(400); await c.shot(); for (const k of [1, 0, 2]) { await c.drag('hat-' + k, .5, .48); await c.wait(500); if (k === 1) await c.shot(); await c.wait(1300); } await go(c);
    await wr(c, 'cut-4', 'cut-2', 400); await c.tap('cut-6'); await c.wait(500); await go(c);
    await wr(c, 'wag-2', 'wag-0', 300); await taps(c, ['wag-1', 'wag-2', 'wag-3'], 300); await go(c);
    await wr(c, 'lt-0-0', 'lt-0-1', 300); await taps(c, ['lt-1-3', 'lt-0-6'], 300); await c.shot(); await c.tap('fill'); await c.wait(1800); await go(c);
  },
  'fence-the-words': async c => {
    await wr(c, 'br0-10 %', 'br0-6 %', 1000); await wr(c, 'mp-2', 'mp-3', 300); await c.tap('mp-4'); await c.wait(1500); await c.tap('br1-2 %'); await c.wait(1000); await c.tap('mp-4'); await c.wait(1500); await go(c);
    for (let i = 0; i < 3; i++) { await c.tap('write'); await c.wait(250); } await c.shot(); await c.tap('write'); await c.wait(300); await c.shot(); await wr(c, 'hang-tea', 'hang-cake', 300); await c.tap('hang-cake'); await c.wait(300); await c.shot(); await c.tap('write'); await c.wait(1500); await go(c);
    await wr(c, 'dr-0', 'dr-1', 300); await c.tap('dr-1'); await c.wait(300); await c.tap('dr-2'); await c.wait(300); await c.shot(); await c.tap('dr-2'); await c.wait(300); await c.tap('dr-1'); await c.wait(400); await go(c);
    await c.tap('on'); await c.wait(2600); await c.shot(); await wr(c, 'tx-8', 'tx-4', 500); await go(c);
  },
  'look-it-up-first': async c => {
    await wr(c, 'claim-1', 'claim-2', 500); await go(c);
    await c.drag('file-1', .5, .48); await c.wait(400); await c.shot(); await c.drag('file-2', .5, .48); await c.wait(500); await c.shot(); await c.wait(1900); await c.tap('file-0'); await c.wait(2300); await go(c);
    await wr(c, 'snip-0', 'snip-1', 400); await c.tap('snip-3'); await c.wait(500); await go(c);
    await wr(c, 'hit-1', 'hit-2', 500); await go(c);
  },
  'finding-neighbours-fast': async c => {
    await wr(c, 'song-7', 'song-6', 300); await taps(c, ['song-3', 'song-4'], 300); await go(c);
    await c.tap('flip-0'); await c.tap('flip-1'); await c.wait(200); await c.tap('check'); await c.wait(400); await c.shot(); await c.tap('flip-1'); await c.tap('flip-2'); await c.tap('check'); await c.wait(500); await go(c);
    await wr(c, 'hop-1', 'hop-2', 400); await c.tap('hop-4'); await c.wait(400); await c.shot(); await c.tap('exit'); await c.wait(400); await c.shot(); await c.tap('hop-6'); await c.wait(300); await c.tap('hop-7'); await c.wait(500); await go(c);
    await wr(c, 'dog-1', 'dog-0', 400); await c.wait(1300); await c.tap('dog-1'); await c.wait(1700); await c.tap('dog-0'); await c.wait(400); await c.shot(); await c.tap('dog-1'); await c.wait(1700); await go(c);
  },
  'shrink-the-search': async c => {
    await wr(c, 'tent-1', 'tent-2', 500); await wr(c, 'dot-8', 'dot-9', 500); await wr(c, 'sk-4', 'sk-8', 900); await go(c);
    await wr(c, 'pat-1', 'pat-0', 300); await c.tap('pat-1'); await c.wait(300); await c.tap('pat-0'); await c.wait(1200); await wr(c, 'lf-6', 'lf-3', 900); await go(c);
    await wr(c, 'bucket-01', 'bucket-10', 300); await c.tap('bucket-10'); await c.wait(300); await c.shot(); await c.tap('bucket-01'); await c.wait(300); await c.tap('bucket-11'); await c.wait(500); await go(c);
    await wr(c, 'fnd-2', 'fnd-0', 300); await taps(c, ['fnd-1', 'fnd-3', 'fnd-4'], 250); await c.wait(900); await wr(c, 'pc-45 %', 'pc-80 %', 900); await go(c);
  },
  'look-it-up-better': async c => {
    await wr(c, 'mess-2', 'mess-0', 300); await taps(c, ['mess-1', 'mess-3', 'mess-5', 'mess-7'], 250); await c.wait(500); await go(c);
    await wr(c, 'node-2', 'node-1', 400); await c.tap('node-3'); await c.wait(400); await c.shot(); await c.tap('node-5'); await c.wait(500); await go(c);
    await wr(c, 'cl-0', 'cl-2', 500); await c.wait(900); await wr(c, 'fs-25 %', 'fs-75 %', 900); await go(c);
    await wr(c, 'net-0', 'net-1', 300); await taps(c, ['net-3', 'net-4'], 300); await c.wait(900); await wr(c, 'cp-20 %', 'cp-40 %', 900); await go(c);
  },
  'agents': async c => {
    await wr(c, 'tool-0', 'tool-1', 500); await wr(c, 'arg-0', 'arg-1', 500); await c.shot(); await c.wait(2000); await c.tap('tool-0'); await c.wait(400); await wr(c, 'arg-1', 'arg-2', 500); await go(c);
    await wr(c, 'act-0', 'act-1', 500); await wr(c, 'act-1', 'act-0', 500); await wr(c, 'act-0', 'act-2', 500); await wr(c, 'act-0', 'act-1', 500); await go(c);
    await wr(c, 'note', 'let', 400); await c.tap('note'); await c.wait(400); await c.tap('let'); await c.wait(400); await c.tap('note'); await c.wait(400); await c.tap('let'); await c.wait(1100); await wr(c, 'cake-0', 'cake-1', 500); await go(c);
    await c.tap('key-0'); await c.tap('key-3'); await c.wait(200); await wr(c, 'job', 'key-3', 400); await c.tap('job'); await c.wait(1900); await c.tap('key-1'); await wr(c, 'job', 'key-4', 400); await c.shot(); await c.tap('job'); await c.wait(1700); await go(c);
  },
  'plug-it-in': async c => {
    await wr(c, 'wd-0', 'wd-2', 400); await taps(c, ['wd-7', 'wd-4'], 400); await go(c);
    await wr(c, 'kd-1', 'kd-0', 400); await taps(c, ['kd-1', 'kd-2', 'kd-0', 'kd-1'], 400); await c.shot(); await c.tap('kd-2'); await c.wait(400); await go(c);
    await taps(c, ['app-0', 'app-1'], 300); await c.shot(); await c.tap('app-2'); await c.wait(1300); await wr(c, 'tn-20', 'tn-100', 600); await c.wait(1000); await taps(c, ['app-0', 'app-1', 'app-2', 'plug-0', 'plug-1'], 250); await c.shot(); await taps(c, ['plug-2', 'plug-3'], 250); await c.wait(500); await go(c);
  },
  'many-thoughts-many-helpers': async c => {
    await c.tap('br-0'); await c.wait(500); await c.shot(); await c.tap('br-2'); await c.wait(500); await wr(c, 'lf-0', 'lf-1', 500); await go(c);
    await wr(c, 'desk-1', 'desk-0', 500); await wr(c, 'desk-0', 'desk-1', 500); await wr(c, 'desk-1', 'desk-2', 500); await wr(c, 'desk-2', 'desk-1', 500); await go(c);
  },
  'the-harness': async c => {
    await wr(c, 'part-2', 'part-0', 500); await taps(c, ['part-1', 'part-2'], 500); await c.shot(); await c.tap('part-3'); await c.wait(400); await go(c);
    await wr(c, 'item-1', 'item-0', 400); await wr(c, 'item-3', 'item-2', 400); await c.tap('item-4'); await c.wait(500); await go(c);
    await wr(c, 'cht-0', 'cht-1', 400); await taps(c, ['cht-3', 'cht-5'], 400); await c.shot(); await c.tap('squeeze'); await c.wait(400); await go(c);
    await c.tap('start'); await c.wait(400); await c.shot(); await c.tap('wk-0'); await c.wait(300); await c.tap('wk-1'); await c.wait(300); await c.tap('start'); await c.wait(400); await c.shot(); await c.tap('wk-1'); await c.wait(300); await c.tap('start'); await c.wait(400); await go(c);
  },
  'agents-at-work': async c => {
    await c.tap('tests'); await c.wait(900); await wr(c, 'tok-1-1', 'tok-1-3', 500); await c.tap('tests'); await c.wait(900); await go(c);
    await wr(c, 'clk-ad', 'clk-plus', 700); await wr(c, 'clk-order', 'clk-plus', 700); await c.tap('clk-order'); await c.wait(700); await go(c);
    await wr(c, 'way-0-1', 'way-1-1', 500); await go(c);
    const at = s => c.p.waitForSelector(`[aria-label="ask me first: ${s}"]`, { timeout: 12000 });
    await c.tap('road'); await at('read a file'); await c.wait(1200); await c.tap('halt'); await c.shot(); await at('delete the database'); await c.wait(5200); await c.shot(); await c.wait(900); await c.tap('halt'); await c.wait(300); await c.shot();
    await at('mail 5,000 customers'); await c.wait(500); await c.tap('halt'); await at('pay 900 €'); await c.wait(500); await c.tap('halt'); await c.wait(1300); await go(c);
  },
  'how-good-is-it-really': async c => {
    await wr(c, 'wh-Bear', 'wh-Can’t tell', 900); await c.tap('same'); await c.wait(400); await go(c);
    await wr(c, 'leak-3', 'leak-2', 500); await wr(c, 'nw-98 %', 'nw-61 %', 900); await go(c);
    await c.tap('judge'); await c.wait(500); await c.shot(); await c.tap('swap'); await c.wait(400); await c.tap('judge'); await c.wait(1400); await wr(c, 'bi-Good answers', 'bi-First place', 900); await go(c);
    await wr(c, 'el0-24 points', 'el0-8 points', 700); await c.shot(); await c.wait(2100); await wr(c, 'el1-8 points', 'el1-24 points', 700); await c.wait(400); await c.shot(); await c.wait(1700); await go(c);
  },
  'tricks-and-attacks': async c => {
    const b = await c.box('paper'); await c.path([[b.l + 40, b.t + b.h * .3], [b.l + b.w * .4, b.t + b.h * .69], [b.l + b.w * .9, b.t + b.h * .69], [b.l + b.w * .1, b.t + b.h * .69]], 12, 8); await c.wait(500); await go(c);
    await wr(c, 'mask-1', 'mask-0', 500); await wr(c, 'mask-3', 'mask-2', 500); await go(c);
    await taps(c, ['brick-0', 'brick-4'], 300); await c.shot(); await taps(c, ['brick-4', 'brick-5', 'brick-7', 'brick-7'], 300); await c.wait(500); await go(c);
    await c.tap('post-2'); await c.tap('come'); await c.wait(500); await c.shot(); await c.wait(1700); await c.tap('post-0'); await c.tap('come'); await c.wait(500); await c.tap('post-2'); await c.wait(300); await c.tap('come'); await c.wait(400); await go(c);
  },
  'eyes-and-ears': async c => {
    await wr(c, 'sense-0', 'sense-1', 1500); await wr(c, 'sense-1', 'sense-2', 1500); await wr(c, 'sense-1', 'sense-0', 1500); await c.tap('sense-0'); await c.wait(300); await c.shot(); await c.tap('sense-1'); await c.wait(1500); await go(c);
    const b = await c.box('picture'), u = b.w / 3; for (let r = 0; r < 3; r++) { await c.path([[b.l + u * .2, b.t + (r + .5) * u], [b.l + u * 2.8, b.t + (r + .5) * u]], 10, 6); await c.wait(150); if (r === 1) await c.shot(); } await c.wait(900); await wr(c, 'tk-12', 'tk-36', 900); await go(c);
    await wr(c, 'plug-0', 'plug-2', 600); await c.wait(1200); await wr(c, 'plug-3', 'plug-1', 600); await c.wait(1200); await go(c);
  },
  'eyes-that-make-things-up': async c => {
    await wr(c, 'see-0', 'see-2', 500); await c.shot(); await c.wait(1600); await wr(c, 'see-1', 'see-3', 500); await c.wait(1600); await wr(c, 'see-3', 'see-0', 500); await c.wait(1600); await go(c);
    await wr(c, 'in-1', 'in-0', 400); await wr(c, 'out-1', 'out-2', 500); await c.shot(); await c.wait(1300); await taps(c, ['in-2', 'out-1'], 400); await c.wait(1300); await taps(c, ['in-1', 'out-0'], 400); await c.wait(1300); await go(c);
  },
  'serving-millions': async c => {
    await c.tap('race'); await c.wait(2200); await c.shot(); await c.wait(3000); await wr(c, 'ft-A', 'ft-B', 900); await go(c);
    await c.tap('open'); for (let i = 0; i < 90 && !(await c.has('go')); i++) { for (let k = 0; k < 3; k++) { const l = await c.p.locator(`[data-testid="seat-${k}"]`).first().getAttribute('aria-label').catch(() => ''); if (/empty/.test(l || '')) await c.p.locator(`[data-testid="seat-${k}"]`).first().click({ force: true, timeout: 2000 }).catch(() => {}); } await c.wait(200); if (i === 14) await c.shot(); } await go(c);
    await wr(c, 'big-1', 'big-3', 500); await c.shot(); await c.wait(1900); await wr(c, 'big-2', 'big-1', 500); await c.wait(1900); await go(c);
    await wr(c, 'rq-0-3', 'rq-0-5', 500); await wr(c, 'nw-All 9 pages', 'nw-Only 3 words', 900); await go(c);
  },
  'a-model-in-pieces': async c => {
    await c.tap('step'); await c.wait(400); await c.shot(); for (let i = 0; i < 5; i++) { await c.tap('step'); await c.wait(150); } await c.wait(900); await wr(c, 'st-1', 'st-5', 900); await go(c);
    await c.tap('old'); await c.wait(500); await c.shot(); await c.tap('cut'); await c.wait(300); for (let i = 0; i < 12; i++) { await c.tap('mem-' + (i * 5) % 12); if (i === 5) await c.shot(); } await c.wait(500); await go(c);
    await wr(c, 'depart', 'points', 300); await c.tap('depart'); await c.wait(500); await c.shot(); await c.wait(700); await c.tap('points'); await c.tap('depart'); await c.wait(1200); await c.tap('depart'); await c.wait(1200); await c.tap('points'); await c.tap('depart'); await c.wait(1200); await go(c);
    await c.tap('lora-2'); await c.wait(200); await wr(c, 'cust-0', 'cust-2', 400); await taps(c, ['lora-0', 'cust-0', 'lora-1'], 250); await c.shot(); await c.tap('cust-1'); await c.wait(1400); await wr(c, 'gb-1,400 GB', 'gb-24 GB', 900); await go(c);
  },
};
