import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Modal, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { F, shade, useTheme } from '../theme';
import { useStore } from '../store';
import { Sfx, buzz, sfx } from '../audio';
import { Icon, IconName } from './Icon';
import { glyphs, signs } from './glyph';

export const ND = Platform.OS !== 'web';
export const MAXW = 560;

/** Text. `w`: h display, x extra bold, b bold, r regular, m mono. */
export function T({ children, w = 'b', s = 16, c, a, style, n, up }: { children: React.ReactNode; w?: keyof typeof F; s?: number; c?: string; a?: 'left' | 'center' | 'right'; style?: StyleProp<TextStyle>; n?: number; up?: boolean }) {
  const th = useTheme(), draw = (x: string) => (w === 'h' || w === 'hm' ? glyphs(x, s) : signs(x));
  return <Text maxFontSizeMultiplier={1.25} numberOfLines={n} style={[{ fontFamily: F[w], fontSize: s, lineHeight: Math.round(s * (w === 'h' ? 1.2 : 1.36)), color: c ?? th.ink, textAlign: a, textTransform: up ? 'uppercase' : undefined, letterSpacing: up ? 0.6 : 0 }, style]}>{typeof children === 'string' ? draw(children) : Array.isArray(children) ? React.Children.map(children, x => (typeof x === 'string' ? draw(x) : x)) : children}</Text>;
}
export const Row = ({ children, g = 8, style, wrap }: { children: React.ReactNode; g?: number; style?: StyleProp<ViewStyle>; wrap?: boolean }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap: g, flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;

/** The chunky button: a coloured lip underneath that disappears as you press. */
export function Btn({ label, onPress, color, ink = '#fff', icon, disabled, ghost, small, style, sound = 'tap', testID }: { label: string; onPress: () => void; color?: string; ink?: string; icon?: IconName; disabled?: boolean; ghost?: boolean; small?: boolean; style?: StyleProp<ViewStyle>; sound?: Sfx | null; testID?: string }) {
  const th = useTheme();
  const col = disabled ? th.line : ghost ? th.card : color ?? th.primary, edge = disabled ? th.lineDeep : ghost ? th.line : shade(color ?? th.primary, -0.24);
  const fg = disabled ? th.faint : ghost ? color ?? th.sub : ink, h = small ? 40 : 52;
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled}
      onPress={() => { if (sound) sfx(sound); buzz('light'); onPress(); }} style={[{ height: h + 4 }, style]}>
      {({ pressed }) => (
        <View style={{ flex: 1, borderRadius: small ? 13 : 16, backgroundColor: edge, paddingBottom: pressed || disabled ? 0 : 4, paddingTop: pressed || disabled ? 4 : 0, ...(ghost ? { borderWidth: 0 } : {}) }}>
          <View style={{ flex: 1, borderRadius: small ? 13 : 16, backgroundColor: col, borderWidth: ghost ? 2 : 0, borderColor: th.line, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: small ? 14 : 20 }}>
            {icon && <Icon n={icon} s={small ? 17 : 21} c={fg} c2={col} />}
            <T w="h" s={small ? 15 : 17.5} c={fg} n={1}>{label}</T>
          </View>
        </View>
      )}
    </Pressable>
  );
}

export type Tone = 'idle' | 'on' | 'good' | 'bad' | 'dim';
/** An answer tile with the same pressable lip. */
export function Tile({ children, onPress, tone = 'idle', disabled, style, pad = 14, label, center, testID }: { children: React.ReactNode; onPress?: () => void; tone?: Tone; disabled?: boolean; style?: StyleProp<ViewStyle>; pad?: number; label?: string; center?: boolean; testID?: string }) {
  const th = useTheme();
  const [bg, bd] = tone === 'on' ? [th.blueSoft, th.blue] : tone === 'good' ? [th.primarySoft, th.primary] : tone === 'bad' ? [th.badSoft, th.bad] : [th.card, th.line];
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: tone === 'on', disabled: !!disabled }} disabled={disabled} onPress={() => { buzz('pick'); onPress?.(); }} style={[{ opacity: tone === 'dim' ? 0.42 : 1 }, style]}>
      {({ pressed }) => (
        <View style={{ borderRadius: 16, borderWidth: 2, borderColor: bd, borderBottomWidth: pressed ? 2 : 4.5, marginTop: pressed ? 2.5 : 0, backgroundColor: bg, paddingHorizontal: pad, paddingVertical: pad * 0.86, alignItems: center ? 'center' : undefined, justifyContent: 'center', flexGrow: 1 }}>{children}</View>
      )}
    </Pressable>
  );
}
export function Card({ children, style, onPress, color, label }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; color?: string; label?: string }) {
  const th = useTheme();
  const box: ViewStyle = { borderRadius: 20, borderWidth: color ? 0 : 2, borderColor: th.line, backgroundColor: color ?? th.card, padding: 16 };
  if (!onPress) return <View style={[box, style]}>{children}</View>;
  const { flex, width, alignSelf } = StyleSheet.flatten(style) ?? {};
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => { sfx('tap'); buzz('light'); onPress(); }} style={{ flex, width, alignSelf }}>{({ pressed }) => <View style={[box, { borderBottomWidth: color ? 0 : pressed ? 2 : 5, marginTop: pressed && !color ? 3 : 0, opacity: pressed && color ? 0.92 : 1 }, style, { flex: undefined, flexGrow: 1, width: undefined, alignSelf: undefined }]}>{children}</View>}</Pressable>;
}
export function Bar({ v, color, h = 14, bg, style, shine = true }: { v: number; color?: string; h?: number; bg?: string; style?: StyleProp<ViewStyle>; shine?: boolean }) {
  const th = useTheme(), a = useRef(new Animated.Value(v)).current;
  useEffect(() => { Animated.spring(a, { toValue: v, friction: 9, tension: 60, useNativeDriver: false }).start(); }, [v]);
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }} style={[{ height: h, borderRadius: h, backgroundColor: bg ?? th.line, overflow: 'hidden' }, style]}>
      <Animated.View style={{ height: h, minWidth: v > 0 ? h : 0, borderRadius: h, backgroundColor: color ?? th.primary, width: a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) }}>
        {shine && h >= 10 && <View style={{ position: 'absolute', left: h * .5, right: h * .5, top: h * .24, height: h * .22, borderRadius: 9, backgroundColor: '#fff', opacity: .32 }} />}
      </Animated.View>
    </View>
  );
}
/** Entrance: pops or slides in after `d` ms. */
export function Pop({ children, d = 0, style, from = 'scale' }: { children: React.ReactNode; d?: number; style?: StyleProp<ViewStyle>; from?: 'scale' | 'up' | 'down' | 'right' }) {
  const calm = useStore(s => s.settings.calm), a = useRef(new Animated.Value(calm ? 1 : 0)).current;
  useEffect(() => { if (!calm) Animated.spring(a, { toValue: 1, delay: d, friction: from === 'scale' ? 5.5 : 9, tension: 75, useNativeDriver: ND }).start(); }, []);
  const tr = from === 'scale' ? [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [.6, 1] }) }] : from === 'right' ? [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [46, 0] }) }] : [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [from === 'up' ? 34 : -34, 0] }) }];
  return <Animated.View style={[{ opacity: a.interpolate({ inputRange: [0, .4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }), transform: tr }, style]}>{children}</Animated.View>;
}
export function Pulse({ children, on = true, style, amt = .05 }: { children: React.ReactNode; on?: boolean; style?: StyleProp<ViewStyle>; amt?: number }) {
  const calm = useStore(s => s.settings.calm), a = useRef(new Animated.Value(0)).current;
  useEffect(() => { if (!on || calm) { a.setValue(0); return; } const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 620, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }), Animated.timing(a, { toValue: 0, duration: 620, easing: Easing.inOut(Easing.sin), useNativeDriver: ND })])); l.start(); return () => l.stop(); }, [on, calm]);
  return <Animated.View style={[{ transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + amt] }) }] }, style]}>{children}</Animated.View>;
}
export function CountUp({ to, s = 28, c, prefix = '', suffix = '', ms = 850, d = 0, tick }: { to: number; s?: number; c?: string; prefix?: string; suffix?: string; ms?: number; d?: number; tick?: boolean }) {
  const [v, setV] = useState(0);
  useEffect(() => { let raf = 0, last = -1; const t0 = Date.now() + d; const f = () => { const k = Math.min(1, Math.max(0, (Date.now() - t0) / ms)), n = Math.round(to * (1 - Math.pow(1 - k, 3))); if (n !== last) { setV(n); if (tick && n % 3 === 0 && n > 0) sfx('tick'); last = n; } if (k < 1) raf = requestAnimationFrame(f); }; f(); return () => cancelAnimationFrame(raf); }, [to]);
  return <T w="h" s={s} c={c}>{prefix}{v}{suffix}</T>;
}
export function Pill({ icon, v, c, onPress, label }: { icon: IconName; v: string | number; c: string; onPress?: () => void; label: string }) {
  return <Pressable accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={`${label}: ${v}`} onPress={onPress} disabled={!onPress} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 32 }}><Icon n={icon} s={23} c={c} /><T w="h" s={17} c={c}>{v}</T></Pressable>;
}
export function Tag({ s, c, bg, icon }: { s: string; c?: string; bg?: string; icon?: IconName }) {
  const th = useTheme();
  return <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center', alignSelf: 'flex-start', backgroundColor: bg ?? th.soft, borderRadius: 9, paddingHorizontal: 9, paddingVertical: 4 }}>{icon && <Icon n={icon} s={14} c={c ?? th.sub} />}<T w="x" s={12.5} c={c ?? th.sub}>{s}</T></View>;
}

const CONF = ['#12A862', '#FFC21A', '#1B93E6', '#F0529C', '#8656F0', '#FF7F1F', '#1EC9B6'];
/** Confetti burst. Bump `k` to fire again. */
export function Confetti({ k = 1, n = 46, top = 0.32 }: { k?: number; n?: number; top?: number }) {
  const { width, height } = useWindowDimensions(), calm = useStore(s => s.settings.calm), a = useRef(new Animated.Value(0)).current;
  const W = Math.min(width, MAXW);
  const ps = useMemo(() => Array.from({ length: n }, (_, i) => { const an = Math.random() * Math.PI * 2, v = 90 + Math.random() * W * .55; return { dx: Math.cos(an) * v, up: -Math.abs(Math.sin(an)) * v * 1.15 - 40, fall: height * (.45 + Math.random() * .5), r: (Math.random() - .5) * 1400, c: CONF[i % CONF.length], w: 7 + Math.random() * 6, h: 9 + Math.random() * 8, round: Math.random() < .3 }; }), [k, W]);
  useEffect(() => { if (calm || !k) return; a.setValue(0); Animated.timing(a, { toValue: 1, duration: 2300, easing: Easing.linear, useNativeDriver: ND }).start(); }, [k]);
  if (calm || !k) return null;
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 50, overflow: 'hidden' }}>{ps.map((p, i) => <Animated.View key={i} style={{ position: 'absolute', left: '50%', top: height * top, width: p.w, height: p.round ? p.w : p.h, borderRadius: p.round ? 9 : 2, backgroundColor: p.c, opacity: a.interpolate({ inputRange: [0, .02, .72, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateX: a.interpolate({ inputRange: [0, .3, 1], outputRange: [0, p.dx * .8, p.dx * 1.15] }) }, { translateY: a.interpolate({ inputRange: [0, .12, .3, 1], outputRange: [0, p.up * .75, p.up, p.fall] }) }, { rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', p.r + 'deg'] }) }] }} />)}</View>;
}

/** Bottom sheet. */
export function Sheet({ open, onClose, children, color, top }: { open: boolean; onClose?: () => void; children: React.ReactNode; color?: string; /** hangs from the top, so the keyboard can't cover it */ top?: boolean }) {
  const th = useTheme(), ins = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: top ? 'flex-start' : 'flex-end', alignItems: 'center' }}>
        <Pressable accessibilityLabel="Close" onPress={onClose} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(8,20,28,.55)' }} />
        {open && <Pop from={top ? 'down' : 'up'} style={{ width: '100%', maxWidth: MAXW }}><View style={{ backgroundColor: color ?? th.bg, ...(top ? { borderBottomLeftRadius: 28, borderBottomRightRadius: 28 } : { borderTopLeftRadius: 28, borderTopRightRadius: 28 }), padding: 20, paddingTop: top ? ins.top + 16 : 20, paddingBottom: top ? 20 : Math.max(20, ins.bottom + 12), maxHeight: Dimensions.get('window').height * .88 }}>{children}</View></Pop>}
      </View>
    </Modal>
  );
}
/** Page frame: centred column on wide screens, safe-area aware. */
export function Page({ children, title, onBack, right, scroll = true, pad = 16, bg, foot }: { children: React.ReactNode; title?: string; onBack?: () => void; right?: React.ReactNode; scroll?: boolean; pad?: number; bg?: string; foot?: React.ReactNode }) {
  const th = useTheme(), ins = useSafeAreaInsets();
  const body = <View style={{ width: '100%', maxWidth: MAXW, alignSelf: 'center', padding: pad, gap: 14, flexGrow: 1 }}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: bg ?? th.bg, paddingTop: ins.top }}>
      {title !== undefined && <Row style={{ height: 54, paddingHorizontal: 12, width: '100%', maxWidth: MAXW, alignSelf: 'center' }} g={6}>
        {onBack && <IconBtn n="back" onPress={onBack} label="Go back" />}
        <T w="h" s={21} style={{ flex: 1, paddingLeft: onBack ? 2 : 6 }} n={1}>{title}</T>{right}
      </Row>}
      {scroll ? <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: foot ? 16 : 32 + ins.bottom, flexGrow: 1 }}>{body}</ScrollView> : <View style={{ flex: 1 }}>{body}</View>}
      {foot && <View style={{ width: '100%', maxWidth: MAXW, alignSelf: 'center', padding: 16, paddingBottom: Math.max(16, ins.bottom + 8), borderTopWidth: 2, borderColor: th.line }}>{foot}</View>}
    </View>
  );
}
export function IconBtn({ n, onPress, label, c, s = 24 }: { n: IconName; onPress: () => void; label: string; c?: string; s?: number }) {
  const th = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={6} onPress={() => { sfx('tap'); onPress(); }} style={({ pressed }) => ({ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: pressed ? .5 : 1 })}><Icon n={n} s={s} c={c ?? th.sub} c2={th.bg} /></Pressable>;
}
export function Seg<K extends string>({ opts, v, onChange, color }: { opts: [K, string][]; v: K; onChange: (k: K) => void; color?: string }) {
  const th = useTheme();
  return <Row g={4} style={{ backgroundColor: th.soft, borderRadius: 14, padding: 4 }}>{opts.map(([k, l]) => <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: v === k }} onPress={() => { sfx('select'); buzz('pick'); onChange(k); }} style={{ flex: 1, minHeight: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, backgroundColor: v === k ? th.card : 'transparent', borderWidth: v === k ? 2 : 0, borderColor: th.line }}><T w="x" s={14} n={2} a="center" c={v === k ? color ?? th.primaryInk : th.sub}>{l}</T></Pressable>)}</Row>;
}
/** Speech bubble used next to the mascot. */
/** A quiet tinted note at the top of a page. */
export function Note({ children }: { children: React.ReactNode }) { const th = useTheme(); return <View style={{ backgroundColor: th.soft, borderRadius: 18, borderLeftWidth: 6, borderColor: th.gold, paddingHorizontal: 15, paddingVertical: 12 }}>{children}</View>; }
export function Bubble({ children, tail = 'left', style }: { children: React.ReactNode; tail?: 'left' | 'down' | 'none'; style?: StyleProp<ViewStyle> }) {
  const th = useTheme();
  return (
    <View style={[{ borderWidth: 2, borderColor: th.line, borderRadius: 18, backgroundColor: th.card, paddingHorizontal: 14, paddingVertical: 11 }, style]}>
      {tail === 'left' && <View style={{ position: 'absolute', left: -11, top: 22 }}><Svg width={13} height={20} viewBox="0 0 13 20"><Path d="M13 1L2 10l11 9" fill={th.card} stroke={th.line} strokeWidth={2} /><Rect x="11.200" y="2" width="3" height="16" fill={th.card} /></Svg></View>}
      {tail === 'down' && <View style={{ position: 'absolute', bottom: -12, left: '50%', marginLeft: -10 }}><Svg width={20} height={13} viewBox="0 0 20 13"><Path d="M1 0l9 11 9-11" fill={th.card} stroke={th.line} strokeWidth={2} /><Rect x="2" y="-1" width="16" height="2.600" fill={th.card} /></Svg></View>}
      {children}
    </View>
  );
}
export function Grad({ a, b, style, r = 0, id }: { a: string; b: string; style?: StyleProp<ViewStyle>; r?: number; id: string }) {
  return <View pointerEvents="none" style={[{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: r, overflow: 'hidden' }, style]}><Svg width="100%" height="100%" preserveAspectRatio="none"><Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={a} /><Stop offset="1" stopColor={b} /></LinearGradient></Defs><Rect width="100%" height="100%" fill={`url(#${id})`} /></Svg></View>;
}
