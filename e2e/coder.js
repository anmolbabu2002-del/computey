// coder.js <prefix> <w> <h> <lesson,lesson,...> [keyboard height]   writes the program of a coding lesson key by key, like a person would
const { start } = require('./lib.js'), fs = require('fs'); const [, , pre, w = 390, h = 844, ids = '', kbh = 0] = process.argv, D = __dirname + '/g/'; fs.mkdirSync(D, { recursive: true });
const TASKS = JSON.parse(fs.readFileSync(__dirname + '/tasks.json', 'utf8')), q = t => `[data-testid="${t}"]`;
(async () => {
  const s = await start({ w: +w, h: +h, state: { onboarded: true, name: 'Sam', settings: { sound: false, haptics: false, dark: false, calm: false, hearts: true, remind: null } } }), p = s.p, T = ms => p.waitForTimeout(ms);
  await p.waitForFunction(() => globalThis.__computey?.nav.isReady(), null, { timeout: 30000 });
  const text = () => p.locator(q('editor')).inputValue(), shot = (id, n) => p.screenshot({ path: `${D}${pre}-${id}-${n}.png` });
  const write = async src => { const ls = src.split('\n'); for (let i = 0; i < ls.length; i++) { if (i) await p.keyboard.press('Enter'); const want = ls[i].length - ls[i].trimStart().length; if (!ls[i].trim()) continue; for (let g = 0; g < 8; g++) { const now = await p.evaluate(t => { const e = document.querySelector(t); return e.value.slice(0, e.selectionStart).split('\n').pop(); }, q('editor')); if (now.length > want) await p.keyboard.press('Backspace'); else if (now.length < want) await p.keyboard.type('    '.slice(0, want - now.length)); else break; await T(20); } await p.keyboard.type(ls[i].trim(), { delay: 12 }); await T(20); } };
  for (const id of ids.split(',')) {
    const t = TASKS[id]; const t0 = Date.now();
    try {
      await p.evaluate(i => __computey.nav.navigate('Player', { kind: 'lesson', id: i }), id); const game = await p.waitForSelector(q('board'), { timeout: 1500 }).then(() => true).catch(() => false); await T(game ? 700 : 200); await p.evaluate(g => (g ? __end() : __now.to('make')), game); /* lessons without a game go from their questions to the editor */ await p.waitForSelector(q('coder')); await T(900); const n = id.split('/')[1]; await shot(n, 0);
      if (+kbh) await p.evaluate(k => { const v = window.visualViewport; Object.defineProperty(v, 'height', { get: () => window.innerHeight - (document.activeElement?.tagName === 'TEXTAREA' ? k : 0), configurable: true }); }, +kbh);
      await p.locator(q('run')).click(); await T(700); await shot(n, 1); if (await p.$(q('go'))) throw new Error('solved without typing');
      await p.locator(q('editor')).click({ force: true }); await T(200); if (+kbh) await p.evaluate(() => window.visualViewport.dispatchEvent(new Event('resize'))); await T(250); await p.keyboard.press('Control+a'); await p.keyboard.press('Backspace'); await write(t.sol); await T(150); await shot(n, 2);
      const got = await text(); if (got.trimEnd() !== t.sol) throw new Error('typed text differs:\n' + got + '\n--- wanted\n' + t.sol);
      await p.locator(q('run')).click(); if (+kbh) await p.evaluate(() => window.visualViewport.dispatchEvent(new Event('resize'))); await p.waitForSelector(q('go'), { timeout: 4000 }); await T(900); await shot(n, 3); await p.locator(q('go')).click(); await p.waitForFunction(() => /New sticker|XP earned/.test(document.body.innerText), null, { timeout: 6000 }).catch(() => { throw new Error('no results screen'); });
      const st = await p.evaluate(i => { const x = __computey.store.getState(); return { done: !!x.done[i], mem: Object.keys(x.mem) }; }, id); console.log(`${n}: ${st.done && st.mem.includes(t.c) ? 'ok' : 'NOT RECORDED'} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    } catch (e) { await shot(id.split('/')[1], 'fail'); console.log('FAIL', id, e.message.slice(0, 900)); }
    await p.evaluate(() => { __computey.store.setState({ mem: {}, sinceQuiz: 0 }); __computey.nav.reset({ index: 0, routes: [{ name: 'Tabs' }] }); }).catch(() => {}); await T(400);
  }
  const er = s.errs.filter(e => !/WebSocket|must start with an uppercase|cycle/.test(e)); if (er.length) console.log('ERRORS', [...new Set(er)].slice(0, 6)); await s.close();
})();
