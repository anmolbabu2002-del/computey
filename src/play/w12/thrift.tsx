import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Rect } from 'react-native-svg';
import { At, Back, Burst, Drag, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Touch } from '../../labs/core';
import { Ask, Lab, S, Stage } from '../w06/bits';
import { useRun } from '../w05/curve';
import { COLS } from './bits';

/* A page of looks to save on, brackets moved to make a giant sum small, and words that get quieter with every step. */
const DK = '#173B3A', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Thrift = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const N = 16, keep = (r: number, c: number) => Math.abs(r - c) < 3 || !r || !c, KEEP = Array.from({ length: N * N }, (_, i) => keep(Math.floor(i / N), i % N)).filter(Boolean).length;
/** Rub out all looks except neighbours and the title. */
function Rub({ g, W, H, on, p }: S) {
  const [out, setOut] = useState<Set<number>>(new Set()), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, z = Math.min(W * .78, H * .44), c = z / N, x0 = W / 2 - z / 2, y0 = H * (sm ? .335 : .3), left = N * N - out.size, idle = useIdle(`${Math.floor(out.size / 20)}|${st}`, 2400);
  const at = (x: number, y: number) => { if (st) return; const n = new Set(out); for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) if (!keep(r, q) && Math.hypot(x0 + (q + .5) * c - x, y0 + (r + .5) * c - y) < c * 1.9) n.add(r * N + q); if (n.size === out.size) return; sfx('tick'); setOut(n); p(Math.min(.45, n.size / 160 * .45)); if (N * N - n.size <= KEEP + 6) { setOut(new Set(Array.from({ length: N * N }, (_, i) => i).filter(i => !keep(Math.floor(i / N), i % N)))); sfx('win'); buzz('medium'); g.pop('Tidy!'); after(1200, () => setSt(1)); } };
  return <><Back W={W} H={H}>{Array.from({ length: N * N }, (_, i) => { const r = Math.floor(i / N), q = i % N; return <Rect key={i} x={x0 + q * c + .5} y={y0 + r * c + .5} width={c - 1} height={c - 1} rx={2.5} fill={out.has(i) ? '#ffffffaa' : keep(r, q) ? (!r || !q ? YL : GN) : '#F0A48F'} />; })}</Back>{!st && <Touch onAt={at} />}<At x={W / 2} y={y0 + z + 20} w={W} h={30}><Lab s={`${left} looks instead of ${N * N}`} size={16} /></At>
    <Say c={DK} hi={RD} s={st > 1 ? '**Long-document attention**: most words see only their neighbours, a few see everything.' : st ? '**1,000** words, each looks at only 100 others. How many looks in total?' : 'You read around your line, plus the **title**. Rub out all other looks: everything in **orange**!'} />{idle && !st && <Hand x={x0 + z * .75} y={y0 + z * .25} dx={-z * .1} dy={z * .3} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="long-document-attention" k="100" o={['10,000', '100,000', '1,000,000']} size={W < 350 ? 13 : 15} y="100,000" ok="Full attention would need a million." no="1,000 × 100." on={() => { p(1); sfx('gem'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="Move the brackets" on={on} />}</>;
}
/** (Q·K)·V needs an n×n table; Q·(K·V) never builds it. Costs are exact multiplication counts for n words and d = 4. */
function Brackets({ g, W, H, on, p }: S) {
  const [m, setM] = useState(0), [tried, setTried] = useState<number[]>([0]), [st, setSt] = useState(0), [n, setN] = useState(8), after = useAfter(), run = useRun(), sm = H < 600, d = 4, cost = (k: number, q: number) => (k ? 2 * q * d * d : 2 * q * q * d), u = Math.min(W * .052, H * .034) * 8 / n, y = H * (sm ? .43 : .39), idle = useIdle(`${m}|${tried.length}|${st}`, 2400);
  const pick = (k: number) => { if (st) return; setM(k); sfx('whoosh'); buzz('light'); const t = tried.includes(k) ? tried : [...tried, k]; setTried(t); p(t.length * .2); if (t.length === 2) { g.pop('No giant table!'); after(1500, () => setSt(1)); } };
  const box = (x: number, w: number, h: number, c: string, s: string) => <View key={s} style={{ position: 'absolute', left: x - w * u / 2, top: y - h * u / 2, width: w * u, height: h * u, backgroundColor: c, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }}><T w="h" s={16} c={DK}>{s}</T></View>, big = m === 1 ? 4 : n;
  return <>{box(W * .17, 4, n, COLS[1], 'Q')}{box(W * .47, n, 4, COLS[3], 'K')}{box(W * .8, 4, n, COLS[2], 'V')}<At x={W * (m === 1 ? .635 : .31)} y={y + 4.6 * u * n / 8 + 12} w={W * .7} h={30}><Pop key={m}><Lab s={m === 1 ? 'first (K · V)' : 'first (Q · K)'} size={15} bg={YL} /></Pop></At>
    <Back W={W} H={H}>{Array.from({ length: big * big }, (_, i) => { const q = Math.min(W * .3, H * (sm ? .12 : .16)) / n; return <Rect key={i} x={W * .27 - big * q / 2 + (i % big) * q} y={H * (sm ? .705 : .63) - big * q / 2 + Math.floor(i / big) * q} width={q - .8} height={q - .8} rx={1.5} fill={m === 1 ? GN : RD} />; })}</Back><At x={W * .7} y={H * (sm ? .705 : .63)} w={W * .5} h={80}><T w="b" s={13} c={DK}>table in between</T><T w="mb" s={20} c={m === 1 ? GN : RD}>{big} × {big}</T><T w="b" s={13} c={DK}>{cost(m, n)} multiplications</T></At>
    {!st && [0, 1].map(k => <Pressable key={k} testID={'br-' + k} accessibilityRole="button" accessibilityLabel={k ? 'Q times, K times V first' : 'Q times K first, times V'} onPress={() => pick(k)} style={{ position: 'absolute', left: k ? W / 2 + 5 : 14, width: W / 2 - 19, bottom: 18, height: 58, borderRadius: 19, backgroundColor: m === k ? DK : BL, borderBottomWidth: 6, borderColor: '#0003', alignItems: 'center', justifyContent: 'center' }}><T w="mb" s={W < 350 ? 15 : 17} c="#fff">{k ? 'Q · (K · V)' : '(Q · K) · V'}</T></Pressable>)}
    <Say c={DK} hi={RD} s={st > 1 ? '**Linear attention** changes the order of multiplying: the cost only grows with the length.' : st ? 'The text gets **twice** as long. How does the cost of Q · (K · V) change?' : 'This order builds a **giant table** in between. Same three blocks: move the brackets!'} />{idle && !st && <Hand x={W * .75} y={H - 46} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="linear-attention" k="dbl" o={['It doubles', 'It’s 4 times bigger']} size={W < 350 ? 14 : 16} y="It doubles" ok="256, then 512. Normal: 4 times." no="The table stays 4 × 4!" on={() => { setM(1); run(500, () => 0, () => setN(16)); p(1); sfx('win'); after(1100, () => setSt(2)); }} />}{st > 1 && <Go s="Louder and quieter" on={on} />}</>;
}
const WS = ['bone', 'a', 'found', 'the', 'dog'];
/** ALiBi: minus 0.5 per step of distance. Walk away and listen. */
function Quiet({ g, W, H, p }: S) {
  const [far, setFar] = useState(0), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, X = (i: number) => W * (.88 - i * .185), y = H * (sm ? .56 : .51), idle = useIdle(`${far}|${st}`, 2600), v = 5 - .5 * far;
  const drop = (x: number) => { const k = Math.max(0, Math.min(4, Math.round((W * .88 - x) / (W * .185)))); setFar(k); sfx(k === 4 ? 'win' : 'match'); buzz('light'); p(k * .1); if (k === 4) after(1000, () => setSt(1)); return true; };
  return <>{WS.map((w, i) => <View key={w} style={{ position: 'absolute', left: X(i) - W * .088, width: W * .176, top: y - 21, height: 42, borderRadius: 13, backgroundColor: i === far ? YL : '#fff', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={W < 350 ? 14 : 17} c={DK}>{w}</T></View>)}{WS.map((_, i) => i <= far && <At key={i} x={X(i)} y={y + 38} w={60} h={26}><Pop><T w="mb" s={15} c={i ? RD : GN}>{i ? '−' + (i * .5) : '0'}</T></Pop></At>)}
    {!st && <Drag id="ear" label="the listener" x={X(far)} y={y - (sm ? 58 : 74)} w={64} h={64} onDrop={drop}><Emo e="📢" s={sm ? 38 : 48} /></Drag>}<At x={W / 2} y={y + (sm ? 78 : 96)} w={W} h={44}><Lab s={st > 1 ? 'score: 5 − 0.5 × 4 = 3' : `score: ${v} · ${far} steps away`} size={17} bg={st > 1 ? '#8FE3B4' : '#fff'} /></At>
    <Say c={DK} hi={RD} s={st > 1 ? '**ALiBi**: a small penalty for every step of distance. Works for texts longer than those in training!' : st ? 'The score was 5, the penalty is 0.5 per step, the word is **4 steps** away. What’s left?' : 'No seat numbers at all: far words simply **count less**. Carry the megaphone to the word on the far left!'} />{idle && !st && <Hand x={X(far)} y={y - 60} dx={X(4) - X(far)} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="alibi" k="3" o={['1', '3', '4.5']} y="3" ok="5 − 2." no="0.5 × 4 is taken away." on={() => { p(1); sfx('win'); after(600, () => setSt(2)); }} />}<Burst x={W / 2} y={H / 2} k={st > 1 ? 1 : 0} c={[YL, RD, BL, GN]} r={150} n={22} />{st > 1 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Rub, Brackets, Quiet];
