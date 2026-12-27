import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Lab, S, Stage } from '../w06/bits';
import { ez, useRun } from '../w05/curve';

/* Hand sweets round until everybody has the same, guess the level when a rich kid joins, and let numbers roll into the nearest valley. */
const DK = '#5A1E46', RD = '#D6336C', GN = '#17905A';
export const Candy = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const KID = ['👧', '👦', '🧒', '👶'], SW = ['🍬', '🍭', '🍫', '🍬'];
/** Tap a giver, then a taker, until all towers are level. */
function Share({ g, W, H, on, p }: S) {
  const [n, setN] = useState([2, 4, 6]), [from, setFrom] = useState<number | null>(null), sm = H < 600, base = H * (sm ? .75 : .77), z = Math.min(34, H * .052), done = n.every(v => v === 4), idle = useIdle(n.join() + from, 4200), X = (i: number) => W * (.2 + i * .3);
  const tap = (i: number) => { if (done) return; if (from === null) { if (!n[i]) return; sfx('tap'); setFrom(i); return; } if (from === i) { setFrom(null); return; } if (n[i] > 6) { g.tip('That’s more than enough for one!'); setFrom(null); return; } const m = n.map((v, j) => (j === from ? v - 1 : j === i ? v + 1 : v)); setN(m); sfx('match'); buzz('light'); if (m[from] <= m[i] && !m.every(v => v === 4)) setFrom(null); const off = m.reduce((a, v) => a + Math.abs(v - 4), 0); p(1 - off / 4); if (m.every(v => v === 4)) { setFrom(null); sfx('win'); g.ok('mean', 'share', '4 each. That’s the mean!'); } };
  return <><Say c={DK} hi={RD} s={done ? '12 sweets, 3 kids, **4 each**. The fair share is called the **mean**, or the average.' : from !== null ? 'Now tap who **gets** one. Tap again for more!' : 'That’s not fair! Tap a kid who has **too many** sweets, then one who has too few.'} />
    <Back W={W} H={H}><Rect x={0} y={base} width={W} height={H - base} fill="#F7B6D2" />{done && <Path d={`M20 ${base - 4 * z - 4}H${W - 20}`} stroke={RD} strokeWidth={4} strokeDasharray="10 8" />}</Back>
    {n.map((v, i) => <Pressable key={i} testID={'kid-' + i} accessibilityRole="button" accessibilityLabel={`Kid ${i + 1} with ${v} sweets`} onPress={() => tap(i)} style={{ position: 'absolute', left: X(i) - W * .14, width: W * .28, top: base - 7.4 * z - 34, height: 7.4 * z + 34 + 74, alignItems: 'center', justifyContent: 'flex-end', borderRadius: 22, backgroundColor: from === i ? '#fff9' : 'transparent', zIndex: 5 }}><Pop key={v}><Lab s={v} size={18} bg={v === 4 ? GN : '#fff'} c={v === 4 ? '#fff' : DK} /></Pop><View style={{ height: v * z, justifyContent: 'flex-end' }}>{Array.from({ length: v }, (_, j) => <View key={j} style={{ height: z, justifyContent: 'center' }}><Emo e={SW[(i + j) % 4]} s={z * .84} /></View>)}</View><View style={{ height: 70 }}><Emo e={KID[i]} s={sm ? 44 : 54} /></View></Pressable>)}
    {idle && !done && <Hand x={X(from === null ? n.indexOf(Math.max(...n)) : n.indexOf(Math.min(...n)))} y={base + 14} />}<Burst x={W / 2} y={base - 4 * z} k={done ? 1 : 0} r={130} n={20} />{done && <Go s="More friends!" on={on} />}</>;
}
/** Somebody with 8 more joins: 4, 4, 4 and 8. Where does the line go? */
function Rich({ g, W, H, on, p }: S) {
  const [lv, setLv] = useState<number | null>(null), [k, setK] = useState(0), [t, setT] = useState(0), run = useRun(), sm = H < 600, base = H * (sm ? .75 : .8), z = Math.min(38, H * .054), v0 = [4, 4, 4, 8], done = t >= 1, idle = useIdle(k + '|' + lv, 4800), X = (i: number) => W * (.155 + i * .23);
  const tap = (v: number) => { if (lv !== null) return; if (v === 5) { setLv(5); sfx('gem'); buzz('ok'); g.ok('mean', 'rich', '20 sweets ÷ 4 kids = 5'); p(.6); run(1300, setT, () => { p(1); sfx('chest'); }); } else { setK(k + 1); g.no('mean', 'rich', v > 5 ? 'All in one pile: 20. Then 20 ÷ 4 kids?' : 'Everybody gets more than before!'); } };
  return <><Say c={DK} hi={RD} s={done ? 'One rich friend lifts **everybody’s** average. Add it all up, divide by how many: done!' : 'Baby Tim has **8** sweets and joins. They share again. How high is each pile then? **Tap the line!**'} />
    <Back W={W} H={H}><Rect x={0} y={base} width={W} height={H - base} fill="#F7B6D2" />{v0.map((v, i) => { const a = v + (5 - v) * ez(t); return <Rect key={i} x={X(i) - W * .08} y={base - a * z} width={W * .16} height={a * z} rx={9} fill={['#FF8FB8', '#FFB45C', '#9B7BE8', '#4DB6E8'][i]} />; })}</Back>
    {[4, 5, 6, 7].map(v => <Pressable key={v} testID={'line-' + v} accessibilityRole="button" accessibilityLabel={`Line at ${v}`} onPress={() => tap(v)} style={{ position: 'absolute', left: 6, right: 6, top: base - v * z - z / 2, height: z, justifyContent: 'center', zIndex: 8 }}><View style={{ height: lv === v ? 6 : 3, borderRadius: 3, backgroundColor: lv === v ? RD : '#5A1E4644', opacity: lv === null || lv === v ? 1 : 0 }} /><View style={{ position: 'absolute', right: 0, opacity: lv === null || lv === v ? 1 : 0 }}><Lab s={v} size={14} bg={lv === v ? RD : '#fff'} c={lv === v ? '#fff' : DK} /></View></Pressable>)}
    {KID.map((e, i) => <At key={i} x={X(i)} y={base + 28} w={70} h={56}><Emo e={e} s={sm ? 36 : 44} /></At>)}{idle && lv === null && k > 0 && <Hand x={W * .5} y={base - 5 * z} />}{done && <Go s="And crooked numbers?" on={on} />}</>;
}
const NUM = [3.7, 6.2, 4.9, 8.4];
/** Whole numbers are valleys: a ball rolls to the nearest one. */
function Roll2({ g, W, H, p }: S) {
  const [i, setI] = useState(0), [k, setK] = useState(0), [t, setT] = useState(0), run = useRun(), after = useAfter(), [st, setSt] = useState(0), sm = H < 600, done = i >= NUM.length, v = NUM[Math.min(i, 3)], lo = Math.floor(v), y = H * (sm ? .64 : .6), A = sm ? 46 : 60, idle = useIdle(i + '|' + k, 4500);
  const X = (a: number) => W * .5 + (a - lo - .5) * W * .56, Y = (a: number) => y - Math.abs(Math.sin(a * Math.PI)) * A, goal = Math.round(v), at = v + (goal - v) * ez(t);
  const tap = (n: number) => { if (done || t > 0) return; if (n === goal) { g.ok('rounding', 'roll' + i, `${v} ≈ ${goal}`); run(620, setT, () => { sfx((['correct1', 'correct2', 'correct3', 'correct4'] as const)[i]); buzz('light'); p((i + 1) / 4); after(500, () => { setT(0); setI(i + 1); if (i === 3) setSt(1); }); }); } else { setK(k + 1); g.no('rounding', 'roll' + i, 'Look where the ball lies. Which valley is closer?'); } };
  return <><Say c={DK} hi={RD} s={done ? 'That’s **rounding**. The sign **≈** means “about”: 3.14159 ≈ 3.14.' : `**${v}** lies on the hill. Into which valley will it roll? Tap the number!`} />
    <Back W={W} H={H}><Path d={`M0 ${H}` + Array.from({ length: 81 }, (_, j) => { const a = lo - .4 + j / 80 * 1.8; return `L${X(a).toFixed(1)} ${(Y(a) + 17).toFixed(1)}`; }).join('') + `L${W} ${H}Z`} fill="#E77FAE" /></Back>
    {!done && <><At x={X(at)} y={Y(at)} w={64} h={40} z={6}><View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFD84A', borderWidth: 4, borderColor: '#E0A800' }} /></At><At x={X(at)} y={Y(at) - 42} w={90} h={36} z={6}><Lab s={t > .95 ? goal : v} size={19} /></At></>}
    {!done && [lo, lo + 1].map(n => <Pressable key={n} testID={'valley-' + n} accessibilityRole="button" accessibilityLabel={String(n)} onPress={() => tap(n)} style={{ position: 'absolute', left: X(n) - 42, top: y + 34, width: 84, height: 74, borderRadius: 24, backgroundColor: '#fff', borderBottomWidth: 6, borderColor: '#E3B3CC', alignItems: 'center', justifyContent: 'center', zIndex: 8 }}><T w="h" s={34} c={DK}>{n}</T></Pressable>)}
    {idle && !done && k > 0 && <Hand x={X(goal)} y={y + 78} />}{done && <At x={W / 2} y={y - 60} w={W} h={70}><Pop><Lab s="3.7 ≈ 4" size={34} bg={RD} c="#fff" /></Pop></At>}<Burst x={W / 2} y={y - 60} k={st} />{done && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Share, Rich, Roll2];
