/** Draws what plt.plot, plt.scatter, plt.bar, plt.hist and plt.imshow asked for. */
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as ST } from 'react-native-svg';
import type { Fig, Mark } from '../py/plt';
import { F } from '../theme';
import { T } from '../ui/kit';

const CO = ['#1F7FD6', '#F28A1E', '#22A06B', '#D93A4A', '#8757D6', '#8A5A3A'], NAMED: Record<string, string> = { blue: '#1F7FD6', orange: '#F28A1E', green: '#22A06B', red: '#D93A4A', purple: '#8757D6', black: '#22323B', gold: '#E6B422', magenta: '#D63AA8', cyan: '#19A9C0', gray: '#8290AB', grey: '#8290AB', pink: '#F27AA8', brown: '#8A5A3A' };
/** Round numbers for an axis. */
export function ticks(a: number, b: number, n = 4): number[] { if (!(b > a)) return [a]; const r = (b - a) / n, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].map(m => m * p).find(x => x >= r * .999)!, o: number[] = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) o.push(+v.toPrecision(10)); return o; }
const num = (v: number) => (Math.abs(v) >= 1e6 ? (v / 1e6) + 'M' : Math.abs(v) >= 1e4 ? (v / 1e3) + 'k' : String(+v.toPrecision(4)));
export function Plot({ f, w, h }: { f: Fig; w: number; h: number }) {
  const cats = f.marks.flatMap(m => (m.x.some(x => typeof x === 'string') ? m.x.map(String) : [])), names = [...new Set(cats)], side = f.marks.some(m => m.kind === 'barh'), xv = (x: number | string) => (typeof x === 'string' ? names.indexOf(x) : x);
  const ok = (q: number[]) => q.filter(Number.isFinite), pic = f.marks.find(m => m.kind === 'image');
  const xs = ok(f.marks.flatMap(m => (m.kind === 'hist' ? m.edges! : m.x.map(xv)))), ys = ok(f.marks.flatMap(m => m.y)), box = f.marks.some(m => m.kind === 'bars' || m.kind === 'hist' || m.kind === 'barh');
  let x0 = Math.min(...xs, ...(xs.length ? [] : [0])), x1 = Math.max(...xs, ...(xs.length ? [] : [1])), y0 = Math.min(...ys, ...(box || !ys.length ? [0] : [])), y1 = Math.max(...ys, ...(box || !ys.length ? [0] : []));
  if (f.marks.some(m => m.kind === 'bars' || m.kind === 'barh')) { x0 -= .6; x1 += .6; } if (x0 === x1) { x0 -= 1; x1 += 1; } if (y0 === y1) { y0 -= 1; y1 += 1; }
  const px = f.marks.some(m => m.kind === 'hist') ? 0 : (x1 - x0) * .04, py = (y1 - y0) * .07; x0 -= px; x1 += px; if (!box || y0 < 0) y0 -= py; y1 += py;
  const L = f.ylabel ? 52 : 38, B = f.xlabel ? 40 : 24, Tp = f.title ? 30 : 10, R = 12, iw = w - L - R, ih = h - Tp - B, sx = (v: number) => L + (v - x0) / (x1 - x0) * iw, sy = (v: number) => Tp + ih - (v - y0) / (y1 - y0) * ih, col = (m: Mark, i: number) => (m.color ? NAMED[m.color] ?? (/^#|^tab:/.test(m.color) ? NAMED[m.color.replace('tab:', '')] ?? m.color : CO[i % 6]) : CO[i % 6]);
  const X = side ? (v: number) => L + (v - y0) / (y1 - y0) * iw : sx, Y = side ? (v: number) => Tp + (v - x0) / (x1 - x0) * ih : sy, tx = names.length ? names.map((_, i) => i) : ticks(x0, x1, 5), ty = ticks(y0, y1, 4), txt = (x: number, y: number, s: string, a: 'middle' | 'end' = 'middle', k: React.Key = s, z = 11) => <ST key={k} x={x} y={y} fontSize={z} fontFamily={F.b} fill="#5B6B76" textAnchor={a}>{s}</ST>;
  if (pic) { const rows = pic.w ? Math.round(pic.y.length / pic.w) : Math.round(Math.sqrt(pic.y.length)), cols = pic.y.length / rows, u = Math.min((w - 20) / cols, (h - (f.title ? 34 : 16)) / rows), lo = Math.min(...pic.y), hi = Math.max(...pic.y); return <View style={{ width: w, height: h, backgroundColor: '#fff', borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>{f.title && <T w="h" s={15} c="#22323B">{f.title}</T>}<Svg width={cols * u} height={rows * u}>{pic.y.map((v, i) => { const t = hi > lo ? (v - lo) / (hi - lo) : .5; return <Rect key={i} x={(i % cols) * u} y={Math.floor(i / cols) * u} width={u + .5} height={u + .5} fill={`rgb(${Math.round(40 + t * 215)},${Math.round(20 + t * 205)},${Math.round(90 - t * 40)})`} />; })}</Svg></View>; }
  const named = f.legend ? f.marks.map((m, i) => ({ m, i })).filter(q => q.m.label) : [];
  return <View accessible accessibilityLabel={`Plot ${f.title ?? ''}`} style={{ width: w, height: h, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' }}><Svg width={w} height={h}>
    {(side ? ty : tx).map(v => <G key={'x' + v}>{!names.length && <Line x1={side ? X(v) : sx(v)} x2={side ? X(v) : sx(v)} y1={Tp} y2={Tp + ih} stroke="#E8EEF1" strokeWidth={1.5} />}{txt(side ? X(v) : sx(v), Tp + ih + 15, names.length && !side ? names[v].slice(0, 9) : num(v), 'middle', 'tx' + v)}</G>)}
    {(side ? tx : ty).map(v => <G key={'y' + v}>{!(side && names.length) && <Line x1={L} x2={L + iw} y1={side ? Y(v) : sy(v)} y2={side ? Y(v) : sy(v)} stroke="#E8EEF1" strokeWidth={1.5} />}{txt(L - 5, (side ? Y(v) : sy(v)) + 4, side && names.length ? names[v].slice(0, 7) : num(v), 'end', 'ty' + v)}</G>)}
    {f.marks.map((m, i) => { const c = col(m, i);
      if (m.kind === 'line') return <Path key={i} d={m.x.map((x, j) => `${j && Number.isFinite(m.y[j - 1]) ? 'L' : 'M'}${sx(xv(x)).toFixed(1)} ${(Number.isFinite(m.y[j]) ? sy(m.y[j]) : 0).toFixed(1)}`).join('')} stroke={c} strokeWidth={3} strokeDasharray={m.dash ? '7 6' : undefined} fill="none" strokeLinejoin="round" strokeLinecap="round" />;
      if (m.kind === 'dots') return <G key={i}>{m.x.map((x, j) => Number.isFinite(m.y[j]) && <Circle key={j} cx={sx(xv(x))} cy={sy(m.y[j])} r={m.x.length > 80 ? 3 : 4.6} fill={c} opacity={.82} />)}</G>;
      if (m.kind === 'bars') return <G key={i}>{m.x.map((x, j) => { const a = sx(xv(x) - .4), b = sx(xv(x) + .4), t = sy(Math.max(0, m.y[j])), z = sy(Math.min(0, m.y[j])); return <Rect key={j} x={a} y={t} width={Math.max(1, b - a)} height={Math.max(1, z - t)} rx={3} fill={c} />; })}</G>;
      if (m.kind === 'barh') return <G key={i}>{m.x.map((x, j) => { const a = Y(xv(x) - .38), b = Y(xv(x) + .38), z = X(0), q = X(m.y[j]); return <Rect key={j} x={Math.min(z, q)} y={a} width={Math.max(1, Math.abs(q - z))} height={b - a} rx={3} fill={c} />; })}</G>;
      if (m.kind === 'hist') return <G key={i}>{m.y.map((v, j) => <Rect key={j} x={sx(m.edges![j]) + .7} y={sy(v)} width={Math.max(1, sx(m.edges![j + 1]) - sx(m.edges![j]) - 1.4)} height={Math.max(0, sy(0) - sy(v))} fill={c} opacity={.9} />)}</G>;
      if (m.kind === 'hline') return <Line key={i} x1={L} x2={L + iw} y1={sy(m.y[0])} y2={sy(m.y[0])} stroke={c} strokeWidth={2.5} strokeDasharray="7 6" />;
      return <Line key={i} x1={sx(xv(m.x[0]))} x2={sx(xv(m.x[0]))} y1={Tp} y2={Tp + ih} stroke={c} strokeWidth={2.5} strokeDasharray="7 6" />; })}
    <Path d={`M${L} ${Tp}V${Tp + ih}H${L + iw}`} stroke="#22323B" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    {f.title && <ST x={L + iw / 2} y={20} fontSize={15} fontFamily={F.h} fill="#22323B" textAnchor="middle">{f.title}</ST>}{f.xlabel && <ST x={L + iw / 2} y={h - 7} fontSize={12.5} fontFamily={F.x} fill="#22323B" textAnchor="middle">{f.xlabel}</ST>}{f.ylabel && <ST x={13} y={Tp + ih / 2} fontSize={12.5} fontFamily={F.x} fill="#22323B" textAnchor="middle" transform={`rotate(-90 13 ${Tp + ih / 2})`}>{f.ylabel}</ST>}
  </Svg>{named.length > 0 && <View style={{ position: 'absolute', right: R + 4, top: Tp + 2, backgroundColor: 'rgba(255,255,255,.9)', borderRadius: 8, borderWidth: 1.5, borderColor: '#DDE5E9', paddingHorizontal: 8, paddingVertical: 4, gap: 2 }}>{named.map(({ m, i }) => <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 14, height: 5, borderRadius: 3, backgroundColor: col(m, i) }} /><T w="x" s={11} c="#22323B">{m.label}</T></View>)}</View>}</View>;
}
