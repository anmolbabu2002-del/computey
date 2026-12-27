import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Circle, Line, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, P, Pop, Say, Shake, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Ask, Die, Lab, S, Stage, rnd } from './bits';

/* Roll until the six lets you leave the house, tap random buses on a day line, and draw balls from a bag that never fills up again. */
const DK = '#1D2B45', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Buses = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
/** Ludo: six rounds of "roll until a six", each one becomes a column of tries. */
const ROUNDS = [[3, 6], [6], [2, 5, 1, 4, 4, 2, 3, 1, 5, 2, 6], [1, 4, 6], [6], [5, 3, 2, 6]];
function Six({ g, W, H, on, p }: S) {
  const [r, setR] = useState(0), [k, setK] = useState(0), [st, setSt] = useState(0), [wait, setWait] = useState(false), after = useAfter(), sm = H < 600, q = ROUNDS[Math.min(r, 5)], all = ROUNDS.slice(0, r).map(a => a.length).concat(r < 6 && k ? [k] : []), dn = k ? q[k - 1] : 1, base = H * (sm ? .74 : .72), u = Math.min(24, H * (sm ? .026 : .03)), idle = useIdle(`${r}|${k}`, 3000), total = all.reduce((a, b) => a + b, 0);
  const roll = () => { if (wait || st) return; const n = k + 1; setK(n); sfx('tick'); buzz('light'); if (q[n - 1] === 6) { sfx('match'); setWait(true); if (n === 1) g.tip('First try! That happens most often.'); p((r + 1) / 9); after(650, () => { setWait(false); setK(0); setR(r + 1); if (r === 5) { setSt(1); sfx('win'); } }); } };
  return <><Back W={W} H={H}><Line x1={20} x2={W - 20} y1={base} y2={base} stroke={DK} strokeWidth={4} /></Back>
    <Say c={DK} hi={RD} s={st > 2 ? 'And until the **r-th** success it’s the **negative binomial**. Both start from a simple chance!' : st === 2 ? 'Nice: 1 ÷ chance. But you want the **third** six! How many rolls on average?' : st ? 'Counting tries until the first hit: the **geometric distribution**. The chance is 1/6. How many rolls on average?' : 'You may only leave with a **six**. Roll! Each game adds a column: how many tries did it take?'} />
    {ROUNDS.map((_, i) => { const v = all[i] ?? 0, fin = i < r; return <View key={i} style={{ position: 'absolute', left: W * (.09 + i * .14), top: base - v * u - 2, width: W * .1, height: v * u, gap: 2 }}>{Array.from({ length: v }, (_, j) => <View key={j} style={{ flex: 1, borderRadius: 4, backgroundColor: fin && j === 0 ? GN : fin ? BL : YL }} />)}</View>; })}{all.map((v, i) => i < r && <At key={i} x={W * (.14 + i * .14)} y={base + 18} w={50} h={28}><T w="h" s={17} c={DK}>{v}</T></At>)}
    {!st && <Pressable testID="roll" accessibilityRole="button" accessibilityLabel="Roll the die" onPress={roll} style={{ position: 'absolute', alignSelf: 'center', left: W / 2 - 45, bottom: 14, zIndex: 9 }}><Shake k={total}><Die n={dn} s={sm ? 74 : 90} c={dn === 6 && k ? YL : '#fff'} /></Shake></Pressable>}{idle && !st && <Hand x={W / 2} y={H - 46} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="geometric-distribution" k="avg" o={['1', '3', '6']} y="6" ok="1 ÷ 1/6 = 6" no="Rare things take longer: 1 divided by the chance." on={() => { p(.8); after(700, () => setSt(2)); }} />}{st === 2 && <Ask key="nb" g={g} W={W} H={H} c="negative-binomial-distribution" k="third" o={['9', '18', '36']} y="18" ok="3 × 6 = 18" no="Six rolls for each of the three." on={() => { p(1); sfx('gem'); after(700, () => setSt(3)); }} />}{st > 2 && <Go s="To the bus stop" on={on} />}</>;
}
const TIMES = [.2, .33, .41, 1.24, 1.55, 1.62, 1.7, 2.6, 2.83, 3.3, 3.41, 3.92];
/** The clock runs. Buses drop in at random: tap each one. */
function Stop({ g, W, H, on, p }: S) {
  const [t, setT] = useState(0), [got, setGot] = useState<number[]>([]), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, y = H * (sm ? .5 : .47), X = (h: number) => 22 + h / 4 * (W - 44), done = t >= 4.05, here = TIMES.map((_, i) => i).filter(i => t >= TIMES[i]), left = here.filter(i => !got.includes(i));
  useEffect(() => { if (done) return; const id = setInterval(() => setT(v => (left.length > 2 ? v : v + .021)), 60); return () => clearInterval(id); }, [done, left.length > 2]);
  useEffect(() => { if (done && !left.length && !st) { setSt(1); g.ok('poisson-process', 'buses', '12 buses in 4 hours!'); sfx('win'); } }, [done, left.length]);
  const tap = () => { if (!left.length || st) return; setGot([...got, left[0]]); sfx('match'); buzz('light'); p((got.length + 1) / 14); };
  return <><Back W={W} H={H}><Rect x={0} y={y + 40} width={W} height={34} fill="#5B6478" /><Line x1={0} x2={W} y1={y + 57} y2={y + 57} stroke="#fff" strokeWidth={3} strokeDasharray="16 14" />{[0, 1, 2, 3, 4].map(h => <Line key={h} x1={X(h)} x2={X(h)} y1={y + 100} y2={y + 120} stroke={DK} strokeWidth={3} />)}<Line x1={X(0)} x2={X(4)} y1={y + 110} y2={y + 110} stroke={DK} strokeWidth={4} />{got.map(i => <Circle key={i} cx={X(TIMES[i])} cy={y + 110} r={8} fill={RD} />)}</Back>
    <Say c={DK} hi={RD} s={st > 1 ? 'Random arrivals at a steady rate: a **Poisson process**. Gaps can be tiny or endless, that’s normal!' : st ? 'Now mails: **3 per hour**, at random. How many do you expect in 4 hours?' : 'About 3 buses per hour, but none knows the others. **Tap each bus** when it comes!'} />
    {[0, 1, 2, 3, 4].map(h => <At key={h} x={X(h)} y={y + 136} w={50} h={26}><T w="h" s={14} c={DK}>{`${8 + h}:00`}</T></At>)}{!done && <At x={X(Math.min(4, t))} y={y + 84} w={30} h={30}><Emo e="🔻" s={20} /></At>}
    <Pressable testID="bus" accessibilityRole="button" accessibilityLabel={left.length ? 'A bus' : 'No bus'} onPress={tap} style={{ position: 'absolute', left: 0, right: 0, top: y - 50, height: 120, zIndex: 9, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>{left.slice(0, 3).map(i => <Pop key={i} from="right"><Emo e="🚌" s={sm ? 58 : 70} /></Pop>)}{!left.length && !st && <Emo e="🧍" s={52} />}</Pressable>{left.length > 2 && !st && <Hand x={W / 2} y={y + 6} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="poisson-process" k="mails" o={['7', '12', '34']} y="12" ok="3 × 4 = 12" no="Rate × time!" on={() => { p(1); sfx('gem'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="Into the bag" on={on} />}</>;
}
/** Draw without putting back: guess the chance before every draw. */
const DRAWN = [1, 1, 0];
function Bag({ g, W, H, p }: S) {
  const [n, setN] = useState(0), [ok, setOk] = useState(false), after = useAfter(), sm = H < 600, red = 5 - DRAWN.slice(0, n).filter(x => x).length, blue = 5 - DRAWN.slice(0, n).filter(x => !x).length, y = H * (sm ? .55 : .52), z = sm ? 25 : 32, done = n >= 3, balls = useMemo(() => { const r = rnd(8); return Array.from({ length: 10 }, (_, i) => [(i % 4 - 1.5) * 1.1 + r() * .3, Math.floor(i / 4) - 1 + r() * .3]); }, []);
  const O: [string[], string, string][] = [[['5 of 10', '1 of 10', '5 of 5'], '5 of 10', '5 red ones among 10.'], [['5 of 10', '4 of 9', '5 of 9'], '4 of 9', 'One red ball less, and one ball less!'], [['3 of 8', '4 of 8', '3 of 10'], '3 of 8', 'Count what is left in the bag.']], q = O[Math.min(n, 2)], cols = Array.from({ length: red }, () => 1).concat(Array.from({ length: blue }, () => 0));
  return <><Say c={DK} hi={RD} s={done ? 'Nothing goes back, so the chances **change with every draw**. That’s the **hypergeometric** distribution.' : ok ? 'Out it comes. It does **not** go back!' : n ? 'You kept it! What’s the chance for **red** now?' : 'A bag with 5 red and 5 blue balls. What’s the chance to draw a **red** one?'} />
    <At x={W / 2} y={y} w={z * 6.4} h={z * 5.4}><View style={{ width: z * 6, height: z * 4.8, borderBottomLeftRadius: z * 2, borderBottomRightRadius: z * 2, borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundColor: '#C79A5B', borderWidth: 5, borderColor: '#93692F' }} /></At>{cols.map((c, i) => <At key={i + '-' + c} x={W / 2 + balls[i][0] * z * 1.15} y={y + balls[i][1] * z * 1.15 - 2} w={z} h={z}><View style={{ width: z, height: z, borderRadius: z / 2, backgroundColor: c ? RD : BL, borderBottomWidth: 4, borderColor: '#0003' }} /></At>)}
    <At x={W / 2} y={y - z * 3.4} w={W} h={z + 10}><View style={{ flexDirection: 'row', gap: 9 }}>{DRAWN.slice(0, n + (ok ? 1 : 0)).map((c, i) => <Pop key={i} from="up"><View style={{ width: z, height: z, borderRadius: z / 2, backgroundColor: c ? RD : BL, borderWidth: 3, borderColor: '#fff' }} /></Pop>)}</View></At>
    {!done && !ok && <Ask key={n} g={g} W={W} H={H} c="hypergeometric-distribution" k={'bag' + n} o={q[0]} size={17.5} y={q[1]} ok={q[2]} no="Red ones left, of all balls left." on={() => { setOk(true); buzz('light'); p((n + 1) / 3); after(1150, () => { setOk(false); setN(n + 1); if (n === 2) sfx('win'); }); }} />}
    <Burst x={W / 2} y={y} k={done ? 1 : 0} r={150} n={22} />{done && <><At x={W / 2} y={y + z * 3.3} w={W} h={40}><Pop><Lab s="5 of 10, 4 of 9, 3 of 8" size={18} bg={GN} c="#fff" /></Pop></At><Go s="Finish" on={() => g.end()} /></>}</>;
}
const L = [Six, Stop, Bag];
