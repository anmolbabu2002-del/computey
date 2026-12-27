import { bossKey } from '../engine/session';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CONCEPT, LESSON_BY_ID, UNITS, worldOf } from '../content';
import { STICKER } from '../content/stickers';
import { Sticker } from '../ui/Sticker';
import type { World } from '../content/dsl';
import { ACHIEVEMENTS, QUEST_ICON, QUEST_TEXT } from '../engine/rewards';
import { cheer } from '../engine/cheers';
import { dayKey, addDays } from '../engine/util';
import { sfx } from '../audio';
import { Reward, SessionKind, useStore } from '../store';
import { shade, useTheme } from '../theme';
import { Icon } from '../ui/Icon';
import { Boss, Mascot } from '../ui/Mascot';
import { Btn, Confetti, CountUp, MAXW, ND, Pop, Row, T } from '../ui/kit';
import { useNav } from '../nav';

type P = { kind: SessionKind; id: string; reward: Reward; passed: boolean; seconds: number; best: number; color: string; boss?: World; right: number; missed: (string | undefined)[]; fresh?: boolean };
/** The celebration: a short run of cards, one per thing worth cheering about. */
export function Results(p: P) {
  const th = useTheme(), ins = useSafeAreaInsets(), nav = useNav(), { reward: r } = p, [i, setI] = useState(0);
  const cards = useMemo(() => { const c: string[] = p.fresh && p.passed ? ['sticker', 'main'] : ['main']; if (p.passed) { if (r.streakUp) c.push('streak'); if (r.level) c.push('level'); if (r.quests.length || r.badges.length) c.push('loot'); } return c; }, []);
  const k = cards[i];
  useEffect(() => { if (k === 'sticker') setTimeout(() => sfx('unlock'), 520); if (k === 'streak') sfx('streak'); if (k === 'level') sfx('levelup'); if (k === 'loot') sfx('chest'); }, [k]);
  const again = !p.passed;
  return (
    <View style={{ flex: 1, backgroundColor: th.bg, paddingTop: ins.top }}>
      {p.passed && <Confetti k={i + 1} n={k === 'main' ? 60 : 40} />}
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}><View key={k} style={{ flexGrow: 1, width: '100%', maxWidth: MAXW, alignSelf: 'center', padding: 22, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        {k === 'sticker' && <NewSticker id={p.id} color={p.color} />}
        {k === 'main' && <Main {...p} />}
        {k === 'streak' && <Streak n={r.streak} />}
        {k === 'level' && <><Pop><View style={{ width: 172, height: 172, alignItems: 'center', justifyContent: 'center' }}><Svg width={172} height={172} viewBox="0 0 172 172" style={{ position: 'absolute' }}><Path d="M86 4l20 20 28-6 6 28 26 14-12 26 12 26-26 14-6 28-28-6-20 20-20-20-28 6-6-28-26-14 12-26L6 60l26-14 6-28 28 6z" fill={th.gold} /><Circle cx="86" cy="86" r="52" fill={shade('#FFC21A', -.16)} /></Svg><T w="h" s={60} c="#fff">{r.level}</T></View></Pop><Pop d={200} from="up"><T w="h" s={32} a="center">Level up!</T></Pop><Pop d={320} from="up"><T w="b" s={18} c={th.sub} a="center">You are now a</T><T w="h" s={25} c={th.goldInk} a="center">{r.title}</T></Pop></>}
        {k === 'loot' && <><Pop><Icon n="chestOpen" s={120} c={th.orange} /></Pop><T w="h" s={28} a="center">Look what you earned!</T><View style={{ alignSelf: 'stretch', gap: 10 }}>{r.badges.map((b, j) => { const a = ACHIEVEMENTS.find(x => x.id === b.id)!; return <Pop key={b.id} d={150 + j * 120} from="up"><Row g={13} style={{ borderRadius: 18, borderWidth: 2, borderColor: th.line, padding: 13 }}><View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: a.color, alignItems: 'center', justifyContent: 'center' }}><Icon n={a.icon} s={30} c="#fff" c2={a.color} /></View><View style={{ flex: 1 }}><T w="h" s={18}>{a.name}</T><T w="b" s={14.5} c={th.sub}>{a.text(a.steps[b.tier - 1])}</T></View><Row g={3}><Icon n="gem" s={18} c={th.blue} /><T w="h" s={16} c={th.blueInk}>10</T></Row></Row></Pop>; })}{r.quests.map((q, j) => <Pop key={q.k} d={250 + (r.badges.length + j) * 120} from="up"><Row g={13} style={{ borderRadius: 18, borderWidth: 2, borderColor: th.line, padding: 13 }}><View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: th.goldSoft, alignItems: 'center', justifyContent: 'center' }}><Icon n={QUEST_ICON[q.k]} s={28} c={th.gold} c2={th.goldSoft} /></View><View style={{ flex: 1 }}><T w="h" s={17}>Quest done!</T><T w="b" s={14.5} c={th.sub}>{QUEST_TEXT[q.k](q.goal)}. Collect your gems in Quests.</T></View><Icon n="check" s={24} c={th.primary} /></Row></Pop>)}</View></>}
      </View></ScrollView>
      <View style={{ width: '100%', maxWidth: MAXW, alignSelf: 'center', padding: 16, paddingBottom: Math.max(16, ins.bottom + 8), gap: 9 }}>
        {again && i === cards.length - 1 && <Btn testID="retry" label="Try again" icon="refresh" color={th.orange} onPress={() => nav.replace('Player', { kind: p.kind, id: p.id })} />}
        <Btn testID="go" ghost={again} label={again ? 'Back to the path' : i < cards.length - 1 ? 'Continue' : 'Done'} color={again ? undefined : th.primary} onPress={() => (i < cards.length - 1 ? setI(i + 1) : nav.goBack())} />
      </View>
    </View>
  );
}
/** The sticker lands with a thump, then you see how full the world's page is. */
function NewSticker({ id, color }: { id: string; color: string }) {
  const th = useTheme(), a = useRef(new Animated.Value(0)).current, done = useStore(s => s.done), l = LESSON_BY_ID[id], ls = worldOf(l.world).units.flatMap(u => u.lessons), n = ls.filter(x => done[x.id]).length;
  useEffect(() => { Animated.sequence([Animated.delay(220), Animated.timing(a, { toValue: 1, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: ND }), Animated.spring(a, { toValue: 2, friction: 3.5, tension: 120, useNativeDriver: ND })]).start(); }, []);
  return <><Pop from="down"><T w="h" s={30} a="center" c={color}>New sticker!</T></Pop><View style={{ width: 250, height: 250, borderRadius: 40, backgroundColor: th.soft, borderWidth: 4, borderStyle: 'dashed', borderColor: th.line, alignItems: 'center', justifyContent: 'center' }}><Animated.View style={{ opacity: a.interpolate({ inputRange: [0, .2, 2], outputRange: [0, 1, 1] }), transform: [{ scale: a.interpolate({ inputRange: [0, 1, 2], outputRange: [2.6, .86, 1] }) }, { rotate: a.interpolate({ inputRange: [0, 1, 2], outputRange: ['-40deg', '0deg', '-7deg'] }) }] }}><Sticker id={id} size={176} tilt={0} /></Animated.View></View><Pop d={760} from="up"><T w="h" s={25} a="center">{STICKER[id][1]}</T><T w="b" s={16} c={th.sub} a="center">{n} of {ls.length} in {worldOf(l.world).name}</T></Pop></>;
}
function Main({ kind, reward: r, passed, seconds, best, color, boss, id, right, missed }: P) {
  const th = useTheme(), lessons = useStore(s => s.stats.lessons), title = useMemo(() => (!passed ? cheer('fail') : kind === 'boss' ? cheer('boss') : kind === 'exam' ? 'WORLD CONQUERED!' : kind === 'sprint' ? `${right} right in 60 seconds!` : r.perfect ? cheer('perfect') : kind === 'lesson' ? cheer('done') : cheer('review')), []);
  const l = LESSON_BY_ID[id], weak = Array.from(new Set(missed.filter(Boolean) as string[])).slice(0, 3).map(c => CONCEPT[c]?.term).filter(Boolean), time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return <>
    {boss ? <Row g={2} style={{ alignItems: 'flex-end' }}><Mascot mood={passed ? 'star' : 'sad'} size={126} jump={1} /><Boss seed={boss.seed + (UNITS.find(u => bossKey(u) === id)?.idx ?? 7)} color={boss.color} size={128} down={passed} /></Row> : kind === 'lesson' && passed ? <Pop><Sticker id={id} size={118} tilt={-6} /></Pop> : <Mascot mood={!passed ? 'sad' : r.perfect ? 'star' : 'excited'} size={150} jump={1} />}
    <Pop d={120} from="up"><T w="h" s={27} a="center" c={passed ? color : th.badInk}>{title}</T></Pop>
    {kind === 'lesson' && l && passed && <Pop d={220} from="up"><View style={{ borderRadius: 16, backgroundColor: th.goldSoft, paddingHorizontal: 16, paddingVertical: 10 }}><T w="x" s={15.5} a="center" c={th.goldInk}>{l.goal}</T></View></Pop>}
    <Row g={10} style={{ alignSelf: 'stretch' }}>{([['XP earned', <CountUp key="x" to={r.xp} prefix="+" s={25} c={th.goldInk} tick d={400} />, th.gold, 'bolt'], ['Accuracy', <CountUp key="a" to={Math.round(r.acc * 100)} suffix="%" s={25} c={th.primaryInk} d={600} />, th.primary, 'target'], [kind === 'sprint' ? 'Best combo' : 'Time', <T key="t" w="h" s={25} c={th.blueInk}>{kind === 'sprint' ? best : time}</T>, th.blue, kind === 'sprint' ? 'flame' : 'clock']] as const).map(([lab, v, c, ic], i) => <Pop key={lab} d={300 + i * 130} style={{ flex: 1 }}><View style={{ borderRadius: 18, backgroundColor: c, padding: 3 }}><T w="x" s={12.5} c="#fff" a="center" style={{ paddingVertical: 4 }}>{lab}</T><View style={{ borderRadius: 15, backgroundColor: th.card, height: 62, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 5 }}><Icon n={ic} s={19} c={c} c2={th.card} />{v}</View></View></Pop>)}</Row>
    <Pop d={720} from="up" style={{ alignSelf: 'stretch' }}><View style={{ borderRadius: 18, borderWidth: 2, borderColor: th.line, padding: 14, gap: 7 }}>{r.parts.map(([s, n]) => <Row key={s} style={{ justifyContent: 'space-between' }}><T w="b" s={15} c={th.sub}>{s}</T><T w="h" s={15}>+{n}</T></Row>)}{r.gems > 0 && <Row style={{ justifyContent: 'space-between' }}><T w="b" s={15} c={th.sub}>Gems</T><Row g={4}><Icon n="gem" s={17} c={th.blue} /><T w="h" s={15} c={th.blueInk}>+{r.gems}</T></Row></Row>}{r.stronger > 0 && <Row style={{ justifyContent: 'space-between' }}><T w="b" s={15} c={th.sub}>Memories made stronger</T><Row g={4}><Icon n="brain" s={17} c={th.violet} /><T w="h" s={15} c={th.violetInk}>{r.stronger}</T></Row></Row>}</View></Pop>
    {weak.length > 0 && <T w="b" s={14.5} c={th.sub} a="center">I’ll bring these back soon: {weak.join(', ')}</T>}
    {kind === 'lesson' && passed && <T w="b" s={15} c={th.sub} a="center">You’re now {Math.pow(1.01, lessons).toFixed(2)}× the you who started.</T>}
    {r.goalHit && <Pop d={900}><Row g={8} style={{ backgroundColor: th.primarySoft, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9 }}><Icon n="target" s={21} c={th.primary} c2={th.primarySoft} /><T w="h" s={16} c={th.primaryInk}>Daily goal reached!</T></Row></Pop>}
  </>;
}
function Streak({ n }: { n: number }) {
  const th = useTheme(), days = useStore(s => s.xpDays), frozen = useStore(s => s.frozen), today = dayKey(), wd = (new Date().getDay() + 6) % 7;
  return <><Pop><View style={{ alignItems: 'center' }}><Icon n="flame" s={156} c={th.orange} /></View></Pop><CountUp to={n} s={84} c={th.orange} ms={600} /><T w="h" s={25} c={th.orange} style={{ marginTop: -16 }}>day streak!</T>
    <Row g={7} style={{ alignSelf: 'stretch', borderRadius: 20, borderWidth: 2, borderColor: th.line, padding: 14, justifyContent: 'space-between' }}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => { const k = addDays(today, i - wd), on = !!days[k], fz = frozen.includes(k); return <View key={i} style={{ alignItems: 'center', gap: 6, flex: 1 }}><T w="x" s={14} c={i === wd ? th.orangeInk : th.sub}>{d}</T><View style={{ width: 34, height: 34, borderRadius: 34, backgroundColor: on ? th.orange : fz ? th.blueSoft : th.soft, alignItems: 'center', justifyContent: 'center' }}>{on ? <Icon n="check" s={20} c="#fff" /> : fz ? <Icon n="snow" s={18} c={th.blue} /> : null}</View></View>; })}</Row>
    <T w="b" s={17} c={th.sub} a="center">{n === 1 ? 'Every legend starts with day one. See you tomorrow!' : n < 7 ? 'You keep showing up. That’s the superpower.' : n < 30 ? 'A full habit! Your future self is cheering.' : 'Unstoppable. Truly.'}</T></>;
}
