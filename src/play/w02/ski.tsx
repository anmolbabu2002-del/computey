import React, { useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, to, useAfter, useIdle, useVal } from '../kit';

/* Draw the slope yourself with one stroke: where you start is the intercept, how you tilt is the slope. Then somebody skis down it, or rides up. */
type R = { a: number; m: number; c: 'slope' | 'intercept'; say: string; why: string; flags?: boolean; eq?: boolean; dots?: number[][] };
const RS: R[] = [
  { a: 6, m: -1, c: 'slope', say: 'Draw a ski run from the hut 🛖 through the **flags**. One stroke!', why: 'Down 1 for every step: slope is −1.', flags: true },
  { a: 1, m: 1, c: 'intercept', say: 'Now a lift! **Start at height 1**, go **up 1** each step.', why: 'Start height 1: that’s the intercept.' },
  { a: 0, m: 2, c: 'slope', say: 'Steeper! Start at **0**, up **2** each step.', why: 'Slope 2 is steep!' },
  { a: 7, m: -.5, c: 'intercept', say: '**y = −½x + 7**. Start at 7, drop a **half** each step.', why: 'You can read a line like a sentence!', eq: true },
  { a: 2, m: .5, c: 'slope', say: 'Last one: no rule, only **data dots**. Draw the line that fits!', why: 'You just fitted a model by hand!', dots: [[.6, 2.7], [1.5, 2.4], [2.4, 3.5], [3.4, 3.4], [4.3, 4.5], [5.4, 4.4]] },
];
const f = (m: number) => ({ '-0.5': '−½', '0.5': '½', '-1.5': '−1½', '1.5': '1½' } as Record<string, string>)[String(m)] ?? String(m).replace('-', '−');
export const line = (a: number, m: number) => `y = ${m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : f(m) + 'x'}${m === 0 ? a : a ? ` + ${a}` : ''}`;

export function Ski({ g, W, H }: P) {
  const [i, setI] = useState(0), R0 = RS[i], [cur, setCur] = useState<{ a: number; m: number } | null>(null), [ride, setRide] = useState(false), [win, setWin] = useState(false), [miss, setMiss] = useState(0), [b, setB] = useState(0), t = useVal(), last = useRef({ a: 0, m: 0 }), after = useAfter(), idle = useIdle(i + '|' + miss + ride);
  const NX = 6, NY = 8, w = W - 74, h = Math.min(H * .56, w * 1.25), x0 = 46, y0 = H * .2, ux = w / NX, uy = h / NY, X = (x: number) => x0 + x * ux, Y = (y: number) => y0 + h - y * uy;
  if (!R0) return <><Snow W={W} H={H} y={H * .7} /><Say c="#153A5B" hi="#C2272D" s="**y = slope × x + intercept**. Two knobs, and you know how to turn both by hand." /><At x={W / 2} y={H * .4} w={W} h={220}><View style={{ alignItems: 'center', gap: 12 }}><Pop><View style={{ backgroundColor: '#C2272D', borderRadius: 20, paddingHorizontal: 24, paddingVertical: 12 }}><T w="h" s={20} c="#fff">slope: how much y climbs per step</T></View></Pop><Pop d={350}><View style={{ backgroundColor: '#1B6FB5', borderRadius: 20, paddingHorizontal: 24, paddingVertical: 12 }}><T w="h" s={20} c="#fff">intercept: where it starts</T></View></Pop><Pop d={700}><Emo e="⛷️" s={64} /></Pop></View></At><Go s="Finish" c="#C2272D" on={() => g.end()} /></>;
  const at = (px: number, py: number, st: boolean) => { if (ride) return; const y = (h - py + 20) / uy, x = px / ux; if (st) { const a = Math.max(0, Math.min(NY, Math.round(y))); last.current = { a, m: 0 }; setCur({ a, m: 0 }); sfx('tick'); return; } if (x < .7) return; const a = last.current.a, m = Math.max(-3, Math.min(3, Math.round((y - a) / x * 2) / 2)); if (m !== last.current.m) { last.current = { a, m }; setCur({ a, m }); sfx('tick'); buzz('pick'); } };
  const end = () => {
    if (ride || !cur) return; const { a, m } = last.current; if (m === 0) { g.tip('Drag across to the right, all in one stroke.'); return; } setRide(true); t.setValue(0); sfx('whoosh');
    to(t, 1, 1100, { native: false, ease: m < 0 ? Easing.in(Easing.quad) : Easing.inOut(Easing.quad), then: () => {
      if (a === R0.a && m === R0.m) { setWin(true); setB(k => k + 1); g.ok(R0.c, 'run' + i, R0.why); g.prog((i + 1) / 5.2); after(1900, () => { setI(i + 1); setCur(null); setRide(false); setWin(false); setMiss(0); }); }
      else { setMiss(k => k + 1); if (a !== R0.a) g.no('intercept', 'run' + i + 'a', `You started at ${a}. Start at ${R0.a}!`); else g.no('slope', 'run' + i + 'm', `Slope ${f(m)}: ${Math.abs(m) > Math.abs(R0.m) ? 'too steep!' : Math.sign(m) !== Math.sign(R0.m) ? 'wrong direction!' : 'too gentle!'}`); after(700, () => { setCur(null); setRide(false); }); }
    } });
  };
  const xe = !cur ? NX : cur.m > 0 ? Math.min(NX, (NY - cur.a) / cur.m) : cur.m < 0 ? Math.min(NX, cur.a / -cur.m) : NX, ye = cur ? cur.a + cur.m * xe : 0, show = miss > 1;
  return <>
    <Snow W={W} H={H} y={Y(0)} /><Back W={W} H={H}>{Array.from({ length: NY + 1 }, (_, k) => <Path key={k} d={`M${X(0)} ${Y(k)}H${X(NX)}`} stroke="#153A5B" strokeWidth={1.500} opacity={.13} />)}{Array.from({ length: NX + 1 }, (_, k) => <Path key={k} d={`M${X(k)} ${Y(0)}V${Y(NY)}`} stroke="#153A5B" strokeWidth={k ? 1.500 : 5} opacity={k ? .13 : 1} strokeLinecap="round" />)}<Path d={`M${X(0)} ${Y(0)}H${X(NX)}`} stroke="#153A5B" strokeWidth={5} strokeLinecap="round" />
      {show && <Path d={`M${X(0)} ${Y(R0.a)}L${X(R0.m > 0 ? Math.min(NX, (NY - R0.a) / R0.m) : NX)} ${Y(R0.m > 0 ? R0.a + R0.m * Math.min(NX, (NY - R0.a) / R0.m) : R0.a + R0.m * NX)}`} stroke="#12A862" strokeWidth={9} strokeDasharray="3 15" strokeLinecap="round" />}
      {cur && <Path d={`M${X(0)} ${Y(cur.a)}L${X(xe)} ${Y(ye)}`} stroke={win ? '#12A862' : '#C2272D'} strokeWidth={9} strokeLinecap="round" />}{cur && cur.m !== 0 && !ride && <G opacity={.85}><Path d={`M${X(1)} ${Y(cur.a + cur.m)}V${Y(cur.a)}H${X(0)}`} stroke="#1B6FB5" strokeWidth={4} fill="none" strokeDasharray="6 5" /></G>}{R0.dots?.map(([x, y], k) => <Circle key={k} cx={X(x)} cy={Y(y)} r={10} fill="#1B6FB5" stroke="#fff" strokeWidth={3} />)}</Back>
    <Say c="#153A5B" hi="#C2272D" s={R0.say} />
    {Array.from({ length: NY + 1 }, (_, k) => <At key={k} x={X(0) - 21} y={Y(k)} w={28} h={22}><T w="h" s={16} c={cur?.a === k ? '#C2272D' : '#153A5B'}>{k}</T></At>)}{R0.flags && <><At x={X(0) + 4} y={Y(6) - 18} w={50} h={44}><Emo e="🛖" s={34} /></At>{[2, 4].map(k => <At key={k} x={X(k) + 8} y={Y(6 - k) - 11} w={50} h={44}><Emo e="🚩" s={30} /></At>)}</>}
    {cur && <At x={X(xe * .55)} y={H * .2 + h + 58} w={W} h={44} style={{ left: 0 }}><View style={{ backgroundColor: '#153A5B', borderRadius: 15, paddingHorizontal: 18, paddingVertical: 6 }}><T w="h" s={23} c="#fff">{line(cur.a, cur.m)}</T></View></At>}
    {ride && cur && <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -32, top: -50, zIndex: 9, transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [X(0), X(xe)] }) }, { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [Y(cur.a), Y(ye)] }) }, { scaleX: cur.m < 0 ? -1 : 1 }] }}><Emo e={cur.m < 0 ? '⛷️' : '🚡'} s={44} style={{ marginTop: cur.m < 0 ? 0 : 24 }} /></Animated.View>}
    <View testID="snow" style={{ position: 'absolute', left: 0, top: y0 - 20, width: W, height: h + 60, zIndex: 10 }}><Touch dis={ride} onAt={(x, y, s) => at(x - x0, y - 0, s)} onEnd={end} /></View><Burst x={X(3)} y={Y(R0.a + 3 * R0.m)} k={b} />
    {idle && !ride && !cur && <Hand x={X(0)} y={Y(R0.a)} dx={3 * ux} dy={-3 * R0.m * uy} />}
  </>;
}
const Snow = ({ W, H, y }: { W: number; H: number; y: number }) => <Back W={W} H={H}><Path d={`M0 ${y}L${W * .22} ${y - 210}l${W * .2} 120 ${W * .26}-170L${W} ${y - 60}V${y}z`} fill="#B9DCF5" /><Path d={`M${W * .22} ${y - 210}l-16 34 14-6 10 12 12-8z M${W * .68} ${y - 260}l-20 44 16-8 14 16 16-12z`} fill="#fff" /><Rect x={0} y={y} width={W} height={H} fill="#fff" />{Array.from({ length: 9 }, (_, i) => <Path key={i} d={`M${W * (i + .5) / 9} ${y + 60 + (i % 3) * 16}l-13 24h26z M${W * (i + .5) / 9} ${y + 46 + (i % 3) * 16}l-10 20h20z`} fill="#4E9A78" />)}{Array.from({ length: 20 }, (_, i) => <Circle key={i} cx={(i * 83) % W} cy={90 + (i * 57) % (y - 90)} r={2 + i % 3} fill="#fff" />)}</Back>;
