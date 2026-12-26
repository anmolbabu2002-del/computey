/**
 * The patient helper that sits under every slider activity. It works out which settings win, says which way to move when
 * someone has been trying for a while, and can show the answer by moving the controls itself. Nobody can get stuck.
 */
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import type { LabId } from '../content/dsl';
import { buzz, sfx } from '../audio';
import { dbscan, mean, mseOf, polyfit, softmax, splitGini, stump } from '../engine/ml';
import { useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Btn, Pop, Row, T } from '../ui/kit';
import { metrics } from './metrics';

/** Activities that show live whether the goal is met. They can't be "answered wrong": you play until it works. */
export const GOALS = new Set<LabId>(['split', 'fitline', 'descent', 'boundary', 'threshold', 'knn', 'treesplit', 'kmeans', 'overfit', 'shrink', 'dbscan', 'boost', 'smooth', 'neuron', 'playnet', 'iou', 'digit', 'softmax', 'gates', 'quant', 'ngram', 'dial', 'tangent', 'area', 'transform', 'eigen', 'pca', 'normal', 'sampler', 'noise', 'latent', 'gridworld', 'fair', 'gp', 'qlearn']);

type Win = (p: any, v: number[]) => boolean;
const slope = (f: (x: number) => number, x: number) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
/** Work that is the same for every slider position is done once per activity. */
const memo = new WeakMap<object, any>(), once = <T,>(p: any, make: () => T): T => { if (!memo.has(p)) memo.set(p, make()); return memo.get(p); };
const TRUTH: Record<string, number[]> = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0], NOR: [1, 0, 0, 0] };
/** For each slider activity: does this setting win? Sliders come in the order they appear on screen. */
export const WIN: Partial<Record<LabId, Win>> = {
  numline: (p, [v]) => Math.abs(v - p.target) <= (p.tol ?? p.step ?? (p.max - p.min) / 40) + 1e-9,
  dial: (p, [v]) => p.f(v) >= p.goal[0] - 1e-9 && p.f(v) <= p.goal[1] + 1e-9,
  tangent: (p, [v]) => Math.abs(slope(p.f, v) - p.goal) <= (p.tol ?? .12),
  area: (p, [n]) => { const S = (m: number) => { const q = (p.b - p.a) / m; let s = 0; for (let i = 0; i < m; i++) s += p.f(p.a + i * q) * q; return s; }, t = S(4000); return Math.abs(S(n) - t) / t * 100 <= p.err; },
  eigen: (p, [g]) => { const [[a, b], [c, d]] = p.M, r = g * Math.PI / 180, v = [Math.cos(r), Math.sin(r)], w = [a * v[0] + b * v[1], c * v[0] + d * v[1]]; return Math.abs(v[0] * w[1] - v[1] * w[0]) / (Math.hypot(w[0], w[1]) || 1) < .045; },
  pca: (p, [g]) => { const d = Math.abs(((g - p.angle) % 180 + 180) % 180); return Math.min(d, 180 - d) <= 3; },
  corr: (p, [r]) => Math.abs(r - p.r) <= (p.tol ?? .15) + 1e-9,
  mle: (p, [q]) => Math.abs(q - p.h / (p.h + p.t)) < .026,
  bayesgrid: (p, [v]) => { const tp = Math.round(p.base * p.sens), fp = Math.round((100 - p.base) * p.fpr); return Math.abs(v - tp / (tp + fp) * 100) <= (p.tol ?? 6); },
  overfit: (p, [d]) => { const e = once(p, () => Array.from({ length: p.max }, (_, i) => mseOf(polyfit(p.train, i + 1, p.x[0], p.x[1]), p.test))); return e[d - 1] <= Math.min(...e) * 1.12 + 1e-9; },
  boost: (p, [n]) => { const e = once(p, () => { const xs = p.train.map((q: number[]) => q[0]), base = mean(p.train.map((q: number[]) => q[1])), ts: ((x: number) => number)[] = [], F = (m: number) => (x: number) => base + ts.slice(0, m).reduce((s, g) => s + p.lr * g(x), 0); for (let i = 0; i < 60; i++) { const g = F(i); ts.push(stump(xs, p.train.map((q: number[]) => q[1] - g(q[0])))); } return Array.from({ length: 61 }, (_, i) => mseOf(F(i), p.test)); }); return n > 0 && e[n] <= Math.min(...e) * 1.1; },
  neuron: (p, w) => !!TRUTH[p.gate] && [[0, 0], [0, 1], [1, 0], [1, 1]].every(([a, b], i) => (a * w[0] + b * w[1] + w[2] > 0 ? 1 : 0) === TRUTH[p.gate][i]),
  descent: (p, [i]) => { let x = p.x0; for (let k = 0; k <= p.max; k++) { if (Math.abs(x - p.goal) <= (p.tol ?? .12)) return true; if (x < p.x[0] || x > p.x[1]) return false; x -= p.lrs[i] * slope(p.f, x); } return false; },
  normal: (p, [m, s]) => Math.abs(m - p.mu) < .26 && Math.abs(s - p.sd) < .13,
  split: (p, [a, b]) => { const v = Math.min(b, 100 - a); return p.ok(a, v, 100 - a - v); },
  fitline: (p, v) => { const m = p.only === 'b' ? p.m0 : v[0], b = p.only === 'm' ? p.b0 : v[p.only === 'b' ? 0 : 1], f = (x: number) => m * x + b; return (p.abs ? mean(p.pts.map((q: number[]) => Math.abs(q[1] - f(q[0])))) : mseOf(f, p.pts)) <= p.target; },
  boundary: (p, [a, o]) => { const r = a * Math.PI / 180, n = [Math.cos(r), Math.sin(r)], s = p.pts.map((q: number[]) => q[0] * n[0] + q[1] * n[1] - o), fl = mean(s.map((v: number, i: number) => ((v > 0 ? 1 : 0) === p.pts[i][2] ? 1 : 0))) < .5 ? -1 : 1, e = s.filter((v: number, i: number) => (v * fl > 0 ? 1 : 0) !== p.pts[i][2]).length; return e <= (p.err ?? 0) && (!p.margin || (e ? 0 : Math.min(...s.map(Math.abs))) >= p.margin); },
  threshold: (p, [t]) => p.want(metrics(p.sc, t)),
  knn: (p, [k]) => { const near = p.pts.map((q: number[]) => [Math.hypot(q[0] - p.q[0], q[1] - p.q[1]), q[2]]).sort((a: number[], b: number[]) => a[0] - b[0]).slice(0, k), v = near.filter((n: number[]) => n[1] === 1).length; return (v > k - v ? 1 : 0) === p.goal; },
  treesplit: (p, [c]) => { const ax = p.ax ?? 0; let best = 9; for (let i = 0; i <= 80; i++) best = Math.min(best, splitGini(p.pts, ax, -1 + i * .025)); return splitGini(p.pts, ax, c) <= best + .012; },
  shrink: (p, [k]) => p.goal(p.w.map((x: number) => (p.kind === 'l1' ? Math.sign(x) * Math.max(0, Math.abs(x) - k) : x / (1 + k)))),
  dbscan: (p, [e]) => { const l = dbscan(p.pts, e, p.min); return Math.max(-1, ...l) + 1 === p.goal && l.filter(x => x === -1).length <= (p.noise ?? 99); },
  smooth: (p, [k]) => k >= p.ok[0] && k <= p.ok[1],
  softmax: (p, [t]) => p.goal(softmax(p.z, t), t),
  gates: (p, [f, i]) => p.ok(f, i, f * p.c0 + i * p.cand),
  quant: (p, [b]) => b >= p.ok[0] && b <= p.ok[1],
  noise: (p, [t]) => p.goal(t),
  latent: (p, v) => v.every((x, i) => Math.abs(x - p.goal[i]) < 1e-6),
  transform: (p, v) => { const t = p.target.flat(); return (p.free ?? [0, 1, 2, 3]).every((i: number, k: number) => Math.abs(v[k] - t[i]) < 1e-6); },
  fair: (p, [a, b]) => { const A = metrics(p.a, a), B = metrics(p.b, b); return Math.abs(A.r - B.r) <= p.tol && A.r >= p.min && B.r >= p.min && (A.p + B.p) / 2 >= (p.prec ?? 0); },
};
export type Axis = { min: number; max: number; step: number };
const span = (a: Axis) => Array.from({ length: Math.round((a.max - a.min) / a.step) + 1 }, (_, i) => +(a.min + i * a.step).toFixed(6));
/** The winning setting that has the most winning neighbours: the easiest one to land on. */
export function solveSliders(win: (v: number[]) => boolean, ax: Axis[], from: number[]): number[] | null {
  let all: number[][] = [[]]; for (const a of ax) { const s = span(a); all = all.flatMap(v => s.map(x => [...v, x])); if (all.length > 40000) return null; }
  const good = all.filter(win); if (!good.length) return null;
  const d = (u: number[], v: number[]) => Math.hypot(...u.map((x, i) => (x - v[i]) / (ax[i].max - ax[i].min))), sub = good.length > 160 ? good.filter((_, i) => i % Math.ceil(good.length / 160) === 0) : good;
  return sub.map(v => ({ v, s: good.reduce((n, u) => n + (d(u, v) < .07 ? 1 : 0), 0) - d(v, from) * .5 })).sort((a, b) => b.s - a.s)[0].v;
}

type Ctl = Axis & { v: number; label: string; set: (v: number) => void };
export const SliderCtx = createContext<{ put: (k: object, c: Ctl | null) => void } | null>(null);
/** Every slider introduces itself, so the coach can read and move it. */
export function useSliderCoach(c: Ctl) { const ctx = useContext(SliderCtx), k = useRef({}).current; useEffect(() => { ctx?.put(k, c); }); useEffect(() => () => ctx?.put(k, null), []); }

export function Coach({ id, p, ok, locked, hint, moves, children, onSkip, onShown }: { id: LabId; p: any; ok: boolean; locked: boolean; hint?: string; moves: number; children: React.ReactNode; onSkip?: () => void; onShown?: () => void }) {
  const th = useTheme(), ctl = useRef(new Map<object, Ctl>()), [n, setN] = useState(0), [help, setHelp] = useState(false), [slow, setSlow] = useState(false), [auto, setAuto] = useState(false), goal = GOALS.has(id), win = WIN[id], timers = useRef<any[]>([]);
  const ctx = useMemo(() => ({ put: (k: object, c: Ctl | null) => { const o = ctl.current.get(k); if (!c) ctl.current.delete(k); else { ctl.current.set(k, c); if (o && o.v !== c.v) setN(x => x + 1); } } }), []);
  useEffect(() => { const t = setTimeout(() => setSlow(true), 15000); return () => { clearTimeout(t); timers.current.forEach(clearTimeout); }; }, []);
  const tries = Math.max(n, moves), stuck = !locked && !ok && (goal || !!hint) && (help || slow || tries >= 14), cs = [...ctl.current.values()];
  const best = useMemo(() => (stuck && win && cs.length ? solveSliders(v => { try { return win(p, v); } catch { return false; } }, cs, cs.map(c => c.v)) : null), [stuck, cs.length]);
  let done = false, tip = hint ?? 'Change one thing at a time and watch what happens.';
  if (best) { const far = cs.map((c, i) => ({ c, i, d: (best[i] - c.v) / (c.max - c.min) })).filter(x => Math.abs(best[x.i] - x.c.v) > x.c.step / 2).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0]; if (!far && id === 'descent') { tip = 'That learning rate works! Press “Restart”, then “Take a step” until you’re there.'; done = true; } if (far) tip = `${Math.abs(far.d) < .08 ? 'So close! A tiny bit' : Math.abs(far.d) > .35 ? 'Go much further' : 'Move'} ${far.d > 0 ? 'right →' : '← left'}${cs.length > 1 ? ` on “${far.c.label.split(':')[0]}”` : ''}`; }
  const show = () => { if (!best) { onSkip?.(); return; } setAuto(true); onShown?.(); sfx('whoosh'); const a = [...ctl.current.values()].map(c => c.v); for (let k = 1; k <= 12; k++) timers.current.push(setTimeout(() => { const now = [...ctl.current.values()]; const i = Math.min(now.length - 1, Math.floor((k - 1) / 12 * now.length)), c = now[i], m = (k - 1) / 12 * now.length - i + 1 / 12 * now.length, x = a[i] + (best[i] - a[i]) * Math.min(1, m); c.set(k === 12 || m >= .99 ? best[i] : +(c.min + Math.round((x - c.min) / c.step) * c.step).toFixed(6)); buzz('pick'); if (k === 12 && id === 'descent') setAuto(false); if (k === 12) now.forEach((q, j) => { if (j === now.length - 1) q.set(best[j]); }); }, k * 110)); };
  return <SliderCtx.Provider value={ctx}>{children}
    {stuck ? <Pop from="up"><View style={{ marginTop: 12, borderRadius: 16, backgroundColor: th.goldSoft, padding: 12, gap: 9 }}><Row g={9}><Icon n="bulb" s={23} c={th.gold} /><T w="x" s={15.5} c={th.dark ? th.goldInk : '#6B4700'} style={{ flex: 1 }}>{auto ? 'Watch the controls move…' : tip}</T></Row>{goal && !auto && !done && (tries >= 14 || slow || help) && <Btn small ghost testID="show-me" label={best ? 'Show me how' : 'Skip this one, no penalty'} onPress={show} />}</View></Pop>
      : goal && !ok && !locked && tries >= 2 ? <View style={{ marginTop: 8, alignItems: 'center' }}><Btn small ghost testID="hint" label="Give me a hint" icon="bulb" onPress={() => setHelp(true)} /></View> : null}
  </SliderCtx.Provider>;
}
