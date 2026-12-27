import React, { useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Rect } from 'react-native-svg';
import { At, Back, Burst, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Touch } from '../../labs/core';
import { Ask, Lab, S, Stage } from '../w06/bits';
import { Grid, Pix, map2, paint } from './pics';

/* A craft table for mean practice pictures: cut a dog into a cat, pull the change machine, and ask three mirrors. */
const DK = '#3A1C46', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Scissors = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
type C3 = [Grid, Grid, Grid];
const N = 24;
/** Drag open a window: real pixels of the dog go into the cat, the label follows the area. */
function Cut({ g, W, H, on, p }: S) {
  const cat = useMemo(() => paint('cat', N), []), dog = useMemo(() => paint('dog', N), []), [b, setB] = useState<number[] | null>(null), [st, setSt] = useState(0), [k, setK] = useState(0), s0 = useRef([0, 0]), after = useAfter(), sm = H < 600, w = Math.min(W * .7, H * (sm ? .36 : .38)), x0 = W / 2 - w / 2, y0 = H * (sm ? .34 : .29), c = w / N, idle = useIdle(`${b}|${k}`, 3000);
  const r = b ? [Math.min(b[0], b[2]), Math.min(b[1], b[3]), Math.max(b[0], b[2]) + 1, Math.max(b[1], b[3]) + 1] : [0, 0, 0, 0], area = (r[2] - r[0]) * (r[3] - r[1]) / (N * N), pc = Math.round(area * 100), key = r.join(), pic = useMemo(() => cat.map((q, j) => map2(q, (v, y, x) => (x >= r[0] && x < r[2] && y >= r[1] && y < r[3] ? dog[j][y][x] : v))) as C3, [key]);
  const at = (x: number, y: number, s: boolean) => { if (st) return; const u = Math.max(0, Math.min(N - 1, Math.floor((x - x0) / c))), v = Math.max(0, Math.min(N - 1, Math.floor((y - y0) / c))); if (s) { s0.current = [u, v]; setB([u, v, u, v]); sfx('tap'); } else setB([s0.current[0], s0.current[1], u, v]); };
  const end = () => { if (st || !b || pc < 2) return; if (Math.abs(pc - 25) <= 5) { setSt(1); sfx('win'); buzz('ok'); g.ok('cutmix', 'cut', 'A quarter dog. Creepy!'); p(.6); after(1300, () => setSt(2)); } else { setK(k + 1); g.tip(pc < 20 ? `Only ${pc}% dog. Drag a bigger window!` : `${pc}% dog is too much. A smaller window!`); } };
  return <><Back W={W} H={H}><Rect x={x0 - 8} y={y0 - 8} width={w + 16} height={w + 16} rx={10} fill="#fff" /><Pix rgb={pic} x={x0} y={y0} w={w} />{b && <Rect x={x0 + r[0] * c} y={y0 + r[1] * c} width={(r[2] - r[0]) * c} height={(r[3] - r[1]) * c} fill="none" stroke={RD} strokeWidth={4} strokeDasharray="8 6" />}<Rect x={x0} y={y0 + w + (sm ? 16 : 26)} width={w} height={26} rx={13} fill="#F2A33C" /><Rect x={x0 + w * (1 - area)} y={y0 + w + (sm ? 16 : 26)} width={w * area} height={26} rx={area > .08 ? 13 : 3} fill="#8A5A34" /></Back>
    <Say c={DK} hi={RD} s={st > 2 ? '**CutMix**: paste a piece of one picture into another, and mix the labels in the same way.' : st === 2 ? 'A quarter of the picture is dog, the rest is cat. How much “cat” is in the **label**?' : 'Drag open a window in the cat: the **dog** appears! Make the picture about **a quarter** dog.'} />
    {!st && <Touch onAt={at} onEnd={end} />}<At x={W / 2} y={y0 + w + (sm ? 58 : 76)} w={W} h={30}><T w="h" s={16} c={DK}>{`🐱 ${st > 1 && st < 3 ? '?' : 100 - pc}%     🐶 ${pc}%`}</T></At>{idle && !st && <Hand x={x0 + w * .3} y={y0 + w * .3} dx={w * .5} dy={w * .5} />}
    {st === 2 && <Ask g={g} W={W} H={H} c="cutmix" k="lab" o={['100%', '75%', '25%']} y="75%" ok="The label follows the area." no="Everything that isn’t dog." on={() => { p(1); sfx('gem'); after(600, () => setSt(3)); }} />}{st > 2 && <Go s="The change machine" on={on} />}</>;
}
const OPS: [string, string, (q: C3) => C3][] = [
  ['↔️', 'mirror', q => q.map(m => m.map(r => r.slice().reverse())) as C3], ['🌙', 'darker', q => q.map(m => map2(m, v => v * .45)) as C3], ['🙃', 'upside down', q => q.map(m => m.slice().reverse()) as C3],
  ['🎞️', 'negative', q => q.map(m => map2(m, v => 1 - v)) as C3], ['➡️', 'shifted', q => q.map(m => map2(m, (_, r, c) => (c < 6 ? .5 : m[r][c - 6]))) as C3], ['🧱', 'blocky', q => q.map(m => map2(m, (_, r, c) => m[Math.floor(r / 3) * 3 + 1][Math.floor(c / 3) * 3 + 1])) as C3],
  ['📐', 'slanted', q => q.map(m => map2(m, (_, r, c) => m[r][Math.max(0, Math.min(N - 1, c + Math.round((r - 12) * .5)))])) as C3], ['🎨', 'swapped', q => [q[2], q[0], q[1]]]];
const PULL = [[0, 1], [6, 7], [2, 5]];
/** RandAugment, for real: two random changes per pull. */
function Slot({ g, W, H, on, p }: S) {
  const cat = useMemo(() => paint('cat', N), []), [n, setN] = useState(0), [spin, setSpin] = useState(false), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, w = Math.min(W * .56, H * (sm ? .3 : .33)), y0 = H * (sm ? .33 : .28), idle = useIdle(n, 2500), two = n ? PULL[n - 1] : null, pic = useMemo(() => (two ? OPS[two[1]][2](OPS[two[0]][2](cat)) : cat), [cat, two]);
  const pull = () => { if (spin || st) return; setSpin(true); sfx('whoosh'); buzz('medium'); after(600, () => { setSpin(false); setN(n + 1); sfx((['correct2', 'correct3', 'win'] as const)[n]); p((n + 1) * .18); if (n === 2) after(1600, () => setSt(1)); }); };
  return <><Back W={W} H={H}><Rect x={W / 2 - w / 2 - 14} y={y0 - 14} width={w + 28} height={w + (sm ? 84 : 104)} rx={24} fill={RD} />{!spin && <Pix rgb={pic} x={W / 2 - w / 2} y={y0} w={w} />}</Back>
    <Say c={DK} hi={RD} s={st > 1 ? 'Pick random changes, tune just two settings: **RandAugment**. Practice pictures never run out!' : st ? 'It knows **14** kinds of changes and always picks 2. How many settings must **you** tune?' : n ? 'Always a cat, and never the same picture! Pull again!' : 'The change machine picks **2 random changes** for every picture. Pull the lever three times!'} />
    <At x={W / 2} y={y0 + w + (sm ? 36 : 44)} w={w + 20} h={60}><View style={{ flexDirection: 'row', gap: 10 }}>{[0, 1].map(j => <View key={j} style={{ width: w * .46, height: sm ? 50 : 62, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Pop key={`${n}${spin}`} d={j * 150}><View style={{ alignItems: 'center' }}><T w="r" s={sm ? 19 : 24}>{spin ? '❓' : two ? OPS[two[j]][0] : '🎰'}</T><T w="h" s={W < 350 ? 11.5 : 13} c={DK}>{spin || !two ? ' ' : OPS[two[j]][1]}</T></View></Pop></View>)}</View></At>
    {!st && <Go id="lever" s={n ? 'Pull again' : 'Pull the lever'} on={pull} c={BL} />}{idle && !st && !spin && n < 3 && <Hand x={W / 2} y={H - 44} />}{st === 1 && <Ask g={g} W={W} H={H} c="randaugment" k="set" o={['14', '2', '28']} y="2" ok="How many changes, and how strong." no="No more choosing among 14 by hand!" on={() => { p(1); sfx('gem'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="Ask the mirrors" on={on} />}</>;
}
const VIEW: [string, number, number][] = [['as it is', 60, 0], ['mirrored', 80, 1], ['closer', 85, 2]];
/** One picture, three looks, one average. */
function Mirrors2({ g, W, H, p }: S) {
  const [got, setGot] = useState<number[]>([]), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, z = Math.min((W - 44) / 3, H * .2), y0 = H * (sm ? .36 : .31), idle = useIdle(got.length, 2500), nx = [0, 1, 2].find(i => !got.includes(i)), pics = useMemo(() => [paint('cat', N, { dark: .5, x: .16 }), paint('cat', N, { dark: .5, x: .16, flip: true }), paint('cat', N, { dark: .5, x: .06, s: 1.35 })], []);
  const flipped = useMemo(() => pics.map((q, i) => (i === 1 ? (pics[0].map(m => m.map(r => r.slice().reverse())) as C3) : q)), [pics]);
  const tap = (i: number) => { if (st || got.includes(i)) return; const n = [...got, i]; setGot(n); sfx((['correct1', 'correct2', 'correct3'] as const)[n.length - 1]); buzz('light'); p(n.length * .15); if (n.length === 3) after(900, () => setSt(1)); }, big = st > 1;
  return <><Back W={W} H={H}>{flipped.map((q, i) => <React.Fragment key={i}><Rect x={13 + i * (z + 9) + (W - 44 - 3 * z) / 2 - 4} y={y0 - 4} width={z + 8} height={z + 8} rx={8} fill={got.includes(i) ? GN : '#fff'} /><Pix rgb={q} x={13 + i * (z + 9) + (W - 44 - 3 * z) / 2} y={y0} w={z} /></React.Fragment>)}</Back>
    <Say c={DK} hi={RD} s={st > 2 ? 'Several looks at one picture, answers averaged: **test-time augmentation**. A bit better, but slower.' : st === 2 ? 'What does it **cost** to look 4 times instead of once?' : st ? 'Cat with 60%, 80% and 85%. What does the **average** say?' : 'A dark photo, the exam counts! Let the network look **three times** at it. Tap each view!'} />
    {VIEW.map(([s, v], i) => { const x = 13 + i * (z + 9) + (W - 44 - 3 * z) / 2; return <Pressable key={s} testID={'view-' + i} accessibilityRole="button" accessibilityLabel={s} onPress={() => tap(i)} style={{ position: 'absolute', left: x, top: y0, width: z, height: z + 74, alignItems: 'center', justifyContent: 'flex-end', zIndex: 8 }}><T w="h" s={14} c={DK}>{s}</T><View style={{ height: 36, justifyContent: 'center' }}>{got.includes(i) ? <Pop><Lab s={`🐱 ${v}%`} size={W < 350 ? 14 : 16} /></Pop> : <T w="h" s={18} c="#A78BB3">?</T>}</View></Pressable>; })}
    {big && <At x={W / 2} y={y0 + z + (sm ? 116 : 140)} w={W} h={60}><Pop><Lab s="together: 75% cat" size={21} bg={GN} c="#fff" /></Pop></At>}{idle && !st && nx !== undefined && <Hand x={13 + nx * (z + 9) + z / 2} y={y0 + z / 2} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="test-time-augmentation" k="mean" o={['225%', '75%', '85%']} y="75%" ok="225 ÷ 3" no="Add them, then divide by 3." on={() => { p(.7); sfx('match'); after(700, () => setSt(2)); }} />}{st === 2 && <Ask key="cost" g={g} W={W} H={H} c="test-time-augmentation" k="cost" o={['4 times the computing', '4 times the training']} size={W < 350 ? 13 : 15} y="4 times the computing" ok="Every look goes through the network." no="Training is long over!" on={() => { p(1); sfx('win'); after(600, () => setSt(3)); }} />}<Burst x={W / 2} y={H / 2} k={st > 2 ? 1 : 0} c={[YL, RD, BL, GN]} r={150} n={22} />{st > 2 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Cut, Slot, Mirrors2];
