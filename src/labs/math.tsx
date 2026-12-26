import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as ST } from 'react-native-svg';
import { F, SERIES, useTheme } from '../theme';
import { buzz, sfx } from '../audio';
import { Btn, Row, T, Tile } from '../ui/kit';
import { Rich } from '../ui/Rich';
import { Axes, Curve, Dot, Matrix, Panel, curve, frame, useW } from '../visuals';
import { clamp, fmt, int, rngOf } from '../engine/util';
import { gauss, mean, optPath } from '../engine/ml';
import { Goal, LabProps, Slider, Stat, Touch, useReport } from './core';
import { Pad, parseNum } from '../ui/Pad';

/** {min,max,target,tol,step,show?} slide a marker along a number line. */
export function NumLine({ p, locked, report, color }: LabProps) {
  const th = useTheme(), W = useW(), st = p.step ?? (p.max - p.min) / 40, [v, setV] = useState(p.init ?? p.min), [t, setT] = useState(false), ok = Math.abs(v - p.target) <= (p.tol ?? st) + 1e-9;
  useReport(report, t, ok, locked);
  const X = (x: number) => 18 + (x - p.min) / (p.max - p.min) * (W - 36), n = p.ticks ?? 5;
  return (
    <View style={{ gap: 12, marginTop: 54 }}>
      <Svg width={W} height={92}>
        <Line x1={12} x2={W - 12} y1={52} y2={52} stroke={th.faint} strokeWidth={4} strokeLinecap="round" />
        {Array.from({ length: n + 1 }, (_, i) => { const x = p.min + (p.max - p.min) * i / n; return <G key={i}><Line x1={X(x)} x2={X(x)} y1={43} y2={61} stroke={th.faint} strokeWidth={3} strokeLinecap="round" /><ST x={X(x)} y={81} fontSize={13} fontFamily={F.x} fill={th.sub} textAnchor="middle">{p.show ? p.show(x) : fmt(x)}</ST></G>; })}
        <Path d={`M${X(v)} 46l-11-15a13 13 0 1 1 22 0z`} fill={locked ? (ok ? th.primary : th.bad) : color} />
        {locked && !ok && <Circle cx={X(p.target)} cy={52} r={9} fill={th.primary} />}
      </Svg>
      <Slider v={v} min={p.min} max={p.max} step={st} label="Your marker" show={p.hide ? '?' : p.show ? p.show(v) : fmt(v)} dis={locked} onChange={x => { setV(x); setT(true); }} />
    </View>
  );
}
/** {target:[x,y],n} tap a point on the grid. */
export function PlotPt({ p, locked, report }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 340), n = p.n ?? 5, f = frame(W - 4, W - 4, [-n, n], [-n, n], 14), [pt, setPt] = useState<[number, number] | null>(null), ok = !!pt && pt[0] === p.target[0] && pt[1] === p.target[1];
  useReport(report, !!pt, ok, locked);
  return <View style={{ gap: 10 }}><Panel h={W} w={W}><Svg width={W - 4} height={W - 4}><Axes f={f} xl="x" yl="y" />
    {pt && <><Line x1={f.X(pt[0])} x2={f.X(pt[0])} y1={f.Y(0)} y2={f.Y(pt[1])} stroke={th.orange} strokeWidth={2.500} strokeDasharray="5 4" /><Line x1={f.X(0)} x2={f.X(pt[0])} y1={f.Y(pt[1])} y2={f.Y(pt[1])} stroke={th.blue} strokeWidth={2.500} strokeDasharray="5 4" /><Circle cx={f.X(pt[0])} cy={f.Y(pt[1])} r={10} fill={locked ? (ok ? th.primary : th.bad) : th.violet} stroke={th.card} strokeWidth={3} /></>}
    {locked && !ok && <Circle cx={f.X(p.target[0])} cy={f.Y(p.target[1])} r={10} fill={th.primary} stroke={th.card} strokeWidth={3} />}</Svg>
    <Touch dis={locked} onAt={(x, y) => { const q: [number, number] = [clamp(Math.round(f.ix(x)), -n, n), clamp(Math.round(f.iy(y)), -n, n)]; if (!pt || q[0] !== pt[0] || q[1] !== pt[1]) { buzz('pick'); setPt(q); } }} /></Panel>
    <T w="h" s={18} a="center" c={th.sub}>{pt ? `(${pt[0]}, ${pt[1]})` : 'Tap the grid'}</T></View>;
}
/** {label,min,max,step,init,f,out,goal:[lo,hi],goalText,fmtX?,fmtY?,y?:[lo,hi]} a formula you can feel: slide the input, watch the output curve. */
export function Dial({ p, locked, report, color }: LabProps) {
  const th = useTheme(), W = useW(), [v, setV] = useState(p.init), [t, setT] = useState(false), y = p.f(v), ok = y >= p.goal[0] - 1e-9 && y <= p.goal[1] + 1e-9, h = 178;
  useReport(report, t, ok, locked);
  const yr = useMemo(() => { if (p.y) return p.y; const ys = Array.from({ length: 41 }, (_, i) => p.f(p.min + (p.max - p.min) * i / 40)).filter(isFinite), a = Math.min(...ys, 0), b = Math.max(...ys); return [a, b + (b - a) * .08 || 1]; }, [p]);
  const f = frame(W - 4, h, [p.min, p.max], yr, 14), fy = p.fmtY ?? ((q: number) => fmt(q)), fxx = p.fmtX ?? ((q: number) => fmt(q));
  const g0 = clamp(p.goal[0], yr[0], yr[1]), g1 = clamp(p.goal[1], yr[0], yr[1]);
  return (
    <View style={{ gap: 11 }}><Goal s={p.goalText} ok={ok} />
      <Panel h={h + 4}><Svg width={W - 4} height={h}><Rect x={0} width={W} y={f.Y(g1) - 2} height={Math.max(5, f.Y(g0) - f.Y(g1) + 4)} fill={th.primary} opacity={.17} /><Axes f={f} nums={false} grid={false} /><Curve f={f} fn={p.f} c={color} />
        <Line x1={f.X(v)} x2={f.X(v)} y1={f.Y(yr[0])} y2={f.Y(clamp(y, yr[0], yr[1]))} stroke={th.orange} strokeWidth={2.500} strokeDasharray="5 4" /><Circle cx={f.X(v)} cy={f.Y(clamp(y, yr[0], yr[1]))} r={10} fill={ok ? th.primary : th.orange} stroke={th.card} strokeWidth={3} /></Svg></Panel>
      <Row g={10}><Stat l={p.label} v={fxx(v)} c={th.blueInk} /><Stat l={p.out} v={fy(y)} tone={ok ? 'good' : undefined} /></Row>
      <Slider v={v} min={p.min} max={p.max} step={p.step} label={p.label} show={fxx(v)} dis={locked} onChange={x => { setV(x); setT(true); }} />
    </View>
  );
}
/** {a,b,want:['a','ab','b','n']} shade regions of a Venn diagram. */
export function VennLab({ p, locked, report }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 350), h = W * .66, [on, setOn] = useState<string[]>([]), ok = on.length === p.want.length && p.want.every((x: string) => on.includes(x));
  useReport(report, on.length > 0, ok, locked);
  const cx = W * .37, dx = W * .63, cy = h * .5, r = W * .26;
  const hit = (x: number, y: number, s: boolean) => { if (!s) return; const A = Math.hypot(x - cx, y - cy) < r, B = Math.hypot(x - dx, y - cy) < r, k = A && B ? 'ab' : A ? 'a' : B ? 'b' : 'n'; sfx('select'); setOn(o => (o.includes(k) ? o.filter(q => q !== k) : [...o, k])); };
  const m = Math.sqrt(r * r - ((dx - cx) / 2) ** 2), mx = (cx + dx) / 2, lens = `M${mx} ${cy - m}A${r} ${r} 0 0 1 ${mx} ${cy + m}A${r} ${r} 0 0 1 ${mx} ${cy - m}z`;
  const fil = (k: string) => (on.includes(k) ? (locked ? (p.want.includes(k) ? th.primary : th.bad) : th.gold) : locked && p.want.includes(k) ? th.primarySoft : th.card);
  return <Panel h={h} w={W}><Svg width={W - 4} height={h - 4}><Rect width={W} height={h} fill={fil('n')} /><Circle cx={cx} cy={cy} r={r} fill={fil('a')} /><Circle cx={dx} cy={cy} r={r} fill={fil('b')} /><Path d={lens} fill={fil('ab')} /><Circle cx={cx} cy={cy} r={r} stroke={th.blue} strokeWidth={4} fill="none" /><Circle cx={dx} cy={cy} r={r} stroke={th.orange} strokeWidth={4} fill="none" />
    <ST x={cx - r * .45} y={cy + 5} fontSize={16} fontFamily={F.x} fill={th.ink} textAnchor="middle">{p.a}</ST><ST x={dx + r * .45} y={cy + 5} fontSize={16} fontFamily={F.x} fill={th.ink} textAnchor="middle">{p.b}</ST><ST x={W - 14} y={h - 14} fontSize={13} fontFamily={F.b} fill={th.sub} textAnchor="end">neither</ST></Svg><Touch dis={locked} onAt={hit} /></Panel>;
}
/** {head?,rows:(string|number|null)[][],ans:number[],mats?} tap an empty cell, type its number. */
export function GridFill({ p, locked, report }: LabProps) {
  const th = useTheme(), blanks = useMemo(() => { const o: [number, number][] = []; p.rows.forEach((r: any[], i: number) => r.forEach((x, j) => { if (x === null) o.push([i, j]); })); return o; }, [p]);
  const [v, setV] = useState<string[]>(blanks.map(() => '')), [cur, setCur] = useState(0), good = (i: number) => Math.abs(parseNum(v[i]) - p.ans[i]) <= (p.tol ?? .0051);
  useReport(report, v.every(x => !isNaN(parseNum(x))), v.every((_, i) => good(i)), locked);
  const cell = (x: any, i: number, j: number) => {
    if (x !== null) return <T w={typeof x === 'number' ? 'h' : 'x'} s={typeof x === 'number' ? 18 : 13.5} a="center" c={typeof x === 'number' ? th.ink : th.sub}>{x}</T>;
    const k = blanks.findIndex(b => b[0] === i && b[1] === j), sel = k === cur && !locked;
    return <Pressable testID={'cell-' + k} accessibilityRole="button" accessibilityLabel={`blank ${k + 1}, ${v[k] || 'empty'}`} disabled={locked} onPress={() => { sfx('tap'); setCur(k); }} style={{ minWidth: 48, height: 42, borderRadius: 11, borderWidth: 2.5, borderColor: locked ? (good(k) ? th.primary : th.bad) : sel ? th.blue : th.line, backgroundColor: locked ? (good(k) ? th.primarySoft : th.badSoft) : sel ? th.blueSoft : th.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}><T w="h" s={18}>{locked && !good(k) ? fmt(p.ans[k]) : v[k].replace('-', '−') || ' '}</T></Pressable>;
  };
  return (
    <View style={{ gap: 14, flexGrow: 1 }}><View style={{ flexGrow: 1, justifyContent: 'center', gap: 14, paddingVertical: 6 }}>
      {Array.isArray(p.mats) && <Row g={8} wrap style={{ justifyContent: 'center' }}>{p.mats.map((x: any, i: number) => typeof x === 'string' ? <T key={i} w="h" s={22} c={th.sub}>{x}</T> : <Matrix key={i} m={x} />)}</Row>}
      <View style={{ alignSelf: 'center', gap: 6, borderRadius: 16, backgroundColor: p.mats ? 'transparent' : th.soft, padding: 10, ...(!!p.mats && { borderRadius: 10, borderLeftWidth: 4, borderRightWidth: 4, borderColor: th.ink }) }}>{p.head && <Row g={6}>{p.head.map((h: string, i: number) => <View key={i} style={{ flex: 1, minWidth: 52 }}><T w="x" s={13} a="center" c={th.sub}>{h}</T></View>)}</Row>}{p.rows.map((r: any[], i: number) => <Row key={i} g={6}>{r.map((x, j) => <View key={j} style={{ flex: 1, minWidth: 52, minHeight: 42, justifyContent: 'center', alignItems: 'center' }}>{cell(x, i, j)}</View>)}</Row>)}</View></View>
      <Pad v={v[cur]} dis={locked} set={x => setV(v.map((q, i) => (i === cur ? x : q)))} />
    </View>
  );
}
/** {f,x,y,init,goal,tol} slide along a curve until the tangent has the goal slope. */
export function Tangent({ p, locked, report, color }: LabProps) {
  const th = useTheme(), W = useW(), h = 236, f = frame(W - 4, h, p.x, p.y, 16), [v, setV] = useState(p.init), [t, setT] = useState(false), d = (p.f(v + 1e-4) - p.f(v - 1e-4)) / 2e-4, y = p.f(v), ok = Math.abs(d - p.goal) <= (p.tol ?? .12);
  useReport(report, t, ok, locked);
  return <View style={{ gap: 11 }}><Goal s={p.goalText ?? `Find where the slope is ${fmt(p.goal)}`} ok={ok} /><Panel h={h + 4}><Svg width={W - 4} height={h}><Axes f={f} /><Curve f={f} fn={p.f} c={color} /><Curve f={f} fn={x => y + d * (x - v)} c={th.orange} w={3} /><Circle cx={f.X(v)} cy={f.Y(y)} r={10} fill={th.orange} stroke={th.card} strokeWidth={3} /></Svg><Touch dis={locked} onAt={x => { const s = (p.x[1] - p.x[0]) / 80; setV(clamp(Math.round(f.ix(x) / s) * s, p.x[0], p.x[1])); setT(true); }} /></Panel>
    <Row g={10}><Stat l="x" v={fmt(v)} c={th.blueInk} /><Stat l="slope here" v={fmt(d)} tone={ok ? 'good' : undefined} /></Row><Slider v={v} min={p.x[0]} max={p.x[1]} step={(p.x[1] - p.x[0]) / 80} label="Slide along the curve" show={fmt(v)} dis={locked} onChange={x => { setV(x); setT(true); }} /></View>;
}
/** {f,x,y,a,b,err} pack rectangles under a curve until the area error is small. */
export function Area({ p, locked, report, color }: LabProps) {
  const th = useTheme(), W = useW(), h = 210, f = frame(W - 4, h, p.x, p.y, 16), [n, setN] = useState(2), [t, setT] = useState(false), dx = (p.b - p.a) / n;
  const S = (m: number) => { let s = 0; const q = (p.b - p.a) / m; for (let i = 0; i < m; i++) s += p.f(p.a + i * q) * q; return s; }, tru = useMemo(() => S(4000), [p]), sum = S(n), e = Math.abs(sum - tru) / tru * 100, ok = e <= p.err;
  useReport(report, t, ok, locked);
  return <View style={{ gap: 11 }}><Goal s={`Get the error under ${p.err}%`} ok={ok} /><Panel h={h + 4}><Svg width={W - 4} height={h}><Axes f={f} />{Array.from({ length: n }, (_, i) => { const x = p.a + i * dx, y = p.f(x); return <Rect key={i} x={f.X(x)} width={Math.max(1, f.X(x + dx) - f.X(x) - .8)} y={f.Y(y)} height={f.Y(0) - f.Y(y)} fill={color} opacity={.35} stroke={color} strokeWidth={1.2} />; })}<Curve f={f} fn={p.f} c={th.orange} /></Svg></Panel>
    <Row g={10}><Stat l="Rectangles" v={String(n)} c={th.blueInk} /><Stat l="Their total area" v={fmt(sum)} /><Stat l="Error" v={fmt(e, 1) + '%'} tone={ok ? 'good' : undefined} /></Row><Slider v={n} min={2} max={60} label="Number of rectangles" dis={locked} onChange={x => { setN(x); setT(true); }} /></View>;
}
const ARR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;
/** {a,b,at:[x,y],ask:'up'|'down'} pick the steepest direction on a contour map of f = (a x² + b y²)/2. */
export function Contour({ p, locked, report }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 330), f = frame(W - 4, W - 4, [-3, 3], [-3, 3], 6), [k, setK] = useState(-1), s = p.ask === 'up' ? 1 : -1, g = [s * p.a * p.at[0], s * p.b * p.at[1]], L = Math.hypot(g[0], g[1]);
  const best = ARR.map((d, i) => [(d[0] * g[0] + d[1] * g[1]) / Math.hypot(d[0], d[1]) / L, i]).sort((a, b) => b[0] - a[0])[0][1];
  useReport(report, k >= 0, k === best, locked);
  const px = f.X(p.at[0]), py = f.Y(p.at[1]);
  return <View style={{ gap: 10 }}><Panel h={W} w={W}><Svg width={W - 4} height={W - 4}><Rect width={W} height={W} fill={th.soft} />{[9, 7, 5.2, 3.7, 2.4, 1.4, .6].map((c, i) => <Ellipse key={i} cx={f.X(0)} cy={f.Y(0)} rx={Math.sqrt(2 * c / p.a) * (W - 16) / 6} ry={Math.sqrt(2 * c / p.b) * (W - 16) / 6} fill={th.blue} opacity={.13} stroke={th.blue} strokeWidth={1.500} />)}<ST x={f.X(0)} y={f.Y(0) + 5} fontSize={13} fontFamily={F.x} fill={th.ink} textAnchor="middle">low</ST>
    {ARR.map(([x, y], i) => { const n = Math.hypot(x, y), u = x / n, v = -y / n, on = k === i, c = locked && i === best ? th.primary : on ? (locked ? th.bad : th.orange) : th.faint; return <Path key={i} d={`M${px + u * 14} ${py + v * 14}L${px + u * 46} ${py + v * 46}M${px + u * 46} ${py + v * 46}l${-u * 9 - v * 7} ${-v * 9 + u * 7}M${px + u * 46} ${py + v * 46}l${-u * 9 + v * 7} ${-v * 9 - u * 7}`} stroke={c} strokeWidth={on || (locked && i === best) ? 6 : 4} strokeLinecap="round" />; })}<Circle cx={px} cy={py} r={10} fill={th.violet} stroke={th.card} strokeWidth={3} /></Svg>
    <Touch dis={locked} onAt={(x, y, st) => { if (!st) return; const dx = x - px, dy = py - y; if (Math.hypot(dx, dy) < 10) return; sfx('select'); setK((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8); }} /></Panel><T w="b" s={14.5} a="center" c={th.sub}>Rings join places of equal height. Tap an arrow.</T></View>;
}
/** {ans:'Momentum',opts?} watch three optimisers race down a ravine, then answer. */
export function Race({ p, locked, report }: LabProps) {
  const th = useTheme(), W = useW(), h = 190, f = frame(W - 4, h, [-5, 5], [-2.4, 2.4], 6), N = 44, [n, setN] = useState(0), [sel, setSel] = useState(''), kinds = ['SGD', 'Momentum', 'Adam'] as const;
  const paths = useMemo(() => kinds.map(k => optPath(k, [-4.4, 1.9], .5, 14, N, k === 'SGD' ? .135 : k === 'Momentum' ? .03 : .3)), []);
  useReport(report, !!sel && n >= N, sel === p.ans, locked);
  const go = () => { setN(0); let i = 0; const id = setInterval(() => { i++; setN(i); if (i >= N) clearInterval(id); }, 55); };
  return <View style={{ gap: 11 }}><Panel h={h + 4}><Svg width={W - 4} height={h}><Rect width={W} height={h} fill={th.soft} />{[26, 18, 12, 7, 3.5, 1.2].map((c, i) => <Ellipse key={i} cx={f.X(0)} cy={f.Y(0)} rx={Math.sqrt(2 * c / .5) * (W - 16) / 10} ry={Math.sqrt(2 * c / 14) * (h - 12) / 4.8} fill={th.blue} opacity={.1} stroke={th.blue} strokeWidth={1.200} />)}
    {paths.map((q, k) => { const s = q.slice(0, n + 1), e = s[s.length - 1]; return <G key={k}><Path d={s.map((a, i) => `${i ? 'L' : 'M'}${f.X(a[0]).toFixed(1)} ${f.Y(a[1]).toFixed(1)}`).join('')} stroke={SERIES[k]} strokeWidth={3} fill="none" strokeLinejoin="round" /><Dot x={f.X(e[0])} y={f.Y(e[1])} k={k} r={7} /></G>; })}<Path d={`M${f.X(0) - 6} ${f.Y(0)}h12M${f.X(0)} ${f.Y(0) - 6}v12`} stroke={th.ink} strokeWidth={3} strokeLinecap="round" /></Svg></Panel>
    <Btn label={n === 0 ? 'Start the race' : n < N ? 'Racing…' : 'Race again'} icon="play" color={th.blue} small disabled={locked || (n > 0 && n < N)} onPress={go} />
    <Row g={9}>{kinds.map((k, i) => <Tile key={k} testID={k === p.ans ? 'opt-right' : 'opt'} label={k} center pad={10} style={{ flex: 1 }} disabled={locked || n < N} tone={sel === k ? (locked ? (k === p.ans ? 'good' : 'bad') : 'on') : locked && k === p.ans ? 'good' : 'idle'} onPress={() => { setSel(k); sfx('select'); }}><T w="h" s={14.5} c={SERIES[i]}>{k}</T></Tile>)}</Row></View>;
}
/** {mode:'set'|'add'|'scale'|'perp'|'sub',target?,a?,b?,k?} drag the tip of a vector. */
export function VectorLab({ p, locked, report }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 336), n = p.n ?? 6, f = frame(W - 4, W - 4, [-n, n], [-n, n], 12), [v, setV] = useState<[number, number]>(p.init ?? [1, 0]), [t, setT] = useState(false), a = p.a ?? [0, 0], b = p.b ?? [0, 0];
  const goal = p.mode === 'add' ? [a[0] + b[0], a[1] + b[1]] : p.mode === 'sub' ? [a[0] - b[0], a[1] - b[1]] : p.mode === 'scale' ? [a[0] * p.k, a[1] * p.k] : p.target, dot = v[0] * a[0] + v[1] * a[1], len = Math.hypot(...v), ok = p.mode === 'perp' ? dot === 0 && len > 0 : v[0] === goal[0] && v[1] === goal[1];
  useReport(report, t, ok, locked);
  const Arrow = ({ to, c, from = [0, 0], dash, name }: any) => { const x1 = f.X(from[0]), y1 = f.Y(from[1]), x2 = f.X(to[0]), y2 = f.Y(to[1]), L = Math.hypot(x2 - x1, y2 - y1) || 1, u = (x2 - x1) / L, w = (y2 - y1) / L; return <G><Line x1={x1} y1={y1} x2={x2 - u * 6} y2={y2 - w * 6} stroke={c} strokeWidth={5} strokeDasharray={dash} strokeLinecap="round" /><Path d={`M${x2} ${y2}l${-u * 14 - w * 8} ${-w * 14 + u * 8}l${w * 16} ${-u * 16}z`} fill={c} />{name && <ST x={(x1 + x2) / 2 - w * 14} y={(y1 + y2) / 2 + u * 14 + 5} fontSize={16} fontFamily={F.h} fill={c} textAnchor="middle">{name}</ST>}</G>; };
  return <View style={{ gap: 10 }}><Panel h={W} w={W}><Svg width={W - 4} height={W - 4}><Axes f={f} />{(p.mode === 'add' || p.mode === 'scale' || p.mode === 'perp' || p.mode === 'sub') && <Arrow to={a} c={th.blue} name="a" />}{p.mode === 'add' && <Arrow from={a} to={[a[0] + b[0], a[1] + b[1]]} c={th.violet} dash="1 9" name="b" />}{p.mode === 'sub' && <Arrow to={b} c={th.violet} name="b" />}{locked && !ok && p.mode !== 'perp' && <Arrow to={goal} c={th.primary} />}<Arrow to={v} c={locked ? (ok ? th.primary : th.bad) : th.orange} /><Circle cx={f.X(v[0])} cy={f.Y(v[1])} r={13} fill={th.orange} opacity={.25} /></Svg>
    <Touch dis={locked} onAt={(x, y) => { const q: [number, number] = [clamp(Math.round(f.ix(x)), -n, n), clamp(Math.round(f.iy(y)), -n, n)]; if (q[0] !== v[0] || q[1] !== v[1]) { buzz('pick'); setV(q); } setT(true); }} /></Panel>
    <Row g={10}><Stat l="your vector" v={`[${v[0]}, ${v[1]}]`} c={th.orangeInk} />{p.mode === 'perp' ? <Stat l="dot product with a" v={fmt(dot)} tone={dot === 0 ? 'good' : undefined} /> : <Stat l="length" v={fmt(len)} />}</Row></View>;
}
/** {target:[[a,b],[c,d]],free?:[..indices]} turn matrix entries until the shape lands on the ghost. */
export function Transform({ p, locked, report, color }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 290), R = p.R ?? 3, f = frame(W - 4, W - 4, [-R, R], [-R, R], 6), [m, setM] = useState<number[]>([1, 0, 0, 1]), [t, setT] = useState(false), tg = p.target.flat() as number[], ok = m.every((x, i) => Math.abs(x - tg[i]) < 1e-6), free: number[] = p.free ?? [0, 1, 2, 3];
  useReport(report, t, ok, locked);
  const sh = [[0, 0], [0, 2], [1.2, 2], [1.2, 1.55], [.5, 1.55], [.5, 1.2], [1, 1.2], [1, .75], [.5, .75], [.5, 0]], D = (q: number[]) => sh.map(([x, y], i) => `${i ? 'L' : 'M'}${f.X(q[0] * x + q[1] * y)} ${f.Y(q[2] * x + q[3] * y)}`).join('') + 'z';
  const g = Array.from({ length: 2 * Math.floor(R) + 1 }, (_, i) => i - Math.floor(R)), L = (x1: number, y1: number, x2: number, y2: number, k: string) => <Line key={k} x1={f.X(m[0] * x1 + m[1] * y1)} y1={f.Y(m[2] * x1 + m[3] * y1)} x2={f.X(m[0] * x2 + m[1] * y2)} y2={f.Y(m[2] * x2 + m[3] * y2)} stroke={th.blue} strokeWidth={1.300} opacity={.4} />;
  return <View style={{ gap: 9 }}><Goal s="Match the dashed outline" ok={ok} /><Row g={12} style={{ justifyContent: 'center' }}><Panel h={W} w={W}><Svg width={W - 4} height={W - 4}><Axes f={f} nums={false} grid={false} />{g.map(i => [L(i, -R, i, R, 'a' + i), L(-R, i, R, i, 'b' + i)])}<Path d={D(m)} fill={color} opacity={.75} /><Path d={D(tg)} fill="none" stroke={th.orange} strokeWidth={3.500} strokeDasharray="7 5" /></Svg></Panel></Row>
    <View style={{ alignSelf: 'center' }}><Matrix m={[[m[0], m[1]], [m[2], m[3]]]} cell={34} hot={free.map(i => [Math.floor(i / 2), i % 2])} /></View>
    {free.map(i => <Slider key={i} v={m[i]} min={-2} max={2} step={.5} label={['top left: x stretch', 'top right: slant by y', 'bottom left: lift by x', 'bottom right: y stretch'][i]} dis={locked} onChange={x => { setM(m.map((q, j) => (j === i ? x : q))); setT(true); }} />)}</View>;
}
/** {M:[[a,b],[c,d]]} spin v until Av points along the same line. */
export function Eigen({ p, locked, report }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 310), [a, b] = p.M[0], [c, d] = p.M[1], f = frame(W - 4, W - 4, [-3.4, 3.4], [-3.4, 3.4], 6), [deg, setDeg] = useState(p.init ?? 70), [t, setT] = useState(false), r = deg * Math.PI / 180, v = [Math.cos(r), Math.sin(r)], w = [a * v[0] + b * v[1], c * v[0] + d * v[1]], cross = Math.abs(v[0] * w[1] - v[1] * w[0]) / (Math.hypot(...w) || 1), ok = cross < .045, lam = v[0] * w[0] + v[1] * w[1];
  useReport(report, t, ok, locked);
  const A = (q: number[], col: string, wd: number) => { const x = f.X(q[0]), y = f.Y(q[1]), L = Math.hypot(x - f.X(0), y - f.Y(0)) || 1, u = (x - f.X(0)) / L, z = (y - f.Y(0)) / L; return <G><Line x1={f.X(0)} y1={f.Y(0)} x2={x - u * 6} y2={y - z * 6} stroke={col} strokeWidth={wd} strokeLinecap="round" /><Path d={`M${x} ${y}l${-u * 13 - z * 7} ${-z * 13 + u * 7}l${z * 14} ${-u * 14}z`} fill={col} /></G>; };
  return <View style={{ gap: 9 }}><Goal s="Find a direction that A only stretches" ok={ok} /><Panel h={W} w={W}><Svg width={W - 4} height={W - 4}><Axes f={f} nums={false} />{ok && <Line x1={f.X(-3.4 * v[0])} y1={f.Y(-3.4 * v[1])} x2={f.X(3.4 * v[0])} y2={f.Y(3.4 * v[1])} stroke={th.primary} strokeWidth={9} opacity={.25} />}{A(w, th.orange, 5)}{A(v, th.blue, 6)}</Svg><Touch dis={locked} onAt={(x, y) => { const q = Math.round(Math.atan2(f.iy(y), f.ix(x)) * 180 / Math.PI); setDeg((q + 360) % 360); setT(true); }} /></Panel>
    <Row g={10}><Stat l="v (blue) angle" v={deg + '°'} c={th.blueInk} /><Stat l="Av (orange) stretch" v={ok ? '× ' + fmt(lam) : 'turned'} tone={ok ? 'good' : undefined} c={ok ? undefined : th.orangeInk} /></Row><Slider v={deg} min={0} max={359} label="Spin v" show={deg + '°'} dis={locked} onChange={x => { setDeg(x); setT(true); }} /></View>;
}
/** {angle,seed} rotate an axis to capture the most variance. */
export function PCA({ p, locked, report }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 310), f = frame(W - 4, W - 4, [-3.2, 3.2], [-3.2, 3.2], 6), [deg, setDeg] = useState(p.init ?? 150), [t, setT] = useState(false);
  const pts = useMemo(() => { const r = rngOf(p.seed ?? 4), a = p.angle * Math.PI / 180; const q = Array.from({ length: 46 }, () => { const u = gauss(r) * 1.35, v = gauss(r) * .38; return [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]; }), mx = mean(q.map(z => z[0])), my = mean(q.map(z => z[1])); return q.map(z => [z[0] - mx, z[1] - my]); }, [p]);
  const V = (d: number) => { const a = d * Math.PI / 180; return mean(pts.map(q => (q[0] * Math.cos(a) + q[1] * Math.sin(a)) ** 2)); }, tot = V(0) + V(90), best = useMemo(() => Math.max(...Array.from({ length: 180 }, (_, i) => V(i))), [pts]), ok = V(deg) >= best * .985, a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)];
  useReport(report, t, ok, locked);
  return <View style={{ gap: 9 }}><Goal s="Capture as much spread as possible" ok={ok} /><Panel h={W} w={W}><Svg width={W - 4} height={W - 4}><Axes f={f} nums={false} grid={false} /><Line x1={f.X(-4 * u[0])} y1={f.Y(-4 * u[1])} x2={f.X(4 * u[0])} y2={f.Y(4 * u[1])} stroke={ok ? th.primary : th.orange} strokeWidth={4} />{pts.map((q, i) => { const k = q[0] * u[0] + q[1] * u[1]; return <G key={i}><Line x1={f.X(q[0])} y1={f.Y(q[1])} x2={f.X(k * u[0])} y2={f.Y(k * u[1])} stroke={th.faint} strokeWidth={1} /><Circle cx={f.X(q[0])} cy={f.Y(q[1])} r={4.500} fill={th.blue} /><Circle cx={f.X(k * u[0])} cy={f.Y(k * u[1])} r={3.500} fill={ok ? th.primary : th.orange} /></G>; })}</Svg></Panel>
    <Stat l="Spread kept on this one axis" v={fmt(V(deg) / tot * 100, 0) + '%'} tone={ok ? 'good' : undefined} /><Slider v={deg} min={0} max={179} label="Turn the axis" show={deg + '°'} dis={locked} onChange={x => { setDeg(x); setT(true); }} /></View>;
}
/** {base,sens,fpr,tol} (counts out of 100) estimate P(sick | positive) from a crowd. */
export function BayesGrid({ p, locked, report }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 330), s = W / 10, tp = Math.round(p.base * p.sens), fp = Math.round((100 - p.base) * p.fpr), tru = tp / (tp + fp) * 100, [v, setV] = useState(50), [t, setT] = useState(false), [z, setZ] = useState(false), ok = Math.abs(v - tru) <= (p.tol ?? 6);
  useReport(report, t, ok, locked);
  const kind = (i: number) => (i < p.base ? (i < tp ? 'tp' : 'fn') : i < p.base + fp ? 'fp' : 'tn');
  return <View style={{ gap: 10 }}><Svg width={W} height={W * .74} style={{ alignSelf: 'center' }}>{Array.from({ length: 100 }, (_, i) => { const k = kind(i), x = (i % 10) * s + s / 2, y = Math.floor(i / 10) * s * .74 + s * .37, sick = k === 'tp' || k === 'fn', pos = k === 'tp' || k === 'fp'; return <G key={i} opacity={z && !pos ? .13 : 1}>{p.who === 'emails' ? <><Rect x={x - s * .21} y={y - s * .15} width={s * .42} height={s * .31} rx={3} fill={sick ? th.orange : th.blue} /><Path d={`M${x - s * .17} ${y - s * .1}l${s * .17} ${s * .13}l${s * .17} ${-s * .13}`} stroke={th.bg} strokeWidth={1.600} fill="none" /></> : <><Circle cx={x} cy={y - s * .13} r={s * .12} fill={sick ? th.orange : th.blue} /><Path d={`M${x - s * .18} ${y + s * .28}a${s * .18} ${s * .24} 0 0 1 ${s * .36} 0z`} fill={sick ? th.orange : th.blue} /></>}{pos && <Rect x={x - s * .32} y={y - s * .33} width={s * .64} height={s * .68} rx={6} fill="none" stroke={th.violet} strokeWidth={2.500} />}</G>; })}</Svg>
    <Row g={8} wrap style={{ justifyContent: 'center' }}><T w="b" s={13.5} c={th.orangeInk}>● {p.nA ?? 'sick'}: {p.base}</T><T w="b" s={13.5} c={th.blueInk}>● {p.nB ?? 'healthy'}: {100 - p.base}</T><T w="b" s={13.5} c={th.violetInk}>▢ {p.nT ?? 'tested positive'}: {tp + fp}</T></Row>
    <Btn small ghost label={z ? 'Show all of them' : `Zoom in on the boxed ${p.who ?? 'people'}`} icon="search" onPress={() => setZ(!z)} /><Slider v={v} min={0} max={100} label={p.lab ?? `Of the boxed ${p.who ?? 'people'}, how many are ${p.nA ?? 'sick'}?`} show={(locked ? `${v}% (true: ${fmt(tru, 0)}%)` : v + '%')} dis={locked} onChange={x => { setV(x); setT(true); }} /></View>;
}
/** {mu,sd} match a bell curve with its two dials. */
export function Normal({ p, locked, report, color }: LabProps) {
  const th = useTheme(), W = useW(), h = 180, f = frame(W - 4, h, [-6, 6], [0, .85], 14), [m, setM] = useState(p.m0 ?? 0), [s, setS] = useState(p.s0 ?? 1.5), [t, setT] = useState(false), N = (a: number, b: number) => (x: number) => Math.exp(-((x - a) ** 2) / (2 * b * b)) / (b * 2.5066), ok = Math.abs(m - p.mu) < .26 && Math.abs(s - p.sd) < .13;
  useReport(report, t, ok, locked);
  return <View style={{ gap: 10 }}><Goal s={p.goalText ?? 'Land your curve on the dashed one'} ok={ok} /><Panel h={h + 4}><Svg width={W - 4} height={h}><Axes f={f} grid={false} /><Path d={curve(f, N(m, s)) + `L${f.X(6)} ${f.Y(0)}L${f.X(-6)} ${f.Y(0)}z`} fill={color} opacity={.22} /><Curve f={f} fn={N(m, s)} c={color} /><Curve f={f} fn={N(p.mu, p.sd)} c={th.orange} dash="7 6" /></Svg></Panel><Slider v={m} min={-4} max={4} step={.25} label="Centre: mean μ" dis={locked} onChange={x => { setM(x); setT(true); }} /><Slider v={s} min={.5} max={3} step={.125} label="Width: standard deviation σ" color={th.violet} dis={locked} onChange={x => { setS(x); setT(true); }} /></View>;
}
/** {kind:'die'|'coin'|'mean',k?,need} roll until a pattern appears. */
export function Sampler({ p, locked, report, color, seed }: LabProps) {
  const th = useTheme(), W = useW(), h = 150, [xs, setXs] = useState<number[]>([]), r = useMemo(() => rngOf(seed + 5), [seed]), k = p.k ?? 6, bins = p.kind === 'coin' ? 2 : p.kind === 'die' ? 6 : 21;
  const roll = (n: number) => { sfx('select'); buzz('light'); setXs(o => [...o, ...Array.from({ length: n }, () => (p.kind === 'coin' ? (r() < (p.p ?? .5) ? 1 : 0) : p.kind === 'die' ? int(1, 6, r) : mean(Array.from({ length: k }, () => int(1, 6, r)))))]); };
  const c = Array(bins).fill(0); xs.forEach(x => c[p.kind === 'coin' ? x : p.kind === 'die' ? x - 1 : clamp(Math.round((x - 1) / 5 * (bins - 1)), 0, bins - 1)]++);
  const mx = Math.max(1, ...c), ok = xs.length >= p.need, bw = (W - 24) / bins; useReport(report, ok, ok, locked);
  return <View style={{ gap: 11 }}><Goal s={ok ? 'Look at that shape!' : `Collect at least ${p.need} ${p.noun ?? 'rolls'}`} ok={ok} /><Panel h={h + 26}><Svg width={W - 4} height={h + 22}>{c.map((n, i) => <G key={i}><Rect x={10 + i * bw + 2} width={bw - 4} y={h - 6 - n / mx * (h - 26)} height={n / mx * (h - 26) + 2} rx={Math.min(6, bw * .2)} fill={color} />{bins < 8 && <ST x={10 + i * bw + bw / 2} y={h + 14} fontSize={14} fontFamily={F.x} fill={th.sub} textAnchor="middle">{p.kind === 'coin' ? ['tails', 'heads'][i] : i + 1}</ST>}{bins < 8 && n > 0 && <ST x={10 + i * bw + bw / 2} y={h - 12 - n / mx * (h - 26)} fontSize={12} fontFamily={F.x} fill={th.ink} textAnchor="middle">{n}</ST>}</G>)}{bins > 8 && [1, 2, 3, 4, 5, 6].map(v => <ST key={v} x={10 + ((v - 1) / 5 * (bins - 1) + .5) * bw} y={h + 14} fontSize={13} fontFamily={F.x} fill={th.sub} textAnchor="middle">{v}</ST>)}</Svg></Panel>
    <Row g={10}><Stat l={p.noun ?? 'rolls'} v={String(xs.length)} c={th.blueInk} /><Stat l={p.kind === 'coin' ? 'share of heads' : 'average so far'} v={xs.length ? (p.kind === 'coin' ? fmt(mean(xs) * 100, 1) + '%' : fmt(mean(xs))) : '–'} /></Row><Row g={9}>{[1, 10, 100].map(n => <Btn key={n} testID={'roll-' + n} small style={{ flex: 1 }} color={th.blue} label={`+${n}`} disabled={locked} sound={null} onPress={() => roll(n)} />)}</Row></View>;
}
/** {h,t} find the coin bias that makes the data most likely. */
export function MLE({ p, locked, report, color }: LabProps) {
  const th = useTheme(), [q, setQ] = useState(.5), [t, setT] = useState(false), W = useW(), h = 150, best = p.h / (p.h + p.t), L = (x: number) => (x / best) ** p.h * ((1 - x) / (1 - best)) ** p.t, f = frame(W - 4, h, [0, 1], [0, 1.1], 14), ok = Math.abs(q - best) < .026;
  useReport(report, t, ok, locked);
  return <View style={{ gap: 10 }}><Row g={5} wrap style={{ justifyContent: 'center' }}>{Array.from({ length: p.h + p.t }, (_, i) => <View key={i} style={{ width: 29, height: 29, borderRadius: 29, backgroundColor: i < p.h ? th.gold : th.line, alignItems: 'center', justifyContent: 'center' }}><T w="h" s={14} c={i < p.h ? '#6B4700' : th.sub}>{i < p.h ? 'H' : 'T'}</T></View>)}</Row><Panel h={h + 4}><Svg width={W - 4} height={h}><Axes f={f} nums={false} grid={false} />{t && <Curve f={f} fn={L} c={color} b={q} a={Math.min(q, .5)} />}<Curve f={f} fn={L} c={th.line} dash="2 7" /><Rect x={f.X(q) - 13} width={26} y={f.Y(L(q))} height={f.Y(0) - f.Y(L(q))} rx={6} fill={ok ? th.primary : th.orange} /></Svg></Panel><Stat l="How likely is this exact data?" v={fmt(L(q) * 100, 0) + '% of the best possible'} tone={ok ? 'good' : undefined} /><Slider v={q} min={.05} max={.95} step={.05} label="Your guess for P(heads)" show={fmt(q)} dis={locked} onChange={x => { setQ(x); setT(true); }} /></View>;
}
/** {labels,goal:'even'|'sure'|'match',target?:number[]} share out ten belief chips. */
export function DistMatch({ p, locked, report, color }: LabProps) {
  const th = useTheme(), n = p.labels.length, [c, setC] = useState<number[]>(p.init), [t, setT] = useState(false), tot = p.init.reduce((a: number, b: number) => a + b, 0), used = c.reduce((a, b) => a + b, 0), q = c.map(x => x / tot), H = -q.reduce((s, x) => s + (x > 0 ? x * Math.log2(x) : 0), 0), tg: number[] | undefined = p.target, KL = tg ? tg.reduce((s, x, i) => s + (x > 0 ? x * Math.log2(x / Math.max(q[i], .001)) : 0), 0) : 0;
  const ok = used === tot && (p.goal === 'even' ? Math.max(...c) - Math.min(...c) <= (tot % n ? 1 : 0) : p.goal === 'sure' ? Math.max(...c) === tot : KL < .001);
  useReport(report, t && used === tot, ok, locked);
  return <View style={{ gap: 11 }}><Row g={10} style={{ alignItems: 'flex-end', height: 178 }}>{p.labels.map((l: string, i: number) => <View key={l} style={{ flex: 1, alignItems: 'center', gap: 6 }}><T w="h" s={15}>{fmt(q[i] * 100, 0)}%</T><View style={{ width: '82%', height: Math.max(4, q[i] * 112), borderRadius: 8, backgroundColor: color }} />{tg && <View style={{ position: 'absolute', bottom: 26 + tg[i] * 112, width: '96%', borderTopWidth: 3.5, borderStyle: 'dashed', borderColor: th.orange }} />}<T w="x" s={14}>{l}</T></View>)}</Row>
    <Row g={10}>{p.labels.map((l: string, i: number) => <Row key={l} g={4} style={{ flex: 1 }}><Tile testID={`dm-${i}`} label={`less ${l}`} pad={5} center style={{ flex: 1 }} disabled={locked || c[i] === 0} onPress={() => { sfx('tap'); setT(true); setC(c.map((x, j) => (j === i ? x - 1 : x))); }}><T w="h" s={19}>−</T></Tile><Tile testID={`dp-${i}`} label={`more ${l}`} pad={5} center style={{ flex: 1 }} disabled={locked || used >= tot} onPress={() => { sfx('tap'); setT(true); setC(c.map((x, j) => (j === i ? x + 1 : x))); }}><T w="h" s={19}>+</T></Tile></Row>)}</Row>
    <Row g={10}><Stat l="chips left" v={String(tot - used)} c={used < tot ? th.orangeInk : th.sub} />{tg ? <Stat l="KL divergence" v={fmt(KL)} tone={KL < .001 && used === tot ? 'good' : undefined} /> : <Stat l="entropy (bits)" v={fmt(H)} tone={ok ? 'good' : undefined} />}</Row></View>;
}
/** {r,tol} shape a cloud to a target correlation. */
export function Corr({ p, locked, report }: LabProps) {
  const th = useTheme(), W = Math.min(useW(), 300), f = frame(W - 4, W * .82, [-3, 3], [-3, 3], 6), [r, setR] = useState(p.init ?? 0), [t, setT] = useState(false), zs = useMemo(() => { const g = rngOf(8); return Array.from({ length: 60 }, () => [gauss(g), gauss(g)]); }, []), ok = Math.abs(r - p.r) <= (p.tol ?? .15) + 1e-9;
  useReport(report, t, ok, locked);
  return <View style={{ gap: 10 }}><Panel h={W * .82 + 4} w={W}><Svg width={W - 4} height={W * .82}><Axes f={f} nums={false} grid={false} />{zs.map(([a, b], i) => <Circle key={i} cx={f.X(clamp(a, -2.9, 2.9))} cy={f.Y(clamp(r * a + Math.sqrt(1 - r * r) * b, -2.9, 2.9))} r={5} fill={th.blue} opacity={.75} />)}</Svg></Panel><Slider v={r} min={-1} max={1} step={.05} label="Reshape the cloud" show={locked ? `r = ${fmt(r)}` : 'r = ?'} dis={locked} onChange={x => { setR(x); setT(true); }} /></View>;
}
