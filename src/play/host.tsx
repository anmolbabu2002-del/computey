import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { buzz, sfx, sfxCorrect } from '../audio';
import { cheer } from '../engine/cheers';
import type { Answer } from '../store';
import { useStore } from '../store';
import { Bar, IconBtn, MAXW, ND, Pop, Row, T } from '../ui/kit';
import { Coder } from '../editor/Coder';
import { NbLab } from '../notebook/Lab';
import { TermLab } from '../shell/Lab';
import { SqlLab } from '../sql/Lab';
import type { Act } from './code';
import { Looks, lookBook } from './answers';
import { SayBox, type Game, type PlayDef } from './kit';

/** Runs one hand-made lesson: gives it the whole screen, listens to every move, and reports what was learned. `solo`: no game before, straight to the real tool. */
export function Host({ def, code, solo, lesson, onQuit, onEnd }: { def: PlayDef; code?: Act; solo?: boolean; lesson: string; onQuit: () => void; onEnd: (a: Answer[], best: number) => void }) {
  const ins = useSafeAreaInsets(), [size, setSize] = useState<[number, number] | null>(null), [v, setV] = useState(0), [toast, setToast] = useState<{ s: string; k: number; good: boolean | null } | null>(null), [big, setBig] = useState<{ s: string; k: number } | null>(null), [hot, setHot] = useState(0), [low, setLow] = useState(62), [writing, setWriting] = useState(!!solo), wrote = useRef(!!solo);
  const log = useRef<Answer[]>([]), seen = useRef(new Set<string>()), combo = useRef(0), best = useRef(0), t0 = useRef(Date.now()), over = useRef(false), tm = useRef<any>(null), ink = def.dark ? '#fff' : '#22323B';
  const say = (s: string, good: boolean | null) => { clearTimeout(tm.current); setToast({ s, k: Date.now(), good }); tm.current = setTimeout(() => setToast(null), good === null ? 3600 : good ? 1500 : 3200); };
  const note = (c: string | undefined, key: string, ok: boolean) => { if (seen.current.has(key)) return; seen.current.add(key); log.current.push({ c, ok, id: `~play~${lesson}~${key}`, lab: ok, ms: Math.min(20000, Date.now() - t0.current) }); t0.current = Date.now(); };
  const boom = useCallback((s: string) => { setBig({ s, k: Date.now() }); sfx('combo'); }, []);
  const g = useMemo<Game>(() => ({
    ok: (c, key, s) => { note(c, key, true); combo.current++; best.current = Math.max(best.current, combo.current); sfxCorrect(combo.current); buzz('ok'); setHot(combo.current); const five = combo.current % 5 === 0; if (five) setTimeout(() => sfx('combo'), 320); say((five ? `🔥 ${combo.current} in a row! ` : '') + (s ?? cheer('right')), true); },
    no: (c, key, s) => { note(c, key, false); combo.current = 0; setHot(0); sfx('wrong'); buzz('bad'); say(s ?? 'Not that one. Try again, it’s free!', false); },
    tip: s => say(s, null), pop: boom, prog: p => setV(!code || solo ? p : wrote.current ? .55 + p * .45 : p * .55),
    end: () => { if (over.current) return; if (code && !wrote.current) { wrote.current = true; sfx('whoosh'); setToast(null); setV(.55); setWriting(true); return; } over.current = true; onEnd(log.current, best.current); },
    name: useStore.getState().name,
  }), []);
  const book = useMemo(() => lookBook(lesson, !!def.dark), [lesson]), E = def.el; if (__DEV__) (globalThis as any).__end = g.end;
  return (
    <View style={{ flex: 1, backgroundColor: def.bg, paddingTop: ins.top }}>
      <StatusBar style={def.dark ? 'light' : 'dark'} />
      <Row style={{ height: 50, paddingHorizontal: 8, paddingRight: 20, width: '100%', maxWidth: MAXW, alignSelf: 'center' }} g={8}><IconBtn n="cross" s={22} label="Leave lesson" onPress={onQuit} c={ink} /><Bar v={v} h={13} color={def.bar} bg={def.dark ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.12)'} style={{ flex: 1 }} />{hot > 1 && <Pop key={hot}><View accessibilityLabel={`${hot} in a row`} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: 14, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: hot >= 5 ? '#FF7F1F' : def.dark ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.09)' }}><T s={hot >= 5 ? 18 : 15}>🔥</T><T w="h" s={hot >= 5 ? 18 : 16} c={hot >= 5 ? '#fff' : ink}>{hot}</T></View></Pop>}</Row>
      <View testID="board" onLayout={e => { const { width, height } = e.nativeEvent.layout; setSize(s => (s && Math.abs(s[0] - width) < 1 && Math.abs(s[1] - height) < 1 ? s : [width, height])); }} style={{ flex: 1, width: '100%', maxWidth: MAXW, alignSelf: 'center', marginBottom: ins.bottom, overflow: 'hidden', userSelect: 'none' } as any}>
        {size && <SayBox.Provider value={setLow}>{writing && code ? ('code' in code ? <Coder g={g} W={size[0]} H={size[1]} task={code.code} dark={def.dark} /> : 'nb' in code ? <NbLab g={g} W={size[0]} H={size[1]} task={code.nb} dark={def.dark} /> : 'sql' in code ? <SqlLab g={g} W={size[0]} H={size[1]} task={code.sql} dark={def.dark} /> : <TermLab g={g} W={size[0]} H={size[1]} task={code.term} pic={code.pic} dark={def.dark} />) : <Looks.Provider value={book}><E g={g} W={size[0]} H={size[1]} /></Looks.Provider>}</SayBox.Provider>}
        {toast && <View pointerEvents="none" key={`t${toast.k}`} style={{ position: 'absolute', left: 16, right: 16, top: low + 7, alignItems: 'center', zIndex: 80 }}><Pop from="down"><View accessibilityLiveRegion="polite" style={{ borderRadius: 18, paddingHorizontal: 17, paddingVertical: 10, backgroundColor: toast.good ? '#12A862' : toast.good === null ? '#FFD84A' : '#FF7F1F', borderBottomWidth: 4, borderColor: 'rgba(0,0,0,.2)' }}><T w="h" s={17} c={toast.good === null ? '#4A3300' : '#fff'} a="center">{toast.s}</T></View></Pop></View>}
        {big && <Big key={`b${big.k}`} s={big.s} done={() => setBig(null)} />}
      </View>
    </View>
  );
}
function Big({ s, done }: { s: string; done: () => void }) {
  const a = useRef(new Animated.Value(0)).current;
  React.useEffect(() => { Animated.sequence([Animated.spring(a, { toValue: 1, friction: 4.5, tension: 90, useNativeDriver: ND }), Animated.delay(650), Animated.timing(a, { toValue: 2, duration: 240, useNativeDriver: ND })]).start(done); }, []);
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: '34%', alignItems: 'center', zIndex: 90 }}><Animated.View style={{ backgroundColor: '#FFD84A', borderRadius: 24, borderWidth: 5, borderColor: '#fff', paddingHorizontal: 24, paddingVertical: 13, opacity: a.interpolate({ inputRange: [0, .3, 1, 2], outputRange: [0, 1, 1, 0] }), transform: [{ scale: a.interpolate({ inputRange: [0, 1, 2], outputRange: [.3, 1, 1.4] }) }, { rotate: '-4deg' }] }}><T w="h" s={29} c="#4A3300" a="center">{s}</T></Animated.View></View>;
}
