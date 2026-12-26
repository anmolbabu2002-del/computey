/** Drawing helpers for Vector Valley: arrows, square grids and matrices you can touch. */
import React from 'react';
import { Pressable, View } from 'react-native';
import { Circle, G, Path } from 'react-native-svg';
import { T, buzz, sfx } from '../kit';

export type V2 = number[];
/** An arrow in screen pixels, for use inside an Svg. */
export function Arr({ a, b, c, w = 6, dash, o = 1 }: { a: V2; b: V2; c: string; w?: number; dash?: string; o?: number }) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 3) return <Circle cx={a[0]} cy={a[1]} r={w * .9} fill={c} opacity={o} />;
  const x = dx / L, y = dy / L, h = Math.min(w * 2.8, L * .7), q = h * .58, e = h * .75;
  return <G opacity={o}><Path d={`M${a[0]} ${a[1]}L${b[0] - x * e} ${b[1] - y * e}`} stroke={c} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeDasharray={dash} /><Path d={`M${b[0]} ${b[1]}L${b[0] - x * h - y * q} ${b[1] - y * h + x * q}L${b[0] - x * h + y * q} ${b[1] - y * h - x * q}z`} fill={c} stroke={c} strokeWidth={2.5} strokeLinejoin="round" /></G>;
}
/** Square paper from (x0,y0) to (x1,y1) in screen pixels with steps of u, passing through the origin (ox, oy). */
export const Net = ({ x0, y0, x1, y1, ox, oy, u, c, ax, w = 2 }: { x0: number; y0: number; x1: number; y1: number; ox: number; oy: number; u: number; c: string; ax?: string; w?: number }) => { let d = ''; for (let x = ox - Math.floor((ox - x0 + .5) / u) * u; x <= x1 + .5; x += u) d += `M${x.toFixed(1)} ${y0}V${y1}`; for (let y = oy - Math.floor((oy - y0 + .5) / u) * u; y <= y1 + .5; y += u) d += `M${x0} ${y.toFixed(1)}H${x1}`; return <G><Path d={d} stroke={c} strokeWidth={w} />{ax && <Path d={`M${x0} ${oy}H${x1}M${ox} ${y0}V${y1}`} stroke={ax} strokeWidth={w + 1.6} />}</G>; };
/** Minus signs that look right next to digits. */
export const nm = (v: number | string) => String(typeof v === 'number' ? +v.toFixed(2) : v).replace('-', '−');
export const vec = (v: (number | string)[]) => `[${v.map(nm).join(', ')}]`;
/** A matrix between brackets. Cells can glow and can be tapped. */
export function Mat({ m, s = 21, cw = 42, ch = 38, c = '#22323B', hot, bg, onCell, id = 'm', gap = 3 }: { m: (number | string)[][]; s?: number; cw?: number; ch?: number; c?: string; hot?: (r: number, k: number) => string | undefined; bg?: string; onCell?: (r: number, k: number) => void; id?: string; gap?: number }) {
  const side = (l: boolean) => <View style={{ width: 8, borderColor: c, borderTopWidth: 3.5, borderBottomWidth: 3.5, ...(l ? { borderLeftWidth: 3.5, borderTopLeftRadius: 5, borderBottomLeftRadius: 5 } : { borderRightWidth: 3.5, borderTopRightRadius: 5, borderBottomRightRadius: 5 }) }} />;
  return <View style={{ flexDirection: 'row' }}>{side(true)}<View style={{ padding: 3, gap }}>{m.map((r, i) => <View key={i} style={{ flexDirection: 'row', gap }}>{r.map((v, k) => { const h = hot?.(i, k), box = { width: cw, height: ch, borderRadius: 9, backgroundColor: h ?? bg ?? 'transparent', alignItems: 'center' as const, justifyContent: 'center' as const }, t = <T w="h" s={String(v).length > 3 ? s * .78 : s} c={h ? '#fff' : c}>{nm(v)}</T>; return onCell ? <Pressable key={k} testID={`${id}-${i}-${k}`} accessibilityRole="button" accessibilityLabel={`Row ${i + 1}, column ${k + 1}: ${v}`} onPress={() => { sfx('tap'); buzz('light'); onCell(i, k); }} style={box}>{t}</Pressable> : <View key={k} style={box}>{t}</View>; })}</View>)}</View>{side(false)}</View>;
}
