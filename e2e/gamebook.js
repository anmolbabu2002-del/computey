// How a person would play each hand-made lesson.
const ring = (x, y, r, n = 26, sx = 1, sy = 1) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.283) * r * sx, y + Math.sin(i / n * 6.283) * r * sy]);
const go = async c => { await c.see('go', 14000); await c.wait(500); await c.shot(); await c.tap('go'); await c.wait(300); };
module.exports = {
  'rules-vs-examples': async c => {
    await c.tap('rule-0'); await c.wait(1700); await c.shot(); await go(c); await c.tap('rule-2'); await go(c);
    const draw = async k => { await c.see('pad'); await c.wait(250); const b = await c.box('pad'), P = (x, y) => [b.l + x / 100 * b.w, b.t + y / 100 * b.h]; await c.path(k ? ring(b.x, b.y, b.w * .36) : [P(58, 8), P(24, 54), P(46, 54), P(36, 92), P(76, 42), P(52, 42), P(58, 8)], 9, 3); await c.wait(1000); };
    for (const k of [0, 1, 0, 1]) await draw(k); await c.shot(); await go(c); await c.wait(2100);
    await draw(1); await c.see('yes'); await c.wait(400); await c.shot(); await c.tap('yes'); await draw(0); await c.see('yes'); await c.shot(); await c.tap('yes'); await go(c);
    await c.wait(500); await c.drag('job', .74, .68); await c.wait(500); await c.shot(); for (const x of [.26, .74, .26, .74]) { await c.drag('job', x, .68); await c.wait(700); } await go(c);
  },
  'what-a-model-is': async c => {
    for (const n of [3, 1, 10]) if (await c.has('ball-' + n)) { await c.drag('ball-' + n, .5, .2); await c.wait(900); if (n === 3) await c.shot(); await c.wait(1100); }
    for (let i = 0; i < 4; i++) { const b = await c.p.$('[data-testid^="ball-"]'); if (!b) break; await b.click(); await c.wait(2100); }
    await c.see('bet-11'); await c.wait(500); await c.shot(); await c.tap('bet-11'); await c.wait(3200); await c.shot();
    await c.drag('sign-INPUT', .5, .22); await c.wait(300); const b = await c.board(); await c.drag('sign-OUTPUT', .8, .5); await c.wait(500); await go(c);
    await c.wait(400); await c.shot(); for (let i = 0; i < 2; i++) await c.tap('dial-0'); await c.wait(200); await c.shot(); for (let i = 0; i < 2; i++) await c.tap('dial-1'); await go(c);
    for (let i = 0; i < 3; i++) { await c.tap('zoom'); await c.wait(500); } await go(c); await c.tap('dials'); await go(c);
  },
  'training-and-predicting': async c => {
    const b = await c.board(), sx = b.l + b.w * .2, sy = b.t + b.h * .66 - 46; let k = 60;
    const target = await c.p.evaluate(() => 0);
    for (let i = 0; i < 9 && !await c.has('go'); i++) { await c.p.mouse.move(sx, sy); await c.p.mouse.down(); for (let j = 1; j <= 12; j++) { await c.p.mouse.move(sx - k * .55 * j / 12, sy + k * .83 * j / 12); await c.wait(12); } if (!i) await c.shot(); await c.p.mouse.up(); await c.wait(1350); if (i === 1) await c.shot(); const t = await c.say(); if (/too short/.test(t)) k = Math.min(104, k + 8); else if (/too far/.test(t)) k -= 5; await c.wait(500); }
    await go(c); await c.see('bet-yes', 16000); await c.wait(400); await c.shot(); await c.tap('bet-yes'); await go(c); await c.wait(400); await c.shot();
    for (const x of [0, 1, 0, 1]) { await c.tap('stamp-' + x); await c.wait(1900); } await go(c);
  },
  'data-is-everything': async c => {
    const seen = new Set(), t0 = Date.now(); let shots = 0;
    while (!await c.has('go') && Date.now() - t0 < 40000) { const e = await c.p.$('[data-testid="photo-bad"]'); if (e) { const b = await e.boundingBox(); if (b && b.x > 6) { const x = b.x + b.width / 2, y = b.y + b.height / 2; await c.path([[x, y], [x + 6, y - 130]], 30, 6); if (!shots++) await c.shot(); await c.wait(450); } } await c.wait(120); if (Date.now() - t0 > 4000 && shots < 2) { shots++; await c.shot(); } }
    await go(c); await c.wait(1500); await c.shot(); await c.see('go', 15000); await go(c); await c.wait(1300); await c.shot(); await c.see('go', 15000); await go(c); await go(c);
    await c.see('crate-ok'); await c.wait(500); await c.shot(); await c.tap('crate-ok'); await go(c); await go(c);
  },
  'learning-with-answers': async c => {
    for (const bad of [1, 0, 1, 0, 1, 0]) { await c.see('swipe'); await c.wait(450); const b = await c.box('swipe'); await c.p.mouse.move(b.x, b.y); await c.p.mouse.down(); for (let j = 1; j <= 8; j++) { await c.p.mouse.move(b.x + (bad ? -1 : 1) * 22 * j, b.y + 2 * j); await c.wait(10); } if (bad && !c._s) { c._s = 1; await c.shot(); } await c.p.mouse.up(); await c.wait(650); }
    await c.see('word-free'); await c.wait(500); await c.shot(); for (const x of ['free', 'now', 'won']) { await c.tap('word-' + x); await c.wait(300); } await go(c); await c.wait(1200); await c.shot(); await c.see('go', 16000); await go(c);
    await c.wait(500); await c.shot(); const b = await c.board(); await c.drag('tag-FEATURES', .35, .42); await c.drag('tag-LABEL', .72, .54); await go(c); await c.wait(600); await c.shot(); await c.tap('pile-ok0'); await c.tap('pile-ok2'); await go(c);
  },
  'number-or-category': async c => {
    await go(c); const f = async () => { for (let i = 0; i < 40; i++) { if (await c.has('go')) return; const num = await c.has('drop-num'), t = num ? 'drop-num' : 'drop-cat'; if (!num && !await c.has(t)) { await c.wait(150); continue; } const b = await c.box(t); if (b.y < 90) { await c.wait(200); continue; } if (!c._f) { c._f = 1; await c.shot(); } await c.path([[b.x, b.y], [b.x + (num ? -70 : 70), b.y + 4]], 14, 5); await c.wait(500); } }; await f(); await go(c); await c.wait(900); await c.shot(); await f(); await go(c);
  },
  'finding-hidden-groups': async c => {
    const b = await c.board(), top = 88, bh = b.h - top - 84, P = (x, y) => [b.l + x * b.w, b.t + top + y * bh]; await c.see('field');
    const loop = async (x, y, rx, ry) => { const [a, d] = P(x, y); await c.path(ring(a, d, 1, 30, rx * b.w, ry * bh), 9, 3); await c.wait(900); };
    await loop(.25, .25, .23, .24); await c.shot(); await loop(.8, .3, .2, .25); await loop(.4, .77, .27, .22); await go(c); await c.wait(1200); await go(c); await c.wait(1500); await c.shot(); await c.see('go', 12000); await go(c); await c.see('odd'); await c.wait(500); await c.shot(); await c.tap('odd'); await go(c); for (let i = 0; i < 2; i++) { await c.see('say-ok'); await c.wait(400); await c.shot(); await c.tap('say-ok'); await c.wait(500); } await go(c);
  },
  'treats-and-trials': async c => {
    await go(c); const t0 = Date.now(); let k = 0;
    while (!await c.has('why-ok') && Date.now() - t0 < 60000) { const sit = await c.p.evaluate(() => { const r = [...document.querySelectorAll('div')].find(e => e.textContent === 'Sit' && !e.children.length); return r && getComputedStyle(r).color === 'rgb(255, 255, 255)'; }); if (sit) { const b = await c.box('treat'); await c.p.mouse.click(b.x, b.y, { delay: 30 }); if (k++ < 2) { await c.wait(200); await c.shot(); } await c.wait(1300); } else await c.wait(110); }
    await c.wait(400); await c.shot(); await c.tap('why-ok'); await go(c); await c.wait(400); await c.tap('hide-5'); await c.wait(1700); await c.shot(); await c.see('go', 9000); await go(c); await c.wait(600); await c.shot(); await c.wait(2200); for (const i of [1, 2]) { await c.tap('hide-' + i); await c.wait(1800); await c.shot(); await c.wait(1900); } await c.see('self-ok'); await c.wait(300); await c.shot(); await c.tap('self-ok'); await go(c);
  },
  'ai-ml-and-deep-learning': async c => {
    await c.wait(500); const b0 = await c.board(), S = Math.min(b0.h * .42, 260), by = b0.h * .8; await c.drag('doll-2', .28, .7); await c.wait(500); await c.shot(); await c.drag('doll-2', b0.l + .63 * b0.w, b0.t + by - S * .35, true); await c.wait(900); await c.shot(); await c.drag('doll-1', b0.l + .28 * b0.w, b0.t + by - S * .5, true); await c.wait(800); await go(c); await c.wait(400);
    const R = Math.min(b0.w * .46, b0.h * .29), cy = (b0.h > 640 ? 132 : 104) + R, Y = [cy - R * .72, cy - R * .12, cy + R * .55]; for (const r of [0, 1, 2, 2, 0]) { await c.drag('thing', b0.l + b0.w / 2, b0.t + Y[r], true); await c.wait(500); await c.shot(); await c.wait(400); } await go(c);
  },
  'the-ml-workflow': async c => {
    for (const i of [0, 1, 3, 2, 4, 5, 6]) { await c.tap('st-' + i); await c.wait(120); } await go(c); await c.wait(2300); await c.shot(); await c.wait(2200); await c.shot(); for (const i of [2, 3, 4, 5, 6]) if (await c.has('st-' + i)) { await c.tap('st-' + i); await c.wait(120); } await go(c); await c.wait(1200); await c.shot(); await c.see('go', 9000); await go(c); await go(c); await c.wait(300); await c.shot(); await c.tap('slot-3'); await c.wait(400); await c.tap('slot-2'); await c.wait(500); await c.shot(); await c.tap('fair-ok'); await go(c);
  },
  'when-ml-fails': async c => {
    await c.wait(1300); await go(c); await go(c); await c.see('rub'); await c.wait(500); const b = await c.box('rub'); const pts = []; for (let i = 0; i < 6; i++) pts.push([b.l + 12 + (i % 2) * (b.w - 24), b.t + 12 + i * (b.h - 24) / 5], [b.l + 12 + ((i + 1) % 2) * (b.w - 24), b.t + 12 + i * (b.h - 24) / 5]); await c.path(pts.slice(0, 5), 14, 4); await c.shot(); await c.path(pts, 14, 4); await go(c); await c.see('bg-snow'); await c.wait(400); await c.shot(); await c.tap('bg-snow'); await c.wait(300); await c.tap('bg-beach'); await go(c); await c.wait(400); await c.shot(); await c.tap('pick-no0'); await c.wait(300); for (const i of [1, 2, 4]) { await c.tap('pick-ok' + i); await c.wait(300); } await go(c); await c.wait(400); await c.shot(); await c.tap('ship-ok'); await go(c);
  },
  'the-1-rule': async c => {
    await c.tap('chip-11'); await c.see('hold'); await c.wait(400); const b = await c.box('hold'); await c.p.mouse.move(b.x, b.y); await c.p.mouse.down(); await c.wait(3000); await c.shot(); await c.wait(3500); await c.shot(); for (let i = 0; i < 20 && !await c.has('go'); i++) await c.wait(500); await c.p.mouse.up(); await c.wait(900); await go(c); await c.wait(300); await go(c);
    for (let k = 0; k < 4; k++) { for (let i = 0; i < 200; i++) { const f = await c.p.evaluate(() => { const e = [...document.querySelectorAll('div')].find(x => x.textContent === '💡' && !x.children.length); return e ? e.getBoundingClientRect().top : 0; }); const o = await c.board(), top = o.t + o.h * .24, bot = o.t + o.h * .84; if ((f + 20 - top) / (bot - top) > .62) break; await c.wait(40); } await c.p.mouse.click(+c.W / 2, 300, { delay: 30 }); await c.wait(400); if (k < 2) await c.shot(); await c.wait(700); if (await c.has('go') && k < 3) { await c.tap('go'); k--; } }
    await go(c);
  },
};
