import React, { useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Chip, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, to, useAfter, useIdle, useVal } from '../kit';

/* A sheet of paper you really fold. Every fold doubles the layers, unfolding walks back down to 2 to the 0, and tearing takes you below it. Roots are square gardens. */
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶' };
const sup = (n: number) => String(n).split('').map(c => SUP[c]).join('');
type Act = 'fold' | 'bet' | 'moon' | 'back' | 'tear' | 'root';

export function Fold({ g, W, H }: P) {
  const [act, setAct] = useState<Act>('fold'), [k, setK] = useState(0), [drag, setDrag] = useState(false), f = useVal(), [burst, setBurst] = useState(0), after = useAfter(), idle = useIdle(act + k + drag, 3500), [off, setOff] = useState<string[]>([]), fly = useVal();
  const x0 = React.useRef([0, 0]), amt = React.useRef(0);
  if (act === 'root') return <Root g={g} W={W} H={H} />;
  const S = Math.min(W * .74, H * .4, 300), dims = (n: number): [number, number] => { let a = S, b = S * .8; for (let i = 0; i < Math.max(0, n); i++) a >= b ? a /= 2 : b /= 2; for (let i = 0; i > n; i--) a /= 2; return [a, b]; }, [pw, ph] = dims(k), across = pw >= ph, cx = W / 2, cy = H * .42, L = Math.pow(2, k), folding = act === 'fold' || (act === 'bet' && k >= 3 && k < 5 && off.includes('ok')), back = act === 'back' || act === 'tear';
  const commit = () => {
    setDrag(false); sfx('whoosh'); buzz('medium');
    if (folding) to(f, 1, 200, { native: false, then: () => { f.setValue(0); const n = k + 1; setK(n); sfx('match'); if (act === 'fold') g.prog(n * .06); if (act === 'fold' && n === 3) { g.ok('exponent', 'three', '2 × 2 × 2: three twos multiplied!'); setBurst(b => b + 1); after(1500, () => setAct('bet')); } if (n === 5) { setBurst(b => b + 1); after(900, () => setAct('moon')); } } });
    else if (act === 'back') { const n = k - 1; setK(n); sfx('match'); if (n === 0) { g.prog(.5); after(500, () => setBurst(b => b + 1)); } }
    else if (act === 'tear') { fly.setValue(0); to(fly, 1, 520, { ease: Easing.in(Easing.quad) }); const n = k - 1; setK(n); g.prog(.5 + -n * .06); if (n === -2) { g.ok('zero-and-negative-powers', 'tear', 'Minus means “one over”: ½, then ¼.'); setBurst(b => b + 1); } }
  };
  const can = folding || (act === 'back' && k > 0) || (act === 'tear' && k > -2);
  const move = (x: number, y: number, s: boolean) => { if (!can) return; if (s) { x0.current = [x, y]; amt.current = 0; setDrag(true); return; } const d = across ? x0.current[0] - x : x0.current[1] - y; amt.current = folding ? Math.max(0, Math.min(1, d / (S * .6))) : Math.min(1, Math.hypot(x - x0.current[0], y - x0.current[1]) / 60); if (folding) f.setValue(amt.current); };
  const end = () => { if (!can || !drag) return; setDrag(false); if (amt.current > .35 || amt.current === 0) commit(); else { f.setValue(0); } };
  const bet = (v: string) => { if (v === '32') { g.ok('exponent', 'five', 'Yes! Now fold it and check.'); setOff(['ok']); g.prog(.24); } else { setOff([...off, v]); g.no('exponent', 'five', v === '10' ? 'Not 2 × 5! Each fold DOUBLES: 8, 16, …' : 'Close! Double 8, then double again.'); } };
  const zero = (v: string) => { if (v === '1') { g.ok('zero-and-negative-powers', 'zero', 'No folds, one sheet. 2⁰ = 1!'); setAct('tear'); } else { setOff([...off, 'z' + v]); g.no('zero-and-negative-powers', 'zero', 'Look at the table: how many sheets are there?'); } };
  const s = f.interpolate({ inputRange: [0, 1], outputRange: [1, -1] }), hw = across ? pw / 2 : pw, hh = across ? ph : ph / 2, shift = f.interpolate({ inputRange: [0, 1], outputRange: [0, -(across ? pw : ph) / 2] });
  const asked = act === 'bet' && !off.includes('ok'), zeroAsk = act === 'back' && k === 0;
  const say = act === 'fold' ? (k === 0 ? 'One sheet of paper. **Fold it in half!** Swipe left.' : k < 3 ? `${L} layers! Fold again.` : 'Three folds: **2³ = 8** layers.') : act === 'bet' ? (asked ? 'What about **5 folds**, 2⁵? Guess the layers!' : k < 5 ? 'Prove it! Keep folding…' : '**32 layers!** The little 5 counts the folds.') : act === 'moon' ? 'Fold it **42 times** and the stack reaches past the **Moon**. That’s how powers grow!' : act === 'back' ? (k > 0 ? 'Now go back. **Unfold!** The little number drops.' : 'Flat again: zero folds. So what is **2⁰**?') : k === 0 ? 'Can we go **below** zero? **Tear it in half!**' : k === -1 ? 'Half a sheet: **2⁻¹ = ½**. Tear once more!' : '**2⁻² = ¼**. Every step down halves it.';
  return <>
    <Back W={W} H={H}><Rect x={0} y={cy + S * .32} width={W} height={H} fill="#7A4B2A" /><Path d={`M0 ${cy + S * .32}h${W}`} stroke="#5E3820" strokeWidth={9} />{[.5, .75].map(q => <Path key={q} d={`M0 ${cy + S * .32 + (H - cy - S * .32) * q}h${W}`} stroke="#6B4124" strokeWidth={4} />)}</Back>
    {act === 'moon' && <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundColor: '#141B3C' }} />}<Say c={act === 'moon' ? '#fff' : '#3D2413'} hi={act === 'moon' ? '#FFD84A' : '#C2410C'} s={say} />
    {act === 'moon' ? <Moon W={W} H={H} /> : <>
      <At x={cx} y={cy} w={pw} h={ph} style={{ alignItems: 'flex-start', justifyContent: 'flex-start' }}><View style={{ width: pw, height: ph }}>
        <Sheet3 w={hw} h={hh} n={k} style={{ position: 'absolute', left: 0, top: 0 }} />
        <Animated.View style={{ position: 'absolute', left: across ? pw / 2 : 0, top: across ? 0 : ph / 2, zIndex: 3, transform: across ? [{ translateX: Animated.divide(shift, 2) }, { scaleX: s }] : [{ translateY: Animated.divide(shift, 2) }, { scaleY: s }] }}><Sheet3 w={hw} h={hh} n={k} back /></Animated.View>
        {can && <View pointerEvents="none" style={{ position: 'absolute', left: across ? pw / 2 - 1 : 0, top: across ? 0 : ph / 2 - 1, width: across ? 2 : pw, height: across ? ph : 2, backgroundColor: act === 'tear' ? '#C2272D' : '#B9A98C', opacity: .7, zIndex: 5 }} />}</View></At>
      {act === 'tear' && k < 0 && <Animated.View pointerEvents="none" style={{ position: 'absolute', left: cx, top: cy - ph / 2, opacity: fly.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: [{ translateX: fly.interpolate({ inputRange: [0, 1], outputRange: [pw / 2, W * .5] }) }, { translateY: fly.interpolate({ inputRange: [0, 1], outputRange: [0, 160] }) }, { rotate: fly.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '70deg'] }) }] }}><Sheet3 w={pw} h={ph} n={0} /></Animated.View>}
      <At x={cx} y={cy + S * .32 + 74} w={W} h={90}><Pop key={k + act}><View style={{ flexDirection: 'row', alignItems: 'baseline' }}><T w="h" s={54} c="#fff">2</T><T w="h" s={32} c="#FFD84A" style={{ transform: [{ translateY: -25 }] }}>{k < 0 ? '−' + -k : k}</T><T w="h" s={36} c="#fff">  = {zeroAsk ? '?' : k >= 0 ? L : k === -1 ? '½' : '¼'}</T></View></Pop><T w="h" s={17} c="#F2D3B5">{k > 1 ? Array(k).fill('2').join(' × ') : k === 1 ? 'one 2' : k === 0 ? (zeroAsk ? 'zero folds' : 'one single sheet') : k === -1 ? '1 over 2' : '1 over 2 × 2'}</T></At>
      {can && <View testID="paper" style={{ position: 'absolute', left: 0, top: cy - S * .55, width: W, height: S * 1.1 }}><Touch onAt={move} onEnd={end} /></View>}</>}
    <Burst x={cx} y={cy} k={burst} />
    {idle && can && !drag && <Hand x={cx + (folding && across ? pw * .3 : 0)} y={cy + (folding && !across ? ph * .3 : 0)} dx={folding ? (across ? -S * .5 : 0) : S * .3} dy={folding && !across ? -S * .5 : 0} />}
    {asked && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 22, flexDirection: 'row', gap: 12 }}>{['10', '32', '16'].map(v => <View key={v} style={{ flex: 1 }}><Chip id={'bet-' + v} s={v} size={23} dis={off.includes(v)} on={() => bet(v)} /></View>)}</View>}
    {zeroAsk && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 22, flexDirection: 'row', gap: 12 }}>{['0', '1', '2'].map(v => <View key={v} style={{ flex: 1 }}><Chip id={'zero-' + v} s={v} size={23} dis={off.includes('z' + v)} on={() => zero(v)} /></View>)}</View>}
    {act === 'moon' && <Go s="Back to Earth" c="#C2410C" on={() => { g.prog(.34); setK(3); setAct('back'); }} />}{act === 'tear' && k === -2 && <Go s="Now the opposite of squaring" c="#C2410C" on={() => setAct('root')} />}
  </>;
}
const Sheet3 = ({ w, h, n, back, style }: { w: number; h: number; n: number; back?: boolean; style?: any }) => <View style={[{ width: w, height: h, backgroundColor: back ? '#FFF3D6' : '#FFFDF4', borderWidth: 2, borderColor: '#DCCBA6', borderBottomWidth: 2 + Math.min(14, Math.pow(2, Math.max(0, n)) * .6), borderRadius: 3 }, style]} />;
function Moon({ W, H }: { W: number; H: number }) { const y = useVal(); React.useEffect(() => { to(y, 1, 2200, { d: 300, native: false, ease: Easing.inOut(Easing.cubic) }); sfx('levelup'); }, []); const top = H * .24, bot = H * .7; return <>{Array.from({ length: 26 }, (_, i) => <View key={i} style={{ position: 'absolute', left: (i * 97) % W, top: 90 + (i * 61) % (H * .7), width: 2 + i % 3, height: 2 + i % 3, borderRadius: 3, backgroundColor: '#fff', opacity: .7 }} />)}<At x={W * .5} y={top} w={110} h={110}><Emo e="🌕" s={80} /></At><At x={W * .5} y={bot} w={130} h={120}><Emo e="🌍" s={88} /></At><Animated.View style={{ position: 'absolute', left: W / 2 - 9, bottom: H - bot + 34, width: 18, borderRadius: 3, backgroundColor: '#FFFDF4', borderWidth: 2, borderColor: '#DCCBA6', height: y.interpolate({ inputRange: [0, .6, 1], outputRange: [2, 60, bot - top - 60] }) }} /></>; }

/** You have a bag of square tiles. Which side makes a perfect square? That side is the root. */
const PLOTS = [{ n: 9, say: '**9** tiles. Drag the corner to make a **perfect square**.' }, { n: 16, say: 'Now **16** tiles. How long is each side?' }, { n: 49, say: '**√49**. Which side, times itself, gives 49?' }];
function Root({ g, W, H }: P) {
  const [i, setI] = useState(0), [a, setA] = useState(1), [win, setWin] = useState(false), [b, setB] = useState(0), after = useAfter(), P0 = PLOTS[i], max = 8, S = Math.min(W - 56, H * .52), c = S / max, x0 = (W - S) / 2, y0 = H * .17, idle = useIdle(a + '-' + i, 4000);
  if (!P0) return <><Say c="#3D2413" hi="#C2410C" s="Squaring builds the garden. The **square root** finds its side." /><At x={W / 2} y={H * .42} w={W} h={200}><View style={{ gap: 14, alignItems: 'center' }}>{['7² = 49', '√49 = 7'].map((s, k) => <Pop key={s} d={k * 400}><View style={{ backgroundColor: k ? '#C2410C' : '#4E9A45', borderRadius: 20, paddingHorizontal: 30, paddingVertical: 14 }}><T w="h" s={36} c="#fff">{s}</T></View></Pop>)}</View></At><Go s="Finish" on={() => g.end()} /></>;
  const at = (x: number, y: number) => { if (win) return; const n = Math.max(1, Math.min(max, Math.round(Math.max(x, y) / c))); if (n !== a) { setA(n); sfx('tick'); buzz('pick'); } };
  const end = () => { if (win) return; if (a * a === P0.n) { setWin(true); setB(b + 1); g.ok('square-root', 'plot' + i, `${a} × ${a} = ${P0.n}, so √${P0.n} = ${a}!`); g.prog(.68 + (i + 1) * .1); after(1700, () => { setI(i + 1); setA(1); setWin(false); }); } else if (a > 1) g.tip(a * a > P0.n ? `${a} × ${a} = ${a * a}. Not enough tiles!` : `${a} × ${a} = ${a * a}. ${P0.n - a * a} tiles left over.`); };
  return <><Back W={W} H={H}><Rect x={x0 - 10} y={y0 - 10} width={S + 20} height={S + 20} rx={18} fill="#8A5627" />{Array.from({ length: max * max }, (_, k) => { const cx = k % max, cy = Math.floor(k / max), inn = cx < a && cy < a, idx = cy * a + cx, has = inn && idx < P0.n; return <Rect key={k} x={x0 + cx * c + 2} y={y0 + cy * c + 2} width={c - 4} height={c - 4} rx={6} fill={has ? (win ? '#4BC06A' : (cx + cy) % 2 ? '#F2A24A' : '#F7B869') : inn ? '#C2272D' : '#A56C38'} opacity={inn && !has ? .55 : 1} />; })}</Back>
    <Say c="#3D2413" hi="#C2410C" s={P0.say} />
    <At x={x0 + a * c} y={y0 + a * c} w={46} h={46} z={8}><View style={{ width: 38, height: 38, borderRadius: 20, backgroundColor: '#fff', borderWidth: 6, borderColor: '#C2410C' }} /></At>
    <View testID="plot" style={{ position: 'absolute', left: x0, top: y0, width: S + 24, height: S + 24, zIndex: 10 }}><Touch dis={win} onAt={at} onEnd={end} /></View>
    <At x={W / 2} y={y0 + S + 52} w={W} h={60}><T w="h" s={27} c="#3D2413" a="center">{win ? `√${P0.n} = ${a}` : `${a} × ${a} = ${a * a}`}</T><T w="h" s={16} c="#8A5627">{Math.max(0, P0.n - a * a) ? `${P0.n - a * a} tiles still in the bag` : a * a > P0.n ? `${a * a - P0.n} tiles missing` : 'every tile used!'}</T></At>
    <Burst x={x0 + a * c / 2} y={y0 + a * c / 2} k={b} />{idle && a === 1 && <Hand x={x0 + c} y={y0 + c} dx={c * 2} dy={c * 2} />}</>;
}
