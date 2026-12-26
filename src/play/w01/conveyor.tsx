import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, View } from 'react-native';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Chip, Emo, Go, Hand, Move, P, Pop, Say, Shake, Sign, T, buzz, sfx, to, useAfter, useVal } from '../kit';

/* A belt feeds photos into a machine. Flick the rotten ones away before they teach it nonsense. Then see what one-sided data does. */
type Photo = { e: string; tag: string; bad?: string };
const BELT: Photo[] = [
  { e: '🍎', tag: 'apple' }, { e: '🍌', tag: 'apple', bad: 'That’s a banana!' }, { e: '🍌', tag: 'banana' }, { e: '🍎', tag: 'apple' }, { e: '🥦', tag: 'banana', bad: 'Broccoli isn’t a banana!' },
  { e: '🍌', tag: 'banana' }, { e: '🍎', tag: 'banana', bad: 'Wrong name on that apple!' }, { e: '🍎', tag: 'apple' }, { e: '👟', tag: 'apple', bad: 'That’s a shoe!' }, { e: '🍌', tag: 'banana' }];
const Card = ({ p, s }: { p: Photo; s: number }) => <View style={{ width: s, height: s * 1.24, borderRadius: 14, backgroundColor: '#fff', borderBottomWidth: 5, borderColor: '#C9C4B8', alignItems: 'center', justifyContent: 'space-between', paddingTop: 5, paddingBottom: 4 }}><Emo e={p.e} s={s * .5} /><View style={{ backgroundColor: '#22323B', borderRadius: 7, paddingHorizontal: 7, paddingVertical: 1 }}><T w="h" s={13.5} c="#FFD84A">{p.tag}</T></View></View>;

export function Conveyor({ g, W, H }: P) {
  const [act, setAct] = useState<'sort' | 'test' | 'bias'>('sort'), [ate, setAte] = useState<number[]>([]);
  return act === 'sort' ? <Belt g={g} W={W} H={H} next={a => { setAte(a); setAct('test'); }} /> : act === 'test' ? <Test g={g} W={W} H={H} bad={ate.length} next={() => setAct('bias')} /> : <Bias g={g} W={W} H={H} />;
}
const Factory = ({ W, H, y }: { W: number; H: number; y: number }) => { const a = useVal(); return <Back W={W} H={H}>{Array.from({ length: Math.ceil(W / 34) + 1 }, (_, i) => <Path key={i} d={`M${i * 34} ${H - 22}h17l-9 24h-17z`} fill="#FFC21A" />)}<Rect x={0} y={y} width={W} height={26} rx={13} fill="#22323B" />{Array.from({ length: Math.ceil(W / 40) + 1 }, (_, i) => <G key={i}><Circle cx={i * 40 + 10} cy={y + 13} r={8} fill="#64757E" /><Circle cx={i * 40 + 10} cy={y + 13} r={3} fill="#22323B" /></G>)}{[.2, .8].map(k => <Rect key={k} x={W * k - 7} y={y + 26} width={14} height={H} fill="#4A5B65" />)}</Back>; };

function Belt({ g, W, H, next }: P & { next: (ate: number[]) => void }) {
  const [on, setOn] = useState(0), [ate, setAte] = useState<number[]>([]), [n, setN] = useState(0), [jig, setJig] = useState(0), s = Math.min(92, W * .23), by = H * .56, live = [on, on + 1].filter(i => i < BELT.length), saved = useRef(0), cnt = useRef(0), bads = useRef<number[]>([]), over = n >= BELT.length;
  const gone = (i: number, how: 'eat' | 'flick') => {
    const p = BELT[i];
    if (how === 'flick') { if (p.bad) { saved.current++; g.ok('garbage-in-garbage-out', 'f' + i, p.bad); } else g.no('dataset', 'f' + i, 'Hey, that one was fine!'); }
    else { setJig(j => j + 1); sfx(p.bad ? 'wrong' : 'match'); if (p.bad) { bads.current = [...bads.current, i]; setAte(bads.current); g.no('garbage-in-garbage-out', 'f' + i, 'Yuck! It just learned nonsense.'); } }
    cnt.current++; setN(cnt.current); g.prog(cnt.current / BELT.length * .45);
  };
  useEffect(() => { if (over) return; const t = setInterval(() => setOn(o => o + 1), 1750); return () => clearInterval(t); }, [over]);
  return <>
    <Factory W={W} H={H} y={by} />
    <Say s={over ? (ate.length ? `${ate.length} bad photo${ate.length > 1 ? 's' : ''} slipped in. Let’s see the damage…` : 'A perfectly clean **dataset**! Let’s test it.') : '**Flick away** photos with the wrong name!'} />
    <At x={W - 44} y={by - 66} w={120} h={150} z={12}><Shake k={jig}><View style={{ width: 112, height: 138, borderRadius: 24, backgroundColor: ate.length > 1 ? '#8A6D3B' : '#1EA7A0', borderBottomWidth: 9, borderColor: 'rgba(0,0,0,.3)', alignItems: 'center', justifyContent: 'center' }}><Emo e={ate.length > 1 ? '🤢' : ate.length ? '😕' : '😋'} s={52} /><View style={{ position: 'absolute', left: -8, top: 38, width: 26, height: 62, borderRadius: 13, backgroundColor: '#14252F' }} /><T w="h" s={12.5} c="#fff" style={{ position: 'absolute', bottom: 12 }}>MODEL</T></View></Shake></At>
    {Array.from({ length: BELT.length }, (_, i) => i <= on && <Item key={i} p={BELT[i]} s={s} x0={-s} x1={W - 78} y={by - s * .62 - 2} W={W} H={H} slow={i < 2} onGone={h => gone(i, h)} />)}
    {on === 1 && n < 2 && <Hand x={W * .34} y={by - 40} dx={0} dy={-110} />}
    {over && <Go s="Test the machine" c="#FF7F1F" on={() => next(ate)} />}
  </>;
}
/** One photo on the belt. It rides by itself; a flick in any direction throws it off. */
function Item({ p, s, x0, x1, y, W, H, onGone }: { p: Photo; s: number; x0: number; x1: number; y: number; W: number; H: number; slow: boolean; onGone: (h: 'eat' | 'flick') => void }) {
  const x = useVal(x0), d = useRef(new Animated.ValueXY()).current, [st, setSt] = useState<'ride' | 'held' | 'off'>('ride'), f = useRef(false), cb = useRef(onGone); cb.current = onGone;
  const ride = (from: number) => { x.setValue(from); Animated.timing(x, { toValue: x1, duration: (x1 - from) / (x1 - x0) * 5600, easing: Easing.linear, useNativeDriver: false }).start(e => { if (e.finished && !f.current) { f.current = true; setSt('off'); cb.current('eat'); } }); };
  useEffect(() => { ride(x0); return () => x.stopAnimation(); }, []);
  const pan = useMemo(() => PanResponder.create({ onStartShouldSetPanResponder: () => !f.current, onMoveShouldSetPanResponder: () => !f.current, onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { x.stopAnimation(); setSt('held'); buzz('pick'); }, onPanResponderMove: (_, g) => d.setValue({ x: g.dx, y: g.dy }),
    onPanResponderRelease: (_, g) => { const l = Math.hypot(g.dx, g.dy); if (l > 44) { f.current = true; sfx('whoosh'); Animated.timing(d, { toValue: { x: g.dx / l * 620, y: g.dy / l * 620 }, duration: 330, useNativeDriver: false }).start(() => { setSt('off'); cb.current('flick'); }); } else { setSt('ride'); d.setValue({ x: 0, y: 0 }); x.stopAnimation(v => ride(v)); } },
    onPanResponderTerminate: () => { d.setValue({ x: 0, y: 0 }); x.stopAnimation(v => ride(v)); } }), []);
  if (st === 'off') return null;
  return <Animated.View {...pan.panHandlers} testID={'photo-' + (p.bad ? 'bad' : 'good')} accessible accessibilityLabel={`Photo named ${p.tag}`} style={{ position: 'absolute', left: -s / 2, top: y - s * .62, zIndex: st === 'held' ? 40 : 8, padding: 6, margin: -6, touchAction: 'none', userSelect: 'none', cursor: 'grab', transform: [{ translateX: x }, { translateX: d.x }, { translateY: d.y }, { scale: st === 'held' ? 1.12 : 1 }, { rotate: st === 'held' ? '-5deg' : '0deg' }] } as any}><Card p={p} s={s} /></Animated.View>;
}

/** The machine names three fruits. If it ate garbage, it talks garbage. */
function Test({ g, W, H, bad, next }: P & { bad: number; next: () => void }) {
  const [i, setI] = useState(0), [dirty, setDirty] = useState(bad > 0), [say, setSay] = useState(false), after = useAfter(), fruit = ['🍎', '🍌', '🍎'], ans = dirty ? ['“banana?”', '“apple!”', '“shoe??”'] : ['“apple!”', '“banana!”', '“apple!”'];
  useEffect(() => { setSay(false); if (i >= 3) return; after(650, () => { setSay(true); sfx(dirty ? 'wrong' : 'correct2'); }); after(1750, () => setI(k => k + 1)); }, [i, dirty]);
  useEffect(() => { if (i === 3) g.prog(dirty ? .62 : .55); }, [i]);
  const end = i >= 3;
  return <>
    <Factory W={W} H={H} y={H * .62} />
    <Say s={!end ? (dirty ? 'This one ate **dirty** photos…' : 'It ate clean photos. What does it see now?') : dirty ? '**Garbage in, garbage out.** No clever method can fix bad data.' : 'Spot on! And if nobody had cleaned the belt?'} />
    <At x={W / 2} y={H * .4} w={220} h={240}>{!end && say && <Pop key={i}><View style={{ backgroundColor: '#fff', borderRadius: 18, paddingHorizontal: 18, paddingVertical: 9, marginBottom: 10 }}><T w="h" s={25} c={dirty ? '#C93A3A' : '#0B7443'}>{ans[i]}</T></View></Pop>}<Move kind={dirty ? 'sway' : 'bob'} ms={dirty ? 500 : 1500}><View style={{ width: 150, height: 138, borderRadius: 30, backgroundColor: dirty ? '#8A6D3B' : '#1EA7A0', borderBottomWidth: 10, borderColor: 'rgba(0,0,0,.3)', alignItems: 'center', justifyContent: 'center' }}><Emo e={dirty ? '🥴' : '🤓'} s={78} /></View></Move></At>
    {!end && <At x={W / 2} y={H * .74} w={90} h={90}><Pop key={'f' + i} from="up"><Emo e={fruit[i]} s={64} /></Pop></At>}
    {end && (dirty ? <Go s="Makes sense" c="#FF7F1F" on={next} /> : <Go s="Show me the dirty one" c="#C93A3A" on={() => { setDirty(true); setI(0); }} />)}
  </>;
}

/** Only red apples in, so a green one is a stranger. Which crate fixes it? */
const CRATES: { e: string; s: string; ok: boolean; why: string }[] = [{ e: '🍎🍎🍎', s: '1,000 more red apples', ok: false, why: 'More of the same teaches nothing new!' }, { e: '🍏🍎🍐', s: 'Apples of every colour', ok: true, why: 'Now it knows apples come in all colours!' }, { e: '⚙️', s: 'A cleverer machine', ok: false, why: 'Even a genius can’t know what it never saw.' }];
function Bias({ g, W, H }: P) {
  const [st, setSt] = useState<'meet' | 'pick' | 'fed'>('meet'), [off, setOff] = useState<number[]>([]), [b, setB] = useState(0), [q, setQ] = useState(false);
  const pick = (i: number) => { const c = CRATES[i]; if (!c.ok) { setOff([...off, i]); g.no('dataset', 'crate', c.why); return; } g.ok('dataset', 'crate', c.why); setB(1); setSt('fed'); g.prog(.85); };
  return <>
    <Factory W={W} H={H} y={H * .5} />
    <Say s={q ? 'A good **dataset** is clean, big enough, and full of variety.' : st === 'meet' ? 'This machine trained on **only red apples**. Show it a green one…' : st === 'pick' ? 'It never saw a green apple! **Which crate** would fix it?' : 'Same machine, better examples. **Data is everything.**'} />
    <At x={W * .3} y={H * .33} w={150} h={150}><View style={{ width: 128, height: 124, borderRadius: 28, backgroundColor: '#1EA7A0', borderBottomWidth: 9, borderColor: 'rgba(0,0,0,.3)', alignItems: 'center', justifyContent: 'center' }}><Emo e={st === 'fed' ? '😄' : st === 'pick' ? '🧐' : '😌'} s={66} /></View></At>
    <At x={W * .73} y={H * .27} w={130} h={56}>{st !== 'meet' && <Pop key={st}><View style={{ backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 13, paddingVertical: 7 }}><T w="h" s={19} c={st === 'fed' ? '#0B7443' : '#C93A3A'}>{st === 'fed' ? '“Apple!”' : '“Tennis ball?”'}</T></View></Pop>}</At>
    <At x={W * .73} y={H * .4} w={90} h={90}><Emo e="🍏" s={64} /></At><Burst x={W * .73} y={H * .38} k={b} />
    {st === 'meet' && <Go s="Show the green apple" c="#FF7F1F" on={() => { sfx('whoosh'); setSt('pick'); g.prog(.7); }} />}
    {st === 'pick' && <View style={{ position: 'absolute', left: 16, right: 16, top: H * .5 + 40, gap: 9 }}>{CRATES.map((c, i) => <Pop key={i} d={i * 90} from="up"><Chip id={c.ok ? 'crate-ok' : 'crate-no' + i} s={c.s} c="#D9A35B" dis={off.includes(i)} on={() => pick(i)}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><T s={20}>{c.e}</T><T w="h" s={16.5} c="#3E230C" style={{ flexShrink: 1 }}>{c.s}</T></View></Chip></Pop>)}</View>}
    {st === 'fed' && <Go s={q ? 'Finish' : 'Nice!'} c={q ? '#12A862' : '#FF7F1F'} on={() => (q ? g.end() : (setQ(true), g.prog(1)))} />}
  </>;
}
