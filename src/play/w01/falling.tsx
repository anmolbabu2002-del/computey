import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, View } from 'react-native';
import { Circle, Rect } from 'react-native-svg';
import { At, Back, Btn, Burst, Emo, Hand, Move, P, Pop, Say, Shake, T, buzz, sfx, useAfter, useVal } from '../kit';
import { rngOf } from '../../engine/util';

/* Questions rain from space. Steer each into HOW MUCH (a number) or WHICH ONE (a category). Half-way the buckets reveal their real names. */
type Q = { e: string; s: string; num: boolean; why: string };
const QS: Q[] = [
  { e: '🌡️', s: 'How hot will it be tomorrow?', num: true, why: '23.5 degrees: a number.' }, { e: '🐶', s: 'Is it a cat or a dog?', num: false, why: 'One of two groups.' },
  { e: '🏠', s: 'What will this house sell for?', num: true, why: 'A price is a number.' }, { e: '📧', s: 'Is this mail spam?', num: false, why: 'Spam or not: two groups.' },
  { e: '⏱️', s: 'How many minutes until the bus?', num: true, why: 'Minutes are a number.' }, { e: '🎵', s: 'Which genre is this song?', num: false, why: 'Rock, pop, jazz… groups.' },
  { e: '🍕', s: 'How many pizzas will we sell?', num: true, why: 'Counting gives a number.' }, { e: '🏥', s: 'Is the patient ill or healthy?', num: false, why: 'Two groups to choose from.' },
  { e: '⭐', s: 'Which star rating, like 4.3?', num: true, why: '4.3 can be anything between: a number.' }, { e: '✍️', s: 'Which letter did I write?', num: false, why: 'A, B, C… 26 groups.' }];

export function Falling({ g, W, H }: P) {
  const [todo, setTodo] = useState(QS.map((_, i) => i)), [n, setN] = useState(0), [real, setReal] = useState(false), [go, setGo] = useState(false), [burst, setBurst] = useState([0, 0]), [bump, setBump] = useState([0, 0]), after = useAfter(), over = !todo.length, by = H - 74, mid = n === 5 && !real, stars = useMemo(() => { const r = rngOf(4); return Array.from({ length: 34 }, () => [r() * W, r() * H * .8, .8 + r() * 1.8]); }, [W, H]);
  const land = (side: 0 | 1) => {
    const i = todo[0], q = QS[i], ok = (side === 0) === q.num; setBump(b => (side ? [b[0], b[1] + 1] : [b[0] + 1, b[1]]));
    if (ok) { g.ok(q.num ? 'regression' : 'classification', 'q' + i, q.why); setBurst([burst[0] + 1, side]); setN(n + 1); g.prog((n + 1) / QS.length * .94); setTodo(todo.slice(1)); }
    else { g.no(q.num ? 'regression' : 'classification', 'q' + i, q.why); setTodo([...todo.slice(1), i]); }
  };
  const B = ({ k }: { k: 0 | 1 }) => <Shake k={bump[k]} amt={5}><View style={{ width: W * .45, height: 104, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, backgroundColor: k ? '#F0529C' : '#1B93E6', borderTopWidth: 9, borderColor: k ? '#FF9DCB' : '#7CC8FF', alignItems: 'center', justifyContent: 'center' }}><Pop key={String(real)}><View style={{ alignItems: 'center' }}><Emo e={k ? '🗂️' : '📏'} s={27} /><T w="h" s={real ? 16.5 : 18} c="#fff">{real ? (k ? 'Classification' : 'Regression') : k ? 'WHICH ONE?' : 'HOW MUCH?'}</T></View></Pop></View></Shake>;
  return <>
    <Back W={W} H={H}>{stars.map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={.3 + (i % 4) * .18} />)}<Circle cx={W * .84} cy={H * .2} r={34} fill="#4B3B8F" /><Circle cx={W * .81} cy={H * .185} r={8} fill="#3A2D73" /><Circle cx={W * .87} cy={H * .22} r={5} fill="#3A2D73" /><Rect x={0} y={H - 16} width={W} height={16} fill="#0D0826" /></Back>
    {(!go || mid || over) && <Say s={!go ? 'Questions are falling! Is the answer a **number** or a **group**?' : mid ? 'You’re a natural. Now let’s use the **real names**!' : 'A number? **Regression.** A group? **Classification.**'} />}
    <View style={{ position: 'absolute', left: W * .03, top: by - 42 }}><B k={0} /></View><View style={{ position: 'absolute', right: W * .03, top: by - 42 }}><B k={1} /></View>
    {go && !mid && !over && <Drop key={n + '-' + todo[0] + '-' + todo.length + bump.join()} q={QS[todo[0]]} W={W} y1={by - 66} ms={n < 2 ? 9000 : Math.max(4600, 7600 - n * 330)} on={land} />}
    {go && n === 0 && <Hand x={W / 2} y={H * .32} dx={-W * .26} dy={0} />}
    <Burst x={burst[1] ? W * .75 : W * .25} y={by - 30} k={burst[0]} />
    {!go && <><At x={W / 2} y={H * .42} w={200} h={160}><Move kind="bob"><Emo e="☄️" s={110} /></Move></At><View style={{ position: 'absolute', left: 0, right: 0, bottom: 118 }}><Btn1 s="Catch them!" on={() => { sfx('whoosh'); setGo(true); }} /></View></>}
    {mid && <View style={{ position: 'absolute', left: 0, right: 0, top: H * .38, alignItems: 'center', gap: 16 }}><T w="h" s={20} c="#fff" a="center">📏 HOW MUCH = <T w="h" s={20} c="#7CC8FF">Regression</T></T><T w="h" s={20} c="#fff" a="center">🗂️ WHICH ONE = <T w="h" s={20} c="#FF9DCB">Classification</T></T><Btn1 s="Faster!" on={() => { sfx('levelup'); setReal(true); }} /></View>}
    {over && <><At x={W / 2} y={H * .4} w={220} h={160}><Move kind="bob"><Emo e="🧑‍🚀" s={110} /></Move></At><View style={{ position: 'absolute', left: 0, right: 0, bottom: 126 }}><Btn1 s="Finish" on={() => g.end()} /></View></>}
  </>;
}
const Btn1 = ({ s, on }: { s: string; on: () => void }) => <Pop from="up"><Btn testID="go" label={s} color="#8656F0" onPress={on} style={{ marginHorizontal: 44 }} /></Pop>;
/** A meteor with a question. Drag it sideways (or tap a side); it keeps falling. */
function Drop({ q, W, y1, ms, on }: { q: Q; W: number; y1: number; ms: number; on: (s: 0 | 1) => void }) {
  const y = useVal(-60), x = useVal(0), at = useRef(0), base = useRef(0), done = useRef(false), cb = useRef(on), after = useAfter(); cb.current = on; const w = Math.min(236, W * .66), lim = W * .27;
  const fall = (to: number, t: number) => Animated.timing(y, { toValue: to, duration: t, easing: Easing.linear, useNativeDriver: false }).start(e => { if (!e.finished || done.current) return; if (Math.abs(at.current) < 14) { y.stopAnimation(); buzz('pick'); Animated.sequence([Animated.timing(y, { toValue: to - 40, duration: 260, useNativeDriver: false }), Animated.timing(y, { toValue: to, duration: 1500, useNativeDriver: false })]).start(z => { if (z.finished) fall(to, 10); }); return; } done.current = true; cb.current(at.current < 0 ? 0 : 1); });
  useEffect(() => { fall(y1, ms); return () => y.stopAnimation(); }, []);
  const dive = () => { if (done.current) return; const s: 0 | 1 = at.current < 0 ? 0 : 1; done.current = true; y.stopAnimation(); sfx('whoosh'); Animated.parallel([Animated.timing(x, { toValue: s ? W * .24 : -W * .24, duration: 260, useNativeDriver: false }), Animated.timing(y, { toValue: y1 + 40, duration: 260, easing: Easing.in(Easing.quad), useNativeDriver: false })]).start(() => cb.current(s)); };
  const pan = useMemo(() => PanResponder.create({ onStartShouldSetPanResponder: () => !done.current, onMoveShouldSetPanResponder: () => !done.current, onPanResponderTerminationRequest: () => false, onPanResponderGrant: () => { base.current = at.current; }, onPanResponderMove: (_, g) => { at.current = Math.max(-lim, Math.min(lim, base.current + g.dx)); x.setValue(at.current); }, onPanResponderRelease: (_, g) => { if (Math.abs(at.current) > 40) dive(); } }), []);
  return <Animated.View {...pan.panHandlers} testID={'drop-' + (q.num ? 'num' : 'cat')} accessible accessibilityLabel={q.s} style={{ position: 'absolute', left: W / 2 - w / 2, top: 0, width: w, zIndex: 9, touchAction: 'none', userSelect: 'none', cursor: 'grab', transform: [{ translateX: x }, { translateY: y }] } as any}><View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 12, alignItems: 'center', borderBottomWidth: 6, borderColor: '#C9C0EE' }}><Emo e={q.e} s={34} /><T w="h" s={18} a="center">{q.s}</T></View></Animated.View>;
}
