import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { LabId } from '../content/dsl';
import type { IconName } from '../ui/Icon';
import { LIBRARY } from '../content/library';
import { FORMULAS, INTERVIEW, PAPERS, PROJECTS } from '../content/resources';
import { Act, DataName, MLP, dataset } from '../engine/ml';
import { shuffle } from '../engine/util';
import { sfx } from '../audio';
import { useStore } from '../store';
import { blend, shade, useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Mascot } from '../ui/Mascot';
import { Emo } from '../play/kit';
import { Bar, Btn, Card, Confetti, Note, Page, Row, Seg, T, Tag, Tile } from '../ui/kit';
import { Formula, Rich } from '../ui/Rich';
import { Code, Net, Panel, useW } from '../visuals';
import { DecisionMap } from '../labs/deep';
import { Slider, Stat } from '../labs/core';
import { Lab } from '../labs';
import { useNav } from '../nav';
import { QUESTS } from '../studio/quests';
import { SYSTEMS, reached } from '../studio/systems';

type SB = { id: string; name: string; text: string; icon: IconName; color: string; lab: LabId; p: any };
const maze = { w: 5, h: 4, start: 15, goal: 4, walls: [6, 7, 11, 13], pits: [9, 17] };
export const SANDBOX: SB[] = [
  { id: 'digit', name: 'Digit Detective', text: 'Draw a number. A real neural network, trained on handwriting, guesses it live.', icon: 'pencil', color: '#F0529C', lab: 'digit', p: {} },
  { id: 'robot', name: 'Robot School', text: 'Train a Q-learning robot and watch knowledge flow back from the goal.', icon: 'robot', color: '#FF7F1F', lab: 'qlearn', p: { g: maze } },
  { id: 'descent', name: 'Valley Roller', text: 'A bumpy loss landscape. Can you reach the deepest valley?', icon: 'slope', color: '#1B93E6', lab: 'descent', p: { f: (x: number) => .055 * (x - 3) ** 2 + .55 * Math.sin(1.9 * x) + 1.1, x: [-5, 8], y: [-.2, 5], x0: -4.4, goal: 2.43, tol: .3, lrs: [.05, .2, .5, 1, 2, 3.5, 6], li: 1, max: 30 } },
  { id: 'words', name: 'Tiny Language Model', text: 'A real bigram model that learned from one little story.', icon: 'chat', color: '#12A862', lab: 'ngram', p: { text: 'the cat sat on the mat . the dog sat on the cat . the cat ran to the dog . the dog ran to the park and the cat sat in the sun', start: 'the', len: 12 } },
  { id: 'heat', name: 'Temperature Dial', text: 'Make a chatbot boring, creative or completely unhinged.', icon: 'flame', color: '#EC4247', lab: 'softmax', p: { labels: ['sunny', 'rainy', 'windy', 'purple', 'cheese'], z: [4, 3, 2.4, .3, -.6], goal: () => true, goalText: 'The weather tomorrow will be…' } },
  { id: 'overfit', name: 'Curve Bender', text: 'Feel overfitting happen as you add flexibility.', icon: 'chart', color: '#8656F0', lab: 'overfit', p: { train: [[0, .3], [1, 1.5], [2, 1.9], [3, 1.1], [4, .1], [5, -.9], [6, -1], [7, -.1], [8, 1.2], [9, 2.2]], test: [[.5, 1], [1.5, 1.8], [2.6, 1.6], [3.5, .5], [4.6, -.7], [5.6, -1.1], [6.5, -.6], [7.6, .8], [8.5, 1.7]], x: [-.5, 9.5], y: [-3, 4], max: 9 } },
  { id: 'gp', name: 'Doubt Machine', text: 'Measure a hidden curve and watch uncertainty melt away.', icon: 'atom', color: '#12B3A6', lab: 'gp', p: { f: (x: number) => Math.sin(x) + .3 * x - .8, x: [0, 7], y: [-3.2, 3.6], max: 9, goal: .12, len: 1 } },
  { id: 'space', name: 'Space Bender', text: 'Four numbers that stretch, flip and shear all of space.', icon: 'matrix', color: '#6236C6', lab: 'transform', p: { target: [[1, -1], [1, 1]] } },
];
export function LabTab() {
  const th = useTheme(), nav = useNav(), s = useStore(), pd = PROJECTS.filter(p => (s.projects[p.id]?.length ?? 0) === p.steps.length).length;
  return (
    <Page title="The Lab">
      <View style={{ backgroundColor: '#1B2A52', borderRadius: 20, padding: 16, gap: 11 }}><Pressable testID="to-studio" accessibilityRole="button" accessibilityLabel="Studio" onPress={() => { sfx('tap'); nav.navigate('Studio'); }}><Row g={12}><View style={{ flex: 1, gap: 4 }}><T w="h" s={23} c="#fff">Studio</T><T w="b" s={15} c="#C3D2F2">Your own notebooks, programs and terminal. Real Python, right here.</T></View><Emo e="📓" s={58} /></Row></Pressable><Pressable testID="to-builds" accessibilityRole="button" accessibilityLabel="Builds" onPress={() => { sfx('tap'); nav.navigate('Studio', { tab: 'quests' }); }} style={{ backgroundColor: 'rgba(255,255,255,.12)', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 9 }}><Icon n="code" s={21} c="#FFD84A" /><T w="h" s={15.5} c="#fff" style={{ flex: 1 }}>{`Builds: ${QUESTS.filter(q => s.chests['quest:' + q.id]).length} of ${QUESTS.length} done`}</T><Icon n="next" s={18} c="#fff" /></Pressable></View>
      <View style={{ gap: 8 }}><T w="h" s={20}>Build a whole AI</T><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>{SYSTEMS.map(x => { const n = reached(x, s.chests), all = x.stages.length; return <Pressable key={x.id} testID={'lab-sys-' + x.id} accessibilityRole="button" accessibilityLabel={`${x.name}, ${n} of ${all} parts built`} onPress={() => { sfx('whoosh'); nav.navigate(n === all ? 'LiveApp' : 'System', { id: x.id }); }} style={{ width: 122, height: 132, borderRadius: 19, backgroundColor: x.color, padding: 11, justifyContent: 'space-between' }}><Emo e={x.e} s={42} /><T w="h" s={15.5} c="#fff" n={2}>{x.name}</T><T w="x" s={12.5} c="rgba(255,255,255,.85)">{n === all ? 'Open the app' : `${n} of ${all} parts`}</T></Pressable>; })}</ScrollView></View>
      <Card color="#14252F" label="Neural network playground" onPress={() => nav.navigate('NetLab')} style={{ gap: 10, overflow: 'hidden' }}><Row g={12}><View style={{ flex: 1, gap: 4 }}><Tag s="Flagship" c="#4A3300" bg="#FFC21A" icon="star" /><T w="h" s={23} c="#fff">Neural Net Playground</T><T w="b" s={15} c="#B8CCD5">Build a network, pick a puzzle, press train. It learns for real, on your phone.</T></View><View style={{ justifyContent: 'center' }}><Emo e="🕸️" s={62} /></View></Row></Card>
      <T w="h" s={20}>Playgrounds</T>
      <Row g={11} wrap style={{ alignItems: 'stretch' }}>{SANDBOX.map(b => <View key={b.id} style={{ width: '47%', flexGrow: 1 }}><Card label={b.name} onPress={() => nav.navigate('Sandbox', { id: b.id })} style={{ flex: 1, gap: 6, minHeight: 158 }}><View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: b.color, alignItems: 'center', justifyContent: 'center' }}><Icon n={b.icon} s={27} c="#fff" c2={b.color} /></View><T w="h" s={16.5}>{b.name}</T><T w="b" s={13} c={th.sub}>{b.text}</T></Card></View>)}</Row>
      <Card color="#5B3420" label="Library" onPress={() => nav.navigate('Library')} style={{ gap: 8 }}><Row g={12}><View style={{ flex: 1, gap: 4 }}><T w="h" s={22} c="#fff">Library</T><T w="b" s={15} c="#F3D9C2">{`${LIBRARY.length} of the best free books, courses and toys, one shelf per world.`}</T></View><Emo e="📚" s={58} /></Row></Card>
      <T w="h" s={20} style={{ marginTop: 6 }}>Become employable</T>
      {([['Projects', 'Projects', 'case', '#FF7F1F', `${pd} of ${PROJECTS.length} built. Real things for your portfolio.`], ['Papers', 'Paper club', 'doc', '#12B3A6', `${Object.keys(s.papers).length} of ${PAPERS.length} read. The papers that built this field.`], ['Interview', 'Interview room', 'chat', '#F0529C', `${INTERVIEW.length} real-style questions. Answer out loud, then check.`], ['Formulas', 'Formula vault', 'sigma', '#8656F0', `${FORMULAS.reduce((n, g) => n + g.items.length, 0)} formulas with plain-English meaning.`]] as const).map(([r, n, i, c, t]) => <Card key={r} label={n} onPress={() => nav.navigate(r as any)}><Row g={13}><View style={{ width: 50, height: 50, borderRadius: 16, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}><Icon n={i} s={29} c="#fff" c2={c} /></View><View style={{ flex: 1 }}><T w="h" s={18}>{n}</T><T w="b" s={14} c={th.sub}>{t}</T></View><Icon n="next" s={20} c={th.faint} /></Row></Card>)}
    </Page>
  );
}
export function Sandbox({ route }: any) {
  const nav = useNav(), b = SANDBOX.find(x => x.id === route.params.id)!, none = useRef(() => {}).current, seen = useRef(false);
  useEffect(() => { if (!seen.current) { seen.current = true; useStore.getState().bump('labs', 1); } }, []);
  return <Page title={b.name} onBack={() => nav.goBack()}><Note><T w="b" s={15.5}>{b.text}</T></Note><Lab id={b.lab} p={b.p} seed={7} locked={false} report={none} color={b.color} /></Page>;
}
export function NetLab() {
  const th = useTheme(), nav = useNav(), W = Math.min(useW(), 330), [d, setD] = useState<DataName>('circle'), [h, setH] = useState<number[]>([4]), [act, setAct] = useState<Act>('tanh'), [lr, setLr] = useState(1), LRS = [.003, .01, .03, .1, .3], data = useMemo(() => dataset(d, 90, 5), [d]), net = useRef(new MLP([2, 4, 1], 'tanh', 3)), [tick, setTick] = useState(0), [ep, setEp] = useState(0), [run, setRun] = useState(false), [hist, setHist] = useState<number[]>([]), id = useRef<any>(null), [yay, setYay] = useState(0), won = useRef(false), acc = net.current.acc(data);
  const rebuild = (hh = h, a = act) => { clearInterval(id.current); setRun(false); net.current = new MLP([2, ...hh, 1], a, Math.floor(Math.random() * 999)); setEp(0); setHist([]); won.current = false; setTick(t => t + 1); };
  useEffect(() => { rebuild(); }, [d]); useEffect(() => () => clearInterval(id.current), []);
  const live = useRef({ lr, data }); live.current = { lr: LRS[lr + 0], data };
  const toggle = () => { if (run) { clearInterval(id.current); setRun(false); return; } setRun(true); id.current = setInterval(() => { let l = 0; for (let i = 0; i < 6; i++) l = net.current.step(live.current.data, live.current.lr); setEp(e => e + 6); setHist(q => [...q, l].slice(-140)); setTick(t => t + 1); if (!won.current && net.current.acc(live.current.data) >= .98) { won.current = true; setYay(Date.now()); sfx('unlock'); } }, 75); };
  const chg = (hh: number[]) => { sfx('select'); setH(hh); rebuild(hh); }, mx = Math.max(.7, ...hist), LW = W * .5;
  const per = net.current.sizes.slice(1, -1), pick = (n: DataName, l: string): [DataName, string] => [n, l];
  return <View style={{ flex: 1 }}><Page title="Neural Net Playground" onBack={() => nav.goBack()}>
    <Seg opts={[pick('blobs', 'Easy'), pick('circle', 'Ring'), pick('xor', 'XOR'), pick('moons', 'Moons'), pick('spiral', 'Spiral')]} v={d} onChange={setD} />
    <Panel w={W + 4}><DecisionMap net={net.current} data={data} w={W} tick={tick} n={24} /></Panel>
    <Row g={9}><Stat l="steps" v={String(ep)} /><Stat l="loss" v={hist.length ? hist[hist.length - 1].toFixed(3) : '–'} /><Stat l="accuracy" v={Math.round(acc * 100) + '%'} tone={acc >= .97 ? 'good' : undefined} /></Row>
    <Row g={10}><Btn label={run ? 'Pause' : ep ? 'Keep training' : 'Train'} icon={run ? 'clock' : 'bolt'} color={run ? th.orange : th.primary} style={{ flex: 1.6 }} onPress={toggle} testID="net-train" /><Btn ghost label="Reset" icon="refresh" style={{ flex: 1 }} onPress={() => rebuild()} /></Row>
    <Card style={{ gap: 12 }}><T w="h" s={17}>Inside the network</T><Net layers={[2, ...h, 1]} w={W - 20} col={th.violet} weights={(l, i, j) => net.current.W[l]?.[j]?.[i] ?? 0} h={130} /><T w="b" s={13} c={th.sub} a="center">Blue wires excite, orange wires inhibit. Thicker = stronger.</T>
      {h.map((n, i) => <Row key={i} g={8} style={{ justifyContent: 'space-between' }}><T w="x" s={15} style={{ flex: 1 }}>Hidden layer {i + 1}</T><Tile label="fewer neurons" pad={7} center style={{ width: 46 }} disabled={n < 2} onPress={() => chg(h.map((x, j) => (j === i ? x - 1 : x)))}><T w="h" s={18}>−</T></Tile><T w="h" s={19} style={{ width: 28 }} a="center">{n}</T><Tile label="more neurons" pad={7} center style={{ width: 46 }} disabled={n > 7} onPress={() => chg(h.map((x, j) => (j === i ? x + 1 : x)))}><T w="h" s={18}>+</T></Tile></Row>)}
      <Row g={9}><Btn small ghost label="Add layer" style={{ flex: 1 }} disabled={h.length > 2} onPress={() => chg([...h, 4])} /><Btn small ghost label="Remove layer" style={{ flex: 1 }} disabled={!h.length} onPress={() => chg(h.slice(0, -1))} /></Row></Card>
    <Card style={{ gap: 11 }}><T w="h" s={17}>Settings</T><Seg opts={[['tanh', 'Tanh'], ['relu', 'ReLU'], ['sigmoid', 'Sigmoid'], ['linear', 'None']]} v={act} onChange={a => { setAct(a); rebuild(h, a); }} /><Slider v={lr} min={0} max={4} label="Learning rate" show={String(LRS[lr])} onChange={setLr} />
      {hist.length > 1 && <View><T w="x" s={14} c={th.sub}>Loss over time</T><Svg width={W - 20} height={70}><Path d={hist.map((v, i) => `${i ? 'L' : 'M'}${(i / 139 * (W - 24)).toFixed(1)} ${(66 - Math.min(1, v / mx) * 60).toFixed(1)}`).join('')} stroke={th.orange} strokeWidth={3.500} fill="none" strokeLinejoin="round" /></Svg></View>}</Card>
    <Card style={{ gap: 8 }}><T w="h" s={17}>Try these</T>{['Solve **Ring** with zero hidden layers. Impossible! Now add one with 3 neurons.', 'Crack **XOR** with only 2 neurons. It takes luck: reset if it gets stuck.', 'Set the activation to **None**. Ten layers become no better than one line.', 'Beat the **Spiral**: two or three layers of 8 and some patience.', 'Push the learning rate to 0.3 and watch the loss go wild.'].map((t, i) => <Row key={i} g={9} style={{ alignItems: 'flex-start' }}><Icon n="target" s={18} c={th.orange} c2={th.card} /><Rich s={t} size={15} style={{ flex: 1 }} /></Row>)}</Card>
  </Page>{yay > 0 && <Confetti k={yay} />}</View>;
}

export function Projects() {
  const th = useTheme(), nav = useNav(), s = useStore(), lv = ['Starter', 'Builder', 'Pro', 'Expert'], cs = [th.primary, th.blue, th.orange, th.violet];
  return <Page title="Portfolio projects" onBack={() => nav.goBack()}><Note><T w="b" s={15.5}>Lessons make you knowledgeable. Projects make you hireable. Build these on a laptop with free tools.</T></Note>{PROJECTS.map(p => { const d = s.projects[p.id]?.length ?? 0; return <Card key={p.id} label={p.name} onPress={() => nav.navigate('Project', { id: p.id })} style={{ gap: 8 }}><Row g={8}><Tag s={lv[p.level]} c="#fff" bg={cs[p.level]} /><Tag s={p.after} />{d === p.steps.length && <Icon n="check" s={20} c={th.primary} />}</Row><T w="h" s={18.5}>{p.name}</T><T w="b" s={14.5} c={th.sub}>{p.pitch}</T><Bar v={d / p.steps.length} h={10} color={cs[p.level]} /></Card>; })}</Page>;
}
export function ProjectPage({ route }: any) {
  const th = useTheme(), nav = useNav(), s = useStore(), p = PROJECTS.find(x => x.id === route.params.id)!, d = s.projects[p.id] ?? [], [yay, setY] = useState(0);
  return <View style={{ flex: 1 }}><Page title={p.name} onBack={() => nav.goBack()}><T w="b" s={16.5} c={th.sub}>{p.pitch}</T><Card style={{ gap: 5 }}><T w="h" s={16}>Data</T><Rich s={p.data} size={15.5} /></Card>{p.code && <Code src={p.code} />}<T w="h" s={19}>Steps</T>{p.steps.map((t, i) => { const on = d.includes(i); return <Pressable key={i} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => { sfx(on ? 'tap' : 'match'); if (s.toggleProject(p.id, i, p.steps.length)) { setY(Date.now()); sfx('win'); } }}><Row g={12} style={{ alignItems: 'flex-start', paddingVertical: 5 }}><View style={{ width: 29, height: 29, borderRadius: 10, borderWidth: 2.5, borderColor: on ? th.primary : th.faint, backgroundColor: on ? th.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on && <Icon n="check" s={18} c="#fff" />}</View><Rich s={t} size={16} style={{ flex: 1 }} c={on ? th.sub : th.ink} /></Row></Pressable>; })}<Card style={{ backgroundColor: th.goldSoft, borderWidth: 0, gap: 4 }}><T w="h" s={16} c={th.goldInk}>Stretch goal</T><Rich s={p.stretch} size={15.5} c={th.goldInk} /></Card><T w="b" s={14} c={th.sub} a="center">Finish every step to earn 50 gems.</T></Page>{yay > 0 && <Confetti k={yay} n={70} />}</View>;
}
export function Papers() {
  const th = useTheme(), nav = useNav(), s = useStore(), [open, setO] = useState('');
  return <Page title="Paper club" onBack={() => nav.goBack()}><T w="b" s={15.5} c={th.sub}>Read them in this order. Tap one for the big idea and what to look for.</T>{PAPERS.map((p, i) => { const on = !!s.papers[p.id], o = open === p.id; return <Card key={p.id} label={p.title} onPress={() => setO(o ? '' : p.id)} style={{ gap: 7 }}><Row g={11} style={{ alignItems: 'flex-start' }}><View style={{ width: 34, height: 34, borderRadius: 34, backgroundColor: on ? th.primary : th.soft, alignItems: 'center', justifyContent: 'center' }}>{on ? <Icon n="check" s={20} c="#fff" /> : <T w="h" s={15} c={th.sub}>{i + 1}</T>}</View><View style={{ flex: 1 }}><T w="h" s={16.5}>{p.title}</T><T w="b" s={13.5} c={th.sub}>{p.by}, {p.year}</T></View></Row>{o && <><Rich s={`**Big idea.** ${p.idea}`} size={15.5} /><Rich s={`**Look for.** ${p.look}`} size={15.5} /><Row g={9}><Btn small ghost label="Open paper" style={{ flex: 1 }} onPress={() => Linking.openURL(p.url).catch(() => {})} /><Btn small label={on ? 'Mark unread' : 'I read it'} style={{ flex: 1 }} sound={on ? 'tap' : 'gem'} color={on ? th.sub : th.primary} onPress={() => s.togglePaper(p.id)} /></Row></>}</Card>; })}</Page>;
}
export function Formulas() {
  const th = useTheme(), nav = useNav();
  return <Page title="Formula vault" onBack={() => nav.goBack()}>{FORMULAS.map(g => <View key={g.name} style={{ gap: 10 }}><T w="h" s={20} style={{ marginTop: 6 }}>{g.name}</T>{g.items.map(([n, f, t]) => <Card key={n} style={{ gap: 9 }}><T w="h" s={16}>{n}</T><View style={{ borderRadius: 14, backgroundColor: th.soft, padding: 12 }}><Formula f={f} size={23} max={24} /></View><Rich s={t} size={15} c={th.sub} /></Card>)}</View>)}</Page>;
}
export function Interview() {
  const th = useTheme(), nav = useNav(), topics = useMemo(() => ['Everything', ...Array.from(new Set(INTERVIEW.map(q => q.t)))], []), [t, setT] = useState(''), [qs, setQs] = useState<typeof INTERVIEW>([]), [i, setI] = useState(0), [show, setShow] = useState(false), [good, setGood] = useState(0), q = qs[i];
  const begin = (x: string) => { sfx('whoosh'); setT(x); setQs(shuffle(INTERVIEW.filter(z => x === 'Everything' || z.t === x)).slice(0, 6)); setI(0); setGood(0); setShow(false); };
  const over = !!t && !q; useEffect(() => { if (!over) return; useStore.getState().finish({ kind: 'interview', key: 'i', answers: [], learned: [], best: 0, passed: true }); sfx('complete'); }, [over]);
  if (!t) return <Page title="Interview room" onBack={() => nav.goBack()}><Note><T w="b" s={15.5}>Say your answer out loud, as if I were hiring you. Then compare. Honesty beats ego!</T></Note>{topics.map(x => <Card key={x} label={x} onPress={() => begin(x)}><Row><T w="h" s={17} style={{ flex: 1 }}>{x}</T><T w="b" s={14} c={th.sub}>{x === 'Everything' ? INTERVIEW.length : INTERVIEW.filter(z => z.t === x).length} questions</T><Icon n="next" s={18} c={th.faint} /></Row></Card>)}</Page>;
  if (!q) { return <Page title="Interview room" onBack={() => nav.goBack()} foot={<Btn label="Another round" onPress={() => setT('')} />}><Confetti /><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}><Mascot mood="excited" size={150} /><T w="h" s={26} a="center">{good} of {qs.length} nailed!</T><T w="b" s={16} c={th.sub} a="center">{good === qs.length ? 'When can you start?' : 'Read the ones you missed once more tomorrow.'}</T><Tag s="+20 XP" c={th.goldInk} bg={th.goldSoft} icon="bolt" /></View></Page>; }
  return <Page title={`Question ${i + 1} of ${qs.length}`} onBack={() => setT('')} foot={show ? <Row g={10}><Btn testID="iv-no" label="Not yet" color={th.orange} style={{ flex: 1 }} onPress={() => { setShow(false); setI(i + 1); }} /><Btn testID="iv-yes" label="Nailed it" style={{ flex: 1 }} sound="correct2" onPress={() => { setGood(good + 1); setShow(false); setI(i + 1); }} /></Row> : <Btn testID="iv-show" label="Show a strong answer" onPress={() => setShow(true)} />}><Tag s={q.t} c={th.violetInk} bg={th.violetSoft} /><Card><Rich s={q.q} size={20} /></Card>{show && <Card style={{ gap: 8, backgroundColor: th.primarySoft, borderColor: th.primary }}><T w="h" s={16} c={th.primaryInk}>A strong answer</T><Rich s={q.a} size={16} /></Card>}</Page>;
}
