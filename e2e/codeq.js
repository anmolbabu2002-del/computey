// codeq.js <prefix> <w> <h> <part> <parts> [keyboard]   types the answer of every coding question into the editor (codeq.json lists them)
const { start } = require('./lib.js'), fs = require('fs'); const [, , pre, w = 390, h = 844, part = 0, parts = 1, kbh = 0] = process.argv, D = __dirname + '/g/'; fs.mkdirSync(D, { recursive: true });
const all = JSON.parse(fs.readFileSync(__dirname + '/codeq.json', 'utf8')).filter((_, i) => i % parts == part), q = t => `[data-testid="${t}"]`;
(async () => {
  const s = await start({ w: +w, h: +h, state: { onboarded: true, name: 'Sam', settings: { sound: false, haptics: false, dark: part % 2 == 1, calm: true, hearts: true, remind: null } } }), p = s.p, T = ms => p.waitForTimeout(ms); let n = 0, ok = 0;
  await p.waitForFunction(() => globalThis.__computey?.nav.isReady(), null, { timeout: 30000 });
  if (+kbh) await p.evaluate(k => { const v = window.visualViewport; Object.defineProperty(v, 'height', { get: () => window.innerHeight - (document.activeElement?.tagName === 'TEXTAREA' ? k : 0), configurable: true }); }, +kbh);
  const kb = async () => { if (+kbh) { await p.evaluate(() => window.visualViewport.dispatchEvent(new Event('resize'))); await T(120); } };
  for (const c of all) {
    const id = c.id.replace(/[/#]/g, '-');
    try {
      await p.evaluate(m => { __computey.store.setState({ mistakes: [{ id: m, at: Date.now(), n: 1, c: null }], hearts: 5 }); globalThis.__now = undefined; __computey.nav.navigate('Player', { kind: 'mistakes', id: 'x' }); }, c.id);
      await T(250); for (let i = 0; i < 8 && !(await p.$(q('editor'))); i++) { const b = await p.$(q('go')) ?? (await p.$('[role=button] >> text=/Start|go|Begin|Let/')); await b?.click().catch(() => {}); await T(200); }
      await p.waitForSelector(q('editor'), { timeout: 4000 }); await p.locator(q('editor')).click({ force: true }); await T(420); await kb(); if (n % 4 === 0) await p.screenshot({ path: `${D}${pre}-${id}-0.png` });
      const want = [...c.src.matchAll(/\[\[(.*?)\]\]/g)].map(m => m[1]);
      for (let i = 0; i < want.length; i++) { if (i) { await p.locator(q('kb-next')).click(); await T(60); } await p.keyboard.type(want[i], { delay: 6 }); await T(60); }
      await T(80); if (n % 4 === 0) await p.screenshot({ path: `${D}${pre}-${id}-1.png` }); const r = await p.evaluate(() => globalThis.__now?.rep); if (!r?.ok) throw new Error('refused: ' + JSON.stringify(r) + '\n' + await p.locator(q('editor')).inputValue());
      await p.locator(q('go')).click(); await T(100); await kb(); await T(350); if (n % 4 === 0 || (c.runs && !(await p.$(q('out'))))) await p.screenshot({ path: `${D}${pre}-${id}-2.png` }); ok++;
    } catch (e) { await p.screenshot({ path: `${D}${pre}-${id}-fail.png` }); console.log('FAIL', c.id, e.message.slice(0, 400)); }
    n++; await p.evaluate(() => { __computey.nav.reset({ index: 0, routes: [{ name: 'Tabs' }] }); }).catch(() => {}); await T(150);
  }
  console.log(`part ${part}: ${ok} of ${n} ok`); const er = s.errs.filter(e => !/WebSocket|must start with an uppercase|cycle/.test(e)); if (er.length) console.log('ERRORS', [...new Set(er)].slice(0, 6)); await s.close();
})();
