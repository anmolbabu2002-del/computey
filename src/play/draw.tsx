import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Emo, T } from './kit';

/* Small drawings that sit inside the toys. */
const INK = '#22323B';
/** Columns with values above and names below. */
export const Cols = ({ v, w, h, s, c = '#3B82F6', mx, f = String, ink = INK, hot = -1, hc = '#F2A33A' }: { v: number[]; w: number; h: number; s?: string[]; c?: string | string[]; mx?: number; f?: (v: number) => string; ink?: string; hot?: number; hc?: string }) => { const M = mx ?? Math.max(...v, .0001), b = w / v.length, sh = s ? 18 : 0, H = h - sh - 18; return <View style={{ width: w, height: h }}>{v.map((q, i) => { const k = Math.max(2, q / M * H); return <View key={i} style={{ position: 'absolute', left: i * b, width: b, top: 0, height: h, alignItems: 'center' }}><View style={{ position: 'absolute', bottom: sh + k, alignItems: 'center' }}><T w="h" s={Math.min(14, b / 2.6)} c={ink}>{f(q)}</T></View><View style={{ position: 'absolute', bottom: sh, width: b * .68, height: k, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: i === hot ? hc : Array.isArray(c) ? c[i % c.length] : c }} />{s && <View style={{ position: 'absolute', bottom: 0 }}><T w="h" s={Math.min(13.5, b / Math.max(3, s[i].length) * 1.5)} c={ink}>{s[i]}</T></View>}</View>; })}</View>; };
/** Big emoji in a row, faded until its turn comes. */
export const Emos = ({ e, w, h, n = 99, gap = 0 }: { e: string[]; w: number; h: number; n?: number; gap?: number }) => <View style={{ width: w, height: h, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap }}>{e.map((v, i) => <Emo key={i} e={v} s={Math.min(h * .62, w / e.length * .62)} style={{ opacity: i < n ? 1 : .22 }} />)}</View>;
/** A white panel that holds a drawing. */
export const Panel = ({ w, h, c = '#fff', children }: { w: number; h: number; c?: string; children?: React.ReactNode }) => <View style={{ position: 'absolute', left: 14, top: 0, width: w - 28, height: h, borderRadius: 20, backgroundColor: c, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>{children}</View>;
/** Lines through values 0..1, each its own colour. */
export const Lines2 = ({ v, w, h, c, dash }: { v: number[][]; w: number; h: number; c: string[]; dash?: number }) => <Svg width={w} height={h}>{v.map((a, k) => <Path key={k} d={a.map((q, i) => `${i ? 'L' : 'M'}${(6 + i / Math.max(1, a.length - 1) * (w - 12)).toFixed(1)} ${(h - 6 - Math.max(0, Math.min(1, q)) * (h - 12)).toFixed(1)}`).join('')} stroke={c[k]} strokeWidth={4} fill="none" strokeLinejoin="round" strokeDasharray={k === dash ? '6 6' : undefined} />)}</Svg>;
/** A label on a coloured tag. */
export const Tag = ({ s, c = '#FFD23F', ink = INK, size = 16 }: { s: string; c?: string; ink?: string; size?: number }) => <View style={{ backgroundColor: c, borderRadius: 11, paddingHorizontal: 10, paddingVertical: 4 }}><T w="h" s={size} c={ink} a="center">{s}</T></View>;
/** A bar that fills up. */
export const Gauge = ({ v, w, c = '#12A862', h = 20, bg = '#0002' }: { v: number; w: number; c?: string; h?: number; bg?: string }) => <View style={{ width: w, height: h, borderRadius: h / 2, backgroundColor: bg, overflow: 'hidden' }}><View style={{ width: Math.max(0, Math.min(1, v)) * w, height: h, backgroundColor: c }} /></View>;
/** Dots on a square field. */
export const Dots = ({ p, w, h, r = 9 }: { p: [number, number, string][]; w: number; h: number; r?: number }) => <Svg width={w} height={h}>{[...new Set(p.map(q => q[2]))].map(c => <Path key={c} d={p.filter(q => q[2] === c).map(q => `M${(q[0] * w).toFixed(1)} ${(q[1] * h).toFixed(1)}h.1`).join('')} stroke={c} strokeWidth={r} strokeLinecap="round" />)}</Svg>;
/** Runs an expensive simulation once, when it is first needed. */
export const once = <A,>(f: () => A) => { let v: A | undefined; return () => (v ??= f()); };
