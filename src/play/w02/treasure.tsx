import React, { useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Emo, Go, Hand, Move, P, Pop, Say, T, buzz, sfx, to, useAfter, useIdle, useVal } from '../kit';

/* A pirate map. Your pirate always walks across first and then up or down, just like a coordinate says. Later the crew itself becomes a scatter plot. */
const DIG: { p: [number, number]; say: string; got: string }[] = [
  { p: [3, 2], say: 'Treasure at **(3, 2)**. First number: **across**. Second: **up**. Tap the spot!', got: '💰' },
  { p: [1, 4], say: '**(1, 4)**. Careful, not (4, 1)!', got: '👑' },
  { p: [-4, 3], say: '**(−4, 3)**. A minus on x means **left**.', got: '💎' },
  { p: [-2, -3], say: '**(−2, −3)**. A minus on y means **down**.', got: '🗝️' },
  { p: [0, -4], say: '**(0, −4)**. Zero steps across!', got: '🏺' },
];
const nn = (n: number) => String(n).replace('-', '−');
const wrong = (p: number[], q: number[]) => (p[0] === q[1] && p[1] === q[0] ? 'Swapped! Across comes first, then up.' : p[0] === q[0] ? `Across is right! Now go to ${nn(q[1])} on the way ${q[1] < 0 ? 'down' : 'up'}.` : p[1] === q[1] ? `Height is right! Across should be ${nn(q[0])}.` : `You dug at (${nn(p[0])}, ${nn(p[1])}).`);

export function Treasure({ g, W, H }: P) {
  const [i, setI] = useState(0), [holes, setHoles] = useState<number[][]>([]), [got, setGot] = useState<number[]>([]), [miss, setMiss] = useState(0), [busy, setBusy] = useState(false), [b, setB] = useState(0), x = useVal(), y = useVal(), [at, setAt] = useState([0, 0]), after = useAfter(), idle = useIdle(i + '|' + holes.length), D = DIG[i];
  const S = Math.min(W - 26, H * .62, 420), x0 = (W - S) / 2, y0 = H * .19, u = S / 11, X = (n: number) => x0 + (n + 5.5) * u, Y = (n: number) => y0 + (5.5 - n) * u;
  if (!D) return <Crew g={g} W={W} H={H} />;
  const dig = (px: number, py: number) => {
    if (busy) return; const q = [Math.max(-5, Math.min(5, Math.round(px / u - 5.5))), Math.max(-5, Math.min(5, Math.round(5.5 - py / u)))]; setBusy(true); sfx('tap'); buzz('light');
    to(x, q[0], Math.abs(q[0] - at[0]) * 70 + 90, { native: false, ease: Easing.linear, then: () => to(y, q[1], Math.abs(q[1] - at[1]) * 70 + 90, { native: false, ease: Easing.linear, then: () => {
      setAt(q); sfx('hit'); buzz('medium');
      if (q[0] === D.p[0] && q[1] === D.p[1]) { setGot(s => [...s, i]); setB(k => k + 1); g.ok('coordinates', 'dig' + i, i === 1 ? 'Across 1, up 4. Order matters!' : `Found it at (${nn(q[0])}, ${nn(q[1])})!`); g.prog((i + 1) * .13); after(1500, () => { setI(i + 1); setMiss(0); setHoles([]); setBusy(false); }); }
      else { setHoles(h => [...h, q]); setMiss(m => m + 1); g.no('coordinates', 'dig' + i, wrong(q, D.p)); setBusy(false); }
    } }) });
  };
  return <>
    <Back W={W} H={H}><Rect x={x0 - 8} y={y0 - 8} width={S + 16} height={S + 16} rx={22} fill="#F2DDAE" /><Path d={`M${X(-4.6)} ${Y(1)}q${u * 2} ${-u * 5} ${u * 5} ${-u * 3}t${u * 4} ${u * 2.4}q0 ${u * 4}-${u * 3.4} ${u * 5}t-${u * 4.4}-${u}t-${u * 1.2}-${u * 3.4}z`} fill="#A9CF86" /><Path d={`M${X(-4)} ${Y(.6)}q${u * 1.8} ${-u * 4} ${u * 4} ${-u * 2.2}t${u * 3} ${u * 2}q0 ${u * 3}-${u * 2.6} ${u * 4}z`} fill="#BBDD99" />
      {Array.from({ length: 11 }, (_, k) => k - 5).map(n => <G key={n}><Path d={`M${X(n)} ${Y(5)}V${Y(-5)}M${X(-5)} ${Y(n)}H${X(5)}`} stroke="#8A5627" strokeWidth={n === 0 ? 4.5 : 1} opacity={n === 0 ? .9 : .28} strokeLinecap="round" /></G>)}{holes.map((h, k) => <Circle key={k} cx={X(h[0])} cy={Y(h[1])} r={u * .32} fill="#5E3820" />)}{miss > 1 && <Path d={`M${X(0)} ${Y(0)}H${X(D.p[0])}V${Y(D.p[1])}`} stroke="#C2272D" strokeWidth={5} strokeDasharray="4 9" fill="none" strokeLinecap="round" />}</Back>
    <Say c="#fff" hi="#FFE27A" s={D.say} />
    {[-4, -2, 2, 4].map(n => <React.Fragment key={n}><At x={X(n)} y={Y(0) + 13} w={30} h={20}><T w="h" s={14} c="#6B3F15">{nn(n)}</T></At><At x={X(0) - 14} y={Y(n)} w={30} h={20}><T w="h" s={14} c="#6B3F15">{nn(n)}</T></At></React.Fragment>)}<At x={X(5) - 4} y={Y(0) - 13} w={24} h={20}><T w="h" s={16} c="#C2272D">x</T></At><At x={X(0) + 13} y={Y(5) + 3} w={24} h={20}><T w="h" s={16} c="#C2272D">y</T></At>
    {got.map(k => <At key={k} x={X(DIG[k].p[0])} y={Y(DIG[k].p[1])} w={50} h={50}><Pop><Emo e={DIG[k].got} s={u * .86} /></Pop></At>)}
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -27, top: -43, zIndex: 8, transform: [{ translateX: x.interpolate({ inputRange: [-5, 5], outputRange: [X(-5), X(5)] }) }, { translateY: y.interpolate({ inputRange: [-5, 5], outputRange: [Y(-5), Y(5)] }) }] }}><Emo e="🏴‍☠️" s={38} /></Animated.View>
    <View testID="island" style={{ position: 'absolute', left: x0, top: y0, width: S, height: S, zIndex: 10 }}><Touch dis={busy} onAt={(px, py, st) => st && dig(px, py)} /></View>
    <Burst x={X(D.p[0])} y={Y(D.p[1])} k={b} /><At x={W / 2} y={y0 + S + 40} w={W} h={50}><View style={{ flexDirection: 'row', gap: 6 }}>{DIG.map((d, k) => <View key={k} style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: 'rgba(0,0,0,.2)', alignItems: 'center', justifyContent: 'center' }}>{got.includes(k) && <Pop><Emo e={d.got} s={27} /></Pop>}</View>)}</View></At>
    {idle && !busy && (i === 0 || miss > 0) && <Hand x={X(D.p[0])} y={Y(D.p[1])} />}
  </>;
}
/** The whole crew on one picture: across = years at sea, up = gold. */
const CREW: [string, number, number][] = [['👨‍🦰', 1, 1], ['👩', 4, 3], ['🧔', 6, 5]];
const REST = [[2, 2], [3, 2], [5, 4], [7, 6], [8, 6], [9, 8], [7, 5], [2, 8]];
function Crew({ g, W, H }: P) {
  const [n, setN] = useState(0), [all, setAll] = useState(false), [done, setDone] = useState(false), [bad, setBad] = useState<number[] | null>(null), [b, setB] = useState(0), [hit, setHit] = useState([0, 0]), S = Math.min(W - 60, H * .52, 380), x0 = (W - S) / 2 + 12, y0 = H * .22, u = S / 10, X = (v: number) => x0 + v * u, Y = (v: number) => y0 + S - v * u, c = CREW[n], after = useAfter(), idle = useIdle(n + '|' + all);
  const tap = (px: number, py: number) => {
    const q = [Math.max(0, Math.min(10, px / u)), Math.max(0, Math.min(10, (S - py) / u))];
    if (!all) { if (!c) return; const r = q.map(Math.round); if (r[0] === c[1] && r[1] === c[2]) { setHit(r); setBad(null); setB(k => k + 1); setN(n + 1); g.prog(.65 + (n + 1) * .07); if (n === 2) { g.ok('scatter-plot', 'plot2', 'One pirate, one dot!'); after(900, () => { setAll(true); sfx('levelup'); }); } else g.ok('scatter-plot', 'plot' + n, 'One pirate, one dot!'); } else { setBad(r); g.no('scatter-plot', 'plot' + n, r[0] === c[2] && r[1] === c[1] ? 'Swapped! Years go across, gold goes up.' : `Across to ${c[1]}, then up to ${c[2]}.`); } return; }
    if (done) return; if (Math.hypot(q[0] - 2, q[1] - 8) < 1.3) { setDone(true); setHit([2, 8]); setB(k => k + 1); g.ok('scatter-plot', 'odd', 'Only 2 years, but 8 gold? Suspicious!'); g.prog(1); } else g.no('scatter-plot', 'odd', 'Look for the dot far away from all the others.');
  };
  return <><Back W={W} H={H}><Rect x={x0 - 46} y={y0 - 16} width={S + 66} height={S + 66} rx={22} fill="#FFF6DD" />{Array.from({ length: 11 }, (_, k) => <Path key={k} d={`M${X(k)} ${Y(0)}V${Y(10)}M${X(0)} ${Y(k)}H${X(10)}`} stroke="#8A5627" strokeWidth={k ? 1 : 4} opacity={k ? .2 : 1} />)}{done && <Path d={`M${X(.3)} ${Y(.2)}L${X(9.6)} ${Y(8.2)}`} stroke="#12A862" strokeWidth={7} strokeLinecap="round" opacity={.5} />}{all && REST.map(([a, q], k) => <Circle key={k} cx={X(a)} cy={Y(q)} r={9} fill={done && a === 2 && q === 8 ? '#C2272D' : '#1B93E6'} />)}{bad && <Path d={`M${X(bad[0]) - 7} ${Y(bad[1]) - 7}l14 14m0-14l-14 14`} stroke="#FF7F1F" strokeWidth={5} strokeLinecap="round" />}</Back>
    <Say hi="#FFE27A" s={done ? 'A **scatter plot**: every example is a dot. Patterns and oddballs jump out!' : all ? 'More years, more gold. **Tap the pirate** who breaks the pattern!' : c ? `**${c[1]}** ${c[1] === 1 ? 'year' : 'years'} at sea, **${c[2]}** gold. Put this pirate on the chart!` : 'Here comes the whole crew…'} />
    {CREW.slice(0, n).map(([e, a, q]) => <At key={e} x={X(a)} y={Y(q)} w={40} h={40}><Pop><Emo e={e} s={24} /></Pop></At>)}{[2, 4, 6, 8].map(k => <React.Fragment key={k}><At x={X(k)} y={Y(0) + 14} w={30} h={20}><T w="h" s={14} c="#6B3F15">{k}</T></At><At x={X(0) - 14} y={Y(k)} w={30} h={20}><T w="h" s={14} c="#6B3F15">{k}</T></At></React.Fragment>)}<At x={X(5)} y={Y(0) + 35} w={S} h={24}><T w="h" s={16} c="#C2272D">years at sea →</T></At><At x={x0 - 32} y={Y(5)} w={150} h={24} style={{ transform: [{ rotate: '-90deg' }] }}><T w="h" s={16} c="#C2272D">gold →</T></At>
    <View testID="chart" style={{ position: 'absolute', left: x0 - 10, top: y0 - 10, width: S + 20, height: S + 20, zIndex: 10 }}><Touch onAt={(x, y, st) => st && tap(x - 10, y - 10)} /></View>
    {c && !all && <At x={W / 2} y={y0 + S + 92} w={W} h={70}><Move kind="bob"><Pop key={n}><Emo e={c[0]} s={54} /></Pop></Move></At>}<Burst x={X(hit[0])} y={Y(hit[1])} k={b} />{idle && c && !all && n === 0 && <Hand x={X(c[1])} y={Y(c[2])} />}{idle && all && !done && <Hand x={X(2)} y={Y(8)} />}{done && <Go s="Finish" on={() => g.end()} />}</>;
}
