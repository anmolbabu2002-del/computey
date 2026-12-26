// node play.js <part> <parts> <every> <seconds> [regex] [width] [kind]
// Plays whole sessions in the real Player, missing about 1 answer in 7 on purpose.
const { start } = require('./lib');
const solve = require('./solvers'), explore = require('./explore');

const [part, parts, every, secs] = process.argv.slice(2, 6).map(Number);
const rx = new RegExp(process.argv[6] || '.');
const width = Number(process.argv[7] || 390);
const mode = process.argv[8] || 'lesson';
const T0 = Date.now();

async function main() {
  const settings = { sound: false, haptics: false, dark: part % 2 === 1, calm: true, hearts: true, remind: null };
  const { p, errs, close } = await start({ state: { onboarded: true, name: 'Sam', gems: 900000, settings }, w: width, h: 1200 });
  await p.waitForFunction(() => globalThis.__computey?.nav.isReady(), null, { timeout: 30000 });

  let seed = 11 + part;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const S = { played: 0, failed: 0, left: 0, steps: 0, wrong: 0, flash: 0, labs: 0, stuck: [], labfail: [], kinds: {}, over: new Set() };

  const now = () => p.evaluate(() => {
    const n = globalThis.__now, text = document.body.innerText;
    if (!n || !n.it) return null;
    return { k: n.it.step.k, step: JSON.parse(JSON.stringify(n.it.step)), rep: n.rep, tries: n.it.tries || 0, phase: n.phase, at: n.at, flash: !!n.it.flash, broke: text.includes('out of hearts'), body: text.includes('fell off my desk') };
  });
  const tid = async t => {
    const e = await p.$(`[data-testid="${t}"]`);
    if (!e) return false;
    try { await e.click({ timeout: 1500 }); return true; } catch { return false; }
  };
  const every1 = async t => { for (const e of await p.$$(`[data-testid="${t}"]`)) await e.click({ timeout: 1500 }).catch(() => {}); };
  const byText = words => p.evaluate(ws => {
    const b = [...document.querySelectorAll('[role=button]')].find(e => e.offsetParent && ws.some(w => e.textContent.includes(w)));
    if (b) b.click();
    return !!b;
  }, words);
  const over = () => p.evaluate(() => {
    const W = innerWidth, out = [];
    document.querySelectorAll('div').forEach(e => {
      if (e.children.length || !e.textContent.trim() || !e.offsetParent) return;
      const r = e.getBoundingClientRect();
      if (!r.width || (r.right <= W + 2 && r.left >= -2)) return;
      let q = e.parentElement, scrolls = false;
      while (q) { if (['auto', 'scroll'].includes(getComputedStyle(q).overflowX)) { scrolls = true; break; } q = q.parentElement; }
      if (!scrolls) out.push(e.textContent.slice(0, 40));
    });
    return out.slice(0, 2);
  });
  const ended = () => p.evaluate(() => /XP earned|New sticker/.test(document.body.innerText));

  async function answer(n, miss, id) {
    const s = n.step;
    if (n.k === 'mc' || n.k === 'tf' || n.k === 'bug') return tid(miss ? 'opt' : 'opt-right');
    if (n.k === 'multi') { await every1('opt-right'); if (miss) await tid('opt'); return; }
    if (n.k === 'code') { // typed into the real editor, gap by gap
      const want = [...s.src.matchAll(/\[\[(.*?)\]\]/g)].map(m => m[1]); if (miss) want[0] = s.no[0];
      const ed = p.locator('[data-testid="editor"]').last(); await ed.click({ force: true }); 
      for (const t of want) { await ed.evaluate(e => { const i = e.value.indexOf('____'); e.focus(); e.setSelectionRange(i, i + 4); document.dispatchEvent(new Event('selectionchange')); }); await p.waitForTimeout(140); await p.keyboard.type(t, { delay: 4 }); await p.waitForTimeout(30); }
      return;
    }
    if (n.k === 'fill') {
      const want = [...s.q.matchAll(/\[\[(.*?)\]\]/g)].map(m => m[1]);
      if (miss) want[0] = s.no[0];
      for (const t of want) await tid('tok-' + t.split('\\').join('\\\\').split('"').join('\\"'));
      return;
    }
    if (n.k === 'num') {
      const v = miss ? String(Math.round(s.a) + 3) : String(+(+s.a).toFixed(6));
      for (const c of v.replace('-', '\u2212')) await tid('key-' + c);
      return;
    }
    if (n.k === 'match') {
      if (miss) for (let q = 0; q < 2; q++) { await tid('m0-0'); await tid('m1-1'); await p.waitForTimeout(520); }
      for (let q = 0; q < s.pairs.length; q++) { await tid('m0-' + q); await tid('m1-' + q); }
      await p.waitForTimeout(330);
      return;
    }
    if (n.k === 'order') {
      const o = s.items.map((_, q) => q);
      if (miss) o.reverse();
      for (const q of o) await tid('ord-' + q);
      return;
    }
    if (n.k === 'sort') {
      for (let q = 0; q < 12; q++) {
        const c = await p.$$eval('[data-testid^="cur-"]', e => (e[0] ? e[0].dataset.testid.slice(4) : null));
        if (c === null) return;
        await tid('grp-' + (miss ? (Number(c) + 1) % 2 : c));
      }
      return;
    }
    if (n.k === 'lab') {
      S.labs++; await p.waitForTimeout(420);
      const st = async () => {
        const r = await p.evaluate(() => (globalThis.__now.phase === 'told' ? { ready: true, ok: true } : globalThis.__now.rep));
        return r.ready ? (r.ok ? 'OK' : 'NO') : 'WAIT';
      };
      const helped = rnd() < .25; if (helped) { for (let q = 0; q < 6 && await st() !== 'OK'; q++) { if (await tid('show-me')) { S.shown = (S.shown || 0) + 1; await p.waitForTimeout(1500); break; } if (!await tid('hint')) break; S.hints = (S.hints || 0) + 1; await p.waitForTimeout(60); } if (await st() === 'OK') return; }
      await solve(p, s.id, s.id2, st).catch(e => S.labfail.push(`${id} ${s.id2} ${e.message.slice(0, 80)}`));
      await p.waitForTimeout(40);
      const r = await explore(p, st);
      if (r !== 'OK') S.labfail.push(`${id} ${s.id2} ${r}`);
    }
  }

  async function play(id, i, kind) {
    await p.evaluate(([i, kind, id]) => {
      const { store, LESSONS, nav } = globalThis.__computey, D = 864e5, t = Date.now(), done = {}, mem = {};
      LESSONS.slice(0, i).forEach((l, j) => {
        done[l.id] = { n: 1, best: 1, at: t };
        l.concepts.forEach((c, k) => { mem[c] = { s: 30, d: 5, at: t - ((j * 3 + k) % 9) * D, reps: 2, lapses: 0, born: t - 40 * D }; });
      });
      globalThis.__now = undefined;
      store.setState({ done, mem, sinceQuiz: 0, hearts: 5, heartsAt: t });
      nav.navigate('Player', { kind, id });
    }, [i, kind, id]);
    await p.waitForTimeout(260);
    if (kind !== 'lesson') { await byText(['Fight!', 'ready!', 'Start the clock', 'Bring it on!', 'Test me!', 'Begin', 'Start', 'Let’s go', 'Go!']); await p.waitForTimeout(150); }

    for (let g = 0; g < 90; g++) {
      if (await ended()) break;
      const n = await now();
      if (!n) { await p.waitForTimeout(80); continue; }
      if (n.body) S.stuck.push(`BROKEN CARD ${id}#${n.at}`);
      if (n.broke) { await byText(['Refill for']); await p.waitForTimeout(350); continue; }
      (await over()).forEach(x => S.over.add(`${id}#${n.at} ${n.k} ${n.phase}: ${x}`));
      if (n.phase === 'told' || n.k === 'learn') { if (n.k === 'learn') { S.steps++; S.kinds.learn = (S.kinds.learn || 0) + 1; } await tid('go'); await p.waitForTimeout(30); continue; }
      const miss = n.k !== 'lab' && rnd() < (n.tries ? 0.5 : 0.14) && !(n.k === 'fill' && !n.step.no.length) && !(n.k === 'code' && !n.step.no.length);
      S.steps++; S.kinds[n.k] = (S.kinds[n.k] || 0) + 1;
      if (n.flash) S.flash++;
      if (miss) S.wrong++; if (n.tries === 1) S.again = (S.again || 0) + 1; if (n.tries === 2) S.third = (S.third || 0) + 1; if (n.tries > 2) S.stuck.push('TOO MANY TRIES ' + id);
      await answer(n, miss, id);
      await p.waitForTimeout(n.k === 'lab' ? 1300 : 20);
      const r = await now();
      if (r && r.phase === 'ask' && r.at === n.at) {
        if (!r.rep.ready) {
          S.stuck.push(`${id}#${n.at} ${n.k} not ready: ${(n.step.q || '').slice(0, 60)}`);
          await p.evaluate(() => globalThis.__now.skip()); await p.waitForTimeout(50); await tid('go'); continue;
        }
        if (!miss && !r.rep.ok && n.k !== 'lab') S.stuck.push(`${id}#${n.at} ${n.k} right answer refused: ${(n.step.q || '').slice(0, 60)}`);
        await tid('go'); await p.waitForTimeout(20);
      }
    }
    const fin = await p.evaluate(([id, kind]) => {
      const s = globalThis.__computey.store.getState();
      const done = kind === 'boss' ? !!s.bosses[id] : kind === 'exam' ? !!s.exams[id] : kind === 'lesson' ? !!s.done[id] : true;
      return { done, end: /XP earned|New sticker/.test(document.body.innerText), fail: !!document.querySelector('[data-testid="retry"]') };
    }, [id, kind]);
    if (fin.end && fin.fail) S.failed++;
    else if (fin.end && fin.done) S.played++;
    else S.stuck.push(`${kind} ${id} did not finish ${JSON.stringify(fin)}`);
    for (let q = 0; q < 6; q++) {
      const here = await p.evaluate(() => globalThis.__computey.nav.getCurrentRoute().name);
      if (here !== 'Player' || !(await p.$('[data-testid="go"]'))) break;
      (await over()).forEach(x => S.over.add(`${id} results: ${x}`));
      await tid('go'); await p.waitForTimeout(120);
    }
    await p.evaluate(() => { const n = globalThis.__computey.nav; if (n.getCurrentRoute().name === 'Player') n.goBack(); });
    await p.waitForTimeout(60);
  }

  const list = await p.evaluate(k => {
    const { LESSONS, WORLDS } = globalThis.__computey, end = u => LESSONS.indexOf(u.lessons[u.lessons.length - 1]) + 1;
    if (k === 'exam') return WORLDS.map(w => [w.id, end(w.units[w.units.length - 1])]);
    if (k === 'boss' || k === 'jump') return WORLDS.flatMap(w => w.units.map(u => [`${u.world}:${u.idx}`, end(u)]));
    if (k === 'review' || k === 'quiz') return LESSONS.map((l, i) => [k + i, i + 1]);
    return LESSONS.map((l, i) => [l.id, i]);
  }, mode);
  const mine = list.filter(([id], i) => i % every === 0 && rx.test(id)).filter((_, i) => i % parts === part);
  for (const [id, i] of mine) {
    if (Date.now() - T0 > secs * 1000) { S.left++; continue; }
    await play(id, i, mode);
  }
  console.log(`part ${part}: passed ${S.played}, failed ${S.failed}, not reached ${S.left}, steps ${S.steps}, missed on purpose ${S.wrong}, flashbacks ${S.flash}, labs ${S.labs}, hints ${S.hints || 0}, shown ${S.shown || 0}, second/third tries ${S.again || 0}/${S.third || 0}`, JSON.stringify(S.kinds));
  S.stuck.forEach(x => console.log('STUCK', x));
  S.labfail.forEach(x => console.log('LABFAIL', x));
  [...S.over].slice(0, 25).forEach(x => console.log('OVER', x));
  const bad = [...new Set(errs)].filter(e => !/websocket|HMR|lowercase|uppercase|require cycle/i.test(e));
  console.log(bad.slice(0, 6).join('\n'));
  await close();
}
main().catch(e => { console.error('FATAL', e); process.exit(1); });
