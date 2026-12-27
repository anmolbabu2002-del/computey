import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, BackHandler, Pressable, ScrollView, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CONCEPT, LESSON_BY_ID, UNITS, worldOf } from '../content';
import { Item, bossKey, buildBoss, buildConcept, buildExam, buildJump, buildLesson, buildMistakes, buildQuiz, buildReview, buildSprint, flashbacks, topicOf } from '../engine/session';
import { afterMiss, costsHeart } from '../engine/help';
import { rngOf } from '../engine/util';
import { cheer, comboCheer } from '../engine/cheers';
import { buzz, sfx, sfxCorrect } from '../audio';
import { Answer, MAX_HEARTS, Reward, SessionKind, useStore } from '../store';
import { useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Boss, Mascot } from '../ui/Mascot';
import { Bar, Btn, Confetti, IconBtn, MAXW, ND, Pop, Row, Sheet, T } from '../ui/kit';
import { Rich } from '../ui/Rich';
import { Guard } from '../ui/Guard';
import { Exercise, Report } from '../exercises';
import { GOALS } from '../labs';
import { PLAY } from '../play';
import { ACT } from '../play/code';
import { useKeyboard } from '../editor/Editor';
import { Host } from '../play/host';
import { useNav } from '../nav';
import { Results } from './Results';

const SPRINT_S = 60;
export const PASS: Partial<Record<SessionKind, number>> = { boss: .75, exam: .8, jump: .8 };

export function Player() {
  const { params } = useRoute() as any as { params: { kind: SessionKind; id: string } }, nav = useNav(), th = useTheme(), ins = useSafeAreaInsets();
  const { kind, id } = params, lesson = kind === 'lesson' ? LESSON_BY_ID[id] : undefined;
  const unit = kind === 'boss' || kind === 'jump' ? UNITS.find(u => bossKey(u) === id) : undefined;
  const world = worldOf(lesson?.world ?? unit?.world ?? (kind === 'exam' ? id : kind === 'concept' ? CONCEPT[id]?.world : useStore.getState().world));
  const color = kind === 'review' || kind === 'quiz' || kind === 'mistakes' ? th.violet : world.color;
  // hand-made lessons play their own game first, then a few old ideas come back
  const game = kind === 'lesson' ? PLAY[id] : undefined, make = kind === 'lesson' && !game ? ACT[id] : undefined, made = useRef(false); // lessons without a game end with the real tool
  const first = useMemo<Item[]>(() => {
    const s = useStore.getState();
    if (game) return flashbacks(lesson!, s, Date.now(), rngOf(Date.now()), 3);
    switch (kind) {
      case 'lesson': return buildLesson(lesson!, s);
      case 'review': return buildReview(s);
      case 'quiz': return buildQuiz(s);
      case 'boss': return buildBoss(unit!, s);
      case 'exam': return buildExam(id, s);
      case 'jump': return unit ? buildJump(unit, s) : [];
      case 'mistakes': return buildMistakes(s);
      case 'sprint': return buildSprint(s);
      case 'concept': return buildConcept(id, s);
      default: return [];
    }
  }, []);
  const total = first.length, need = PASS[kind], allowed = need ? Math.floor(total * (1 - need)) : Infinity;
  const [queue, setQueue] = useState(first), [at, setAt] = useState(0), [rep, setRep] = useState<Report>({ ready: false, ok: false }), [phase, setPhase] = useState<'play' | 'intro' | 'ask' | 'told' | 'make' | 'end'>(game ? 'play' : kind === 'boss' || kind === 'exam' || kind === 'quiz' || kind === 'sprint' || kind === 'jump' ? 'intro' : 'ask');
  const [combo, setCombo] = useState(0), [best, setBest] = useState(0), [line, setLine] = useState(''), [flash, setFlash] = useState<{ s: string; k: number } | null>(null), [quit, setQuit] = useState(false), [broke, setBroke] = useState(false), [hit, setHit] = useState(0), [left, setLeft] = useState(SPRINT_S), [reward, setReward] = useState<Reward | null>(null), [passed, setPassed] = useState(true);
  const answers = useRef<Answer[]>([]), t0 = useRef(Date.now()), start = useRef(Date.now()), solved = useRef(0), scroll = useRef<React.ComponentRef<typeof ScrollView>>(null), ended = useRef(false), aided = useRef(false), fresh = useRef(kind === 'lesson' && !useStore.getState().done[id]), peak = useRef(0), tall = useRef(0), root = useRef<React.ComponentRef<typeof View>>(null), kb = useKeyboard(root);
  const hearts = useStore(s => s.hearts), heartsOn = useStore(s => s.settings.hearts), usesHearts = heartsOn && kind === 'lesson';
  const it = queue[at], isLearn = it?.step.k === 'learn', wrong = answers.current.filter(a => !a.ok && !a.retry).length, right = answers.current.filter(a => a.ok).length;

  const end = useCallback((ok: boolean) => {
    if (ended.current) return; ended.current = true;
    const learned = lesson && ok ? lesson.concepts : [];
    let unlocks: string[] | undefined;
    if (kind === 'jump' && ok && unit) { const i = UNITS.indexOf(unit); unlocks = [bossKey(unit), ...UNITS.slice(0, i).map(u => 'done:' + bossKey(u))]; }
    const r = useStore.getState().finish({ kind, key: id, answers: answers.current, learned, best: Math.max(peak.current, best, combo), passed: ok, score: right, unlocks });
    if (kind === 'jump' && ok) useStore.getState().set({ world: unit!.world });
    setPassed(ok); setReward(r); setPhase('end');
    sfx(!ok ? 'wrong' : kind === 'boss' || kind === 'exam' ? 'win' : r.perfect ? 'perfect' : 'complete'); buzz(ok ? 'ok' : 'bad');
  }, [best, combo, right]);

  useEffect(() => { const h = BackHandler.addEventListener('hardwareBackPress', () => { if (phase === 'end') return true; if (phase === 'intro') { nav.goBack(); return true; } setQuit(true); return true; }); return () => h.remove(); }, [phase]);
  useEffect(() => { if (phase === 'intro' && (kind === 'boss' || kind === 'exam')) sfx('boss'); if (!total && !game) nav.goBack(); }, []);
  useEffect(() => { if (kind !== 'sprint' || phase === 'intro' || phase === 'end') return; const i = setInterval(() => setLeft(x => { if (x === 6 || x === 4 || x === 3 || x === 2) sfx('tick'); return x - 1; }), 1000); return () => clearInterval(i); }, [phase === 'intro' || phase === 'end']);
  useEffect(() => { if (!kb || phase !== 'ask' || it?.step.k !== 'code') return; const t = setTimeout(() => scroll.current?.scrollToEnd({ animated: false }), 60); return () => clearTimeout(t); }, [kb > 0, at]);
  useEffect(() => { if (kind === 'sprint' && left <= 0) end(true); }, [left]);

  // a card that fails to draw is swapped for a friendly note and never counts against the learner
  const skipBroken = () => setQueue(q => q.map((x, i) => (i === at ? { ...x, step: { k: 'learn', title: 'Loose cable!', body: 'This card fell off my desk while I was drawing it. **Not your fault**, and it costs you nothing. On we go!' } } : x)));

  const skipLab = () => { if (it?.step.c) answers.current.push({ c: it.step.c, ok: false, id: '~skip', retry: true, ms: 0 }); nextRef.current(); };
  const check = (r: Report = rep) => {
    if (phase !== 'ask' || !it) return;
    const tries = it.tries ?? 0, a: Answer = { c: it.step.c, ok: r.ok && !aided.current, id: it.step.id ?? '~', flash: it.flash, retry: it.retry, lab: it.step.k === 'lab', ms: Date.now() - t0.current };
    answers.current.push(a);
    if (r.ok) {
      const n = combo + 1; setCombo(n); setBest(b => Math.max(b, n)); solved.current++;
      const c = comboCheer(n); setLine(aided.current ? 'Now you’ve seen how. That counts!' : it.retry ? cheer('retry') : it.flash && Math.random() < .5 ? cheer('flash') : a.lab && Math.random() < .5 ? cheer('lab') : cheer('right'));
      if (kind === 'boss' || kind === 'exam') { sfx('hit'); setHit(h => h + 1); } sfxCorrect(n); buzz('ok');
      if (c) { setTimeout(() => sfx('combo'), 260); setFlash({ s: c, k: Date.now() }); }
    } else {
      setCombo(0); setLine(tries >= 2 ? 'This one’s tough! We’ll meet it again another day.' : tries === 1 ? 'Tricky one! Let’s look at it together.' : cheer('wrong')); sfx('wrong'); buzz('bad');
      if (usesHearts && costsHeart(it)) { useStore.getState().loseHeart(); setTimeout(() => sfx('heart'), 330); }
      if (!need && kind !== 'sprint') setQueue(q => [...q, ...afterMiss(it)]); // comes back later, easier each time, never more than three times
    }
    setPhase('told');
    if (kind === 'sprint') setTimeout(() => next(), r.ok ? 380 : 900);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
  };
  const next = () => {
    if (ended.current) return;
    if (need && wrong > allowed) return end(false);
    if (usesHearts && useStore.getState().hearts <= 0 && phase === 'told' && !rep.ok && costsHeart(it)) { setBroke(true); return; }
    if (at + 1 >= queue.length) { if (!make || made.current) return end(true); made.current = true; sfx('whoosh'); setPhase('make'); return; }
    aided.current = false; setAt(at + 1); setRep({ ready: false, ok: false }); setPhase('ask'); t0.current = Date.now(); scroll.current?.scrollTo({ y: 0, animated: false });
  };
  // activities with a live goal can't be failed: you play until it works, and it moves on by itself
  const mustReach = it?.step.k === 'lab' && GOALS.has(it.step.id2);
  const nextRef = useRef(next); nextRef.current = next;
  const onReport = useCallback((r: Report) => { setRep(r); }, []);
  useEffect(() => { if (phase !== 'ask' || !rep.ready) return; if (rep.auto) { const i = setTimeout(() => check(rep), 260); return () => clearTimeout(i); } if (kind === 'sprint') { check(rep); return; } if (mustReach && rep.ok) { sfx('unlock'); const i = setTimeout(() => check(rep), 1100); return () => clearTimeout(i); } }, [rep]);

  const leave = <Sheet open={quit} onClose={() => setQuit(false)}><View style={{ alignItems: 'center', gap: 12 }}><Mascot mood="sad" size={110} /><T w="h" s={23} a="center">Wait, don’t go!</T><T w="b" s={16} c={th.sub} a="center">You’ll lose the progress of this session. You’re doing great, I promise.</T><Btn label="Keep learning" onPress={() => setQuit(false)} style={{ alignSelf: 'stretch', marginTop: 6 }} /><Pressable testID="quit" accessibilityRole="button" onPress={() => { setQuit(false); nav.goBack(); }} style={{ minHeight: 44, justifyContent: 'center' }}><T w="h" s={16} c={th.bad}>End session</T></Pressable></View></Sheet>;
  if (phase === 'play' && game) return <><Host def={game} code={ACT[id]} lesson={id} onQuit={() => setQuit(true)} onEnd={(a, b) => { answers.current.push(...a); peak.current = b; t0.current = Date.now(); if (total) { sfx('whoosh'); setPhase('ask'); } else end(true); }} />{leave}</>;
  if (phase === 'make' && make) return <><Host def={{ bg: th.bg, dark: th.dark, bar: color, el: () => null }} code={make} solo lesson={id} onQuit={() => setQuit(true)} onEnd={(a, b) => { answers.current.push(...a); peak.current = Math.max(peak.current, b); end(true); }} />{leave}</>;
  if (!total && phase !== 'end') return <View style={{ flex: 1, backgroundColor: th.bg }} />;
  if (phase === 'end' && reward) return <Results kind={kind} id={id} reward={reward} passed={passed} seconds={Math.round((Date.now() - start.current) / 1000)} best={best} color={color} boss={unit ? world : undefined} right={right} missed={answers.current.filter(a => !a.ok).map(a => a.c)} fresh={fresh.current} />;
  if (phase === 'intro') return <Intro kind={kind} world={world} unitName={unit?.name} total={total} allowed={allowed} color={color} go={() => { sfx('whoosh'); setPhase('ask'); t0.current = start.current = Date.now(); }} back={() => nav.goBack()} />;

  if (__DEV__) (globalThis as any).__now = { it, rep, phase, at, skip: skipBroken, to: setPhase };
  const prog = kind === 'sprint' ? left / SPRINT_S : (at +(phase === 'told' ? 1 : 0)) / queue.length, told = phase === 'told', ok = rep.ok, fight = kind === 'boss' || kind === 'exam';
  return (
    <View ref={root} collapsable={false} style={{ flex: 1, backgroundColor: th.bg, paddingTop: ins.top, paddingBottom: kb }}>
      <Row style={{ height: 54, paddingHorizontal: 8, paddingRight: 16, width: '100%', maxWidth: MAXW, alignSelf: 'center' }} g={8}>
        <IconBtn n="cross" s={22} label="Leave session" onPress={() => setQuit(true)} />
        <Bar v={prog} color={kind === 'sprint' ? (left < 11 ? th.bad : th.orange) : combo >= 5 ? th.orange : color} h={16} style={{ flex: 1 }} />
        {kind === 'sprint' ? <Row g={4}><Icon n="clock" s={22} c={left < 11 ? th.bad : th.orange} c2={th.bg} /><T w="h" s={19} c={left < 11 ? th.bad : th.orangeInk}>{Math.max(0, left)}</T></Row>
          : usesHearts ? <Row g={4}><Icon n="heart" s={25} c={th.bad} /><T w="h" s={18} c={th.bad}>{hearts}</T></Row> : need ? <Row g={4}><Icon n="shield" s={22} c={th.blue} /><T w="h" s={18} c={th.blueInk}>{Math.max(0, allowed - wrong)}</T></Row> : null}
      </Row>
      {fight && <Row g={12} style={{ width: '100%', maxWidth: MAXW, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 6 }}><Boss seed={world.seed + (unit?.idx ?? 7)} color={world.color} size={66} hurt={hit} /><View style={{ flex: 1, gap: 4 }}><T w="h" s={15}>{world.boss}</T><Bar v={1 - right / (total - allowed)} color={th.bad} h={12} /></View></Row>}
      <ScrollView ref={scroll} onContentSizeChange={(_, h) => { if (it.step.k === 'lab' && phase === 'ask' && Date.now() - t0.current > 1200 && h > tall.current + 20) scroll.current?.scrollToEnd({ animated: true }); tall.current = h; if (kb && it.step.k === 'code' && phase === 'ask') scroll.current?.scrollToEnd({ animated: false }); }} style={{ flex: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ width: '100%', maxWidth: MAXW, alignSelf: 'center', padding: 20, paddingTop: 8, flexGrow: 1 }}>
          <Pop key={it.uid + it.step.k} from="right" style={{ flexGrow: 1 }}><Guard onFail={skipBroken}><Exercise step={it.step} seed={it.seed} locked={told} report={onReport} color={color} flash={it.flash && !fight && kind !== 'sprint' && kind !== 'jump'} retry={it.retry} help={it.tries} onSkip={skipLab} onShown={() => { aided.current = true; }} topic={kind !== 'lesson' || it.flash ? topicOf(it.step) : null} /></Guard></Pop>
        </View>
      </ScrollView>
      {flash && <ComboFlash key={flash.k} s={flash.s} onDone={() => setFlash(null)} />}
      {kind !== 'sprint' && <View style={{ backgroundColor: told && !isLearn ? (ok ? th.primarySoft : th.badSoft) : th.bg, borderTopWidth: told ? 0 : 2, borderColor: th.line }}>
        <View style={{ width: '100%', maxWidth: MAXW, alignSelf: 'center', padding: 16, paddingBottom: kb ? 10 : Math.max(16, ins.bottom + 8), gap: 12 }}>
          {told && !isLearn && <Pop from="up"><Row g={12} style={{ alignItems: 'flex-start' }}><Pop><View style={{ width: 42, height: 42, borderRadius: 42, backgroundColor: ok ? th.primary : th.bad, alignItems: 'center', justifyContent: 'center' }}><Icon n={ok ? 'check' : 'cross'} s={24} c="#fff" /></View></Pop><View style={{ flex: 1, gap: 3 }} accessibilityLiveRegion="polite"><T w="h" s={19.5} c={ok ? th.primaryInk : th.badInk}>{line}</T><ScrollView style={{ maxHeight: 150 }}><Rich s={'why' in it.step ? (it.step as any).why : ok ? 'Every pair is in the right place.' : 'A few mix-ups there. You’ll see this set again soon.'} size={15.5} c={ok ? th.primaryInk : th.badInk} /></ScrollView></View></Row></Pop>}
          {isLearn ? <Btn testID="go" label="Got it!" color={color} onPress={next} sound="select" /> : told ? <Btn testID="go" label="Continue" color={ok ? th.primary : th.bad} onPress={next} /> : <Btn testID="go" label={mustReach && !rep.ok ? 'Reach the goal' : 'Check'} color={th.primary} disabled={!rep.ready || (mustReach && !rep.ok)} sound={null} onPress={() => check()} />}
        </View>
      </View>}
      {leave}
      <Sheet open={broke}><View style={{ alignItems: 'center', gap: 12 }}><Mascot mood="shock" size={110} /><T w="h" s={23} a="center">You’re out of hearts!</T><T w="b" s={16} c={th.sub} a="center">Mistakes are how you learn, so let’s get you going again.</T><Refill onDone={() => { setBroke(false); sfx('heal'); setAt(at + 1); setRep({ ready: false, ok: false }); setPhase('ask'); t0.current = Date.now(); }} onReview={() => { setBroke(false); nav.replace('Player', { kind: 'review', id: 'daily' }); }} onQuit={() => { setBroke(false); nav.goBack(); }} /></View></Sheet>
    </View>
  );
}
function Refill({ onDone, onReview, onQuit }: { onDone: () => void; onReview: () => void; onQuit: () => void }) {
  const th = useTheme(), gems = useStore(s => s.gems), s = useStore.getState(), known = Object.keys(s.mem).length;
  return <View style={{ alignSelf: 'stretch', gap: 9 }}><Btn label={`Refill for 30 gems (you have ${gems})`} icon="gem" color={th.blue} disabled={gems < 30} onPress={() => { if (s.buy(30, () => ({ hearts: MAX_HEARTS }))) onDone(); }} />{known > 2 && <Btn label="Memory workout: +2 hearts" icon="brain" color={th.violet} onPress={onReview} />}<Btn ghost label="Turn off hearts and keep going" onPress={() => { s.setting({ hearts: false }); onDone(); }} /><Pressable accessibilityRole="button" onPress={onQuit} style={{ minHeight: 42, alignItems: 'center', justifyContent: 'center' }}><T w="h" s={15} c={th.sub}>Stop for now</T></Pressable></View>;
}
function ComboFlash({ s, onDone }: { s: string; onDone: () => void }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.sequence([Animated.spring(a, { toValue: 1, friction: 5, tension: 90, useNativeDriver: ND }), Animated.delay(900), Animated.timing(a, { toValue: 2, duration: 260, useNativeDriver: ND })]).start(onDone); }, []);
  return <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: '20%', alignItems: 'center', zIndex: 40 }}><Confetti n={26} top={.05} /><Animated.View style={{ opacity: a.interpolate({ inputRange: [0, .3, 1, 2], outputRange: [0, 1, 1, 0] }), transform: [{ scale: a.interpolate({ inputRange: [0, 1, 2], outputRange: [.3, 1, 1.15] }) }, { rotate: '-3deg' }], alignItems: 'center' }}><View style={{ backgroundColor: '#FF7F1F', borderRadius: 20, paddingHorizontal: 22, paddingVertical: 12, borderBottomWidth: 6, borderColor: '#C4540A' }}><T w="h" s={23} c="#fff" a="center">{s}</T></View></Animated.View></View>;
}
function Intro({ kind, world, unitName, total, allowed, color, go, back }: any) {
  const th = useTheme(), ins = useSafeAreaInsets(), fight = kind === 'boss' || kind === 'exam';
  const [h, b, c] = kind === 'boss' ? [`${world.boss} appears!`, `It guards the end of **${unitName}**. Every right answer lands a hit. You can miss ${allowed} of ${total}.`, 'Fight!'] : kind === 'exam' ? ['World exam', `Everything from **${world.name}**, plus old ideas mixed in. Miss at most ${allowed} of ${total} to win the crown.`, 'I’m ready!']
    : kind === 'quiz' ? ['Surprise! Pop quiz!', 'New ideas and old ones, all mixed up. This is how things move into long-term memory.', 'Bring it on!'] : kind === 'jump' ? ['Jump ahead?', `${total} questions about everything you would skip. Pass, and **${unitName}** opens straight away. Miss at most ${allowed}.`, 'Test me!'] : ['Lightning round', '60 seconds. As many right answers as you can. Go with your gut!', 'Start the clock!'];
  return <View style={{ flex: 1, backgroundColor: fight ? '#14252F' : th.bg, paddingTop: ins.top, paddingBottom: Math.max(16, ins.bottom) }}><View style={{ flex: 1, width: '100%', maxWidth: MAXW, alignSelf: 'center', padding: 20 }}><IconBtn n="cross" label="Go back" onPress={back} c={fight ? '#9CB1BC' : undefined} /><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 }}>{fight ? <Row g={4} style={{ alignItems: 'flex-end' }}><Mascot mood="fierce" size={104} /><Pop d={250}><Boss seed={world.seed + (kind === 'exam' ? 7 : 0)} color={color} size={168} /></Pop></Row> : <Pop><View style={{ width: 150, height: 150, borderRadius: 48, backgroundColor: color, borderBottomWidth: 9, borderColor: 'rgba(0,0,0,.2)', alignItems: 'center', justifyContent: 'center' }}><Icon n={kind === 'sprint' ? 'bolt' : kind === 'quiz' ? 'brain' : 'rocket'} s={92} c="#fff" c2={color} /></View></Pop>}<Pop d={200} from="up"><T w="h" s={30} a="center" c={fight ? '#fff' : th.ink}>{h}</T></Pop><Pop d={320} from="up"><Rich s={b} size={17.5} align="center" c={fight ? '#C9DAE2' : th.sub} bold={fight ? '#fff' : th.ink} /></Pop></View><Btn testID="go" label={c} color={fight ? th.bad : color} onPress={go} /></View></View>;
}
