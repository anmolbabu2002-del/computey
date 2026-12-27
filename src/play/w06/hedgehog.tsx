import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Circle, Line, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Drag, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Lab, S, Stage, rnd } from './bits';

/* Catch each animal by its long tail, whack monster days on two heart lines, then give every power its job. */
const DK = '#3D2B12', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Hedgehog = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
type Beast = [string, string, -1 | 0 | 1, (x: number) => number];
const BEAST: Beast[] = [
  ['Incomes', '💰', 1, x => (x < .06 ? 0 : 3.3 * (x - .06) * Math.exp(-(x - .06) * 9) * 7.2)],
  ['Age when people retire', '👴', -1, x => (x > .95 ? 0 : 3.3 * (.95 - x) * Math.exp(-(.95 - x) * 9) * 7.2)],
  ['Height of women', '👩', 0, x => Math.exp(-(((x - .5) / .16) ** 2) / 2)],
  ['Restaurant bills: most 10 to 30, a few 500', '🍽️', 1, x => (x < .04 ? 0 : 4 * (x - .04) * Math.exp(-(x - .04) * 13) * 8.6)],
  ['An easy exam: most have nearly full marks', '📝', -1, x => (x > .97 ? 0 : 4 * (.97 - x) * Math.exp(-(.97 - x) * 13) * 8.6)]];
/** Pull the tail: left, right or no tail. */
function Tail({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [k, setK] = useState(0), [ok, setOk] = useState(false), after = useAfter(), sm = H < 600, done = i >= 5, [name, e, dir, f] = BEAST[Math.min(i, 4)], base = H * (sm ? .7 : .66), h = H * (sm ? .24 : .27), idle = useIdle(i + '|' + k, 4500), X = (x: number) => 16 + x * (W - 32);
  const pull = (d: -1 | 0 | 1) => { if (done || ok) return; if (d !== dir) { setK(k + 1); g.no('skewness', 'tail' + i, dir ? 'The hump isn’t the tail. Where is it long and thin?' : 'Left and right look the same!'); return; } setOk(true); sfx((['correct1', 'correct2', 'correct3', 'correct4', 'correct5'] as const)[i]); buzz('light'); g.ok('skewness', 'tail' + i, ['Negative skew', 'No skew: 0', 'Positive skew'][dir + 1]); p((i + 1) / 5); after(850, () => { setOk(false); setI(i + 1); }); };
  const pts = Array.from({ length: 71 }, (_, j) => j / 70);
  return <><Back W={W} H={H}><Path d={`M${X(0)} ${base}` + pts.map(x => `L${X(x).toFixed(1)} ${(base - f(x) * h).toFixed(1)}`).join('') + `L${X(1)} ${base}Z`} fill={ok ? GN : '#A8743A'} />{!done && pts.filter((x, j) => j % 3 === 0 && f(x) > .12).map(x => <Path key={x} d={`M${X(x) - 3} ${base - f(x) * h}l${3 + dir * 3} -15l${3 - dir * 3} 15`} fill={ok ? '#0E6B41' : '#6E4720'} />)}<Rect x={0} y={base} width={W} height={7} fill="#C9A35F" /></Back>
    <Say c={DK} hi={RD} s={done ? '**Skewness** says which side has the longer tail. Right: positive. Left: negative. Even: zero.' : `${name}. Grab it by its **long tail**! Which side?`} />
    {!done && <At x={W / 2 + dir * W * .2} y={base - h * (dir ? .72 : 1) - (dir ? 0 : 26)} w={80} h={80}><Pop key={i}><Emo e={e} s={sm ? 44 : 58} /></Pop></At>}
    {!done && <View style={{ position: 'absolute', left: 14, right: 14, bottom: 20, flexDirection: 'row', gap: 10 }}>{([[-1, 'Left tail'], [0, 'No tail'], [1, 'Right tail']] as const).map(([d, s]) => <Pressable key={d} testID={`tail-${d + 1}`} accessibilityRole="button" accessibilityLabel={s} onPress={() => pull(d)} style={{ flex: 1, height: 62, borderRadius: 19, backgroundColor: d ? '#fff' : YL, borderBottomWidth: 6, borderColor: '#0002', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={W < 350 ? 15 : 17} c={DK}>{s}</T></Pressable>)}</View>}
    {idle && !done && k > 0 && <Hand x={W * (.5 + dir * .32)} y={H - 52} />}{done && <Go s="Monster days" on={on} />}</>;
}
const RUN = 46, DAY = (() => { const r = rnd(12); return Array.from({ length: RUN }, (_, i) => { const n = () => { let v = 0; for (let j = 0; j < 12; j++) v += r(); return v - 6; }; return [n() * .9, [7, 17, 24, 33, 41].includes(i) ? (i % 2 ? 4.2 : -4.2) : n() * .42]; }); })();
/** Two share prices scroll by. Same spread, but one has monsters. Tap a line whenever a monster jumps out. */
function Whack({ g, W, H, on, p }: S) {
  const [t, setT] = useState(0), [hit, setHit] = useState<number[]>([]), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, ys = [H * (sm ? .44 : .41), H * (sm ? .71 : .69)], u = H * (sm ? .0235 : .025), SH = 14, end = t >= RUN - 2;
  useEffect(() => { if (st || end) return; const id = setInterval(() => setT(v => v + 1), 330); return () => clearInterval(id); }, [st, end]);
  useEffect(() => { if (Math.abs(DAY[Math.min(t, RUN - 1)][1]) > 3 && !st) { sfx('hit'); buzz('light'); } p(Math.min(.7, t / RUN)); if (end && !st) { setSt(1); } }, [t]);
  const X = (i: number) => W - 30 - (t - i) * (W - 50) / SH, view = DAY.map((_, i) => i).filter(i => i <= t && i > t - SH - 1);
  const tap = () => { const i = view.find(j => Math.abs(DAY[j][1]) > 3 && !hit.includes(j)); if (i === undefined) { g.tip('Wait for a monster day!'); return; } setHit([...hit, i]); sfx('match'); buzz('medium'); };
  const say = (b: number) => { if (st !== 1) return; if (b === 1) { g.ok('kurtosis', 'which', `Quiet, quiet, quiet … BOOM!`); setSt(2); p(1); sfx('gem'); } else g.no('kurtosis', 'which', 'That one is never calm, but never wild either.'); };
  return <><Back W={W} H={H}>{[0, 1].map(b => <React.Fragment key={b}><Rect x={12} y={ys[b] - 5.4 * u} width={W - 24} height={10.8 * u} rx={18} fill="#22180A" /><Line x1={20} x2={W - 20} y1={ys[b]} y2={ys[b]} stroke="#5D4727" strokeWidth={2} /><Path d={view.map((i, j) => `${j ? 'L' : 'M'}${X(i).toFixed(1)} ${(ys[b] - DAY[i][b] * u).toFixed(1)}`).join('')} stroke={b ? '#FF8A5C' : '#7FD6FF'} strokeWidth={4} fill="none" strokeLinejoin="round" />{b === 1 && view.filter(i => Math.abs(DAY[i][1]) > 3).map(i => <Circle key={i} cx={X(i)} cy={ys[1] - DAY[i][1] * u} r={hit.includes(i) ? 13 : 9} fill={hit.includes(i) ? GN : RD} />)}</React.Fragment>)}</Back>
    <Say c={DK} hi={RD} s={st > 1 ? 'High **kurtosis**: mostly calm, now and then a monster. A bell has 3. Danger hides in the tails!' : st ? 'Both had the same spread! Which one has the **heavier tails**?' : 'Two shares, day by day. **Tap the lower one** whenever a monster day jumps out!'} />
    <At x={46} y={ys[0] - 5.4 * u + 16} w={70} h={26}><T w="h" s={16} c="#7FD6FF">Calma</T></At><At x={46} y={ys[1] - 5.4 * u + 16} w={70} h={26}><T w="h" s={16} c="#FF8A5C">Wilda</T></At>{!st && <Pressable testID="wilda" accessibilityRole="button" accessibilityLabel="Whack Wilda" onPress={tap} style={{ position: 'absolute', left: 12, right: 12, top: ys[1] - 5.4 * u, height: 10.8 * u, zIndex: 8 }} />}
    {!st && <At x={W / 2} y={ys[1] + 5.4 * u + 24} w={W} h={36}><Lab s={`Monsters caught: ${hit.length}`} size={16} /></At>}{st === 1 && [0, 1].map(b => <Pressable key={b} testID={'share-' + b} accessibilityRole="button" accessibilityLabel={b ? 'Wilda' : 'Calma'} onPress={() => say(b)} style={{ position: 'absolute', left: 12, right: 12, top: ys[b] - 5.4 * u, height: 10.8 * u, zIndex: 9, borderRadius: 18, borderWidth: 4, borderColor: YL }} />)}
    <Burst x={W / 2} y={ys[1]} k={st > 1 ? 1 : 0} />{st > 1 && <Go s="One recipe for all" on={on} />}</>;
}
const POT: [string, string, string][] = [['2', 'Width', '↔️'], ['3', 'Lean', '🦔'], ['4', 'Tails', '👹']];
/** Moments: hand each power its job. */
function Powers({ g, W, H, p }: S) {
  const [put, setPut] = useState<Record<number, boolean>>({}), sm = H < 600, z = Math.min(sm ? 74 : 92, W * .25), y1 = H * (sm ? .46 : .43), y2 = H * (sm ? .82 : .78), n = Object.keys(put).length, done = n === 3, X = (i: number) => W * (.2 + i * .3), order = [1, 2, 0], idle = useIdle(n, 4200), next = [0, 1, 2].find(i => !put[i]) ?? 0, from = (i: number) => X(order.indexOf(i));
  const drop = (i: number, x: number, y: number) => { const j = [0, 1, 2].find(q => Math.abs(X(q) - x) < z * .6 && Math.abs(y1 - y) < z * .8); if (j === undefined) return false; if (j !== i) { g.no('moment', 'pow' + i, ['Power 2 is the variance: how wide?', 'Power 3 keeps the sign: which side?', 'Power 4 makes far values gigantic!'][i]); return false; } setPut({ ...put, [i]: true }); sfx((['correct2', 'correct3', 'correct4'] as const)[n]); buzz('light'); g.ok('moment', 'pow' + i, ['Power 2: the variance!', 'Power 3: the skewness!', 'Power 4: the kurtosis!'][i]); p((n + 1) / 3); return true; };
  return <><Say c={DK} hi={RD} s={done ? 'Distance from the middle, raised to a power, on average: a **moment**. The second one is the variance!' : 'Take each distance from the middle **to a power**, then average. Which power measures what?'} />
    {POT.map(([, s, e], i) => <At key={s} x={X(i)} y={y1} w={z + 14} h={z * 1.6}><View style={{ width: z + 6, height: z * 1.5, borderRadius: 20, backgroundColor: put[i] ? '#D9F3E4' : '#fff', borderWidth: 3, borderColor: put[i] ? GN : '#D8C3A0', borderStyle: put[i] ? 'solid' : 'dashed', alignItems: 'center', justifyContent: 'space-between', padding: 8 }}><Emo e={e} s={z * .38} /><T w="h" s={18} c={DK}>{s}</T><View style={{ height: z * .42 }} /></View></At>)}
    {POT.map(([q], i) => <Drag key={q} id={'pow-' + q} label={`Power ${q}`} x={put[i] ? X(i) : from(i)} y={put[i] ? y1 + z * .5 : y2} w={z * .9} h={z * .7} dis={put[i]} onDrop={(x, y) => drop(i, x, y)}><View style={{ width: z * .86, height: z * (put[i] ? .5 : .66), borderRadius: 15, backgroundColor: [BL, '#A34BC9', RD][i], borderBottomWidth: put[i] ? 0 : 5, borderColor: '#0003', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={put[i] ? 19 : 24} c="#fff">{`x${['²', '³', '⁴'][i]}`}</T></View></Drag>)}
    {idle && !done && <Hand x={from(next)} y={y2} dx={X(next) - from(next)} dy={y1 - y2} />}<Burst x={W / 2} y={y1} k={done ? 1 : 0} r={150} n={22} />{done && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Tail, Whack, Powers];
