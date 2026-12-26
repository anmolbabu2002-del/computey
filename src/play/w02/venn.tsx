import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Chip, Drag, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';

/* A paint studio. First animals pick their puddle, then you pour paint into exactly the part of the puddles the symbols ask for. */
export function Venn({ g, W, H }: P) {
  const [act, setAct] = useState(0);
  return act === 0 ? <Sort g={g} W={W} H={H} next={() => { g.prog(.45); setAct(1); }} /> : act === 1 ? <Paint g={g} W={W} H={H} next={() => { g.prog(.85); setAct(2); }} /> : <Iou g={g} W={W} H={H} />;
}
const Studio = ({ W, H, children }: { W: number; H: number; children?: React.ReactNode }) => <Back W={W} H={H}>{[['#FFC21A', .08, .12, 40], ['#E8432E', .94, .2, 30], ['#12A862', .04, .88, 46], ['#8656F0', .95, .92, 38], ['#1B93E6', .86, .7, 14], ['#E8432E', .1, .72, 11]].map(([c, x, y, r], i) => <Circle key={i} cx={W * +x} cy={H * +y} r={+r} fill={String(c)} opacity={.22} />)}{children}</Back>;
const geo = (W: number, H: number) => { const r = Math.min(W * .29, H * .2), cx = W / 2, cy = H * .42, d = r * .58; return { r, cy, a: cx - d, b: cx + d, cx }; };
const zone = (x: number, y: number, q: ReturnType<typeof geo>) => { const A = Math.hypot(x - q.a, y - q.cy) < q.r, B = Math.hypot(x - q.b, y - q.cy) < q.r; return A && B ? 'both' : A ? 'a' : B ? 'b' : 'out'; };
const ANI: { e: string; z: string; n: string; why: string; no: string }[] = [
  { e: '🦅', z: 'a', n: 'Eagle', why: 'An eagle flies, but can’t dive.', no: 'Eagles fly. Do they swim?' },
  { e: '🐟', z: 'b', n: 'Fish', why: 'Swims, never flies.', no: 'A fish only swims!' },
  { e: '🦆', z: 'both', n: 'Duck', why: 'A duck does both: the overlap!', no: 'Ducks fly AND swim. Find where both puddles meet!' },
  { e: '🐈', z: 'out', n: 'Cat', why: 'Neither! It stays outside.', no: 'Cats don’t fly and hate water. Leave it outside!' },
];
function Sort({ g, W, H, next }: P & { next: () => void }) {
  const q = geo(W, H), [i, setI] = useState(0), [in1, setIn] = useState<number[]>([]), [dup, setDup] = useState(false), [b, setB] = useState<[number, number, number]>([0, 0, 0]), a = ANI[i], idle = useIdle(i + '|' + dup), S = 54, spot: Record<string, [number, number]> = { a: [q.a - q.r * .45, q.cy], b: [q.b + q.r * .45, q.cy], both: [q.cx, q.cy], out: [W * .5, q.cy + q.r + 46] };
  const drop = (x: number, y: number) => {
    if (a) { if (y > H * .72 && a.z !== 'out') return false; const z = zone(x, y, q); if (z === a.z && y < H * .75) { setIn([...in1, i]); setB([x, y, b[2] + 1]); g.ok(a.z === 'both' ? 'union-and-intersection' : 'set', 'ani' + i, a.why); g.prog((i + 1) * .09); setI(i + 1); return true; } if (y < H * .75) g.no(a.z === 'both' ? 'union-and-intersection' : 'set', 'ani' + i, a.no); return false; }
    if (!dup && zone(x, y, q) === 'both') { setDup(true); sfx('whoosh'); buzz('medium'); g.ok('set', 'dup', 'Boing! A duck is already in. No doubles!'); return false; } return false;
  };
  return <><Studio W={W} H={H}><Circle cx={q.a} cy={q.cy} r={q.r} fill="#FFC21A" opacity={.55} /><Circle cx={q.b} cy={q.cy} r={q.r} fill="#1B93E6" opacity={.5} /></Studio>
    <Say c="#2B2B3A" hi="#C2272D" s={dup ? 'A **set** holds each thing **once**. Order doesn’t matter, doubles don’t count.' : !a ? 'Another duck! Put it in too. What happens?' : i === 0 ? 'Yellow puddle: **can fly**. Blue puddle: **can swim**. Drag each animal home!' : a.z === 'both' ? 'Hmm, a **duck**. Fly or swim?' : a.z === 'out' ? 'And a **cat**?' : `Where does the **${a.n.toLowerCase()}** go?`} />
    <At x={q.a - q.r * .3} y={q.cy - q.r - 20} w={120} h={34}><T w="h" s={20} c="#A36B00">can fly</T></At><At x={q.b + q.r * .3} y={q.cy - q.r - 20} w={120} h={34}><T w="h" s={20} c="#145E99">can swim</T></At>
    {in1.map(k => <At key={k} x={spot[ANI[k].z][0]} y={spot[ANI[k].z][1]} w={64} h={60}><Pop><Emo e={ANI[k].e} s={42} /></Pop></At>)}
    {(a || !dup) && <Drag key={i} id="animal" label={a ? a.n : 'Duck'} x={W / 2} y={H * .85} w={96} h={96} onDrop={drop}><Emo e={a ? a.e : '🦆'} s={66} /></Drag>}<Burst x={b[0]} y={b[1]} k={b[2]} />
    {idle && !dup && (a ? i < 2 && <Hand x={W / 2} y={H * .85} dx={spot[a.z][0] - W / 2} dy={spot[a.z][1] - H * .85} /> : <Hand x={W / 2} y={H * .85} dy={q.cy - H * .85} />)}{dup && <Go s="Open the paint" c="#C2272D" on={next} />}</>;
}
const JOBS: { s: string; z: string[]; say: string; why: string; no: string }[] = [
  { s: 'A ∩ B', z: ['both'], say: '**A ∩ B**, the **intersection**: only what’s in **both**. Tap to pour paint!', why: '∩ keeps only the overlap!', no: '∩ is picky: it must be in A AND in B.' },
  { s: 'A ∪ B', z: ['a', 'b', 'both'], say: '**A ∪ B**, the **union**: anything in A **or** B. Pour!', why: '∪ is a big cup: everything goes in!', no: '∪ takes everything: left, middle and right.' },
  { s: 'ducks', z: ['both'], say: 'A search for “can fly **AND** can swim”. Which part?', why: 'AND is the intersection!', no: 'AND means both must be true.' },
  { s: 'fly or swim', z: ['a', 'b', 'both'], say: 'A search for “can fly **OR** can swim”. Which parts?', why: 'OR is the union!', no: 'OR takes any animal that does at least one.' },
];
function Paint({ g, W, H, next }: P & { next: () => void }) {
  const q = geo(W, H), [i, setI] = useState(0), [on, setOn] = useState<string[]>([]), [win, setWin] = useState(false), [miss, setMiss] = useState(0), [b, setB] = useState(0), after = useAfter(), j = JOBS[i], idle = useIdle(i + on.join()), COL = ['#E8432E', '#12A862', '#8656F0', '#FF8A1F'][i % 4];
  const tap = (x: number, y: number) => { if (win) return; const z = zone(x, y, q); if (z === 'out') { g.tip('Tap inside the puddles.'); return; } sfx(on.includes(z) ? 'tap' : 'match'); buzz('light'); setOn(on.includes(z) ? on.filter(k => k !== z) : [...on, z]); };
  const check = () => { if (win) return; if (on.length === j.z.length && j.z.every(z => on.includes(z))) { setWin(true); setB(k => k + 1); g.ok('union-and-intersection', 'paint' + i, j.why); g.prog(.45 + (i + 1) * .1); after(1700, () => { setWin(false); setOn([]); setMiss(0); if (i + 1 < JOBS.length) setI(i + 1); else next(); }); } else { setMiss(miss + 1); g.no('union-and-intersection', 'paint' + i, j.no); } };
  return <><Studio W={W} H={H}><Defs><ClipPath id="va"><Circle cx={q.a} cy={q.cy} r={q.r} /></ClipPath></Defs><Circle cx={q.a} cy={q.cy} r={q.r} fill={on.includes('a') ? COL : '#EDE7DA'} /><Circle cx={q.b} cy={q.cy} r={q.r} fill={on.includes('b') ? COL : '#EDE7DA'} /><G clipPath="url(#va)"><Circle cx={q.b} cy={q.cy} r={q.r} fill={on.includes('both') ? COL : '#EDE7DA'} /></G><Circle cx={q.a} cy={q.cy} r={q.r} fill="none" stroke="#2B2B3A" strokeWidth={6} /><Circle cx={q.b} cy={q.cy} r={q.r} fill="none" stroke="#2B2B3A" strokeWidth={6} /></Studio>
    <Say c="#2B2B3A" hi="#C2272D" s={j.say} /><At x={W / 2} y={q.cy - q.r - 34} w={W} h={54}><Pop key={i}><T w="h" s={36} c="#2B2B3A">{j.s}</T></Pop></At>
    {(['a', 'b'] as const).map(k => <At key={k} x={k === 'a' ? q.a - q.r * .5 : q.b + q.r * .5} y={q.cy} w={50} h={50}><T w="h" s={36} c={on.includes(k) ? '#fff' : '#2B2B3A'}>{k.toUpperCase()}</T></At>)}{i > 1 && <><At x={q.a - q.r * .5} y={q.cy + 36} w={60} h={40}><Emo e="🦅" s={26} /></At><At x={q.b + q.r * .5} y={q.cy + 36} w={60} h={40}><Emo e="🐟" s={26} /></At><At x={q.cx} y={q.cy + 36} w={60} h={40}><Emo e="🦆" s={26} /></At></>}
    <View testID="paint" style={{ position: 'absolute', left: 0, top: q.cy - q.r - 6, width: W, height: q.r * 2 + 12, zIndex: 10 }}><Touch onAt={(x, y, st) => st && tap(x, y + q.cy - q.r - 6)} /></View><Burst x={q.cx} y={q.cy} k={b} r={q.r} n={16} /><At x={W / 2} y={q.cy + q.r + 52} w={W} h={70}><Emo e="🪣" s={50} /></At>
    <Go id="done" s="Done!" c="#C2272D" dis={!on.length || win} on={check} />{idle && !on.length && <Hand x={q.cx} y={q.cy} />}</>;
}
/** Overlap over union: how a self-driving car's box is graded. */
function Iou({ g, W, H }: P) {
  const [ok, setOk] = useState(false), [off, setOff] = useState<string[]>([]), u = Math.min(W * .145, H * .09), x0 = W / 2 - u * 3, y0 = H * .29;
  const pick = (v: string) => { if (v === '1/3') { setOk(true); g.ok('union-and-intersection', 'iou', 'Overlap 4, union 12: 4/12 = 1/3!'); g.prog(1); } else { setOff([...off, v]); g.no('union-and-intersection', 'iou', 'Count squares: 4 shared, 12 covered in total.'); } };
  return <><Studio W={W} H={H}>{Array.from({ length: 12 }, (_, k) => { const c = k % 6, r = Math.floor(k / 6); return <Rect key={k} x={x0 + c * u + 2} y={y0 + r * u + 2} width={u - 4} height={u - 4} rx={8} fill={c < 2 ? '#FFC21A' : c < 4 ? '#12A862' : '#1B93E6'} />; })}<Rect x={x0 - 4} y={y0 - 4} width={u * 4 + 8} height={u * 2 + 8} rx={14} fill="none" stroke="#C98F00" strokeWidth={5} /><Rect x={x0 + 2 * u - 4} y={y0 - 4} width={u * 4 + 8} height={u * 2 + 8} rx={14} fill="none" stroke="#145E99" strokeWidth={5} strokeDasharray="10 7" /></Studio>
    <Say c="#2B2B3A" hi="#C2272D" s={ok ? '**Intersection over union**: exactly how a self-driving car’s vision gets graded.' : 'A car’s AI drew the **blue** box, the truth is **yellow**. Score = **∩ ÷ ∪**. Count the squares!'} />
    <At x={W / 2} y={y0 + u * 2 + 66} w={W} h={90}><View style={{ flexDirection: 'row', gap: 10 }}>{[['#12A862', '∩ = 4'], ['#2B2B3A', '∪ = 12']].map(([c, s]) => <View key={s} style={{ backgroundColor: c, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 8 }}><T w="h" s={23} c="#fff">{s}</T></View>)}</View></At>
    {!ok && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 24, flexDirection: 'row', gap: 12 }}>{['1/2', '1/3', '3'].map((v, k) => <View key={v} style={{ flex: 1 }}><Chip id={'iou-' + k} s={v} size={24} dis={off.includes(v)} on={() => pick(v)} /></View>)}</View>}{ok && <Go s="Finish" c="#C2272D" on={() => g.end()} />}</>;
}
