import React, { useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Drag, Emo, Go, Hand, Move, P, Pop, Say, Shake, T, buzz, sfx, shade, to, useAfter, useIdle, useVal } from '../kit';

/* A snack factory. A machine that always turns corn into popcorn is a function; one that surprises you is not. Then you plumb machines in a row: that is composition. */
export function Popper({ g, W, H }: P) {
  const [act, setAct] = useState(0);
  if (act === 0) return <Heat g={g} W={W} H={H} next={() => { g.prog(.2); setAct(1); }} />;
  if (act === 1) return <Broken g={g} W={W} H={H} next={() => { g.prog(.4); setAct(2); }} />;
  return <Pipes g={g} W={W} H={H} />;
}
const Hall = ({ W, H }: { W: number; H: number }) => <Back W={W} H={H}>{Array.from({ length: 7 }, (_, i) => <Rect key={i} x={i * 70 - 10} y={0} width={34} height={H} fill="#FFDD86" />)}<Rect x={0} y={H * .82} width={W} height={H} fill="#B5571E" />{Array.from({ length: 14 }, (_, i) => <Path key={i} d={`M${i * 44 - 20} ${H * .82}l22 0-16 14-22 0z`} fill="#8E3F10" />)}</Back>;
/** A round-bellied machine with a hopper on top and a chute below. */
const Mach = ({ s, c, face, name, on }: { s: number; c: string; face: string; name: string; on?: boolean }) => <Shake k={on ? 1 : 0} amt={5}><View style={{ width: s, height: s * .84, alignItems: 'center' }}><View style={{ width: s * .5, height: s * .13, backgroundColor: shade(c, -.25), borderTopLeftRadius: 9, borderTopRightRadius: 9 }} /><View style={{ width: s, height: s * .58, borderRadius: s * .16, backgroundColor: c, borderBottomWidth: 7, borderColor: shade(c, -.22), alignItems: 'center', justifyContent: 'center' }}><Emo e={face} s={s * .27} /><T w="h" s={s * .12} c="#fff">{name}</T></View><View style={{ width: s * .34, height: s * .13, backgroundColor: shade(c, -.35), borderBottomLeftRadius: 9, borderBottomRightRadius: 9 }} /></View></Shake>;

const FOOD: [string, string, string][] = [['🌽', '🍿', 'corn'], ['🥚', '🍳', 'egg'], ['🧊', '💧', 'ice']];
function Heat({ g, W, H, next }: P & { next: () => void }) {
  const [now, setNow] = useState(-1), [out, setOut] = useState<number[]>([]), [run, setRun] = useState(false), [twice, setTwice] = useState(false), fall = useVal(), S = Math.min(200, W * .5, H * .3), y = H * .4, idle = useIdle(out.length + '|' + now), all = out.length === 3;
  const feed = (i: number) => { if (run) return; setNow(i); setRun(true); sfx('whoosh'); fall.setValue(0); to(fall, 1, 420, { ease: Easing.in(Easing.quad), then: () => { sfx('hit'); buzz('medium'); fall.setValue(1.001); setTimeout(() => { to(fall, 2, 460, { ease: Easing.out(Easing.quad), then: () => { setRun(false); const again = out.includes(i); if (!again) { sfx('match'); setOut(o => [...o, i]); } else if (!twice) { setTwice(true); g.ok('function', 'same', 'Same in, same out. Every time!'); } } }); }, 260); } }); };
  return <><Hall W={W} H={H} /><Say c="#5A2A08" hi="#C2272D" s={twice ? 'One input in, always the **same** output out. That’s a **function**.' : all ? 'Now feed something **again**. Will it change its mind?' : out.length ? 'Nice! Feed it the others.' : 'The **heat** machine is hungry. Tap a snack to feed it!'} />
    <At x={W / 2} y={y} w={S} h={S * .84} z={4}><Mach s={S} c="#E8432E" face="🔥" name="heat" on={run} /></At>
    {now >= 0 && run && <Animated.View pointerEvents="none" style={{ position: 'absolute', left: W / 2 - 40, top: y - 34, width: 80, alignItems: 'center', zIndex: 3, transform: [{ translateY: fall.interpolate({ inputRange: [0, 1, 1.002, 2], outputRange: [-S * .75, -S * .1, 0, S * .68] }) }] }}><Animated.View style={{ position: 'absolute', opacity: fall.interpolate({ inputRange: [0, 1, 1.001, 2], outputRange: [1, 1, 0, 0] }) }}><Emo e={FOOD[now][0]} s={50} /></Animated.View><Animated.View style={{ opacity: fall.interpolate({ inputRange: [0, 1, 1.001, 2], outputRange: [0, 0, 1, 1] }) }}><Emo e={FOOD[now][1]} s={50} /></Animated.View></Animated.View>}
    <At x={W / 2} y={y + S * .78} w={W} h={50}><View style={{ flexDirection: 'row', gap: 8 }}>{out.map(i => <Pop key={i}><View style={{ backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 8, paddingVertical: 5, flexDirection: 'row', alignItems: 'center' }}><T w="h" s={14} c="#5A2A08">f(</T><Emo e={FOOD[i][0]} s={16} /><T w="h" s={14} c="#5A2A08">) = </T><Emo e={FOOD[i][1]} s={16} /></View></Pop>)}</View></At>
    {!twice && <View style={{ position: 'absolute', left: 16, right: 16, bottom: 26, flexDirection: 'row', justifyContent: 'center', gap: 14 }}>{FOOD.map(([e, , n], i) => <Pressable key={e} testID={'feed-' + i} accessibilityRole="button" accessibilityLabel={'Feed ' + n} onPress={() => feed(i)}><View style={{ width: 86, height: 80, borderRadius: 24, backgroundColor: '#fff', borderBottomWidth: 7, borderColor: '#E2B24C', alignItems: 'center', justifyContent: 'center' }}><Emo e={e} s={46} /></View></Pressable>)}</View>}
    {idle && !twice && !run && <Hand x={W / 2 + (out.length % 3 - 1) * 100} y={H - 56} />}{twice && <Go s="Next machine" c="#C2272D" on={next} />}</>;
}
/** Two popcorn machines, one of them drunk. Test, then tag. */
const ODD = ['🍿', '👟', '🎺', '🍿', '🧦', '🐟'];
function Broken({ g, W, H, next }: P & { next: () => void }) {
  const [a, setA] = useState<string[]>([]), [b, setB] = useState<string[]>([]), [run, setRun] = useState(-1), [tag, setTag] = useState(-1), after = useAfter(), S = Math.min(W * .4, 170, H * .27), y = H * .36, idle = useIdle(a.length + '|' + b.length + tag), ready = a.length >= 2 && b.length >= 2;
  const feed = (m: number) => { if (run >= 0 || tag >= 0) return; setRun(m); sfx('hit'); buzz('light'); after(330, () => { setRun(-1); sfx('match'); if (m === 0) setA(x => [...x, '🍿'].slice(-4)); else setB(x => [...x, ODD[x.length % ODD.length]].slice(0, 6)); }); };
  const drop = (x: number, y1: number) => { if (Math.abs(y1 - y) > S) return false; const m = x < W / 2 ? 0 : 1; if (m === 1) { setTag(1); g.ok('function', 'broken', 'Same corn, different result: not a function!'); return true; } g.no('function', 'broken', 'That one gives popcorn every single time.'); return false; };
  return <><Hall W={W} H={H} /><Say c="#5A2A08" hi="#C2272D" s={tag >= 0 ? 'A **function** never surprises you. Exactly **one** output for each input.' : ready ? 'Drag the **BROKEN** tag onto the machine that is **not a function**.' : 'One of these is broken. **Tap** each machine **twice** to feed it corn.'} />
    {[a, b].map((o, m) => <React.Fragment key={m}><Pressable testID={'mach-' + m} accessibilityRole="button" accessibilityLabel={m ? 'Machine B' : 'Machine A'} onPress={() => feed(m)} style={{ position: 'absolute', left: W * (m ? .74 : .26) - S / 2, top: y - S * .42, zIndex: 4 }}><Mach s={S} c={m ? '#8656F0' : '#1B93E6'} face="🌽" name={m ? 'pop B' : 'pop A'} on={run === m} />{tag === m && <View style={{ position: 'absolute', top: S * .26, alignSelf: 'center' }}><Tag /></View>}</Pressable><At x={W * (m ? .74 : .26)} y={y + S * .82} w={W * .46} h={S * .8} style={{ justifyContent: 'flex-start' }}><View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>{o.map((e, i) => <Pop key={i}><Emo e={e} s={34} /></Pop>)}</View></At></React.Fragment>)}
    {ready && tag < 0 && <Drag id="tag" label="Broken tag" x={W / 2} y={H * .88} w={150} h={56} onDrop={drop}><Tag /></Drag>}
    {idle && tag < 0 && (ready ? <Hand x={W / 2} y={H * .88} dx={W * .2} dy={y - H * .88 + 20} /> : <Hand x={W * (a.length < 2 ? .26 : .74)} y={y} />)}{tag >= 0 && <Go s="Build a pipeline" c="#C2272D" on={next} />}</>;
}
const Tag = () => <View style={{ backgroundColor: '#C2272D', borderRadius: 11, borderWidth: 4, borderColor: '#fff', paddingHorizontal: 14, paddingVertical: 6, transform: [{ rotate: '-7deg' }] }}><T w="h" s={19} c="#fff">BROKEN</T></View>;

type M = { n: string; f: (x: number) => number; c: string };
const M3: M = { n: '+ 3', f: x => x + 3, c: '#1B93E6' }, X2: M = { n: '× 2', f: x => x * 2, c: '#8656F0' }, L1: M = { n: '− 1', f: x => x - 1, c: '#E8432E' }, SQ: M = { n: 'x²', f: x => x * x, c: '#12A862' };
const PIPE: { x: number; y: number; ms: M[]; say: string; why: string }[] = [
  { x: 4, y: 14, ms: [X2, M3], say: 'Turn **4** into **14**! Drag machines into the pipe.', why: 'First + 3, then × 2. Order matters!' },
  { x: 4, y: 11, ms: [M3, X2], say: 'Same machines. Now make **11**!', why: 'Swap the order, get a new machine!' },
  { x: 3, y: 25, ms: [SQ, L1, X2], say: '**3** machines! Turn **3** into **25**.', why: '3 → 6 → 5 → 25. Three functions in one!' },
];
function Pipes({ g, W, H }: P) {
  const [i, setI] = useState(0), q = PIPE[i], [slot, setSlot] = useState<number[]>([]), [val, setVal] = useState<number | null>(null), [at, setAt] = useState(-1), [win, setWin] = useState(false), [bad, setBad] = useState(0), [miss, setMiss] = useState(0), [b, setB] = useState(0), ball = useVal(), after = useAfter(), idle = useIdle([i, slot.length, bad].join());
  if (!q) return <><Hall W={W} H={H} /><Say c="#5A2A08" hi="#C2272D" s="One machine’s output is the next one’s input: **composition**. A neural network is exactly this, layer after layer!" /><At x={W / 2} y={H * .45} w={W} h={200}><View style={{ alignItems: 'center', gap: 10 }}>{['🌽', '🔥', '🧈', '🍿'].map((e, k) => <Pop key={e} d={k * 260}><Emo e={e} s={44} /></Pop>)}</View></At><Go s="Finish" c="#C2272D" on={() => { g.prog(1); g.end(); }} /></>;
  const n = q.ms.length, y0 = H * .2, gap = Math.min(H * .135, 92), mw = 132, mh = 58, X = W * .37, Y = (k: number) => y0 + 34 + gap * (k + .62), yo = Y(n - 1) + gap * .8, free = q.ms.map((_, k) => k).filter(k => !slot.includes(k)), run = val !== null, home = (k: number) => { const s = slot.indexOf(k); return s >= 0 ? [X, Y(s)] : [W * .8, H * .3 + k * 76]; };
  const place = (k: number) => { if (run || slot.includes(k) || slot.length >= n) return; setSlot([...slot, k]); sfx('match'); buzz('ok'); };
  const go = () => {
    if (run) return; let v = q.x; setVal(v); setAt(-1); ball.setValue(0); sfx('whoosh');
    const step = (k: number) => { if (k === n) { to(ball, k + 1, 380, { then: () => { if (v === q.y) { setWin(true); setB(x => x + 1); g.ok('composition', 'pipe' + i, q.why); g.prog(.4 + (i + 1) * .18); after(2100, () => { setWin(false); setVal(null); setSlot([]); setMiss(0); setAt(-1); setI(i + 1); }); } else { setBad(x => x + 1); setMiss(miss + 1); g.no('composition', 'pipe' + i, `That makes ${v}, not ${q.y}. Try another order!`); after(1300, () => { setVal(null); setAt(-1); setSlot([]); }); } } }); return; } to(ball, k + 1, 380, { then: () => { v = q.ms[slot[k]].f(v); setVal(v); setAt(k); sfx('hit'); buzz('light'); after(330, () => step(k + 1)); } }); };
    step(0);
  };
  const BY = Array.from({ length: n + 2 }, (_, k) => (k === 0 ? y0 : k === n + 1 ? yo : Y(k - 1)));
  return <><Hall W={W} H={H} /><Back W={W} H={H}><Rect x={X - 17} y={y0} width={34} height={yo - y0} fill="#8FA6B2" /><Rect x={X - 9} y={y0} width={7} height={yo - y0} fill="#C6D5DC" />{q.ms.map((_, k) => <G key={k}><Rect x={X - mw / 2} y={Y(k) - mh / 2} width={mw} height={mh} rx={17} fill="#fff" stroke="#8A5627" strokeWidth={3} strokeDasharray="8 7" /></G>)}<Circle cx={X} cy={yo} r={33} fill={win ? '#12A862' : '#5A2A08'} /></Back>
    <Say c="#5A2A08" hi="#C2272D" s={win ? `**${n === 2 ? `${q.ms[slot[1]].n}( ${q.ms[slot[0]].n}( ${q.x} ) )` : 'h( g( f(3) ) )'} = ${q.y}**. The **inside** one runs first.` : q.say} />
    <At x={X + 74} y={yo} w={90} h={40}><T w="h" s={17} c="#5A2A08">want {q.y}</T></At><At x={X} y={yo} w={60} h={50} z={2}><T w="h" s={25} c="#fff">{q.y}</T></At>
    <Shake k={bad} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>{q.ms.map((m, k) => { const [x, y] = home(k), s = slot.indexOf(k); return <Drag key={i + '-' + k} id={'m-' + k} label={'Machine ' + m.n} x={x} y={y} w={mw * .82} h={mh} dis={run} onTap={() => (s >= 0 ? setSlot(slot.filter(z => z !== k)) : place(k))} onDrop={(dx) => { if (s >= 0) { if (dx > W * .62) { setSlot(slot.filter(z => z !== k)); return true; } return false; } if (dx < W * .62) { place(k); return true; } return false; }}><View style={{ width: mw * .82, height: mh - 6, borderRadius: 15, backgroundColor: m.c, borderBottomWidth: 6, borderColor: shade(m.c, -.22), alignItems: 'center', justifyContent: 'center' }}><T w="h" s={25} c="#fff">{m.n}</T></View></Drag>; })}</Shake>
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: X - 27, top: -27, zIndex: 62, transform: [{ translateY: ball.interpolate({ inputRange: BY.map((_, k) => k), outputRange: BY }) }] }}><View style={{ width: 54, height: 54, borderRadius: 28, backgroundColor: '#FFC21A', borderBottomWidth: 6, borderColor: '#C98F00', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={23} c="#5A2A08">{val ?? q.x}</T></View></Animated.View>
    <Burst x={X} y={yo} k={b} />{miss > 1 && !run && slot.length === 0 && <At x={W / 2} y={H * .82 + 26} w={W} h={40}><T w="h" s={17} c="#FFE9A8">{i === 0 ? 'Hint: (4 + 3) × 2' : i === 1 ? 'Hint: 4 × 2 + 3' : 'Hint: 25 is 5 × 5, so x² goes last'}</T></At>}
    {slot.length === n && !run && <Go id="run" s="Run it!" c="#C2272D" icon="play" on={go} />}{idle && !run && slot.length < n && free.length > 0 && <Hand x={home(free[0])[0]} y={home(free[0])[1]} dx={X - W * .8} dy={Y(slot.length) - home(free[0])[1]} />}
  </>;
}
