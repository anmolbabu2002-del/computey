import React, { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';
import { Circle, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Drag, Emo, Go, Hand, P, Pop, Say, Shake, T, buzz, sfx, to, useAfter, useIdle, useVal } from '../kit';
import { Ask, Lab, S, Stage } from '../w06/bits';

/* Two numbers take the tram through a network. Then wagons whose ends must fit. Then the terminus, where raw scores get off. */
const DK = '#1B2E4B', RD = '#D8433B', YL = '#FFC93C', BL = '#2F6FD0', GN = '#17905A';
export const Tramline = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L}><Back W={W} H={H}><Rect x={0} y={H * .78} width={W} height={H * .22} fill="#A9C99A" />{[.08, .3, .55, .8].map((x, i) => <Rect key={x} x={W * x} y={H * (.6 - (i % 2) * .06)} width={W * .15} height={H * .2 + (i % 2) * H * .06} rx={6} fill="#fff" opacity={.28} />)}</Back></Stage>;
type St = { sign: string; q: string; o: string[]; y: string; ok: string; no: string | Record<string, string>; seat: string[] };
const ST: St[] = [
  { sign: 'h₁ = x₁ + x₂', q: '**2** and **1** are on board. First stop: add them. What gets on for h₁?', o: ['2', '3', '1'], y: '3', ok: '2 + 1 = 3', no: 'x₁ is 2 and x₂ is 1. Add!', seat: ['2', '1'] },
  { sign: 'h₂ = x₁ − 3·x₂', q: 'Same stop, second neuron: **2 − 3 × 1**. What is h₂?', o: ['−1', '1', '5'], y: '−1', ok: '2 − 3 = −1', no: 'First 3 × 1, then 2 minus that.', seat: ['3', '?'] },
  { sign: 'ReLU', q: 'Ticket check by **ReLU**! What happens to the 3 and the −1?', o: ['3 and −1', '0 and 1', '3 and 0'], y: '3 and 0', ok: 'Negative passengers become 0!', no: 'Positive stays. Negative turns into 0.', seat: ['3', '−1'] },
  { sign: 'out = 2·h₁ + h₂', q: 'Last stop: **2 × h₁ + h₂**. What’s the answer of the network?', o: ['6', '5', '3'], y: '6', ok: '2 × 3 + 0 = 6', no: 'h₁ is 3 and h₂ is 0 now.', seat: ['3', '0'] },
];
/** Ride from stop to stop. */
function Ride({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [go, setGo] = useState(false), a = useVal(), after = useAfter(), sm = H < 600, done = i > 3, y = H * .78, s = ST[Math.min(i, 3)], tw = Math.min(210, W * .58);
  useEffect(() => { a.setValue(-1); to(a, 0, 620); sfx('whoosh'); }, [i]);
  const next = () => { setGo(true); p((i + 1) / 4); after(900, () => to(a, 1, 420, { then: () => { setGo(false); setI(i + 1); if (i === 3) sfx('gem'); } })); };
  return <><Say c={DK} hi={RD} s={done ? 'Multiply, bend, multiply … numbers in, answer out: a **forward pass**. That’s all a network does when you use it!' : s.q} />
    <Back W={W} H={H}><Path d={`M0 ${y + 8}H${W}`} stroke="#6B7A8C" strokeWidth={5} /><Path d={`M0 ${y + 16}H${W}`} stroke="#6B7A8C" strokeWidth={5} strokeDasharray="3 14" /><Rect x={W * .5 - 4} y={H * (sm ? .42 : .4)} width={8} height={y - H * (sm ? .42 : .4)} fill="#55657A" /><Path d={`M0 ${H * (sm ? .53 : .53)}H${W}`} stroke="#55657A" strokeWidth={2.5} /></Back>
    <At x={W / 2} y={H * (sm ? .43 : .41)} w={W} h={50}><Pop key={i}><Lab s={done ? 'Terminus: 6' : s.sign} size={sm ? 19 : 22} bg={RD} c="#fff" /></Pop></At>
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: (W - tw) / 2, top: y - (sm ? 96 : 120), width: tw, transform: [{ translateX: a.interpolate({ inputRange: [-1, 0, 1], outputRange: [-W, 0, W] }) }] }}><View style={{ height: sm ? 88 : 110, borderRadius: 20, backgroundColor: YL, borderBottomWidth: 12, borderColor: '#C98F12', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' }}>{(done ? ['6'] : go && i === 2 ? ['3', '0'] : go && i === 1 ? ['3', '−1'] : go && i === 3 ? ['6'] : go ? ['3', '?'] : s.seat).map((v, j) => <Pop key={j + v}><View style={{ width: sm ? 58 : 70, height: sm ? 52 : 64, borderRadius: 13, backgroundColor: '#E8F5FF', borderWidth: 3, borderColor: '#C98F12', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={sm ? 26 : 32} c={DK}>{v}</T></View></Pop>)}</View><View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: -8 }}>{[0, 1, 2].map(q => <View key={q} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: DK }} />)}</View></Animated.View>
    {!done && !go && <Ask key={i} g={g} W={W} H={H} c="forward-pass" k={'s' + i} size={i === 2 ? 18 : 24} o={s.o} y={s.y} ok={s.ok} no={s.no} on={next} />}<Burst x={W / 2} y={y - 60} k={done ? 1 : 0} r={130} />{done && <Go s="All neurons at once" on={on} />}</>;
}
type Wg = [number, number];
const TR: { t: Wg; o: Wg[]; y: number; r: string }[] = [{ t: [64, 784], o: [[64, 128], [784, 128], [128, 784]], y: 1, r: '64 × 128' }, { t: [64, 128], o: [[128, 10], [10, 128], [64, 10]], y: 0, r: '64 × 10' }];
/** A layer is one matrix: couple the wagon whose front number fits. */
function Couple({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [hung, setHung] = useState(false), [k, setK] = useState(0), after = useAfter(), sm = H < 600, done = i > 1, q = TR[Math.min(i, 1)], y = H * (sm ? .46 : .44), ww = Math.min(148, W * .4), idle = useIdle(i + '|' + hung + k, 5000), X = (j: number) => W * (.18 + j * .32);
  const drop = (j: number) => { if (j !== q.y) { setK(k + 1); g.no('layer-as-a-matrix', 'w' + i, `${q.t[1]} must meet ${q.t[1]}, not ${q.o[j][0]}.`); return false; } setHung(true); sfx('hit'); buzz('medium'); g.ok('layer-as-a-matrix', 'w' + i, `The two ${q.t[1]}s cancel: ${q.r}`); p((i + 1) * .45); after(1900, () => { setHung(false); setI(i + 1); if (i) { sfx('gem'); p(1); } }); return true; };
  const Wag = (v: Wg, c: string, hot: number | null, w: number) => <View style={{ width: w, height: sm ? 58 : 66, borderRadius: 14, backgroundColor: c, borderBottomWidth: 8, borderColor: '#0003', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 7 }}>{v.map((n, j) => <View key={j} style={{ backgroundColor: hot === j ? YL : '#fff', borderRadius: 9, minWidth: w * .36, alignItems: 'center', paddingVertical: 5 }}><T w="h" s={w < 110 ? 15 : 18} c={DK}>{n}</T></View>)}</View>;
  return <><Say c={DK} hi={RD} s={done ? 'Whole layer, all photos, **one matrix multiply**: 64 photos in, 64 times 10 scores out. GPUs love that!' : i ? 'Next layer! Couple the wagon that fits behind **128**.' : '64 photos with 784 pixels each. All weights of a layer sit in **one wagon**. Which one fits?'} />
    <Back W={W} H={H}><Path d={`M0 ${y + 40}H${W}`} stroke="#6B7A8C" strokeWidth={5} /></Back>
    <Shake k={k} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}><At x={done ? W / 2 : W * .27} y={y} w={ww} h={70}><Pop key={i} from="right">{Wag(done ? [64, 10] : q.t, BL, done ? null : 1, ww)}</Pop></At>{!done && <At x={W * .73} y={y} w={ww} h={70}>{hung ? <Pop from="right">{Wag(q.o[q.y], RD, 0, ww)}</Pop> : <View style={{ width: ww, height: 58, borderRadius: 14, borderWidth: 3, borderStyle: 'dashed', borderColor: DK, opacity: .5 }} />}</At>}</Shake>
    <At x={W / 2} y={y + (sm ? 76 : 94)} w={W} h={50}>{hung && !done && <Pop d={500}><Lab s={`= ${q.r}`} size={22} bg={GN} c="#fff" /></Pop>}{done && <Lab s="photos × scores" size={17} />}</At>
    {!done && !hung && q.o.map((o, j) => <Drag key={i + '-' + j} id={`wag-${o[0]}-${o[1]}`} label={`wagon ${o[0]} by ${o[1]}`} x={X(j)} y={H * (sm ? .87 : .84)} w={W * .3} h={76} onTap={() => drop(j)} onDrop={(_, yy) => (yy < H * .72 ? drop(j) : false)}>{Wag(o, RD, null, W * .29)}</Drag>)}{idle && !done && !hung && <Hand x={X(q.y)} y={H * .85} dx={W * .73 - X(q.y)} dy={y - H * .85} />}<Burst x={W / 2} y={y} k={done ? 1 : 0} />{done && <Go s="Ride to the terminus" on={on} />}</>;
}
const SC: [string, string, number, number][] = [['🐱', 'cat', 4.2, 97], ['🐶', 'dog', -1, 1], ['🦊', 'fox', .3, 2]];
/** Raw scores at the last stop. */
function Scores({ g, W, H, p }: S) {
  const [st, setSt] = useState(0), sm = H < 600, a = useVal(), y1 = H * (sm ? .74 : .72), h = H * .24, cw = (W - 40) / 3;
  return <><Say c={DK} hi={RD} s={st > 1 ? 'Raw scores are called **logits**. Softmax only squeezes them into chances. The winner stays the winner.' : st ? 'Which animal gets the highest chance after **softmax**?' : 'The last layer spits out raw scores: 4.2, −1 and 0.3. Could these be **chances**?'} />
    <Back W={W} H={H}><Path d={`M20 ${y1}H${W - 20}`} stroke={DK} strokeWidth={4} /></Back>{SC.map(([e, s, z, q], i) => { const v = st > 1 ? q : z, px = st > 1 ? q / 100 * h : z / 4.2 * h; return <React.Fragment key={s}><View pointerEvents="none" style={{ position: 'absolute', left: 20 + i * cw + cw * .22, width: cw * .56, top: px > 0 ? y1 - Math.max(6, px) : y1, height: Math.max(6, Math.abs(px)), borderRadius: 8, backgroundColor: z < 0 && st < 2 ? RD : [BL, YL, '#F08A3C'][i] }} /><At x={20 + (i + .5) * cw} y={y1 - Math.max(6, px) - (sm ? 40 : 50)} w={cw} h={80}><Emo e={e} s={sm ? 28 : 36} /><Pop key={st > 1 ? 1 : 0}><Lab s={st > 1 ? `${v}%` : String(v).replace('-', '−')} size={17} /></Pop></At></React.Fragment>; })}
    {!st && <Ask g={g} W={W} H={H} c="logits" k="chance" size={17} o={['Yes', 'No, one is negative']} y="No, one is negative" ok="And they don’t add up to 1." no="Can a chance be below zero?" on={() => { p(.4); setTimeout(() => setSt(1), 900); }} />}{st === 1 && <Ask g={g} W={W} H={H} c="logits" k="win" o={['🐱 cat', '🐶 dog', '🦊 fox']} y="🐱 cat" size={18} ok="Biggest score, biggest chance." no="Softmax keeps the order: biggest score wins." on={() => { setSt(2); p(1); sfx('chest'); }} />}<Burst x={20 + cw / 2} y={y1 - h} k={st > 1 ? 1 : 0} />{st > 1 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Ride, Couple, Scores];
