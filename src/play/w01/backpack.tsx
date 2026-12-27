import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Rect } from 'react-native-svg';
import { At, Back, Burst, Drag, Emo, Go, Hand, P, Pop, Say, Shake, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Ask, Lab, S, Stage } from '../w06/bits';

/* Lock two photos away for the exam, find the spy that is in the book and in the exam, then hire the better pupil. */
const DK = '#3A2A14', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0';
export const Backpack = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const PIC: [string, string][] = [['🐱', 'cat'], ['🐶', 'dog'], ['🐈', 'cat'], ['🐩', 'dog'], ['😺', 'cat'], ['🐕', 'dog'], ['🐈‍⬛', 'cat'], ['🦮', 'dog'], ['😸', 'cat'], ['🐕‍🦺', 'dog']];
const Card = ({ e, s, z }: { e: string; s?: string; z: number }) => <View style={{ width: z, height: z * 1.14, borderRadius: 13, backgroundColor: '#fff', borderBottomWidth: 4, borderColor: '#DCCDB2', alignItems: 'center', justifyContent: 'center' }}><Emo e={e} s={z * .52} />{!!s && <T w="x" s={12.5} c="#8A7350">{s}</T>}</View>;
/** Ten cards, a school book and a safe. */
function Safe({ g, W, H, on, p }: S) {
  const [at, setAt] = useState<number[]>([]), after = useAfter(), sm = H < 600, z = Math.min(66, (W - 60) / 5), y = H * (sm ? .45 : .42), sy = H * (sm ? .73 : .74), done = at.length === 2, idle = useIdle(at.length, 4200), [fin, setFin] = useState(false);
  const put = (i: number) => { if (done || at.includes(i)) return false; const n = [...at, i]; setAt(n); sfx('hit'); buzz('medium'); p(n.length / 3); if (n.length === 2) { g.ok('test-set', 'safe', 'Locked! Nobody peeks.'); after(900, () => setFin(true)); } return true; };
  return <><Say c={DK} hi={RD} s={fin ? 'Eight stay in the book: the **training set**. Two are the secret exam: the **test set**.' : done ? 'Clack! Locked.' : at.length ? 'One more into the safe!' : 'Ten photos to teach a machine. **Hide two** for the exam later: drag them into the safe!'} />
    <Back W={W} H={H}><Rect x={12} y={y - z * 1.35} width={W - 24} height={z * 2.75} rx={22} fill="#E9D5B0" /></Back>
    {PIC.map(([e, s], i) => { const k = at.indexOf(i), x = k < 0 ? W / 2 + (i % 5 - 2) * (z + 7) : W / 2 + (k ? 1 : -1) * z * .56, yy = k < 0 ? y + (i < 5 ? -.62 : .62) * z * 1.1 : sy; return <Drag key={i} id={'pic-' + i} label={`Photo of a ${s}`} x={x} y={yy} w={z} h={z * 1.14} dis={done || k >= 0} z={k < 0 ? 6 : 4} onTap={() => put(i)} onDrop={(_, b) => (b > sy - 90 ? put(i) : false)}>{k >= 0 && done ? <Pop><Emo e="🔒" s={z * .7} /></Pop> : <Card e={e} s={s} z={z} />}</Drag>; })}
    <At x={W / 2} y={sy} w={Math.min(260, W * .7)} h={z * 1.8} z={2}><View style={{ width: '100%', height: '100%', borderRadius: 22, backgroundColor: '#5B6B85', borderWidth: 7, borderColor: '#3F4D66' }} /></At><At x={W / 2 + Math.min(260, W * .7) / 2 - 24} y={sy} w={44} h={60} z={3}><View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 6, borderColor: '#C9D3E2' }} /></At>
    {idle && !done && <Hand x={W / 2} y={y + z * .5} dy={sy - y - z * .5} />}<Burst x={W / 2} y={sy} k={fin ? 1 : 0} />{fin && <Go s="On to the exam" on={on} />}</>;
}
const BOOK = ['🐱', '🐶', '🐈', '🐩', '😺', '🐕', '🦮', '😸'], EXAM = ['🐈‍⬛', '🐩', '🐕‍🦺'];
/** One exam card is also in the book: a leak. */
function Spy({ g, W, H, on, p }: S) {
  const [got, setGot] = useState(false), [k, setK] = useState(0), sm = H < 600, z = Math.min(68, (W - 60) / 4.4), y = H * (sm ? .45 : .43), ey = H * (sm ? .775 : .79), idle = useIdle(k + '|' + got, 5200);
  const tap = (e: string) => { if (got) return; if (e === '🐩') { setGot(true); sfx('win'); buzz('ok'); p(1); g.ok('test-set', 'spy', 'Caught! It was in the book too.'); } else { setK(k + 1); g.no('test-set', 'spy', 'That one isn’t in the book. Compare again!'); } };
  return <><Say c={DK} hi={RD} s={got ? 'With that one, the exam only checks **memory**. Always keep the two apart!' : 'Somebody cheated! One exam photo is **also in the book**. Tap it!'} />
    <Back W={W} H={H}><Rect x={12} y={y - z * 1.42} width={W - 24} height={z * 2.84} rx={20} fill="#fff" /><Rect x={W / 2 - 3} y={y - z * 1.42} width={6} height={z * 2.84} fill="#E3D6BF" /></Back>{BOOK.map((e, i) => <At key={i} x={W / 2 + (i % 4 - 1.5) * (z + 9)} y={y + (i < 4 ? -.6 : .6) * z * 1.1} w={z} h={z}><View style={{ borderRadius: 14, borderWidth: got && e === '🐩' ? 4 : 0, borderColor: RD }}><Emo e={e} s={z * .62} /></View></At>)}
    <At x={W / 2} y={ey - z * .95} w={W} h={34}><T w="h" s={17} c={DK}>The exam</T></At><Shake k={k} style={{ position: 'absolute', left: 0, right: 0, top: ey - z * .62, height: z * 1.3, zIndex: 9 }}><View style={{ flexDirection: 'row', justifyContent: 'center', gap: 14 }}>{EXAM.map((e, i) => <Pressable key={e} testID={'exam-' + i} accessibilityRole="button" accessibilityLabel={`Exam photo ${i + 1}`} onPress={() => tap(e)} style={{ opacity: got && e === '🐩' ? .35 : 1 }}><Card e={e} z={z * 1.05} /></Pressable>)}</View></Shake>
    {idle && !got && k > 0 && <Hand x={W / 2} y={ey} />}{got && <Go s="Now the pupils" on={on} />}</>;
}
/** A parrot that learned by heart, and an owl that understood. */
function Hire({ g, W, H, p }: S) {
  const [st, setSt] = useState(0), after = useAfter(), sm = H < 600, base = H * (sm ? .72 : .7), h = H * (sm ? .26 : .3), who: [string, string, number, number][] = [['🦜', 'Polly', 100, 60], ['🦉', 'Ollie', 90, 88]];
  return <><Say c={DK} hi={RD} s={st > 1 ? 'Polly only repeats. **Ollie understood**. Only the exam could tell you that!' : st ? 'Now the **exam**! Whom do you hire?' : 'Two pupils learned from the same book. In the **book** questions Polly is perfect. Start the exam!'} />
    <Back W={W} H={H}><Rect x={20} y={base} width={W - 40} height={5} rx={3} fill="#B79E74" /></Back>{who.map(([e, n, a, b], i) => { const x = W * (.27 + i * .46); return <React.Fragment key={n}>{[a, b].map((v, j) => { const hh = (j && !st ? 0 : v / 100) * h; return <View key={j} style={{ position: 'absolute', left: x + (j ? 5 : -45), top: base - hh, width: 40, height: hh, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: j ? BL : '#E9A93C', alignItems: 'center' }}>{hh > 20 && <T w="h" s={14.5} c="#fff">{v}</T>}</View>; })}<At x={x} y={base + 36} w={130} h={64}><Emo e={e} s={sm ? 40 : 52} /></At></React.Fragment>; })}
    <At x={W / 2} y={base - h - 24} w={W} h={30}><View style={{ flexDirection: 'row', gap: 14 }}><T w="h" s={15} c="#B97C10">Book</T><T w="h" s={15} c={BL}>Exam</T></View></At>
    {!st && <Go id="exam" s="Start the exam" on={() => { setSt(1); sfx('whoosh'); p(.4); }} />}{st === 1 && <Ask g={g} W={W} H={H} c="training-set" k="hire" o={['Polly', 'Ollie']} y="Ollie" ok="88 on questions he never saw!" no="Polly just learned the book by heart!" on={() => { p(1); sfx('gem'); after(700, () => setSt(2)); }} />}
    <Burst x={W * .73} y={base - h / 2} k={st > 1 ? 1 : 0} c={['#FFD84A', '#fff', GN, BL]} />{st > 1 && <><At x={W * .73} y={base - h - 4} w={120} h={40}><Pop><Lab s="Hired!" bg={GN} c="#fff" size={19} /></Pop></At><Go s="Finish" on={() => g.end()} /></>}</>;
}
const L = [Safe, Spy, Hire];
