import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { CONCEPT, UNITS, WORLDS, worldOf } from '../content';
import type { Lesson, Unit, World } from '../content/dsl';
import { bossKey, gateFor, lessonOpen, nextUp, rusty, unitDone, unitOpen } from '../engine/session';
import { recall } from '../engine/memory';
import { cheer } from '../engine/cheers';
import { dayKey } from '../engine/util';
import { buzz, sfx } from '../audio';
import { HEART_MS, MAX_HEARTS, useStore } from '../store';
import { blend, shade, useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Boss } from '../ui/Mascot';
import { Sticker } from '../ui/Sticker';
import { STICKER } from '../content/stickers';
import { Btn, IconBtn, MAXW, Page, Pill, Pop, Pulse, Row, Sheet, T, Tag, Bar } from '../ui/kit';
import { Rich } from '../ui/Rich';
import { useNav } from '../nav';
import { PLAY } from '../play';
import { MASTER, sealOf } from '../studio/masters';
import { Seal } from '../ui/Seal';

/** What grows beside each world's path. */
const SCENE: Record<string, string> = { boot: '🎪 🌴 🛸 🪁 🎈 🍄 🐿️', nums: '🏝️ 🌴 ⛵ 🐚 🦀 🗼', code: '🌵 🏜️ 🐪 🌞 🦎 🏺', linalg: '🏙️ 🌉 🚏 🛵 🏢 🚦', calc: '🏔️ 🌲 ⛷️ 🏕️ 🦅 🌋', prob: '🎡 🎪 🎠 🍭 🎯 🎈', data: '🚜 🌾 🐄 🏡 🌻 🐓', classic: '🏛️ 🏺 🕊️ 🫒 🌿 🌞', forest: '🌲 🍄 🦌 🌳 🦉 🐿️', neuron: '🌌 🪐 🌠 🔭 🛰️ 🌙', vision: '🌈 🦋 🌷 🐠 🎨 🌺', lang: '📚 🏰 ✒️ 🕯️ 🦜 🗝️', llm: '🚀 🛰️ 🌍 ☄️ 🌌 🛸', dream: '☁️ 🌙 🦄 🎠 🫧 🌟', reward: '🕹️ 🏆 🍒 👾 🎳 🧸', ship: '⚓ 🚢 🏗️ 🐳 🌊 🗼', trust: '🏞️ 🕊️ 🌳 ⛲ 🦢 🌼', frontier: '🌋 🧊 🏔️ 🐧 🌌 🗿' };
const sceneOf = (w: string, i: number) => { const a = (SCENE[w] ?? '🌳').split(' '); return a[i % a.length]; };
const STEP = 106, OFF = [0, .62, 1, .62, 0, -.62, -1, -.62];
type Node = { t: 'lesson'; l: Lesson } | { t: 'chest'; id: string } | { t: 'boss' };
const nodesOf = (u: Unit): Node[] => { const n: Node[] = u.lessons.map(l => ({ t: 'lesson' as const, l })); if (n.length > 3) n.splice(Math.ceil(n.length / 2), 0, { t: 'chest', id: 'c:' + bossKey(u) }); return [...n, { t: 'boss' }]; };

export function TopBar() {
  const s = useStore(), nav = useNav(), th = useTheme(), w = worldOf(s.world), [open, setOpen] = useState(false), focused = useIsFocused(), [, tick] = useState(0);
  useEffect(() => { if (!focused) return; useStore.getState().tick(); const i = setInterval(() => { useStore.getState().tick(); tick(x => x + 1); }, 15000); return () => clearInterval(i); }, [focused]);
  const mins = Math.max(1, Math.ceil((s.heartsAt + HEART_MS - Date.now()) / 60000));
  return (
    <Row style={{ height: 54, paddingHorizontal: 16, width: '100%', maxWidth: MAXW, alignSelf: 'center', justifyContent: 'space-between' }}>
      <Pressable testID="map" accessibilityRole="button" accessibilityLabel={`World: ${w.name}. Open world map`} onPress={() => { sfx('tap'); nav.navigate('Map'); }} style={{ width: 44, height: 40, borderRadius: 13, backgroundColor: w.color, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderColor: shade(w.color, -.25) }}><Icon n={w.icon} s={23} c="#fff" c2={w.color} /></Pressable>
      <Pill icon="flame" v={s.streak} c={s.streak ? th.orange : th.faint} label="Day streak" onPress={() => nav.navigate('Road')} />
      <Pill icon="bolt" v={s.xp} c={th.gold} label="Total XP" onPress={() => nav.navigate('Road')} />
      <Pill icon="gem" v={s.gems} c={th.blue} label="Gems" onPress={() => nav.navigate('Shop')} />
      <Pill icon="heart" v={s.settings.hearts ? s.hearts : '∞'} c={th.bad} label="Hearts" onPress={() => { sfx('tap'); setOpen(true); }} />
      <Sheet open={open} onClose={() => setOpen(false)}><View style={{ alignItems: 'center', gap: 13 }}><Row g={7}>{Array.from({ length: MAX_HEARTS }, (_, i) => <Icon key={i} n="heart" s={38} c={i < s.hearts || !s.settings.hearts ? th.bad : th.line} />)}</Row><T w="h" s={22} a="center">{!s.settings.hearts ? 'Unlimited hearts are on' : s.hearts === MAX_HEARTS ? 'Your hearts are full!' : `Next heart in ${mins} min`}</T><T w="b" s={15.5} c={th.sub} a="center">You lose a heart for a mistake in a new lesson. Practising never costs hearts.</T>{s.settings.hearts && s.hearts < MAX_HEARTS && <Btn label="Refill for 30 gems" icon="gem" color={th.blue} disabled={s.gems < 30} style={{ alignSelf: 'stretch' }} onPress={() => { if (s.buy(30, () => ({ hearts: MAX_HEARTS }))) sfx('heal'); setOpen(false); }} />}<Btn ghost style={{ alignSelf: 'stretch' }} label={s.settings.hearts ? 'Switch to unlimited hearts' : 'Switch hearts back on'} onPress={() => { s.setting({ hearts: !s.settings.hearts }); setOpen(false); }} /></View></Sheet>
    </Row>
  );
}

export function Learn() {
  const s = useStore(), th = useTheme(), ins = useSafeAreaInsets(), nav = useNav(), w = worldOf(s.world), { width } = useWindowDimensions(), W = Math.min(width, MAXW), scroll = useRef<React.ComponentRef<typeof ScrollView>>(null), focused = useIsFocused();
  const [sel, setSel] = useState<{ n: Node; u: Unit } | null>(null), up = nextUp(s), gate = gateFor(s), hello = useMemo(() => cheer('hello'), [focused]), rust = useMemo(() => new Set(rusty(s.mem)), [s.mem, focused]);
  const ys = useMemo(() => { let y = 96; return w.units.map(u => { const a = y; y += 116 + nodesOf(u).length * STEP + 26; return a; }); }, [w]);
  useEffect(() => { if (!focused || !up || up.unit.world !== w.id) return; const i = up.unit.idx, k = up.lesson ? nodesOf(up.unit).findIndex(n => n.t === 'lesson' && n.l === up.lesson) : nodesOf(up.unit).length - 1; const t = setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, ys[i] + k * STEP - 160), animated: true }), 350); return () => clearTimeout(t); }, [focused, w.id]);
  const play = (kind: any, id: string) => { setSel(null); setTimeout(() => nav.navigate('Player', { kind, id }), 60); };
  const today = s.xpDays[dayKey()] ?? 0, examReady = w.units.every(u => unitDone(s, u));
  return (
    <View style={{ flex: 1, backgroundColor: th.bg, paddingTop: ins.top }}>
      <TopBar />
      <ScrollView ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={{ width: '100%', maxWidth: MAXW, alignSelf: 'center' }}>
          <View style={{ paddingHorizontal: 18, height: 96, justifyContent: 'center', gap: 7 }}><T w="h" s={19} n={1}>{gate === 'rust' ? `${rust.size} ideas are getting rusty!` : gate === 'quiz' ? 'Something is hiding on the path…' : s.name ? `${s.name}! ${hello}` : hello}</T><Row g={10}><Icon n={today >= s.goal ? 'check' : 'bolt'} s={21} c={today >= s.goal ? th.primary : th.gold} /><Bar v={Math.min(1, today / s.goal)} color={today >= s.goal ? th.primary : th.gold} h={15} style={{ flex: 1 }} /><T w="h" s={14.5} c={th.sub}>{today >= s.goal ? 'Goal done!' : `${today} / ${s.goal} XP today`}</T></Row></View>
          {w.units.map(u => <UnitPath key={u.idx} u={u} w={w} W={W} up={up} rust={rust} gate={gate} onNode={n => { sfx('tap'); buzz('light'); setSel({ n, u }); }} />)}
          <View style={{ padding: 20, gap: 14, alignItems: 'center' }}><View style={{ width: '100%', borderRadius: 24, backgroundColor: '#14252F', padding: 20, alignItems: 'center', gap: 10 }}><Row g={0} style={{ alignItems: 'flex-end' }}><Boss seed={w.seed + 7} color={w.color} size={104} down={!!s.exams[w.id]} />{s.exams[w.id] && <Icon n="crown" s={54} c={th.gold} />}</Row><T w="h" s={22} c="#fff" a="center">{s.exams[w.id] ? `${w.name}: conquered!` : `${w.name} exam`}</T><T w="b" s={15} c="#B8CCD5" a="center">{examReady ? 'The whole world in one test. Win the crown!' : 'Beat every boss in this world to unlock it.'}</T><Btn label={s.exams[w.id] ? 'Take it again' : examReady ? 'Enter the arena' : 'Locked'} color={th.gold} ink="#4A3300" disabled={!examReady} style={{ alignSelf: 'stretch' }} onPress={() => nav.navigate('Player', { kind: 'exam', id: w.id })} /></View>
            {MASTER[w.id] && <MasterCard w={w} open={!!s.exams[w.id]} />}
            {WORLDS.indexOf(w) < WORLDS.length - 1 && <Btn ghost style={{ alignSelf: 'stretch' }} label={`Next world: ${WORLDS[WORLDS.indexOf(w) + 1].name}`} icon="next" onPress={() => { s.set({ world: WORLDS[WORLDS.indexOf(w) + 1].id }); scroll.current?.scrollTo({ y: 0, animated: false }); }} />}</View>
        </View>
      </ScrollView>
      <Sheet open={!!sel} onClose={() => setSel(null)}>{sel && <NodeSheet sel={sel} gate={gate} play={play} close={() => setSel(null)} />}</Sheet>
      <News />
    </View>
  );
}
/** The very last step of a world: three programs, all alone. */
function MasterCard({ w, open }: { w: World; open: boolean }) {
  const nav = useNav(), chests = useStore(s => s.chests), m = MASTER[w.id], { done, seal } = sealOf(m, chests), on = open || done > 0;
  return <View testID="master-card" style={{ width: '100%', borderRadius: 24, backgroundColor: '#1B2338', padding: 20, alignItems: 'center', gap: 9 }}><Seal w={w} seal={seal} done={done} size={104} dark /><T w="h" s={22} c="#fff" a="center">{seal ? `${m.name}!` : `Become a ${m.name}`}</T><T w="b" s={15} c="#B8CCD5" a="center">{seal ? 'You wrote all three programs from an empty page.' : on ? 'Three programs from an empty page. This is what experts do.' : 'Win the crown first. Then prove it with real code.'}</T><Btn testID="open-master" label={seal ? 'See your seal' : done ? `Go on: ${done} of 3 done` : on ? 'Start the master test' : 'Take a look'} color={on ? '#17B26A' : '#3B4A6B'} ink="#fff" style={{ alignSelf: 'stretch' }} onPress={() => nav.navigate('Master', { id: w.id })} /></View>;
}
function UnitPath({ u, w, W, up, rust, gate, onNode }: { u: Unit; w: World; W: number; up: ReturnType<typeof nextUp>; rust: Set<string>; gate: string | null; onNode: (n: Node) => void }) {
  const s = useStore(), th = useTheme(), nav = useNav(), ns = nodesOf(u), open = unitOpen(s, u), done = unitDone(s, u), amp = Math.min(98, W * .235), X = (i: number) => W / 2 + OFF[(i + u.idx * 2) % 8] * amp, Y = (i: number) => i * STEP + 50, col = open || done ? w.color : th.faint;
  const lit = (n: Node, i: number): boolean => (n.t === 'lesson' ? !!s.done[n.l.id] || done : n.t === 'chest' ? ns.slice(0, i).every(q => q.t !== 'lesson' || s.done[q.l.id]) || done : done);
  const cur = up?.unit === u ? ns.findIndex(n => (up.lesson ? n.t === 'lesson' && n.l === up.lesson : n.t === 'boss')) : -1;
  // the path is a circuit trace: right-angle runs with rounded corners that light up as you finish nodes
  const seg = (i: number) => { const x1 = X(i), y1 = Y(i), x2 = X(i + 1), y2 = Y(i + 1), m = (y1 + y2) / 2, d = Math.sign(x2 - x1), r = Math.min(16, Math.abs(x2 - x1) / 2); return r < 1 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${m - r}Q${x1} ${m} ${x1 + d * r} ${m}H${x2 - d * r}Q${x2} ${m} ${x2} ${m + r}V${y2}`; };
  return (
    <View style={{ marginBottom: 26 }}>
      <View style={{ height: 116, paddingHorizontal: 14, justifyContent: 'center' }}><View style={{ borderRadius: 20, backgroundColor: col, borderBottomWidth: 5, borderColor: shade(col, -.22), padding: 14, paddingRight: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flex: 1 }}><T w="x" s={13} c="#fff" style={{ opacity: .86 }}>{`Unit ${u.idx + 1} · ${u.lessons.filter(l => s.done[l.id]).length} of ${u.lessons.length} lessons`}</T><T w="h" s={20.5} c="#fff" n={1}>{u.name}</T><T w="b" s={13.5} c="#fff" n={1} style={{ opacity: .92 }}>{u.blurb}</T></View><Pressable testID={'guide-' + u.idx} accessibilityRole="button" accessibilityLabel={`Guidebook for ${u.name}`} onPress={() => { sfx('tap'); nav.navigate('Guide', { world: w.id, unit: u.idx }); }} style={{ width: 48, height: 48, borderRadius: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,.45)', alignItems: 'center', justifyContent: 'center' }}><Icon n="book" s={25} c="#fff" c2={col} /></Pressable></View></View>
      <View style={{ height: ns.length * STEP }}>
        <Svg width={W} height={ns.length * STEP} style={{ position: 'absolute' }}>{ns.slice(0, -1).map((n, i) => { const on = lit(n, i) && (lit(ns[i + 1], i + 1) || cur === i + 1); return <G key={i}><Path d={seg(i)} stroke={on ? w.color : th.line} strokeWidth={9} fill="none" strokeLinecap="round" />{on && <Path d={seg(i)} stroke="#fff" strokeWidth={2} strokeDasharray="2 12" fill="none" strokeLinecap="round" opacity={.75} />}</G>; })}{ns.map((_, i) => <G key={'v' + i} opacity={.8}>{[-1, 1].map(d => <Circle key={d} cx={X(i) + d * 54} cy={Y(i) + 4} r={3.500} fill={th.line} />)}</G>)}</Svg>
        {ns.map((_, i) => { const x = X(i), left = x > W / 2 + 8, far = Math.abs(x - W / 2) > amp * .5; if (!far) return null; const z = 46 + (i * 7 + u.idx * 5) % 22; return <Text key={'s' + i} accessible={false} allowFontScaling={false} style={{ position: 'absolute', top: Y(i) - z * .7, left: left ? Math.max(6, x - 54 - amp - z * .8) : undefined, right: left ? undefined : Math.max(6, W - x - 54 - amp - z * .8), fontSize: z, lineHeight: z * 1.25, opacity: open || done ? 1 : .28 }}>{sceneOf(w.id, u.idx * 4 + i)}</Text>; })}
        {ns.map((n, i) => { const on = lit(n, i), isCur = cur === i, okOpen = n.t === 'lesson' ? lessonOpen(s, n.l) : on || isCur, rusted = n.t === 'lesson' && !!s.done[n.l.id] && n.l.concepts.some(c => rust.has(c)), z = n.t === 'boss' ? 84 : 72, perfect = n.t === 'lesson' && s.done[n.l.id]?.best === 1, taken = n.t === 'chest' && s.chests[n.id];
          const bg = n.t === 'chest' ? (taken ? th.line : on ? th.gold : th.line) : rusted ? '#B08D57' : on ? w.color : isCur || okOpen ? w.color : th.line;
          return <View key={i} style={{ position: 'absolute', left: X(i) - z / 2, top: Y(i) - z / 2, alignItems: 'center' }}>
            {isCur && <Pulse style={{ position: 'absolute', top: -39, zIndex: 5 }} amt={.08}><View style={{ backgroundColor: th.card, borderWidth: 2, borderColor: th.line, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 6 }}><T w="h" s={15} c={w.color}>{gate ? 'POP QUIZ' : n.t === 'boss' ? 'FIGHT' : 'START'}</T></View></Pulse>}
            {isCur && <View style={{ position: 'absolute', width: z + 20, height: z + 20, left: -10, top: -8, borderRadius: 99, borderWidth: 6, borderColor: th.line }} />}
            <Pressable testID={isCur ? 'node-current' : `node-${u.idx}-${i}`} accessibilityRole="button" accessibilityLabel={n.t === 'lesson' ? `${n.l.name}${on ? ', done' : okOpen ? '' : ', locked'}${rusted ? ', getting rusty' : ''}` : n.t === 'chest' ? 'Treasure chest' : `Boss: ${w.boss}`} onPress={() => onNode(n)}>
              {({ pressed }) => <View style={{ width: z, height: z, paddingTop: pressed ? 6 : 0 }}><View style={{ width: z, height: z - 6, borderRadius: n.t === 'boss' ? 26 : 99, backgroundColor: bg, borderBottomWidth: pressed ? 0 : 7, borderColor: shade(bg, th.dark ? -.3 : -.2), alignItems: 'center', justifyContent: 'center' }}>
                {n.t === 'lesson' && on && !rusted && s.done[n.l.id] ? <Text allowFontScaling={false} style={{ fontSize: 36, lineHeight: 45, width: 56, textAlign: 'center' }}>{STICKER[n.l.id][0]}</Text> : n.t === 'lesson' ? <Icon n={rusted ? 'refresh' : on ? 'check' : okOpen ? (['star', 'book', 'bulb', 'spark', 'target', 'brain'] as const)[n.l.idx % 6] : 'lock'} s={33} c={on || okOpen ? '#fff' : th.faint} c2={bg} /> : n.t === 'chest' ? <Icon n={taken ? 'chestOpen' : 'chest'} s={40} c={on && !taken ? '#8A5A00' : th.faint} /> : <Icon n={done ? 'crown' : 'swords'} s={40} c={on || isCur ? '#fff' : th.faint} c2={bg} />}
              </View></View>}
            </Pressable>
            {perfect && !rusted && <View pointerEvents="none" style={{ position: 'absolute', right: -5, top: -4, width: 27, height: 27, borderRadius: 27, backgroundColor: th.gold, borderWidth: 3, borderColor: th.bg, alignItems: 'center', justifyContent: 'center' }}><Icon n="star" s={13} c="#fff" /></View>}
          </View>; })}
      </View>
    </View>
  );
}
function NodeSheet({ sel, gate, play, close }: { sel: { n: Node; u: Unit }; gate: 'rust' | 'quiz' | null; play: (k: any, id: string) => void; close: () => void }) {
  const s = useStore(), th = useTheme(), w = worldOf(sel.u.world), { n, u } = sel, done = unitDone(s, u), open = unitOpen(s, u), [got, setGot] = useState(0);
  const Gate = () => <><Row g={12}><View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: th.violet, alignItems: 'center', justifyContent: 'center' }}><Icon n="brain" s={38} c="#fff" /></View><View style={{ flex: 1 }}><T w="h" s={20}>{gate === 'rust' ? 'Memory rescue first!' : 'Pop quiz time!'}</T><T w="b" s={15} c={th.sub}>{gate === 'rust' ? 'Too many ideas are fading. One quick workout and the path opens again.' : 'You finished 4 lessons. Let’s make sure they stuck before we add more.'}</T></View></Row><Btn testID="start" label={gate === 'rust' ? 'Start the rescue' : 'Take the quiz'} color={th.violet} icon="brain" onPress={() => play(gate === 'rust' ? 'review' : 'quiz', 'gate')} /></>;
  const Jump = () => <Btn testID="jump" ghost label="Skip to here? Test me!" icon="rocket" onPress={() => play('jump', bossKey(u))} />;
  if (n.t === 'chest') { const can = u.lessons.slice(0, Math.ceil(u.lessons.length / 2)).every(l => s.done[l.id]) || done, taken = s.chests[n.id] && !got; return <View style={{ alignItems: 'center', gap: 14 }}><Pop key={got}><Icon n={got || taken ? 'chestOpen' : 'chest'} s={110} c={can ? th.orange : th.faint} /></Pop><T w="h" s={23}>{got ? `You found ${got} gems!` : taken ? 'Already opened' : can ? 'A treasure chest!' : 'Not yet!'}</T><T w="b" s={15.5} c={th.sub} a="center">{can ? (got ? 'Nicely done, explorer.' : taken ? 'You emptied this one already.' : 'You earned it. Open it up!') : 'Finish the lessons before it to unlock it.'}</T><Btn style={{ alignSelf: 'stretch' }} label={can && !taken && !got ? 'Open it' : 'Close'} color={th.orange} sound={null} onPress={() => { if (can && !taken && !got) { sfx('chest'); setGot(s.openChest(n.id)); } else close(); }} /></View>; }
  if (n.t === 'boss') { const ready = u.lessons.every(l => s.done[l.id]) || done; return <View style={{ gap: 14 }}><Row g={14}><Boss seed={w.seed + u.idx} color={w.color} size={104} down={done} /><View style={{ flex: 1, gap: 4 }}><T w="h" s={22}>{done ? `${w.boss} is defeated` : w.boss}</T><T w="b" s={15} c={th.sub}>{done ? 'Fight again to keep this unit fresh.' : ready ? 'It tests this whole unit, plus old ideas. Ready?' : 'Finish every lesson in this unit first.'}</T></View></Row><Btn testID="start" label={ready ? (done ? 'Rematch' : 'Fight!') : 'Locked'} color={th.bad} icon="swords" disabled={!ready} onPress={() => play('boss', bossKey(u))} />{!open && <Jump />}</View>; }
  const l = n.l, d = s.done[l.id], can = lessonOpen(s, l), hearts = !s.settings.hearts || s.hearts > 0;
  return (
    <View style={{ gap: 14 }}>
      <Row g={8}><Tag s={d ? `Best: ${Math.round(d.best * 100)}%` : 'New lesson'} c={w.color} bg={th.soft} icon={d ? 'target' : 'spark'} />{PLAY[l.id] ? <Tag s="Game" icon="play" /> : <Tag s={`${l.steps.length} steps`} icon="list" />}</Row>
      <Row g={14}><View style={{ flex: 1, gap: 3 }}><T w="h" s={25}>{l.name}</T><Rich s={l.goal} size={17} c={th.sub} /></View><Sticker id={l.id} size={70} got={!!d} /></Row>
      {l.concepts.length > 0 && <View style={{ gap: 8 }}>{l.concepts.map(c => { const m = s.mem[c]; return <Row key={c} g={10}><Icon n={m ? 'brain' : 'spark'} s={19} c={m ? th.violet : th.gold} /><T w="x" s={15.5} style={{ flex: 1 }} n={1}>{CONCEPT[c].term}</T>{m && <><Bar v={recall(m)} h={9} style={{ width: 74 }} color={recall(m) > .9 ? th.primary : recall(m) > .8 ? th.gold : th.bad} /><T w="h" s={13.5} c={th.sub} style={{ width: 38 }} a="right">{Math.round(recall(m) * 100)}%</T></>}</Row>; })}</View>}
      {can && gate && !d ? <Gate /> : can ? (hearts ? <Btn testID="start" label={d ? 'Practise again  +XP' : 'Start  +XP'} icon="play" color={w.color} onPress={() => play('lesson', l.id)} /> : <><T w="b" s={15} c={th.sub} a="center">No hearts left. A memory workout gives you 2 back.</T><Btn label="Do a workout" icon="brain" color={th.violet} onPress={() => play('review', 'daily')} /></>) : <><Row g={8}><Icon n="lock" s={19} c={th.faint} /><T w="b" s={15} c={th.sub} style={{ flex: 1 }}>{open ? 'Finish the lesson before this one first.' : 'This unit is still locked.'}</T></Row>{!open && <Jump />}</>}
    </View>
  );
}
function News() {
  const s = useStore(), th = useTheme(), n = s.weekNews; if (!n) return null; const up = n.to > n.from, same = n.to === n.from;
  return <Sheet open onClose={() => s.set({ weekNews: undefined })}><View style={{ alignItems: 'center', gap: 12 }}><Icon n="trophy" s={96} c={th.gold} /><T w="h" s={24} a="center">{up ? 'You were promoted!' : same ? 'League week finished' : 'New week, new chance'}</T><T w="b" s={16} c={th.sub} a="center">You finished number {n.rank} in your league last week.</T><Btn style={{ alignSelf: 'stretch' }} label="Let’s go!" onPress={() => s.set({ weekNews: undefined })} /></View></Sheet>;
}

export function WorldMap() {
  const s = useStore(), th = useTheme(), nav = useNav();
  return <Page title="All worlds" onBack={() => nav.goBack()}>{WORLDS.map((w, i) => { const ls = w.units.flatMap(u => u.lessons), d = ls.filter(l => s.done[l.id]).length, open = unitOpen(s, w.units[0]), cur = s.world === w.id; return (
    <Pop key={w.id} d={Math.min(i, 7) * 45} from="up"><Pressable testID={'world-' + w.id} accessibilityRole="button" accessibilityLabel={`World ${i + 1}: ${w.name}, ${d} of ${ls.length} lessons done`} onPress={() => { sfx('whoosh'); s.set({ world: w.id }); nav.goBack(); }}>{({ pressed }) => <View style={{ borderRadius: 22, backgroundColor: w.color, borderBottomWidth: pressed ? 0 : 6, marginTop: pressed ? 6 : 0, borderColor: shade(w.color, -.25), padding: 16, gap: 11, overflow: 'hidden' }}><View style={{ position: 'absolute', right: -16, top: -14, opacity: .2 }}><Icon n={w.icon} s={124} c="#fff" c2={w.color} /></View><Row g={12}><View style={{ width: 52, height: 52, borderRadius: 17, backgroundColor: 'rgba(255,255,255,.22)', alignItems: 'center', justifyContent: 'center' }}><Icon n={w.icon} s={31} c="#fff" c2={w.color} /></View><View style={{ flex: 1 }}><Row g={7}><T w="x" s={13} c="#fff" style={{ opacity: .9 }}>World {i + 1}{cur ? ' · you are here' : ''}</T>{s.exams[w.id] && <Icon n="crown" s={17} c="#FFE27A" />}{!open && <Icon n="lock" s={14} c="#fff" c2={w.color} />}</Row><T w="h" s={22} c="#fff">{w.name}</T></View></Row><T w="b" s={15} c="#fff">{w.tag}</T><Row g={10}><Bar v={d / ls.length} color="#fff" bg="rgba(0,0,0,.22)" h={11} style={{ flex: 1 }} shine={false} /><T w="h" s={14} c="#fff">{d}/{ls.length}</T></Row></View>}</Pressable></Pop>); })}</Page>;
}
export function Guide({ route }: any) {
  const nav = useNav(), th = useTheme(), s = useStore(), w = worldOf(route.params.world), u = w.units[route.params.unit];
  return <Page title={u.name} onBack={() => nav.goBack()}><View style={{ borderRadius: 20, backgroundColor: w.color, padding: 16 }}><T w="x" s={13.5} c="#fff">Guidebook · {w.name}, unit {u.idx + 1}</T><T w="h" s={21} c="#fff">{u.blurb}</T></View>{u.lessons.map(l => <View key={l.id} style={{ borderRadius: 20, borderWidth: 2, borderColor: th.line, padding: 15, gap: 11 }}><Row g={8}><Icon n={s.done[l.id] ? 'check' : 'book'} s={19} c={s.done[l.id] ? th.primary : w.color} c2={th.bg} /><View style={{ flex: 1 }}><T w="h" s={17.5}>{l.name}</T><T w="b" s={14} c={th.sub}>{l.goal}</T></View></Row>{l.concepts.map(c => <Pressable key={c} accessibilityRole="button" onPress={() => nav.navigate('Concept', { id: c })}><T w="x" s={15.5} c={blend(w.color, th.ink, .35)}>{CONCEPT[c].term}</T><Rich s={CONCEPT[c].def} size={15.5} /></Pressable>)}</View>)}</Page>;
}
