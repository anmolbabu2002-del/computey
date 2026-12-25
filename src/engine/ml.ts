/** Real, small implementations of the algorithms the labs teach. No faked results anywhere. */
import { Rng, clamp, rngOf } from './util';
export type P3 = [number, number, number];

export const gauss = (r: Rng) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const softmax = (z: number[], T = 1) => { const m = Math.max(...z), e = z.map(v => Math.exp((v - m) / T)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;

/** Solve Ax = b by Gaussian elimination with partial pivoting. */
export function solve(A: number[][], b: number[]): number[] {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j;
    [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i] || 1e-12;
    for (let j = i + 1; j < n; j++) { const k = M[j][i] / d; if (k) for (let c = i; c <= n; c++) M[j][c] -= k * M[i][c]; }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let c = i + 1; c < n; c++) s -= M[i][c] * x[c]; x[i] = s / (M[i][i] || 1e-12); }
  return x;
}
/** Least-squares polynomial in Legendre form (keeps high degrees numerically stable). */
export function polyfit(pts: [number, number][], deg: number, lo: number, hi: number, ridge = 1e-9): (x: number) => number {
  const basis = (x: number) => { const t = (2 * x - lo - hi) / (hi - lo), o = [1, t]; for (let k = 1; k < deg; k++) o.push(((2 * k + 1) * t * o[k] - k * o[k - 1]) / (k + 1)); return o.slice(0, deg + 1); };
  const B = pts.map(p => basis(p[0])), n = deg + 1;
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => B.reduce((s, b) => s + b[i] * b[j], 0) + (i === j ? ridge : 0)));
  const w = solve(A, Array.from({ length: n }, (_, i) => B.reduce((s, b, k) => s + b[i] * pts[k][1], 0)));
  return x => basis(x).reduce((s, b, i) => s + b * w[i], 0);
}
export const mseOf = (f: (x: number) => number, pts: [number, number][]) => mean(pts.map(([x, y]) => (f(x) - y) ** 2));

export const gini = (ks: number[]) => { if (!ks.length) return 0; const c: Record<number, number> = {}; ks.forEach(k => (c[k] = (c[k] ?? 0) + 1)); return 1 - Object.values(c).reduce((s, v) => s + (v / ks.length) ** 2, 0); };
export const splitGini = (pts: P3[], ax: 0 | 1, t: number) => { const l = pts.filter(p => p[ax] < t).map(p => p[2]), r = pts.filter(p => p[ax] >= t).map(p => p[2]); return (l.length * gini(l) + r.length * gini(r)) / pts.length; };

export function dbscan(pts: [number, number][], eps: number, min: number): number[] {
  const lab = Array(pts.length).fill(-2), nb = (i: number) => pts.map((_, j) => j).filter(j => Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) <= eps); let c = -1;
  for (let i = 0; i < pts.length; i++) {
    if (lab[i] !== -2) continue; const n = nb(i); if (n.length < min) { lab[i] = -1; continue; }
    lab[i] = ++c; const q = [...n];
    while (q.length) { const j = q.pop()!; if (lab[j] === -1) lab[j] = c; if (lab[j] !== -2) continue; lab[j] = c; const m = nb(j); if (m.length >= min) q.push(...m); }
  }
  return lab;
}
/** One gradient-boosting round: the best single-split stump on the current residuals. */
export function stump(xs: number[], res: number[]): (x: number) => number {
  const s = [...xs].sort((a, b) => a - b); let best = { e: Infinity, t: 0, l: 0, r: 0 };
  for (let i = 1; i < s.length; i++) { const t = (s[i] + s[i - 1]) / 2, L = res.filter((_, k) => xs[k] < t), R = res.filter((_, k) => xs[k] >= t); if (!L.length || !R.length) continue; const l = mean(L), r = mean(R), e = L.reduce((a, v) => a + (v - l) ** 2, 0) + R.reduce((a, v) => a + (v - r) ** 2, 0); if (e < best.e) best = { e, t, l, r }; }
  return x => (x < best.t ? best.l : best.r);
}
export const convAt = (img: number[][], k: number[][], r: number, c: number) => k.reduce((s, row, i) => s + row.reduce((t, v, j) => t + v * (img[r + i]?.[c + j] ?? 0), 0), 0);
export const convolve = (img: number[][], k: number[][]) => Array.from({ length: img.length - k.length + 1 }, (_, r) => Array.from({ length: img[0].length - k[0].length + 1 }, (_, c) => convAt(img, k, r, c)));

// ------------------------------------------------------------------ toy datasets, roughly in [-1, 1]²
export type DataName = 'blobs' | 'xor' | 'circle' | 'moons' | 'spiral';
export function dataset(name: DataName, n = 80, seed = 3, noise = .08): P3[] {
  const r = rngOf(seed);
  return Array.from({ length: n }, (_, i) => {
    const k = i % 2, g = () => gauss(r) * noise;
    if (name === 'blobs') return [(k ? .45 : -.45) + gauss(r) * .2, (k ? .4 : -.4) + gauss(r) * .2, k];
    if (name === 'xor') { const x = (r() < .5 ? -1 : 1) * (.15 + r() * .75), y = (r() < .5 ? -1 : 1) * (.15 + r() * .75); return [x, y, x * y > 0 ? 1 : 0]; }
    if (name === 'circle') { const a = r() * 6.283, d = k ? r() * .38 : .66 + r() * .26; return [d * Math.cos(a) + g() * .5, d * Math.sin(a) + g() * .5, k]; }
    if (name === 'moons') { const a = r() * Math.PI; return k ? [Math.cos(a) * .6 - .28 + g(), Math.sin(a) * .62 - .18 + g(), 1] : [.32 - Math.cos(a) * .6 + g(), .2 - Math.sin(a) * .62 + g(), 0]; }
    const t = Math.floor(i / 2) / (n / 2), a = t * 3.1 * Math.PI + (k ? Math.PI : 0), d = .1 + t * .82; return [d * Math.cos(a) + g() * .35, d * Math.sin(a) + g() * .35, k];
  }) as P3[];
}

// ------------------------------------------------------------------ a genuine little neural network (Adam, binary cross-entropy)
export type Act = 'tanh' | 'relu' | 'sigmoid' | 'linear';
const ACT: Record<Act, [(x: number) => number, (y: number, x: number) => number]> = { tanh: [Math.tanh, y => 1 - y * y], relu: [x => Math.max(0, x), (_, x) => (x > 0 ? 1 : 0)], sigmoid: [sigmoid, y => y * (1 - y)], linear: [x => x, () => 1] };
export class MLP {
  W: number[][][] = []; B: number[][] = []; a: number[][] = []; z: number[][] = []; private m: number[][][] = []; private v: number[][][] = []; t = 0;
  constructor(public sizes: number[], public act: Act = 'tanh', seed = 1) {
    const r = rngOf(seed);
    for (let l = 1; l < sizes.length; l++) { const s = Math.sqrt((act === 'relu' ? 2 : 1) / sizes[l - 1]); this.W.push(Array.from({ length: sizes[l] }, () => Array.from({ length: sizes[l - 1] }, () => gauss(r) * s))); this.B.push(Array(sizes[l]).fill(0)); this.m.push(Array.from({ length: sizes[l] }, () => Array(sizes[l - 1] + 1).fill(0))); this.v.push(Array.from({ length: sizes[l] }, () => Array(sizes[l - 1] + 1).fill(0))); }
  }
  run(x: number[]): number {
    this.a = [x]; this.z = [x]; const L = this.W.length;
    for (let l = 0; l < L; l++) { const p = this.a[l], z = this.W[l].map((w, i) => { let s = this.B[l][i]; for (let j = 0; j < w.length; j++) s += w[j] * p[j]; return s; }); this.z.push(z); this.a.push(l === L - 1 ? z.map(sigmoid) : z.map(ACT[this.act][0])); }
    return this.a[L][0];
  }
  /** One full-batch Adam step. Returns the mean loss before the update. */
  step(data: P3[], lr = .03): number {
    const G = this.W.map(w => w.map(r => Array(r.length + 1).fill(0))); let loss = 0;
    for (const [x, y, k] of data) {
      const p = clamp(this.run([x, y]), 1e-7, 1 - 1e-7); loss -= k ? Math.log(p) : Math.log(1 - p);
      let d = [p - k];
      for (let l = this.W.length - 1; l >= 0; l--) { const pr = this.a[l], w = this.W[l]; for (let i = 0; i < d.length; i++) { for (let j = 0; j < pr.length; j++) G[l][i][j] += d[i] * pr[j]; G[l][i][pr.length] += d[i]; } if (l) d = pr.map((q, j) => { let s = 0; for (let i = 0; i < d.length; i++) s += w[i][j] * d[i]; return s * ACT[this.act][1](q, this.z[l][j]); }); }
    }
    this.t++; const n = data.length, c1 = 1 - .9 ** this.t, c2 = 1 - .999 ** this.t;
    for (let l = 0; l < G.length; l++) for (let i = 0; i < G[l].length; i++) for (let j = 0; j < G[l][i].length; j++) { const g = G[l][i][j] / n, m = (this.m[l][i][j] = .9 * this.m[l][i][j] + .1 * g), v = (this.v[l][i][j] = .999 * this.v[l][i][j] + .001 * g * g), u = lr * (m / c1) / (Math.sqrt(v / c2) + 1e-8); if (j < this.W[l][i].length) this.W[l][i][j] -= u; else this.B[l][i] -= u; }
    return loss / n;
  }
  acc = (data: P3[]) => mean(data.map(([x, y, k]) => ((this.run([x, y]) > .5 ? 1 : 0) === k ? 1 : 0)));
}

// ------------------------------------------------------------------ optimisers on a 2-D ravine f = (a x² + b y²)/2
export function optPath(kind: 'SGD' | 'Momentum' | 'Adam', start: [number, number], a: number, b: number, n: number, lr = { SGD: .065, Momentum: .02, Adam: .22 }[kind]): [number, number][] {
  let [x, y] = start, vx = 0, vy = 0, sx = 0, sy = 0; const o: [number, number][] = [[x, y]];
  for (let t = 1; t <= n; t++) {
    const gx = a * x, gy = b * y;
    if (kind === 'SGD') { x -= lr * gx; y -= lr * gy; }
    else if (kind === 'Momentum') { vx = .88 * vx + gx; vy = .88 * vy + gy; x -= lr * vx; y -= lr * vy; }
    else { vx = .9 * vx + .1 * gx; vy = .9 * vy + .1 * gy; sx = .99 * sx + .01 * gx * gx; sy = .99 * sy + .01 * gy * gy; const c = 1 - .9 ** t, d = 1 - .99 ** t; x -= lr * (vx / c) / (Math.sqrt(sx / d) + 1e-8); y -= lr * (vy / c) / (Math.sqrt(sy / d) + 1e-8); }
    o.push([x, y]);
  }
  return o;
}
/** Gaussian-process posterior mean and standard deviation with an RBF kernel. */
export function gp(obs: [number, number][], xs: number[], len = 1.1, noise = 1e-4): { m: number[]; s: number[] } {
  const k = (a: number, b: number) => Math.exp(-((a - b) ** 2) / (2 * len * len)); if (!obs.length) return { m: xs.map(() => 0), s: xs.map(() => 1) };
  const K = obs.map((p, i) => obs.map((q, j) => k(p[0], q[0]) + (i === j ? noise : 0))), al = solve(K, obs.map(o => o[1]));
  return { m: xs.map(x => obs.reduce((s, o, i) => s + k(x, o[0]) * al[i], 0)), s: xs.map(x => { const kv = obs.map(o => k(x, o[0])), v = solve(K, kv); return Math.sqrt(Math.max(0, 1 - kv.reduce((s, q, i) => s + q * v[i], 0))); }) };
}
// ------------------------------------------------------------------ grid worlds
export type Grid = { w: number; h: number; start: number; goal: number; walls: number[]; pits: number[] };
export const DIRS: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up right down left
export function move(g: Grid, s: number, a: number): number { const x = s % g.w + DIRS[a][0], y = Math.floor(s / g.w) + DIRS[a][1]; if (x < 0 || y < 0 || x >= g.w || y >= g.h) return s; const n = y * g.w + x; return g.walls.includes(n) ? s : n; }
export function qEpisode(g: Grid, Q: number[][], r: Rng, eps = .25, lr = .4, gam = .92): number {
  let s = g.start, n = 0;
  while (n++ < 90 && s !== g.goal && !g.pits.includes(s)) { const best = Math.max(...Q[s]), top = [0, 1, 2, 3].filter(i => Q[s][i] === best), a = r() < eps ? Math.floor(r() * 4) : top[Math.floor(r() * top.length)], t = move(g, s, a), R = t === g.goal ? 10 : g.pits.includes(t) ? -10 : -.1; Q[s][a] += lr * (R + (t === g.goal || g.pits.includes(t) ? 0 : gam * Math.max(...Q[t])) - Q[s][a]); s = t; }
  return n;
}
/** Follow a policy from the start; returns the cells visited and whether it reached the goal. */
export function follow(g: Grid, pol: (s: number) => number | null): { path: number[]; ok: boolean } {
  let s = g.start; const path = [s];
  for (let i = 0; i < g.w * g.h + 2; i++) { const a = pol(s); if (a === null) break; const t = move(g, s, a); if (t === s || path.includes(t)) break; path.push(t); s = t; if (s === g.goal) return { path, ok: true }; if (g.pits.includes(s)) break; }
  return { path, ok: false };
}
// ------------------------------------------------------------------ a tiny n-gram language model
export function ngrams(text: string, n: number): Record<string, Record<string, number>> {
  const w = text.toLowerCase().replace(/([.,!?])/g, ' $1').split(/\s+/).filter(Boolean), t: Record<string, Record<string, number>> = {};
  for (let i = 0; i + n - 1 < w.length; i++) { const k = w.slice(i, i + n - 1).join(' '), x = w[i + n - 1]; (t[k] ??= {})[x] = (t[k][x] ?? 0) + 1; }
  return t;
}
