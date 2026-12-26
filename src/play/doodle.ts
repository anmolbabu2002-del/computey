/** A real, tiny learning machine: it compares a new drawing with every example it was shown. */
export type Ink = number[][][];
const N = 12;
export const inkLen = (ink: Ink) => ink.reduce((t, s) => t + s.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0), 0);
/** Shrink a drawing to a 12x12 picture, centred and with soft edges, so size and place don't matter. */
export function look(ink: Ink): number[] {
  const pts = ink.flat(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), k = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0, 1), ox = (k - (Math.max(...xs) - x0)) / 2, oy = (k - (Math.max(...ys) - y0)) / 2, g = new Array(N * N).fill(0);
  const dot = (x: number, y: number) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = Math.round(x) + i, r = Math.round(y) + j; if (c >= 0 && r >= 0 && c < N && r < N) g[r * N + c] = Math.min(1, g[r * N + c] + (i || j ? .25 : .7)); } };
  ink.forEach(s => s.forEach((p, i) => { const q = s[Math.max(0, i - 1)], n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / k * N * 2)); for (let t = 0; t <= n; t++) dot((q[0] + (p[0] - q[0]) * t / n - x0 + ox) / k * (N - 1), (q[1] + (p[1] - q[1]) * t / n - y0 + oy) / k * (N - 1)); }));
  const m = Math.hypot(...g) || 1; return g.map(v => v / m);
}
export type Seen = { v: number[]; k: number };
const same = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
/** Guess: which known kind looks most alike? Returns the kind and how sure it is. */
export function guess(v: number[], known: Seen[], kinds = 2): { k: number; p: number } {
  const s = Array.from({ length: kinds }, (_, k) => { const a = known.filter(x => x.k === k).map(x => same(v, x.v)).sort((p, q) => q - p); return a.length ? (a[0] * 2 + (a[1] ?? a[0])) / 3 : 0; }), e = s.map(x => Math.exp(x * 9)), t = e.reduce((a, b) => a + b, 0), k = e.indexOf(Math.max(...e));
  return { k, p: e[k] / t };
}
