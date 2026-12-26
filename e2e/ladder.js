// Misses one question every single time and watches what the app does; then uses the lab helpers.
const { start } = require('./lib.js');
(async () => { const s = await start({ w: 390, h: 844, state: { onboarded: true, name: 'Sam', settings: { sound: false, haptics: false, dark: false, calm: false, hearts: true, remind: null } } }), p = s.p, D = require('path').join(require('os').tmpdir(), 'computey-ladder-'); let n = 0;
  const shot = () => p.screenshot({ path: `${D}lad-x-${String(n++).padStart(2, '0')}.png` }), tid = async t => { const e = await p.$(`[data-testid="${t}"]`); if (!e) return false; await e.click({ timeout: 1500, force: true }).catch(() => {}); return true; };
  await p.waitForFunction(() => globalThis.__computey?.nav.isReady()); const id = await p.evaluate(() => { const L = __computey.LESSONS, i = L.findIndex((l, j) => j > 12 && l.steps.some(s => s.k === 'mc' && s.c)); __computey.nav.navigate('Player', { kind: 'lesson', id: L[i].id }); return L[i].id; });
  await p.waitForTimeout(800); let target = null; const log = [];
  for (let k = 0; k < 60; k++) {
    const q = await p.evaluate(() => { const n = globalThis.__now; if (/XP earned|New sticker/.test(document.body.innerText)) return { end: true }; return n?.it ? { k: n.it.step.k, uid: n.it.uid, tries: n.it.tries || 0, phase: n.phase, title: n.it.step.title, a: n.it.step.a?.length, hearts: __computey.store.getState().hearts, at: n.at } : null; });
    if (!q) { await p.waitForTimeout(100); continue; } if (q.end) { log.push('END'); break; }
    if (q.k === 'learn') { if (q.title === 'Let’s look again') { log.push('CARD AGAIN'); await p.waitForTimeout(500); await shot(); } await tid('go'); await p.waitForTimeout(120); continue; }
    if (q.phase === 'told') { await tid('go'); await p.waitForTimeout(120); continue; }
    if (q.k === 'mc' && !target) target = q.uid;
    if (target && q.uid.startsWith(target) && q.k === 'mc') { await p.waitForTimeout(500); await shot(); await tid('opt'); await p.waitForTimeout(150); await tid('go'); await p.waitForTimeout(600); await shot(); log.push(`miss try ${q.tries} of ${q.a} choices, hearts ${await p.evaluate(() => __computey.store.getState().hearts)}, "${(await p.evaluate(() => [...document.querySelectorAll('[aria-live=polite]')].map(e => e.textContent.slice(0, 60)).join('|')))}"`); await tid('go'); await p.waitForTimeout(150); continue; }
    await p.evaluate(() => globalThis.__now.skip()); await p.waitForTimeout(80);
  }
  console.log(id, '\n' + log.join('\n')); await p.waitForTimeout(900); await shot();
  // a goal lab: hints, then "show me how", then it completes by itself
  for (const kind of ['fitline', 'dial', 'eigen', 'normal']) {
    const l = await p.evaluate(k => { const s = __computey.LESSONS.flatMap(l => l.steps).find(s => s.k === 'lab' && s.id2 === k); if (s) { __computey.nav.reset({ index: 0, routes: [{ name: 'Tabs' }] }); setTimeout(() => __computey.nav.navigate('Player', { kind: 'lesson', id: s.id.split('#')[0] }), 50); } return s?.id; }, kind); if (!l) { console.log('no', kind); continue; }
    await p.waitForTimeout(500); for (let k = 0; k < 30; k++) { const q = await p.evaluate(() => globalThis.__now?.it && { k: __now.it.step.k, id: __now.it.step.id, phase: __now.phase }); if (q?.k === 'lab' && q.id === l) break; if (q && q.k !== 'learn') await p.evaluate(() => __now.skip()); await p.waitForTimeout(40); await tid('go'); await p.waitForTimeout(70); }
    await p.waitForTimeout(500); const btn = await p.evaluate(() => document.querySelector('[data-testid=go]')?.textContent); let h = 0; while (!await p.$('[data-testid=show-me]') && h < 5) { if (!await tid('hint')) break; h++; await p.waitForTimeout(250); } await shot(); const had = await tid('show-me'); await p.waitForTimeout(2600); await shot(); console.log(kind, l, 'button', btn, 'hints', h, 'show-me', had, await p.evaluate(() => __now.phase + ' ' + JSON.stringify(__now.rep)));
  }
  console.log(s.errs.filter(e => !/WebSocket|uppercase/.test(e)).slice(0, 4)); await s.close(); })();
