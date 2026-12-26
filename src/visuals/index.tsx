import React from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as ST } from 'react-native-svg';
import type { Pt, TreeNode, Visual } from '../content/dsl';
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
      {nums && ys.filter(v => Math.abs(v - y0) > 1e-9).map(v => <ST key={'ny' + v} x={f.X(x0) > 26 ? f.X(x0) - 5 : f.X(x0) + 5} y={f.Y(v) + 4} fontSize={10.5} fill={th.sub} fontFamily={F.b} textAnchor={f.X(x0) > 26 ? 'end' : 'start'}>{fmt(v)}</ST>)}
      {xl && <ST x={f.w - 12} y={f.Y(y0) - 7} fontSize={12} fill={th.sub} fontFamily={F.x} textAnchor="end">{xl}</ST>}
      {yl && <ST x={f.X(x0) + 7} y={16} fontSize={12} fill={th.sub} fontFamily={F.x}>{yl}</ST>}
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

// ------------------------------------------------------------------ the visual switchboard
export function Vis({ v, color }: { v: Visual; color?: string }) {
  const th = useTheme(), W = useW(), col = color ?? th.primary;
  switch (v.t) {
    case 'flow': return (
      <Row g={5} wrap style={{ justifyContent: 'center', rowGap: 9 }}>{v.items.map((x, i) => <Pop key={i} d={i * 130} from="up"><Row g={5}>{i > 0 && <T w="h" s={20} c={th.faint}>→</T>}<View style={{ borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: i === v.hot ? th.orange : col, backgroundColor: i === v.hot ? th.orangeSoft : th.card, paddingHorizontal: 12, paddingVertical: 9 }}><T w="x" s={15} a="center">{x}</T></View></Row></Pop>)}</Row>);
    case 'fx': return <View style={{ alignSelf: 'stretch', borderRadius: 18, backgroundColor: th.soft, paddingVertical: 16, paddingHorizontal: 12, alignItems: 'center', gap: 6 }}><Formula f={v.f} />{v.note && <T w="r" s={14} c={th.sub} a="center">{v.note}</T>}</View>;
    case 'code': return <Code src={v.src} out={v.out} />;
    case 'big': return <Pop><View style={{ alignItems: 'center', backgroundColor: th.soft, borderRadius: 20, padding: 18 }}><T w="h" s={v.n.length > 9 ? 34 : 52} c={col} a="center">{v.n}</T><T w="b" s={15} c={th.sub} a="center">{v.s}</T></View></Pop>;
    case 'emo': return <Row g={10} wrap style={{ justifyContent: 'center' }}>{v.items.map((x, i) => <Pop key={i} d={i * 110}>{/[A-Za-z0-9]/.test(x) ? <View style={{ backgroundColor: th.soft, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}><T w="h" s={17}>{x}</T></View> : /^[→+=?×−÷≠≈]$/.test(x) ? <T w="h" s={30} c={th.faint}>{x}</T> : <Text style={{ fontSize: v.items.length > 6 ? 32 : 44, lineHeight: v.items.length > 6 ? 42 : 56 }}>{x}</Text>}</Pop>)}</Row>;
    case 'mats': return <Row g={8} wrap style={{ justifyContent: 'center' }}>{v.items.map((x, i) => typeof x === 'string' ? <T key={i} w="h" s={x.length > 2 ? 16 : 24} c={th.sub}>{x}</T> : <Matrix key={i} m={x} cell={v.items.length > 4 ? 32 : 38} hot={v.hot?.filter(h => h[0] === i).map(h => [h[1], h[2]])} />)}</Row>;
    case 'bars': {
      const mx = v.max ?? Math.max(...v.rows.map(r => Math.abs(r[1]))), lw = Math.min(W * .4, Math.max(...v.rows.map(r => r[0].length)) * 8.4 + 8);
      return <View style={{ alignSelf: 'stretch', gap: 8 }}>{v.rows.map(([l, n], i) => <Row key={i} g={8}><T w="b" s={14} style={{ width: lw }} a="right" n={2}>{l}</T><View style={{ flex: 1, height: 24, borderRadius: 8, backgroundColor: th.soft }}><View style={{ height: 24, borderRadius: 8, width: `${Math.max(1.5, Math.abs(n) / mx * 100)}%`, backgroundColor: n < 0 ? th.bad : i === v.hot ? th.orange : col }} /></View><T w="h" s={14} style={{ minWidth: 38 }}>{fmt(n)}{v.unit ?? ''}</T></Row>)}</View>;
    }
    case 'table': return <TableView head={v.head} rows={v.rows} hot={v.hot} />;
    case 'cmp': return <Row g={10} style={{ alignSelf: 'stretch', alignItems: 'stretch' }}>{[v.a, v.b].map(([h, ls], i) => <Pop key={i} d={i * 160} from="up" style={{ flex: 1 }}><View style={{ flex: 1, borderRadius: 18, padding: 13, gap: 7, backgroundColor: i ? th.orangeSoft : th.blueSoft }}><T w="h" s={16.5} c={i ? th.orangeInk : th.blueInk}>{h}</T>{ls.map((x, j) => <Rich key={j} s={x} size={14.5} />)}</View></Pop>)}</Row>;
    case 'time': return <View style={{ alignSelf: 'stretch' }}>{v.rows.map(([a, b], i) => <Row key={i} g={12} style={{ alignItems: 'stretch' }}><T w="h" s={15} c={col} style={{ width: 58, paddingTop: 3 }} a="right">{a}</T><View style={{ alignItems: 'center' }}><View style={{ width: 14, height: 14, borderRadius: 14, backgroundColor: col, marginTop: 6 }} />{i < v.rows.length - 1 && <View style={{ width: 3, flex: 1, backgroundColor: th.line }} />}</View><View style={{ flex: 1, paddingBottom: 12, paddingTop: 1 }}><Rich s={b} size={15} /></View></Row>)}</View>;
    case 'pix': return <View style={{ alignSelf: 'center' }}><Pixels g={v.g} size={Math.min(W * .62, v.g[0].length * 46)} nums={v.nums} max={v.max} /></View>;
    case 'stack': return <View style={{ alignSelf: 'center', width: Math.min(W, 330), gap: 5 }}>{v.items.map((x, i) => <Pop key={i} d={(v.items.length - i) * 90} from="down"><View style={{ borderRadius: 12, paddingVertical: 9, paddingHorizontal: 12, backgroundColor: i === v.hot ? th.orange : blend(col, th.bg, .12 + .5 * i / v.items.length) }}><T w="x" s={15} a="center" c={i === v.hot ? '#fff' : i / v.items.length > .55 ? th.ink : '#fff'}>{x}</T></View></Pop>)}{v.note && <T w="r" s={13.5} c={th.sub} a="center">{v.note}</T>}</View>;
    case 'tree': return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: W, justifyContent: 'center' }}><TreeV n={v.root} col={col} /></ScrollView>;
    case 'net': return <Net layers={v.layers} labels={v.labels} off={v.off} w={Math.min(W, 340)} col={col} />;
    case 'heat': return <Heat m={v.m} r={v.r} c={v.c} nums={v.nums} w={W} col={col} />;
    case 'venn': { const w = Math.min(W, 290); return <Svg width={w} height={w * .6} viewBox="0 0 290 174" style={{ alignSelf: 'center' }}><Circle cx="105" cy="87" r="80" fill={th.blue} opacity={.32} /><Circle cx="185" cy="87" r="80" fill={th.orange} opacity={.32} /><Circle cx="105" cy="87" r="80" stroke={th.blue} strokeWidth={3} fill="none" /><Circle cx="185" cy="87" r="80" stroke={th.orange} strokeWidth={3} fill="none" />{[[v.a, 66], [v.ab ?? 'both', 145], [v.b, 224]].map(([s, x]) => <ST key={s} x={x} y={92} fontSize={15} fontFamily={F.x} fill={th.ink} textAnchor="middle">{s}</ST>)}</Svg>; }
    case 'graph': {
      const w = Math.min(W, 340), h = 190, X = (x: number) => 26 + x * (w - 52), Y = (y: number) => 26 + y * (h - 52);
      return <Svg width={w} height={h} style={{ alignSelf: 'center' }}>{v.edges.map(([a, b, l], i) => { const A = v.nodes[a], B = v.nodes[b], x1 = X(A[1]), y1 = Y(A[2]), x2 = X(B[1]), y2 = Y(B[2]), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, ex = x2 - ux * 23, ey = y2 - uy * 23; return <G key={i}><Line x1={x1} y1={y1} x2={v.dir ? ex : x2} y2={v.dir ? ey : y2} stroke={th.faint} strokeWidth={2.6} />{v.dir && <Path d={`M${ex} ${ey}L${ex - ux * 10 - uy * 6} ${ey - uy * 10 + ux * 6}M${ex} ${ey}L${ex - ux * 10 + uy * 6} ${ey - uy * 10 - ux * 6}`} stroke={th.faint} strokeWidth={2.6} strokeLinecap="round" />}{l && <ST x={(x1 + x2) / 2 - uy * 11} y={(y1 + y2) / 2 + ux * 11 + 4} fontSize={12.5} fontFamily={F.x} fill={th.orangeInk} textAnchor="middle">{l}</ST>}</G>; })}{v.nodes.map(([s, x, y], i) => <G key={i}><Circle cx={X(x)} cy={Y(y)} r={21} fill={v.hot?.includes(i) ? th.orange : col} /><ST x={X(x)} y={Y(y) + 4.500} fontSize={s.length > 4 ? 10 : 13.500} fontFamily={F.x} fill="#fff" textAnchor="middle">{s}</ST></G>)}</Svg>;
    }
    case 'plot': {
      const h = Math.min(230, W * .62), f = frame(W - 4, h, v.x, v.y, 16);
      return <View style={{ alignSelf: 'stretch', gap: 7 }}><Panel h={h + 4}><Svg width={W - 4} height={h}>
        <Axes f={f} xl={v.xl} yl={v.yl} />
        {v.fillTo && v.f && <Path d={`M${f.X(v.fillTo[0])} ${f.Y(0)}L${curve(f, v.f[0], v.fillTo[0], v.fillTo[1]).slice(1)}L${f.X(v.fillTo[1])} ${f.Y(0)}z`} fill={col} opacity={.25} />}
        {v.res && v.f && v.pts?.map((p, i) => <Line key={i} x1={f.X(p[0])} x2={f.X(p[0])} y1={f.Y(p[1])} y2={f.Y(v.f![0](p[0]))} stroke={th.bad} strokeWidth={2.500} strokeDasharray="4 3" />)}
        {v.f?.map((fn, i) => <Curve key={i} f={f} fn={fn} c={v.f!.length > 1 ? SERIES[i] : col} />)}
        {v.v?.map((x, i) => <Line key={i} x1={f.X(x)} x2={f.X(x)} y1={8} y2={h - 8} stroke={th.orange} strokeWidth={2.500} strokeDasharray="6 5" />)}
        {v.pts?.map((p, i) => <Dot key={i} x={f.X(p[0])} y={f.Y(p[1])} k={p[2] ?? 0} />)}
        {v.marks?.map((m, i) => <G key={i}><Circle cx={f.X(m.x)} cy={f.Y(m.y)} r={6} fill={th.orange} stroke={th.card} strokeWidth={2} /><ST x={Math.min(W - 14, Math.max(12, f.X(m.x)))} y={f.Y(m.y) < 32 ? f.Y(m.y) + 22 : f.Y(m.y) - 12} fontSize={12.500} fontFamily={F.x} fill={th.orangeInk} textAnchor={f.X(m.x) > W * .72 ? 'end' : f.X(m.x) < W * .2 ? 'start' : 'middle'}>{m.s}</ST></G>)}
      </Svg></Panel>{v.names && <Row g={14} wrap style={{ justifyContent: 'center' }}>{v.names.map((s, i) => <Row key={s} g={6}><View style={{ width: 16, height: 5, borderRadius: 4, backgroundColor: SERIES[i] }} /><T w="b" s={13.5} c={th.sub}>{s}</T></Row>)}</Row>}</View>;
    }
  }
}
export function TableView({ head, rows, hot, onCell, cellTone }: { head: string[]; rows: (string | number)[][]; hot?: number; onCell?: (r: number, c: number) => void; cellTone?: (r: number, c: number) => string | undefined }) {
  const th = useTheme(), W = useW(), wd = head.map((h, c) => Math.max(h.length, ...rows.map(r => String(r[c] ?? '').length))), tot = wd.reduce((a, b) => a + b + 2.4, 0), px = Math.max((W - 4) / tot, 6.6);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ alignSelf: 'stretch' }}><View style={{ borderRadius: 16, borderWidth: 2, borderColor: th.line, overflow: 'hidden' }}>
      <Row g={0} style={{ backgroundColor: th.soft }}>{head.map((h, c) => <View key={c} style={{ width: (wd[c] + 2.4) * px, paddingVertical: 9, paddingHorizontal: 5 }}><T w="h" s={13} a="center" c={c === hot ? th.orangeInk : th.sub}>{h}</T></View>)}</Row>
      {rows.map((r, i) => <Row key={i} g={0} style={{ borderTopWidth: 1.5, borderColor: th.line, alignItems: 'stretch' }}>{r.map((x, c) => { const bg = cellTone?.(i, c) ?? (c === hot ? th.orangeSoft : undefined); const body = <T w={c === 0 ? 'x' : 'b'} s={14} a="center">{x === '' ? ' ' : x}</T>; const st = { width: (wd[c] + 2.4) * px, paddingVertical: 9, paddingHorizontal: 5, backgroundColor: bg, justifyContent: 'center' as const, minHeight: 40 }; return onCell ? <Pressable key={c} testID={`tc-${i}-${c}`} accessibilityRole="button" accessibilityLabel={`${head[c]} row ${i + 1}: ${x === '' ? 'empty' : x}`} onPress={() => onCell(i, c)} style={{ ...st, minHeight: 44 }}><T s={14} a="center">{x === '' ? '—' : x}</T></Pressable> : <View key={c} style={st}>{body}</View>; })}</Row>)}
    </View></ScrollView>
  );
}
function TreeV({ n, col, edge }: { n: TreeNode; col: string; edge?: string }) {
  const th = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: 4 }}>
      {!!edge && <T w="x" s={13} c={th.orangeInk}>{edge}</T>}
      <View style={{ borderRadius: n.kids ? 13 : 22, backgroundColor: n.kids ? th.card : th.primarySoft, borderWidth: 2, borderColor: n.kids ? col : th.primary, paddingHorizontal: 11, paddingVertical: 7, maxWidth: 130 }}><T w="x" s={13.5} a="center">{n.q}</T></View>
      {n.kids && <><View style={{ width: 2.5, height: 11, backgroundColor: th.faint }} /><Row g={2} style={{ alignItems: 'flex-start' }}>{n.kids.map(([e, k], i) => <View key={i} style={{ alignItems: 'center' }}><Row g={0} style={{ alignSelf: 'stretch' }}><View style={{ flex: 1, height: 2.5, backgroundColor: i === 0 ? 'transparent' : th.faint }} /><View style={{ flex: 1, height: 2.5, backgroundColor: i === n.kids!.length - 1 ? 'transparent' : th.faint }} /></Row><View style={{ width: 2.5, height: 7, backgroundColor: th.faint }} /><TreeV n={k} col={col} edge={e} /></View>)}</Row></>}
    </View>
  );
}
export function Net({ layers, labels, off, w, col, h: hh, weights, act }: { layers: number[]; labels?: string[]; off?: [number, number][]; w: number; col: string; h?: number; weights?: (l: number, i: number, j: number) => number; act?: (l: number, i: number) => number }) {
  const th = useTheme(), mx = Math.max(...layers), h = hh ?? Math.max(110, mx * 34 + 16), r = Math.min(13, h / mx * .34), top = labels ? 20 : 0;
  const X = (l: number) => 26 + l * (w - 52) / Math.max(1, layers.length - 1), Y = (l: number, i: number) => top + h / 2 + (i - (layers[l] - 1) / 2) * Math.min(38, (h - 8) / mx), dead = (l: number, i: number) => off?.some(o => o[0] === l && o[1] === i);
  return (
    <Svg width={w} height={h + top} style={{ alignSelf: 'center' }}>
      {layers.slice(1).map((n, l) => Array.from({ length: layers[l] }, (_, i) => Array.from({ length: n }, (_, j) => { const wt = weights?.(l, i, j); return dead(l, i) || dead(l + 1, j) ? null : <Line key={`${l}-${i}-${j}`} x1={X(l)} y1={Y(l, i)} x2={X(l + 1)} y2={Y(l + 1, j)} stroke={wt === undefined ? th.lineDeep : wt > 0 ? th.blue : th.orange} strokeWidth={wt === undefined ? 2 : Math.min(6, .4 + Math.abs(wt) * 1.500)} opacity={wt === undefined ? 1 : Math.min(1, .2 + Math.abs(wt) * .4)} />; })))}
      {layers.map((n, l) => Array.from({ length: n }, (_, i) => <Circle key={`n${l}-${i}`} cx={X(l)} cy={Y(l, i)} r={r} fill={dead(l, i) ? th.soft : act ? blend(th.card, col, .25 + .75 * Math.min(1, Math.abs(act(l, i)))) : l === 0 ? th.blue : l === layers.length - 1 ? th.orange : col} stroke={dead(l, i) ? th.faint : th.card} strokeWidth={2} strokeDasharray={dead(l, i) ? '3 3' : undefined} />))}
      {labels?.map((s, l) => <ST key={s + l} x={l === 0 ? 4 : l === layers.length - 1 ? w - 4 : X(l)} y={13} fontSize={12.500} fontFamily={F.x} fill={th.sub} textAnchor={l === 0 ? 'start' : l === layers.length - 1 ? 'end' : 'middle'}>{s}</ST>)}
    </Svg>
  );
}
export function Heat({ m, r, c, nums, w, col, hot }: { m: number[][]; r?: string[]; c?: string[]; nums?: boolean; w: number; col: string; hot?: number }) {
  const th = useTheme(), lw = r ? Math.min(90, Math.max(...r.map(s => s.length)) * 7.6 + 12) : 0, s = Math.min(52, (w - lw) / m[0].length), mx = Math.max(1e-6, ...m.flat().map(Math.abs));
  return (
    <View style={{ alignSelf: 'center' }}>
      {c && <Row g={0} style={{ paddingLeft: lw }}>{c.map((x, i) => <T key={i} w="x" s={x.length * 7.5 > s ? 10.500 : 12.5} a="center" n={1} style={{ width: s }} c={th.sub}>{x}</T>)}</Row>}
      {m.map((row, i) => <Row key={i} g={0}>{r && <T w="x" s={12.5} a="right" n={1} style={{ width: lw, paddingRight: 7 }} c={i === hot ? th.orangeInk : th.sub}>{r[i]}</T>}{row.map((v, j) => { const k = Math.abs(v) / mx; return <View key={j} style={{ width: s, height: Math.min(s, 42), padding: 1.5 }}><View style={{ flex: 1, borderRadius: 7, backgroundColor: blend(th.card, v < 0 ? th.orange : col, .08 + .9 * k), alignItems: 'center', justifyContent: 'center' }}>{nums && s > 27 && <T w="x" s={12} c={k > .55 ? '#fff' : th.ink}>{fmt(v)}</T>}</View></View>; })}</Row>)}
    </View>
  );
}
