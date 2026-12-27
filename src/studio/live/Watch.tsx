/** The machine doctor on duty: a turbine you can break, its live hum, and your alarm. */
import React, { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { buzz, sfx } from '../../audio';
import { Emo, Move, Shake } from '../../play/kit';
import { T } from '../../ui/kit';
import { D } from '../look';
import { Knob, type LiveProps, py, useBeat, useCalm } from './kit';

type Fault = 'none' | 'hit' | 'screw' | 'stuck' | 'fast'; type Dot = { x: number; g: number; s: number; on: boolean };
const FAULTS: [Fault, string, string][] = [['hit', '🔨 One knock', 'A single knock: not worth an alarm.'], ['screw', '🔩 Loose screw', 'A screw is loose!'], ['stuck', '🧊 Frozen sensor', 'The sensor is frozen.'], ['fast', '🌪️ Storm', 'The blades spin far too fast!']], N = 60;
export function Watch({ b, w, h, c }: LiveProps) {
  const [dots, setDots] = useState<Dot[]>([]), [fault, setFault] = useState<Fault>('none'), t = useRef(120), since = useRef(0), [caught, setCaught] = useState<{ k: number; ms: number } | null>(null), [run, setRun] = useState(true), knock = useRef(false), last = useRef(50), calm = useCalm();
  const now = dots[dots.length - 1], ring = !!now?.on, W = w - 24, H = Math.min(190, h * .27), y = (v: number) => H - (Math.max(20, Math.min(90, v)) - 20) / 70 * H, x = (i: number) => (i + N - dots.length) / (N - 1) * (W - 14);
  useBeat(b.ready && run, 260, () => {
    const k = t.current++, f = fault === 'screw' ? ' + 13 + 5 * random.random()' : fault === 'fast' ? ` + 16 * math.sin(${k} * 1.7)` : knock.current ? ' + 25' : ''; knock.current = false;
    const r = b.get<[number, [number, number, boolean]]>(`(lambda x: [x, _d.listen(x)])(${fault === 'stuck' ? last.current : `beat(${k})${f}`})`); if (!r) return; const [v, [g, s, on]] = r; last.current = v;
    if (on && !ring) { sfx('boss'); buzz('bad'); if (fault !== 'none') setCaught(o => ({ k: (o?.k ?? 0) + 1, ms: k - since.current + 1 })); } if (!on && ring) sfx('heal');
    setDots(l => [...l, { x: v, g, s, on }].slice(-N));
  });
  const line = (k: 'x' | 'g') => dots.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d[k]).toFixed(1)}`).join('');
  const hurt = (f: Fault) => { since.current = t.current; if (f === 'hit') { knock.current = true; sfx('hit'); return; } setFault(f); setCaught(o => (o ? { ...o, ms: 0 } : o)); sfx('hit'); }, strange = Math.max(0, Math.min(10, now?.s ?? 0));
  const spin = fault === 'fast' ? 500 : fault === 'stuck' ? 9000 : 2600, say = !b.ready ? 'The doctor is listening to a healthy hour first …' : ring ? (fault === 'none' ? 'Calming down. A few quiet moments more.' : caught?.ms ? `Alarm after ${caught.ms} beats!` : 'Alarm!') : fault === 'none' ? 'All is well. Now break something!' : fault === 'stuck' && t.current - since.current > 24 ? 'Your doctor is fooled: a flat line never surprises it! Can you teach alarm.py or doctor.py to spot one?' : (FAULTS.find(q => q[0] === fault)?.[2] ?? '');
  return <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 40 }}>
    <Shake k={ring ? 1 : 0}><View testID="turbine" style={{ height: Math.min(230, h * .32), borderRadius: 22, overflow: 'hidden', backgroundColor: ring ? '#5A1E28' : '#17405A' }}><Svg width="100%" height="100%" viewBox="0 0 340 220" preserveAspectRatio="xMidYMax slice"><Circle cx={270} cy={46} r={20} fill={ring ? '#FF8A6B' : '#FFE08A'} /><Path d="M0 190Q80 160 170 186T340 178V220H0Z" fill={ring ? '#3B1118' : '#1F6B57'} /><Path d="M166 96L160 200H180L174 96Z" fill="#E9EEF6" /></Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center' }}><View style={{ marginTop: Math.min(230, h * .32) * .09, transform: [{ rotate: fault === 'screw' ? '8deg' : '0deg' }] }}><Move key={spin} kind="spin" ms={spin} on={!calm}><Svg width={130} height={130} viewBox="-65 -65 130 130">{[0, 120, 240].map(a => <G key={a} transform={`rotate(${a})`}><Path d="M-4 0L-8 -22L0 -62L6 -20L4 0Z" fill="#fff" /></G>)}<Circle r={8} fill="#C9D3E2" /></Svg></Move></View></View>
      <View style={{ position: 'absolute', left: 13, top: 11 }}><Emo e={ring ? '🚨' : '🩺'} s={34} /></View></View></Shake>
    <View style={{ minHeight: 44, justifyContent: 'center' }}><T w="h" s={17} c={ring ? '#FFB3BE' : D.ink} a="center">{say}</T></View>
    <View testID="hum" accessibilityLabel={ring ? 'The alarm is ringing' : 'The alarm is silent'} style={{ backgroundColor: '#0A0F1C', borderRadius: 17, padding: 7 }}><Svg width={W - 14} height={H}>{dots.map((d, i) => (d.on ? <Rect key={i} x={x(i) - (W - 14) / N / 2} y={0} width={(W - 14) / N + 1} height={H} fill="#FF4D63" opacity={.2} /> : null))}{[35, 50, 65].map(v => <Line key={v} x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="#1D2740" strokeWidth={1.5} />)}{dots.length > 1 && <><Path d={line('g')} stroke="#F7C948" strokeWidth={2.5} strokeDasharray="5 5" fill="none" opacity={.85} /><Path d={line('x')} stroke="#5FD8FF" strokeWidth={3} fill="none" strokeLinejoin="round" /></>}{now && <Circle cx={x(dots.length - 1)} cy={y(now.x)} r={5} fill="#fff" />}</Svg>
      <View style={{ flexDirection: 'row', gap: 14, paddingHorizontal: 5, paddingTop: 5 }}><T w="x" s={13} c="#5FD8FF">What it hears</T><T w="x" s={13} c="#F7C948">What it expects</T></View></View>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><T w="x" s={14} c={D.dim}>Strange</T><View style={{ flex: 1, height: 14, borderRadius: 7, backgroundColor: '#0A0F1C', overflow: 'hidden' }}><View style={{ width: `${strange * 10}%`, height: 14, backgroundColor: strange > 4 ? '#FF4D63' : '#2FCB86' }} /></View></View>
    {fault === 'none' ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>{FAULTS.map(([k, s]) => <View key={k} style={{ width: (W - 9) / 2 }}><Knob id={'break-' + k} s={s} on={() => hurt(k)} dis={dots.length < 8} small /></View>)}</View> : <Knob id="repair" s="Repair it" on={() => { setFault('none'); sfx('heal'); }} c="#17B26A" />}
    <Knob id="pause" s={run ? 'Pause' : 'Go on'} small on={() => setRun(v => !v)} c={run ? D.line : c} />
    {!!caught?.k && <T w="b" s={14.5} c={D.dim} a="center">{`${caught.k} ${caught.k === 1 ? 'fault' : 'faults'} caught by your code.`}</T>}
  </ScrollView>;
}
