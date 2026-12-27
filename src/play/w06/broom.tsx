import React, { useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Circle, Line, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, P, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Touch } from '../../labs/core';
import { Ask, Lab, S, Stage, rnd } from './bits';

/* Sweep a street of people into a heap, walk the curve backwards, and lay two crowds against each other. */
const DK = '#123A3A', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Broom = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const phi = (z: number) => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .39894 * Math.exp(-z * z / 2), q = d * t * (.31938 + t * (-.356564 + t * (1.78148 + t * (-1.82126 + t * 1.33027)))); return z > 0 ? 1 - q : q; }, M = 175, SD = 9.5, cdf = (x: number) => phi((x - M) / SD), LO = 150, HI = 200;
/** Drag the broom from left to right. The pile is the CDF. */
function Sweep({ g, W, H, on, p }: S) {
  const [x, setX] = useState(LO), [st, setSt] = useState(0), sm = H < 600, after = useAfter(), top = useRef(LO), base = H * (sm ? .52 : .55), h = H * (sm ? .17 : .22), X = (v: number) => 20 + (v - LO) / (HI - LO) * (W - 40), pct = Math.round(cdf(x) * 100), idle = useIdle(x > LO + 2, 2500), by = H * (sm ? .82 : .84), bh = H * (sm ? .18 : .2);
  const crowd = useMemo(() => { const r = rnd(4), o: [number, number][] = []; for (let i = 0; i < 90; i++) { let v = 0; for (let j = 0; j < 12; j++) v += r(); o.push([Math.max(LO + 1, Math.min(HI - 1, M + (v - 6) * SD)), r()]); } return o; }, []);
  const go = (px: number) => { if (st) return; const v = Math.max(top.current, Math.min(HI, LO + (px - 20) / (W - 40) * (HI - LO))); if (v - top.current > 16) return; if (Math.floor(cdf(v) * 10) > Math.floor(cdf(top.current) * 10)) sfx('tick'); top.current = v; setX(v); p((v - LO) / (HI - LO) * .5); if (v >= HI - 1) { setSt(1); setX(HI); sfx('win'); buzz('ok'); g.ok('cumulative-distribution', 'sweep', 'All 100% collected!'); } };
  const line = Array.from({ length: 61 }, (_, i) => LO + (x - LO) * i / 60).map((v, i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${(by - cdf(v) * bh).toFixed(1)}`).join('');
  return <><Back W={W} H={H}><Rect x={0} y={base} width={W} height={6} fill="#7FB5A6" />{crowd.map(([v, r], i) => { const gone = v < x, hy = Math.exp(-(((v - M) / SD) ** 2) / 2); return <Circle key={i} cx={X(v)} cy={base - 8 - r * hy * h} r={sm ? 5 : 6.5} fill={['#E07A1F', BL, '#A34BC9', GN][i % 4]} opacity={gone ? .13 : 1} />; })}{x > LO + .5 && <Path d={line} stroke={RD} strokeWidth={5} fill="none" strokeLinecap="round" />}<Line x1={20} x2={W - 20} y1={by} y2={by} stroke={DK} strokeWidth={3} /><Line x1={20} x2={W - 20} y1={by - bh} y2={by - bh} stroke={DK} strokeWidth={2} strokeDasharray="4 7" opacity={.5} /></Back>
    <Say c={DK} hi={RD} s={st > 1 ? 'The red curve answers every “how many are at most …?”. It’s the **CDF**, the cumulative distribution.' : st ? '**70%** are at most 180 cm tall. How many percent are **taller**?' : 'Small people left, tall ones right. **Sweep** from left to right, and see how many you’ve collected!'} />
    {!st && <><At x={X(x)} y={base - h * .4} w={60} h={90} z={3}><View style={{ transform: [{ rotate: '18deg' }] }}><Emo e="🧹" s={56} /></View></At><Touch onAt={px => go(px)} /></>}
    <At x={Math.max(70, Math.min(W - 74, X(x)))} y={base + 26} w={120} h={36}><Lab s={`${Math.round(x)} cm: ${pct}%`} size={16} bg={RD} c="#fff" /></At>{idle && !st && <Hand x={X(LO) + 6} y={base - 20} dx={W * .6} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="cumulative-distribution" k="taller" o={['30%', '70%', '180%']} y="30%" ok="100 − 70 = 30" no="Everybody together is 100%." on={() => { p(.75); after(700, () => setSt(2)); }} />}{st > 1 && <Go s="Now backwards!" on={on} />}</>;
}
const Q: [number, string][] = [[.9, '90%'], [.5, 'half'], [.1, '10%']];
/** The quantile: start on the left, walk to the curve, drop down. */
function Drop({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [k, setK] = useState(0), [hit, setHit] = useState(false), after = useAfter(), sm = H < 600, by = H * (sm ? .72 : .74), h = H * (sm ? .33 : .38), X = (v: number) => 46 + (v - LO) / (HI - LO) * (W - 64), done = i >= 3, [q, s] = Q[Math.min(i, 2)], want = [187, 175, 163][Math.min(i, 2)], idle = useIdle(i + '|' + k, 4500), o = [163, 175, 187];
  const tap = (v: number) => { if (done || hit) return; if (v !== want) { setK(k + 1); g.no('quantile-function', 'q' + i, 'Start at the arrow, walk to the curve, then drop!'); return; } setHit(true); sfx((['correct1', 'correct3', 'correct5'] as const)[i]); g.ok('quantile-function', 'q' + i, `${s} are at most ${v} cm.`); p((i + 1) / 3); after(1300, () => { setHit(false); setI(i + 1); }); };
  const y = by - q * h, bw = Math.min(76, X(187) - X(175) - 5);
  return <><Back W={W} H={H}><Line x1={46} x2={W - 18} y1={by} y2={by} stroke={DK} strokeWidth={4} /><Line x1={46} x2={46} y1={by - h} y2={by} stroke={DK} strokeWidth={4} /><Path d={Array.from({ length: 61 }, (_, j) => { const v = LO + j / 60 * (HI - LO); return `${j ? 'L' : 'M'}${X(v).toFixed(1)} ${(by - cdf(v) * h).toFixed(1)}`; }).join('')} stroke={RD} strokeWidth={6} fill="none" />{!done && <Line x1={46} x2={hit || k > 1 ? X(want) : 46 + (X(want) - 46) * .28} y1={y} y2={y} stroke={BL} strokeWidth={5} strokeDasharray="10 6" />}{!done && (hit || k > 1) && <Path d={`M${X(want)} ${y}V${by - 12}m-9 -9l9 11l9 -11`} stroke={BL} strokeWidth={5} fill="none" />}</Back>
    <Say c={DK} hi={RD} s={done ? 'Read backwards it’s the **quantile function**. “95% of pages load in under 2 seconds”: 2 is the 0.95 quantile!' : `The curve, backwards: below which height are **${s}** of all people? Tap it!`} />
    {!done && <At x={26} y={y} w={60} h={34}><T w="h" s={16} c={BL}>{Math.round(q * 100)}%</T></At>}{o.map(v => <Pressable key={v} testID={'cm-' + v} accessibilityRole="button" accessibilityLabel={`${v} cm`} onPress={() => tap(v)} style={{ position: 'absolute', left: X(v) - bw / 2, top: by + 10, width: bw, height: sm ? 46 : 54, borderRadius: 16, backgroundColor: hit && v === want ? GN : '#fff', borderBottomWidth: 5, borderColor: '#0002', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={20} c={hit && v === want ? '#fff' : DK}>{v}</T></Pressable>)}
    {idle && !done && k > 0 && <Hand x={X(want)} y={by + 34} />}{done && <Go s="Compare two crowds" on={on} />}</>;
}
const inv = (u: number) => { let a = -4, b = 4; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (phi(m) < u) a = m; else b = m; } return (a + b) / 2; }, U = Array.from({ length: 17 }, (_, i) => (i + .5) / 17).map(inv);
const CROWD: [string, string, (z: number) => number, string][] = [['📏', 'Heights', z => z * .95 + .04 * Math.sin(z * 9), 'bell'], ['💸', 'Incomes', z => Math.exp(z * .8) * .75 - 1.1, 'right'], ['📉', 'Stock days', z => Math.sign(z) * (Math.abs(z) * .55 + .36 * Math.abs(z) ** 2.4), 'tails']];
/** Q–Q plots: a straight line means the same shape. */
function Twins2({ g, W, H, p }: S) {
  const [st, setSt] = useState(0), [k, setK] = useState(0), after = useAfter(), sm = H < 600, z = Math.min((W - 48) / 3, H * .24), y = H * (sm ? .5 : .47), idle = useIdle(st + '|' + k, 5000), bad = st ? 2 : 0;
  const tap = (i: number) => { if (st > 1) return; if (i !== bad) { setK(k + 1); g.no('q-q-plot', 'qq' + st, st ? 'Look for ends that bend away on both sides!' : 'Those dots leave the line.'); return; } sfx(st ? 'win' : 'match'); g.ok('q-q-plot', 'qq' + st, st ? 'Wild days on both ends!' : 'Dots on the line: same shape!'); p((st + 1) / 2); after(900, () => setSt(st + 1)); };
  return <><Say c={DK} hi={RD} s={st > 1 ? 'A **Q–Q plot** holds two shapes against each other. Straight line: same shape. Bent ends: other tails.' : st ? 'Good! Now which one has **wild values on both ends**?' : 'Each crowd is compared with a perfect bell, quantile by quantile. Which one **is** a bell?'} />
    {CROWD.map(([e, s, f], i) => <Pressable key={s} testID={'crowd-' + i} accessibilityRole="button" accessibilityLabel={s} onPress={() => tap(i)} style={{ position: 'absolute', left: 14 + i * (z + 10) + (W - 48 - 3 * z) / 2, top: y - z / 2, width: z, height: z + 74, borderRadius: 18, backgroundColor: '#fff', borderBottomWidth: 6, borderColor: '#BCD6CF', alignItems: 'center' }}><View style={{ width: z, height: z }}><Back W={z} H={z}><Line x1={8} y1={z - 8} x2={z - 8} y2={8} stroke="#B9CBC6" strokeWidth={4} />{U.map((u, j) => <Circle key={j} cx={z / 2 + u * z * .22} cy={Math.max(6, Math.min(z - 6, z / 2 - f(u) * z * .22))} r={sm ? 3.4 : 4.2} fill={[BL, '#E07A1F', RD][i]} />)}</Back></View><Emo e={e} s={26} /><T w="h" s={W < 350 ? 13 : 15} c={DK}>{s}</T></Pressable>)}
    {idle && st < 2 && k > 0 && <Hand x={14 + bad * (z + 10) + z / 2} y={y} />}<Burst x={W / 2} y={y} k={st > 1 ? 1 : 0} c={[YL, RD, BL, GN]} r={150} n={22} />{st > 1 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Sweep, Drop, Twins2];
