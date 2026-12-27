import React, { useEffect, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, TextInput, View, useWindowDimensions } from 'react-native';
import { CONCEPTS, LESSONS, WORLDS } from '../content';
import { sfx } from '../audio';
import { useStore } from '../store';
import { bringBack, readCopy } from '../store/backup';
import { pick } from '../studio/share';
import { F, useTheme } from '../theme';
import { Icon, IconName } from '../ui/Icon';
import { Mascot, Mood } from '../ui/Mascot';
import { Bar, Btn, Bubble, Confetti, IconBtn, ND, Page, Row, T, Tile } from '../ui/kit';
import { Rich } from '../ui/Rich';

const WHY: [string, IconName, string][] = [['Get a job in AI', 'case', 'Love it. We’ll build a portfolio and practise interviews too.'], ['Build cool things', 'rocket', 'Yes! You’ll make real models, not just read about them.'], ['Understand the hype', 'eye', 'Smart. You’ll see exactly what’s under the hood.'], ['Ace my studies', 'book', 'Perfect. I’ll make sure it sticks until exam day and beyond.'], ['Just for fun', 'gift', 'Best reason there is!']];
const FROM: [string, IconName, string, string | null][] = [['I know nothing at all', 'flag', 'My favourite kind of student. We start from absolute zero!', null], ['I know school maths', 'sigma', 'Nice head start! You can jump over anything you already know from the map.', null], ['I can code a bit', 'code', 'Handy! Take a jump test on the map whenever a world feels easy.', null], ['I’ve tried ML before', 'neuron', 'Welcome back! Use the map’s jump tests to skip ahead, and let flashbacks find the gaps.', null]];
const GOAL: [number, string, string, IconName][] = [[15, 'Chill', '1 lesson a day', 'moon'], [30, 'Steady', '2 lessons a day', 'flame'], [60, 'Keen', '3–4 lessons a day', 'bolt'], [100, 'Hero', '6 lessons a day', 'rocket']];

function Forget({ w }: { w: number }) {
  // Two bars per week: with and without flashbacks.
  const th = useTheme(), a = [100, 58, 36, 25, 20], b = [100, 92, 95, 97, 98];
  return <View style={{ gap: 9, width: w }}><Row g={8} style={{ alignItems: 'flex-end', height: 120, justifyContent: 'space-between' }}>{a.map((v, i) => <View key={i} style={{ flex: 1, gap: 4, alignItems: 'center' }}><Row g={4} style={{ alignItems: 'flex-end', height: 96 }}><View style={{ width: 17, height: v * .92, borderRadius: 7, backgroundColor: th.lineDeep }} /><View style={{ width: 17, height: b[i] * .92, borderRadius: 7, backgroundColor: th.primary }} /></Row><T w="b" s={12.5} c={th.sub}>{['Today', 'Day 2', 'Week 1', 'Week 2', 'Month 1'][i]}</T></View>)}</Row><Row g={16} style={{ justifyContent: 'center' }}><Row g={6}><View style={{ width: 13, height: 13, borderRadius: 5, backgroundColor: th.lineDeep }} /><T w="x" s={13.5}>Just reading</T></Row><Row g={6}><View style={{ width: 13, height: 13, borderRadius: 5, backgroundColor: th.primary }} /><T w="x" s={13.5}>With flashbacks</T></Row></Row></View>;
}
export function Onboarding({ onDone }: { onDone: () => void }) {
  const th = useTheme(), s = useStore(), [i, setI] = useState(0), [why, setWhy] = useState(-1), [from, setFrom] = useState(-1), [goal, setGoal] = useState(30), [name, setName] = useState(''), fade = useRef(new Animated.Value(1)).current;
  const go = (n: number) => { sfx(n > i ? 'whoosh' : 'tap'); setI(n); };
  useEffect(() => { fade.setValue(0); Animated.timing(fade, { toValue: 1, duration: 280, useNativeDriver: ND }).start(); }, [i]);
  const [note, setNote] = useState(''), back = async () => { const f = await pick(12e6); if (!f) return; const c = 'why' in f ? null : readCopy(f.text); if (!c) { setNote('why' in f ? f.why : 'That file is not a Computey copy.'); return; } await bringBack(c); sfx('levelup'); };
  const end = () => { s.set({ onboarded: true, name: name.trim(), why: why >= 0 ? WHY[why][0] : '', goal }); s.tick(); sfx('unlock'); onDone(); };
  const small = useWindowDimensions().height < 640;
  const steps: { say: string; mood: Mood; ok: boolean; cta: string; body?: React.ReactNode; big?: boolean }[] = [
    { big: true, mood: 'happy', say: '', ok: true, cta: 'Let’s go!', body: <View style={{ gap: 10, alignItems: 'center' }}><T w="h" s={40} c={th.primary} a="center">Computey</T><T w="h" s={21} a="center">Learn machine learning from absolute zero. 1% at a time.</T><T w="b" s={16} c={th.sub} a="center">{WORLDS.length} worlds · {LESSONS.length} tiny lessons · {CONCEPTS.length} big ideas</T><Btn testID="ob-back" ghost label="I have a saved copy" color={th.sub} onPress={() => void back()} />{!!note && <T w="b" s={14.5} c={th.sub} a="center">{note}</T>}</View> },
    { mood: 'excited', say: 'Hi! I’m **Axi**. I’m an axolotl: I can grow new brain cells. Want to grow some too? What’s your name?', ok: true, cta: name.trim() ? `I’m ${name.trim()}!` : 'Stay mysterious', body: <TextInput testID="name" accessibilityLabel="Your name" value={name} onChangeText={t => setName(t.slice(0, 18))} placeholder="Your name" placeholderTextColor={th.faint} returnKeyType="done" onSubmitEditing={() => go(2)} style={{ height: 60, borderRadius: 18, borderWidth: 2, borderColor: th.line, backgroundColor: th.soft, paddingHorizontal: 18, fontFamily: F.h, fontSize: 22, color: th.ink, ...({ outlineStyle: 'none' } as any) }} /> },
    { mood: why >= 0 ? 'love' : 'think', say: why >= 0 ? WHY[why][2] : `${name.trim() ? `Great to meet you, **${name.trim()}**! ` : ''}Why do you want to learn machine learning?`, ok: why >= 0, cta: 'Continue', body: <Pick rows={WHY.map(w => [w[0], w[1]])} v={why} on={setWhy} /> },
    { mood: from >= 0 ? 'cool' : 'think', say: from >= 0 ? FROM[from][2] : 'Where are you starting from? Every answer is a good answer.', ok: from >= 0, cta: 'Continue', body: <Pick rows={FROM.map(w => [w[0], w[1]])} v={from} on={setFrom} /> },
    { mood: 'star', say: 'Small and daily beats big and rare. How much feels **easy**?', ok: true, cta: 'That’s my goal', body: <View style={{ gap: 10 }}>{GOAL.map(([g, n, t], k) => <Tile key={g} label={n} testID={'goal-' + g} tone={goal === g ? 'on' : 'idle'} onPress={() => { sfx('select'); setGoal(g); }}><Row g={12}><View style={{ flex: 1 }}><T w="h" s={18}>{n}</T><T w="b" s={14} c={th.sub}>{t}</T></View><T w="h" s={16} c={goal === g ? th.blueInk : th.sub}>{g} XP</T></Row></Tile>)}</View> },
    { mood: 'cool', say: 'My secret weapon: **flashbacks**. Just before you’d forget something, I ask you about it again.', ok: true, cta: 'I’m ready', body: <View style={{ alignItems: 'center', gap: 16, paddingTop: 6 }}><Forget w={300} /><T w="b" s={15.5} c={th.sub} a="center">You’ll never have to remember to revise. That’s my job.</T></View> },
    { big: true, mood: 'love', say: '', ok: true, cta: 'Start lesson 1', body: <View style={{ gap: 12, alignItems: 'center' }}><T w="h" s={29} a="center">{name.trim() ? `${name.trim()}, y` : 'Y'}ou’re about to get 1% better.</T><T w="b" s={17} c={th.sub} a="center">It takes two minutes. No maths, no code, no pressure.</T><Row g={8}><Icon n="gem" s={24} c={th.blue} /><T w="h" s={16} c={th.blueInk}>60 gems to welcome you</T></Row></View> },
  ];
  const x = steps[i];
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: th.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Page scroll foot={<Btn testID="ob-next" label={x.cta} disabled={!x.ok} sound={null} onPress={() => (i === steps.length - 1 ? end() : go(i + 1))} />}>
        {i > 0 && <Row g={10}><IconBtn n="back" label="Back" onPress={() => go(i - 1)} /><Bar v={i / (steps.length - 1)} style={{ flex: 1 }} h={16} /></Row>}
        <Animated.View style={{ flexGrow: 1, gap: 18, opacity: fade, transform: [{ translateX: fade.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }], justifyContent: x.big ? 'center' : undefined }}>
          {x.big ? <View style={{ alignItems: 'center', gap: 22 }}><Mascot mood={x.mood} size={small ? 140 : 210} jump={i} /></View> : <Row g={12} style={{ alignItems: 'flex-end' }}><Mascot mood={x.mood} size={108} jump={i * 10 + why + from} /><Bubble style={{ flex: 1, marginBottom: 16 }}><Rich s={x.say} size={17} /></Bubble></Row>}
          {x.body}
        </Animated.View>
      </Page>
      {i === steps.length - 1 && <Confetti n={44} />}
    </KeyboardAvoidingView>
  );
}
function Pick({ rows, v, on }: { rows: [string, IconName][]; v: number; on: (i: number) => void }) {
  const th = useTheme();
  return <View style={{ gap: 10 }}>{rows.map(([t, n], i) => <Tile key={t} label={t} testID={'pick-' + i} tone={v === i ? 'on' : 'idle'} onPress={() => { sfx('select'); on(i); }}><Row g={13}><Icon n={n} s={27} c={v === i ? th.blue : th.sub} c2={th.card} /><T w="x" s={17} style={{ flex: 1 }}>{t}</T></Row></Tile>)}</View>;
}
