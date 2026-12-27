import React, { memo, useMemo } from 'react';
import { G as SG, Path } from 'react-native-svg';

/* Little pictures made of real pixels, painted by formula, and the real operations on them. */
export type Grid = number[][];
type RGB = [number, number, number];
type Sh = { f: (x: number, y: number) => boolean; c: RGB };
const circ = (a: number, b: number, r: number, s = r) => (x: number, y: number) => ((x - a) / r) ** 2 + ((y - b) / s) ** 2 < 1;
const tri = (p: number[], q: number[], r: number[]) => (x: number, y: number) => { const d = (a: number[], b: number[]) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), u = d(p, q), v = d(q, r), w = d(r, p); return (u > 0 && v > 0 && w > 0) || (u < 0 && v < 0 && w < 0); };
const seg = (a: number[], b: number[], t: number) => (x: number, y: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - k * dx, y - a[1] - k * dy) < t; };
const box = (a: number, b: number, w: number, h: number) => (x: number, y: number) => x > a && x < a + w && y > b && y < b + h;
const K: RGB = [.08, .08, .12], WH: RGB = [1, 1, 1];
const CAT: Sh[] = [{ f: tri([.2, .5], [.2, .1], [.48, .32]), c: [.93, .55, .18] }, { f: tri([.8, .5], [.8, .1], [.52, .32]), c: [.93, .55, .18] }, { f: tri([.25, .4], [.25, .2], [.4, .32]), c: [1, .75, .7] }, { f: tri([.75, .4], [.75, .2], [.6, .32]), c: [1, .75, .7] }, { f: circ(.5, .57, .35, .31), c: [.96, .62, .22] }, { f: seg([.5, .28], [.5, .4], .022), c: [.72, .36, .08] }, { f: seg([.4, .29], [.42, .39], .02), c: [.72, .36, .08] }, { f: seg([.6, .29], [.58, .39], .02), c: [.72, .36, .08] }, { f: circ(.5, .7, .17, .12), c: [1, .93, .85] }, { f: circ(.36, .53, .075, .085), c: WH }, { f: circ(.64, .53, .075, .085), c: WH }, { f: circ(.37, .54, .04, .06), c: K }, { f: circ(.63, .54, .04, .06), c: K }, { f: tri([.45, .635], [.55, .635], [.5, .695]), c: [.9, .35, .42] }, { f: seg([.5, .68], [.5, .745], .012), c: K }, { f: seg([.5, .75], [.42, .715], .014), c: K }, { f: seg([.5, .75], [.58, .715], .014), c: K }, { f: seg([.3, .68], [.08, .63], .012), c: K }, { f: seg([.3, .72], [.08, .75], .012), c: K }, { f: seg([.7, .68], [.92, .63], .012), c: K }, { f: seg([.7, .72], [.92, .75], .012), c: K }];
const DOG: Sh[] = [{ f: circ(.5, .53, .29, .34), c: [.72, .5, .32] }, { f: circ(.2, .5, .11, .27), c: [.42, .26, .15] }, { f: circ(.8, .5, .11, .27), c: [.42, .26, .15] }, { f: circ(.64, .43, .12, .13), c: [.95, .9, .82] }, { f: circ(.5, .7, .19, .15), c: [.97, .92, .85] }, { f: circ(.38, .45, .045, .055), c: K }, { f: circ(.62, .45, .045, .055), c: K }, { f: circ(.5, .62, .075, .05), c: K }, { f: seg([.5, .66], [.5, .75], .014), c: K }, { f: circ(.5, .81, .06, .07), c: [.93, .4, .45] }];
const HOUSE: Sh[] = [{ f: box(0, .8, 1, .2), c: [.42, .7, .36] }, { f: box(.22, .42, .56, .42), c: [.95, .85, .62] }, { f: tri([.12, .45], [.5, .12], [.88, .45]), c: [.8, .28, .22] }, { f: box(.44, .58, .14, .26), c: [.42, .26, .15] }, { f: box(.28, .52, .11, .12), c: [.35, .55, .85] }, { f: box(.64, .52, .11, .12), c: [.35, .55, .85] }, { f: circ(.88, .14, .08), c: [1, .85, .2] }];
const FISH: Sh[] = [{ f: tri([.78, .5], [.97, .3], [.97, .7]), c: [.95, .45, .15] }, { f: circ(.46, .5, .36, .23), c: [1, .6, .2] }, { f: tri([.4, .3], [.62, .32], [.58, .14]), c: [.95, .45, .15] }, { f: box(.36, .3, .06, .4), c: WH }, { f: box(.56, .33, .05, .34), c: WH }, { f: circ(.23, .45, .05), c: WH }, { f: circ(.225, .45, .026), c: K }];
const BUG: Sh[] = [{ f: circ(.5, .55, .32, .33), c: [.88, .2, .2] }, { f: circ(.5, .24, .16, .12), c: K }, { f: seg([.5, .24], [.5, .88], .018), c: K }, { f: circ(.34, .48, .07), c: K }, { f: circ(.66, .48, .07), c: K }, { f: circ(.37, .7, .06), c: K }, { f: circ(.63, .7, .06), c: K }];
const MUSH: Sh[] = [{ f: box(0, .84, 1, .16), c: [.42, .62, .32] }, { f: circ(.5, .72, .13, .2), c: [.97, .93, .85] }, { f: (x, y) => y < .52 && circ(.5, .52, .36, .34)(x, y), c: [.85, .2, .18] }, { f: circ(.36, .38, .055), c: WH }, { f: circ(.56, .3, .06), c: WH }, { f: circ(.68, .43, .045), c: WH }];
export const ART = { cat: [CAT, [.72, .87, .95]], dog: [DOG, [.75, .9, .75]], house: [HOUSE, [.65, .84, .97]], fish: [FISH, [.35, .7, .88]], bug: [BUG, [.62, .84, .5]], mush: [MUSH, [.8, .9, .95]] } as unknown as Record<Name, [Sh[], RGB]>;
export type Name = 'cat' | 'dog' | 'house' | 'fish' | 'bug' | 'mush';
export type Opt = { x?: number; y?: number; s?: number; flip?: boolean; bg?: RGB; dark?: number };
/** Paints a picture as three grids (red, green, blue), each n × n, values 0 to 1. */
export function paint(a: Name, n: number, o: Opt = {}): [Grid, Grid, Grid] {
  const [sh, bg0] = ART[a], bg = o.bg ?? bg0, q = 3, s = o.s ?? 1, out = [0, 1, 2].map(() => Array.from({ length: n }, () => Array(n).fill(0))) as [Grid, Grid, Grid];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (let i = 0; i < q * q; i++) { let x = ((c + ((i % q) + .5) / q) / n - .5 - (o.x ?? 0)) / s + .5; const y = ((r + (Math.floor(i / q) + .5) / q) / n - .5 - (o.y ?? 0)) / s + .5; if (o.flip) x = 1 - x; let k = bg; for (const t of sh) if (t.f(x, y)) k = t.c; for (let j = 0; j < 3; j++) out[j][r][c] += k[j] * (o.dark ?? 1) / (q * q); }
  return out;
}
export const grey = ([r, g, b]: [Grid, Grid, Grid]): Grid => r.map((w, i) => w.map((v, j) => .3 * v + .59 * g[i][j] + .11 * b[i][j]));
/** Real convolution (as deep learning means it: no flipping). pad = zeros around; edge = repeat the border instead. */
export function conv(g: Grid, k: Grid, o: { pad?: number; edge?: boolean } = {}): Grid {
  const n = g.length, m = g[0].length, q = k.length, e = o.edge ? (q - 1) / 2 : o.pad ?? 0, at = (r: number, c: number) => (o.edge ? g[Math.max(0, Math.min(n - 1, r))][Math.max(0, Math.min(m - 1, c))] : g[r]?.[c] ?? 0);
  return Array.from({ length: n + 2 * e - q + 1 }, (_, r) => Array.from({ length: m + 2 * e - q + 1 }, (_, c) => { let s = 0; for (let i = 0; i < q; i++) for (let j = 0; j < q; j++) s += k[i][j] * at(r + i - e, c + j - e); return s; }));
}
export const map2 = (g: Grid, f: (v: number, r: number, c: number) => number): Grid => g.map((w, r) => w.map((v, c) => f(v, r, c)));
/** Largest (or mean) value of each k × k block. */
export const pool = (g: Grid, k = 2, mean = false): Grid => Array.from({ length: Math.floor(g.length / k) }, (_, r) => Array.from({ length: Math.floor(g[0].length / k) }, (_, c) => { let m = -1e9, s = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const v = g[r * k + i][c * k + j]; m = Math.max(m, v); s += v; } return mean ? s / k / k : m; }));
const hex = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'), rgbOf = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/** Draws grids as pixels inside an <Svg>; equal colours share one path, so even big pictures stay fast. */
export const Pix = memo(function Pix({ g, rgb, x, y, w, lo = 0, hi = 1, c0 = '#000000', c1 = '#ffffff', gap = 0, o = 1 }: { g?: Grid; rgb?: [Grid, Grid, Grid]; x: number; y: number; w: number; lo?: number; hi?: number; c0?: string; c1?: string; gap?: number; o?: number }) {
  const paths = useMemo(() => {
    const src = g ?? rgb![0], n = src.length, m = src[0].length, s = w / m, a = rgbOf(c0), b = rgbOf(c1), out: Record<string, string> = {};
    for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) { let k: string; if (rgb) k = '#' + rgb.map(q => hex(Math.round(q[r][c] * 20) / 20 * 255)).join(''); else { const v = Math.round(Math.max(0, Math.min(1, (src[r][c] - lo) / (hi - lo || 1))) * 24) / 24; k = '#' + a.map((q, i) => hex(q + (b[i] - q) * v)).join(''); } const e = gap ? -gap : .35; out[k] = (out[k] ?? '') + `M${(x + c * s).toFixed(1)} ${(y + r * s).toFixed(1)}h${(s + e).toFixed(1)}v${(s + e).toFixed(1)}h${(-s - e).toFixed(1)}z`; }
    return Object.entries(out);
  }, [g, rgb, x, y, w, lo, hi, c0, c1, gap]);
  return <SG opacity={o}>{paths.map(([k, d]) => <Path key={k} d={d} fill={k} />)}</SG>;
});
export const EDGE_V = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], EDGE_H = [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], BLUR = Array.from({ length: 3 }, () => Array(3).fill(1 / 9)) as Grid, SHARP = [[0, -1, 0], [-1, 5, -1], [0, -1, 0]];
const BIRD_: Sh[] = [{ f: circ(.5, .55, .28, .2), c: [.2, .45, .85] }, { f: circ(.76, .4, .14), c: [.2, .45, .85] }, { f: tri([.88, .36], [.88, .46], [1, .42]), c: [1, .7, .1] }, { f: tri([.28, .5], [.0, .34], [.06, .62]), c: [.12, .3, .65] }, { f: circ(.79, .37, .03), c: K }, { f: circ(.48, .52, .15, .1), c: [.12, .3, .65] }];
const CAR: Sh[] = [{ f: box(.03, .45, .94, .27), c: [.86, .2, .2] }, { f: (x, y) => y < .47 && circ(.5, .47, .3, .24)(x, y), c: [.86, .2, .2] }, { f: (x, y) => y < .45 && y > .29 && Math.abs(x - .5) < .22 && Math.abs(x - .5) > .02, c: [.75, .9, 1] }, { f: circ(.24, .73, .1), c: K }, { f: circ(.76, .73, .1), c: K }, { f: circ(.24, .73, .04), c: [.8, .8, .8] }, { f: circ(.76, .73, .04), c: [.8, .8, .8] }, { f: circ(.93, .53, .035), c: [1, .9, .4] }];
export type Item = { a: Name | 'bird' | 'car'; x: number; y: number; s: number; flip?: boolean; c?: RGB };
const SPR: Record<Item['a'], Sh[]> = { cat: CAT, dog: DOG, fish: FISH, bug: BUG, house: HOUSE.slice(1, -1), mush: MUSH.slice(1), bird: BIRD_, car: CAR };
/** Several things in one picture (centre x, y and size s, all 0 to 1) and a mask: which thing owns which pixel, −1 = background. */
export function scene(n: number, items: Item[], ground = .7, sky: RGB = [.66, .85, .97], land: RGB = [.55, .78, .45]): { rgb: [Grid, Grid, Grid]; mask: Grid } {
  const q = 2, rgb = [0, 1, 2].map(() => Array.from({ length: n }, () => Array(n).fill(0))) as [Grid, Grid, Grid], mask: Grid = Array.from({ length: n }, () => Array(n).fill(-1));
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const own: Record<number, number> = {}; for (let i = 0; i < q * q; i++) { const x = (c + (i % q + .5) / q) / n, y = (r + (Math.floor(i / q) + .5) / q) / n; let k = y > ground ? land : sky, o = -1; items.forEach((t, j) => { let u = (x - t.x) / t.s + .5; const v = (y - t.y) / t.s + .5; if (u < 0 || v < 0 || u > 1 || v > 1) return; if (t.flip) u = 1 - u; SPR[t.a].forEach((s, m) => { if (s.f(u, v)) { k = m < 2 && t.c ? t.c : s.c; o = j; } }); }); own[o] = (own[o] ?? 0) + 1; for (let j = 0; j < 3; j++) rgb[j][r][c] += k[j] / (q * q); } mask[r][c] = Number(Object.entries(own).sort((a, b) => b[1] - a[1])[0][0]); }
  return { rgb, mask };
}
/** Smallest box around one thing in a mask: x, y, width, height in pixels. */
export const boxOf = (m: Grid, id: number) => { let a = 1e9, b = 1e9, c = -1, d = -1; m.forEach((w, r) => w.forEach((v, q) => { if (v === id) { a = Math.min(a, q); b = Math.min(b, r); c = Math.max(c, q); d = Math.max(d, r); } })); return [a, b, c - a + 1, d - b + 1]; };
