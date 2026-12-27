// Scripts that play the lessons that were added to Worlds 1-9 later, like a person: wrong first, then right.
const go = async (c, ms = 9000) => { await c.see('go', ms); await c.wait(450); await c.shot(); await c.tap('go'); await c.wait(500); };
/** wrong answer, photo, right answer */
const wr = async (c, a, b, ms = 300) => { await c.tap(a); await c.wait(ms); await c.shot(); await c.tap(b); await c.wait(ms); };
const taps = async (c, ids, ms = 200) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
/** drags something to a place given in fractions of the board */
const dragTo = async (c, id, fx, fy) => { const a = await c.box(id), b = await c.board(); await c.path([[a.x, a.y], [b.l + fx * b.w, b.t + fy * b.h]], 12, 8); await c.wait(350); };
const line = async (c, pts, n = 10, ms = 6) => { const b = await c.board(); await c.path(pts.map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), n, ms); };
const small = async c => (await c.board()).h < 600;
module.exports = {
  'tidier-python': async c => {
    await dragTo(c, 'tag-str', .28, .48); await c.shot(); await dragTo(c, 'tag-int', .28, .48); await dragTo(c, 'tag-str', .72, .48); await c.shot(); await c.tap('banana'); await c.wait(400); await wr(c, 'stop-Yes, it refuses', 'stop-No, it doesn’t check'); await c.wait(1100);
    await c.shot(); await dragTo(c, 'stamp', .5, .45); await c.wait(300); await wr(c, 'lr-20', 'lr-0.1'); await go(c);
    await c.tap('run'); await c.wait(900); await c.shot(); await dragTo(c, 'paper', .5, .45); await c.tap('run'); await c.wait(1900); await wr(c, 'wrap-The toy itself', 'wrap-Only what happens around it'); await go(c);
    await c.shot(); await c.tap('bang'); await c.wait(1300); await wr(c, 'with-f = open(…)', 'with-with open(…) as f:'); await go(c);
  },
  'numbers-inside-a-chip': async c => {
    await c.shot(); await taps(c, ['sw-0', 'sw-1']); await c.wait(1400); await taps(c, ['sw-0', 'sw-2']); await c.wait(1400); await taps(c, ['sw-3', 'sw-4', 'sw-2']); await wr(c, 'best', 'sw-2'); await c.tap('sw-6'); await c.wait(300); await c.shot(); await c.tap('best'); await go(c);
    await c.tap('say-0'); await c.wait(300); await c.tap('say-1'); await c.wait(400); await wr(c, 'close-Exactly ==', 'close-Very close?'); await go(c);
    await taps(c, ['bag-0', 'bag-1', 'bag-2'], 300); await go(c); await wr(c, 'bytes-250', 'bytes-4,000'); await go(c);
    for (let i = 0; i < 9; i++) { await c.tap('tiny-go'); await c.wait(70); if (i === 3) await c.shot(); } await c.wait(1100); await c.tap('tiny-go'); await c.wait(1200); await wr(c, 'cure-Multiply again', 'cure-Add their logs'); await c.wait(300); await taps(c, ['log-go', 'log-go'], 250); await c.shot(); await c.tap('log-go'); await go(c);
  },
  'the-quickest-way-home': async c => {
    await taps(c, ['coin-4', 'coin-1', 'coin-1'], 250); await c.shot(); await c.wait(1100); await taps(c, ['coin-3', 'coin-3'], 250); await c.wait(300); await wr(c, 'trap-To count', 'trap-To look ahead'); await go(c);
    await wr(c, 'pat-0', 'pat-1'); await c.wait(500); await c.tap('pat-3'); await c.wait(400); await c.tap('pat-4'); await c.wait(400); await c.shot(); await c.tap('pat-5'); await go(c);
    await wr(c, 'x-1', 'x-2'); await taps(c, ['x-1', 'x-3'], 500); await c.shot(); await c.tap('x-4'); await c.wait(700); await wr(c, 'short-12', 'short-11'); await go(c);
    await c.tap('drive-0'); await c.wait(2600); await c.shot(); await c.tap('drive-1'); await c.wait(1200); await wr(c, 'guess-The exact way', 'guess-Roughly how far it still is'); await go(c);
  },
  'ask-a-database': async c => {
    await c.shot(); await c.tap('both'); await c.wait(1300); await wr(c, 'need-A bigger notebook', 'need-A database'); await c.wait(1500); await go(c);
    await wr(c, 'drawer-snacks', 'drawer-guests'); await c.wait(300); await wr(c, 'row-0', 'row-1'); await c.tap('row-3'); await c.wait(1100); await wr(c, 'col-0', 'col-1'); await c.tap('col-2'); await go(c);
    await dragTo(c, 'guest', .8, .45); await c.shot(); for (const x of [.2, .5, .2, .8, .5, .2]) await dragTo(c, 'guest', x, .45); await c.wait(300); await c.tap('count'); await c.wait(500); await wr(c, 'rows-6', 'rows-3'); await go(c);
  },
  'tables-hold-hands': async c => {
    await c.tap('order-0'); await c.wait(200); await wr(c, 'guest-0', 'guest-1'); await taps(c, ['order-1', 'guest-0', 'order-2', 'guest-0'], 250); await c.wait(300); await wr(c, 'rows-6', 'rows-3'); await go(c);
    await c.shot(); await wr(c, 'left-INNER JOIN', 'left-LEFT JOIN'); await go(c);
    await c.shot(); await wr(c, 'day1-6', 'day1-8'); await c.wait(400); await c.tap('day2-9'); await c.wait(500); await c.shot(); await c.tap('day3-13'); await go(c);
    for (let i = 0; i < 6; i++) { await c.tap('flip'); await c.wait(80); } await c.shot(); await c.tap('flip'); await c.wait(2600); await c.shot(); await c.tap('index'); await c.wait(500); await wr(c, 'price-Rows get lost', 'price-Writing takes longer'); await go(c);
  },
  'a-computer-far-away': async c => {
    const sm = await small(c), a = [.22, sm ? .42 : .38], b = [.74, sm ? .76 : .74]; await line(c, [a, [.4, .6]], 10, 6); await c.wait(300); await c.shot(); await line(c, [a, [.3, .55], [.55, .55], [.6, .7], b], 14, 6); await c.wait(500); await c.shot(); await c.tap('ls'); await c.wait(500); await wr(c, 'where-My laptop’s', 'where-The GPU box’s'); await go(c);
    await c.shot(); await dragTo(c, 'key', .25, .5); await c.shot(); await c.wait(2000); await dragTo(c, 'key', .75, .5); await go(c);
    await c.shot(); await c.tap('lid'); await c.wait(600); await c.shot(); await c.wait(1300); await wr(c, 'nohup-Charge the laptop', 'nohup-Run it in the background'); await c.wait(400); await c.shot(); await c.tap('lid2'); await c.wait(1200); await c.shot(); await c.wait(1700); await go(c);
  },
  'two-cooks-one-kitchen': async c => {
    await c.tap('cook-1'); await c.wait(1500); await c.shot(); await c.wait(3000); await c.tap('cook-4'); await c.wait(1500); await wr(c, 'photos-One, but nicer', 'photos-Four processes'); await go(c);
    await wr(c, 'help-yes', 'help-no'); await c.wait(500); await wr(c, 'help-no', 'help-yes'); await go(c);
    await taps(c, ['table-0', 'table-1', 'table-2'], 200); await c.wait(600); await c.shot(); await c.wait(3400); await taps(c, ['table-0', 'table-1', 'table-2'], 250); await c.wait(400); await wr(c, 'calc-Yes, always', 'calc-No, only with waiting'); await go(c);
    await wr(c, 'way-thread', 'way-process'); await c.wait(700); await c.tap('way-async-code'); await c.wait(700); await c.shot(); await c.tap('way-thread'); await c.wait(700); await go(c);
  },
  'exact-steps': async c => {
    await c.shot(); await taps(c, ['card-1', 'card-0', 'card-2', 'card-3'], 200); await c.tap('start'); await c.wait(500); await c.shot(); await c.wait(1700); await taps(c, ['card-0', 'card-1', 'card-2', 'card-3'], 200); await c.wait(200); await c.tap('start'); await c.wait(2900); await go(c);
    const b = await c.board(), sm = b.h < 600, y0 = sm ? .39 : .35, rh = .098; await c.shot(); await dragTo(c, 'lid', .4, y0 + rh * 1.5); await c.shot(); await dragTo(c, 'lid', .4, y0 + rh * .5); await go(c);
    await wr(c, 'milk-Say please', 'milk-Take a glass'); await go(c);
  },
};
