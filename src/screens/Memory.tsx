import React, { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Svg, { Circle } from 'react-native-svg';
import { CONCEPT, CONCEPTS, LESSON_BY_ID, WORLDS, worldOf } from '../content';
import { STAGES, dueAt, recall, stage } from '../engine/memory';
import { dueList, weakest } from '../engine/session';
import { DAY, fmt } from '../engine/util';
import { sfx } from '../audio';
import { useStore } from '../store';
import { F, blend, useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Mascot } from '../ui/Mascot';
import { Bar, Btn, Bubble, Card, Page, Row, T, Tag } from '../ui/kit';
import { Rich } from '../ui/Rich';
import { useNav } from '../nav';
import { Vis } from '../visuals';

export const Ring = ({ v, size, color, children, w = 13 }: { v: number; size: number; color: string; children?: React.ReactNode; w?: number }) => { const th = useTheme(), r = (size - w) / 2, c = 2 * Math.PI * r; return <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}><Svg width={size} height={size} style={{ position: 'absolute' }}><Circle cx={size / 2} cy={size / 2} r={r} stroke={th.line} strokeWidth={w} fill="none" /><Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={w} fill="none" strokeDasharray={`${c * v} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} /></Svg>{children}</View>; };

export function Memory() {
  const s = useStore(), th = useTheme(), nav = useNav(), foc = useIsFocused(), ids = Object.keys(s.mem).filter(k => CONCEPT[k]), now = useMemo(() => Date.now(), [foc, s.mem]);
  const avg = ids.length ? ids.reduce((a, k) => a + recall(s.mem[k], now), 0) / ids.length : 0, due = dueList(s.mem, now), weak = weakest(s.mem, now).slice(0, 5), st = [0, 0, 0, 0, 0]; ids.forEach(k => st[stage(s.mem[k])]++);
  const cast = Array.from({ length: 7 }, (_, i) => ids.filter(k => { const d = (dueAt(s.mem[k]) - now) / DAY; return i === 0 ? d <= 0 : d > i - 1 && d <= i; }).length), mx = Math.max(1, ...cast), cols = [th.orange, th.gold, th.primary, th.blue, th.violet];
  if (!ids.length) return <Page title="Memory gym"><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}><Mascot mood="sleep" size={150} /><T w="h" s={23} a="center">Nothing to remember yet!</T><T w="b" s={16} c={th.sub} a="center">Finish your first lesson. From then on, every idea you learn lives here and I’ll keep it from fading.</T></View></Page>;
  return (
    <Page title="Memory gym">
      <Card><Row g={18}><Ring v={avg} size={116} color={avg > .88 ? th.primary : avg > .78 ? th.gold : th.bad}><T w="h" s={28}>{Math.round(avg * 100)}%</T><T w="x" s={11.5} c={th.sub}>recall</T></Ring><View style={{ flex: 1, gap: 4 }}><T w="h" s={20}>{due.length ? `${due.length} idea${due.length > 1 ? 's' : ''} to refresh` : 'Everything is fresh!'}</T><T w="b" s={15} c={th.sub}>{due.length ? 'This is the best moment to recall them: just before they fade.' : 'Extra practice still makes memories stronger.'}</T></View></Row><Btn testID="workout" label="Start memory workout" icon="brain" color={th.violet} style={{ marginTop: 14 }} onPress={() => nav.navigate('Player', { kind: 'review', id: 'daily' })} /></Card>
      <Row g={12} style={{ alignItems: 'stretch' }}>
        <Card label="Mistake notebook" onPress={() => s.mistakes.length && nav.navigate('Player', { kind: 'mistakes', id: 'all' })} style={{ flex: 1, gap: 5 }}><Icon n="pencil" s={30} c={th.pink} /><T w="h" s={17}>Mistakes</T><T w="b" s={13.5} c={th.sub}>{s.mistakes.length ? `${s.mistakes.length} to fix` : 'All fixed!'}</T></Card>
        <Card label="Lightning round" onPress={() => ids.length >= 6 && nav.navigate('Player', { kind: 'sprint', id: 'go' })} style={{ flex: 1, gap: 5 }}><Icon n="bolt" s={30} c={th.gold} /><T w="h" s={17}>Lightning</T><T w="b" s={13.5} c={th.sub}>{ids.length >= 6 ? (s.stats.sprint ? `Best: ${s.stats.sprint}` : '60 seconds, go!') : `Learn ${6 - ids.length} more ideas`}</T></Card>
      </Row>
      <Card style={{ gap: 12 }}><T w="h" s={18}>How strong is your memory?</T><Row g={3} style={{ height: 22, borderRadius: 11, overflow: 'hidden', alignItems: 'stretch', backgroundColor: th.soft }}>{st.map((n, i) => n > 0 && <View key={i} style={{ flex: n, backgroundColor: cols[i] }} />)}</Row><Row g={6} style={{ justifyContent: 'space-between' }}>{STAGES.map((l, i) => <View key={l} style={{ alignItems: 'center', flex: 1 }}><T w="h" s={19} c={cols[i]}>{st[i]}</T><T w="x" s={12} c={th.sub}>{l}</T></View>)}</Row></Card>
      <Card style={{ gap: 10 }}><T w="h" s={18}>Coming up for review</T><Row g={8} style={{ alignItems: 'flex-end', height: 104 }}>{cast.map((n, i) => <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}><T w="h" s={13} c={th.sub}>{n || ''}</T><View style={{ width: '88%', height: Math.max(4, n / mx * 56), borderRadius: 8, backgroundColor: i ? blend(th.violet, th.card, .45) : th.violet }} /><T w="x" s={12} c={i ? th.sub : th.violetInk}>{i === 0 ? 'Now' : i === 1 ? 'Tmrw' : '+' + i + 'd'}</T></View>)}</Row></Card>
      <Card style={{ gap: 4 }}><T w="h" s={18}>Fading the most</T>{weak.map(k => <ConceptRow key={k} id={k} onPress={() => nav.navigate('Concept', { id: k })} />)}</Card>
      <Btn ghost label={`Codex: ${ids.length} of ${CONCEPTS.length} ideas`} icon="book" onPress={() => nav.navigate('Codex')} />
    </Page>
  );
}
export function ConceptRow({ id, onPress }: { id: string; onPress: () => void }) {
  const th = useTheme(), m = useStore(s => s.mem[id]), c = CONCEPT[id], w = worldOf(c.world), r = m ? recall(m) : 0;
  return <Pressable accessibilityRole="button" accessibilityLabel={c.term} onPress={() => { sfx('tap'); onPress(); }} style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', opacity: pressed ? .6 : 1 })}><Row g={11}><View style={{ width: 34, height: 34, borderRadius: 11, backgroundColor: m ? w.color : th.line, alignItems: 'center', justifyContent: 'center' }}><Icon n={m ? w.icon : 'lock'} s={20} c={m ? '#fff' : th.faint} c2={m ? w.color : th.line} /></View><T w="x" s={15.5} style={{ flex: 1 }} n={2}>{c.term}</T>{m && <><Bar v={r} h={9} style={{ width: '19%' }} color={r > .9 ? th.primary : r > .8 ? th.gold : th.bad} /><T w="h" s={13.5} c={th.sub} style={{ width: 40 }} a="right">{Math.round(r * 100)}%</T></>}</Row></Pressable>;
}
export function Codex() {
  const th = useTheme(), nav = useNav(), mem = useStore(s => s.mem), [q, setQ] = useState(''), [w, setW] = useState(''), k = q.trim().toLowerCase(), list = CONCEPTS.filter(c => (!w || c.world === w) && (!k || c.term.toLowerCase().includes(k) || c.def.toLowerCase().includes(k)));
  return <Page title="Codex" onBack={() => nav.goBack()}><Row g={9} style={{ borderRadius: 16, borderWidth: 2, borderColor: th.line, paddingHorizontal: 13, backgroundColor: th.soft }}><Icon n="search" s={21} c={th.sub} /><TextInput accessibilityLabel="Search ideas" value={q} onChangeText={setQ} placeholder={`Search ${CONCEPTS.length} ideas`} placeholderTextColor={th.faint} style={{ flex: 1, height: 48, fontFamily: F.b, fontSize: 17, color: th.ink, outlineStyle: 'none' } as any} /></Row>
    <Row g={7} wrap>{[{ id: '', name: 'All' }, ...WORLDS].map(x => <Pressable key={x.id} accessibilityRole="button" onPress={() => { sfx('select'); setW(x.id); }}><Tag s={x.name} c={w === x.id ? '#fff' : th.sub} bg={w === x.id ? th.primary : th.soft} /></Pressable>)}</Row>
    <T w="x" s={14} c={th.sub}>{list.filter(c => mem[c.id]).length} learned of {list.length}</T>{list.slice(0, 120).map(c => <ConceptRow key={c.id} id={c.id} onPress={() => nav.navigate('Concept', { id: c.id })} />)}{list.length > 120 && <T w="b" s={14} c={th.sub} a="center">Search or pick a world to see the rest.</T>}{!list.length && <T w="b" s={16} c={th.sub} a="center">No idea by that name. Try a shorter word.</T>}</Page>;
}
export function ConceptPage({ route }: any) {
  const th = useTheme(), nav = useNav(), c = CONCEPT[route.params.id], m = useStore(s => s.mem[c.id]), w = worldOf(c.world), l = LESSON_BY_ID[c.lesson], card = l.steps.find(x => x.k === 'learn' && x.c === c.id && x.term) as any, r = m ? recall(m) : 0, days = m ? (dueAt(m) - Date.now()) / DAY : 0;
  return <Page title={c.term} onBack={() => nav.goBack()} foot={<Btn label={m ? 'Practise this idea' : 'Try it anyway'} icon="brain" color={w.color} onPress={() => nav.navigate('Player', { kind: 'concept', id: c.id })} />}>
    <Row g={12} style={{ alignItems: 'flex-end' }}><Mascot mood="read" size={84} /><Bubble style={{ flex: 1, marginBottom: 10 }}><Rich s={c.def} size={17} /></Bubble></Row>
    {card?.v && <Vis v={card.v} color={w.color} />}
    {card && card.body.split('\n\n').map((b: string, i: number) => <Rich key={i} s={b} size={17} bold={th.primaryInk} />)}
    {m ? <Card style={{ gap: 10 }}><Row style={{ justifyContent: 'space-between' }}><T w="h" s={17}>Your memory of this</T><Tag s={STAGES[stage(m)]} c={th.violetInk} bg={th.violetSoft} icon="brain" /></Row><Bar v={r} color={r > .9 ? th.primary : r > .8 ? th.gold : th.bad} /><T w="b" s={15} c={th.sub}>{Math.round(r * 100)}% chance you’d recall it now. {days > 0 ? `Best reviewed in ${days < 1 ? 'under a day' : fmt(days, 0) + ' days'}.` : 'Now is a perfect time to review it.'} Recalled {m.reps} time{m.reps > 1 ? 's' : ''}{m.lapses ? `, slipped ${m.lapses}` : ''}.</T></Card> : <T w="b" s={15} c={th.sub}>You’ll meet this in {w.name}: “{l.name}”.</T>}
  </Page>;
}

