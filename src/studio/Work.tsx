/** Building one piece: an open file, hidden tests, and as much help as you want. Your code is a real file in the Studio. */
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { type Sfx, buzz, sfx } from '../audio';
import { CodeBox, Console, Ico, Key, KeyRow, type Shown, TopBar, sizeFor, useEditor, useKeyboard } from '../editor/Editor';
import { CodeRow, INK } from '../editor/paint';
import { LESSON_BY_ID } from '../content';
import { cheer } from '../engine/cheers';
import { useNav } from '../nav';
import { Emo } from '../play/kit';
import type { Fig } from '../py/plt';
import { run } from '../py/run';
import type { Shell } from '../shell/shell';
import { type Job, type Mark, start, test } from './check';
import { BACK, D, Dots, Pill, PlotWindow, Tap } from './look';
import { LEVEL, QUEST_XP } from './quests';
import { type Reward, useStore } from '../store';
import { Confetti, CountUp, Pop, Sheet, T } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { Rich } from '../ui/Rich';

const CHECK = 'M6 12.500l4 4l8 -9';
export const PEEKED = 5; // XP after looking at a solution
/** Something to build. `path` is the file in the Studio, `folder` holds the neighbours it may import. */
export type Piece = Job & { key: string; name: string; e: string; lv: number; say: string; start: string; sol: string; hint: string[]; path: string; folder?: string; /** A line above the name. */ over?: string; /** Lessons that help when you’re stuck. */ learn?: string[]; /** What comes after this one. */ next?: { s: string; go: () => void }; won?: string };
export function Work({ q, sh, save, w, h }: { q: Piece; sh: Shell; save: () => void; w: number; h: number }) {
  const nav = useNav(), file = q.path, root = useRef<React.ComponentRef<typeof View>>(null), kb = useKeyboard(root), chests = useStore(s => s.chests), built = !!chests['quest:' + q.key], [seen, setSeen] = useState(!!chests['peek:' + q.key]), [res, setRes] = useState<Shown | null>(null), [marks, setMarks] = useState<(Mark | null)[] | null>(null), [busy, setBusy] = useState(false), [bad, setBad] = useState<number>(), [figs, setFigs] = useState<Fig[] | null>(null), [help, setHelp] = useState(false), [hints, setHints] = useState(0), [miss, setMiss] = useState(0), [won, setWon] = useState<Reward | null>(null), [yay, setYay] = useState(0), [low, setLow] = useState(90), alive = useRef(true), size = sizeFor(q.sol, w, 15.5, 13);
  const ed = useEditor(sh.files[file] ?? q.start, t => { sh.files[file] = t; save(); setBad(undefined); }); useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const xp = built ? 0 : seen ? PEEKED : QUEST_XP[q.lv], room = h - 50 - low - 46 - (ed.on ? 48 : 0) - kb, foot = marks ? Math.min(h * .36, 40 + marks.length * 34 + 30) : res ? Math.min(h * .3, 170) : 0, ch = kb ? 0 : foot;
  const tryIt = () => { ed.blur(); setMarks(null); setBusy(true); setRes(null); setTimeout(() => { const src = ed.text(), r = run(src, { live: sh.files, dirs: sh.dirs, name: file, here: q.folder, ms: 15000, limit: 9e6 }); if (!alive.current) return; setBusy(false); setBad(r.err?.line); setRes({ out: r.out, err: r.err, say: r.err || r.out ? undefined : 'It runs. Add a print() below to see something, or press Check.' }); if (r.py.figs.length) setFigs(r.py.figs); sfx(r.err ? 'hit' : 'tick'); }, 40); };
  /** The files next to this one, as you wrote them. */
  const near = () => (q.folder ? Object.fromEntries(Object.entries(sh.files).filter(([p]) => p.startsWith(q.folder + '/') && p !== file).map(([p, t]) => [p.slice(q.folder!.length + 1), t])) : undefined);
  const lost = () => { setMiss(m => m + 1); buzz('bad'); sfx('hit'); };
  /** The hidden tests run one by one, so you can watch them turn green. */
  const checkIt = () => {
    if (busy) return; ed.blur(); setBusy(true); setRes(null); setBad(undefined); setMarks(q.tests.map(() => null)); const src = ed.text();
    setTimeout(() => {
      if (!alive.current) return; const job = { ...q, files: near() }, f = start(job, src); if (f.err || f.say) { setMarks(null); setBusy(false); setBad(f.err?.line); setRes({ out: f.out, err: f.err, say: f.err ? undefined : f.say }); lost(); return; }
      const all: Mark[] = []; const one = (i: number) => { if (!alive.current) return; const m = test(job, src, i); all.push(m); setMarks(q.tests.map((_, j) => all[j] ?? null)); if (m.ok) sfx(('correct' + Math.min(5, i + 1)) as Sfx); if (i + 1 < q.tests.length) { setTimeout(() => one(i + 1), 260); return; } setBusy(false); if (all.every(x => x.ok)) setTimeout(win, 420); else lost(); }; one(0);
    }, 60);
  };
  const win = () => { if (!alive.current) return; const r = useStore.getState().finish({ kind: 'quest', key: q.key, answers: [], learned: [], best: 0, passed: true, score: xp }); setWon(r); setYay(Date.now()); sfx('complete'); buzz('heavy'); setTimeout(() => sfx('chest'), 700); if (r.level) setTimeout(() => sfx('unlock'), 1500); };
  return <View ref={root} collapsable={false} testID="quest" style={{ width: w, height: h }}>
    <View style={{ height: 50, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 7 }}><Tap id="quest-back" label="Go back" on={() => { ed.blur(); nav.goBack(); }} style={{ width: 40, height: 44, alignItems: 'center', justifyContent: 'center' }}><Ico d={BACK} s={24} /></Tap>{w > 350 && <Emo e={q.e} s={25} />}<View style={{ flex: 1 }}>{q.over && <T w="x" s={12} c={D.dim} n={1}>{q.over}</T>}<T w="h" s={w < 350 ? (q.name.length > 16 ? 13.5 : 15.5) : q.name.length > 17 ? 16 : 18} c={D.ink} n={1}>{q.name}</T></View>{built ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Ico d={CHECK} c="#4BE39B" /><T w="h" s={14} c="#4BE39B">Built</T></View> : <View style={{ alignItems: 'flex-end', gap: 3 }}><T w="h" s={14.5} c={D.sun}>{xp} XP</T><Dots n={q.lv} /></View>}<Tap id="help" label="Help" on={() => { ed.blur(); setHelp(true); }} style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: miss > 1 && !built ? D.sun : D.line, alignItems: 'center', justifyContent: 'center' }}><Icon n="bulb" s={23} c={miss > 1 && !built ? '#3A2C00' : D.sun} c2={D.line} /></Tap></View>
    <View onLayout={e => setLow(Math.round(e.nativeEvent.layout.height))}><ScrollView nestedScrollEnabled style={{ maxHeight: kb ? (h < 600 ? 0 : 62) : h * .3 }} contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 11, paddingTop: 2 }}><Rich s={q.say} size={h < 600 ? 14.5 : 16} c="#DCE6F7" bold={D.sun} /></ScrollView></View>
    <View style={{ width: w, flex: 1, backgroundColor: INK.bg }}><TopBar ed={ed} name={file.slice(file.lastIndexOf('/') + 1)} w={w} end={<><Key id="try" s="▶" label="Run" w={42} c="#33415F" ink="#9BE8D8" dis={busy} on={tryIt} /><Tap id="check" label="Check" on={checkIt} style={{ height: 36, borderRadius: 11, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: D.go, opacity: busy ? .6 : 1 }}><T w="h" s={16} c="#fff">Check</T></Tap></>} />
      <CodeBox ed={ed} w={w} h={Math.max(86, room - ch)} size={size} bad={bad} id="quest-in" onRun={tryIt} />
      {!kb && marks && <ScrollView testID="marks" style={{ height: ch, backgroundColor: '#0C111C', borderTopWidth: 2, borderColor: D.line }} contentContainerStyle={{ padding: 11, gap: 7 }}>{q.tests.map(([name], i) => { const m = marks[i]; return <View key={i} style={{ flexDirection: 'row', gap: 9, alignItems: 'flex-start' }}>{m ? <Pop><View style={{ width: 23, height: 23, borderRadius: 12, backgroundColor: m.ok ? D.go : '#D9465C', alignItems: 'center', justifyContent: 'center' }}><Ico d={m.ok ? CHECK : 'M7 7l10 10M17 7L7 17'} s={15} /></View></Pop> : <View style={{ width: 23, height: 23, borderRadius: 12, borderWidth: 2.5, borderColor: D.line }} />}<View style={{ flex: 1 }}><T w="x" s={14.5} c={m && !m.ok ? '#FFB3BE' : D.ink}>{name}</T>{m?.say && <T w="m" s={13} c={D.dim}>{m.say}</T>}</View></View>; })}</ScrollView>}
      {!kb && !marks && res && <Console v={res} w={w} h={ch} onLine={ed.toLine}>{res.say && <View testID="say" style={{ backgroundColor: '#1B2A44', borderRadius: 11, paddingHorizontal: 11, paddingVertical: 8 }}><T w="h" s={14.5} c="#D9E7FF">{res.say}</T></View>}</Console>}
      {ed.on && <KeyRow ed={ed} w={w} />}</View>
    <Sheet open={help} onClose={() => setHelp(false)} color={D.bg}><ScrollView contentContainerStyle={{ gap: 10 }}><T w="h" s={21} c={D.ink}>{seen ? 'One way to build it' : 'Need a push?'}</T>
      {q.hint.slice(0, hints).map((x, i) => <Pop key={i} from="up"><View style={{ flexDirection: 'row', gap: 9, backgroundColor: '#3B3413', borderRadius: 14, padding: 12 }}><Emo e="💡" s={19} /><View style={{ flex: 1 }}><Rich s={x} size={15.5} c="#FFE9A8" bold="#fff" /></View></View></Pop>)}
      {!seen && hints > 0 && q.learn?.map(id => LESSON_BY_ID[id] && <Pill key={id} id={'learn-' + id.split('/')[1]} s={`Play again: ${LESSON_BY_ID[id].name}`} on={() => { setHelp(false); nav.navigate('Player', { kind: 'lesson', id }); }} />)}
      {!seen && hints < q.hint.length && <Pill id="hint-next" s={hints ? 'Another hint' : 'Give me a hint'} on={() => { sfx('match'); setHints(n => n + 1); }} c={D.sun} ink="#3A2C00" />}
      {!seen && (hints >= q.hint.length || miss > 2) && <><T w="b" s={14.5} c={D.dim}>{built ? 'You built it already. Want to see another way?' : `Reading a solution is learning too. You then get ${PEEKED} XP for this one instead of ${QUEST_XP[q.lv]}.`}</T><Pill id="peek" s="Show me a solution" on={() => { const s = useStore.getState(); if (!built) s.set({ chests: { ...s.chests, ['peek:' + q.key]: true } }); setSeen(true); }} /></>}
      {seen && <><View style={{ backgroundColor: '#0C111C', borderRadius: 14, padding: 11 }}><ScrollView horizontal showsHorizontalScrollIndicator={false}><View>{q.sol.split('\n').map((l, i) => <CodeRow key={i} s={l} q="" size={13} lh={20} />)}</View></ScrollView></View><Pill id="use" s="Put it in my file" on={() => { ed.load(q.sol); sh.files[file] = q.sol; save(); setHelp(false); sfx('whoosh'); }} c={D.go} ink="#fff" /></>}
    </ScrollView></Sheet>
    {figs && <PlotWindow figs={figs} w={w} h={h} onClose={() => setFigs(null)} />}<Confetti k={yay} />
    <Sheet open={!!won} onClose={() => setWon(null)} color={D.bg}>{won && <View testID="quest-won" style={{ alignItems: 'center', gap: 10 }}><Emo e={q.e} s={72} /><T w="h" s={26} c="#fff" a="center">{q.won ?? (LEVEL[q.lv] === 'Legend' ? 'Legendary!' : 'You built it!')}</T><T w="b" s={16.5} c={D.dim} a="center">{cheer('lab')}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 }}>{([[won.xp > 0, <CountUp key="xp" to={won.xp} prefix="+" suffix=" XP" s={20} c={D.sun} tick />], [won.gems > 0, <T key="g" w="h" s={20} c={D.sky}>+{won.gems} gems</T>], [won.streakUp, <T key="s" w="h" s={20} c="#FF9A4A">{won.streak} day streak</T>], [!!won.level, <T key="l" w="h" s={20} c="#C9A6FF">Level {won.level}!</T>], [won.goalHit, <T key="d" w="h" s={20} c="#4BE39B">Daily goal done</T>], [won.badges.length > 0, <T key="b" w="h" s={20} c="#FFB3D9">New badge!</T>]] as [boolean, React.ReactElement][]).filter(x => x[0]).map(([, el]) => <View key={el.key} style={{ backgroundColor: D.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 }}>{el}</View>)}</View>
      <View style={{ alignSelf: 'stretch', gap: 9, paddingTop: 6 }}>{q.next && <Pill id="won-next" s={q.next.s} on={() => { setWon(null); q.next!.go(); }} c={D.go} ink="#fff" />}<Pill id="won-stay" s="Look at my code" on={() => setWon(null)} /></View></View>}</Sheet>
  </View>;
}
