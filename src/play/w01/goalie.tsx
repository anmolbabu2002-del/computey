import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Circle, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { ez, useRun } from '../w05/curve';
import { Ask, Lab, S, Stage } from '../w06/bits';

/* Penalty shoot-out: count the saves, then measure how far the shots went wide, then train until hardly anything is left. */
const DK = '#0E3B22', YL = '#FFE066', WH = '#fff';
export const Goalie = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L}><Back W={W} H={H}>{[0, 1, 2, 3, 4, 5].map(i => <Rect key={i} x={0} y={H * (.55 + i * .08)} width={W} height={H * .04} fill="#fff" opacity={.07} />)}</Back></Stage>;
const goalPath = (W: number, y: number, h: number) => `M${W * .12} ${y + h}V${y}H${W * .88}V${y + h}`;
const Net = ({ W, H, y, h }: { W: number; H: number; y: number; h: number }) => <Back W={W} H={H}>{Array.from({ length: 9 }, (_, i) => <Path key={i} d={`M${W * (.12 + i * .095)} ${y}v${h}`} stroke="#fff" strokeOpacity={.25} strokeWidth={2} />)}{[1, 2, 3].map(i => <Path key={'h' + i} d={`M${W * .12} ${y + i * h / 4}h${W * .76}`} stroke="#fff" strokeOpacity={.25} strokeWidth={2} />)}<Path d={goalPath(W, y, h)} stroke="#fff" strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" /></Back>;
/** where the ball goes, where the keeper dives */
const SH = [[-1, -1], [1, 1], [0, 0], [1, -1], [-1, -1]];
function Saves({ g, W, H, on, p }: S) {
  const [n, setN] = useState(0), [t, setT] = useState(-1), [st, setSt] = useState(0), run = useRun(), idle = useIdle(n + '|' + t, 4000), sm = H < 600, y = H * (sm ? .34 : .3), h = H * .2, bx = W / 2, by = H * (sm ? .74 : .72), cur = SH[Math.min(n, 4)], z = Math.max(0, t), kx = W / 2 + (t < 0 ? 0 : cur[1] * ez(z) * W * .24), X = bx + (t < 0 ? 0 : cur[0] * z * W * .25), Y = by + (y + h * .6 - by) * (t < 0 ? 0 : z), done = n > 4;
  const shoot = () => { if (t >= 0 || done) return; sfx('whoosh'); run(560, setT, () => { const good = cur[0] === cur[1]; sfx(good ? 'match' : 'hit'); buzz(good ? 'ok' : 'medium'); setTimeout(() => { setT(-1); setN(v => v + 1); p((n + 1) / 6); }, 420); }); };
  return <><Say hi={YL} s={st ? '4 out of 5: that’s an **accuracy** of 80 %. It’s the share of answers that are right.' : done ? 'It guessed right **4 times out of 5**. How many percent is that?' : 'This goalkeeper **guesses** where the ball will go. Shoot five times and see how good it is!'} />
    <Net W={W} H={H} y={y} h={h} /><At x={kx} y={y + h * .62} w={90} h={90} z={4}><View style={{ transform: [{ rotate: `${t < 0 ? 0 : cur[1] * z * 40}deg` }] }}><Emo e="🧤" s={sm ? 44 : 56} /></View></At>{!done && <Pressable testID="ball" accessibilityRole="button" accessibilityLabel="shoot" onPress={shoot} style={{ position: 'absolute', left: X - 38, top: Y - 38, width: 76, height: 76, alignItems: 'center', justifyContent: 'center', zIndex: 6 }}><Emo e="⚽" s={(sm ? 48 : 58) - z * 16} /></Pressable>}
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: y + h + 18, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>{SH.map((q, i) => <View key={i} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,.18)', alignItems: 'center', justifyContent: 'center' }}>{i < n && <Pop><Emo e={q[0] === q[1] ? '✅' : '❌'} s={24} /></Pop>}</View>)}</View>
    {idle && t < 0 && !done && <Hand x={bx} y={by} />}{done && !st && <Ask g={g} W={W} H={H} c="accuracy" k="acc" o={['40 %', '80 %', '100 %']} y="80 %" ok="4 of 5 is 80 of 100!" no="5 of 5 would be 100 %. One went in!" on={() => { setSt(1); p(1); sfx('gem'); }} />}{st > 0 && <Go s="Now I’ll shoot" ink={DK} c={YL} on={on} />}</>;
}
/** How far each shot missed: wind up the ropes. */
const MI = [2, 0, 3];
function Wide({ g, W, H, on, p }: S) {
  const [got, setGot] = useState<number[]>([]), [st, setSt] = useState(0), after = useAfter(), idle = useIdle(got.length + '|' + st, 4200), sm = H < 600, y0 = H * (sm ? .37 : .33), rh = H * .12, x0 = 74, u = (W - x0 - 40) / 4, sum = got.reduce((s, i) => s + MI[i], 0), nx = [0, 1, 2].find(i => !got.includes(i)) ?? 0;
  const tap = (i: number) => { if (got.includes(i) || st) return; const q = [...got, i]; setGot(q); sfx('tick'); buzz('light'); p(q.length * .2); if (q.length === 3) after(500, () => setSt(1)); };
  return <><Say hi={YL} s={st > 1 ? '**Loss** says how wrong something is. 0 is perfect. The smaller, the better!' : st ? 'All misses together: 5 metres. Another player has **2 metres**. Who shoots better?' : 'Three shots at the target. How many **metres** off? Tap each rope to wind it up!'} />
    {MI.map((m, i) => { const y = y0 + i * rh; return <Pressable key={i} testID={'rope-' + i} accessibilityRole="button" accessibilityLabel={`shot ${i + 1} is ${m} metres off`} onPress={() => { sfx('tap'); tap(i); }} style={{ position: 'absolute', left: 0, top: y - rh * .46, width: W, height: rh * .92 }}><View style={{ position: 'absolute', left: 16, top: rh * .46 - 26 }}><Emo e="🎯" s={40} /></View>{m > 0 && <View style={{ position: 'absolute', left: x0, top: rh * .46 - 5, width: got.includes(i) ? 0 : u * m, height: 10, borderRadius: 5, backgroundColor: YL }} />}<View style={{ position: 'absolute', left: got.includes(i) ? x0 : x0 + u * m - 4, top: rh * .46 - 22, flexDirection: 'row', alignItems: 'center' }}><Emo e="⚽" s={34} /><T w="h" s={20} c={WH}>{m ? `${m} m off` : 'hit!'}</T></View></Pressable>; })}
    <At x={W / 2} y={y0 + rh * 3.15} w={W} h={60}><Pop key={sum}><Lab s={`loss = ${sum} m`} size={24} bg={YL} c={DK} /></Pop></At>{idle && !st && <Hand x={x0 + u} y={y0 + nx * rh} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="loss" k="cmp" size={18} o={['Me: 5 m', 'They: 2 m']} y="They: 2 m" ok="Less loss, better player." no="5 metres off is worse than 2!" on={() => { setSt(2); p(1); sfx('gem'); }} />}{st > 1 && <Go s="Train me!" c={YL} ink={DK} on={on} />}</>;
}
const LO = [12, 8, 5, 3, 1];
function Training({ g, W, H, p }: S) {
  const [n, setN] = useState(0), [t, setT] = useState(-1), [k, setK] = useState(0), run = useRun(), idle = useIdle(n + '|' + t, 3500), sm = H < 600, cx = W / 2, cy = H * (sm ? .5 : .46), r = Math.min(W * .3, H * .19), v = LO[n], end = n > 3, a = [2.4, .4, 4, 1.4, 5][n], z = t < 0 ? 1 : ez(t), bx = cx + Math.cos(a) * v / 12 * r * 1.35 * z, by = (H * .86) + (cy + Math.sin(a) * v / 12 * r * 1.1 - H * .86) * z;
  const go = () => { if (t >= 0 || end) return; sfx('whoosh'); setN(n + 1); setT(0); run(480, setT, () => { setT(-1); sfx('streak'); buzz('light'); setK(q => q + 1); p((n + 1) / 4); if (n === 3) { g.ok('loss', 'train', 'From 12 down to 1!'); g.prog(1); sfx('gem'); } }); };
  return <><Say hi={YL} s={end ? 'That’s all **training** is: try, look at the loss, get a bit better, repeat. Every AI learned like this.' : `Training: every shot gets a little better. The loss is **${v}**. Tap the button and push it **down**!`} />
    <Back W={W} H={H}>{[1, .66, .33].map((q, i) => <Circle key={i} cx={cx} cy={cy} r={r * q} fill={i % 2 ? '#fff' : '#E5533D'} opacity={.95} />)}<Rect x={18} y={cy - r} width={22} height={r * 2} rx={11} fill="#fff" opacity={.2} /><Rect x={18} y={cy + r - r * 2 * v / 12} width={22} height={r * 2 * v / 12} rx={11} fill={YL} /></Back><At x={bx} y={by} w={60} h={60} z={5}><Emo e="⚽" s={36} /></At><At x={48} y={cy - r - 20} w={90} h={30}><T w="h" s={16} c={YL}>loss {v}</T></At><Burst x={cx} y={cy} k={end ? k : 0} r={160} />
    {!end && <Go id="train" s="Practise!" c={YL} ink={DK} on={go} />}{idle && !end && <Hand x={W / 2} y={H - 48} />}{end && <Go s="Finish" c={YL} ink={DK} on={() => g.end()} />}</>;
}
const L = [Saves, Wide, Training];
