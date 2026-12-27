/** The library: one wooden shelf per world. Pull out a book to see what it is good for. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Linking, Pressable, ScrollView, View } from 'react-native';
import { WORLDS } from '../content';
import { KINDS, LIBRARY, type Kind, type Res } from '../content/library';
import { useNav } from '../nav';
import { Emo } from '../play/kit';
import { sfx } from '../audio';
import { useStore } from '../store';
import { blend, shade, useTheme } from '../theme';
import { Btn, Card, Page, Row, T, Tag } from '../ui/kit';
import { useW } from '../visuals';

const LEVEL = ['', 'Easy going', 'Takes some thinking', 'Hard, worth it'];
const TALL = [148, 136, 156, 141, 151, 133, 145, 139];
/** Colours of the backs: all from the same family as the world, but no two neighbours alike. */
const tint = (c: string, i: number) => [c, shade(c, -.3), blend(c, '#F5E3C0', .72), blend(c, '#2B2140', .55), blend(c, '#E8573F', .5), shade(c, -.14), blend(c, '#1F6F8B', .5), blend(c, '#F2B544', .6)][i % 8];
const dark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 150; };

function Spine({ r, i, w, c, open, mark, onPress }: { r: Res; i: number; w: number; c: string; open: boolean; mark: number; onPress: () => void }) {
  const y = useRef(new Animated.Value(0)).current, h = TALL[(i * 3 + r.spine.length) % 8], ink = dark(c) ? '#FFFFFF' : '#33261A', band = dark(c) ? '#FFFFFF44' : '#33261A33';
  useEffect(() => { Animated.spring(y, { toValue: open ? -14 : 0, friction: 6, tension: 120, useNativeDriver: true }).start(); }, [open]);
  return <Pressable testID={'book-' + r.id} accessibilityRole="button" accessibilityLabel={`${r.t}, ${KINDS[r.k].name}`} accessibilityState={{ expanded: open }} onPress={onPress} style={{ width: w, height: 172, justifyContent: 'flex-end' }}>
    <Animated.View style={{ width: w, height: h, borderRadius: 5, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: c, borderRightWidth: 3, borderColor: shade(c, -.25), overflow: 'hidden', transform: [{ translateY: y }] }}>
      <View style={{ position: 'absolute', top: 9, left: 0, right: 0, height: 3, backgroundColor: band }} /><View style={{ position: 'absolute', top: 15, left: 0, right: 0, height: 2, backgroundColor: band }} /><View style={{ position: 'absolute', bottom: 31, left: 0, right: 0, height: 2, backgroundColor: band }} />
      <View style={{ position: 'absolute', width: h - 54, height: w, left: (w - (h - 54)) / 2 - 1, top: 20 + (h - 54 - w) / 2, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-90deg' }] }}><T w="h" s={r.spine.length > 13 ? 12.5 : 14} c={ink} n={2} a="center" style={{ lineHeight: 15 }}>{r.spine}</T></View>
      <View style={{ position: 'absolute', bottom: 6, left: 0, right: 3, alignItems: 'center' }}><Emo e={KINDS[r.k].e} s={18} /></View>
      {mark > 0 && <View style={{ position: 'absolute', top: 0, right: 5, width: 10, height: 21, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, backgroundColor: mark === 2 ? '#37D67A' : '#FFC21A', borderWidth: 1.5, borderTopWidth: 0, borderColor: '#FFFFFFAA' }} />}
    </Animated.View>
  </Pressable>;
}

export function Library({ route }: any) {
  const th = useTheme(), nav = useNav(), W = useW(), books = useStore(s => s.books), shelve = useStore(s => s.shelve), now = useStore(s => s.world), [open, setOpen] = useState(''), [only, setOnly] = useState<'all' | 'mine' | Kind>(route?.params?.only ?? 'all'), [yay, setYay] = useState('');
  const read = LIBRARY.filter(r => books[r.id] === 2).length, mine = LIBRARY.filter(r => books[r.id] === 1).length;
  const shelves = useMemo(() => { const at = WORLDS.findIndex(w => w.id === now); return WORLDS.map((w, i) => ({ w, i, rs: LIBRARY.filter(r => r.w === w.id) })).sort((a, b) => (a.i === at ? -1 : b.i === at ? 1 : a.i - b.i)); }, [now]);
  const show = (r: Res) => only === 'all' || (only === 'mine' ? books[r.id] === 1 : r.k === only), pull = (id: string) => { sfx(open === id ? 'tap' : 'whoosh'); setYay(''); setOpen(open === id ? '' : id); };
  const tabs: ['all' | 'mine' | Kind, string][] = [['all', 'All'], ['mine', `My list${mine ? ` (${mine})` : ''}`], ...(['book', 'course', 'video', 'play', 'read', 'code', 'data'] as Kind[]).map(k => [k, KINDS[k].name] as [Kind, string])];
  const some = shelves.map(s => ({ ...s, rs: s.rs.filter(show) })).filter(s => s.rs.length);
  return <Page title="Library" onBack={() => nav.goBack()}>
    <T w="b" s={15.5} c={th.sub}>{read ? `${read} finished. ` : ''}Pull out a book. Everything here is free.</T>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>{tabs.map(([k, s]) => <Pressable key={k} testID={'lib-' + k} accessibilityRole="tab" accessibilityState={{ selected: only === k }} onPress={() => { sfx('select'); setOnly(k); setOpen(''); }} style={{ borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: only === k ? '#5B3420' : th.soft }}><T w="x" s={15} c={only === k ? '#fff' : th.ink}>{s}</T></Pressable>)}</ScrollView>
    {!some.length && <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 26 }}><Emo e="🔖" s={52} /><T w="h" s={18} a="center">Your list is empty</T><T w="b" s={15} c={th.sub} a="center">Pull out a book and tap “Put on my list”.</T></Card>}
    {some.map(({ w, i, rs }) => { const bw = Math.min(50, Math.floor((W - 20 - (rs.length - 1) * 4) / rs.length)), o = rs.find(r => r.id === open), v = o ? books[o.id] ?? 0 : 0;
      return <View key={w.id} style={{ gap: 0 }}>
        <Row g={8}><View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: w.color }} /><T w="h" s={17.5} style={{ flex: 1 }}>{w.name}</T><T w="b" s={13} c={th.sub}>{w.id === now ? 'You are here' : `World ${i + 1}`}</T></Row>
        <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 10, marginTop: -4 }}>{rs.map(r => <Spine key={r.id} r={r} i={LIBRARY.indexOf(r)} w={bw} c={tint(w.color, LIBRARY.filter(x => x.w === w.id).indexOf(r))} open={open === r.id} mark={books[r.id] ?? 0} onPress={() => pull(r.id)} />)}</View>
        <View style={{ height: 13, borderRadius: 4, backgroundColor: '#9A5B34', borderBottomWidth: 5, borderColor: '#6B3B1E' }} />
        {o && <Card style={{ marginTop: 10, gap: 9 }}><Row g={8} wrap><Tag s={KINDS[o.k].name} c="#fff" bg={dark(w.color) ? w.color : shade(w.color, -.35)} /><Tag s={LEVEL[o.lv]} /></Row><View style={{ gap: 2 }}><T w="h" s={19}>{o.t}</T><T w="b" s={14} c={th.sub}>{o.by}</T></View><T w="b" s={16}>{o.why}</T>
          <Btn label={o.k === 'book' || o.k === 'read' ? 'Read it' : o.k === 'video' ? 'Watch it' : 'Open it'} testID="lib-open" icon="next" onPress={() => { Linking.openURL(o.url).catch(() => {}); if (!v) shelve(o.id, 1); }} />
          <Row g={9}><Btn small ghost testID="lib-list" label={v === 1 ? 'Off my list' : 'Put on my list'} style={{ flex: 1 }} onPress={() => shelve(o.id, v === 1 ? 0 : 1)} /><Btn small ghost testID="lib-done" label={v === 2 ? 'Not finished' : 'Finished!'} style={{ flex: 1 }} sound={v === 2 ? 'tap' : 'gem'} onPress={() => { const g = shelve(o.id, v === 2 ? 0 : 2); setYay(v === 2 ? '' : g ? `Bravo! +${g} gems` : 'Bravo!'); }} /></Row>{!!yay && <T w="h" s={16} c={th.primaryInk} a="center">{yay}</T>}</Card>}
      </View>; })}
  </Page>;
}
