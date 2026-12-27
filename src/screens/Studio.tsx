/** The Studio: your own files, notebooks, programs and terminal, and things to build with them. Everything here runs for real, on the phone. */
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { sfx } from '../audio';
import { WORLDS, worldOf } from '../content';
import { Ico, useKeyboard } from '../editor/Editor';
import { useNav } from '../nav';
import { Emo } from '../play/kit';
import { base, up } from '../py/path';
import type { Fig } from '../py/plt';
import { TERM, TerminalView, useTerm } from '../shell/Terminal';
import type { Shell } from '../shell/shell';
import { Folder } from '../studio/Folder';
import { Sheet } from '../studio/Sheet';
import { BACK, D, Dots, Pill, PlotWindow, Tap } from '../studio/look';
import { LEVEL, QUESTS, QUEST_XP, type Quest } from '../studio/quests';
import { SYSTEMS, reached } from '../studio/systems';
import { useStudio } from '../studio/useStudio';
import { useStore } from '../store';
import { MAXW, T } from '../ui/kit';

type Tab = 'files' | 'term' | 'quests';
export function Studio({ route }: any) {
  const ins = useSafeAreaInsets(), { sh, full, save } = useStudio(), [box, setBox] = useState<[number, number]>([0, 0]);
  return <View style={{ flex: 1, backgroundColor: D.bg, paddingTop: ins.top, paddingBottom: ins.bottom }}><View style={{ flex: 1, width: '100%', maxWidth: MAXW, alignSelf: 'center' }} onLayout={e => setBox([Math.round(e.nativeEvent.layout.width), Math.round(e.nativeEvent.layout.height)])}>{sh && box[0] > 0 ? <Desk sh={sh} w={box[0]} h={box[1]} full={full} save={save} tab0={route.params?.tab ?? 'files'} /> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={D.sky} /></View>}</View></View>;
}
function Desk({ sh, w, h, full, save, tab0 }: { sh: Shell; w: number; h: number; full: boolean; save: () => void; tab0: Tab }) {
  const nav = useNav(), root = useRef<React.ComponentRef<typeof View>>(null), kb = useKeyboard(root), [tab, setTab] = useState<Tab>(tab0), [dir, setDir] = useState(''), [open, setOpen] = useState<string | null>(null), [figs, setFigs] = useState<Fig[] | null>(null), [ran, setRan] = useState<string | null>(null);
  const t = useTerm(sh, (_c, r) => { if (r.figs?.length) setFigs(r.figs); if (r.open !== undefined) setTimeout(() => look(r.open!), 200); }, 'Your own computer in here. Try: ls\n');
  /** Pictures open in a window, everything else in the editor. */
  const look = (p: string) => { const s = sh.files[p] ?? ''; if (s.startsWith('PNG{')) { try { setFigs([JSON.parse(s.slice(3))]); } catch { /* a damaged picture */ } return; } setOpen(p); };
  const run = (p: string) => { setOpen(null); setRan(p); setTab('term'); if (sh.ask || sh.repl) t.stop(); sh.cwd = ''; save(); setTimeout(() => t.enter('python ' + (/\s/.test(p) ? `"${p}"` : p)), 60); };
  useEffect(() => { const b = BackHandler.addEventListener('hardwareBackPress', () => { if (figs) setFigs(null); else if (open !== null) setOpen(null); else if (tab === 'files' && dir) setDir(up(dir)); else return false; return true; }); return () => b.remove(); }, [figs, open, tab, dir]);
  const H = h - 56;
  return <View ref={root} collapsable={false} testID="studio" style={{ width: w, height: h }}>
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 6 }}><Tap id="studio-back" label="Go back" on={() => nav.goBack()} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ico d={BACK} s={24} /></Tap>
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: '#080C16', borderRadius: 14, padding: 4 }}>{([['files', 'Files'], ['term', 'Terminal'], ['quests', 'Builds']] as [Tab, string][]).map(([k, s]) => <Tap key={k} id={'tab-' + k} label={s} on={() => { t.box.current?.blur(); setTab(k); }} style={{ flex: 1, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === k ? D.line : 'transparent' }}><T w="h" s={15.5} c={tab === k ? '#fff' : D.dim}>{s}</T></Tap>)}</View><View style={{ width: 4 }} /></View>
    {full && <View testID="full" style={{ backgroundColor: '#5A2230', paddingHorizontal: 14, paddingVertical: 8 }}><T w="x" s={14} c="#FFD6DC">Your Studio is full. Delete something big, or new work won’t be kept.</T></View>}
    <View style={{ flex: 1, display: tab === 'files' ? 'flex' : 'none' }}><Folder sh={sh} dir={dir} go={setDir} onOpen={look} save={save} w={w} /></View>
    <View style={{ flex: 1, display: tab === 'term' ? 'flex' : 'none', borderTopLeftRadius: 14, borderTopRightRadius: 14, overflow: 'hidden' }}><TerminalView t={t} w={w} h={H - (full ? 40 : 0)} kb={tab === 'term' && open === null ? kb : 0} name={sh.repl ? 'python' : 'terminal'} right={ran && sh.files[ran] !== undefined ? <Tap id="edit-ran" label={`Edit ${base(ran)}`} on={() => { t.box.current?.blur(); setOpen(ran); }} style={{ maxWidth: 170, height: 29, borderRadius: 9, paddingHorizontal: 10, justifyContent: 'center', backgroundColor: '#24314F' }}><T w="x" s={13} c={D.sky} n={1}>Edit {base(ran)}</T></Tap> : undefined} /></View>
    {tab === 'quests' && <Board w={w} />}
    {open !== null && <View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, backgroundColor: TERM.bg, zIndex: 10 }}><Sheet sh={sh} path={open} w={w} h={h} kb={kb} onRun={run} onClose={() => { setOpen(null); save(); }} /></View>}
    {figs && <PlotWindow figs={figs} w={w} h={h} onClose={() => setFigs(null)} />}
  </View>;
}
/** The next quest that fits: from a world you have reached, easiest first. */
export function nextQuest(done: Record<string, unknown>, chests: Record<string, true>): Quest | undefined {
  const reach = Math.max(2, ...WORLDS.map((x, i) => (x.units.some(u => u.lessons.some(l => done[l.id])) ? i : 0))), left = QUESTS.filter(q => !chests['quest:' + q.id]); return left.find(q => WORLDS.findIndex(x => x.id === q.w) <= reach) ?? left[0];
}
function Board({ w }: { w: number }) {
  const nav = useNav(), chests = useStore(s => s.chests), done = useStore(s => s.done), built = QUESTS.filter(q => chests['quest:' + q.id]).length, next = nextQuest(done, chests), go = (q: Quest) => { sfx('whoosh'); nav.navigate('Quest', { id: q.id }); }, ws = [...new Set(QUESTS.map(q => q.w))];
  return <ScrollView testID="board" contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 40, gap: 9 }}>
    <View style={{ gap: 3 }}><T w="h" s={20} c={D.ink}>Build a whole AI</T><T w="b" s={14.5} c={D.dim}>Part by part, until it comes alive as an app.</T></View>
    <ScrollView horizontal testID="systems" showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -12 }} contentContainerStyle={{ paddingHorizontal: 12, gap: 10 }}>{SYSTEMS.map(x => { const n = reached(x, chests), all = x.stages.length; return <Tap key={x.id} id={'system-' + x.id} label={`${x.name}, ${n} of ${all} parts built`} on={() => { sfx('whoosh'); nav.navigate(n === all ? 'LiveApp' : 'System', { id: x.id }); }} style={{ width: 148, height: 172, borderRadius: 21, backgroundColor: x.color, padding: 13, justifyContent: 'space-between' }}><Emo e={x.e} s={52} /><View style={{ gap: 7 }}><T w="h" s={17} c="#fff" n={2}>{x.name}</T>{n === all ? <T w="h" s={14} c="#fff">Open the app</T> : <View style={{ flexDirection: 'row', gap: 4 }}>{x.stages.map((_, i) => <View key={i} style={{ flex: 1, height: 7, borderRadius: 4, backgroundColor: i < n ? '#fff' : 'rgba(0,0,0,.28)' }} />)}</View>}</View></Tap>; })}</ScrollView>
    <Tap id="to-seals" label="Master seals" on={() => { sfx('whoosh'); nav.navigate('Seals'); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: '#4A3608', borderRadius: 20, padding: 14, marginTop: 8 }}><Emo e="📜" s={44} /><View style={{ flex: 1, gap: 2 }}><T w="h" s={18} c="#FFE58A">Master seals</T><T w="b" s={14} c="#F3DFA9">Three programs from an empty page per world. All 16 make you an expert.</T></View></Tap>
    <T w="h" s={20} c={D.ink} style={{ paddingTop: 10 }}>Short builds</T>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flex: 1, height: 13, borderRadius: 7, backgroundColor: D.card, overflow: 'hidden' }}><View style={{ width: `${built / QUESTS.length * 100}%`, height: 13, borderRadius: 7, backgroundColor: D.sun }} /></View><T w="h" s={15} c={D.sun}>{built} / {QUESTS.length}</T></View>
    {next && <View style={{ backgroundColor: '#23407A', borderRadius: 20, padding: 15, gap: 9 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Emo e={next.e} s={46} /><View style={{ flex: 1, gap: 3 }}><T w="x" s={12.5} c="#A9C8FF">{built ? 'Next for you' : 'Start here'}</T><T w="h" s={22} c="#fff">{next.name}</T><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Dots n={next.lv} /><T w="x" s={13.5} c="#CFE0FF">{LEVEL[next.lv]}, {QUEST_XP[next.lv]} XP</T></View></View></View><Pill id="quest-next" s="Build it" on={() => go(next)} c={D.sun} ink="#3A2C00" /></View>}
    {ws.map(id => { const x = worldOf(id); return <View key={id} style={{ gap: 7, paddingTop: 8 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: x.color }} /><T w="h" s={17} c={D.ink}>{x.name}</T></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{QUESTS.filter(q => q.w === id).map(q => { const ok = !!chests['quest:' + q.id]; return <Tap key={q.id} id={'quest-' + q.id} label={`${q.name}${ok ? ', built' : ''}`} on={() => go(q)} style={{ width: (w - 32) / 2, minHeight: 104, backgroundColor: ok ? '#143A2C' : D.card, borderRadius: 17, padding: 11, gap: 4, justifyContent: 'space-between' }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Emo e={q.e} s={29} />{ok ? <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: D.go, alignItems: 'center', justifyContent: 'center' }}><Ico d="M6 12.500l4 4l8 -9" s={16} /></View> : <T w="h" s={13.5} c={D.sun}>{QUEST_XP[q.lv]} XP</T>}</View><T w="h" s={15.5} c={D.ink} n={2}>{q.name}</T><Dots n={q.lv} c={ok ? '#4BE39B' : D.sun} /></Tap>; })}</View></View>; })}
  </ScrollView>;
}
