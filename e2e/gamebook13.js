// Scripts that play the lessons of World 12 like a person: wrong first, then right.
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
  'chop-it-up': async c => {
    const b = await c.board(), sm = b.h < 600, z = Math.min((b.w - 30) / 13, 34) / b.w, zh = z * b.w / b.h, Y = sm ? .56 : .5, cut = async (len, k, n, before) => { const tot = len * z + n * 14 / b.w, x = .5 - tot / 2 + k * z + before * 14 / b.w; await line(c, [[x, Y - zh * 1.5], [x, Y + zh * 1.5]], 10); await c.wait(350); };
    await c.shot(); await cut(11, 5, 0, 0); await c.shot(); await cut(11, 2, 0, 0); await c.shot(); await cut(11, 7, 1, 1); await c.shot(); await c.wait(1500); await cut(9, 2, 0, 0); await cut(9, 6, 1, 1); await c.shot(); await go(c);
    await c.shot(); await wr(c, 'old', 'new', 250); await taps(c, ['new', 'new'], 250); await wr(c, 'new', 'old', 250); await c.tap('new'); await c.shot(); await c.wait(1300); await wr(c, 'diff-5', 'diff-4', 700); await go(c);
    await c.shot(); await c.tap('read'); await c.wait(500); await c.shot(); await c.tap('pieces'); await c.wait(400); await wr(c, 'pc-un', 'pc-ski'); await taps(c, ['pc-bi', 'pc-di'], 300); await c.shot(); await c.wait(1200); await wr(c, 'why-It looks nicer', 'why-They can spell any word', 700); await go(c);
  },
  'building-tokens': async c => {
    const two = async (a, b) => { await c.tap(a); await c.wait(120); await c.tap(b); await c.wait(250); };
    await c.shot(); await two('l-3-0', 'l-3-1'); await c.shot(); await two('l-0-0', 'l-0-1'); await c.shot(); await c.wait(900); await two('l-1-1', 'l-1-2'); await c.wait(1000); await c.shot(); await two('l-1-1', 'l-1-2'); await c.wait(1100); await go(c);
    await c.shot(); await c.tap('peek'); await c.wait(300); await taps(c, ['b-0', 'b-2', 'b-7', 'b-8']); await c.shot(); await c.wait(1300); await wr(c, 'straw-They don’t like fruit', 'straw-They see no letters', 700); await wr(c, 'six-4,000', 'six-6,000', 700); await go(c);
    const s = await small(c), y0 = s ? .37 : .33, dy = s ? .125 : .12; await c.shot(); await c.drag('tag-end', .2, y0); await c.wait(300); await c.shot(); await c.drag('tag-user', .2, y0); await c.drag('tag-bot', .2, y0 + dy); await c.shot(); await c.drag('tag-end', .2, y0 + 2 * dy); await c.wait(1300); await wr(c, 'stop-The start token', 'stop-The end token', 700); await go(c);
  },
  'more-ways-to-chop': async c => {
    await c.shot(); await c.tap('f-0-0'); await c.wait(300); await c.shot(); await c.tap('f-3-0'); await c.wait(300); await c.shot(); await c.wait(1400); await wr(c, 'bff-t and h', 'bff-q and u', 800); await wr(c, 'pc-0', 'pc-1'); await taps(c, ['pc-3', 'pc-5', 'pc-6']); await c.wait(1100); await go(c);
    await c.shot(); await c.tap('pc-low'); await c.wait(300); await c.shot(); await c.tap('pc-we'); await c.wait(500); await c.tap('pc-ne'); await c.wait(500); await c.shot(); await c.tap('pc-lo'); await c.wait(600); await c.shot(); await c.wait(1000); await wr(c, 'glue-Unigram', 'glue-Byte-pair encoding', 700); await go(c);
    await c.shot(); await taps(c, ['sw-6']); await c.wait(300); await c.shot(); await c.wait(1100); await taps(c, ['sw-4', 'sw-6', 'sw-7']); await c.wait(1200); await c.shot(); await wr(c, '256-8', '256-256', 700); await wr(c, 'four-12 times', 'four-4 times', 700); await go(c);
  },
  'bags-of-words': async c => {
    const y = (await small(c)) ? .42 : .37; await c.shot(); await line(c, [[.3, y], [.7, y], [.3, y], [.7, y], [.3, y], [.7, y]], 8); await c.wait(300); await c.shot(); await taps(c, ['w-0', 'w-1', 'w-2'], 300); await c.shot(); await c.wait(1500); await c.shot(); await wr(c, 'dog-Two different stories', 'dog-Twice the same', 700); await go(c);
    await c.shot(); const z = .5; await line(c, [[.25, z], [.75, z], [.25, z], [.75, z]], 8); await c.wait(200); await c.shot(); await line(c, [[.25, z], [.75, z], [.25, z], [.75, z], [.25, z]], 8); await c.wait(500); await c.shot(); await c.wait(1200); await wr(c, 'stop-Rare and precious', 'stop-Frequent and empty', 700); await go(c);
    await c.shot(); await wr(c, 'vol-3', 'vol-2', 900); await wr(c, 'the-1', 'the-0', 900); await go(c);
  },
  'predict-the-next-word': async c => {
    await c.shot(); await wr(c, 'nw-dog', 'nw-cat'); await taps(c, ['nw-sat', 'nw-on', 'nw-the', 'nw-cat'], 250); await c.shot(); await taps(c, ['nw-sat', 'nw-on', 'nw-the'], 250); await c.wait(300); await c.shot(); await c.wait(1500); await wr(c, 'loop-It read too much', 'loop-It sees one word back', 700); await go(c);
    await c.shot(); await c.tap('more'); await c.wait(300); await c.shot(); await c.tap('more'); await c.wait(300); await c.shot(); await c.tap('more'); await c.wait(300); await c.shot(); await c.tap('nxt'); await c.wait(300); await wr(c, 'zero-One third', 'zero-Zero', 700); await go(c);
    await c.shot(); await wr(c, 'dr-2', 'dr-1'); await taps(c, ['dr-0', 'dr-2']); await c.shot(); await c.wait(1100); await wr(c, 'ab-Model B', 'ab-Model A', 700); await go(c);
  },
  'tidy-up-text': async c => {
    const b = await c.board(), sm = b.h < 600, z = Math.min((b.w - 60) / 8, 44), x0 = b.w / 2 - 4 * z - 6, Y = sm ? .48 : .43, cut = async (n, k) => { await line(c, [[(x0 + n * z) / b.w, Y], [(x0 + k * z) / b.w, Y]], 10); await c.wait(300); };
    await c.shot(); await cut(7, 6); await c.shot(); await cut(7, 4); await c.shot(); await c.wait(900); await cut(6, 4); await c.wait(900); await cut(4, 3); await c.wait(900); await cut(7, 5); await c.shot(); await c.wait(1700); await go(c);
    const y0 = sm ? .39 : .35, dy = sm ? .1 : .09; await c.shot(); await c.drag('ir-mice', .5, y0); await c.wait(300); await c.shot(); await c.drag('ir-mice', .5, y0 + dy); await c.drag('ir-was', .5, y0 + 2 * dy); await c.drag('ir-better', .5, y0); await c.shot(); await c.wait(1200); await wr(c, 'geese-✂️ Stemming', 'geese-📖 Lemmatisation', 700); await go(c);
    await c.shot(); await c.tap('sl-0'); await c.tap('key-g'); await c.wait(300); await c.shot(); await c.tap('key-s'); await c.wait(300); await c.tap('sl-4'); await c.tap('key-i'); await c.wait(200); await c.shot(); await c.tap('sl-6'); await c.tap('key-g'); await c.wait(1200); await wr(c, 'kat-dog', 'kat-cat', 700); await go(c);
  },
  'the-classic-search-engine': async c => {
    await c.shot(); await taps(c, ['bk-0', 'bk-1', 'bk-2', 'bk-3', 'bk-4']); await c.shot(); await c.see('index'); await c.wait(400); await c.tap('index'); await c.wait(400); await c.shot(); await taps(c, ['ix-tea', 'ix-volcano', 'ix-lava'], 300); await c.wait(800); await wr(c, 'both-3', 'both-2', 800); await go(c);
    await c.shot(); await taps(c, Array(4).fill('vol'), 120); await c.shot(); await taps(c, Array(6).fill('vol'), 120); await c.wait(1300); await wr(c, 'tenth-As much as the first', 'tenth-Hardly anything', 700); await wr(c, 'len-The thick book', 'len-The short note', 700); await go(c);
  },
  'word-embeddings': async c => {
    const s = await small(c), y0 = s ? .33 : .28, h = s ? .42 : .46, P = [[.27, .36], [.74, .42], [.46, .78]].map(([x, y]) => [x, y0 + y * h]); await c.shot(); await c.drag('new', ...P[1]); await c.wait(300); await c.shot(); for (const q of P) { await c.drag('new', ...q); await c.wait(500); } await c.shot(); await c.wait(1100); await wr(c, 'how-From their spelling', 'how-From the words nearby', 700); await go(c);
    await c.shot(); await c.tap('read'); await c.wait(1500); await c.shot(); await c.wait(4300); await wr(c, 'game-Learning a dictionary', 'game-Guessing neighbours', 700); await wr(c, 'tea-Far apart', 'tea-Very close', 700); await go(c);
    const z0 = s ? .34 : .3; await c.shot(); await c.drag('arrow', .5, z0 + .52 * .5); await c.wait(300); await c.shot(); await c.drag('arrow', .6, z0 + .8 * .5); await c.wait(400); await c.shot(); await c.wait(1700); await c.drag('arrow', .58, z0 + .82 * .5); await c.wait(400); await c.shot(); await c.wait(1700); await wr(c, 'bias-Only the truth', 'bias-Our prejudices too', 700); await go(c);
  },
  'the-other-word-vectors': async c => {
    await c.shot(); await wr(c, 'd-0', 'd-2', 500); await c.shot(); await c.wait(900); await c.tap('d-1'); await c.wait(1300); await c.tap('d-4'); await c.wait(1300); await wr(c, 'six-5', 'six-6', 700); await go(c);
    await c.shot(); await wr(c, 'c-ice-hot', 'c-ice-cold'); await c.tap('c-steam-hot'); await c.wait(300); await taps(c, ['c-ice-cold', 'c-ice-water'], 300); await c.shot(); await taps(c, ['c-steam-hot', 'c-steam-water'], 300); await c.wait(1200); await wr(c, 'old-Decision trees', 'old-Matrix factorisation', 700); await go(c);
    await c.shot(); await wr(c, 'o-dutiful', 'o-beautiful', 400); await c.shot(); await c.wait(1700); await wr(c, 'who-fastText', 'who-word2vec', 700); await wr(c, 'us-The computer chip', 'us-We did', 700); await go(c);
  },
  'meaning-of-sentences': async c => {
    const s = await small(c), y = s ? .56 : .52; await c.shot(); await line(c, [[.5, y], [.8, y + .13]], 10); await c.wait(300); await c.shot(); await line(c, [[.5, y], [.2, y + .13]], 10); await c.wait(1300); await c.shot(); await line(c, [[.5, y], [.8, y + .13]], 10); await c.wait(500); await c.shot(); await c.wait(1300); await wr(c, 'two-Two different ones', 'two-The same vector twice', 700); await go(c);
    await c.shot(); await wr(c, 'art-1', 'art-0', 500); await c.wait(800); await c.tap('art-2'); await c.wait(1300); await c.tap('art-1'); await c.wait(1300); await wr(c, 'ex-All three', 'ex-Nothing at all', 700); await go(c);
    await c.shot(); await taps(c, ['row-1', 'row-0', 'row-0', 'row-2'], 150); await c.shot(); await taps(c, ['row-0', 'row-0', 'row-2'], 150); await c.shot(); await c.wait(1200); await wr(c, 'six-4', 'six-6', 700); await go(c);
  },
  'recurrent-networks': async c => {
    const s = await small(c), y = s ? .62 : .57; await c.shot(); await line(c, [[.08, y], [.55, y]], 16); await c.wait(200); await c.shot(); await line(c, [[.55, y], [.95, y]], 16); await c.wait(1100); await wr(c, 'mem-6', 'mem-4', 800); await go(c);
    const y2 = s ? .5 : .45; await c.shot(); await line(c, [[.87, y2], [.7, y2]], 10); await c.shot(); await line(c, [[.87, y2], [.5, y2]], 12); await c.wait(1500); await wr(c, 'sh-The words', 'sh-The weights', 700); await go(c);
    const y3 = s ? .52 : .47; await c.shot(); await line(c, [[.95, y3], [.45, y3]], 20); await c.wait(200); await c.shot(); await line(c, [[.5, y3], [.08, y3]], 20); await c.wait(1300); await wr(c, 'six-20%', 'six-6.25%', 700); await wr(c, 'van-Words get deleted', 'van-The slopes vanish', 700); await go(c);
  },
  'lstm-and-gru': async c => {
    await c.shot(); await c.tap('next'); await c.wait(300); await c.shot(); await taps(c, ['forget', 'input']); await c.tap('next'); await c.wait(500); await c.shot(); await c.wait(900); await taps(c, ['forget', 'input']); await c.shot(); await c.tap('next'); await c.wait(1400); await c.tap('input'); await c.tap('next'); await c.wait(2200); await wr(c, 'why-It’s simply bigger', 'why-It passes through unchanged', 700); await go(c);
    await c.shot(); await c.tap('jug-0'); await c.wait(400); await c.shot(); await c.tap('jug-1'); await c.wait(1500); await wr(c, 'sum-14', 'sum-11', 700); await go(c);
    await c.shot(); await c.tap('tw-3'); await c.wait(300); await c.shot(); await taps(c, ['tw-5', 'tw-4', 'tw-3'], 300); await c.wait(900); await wr(c, 'ted-🧑 A person', 'ted-🧸 A toy', 700); await wr(c, 'not-Tagging a finished text', 'not-Predicting the next word', 700); await wr(c, 'gru-One with more gates', 'gru-One with fewer gates', 700); await go(c);
  },
  'sequence-to-sequence': async c => {
    await c.shot(); await taps(c, ['sw-0', 'sw-1', 'sw-2']); await c.wait(300); await c.tap('fly'); await c.wait(400); await c.shot(); await c.wait(2200); await taps(c, ['sw-0', 'sw-2', 'sw-5', 'sw-9', 'sw-3']); await c.shot(); await c.tap('fly'); await c.wait(500); await c.shot(); await c.wait(2100); await wr(c, '512-1,024', '512-512', 700); await go(c);
    await c.shot(); await c.tap('solo'); await c.wait(3200); await c.shot(); await c.wait(3400); await c.shot(); await c.tap('tr-1'); await c.wait(2300); await c.shot(); await c.tap('tr-4'); await c.wait(2600); await wr(c, 'why-It has fewer words', 'why-One slip ruins less', 700); await go(c);
    const s = await small(c), y = s ? .4 : .37, X = i => .155 + i * .23; await c.shot(); await line(c, [[.5, y], [X(3), y]], 10); await c.wait(300); await c.shot(); for (const i of [0, 2, 1, 3]) { await line(c, [[.5, y], [X(i), y]], 10); await c.wait(300); } await c.shot(); await c.wait(1400); await wr(c, 'solve-Missing labels', 'solve-The bottleneck', 700); await go(c);
  },
  'attention': async c => {
    const run = async (id, tg) => {}; const b = await c.board(); await c.shot(); const W = b.w, sm = b.h < 600, size = W < 350 ? 17 : 20, line0 = sm ? 54 : 64, y0 = b.h * (sm ? .42 : .38), lay = ws => { const wd = ws.map(s => [...s].reduce((a, q) => a + ('iljtf.,!’‘ '.includes(q) ? .34 : 'mwMW'.includes(q) ? .86 : .58), 0) * size + 14), rows = [[]]; let a = 0; ws.forEach((_, i) => { if (a + wd[i] > W - 20 && rows[rows.length - 1].length) { rows.push([]); a = 0; } rows[rows.length - 1].push(i); a += wd[i] + 7; }); const o = []; rows.forEach((r, k) => { const t = r.reduce((s, i) => s + wd[i], 0) + 7 * (r.length - 1); let u = W / 2 - t / 2; r.forEach(i => { o[i] = [(u + wd[i] / 2) / W, (y0 + k * line0) / b.h]; u += wd[i] + 7; }); }); return o; };
    const A = lay('The animal did not cross the street because it was tired'.split(' ')), B = lay('The trophy did not fit in the bag because it was small'.split(' ')), C = lay('The trophy did not fit in the bag because it was big'.split(' ')); await line(c, [A[8], A[6]], 10); await c.wait(300); await c.shot(); await line(c, [A[8], A[1]], 10); await c.wait(300); await c.shot(); await c.wait(1600); await line(c, [B[9], B[7]], 10); await c.wait(1900); await c.shot(); await line(c, [C[9], C[1]], 10); await c.wait(300); await c.shot(); await go(c);
    await c.shot(); await taps(c, Array(8).fill('pour-0'), 90); await wr(c, 'pour-0', 'pour-1'); await c.tap('pour-1'); await c.wait(1000); await wr(c, 'nine-7.5', 'nine-9', 900); await wr(c, 'one-To save memory', 'one-So it’s a fair mix', 700); await go(c);
    await c.shot(); await taps(c, Array(6).fill('step'), 120); await c.wait(1300); await c.shot(); await c.tap('flash'); await c.wait(500); await c.shot(); await c.wait(1200); await wr(c, 'far-At most 5 words', 'far-Anywhere in the text', 700); await go(c);
  },
  'queries-keys-values': async c => {
    const s = await small(c), y = (s ? .4 : .37) + .1; await c.shot(); await c.drag('query', .19, y); await c.wait(300); await c.shot(); await c.drag('query', .81, y); await c.wait(500); await c.shot(); await c.wait(1700); await c.drag('query', .5, y); await c.wait(2300); await wr(c, 'key-Value', 'key-Key', 700); await wr(c, 'val-Key', 'val-Value', 700); await go(c);
    await c.shot(); await wr(c, 's0-4', 's0-5', 1000); await wr(c, 's1-3', 's1-1', 1000); await wr(c, 's2-5', 's2-4', 1000); await go(c);
    await c.shot(); await c.tap('soft'); await c.wait(400); await c.shot(); await c.tap('tame'); await c.wait(400); await wr(c, '8-32', '8-8', 1400); await wr(c, 'why-Or softmax is too flat', 'why-Or softmax is too sharp', 700); await wr(c, 'mix-Mix the keys', 'mix-Mix the values', 700); await go(c);
  },
  'many-heads': async c => {
    const s = await small(c), y = s ? .44 : .39, X = k => .19 + k * .31; await c.shot(); await c.drag('food', X(2), y); await c.wait(300); await c.shot(); for (const k of [0, 1, 2, 1, 0]) { await c.drag('food', X(k), y); await c.wait(700); } await c.wait(600); await wr(c, '64-512', '64-64', 700); await go(c);
    const b = await c.board(), z = Math.min(b.w * .17, b.h * .092, 66), x0 = (b.w / 2 - 1.55 * z) / b.w, y0 = s ? .42 : .39, q = (r, k) => [x0 + (k + .5) * z / b.w, y0 + (r + .5) * z / b.h]; await c.shot(); await poke(c, ...q(2, 0)); await c.wait(300); await c.shot(); await line(c, [q(0, 1), q(0, 3), q(1, 3), q(1, 2)], 14); await c.wait(200); await c.shot(); await poke(c, ...q(2, 3)); await c.wait(1500); await wr(c, 'cheat-It would be slower', 'cheat-It would just copy', 700); await wr(c, 'inf-Zero', 'inf-Minus infinity', 1600); await go(c);
    const yy = s ? .43 : .39, d = .11; await c.shot(); await line(c, [[.33, yy], [.58, yy]], 10); await c.wait(300); await c.shot(); await line(c, [[.33, yy], [.58, yy + d]], 10); await line(c, [[.33, yy + d], [.58, yy + 2 * d]], 10); await c.wait(200); await c.shot(); await line(c, [[.33, yy + 2 * d], [.58, yy]], 10); await c.wait(1400); await wr(c, 'kv-As queries', 'kv-As keys and values', 700); await go(c);
  },
  'where-am-i': async c => {
    const s = await small(c), y = s ? .52 : .47; await c.shot(); await c.drag('wd-dog', .5, y); await c.wait(300); await c.shot(); await c.drag('wd-dog', .2, y); await c.drag('wd-bites', .5, y); await c.drag('wd-man', .8, y); await c.wait(400); await c.shot(); await c.wait(1500); await c.drag('wd-man', .2, y); await c.drag('wd-bites', .5, y); await c.drag('wd-dog', .8, y); await c.wait(1900); await wr(c, 'same-Who bites whom', 'same-No difference', 700); await go(c);
    const b = await c.board(), yl = s ? .74 : .68, X = k => (28 + k / 24 * (b.w - 56)) / b.w; await c.shot(); await line(c, [[X(0), yl], [X(3), yl]], 10); await c.wait(300); await c.shot(); await line(c, [[X(3), yl], [X(9), yl]], 12); await c.wait(400); await c.shot(); await c.wait(1300); await line(c, [[X(0), yl], [X(21), yl]], 14); await c.wait(1700); await wr(c, 'why-It’s prettier', 'why-One would repeat', 700); await go(c);
    await c.shot(); await taps(c, Array(5).fill('seat'), 200); await c.shot(); await c.tap('seat'); await c.wait(300); await c.shot(); await c.wait(1500); await wr(c, '600-It starts again at 1', '600-No vector for the rest', 700); await wr(c, '5-29', '5-5', 700); await go(c);
  },
  'the-full-block': async c => {
    await c.shot(); await wr(c, 'part-att', 'part-norm'); await c.tap('part-att'); await c.wait(200); await c.tap('part-norm'); await c.wait(200); await c.shot(); await c.tap('part-mlp'); await c.wait(900); await c.shot(); await c.wait(1700); await wr(c, '3072-772', '3072-3,072', 700); await go(c);
    await c.shot(); await wr(c, 'blk-2', 'blk-0'); await taps(c, ['blk-1', 'blk-2', 'blk-3'], 300); await c.wait(1300); await wr(c, 'how-It can’t reach that far', 'how-By a note in the stream', 700); await go(c);
    await c.shot(); await taps(c, ['cmp', 'cmp'], 200); await c.shot(); await taps(c, ['cmp', 'cmp'], 200); await c.wait(1900); await wr(c, '50-768', '50-50,000', 700); await c.shot(); await taps(c, ['dbl', 'dbl'], 300); await c.shot(); await c.tap('dbl'); await c.wait(300); await wr(c, 'quad-2 times', 'quad-4 times', 700); await go(c);
  },
  'the-family-tree': async c => {
    await c.shot(); await c.tap('bl-king'); await c.wait(300); await c.shot(); await c.tap('look'); await c.wait(300); await wr(c, 'bl-taxi', 'bl-dog', 1600); await wr(c, 'names-One that only looks back', 'names-One that sees both sides', 700); await go(c);
    const s = await small(c), y = s ? .49 : .45, X = k => .18 + k * .32; await c.shot(); await c.drag('job', X(1), y); await c.wait(300); await c.shot(); for (const k of [0, 1, 2, 0, 1]) { await c.drag('job', X(k), y); await c.wait(500); } await go(c);
    await c.shot(); await taps(c, ['m-3', 'm-7', 'm-12']); await c.shot(); await c.wait(500); await wr(c, '30-15', '30-30', 1000); await go(c);
  },
  'famous-cousins': async c => {
    await c.shot(); await wr(c, 'cd-1', 'cd-0', 500); await c.shot(); await c.wait(1500); await c.tap('cd-2'); await c.wait(1900); await c.tap('cd-1'); await c.wait(1900); await wr(c, 'how-With a switch inside', 'how-With words at the start', 700); await go(c);
    await c.shot(); await taps(c, ['gpt', 'gpt', 'bert'], 200); await c.shot(); await taps(c, ['gpt', 'gpt', 'bert', 'bert'], 200); await c.tap('bert'); await c.wait(300); await c.shot(); await c.wait(1000); await wr(c, 'why-It knows more languages', 'why-It practised continuing', 700); await wr(c, 'mail-A giant chatbot', 'mail-A small BERT', 700); await go(c);
    await c.shot(); await wr(c, 'e-4', 'e-2', 400); await c.shot(); await c.wait(1400); await c.tap('e-3'); await c.wait(1800); await c.tap('e-6'); await c.wait(1800); await wr(c, 'every-1% of the words', 'every-every word', 700); await go(c);
  },
  'cheaper-attention': async c => {
    const b = await c.board(), s = b.h < 600, z = Math.min(b.w * .78, b.h * .44), Q = (r, q) => [(b.w / 2 - z / 2 + (q + .5) * z / 16) / b.w, (b.h * (s ? .335 : .3) + (r + .5) * z / 16) / b.h]; await c.shot(); for (let r = 1; r < 13; r += 2) { await line(c, [Q(r, Math.min(15, r + 4)), Q(r, 15)], 12); if (r === 5) await c.shot(); } for (let r = 5; r < 16; r += 2) { if (await c.has('100-100,000')) break; await line(c, [Q(r, 1), Q(r, Math.max(1, r - 4))], 12); } if (!(await c.has('100-100,000'))) for (const [r, q] of [[2, 6], [4, 8], [6, 10], [8, 12], [10, 14], [6, 2], [8, 4], [10, 6], [12, 8], [14, 10]]) await poke(c, ...Q(r, q)); await c.wait(300); await c.shot(); await c.wait(1300); await wr(c, '100-1,000,000', '100-100,000', 700); await go(c);
    await c.shot(); await c.tap('br-1'); await c.wait(500); await c.shot(); await c.wait(1300); await wr(c, 'dbl-It’s 4 times bigger', 'dbl-It doubles', 700); await c.shot(); await go(c);
    const y = (s ? .56 : .51) - .12; await c.shot(); await c.drag('ear', .5, y); await c.wait(300); await c.shot(); await c.drag('ear', .14, y); await c.wait(1300); await wr(c, '3-1', '3-3', 700); await go(c);
  },
  'search-by-meaning': async c => {
    await c.shot(); await c.tap('net'); await c.wait(1100); await c.shot(); await c.wait(1400); await wr(c, 'cd-0', 'cd-1', 1400); await wr(c, 'fast-It read only the titles', 'fast-Texts were vectors already', 700); await wr(c, 'few-On all of them', 'few-On the best few', 700); await go(c);
    await c.shot(); await wr(c, 'tw-1', 'tw-0', 400); await wr(c, 'tw-3', 'tw-1', 1700); await wr(c, 'sum-0.72', 'sum-1.7', 700); await go(c);
    await c.shot(); await c.tap('doll-0'); await c.wait(300); await c.shot(); await c.tap('doll-1'); await c.wait(1200); await wr(c, '4-2', '4-4', 700); await go(c);
  },
  'choosing-the-next-word': async c => {
    await c.shot(); await wr(c, 'f-1', 'f-0'); await wr(c, 's-1', 's-0', 500); await c.shot(); await c.see('beam'); await c.wait(400); await c.tap('beam'); await c.wait(300); await c.tap('f-0'); await c.wait(200); await wr(c, 'f-2', 'f-1'); await wr(c, 's-0', 's-3', 400); await c.shot(); await c.wait(1600); await wr(c, 'gd-Finds the best sentence', 'gd-Takes the best next word', 700); await go(c);
    const y = (await small(c)) ? .8 : .75; await c.shot(); for (let i = 0; i < 6 && !(await c.has('acc-A careful accountant')); i++) { await line(c, [[.2, y], [.8, y], [.2, y], [.8, y]], 10); if (i === 0) await c.shot(); } await c.wait(300); await c.shot(); await c.wait(1300); await wr(c, 'acc-A poet at midnight', 'acc-A careful accountant', 700); await wr(c, 'inv-2', 'inv-Near 0', 700); await go(c);
    const y2 = (await small(c)) ? .5 : .46; await c.shot(); await line(c, [[.95, y2], [.75, y2]], 10); await wr(c, 'snip', 'snip'); await line(c, [[.8, y2], [.89, y2]], 10); await c.shot(); await c.tap('snip'); await c.wait(1600); await wr(c, 'same-Top-p 0.95', 'same-Greedy', 700); await go(c);
  },
  'is-this-text-any-good': async c => {
    await c.shot(); await wr(c, 'mw-3', 'mw-0'); await taps(c, ['mw-1', 'mw-2']); await c.wait(900); await wr(c, '34-¼', '34-¾', 700); await go(c);
    await c.shot(); await wr(c, 'cv-0-n', 'cv-0-y'); await taps(c, ['cv-1-y', 'cv-2-n'], 250); await c.shot(); await c.tap('cv-3-n'); await c.wait(1300); await wr(c, 'news-BLEU', 'news-ROUGE', 700); await go(c);
    await c.shot(); await c.tap('t-1'); await c.wait(150); await wr(c, 'u-3', 'u-1'); await c.tap('t-3'); await c.wait(150); await c.tap('u-3'); await c.wait(1700); await wr(c, 'low-All of it is right', 'low-Only half is right', 800); await c.shot(); await c.tap('jk-0'); await c.wait(1400); await wr(c, 'cmp-Marks are forbidden', 'cmp-People agree more often', 700); await go(c);
  },
  'the-language-toolbox': async c => {
    await c.tap('neg'); await c.wait(300); for (const k of ['pos', 'neg', 'neg', 'pos']) { await c.tap(k); await c.wait(700); await c.shot(); await c.wait(1200); } await go(c);
    await c.tap('w-1'); await c.wait(300); await c.shot(); await c.tap('w-0'); await c.tap('st-1'); await c.tap('w-3'); await c.tap('st-2'); await c.tap('w-5'); await c.wait(1600);
    await c.tap('st-0'); await wr(c, 'w-0', 'w-2'); await c.tap('st-3'); await c.tap('w-0'); await c.tap('st-1'); await c.tap('w-4'); await c.tap('st-2'); await c.tap('w-6'); await c.wait(1500); await wr(c, 'n4-7', 'n4-4', 900); await go(c);
  },
  'themes-sound-and-answers': async c => {
    await steps(c, ['tw-0', 'tw-1'], 300); await c.shot(); await steps(c, ['tw-0', 'tw-3', 'tw-7', 'tw-1', 'tw-5', 'tw-6', 'tw-2', 'tw-4', 'tw-8'], 200); await c.wait(500); await c.shot(); await c.wait(1300); await wr(c, 'fit-What’s the capital of Peru?', 'fit-What do people complain about?', 900); await go(c);
    await wr(c, 'bird-1', 'bird-0', 1300); await c.shot(); await c.tap('bird-2'); await c.wait(1300); await c.shot(); await c.tap('bird-1'); await c.wait(1300); await wr(c, 'sp-Who is speaking', 'sp-Which pitch sounds when', 900); await wr(c, 'im-It takes less electricity', 'im-Image tricks work on it', 900); await go(c);
    const at = async w => { const b = await c.p.getByText(w, { exact: true }).last().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; }, ms = async (a, b) => { await c.path([await at(a), await at(b)], 12, 8); };
    await c.wait(500); await ms('is', 'metres'); await c.wait(400); await c.shot(); await ms('41', 'metres'); await c.wait(500); await c.shot(); await c.wait(1300); await ms('two', 'brothers.'); await c.wait(1900); await wr(c, 'inv-Pick the wrong words', 'inv-Invent an answer', 900); await go(c);
  },
  'long-text-short-text': async c => {
    await wr(c, 'rp-1', 'rp-0'); await c.tap('rp-2'); await c.wait(1700); await wr(c, 'no-Yes', 'no-No', 900); await go(c);
    await wr(c, 'ab-0', 'ab-2', 700); await c.shot(); await c.wait(1300); await c.shot(); await c.tap('nx'); await c.wait(500); await wr(c, 'fl-0', 'fl-1', 1700); await c.shot(); await c.tap('nx2'); await wr(c, 'why-Words are too long', 'why-Order and meaning differ', 900); await go(c);
    await wr(c, 'lt-1', 'lt-0', 800); await c.shot(); await c.wait(1100); for (const k of [1, 2, 1]) { await c.tap('lt-' + k); await c.wait(1900); } await go(c);
  },
  'chatbots-before-llms': async c => {
    await wr(c, 'dp-1', 'dp-0', 1000); for (const k of [1, 2, 0]) { await c.tap('dp-' + k); await c.wait(1050); } await wr(c, 'vol-book_table', 'vol-volume_up', 900); await go(c);
    const sm = await small(c), y = j => (sm ? .57 : .52) + j * (sm ? .09 : .085); await c.drag('pc-0', .6, y(0)); await c.wait(400); await c.shot(); await c.drag('pc-1', .6, y(0)); await c.wait(400); await c.drag('pc-2', .6, y(1)); await c.wait(1200); await wr(c, 'ask-Invents one', 'ask-Asks for it', 900); await go(c);
    await wr(c, 'sl-1', 'sl-0', 600); await c.shot(); await c.wait(900); await c.tap('sl-1'); await c.wait(1300); await c.tap('sl-1'); await c.wait(1300); await wr(c, 'why-People talk too fast', 'why-People refer back', 900); await go(c);
  },
  'tags-and-trees': async c => {
    await wr(c, 'hat-0', 'hat-1', 600); await c.shot(); await c.wait(1100); for (const k of [0, 1, 0]) { await c.tap('hat-' + k); await c.wait(1700); } await go(c);
    await c.tap('depart'); await c.wait(300); await c.shot(); await taps(c, ['wg-1', 'wg-1']); await c.tap('depart'); await c.wait(400); await c.shot(); await taps(c, ['wg-0', 'wg-3']); await c.wait(200); await c.shot(); await c.tap('depart'); await c.wait(1900); await taps(c, ['wg-2', 'wg-3', 'wg-3']); await c.shot(); await c.tap('depart'); await c.wait(1900); await wr(c, 'b2-4', 'b2-2', 900); await go(c);
    await wr(c, 'no', 'yes', 1000); for (const k of ['no', 'yes', 'no']) { await c.shot(); await c.tap(k); await c.wait(1000); } await go(c);
  },
  'who-belongs-to-whom': async c => {
    const sm = await small(c), P = [[.13, .86], [.25, .5], [.5, .1], [.62, .86], [.77, .5]].map(([x, y]) => [x, (sm ? .36 : .33) + y * .42]), pull = async (a, b) => { await line(c, [P[a], P[b]], 10, 8); await c.wait(300); };
    await poke(c, ...P[1]); await c.wait(300); await c.shot(); await poke(c, ...P[2]); await c.wait(400); await pull(0, 2); await c.shot(); await pull(1, 2); await pull(4, 2); await c.shot(); await pull(0, 1); await pull(3, 4); await c.wait(1400); await wr(c, 'four-5', 'four-4', 900); await go(c);
    await wr(c, 'co-1', 'co-2'); await taps(c, ['co-5', 'co-16', 'pot-1', 'co-11']); await c.wait(500); await c.shot(); await c.wait(900); await wr(c, 'tro-🧳 The suitcase', 'tro-🏆 The trophy', 900); await go(c);
  },
  'the-rules-of-language': async c => {
    await taps(c, ['wh-cat', 'vb-sleeps', 'vb-eats']); await c.shot(); await taps(c, ['wh-dog', 'vb-sleeps']); await c.wait(500); await c.shot(); await c.wait(1100); await go(c);
    await c.drag('scope', .24, .52); await c.wait(500); await c.shot(); await c.drag('scope', .7, .52); await c.wait(500); await c.shot(); await c.wait(1500); await wr(c, 'two-It has too many nouns', 'two-It has two possible trees', 900); await go(c);
    await wr(c, 'fc-Warsaw', 'fc-Curie'); await taps(c, ['fc-born in', 'fc-Warsaw']); await c.wait(500); await c.shot(); await c.wait(1300); await taps(c, ['fc-Warsaw', 'fc-capital of', 'fc-Poland']); await c.wait(500); await c.shot(); await c.wait(1300); await wr(c, 'bank-Its first letter', 'bank-The words around it', 900); await go(c);
  },
  'sound-and-speech': async c => {
    const y = (await small(c)) ? .52 : .47; let n = 0; for (const x of [.5, .2, .8, .35, .65, .1, .9, .27, .43, .57, .73, .15, .85, .05, .95, .31, .39, .61, .69, .23, .77]) { if (await c.has('48-48,000')) break; await poke(c, x, y); await c.wait(120); if (++n % 5 === 2) await c.shot(); } await c.wait(1700); await wr(c, '48-16,003', '48-48,000', 900); await go(c);
    await taps(c, ['fk-1', 'fk-2']); await c.shot(); await c.tap('fk-3'); await c.wait(300); await c.shot(); await taps(c, ['fk-2', 'fk-8']); await c.wait(400); await c.shot(); await c.wait(1300); await wr(c, 'pk-1', 'pk-3', 900); await go(c);
    await wr(c, 'ear-1', 'ear-0', 600); await c.shot(); await c.wait(1300); await wr(c, 'st-Cuts off the low notes', 'st-Stretches the low notes', 900); await go(c);
  },
  'talk-to-me': async c => {
    await c.tap('fr-4'); await c.wait(400); await c.shot(); await c.wait(1500); await taps(c, ['fr-0', 'fr-2', 'fr-5', 'fr-9']); await c.shot(); await taps(c, ['fr-4', 'fr-7']); await c.wait(400); await c.shot(); await c.wait(1200); await wr(c, 'caat-cat', 'caat-caat', 900); await go(c);
    await wr(c, 'hy-0', 'hy-1'); await taps(c, ['hy-3', 'hy-6']); await c.wait(400); await c.shot(); await c.wait(1300); await wr(c, '10-2%', '10-10%', 900); await go(c);
    await wr(c, 'vo-2', 'vo-0'); await c.tap('vo-1'); await c.wait(300); await c.shot(); await c.tap('vo-2'); await c.tap('vo-3'); await c.wait(1600); await go(c);
  },
  'who-said-that': async c => {
    const b = await c.box('rec'), m = c.p.mouse, look = () => c.p.evaluate(() => document.querySelector('[data-testid="rec"]')?.getAttribute('aria-label')); await m.move(b.x, b.y); await m.down(); await c.wait(60); await m.up(); await c.wait(300);
    let d = false, n = 0; for (;;) { const s = await look(); if (!s || s === 'start') break; if (s === 'speech' && !d) { await m.down(); d = true; if (n++ < 2) await c.shot(); } if (s === 'quiet' && d) { await m.up(); d = false; } await c.wait(25); } if (d) await m.up(); await c.wait(300); await c.shot(); await c.wait(1700); await wr(c, '15-45', '15-15', 900); await go(c);
    const sm = await small(c), vy = sm ? .74 : .68; await c.drag('voice', .18, vy); await c.wait(400); await c.shot(); for (const k of [1, 0, 2]) { await c.drag('voice', .18 + k * .32, vy); await c.wait(1600); } await wr(c, 'how-What you say', 'how-How you sound', 900); await go(c);
    const W = (await c.board()).w, M = [[.2, .25], [.75, .3], [.34, .5], [.45, .86], [.86, .56], [.62, .8], [.12, .6]].map(([x, y]) => [(20 + x * (W - 40)) / W, sm ? .35 + .34 * y : .33 + .35 * y]);
    await c.drag('pc-2', ...M[3]); await c.wait(300); await c.shot(); for (const [i, j] of [[2, 0], [4, 1], [5, 3], [6, 0]]) { await c.drag('pc-' + i, ...M[j]); await c.wait(300); } await c.shot(); await c.wait(1500); await wr(c, 'cl-Regression', 'cl-Clustering', 900); await go(c);
    await c.drag('op-0', .5, sm ? .46 : .42); await c.wait(300); await c.shot(); await c.drag('op-1', .5, sm ? .46 : .42); await c.wait(500); await c.shot(); await c.wait(1500); await wr(c, 'sm-They have few words', 'sm-They have few transcripts', 900); await go(c);
  },
  'signals-filters-and-aliasing': async c => {
    const sm = await small(c); await c.drag('door', .5, sm ? .47 : .43); await c.wait(500); await c.shot(); await c.wait(1500); await wr(c, 'hi-More blur', 'hi-The edges', 700); await go(c);
    for (let i = 0; i < 5; i++) { await c.shot(); await c.tap('post'); await c.wait(250); } await c.wait(1900); await wr(c, '8k-32,000', '8k-8,000', 900); await go(c);
    for (let i = 0; i < 4; i++) { await c.tap('shot'); await c.wait(1300); } await wr(c, 'dir-↻ To the right', 'dir-↺ To the left', 1700); await wr(c, 'bl-Sharpen before shrinking', 'bl-Blur before shrinking', 700); await go(c);
    await c.tap('slide'); await c.wait(2700); await wr(c, 'tu-1', 'tu-0'); await c.tap('tu-1'); await c.wait(250); await c.shot(); await c.tap('tu-2'); await c.wait(1600); await go(c);
  },
};
