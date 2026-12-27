/**
 * A row of answers. The question belongs to the game; how you answer changes all the time: pop a balloon, open a door,
 * turn a card, push a slider, pick who is right. Every way works with a single tap too.
 */
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { buzz, sfx } from '../audio';
import { shade } from '../theme';
import { ND, Pop, T } from '../ui/kit';
import { Emo, Move, useVal } from './kit';

export type Look = 'chips' | 'balloon' | 'door' | 'card' | 'ticket' | 'sign' | 'slide' | 'stone' | 'pals' | 'neon';
const ORDER: Look[] = ['balloon', 'card', 'slide', 'pals', 'ticket', 'door', 'sign', 'chips', 'neon', 'stone'];
/** One per lesson: remembers which question got which look, so no two in a row are alike. */
export type LookBook = { seed: number; n: number; of: Map<string, number>; dark: boolean };
export const Looks = React.createContext<LookBook | null>(null);
export const lookBook = (lesson: string, dark: boolean): LookBook => { let h = 7; for (const c of lesson) h = (h * 31 + c.charCodeAt(0)) >>> 0; return { seed: h % ORDER.length, n: 0, of: new Map(), dark }; };
const fits = (l: Look, o: string[]) => { const long = Math.max(...o.map(s => s.length)); return l === 'slide' ? o.length === 2 && long <= 20 : l === 'pals' || l === 'sign' ? o.length <= 3 : l === 'door' || l === 'ticket' ? o.length <= 4 : true; };
/** The look for the question `id`: three steps further than the one before, or the next one that fits. */
export function lookOf(b: LookBook, id: string, o: string[]): Look { let n = b.of.get(id); if (n === undefined) { n = b.seed + b.n++ * 3; b.of.set(id, n); } for (let i = 0; ; i++) { const l = ORDER[(n + i) % ORDER.length]; if (fits(l, o)) return l; } }

const SOFT = ['#FFE08A', '#A9DBFF', '#FFB8C9', '#B9EBA6', '#D9C2FF'], INK = '#22323B', HUE = ['#E8505B', '#2F7DE1', '#12A06A', '#8656F0', '#E07B1A'], PALS = ['🐸', '🦊', '🐼', '🐯', '🐨', '🐶', '🐷', '🐵'];
const ROCK = ['M8 14 L30 3 L66 5 L92 15 L98 38 L88 55 L46 59 L12 54 L2 34 Z', 'M5 20 L24 5 L58 2 L88 10 L97 30 L93 50 L62 58 L22 57 L4 44 Z', 'M10 9 L44 4 L82 6 L97 24 L95 46 L74 58 L32 58 L6 48 L3 26 Z'];
type State = '' | 'off' | 'won';
type One = { s: string; i: number; n: number; size: number; st: State; a: Animated.Value; c?: string; ink?: string; dark: boolean; seed: number };
const mix = (a: Animated.Value, x: number | string, y: number | string) => a.interpolate({ inputRange: [0, 1], outputRange: [x, y] as any, extrapolate: 'clamp' });
const Shape = ({ d, c, h, under = .2 }: { d: string; c: string; h: number; under?: number }) => <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: h + 5 }}><Svg width="100%" height={h + 5} viewBox="0 0 100 65" preserveAspectRatio="none"><Path d={d} fill={shade(c, -under)} transform="translate(0 5)" /><Path d={d} fill={c} /></Svg></View>;
const Ghost = ({ q, k = .5 }: { q: One; k?: number }) => <T w="h" s={q.size} c={q.dark ? '#fff' : INK} a="center" style={{ opacity: k }}>{q.s}</T>;
const mid = { alignItems: 'center', justifyContent: 'center' } as const, over = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } as const;

function Balloon(q: One) {
  const c = q.c ?? SOFT[(q.i + q.seed) % 5];
  return <View style={{ minHeight: 60, ...mid }}>{q.st === 'off' && <Ghost q={q} />}<Animated.View style={{ width: '100%', ...(q.st === 'off' ? over : {}), opacity: q.st === 'off' ? mix(q.a, 1, 0) : 1, transform: [{ scale: q.st === 'off' ? mix(q.a, 1, 1.5) : 1 }, { translateY: q.st === 'won' ? mix(q.a, 0, -26) : 0 }] }}>
    <Move kind="bob" amt={5} ms={1700 + q.i * 310}><View style={{ minHeight: 52, borderRadius: 32, backgroundColor: c, borderBottomWidth: 4, borderColor: shade(c, -.16), paddingHorizontal: 15, paddingVertical: 7, ...mid }}><View style={{ position: 'absolute', left: 14, top: 7, width: 20, height: 9, borderRadius: 6, backgroundColor: 'rgba(255,255,255,.6)', transform: [{ rotate: '-18deg' }] }} /><T w="h" s={q.size} c={q.ink ?? INK} a="center">{q.s}</T></View>
      <View style={{ alignSelf: 'center', width: 11, height: 7, marginTop: -1, borderRadius: 3, backgroundColor: shade(c, -.16) }} /><View style={{ alignSelf: 'center', width: 2, height: 12, backgroundColor: q.dark ? 'rgba(255,255,255,.5)' : 'rgba(30,45,60,.35)' }} /></Move></Animated.View></View>;
}
function Door(q: One) {
  const c = HUE[(q.i + q.seed) % 5], won = q.st === 'won';
  return <View style={{ minHeight: 60, borderRadius: 12, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, borderWidth: 4, borderBottomWidth: 0, borderColor: '#6B4A32', backgroundColor: won ? '#FFE27A' : '#2A2036', overflow: 'hidden', ...mid }}>
    <View style={{ paddingHorizontal: 8, paddingVertical: 6, minHeight: 56, ...mid }}><T w="h" s={q.size} c={won ? '#4A3300' : 'rgba(255,255,255,.55)'} a="center">{q.s}</T></View>
    <Animated.View style={{ ...over, backgroundColor: c, transformOrigin: 'left', transform: [{ scaleX: q.st ? mix(q.a, 1, .07) : 1 }], paddingHorizontal: 9, paddingVertical: 6, ...mid }}><View style={{ ...over, left: 4, right: 4, top: 4, bottom: 4, borderWidth: 2, borderRadius: 6, borderColor: shade(c, .22) }} /><Animated.View style={{ opacity: q.st ? mix(q.a, 1, 0) : 1, backgroundColor: q.c ?? '#FFF8EA', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 4, marginRight: 12 }}><T w="h" s={q.size * .94} c={q.ink ?? INK} a="center">{q.s}</T></Animated.View><View style={{ position: 'absolute', right: 8, top: '50%', width: 9, height: 9, borderRadius: 5, marginTop: -4, backgroundColor: '#FFD84A' }} /></Animated.View></View>;
}
function CardFace(q: One) {
  const [suit, red] = ([['♠', 0], ['♥', 1], ['♣', 0], ['♦', 1]] as const)[(q.i + q.seed) % 4], ink = red ? '#D8433B' : INK, off = q.st === 'off', tilt = `${(q.i - (q.n - 1) / 2) * 3}deg`, back = HUE[q.seed % 5];
  const turn = q.a.interpolate({ inputRange: [0, .5, 1], outputRange: [1, 0, 1], extrapolate: 'clamp' });
  return <Pop from="up" d={q.i * 90}><Animated.View style={{ transform: [{ rotate: tilt }, { translateY: q.st === 'won' ? mix(q.a, 0, -9) : 0 }, { scaleX: off ? turn : 1 }] }}><View style={{ minHeight: 62, borderRadius: 11, backgroundColor: off ? back : q.c ?? '#fff', borderWidth: 3, borderBottomWidth: 6, borderColor: q.st === 'won' ? '#F2B92B' : off ? shade(back, -.2) : '#D8DEE6', paddingHorizontal: 11, paddingVertical: 11, ...mid }}>
    {!off && <><T w="b" s={15} c={ink} style={{ position: 'absolute', left: 6, top: 0 }}>{suit}</T><T w="b" s={15} c={ink} style={{ position: 'absolute', right: 6, bottom: 0, transform: [{ rotate: '180deg' }] }}>{suit}</T></>}<T w="h" s={q.size} c={off ? 'rgba(255,255,255,.6)' : q.ink ?? INK} a="center">{q.s}</T></View></Animated.View></Pop>;
}
function Ticket(q: One) {
  const c = q.c ?? SOFT[(q.i + q.seed + 1) % 5], h = useH(60);
  return <Animated.View onLayout={h.on} style={{ minHeight: 60, opacity: q.st === 'off' ? mix(q.a, 1, .45) : 1, transform: [{ translateY: q.st === 'off' ? mix(q.a, 0, 7) : 0 }, { rotate: q.st === 'off' ? mix(q.a, '0deg', '5deg') : '0deg' }], ...mid }}><Shape h={h.v} c={c} d="M4 2 H96 V22 A5 8 0 0 0 96 38 V58 H4 V38 A5 8 0 0 0 4 22 Z" />
    <View pointerEvents="none" style={{ position: 'absolute', right: '15%', top: 7, bottom: 7, borderRightWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(0,0,0,.25)' }} /><View style={{ paddingLeft: '8%', paddingRight: '18%', paddingVertical: 8 }}><T w="h" s={q.size} c={q.ink ?? INK} a="center">{q.s}</T></View>
    {q.st === 'won' && <Animated.View style={{ position: 'absolute', right: 2, top: -8, transform: [{ scale: mix(q.a, 2.4, 1) }, { rotate: '-14deg' }], borderRadius: 24, borderWidth: 4, borderColor: '#12A06A', backgroundColor: '#fff', width: 38, height: 38, ...mid }}><T w="h" s={20} c="#12A06A">✓</T></Animated.View>}{q.st === 'off' && <View pointerEvents="none" style={{ ...over, ...mid }}><Svg width="100%" height={h.v} viewBox="0 0 100 60" preserveAspectRatio="none"><Path d="M46 0 L54 10 L45 20 L55 31 L46 42 L54 51 L48 62" fill="none" stroke="rgba(0,0,0,.5)" strokeWidth={1.500} /></Svg></View>}</Animated.View>;
}
function SignPost(q: One) {
  const c = q.c ?? ['#E9C08A', '#DDAE78', '#F0CD9C'][(q.i + q.seed) % 3], left = q.i < q.n / 2, h = useH(56), nail = left ? 'right' : 'left';
  return <View style={{ minHeight: 62 }}><View pointerEvents="none" style={{ position: 'absolute', [nail]: 14, top: 6, bottom: -22, width: 9, borderRadius: 3, backgroundColor: '#8A5F3A' }} />
    <Animated.View onLayout={h.on} style={{ minHeight: 56, transformOrigin: left ? '88% 20%' : '12% 20%', transform: [{ rotate: q.st === 'off' ? mix(q.a, '0deg', left ? '-15deg' : '15deg') : '0deg' }, { translateX: q.st === 'won' ? mix(q.a, 0, left ? -7 : 7) : 0 }], ...mid }}><Shape h={h.v} c={q.st === 'won' ? '#FFD84A' : q.st === 'off' ? '#B9B2A8' : c} under={.28} d={left ? 'M13 3 H95 L98 7 V53 L95 57 H13 L1 30 Z' : 'M87 3 H5 L2 7 V53 L5 57 H87 L99 30 Z'} /><View style={{ paddingLeft: left ? '13%' : '9%', paddingRight: left ? '9%' : '13%', paddingVertical: 8 }}><T w="h" s={q.size} c={q.st === 'off' ? '#7B746A' : q.ink ?? '#3D2A14'} a="center">{q.s}</T></View><View pointerEvents="none" style={{ position: 'absolute', [nail]: 15, top: 8, width: 7, height: 7, borderRadius: 4, backgroundColor: '#5E6B78' }} /></Animated.View></View>;
}
function Stone(q: One) {
  const c = q.c ?? ['#CFD8DF', '#DAD3C8', '#C9D6CC'][(q.i + q.seed) % 3], h = useH(60), d = ROCK[(q.i + q.seed) % 3];
  return <Animated.View onLayout={h.on} style={{ minHeight: 60, opacity: q.st === 'off' ? mix(q.a, 1, .5) : 1, transform: [{ translateY: q.st === 'off' ? mix(q.a, 0, 9) : 0 }], ...mid }}><Shape h={h.v} c={c} under={.24} d={d} />{q.st === 'off' && <View pointerEvents="none" style={over}><Svg width="100%" height={h.v} viewBox="0 0 100 60" preserveAspectRatio="none"><Path d="M38 4 L46 18 L40 30 L52 38 L48 57 M46 18 L62 14 M52 38 L70 46" fill="none" stroke="#3B4650" strokeWidth={1.800} /></Svg></View>}<View style={{ paddingHorizontal: '10%', paddingVertical: 11 }}><T w="h" s={q.size} c={q.ink ?? INK} a="center">{q.s}</T></View>{q.st === 'won' && <Animated.View style={{ position: 'absolute', top: -17, right: 12, transform: [{ scale: q.a }] }}><Emo e="🌼" s={30} /></Animated.View>}</Animated.View>;
}
function Pal(q: One) {
  const e = PALS[(q.i * 3 + q.seed) % PALS.length], won = q.st === 'won', c = won ? '#B6F0C8' : q.c ?? '#fff', w = useVal(0);
  useEffect(() => { if (q.st !== 'off') return; Animated.sequence([1, -1, 1, -1, 0].map(v => Animated.timing(w, { toValue: v, duration: 70, useNativeDriver: ND }))).start(); }, [q.st]);
  return <View style={{ alignItems: 'center', opacity: q.st === 'off' ? .5 : 1 }}><View style={{ width: '100%', minHeight: 46, borderRadius: 18, backgroundColor: c, borderBottomWidth: 4, borderColor: shade(c, -.16), paddingHorizontal: 11, paddingVertical: 7, ...mid }}><T w="h" s={q.size} c={q.ink ?? INK} a="center">{q.s}</T></View><View style={{ width: 13, height: 13, marginTop: -9, backgroundColor: shade(c, -.16), transform: [{ rotate: '45deg' }], zIndex: -1 }} />
    <Animated.View style={{ marginTop: -2, transform: [{ translateX: w.interpolate({ inputRange: [-1, 1], outputRange: [-6, 6] }) }, { translateY: won ? mix(q.a, 0, -8) : 0 }, { scale: won ? mix(q.a, 1, 1.25) : 1 }] }}><Move kind="bob" amt={3} ms={1500 + q.i * 270} on={!q.st}><Emo e={e} s={27} /></Move></Animated.View></View>;
}
function Neon(q: One) {
  const c = ['#FF8AC4', '#7CE0FF', '#FFE27A', '#9BF0A8', '#CDB2FF'][(q.i + q.seed) % 5], won = q.st === 'won', off = q.st === 'off';
  return <View style={{ minHeight: 60, borderRadius: 16, backgroundColor: won ? c : '#1B2040', borderWidth: 3, borderColor: off ? '#4A5072' : c, paddingHorizontal: 11, paddingVertical: 9, ...mid }}>{!off && !won && <Move kind="bob" amt={0} style={{ ...over, left: 3, right: 3, top: 3, bottom: 3, borderRadius: 11, borderWidth: 1.500, borderColor: c, opacity: .45 }}><View /></Move>}<T w="h" s={q.size} c={won ? INK : off ? '#8E95B5' : c} a="center">{q.s}</T></View>;
}
function Chip2(q: One) {
  const c = q.c ?? '#fff', won = q.st === 'won';
  return <Animated.View style={{ opacity: q.st === 'off' ? .45 : 1, transform: [{ scale: won ? mix(q.a, 1, 1.05) : 1 }] }}><View style={{ minHeight: 54, borderRadius: 17, backgroundColor: won ? '#B6F0C8' : c, borderBottomWidth: 5, borderColor: shade(won ? '#B6F0C8' : c, -.2), paddingHorizontal: 13, paddingVertical: 9, ...mid }}><T w="h" s={q.size} c={won ? INK : q.ink ?? INK} a="center">{q.s}</T></View></Animated.View>;
}
/** The height of something, so a stretched shape behind it always fits. */
function useH(h0: number) { const [v, set] = useState(h0); return { v, on: (e: any) => { const h = Math.round(e.nativeEvent.layout.height); if (h > 0 && Math.abs(h - v) > 1) set(h); } }; }
const DRAW: Record<Exclude<Look, 'slide'>, (q: One) => React.ReactElement> = { chips: Chip2, balloon: Balloon, door: Door, card: CardFace, ticket: Ticket, sign: SignPost, stone: Stone, pals: Pal, neon: Neon };

function Option({ look, id, dis, on, ...q }: Omit<One, 'a'> & { look: Exclude<Look, 'slide'>; id: string; dis: boolean; on: () => void }) {
  const a = useVal(0), El = DRAW[look]; useEffect(() => { if (!q.st) { a.setValue(0); return; } Animated.timing(a, { toValue: 1, duration: q.st === 'off' ? 260 : 320, useNativeDriver: ND }).start(); }, [q.st]);
  return <Pressable testID={id} accessibilityRole="button" accessibilityLabel={q.s} accessibilityState={{ disabled: dis }} disabled={dis} onPress={() => { sfx('tap'); buzz('light'); on(); }} style={({ pressed }) => ({ flex: 1, transform: [{ scale: pressed ? .95 : 1 }] })}><El {...q} a={a} /></Pressable>;
}
/** Two answers, one puck: push it to a side, or just tap a side. */
function Slide({ id, o, off, won, on, size, c, ink }: { id: string; o: string[]; off: string[]; won?: string; on: (s: string) => void; size: number; c?: string; ink?: string }) {
  const x = useVal(0), w = useRef(280), dx = useRef(0), cb = useRef({ on, off, won }); cb.current = { on, off, won };
  const go = (i: number) => { const s = o[i], q = cb.current; if (q.won || q.off.includes(s)) { Animated.spring(x, { toValue: 0, useNativeDriver: false }).start(); return; } sfx('whoosh'); buzz('light'); Animated.timing(x, { toValue: (i ? 1 : -1) * (w.current / 2 - 32), duration: 150, useNativeDriver: false }).start(() => q.on(s)); };
  useEffect(() => { if (off.length && !won) { const t = setTimeout(() => Animated.spring(x, { toValue: 0, friction: 5, useNativeDriver: false }).start(), 200); return () => clearTimeout(t); } }, [off.length, won]);
  const pan = useMemo(() => PanResponder.create({ onStartShouldSetPanResponder: () => !cb.current.won, onMoveShouldSetPanResponder: () => !cb.current.won, onPanResponderTerminationRequest: () => false, onPanResponderGrant: () => { dx.current = 0; sfx('tap'); buzz('pick'); }, onPanResponderMove: (_, g) => { const m = w.current / 2 - 32; dx.current = Math.max(-m, Math.min(m, g.dx)); x.setValue(dx.current); }, onPanResponderRelease: () => { if (Math.abs(dx.current) > w.current * .17) go(dx.current > 0 ? 1 : 0); else Animated.spring(x, { toValue: 0, useNativeDriver: false }).start(); }, onPanResponderTerminate: () => Animated.spring(x, { toValue: 0, useNativeDriver: false }).start() }), []);
  return <View onLayout={e => { w.current = e.nativeEvent.layout.width; }} style={{ flex: 1, minHeight: 62, borderRadius: 31, backgroundColor: c ?? '#fff', borderBottomWidth: 4, borderColor: shade(c ?? '#fff', -.18), flexDirection: 'row', overflow: 'hidden' }}>
    {o.map((s, i) => { const gone = off.includes(s), yes = won === s; return <Pressable key={s} testID={`${id}-${s}`} accessibilityRole="button" accessibilityLabel={s} accessibilityState={{ disabled: gone || !!won }} disabled={gone || !!won} onPress={() => go(i)} style={{ flex: 1, backgroundColor: yes ? '#8CE5AA' : gone ? 'rgba(60,70,90,.16)' : i ? '#FFEBC2' : '#D3E9FF', paddingLeft: i ? 33 : 13, paddingRight: i ? 13 : 33, paddingVertical: 8, ...mid }}><T w="h" s={size} c={ink && c ? ink : INK} a="center" style={{ opacity: gone ? .45 : 1 }}>{s}</T></Pressable>; })}
    <Animated.View {...pan.panHandlers} testID={id + '-puck'} style={{ position: 'absolute', left: '50%', marginLeft: -27, top: '50%', marginTop: -27, width: 54, height: 54, borderRadius: 27, backgroundColor: '#FFC93C', borderWidth: 4, borderColor: '#fff', transform: [{ translateX: x }], ...mid }}><Svg width={30} height={18} viewBox="0 0 30 18" pointerEvents="none"><Path d="M9 2 L2 9 L9 16 M21 2 L28 9 L21 16 M5 9 H25" fill="none" stroke="#5A3D00" strokeWidth={3.200} strokeLinecap="round" strokeLinejoin="round" /></Svg></Animated.View></View>;
}
/** `won` is the answer that turned out right. `look` fixes the way of answering, else the lesson’s look book decides. */
export function Answers({ id, o, off = [], won, on, size = 22, c, ink, bottom = 20, look }: { id: string; o: string[]; off?: string[]; won?: string; on: (s: string) => void; size?: number; c?: string; ink?: string; bottom?: number; look?: Look }) {
  const own = useRef<LookBook | null>(null), b = useContext(Looks) ?? (own.current ??= lookBook(id, false)), l = look ?? lookOf(b, id, o);
  return <View style={{ position: 'absolute', left: 16, right: 16, bottom: l === 'pals' ? Math.max(4, bottom - 14) : bottom, flexDirection: 'row', alignItems: 'flex-end', gap: 10, zIndex: 12 }}>{l === 'slide' ? <Slide id={id} o={o} off={off} won={won} on={on} size={size} c={c} ink={ink} /> : o.map((s, i) => <Option key={s} look={l} id={`${id}-${s}`} s={s} i={i} n={o.length} size={size} c={c} ink={ink} dark={b.dark} seed={b.seed} st={won === s ? 'won' : off.includes(s) ? 'off' : ''} dis={!!won || off.includes(s)} on={() => on(s)} />)}</View>;
}
