/** Drawing tools shared by the pictures, the animated scenes and the labs. */
import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as ST } from 'react-native-svg';
import { F, SERIES, blend, useTheme } from '../theme';
import { MAXW, Pop, Row, T } from '../ui/kit';
import { Formula, Rich } from '../ui/Rich';
import { fmt } from '../engine/util';

/** Content width inside the lesson column. */
export const useW = () => Math.min(useWindowDimensions().width, MAXW) - 40;

// ------------------------------------------------------------------ plotting frame shared by visuals and labs
export type Fr = { w: number; h: number; X: (v: number) => number; Y: (v: number) => number; ix: (p: number) => number; iy: (p: number) => number; x: [number, number]; y: [number, number] };
export function frame(w: number, h: number, x: [number, number], y: [number, number], pad = 10): Fr {
  const sx = (w - 2 * pad) / (x[1] - x[0]), sy = (h - 2 * pad) / (y[1] - y[0]);
  return { w, h, x, y, X: v => pad + (v - x[0]) * sx, Y: v => h - pad - (v - y[0]) * sy, ix: p => (p - pad) / sx + x[0], iy: p => (h - pad - p) / sy + y[0] };
}
const nice = (a: number, b: number) => { const r = (b - a) / 5, m = Math.pow(10, Math.floor(Math.log10(r))), k = r / m; return m * (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10); };
export function Axes({ f, xl, yl, nums = true, grid = true }: { f: Fr; xl?: string; yl?: string; nums?: boolean; grid?: boolean }) {
  const th = useTheme(), xs: number[] = [], ys: number[] = [], dx = nice(...f.x), dy = nice(...f.y);
  for (let v = Math.ceil(f.x[0] / dx) * dx; v <= f.x[1] + 1e-9; v += dx) xs.push(v);
  for (let v = Math.ceil(f.y[0] / dy) * dy; v <= f.y[1] + 1e-9; v += dy) ys.push(v);
  const x0 = f.x[0] <= 0 && f.x[1] >= 0 ? 0 : f.x[0], y0 = f.y[0] <= 0 && f.y[1] >= 0 ? 0 : f.y[0];
  return (
    <G>
      {grid && xs.map(v => <Line key={'x' + v} x1={f.X(v)} x2={f.X(v)} y1={f.Y(f.y[0])} y2={f.Y(f.y[1])} stroke={th.line} strokeWidth={1} />)}
      {grid && ys.map(v => <Line key={'y' + v} y1={f.Y(v)} y2={f.Y(v)} x1={f.X(f.x[0])} x2={f.X(f.x[1])} stroke={th.line} strokeWidth={1} />)}
      <Line x1={f.X(f.x[0])} x2={f.X(f.x[1])} y1={f.Y(y0)} y2={f.Y(y0)} stroke={th.faint} strokeWidth={2} />
      <Line y1={f.Y(f.y[0])} y2={f.Y(f.y[1])} x1={f.X(x0)} x2={f.X(x0)} stroke={th.faint} strokeWidth={2} />
      {nums && xs.filter(v => Math.abs(v - x0) > 1e-9).map(v => <ST key={'nx' + v} x={f.X(v)} y={Math.min(f.h - 3, f.Y(y0) + 13)} fontSize={10.5} fill={th.sub} fontFamily={F.b} textAnchor="middle">{fmt(v)}</ST>)}
      {nums && ys.filter(v => Math.abs(v - y0) > 1e-9 && !(yl && f.Y(v) < 26)).map(v => <ST key={'ny' + v} x={f.X(x0) > 26 ? f.X(x0) - 5 : f.X(x0) + 5} y={f.Y(v) + 4} fontSize={10.5} fill={th.sub} fontFamily={F.b} textAnchor={f.X(x0) > 26 ? 'end' : 'start'}>{fmt(v)}</ST>)}
      {[xl && [xl, f.w - 12, f.Y(y0) - 7, 'end'], yl && [yl, f.X(x0) + 7, 16, 'start']].map(q => q && [0, 1].map(k => <ST key={`${q[3]}${k}`} x={q[1]} y={q[2]} fontSize={12} fill={k ? th.sub : th.card} stroke={k ? 'none' : th.card} strokeWidth={k ? 0 : 4} fontFamily={F.x} textAnchor={q[3] as 'end' | 'start'}>{q[0]}</ST>))}
    </G>
  );
}
export function curve(f: Fr, fn: (x: number) => number, a = f.x[0], b = f.x[1], n = 90): string {
  let d = '', pen = false; const lo = f.y[0] - (f.y[1] - f.y[0]) * .05, hi = f.y[1] + (f.y[1] - f.y[0]) * .05;
  for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = fn(x); if (!isFinite(y) || y < lo || y > hi) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${f.X(x).toFixed(1)} ${f.Y(y).toFixed(1)}`; pen = true; }
  return d;
}
export const Curve = ({ f, fn, c, w = 3.5, dash, a, b }: { f: Fr; fn: (x: number) => number; c: string; w?: number; dash?: string; a?: number; b?: number }) => <Path d={curve(f, fn, a, b)} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />;
/** Point classes are told apart by colour AND shape. */
export function Dot({ x, y, k = 0, r = 6, o = 1, ring }: { x: number; y: number; k?: number; r?: number; o?: number; ring?: string }) {
  const th = useTheme(), c = SERIES[k % SERIES.length], st = { fill: c, stroke: ring ?? th.card, strokeWidth: ring ? 3 : 1.6, opacity: o };
  if (k % 3 === 1) return <Path d={`M${x} ${y - r * 1.2}L${x + r * 1.15} ${y + r * .85}H${x - r * 1.15}z`} {...st} strokeLinejoin="round" />;
  if (k % 3 === 2) return <Rect x={x - r * .88} y={y - r * .88} width={r * 1.76} height={r * 1.76} rx={2} {...st} />;
  return <Circle cx={x} cy={y} r={r} {...st} />;
}
export function Panel({ children, h, w, pad = 0, soft }: { children: React.ReactNode; h?: number; w?: number; pad?: number; soft?: boolean }) {
  const th = useTheme();
  return <View style={{ borderRadius: 18, borderWidth: 2, borderColor: th.line, backgroundColor: soft ? th.soft : th.card, overflow: 'hidden', height: h, width: w, padding: pad, alignSelf: 'center' }}>{children}</View>;
}

// ------------------------------------------------------------------ code
const KW = /^(def|return|for|in|if|elif|else|while|import|from|as|class|and|or|not|True|False|None|with|try|except|lambda|break|continue|pass|SELECT|FROM|WHERE|GROUP|BY|ORDER|JOIN|ON|AS|COUNT|AVG|SUM|LIMIT|DESC|git|docker|cd|ls)$/;
export function hl(line: string): [string, string][] {
  const o: [string, string][] = []; const re = /(#.*$)|(f?"[^"]*"|f?'[^']*')|(\b\d[\d_]*\.?\d*(?:e-?\d+)?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g; let m;
  while ((m = re.exec(line))) o.push([m[0], m[1] ? '#7D98A5' : m[2] ? '#9BE28A' : m[3] ? '#FFB86B' : m[4] ? (KW.test(m[4]) ? '#FF8AC0' : line[re.lastIndex] === '(' ? '#7CC8FF' : '#E4F1F4') : '#A9C3CE']);
  return o;
}
export const CodeLine = ({ s, size = 14.5 }: { s: string; size?: number }) => <Text maxFontSizeMultiplier={1.15} style={{ fontFamily: F.m, fontSize: size, lineHeight: size * 1.6, color: '#E4F1F4' }}>{hl(s).map(([t, c], i) => <Text key={i} style={{ color: c }}>{t}</Text>)}{s === '' ? ' ' : ''}</Text>;
/** Shrinks code a little on narrow phones so that lines rarely need sideways scrolling. */
export const codeSize = (w: number, chars: number) => Math.max(11.5, Math.min(14.5, w / (chars * .605)));
export function Code({ src, out }: { src: string; out?: string }) {
  const th = useTheme(), ls = src.split('\n'), sz = codeSize(useW() - 28, Math.max(...ls.map(l => l.length)));
  return (
    <View style={{ borderRadius: 16, backgroundColor: th.codeBg, overflow: 'hidden', alignSelf: 'stretch' }}>
      <Row g={6} style={{ paddingHorizontal: 14, paddingTop: 11 }}>{['#FF6B6B', '#FFC21A', '#2AD384'].map(c => <View key={c} style={{ width: 9, height: 9, borderRadius: 9, backgroundColor: c }} />)}</Row>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 14, paddingTop: 9 }}><View>{ls.map((l, i) => <CodeLine key={i} s={l} size={sz} />)}</View></ScrollView>
      {out !== undefined && <View style={{ borderTopWidth: 1.5, borderColor: '#29424F', padding: 14, paddingVertical: 10 }}><Text maxFontSizeMultiplier={1.15} style={{ fontFamily: F.m, fontSize: 13.5, lineHeight: 21, color: '#8CFFE9' }}>{out}</Text></View>}
    </View>
  );
}

// ------------------------------------------------------------------ grids & matrices
export function Matrix({ m, hot, cell = 38, blank }: { m: number[][]; hot?: [number, number][]; cell?: number; blank?: (r: number, c: number) => React.ReactNode }) {
  const th = useTheme(), wide = Math.max(...m.flat().map(v => fmt(v).length)), w = Math.max(cell, wide * 9.5 + 12);
  return (
    <View style={{ borderLeftWidth: 3, borderRightWidth: 3, borderColor: th.ink, borderRadius: 7, paddingHorizontal: 4, paddingVertical: 2 }}>
      {m.map((row, i) => <Row key={i} g={0}>{row.map((v, j) => { const h = hot?.some(q => q[0] === i && q[1] === j); return <View key={j} style={{ width: w, height: cell, alignItems: 'center', justifyContent: 'center', borderRadius: 9, backgroundColor: h ? th.goldSoft : 'transparent' }}>{blank?.(i, j) ?? <T w="h" s={17} c={h ? th.goldInk : th.ink}>{fmt(v)}</T>}</View>; })}</Row>)}
    </View>
  );
}
/** Real buttons laid over a drawing, so that its squares can be tapped and read aloud. */
export const Cells = ({ rows, cols, s, on, label, skip }: { rows: number; cols: number; s: number; on: (r: number, c: number) => void; label?: (r: number, c: number) => string; skip?: (r: number, c: number) => boolean }) => <>{Array.from({ length: rows * cols }, (_, i) => { const r = Math.floor(i / cols), c = i % cols; return skip?.(r, c) ? null : <Pressable key={i} testID={`at-${r}-${c}`} accessibilityRole="button" accessibilityLabel={label?.(r, c) ?? `row ${r + 1}, column ${c + 1}`} onPress={() => on(r, c)} style={{ position: 'absolute', left: c * s, top: r * s, width: s, height: s }} />; })}</>;
export function Pixels({ g, size, nums, max, onCell, marks }: { g: number[][]; size: number; nums?: boolean; max?: number; onCell?: (r: number, c: number) => void; marks?: (r: number, c: number) => string | undefined }) {
  const th = useTheme(), mx = max ?? Math.max(1e-6, ...g.flat().map(Math.abs)), n = Math.max(g[0].length, 1), s = size / n;
  return (
    <View style={{ width: size, height: s * g.length }}><Svg width={size} height={s * g.length}>
      {g.map((row, r) => row.map((v, c) => {
        const k = Math.min(1, Math.abs(v) / mx), col = v < 0 ? blend('#FFFFFF', '#1B93E6', k) : blend('#FFFFFF', '#1A2B37', k), m = marks?.(r, c);
        return <G key={r + '-' + c}><Rect x={c * s + .5} y={r * s + .5} width={s - 1} height={s - 1} rx={Math.min(5, s * .16)} fill={col} stroke={m ?? th.line} strokeWidth={m ? 3 : 1} />{nums && <ST x={c * s + s / 2} y={r * s + s / 2 + s * .13} fontSize={Math.min(15, s * .38)} fontFamily={F.x} textAnchor="middle" fill={k > .5 ? '#fff' : '#22323B'}>{fmt(v, 1)}</ST>}</G>;
      }))}
    </Svg>{onCell && <Cells rows={g.length} cols={n} s={s} on={onCell} label={(r, c) => `row ${r + 1}, column ${c + 1}: ${fmt(g[r][c], 1)}`} />}</View>
  );
}

