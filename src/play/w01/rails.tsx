import React, { useMemo, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Chip, Emo, Go, Hand, P, Pop, Say, Shake, T, buzz, sfx, to, useAfter, useIdle, useVal } from '../kit';
import { rngOf, shuffle } from '../../engine/util';

/* Lay the seven stations of a project, press GO, and see where the train derails. Then the line turns out to be a loop. */
const ST = [{ e: '❓', s: 'Ask', no: 'Hold on, what problem are we solving? **Ask** first!' }, { e: '📦', s: 'Collect', no: 'The wagons are empty! **Collect** data here.' }, { e: '🧽', s: 'Clean', no: 'Muddy data jammed the wheels. **Clean** it here.' }, { e: '🏋️', s: 'Train', no: 'Nothing has learned yet! **Train** here.' }, { e: '🧪', s: 'Test', no: 'Passengers before a safety check?! **Test** here.' }, { e: '🚀', s: 'Launch', no: 'Nobody can ride it yet. **Launch** here.' }, { e: '👀', s: 'Watch', no: 'Who’s keeping an eye on it? **Watch** goes last.' }];
export function Rails({ g, W, H }: P) {
  const order = useMemo(() => shuffle([0, 1, 2, 3, 4, 5, 6], rngOf(5)), []), [put, setPut] = useState<number[]>([]), [safe, setSafe] = useState(0), [run, setRun] = useState(-1), [boom, setBoom] = useState(0), [tries, setTries] = useState(0), [msg, setMsg] = useState(''), [act, setAct] = useState<'lay' | 'won' | 'loop' | 'time' | 'test' | 'end'>('lay'), after = useAfter(), idle = useIdle(put.length + tries * 10 + act, 5000);
  const z = Math.min(64, (W - 70) / 4.9), gapX = (W - 40 - z) / 3, y0 = Math.min(150, H * .25), dy = z + 30, P0 = [0, 1, 2, 3, 4, 5, 6].map(i => (i < 4 ? { x: 20 + z / 2 + i * gapX, y: y0 } : { x: 20 + z / 2 + (6 - i + .5) * gapX, y: y0 + dy })), tx = useVal(-60), ty = useVal(P0[0].y), rot = useVal();
  const line = `M-20 ${y0}H${P0[3].x}Q${P0[3].x + gapX * .42 + 14} ${y0 + dy / 2} ${P0[4].x} ${y0 + dy}H${P0[6].x}`, loop = `M${P0[6].x} ${y0 + dy}Q${P0[1].x - gapX * 1.1} ${y0 + dy / 2 + 10} ${P0[1].x} ${y0}`, full = put.length === 7, busy = run >= 0;
  const add = (i: number) => { if (busy || put.includes(i)) return; sfx('match'); buzz('pick'); setPut([...put, i]); setMsg(''); };
  const take = (k: number) => { if (busy || k < safe) return; sfx('tap'); setPut(put.filter((_, j) => j !== k)); };
  const go = () => {
    sfx('whoosh'); setMsg(''); setRun(0); tx.setValue(-60); ty.setValue(P0[0].y); rot.setValue(0);
    const step = (k: number) => {
      if (k === 7) { setRun(-1); g.ok('ml-workflow', 'line', tries ? 'All aboard! What a line!' : 'First try! You’re a natural!'); g.prog(.55); setAct('won'); return; }
      setRun(k); to(ty, P0[k].y, 330, { native: false }); to(tx, P0[k].x, 330, { native: false, then: () => {
        if (put[k] === k) { sfx('tick'); step(k + 1); return; }
        setBoom(b => b + 1); sfx('hit'); buzz('heavy'); to(rot, 1, 260, { native: false }); setTries(t => t + 1); g.no('ml-workflow', 'line', 'Derailed!'); setMsg(ST[k].no); after(1500, () => { setSafe(k); setPut(put.slice(0, k)); setRun(-1); tx.setValue(-60); rot.setValue(0); });
      } });
    };
    step(0);
  };
  const tap = (i: number) => { if (act !== 'time') return; if (i === 1 || i === 2) { g.ok('ml-workflow', 'time', 'Yes! Collecting and cleaning eat most of the time.'); g.prog(.8); setAct('test'); } else g.no('ml-workflow', 'time', 'Less than you’d think! Where is the dirty work?'); };
  return <>
    <Back W={W} H={H}><Circle cx={W * .86} cy={34} r={22} fill="#FFD84A" /><Ellipse cx={W * .2} cy={y0 + dy * 1.6 + 60} rx={W * .6} ry={70} fill="#E8B765" /><Rect x={0} y={y0 + dy * 1.6 + 40} width={W} height={H} fill="#DFA24E" />
      {(act === 'loop' || act === 'time' || act === 'test' || act === 'end') && <><Path d={loop} stroke="#8A5627" strokeWidth={17} fill="none" strokeDasharray="5 9" /><Path d={loop} stroke="#F0529C" strokeWidth={6} fill="none" /></>}
      <Path d={line} stroke="#8A5627" strokeWidth={22} fill="none" strokeDasharray="6 10" /><Path d={line} stroke="#4A5B65" strokeWidth={13} fill="none" /><Path d={line} stroke="#F7CF8A" strokeWidth={6} fill="none" />{[[.08, .93], [.9, .9], [.5, .97]].map(([a, b], i) => <G key={i} transform={`translate(${a * W} ${b * H})`}><Path d="M0 0v-34M0-14h-11v-11M0-18h11v-11" stroke="#4E9A45" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={act === 'lay' ? 0 : 1} /></G>)}</Back>
    <Say c="#5A3312" hi="#C2272D" s={act === 'lay' ? msg || (put.length ? (full ? 'All laid. Press **GO** and hope!' : 'What comes next?') : 'Build the line for an ML project. **Tap the first station!**') : act === 'won' ? 'From a question to a working model: the **ML workflow**.' : act === 'loop' ? 'The world changes, so the line is really a **loop**. Never finished!' : act === 'time' ? 'Where do real teams spend **most** of their time? Tap a station.' : act === 'test' ? 'At the 🧪 station: which photos make a **fair test**?' : 'Ask, collect, clean, train, test, launch, watch… **repeat**.'} />
    {P0.map((p, k) => { const i = put[k], ok = act !== 'lay' || k < safe; return <At key={k} x={p.x} y={p.y} w={z + 14} h={z + 14} z={6}>{i === undefined ? <View style={{ width: z, height: z, borderRadius: 18, borderWidth: 3, borderStyle: 'dashed', borderColor: k === put.length ? '#C2272D' : '#B98A54', backgroundColor: 'rgba(255,246,229,.75)', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={19} c="#B98A54">{k + 1}</T></View> : <Pressable testID={'slot-' + k} accessibilityRole="button" accessibilityLabel={ST[i].s} onPress={() => (act === 'time' ? tap(i) : take(k))}><Pop key={i}><Shake k={boom && k === run ? boom : 0}><View style={{ width: z, height: z, borderRadius: 18, backgroundColor: act === 'time' ? '#FFF3CC' : ok ? '#C4F2D5' : '#fff', borderBottomWidth: 5, borderColor: ok ? '#2F9E63' : '#C9B28A', alignItems: 'center', justifyContent: 'center' }}><Emo e={ST[i].e} s={z * .38} /><T w="h" s={z * .2} n={1}>{ST[i].s}</T></View></Shake></Pop></Pressable>}</At>; })}
    {(busy || act === 'won') && <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -28, top: -z * .5 - 40, zIndex: 20, transform: [{ translateX: tx }, { translateY: ty }, { rotate: rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-75deg'] }) }] }}><Emo e="🚂" s={44} /></Animated.View>}
    <Burst x={P0[Math.max(0, run)].x} y={P0[Math.max(0, run)].y} k={boom} c={['#FF7F1F', '#FFC21A', '#8A5627']} />
    {act === 'lay' && <View style={{ position: 'absolute', left: 14, right: 14, top: y0 + dy * 1.6 + 54, flexDirection: 'row', flexWrap: 'wrap', gap: 9, justifyContent: 'center' }}>{order.map(i => !put.includes(i) && <Chip key={i} id={'st-' + i} s={ST[i].s} dis={busy} glow={(tries > 1 || idle) && i === put.length} on={() => add(i)}><T w="h" s={17}>{ST[i].e} {ST[i].s}</T></Chip>)}</View>}
    {act === 'lay' && full && !busy && <Go s="GO!" c="#C2272D" icon="play" on={go} />}{act === 'won' && <Go s="Is that the end?" c="#C2272D" on={() => { setAct('loop'); g.prog(.65); }} />}{act === 'loop' && <Go s="I see" c="#C2272D" on={() => setAct('time')} />}
    {act === 'test' && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 20, gap: 10 }}>{[['📷 The photos it trained on', 0], ['🆕 Photos it has never seen', 1]].map(([s, ok]) => <Chip key={s} id={ok ? 'fair-ok' : 'fair-no'} s={s as string} on={() => { if (ok) { g.ok('ml-workflow', 'fair', 'Otherwise it could just memorise the answers!'); g.prog(1); setAct('end'); } else g.no('ml-workflow', 'fair', 'It could have memorised those!'); }} />)}</View>}{act === 'end' && <Go s="Finish" on={() => g.end()} />}
  </>;
}
