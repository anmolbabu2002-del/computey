/** Master tests: three programs from an empty page at the end of a world, the wall of seals, and the certificate. */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { buzz, sfx } from '../audio';
import { WORLDS } from '../content';
import { Ico } from '../editor/Editor';
import { useNav } from '../nav';
import { useStore } from '../store';
import { MASTER, MASTERS, type Master, masterKey, sealOf } from '../studio/masters';
import { BACK, D, Dots, Tap } from '../studio/look';
import { LEVEL, QUEST_XP } from '../studio/quests';
import { useStudio } from '../studio/useStudio';
import { type Piece, Work } from '../studio/Work';
import { shade } from '../theme';
import { Bar, Btn, Confetti, Page, Pop, T } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { Seal } from '../ui/Seal';
import { useW } from '../visuals';
import { Room, Wait } from './QuestPage';

const TICK = 'M6 12.500l4 4l8 -9', worldOf = (id: string) => WORLDS.find(w => w.id === id)!, file = (w: string, id: string) => `exams/${w}/${id}.py`;

export function MasterPage({ route }: any) {
  const m = MASTER[route.params?.id] ?? MASTERS[0], w = worldOf(m.w), nav = useNav(), { sh, save } = useStudio(), s = useStore(), { done, seal } = sealOf(m, s.chests), open = !!s.exams[m.w] || done > 0, [fresh, setFresh] = useState(!!route.params?.fresh && !!seal), next = m.parts.findIndex((_, i) => !s.chests['quest:' + masterKey(m, i)]);
  const go = (n: number) => { sfx('whoosh'); nav.navigate('MasterPart', { id: m.w, n }); }, last = WORLDS.indexOf(w) === WORLDS.length - 1;
  /** Write the peeked ones again. The old program stays in the folder. */
  const again = () => { const c = { ...s.chests }; m.parts.forEach((p, i) => { const k = masterKey(m, i); if (!c['peek:' + k]) return; delete c['peek:' + k]; delete c['quest:' + k]; const f = file(m.w, p.id); if (sh?.files[f] !== undefined) { sh.files[f.replace('.py', '_old.py')] = sh.files[f]; delete sh.files[f]; } }); save(); s.set({ chests: c }); setFresh(false); sfx('whoosh'); };
  return <Room>{(W, H) => <View testID="master" style={{ width: W, height: H }}>
    <ScrollView contentContainerStyle={{ paddingBottom: 112 }}>
      <View style={{ backgroundColor: shade(w.color, -.38), alignItems: 'center', paddingHorizontal: 20, paddingTop: 52, paddingBottom: 24, gap: 9, borderBottomLeftRadius: 34, borderBottomRightRadius: 34 }}>{fresh ? <Stamp><Seal w={w} seal={seal} size={H < 620 ? 128 : 164} /></Stamp> : <Seal w={w} seal={seal} done={done} size={H < 620 ? 108 : 138} dark />}
        <T w="h" s={H < 620 ? 25 : 29} c="#fff" a="center">{m.name}</T><T w="b" s={16.5} c="rgba(255,255,255,.88)" a="center">{seal === 'gold' ? 'Three programs, all your own work. That’s a gold seal!' : seal ? 'All three work. Write the ones you looked up once more, and your seal turns to gold.' : open ? 'Three programs, from an empty page. No gaps to fill, just you and the editor.' : `First win the crown of ${w.name}. Then three empty pages are waiting for you.`}</T></View>
      <View style={{ padding: 16, gap: 11 }}>{m.parts.map((p, i) => { const k = masterKey(m, i), ok = !!s.chests['quest:' + k], peek = !!s.chests['peek:' + k], now = open && i === next; return <Pop key={p.id} d={i * 80} from="up"><Pressable testID={'master-' + i} accessibilityRole="button" accessibilityLabel={`Program ${i + 1}: ${p.name}${ok ? ', done' : open ? '' : ', locked'}`} accessibilityState={{ disabled: !open }} disabled={!open} onPress={() => go(i)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 13, minHeight: 82, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 12, backgroundColor: ok ? '#143A2C' : now ? '#2B3A5E' : D.card, opacity: pressed ? .7 : open ? 1 : .55 })}>
        <View style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? D.go : now ? D.sun : D.line }}>{ok ? <Ico d={TICK} s={27} /> : open ? <T w="h" s={21} c={now ? '#3A2C00' : D.ink}>{i + 1}</T> : <Icon n="lock" s={21} c={D.dim} />}</View>
        <View style={{ flex: 1, gap: 4 }}><T w="h" s={18.5} c={D.ink}>{p.name}</T><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><Dots n={p.lv} /><T w="x" s={14} c={ok ? '#7EE2A0' : D.dim}>{ok ? (peek ? 'Done, with a look at a solution' : 'Done, all your own') : `${LEVEL[p.lv]}, ${QUEST_XP[p.lv]} XP`}</T></View></View></Pressable></Pop>; })}
        {!seal && <View style={{ backgroundColor: D.card, borderRadius: 18, padding: 15, gap: 8 }}><T w="h" s={16.5} c={D.sun}>Good to know</T>{['Take all the time you want. Your code is saved.', 'Hints are fine. Even experts look things up.', 'Never opened a solution? Then the seal is gold.'].map(x => <View key={x} style={{ flexDirection: 'row', gap: 10 }}><Icon n="check" s={18} c="#4BE39B" c2={D.card} /><T w="b" s={15.5} c="#DCE6F7" style={{ flex: 1 }}>{x}</T></View>)}</View>}</View>
    </ScrollView>
    <Tap id="master-back" label="Go back" on={() => nav.goBack()} style={{ position: 'absolute', left: 8, top: 6, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ico d={BACK} s={25} /></Tap>
    <View style={{ position: 'absolute', left: 16, right: 16, bottom: 14, gap: 9 }}>{seal === 'silver' ? <Btn testID="go-gold" label="Go for gold" color={D.sun} ink="#3A2C00" onPress={again} /> : seal ? <Btn testID="to-seals" label={last ? 'See your certificate' : 'See all your seals'} color={D.sun} ink="#3A2C00" onPress={() => nav.navigate('Seals')} /> : open ? <Btn testID="master-go" label={done ? `Write program ${next + 1}` : 'Open the first page'} color={D.go} onPress={() => go(next)} /> : <Btn testID="to-world" label={`Go to ${w.name}`} color={D.go} onPress={() => { s.set({ world: w.id }); nav.popToTop(); nav.navigate('Tabs'); }} />}</View>
    {fresh && <Confetti k={1} />}
  </View>}</Room>;
}
/** The seal comes down hard, once. */
function Stamp({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.sequence([Animated.delay(250), Animated.timing(v, { toValue: 1, duration: 330, useNativeDriver: true }), Animated.spring(v, { toValue: 1.0001, useNativeDriver: true })]); a.start(); const t = [setTimeout(() => { sfx('boss'); buzz('heavy'); }, 560), setTimeout(() => sfx('perfect'), 1000)]; return () => { a.stop(); t.forEach(clearTimeout); }; }, []);
  return <Animated.View testID="stamp" style={{ opacity: v.interpolate({ inputRange: [0, .15, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [3.2, 1], extrapolate: 'clamp' }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-24deg', '-7deg'], extrapolate: 'clamp' }) }] }}>{children}</Animated.View>;
}
export function MasterPart({ route }: any) {
  const m: Master = MASTER[route.params?.id] ?? MASTERS[0], n = Math.max(0, Math.min(2, route.params?.n ?? 0)), x = m.parts[n], nav = useNav(), { sh, save } = useStudio(), chests = useStore(s => s.chests), left = m.parts.findIndex((_, i) => i !== n && !chests['quest:' + masterKey(m, i)]);
  const p: Piece = { ...x, e: m.e, key: masterKey(m, n), over: `${m.name}, ${n + 1} of 3`, path: file(m.w, x.id), won: left < 0 ? 'All three. Master!' : 'From an empty page!', next: left < 0 ? { s: 'Get your seal', go: () => nav.replace('Master', { id: m.w, fresh: true }) } : { s: `Next: ${m.parts[left].name}`, go: () => nav.replace('MasterPart', { id: m.w, n: left }) } };
  return <Room>{(w, h) => (sh ? <Work key={p.key} q={p} sh={sh} save={save} w={w} h={h} /> : <Wait />)}</Room>;
}
/** All seals in one place, on the paper that will be your certificate. */
export function Seals() {
  const nav = useNav(), s = useStore(), all = MASTERS.map(m => ({ m, w: worldOf(m.w), ...sealOf(m, s.chests) })), got = all.filter(x => x.seal).length, full = got === all.length, [yay] = useState(full ? 1 : 0), [[W, box], setBox] = useState([useW() + 8, 0]), z = Math.min(86, (W - 48 - 3 * 9) / 4);
  return <View style={{ flex: 1 }}><Page title="Master seals" onBack={() => nav.goBack()}>
    <View testID="certificate" onLayout={e => setBox([Math.round(e.nativeEvent.layout.width), Math.round(e.nativeEvent.layout.height)])} style={{ backgroundColor: '#FFFBEF', borderRadius: 14, paddingHorizontal: 24, paddingTop: 34, paddingBottom: 28, alignItems: 'center', gap: 8 }}>{box > 0 && <Svg width={W} height={box} style={{ position: 'absolute', left: 0, top: 0 }}><Rect x={8} y={8} width={W - 16} height={box - 16} rx={8} fill="none" stroke={full ? '#D99A12' : '#D9CDAA'} strokeWidth={3} /><Rect x={14} y={14} width={W - 28} height={box - 28} rx={5} fill="none" stroke={full ? '#F2C54A' : '#EBE2C8'} strokeWidth={1.500} />{[[20, 20, 0], [W - 20, 20, 90], [W - 20, box - 20, 180], [20, box - 20, 270]].map(([x, y, r]) => <Path key={r} d="M0 26 C2 10 10 2 26 0 M0 15 C2 7 7 2 15 0" transform={`translate(${x} ${y}) rotate(${r})`} fill="none" stroke={full ? '#D99A12' : '#D9CDAA'} strokeWidth={3} strokeLinecap="round" />)}</Svg>}
      <T w="x" s={14} c="#8A7436">{full ? 'This is to certify that' : 'Your certificate is waiting'}</T><T w="h" s={27} c="#3B2F12" a="center" n={1}>{s.name || 'Mystery Learner'}</T><T w="b" s={15.5} c="#6B5A2C" a="center">{full ? `wrote ${all.length * 3} programs from an empty page, from the first class to causal inference, and is now a` : `needs ${all.length} master seals to become a`}</T><T w="h" s={W < 330 ? 21 : 24} c={full ? '#B97908' : '#A8976A'} a="center">Machine Learning Expert</T>
      <Bar v={got / all.length} color="#F2B92B" bg="#EFE6CC" h={13} style={{ alignSelf: 'stretch', marginTop: 4 }} /><T w="h" s={15} c="#8A7436">{got} of {all.length} seals</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 9, rowGap: 14, paddingTop: 8 }}>{all.map(x => <Pressable key={x.w.id} testID={'seal-' + x.w.id} accessibilityRole="button" onPress={() => { sfx('tap'); nav.navigate('Master', { id: x.w.id }); }} style={({ pressed }) => ({ width: z, alignItems: 'center', gap: 3, opacity: pressed ? .6 : 1 })}><Seal w={x.w} seal={x.seal} done={x.done} size={z - 6} /><T w="x" s={12.500} c={x.seal ? '#5C4A17' : '#9A8C66'} a="center">{x.m.name.replace(' master', '')}</T></Pressable>)}</View></View>
    <T w="b" s={15} a="center" style={{ opacity: .7 }}>Each seal: three programs, written from an empty page and checked by hidden tests.</T>
  </Page>{yay > 0 && <Confetti k={yay} />}</View>;
}
