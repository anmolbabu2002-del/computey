import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Chip, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';

/* A ride through the powers of ten: from atoms to the Sun. Then you hop the decimal point yourself, and finally meet e at a very generous bank. */
const THINGS: [number, string, string][] = [[-10, '⚛️', 'an atom'], [-7, '🦠', 'a virus'], [-5, '🩸', 'a blood cell'], [-3, '🐜', 'a tiny ant'], [-1, '🍎', 'an apple'], [0, '🧒', 'a child'], [2, '🏟️', 'a stadium'], [4, '🏔️', 'Everest'], [7, '🌍', 'the Earth'], [9, '☀️', 'the Sun']];
const TRIPS: { e: number; s: string; say: string; why: string }[] = [
  { e: 2, s: '10²', say: 'You are **1 metre** tall. Swipe **up** to grow. Fly to **10²**!', why: '10² = 100 metres. Two zeros!' },
  { e: 7, s: '1e7', say: 'Computers write 10⁷ as **1e7**. Fly there!', why: '1e7: a 1 and seven zeros.' },
  { e: -3, s: '1e-3', say: 'Now go **small**: **1e-3**. Minus means tiny!', why: '1e-3 = 0.001. One thousandth.' },
  { e: -7, s: '10⁻⁷', say: 'Even smaller! Dive to **10⁻⁷**.', why: 'A virus: 0.0000001 metres.' }];
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = (n: number) => String(n).split('').map(c => SUP[c]).join('');
const plain = (e: number) => (e >= 0 ? ('1' + '0'.repeat(e)).replace(/\B(?=(\d{3})+$)/g, ',') : '0.' + '0'.repeat(-e - 1) + '1');

export function Zoomer({ g, W, H }: P) {
  const [act, setAct] = useState<'fly' | 'dot' | 'bank'>('fly'), [i, setI] = useState(0), [z, setZ] = useState(0), zr = useRef(0), z0 = useRef([0, 0]), [b, setB] = useState(0), [lock, setLock] = useState(false), after = useAfter(), idle = useIdle(i + '-' + Math.round(z) + act, 3800), last = useRef(0), glide = useRef<any>(null);
  React.useEffect(() => () => clearInterval(glide.current), []);
  if (act === 'dot') return <Dot g={g} W={W} H={H} next={() => setAct('bank')} />;
  if (act === 'bank') return <Bank g={g} W={W} H={H} />;
  const t = TRIPS[i], e = Math.round(z), set = (v: number) => { const c = Math.max(-10.4, Math.min(9.4, v)); zr.current = c; setZ(c); const q = Math.round(c); if (q !== last.current) { last.current = q; sfx('tick'); buzz('pick'); } };
  const snap = () => { if (!t || lock) return; const goal = Math.round(zr.current); clearInterval(glide.current); glide.current = setInterval(() => { const d = goal - zr.current; if (Math.abs(d) < .02) { clearInterval(glide.current); set(goal); arrive(goal); } else set(zr.current + d * .35); }, 16); };
  const arrive = (q: number) => { if (q === t.e) { setLock(true); setB(x => x + 1); g.ok(i === 1 || i === 2 ? 'e-notation' : 'scientific-notation', 'trip' + i, t.why); g.prog((i + 1) * .13); after(1900, () => { setLock(false); if (i + 1 < TRIPS.length) setI(i + 1); else setAct('dot'); }); } else if (Math.abs(q - t.e) < 3) g.tip(q < t.e ? 'Nearly! A bit bigger. Swipe up.' : 'Nearly! A bit smaller. Swipe down.'); };
  const sky = z > 5 ? '#141B3C' : z > 3 ? '#3A6FB5' : z > -2 ? '#8FD3F2' : z > -6 ? '#D86B7E' : '#5B2A7A', dark = z > 5 || z < -2, cy = H * .47;
  return <>
    <Back W={W} H={H}><Rect x={0} y={0} width={W} height={H} fill={sky} />{z > 4.5 && Array.from({ length: 30 }, (_, k) => <Circle key={k} cx={(k * 97) % W} cy={(k * 61) % H} r={1 + k % 3} fill="#fff" opacity={.7} />)}{z < -2 && Array.from({ length: 12 }, (_, k) => <Circle key={k} cx={(k * 83) % W} cy={90 + (k * 131) % (H - 120)} r={16 + (k % 4) * 9} fill="#fff" opacity={.08} />)}{z > -2 && z < 3.4 && <Rect x={0} y={cy + 92} width={W} height={H} fill="#6FBF62" />}</Back>
    <Say c={dark ? '#fff' : '#14252F'} hi={dark ? '#FFD84A' : '#C2410C'} s={t.say} />
    {THINGS.map(([q, em, nm]) => { const d = q - z, s = 120 * Math.pow(10, d * .5), a = d > .9 ? 0 : d < -1.9 ? 0 : d > 0 ? 1 - d / .9 : 1 + d / 1.9; if (a <= 0) return null; return <View key={q} pointerEvents="none" style={{ position: 'absolute', left: W / 2 - s, top: cy - s * .68, width: 2 * s, alignItems: 'center', opacity: Math.min(1, a * 1.4) }}><Emo e={em} s={s} />{Math.abs(d) < .45 && <T w="h" s={19} c={dark ? '#fff' : '#14252F'}>{nm}</T>}</View>; })}
    <View pointerEvents="none" style={{ position: 'absolute', right: 12, top: H * .17, bottom: 120, width: 58, borderRadius: 29, backgroundColor: 'rgba(0,0,0,.28)', overflow: 'hidden' }}>{Array.from({ length: 20 }, (_, k) => k - 10).map(q => { const y = (H * .83 - 120) / 2 - (q - z) * 38; return Math.abs(q - z) < 9 ? <View key={q} style={{ position: 'absolute', left: 0, right: 0, top: y - 14 }}><T w="h" s={q === e ? 22 : 15} c={q === e ? '#FFD84A' : '#fff'} a="center">{q}</T></View> : null; })}</View>
    <At x={W / 2} y={H - 78} w={W} h={100}><View style={{ backgroundColor: 'rgba(0,0,0,.42)', borderRadius: 22, paddingHorizontal: 22, paddingVertical: 9, alignItems: 'center' }}><T w="h" s={28} c="#fff">10{sup(e)} m  =  1e{e}</T><T w="h" s={17} c="#FFE9A8">{plain(e)} {e === 0 ? 'metre' : 'metres'}</T></View></At>
    <View testID="space" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, zIndex: 15 }}><Touch dis={lock} onAt={(x, y, st) => { if (st) { clearInterval(glide.current); z0.current = [y, zr.current]; return; } set(z0.current[1] + (z0.current[0] - y) / 62); }} onEnd={snap} /></View>
    <Burst x={W / 2} y={cy} k={b} r={150} n={16} />{idle && !lock && <Hand x={W * .4} y={H * (t.e > z ? .66 : .4)} dy={(t.e > z ? -1 : 1) * H * .22} />}
  </>;
}
/** The e part tells the point how far to hop, and which way. */
const HOPS = [{ m: '3', e: -4, say: '**3e-4**: tap to hop the point **4 places left**.', a: '0.0003', c: 'e-notation', why: '3e-4 = 0.0003. A famous learning rate!' }, { m: '25', e: 3, say: '**2.5e3**: plus means hop **right**. Three places!', a: '2500', c: 'scientific-notation', why: '2.5 × 10³ = 2500.' }, { m: '6', e: -2, say: 'Your turn: **6e-2**. Which way, how far?', a: '0.06', c: 'e-notation', why: '6e-2 = 0.06. You read e-notation!' }];
function Dot({ g, W, H, next }: P & { next: () => void }) {
  const [i, setI] = useState(0), [k, setK] = useState(0), [b, setB] = useState(0), [ok, setOk] = useState(false), after = useAfter(), q = HOPS[i], idle = useIdle(i + '-' + k, 3500);
  const pos = 1 + k, L = Math.max(0, 1 - pos), R = Math.max(0, pos - q.m.length), ds = [...Array(L).fill('0'), ...q.m.split(''), ...Array(R).fill('0')], p = pos + L, cell = Math.min(46, (W - 40) / Math.max(6, ds.length + 1));
  const hop = (d: number) => { if (ok) return; const n = Math.max(-6, Math.min(6, k + d)); setK(n); sfx('select'); buzz('pick'); };
  const check = () => { if (ok) return; if (k === q.e) { setOk(true); setB(x => x + 1); g.ok(q.c, 'hop' + i, q.why); g.prog(.52 + (i + 1) * .09); after(1900, () => { setOk(false); setK(0); if (i + 1 < HOPS.length) setI(i + 1); else next(); }); } else g.no(q.c, 'hop' + i, Math.sign(k) === Math.sign(q.e) || !k ? `You hopped ${Math.abs(k)}. It asks for ${Math.abs(q.e)}.` : q.e < 0 ? 'Minus means left: the number gets tiny.' : 'Plus means right: it gets bigger.'); };
  return <><Back W={W} H={H}><Rect x={0} y={0} width={W} height={H} fill="#141B3C" /><Rect x={0} y={H * .52} width={W} height={H} fill="#24306B" />{Array.from({ length: 20 }, (_, n) => <Circle key={n} cx={(n * 97) % W} cy={80 + (n * 61) % (H * .4)} r={1 + n % 3} fill="#fff" opacity={.6} />)}</Back><Say hi="#FFD84A" s={q.say} />
    <At x={W / 2} y={H * .4} w={W} h={110}><View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>{ds.map((d, n) => <React.Fragment key={n}>{n === p && p < ds.length && <Pop key={'p' + k}><View style={{ width: 15, height: 15, borderRadius: 9, backgroundColor: '#FFD84A', marginHorizontal: 1, marginBottom: 12 }} /></Pop>}<View style={{ width: cell - 3, height: cell * 1.3, marginHorizontal: 1.500, borderRadius: 10, backgroundColor: n >= L && n < L + q.m.length ? '#fff' : '#3B4A94', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={cell * .66} c={n >= L && n < L + q.m.length ? '#141B3C' : '#B9C4F5'}>{d}</T></View></React.Fragment>)}</View></At>
    <At x={W / 2} y={H * .53 + 44} w={W} h={60}><T w="h" s={22} c="#B9C4F5">{k === 0 ? 'no hops yet' : `${Math.abs(k)} hop${Math.abs(k) > 1 ? 's' : ''} ${k < 0 ? 'left' : 'right'}`}</T></At>
    <View style={{ position: 'absolute', left: 20, right: 20, bottom: 96, flexDirection: 'row', gap: 12 }}>{[-1, 1].map(d => <Pressable key={d} testID={d < 0 ? 'left' : 'right'} accessibilityRole="button" accessibilityLabel={d < 0 ? 'Hop left' : 'Hop right'} onPress={() => hop(d)} style={{ flex: 1 }}>{({ pressed }) => <View style={{ height: 74, borderRadius: 22, backgroundColor: '#FFD84A', borderBottomWidth: pressed ? 1 : 7, borderColor: '#C98F00', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={31} c="#4A3300">{d < 0 ? '← ●' : '● →'}</T></View>}</Pressable>)}</View>
    <Go s="That’s it!" id="check" on={check} dis={k === 0} /><Burst x={W / 2} y={H * .38} k={b} />{idle && k === 0 && !ok && <Hand x={W * (q.e < 0 ? .27 : .73)} y={H - 130} />}</>;
}
/** One coin, 100% interest, paid in more and more pieces. It climbs, but never past e. */
const PAY: [string, number][] = [['Once a year', 1], ['Twice a year', 2], ['Every month', 12], ['Every day', 365], ['Every second', 31536000]];
function Bank({ g, W, H }: P) {
  const [n, setN] = useState(0), [ask, setAsk] = useState(false), [done, setDone] = useState(false), [off, setOff] = useState(false), v = n ? (n === 5 ? 2.71828 : Math.pow(1 + 1 / PAY[n - 1][1], PAY[n - 1][1])) : 1, jar = Math.min(H * .4, 300), y0 = H * .62, h = (x: number) => (x - .6) / 2.5 * jar, idle = useIdle(n + '|' + ask, 3600);
  const tap = () => { if (n === 4 && !done) { setAsk(true); return; } sfx('match'); buzz('light'); setN(n + 1); g.prog(.8 + n * .03); };
  const pick = (ok: boolean) => { if (ok) { g.ok('euler-s-number', 'limit', 'It creeps up to 2.71828… and stops: that’s e!'); setDone(true); setAsk(false); setN(5); sfx('levelup'); g.prog(1); } else { setOff(true); g.no('euler-s-number', 'limit', 'Look: 2.00, 2.25, 2.61, 2.71… the steps shrink!'); } };
  return <><Back W={W} H={H}><Rect x={0} y={0} width={W} height={H} fill="#0E4D45" /><Rect x={0} y={y0} width={W} height={H} fill="#0A3A34" /><Rect x={W * .3} y={y0 - jar} width={W * .4} height={jar} rx={18} fill="#fff" opacity={.12} /><Rect x={W * .3 + 6} y={y0 - h(v)} width={W * .4 - 12} height={h(v) - 6} rx={12} fill="#FFC21A" />{done && <Path d={`M${W * .22} ${y0 - h(2.71828)}h${W * .56}`} stroke="#FF8FB4" strokeWidth={5} strokeDasharray="9 7" />}</Back>
    <Say hi="#FFD84A" s={done ? 'Growth that never pauses always lands on **e ≈ 2.718**. It’s inside sigmoid, softmax and more.' : ask ? 'Paid **every second**, how much do you get?' : n === 0 ? 'Put in **1 coin**. The bank pays **100%** a year. Tap to grow it!' : 'Now they pay it in **smaller pieces**. Tap again!'} />
    <At x={W / 2} y={y0 - h(v) / 2} w={W * .4} h={60} z={5}><Pop key={n}><T w="h" s={36} c="#4A3300">{v.toFixed(n === 5 ? 3 : 2)}</T></Pop></At>{done && <At x={W * .88} y={y0 - h(2.71828)} w={60} h={44}><Pop><T w="h" s={36} c="#FF8FB4">e</T></Pop></At>}
    <At x={W / 2} y={y0 + 30} w={W} h={40}><T w="h" s={19} c="#BDF0E4">{n ? PAY[n - 1][0] : 'Start'}</T></At>
    {!ask && !done && <Go s={n === 0 ? 'Wait one year' : n === 4 ? 'What about every second?' : `Pay ${PAY[n][0].toLowerCase()}`} id="pay" c="#C98F00" on={tap} />}
    {ask && !done && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 18, gap: 10 }}><Chip id="e-no" s="Millions! It keeps exploding" dis={off} on={() => pick(false)} /><Chip id="e-ok" s="Only about 2.72" on={() => pick(true)} /></View>}
    {done && <Go s="Finish" on={() => g.end()} />}{idle && n === 0 && <Hand x={W / 2} y={H - 40} />}</>;
}
