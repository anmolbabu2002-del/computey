// How a careful learner would win each lab, using only taps on the screen.
module.exports = async (p, id, kind, state) => {
  const P = await p.evaluate(i => { const s = __computey.LESSONS.flatMap(l => l.steps).find(x => x.id === i); const c = s.p, o = {}; for (const k in c) if (typeof c[k] !== 'function') o[k] = c[k]; return o; }, id);
  const tid = async t => { const e = await p.$(`[data-testid="${t}"]`); if (!e) return false; await e.click({ timeout: 1500 }).catch(() => {}); return true; };
  const label = async t => { const e = await p.$(`[aria-label="${t}"]`); if (e) await e.click({ timeout: 1500 }).catch(() => {}); return !!e; };
  const box = async (sel, i = 0) => (await p.$$eval(sel, es => es.map(e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }).filter(r => r.w > 100)))[i];
  const slide = async (i, f) => { const b = await box('[role=slider]', i); await p.mouse.click(b.x + 15 + f * (b.w - 30), b.y + b.h - 19); await p.waitForTimeout(8); };
  const svg = async (fx, fy, x, y, pad) => { const b = await box('svg'); await p.mouse.click(b.x + pad + (x - fx[0]) / (fx[1] - fx[0]) * (b.w - 2 * pad), b.y + b.h - pad - (y - fy[0]) / (fy[1] - fy[0]) * (b.h - 2 * pad)); await p.waitForTimeout(8); };
  const type = async v => { for (const ch of String(v).replace('-', '−')) if (!await tid('key-' + ch)) console.log('NOKEY', id, ch); };
  const near = async (f, step = .012) => { for (const d of [0, 1, -1, 2, -2, 3, -3]) { await f(d * step); if (await state() === 'OK') return true; } return false; };
  switch (kind) {
    case 'numline': return near(async d => slide(0, (P.target - P.min) / (P.max - P.min) + d));
    case 'plotpt': { const n = P.n ?? 5; for (const pad of [14, 22, 26]) { await svg([-n, n], [-n, n], P.target[0], P.target[1], pad); if (await state() === 'OK') return; } return; }
    case 'vector': { const n = P.n ?? 6, a = P.a ?? [0, 0], b = P.b ?? [0, 0], g = P.mode === 'add' ? [a[0] + b[0], a[1] + b[1]] : P.mode === 'sub' ? [a[0] - b[0], a[1] - b[1]] : P.mode === 'scale' ? [a[0] * P.k, a[1] * P.k] : P.mode === 'perp' ? [-a[1], a[0]] : P.target; for (const pad of [12, 20, 24]) { await svg([-n, n], [-n, n], g[0], g[1], pad); if (await state() === 'OK') return; } return; }
    case 'transform': { const t = P.target.flat(), fr = P.free ?? [0, 1, 2, 3]; for (let i = 0; i < fr.length; i++) await slide(i, (t[fr[i]] + 2) / 4); return; }
    case 'fitline': { const M = P.ms ?? [-2, 3, .1], B = P.bs ?? [-5, 10, .5]; let best = [1e9]; for (let m = M[0]; m <= M[1] + 1e-9; m += M[2]) for (let b = B[0]; b <= B[1] + 1e-9; b += B[2]) { const mm = P.only === 'b' ? P.m0 : m, bb = P.only === 'm' ? P.b0 : b, e = P.pts.reduce((s, q) => s + (P.abs ? Math.abs(q[1] - mm * q[0] - bb) : (q[1] - mm * q[0] - bb) ** 2), 0); if (e < best[0]) best = [e, mm, bb]; } let i = 0; if (P.only !== 'b') await slide(i++, (best[1] - M[0]) / (M[1] - M[0])); if (P.only !== 'm') await slide(i, (best[2] - B[0]) / (B[1] - B[0])); return; }
    case 'normal': await slide(0, (P.mu + 4) / 8); return slide(1, (P.sd - .5) / 2.5);
    case 'distmatch': { const tot = P.init.reduce((a, b) => a + b, 0), n = P.init.length, g = P.goal === 'even' ? P.init.map((_, i) => Math.floor(tot / n) + (i < tot % n ? 1 : 0)) : P.goal === 'sure' ? P.init.map((_, i) => (i ? 0 : tot)) : P.target.map(x => Math.round(x * tot)); for (let i = 0; i < n; i++) for (let k = P.init[i]; k > g[i]; k--) await tid('dm-' + i); for (let i = 0; i < n; i++) for (let k = P.init[i]; k < g[i]; k++) await tid('dp-' + i); return; }
    case 'gridfill': for (let c = 0; c < P.ans.length; c++) { await tid('cell-' + c); await type(P.ans[c]); } return;
    case 'backprop': { const C = P.chain, g = Array(C.length).fill(1); for (let i = C.length - 2; i >= 0; i--) g[i] = +(g[i + 1] * C[i + 1].l).toFixed(4); for (let i = C.length - 2; i >= 0; i--) { await tid('cell-' + i); await type(g[i]); } return; }
    case 'tapcell': for (const [r, c] of P.bad) { const v = String(P.rows[r][c]); if (!await tid(`tc-${r}-${c}`)) console.log('NO CELL', id, v); } return;
    case 'outlier': for (const i of P.bad) await svg(P.x, P.y, P.pts[i][0], P.pts[i][1], 22); return;
    case 'paint': for (let r = 0; r < P.target.length; r++) for (let c = 0; c < P.target[0].length; c++) if (P.target[r][c]) await tid(`at-${r}-${c}`); return;
    case 'descent': for (let l = 0; l < P.lrs.length; l++) { await label('Restart'); await slide(0, P.lrs.length > 1 ? l / (P.lrs.length - 1) : 0); for (let k = 0; k < P.max; k++) { await tid('lab-step'); if (await state() === 'OK') return; } } return;
    case 'race': { const bs = await p.$$('[role=button]'); for (const b of bs) await b.click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(3000); await tid('opt-right'); await label(P.ans); return; }
    case 'playnet': { const h = P.hidden ?? [0, 2, 4, 8]; await tid('hid-' + h[h.length - 1]); for (let k = 0; k < 9 && await state() !== 'OK'; k++) { await tid('lab-train'); await p.waitForTimeout(2150); } return; }
    case 'conv': return p.evaluate(() => 0).then(async () => { const k = P.ker?.length ?? P.k ?? 2, st = P.mode === 'conv' ? 1 : k, [r, c] = P.at, q = []; for (let i = 0; i < k * k; i++) q.push(P.img[r * st + Math.floor(i / k)][c * st + i % k] * (P.mode === 'conv' ? P.ker[Math.floor(i / k)][i % k] : 1)); const v = P.mode === 'max' ? Math.max(...q) : q.reduce((a, b) => a + b, 0) / (P.mode === 'conv' ? 1 : q.length); await type(+v.toFixed(2)); });
    case 'iou': { const g = P.gt; await slide(0, (g[2] - .15) / .65); await slide(1, (g[3] - .15) / .8); const b = await box('svg'), at = await p.evaluate(() => { const r = [...document.querySelectorAll('svg rect')].at(-1).getBoundingClientRect(), t = [...document.querySelectorAll('svg rect')].at(-2).getBoundingClientRect(); return [r.left, r.top, t.left, t.top]; }); await p.mouse.move(at[0] + 20, at[1] + 20); await p.mouse.down(); await p.mouse.move(at[2] + 20, at[3] + 20, { steps: 5 }); await p.mouse.up(); return; }
    case 'split': await slide(0, 60 / 90); return slide(1, 15 / 50);
    case 'kmeans': for (let k = 0; k < 16 && await state() === 'WAIT'; k++) await tid(k % 2 ? 'km-m' : 'km-a'); return;
    case 'gates': await slide(0, id.endsWith('#2') ? 0 : 1); await slide(1, id.endsWith('#2') ? 1 : 0); return;
    case 'cut': for (const i of P.cuts) await tid('cut-' + i); return;
    case 'attend': for (const i of P.ans) await tid('at-' + i); return;
    case 'bpe': case 'ngram': for (let k = 0; k < 20 && await state() !== 'OK'; k++) if (!await tid('opt-right')) break; return;
    case 'latent': await slide(0, (P.goal[0] + 2) / 4); await slide(1, P.goal[1] / 3); return slide(2, P.goal[2] / 4);
    case 'gp': for (let k = 0; k < P.max; k++) await svg(P.x, P.y, P.x[0] + (P.x[1] - P.x[0]) * (k + .5) / P.max, P.y[0], 16); return;
    case 'gridworld': { const g = P.g, N = g.w * g.h, D = [[0, -1], [1, 0], [0, 1], [-1, 0]], dist = Array(N).fill(1e9); dist[g.goal] = 0; for (let k = 0; k < N; k++) for (let i = 0; i < N; i++) { if (g.walls.includes(i) || g.pits.includes(i)) continue; D.forEach(([dx, dy]) => { const x = i % g.w + dx, y = Math.floor(i / g.w) + dy; if (x < 0 || y < 0 || x >= g.w || y >= g.h) return; const j = y * g.w + x; if (dist[j] + 1 < dist[i]) dist[i] = dist[j] + 1; }); } for (let i = g.start, s = 0; i !== g.goal && s < N; s++) { const d = D.findIndex(([dx, dy]) => { const x = i % g.w + dx, y = Math.floor(i / g.w) + dy; return x >= 0 && y >= 0 && x < g.w && y < g.h && dist[y * g.w + x] === dist[i] - 1; }); for (let k = 0; k < (d + 3) % 4 + 1; k++) await tid(`at-${Math.floor(i / g.w)}-${i % g.w}`); i = i + D[d][0] + D[d][1] * g.w; } return; }
  }
};
