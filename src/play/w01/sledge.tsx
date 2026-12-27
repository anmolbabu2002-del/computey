import React, { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Circle, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Lab, S, Stage, rnd } from '../w06/bits';

/* Find the machine behind the curtain, then sledge down seventy years: steer through the gate that fits the year. */
const DK = '#16324F', RD = '#D8433B', GN = '#17905A';
const FLAKES = Array.from({ length: 26 }, ((r) => () => [r(), r(), 1.5 + r() * 3])(rnd(5)));
export const Sledge = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L}><Back W={W} H={H}>{FLAKES.map(([x, y, r], i) => <Circle key={i} cx={x * W} cy={y * H} r={r} fill="#fff" opacity={.9} />)}</Back></Stage>;
const ASK: [string, string, string][] = [['What is 7 × 8,943?', '62,601', 'Ugh, no idea. Got a pen?'], ['Tell me a joke!', 'Joke number 41: knock, knock.', 'My cat. She thinks she’s the boss.'], ['Are you tired?', 'I am never tired. Are you tired?', 'So tired! The baby cried all night.']];
/** The Turing test: two curtains, three questions, one guess. */
function Curtains({ g, W, H, on, p }: S) {
  const [n, setN] = useState(0), [seen, setSeen] = useState<number[]>([]), [open, setOpen] = useState(false), [miss, setMiss] = useState(0), sm = H < 600, cw = (W - 44) / 2, y = H * (sm ? .5 : .47), h = sm ? 190 : 270, idle = useIdle(n + '|' + miss, 4500), q = ASK[Math.max(0, n - 1)];
  const guess = (a: boolean) => { if (open || seen.length < 2) return; if (!a) { setMiss(miss + 1); g.no('turing-test', 'who', 'That one has a baby and no pen. Look again!'); return; } setOpen(true); p(1); sfx('win'); g.ok('turing-test', 'who', 'You found the machine!'); };
  return <><Say c={DK} hi={RD} s={open ? 'In 1950 **Alan Turing** said: if you can’t tell the two apart, the machine has passed. This one failed!' : seen.length < 2 ? 'One is a person, one a **machine**. You can only chat. Ask them something!' : 'Ask more if you like. Then tap the curtain with the **machine** behind it!'} />
    {[0, 1].map(i => <Pressable key={i} testID={'curtain-' + i} accessibilityRole="button" accessibilityLabel={`Curtain ${i ? 'B' : 'A'}`} onPress={() => guess(i === 0)} style={{ position: 'absolute', left: 16 + i * (cw + 12), top: y - h / 2, width: cw, height: h, borderRadius: 20, backgroundColor: i ? '#5A3FB0' : '#B0406F', overflow: 'hidden', alignItems: 'center', borderWidth: open && !i ? 5 : 0, borderColor: '#FFD84A' }}>
      {[0, 1, 2, 3].map(j => <View key={j} style={{ position: 'absolute', left: cw * (j * .27 + .06), top: 0, bottom: 0, width: cw * .1, backgroundColor: '#0002' }} />)}<View style={{ paddingTop: 12 }}><T w="h" s={26} c="#fff">{i ? 'B' : 'A'}</T></View>
      <View style={{ flex: 1, justifyContent: 'center', padding: 8 }}>{open ? <Pop><Emo e={i ? '👩‍🍼' : '🤖'} s={sm ? 70 : 88} /></Pop> : n > 0 ? <Pop key={n}><View style={{ backgroundColor: '#fff', borderRadius: 15, padding: 10 }}><T w="x" s={W < 350 ? 14 : 16} c={DK} a="center">{q[1 + i]}</T></View></Pop> : <T w="h" s={40} c="#fff8">?</T>}</View></Pressable>)}
    {!open && <View style={{ position: 'absolute', left: 16, right: 16, bottom: 14, gap: 7 }}>{ASK.map(([s], i) => <Pressable key={s} testID={'ask-' + i} accessibilityRole="button" accessibilityLabel={s} onPress={() => { sfx('tap'); setN(i + 1); if (!seen.includes(i)) setSeen([...seen, i]); p(.3); }} style={{ height: sm ? 40 : 46, borderRadius: 15, backgroundColor: n === i + 1 ? '#FFD84A' : '#fff', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={16} c={DK}>{s}</T></Pressable>)}</View>}
    {idle && !open && (seen.length < 2 || miss > 0) && <Hand x={seen.length < 2 ? W * .5 : 16 + cw / 2} y={seen.length < 2 ? H - (sm ? 80 : 90) : y + 20} />}<Burst x={16 + cw / 2} y={y} k={open ? 1 : 0} />{open && <Go s="Down the hill of time!" on={on} />}</>;
}
type Gate = [string, [string, string], [string, string], 0 | 1, string, string];
const GATES: Gate[] = [
  ['1950', ['🕵️', 'The Turing test'], ['💬', 'ChatGPT'], 0, 'turing-test', 'Turing’s idea came in 1950.'],
  ['1970s', ['🎉', 'Money for all'], ['🥶', 'AI winter'], 1, 'ai-winter', 'Big promises, small results: winter!'],
  ['1990', ['🥶', 'The next winter'], ['🎨', 'AI paints'], 0, 'ai-winter', 'It got cold a second time.'],
  ['1997', ['🐶', 'Dogs do maths'], ['♟️', 'Wins at chess'], 1, 'ai-winter', 'Deep Blue beat the world champion.'],
  ['2022', ['💬', 'ChatGPT'], ['🕵️', 'The Turing test'], 0, 'turing-test', 'Everybody chats with machines now.']];
/** The sledge glides by itself; you choose the side before the gate arrives. */
function Hill({ g, W, H, p }: S) {
  const [i, setI] = useState(0), [side, setSide] = useState<-1 | 0 | 1>(0), [t, setT] = useState(0), [slow, setSlow] = useState(false), [crash, setCrash] = useState(0), after = useAfter(), hold = useRef(false), done = i >= GATES.length, q = GATES[Math.min(i, GATES.length - 1)], y0 = H * .36, y1 = H * .78, gy = y1 - 8 - (1 - t) * (y1 - y0 - 10);
  useEffect(() => { if (done) return; const id = setInterval(() => setT(v => (hold.current ? v : Math.min(1, v + (slow ? .008 : .0115)))), 40); return () => clearInterval(id); }, [done, slow]);
  useEffect(() => {
    if (t < 1 || hold.current || done) return; hold.current = true; const ok = side !== 0 && (side > 0 ? 1 : 0) === q[3];
    if (ok) { sfx((['correct1', 'correct2', 'correct3', 'correct4', 'correct5'] as const)[i]); g.ok(q[4], 'gate' + i, q[5]); p((i + 1) / GATES.length); after(650, () => { hold.current = false; setSlow(false); setSide(0); setT(0); setI(i + 1); }); }
    else { setCrash(c => c + 1); buzz('bad'); if (side) g.no(q[4], 'gate' + i, 'Into the snow! ' + q[5]); else g.tip('Tap a side before the gate comes!'); after(900, () => { hold.current = false; setSlow(true); setSide(0); setT(0); }); }
  }, [t]);
  const gate = (k: 0 | 1) => { const [e, s] = q[1 + k] as [string, string]; return <View key={k} style={{ position: 'absolute', left: W * (k ? .52 : .06), top: gy - 44 * (.5 + t * .5), width: W * .42, alignItems: 'center', opacity: t < .04 ? 0 : 1, transform: [{ scale: .55 + t * .45 }] }}><View style={{ backgroundColor: k ? '#2F6FE0' : '#E07A1F', borderRadius: 16, padding: 8, alignItems: 'center', width: '100%', borderBottomWidth: 6, borderColor: '#0003' }}><Emo e={e} s={34} /><T w="h" s={W < 350 ? 14 : 16.5} c="#fff" a="center">{s}</T></View></View>; };
  return <><Back W={W} H={H}><Path d={`M${W * .44} ${y0 - 14}L${-W * .2} ${H}H${W * 1.2}L${W * .56} ${y0 - 14}Z`} fill="#fff" /><Path d={`M${W * .5} ${y0 - 10}L${W * .5} ${H}`} stroke="#CFE3F5" strokeWidth={5} strokeDasharray="14 16" strokeDashoffset={-t * 90} />{[[.08, .5], [.93, .46], [.03, .8], [.97, .84]].map(([x, y], k) => <Path key={k} d={`M${x * W} ${y * H - 46}l20 50h-40z`} fill="#2E7D5B" />)}</Back>
    <Say c={DK} hi={RD} s={done ? 'Twice the money froze, and a few **stubborn people** kept going. Thanks to them you’re here!' : `**${q[0]}**: what happened? Steer left or right!`} />
    {!done && gate(0)}{!done && gate(1)}{!done && <At x={W / 2} y={y0 - 20} w={W} h={44}><Lab s={q[0]} size={21} bg={DK} c="#fff" /></At>}
    <At x={W * (.5 + side * .23)} y={y1 + 34} w={90} h={90}><Pop key={crash}><View style={{ transform: [{ rotate: `${crash && hold.current ? 40 : side * -10}deg` }] }}><Emo e="🛷" s={62} /></View></Pop></At>
    {!done && <View style={{ position: 'absolute', left: 0, right: 0, top: y0, bottom: 0, flexDirection: 'row', zIndex: 15 }}>{([-1, 1] as const).map(s => <Pressable key={s} testID={s < 0 ? 'left' : 'right'} accessibilityRole="button" accessibilityLabel={s < 0 ? 'Steer left' : 'Steer right'} onPress={() => { if (hold.current) return; sfx('whoosh'); buzz('light'); setSide(s); }} style={{ flex: 1 }} />)}</View>}
    {!done && slow && side === 0 && <Hand x={W * (q[3] ? .75 : .25)} y={H * .7} />}<Burst x={W / 2} y={H * .6} k={done ? 1 : 0} r={150} n={22} />{done && <><At x={W / 2} y={H * .55} w={W} h={90}><Pop><Lab s="1950 → today" size={24} bg={GN} c="#fff" /></Pop></At><Go s="Finish" on={() => g.end()} /></>}</>;
}
const L = [Curtains, Hill];
