import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as ST } from 'react-native-svg';
import { rngOf } from '../engine/util';
import { useStore } from '../store';
import { F, SERIES, blend, useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Row, T } from '../ui/kit';
import { Formula } from '../ui/Rich';
import { Axes, Dot, Fr, Matrix, Panel, Pixels, curve, frame, useW } from './base';

/** Little animated films for ideas that need to be SEEN. They play a few times, then rest; a tap plays them again. */
export type SceneId = 'arrows' | 'nline' | 'warp' | 'roll' | 'bowl' | 'conv' | 'attn' | 'darts' | 'noise' | 'type' | 'region' | 'fold' | 'signal' | 'lln' | 'clt' | 'map' | 'chips' | 'tangent' | 'slices' | 'wheel' | 'faces';

const ease = (t: number) => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), seg = (t: number, a: number, b: number) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
/** Time from 0 to 1, `loops` times. With animations off it goes straight to the end picture. */
function useFilm(ms: number, loops = 2): [number, () => void, boolean] {
  const calm = useStore(s => s.settings.calm), [t, setT] = useState(calm ? 1 : 0), [run, setRun] = useState(0);
  useEffect(() => {
    if (calm && !run) { setT(1); return; }
    const t0 = Date.now(), id = setInterval(() => { const e = (Date.now() - t0) / ms; if (e >= loops) { setT(1); clearInterval(id); } else setT(e % 1); }, 33);
    return () => clearInterval(id);
  }, [run, calm, ms, loops]);
  return [t, () => setRun(r => r + 1), t >= 1];
}
function Film({ children, replay, done, h, w }: { children: React.ReactNode; replay: () => void; done: boolean; h: number; w: number }) {
  const th = useTheme();
  return <Panel h={h + 4} w={w + 4}><Pressable accessibilityRole="button" accessibilityLabel="Play the animation again" onPress={replay} style={{ width: w, height: h }}>{children}{done && <View style={{ position: 'absolute', right: 6, top: 6, opacity: .75 }}><Icon n="refresh" s={17} c={th.faint} /></View>}</Pressable></Panel>;
}
const Tag = ({ x, y, s, c, a = 'middle', z = 13.5 }: { x: number; y: number; s: string; c: string; a?: 'start' | 'middle' | 'end'; z?: number }) => { const th = useTheme(); return <G><ST x={x} y={y} fontSize={z} fontFamily={F.x} fill={th.card} stroke={th.card} strokeWidth={4} textAnchor={a}>{s}</ST><ST x={x} y={y} fontSize={z} fontFamily={F.x} fill={c} textAnchor={a}>{s}</ST></G>; };
function Arrow({ f, a, b, c, w = 5, dash, k = 1 }: { f: Fr; a: number[]; b: number[]; c: string; w?: number; dash?: boolean; k?: number }) {
  const x1 = f.X(a[0]), y1 = f.Y(a[1]), x2 = x1 + (f.X(b[0]) - x1) * k, y2 = y1 + (f.Y(b[1]) - y1) * k, L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return null;
  const u = (x2 - x1) / L, v = (y2 - y1) / L, s = Math.min(13, L * .7);
  return <G><Line x1={x1} y1={y1} x2={x2 - u * s * .6} y2={y2 - v * s * .6} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '2 9' : undefined} /><Path d={`M${x2} ${y2}l${-u * s - v * s * .55} ${-v * s + u * s * .55}l${v * s * 1.1} ${-u * s * 1.1}z`} fill={c} /></G>;
}
const Legend = ({ n, c }: { n: string[]; c?: string[] }) => { const th = useTheme(); return <Row g={14} wrap style={{ justifyContent: 'center' }}>{n.map((s, i) => <Row key={s} g={6}><View style={{ width: 16, height: 5, borderRadius: 4, backgroundColor: (c ?? SERIES)[i] }} /><T w="b" s={13.5} c={th.sub}>{s}</T></Row>)}</Row>; };

type P = { p: any; col: string };
/** v: [x, y, label, colour, fromX, fromY, dashed][] on the plane; right: [corner,a,b]; arc: [i,j]; x,y ranges; pathv: polyline */
function Arrows({ p }: P) {
  const th = useTheme(), W = useW(), x = p.x ?? [-1, 5], y = p.y ?? [-1, 4], w = Math.min(W - 4, 330), h = Math.min(w * (y[1] - y[0]) / (x[1] - x[0]) + 8, 250), f = frame(w, h, x, y, 10), n = p.v.length, [t, re, d] = useFilm(700 * n + 900, 1), C = [th.blue, th.violet, th.orange, th.primary, th.faint];
  const ends = (i: number) => { const q = p.v[i], a = [q[4] ?? 0, q[5] ?? 0]; return [a, [q[0], q[1]]]; };
  return <Film replay={re} done={d} h={h} w={w}><Svg width={w} height={h}><Axes f={f} nums={!!p.nums} />
    {p.line && <Line x1={f.X(x[0])} y1={f.Y(x[0] * p.line)} x2={f.X(x[1])} y2={f.Y(x[1] * p.line)} stroke={th.line} strokeWidth={8} strokeLinecap="round" />}
    {p.v.map((q: any, i: number) => { const [a, b] = ends(i), k = seg(t, i / (n + .6), (i + 1) / (n + .6)), c = C[q[3] ?? i % 5], mx = f.X(a[0] + (b[0] - a[0]) * .5), my = f.Y(a[1] + (b[1] - a[1]) * .5), L = Math.hypot(f.X(b[0]) - f.X(a[0]), f.Y(b[1]) - f.Y(a[1])) || 1, nx = -(f.Y(b[1]) - f.Y(a[1])) / L, ny = (f.X(b[0]) - f.X(a[0])) / L, sd = q[7] ?? 1; return <G key={i}><Arrow f={f} a={a} b={b} c={c} k={k} dash={!!q[6]} w={q[6] ? 4 : 5.5} />{k > .95 && q[2] ? <Tag x={mx + nx * (15 + Math.abs(nx) * q[2].length * 3.4) * sd} y={my + ny * 15 * sd + 5} s={q[2]} c={c} /> : null}</G>; })}
    {p.right && t > .9 && <Path d={(() => { const [o, a, b] = p.right, u = (q: number[]) => { const l = Math.hypot(q[0] - o[0], q[1] - o[1]); return [(q[0] - o[0]) / l * .35, (q[1] - o[1]) / l * .35]; }, U = u(a), V = u(b); return `M${f.X(o[0] + U[0])} ${f.Y(o[1] + U[1])}L${f.X(o[0] + U[0] + V[0])} ${f.Y(o[1] + U[1] + V[1])}L${f.X(o[0] + V[0])} ${f.Y(o[1] + V[1])}`; })()} stroke={th.ink} strokeWidth={2.5} fill="none" />}
    {p.arc && t > .85 && (() => { const [i, j] = p.arc, A = Math.atan2(p.v[i][1], p.v[i][0]), B = Math.atan2(p.v[j][1], p.v[j][0]), r = 1.15, pt = (g: number, z = r) => `${f.X(z * Math.cos(g))} ${f.Y(z * Math.sin(g))}`, m = (A + B) / 2; return <G><Path d={`M${pt(Math.min(A, B))}${Array.from({ length: 12 }, (_, k) => 'L' + pt(Math.min(A, B) + Math.abs(A - B) * (k + 1) / 12)).join('')}`} stroke={th.orange} strokeWidth={3} fill="none" /><Tag x={f.X(1.65 * Math.cos(m))} y={f.Y(1.65 * Math.sin(m)) + 5} s={p.arcs ?? 'θ'} c={th.orangeInk} /></G>; })()}
    {p.dots?.map((q: any, i: number) => <G key={'d' + i}><Circle cx={f.X(q[0])} cy={f.Y(q[1])} r={6} fill={th.orange} stroke={th.card} strokeWidth={2} />{q[2] && <Tag x={f.X(q[0]) + (q[3] ?? 0)} y={f.Y(q[1]) - 11} s={q[2]} c={th.orangeInk} />}</G>)}
  </Svg></Film>;
}
/** min,max,step, marks:[x,label][] : a counter hops to each mark */
function NLine({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 340), h = 104, X = (v: number) => 24 + (v - p.min) / (p.max - p.min) * (W - 48), n = p.marks.length, [t, re, d] = useFilm(900 * n + 700, 1), ks: number[] = []; for (let v = p.min; v <= p.max + 1e-9; v += p.step ?? 1) ks.push(+v.toFixed(4));
  const i = Math.min(n - 1, Math.floor(t * (n + .5))), fr = seg(t * (n + .5) - i, 0, .75), from = i ? p.marks[i - 1][0] : (p.min <= 0 && p.max >= 0 ? 0 : p.min), at = from + (p.marks[i][0] - from) * fr, up = Math.sin(fr * Math.PI) * 20;
  return <Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}>{p.min < 0 && <Rect x={X(p.min) - 10} y={66} width={X(0) - X(p.min) + 10} height={8} rx={4} fill={th.bad} opacity={.22} />}{p.max > 0 && <Rect x={X(Math.max(0, p.min))} y={66} width={X(p.max) - X(Math.max(0, p.min)) + 10} height={8} rx={4} fill={th.primary} opacity={.22} />}<Line x1={12} x2={W - 12} y1={70} y2={70} stroke={th.faint} strokeWidth={3} strokeLinecap="round" />
    {ks.map(v => <G key={v}><Line x1={X(v)} x2={X(v)} y1={63} y2={77} stroke={th.faint} strokeWidth={v === 0 ? 4 : 2.5} strokeLinecap="round" /><ST x={X(v)} y={94} fontSize={12.5} fontFamily={F.x} fill={v === 0 ? th.ink : th.sub} textAnchor="middle">{String(v).replace('-', '−')}</ST></G>)}
    {p.marks.map(([v, s]: any, k: number) => (k < i || (k === i && fr > .95)) && <Tag key={k} x={X(v)} y={29} s={s} c={k % 2 ? th.orangeInk : th.blueInk} />)}
    {p.marks.map(([v]: any, k: number) => k < i && <Circle key={'c' + k} cx={X(v)} cy={70} r={7} fill={th.blue} stroke={th.card} strokeWidth={2} />)}<Circle cx={X(at)} cy={56 - up + (fr > .95 ? 14 : 0)} r={10} fill={i % 2 ? th.orange : col} stroke={th.card} strokeWidth={3} /></Svg></Film>;
}
const LETTER = [[0, 0], [0, 2], [1.2, 2], [1.2, 1.55], [.5, 1.55], [.5, 1.2], [1, 1.2], [1, .75], [.5, .75], [.5, 0]];
/** m: the matrix; shape: 'F'|'square'; R: half width; vs: vectors that ride along */
function Warp({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 250), R = p.R ?? 3, f = frame(W, W, [-R, R], [-R, R], 4), [t, re, d] = useFilm(3000, 2), k = seg(t, .15, .7), [a, b, c, e] = p.m.flat() as number[], m = [1 + (a - 1) * k, b * k, c * k, 1 + (e - 1) * k];
  const at = (x: number, y: number) => [f.X(m[0] * x + m[1] * y), f.Y(m[2] * x + m[3] * y)], q = p.shape === 'square' ? [[0, 0], [1, 0], [1, 1], [0, 1]] : LETTER, N = 6, L: React.ReactElement[] = [];
  for (let i = -N; i <= N; i++) { const [x1, y1] = at(i, -N), [x2, y2] = at(i, N), [x3, y3] = at(-N, i), [x4, y4] = at(N, i); L.push(<Line key={'a' + i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={th.blue} strokeWidth={i ? 1.2 : 2.6} opacity={i ? .35 : .6} />, <Line key={'b' + i} x1={x3} y1={y3} x2={x4} y2={y4} stroke={th.blue} strokeWidth={i ? 1.2 : 2.6} opacity={i ? .35 : .6} />); }
  return <Film replay={re} done={d} h={W} w={W}><Svg width={W} height={W}>{L}{p.shape !== 'none' && <Path d={'M' + q.map(([x, y]) => at(x, y).join(' ')).join('L') + 'z'} fill={col} opacity={.8} />}{(p.vs ?? []).map((v: any, i: number) => <G key={i}><Arrow f={f} a={[0, 0]} b={[m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]]} c={v[2] ? th.orange : th.ink} w={5} /></G>)}</Svg></Film>;
}
/** lrs, names, f?, x0, steps : one ball per learning rate rolling down */
function Roll({ p, col }: P) {
  const th = useTheme(), W = useW() - 4, n = p.lrs.length, g = 8, w = (W - g * (n - 1)) / n - 4, h = n > 1 ? 122 : 170, fn: (x: number) => number = p.f ?? (x => x * x), x = p.x ?? [-2.2, 2.2], y = p.y ?? [-.35, 5], f = frame(w, h, x, y, 7), S = p.steps ?? 9, [t, re, d] = useFilm(p.ms ?? 4200, 2);
  const path = useMemo(() => p.lrs.map((lr: number) => { const o = [p.x0 ?? -1.9]; for (let i = 0; i < S; i++) { const c = o[i], s = (fn(c + 1e-4) - fn(c - 1e-4)) / 2e-4; o.push(Math.max(-9, Math.min(9, c - lr * s))); } return o as number[]; }), [p]);
  const T2 = Math.min(S, t * (S + 1.2)), i = Math.min(S - 1, Math.floor(T2)), fr = ease(Math.min(1, T2 - i));
  return <View style={{ gap: 6 }}><Row g={g}>{path.map((o: number[], j: number) => { const X = o[i] + (o[i + 1] - o[i]) * fr, up = Math.sin(fr * Math.PI) * Math.min(20, Math.abs(o[i + 1] - o[i]) * 9), gone = Math.abs(X) > x[1] * 1.2; return <View key={j} style={{ gap: 4 }}><Film replay={re} done={d && j === n - 1} h={h} w={w}><Svg width={w} height={h}><Path d={curve(f, fn)} stroke={n > 1 ? [th.blue, th.primary, th.bad][j % 3] : col} strokeWidth={3.5} fill="none" strokeLinecap="round" />{o.slice(0, i + 1).map((q, k) => <Circle key={k} cx={f.X(q)} cy={f.Y(fn(q))} r={3.2} fill={th.orange} opacity={.35 + .4 * k / (i + 1)} />)}{!gone && <Circle cx={f.X(X)} cy={f.Y(fn(X)) - up - 6} r={9} fill={th.orange} stroke={th.card} strokeWidth={2.5} />}{gone && <Tag x={w / 2} y={h * .3} s="Boom!" c={th.badInk} z={17} />}</Svg></Film>{p.names && <T w="x" s={13} a="center" c={th.sub}>{p.names[j]}</T>}</View>; })}</Row></View>;
}
/** opt: 'gd'|'sgd'|'momentum'|'adam'|'coord'|'conj'|'newton' [] on a real quadratic bowl x² + 2c·xy + b·y² */
function Bowl({ p }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 340), h = 178, b = p.b ?? 9, c = p.c ?? 0, f = frame(W, h, [-4.4, 1.6], [-1.9, 1.9], 6), S = p.steps ?? 26, [t, re, d] = useFilm(p.ms ?? 4200, 2), C = [th.orange, th.primary, th.violet];
  const paths = useMemo(() => p.opt.map((o: string) => {
    const G2 = (q: number[]) => [q[0] + c * q[1], c * q[0] + b * q[1]], dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1], r = rngOf(3); let z = [-3.8, 1.35], v = [0, 0], q = [0, 0]; const pts = [z];
    if (o === 'newton') return [z, [0, 0]];
    if (o === 'coord') { for (let i = 0; i < 8; i++) { z = i % 2 ? [z[0], -c * z[0] / b] : [-c * z[1], z[1]]; pts.push(z); } return pts; }
    if (o === 'conj') { let g = G2(z), e = [-g[0], -g[1]]; for (let i = 0; i < 2; i++) { const Ae = G2(e), al = -dot(g, e) / dot(e, Ae); z = [z[0] + al * e[0], z[1] + al * e[1]]; pts.push(z); const n = G2(z), be = dot(n, Ae) / dot(e, Ae); e = [-n[0] + be * e[0], -n[1] + be * e[1]]; g = n; } return pts; }
    for (let i = 1; i <= S; i++) {
      const g = G2(z); if (o === 'sgd') { g[0] += 1.3 * (r() - .5); g[1] += 6 * (r() - .5); }
      if (o === 'momentum') { v = [.8 * v[0] + g[0], .8 * v[1] + g[1]]; z = [z[0] - .04 * v[0], z[1] - .04 * v[1]]; }
      else if (o === 'adam') { v = v.map((x, k) => .8 * x + .2 * g[k]); q = q.map((x, k) => .95 * x + .05 * g[k] ** 2); z = z.map((x, k) => x - .24 * (v[k] / (1 - .8 ** i)) / (Math.sqrt(q[k] / (1 - .95 ** i)) + 1e-6)); }
      else { const lr = o === 'sgd' ? .09 : p.lr ?? 1.8 / b; z = [z[0] - lr * g[0], z[1] - lr * g[1]]; }
      pts.push(z);
    }
    return pts;
  }), [p]);
  const k = seg(t, .04, .85), l1 = c, l2 = Math.sqrt(b - c * c), ring = (r: number) => 'M' + Array.from({ length: 49 }, (_, i) => { const a = i / 24 * Math.PI, y = r * Math.sin(a) / l2, x = r * Math.cos(a) - l1 * y; return `${f.X(x).toFixed(1)} ${f.Y(y).toFixed(1)}`; }).join('L') + 'z';
  return <View style={{ gap: 7 }}><Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}>{[5.6, 4.4, 3.3, 2.3, 1.4, .6].map((r, i) => <Path key={r} d={ring(r)} fill={th.blue} opacity={.09 + i * .02} />)}<Path d={`M${f.X(0) - 7} ${f.Y(0)}h14M${f.X(0)} ${f.Y(0) - 7}v14`} stroke={th.ink} strokeWidth={3} strokeLinecap="round" />
    {paths.map((q: number[][], j: number) => { const e = k * (q.length - 1), i = Math.min(q.length - 2, Math.floor(e)), fr = e - i, hd = [q[i][0] + (q[i + 1][0] - q[i][0]) * fr, q[i][1] + (q[i + 1][1] - q[i][1]) * fr]; return <G key={j}><Path d={'M' + [...q.slice(0, i + 1), hd].map(z => `${f.X(z[0]).toFixed(1)} ${f.Y(z[1]).toFixed(1)}`).join('L')} stroke={C[j]} strokeWidth={3.2} fill="none" strokeLinejoin="round" strokeLinecap="round" /><Circle cx={f.X(hd[0])} cy={f.Y(hd[1])} r={8} fill={C[j]} stroke={th.card} strokeWidth={2.5} /></G>; })}</Svg></Film>{p.names && <Legend n={p.names} c={C} />}</View>;
}
/** g: image; k: kernel or size for pooling; mode; s: stride; pad */
function Conv({ p }: P) {
  const th = useTheme(), W = Math.min(useW(), 340), s = p.s ?? 1, K = Array.isArray(p.k) ? p.k.length : p.k, g: number[][] = useMemo(() => p.pad ? [Array(p.g[0].length + 2).fill(0), ...p.g.map((r: number[]) => [0, ...r, 0]), Array(p.g[0].length + 2).fill(0)] : p.g, [p]), n = Math.floor((g.length - K) / s) + 1, m = Math.floor((g[0].length - K) / s) + 1, N = n * m, [t, re, d] = useFilm(Math.min(7000, N * 380 + 900), 1), at = Math.min(N - 1, Math.floor(t * (N + 1))), r = Math.floor(at / m) * s, c = (at % m) * s, cell = Math.min(30, W * .56 / g[0].length), oc = Math.min(30, W * .3 / m);
  const out = (i: number) => { const R = Math.floor(i / m) * s, C = (i % m) * s, q: number[] = []; for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) q.push(g[R + a][C + b] * (Array.isArray(p.k) ? p.k[a][b] : 1)); return p.mode === 'max' ? Math.max(...q) : p.mode === 'avg' ? q.reduce((x, y) => x + y, 0) / q.length : q.reduce((x, y) => x + y, 0); }, all = Array.from({ length: N }, (_, i) => out(i)), mx = Math.max(1, ...all.map(Math.abs));
  return <Pressable accessibilityRole="button" accessibilityLabel="Play the animation again" onPress={re}><Row g={12} style={{ justifyContent: 'center' }}><View style={{ gap: 4 }}><View><Pixels g={g} size={cell * g[0].length} nums={!!p.nums} /><View style={{ position: 'absolute', left: c * cell - 2, top: r * cell - 2, width: K * cell + 4, height: K * cell + 4, borderRadius: 8, borderWidth: 4, borderColor: th.orange, backgroundColor: 'rgba(255,150,40,.18)' }} /></View><T w="b" s={12.5} a="center" c={th.sub}>{p.pad ? 'image + frame' : 'image'}</T></View><T w="h" s={22} c={th.faint}>→</T><View style={{ gap: 4 }}>{Array.from({ length: n }, (_, i) => <Row key={i} g={0}>{Array.from({ length: m }, (_, j) => { const q = i * m + j, on = q <= at, v = all[q]; return <View key={j} style={{ width: oc, height: oc, padding: 1 }}><View style={{ flex: 1, borderRadius: 5, alignItems: 'center', justifyContent: 'center', borderWidth: q === at && !d ? 2.5 : 1, borderColor: q === at && !d ? th.orange : th.line, backgroundColor: on ? blend('#FFFFFF', v < 0 ? '#1B93E6' : '#1A2B37', Math.abs(v) / mx) : th.soft }}>{p.nums && on && <T w="x" s={oc * .4} c={Math.abs(v) / mx > .5 ? '#fff' : '#22323B'}>{Math.round(v * 10) / 10}</T>}</View></View>; })}</Row>)}<T w="b" s={12.5} a="center" c={th.sub}>output</T></View></Row></Pressable>;
}
/** w: words; at: focus; to: weight for each word */
function Attn({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 344), tot = p.w.reduce((a: number, x: string) => a + x.length + 1.6, 0), z = Math.min(17, W / (tot * .57)), [t, re, d] = useFilm(3200, 2), h = 122; let c = 0; const xs = p.w.map((x: string) => { const w = (x.length + 1.6) / tot * W; c += w; return [c - w / 2, w]; });
  return <Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}>{p.to.map((v: number, i: number) => { if (i === p.at || v < .02) return null; const a = xs[p.at][0], b = xs[i][0], k = seg(t, .1 + .1 * i / p.to.length, .7), H = 14 + Math.min(50, Math.abs(a - b) * .36), pts = Array.from({ length: 25 }, (_, j) => { const q = j / 24 * k; return `${(a + (b - a) * q).toFixed(1)} ${(88 - Math.sin(q * Math.PI) * H).toFixed(1)}`; }); return <G key={i}><Path d={'M' + pts.join('L')} stroke={th.orange} strokeWidth={1.5 + v * 11} opacity={.3 + v * .7} fill="none" strokeLinecap="round" />{k > .95 && v >= .1 && <Tag x={(a + b) / 2} y={84 - H} s={Math.round(v * 100) + '%'} c={th.orangeInk} z={11.5} />}</G>; })}
    {p.w.map((x: string, i: number) => <G key={i}><Rect x={xs[i][0] - xs[i][1] / 2 + 2} y={88} width={xs[i][1] - 4} height={28} rx={9} fill={i === p.at ? col : blend(th.orange, th.card, 1 - Math.min(.55, p.to[i] * 1.1) * seg(t, .5, .8))} stroke={i === p.at ? col : th.line} strokeWidth={1.5} /><ST x={xs[i][0]} y={107} fontSize={z} fontFamily={F.x} fill={i === p.at ? '#fff' : th.ink} textAnchor="middle">{x}</ST></G>)}</Svg></Film>;
}
/** b: [offset, spread, name][] */
function Darts({ p }: P) {
  const th = useTheme(), W = useW(), n = p.b.length, s = Math.min(132, (W - 12 * (n - 1)) / n - 4), [t, re] = useFilm(2400, 1), pts = useMemo(() => { const r = rngOf(p.seed ?? 5), g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r()); return p.b.map(([o, v]: number[]) => Array.from({ length: 8 }, () => [-o * .7 + g() * v, o * .55 + g() * v].map(q => Math.max(-.93, Math.min(.93, q))))); }, [p]);
  return <Pressable accessibilityRole="button" accessibilityLabel="Throw the darts again" onPress={re}><Row g={12} style={{ justifyContent: 'center' }}>{p.b.map((b: any, i: number) => <View key={i} style={{ gap: 5, alignItems: 'center' }}><Svg width={s} height={s}>{[1, .74, .48, .22].map((r, k) => <Circle key={r} cx={s / 2} cy={s / 2} r={r * s / 2 - 1} fill={k === 3 ? th.bad : k % 2 ? th.card : th.soft} stroke={th.line} strokeWidth={2} />)}{pts[i].map((q: number[], k: number) => { const z = seg(t, k / 9, k / 9 + .11); return z > 0 && <Circle key={k} cx={s / 2 + q[0] * s / 2} cy={s / 2 + q[1] * s / 2} r={5.5 + (1 - z) * 9} opacity={z} fill={th.blue} stroke={th.card} strokeWidth={2} />; })}</Svg><T w="x" s={13.5} a="center" c={th.sub}>{b[2]}</T></View>)}</Row></Pressable>;
}
const HEART = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'].map(r => [...r].map(Number));
/** dir: 'add' | 'remove' : a heart drowning in noise, or rising from it */
function Noise({ p }: P) {
  const th = useTheme(), [t, re, d] = useFilm(3600, 2), q = p.dir === 'remove' ? 1 - seg(t, .12, .85) : seg(t, .12, .85), z = useMemo(() => { const r = rngOf(9); return HEART.map(w => w.map(() => r())); }, []), a = Math.sqrt(1 - q), b = Math.sqrt(q), s = 21;
  return <Film replay={re} done={d} h={s * 8 + 30} w={s * 8 + 16}><Svg width={s * 8 + 16} height={s * 8 + 30}>{HEART.map((w, r) => w.map((v, c) => { const k = Math.max(0, Math.min(1, .5 + (v - .5) * a + (z[r][c] - .5) * 1.25 * b)); return <Rect key={r + '-' + c} x={8 + c * s} y={8 + r * s} width={s - 1.5} height={s - 1.5} rx={4} fill={blend('#FFFFFF', '#E8447A', k)} />; }))}<ST x={s * 4 + 8} y={s * 8 + 23} fontSize={13} fontFamily={F.x} fill={th.sub} textAnchor="middle">{`noise ${Math.round(q * 100)}%`}</ST></Svg></Film>;
}
/** a: start text; seq: [next word, [candidate, prob][]][] : writes one word at a time */
function Type({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW(), 340), n = p.seq.length, [t, re] = useFilm(1500 * n + 900, 1), e = t * (n + .6), i = Math.min(n - 1, Math.floor(e)), fr = e - i, done = p.seq.slice(0, fr > .65 ? i + 1 : i).map((q: any) => q[0]);
  return <Pressable accessibilityRole="button" accessibilityLabel="Write it again" onPress={re} style={{ width: W, alignSelf: 'center', gap: 9, borderRadius: 18, backgroundColor: th.soft, padding: 13 }}><Row g={5} wrap style={{ minHeight: 34 }}>{p.a.split(' ').map((w: string, k: number) => <T key={k} w="b" s={17}>{w}</T>)}{done.map((w: string, k: number) => <View key={'n' + k} style={{ borderRadius: 8, backgroundColor: col, paddingHorizontal: 7, paddingVertical: 2 }}><T w="x" s={17} c="#fff">{w}</T></View>)}{t < 1 && <View style={{ width: 3, height: 21, borderRadius: 2, backgroundColor: Math.floor(t * n * 5) % 2 ? th.orange : 'transparent' }} />}</Row>
    {p.seq[i][1].map(([w, v]: any, k: number) => <Row key={k} g={8}><T w="b" s={13.5} a="right" style={{ width: 74 }}>{w}</T><View style={{ flex: 1, height: 15, borderRadius: 6, backgroundColor: th.card }}><View style={{ width: `${v * 100 * seg(fr, 0, .4)}%`, height: 15, borderRadius: 6, backgroundColor: fr > .5 && w === p.seq[i][0] ? th.orange : blend(col, th.card, .45) }} /></View><T w="h" s={13} style={{ width: 38 }}>{Math.round(v * 100)}%</T></Row>)}</Pressable>;
}
/** f(x,y) score; pts:[x,y,class,ring?][]; margin?: show the street |f|<1; multi: f returns a class; names */
function Region({ p }: P) {
  const th = useTheme(), W = Math.floor(Math.min(useW() - 4, 330) / 5) * 5, h = Math.round(W * .62 / 5) * 5, f = frame(W, h, [-1, 1], [-.7, .7], 0), C = SERIES;
  const runs = useMemo(() => { const o: [number, number, number, number][] = []; for (let y = 0; y < h; y += 5) { let at = 0, was = -1; for (let x = 0; x <= W; x += 5) { const v = x < W ? p.f(f.ix(x + 2.5), f.iy(y + 2.5)) : NaN, k = x === W ? -2 : p.multi ? Math.round(v) : (v > 0 ? 1 : 0) + (p.margin && Math.abs(v) < 1 ? 10 : 0); if (k !== was) { if (was >= 0) o.push([at, y, x - at, was]); at = x; was = k; } } } return o; }, [p, W]);
  return <View style={{ gap: 7 }}><Panel h={h + 4} w={W + 4}><Svg width={W} height={h}>{runs.map(([x, y, w, k], i) => <Rect key={i} x={x} y={y} width={w} height={5} fill={blend(C[k % 10], th.card, k > 9 ? .93 : .78)} />)}{p.line?.map((l: number[], i: number) => <Line key={i} x1={f.X(l[0])} y1={f.Y(l[1])} x2={f.X(l[2])} y2={f.Y(l[3])} stroke={i && p.margin ? th.faint : th.ink} strokeWidth={i && p.margin ? 2.5 : 4} strokeDasharray={i && p.margin ? '6 6' : undefined} />)}{p.pts.map((q: any, i: number) => <Dot key={i} x={f.X(q[0])} y={f.Y(q[1])} k={q[2]} r={6.5} ring={q[3] ? th.ink : undefined} />)}</Svg></Panel>{p.names && <Legend n={p.names} />}</View>;
}
/** k folds; mode 'k' | 'time' : which block is the exam in each round */
function Fold({ p }: P) {
  const th = useTheme(), W = Math.min(useW(), 330), k = p.k ?? 5, rows = p.mode === 'time' ? k - 2 : k, [t, re] = useFilm(rows * 520 + 700, 1), on = Math.min(rows, Math.floor(t * (rows + .8)));
  return <Pressable accessibilityRole="button" accessibilityLabel="Play again" onPress={re} style={{ width: W, alignSelf: 'center', gap: 6 }}>{Array.from({ length: rows }, (_, r) => <Row key={r} g={6}><T w="x" s={13} c={th.sub} style={{ width: 58 }}>Round {r + 1}</T>{Array.from({ length: k }, (_, c) => { const ex = p.mode === 'time' ? c === r + 2 : c === r, off = p.mode === 'time' && c > r + 2; return <View key={c} style={{ flex: 1, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: r >= on && t < 1 ? th.soft : off ? th.soft : ex ? th.orange : th.blueSoft }}>{(r < on || t >= 1) && !off && <T w="x" s={11.5} c={ex ? '#fff' : th.blueInk}>{ex ? 'exam' : 'learn'}</T>}</View>; })}</Row>)}</Pressable>;
}
/** layers; back?: pulses run right to left; labels */
function Signal({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 330), h = 168, [t, re, d] = useFilm(3200, 2), L: number[] = p.layers, n = L.length, pos = L.map((c, i) => Array.from({ length: c }, (_, j) => [34 + i * (W - 68) / (n - 1), (p.labels ? 14 : 0) + (h - (p.labels ? 14 : 0)) * (j + 1) / (c + 1)])), e = (p.back ? 1 - t : t) * (n - .4), i = Math.floor(e), fr = ease(e - i);
  return <Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}>{pos.slice(0, -1).map((A, l) => A.map((a, x) => pos[l + 1].map((b, y) => <Line key={`${l}-${x}-${y}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={l === i && t < 1 ? (p.back ? th.bad : th.orange) : th.line} strokeWidth={l === i && t < 1 ? 2.2 : 1.6} opacity={l === i ? .55 : 1} />)))}
    {t < 1 && i < n - 1 && pos[i].map((a, x) => pos[i + 1].map((b, y) => <Circle key={x + '-' + y} cx={a[0] + (b[0] - a[0]) * fr} cy={a[1] + (b[1] - a[1]) * fr} r={3.6} fill={p.back ? th.bad : th.orange} />))}
    {pos.map((A, l) => A.map((a, x) => { const lit = p.back ? l >= e || t >= 1 : l <= e || t >= 1; return <Circle key={l + '-' + x} cx={a[0]} cy={a[1]} r={12} fill={lit ? (p.back ? th.bad : l === 0 ? th.blue : l === n - 1 ? th.orange : col) : th.soft} stroke={lit ? th.card : th.line} strokeWidth={2.5} />; }))}{p.labels?.map((s: string, k: number) => { const l = k * (n - 1) / (p.labels.length - 1); return <ST key={k} x={34 + l * (W - 68) / (n - 1)} y={15} fontSize={12.5} fontFamily={F.x} fill={th.sub} textAnchor={k === 0 ? 'start' : k === p.labels.length - 1 ? 'end' : 'middle'} dx={k === 0 ? -18 : k === p.labels.length - 1 ? 3 : 0}>{s}</ST>; })}</Svg></Film>;
}
/** the share of heads settles as flips pile up */
function LLN({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 336), h = 168, N = 200, f = frame(W, h, [-18, N], [0, 1], 16), [t, re, d] = useFilm(4200, 1), ls = useMemo(() => [4, 8, 21].map(s => { const r = rngOf(s); let k = 0; return Array.from({ length: N }, (_, i) => { k += r() < (p.p ?? .5) ? 1 : 0; return k / (i + 1); }); }), [p]), m = Math.max(2, Math.floor(N * ease(Math.min(1, t * 1.05))));
  return <View style={{ gap: 6 }}><Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}><Axes f={f} xl={p.xl ?? 'flips'} yl={p.yl ?? 'share of heads'} /><Line x1={f.X(0)} x2={f.X(N)} y1={f.Y(p.p ?? .5)} y2={f.Y(p.p ?? .5)} stroke={th.faint} strokeWidth={3} strokeDasharray="7 6" />{ls.map((q, i) => <Path key={i} d={'M' + q.slice(0, m).map((v, j) => `${f.X(j + 1).toFixed(1)} ${f.Y(v).toFixed(1)}`).join('L')} stroke={i ? SERIES[i] : col} strokeWidth={2.6} fill="none" strokeLinejoin="round" />)}</Svg></Film></View>;
}
/** averages of n dice pile up into a bell */
function CLT({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 330), h = 158, n = p.n ?? 5, B = 5 * n + 1, [t, re, d] = useFilm(4600, 1), S = useMemo(() => { const r = rngOf(12); return Array.from({ length: 360 }, () => { let s = 0; for (let i = 0; i < n; i++) s += Math.floor(r() * 6); return s; }); }, [p]), m = Math.floor(S.length * Math.min(1, t * 1.08)), c = Array(B).fill(0); S.slice(0, m).forEach(b => c[b]++); const top = 46, bw = (W - 24) / B;
  return <Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}>{c.map((v, i) => <Rect key={i} x={12 + i * bw + 1} y={h - 24 - v / top * (h - 50)} width={bw - 2} height={v / top * (h - 50)} rx={3} fill={col} />)}<Line x1={12} x2={W - 12} y1={h - 24} y2={h - 24} stroke={th.faint} strokeWidth={2.5} />{[1, 2, 3, 4, 5, 6].map(v => <ST key={v} x={12 + (v - 1) / 5 * (W - 24)} y={h - 8} fontSize={12} fontFamily={F.x} fill={th.sub} textAnchor={v === 1 ? 'start' : v === 6 ? 'end' : 'middle'}>{v}</ST>)}<ST x={12} y={20} fontSize={13} fontFamily={F.x} fill={th.sub}>{`${m} averages of ${n} dice`}</ST></Svg></Film>;
}
/** w: [word, x, y, group][] in 0..10; link: [i,j][] ; near?: ring around i */
function WordMap({ p }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 336), h = p.h ?? 180, f = frame(W, h, [0, 10], [0, 10], 18), [t, re, d] = useFilm(2600, 1), n = p.w.length;
  return <Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}>{p.ring?.map((q: number[], i: number) => <Ellipse key={'r' + i} cx={f.X(q[0])} cy={f.Y(q[1])} rx={(f.X(q[2]) - f.X(0)) * seg(t, .5, .9)} ry={(f.Y(0) - f.Y(q[3] ?? q[2])) * seg(t, .5, .9)} fill={SERIES[i]} opacity={.13} />)}{p.link?.map(([a, b]: number[], i: number) => <Arrow key={i} f={f} a={[p.w[a][1], p.w[a][2]]} b={[p.w[b][1] + (p.w[a][1] - p.w[b][1]) * .1, p.w[b][2] + (p.w[a][2] - p.w[b][2]) * .1]} c={th.orange} w={3.5} k={seg(t, .5, .95)} />)}{p.w.map(([s, x, y, k]: any, i: number) => { const z = seg(t, i / n * .45, i / n * .45 + .15); return z > 0 && <G key={s} opacity={z}><Circle cx={f.X(x)} cy={f.Y(y)} r={6.5} fill={SERIES[k ?? 0]} stroke={th.card} strokeWidth={2} /><Tag x={Math.max(s.length * 3.6 + 4, Math.min(W - s.length * 3.6 - 4, f.X(x)))} y={f.Y(y) - 11} s={s} c={th.ink} /></G>; })}</Svg></Film>;
}
/** rows of [text, tokens[]] : each token gets its own colour */
function Chips({ p }: P) {
  const th = useTheme(), [t, re] = useFilm(2600, 1);
  return <Pressable accessibilityRole="button" accessibilityLabel="Cut it again" onPress={re} style={{ gap: 10, alignSelf: 'stretch' }}>{p.rows.map(([s, ts]: [string, (string | [string, number])[]], r: number) => <View key={r} style={{ gap: 5 }}>{s ? <T w="b" s={14} a="center" c={th.sub}>{s}</T> : null}<Row g={8} wrap style={{ justifyContent: 'center' }}>{ts.map((x, i) => { const [w, id] = Array.isArray(x) ? x : [x, null]; return <View key={i} style={{ marginHorizontal: -3.5 * (1 - seg(t, .15, .6)), borderRadius: 9, backgroundColor: blend(SERIES[i % 6], th.bg, .74), paddingHorizontal: 9, paddingVertical: 5, alignItems: 'center' }}><T w="x" s={17}>{w}</T>{id !== null && <T w="b" s={11.5} c={th.sub}>{t > .6 ? id : ' '}</T>}</View>; })}</Row></View>)}</Pressable>;
}
/** f, x, y, from, to : a second point slides in until the chord becomes the tangent */
function Tangents({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 336), h = 176, f = frame(W, h, p.x, p.y, 14), [t, re, d] = useFilm(3600, 2), a = p.at, b = a + (p.gap ?? 2) * (1 - seg(t, .1, .8)) + .001, m = (p.f(b) - p.f(a)) / (b - a), y = (x: number) => p.f(a) + m * (x - a);
  return <Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}><Axes f={f} /><Path d={curve(f, p.f)} stroke={col} strokeWidth={4} fill="none" strokeLinecap="round" /><Path d={curve(f, y)} stroke={th.blue} strokeWidth={3} fill="none" strokeLinecap="round" /><Circle cx={f.X(b)} cy={f.Y(p.f(b))} r={7} fill={th.card} stroke={th.blue} strokeWidth={3} /><Circle cx={f.X(a)} cy={f.Y(p.f(a))} r={8} fill={th.blue} stroke={th.card} strokeWidth={2} /><Tag x={W - 16} y={f.Y(0) - 12} a="end" s={`slope ${m.toFixed(1)}`} c={th.blueInk} /></Svg></Film>;
}
/** f, x, y, a, b : ever thinner slices fill the area */
function Slices({ p, col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 336), h = 176, f = frame(W, h, p.x, p.y, 14), [t, re, d] = useFilm(4200, 2), n = [3, 6, 12, 24, 60][Math.min(4, Math.floor(t * 5.5))], w = (p.b - p.a) / n;
  return <Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}><Axes f={f} />{Array.from({ length: n }, (_, i) => { const x = p.a + i * w, v = p.f(x + w / 2); return <Rect key={i} x={f.X(x)} y={f.Y(v)} width={Math.max(1, f.X(x + w) - f.X(x) - (n > 30 ? 0 : 1.2))} height={f.Y(0) - f.Y(v)} fill={th.orange} opacity={.42} />; })}<Path d={curve(f, p.f)} stroke={col} strokeWidth={4} fill="none" strokeLinecap="round" /><Tag x={W - 26} y={22} a="end" s={`${n} slices`} c={th.orangeInk} /></Svg></Film>;
}
/** a dot on a wheel draws a wave */
function Wheel({ col }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 336), h = 130, r = 42, cx = 54, cy = h / 2, [t, re, d] = useFilm(5000, 2), a = t * 4 * Math.PI, x0 = cx + r + 26, y = cy - r * Math.sin(a), n = Math.max(2, Math.floor(t * 120)), sx = (W - x0 - 12) / (4 * Math.PI);
  return <Film replay={re} done={d} h={h} w={W}><Svg width={W} height={h}><Circle cx={cx} cy={cy} r={r} fill={th.soft} stroke={th.faint} strokeWidth={3} /><Line x1={x0} x2={W - 8} y1={cy} y2={cy} stroke={th.line} strokeWidth={2.5} /><Line x1={cx} y1={cy} x2={cx + r * Math.cos(a)} y2={y} stroke={th.ink} strokeWidth={3} strokeLinecap="round" /><Line x1={cx + r * Math.cos(a)} y1={y} x2={x0 + a * sx} y2={y} stroke={th.orange} strokeWidth={2} strokeDasharray="4 5" /><Path d={'M' + Array.from({ length: n + 1 }, (_, i) => { const q = a * i / n; return `${(x0 + q * sx).toFixed(1)} ${(cy - r * Math.sin(q)).toFixed(1)}`; }).join('L')} stroke={col} strokeWidth={4} fill="none" strokeLinecap="round" /><Circle cx={cx + r * Math.cos(a)} cy={y} r={8} fill={th.orange} stroke={th.card} strokeWidth={2.5} /><Circle cx={x0 + a * sx} cy={y} r={7} fill={th.orange} stroke={th.card} strokeWidth={2.5} /></Svg></Film>;
}
/** a map of faces: mouth changes sideways, hair changes upwards; a frame wanders across it. rows: 1 or 3 */
function Faces({ p }: P) {
  const th = useTheme(), W = Math.min(useW() - 4, 330), C = 5, R = p.rows ?? 3, s = W / C, [t, re, d] = useFilm(4200, 2), stops = R > 1 ? [[0, 2], [4, 2], [4, 0], [0, 0]] : [[0, 0], [4, 0]], e = seg(t, .05, .92) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(e)), at = [0, 1].map(k => stops[i][k] + (stops[i + 1][k] - stops[i][k]) * (e - i));
  return <Film replay={re} done={false} h={s * R} w={W}><Svg width={W} height={s * R}>{Array.from({ length: R * C }, (_, n) => { const c = n % C, r = Math.floor(n / C), x = (c + .5) * s, y = (r + .53) * s, q = s * .3, m = (c / (C - 1) - .5) * 2, hair = R > 1 ? blend('#F2C14E', '#3B2412', 1 - r / (R - 1)) : '#7A4A24'; return <G key={n}><Circle cx={x} cy={y} r={q} fill="#FFD9B0" /><Path d={`M${x - q} ${y - q * .1}a${q} ${q} 0 0 1 ${2 * q} 0q${-q * .5} ${-q * .55} ${-q} ${-q * .5}q${-q * .6} ${-q * .05} ${-q} ${q * .5}z`} fill={hair} /><Circle cx={x - q * .36} cy={y + q * .08} r={q * .1} fill="#22323B" /><Circle cx={x + q * .36} cy={y + q * .08} r={q * .1} fill="#22323B" /><Path d={`M${x - q * .4} ${y + q * (.5 - m * .1)}q${q * .4} ${q * .5 * m} ${q * .8} 0`} stroke="#22323B" strokeWidth={2.4} fill="none" strokeLinecap="round" /></G>; })}<Rect x={at[0] * s + 3} y={at[1] * s + 3} width={s - 6} height={s - 6} rx={14} fill="none" stroke={th.orange} strokeWidth={4} /></Svg></Film>;
}
const ALL: Record<SceneId, React.FC<P>> = { arrows: Arrows, nline: NLine, warp: Warp, roll: Roll, bowl: Bowl, conv: Conv, attn: Attn, darts: Darts, noise: Noise, type: Type, region: Region, fold: Fold, signal: Signal, lln: LLN, clt: CLT, map: WordMap, chips: Chips, tangent: Tangents, slices: Slices, wheel: Wheel, faces: Faces };
/** Any scene can carry the formula it illustrates (fx) or the matrix at work (mat). */
export function Scene({ s, p, col }: { s: SceneId; p: any; col: string }) {
  const th = useTheme(), C = ALL[s];
  return <View style={{ alignSelf: 'stretch', gap: 8 }}><Row g={14} wrap style={{ justifyContent: 'center' }}><C p={p} col={col} />{p.mat && <Matrix m={p.mat} cell={34} />}</Row>{p.fx && <View style={{ borderRadius: 14, backgroundColor: th.soft, paddingVertical: 9, paddingHorizontal: 12, alignItems: 'center' }}><Formula f={p.fx} size={21} /></View>}</View>;
}
