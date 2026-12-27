// bench.js <prefix> <w> <h> <lesson,lesson,...> [keyboard height]   solves notebook, terminal and database lessons by typing, like a person would
const { start } = require('./lib.js'), fs = require('fs'); const [, , pre, w = 390, h = 844, ids = '', kbh = 0] = process.argv, D = __dirname + '/g/'; fs.mkdirSync(D, { recursive: true });
const BENCH = JSON.parse(fs.readFileSync(__dirname + '/bench.json', 'utf8')), q = t => `[data-testid="${t}"]`;
(async () => {
  const s = await start({ w: +w, h: +h, state: { onboarded: true, name: 'Sam', settings: { sound: false, haptics: false, dark: false, calm: false, hearts: true, remind: null } } }), p = s.p, T = ms => p.waitForTimeout(ms);
  await p.waitForFunction(() => globalThis.__computey?.nav.isReady(), null, { timeout: 30000 }); if (+kbh) await p.evaluate(k => { const v = window.visualViewport, on = () => /TEXTAREA|INPUT/.test(document.activeElement?.tagName ?? ''); Object.defineProperty(v, 'height', { get: () => window.innerHeight - (on() ? k : 0), configurable: true }); for (const e of ['focusin', 'focusout']) document.addEventListener(e, () => setTimeout(() => v.dispatchEvent(new Event('resize')), 30)); }, +kbh);
  const caretCol = () => p.evaluate(() => { const e = document.activeElement; return e.value.slice(0, e.selectionStart).split('\n').pop().length; });
  const write = async src => { const ls = src.replace(/\n$/, '').split('\n'); for (let i = 0; i < ls.length; i++) { if (i) await p.keyboard.press('Enter'); const want = ls[i].length - ls[i].trimStart().length; if (!ls[i].trim()) continue; for (let g = 0; g < 10; g++) { const now = await caretCol(); if (now > want) await p.keyboard.press('Backspace'); else if (now < want) await p.keyboard.type('    '.slice(0, want - now)); else break; await T(20); } await p.keyboard.type(ls[i].trim(), { delay: 9 }); await T(20); } };
  const at = () => p.evaluate(() => [...document.querySelectorAll('[data-testid="nblab"],[data-testid="termlab"]')].length ? document.body.innerText.length : -1);
  for (const id of ids.split(',')) {
    const t = BENCH[id], n = id.split('/')[1], shot = k => p.screenshot({ path: `${D}${pre}-${n}-${k}.png` }), t0 = Date.now(); let step = 0; void at;
    try {
      await p.evaluate(i => __computey.nav.navigate('Player', { kind: 'lesson', id: i }), id); await p.waitForSelector(q('board')); await T(700); await p.evaluate(() => __end()); await p.waitForSelector(q({ nb: 'nblab', term: 'termlab', sql: 'sqllab' }[t.kind])); await T(800); await shot(0);
      for (step = 1; step <= t.steps.length; step++) {
        const x = t.steps[step - 1];
        if (t.kind === 'sql') { await p.locator(q('sqled')).click({ force: true }); await T(120); await p.keyboard.press('Control+a'); await p.keyboard.press('Backspace'); await write(x.sol); await T(120); await shot(step + 'a'); await p.locator(q('run')).first().click(); await T(500); }
        else if (t.kind === 'nb') {
          if (x.restart) { await p.locator(q('kb-restart')).click(); await T(300); }
          if (x.all) { await p.locator(q('run-all')).click(); await T(1500); } else if (x.cell !== undefined) { await p.locator(q('cell-run')).nth(x.cell).click(); await T(700); }
          else { let last = p.locator('[data-testid^="cell-c"]').last(); if ((await last.inputValue()).trim()) { await p.locator(q('end-code')).click(); await T(250); last = p.locator('[data-testid^="cell-c"]').last(); } await last.scrollIntoViewIfNeeded(); await last.click({ force: true }); await T(200); await write(x.sol); await T(120); await shot(step + 'a'); const got = await last.inputValue(); if (got.trimEnd() !== x.sol) throw new Error('typed text differs:\n' + got + '\n--- wanted\n' + x.sol); const cells = p.locator(q('cell-run')); await cells.nth(await p.evaluate(() => { const a = document.activeElement, all = [...document.querySelectorAll('[data-testid^="cell-c"]')]; return all.indexOf(a); })).click(); await T(800); }
        } else {
          for (const [f, src] of Object.entries(x.files ?? {})) { await p.locator(q('term-in')).click({ force: true }); await p.keyboard.type('nano ' + f, { delay: 8 }); await p.keyboard.press('Enter'); await p.waitForSelector(q('file-in')); await T(350); await p.locator(q('file-in')).click({ force: true }); await T(150); await p.keyboard.press('Control+a'); await p.keyboard.press('Backspace'); await write(src); await T(100); await shot(step + 'f'); await p.locator(q('file-done')).click(); await T(450); }
          for (const c of x.cmds) { await p.locator(q('term-in')).click({ force: true }); await p.keyboard.type(c, { delay: 8 }); await T(60); if (c === x.cmds[0]) await shot(step + 'a'); await p.keyboard.press('Enter'); await T(350); }
        }
        await T(350); await shot(step); const done = await p.evaluate(() => document.querySelectorAll('[data-testid="bulb"]').length === 0); if (step === t.steps.length && !done) throw new Error('not finished after the last step');
        const say = await p.evaluate(() => document.querySelector('[data-testid="tip"]')?.innerText ?? ''); if (say) throw new Error('the guide complains: ' + say);
      }
      await p.waitForSelector(q('go'), { timeout: 3000 }); await T(500); await shot('end'); await p.locator(q('go')).click(); await p.waitForFunction(() => /New sticker|XP earned/.test(document.body.innerText), null, { timeout: 6000 }).catch(() => { throw new Error('no results screen'); });
      const st = await p.evaluate(i => { const x = __computey.store.getState(); return { done: !!x.done[i], mem: Object.keys(x.mem) }; }, id), lost = t.ideas.filter(c => !st.mem.includes(c)); console.log(`${n}: ${st.done && !lost.length ? 'ok' : 'NOT RECORDED ' + lost} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    } catch (e) { await shot('fail'); console.log('FAIL', id, 'step', step, e.message.slice(0, 700)); }
    await p.evaluate(() => { __computey.store.setState({ mem: {}, sinceQuiz: 0 }); __computey.nav.reset({ index: 0, routes: [{ name: 'Tabs' }] }); }).catch(() => {}); await T(400);
  }
  const er = s.errs.filter(e => !/WebSocket|must start with an uppercase|cycle/.test(e)); if (er.length) console.log('ERRORS', [...new Set(er)].slice(0, 6)); await s.close();
})();
