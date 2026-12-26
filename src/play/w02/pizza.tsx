import React, { useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, Move, P, Pop, Say, T, buzz, sfx, to, useAfter, useIdle, useVal } from '../kit';

/* A pizzeria. Customers order in fractions, percents and decimals; you cut the pie, then slide the right slices onto the plate. All three are the same pizza. */
type Order = { who: string; s: string; n: number; d: number; c: string; say: string; why: string };
const ORDERS: Order[] = [
  { who: '👩‍🦰', s: '1/2', n: 1, d: 2, c: 'fraction', say: '“**One half**, please!” Chop, then tap slices to serve.', why: '1 of 2 equal pieces. That’s a fraction!' },
  { who: '👮', s: '3/4', n: 3, d: 4, c: 'fraction', say: '“**3/4**!” Cut into 4, serve 3.', why: 'Bottom: how many cuts. Top: how many you serve.' },
  { who: '🧔', s: '50%', n: 1, d: 2, c: 'percent', say: '“**50%** of a pizza.” Per cent = out of **100**.', why: '50 out of 100 is one half!' },
  { who: '👵', s: '25%', n: 1, d: 4, c: 'percent', say: '“Just **25%** for me, dear.”', why: '25 out of 100 = 1/4.' },
  { who: '🤖', s: '0.75', n: 3, d: 4, c: 'percent', say: '“ORDER: **0.75** PIZZA.” Computers talk in decimals.', why: '0.75 = 75% = 3/4. Three ways to say it!' },
  { who: '🧑‍🎤', s: '5/8', n: 5, d: 8, c: 'fraction', say: '“**5/8**, I’m hungry!”', why: 'Eight cuts, five slices. Pizza master!' },
];
const CUTS = [1, 2, 4, 8];
const pol = (r: number, t: number, c: number) => [c + Math.cos(t) * r, c + Math.sin(t) * r];
const wedge = (c: number, r: number, i: number, n: number) => { if (n === 1) return `M${c - r} ${c}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`; const a = -Math.PI / 2 + i / n * 2 * Math.PI, b = a + 2 * Math.PI / n, [x, y] = pol(r, a, c), [p, q] = pol(r, b, c); return `M${c} ${c}L${x} ${y}A${r} ${r} 0 ${n === 2 ? 1 : 0} 1 ${p} ${q}z`; };
/** One slice with cheese, crust and its share of toppings. */
const Slice = ({ S, i, n }: { S: number; i: number; n: number }) => { const c = S / 2, r = S / 2 - 3, m = -Math.PI / 2 + (i + .5) / n * 2 * Math.PI, tops = n === 1 ? Array.from({ length: 8 }, (_, k) => pol(r * (k % 2 ? .62 : .4), k * .785, c)) : n === 2 ? [-.9, -.3, .3, .9].map((d, k) => pol(r * (k % 2 ? .62 : .42), m + d, c)) : n === 4 ? [-.4, .4].map((d, k) => pol(r * (k ? .62 : .5), m + d, c)) : [pol(r * .58, m, c)]; return <><Path d={wedge(c, r, i, n)} fill="#D98A35" stroke="#FFF3DC" strokeWidth={n > 1 ? 3 : 0} strokeLinejoin="round" /><Path d={wedge(c, r * .86, i, n)} fill="#FFD25E" />{tops.map(([x, y], k) => <G key={k}><Circle cx={x} cy={y} r={S * .046} fill="#D6402F" /><Circle cx={x - 2} cy={y - 2} r={S * .014} fill="#F2897C" /></G>)}</>; };

export function Pizza({ g, W, H }: P) {
  const [i, setI] = useState(0), [cut, setCut] = useState(0), [on, setOn] = useState<number[]>([]), [miss, setMiss] = useState(0), [burst, setBurst] = useState(0), [done, setDone] = useState(false), after = useAfter(), go = useVal(), knife = useVal(), o = ORDERS[i], n = CUTS[cut], S = Math.min(W * .56, H * .33, 240), py = H * .47, idle = useIdle(i + '-' + cut + on.length, 4500), ok = !!o && on.length / n === o.n / o.d;
  const chop = () => { if (done) return; sfx('hit'); buzz('medium'); knife.setValue(0); to(knife, 1, 260, { ease: Easing.out(Easing.quad) }); setOn([]); setCut((cut + 1) % CUTS.length); };
  const pick = (k: number) => { if (done) return; if (n === 1) { g.tip('Chop it first! Tap the knife.'); return; } sfx(on.includes(k) ? 'tap' : 'select'); buzz('pick'); setOn(on.includes(k) ? on.filter(x => x !== k) : [...on, k]); };
  const serve = () => {
    if (done || !on.length) { g.tip('Tap some slices first.'); return; }
    if (!ok) { setMiss(miss + 1); const have = on.length / n, want = o.n / o.d; g.no(o.c, 'order' + i, miss ? `Cut into ${o.d}, then give ${o.n}.` : have > want ? 'That’s too much pizza!' : 'I ordered more than that!'); return; }
    setDone(true); g.ok(o.c, 'order' + i, o.why); setBurst(b => b + 1); g.prog((i + 1) / ORDERS.length); to(go, 1, 700, { d: 1150, ease: Easing.in(Easing.quad), then: () => { setI(i + 1); setCut(0); setOn([]); setMiss(0); setDone(false); go.setValue(0); } });
  };
  if (!o) return <Bar3 g={g} W={W} H={H} />;
  return <>
    <Kitchen W={W} H={H} y={py + S * .62} />
    <Say c="#6B1F12" hi="#C2272D" s={o.say} />
    <At x={W * .16} y={py - S * .1} w={90} h={150} z={6}><Pop key={i}><Move kind="bob" ms={1300} amt={4}><Emo e={o.who} s={58} /></Move></Pop><View style={{ backgroundColor: '#fff', borderRadius: 11, paddingHorizontal: 11, paddingVertical: 4, marginTop: 2, transform: [{ rotate: '-3deg' }], borderBottomWidth: 4, borderColor: '#E3C9A8' }}><T w="h" s={24} c="#C2272D">{o.s}</T></View></At>
    <Animated.View style={{ position: 'absolute', left: W * .6 - S / 2, top: py - S / 2, width: S, height: S, transform: [{ translateX: go.interpolate({ inputRange: [0, 1], outputRange: [0, -W] }) }] }}>
      <Svg width={S} height={S} style={{ position: 'absolute' }}><Circle cx={S / 2} cy={S / 2} r={S / 2 - 1} fill="#B98A5E" /><Circle cx={S / 2} cy={S / 2} r={S / 2 - 6} fill="#CFA377" /></Svg>
      {Array.from({ length: n }, (_, k) => { const out = on.includes(k), m = -Math.PI / 2 + (k + .5) / n * 2 * Math.PI, d = out ? S * .075 : 0, [bx, by] = n === 1 ? [S / 2, S / 2] : pol(S * .3, m, S / 2), w = n === 8 ? S * .27 : n === 4 ? S * .4 : S * .5; return <React.Fragment key={n + '-' + k}><View pointerEvents="none" style={{ position: 'absolute', left: Math.cos(m) * d, top: Math.sin(m) * d, opacity: done && !out ? .28 : 1 }}><Svg width={S} height={S}><Slice S={S} i={k} n={n} />{out && <Path d={wedge(S / 2, S / 2 - 3, k, n)} fill="none" stroke="#12A862" strokeWidth={6} strokeLinejoin="round" />}</Svg></View><Pressable testID={'slice-' + k} accessibilityRole="button" accessibilityLabel={`Slice ${k + 1} of ${n}${out ? ', served' : ''}`} onPress={() => pick(k)} style={{ position: 'absolute', left: bx - w / 2, top: by - w / 2, width: w, height: w, zIndex: 5 }} /></React.Fragment>; })}
    </Animated.View>
    <At x={W * .6} y={py + S * .62 + 22} w={W * .7} h={44} z={7}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><T w="h" s={25} c="#fff">{on.length}/{n}</T>{(done || (miss > 0 && on.length > 0)) && <Pop><T w="h" s={20} c="#FFE27A">= {+(on.length / n * 100).toFixed(1)}%{done ? ` = ${on.length / n}` : ''}</T></Pop>}</View></At>
    <Burst x={W * .6} y={py} k={burst} r={S * .6} />
    <View style={{ position: 'absolute', left: 20, right: 20, bottom: 18, flexDirection: 'row', gap: 12 }}><Pressable testID="chop" accessibilityRole="button" accessibilityLabel={`Chop. Now ${n} pieces`} onPress={chop} style={{ flex: 1 }}><Animated.View style={{ height: 70, borderRadius: 22, backgroundColor: '#fff', borderBottomWidth: 7, borderColor: '#D9B48A', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', transform: [{ translateY: knife.interpolate({ inputRange: [0, .4, 1], outputRange: [0, 9, 0] }) }] }}><Emo e="🔪" s={32} /><T w="h" s={18} c="#6B1F12">Chop!</T></Animated.View></Pressable>
      <Pressable testID="serve" accessibilityRole="button" accessibilityLabel="Serve" onPress={serve} style={{ flex: 1.3 }}><View style={{ height: 70, borderRadius: 22, backgroundColor: on.length ? '#12A862' : '#A9C9B4', borderBottomWidth: 7, borderColor: on.length ? '#0B7443' : '#8FB29B', alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}><Emo e="🛎️" s={32} /><T w="h" s={20} c="#fff">Serve</T></View></Pressable></View>
    {idle && !done && (n < o.d || n > o.d ? <Hand x={W * .26} y={H - 60} /> : on.length < o.n ? <Hand x={W * .6 + S * .2} y={py} /> : <Hand x={W * .72} y={H - 60} />)}
  </>;
}
const Kitchen = ({ W, H, y }: { W: number; H: number; y: number }) => <Back W={W} H={H}>{Array.from({ length: 9 }, (_, r) => Array.from({ length: Math.ceil(W / 52) }, (_, c) => <Rect key={r + '-' + c} x={c * 52 + 2} y={76 + r * 52} width={48} height={48} rx={7} fill="#FFE2CF" opacity={(r + c) % 2 ? .8 : .35} />))}<Rect x={0} y={y} width={W} height={H} fill="#A33A22" /><Rect x={0} y={y} width={W} height={10} fill="#7E2814" /></Back>;

/** One battery, three languages: tap the ones that say the same as three quarters. */
const SAME: [string, boolean][] = [['75%', true], ['0.34', false], ['3/4', true], ['7.5%', false], ['0.75', true], ['4/3', false]];
function Bar3({ g, W, H }: P) {
  const [on, setOn] = useState<string[]>([]), [no, setNo] = useState<string[]>([]), fill = useVal(), win = on.length === 3, w = Math.min(W - 70, 290);
  const tap = (s: string, ok: boolean) => { if (on.includes(s) || no.includes(s)) return; if (!ok) { setNo([...no, s]); g.no('percent', 'same', s === '4/3' ? '4/3 is more than one whole!' : s === '7.5%' ? '7.5% is only a sliver.' : '0.34 is about a third.'); return; } const n = [...on, s]; setOn(n); to(fill, n.length / 3, 420, { native: false }); if (n.length === 3) { g.ok('percent', 'same', 'Same amount, three outfits!'); g.prog(1); } else { sfx('match'); buzz('ok'); } };
  return <><Kitchen W={W} H={H} y={H * .9} /><Say c="#6B1F12" hi="#C2272D" s={win ? '**3/4 = 75% = 0.75**. In ML, a model that is 75% right scores 0.75.' : 'Charge the oven to **three quarters**. Tap the 3 that mean the same!'} />
    <At x={W / 2} y={H * .27} w={w + 20} h={86}><View style={{ width: w, height: 70, borderRadius: 20, borderWidth: 7, borderColor: '#6B1F12', backgroundColor: '#fff', padding: 5 }}><Animated.View style={{ height: 46, borderRadius: 9, backgroundColor: win ? '#12A862' : '#FFC21A', width: fill.interpolate({ inputRange: [0, 1], outputRange: [0, (w - 24) * .75] }) }} /></View><View style={{ position: 'absolute', right: 0, width: 11, height: 28, borderRadius: 4, backgroundColor: '#6B1F12' }} /></At>
    <View style={{ position: 'absolute', left: 24, right: 24, top: H * .38, flexDirection: 'row', flexWrap: 'wrap', gap: 13, justifyContent: 'center' }}>{SAME.map(([s, ok], k) => <Pop key={s} d={k * 70}><Pressable testID={ok ? 'same-ok-' + k : 'same-no-' + k} accessibilityRole="button" accessibilityLabel={s} onPress={() => tap(s, ok)}><View style={{ width: (W - 48 - 13) / 2 - 1, height: Math.min(78, H * .13), borderRadius: 22, backgroundColor: on.includes(s) ? '#12A862' : '#fff', borderBottomWidth: 7, borderColor: on.includes(s) ? '#0B7443' : '#E3C9A8', opacity: no.includes(s) ? .35 : 1, alignItems: 'center', justifyContent: 'center' }}><T w="h" s={29} c={on.includes(s) ? '#fff' : '#6B1F12'}>{s}</T></View></Pressable></Pop>)}</View>
    {win && <Go s="Finish" on={() => g.end()} />}</>;
}
