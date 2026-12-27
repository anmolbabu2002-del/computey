/** The dream machine: dust flies together into the shape your network has studied. */
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { buzz, sfx } from '../../audio';
import { blend } from '../../theme';
import { T } from '../../ui/kit';
import { D } from '../look';
import { Box, Knob, type LiveProps, py, useBeat } from './kit';

type Cloud = [number, number][]; const SHAPES: [string, string][] = [['heart', '❤️ Heart'], ['ring', '⭕ Ring'], ['star', '⭐ Star']];
export function Noise({ b, w, h, c }: LiveProps) {
  const S = Math.min(w - 24, h * .46, 380), [shape, setShape] = useState('heart'), [steps, setSteps] = useState(0), [loss, setLoss] = useState<number[]>([]), [on, setOn] = useState(false), [cloud, setCloud] = useState<Cloud>([]), [film, setFilm] = useState<{ f: Cloud[]; back: boolean } | null>(null), at = useRef(0), [say, setSay] = useState('');
  const real = (n: string) => { const r = b.get<Cloud>(`_list(dots(${py(n)}, 200))`); if (r) setCloud(r); };
  useEffect(() => { if (b.ready) { real('heart'); setSay('These are real points. Dissolve them, or let the machine study them.'); } }, [b.ready]);
  useBeat(on && b.ready, 30, () => { const l = b.get<number>('_study()'); if (l === undefined) return setOn(false); setLoss(o => [...o, l].slice(-90)); setSteps(n => n + 10); if (steps % 50 === 0) sfx('tick'); if ((steps + 10) % 400 === 0) { setOn(false); sfx('correct3'); setSay('Studied! Now let it dream.'); } });
  useBeat(!!film, 75, () => { const f = film!; if (at.current >= f.f.length) { setFilm(null); if (f.back) { sfx('levelup'); buzz('ok'); setSay(steps < 60 ? 'It hasn’t studied yet, so it dreams of dust. Train it!' : steps < 350 ? 'You can almost see it. A bit more training!' : 'Out of pure noise! Nobody drew these points.'); } else setSay('Everything is gone. Can your network find the way back?'); return; } setCloud(f.f[at.current++]); });
  const pick = (n: string) => { if (!b.run(`_new(${py(n)})`)) return; setShape(n); setSteps(0); setLoss([]); real(n); setSay('A new shape! It has to start again.'); };
  const play = (back: boolean) => { setSay(back ? 'Dreaming, step by step …' : 'Fog is coming …'); b.work(() => { const f = b.get<Cloud[]>(back ? '[_list(x) for x in dream(_eye, 200)]' : '_fog()'); if (!f) return; at.current = 0; sfx('whoosh'); setFilm({ f, back }); }); };
  const X = (v: number) => (S / 2 + v * S / 5.2).toFixed(1), Y = (v: number) => (S / 2 - v * S / 5.2).toFixed(1), off = !b.ready || !!film || b.busy, CW = w - 50;
  return <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 40, alignItems: 'center' }}>
    <View style={{ minHeight: 44, justifyContent: 'center' }}><T w="h" s={16.5} c={D.ink} a="center">{say || 'Mixing the dust …'}</T></View>
    <View testID="dust" style={{ width: S, height: S, borderRadius: 26, backgroundColor: '#1A0A2B', overflow: 'hidden' }}><Svg width={S} height={S}>{[0, 1, 2].map(k => <Path key={k} d={cloud.filter((_, i) => i % 3 === k).map(([x, y]) => `M${X(x)} ${Y(y)}h.01`).join('')} stroke={['#FF8AD8', '#FFD27A', '#A98BFF'][k]} strokeWidth={S / 58} strokeLinecap="round" fill="none" />)}</Svg></View>
    <View style={{ flexDirection: 'row', gap: 9, alignSelf: 'stretch' }}><Knob id="fog" s="Dissolve" grow on={() => play(false)} dis={off || on} c="#4A3A78" /><Knob id="dream" s="Dream!" grow on={() => play(true)} dis={off || on} c={c} /></View>
    <Box style={{ alignSelf: 'stretch' }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ flex: 1 }}><T w="h" s={16.5} c={D.ink}>{on ? 'Studying …' : steps ? `${steps} steps of study` : 'Not trained yet'}</T><T w="b" s={14} c={D.dim}>{loss.length ? `Guesses the noise with an error of ${loss[loss.length - 1].toFixed(2)}` : 'It must learn to see noise.'}</T></View><Knob id="study" s={on ? 'Stop' : steps ? 'More' : 'Train!'} on={() => setOn(v => !v)} dis={off} c="#17B26A" /></View>
      {loss.length > 1 && <Svg width={CW} height={48}><Path d={loss.map((v, i) => `${i ? 'L' : 'M'}${(i / Math.max(29, loss.length - 1) * CW).toFixed(1)} ${(45 - Math.min(1.1, v) / 1.1 * 42).toFixed(1)}`).join('')} stroke={blend(c, '#FFFFFF', .35)} strokeWidth={3} fill="none" strokeLinejoin="round" /></Svg>}</Box>
    <View style={{ flexDirection: 'row', gap: 8, alignSelf: 'stretch' }}>{SHAPES.map(([k, s]) => <Knob key={k} id={'shape-' + k} s={s} small grow on={() => pick(k)} dis={off || on} on2={shape === k} c={shape === k ? '#6B2C86' : D.line} />)}</View>
  </ScrollView>;
}
