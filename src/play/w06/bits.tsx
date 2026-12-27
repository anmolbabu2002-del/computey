/** Small parts shared by the games of Chance Canyon. The games themselves have nothing in common on purpose. */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Game, Hand, P, Pop, T, sfx, useIdle } from '../kit';
import { Opts, optX } from '../w05/curve';

export type S = P & { on: () => void; p: (v: number) => void };
/** Plays scenes one after another. `p` reports progress inside a scene from 0 to 1. */
export function Stage({ g, W, H, L, children }: P & { L: React.ComponentType<S>[]; children?: React.ReactNode }) {
  const [st, setSt] = useState(0), n = L.length, C = L[Math.min(st, n - 1)];
  return <>{children}<C key={st} g={g} W={W} H={H} on={() => { setSt(st + 1); g.prog((st + 1) / n); }} p={v => g.prog((st + Math.min(1, v)) / n)} /></>;
}
/** Repeatable luck: the same seed always throws the same dice. */
export const rnd = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** A question with a row of answers. It remembers misses and points at the answer when somebody is stuck. */
export function Ask({ g, W, H, c, k, o, y, ok, no, on, size = 21, bg, ink, bottom }: { g: Game; W: number; H: number; c: string; k: string; o: string[]; y: string; ok?: string; no: string | Record<string, string>; on: () => void; size?: number; bg?: string; ink?: string; bottom?: number }) {
  const [off, setOff] = useState<string[]>([]), [done, setDone] = useState(false), idle = useIdle(off.length + '|' + done, 4500);
  const ask = (s: string) => { if (done) return; if (s === y) { setDone(true); sfx('match'); g.ok(c, k, ok); on(); } else { setOff([...off, s]); g.no(c, k, typeof no === 'string' ? no : no[s]); } };
  return <><Opts id={k} o={o} off={off} won={done ? y : undefined} on={ask} size={W < 350 ? size * .86 : size} c={bg} ink={ink} bottom={bottom} />{idle && !done && off.length > 0 && <Hand x={optX(W, o.length, o.indexOf(y))} y={H - (bottom ?? 20) - 28} />}</>;
}
/** A white label. */
export const Lab = ({ s, c = '#22323B', bg = '#fff', size = 18, r = 14 }: { s: React.ReactNode; c?: string; bg?: string; size?: number; r?: number }) => <View style={{ backgroundColor: bg, borderRadius: r, paddingHorizontal: size * .72, paddingVertical: size * .36 }}><T w="h" s={size} c={c} a="center">{s}</T></View>;
/** Two big coloured buttons side by side. */
export const Duo = ({ a, b, on, bottom = 18 }: { a: [string, string, string]; b: [string, string, string]; on: (id: string) => void; bottom?: number }) => <View style={{ position: 'absolute', left: 16, right: 16, bottom, flexDirection: 'row', gap: 12, zIndex: 12 }}>{[a, b].map(([id, s, c]) => <Pressable key={id} testID={id} accessibilityRole="button" accessibilityLabel={s} onPress={() => { sfx('tap'); on(id); }} style={{ flex: 1, height: 60, borderRadius: 20, backgroundColor: c, borderBottomWidth: 6, borderColor: 'rgba(0,0,0,.28)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}><T w="h" s={19} c="#fff" a="center">{s}</T></Pressable>)}</View>;
/** A die with proper pips. */
const PIP = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
export const Die = ({ n, s, c = '#fff', ink = '#22323B' }: { n: number; s: number; c?: string; ink?: string }) => <Svg width={s} height={s} viewBox="0 0 40 40"><Rect x={1} y={3} width={38} height={37} rx={10} fill="rgba(0,0,0,.25)" /><Rect x={1} y={1} width={38} height={36} rx={10} fill={c} />{PIP[n].map(i => <Circle key={i} cx={10 + (i % 3) * 10} cy={9 + Math.floor(i / 3) * 10} r={3.7} fill={ink} />)}</Svg>;
/** Path for columns standing on a line. */
export const bars = (v: number[], x: number, y: number, w: number, h: number, gap = .16) => { const u = w / v.length; return v.map((a, i) => { const t = a * h; return t <= 0 ? '' : `M${(x + (i + gap / 2) * u).toFixed(1)} ${y}v${(-t).toFixed(1)}h${(u * (1 - gap)).toFixed(1)}v${t.toFixed(1)}z`; }).join(''); };
export const Bars = ({ v, x, y, w, h, c, gap }: { v: number[]; x: number; y: number; w: number; h: number; c: string; gap?: number }) => <Path d={bars(v, x, y, w, h, gap)} fill={c} stroke={c} strokeWidth={3} strokeLinejoin="round" />;
/** Bell with middle m and spread s, height 1. */
export const bell = (m = 0, s = 1) => (x: number) => Math.exp(-(((x - m) / s) ** 2) / 2);
/** A fraction with a proper line. */
export const Frac = ({ a, b, s = 26, c = '#22323B' }: { a: React.ReactNode; b: React.ReactNode; s?: number; c?: string }) => <View style={{ alignItems: 'center' }}><T w="h" s={s} c={c}>{a}</T><View style={{ height: Math.max(3, s * .12), alignSelf: 'stretch', minWidth: s * .9, borderRadius: 3, backgroundColor: c }} /><T w="h" s={s} c={c}>{b}</T></View>;
export const Zoom = ({ children, k }: { children: React.ReactNode; k: React.Key }) => <Pop key={k}>{children}</Pop>;
