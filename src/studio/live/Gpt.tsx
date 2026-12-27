/** The tiny GPT: train it, and read its diary from pure babble to sentences. It can also learn your own text. */
import React, { useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { sfx } from '../../audio';
import { F } from '../../theme';
import { Pop, T } from '../../ui/kit';
import { D } from '../look';
import { Box, Field, Knob, type LiveProps, py, useBeat } from './kit';

const PAGE = 40, HEAT: [number, string][] = [[.3, '🧊 Careful'], [.7, '🙂 Normal'], [1.4, '🔥 Wild']];
export function Gpt({ b, w, c }: LiveProps) {
  const [steps, setSteps] = useState(0), [loss, setLoss] = useState<number[]>([]), [on, setOn] = useState(false), [diary, setDiary] = useState<{ n: number; s: string }[]>([]), [start, setStart] = useState('the cat '), [heat, setHeat] = useState(.7), [out, setOut] = useState<{ a: string; s: string } | null>(null), [own, setOwn] = useState<string | null>(null), n = useRef(0), first = useRef('the ');
  useBeat(on && b.ready, 25, () => { const l = b.get<number>('learn(_m, _ids, _o, 5)'); if (l === undefined) return setOn(false); n.current += 5; setSteps(n.current); setLoss(o => [...o, l].slice(-160)); if (n.current % PAGE === 0) { const s = b.get<string>(`_write(${py(first.current)}, 0.6, 60)`); if (s !== undefined) { setDiary(d => [{ n: n.current, s }, ...d].slice(0, 30)); sfx('tick'); } } if (n.current % 400 === 0) { setOn(false); sfx('levelup'); } });
  const begin = () => { if (!steps && !on) { const s = b.get<string>(`_write(${py(first.current)}, 0.6, 60)`); if (s !== undefined) setDiary([{ n: 0, s }]); } setOn(v => !v); };
  const write = () => b.work(() => { const s = b.get<string>(`_write(${py(start.toLowerCase() || ' ')}, ${heat}, 90)`); if (s === undefined) return; sfx('match'); setOut({ a: '', s }); });
  const teach = () => { const t = own!.trim() + '\n'; b.work(() => { if (!b.run(`_size = _new(${py(t)})`)) return; first.current = t.slice(0, 4); n.current = 0; setSteps(0); setLoss([]); setDiary([]); setOut(null); setStart(t.slice(0, 6)); setOwn(null); sfx('gem'); }); };
  const CW = w - 50, now = loss[loss.length - 1], mood = !steps ? 'It knows no word at all.' : now > 2 ? 'It’s learning which letters are common.' : now > 1.2 ? 'It has found its first words!' : now > .6 ? 'Whole words, and small sentences.' : 'It writes like its book.';
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 40 }}>
    <Box><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flex: 1 }}><T w="h" s={17} c={D.ink}>{steps ? `${steps} steps` : 'Freshly hatched'}</T><T w="b" s={14.5} c={D.dim}>{mood}</T></View><Knob id="train" s={on ? 'Pause' : steps ? 'Go on' : 'Train!'} on={begin} dis={!b.ready || b.busy} c={c} /></View>
      {loss.length > 1 && <Svg width={CW} height={58}><Path d={loss.map((v, i) => `${i ? 'L' : 'M'}${(i / Math.max(79, loss.length - 1) * CW).toFixed(1)} ${(55 - Math.min(3.4, v) / 3.4 * 52).toFixed(1)}`).join('')} stroke="#FFA36B" strokeWidth={3.5} fill="none" strokeLinejoin="round" /></Svg>}</Box>
    {diary.length > 0 && <View testID="diary" style={{ backgroundColor: '#FFF7E6', borderRadius: 18, padding: 13, gap: 9 }}><T w="h" s={15.5} c="#9A5B1E">Its diary</T>{diary.slice(0, on ? 5 : 8).map((d, i) => <Pop key={d.n} from="down"><View style={{ flexDirection: 'row', gap: 9, opacity: i ? .72 : 1 }}><T w="h" s={13} c="#C98A44" style={{ width: 32, textAlign: 'right' }}>{d.n}</T><Text testID={'page-' + d.n} allowFontScaling={false} style={{ flex: 1, fontFamily: F.m, fontSize: i ? 13 : 14.5, lineHeight: i ? 18 : 21, color: '#4A2C10' }}>{d.s.replace(/\n/g, ' ')}</Text></View></Pop>)}</View>}
    <Box c="#3A1B0C"><T w="h" s={16.5} c="#FFD9BF">Write together</T><Field id="begin" label="The beginning" v={start} on={setStart} go={write} hint="the cat " c={c} max={60} />
      <View style={{ flexDirection: 'row', gap: 7 }}>{HEAT.map(([v, s]) => <Knob key={v} id={'heat-' + v} s={w < 350 ? s.slice(3) : s} small grow on={() => setHeat(v)} on2={heat === v} c={heat === v ? c : '#5A3420'} />)}</View>
      {out && <Pop key={out.s}><Text testID="written" allowFontScaling={false} selectable style={{ fontFamily: F.m, fontSize: 15, lineHeight: 23, color: '#FFE9D8' }}>{out.s}</Text></Pop>}</Box>
    {own === null ? <Knob id="own" s="Teach it your own text" small on={() => { setOn(false); setOwn(''); }} /> : <Box><T w="h" s={16} c={D.ink}>A new book for it</T><T w="b" s={14.5} c={D.dim}>A song, a story, your messages. At least 100 letters. It forgets the old book, and your text stays on this phone.</T><Field id="own-in" label="Your text" v={own} on={setOwn} hint="Once upon a time …" c={c} multi max={3000} send={false} /><View style={{ flexDirection: 'row', gap: 9 }}><Knob id="own-no" s="Cancel" small on={() => setOwn(null)} /><Knob id="own-ok" s={own.trim().length < 100 ? `${100 - own.trim().length} letters more` : 'Start again with it'} small grow dis={own.trim().length < 100} on={teach} c="#17B26A" /></View></Box>}
  </ScrollView>;
}
