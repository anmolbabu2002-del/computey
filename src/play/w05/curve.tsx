/** Helpers for Slope Summit: curves as paths, a tiny animation clock and a row of answers. */
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { Chip } from '../kit';

export type Fn = (x: number) => number;
/** A function drawn from a to b. X and Y turn maths into pixels. */
export const line = (f: Fn, a: number, b: number, X: Fn, Y: Fn, n = 70) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; }).join('');
/** The same, closed towards the ground: a hill you can fill. */
export const hill = (f: Fn, a: number, b: number, X: Fn, Y: Fn, ground: number, n = 70) => `${line(f, a, b, X, Y, n)}L${X(b)} ${ground}L${X(a)} ${ground}z`;
export const slope = (f: Fn, x: number, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);
export const ez = (t: number) => t * t * (3 - 2 * t);
/** Runs `step` with t from 0 to 1. A new run stops the old one, and leaving the scene stops everything. */
export function useRun() {
  const r = useRef<any>(null); useEffect(() => () => clearInterval(r.current), []);
  return (ms: number, step: (t: number) => void, done?: () => void) => { clearInterval(r.current); const t0 = Date.now(); r.current = setInterval(() => { const t = Math.min(1, (Date.now() - t0) / ms); step(t); if (t >= 1) { clearInterval(r.current); done?.(); } }, 33); };
}
/** Answers in one row at the bottom. */
export const Opts = ({ id, o, off = [], on, size = 22, c = '#fff', ink = '#22323B', bottom = 20 }: { id: string; o: string[]; off?: string[]; on: (s: string) => void; size?: number; c?: string; ink?: string; bottom?: number }) => <View style={{ position: 'absolute', left: 16, right: 16, bottom, flexDirection: 'row', gap: 10, zIndex: 12 }}>{o.map(s => <View key={s} style={{ flex: 1 }}><Chip id={`${id}-${s}`} s={s} size={size} c={c} ink={ink} dis={off.includes(s)} on={() => on(s)} /></View>)}</View>;
/** Where the finger should point when the row above waits for answer number i. */
export const optX = (W: number, n: number, i: number) => 16 + (W - 32 + 10) * (i + .5) / n - 5;
