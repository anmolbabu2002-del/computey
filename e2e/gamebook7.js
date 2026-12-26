// Scripts that play World 7 (Data Forge) like a person: wrong first, then right.
const go = async (c, ms = 9000) => { await c.see('go', ms); await c.shot(); await c.tap('go'); await c.wait(500); };
const taps = async (c, ids, ms = 200) => { for (const i of ids) { await c.tap(i); await c.wait(ms); } };
/** wrong answer, photo, right answer */
const wr = async (c, a, b, ms = 300) => { await c.tap(a); await c.wait(ms); await c.shot(); await c.tap(b); await c.wait(ms); };
const swipe = async (c, d, ms = 700) => { await c.see('swipe'); await c.wait(350); const b = await c.box('swipe'); await c.path([[b.x, b.y], [b.x + d * b.w * .85, b.y]], 16, 6); await c.wait(ms); };
/** a line across the board, in fractions of it */
const line = async (c, pts, n = 10, ms = 6) => { const b = await c.board(); await c.path(pts.map(([x, y]) => [b.l + x * b.w, b.t + y * b.h]), n, ms); };
const small = async c => (await c.board()).h < 600;
module.exports = {
  'kinds-of-data': async c => {
    const y = await small(c) ? .5 : .46; await c.shot(); await c.drag('pair', .77, y); await c.wait(300); await c.shot(); for (const m of [1, 0, 1, 0, 1]) { if (!m) { await c.drag('pair', .3, y); await c.wait(300); await c.shot(); await c.wait(1000); } await c.drag('pair', m ? .3 : .77, y); await c.wait(500); } await go(c);
    await c.shot(); await wr(c, 'cup-0', 'cup-2'); await c.shot(); await taps(c, ['cup-0', 'cup-3', 'cup-1']); await c.wait(900); await wr(c, 'gap-Yes', 'gap-Nobody knows'); await go(c);
    await wr(c, 'thing-1', 'thing-0'); await taps(c, ['thing-2', 'thing-3', 'thing-5']); await c.shot(); await taps(c, ['thing-6', 'thing-8']); await c.wait(500); await go(c);
  },
  'explore-first': async c => {
    const b = await c.board(), sm = b.h < 600, s = Math.min((b.w - 40) / 2, b.h * .245), x0 = (b.w - s * 2 - 10) / 2, y0 = b.h * (sm ? .33 : .28);
    for (let q = 0; q < 4; q++) { const x = b.l + x0 + (q % 2) * (s + 10), y = b.t + y0 + Math.floor(q / 2) * (s + 10); await c.path([[x + s * .1, y + s * .15], [x + s * .9, y + s * .2], [x + s * .1, y + s * .45], [x + s * .9, y + s * .5], [x + s * .1, y + s * .75], [x + s * .9, y + s * .85]], 9, 5); if (!q) await c.shot(); } await c.wait(1700); await wr(c, 'first-train at once', 'first-look at it'); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('palace'); await c.wait(900); if (!i) await c.shot(); } await c.wait(600); await wr(c, 'fool-the middle', 'fool-the average'); await go(c);
    await c.shot(); await c.tap('fish-5'); await c.wait(200); await c.tap('fish-13'); await c.wait(300); await c.shot(); await c.tap('fish-30'); await c.wait(900); await wr(c, 'lazy-50 %', 'lazy-95 %'); await c.wait(300); await go(c);
  },
  'missing-values': async c => {
    await c.shot(); await wr(c, 'cell-1', 'cell-4'); await taps(c, ['cell-8', 'cell-13']); await go(c); await c.shot(); await wr(c, 'cheese-0', 'cheese-1'); await c.shot(); await wr(c, 'avg-too high', 'avg-too low'); await go(c);
    const y = await small(c) ? .44 : .4; await c.shot(); await c.drag('plug-16', .57, y); await c.wait(300); await c.shot(); await c.drag('plug-8', .57, y); await c.wait(300); await go(c); await c.shot(); await wr(c, 'row-0', 'row-1'); await c.tap('row-3'); await c.wait(900); await go(c);
  },
  'outliers': async c => {
    await wr(c, 'keep', 'fix'); await c.shot(); await c.wait(1300); await wr(c, 'fix', 'keep'); await c.wait(1300); await c.tap('keep'); await c.wait(1500); await go(c);
    await c.shot(); await c.tap('stretch'); await c.wait(1100); await wr(c, 'reach-30', 'reach-45'); await wr(c, 'pt-41', 'pt-2'); await taps(c, ['pt-48', 'pt-55']); await c.wait(700); await go(c);
    const sm = await small(c), y0 = sm ? .8 : .78, h = sm ? .44 : .47, y = y0 - .6 * h; await c.shot(); await line(c, [[.24, y0 - .3 * h], [.42, y0 - .3 * h]]); await c.wait(300); await c.shot(); await line(c, [[.05, y], [.5, y]], 14); await c.wait(200); await c.shot(); await line(c, [[.5, y], [.97, y]], 14); await c.wait(900); await wr(c, 'lost-three', 'lost-none'); await c.wait(300); await go(c);
  },
  'dirty-data': async c => {
    const y = await small(c) ? .49 : .45; await c.shot(); await c.drag('sock', .74, y); await c.wait(300); await c.shot(); for (const d of [0, 0, 1, 0, 1, 1]) { await c.drag('sock', d ? .74 : .26, y); await c.wait(450); } await c.shot(); await c.wait(500); await go(c);
    await c.shot(); await wr(c, 'line-2', 'line-3'); await c.tap('line-1'); await c.wait(300); await go(c); await c.shot(); await c.tap('man-0'); await c.wait(200); await c.tap('man-1'); await c.wait(300); await c.shot(); await wr(c, 'by-0', 'by-2'); await c.wait(1100); await c.tap('man-3'); await c.wait(300); await c.shot(); await wr(c, 'by-2', 'by-1'); await c.wait(1500); await go(c);
  },
  'data-highways': async c => {
    const sm = await small(c), y = sm ? .48 : .44; await c.shot(); await c.drag('wag-1', .35, y); await c.wait(300); await c.shot(); await c.drag('wag-2', .35, y); await c.wait(300); await c.drag('wag-0', .6, y); await c.wait(300); await c.drag('wag-1', .85, y); await c.wait(700); await c.shot(); await c.wait(1100); await go(c);
    await c.shot(); await swipe(c, 1); await c.shot(); await swipe(c, -1); await swipe(c, 1); await swipe(c, -1); await swipe(c, 1); await go(c);
    await c.shot(); await c.tap('slow'); await c.wait(1300); await c.shot(); await c.wait(1700); const g = sm ? [.38, .066] : [.33, .068], u = .9 / 5; await line(c, [[.05 + u * 2.5, g[0] + g[1] * 1.5], [.05 + u * 2.5, g[0] + g[1] * 2.6]]); await c.wait(300); await c.shot(); await line(c, [[.05 + u * 1.5, g[0] + g[1] * 1.4], [.05 + u * 1.5, g[0] + g[1] * 5.7]], 20); await c.wait(400); await wr(c, 'fast-20 ×', 'fast-5 ×'); await go(c);
    await c.shot(); await taps(c, ['friend-0', 'friend-1'], 300); await c.shot(); await taps(c, ['friend-2', 'friend-3'], 300); await c.wait(1700); await wr(c, 'sum-50', 'sum-40'); await go(c); await c.shot(); await taps(c, ['fx-0', 'fx-1', 'fx-2'], 300); await c.wait(2200); await wr(c, 'why-too ugly', 'why-too rare'); await c.wait(300); await go(c);
  },
  'scaling': async c => {
    await c.shot(); await wr(c, 'like-1', 'like-0'); await c.wait(2800); await wr(c, 'who-age', 'who-income'); await go(c); await c.shot(); await c.tap('div'); await c.wait(300); await c.shot(); await c.tap('sub'); await c.wait(1100); await c.shot(); await c.tap('div'); await c.wait(1100); await wr(c, 'z-15', 'z-1.5'); await go(c);
    const y = await small(c) ? .66 : .6; await c.shot(); await c.drag('end-20', .85, y); await c.wait(300); await c.shot(); await c.drag('end-20', .11, y); await c.wait(300); await c.drag('end-60', .89, y); await c.wait(500); await wr(c, 'thirty-0.5', 'thirty-0.25'); await c.wait(300); await go(c);
  },
  'encoding-categories': async c => {
    const sm = await small(c); await wr(c, 'claim-Paris is best', 'claim-Oslo = 3 × Paris'); await c.shot(); await c.tap('bell'); await c.wait(300); await c.shot(); await taps(c, ['lamp-0', 'lamp-1', 'bell'], 250); await c.shot(); await taps(c, ['lamp-0', 'bell'], 250); await c.wait(1100); await taps(c, ['lamp-0', 'bell'], 250); await c.wait(1100); await taps(c, ['lamp-2', 'bell'], 250); await c.wait(1100); await go(c);
    const y0 = sm ? .69 : .64, h = sm ? .1 : .11, x = [.2, .5, .8]; await c.shot(); await c.drag('shirt-0', x[0], y0 - h * 1.5); await c.wait(300); await c.shot(); await c.drag('shirt-0', x[2], y0 - h * 3.4); await c.wait(300); await c.drag('shirt-1', x[0], y0 - h * 1.4); await c.wait(300); await c.drag('shirt-2', x[1], y0 - h * 2.4); await c.wait(400); await go(c);
    await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('more'); await c.wait(500); await c.shot(); } await c.wait(700); await wr(c, 'cols-500', 'cols-50,000'); await go(c); await wr(c, 'mean0-3,000', 'mean0-1,000'); await wr(c, 'mean1-1,400', 'mean1-700'); await wr(c, 'leak-nothing', 'leak-the answer'); await c.wait(300); await go(c);
  },
  'too-many-categories': async c => {
    await c.shot(); await wr(c, 'hook-0', 'hook-3'); await c.wait(300); await wr(c, 'hook-2', 'hook-1'); await c.wait(300); await c.tap('hook-0'); await c.wait(400); await wr(c, 'hook-1', 'hook-3'); await c.wait(700); await wr(c, 'list-Yes', 'list-No'); await go(c);
    for (let i = 0; i < 10; i++) { await c.tap('ord-' + i); await c.wait(120); if (i === 4) await c.shot(); } await c.wait(600); await wr(c, 'six-10', 'six-6'); await c.wait(700); await go(c); await c.shot(); for (let i = 0; i < 3; i++) { await c.tap('turn'); await c.wait(1100); await c.shot(); } await c.wait(400); await wr(c, 'keep-nothing', 'keep-the three groups'); await go(c);
    await wr(c, 'jl0-1,400,000', 'jl0-2,800'); await wr(c, 'jl1-2,800,000', 'jl1-4,100'); await c.wait(300); await go(c);
  },
  'feature-engineering': async c => {
    await c.shot(); await wr(c, 'ing-2', 'ing-0'); await c.tap('ing-1'); await c.wait(600); await c.shot(); await c.wait(1700); await wr(c, 'ing-0', 'ing-1'); await c.tap('ing-3'); await c.wait(2300); await go(c);
    const b = await c.board(), sm = b.h < 600, k = Math.min(b.w - 60, 330), cy = b.t + b.h * (sm ? .56 : .51), cx = b.l + b.w / 2; await c.shot(); await c.path([[cx + k / 2, cy], [cx + k * .3, cy - 40]], 8, 8); await c.shot(); await c.path([[cx + k * .3, cy - 40], [cx + 4, cy - 60]], 8, 8); await c.wait(300); if (await c.has('go') || await c.has('gap-1 hour')) { /* bent */ } else { await c.path([[cx + k * .25, cy], [cx + 4, cy - 100]], 10, 8); await c.wait(300); } await c.shot(); await wr(c, 'gap-23 hours', 'gap-1 hour'); await go(c);
    const X = v => (26 + v / 100 * (b.w - 52)) / b.w, y = sm ? .46 : .41; await c.shot(); await line(c, [[X(50), y], [X(50) + .002, y]]); await c.wait(300); await c.shot(); await line(c, [[X(19), y], [X(19) + .002, y]]); await c.wait(400); await line(c, [[X(64), y], [X(64) + .002, y]]); await c.wait(1000); await wr(c, 'sev-adult', 'sev-senior'); await c.wait(300); await go(c);
  },
  'choosing-features': async c => {
    await c.shot(); await wr(c, 'feat-1', 'feat-0'); await taps(c, ['feat-2', 'feat-4']); await go(c); await c.shot(); await taps(c, ['nextday', 'nextday'], 400); await wr(c, 'bird-1', 'bird-2'); await go(c);
    await c.shot(); for (let i = 0; i < 4; i++) { await c.tap('block-' + i); await c.wait(900); if (i === 2) await c.shot(); await c.wait(1200); } await wr(c, 'block-2', 'block-1'); await c.wait(500); await go(c);
  },
  'train-validation-test': async c => {
    const y = await small(c) ? .46 : .41; await c.shot(); await c.drag('pile-0', .18, y); await c.wait(300); await c.shot(); await c.drag('pile-1', .18, y); await c.wait(300); await c.drag('pile-0', .5, y); await c.wait(300); await c.drag('pile-2', .82, y); await c.wait(300); await go(c); await c.shot(); await c.tap('quiz0'); await c.wait(1400); await c.shot(); await c.tap('quiz1'); await c.wait(1400); await wr(c, 'real-100', 'real-48'); await go(c);
    await c.shot(); await wr(c, 'pupil-2', 'pupil-1'); await go(c); await c.shot(); await c.tap('safe'); await c.wait(400); await wr(c, 'again', 'done'); await c.wait(500); await go(c);
  },
  'data-leakage': async c => {
    await c.shot(); await wr(c, 'pipe-0', 'pipe-1'); await c.wait(700); await c.tap('pipe-3'); await c.wait(900); await go(c); await c.shot(); await wr(c, 'rep-0', 'rep-1'); await go(c); await c.shot(); await c.tap('check'); await c.wait(300); await c.shot(); await taps(c, ['xray-1', 'xray-3'], 300); await c.shot(); await c.tap('xray-5'); await c.wait(300); await c.tap('check'); await c.wait(500); await go(c);
  },
  'fair-splits': async c => {
    const cy = await small(c) ? .58 : .53; await c.shot(); await line(c, [[.5, cy - .16], [.5, cy + .17]], 14); await c.wait(700); await c.shot(); await c.wait(1700); await line(c, [[.12, cy], [.9, cy]], 14); await c.wait(700); await c.shot(); await c.wait(1500); await c.shot(); await line(c, [[.5, cy - .16], [.5, cy + .17]], 14); await c.wait(700); await c.shot(); await c.wait(1500); await wr(c, 'five-50 %', 'five-5 %'); await go(c);
    await c.shot(); await wr(c, 'mo-Aug', 'mo-Mar'); await taps(c, ['mo-Jan', 'mo-Jun', 'mo-Apr', 'mo-Feb', 'mo-May']); await c.wait(1300); await wr(c, 'test-any three', 'test-the last three'); await c.wait(300); await go(c);
  },
  'imbalanced-data': async c => {
    const b = await c.board(), sm = b.h < 600, y0 = sm ? .33 : .28, h = sm ? .42 : .46, x = (16 + 17.5 * (b.w - 32) / 25) / b.w; await line(c, [[x, y0 + 13.5 * h / 40], [x + .002, y0 + 13.5 * h / 40]]); await c.wait(400); await wr(c, 'zero-999', 'zero-0'); await go(c); await c.shot(); await c.tap('w-3'); await c.wait(900); await c.shot(); await c.tap('w-9'); await c.wait(900); await go(c);
    await c.shot(); await c.tap('copy'); await c.wait(300); await c.tap('drop'); await c.wait(300); await c.shot(); await c.tap('drop'); await c.wait(1100); await wr(c, 'test-Yes', 'test-No, never'); await go(c);
    const Y = v => (sm ? .34 : .29) + v * (sm ? .42 : .45), X = v => (16 + v * (b.w - 32)) / b.w, R = [[.24, .3], [.52, .2], [.74, .46], [.42, .62]], ln = async (i, j) => { await line(c, [[X(R[i][0]), Y(R[i][1])], [X(R[j][0]), Y(R[j][1])]], 14); await c.wait(400); }; await c.shot(); await ln(0, 1); await c.shot(); await ln(0, 1); await ln(1, 2); await ln(2, 3); await c.wait(900); await go(c);
  },
  'pipelines': async c => {
    await c.shot(); await c.tap('roll'); await c.wait(900); await c.shot(); await c.wait(1100); await taps(c, ['sw-0', 'sw-1', 'sw-2']); await c.shot(); await c.tap('roll'); await c.wait(1300); await c.shot(); await c.wait(2400); await go(c); await c.shot(); await c.tap('fit'); await c.wait(400); await wr(c, 'new', 'same'); await wr(c, 'sixty-+1', 'sixty-+4'); await go(c); await c.shot(); await c.tap('seed-7'); await c.wait(800); await c.shot(); await c.tap('seed-42'); await c.wait(1100); await go(c);
  },
  'labels': async c => {
    await c.shot(); await wr(c, 'photo-1', 'photo-0'); await taps(c, ['photo-7', 'photo-9']); await go(c); await wr(c, 'miss-new judges', 'miss-clear rules'); await c.shot(); await taps(c, ['noo', 'yes'], 400); await go(c); await c.shot(); for (let i = 0; i < 10; i++) { await c.tap('reveal'); await c.wait(150); if (i === 5) await c.shot(); } await c.wait(600); await wr(c, 'ag-100 %', 'ag-80 %'); await go(c);
    await c.wait(700); await wr(c, 'fine', 'spam'); await c.wait(700); await c.tap('fine'); await c.wait(900); await wr(c, 'spam', 'fine'); await go(c); await c.shot(); for (let i = 0; i < 6; i++) { await c.tap('person-' + i); await c.wait(150); } await c.wait(600); await wr(c, 'use-all six', 'use-only the yeses'); await c.wait(300); await go(c);
  },
  'data-augmentation': async c => {
    await c.shot(); for (let i = 0; i < 6; i++) { await c.tap('fx-' + i); await c.wait(250); if (i === 2) await c.shot(); } await c.wait(800); await wr(c, 'n-6', 'n-7'); await go(c); for (const same of [0, 1, 0, 1]) { await c.shot(); await c.tap('apply'); await c.wait(400); await wr(c, same ? 'other' : 'same', same ? 'same' : 'other', 400); } await go(c);
    await c.shot(); for (let i = 0; i < 4; i++) { await c.tap('pour-dog'); await c.wait(150); } await c.wait(200); await c.shot(); for (let i = 0; i < 7; i++) { await c.tap('pour-cat'); await c.wait(120); } await c.wait(800); await wr(c, 'lab-cat', 'lab-0.7 cat, 0.3 dog'); await c.wait(300); await go(c);
  },
};
