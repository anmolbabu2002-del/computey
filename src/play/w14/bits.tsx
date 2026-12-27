import React, { memo } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { Grid, Pix } from '../w11/pics';

/* Real pictures for the generative world: true noise, true mixing, and a face drawn from a few numbers. */
export type Pic = [Grid, Grid, Grid];
/** The same "random" numbers every time, so a picture never flickers. */
export const rnd = (seed: number) => { let a = seed * 7919 + 13; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
/** Three layers of bell-shaped noise. */
export const noise = (n: number, seed: number): Pic => { const r = rnd(seed); return [0, 1, 2].map(() => Array.from({ length: n }, () => Array.from({ length: n }, () => gauss(r)))) as Pic; };
/** What diffusion really does: √a · picture + √(1 − a) · noise, with a = share of the picture that is left. */
export const snow = (x: Pic, e: Pic, a: number): Pic => x.map((g, k) => g.map((w, i) => w.map((v, j) => (Math.sqrt(a) * (2 * v - 1) + Math.sqrt(1 - a) * e[k][i][j] * .62 + 1) / 2))) as Pic;
/** a + t · (b − a). With t > 1 it goes beyond b, as guidance does. */
export const blend = (a: Pic, b: Pic, t: number): Pic => a.map((g, k) => g.map((w, i) => w.map((v, j) => v + t * (b[k][i][j] - v)))) as Pic;
export const each = (a: Pic, f: (rgb: number[], r: number, c: number) => number[]): Pic => { const o = a.map(g => g.map(w => [...w])) as Pic; a[0].forEach((w, i) => w.forEach((_, j) => { const v = f([a[0][i][j], a[1][i][j], a[2][i][j]], i, j); o.forEach((g, k) => { g[i][j] = v[k]; }); })); return o; };
/** Average over k × k blocks, drawn at the old size again. */
export const coarse = (a: Pic, k: number): Pic => a.map(g => g.map((w, i) => w.map((_, j) => { let s = 0, m = 0; const u = Math.floor(i / k) * k, v = Math.floor(j / k) * k; for (let p = u; p < u + k; p++) for (let q = v; q < v + k; q++) if (g[p]?.[q] !== undefined) { s += g[p][q]; m++; } return s / m; }))) as Pic;
/** A framed picture of real pixels. */
export const Shot = memo(function Shot({ p, w, r = 10, f = '#fff', b = 3, o = 1, style }: { p: Pic; w: number; r?: number; f?: string; b?: number; o?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ width: w, height: w, borderRadius: r, backgroundColor: f, padding: b, opacity: o }, style]}><View style={{ flex: 1, borderRadius: Math.max(0, r - b), overflow: 'hidden' }}><Svg width={w - 2 * b} height={w - 2 * b}><Pix rgb={p} x={0} y={0} w={w - 2 * b} /></Svg></View></View>;
});
export type Look = { smile?: number; long?: number; skin?: string; hair?: string; glasses?: boolean; hat?: string; freckles?: boolean; ears?: number };
/** A face made from a handful of numbers: exactly what a latent space is. */
export const Face = memo(function Face({ s, smile = .5, long = .5, skin = '#FFD7A8', hair = '#7A4A21', glasses, hat, freckles, ears = 2 }: Look & { s: number }) {
  const rx = 33 - long * 11, ry = 26 + long * 13;
  return <Svg width={s} height={s} viewBox="0 0 100 100"><Ellipse cx={50} cy={51} rx={rx + 5} ry={ry + 3} fill={hair} />{ears > 0 && <Circle cx={50 - rx} cy={57} r={6} fill={skin} />}{ears > 1 && <Circle cx={50 + rx} cy={57} r={6} fill={skin} />}<Ellipse cx={50} cy={57} rx={rx} ry={ry} fill={skin} />
    <Circle cx={50 - rx * .42} cy={52} r={3.6} fill="#26211C" /><Circle cx={50 + rx * .42} cy={52} r={3.6} fill="#26211C" /><Path d={`M50 57v6h-3`} stroke="#0003" strokeWidth={2} fill="none" /><Path d={`M${50 - rx * .5} ${70 - smile * 2}Q50 ${70 + smile * 15} ${50 + rx * .5} ${70 - smile * 2}`} stroke="#A8322B" strokeWidth={3.6} fill="none" strokeLinecap="round" />
    {freckles && [[-13, 61], [-9, 64], [-15, 66], [13, 61], [9, 64], [15, 66]].map(([a, b], i) => <Circle key={i} cx={50 + a} cy={b} r={1.5} fill="#C0713A" />)}{glasses && <><Circle cx={50 - rx * .42} cy={52} r={8.5} stroke="#26211C" strokeWidth={2.6} fill="#ffffff55" /><Circle cx={50 + rx * .42} cy={52} r={8.5} stroke="#26211C" strokeWidth={2.6} fill="#ffffff55" /><Path d={`M${50 - rx * .42 + 8.5} 52H${50 + rx * .42 - 8.5}`} stroke="#26211C" strokeWidth={2.6} /></>}
    {!!hat && <><Rect x={50 - rx - 4} y={52 - ry} width={rx * 2 + 8} height={6} rx={3} fill={hat} /><Path d={`M${50 - rx + 4} ${52 - ry}V${36 - ry + 4}Q50 ${30 - ry + 4} ${50 + rx - 4} ${36 - ry + 4}V${52 - ry}z`} fill={hat} /></>}</Svg>;
});
/** Is a point inside a box given by left, top, width and height? */
export const over = (x: number, y: number, l: number, t: number, w: number, h: number) => x > l && x < l + w && y > t && y < t + h;
