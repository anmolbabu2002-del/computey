import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { Circle, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Chip, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';

/* A giant abacus. The Σ says where to start and stop; you sweep your finger over exactly those beads and it adds them while you watch. */
type R = { op: 'Σ' | 'Π'; from: number; to: number; v: number[]; of: string; f?: (i: number) => number; c: string; say: string; why: string };
const RS: R[] = [
  { op: 'Σ', from: 1, to: 3, v: [4, 2, 5, 1, 3, 2], of: 'xᵢ', c: 'sigma-notation', say: 'Σ means **add them up**. From **i = 1** to **3**: sweep over beads 1, 2, 3!', why: '4 + 2 + 5 = 11. You read Σ!' },
  { op: 'Σ', from: 3, to: 5, v: [6, 2, 1, 4, 3, 9], of: 'xᵢ', c: 'sigma-notation', say: 'Small number below = **start**. On top = **stop**. Sweep!', why: 'Only 3 to 5: 1 + 4 + 3 = 8.' },
  { op: 'Σ', from: 1, to: 4, v: [1, 2, 3, 4, 5, 6], of: 'i²', f: i => i * i, c: 'sigma-notation', say: 'Now each bead gets **squared** before adding.', why: '1 + 4 + 9 + 16 = 30!' },
  { op: 'Π', from: 2, to: 4, v: [7, 2, 5, 3, 1, 4], of: 'xᵢ', c: 'product-notation', say: 'New sign! **Π** means **multiply** them all.', why: '2 × 5 × 3 = 30. Big sign, simple job.' },
];
const RAIN = ['#E8432E', '#FF8A1F', '#FFC21A', '#12A862', '#1B93E6', '#8656F0'];

export function Beads({ g, W, H }: P) {
  const [i, setI] = useState(0), q = RS[i], [sel, setSel] = useState<[number, number] | null>(null), [run, setRun] = useState(-1), [win, setWin] = useState(false), [miss, setMiss] = useState(0), [b, setB] = useState(0), a = useRef(0), z = useRef(0), after = useAfter(), idle = useIdle(i + '|' + miss + (sel ? 1 : 0));
  if (!q) return <Mean g={g} W={W} H={H} />;
  const n = 6, cw = (W - 44) / n, r = Math.min(cw * .46, 29), y = H * .56, X = (k: number) => 22 + (k + .5) * cw, val = (k: number) => (q.f ? q.f(k + 1) : q.v[k]), lo = sel ? Math.min(...sel) : -1, hi = sel ? Math.max(...sel) : -1, used = Array.from({ length: Math.max(0, run) }, (_, k) => val(q.from - 1 + k)), tot = used.reduce((s, v) => (q.op === 'Σ' ? s + v : s * v), q.op === 'Σ' ? 0 : 1);
  const at = (x: number, _: number, st: boolean) => { if (run >= 0) return; const k = Math.max(0, Math.min(n - 1, Math.floor((x - 22) / cw))); if (st) { a.current = k; z.current = k; setSel([k, k]); sfx('tick'); buzz('pick'); } else if (k !== z.current) { z.current = k; setSel([a.current, k]); sfx('tick'); buzz('pick'); } };
  const end = () => {
    if (run >= 0) return; const l = Math.min(a.current, z.current) + 1, h = Math.max(a.current, z.current) + 1;
    if (l === q.from && h === q.to) { const N = q.to - q.from + 1, step = (k: number) => { setRun(k); if (k) { sfx('match'); buzz('light'); } if (k < N) after(420, () => step(k + 1)); else after(350, () => { setWin(true); setB(x => x + 1); g.ok(q.c, 'sweep' + i, q.why); g.prog((i + 1) * .19); after(2300, () => { setI(i + 1); setSel(null); setRun(-1); setWin(false); setMiss(0); }); }); }; step(0); }
    else { setMiss(m => m + 1); setSel(null); if (l === h && q.to > q.from) g.no(q.c, 'sweep' + i, 'Slide your finger over all of them in one go.'); else g.no(q.c, 'sweep' + i, l !== q.from ? `Start at bead ${q.from}: the number below the ${q.op}.` : `Stop at bead ${q.to}: the number on top.`); }
  };
  return <><Rods W={W} H={H} y={y}><Path d={`M12 ${y}H${W - 12}`} stroke="#8A6A4A" strokeWidth={7} strokeLinecap="round" />{sel && <Path d={`M${X(lo)} ${y}H${X(hi) + .1}`} stroke={win ? '#12A862' : '#FFC21A'} strokeWidth={r * 2 + 18} strokeLinecap="round" opacity={.65} />}{Array.from({ length: n }, (_, k) => <React.Fragment key={k}><Circle cx={X(k)} cy={y + 4} r={r} fill="rgba(0,0,0,.18)" /><Circle cx={X(k)} cy={y} r={r} fill={RAIN[k]} /><Circle cx={X(k) - r * .3} cy={y - r * .36} r={r * .2} fill="#fff" opacity={.6} /></React.Fragment>)}</Rods>
    <Say c="#3A2360" hi="#C2272D" s={q.say} />
    <At x={W / 2} y={H * .32} w={W} h={150}><Pop key={i}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ alignItems: 'center' }}><T w="h" s={22} c="#C2272D">{q.to}</T><T w="h" s={74} c="#3A2360" style={{ lineHeight: 80 }}>{q.op}</T><T w="h" s={22} c="#1B6FB5">i = {q.from}</T></View><T w="h" s={44} c="#3A2360">{q.of}</T></View></Pop></At>
    {Array.from({ length: n }, (_, k) => <React.Fragment key={k}><At x={X(k)} y={y} w={cw} h={r * 2}><T w="h" s={r * .86} c="#fff">{run >= 0 && q.f && k + 1 >= q.from && k + 1 <= q.to && k + 1 < q.from + run ? val(k) : q.v[k]}</T></At><At x={X(k)} y={y + r + 20} w={cw} h={24}><T w="h" s={15} c={miss > 0 && (k + 1 === q.from || k + 1 === q.to) ? '#C2272D' : '#7A5FA8'}>{k + 1}</T></At></React.Fragment>)}
    <At x={W / 2} y={H * .78} w={W} h={90}><View style={{ backgroundColor: '#fff', borderRadius: 24, borderBottomWidth: 6, borderColor: '#D9C7F2', paddingHorizontal: 22, paddingVertical: 11, minWidth: 180, alignItems: 'center' }}><T w="h" s={used.length > 3 ? 19 : 22} c="#7A5FA8">{used.length ? used.join(q.op === 'Σ' ? ' + ' : ' × ') : '. . .'}</T><T w="h" s={34} c="#3A2360">{run > 0 ? tot : '?'}</T></View></At>
    <View testID="rod" style={{ position: 'absolute', left: 0, top: y - 80, width: W, height: 170, zIndex: 10 }}><Touch dis={run >= 0} onAt={at} onEnd={end} /></View><Burst x={W / 2} y={H * .78} k={b} />{idle && run < 0 && <Hand x={X(q.from - 1)} y={y} dx={X(q.to - 1) - X(q.from - 1)} />}</>;
}
const Rods = ({ W, H, y, children }: { W: number; H: number; y: number; children?: React.ReactNode }) => <Back W={W} H={H}><Rect x={6} y={y - 62} width={W - 12} height={136} rx={26} fill="#E9DDF8" /><Rect x={0} y={y - 74} width={14} height={160} rx={7} fill="#8A6A4A" /><Rect x={W - 14} y={y - 74} width={14} height={160} rx={7} fill="#8A6A4A" />{Array.from({ length: 12 }, (_, i) => <Circle key={i} cx={(i * 97) % W} cy={(i * 71) % (H * .4) + 70} r={13 + i % 3 * 7} fill={RAIN[i % 6]} opacity={.1} />)}{children}</Back>;
/** The most famous formula in the world, step by step: sweep, then share. */
function Mean({ g, W, H }: P) {
  const V = [4, 2, 5, 1, 4, 2], [s, setS] = useState(0), [off, setOff] = useState<string[]>([]), seen = useRef(new Set<number>()), [n, setN] = useState(0), cw = (W - 44) / 6, y = H * .56, r = Math.min(cw * .46, 29), idle = useIdle(s + '|' + n), X = (k: number) => 22 + (k + .5) * cw, flat = s === 2, u = 9;
  const at = (x: number) => { if (s) return; const k = Math.max(0, Math.min(5, Math.floor((x - 22) / cw))); if (!seen.current.has(k)) { seen.current.add(k); sfx('match'); buzz('pick'); setN(seen.current.size); if (seen.current.size === 6) { setS(1); g.ok('sigma-notation', 'all', '18 in total. Halfway there!'); g.prog(.88); } } };
  const pick = (v: string) => { if (v === '÷ 6') { setS(2); g.ok('sigma-notation', 'mean', '18 ÷ 6 = 3. That’s the mean!'); g.prog(1); } else { setOff([...off, v]); g.no('sigma-notation', 'mean', '1/n in front means: divide by how many there are.'); } };
  return <><Rods W={W} H={H} y={y} />
    <Say c="#3A2360" hi="#C2272D" s={s === 0 ? 'This formula is in **every** ML book. First the Σ: sweep over **all** the beads.' : s === 1 ? 'Sum = **18**. Now the **1/n** in front. There are 6 beads, so…' : 'Add all, divide by how many: **the average**. You just read real ML maths!'} />
    <At x={W / 2} y={H * .32} w={W} h={150}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><View style={{ alignItems: 'center', opacity: s ? 1 : .35 }}><T w="h" s={28} c="#C2272D">1</T><View style={{ width: 32, height: 4, backgroundColor: '#C2272D', borderRadius: 2 }} /><T w="h" s={28} c="#C2272D">n</T></View><View style={{ alignItems: 'center' }}><T w="h" s={20} c="#3A2360">n</T><T w="h" s={66} c="#3A2360" style={{ lineHeight: 72 }}>Σ</T><T w="h" s={20} c="#3A2360">i = 1</T></View><T w="h" s={42} c="#3A2360">xᵢ</T>{s > 0 && <Pop key={s}><T w="h" s={38} c="#12A862">= {s === 1 ? '18 / n' : '3'}</T></Pop>}</View></At>
    {V.map((v, k) => { const h = flat ? 3 : v; return <View key={k} pointerEvents="none" style={{ position: 'absolute', left: X(k) - r, top: y - h * u, width: r * 2, height: h * u * 2, borderRadius: 13, backgroundColor: seen.current.has(k) || s ? RAIN[k] : '#B9A5D9', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={r * .8} c="#fff">{h}</T></View>; })}
    {s === 0 && <View testID="rod" style={{ position: 'absolute', left: 0, top: y - 80, width: W, height: 170, zIndex: 10 }}><Touch onAt={x => at(x)} /></View>}{idle && s === 0 && <Hand x={X(0)} y={y} dx={X(5) - X(0)} />}
    {s === 1 && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 24, flexDirection: 'row', gap: 12 }}>{['× 6', '÷ 6', '+ 6'].map((v, k) => <View key={v} style={{ flex: 1 }}><Chip id={'mean-' + k} s={v} size={24} dis={off.includes(v)} on={() => pick(v)} /></View>)}</View>}{s === 2 && <><At x={W / 2} y={H * .78} w={W} h={80}><Pop><Emo e="🧮" s={58} /></Pop></At><Go s="Finish" on={() => g.end()} /></>}</>;
}
