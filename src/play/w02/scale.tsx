import React, { useEffect, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, Move, P, Pop, Say, Shake, T, buzz, sfx, spring, useAfter, useIdle, useVal } from '../kit';

/* A night market with a big brass scale. Boxes hide a number called x; whatever you do to one pan you must do to the other. */
type R = { x: number; b: number; w: number; say: string };
const RS: R[] = [
  { x: 5, b: 1, w: 3, say: '**x + 3 = 8**. Get the box **alone**! Tap a weight to take it off.' },
  { x: 4, b: 2, w: 0, say: '**2x = 8**. Two equal boxes. Share both sides in **2**!' },
  { x: 3, b: 2, w: 1, say: '**2x + 1 = 7**. First the loose weight, then share.' },
];
const eq = (b: number, l: number, r: number, bal: boolean) => `${b > 1 ? b : ''}x${l ? ` + ${l}` : ''} ${bal ? '=' : '≠'} ${r}`;

export function Scale({ g, W, H }: P) {
  const [act, setAct] = useState<'box' | 'same' | 'scale' | 'end'>('box');
  if (act === 'box') return <Box g={g} W={W} H={H} next={() => { g.prog(.15); setAct('same'); }} />;
  if (act === 'same') return <Same g={g} W={W} H={H} next={() => { g.prog(.28); setAct('scale'); }} />;
  if (act === 'scale') return <Beam g={g} W={W} H={H} next={() => { g.prog(1); setAct('end'); }} />;
  return <><Night W={W} H={H} /><Say s="An **equation** is a level scale. Do the same to both sides and it stays true." /><At x={W / 2} y={H * .42} w={W} h={260}><View style={{ gap: 11, alignItems: 'center' }}>{['2x + 1 = 7', '2x = 6', 'x = 3'].map((s, i) => <Pop key={s} d={i * 420}><View style={{ backgroundColor: i === 2 ? '#FFC21A' : '#fff', borderRadius: 18, paddingHorizontal: 28, paddingVertical: 11 }}><T w="h" s={30} c="#123C42">{s}</T></View></Pop>)}</View></At><Go s="Finish" on={() => g.end()} /></>;
}
const Night = ({ W, H }: { W: number; H: number }) => <Back W={W} H={H}><Path d={`M0 116q${W / 4} 34 ${W / 2} 0t${W / 2} 0`} stroke="#0A3F45" strokeWidth={3} fill="none" />{Array.from({ length: 9 }, (_, i) => <Circle key={i} cx={W * (i + .5) / 9} cy={124 + Math.sin((i + .5) / 9 * Math.PI * 2) * 16} r={7} fill={['#FFC21A', '#FF7FA5', '#8CF0E0'][i % 3]} />)}<Rect x={0} y={H * .78} width={W} height={H} fill="#7A3E1E" /><Rect x={0} y={H * .78} width={W} height={12} fill="#A35A30" /></Back>;
const BoxArt = ({ s, name = 'x', open }: { s: number; name?: string; open?: number }) => <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}><Svg width={s} height={s} viewBox="0 0 60 60" style={{ position: 'absolute' }}>{open === undefined ? <><Rect x={5} y={17} width={50} height={39} rx={5} fill="#D9964B" /><Rect x={2} y={9} width={56} height={13} rx={4} fill="#EDB06A" /><Rect x={26} y={9} width={8} height={47} fill="#C2272D" /></> : <><Path d="M5 20L-2 8h22zM55 20l7-12H40z" fill="#EDB06A" /><Rect x={5} y={20} width={50} height={36} rx={5} fill="#D9964B" /><Rect x={9} y={20} width={42} height={7} fill="#8A5627" /></>}<Circle cx={30} cy={38} r={13} fill="#fff" /></Svg><T w="h" s={s * .28} c="#123C42" style={{ position: 'absolute', top: s * .45 }}>{open ?? name}</T></View>;

/** One box, many numbers: that is all a variable is. */
function Box({ g, W, H, next }: P & { next: () => void }) {
  const NUM = [7, 2, 40], [n, setN] = useState(0), [open, setOpen] = useState(false), [b, setB] = useState(0), idle = useIdle(n + '' + open), S = Math.min(190, W * .5), all = n >= 3;
  const tap = () => { if (all) return; if (!open) { setOpen(true); setB(x => x + 1); sfx('unlock'); buzz('ok'); } else { sfx('tap'); setOpen(false); setN(n + 1); if (n === 2) g.ok('variable', 'box', 'x can hold any number. That’s a variable!'); } };
  return <><Night W={W} H={H} /><Say s={all ? 'A **variable** is a name on a box. Whatever number is inside, the name stays.' : open ? (n === 0 ? `This time **x is ${NUM[0]}**. Close it again!` : n === 1 ? `Now **x is ${NUM[1]}**! Same name, new number.` : `**x is ${NUM[2]}**. It really can be anything.`) : n === 0 ? 'A box called **x**. Something hides inside. **Tap it!**' : 'Shuffle shuffle… open it **again**!'} />
    <Pressable testID="box" accessibilityRole="button" accessibilityLabel="Box x" onPress={tap} style={{ position: 'absolute', left: W / 2 - S / 2, top: H * .78 - S * .95, width: S, height: S, zIndex: 5 }}><Pop key={n + '' + open}><BoxArt s={S} open={open ? NUM[n] : undefined} /></Pop></Pressable>
    {open && <At x={W / 2} y={H * .78 - S * 1.2} w={W} h={80}><Pop key={n}><T w="h" s={64} c="#FFD84A">{NUM[n]}</T></Pop></At>}<Burst x={W / 2} y={H * .6} k={b} />{idle && !all && <Hand x={W / 2 + 20} y={H * .72} />}{all && <Go s="Got it" on={next} />}</>;
}
/** Same letter, same number. */
function Same({ g, W, H, next }: P & { next: () => void }) {
  const [on, setOn] = useState(-1), [no, setNo] = useState(-1), S = Math.min(94, (W - 60) / 3), names = ['x', 'y', 'x'];
  const tap = (i: number) => { if (on >= 0 || i === 0) return; if (i === 2) { setOn(2); g.ok('variable', 'same', 'Same letter, same number. Always!'); } else { setNo(1); g.no('variable', 'same', 'That one is called y. It could be anything!'); } };
  return <><Night W={W} H={H} /><Say s={on < 0 ? 'I opened an **x**: it holds **4**. Which other box **must** hold 4 too?' : 'In one problem, every **x** hides the **same** number.'} />{names.map((n, i) => <Pressable key={i} testID={'same-' + i} accessibilityRole="button" accessibilityLabel={'Box ' + n} onPress={() => tap(i)} style={{ position: 'absolute', left: W * (.5 + (i - 1) * .32) - S / 2, top: H * .78 - S * .95 }}><Pop d={i * 120} key={i === on ? 'o' : 'c'}><BoxArt s={S} name={n} open={i === 0 || i === on ? 4 : i === no && on >= 0 ? 9 : undefined} /></Pop></Pressable>)}{names.map((n, i) => <At key={i} x={W * (.5 + (i - 1) * .32)} y={H * .78 - S * 1.25} w={60} h={50}><T w="h" s={34} c={n === 'x' ? '#FFD84A' : '#8CF0E0'}>{n}</T></At>)}{on >= 0 && <Go s="To the scale" on={next} />}</>;
}
function Beam({ g, W, H, next }: P & { next: () => void }) {
  const [i, setI] = useState(0), R0 = RS[i], [l, setL] = useState(RS[0].w), [r, setR] = useState(RS[0].x * RS[0].b + RS[0].w), [b, setB] = useState(RS[0].b), [open, setOpen] = useState(false), [boom, setBoom] = useState(0), [bad, setBad] = useState(0), tilt = useVal(), after = useAfter(), d = l + b * R0.x - r, goal = b * R0.x, alone = l === 0 && r === goal, idle = useIdle([i, l, r, b, open, bad].join(), 4000);
  useEffect(() => { spring(tilt, Math.max(-3, Math.min(3, d)), { friction: 4 }); }, [d]);
  const load = (n: number) => { const q = RS[n]; setI(n); setL(q.w); setR(q.x * q.b + q.w); setB(q.b); setOpen(false); };
  const take = (s: 'l' | 'r') => {
    if (alone) return; const nl = l - (s === 'l' ? 1 : 0), nr = r - (s === 'r' ? 1 : 0), nd = nl + b * R0.x - nr;
    if (nr < goal || Math.abs(nd) > 2) { setBad(k => k + 1); g.no('equation', 'bal' + i, 'It’s tipping! Take the same from the other side.'); return; }
    setL(nl); setR(nr); sfx('hit'); buzz('light'); if (nd !== 0 && i === 0 && l === R0.w) g.tip('It tipped! Now do the same on the other side.');
  };
  const share = () => { sfx('whoosh'); buzz('medium'); setB(1); setR(R0.x); };
  const reveal = () => { if (open || !alone || b > 1) return; setOpen(true); setBoom(k => k + 1); g.ok('equation', 'bal' + i, `Solved: x = ${R0.x}!`); g.prog(.28 + (i + 1) * .23); after(2000, () => { if (i + 1 < RS.length) load(i + 1); else next(); }); };
  const cx = W / 2, top = H * .3, arm = Math.min(W * .27, 130), panW = Math.min(W * .42, 180), drop = Math.min(H * .26, 180), u = Math.min(30, (panW - 16) / 5 - 3);
  const pan = (side: -1 | 1) => <Animated.View key={side} style={{ position: 'absolute', left: cx + side * arm - panW / 2, top, width: panW, height: drop + 40, transform: [{ translateY: tilt.interpolate({ inputRange: [-3, 3], outputRange: [side * 30, -side * 30] }) }] }}>
    <Svg width={panW} height={drop + 40} style={{ position: 'absolute' }}><Path d={`M${panW / 2} 0L8 ${drop}M${panW / 2} 0L${panW - 8} ${drop}`} stroke="#E8B23C" strokeWidth={3} /><Path d={`M0 ${drop}h${panW}q-12 32-${panW / 2} 32t-${panW / 2}-32z`} fill="#F2C14E" /></Svg>
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 40, alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 3, maxWidth: panW - 14 }}>{Array.from({ length: side < 0 ? l : r }, (_, k) => <Pressable key={k} testID={side < 0 ? 'wl' : 'wr'} hitSlop={2} accessibilityRole="button" accessibilityLabel="Weight, 1" onPress={() => take(side < 0 ? 'l' : 'r')}><View style={{ width: u, height: u, borderRadius: 7, backgroundColor: '#8FA6B2', borderBottomWidth: 4, borderColor: '#5F7682', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={14} c="#fff">1</T></View></Pressable>)}</View>
      {side < 0 && <View style={{ flexDirection: 'row', gap: 4, marginTop: 3 }}>{Array.from({ length: b }, (_, k) => <Pressable key={k} testID="xbox" accessibilityRole="button" accessibilityLabel="Box x" onPress={() => (alone && b === 1 ? reveal() : g.tip(b > 1 && alone ? 'Two boxes! Share both sides first.' : 'Get the box alone first.'))}><Move kind="bob" on={alone && b === 1 && !open} ms={700}><BoxArt s={Math.min(66, panW / 2 - 8)} open={open ? R0.x : undefined} /></Move></Pressable>)}</View>}</View>
  </Animated.View>;
  return <><Night W={W} H={H} />
    <Say s={open ? `Inside: **${R0.x}**! Check: ${R0.b > 1 ? `${R0.b} × ` : ''}${R0.x}${R0.w ? ` + ${R0.w}` : ''} = ${R0.b * R0.x + R0.w}. Perfect.` : alone && b === 1 ? 'x is **alone**. Tap the box!' : alone ? `**${b}x = ${r}**. Share both sides into **${b}** equal parts.` : R0.say} />
    <Back W={W} H={H}><Rect x={cx - 7} y={top - 16} width={14} height={H * .78 - top + 16} fill="#C98F2A" /><Path d={`M${cx - 64} ${H * .78}q64-46 128 0z`} fill="#C98F2A" /></Back>
    <Shake k={bad} amt={6} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}><Animated.View pointerEvents="none" style={{ position: 'absolute', left: cx - arm - 10, top: top - 8, width: arm * 2 + 20, height: 16, borderRadius: 8, backgroundColor: '#F2C14E', transform: [{ rotate: tilt.interpolate({ inputRange: [-3, 3], outputRange: [`${Math.atan(30 / arm) * 57.3}deg`, `${-Math.atan(30 / arm) * 57.3}deg`] }) }] }} /><At x={cx} y={top} w={30} h={30}><Svg width={30} height={30}><G><Circle cx={15} cy={15} r={14} fill="#C98F2A" /><Circle cx={15} cy={15} r={7} fill="#FFE9A8" /></G></Svg></At>{pan(-1)}{pan(1)}</Shake>
    <At x={cx} y={H * .78 + (H < 600 ? 20 : 44)} w={W} h={60}><Pop key={[i, l, r, b].join()}><View style={{ backgroundColor: d === 0 ? '#12A862' : '#C2272D', borderRadius: 18, paddingHorizontal: 22, paddingVertical: 8 }}><T w="h" s={30} c="#fff">{open ? `x = ${R0.x}` : eq(b, l, r, d === 0)}</T></View></Pop></At>
    <Burst x={cx - arm} y={top + drop} k={boom} />
    {alone && b > 1 && <Go id="share" s={`Share both sides ÷ ${b}`} c="#C2410C" on={share} />}
    {idle && !open && (alone ? b === 1 && <Hand x={cx - arm} y={top + drop - 20} /> : <Hand x={cx + (l + b * R0.x > r ? -1 : l > 0 && d === 0 ? -1 : 1) * arm} y={top + drop - (d === 0 || d > 0 ? 70 : 10)} />)}
  </>;
}
