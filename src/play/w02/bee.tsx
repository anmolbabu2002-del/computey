import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Emo, Go, Hand, P, Pop, Say, Shake, T, buzz, sfx } from '../kit';

/* A little flying game. The bee follows your finger; walls of honeycomb come with three doors and only the right one is open. */
type Q = { say: string; d: string[]; ok: number; c: string; why: string; no: string; fl?: number[] };
const QS: Q[] = [
  { say: '**|−4|** = how far is −4 from **zero**?', d: ['−4', '0', '4'], ok: 2, c: 'absolute-value', why: '|−4| = 4. Distance is never negative!', no: 'Count the steps from −4 to 0.' },
  { say: '**|3|** = ?', d: ['3', '−3', '0'], ok: 0, c: 'absolute-value', why: '3 is already 3 steps away.', no: 'How far is 3 from zero?' },
  { say: 'Fly through a number **> 5**', d: ['2', '9', '5'], ok: 1, c: 'inequality', why: '9 > 5. The wide side faces the big one!', no: '“>” wants something BIGGER than 5.' },
  { say: 'Now **x ≤ 2**: smaller **or equal**', d: ['2', '3', '8'], ok: 0, c: 'inequality', why: '≤ lets 2 itself in!', no: '≤ 2 means 2 or anything below.' },
  { say: '**max**: how **tall** is the tallest flower?', d: ['2', '9', '3'], ok: 1, c: 'argmax', why: 'max = the biggest VALUE: 9.', no: 'max asks for the height itself.', fl: [3, 9, 5] },
  { say: '**argmax**: at which **position** is the tallest?', d: ['9', '3', '2'], ok: 2, c: 'argmax', why: 'argmax = the POSITION: flower 2.', no: 'Not the height! Which flower number is it?', fl: [3, 9, 5] },
  { say: 'A robot is unsure: 🐱 10%, 🐶 85%, 🦊 5%. **argmax**?', d: ['85%', '🐶', '🐱'], ok: 1, c: 'argmax', why: 'argmax picks the winner: dog!', no: 'argmax names WHO wins, not the score.' },
  { say: 'Error = **|2 − 7|**. How far off?', d: ['5', '−5', '9'], ok: 0, c: 'absolute-value', why: 'Off by 5. That’s how ML measures errors!', no: '2 − 7 = −5, then drop the minus.' },
];

export function Bee({ g, W, H }: P) {
  const top = H * .24, bot = H * .86, lane = (bot - top) / 3, bx = W * .24, st = useRef({ y: H * .55, ty: H * .55, x: W + 60, i: 0, on: false, state: 'fly' as 'fly' | 'pass' | 'back' | 'end', v: 0, t: 0, miss: 0 }), [, draw] = useState(0), [b, setB] = useState<[number, number]>([0, 0]), [bad, setBad] = useState(0), s = st.current, q = QS[s.i];
  useEffect(() => { let id = 0, last = 0, dead = false; const loop = (t: number) => { if (dead) return; const dt = Math.min(40, t - (last || t)) / 16.7; last = t; const o = st.current;
    if (o.state !== 'end') { o.t += dt; o.y += (o.ty - o.y) * Math.min(1, .22 * dt); if (o.on) {
      const slow = o.miss > 1 ? .6 : 1;
      if (o.state === 'fly') { const wait = o.x > W * .55 ? 1.5 : .95; o.x -= W / 390 * 2.05 * wait * slow * dt; if (o.x < bx + 34) { const k = Math.max(0, Math.min(2, Math.floor((o.y - top) / lane))), z = QS[o.i]; if (k === z.ok) { o.state = 'pass'; o.v = 0; setB(p => [o.y, p[1] + 1]); g.ok(z.c, 'gate' + o.i, z.why); g.prog((o.i + 1) / QS.length); } else { o.state = 'back'; o.v = 11; o.miss++; setBad(n => n + 1); g.no(z.c, 'gate' + o.i, z.no); } } }
      else if (o.state === 'pass') { o.x -= 5.5 * dt; o.v += dt; if (o.x < -70 && o.v > 62) { o.miss = 0; if (o.i + 1 >= QS.length) { o.state = 'end'; sfx('levelup'); } else { o.i++; o.x = W + 70; o.state = 'fly'; } } }
      else if (o.state === 'back') { o.x += o.v * dt; o.v *= Math.pow(.95, dt); if (o.x > W * .92 || o.v < .8) { o.state = 'fly'; } } } draw(n => (n + 1) % 1e6); }
    id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop); return () => { dead = true; cancelAnimationFrame(id); }; }, [W, H]);
  const cloud = (k: number) => ((k * W * .5 - s.t * (.35 + k * .1)) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * .3, gx = (k: number) => ((k * 60 - s.t * 1.7) % (W + 120) + W + 120) % (W + 120) - 60, end = s.state === 'end', col = '#F2A51A';
  return <>
    <Back W={W} H={H}>{[0, 1, 2].map(k => <G key={k} transform={`translate(${cloud(k)} ${top + 10 + k * 90})`} opacity={.8}><Ellipse cx={0} cy={0} rx={44} ry={17} fill="#fff" /><Ellipse cx={-12} cy={-12} rx={22} ry={17} fill="#fff" /><Ellipse cx={16} cy={-9} rx={18} ry={13} fill="#fff" /></G>)}<Rect x={0} y={bot} width={W} height={H} fill="#6DBE5B" />{Array.from({ length: Math.ceil(W / 60) + 2 }, (_, k) => <G key={k} transform={`translate(${gx(k)} ${bot + 8})`}><Path d="M0 30V0" stroke="#3F8F35" strokeWidth={5} />{[0, 1, 2, 3, 4].map(j => <Circle key={j} cx={Math.cos(j * 1.257) * 8} cy={Math.sin(j * 1.257) * 8 - 2} r={6} fill={['#FF7FA5', '#fff', '#C99BFF'][k % 3]} />)}<Circle cx={0} cy={-2} r={5} fill="#FFC21A" /></G>)}
      {!end && [0, 1, 2].map(k => { const y = top + k * lane, open = s.state === 'pass' && k === q.ok; return open ? null : <G key={k}><Rect x={s.x - 34} y={y + 4} width={68} height={lane - 8} rx={16} fill={col} /><Rect x={s.x - 26} y={y + 12} width={52} height={lane - 24} rx={11} fill="#FFD66B" />{[0, 1].map(j => <Circle key={j} cx={s.x - 14 + j * 28} cy={y + lane - 24} r={6} fill={col} opacity={.7} />)}</G>; })}</Back>
    <Say c="#173B52" hi="#C2272D" s={end ? 'Home! **|x|** is distance, **< >** compares, **argmax** tells you who wins.' : !s.on ? 'Drag to fly the bee. Go through the **right door**! ' + q.say : q.say} />
    {!end && [0, 1, 2].map(k => !(s.state === 'pass' && k === q.ok) && <View key={k} pointerEvents="none" style={{ position: 'absolute', left: s.x - 40, top: top + k * lane + lane / 2 - 26, width: 80, height: 44, alignItems: 'center', justifyContent: 'center' }}><T w="h" s={q.d[k].length > 2 ? 22 : 31} c="#5A3300">{q.d[k]}</T></View>)}
    {q?.fl && !end && <At x={W / 2} y={top - (H < 600 ? 34 : 58)} w={210} h={H < 600 ? 66 : 110}><Pop key={s.i}><View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 20, backgroundColor: 'rgba(255,255,255,.75)', borderRadius: 18, paddingHorizontal: 18, paddingVertical: 4 }}>{q.fl.map((h, n) => <View key={n} style={{ alignItems: 'center' }}><View style={{ flexDirection: 'row', alignItems: 'center' }}><Emo e="🌷" s={H < 600 ? 15 : 24} /><T w="h" s={14} c="#C2272D">{h}</T></View><View style={{ width: 6, height: h * (H < 600 ? 2 : 4.5), backgroundColor: '#3F8F35', marginTop: -3 }} /><T w="h" s={14} c="#173B52">{n + 1}</T></View>)}</View></Pop></At>}
    <Shake k={bad} style={{ position: 'absolute', left: (end ? W / 2 : bx) - 32, top: (end ? H * .5 : s.y) - 30 + Math.sin(s.t / 5) * 4, zIndex: 9 }}><View style={{ transform: [{ scaleX: -1 }] }}><Emo e="🐝" s={end ? 84 : 48} /></View></Shake>
    {!end && <View testID="sky" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, zIndex: 12 }}><Touch onAt={(_, y) => { s.on = true; s.ty = Math.max(top + 14, Math.min(bot - 14, y)); if (!s.on) buzz('pick'); }} /></View>}<Burst x={bx + 30} y={b[0]} k={b[1]} />
    {!end && <At x={W / 2} y={H - 20} w={W} h={30}><View style={{ flexDirection: 'row', gap: 5 }}>{QS.map((_, k) => <View key={k} style={{ width: 13, height: 13, borderRadius: 7, backgroundColor: k < s.i || (k === s.i && s.state === 'pass') ? '#FFC21A' : 'rgba(255,255,255,.5)' }} />)}</View></At>}
    {!s.on && !end && <Hand x={bx + 20} y={H * .55} dy={lane * .8} />}{end && <><At x={W * .72} y={H * .4} w={90} h={90}><Pop><Emo e="🍯" s={64} /></Pop></At><Go s="Finish" on={() => g.end()} /></>}
  </>;
}
