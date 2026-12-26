import React, { useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Chip, Drag, Emo, Go, Hand, P, Pop, Say, Shake, T, buzz, sfx, spring, to, useAfter, useIdle, useVal } from '../kit';

/* Chopping wood. The log of a number is how many chops it takes to get down to 1. Then the log ruler squeezes an ant and a mountain onto one poster. */
type Wood = { n: number; b: number; guess?: number[]; say: string; why: string };
const WOOD: Wood[] = [
  { n: 1000, b: 10, say: 'This axe cuts numbers **by 10**. Chop 1000 down to **1**!', why: '3 chops. So log₁₀(1000) = 3!' },
  { n: 8, b: 2, guess: [2, 3, 4], say: 'New axe: **÷2**. How many chops to get from **8** to 1?', why: '8 → 4 → 2 → 1. log₂(8) = 3!' },
  { n: 100000, b: 10, guess: [5, 6, 10], say: '**log₁₀(100,000)**. How many ÷10 chops? Count the zeros…', why: 'Five zeros, five chops!' },
  { n: 1, b: 10, guess: [0, 1, 10], say: 'Trick log! How many chops does **1** need?', why: 'It’s already 1. log(1) = 0, always!' },
];
const nf = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

export function Lumber({ g, W, H }: P) {
  const [r, setR] = useState(0), [n, setN] = useState(WOOD[0].n), [chops, setChops] = useState(0), [ok, setOk] = useState(false), [off, setOff] = useState<number[]>([]), [hit, setHit] = useState(0), [b, setB] = useState(0), swing = useVal(), split = useVal(), after = useAfter(), w = WOOD[r], idle = useIdle(r + '-' + n + ok, 3800), done = !!w && n === 1 && (ok || !w.guess);
  const cy = H * .47, full = Math.min(W * .84, 340), len = !w ? 0 : w.n === 1 ? 74 : 74 + (full - 74) * Math.log(n) / Math.log(w.n), canChop = !!w && n > 1 && (!w.guess || ok), busy = React.useRef(false);
  const chop = () => {
    if (!canChop || busy.current) return; busy.current = true; swing.setValue(0); to(swing, 1, 150, { ease: Easing.in(Easing.quad), then: () => {
      sfx('hit'); buzz('heavy'); setHit(h => h + 1); split.setValue(0); to(split, 1, 420, { ease: Easing.out(Easing.quad) }); const m = Math.round(n / w.b); setN(m); setChops(c => c + 1); to(swing, 0, 220, { then: () => { busy.current = false; } });
      if (m === 1) after(350, () => { setB(x => x + 1); if (!w.guess) g.ok('logarithm', 'log' + r, w.why); else g.pop(w.why); g.prog((r + 1) * .16); });
    } });
  };
  const guess = (v: number) => { const right = Math.round(Math.log(w.n) / Math.log(w.b)); if (v === right) { setOk(true); g.ok('logarithm', 'log' + r, w.n === 1 ? w.why : 'Right! Now chop and count.'); if (w.n === 1) { setB(x => x + 1); g.prog((r + 1) * .16); } } else { setOff([...off, v]); g.no('logarithm', 'log' + r, w.n === 1 ? 'Chop only while it’s bigger than 1. It’s not!' : w.b === 2 ? 'Halve in your head: 8 → 4 → 2 → 1.' : 'Every ÷10 removes one zero.'); } };
  const next = () => { const q = r + 1; setR(q); setOk(false); setOff([]); setChops(0); setN(WOOD[q]?.n ?? 1); };
  if (!w) return <Poster g={g} W={W} H={H} />;
  return <>
    <Forest W={W} H={H} y={cy + 34} />
    <Say c="#1F3315" hi="#A33C04" s={done ? (w.n === 1 ? '**log(1) = 0**. No chops at all.' : `${chops} chops, so **log${w.b === 2 ? '₂' : '₁₀'}(${nf(w.n)}) = ${chops}**. A log counts chops!`) : w.say} />
    <At x={W / 2} y={cy - H * .16} w={W} h={70}><Pop key={n}><T w="h" s={52} c="#1F3315">{nf(n)}</T></Pop></At>
    <Shake k={hit} amt={6}><At x={W / 2} y={cy + 8} w={len + 60} h={90}><Trunk w={len} /></At></Shake>
    {hit > 0 && <Animated.View pointerEvents="none" style={{ position: 'absolute', left: W / 2 + len / 2 - 10, top: cy - 26, opacity: split.interpolate({ inputRange: [0, .7, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: split.interpolate({ inputRange: [0, 1], outputRange: [0, 90] }) }, { translateY: split.interpolate({ inputRange: [0, .4, 1], outputRange: [0, -36, 60] }) }, { rotate: split.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '160deg'] }) }] }}><Trunk w={64} /></Animated.View>}
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: W / 2 + len / 2 - 62, top: cy - 124, zIndex: 9, opacity: canChop ? 1 : n === 1 ? 0 : .35, transform: [{ translateY: swing.interpolate({ inputRange: [0, 1], outputRange: [0, 62] }) }, { rotate: swing.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-52deg'] }) }] }}><Emo e="🪓" s={66} /><View style={{ position: 'absolute', left: -20, top: -8, backgroundColor: '#C2272D', borderRadius: 11, paddingHorizontal: 9, paddingVertical: 2 }}><T w="h" s={19} c="#fff">÷{w.b}</T></View></Animated.View>
    {canChop && <Pressable testID="chop" accessibilityRole="button" accessibilityLabel={`Chop ${n} by ${w.b}`} onPress={chop} style={{ position: 'absolute', left: 0, top: cy - H * .22, width: W, height: H * .42, zIndex: 12 }} />}
    <At x={W / 2} y={H * .7} w={W} h={90}><View style={{ flexDirection: 'row', gap: 7, minHeight: 44 }}>{Array.from({ length: chops }, (_, i) => <Pop key={i}><View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: '#FFE2A8', borderBottomWidth: 5, borderColor: '#C98222', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={20} c="#7A4B10">{i + 1}</T></View></Pop>)}</View>{chops > 0 && <T w="h" s={16} c="#E6FFD9">chops</T>}</At>
    <Burst x={W / 2} y={cy} k={b} />{idle && canChop && <Hand x={W / 2 + len / 2 - 26} y={cy + 6} />}
    {w.guess && !ok && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 20, flexDirection: 'row', gap: 12 }}>{w.guess.map(v => <View key={v} style={{ flex: 1 }}><Chip id={'cut-' + v} s={String(v)} size={24} dis={off.includes(v)} on={() => guess(v)} /></View>)}</View>}
    {done && <Go s={r === WOOD.length - 1 ? 'What are logs good for?' : 'Next log'} c="#A33C04" on={next} />}
  </>;
}
const Trunk = ({ w }: { w: number }) => <Svg width={w + 20} height={64} viewBox={`0 0 ${w + 20} 64`}><Rect x={10} y={6} width={w} height={52} rx={6} fill="#9A5F2E" />{[18, 32, 46].map((y, i) => <Path key={y} d={`M${22 + i * 9} ${y}h${Math.max(6, w - 60 - i * 12)}`} stroke="#7A4720" strokeWidth={4} strokeLinecap="round" />)}<Ellipse cx={w + 8} cy={32} rx={11} ry={26} fill="#F0C58A" /><Ellipse cx={w + 8} cy={32} rx={6} ry={15} fill="none" stroke="#C98F4E" strokeWidth={3} /></Svg>;
const Forest = ({ W, H, y }: { W: number; H: number; y: number }) => <Back W={W} H={H}>{[[.1, 1], [.3, .74], [.68, .8], [.9, 1.06]].map(([x, k]) => <G key={x} transform={`translate(${W * x} ${y}) scale(${k})`}><Rect x={-7} y={-50} width={14} height={54} fill="#6B4124" /><Path d="M0-190l52 90h-104z M0-140l60 96h-120z" fill="#5FA653" /></G>)}<Rect x={0} y={y} width={W} height={H} fill="#4B8A3C" /><Rect x={0} y={y} width={W} height={9} fill="#74B962" /></Back>;

/** Millimetres from an ant to Everest. The plain ruler crushes the small ones together; the log ruler gives everyone room. */
const SIZE: [string, string, number][] = [['🐜', 'Ant', 3], ['🐁', 'Mouse', 90], ['🧍', 'You', 1700], ['🏠', 'House', 10000], ['🏔️', 'Everest', 8848000]];
function Poster({ g, W, H }: P) {
  const [on, setOn] = useState(false), [placed, setPlaced] = useState(false), [miss, setMiss] = useState(0), [b, setB] = useState(0), k = useVal(), x0 = 26, w = W - 60, ry = H * .52, lin = (n: number) => x0 + n / 1e7 * w, lg = (n: number) => x0 + Math.log10(n) / 7 * w, idle = useIdle(on + '|' + placed + miss, 4200), tx = lg(25000);
  const flip = () => { sfx('whoosh'); setOn(true); spring(k, 1, { friction: 7 }); g.prog(.78); };
  return <><Back W={W} H={H}><Rect x={10} y={H * .15} width={W - 20} height={H * .53} rx={24} fill="#FFFDF4" /><Path d={`M${x0 - 6} ${ry}h${w + 16}`} stroke="#1F3315" strokeWidth={7} strokeLinecap="round" />{Array.from({ length: 8 }, (_, i) => <Path key={i} d={`M${x0 + i / 7 * w} ${ry - 9}v18`} stroke="#1F3315" strokeWidth={4} />)}</Back>
    <Say c="#1F3315" hi="#A33C04" s={!on ? 'A poster from ant to Everest. On a normal ruler, everyone small is **squashed**!' : placed ? 'Logs **squeeze** huge ranges into friendly steps. ML charts use them all the time.' : 'On a **log ruler** each step is ×10. Where does a **25,000 mm whale** go?'} />
    {SIZE.map(([e, s, n], i) => <Animated.View key={s} pointerEvents="none" style={{ position: 'absolute', left: -28, top: ry - 58 - (i % 2) * 46, width: 56, alignItems: 'center', transform: [{ translateX: k.interpolate({ inputRange: [0, 1], outputRange: [lin(n), lg(n)] }) }] }}><Emo e={e} s={34} /><View style={{ width: 3, height: 8 + (i % 2) * 46, backgroundColor: '#C9B98F' }} /></Animated.View>)}
    {on && Array.from({ length: 8 }, (_, i) => <View key={i} style={{ position: 'absolute', left: x0 + i / 7 * w - 22, top: ry + 14, width: 44 }}><T w="h" s={W < 350 ? 12 : 13.5} a="center" c="#1F3315">{['1', '10', '100', '1k', '10k', '100k', '1M', '10M'][i]}</T></View>)}{!on && <><T w="h" s={14} c="#1F3315" style={{ position: 'absolute', left: x0 - 4, top: ry + 14 }}>0</T><T w="h" s={14} c="#1F3315" style={{ position: 'absolute', right: 22, top: ry + 14 }}>10 million mm</T></>}
    {on && !placed && miss > 1 && <View style={{ position: 'absolute', left: x0 + 4 / 7 * w, top: ry - 8, width: w / 7, height: 16, backgroundColor: '#FFC21A', borderRadius: 8 }} />}
    {on && (placed ? <At x={tx} y={ry - 24} w={60} h={50}><Pop><Emo e="🐋" s={38} /></Pop></At> : <Drag id="whale" label="Whale, 25,000 millimetres" x={W / 2} y={H * .8} w={90} h={90} onDrop={(x, y) => { if (Math.abs(y - ry) > 130) return false; const e = (x - x0) / w * 7; if (e > 3.85 && e < 5.15) { setPlaced(true); setB(1); g.ok('log-squeeze', 'whale', 'Between 10,000 and 100,000. Exactly!'); g.prog(.92); return true; } setMiss(miss + 1); g.no('log-squeeze', 'whale', e < 4 ? 'Too small! 25,000 is more than 10k.' : 'Too big! 25,000 is less than 100k.'); return false; }}><Emo e="🐋" s={62} /></Drag>)}
    <Burst x={tx} y={ry - 20} k={b} />{idle && on && !placed && <Hand x={W / 2} y={H * .8} dx={tx - W / 2} dy={ry - 20 - H * .8} />}
    {!on && <Go s="Use a log ruler" c="#A33C04" on={flip} />}{placed && <Go s="Finish" on={() => { g.prog(1); g.end(); }} />}</>;
}
