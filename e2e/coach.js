// coach.js <part> <parts>: in every goal activity, fiddle a little like a lost beginner, then use hint and "show me how". It must end in a win.
const { start } = require('./lib');
(async () => { const [part, parts] = process.argv.slice(2, 4).map(Number), only = process.argv[4] && new RegExp(process.argv[4]);
  const { p, errs, close } = await start({ state: { onboarded: true, name: 'Sam', settings: { sound: false, haptics: false, dark: false, calm: true, hearts: true, remind: null } }, w: 390, h: 1100 });
  await p.waitForFunction(() => globalThis.__computey?.nav.isReady(), null, { timeout: 30000 });
  const all = (await p.evaluate(() => { const G = globalThis.__computey.GOALS; return __computey.LESSONS.flatMap(l => l.steps.filter(s => s.k === 'lab' && G.has(s.id2)).map(s => [s.id, s.id2])); })).filter((_, i) => i % parts === part).filter(x => !only || only.test(x.join(' ')));
  const state = () => p.evaluate(() => /tripped over/.test(document.body.innerText) ? 'CRASH' : /READY-OK/.test(document.body.innerText) ? 'OK' : 'WAIT'), tid = async t => { const e = await p.$(`[data-testid="${t}"]`); if (!e) return false; await e.click({ timeout: 1500, force: true }).catch(() => {}); return true; };
  let ok = 0, early = 0; const tips = {}, skip = {}; for (const [id, kind] of all) {
    await p.evaluate(i => __computey.nav.navigate('Stage', { id: i, seed: 3 }), id); await p.waitForTimeout(150); let st = await state(); if (st === 'OK') { console.log('ALREADY WON', id, kind); continue; }
    for (let k = 0; k < 7 && st === 'WAIT' && !await p.$('[data-testid=hint]'); k++) { const bs = await p.$$eval('[role=slider]', es => es.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })); if (!bs.length) break; const b = bs[k % bs.length]; await p.mouse.click(b[0] + b[2] * (.1 + .8 * ((k * .37 + .13) % 1)), b[1] + b[3] - 19); await p.waitForTimeout(30); st = await state(); }
    if (st === 'OK') { early++; ok++; continue; }
    if (await tid('hint')) await p.waitForTimeout(80); const t = await p.evaluate(() => { const e = document.querySelector('[data-testid="show-me"]'); return e ? [e.textContent, e.parentElement.textContent] : null; });
    if (!t) { (skip[kind] ??= []).push(id); continue; } if (/Skip/.test(t[0])) { (skip[kind + ' SKIP'] ??= []).push(id); continue; }
    tips[kind] = t[1]; await tid('show-me'); await p.waitForTimeout(1700); st = await state(); if (st === 'OK') ok++; else console.log('NOT WON', id, kind, t[1]);
  }
  console.log(`part ${part}: ${ok}/${all.length} won (${early} by luck)`, JSON.stringify(tips)); console.log('NO COACH', JSON.stringify(skip)); console.log([...new Set(errs)].filter(e => !/websocket|HMR|lowercase|uppercase/i.test(e)).slice(0, 6).join('\n')); await close();
})().catch(e => { console.error(e); process.exit(1); });
