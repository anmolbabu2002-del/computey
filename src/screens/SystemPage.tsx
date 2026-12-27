/** Systems: the plan of a whole AI app, its parts one by one, and the finished app that runs your own files. */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { sfx } from '../audio';
import { Ico } from '../editor/Editor';
import { CodeRow } from '../editor/paint';
import { useNav } from '../nav';
import { Emo, Move } from '../play/kit';
import { useStore } from '../store';
import { LIVE } from '../studio/live';
import { Knob, Oops, useBrain } from '../studio/live/kit';
import { SETUP } from '../studio/live/setups';
import { BACK, D, Dots, Tap } from '../studio/look';
import { LEVEL, QUEST_XP } from '../studio/quests';
import { SYSTEM, SYSTEMS, type System, home, partKey, reached } from '../studio/systems';
import { useStudio } from '../studio/useStudio';
import { type Piece, Work } from '../studio/Work';
import type { Shell } from '../shell/shell';
import { shade } from '../theme';
import { Confetti, Pop, Sheet, T } from '../ui/kit';
import { Room, Wait } from './QuestPage';

const TICK = 'M6 12.500l4 4l8 -9', folder = (s: System) => home(s).slice(0, -1);
/** Puts everything a part needs into its folder: the files that come with it, and earlier parts that got lost. */
export function settle(sh: Pick<Shell, 'files' | 'dirs'>, s: System, upTo: number): boolean {
  let new_ = false; const put = (f: string, t: string) => { if (sh.files[home(s) + f] === undefined) { sh.files[home(s) + f] = t; new_ = true; } }; for (const d of ['apps', folder(s)]) if (!sh.dirs.has(d)) { sh.dirs.add(d); new_ = true; }
  for (const f in s.files) put(f, s.files[f]); s.stages.slice(0, upTo).forEach(x => put(x.file, x.sol)); return new_;
}
const Top = ({ s, sub, right }: { s: System; sub?: string; right?: React.ReactNode }) => { const nav = useNav(); return <View style={{ height: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 8, backgroundColor: shade(s.color, -.35) }}><Tap id="sys-back" label="Go back" on={() => nav.goBack()} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ico d={BACK} s={24} /></Tap><Emo e={s.e} s={26} /><View style={{ flex: 1 }}><T w="h" s={s.name.length > 16 ? 16 : 18.5} c="#fff" n={1}>{s.name}</T>{sub && <T w="x" s={12.5} c="rgba(255,255,255,.8)" n={1}>{sub}</T>}</View>{right}</View>; };

export function SystemPage({ route }: any) {
  const s = SYSTEM[route.params?.id] ?? SYSTEMS[0], nav = useNav(), chests = useStore(x => x.chests), at = reached(s, chests), done = at === s.stages.length, [look, setLook] = useState<string | null>(null), open = (n: number) => { sfx('whoosh'); nav.navigate('Part', { id: s.id, n }); };
  return <Room>{(w, h) => <View testID="system" style={{ width: w, height: h }}><Top s={s} sub={done ? 'Built by you' : `${at} of ${s.stages.length} parts built`} />
    <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
      <View style={{ backgroundColor: s.color, alignItems: 'center', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 24, gap: 9, borderBottomLeftRadius: 34, borderBottomRightRadius: 34 }}><Move kind="bob" ms={2200} amt={7}><Emo e={s.e} s={h < 620 ? 74 : 104} /></Move><T w="h" s={h < 620 ? 18 : 21} c="#fff" a="center">{s.pitch}</T><View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><Dots n={s.lv} c="#fff" /><T w="x" s={14} c="#fff">{`${LEVEL[s.lv]}, ${s.stages.length} × ${QUEST_XP[s.lv]} XP`}</T></View></View>
      <View style={{ padding: 16 }}>{s.stages.map((x, i) => { const ok = i < at, now = i === at; return <Pop key={x.file} d={i * 70} from="up"><Pressable testID={'part-' + i} accessibilityRole="button" accessibilityLabel={`Part ${i + 1}: ${x.name}${ok ? ', built' : now ? '' : ', locked'}`} accessibilityState={{ disabled: !ok && !now }} disabled={!ok && !now} onPress={() => open(i)} style={{ flexDirection: 'row', gap: 13, minHeight: 78 }}>
        <View style={{ alignItems: 'center', width: 40 }}><View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: ok ? D.go : now ? D.sun : D.line, alignItems: 'center', justifyContent: 'center' }}>{ok ? <Ico d={TICK} s={23} /> : <T w="h" s={19} c={now ? '#3A2C00' : D.dim}>{i + 1}</T>}</View><View style={{ flex: 1, width: 5, backgroundColor: ok ? D.go : D.line }} /></View>
        <View style={{ flex: 1, marginBottom: 11, backgroundColor: now ? '#2B3A5E' : D.card, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, gap: 3, opacity: ok || now ? 1 : .55 }}><T w="h" s={17} c={D.ink}>{x.name}</T><T w="m" s={13} c={ok ? '#7EE2A0' : D.dim}>{x.file}</T></View></Pressable></Pop>; })}
        <View style={{ flexDirection: 'row', gap: 13, alignItems: 'center' }}><View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: done ? s.color : D.line, alignItems: 'center', justifyContent: 'center' }}><Emo e={done ? s.e : '🎁'} s={22} /></View><T w="h" s={16.5} c={done ? '#fff' : D.dim} style={{ flex: 1 }}>{done ? 'Your app is ready' : 'Then it comes alive as a real app'}</T></View>
        <View style={{ paddingTop: 22, gap: 9 }}><T w="x" s={14.5} c={D.dim}>Comes with it</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{Object.keys(s.files).map(f => <Tap key={f} id={'given-' + f} label={`Read ${f}`} on={() => setLook(f)} style={{ backgroundColor: D.card, borderRadius: 11, paddingHorizontal: 13, height: 40, justifyContent: 'center' }}><T w="m" s={14} c={D.sky}>{f}</T></Tap>)}</View></View></View>
    </ScrollView>
    <View style={{ position: 'absolute', left: 14, right: 14, bottom: 14 }}>{done ? <Knob id="open-app" s="Open your app" on={() => { sfx('unlock'); nav.navigate('LiveApp', { id: s.id }); }} c={s.color} /> : <Knob id="next-part" s={at ? `Build part ${at + 1}` : 'Start building'} on={() => open(at)} c={D.go} />}</View>
    <Sheet open={!!look} onClose={() => setLook(null)} color={D.bg}><T w="h" s={19} c={D.ink}>{look}</T><ScrollView style={{ maxHeight: h * .55, backgroundColor: '#0C111C', borderRadius: 14 }} contentContainerStyle={{ padding: 11 }}><ScrollView horizontal showsHorizontalScrollIndicator={false}><View>{(look ? s.files[look] : '').split('\n').map((l, i) => <CodeRow key={i} s={l} q="" size={12.5} lh={19} />)}</View></ScrollView></ScrollView></Sheet>
  </View>}</Room>;
}
export function PartPage({ route }: any) {
  const s = SYSTEM[route.params?.id] ?? SYSTEMS[0], n = Math.max(0, Math.min(s.stages.length - 1, route.params?.n ?? 0)), x = s.stages[n], nav = useNav(), { sh, save } = useStudio(), last = n === s.stages.length - 1, [ready, setReady] = useState(false);
  useEffect(() => { if (!sh) return; if (settle(sh, s, n)) save(); setReady(true); }, [sh, s, n]);
  const p: Piece = { ...x, lv: s.lv, e: s.e, key: partKey(s, n), over: `${s.name}, part ${n + 1} of ${s.stages.length}`, path: home(s) + x.file, folder: folder(s), won: last ? 'The last part fits!' : 'It works!', next: last ? { s: 'Start the app', go: () => nav.replace('LiveApp', { id: s.id }) } : { s: `Next: ${s.stages[n + 1].name}`, go: () => nav.replace('Part', { id: s.id, n: n + 1 }) } };
  return <Room>{(w, h) => (sh && ready ? <Work key={p.key} q={p} sh={sh} save={save} w={w} h={h} /> : <Wait />)}</Room>;
}
export function LiveApp({ route }: any) {
  const s = SYSTEM[route.params?.id] ?? SYSTEMS[0], { sh, save } = useStudio(), [run, setRun] = useState(0); return <Room>{(w, h) => (sh ? <App key={run} s={s} sh={sh} save={save} w={w} h={h} again={() => setRun(n => n + 1)} /> : <Wait />)}</Room>;
}
function App({ s, sh, save, w, h, again }: { s: System; sh: Shell; save: () => void; w: number; h: number; again: () => void }) {
  const nav = useNav(), El = LIVE[s.live], b = useBrain(sh, s, SETUP[s.live]), n = b.broken ? s.stages.findIndex(x => x.file === b.broken!.file) : -1, key = 'app:' + s.id, chests = useStore(x => x.chests), [party, setParty] = useState(!chests[key]);
  useEffect(() => { if (b.ready && party) { sfx('complete'); useStore.getState().bump('labs', 1); useStore.getState().set({ chests: { ...useStore.getState().chests, [key]: true } }); } }, [b.ready]);
  return <View testID="live" style={{ width: w, height: h }}><Top s={s} sub="Running your code" right={<>{b.busy && <ActivityIndicator color="#fff" />}<Tap id="to-code" label="See the code" on={() => nav.navigate('System', { id: s.id })} style={{ height: 38, borderRadius: 12, paddingHorizontal: 12, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,.3)' }}><T w="h" s={14.5} c="#fff">Code</T></Tap></>} />
    {party && b.ready && <Pressable testID="party" accessibilityRole="button" accessibilityLabel="Close" onPress={() => setParty(false)} style={{ backgroundColor: s.color, paddingHorizontal: 16, paddingVertical: 11 }}><T w="h" s={15.5} c="#fff" a="center">{s.end}</T></Pressable>}
    <View style={{ flex: 1 }}>{b.broken ? <Oops x={b.broken} onOpen={n >= 0 ? () => nav.navigate('Part', { id: s.id, n }) : undefined} onAgain={again} /> : <El b={b} s={s} sh={sh} save={save} w={w} h={h - 54} c={s.color} />}</View>
    {party && b.ready && <Confetti k={1} />}</View>;
}
