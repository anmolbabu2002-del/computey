/** Building blocks for hand-made lessons. Every lesson is its own little game; these are only its hands and voice. */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleProp, Text, useWindowDimensions, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { F, shade } from '../theme';
import { buzz, sfx } from '../audio';
import { Btn, ND, Pop, T } from '../ui/kit';
import { glyphs } from '../ui/glyph';
import type { IconName } from '../ui/Icon';

export type Game = {
  /** A good move. `key` names the challenge, so only the first try at each one counts for memory. */
  ok: (c: string | undefined, key: string, say?: string) => void;
  /** A miss. Never costs a heart here: the game must react and help instead. */
  no: (c: string | undefined, key: string, say?: string) => void;
  tip: (s: string) => void; pop: (s: string) => void; prog: (v: number) => void; end: () => void; name: string;
};
export type P = { g: Game; W: number; H: number };
/** bg: screen colour, dark: light text on it, bar: progress colour, art: the sticker you win. */
export type PlayDef = { bg: string; dark: boolean; bar: string; art: [string, string]; el: React.ComponentType<P> };

/** Timers that die with the screen. */
export function useAfter() {
  const ts = useRef<any[]>([]);
  useEffect(() => () => ts.current.forEach(clearTimeout), []);
  return useCallback((ms: number, f: () => void) => { ts.current.push(setTimeout(f, ms)); }, []);
}
/** True once nothing has changed for a while: time to point at the next move. */
export function useIdle(key: unknown, ms = 5000) {
  const [on, set] = useState(false);
  useEffect(() => { set(false); const t = setTimeout(() => set(true), ms); return () => clearTimeout(t); }, [key, ms]);
  return on;
}
export const useVal = (v = 0) => useRef(new Animated.Value(v)).current;
export const to = (a: Animated.Value, v: number, ms: number, o: { ease?: (n: number) => number; native?: boolean; d?: number; then?: () => void } = {}) => Animated.timing(a, { toValue: v, duration: ms, delay: o.d ?? 0, easing: o.ease ?? Easing.inOut(Easing.quad), useNativeDriver: o.native ?? ND }).start(e => { if (e.finished) o.then?.(); });
export const spring = (a: Animated.Value, v: number, o: { native?: boolean; friction?: number } = {}) => Animated.spring(a, { toValue: v, friction: o.friction ?? 6, tension: 80, useNativeDriver: o.native ?? ND }).start();

export const Emo = ({ e, s, style }: { e: string; s: number; style?: any }) => <Text allowFontScaling={false} style={[{ fontSize: s, lineHeight: Math.round(s * 1.24), width: s * 1.36, textAlign: 'center', color: '#000' }, style]}>{e}</Text>;
/** Centres its children on a point of the board. */
export const At = ({ x, y, w, h, children, style, z }: { x: number; y: number; w: number; h: number; children?: React.ReactNode; style?: StyleProp<ViewStyle>; z?: number }) => <View pointerEvents="box-none" style={[{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, alignItems: 'center', justifyContent: 'center', zIndex: z }, style]}>{children}</View>;
export const Back = ({ W, H, children }: { W: number; H: number; children: React.ReactNode }) => <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, overflow: 'hidden' }}><Svg width={W} height={H}>{children}</Svg></View>;

/** Tells the host how tall the headline is, so messages always land right below it. */
export const SayBox = React.createContext<(bottom: number) => void>(() => {});
/** Keeps short sums like 2 × 3 = 6 on one line. */
const glue = (s: string) => { const f = (t: string) => t.replace(/(^|[\s(*])(\S{1,4}) ([−×=+·⊙]) (?=\S{1,4}(\s|[.,?!*)]|$))/g, '$1$2\u00a0$3\u00a0'); return f(f(s)); };
/** One short line, spoken word by word. **Bold** words glow, `code` is typed in the code font. */
export function Say({ s, c = '#fff', hi = '#FFD84A', size: want = 22, top = 2 }: { s: string; c?: string; hi?: string; size?: number; top?: number }) {
  const size = useWindowDimensions().width < 350 ? Math.min(want, 19) : want;
  const ws = useMemo(() => { let b = false, m = false; return glue(s).split(/(\*\*|`|[ \n]+)/).filter(x => x).flatMap(x => { if (x === '`') { m = !m; return []; } if (x === '**' && !m) { b = !b; return []; } return [{ x: /^[ \n]+$/.test(x) ? ' ' : x, b, m }]; }); }, [s]), [n, setN] = useState(0), tell = React.useContext(SayBox);
  useEffect(() => { setN(0); const i = setInterval(() => setN(k => { if (k >= ws.length) clearInterval(i); return k + 2; }), 48); return () => clearInterval(i); }, [ws]);
  return <View pointerEvents="none" accessibilityLiveRegion="polite" onLayout={e => tell(top + e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 18, right: 18, top, minHeight: 60, alignItems: 'center', justifyContent: 'center', zIndex: 20 }}><Text maxFontSizeMultiplier={1.15} style={{ fontFamily: F.h, fontSize: size, lineHeight: size * 1.27, textAlign: 'center', color: c }}>{ws.map((w, i) => <Text key={i} style={{ color: i > n ? 'transparent' : w.b || w.m ? hi : c, ...(w.m ? { fontFamily: F.mb, fontSize: size * .86 } : null) }}>{w.m ? w.x : glyphs(w.x, size)}</Text>)}</Text></View>;
}
export const Go = ({ s, on, c = '#12A862', ink, dis, icon, id = 'go' }: { s: string; on: () => void; c?: string; ink?: string; dis?: boolean; icon?: IconName; id?: string }) => <View style={{ position: 'absolute', left: 20, right: 20, bottom: 16, zIndex: 30 }}><Pop from="up"><Btn testID={id} label={s} color={c} ink={ink} disabled={dis} icon={icon} onPress={on} /></Pop></View>;

/** A chunky chip to tap. */
export function Chip({ s, on, c = '#fff', ink = '#22323B', dis, w, id, size = 16.5, glow, children }: { s: string; on: () => void; c?: string; ink?: string; dis?: boolean; w?: number | string; id?: string; size?: number; glow?: boolean; children?: React.ReactNode }) {
  return <Pressable testID={id} accessibilityRole="button" accessibilityLabel={s} disabled={dis} onPress={() => { sfx('tap'); buzz('light'); on(); }} style={{ width: w as any, opacity: dis ? .45 : 1 }}>{({ pressed }) => <View style={{ minHeight: 48, borderRadius: 17, backgroundColor: c, borderBottomWidth: pressed ? 0 : 5, marginTop: pressed ? 5 : 0, borderColor: shade(c, -.2), paddingHorizontal: 13, paddingVertical: 9, alignItems: 'center', justifyContent: 'center', ...(glow ? { outlineWidth: 4, outlineColor: '#FFD84A', outlineStyle: 'solid', outlineOffset: 2 } as any : {}) }}>{children ?? <T w="h" s={size} c={ink} a="center">{s}</T>}</View>}</Pressable>;
}
/** Something you can pick up. `onDrop` returns true to keep it there; it glides whenever its home moves. */
export function Drag({ x, y, w, h, onDrop, onTap, onMove, dis, children, id, label, z = 5 }: { x: number; y: number; w: number; h: number; onDrop: (x: number, y: number) => boolean | void; onTap?: () => void; onMove?: (x: number, y: number) => void; dis?: boolean; children: React.ReactNode; id?: string; label?: string; z?: number }) {
  const p = useRef(new Animated.ValueXY()).current, d = useRef({ x: 0, y: 0 }), home = useRef({ x, y }), [up, setUp] = useState(false), cb = useRef({ onDrop, onTap, onMove, dis, x, y }); cb.current = { onDrop, onTap, onMove, dis, x, y };
  const back = () => { d.current = { x: 0, y: 0 }; Animated.spring(p, { toValue: { x: 0, y: 0 }, friction: 7, tension: 70, useNativeDriver: false }).start(); };
  useLayoutEffect(() => { const o = home.current; if (o.x !== x || o.y !== y) { p.setValue({ x: o.x + d.current.x - x, y: o.y + d.current.y - y }); home.current = { x, y }; back(); } }, [x, y]);
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !cb.current.dis, onMoveShouldSetPanResponder: () => !cb.current.dis, onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { p.stopAnimation(); setUp(true); sfx('tap'); buzz('pick'); },
    onPanResponderMove: (_, g) => { d.current = { x: g.dx, y: g.dy }; p.setValue(d.current); cb.current.onMove?.(cb.current.x + g.dx, cb.current.y + g.dy); },
    onPanResponderRelease: (_, g) => { setUp(false); if (Math.hypot(g.dx, g.dy) < 7) { back(); cb.current.onTap?.(); return; } if (!cb.current.onDrop(cb.current.x + g.dx, cb.current.y + g.dy)) back(); },
    onPanResponderTerminate: () => { setUp(false); back(); },
  }), []);
  return <Animated.View {...pan.panHandlers} testID={id} accessible accessibilityRole="button" accessibilityLabel={label} onAccessibilityTap={onTap} style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, alignItems: 'center', justifyContent: 'center', zIndex: up ? 60 : z, touchAction: 'none', userSelect: 'none', cursor: 'grab', transform: [{ translateX: p.x }, { translateY: p.y }, { scale: up ? 1.1 : 1 }, { rotate: up ? '-3deg' : '0deg' }] } as any}>{children}</Animated.View>;
}
/** A finger that shows what to do. dx/dy make it mime a drag. */
export function Hand({ x, y, dx = 0, dy = 0 }: { x: number; y: number; dx?: number; dy?: number }) {
  const a = useVal(), still = !dx && !dy;
  useEffect(() => { const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: still ? 480 : 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }), Animated.timing(a, { toValue: still ? 0 : 1.001, duration: still ? 480 : 260, useNativeDriver: ND })])); l.start(); return () => l.stop(); }, [still]);
  return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x - 12, top: y - 2, zIndex: 70, transform: still ? [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] : [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) }, { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) }] }}><Emo e="👆" s={38} /></Animated.View>;
}
/** A ring of sparks at a point. */
export function Burst({ x, y, k, c = ['#FFD84A', '#FF7FA5', '#6FE3FF', '#8CF0A8'], r = 74, n = 12 }: { x: number; y: number; k: number; c?: string[]; r?: number; n?: number }) {
  const a = useVal(); useEffect(() => { if (!k) return; a.setValue(0); to(a, 1, 620, { ease: Easing.out(Easing.cubic) }); }, [k]); if (!k) return null;
  return <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y, zIndex: 65 }}>{Array.from({ length: n }, (_, i) => { const t = i / n * 6.283 + (k % 3), q = r * (.7 + (i % 3) * .2); return <Animated.View key={i} style={{ position: 'absolute', width: 11, height: 11, left: -5, top: -5, borderRadius: i % 2 ? 6 : 3, backgroundColor: c[i % c.length], opacity: a.interpolate({ inputRange: [0, .6, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(t) * q] }) }, { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(t) * q] }) }, { scale: a.interpolate({ inputRange: [0, .4, 1], outputRange: [.4, 1.2, .5] }) }] }} />; })}</View>;
}
/** Shakes its children whenever `k` changes. */
export function Shake({ k, children, style, amt = 9 }: { k: number; children: React.ReactNode; style?: StyleProp<ViewStyle>; amt?: number }) {
  const a = useVal(); useEffect(() => { if (!k) return; Animated.sequence([1, -1, .7, -.5, 0].map(v => Animated.timing(a, { toValue: v, duration: 55, useNativeDriver: ND }))).start(); }, [k]);
  return <Animated.View pointerEvents="box-none" style={[{ transform: [{ translateX: a.interpolate({ inputRange: [-1, 1], outputRange: [-amt, amt] }) }] }, style]}>{children}</Animated.View>;
}
/** Gentle endless motion: bob, spin or sway. */
export function Move({ kind, ms = 1600, amt = 6, children, style, on = true }: { kind: 'bob' | 'spin' | 'sway'; ms?: number; amt?: number; children: React.ReactNode; style?: StyleProp<ViewStyle>; on?: boolean }) {
  const a = useVal(); useEffect(() => { if (!on) return; const e = kind === 'spin' ? Easing.linear : Easing.inOut(Easing.sin), l = Animated.loop(kind === 'spin' ? Animated.timing(a, { toValue: 1, duration: ms, easing: e, useNativeDriver: ND }) : Animated.sequence([Animated.timing(a, { toValue: 1, duration: ms / 2, easing: e, useNativeDriver: ND }), Animated.timing(a, { toValue: 0, duration: ms / 2, easing: e, useNativeDriver: ND })])); l.start(); return () => l.stop(); }, [on, kind, ms]);
  return <Animated.View style={[{ transform: kind === 'spin' ? [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] : kind === 'bob' ? [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, -amt] }) }] : [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: [`${-amt}deg`, `${amt}deg`] }) }] }, style]}>{children}</Animated.View>;
}
/** A card you throw left or right. */
export function Swipe({ x, y, w, h, onSwipe, children, left, right, hint }: { x: number; y: number; w: number; h: number; onSwipe: (d: -1 | 1) => void; children: React.ReactNode; left?: [string, string]; right?: [string, string]; hint?: boolean }) {
  const a = useVal(), gone = useRef(false), back = useRef<any>(null), cb = useRef(onSwipe); cb.current = onSwipe;
  useEffect(() => () => clearTimeout(back.current), []); // a card that is still wanted after a wrong swipe comes back
  const fly = (d: -1 | 1) => { if (gone.current) return; gone.current = true; sfx('whoosh'); buzz('light'); Animated.timing(a, { toValue: d * 520, duration: 230, useNativeDriver: false }).start(() => { cb.current(d); back.current = setTimeout(() => { gone.current = false; Animated.spring(a, { toValue: 0, friction: 7, useNativeDriver: false }).start(); }, 260); }); };
  const pan = useMemo(() => PanResponder.create({ onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false, onPanResponderMove: (_, g) => { if (!gone.current) a.setValue(g.dx); }, onPanResponderRelease: (_, g) => { if (Math.abs(g.dx) > 74 || Math.abs(g.vx) > .7) fly(g.dx > 0 ? 1 : -1); else Animated.spring(a, { toValue: 0, friction: 6, useNativeDriver: false }).start(); }, onPanResponderTerminate: () => Animated.spring(a, { toValue: 0, useNativeDriver: false }).start() }), []);
  useEffect(() => { if (!hint) return; const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 26, duration: 420, useNativeDriver: false }), Animated.timing(a, { toValue: -26, duration: 640, useNativeDriver: false }), Animated.timing(a, { toValue: 0, duration: 360, useNativeDriver: false }), Animated.delay(500)])); l.start(); return () => l.stop(); }, [hint]);
  const stamp = (d: -1 | 1, q: [string, string]) => <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 14, ...(d > 0 ? { left: 14 } : { right: 14 }), opacity: a.interpolate({ inputRange: d > 0 ? [20, 80] : [-80, -20], outputRange: d > 0 ? [0, 1] : [1, 0], extrapolate: 'clamp' }), borderWidth: 4, borderColor: q[1], borderRadius: 11, paddingHorizontal: 10, paddingVertical: 2, transform: [{ rotate: d > 0 ? '-12deg' : '12deg' }], backgroundColor: '#fff' }}><T w="h" s={22} c={q[1]}>{q[0]}</T></Animated.View>;
  return <Animated.View {...pan.panHandlers} testID="swipe" style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, zIndex: 8, touchAction: 'none', userSelect: 'none', cursor: 'grab', transform: [{ translateX: a }, { rotate: a.interpolate({ inputRange: [-300, 300], outputRange: ['-18deg', '18deg'] }) }] } as any}>{children}{right && stamp(1, right)}{left && stamp(-1, left)}</Animated.View>;
}
/** Is a point inside a hand-drawn loop? */
export const inside = (x: number, y: number, p: number[][]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const pathOf = (p: number[][]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
export const near = (x: number, y: number, a: number, b: number, r: number) => Math.hypot(x - a, y - b) < r;
/** A small sign with a stick, for naming things on the board. */
export const Sign = ({ s, c, ink = '#fff', w }: { s: string; c: string; ink?: string; w?: number }) => <View style={{ backgroundColor: c, borderRadius: 11, borderBottomWidth: 4, borderColor: shade(c, -.24), paddingHorizontal: 11, paddingVertical: 6, minWidth: w, alignItems: 'center' }}><T w="h" s={15} c={ink}>{s}</T></View>;
export const Bubble2 = ({ s, w, c = '#fff', ink = '#22323B' }: { s: string; w?: number; c?: string; ink?: string }) => <View style={{ maxWidth: w }}><View style={{ backgroundColor: c, borderRadius: 16, paddingHorizontal: 13, paddingVertical: 8 }}><T w="h" s={16} c={ink} a="center">{s}</T></View><Svg width={20} height={10} style={{ alignSelf: 'center', marginTop: -1 }}><Path d="M0 0h20L10 10z" fill={c} /></Svg></View>;
export { T, Pop, Btn, F, shade, sfx, buzz };
