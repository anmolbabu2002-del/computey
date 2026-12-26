import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Emo, Go, Hand, Move, P, Pop, Say, T, buzz, sfx, to, useAfter, useIdle, useVal } from '../kit';

/* A frog hops along a river of lily pads. Left of zero live the negatives; between two pads hide the decimals, and you have to dive into the gap to see them. */
type Leg = { t: number; c: string; say: string; why: string; names: (n: number) => boolean };
const LEGS: Leg[] = [
  { t: 3, c: 'negative-number', say: 'A tasty fly is hiding at **3**. Drag the frog there!', why: 'Three hops right of zero.', names: () => true },
  { t: -2, c: 'negative-number', say: 'Next snack: **−2**. Hop past zero!', why: 'Two hops LEFT of zero: negative two.', names: n => n >= 0 },
  { t: -4, c: 'negative-number', say: 'Now **−4**. No signs this time…', why: 'Left of zero, the numbers count down like a mirror.', names: n => n === 0 },
  { t: 2.5, c: 'decimal', say: 'A fly at **2.5**! It hides in a **gap**. Tap the gap.', why: 'Halfway between 2 and 3.', names: () => true },
  { t: -1.3, c: 'decimal', say: 'Last one: **−1.3**. Which gap?', why: 'Left of −1 by three little hops.', names: () => true },
];
const nice = (x: number) => String(+x.toFixed(1)).replace('-', '−');

export function Frog({ g, W, H }: P) {
  const [i, setI] = useState(0), [v, setV] = useState<[number, number]>([-5, 5]), [deep, setDeep] = useState(false), [at, setAt] = useState(0), [ate, setAte] = useState(false), [miss, setMiss] = useState(0), [ask, setAsk] = useState(false), [burst, setBurst] = useState(0), after = useAfter(), up = useVal(), cam = useVal(), busy = useRef(false), L = LEGS[i], end = i >= LEGS.length;
  const y = H * .56, m = 26, X = (n: number) => m + (n - v[0]) / (v[1] - v[0]) * (W - 2 * m), step = deep ? .1 : 1, gap = !!L && L.t % 1 !== 0 && !deep, idle = useIdle(i + '|' + at + deep + ask, 4200);
  const zoom = (a: [number, number], b: [number, number], then?: () => void) => { busy.current = true; cam.setValue(0); const id = cam.addListener(e => { const k = e.value; setV([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }); Animated.timing(cam, { toValue: 1, duration: 750, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(() => { cam.removeListener(id); setV(b); busy.current = false; then?.(); }); };
  useEffect(() => { if (L) { setAte(false); setMiss(0); } }, [i]);
  const hop = (n: number) => { const lo = deep ? Math.floor(L.t) : -5, hi = deep ? lo + 1 : 5, q = +(Math.max(lo, Math.min(hi, Math.round(n / step) * step))).toFixed(1); if (q === at) return; setAt(q); sfx('tick'); buzz('pick'); up.setValue(0); to(up, 1, 170, { ease: Easing.linear }); };
  const drop = () => {
    if (!L || ate || busy.current || gap) return;
    if (Math.abs(at - L.t) < .01) {
      setAte(true); setBurst(b => b + 1); g.ok(L.c, 'leg' + i, L.why); g.prog((i + 1) * .16);
      after(1300, () => { const next = () => { setI(i + 1); if (i + 1 === LEGS.length) setAsk(true); }; if (deep) { zoom(v, [-5, 5], () => { setDeep(false); setAt(Math.round(L.t)); next(); }); } else next(); });
    } else if (at !== 0 || deep) { const d = L.t - at; setMiss(miss + 1); g.no(L.c, 'leg' + i, `That’s ${nice(at)}. The fly is further ${d > 0 ? 'right →' : '← left'}`); }
  };
  const dive = (lo: number) => { if (!L || busy.current || !gap) return; if (Math.floor(L.t) === lo) { sfx('whoosh'); setAt(L.t > 0 ? lo : lo + 1); setDeep(true); zoom(v, [lo, lo + 1]); g.tip('Ten little pads between the big ones!'); } else { setMiss(miss + 1); g.no(L.c, 'leg' + i, `${nice(L.t)} is between ${nice(Math.floor(L.t))} and ${nice(Math.floor(L.t) + 1)}.`); } };
  const pads = Array.from({ length: 11 }, (_, k) => k - 5), mini = deep || v[1] - v[0] < 9 ? Array.from({ length: 101 }, (_, k) => +(-5 + k * .1).toFixed(1)).filter(n => n % 1 !== 0 && n >= v[0] - .2 && n <= v[1] + .2) : [], wide = (W - 2 * m) / (v[1] - v[0]), big = Math.min(30, Math.max(13, wide * .42)), small = Math.min(15, wide * .042), frog = deep ? 54 : 46;
  return <>
    <Back W={W} H={H}><Rect x={0} y={0} width={W} height={y - 60} fill="#BFEBD0" /><Circle cx={W * .8} cy={H * .24} r={34} fill="#FFE27A" />{[[.2, .27, 1], [.62, .36, .7]].map(([x, q, k]) => <G key={x} transform={`translate(${W * x} ${H * q}) scale(${k})`} opacity={.85}><Ellipse cx={0} cy={0} rx={46} ry={17} fill="#fff" /><Ellipse cx={-10} cy={-13} rx={24} ry={18} fill="#fff" /><Ellipse cx={18} cy={-9} rx={18} ry={13} fill="#fff" /></G>)}<Path d={`M0 ${y - 88}q${W * .25}-42 ${W * .5} 0t${W * .5} 0V${y}H0z`} fill="#7CCB82" /><Rect x={0} y={y - 62} width={W} height={H} fill="#2B9FC4" /><Rect x={0} y={y - 62} width={Math.max(0, X(0))} height={H} fill="#16476E" opacity={.5} />{[[.07, 1], [.16, .8], [.9, 1.1], [.82, .7]].map(([x, k]) => <G key={x} transform={`translate(${W * x} ${y - 58}) scale(${k})`}><Path d="M0 0q-3-40 4-74M9 2q2-30 12-52" stroke="#3E8E4E" strokeWidth={5} fill="none" strokeLinecap="round" /><Path d="M4-74v-24M21-50v-20" stroke="#8A5627" strokeWidth={10} strokeLinecap="round" /></G>)}{[[.2, .8, '#FF9DB8'], [.74, .76, '#FFD84A'], [.5, .9, '#FF9DB8']].map(([x, q, c]) => <G key={String(x)} transform={`translate(${W * +x} ${H * +q})`}><Ellipse cx={0} cy={6} rx={30} ry={11} fill="#4FC160" /><Path d="M-15 4q-8-16 4-16 0-16 11-18 11 2 11 18 12 0 4 16z" fill={String(c)} /><Circle cx={0} cy={-6} r={5} fill="#fff" /></G>)}{[.7, .8, .9].map((k, j) => <Path key={k} d={`M${W * (.1 + j * .3)} ${H * k}q14-9 28 0t28 0`} stroke="#fff" strokeWidth={4} opacity={.3} fill="none" strokeLinecap="round" />)}
      {mini.map(n => <G key={n}><Ellipse cx={X(n)} cy={y + 6} rx={small} ry={small * .5} fill="#5DBB55" /></G>)}{pads.map(n => <G key={n}><Ellipse cx={X(n)} cy={y + 9} rx={big} ry={big * .5} fill="#1F6E3A" /><Ellipse cx={X(n)} cy={y + 5} rx={big} ry={big * .5} fill={n === 0 ? '#FFD84A' : '#4FC160'} /></G>)}</Back>
    <Say c="#0F3D2A" hi="#C2410C" s={end ? (ask ? 'Two flies! Which number is **bigger**?' : 'Every number has a home: whole, **negative**, or **decimal** in between.') : deep ? `Between ${nice(Math.floor(L.t))} and ${nice(Math.floor(L.t) + 1)}. Find **${nice(L.t)}**!` : L.say} />
    {pads.filter(n => X(n) > 4 && X(n) < W - 4).map(n => <View key={n} pointerEvents="none" style={{ position: 'absolute', left: X(n) - 24, top: y + 24, width: 48 }}><T w="h" s={wide < 32 ? 15 : 18} a="center" c={n === 0 ? '#FFD84A' : '#fff'}>{!L || L.names(n) || miss > 0 || ate ? nice(n) : '?'}</T></View>)}
    {deep && L && [.5].map(k => <View key={k} pointerEvents="none" style={{ position: 'absolute', left: X(Math.floor(L.t) + k) - 24, top: y + 22, width: 48 }}><T w="h" s={14} a="center" c="#CDEFFF">{nice(Math.floor(L.t) + k)}</T></View>)}
    {!end && !gap && <View testID="river" style={{ position: 'absolute', left: 0, top: y - 130, width: W, height: 230 }}><Touch dis={ate} onAt={x => { if (!busy.current) hop(v[0] + (x - m) / (W - 2 * m) * (v[1] - v[0])); }} onEnd={drop} /></View>}
    {gap && pads.slice(0, -1).map(n => <Pressable key={n} testID={'gap-' + n} accessibilityRole="button" accessibilityLabel={`Gap between ${n} and ${n + 1}`} onPress={() => dive(n)} style={{ position: 'absolute', left: X(n), top: y - 50, width: wide, height: 110, zIndex: 12 }}><View style={{ position: 'absolute', left: wide / 2 - 8, top: 46, width: 16, height: 16, borderRadius: 9, backgroundColor: '#fff', opacity: miss > 0 && Math.floor(L.t) === n ? 1 : .32 }} /></Pressable>)}
    {ask ? null : <Animated.View pointerEvents="none" style={{ position: 'absolute', left: X(at) - 40, top: y - 52, width: 80, alignItems: 'center', zIndex: 9, transform: [{ translateY: up.interpolate({ inputRange: [0, .5, 1], outputRange: [0, -26, 0] }) }] }}><Emo e="🐸" s={frog} /></Animated.View>}
    {!end && !gap && !ate && <At x={X(at)} y={y - 78} w={90} h={40} z={10}><View style={{ backgroundColor: '#fff', borderRadius: 13, paddingHorizontal: 11, paddingVertical: 3 }}><T w="h" s={19} c="#0F3D2A">{L.names(Math.round(at)) || miss > 1 || at === 0 ? nice(at) : '?'}</T></View></At>}
    {ate && L && <At x={X(L.t)} y={y - 84} w={60} h={60} z={11}><Pop><Emo e="😋" s={34} /></Pop></At>}<Burst x={L ? X(L.t) : W / 2} y={y - 40} k={burst} />
    {ask && [-4, -1].map((n, k) => <Pressable key={n} testID={n === -1 ? 'big-ok' : 'big-no'} accessibilityRole="button" accessibilityLabel={String(n)} onPress={() => { if (n === -1) { g.ok('negative-number', 'bigger', 'Yes! Further right is always bigger.'); setAsk(false); setBurst(b => b + 1); g.prog(1); } else g.no('negative-number', 'bigger', '−4 is further left, so it’s smaller. Colder!'); }} style={{ position: 'absolute', left: X(n) - 42, top: y - 104, width: 84, alignItems: 'center', zIndex: 12 }}><Move kind="bob" ms={700 + k * 130}><Emo e="🪰" s={38} /></Move><View style={{ backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 4 }}><T w="h" s={23} c="#0F3D2A">{nice(n)}</T></View></Pressable>)}
    {idle && !end && !ate && i < 2 && !gap && <Hand x={X(at)} y={y - 20} dx={(i ? -1 : 1) * wide * 2} dy={0} />}{idle && gap && <Hand x={X(Math.floor(L.t) + .5)} y={y + 6} />}
    {end && !ask && <Go s="Finish" on={() => g.end()} />}
  </>;
}
