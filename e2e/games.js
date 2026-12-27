// games.js <prefix> <w> <h> <id,id,...> [dark]   plays hand-made lessons with real gestures and photographs each scene
const { start } = require('./lib.js'); const [, , pre, w = 390, h = 844, ids = '', dark] = process.argv; const D = process.env.SHOTS || require('path').join(require('os').tmpdir(), 'computey-shots/'); require('fs').mkdirSync(D, { recursive: true });
const G = {};
const T = async (p, ms) => p.waitForTimeout(ms);
(async () => {
  const s = await start({ w: +w, h: +h, state: { onboarded: true, name: 'Sam', settings: { sound: false, haptics: false, dark: !!dark, calm: false, hearts: true, remind: null } } }), p = s.p;
  await p.waitForFunction(() => globalThis.__computey?.nav.isReady(), null, { timeout: 30000 });
  let n = 0, cur = '';
  const q = t => `[data-testid="${t}"]`;
  const c = {
    p, W: +w, H: +h, wait: ms => T(p, ms),
    shot: async () => { await p.screenshot({ path: `${D}${pre}-${cur}-${String(n++).padStart(2, '0')}.png` }); },
    see: (t, ms = 9000) => p.waitForSelector(q(t), { timeout: ms }).then(() => true).catch(() => { throw new Error(`${cur}: never saw ${t}`); }),
    has: async t => !!(await p.$(q(t))),
    tap: async (t, ms = 9000) => { await c.see(t, ms); await T(p, 260); await p.locator(q(t)).first().click({ timeout: 4000, force: true }); },
    box: async t => { const b = await p.locator(q(t)).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height, l: b.x, t: b.y }; },
    board: () => c.box('board'),
    path: async (pts, step = 10, hold = 4) => { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], k = Math.max(1, Math.round(Math.hypot(x - a, y - b) / step)); for (let j = 1; j <= k; j++) { await p.mouse.move(a + (x - a) * j / k, b + (y - b) * j / k); await T(p, hold); } } await p.mouse.up(); },
    // drag something to a spot given in board fractions
    drag: async (t, fx, fy, abs) => { await c.see(t); await T(p, 350); const b = await c.box(t), o = await c.board(); await c.path([[b.x, b.y], abs ? [fx, fy] : [o.l + fx * o.w, o.t + fy * o.h]], 14, 6); await T(p, 120); },
    say: () => p.evaluate(() => [...document.querySelectorAll('[aria-live=polite]')].map(e => e.textContent).join(' | ')),
  };
  // plays a game that knows its own solution: one wrong move per scene, then the right ones
  const move = async m => { if (!(await c.has(m.id))) throw new Error('no ' + m.id); if (m.dx === undefined && m.id !== 'chart') { await p.locator(q(m.id)).first().click({ timeout: 4000, force: true }); return; } const b = await c.box(m.id), o = await c.board(); if (m.id === 'chart') await c.path([[o.l + m.x, o.t + m.y], [o.l + m.x + 1, o.t + m.y]], 5, 5); else await c.path([[b.x, b.y], [b.x + m.dx, b.y + m.dy]], 16, 5); };
  const auto = async () => { const t1 = Date.now(); let last = -1, k = 0, dull = 0; while (Date.now() - t1 < 75000) { const r = await p.evaluate(() => { const a = __computey.robot, h = i => !!document.querySelector(`[data-testid="${i}"]`); return { n: a.n, s: a.step, b: a.bad, last: a.last, go: h('go'), board: h('board') }; }); if (!r.board) return; if (r.go) { await T(p, 420); await c.shot(); await c.tap('go'); await T(p, 420); dull = 0; if (r.last) return; continue; } if (r.n !== last) { last = r.n; k = 0; await T(p, 450); if (r.b) { await c.shot(); await move(r.b); await T(p, 700); await c.shot(); await T(p, r.b.id.startsWith('lane') ? 1900 : 500); } else await c.shot(); continue; } if (r.s) { await move(r.s); dull = 0; if (++k === 3) { await T(p, 120); await c.shot(); } await T(p, r.s.dx === undefined ? 130 : 420); } else { await T(p, 160); if (++dull > 60) throw new Error(cur + ': stuck'); } } throw new Error(cur + ': never ended'); };
  c.auto = auto;
  const res = { push: x => console.log(x) };
  for (const id of ids.split(',')) {
    cur = id; n = 0; const t0 = Date.now();
    try {
      await p.evaluate(i => { const l = __computey.LESSONS.find(x => x.id.endsWith('/' + i)); __computey.nav.navigate('Player', { kind: 'lesson', id: l.id }); }, id);
      await c.see('board'); await T(p, 900); await c.shot(); const book = { ...require('./gamebook.js'), ...require('./gamebook2.js'), ...require('./gamebook3.js'), ...require('./gamebook4.js'), ...require('./gamebook5.js'), ...require('./gamebook6.js'), ...require('./gamebook7.js'), ...require('./gamebook8.js'), ...require('./gamebook9.js'), ...require('./gamebook10.js'), ...require('./gamebook11.js'), ...require('./gamebook12.js'), ...require('./gamebook13.js'), ...require('./gamebook14.js'), ...require('./gamebook15.js'), ...require('./gamebook16.js'), ...require('./gamebook-more.js') }; await (book[id] ? book[id](c) : auto());
      if (await p.waitForSelector('[data-testid="coder"],[data-testid="nblab"],[data-testid="termlab"],[data-testid="sqllab"]', { timeout: 900 }).then(() => true).catch(() => false)) await p.evaluate(() => __end()); // the real tools have their own players
      await p.waitForFunction(() => /New sticker|XP earned/.test(document.body.innerText), null, { timeout: 6000 }).catch(() => { throw new Error(id + ': no results screen'); });
      await T(p, 1300); await c.shot();
      const r = await p.evaluate(i => { const st = __computey.store.getState(), l = __computey.LESSONS.find(x => x.id.endsWith('/' + i)); return { done: !!st.done[l.id], miss: l.concepts.filter(k => !st.mem[k]), best: st.done[l.id]?.best, book: st.mistakes.filter(m => m.id.startsWith('~')).length }; }, id);
      res.push(`${id}: ${r.done ? 'ok' : 'NOT DONE'} ${((Date.now() - t0) / 1000).toFixed(0)}s best ${r.best?.toFixed(2)}${r.miss.length ? ' MISSING ' + r.miss : ''}${r.book ? ' BADBOOK' : ''}`);
      await p.evaluate(() => { __computey.store.setState({ mem: {}, sinceQuiz: 0 }); __computey.nav.reset({ index: 0, routes: [{ name: 'Tabs' }] }); }); await T(p, 500);
    } catch (e) { await c.shot(); res.push('FAIL ' + e.message.split('\n')[0] + ' :: ' + (await c.say().catch(() => ''))); await p.evaluate(() => { __computey.store.setState({ mem: {} }); __computey.nav.reset({ index: 0, routes: [{ name: 'Tabs' }] }); }).catch(() => {}); await T(p, 600); }
  }
   const er = s.errs.filter(e => !/WebSocket|must start with an uppercase|cycle/.test(e)); if (er.length) console.log('ERRORS', [...new Set(er)].slice(0, 6)); await s.close();
})();
