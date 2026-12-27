import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ellipse, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, Move, P, Pop, Say, Shake, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Ask, Lab, S, Stage } from '../w06/bits';

/* Sunday dinner with the framework family. Who's who, who said it, cousin JAX's three magic tricks, and what to check in the big pantry. */
const DK = '#4B2412', RD = '#D9432F', GN = '#2C8A4B', YL = '#FFCB45', BL = '#2F6FC0', PU = '#8344C9', OR = '#E8782B';
export const Dinner = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const FAM: { n: string; e: string; c: string; id: string; say: string }[] = [
  { n: 'TensorFlow', e: '👴', c: OR, id: 'tensorflow', say: 'I’m from Google. I’ve run apps on millions of phones for ten years.' },
  { n: 'Keras', e: '👩‍🍳', c: RD, id: 'keras', say: 'Stack, compile, fit. Three lines and dinner’s ready! I work with all of them.' },
  { n: 'PyTorch', e: '🧑‍🔬', c: BL, id: 'pytorch', say: 'Most researchers use me. You know me already!' },
  { n: 'JAX', e: '🧙', c: PU, id: 'jax', say: 'I turn functions into other functions. Watch my hands!' }];
/** Tap everyone at the table once. */
function Table2({ g, W, H, on, p }: S) {
  const [who, setWho] = useState(-1), [seen, setSeen] = useState<number[]>([]), sm = H < 600, cx = W / 2, cy = H * (sm ? .62 : .62), rx = W * .34, ry = H * .1, PO = [[cx - W * .3, cy - ry - (sm ? 4 : 14)], [cx + W * .3, cy - ry - (sm ? 4 : 14)], [cx - W * .22, cy + ry + (sm ? 6 : 24)], [cx + W * .22, cy + ry + (sm ? 6 : 24)]], idle = useIdle(seen.length, 4200), nx = [0, 1, 2, 3].find(i => !seen.includes(i)) ?? 0, done = seen.length > 3;
  const tap = (i: number) => { setWho(i); sfx((['select', 'match', 'tick', 'gem'] as const)[i]); if (!seen.includes(i)) { const n = [...seen, i]; setSeen(n); p(n.length / 4); } };
  return <><Say c={DK} hi={RD} s={who < 0 ? 'Sunday dinner at the **framework family**! Tap everybody and listen.' : `**${FAM[who].n}**: “${FAM[who].say}”`} size={sm ? 19 : 22} /><Back W={W} H={H}><Ellipse cx={cx} cy={cy + 10} rx={rx} ry={ry} fill="#8A4B22" /><Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" /></Back><At x={cx} y={cy - 4} w={W} h={70}><View style={{ flexDirection: 'row', gap: 6 }}><Emo e="🍝" s={sm ? 28 : 36} /><Emo e="🥗" s={sm ? 28 : 36} /><Emo e="🍞" s={sm ? 28 : 36} /></View></At>
    {FAM.map((f, i) => <Pressable key={f.n} testID={'fam-' + i} accessibilityRole="button" accessibilityLabel={f.n} onPress={() => tap(i)} style={{ position: 'absolute', left: PO[i][0] - 55, top: PO[i][1] - 42, width: 110, height: 84, alignItems: 'center', justifyContent: 'center' }}><Move kind="bob" ms={800 + i * 130} amt={who === i ? 7 : 0}><Emo e={f.e} s={sm ? 42 : 52} /></Move><View style={{ borderRadius: 10, backgroundColor: seen.includes(i) ? '#fff' : f.c, paddingHorizontal: 8, paddingVertical: 1 }}><T w="h" s={14.5} c={seen.includes(i) ? DK : '#fff'}>{f.n}</T></View></Pressable>)}{idle && !done && <Hand x={PO[nx][0]} y={PO[nx][1]} />}{done && <Go s="Who said that?" on={on} />}</>;
}
const QU: [string, number, string][] = [['“First compile, then fit!”', 1, 'The cook! Three lines and it’s ready.'], ['“I live on phones, and in big old company systems.”', 0, 'Think of the one from Google, ten years in business.'], ['“grad, vmap, jit. Abracadabra!”', 3, 'Who’s the magician?'], ['“Look into any research paper: there I am.”', 2, 'You used their tensors just a moment ago!']];
/** Somebody shouts from the kitchen: whose voice is it? */
function Voices({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [k, setK] = useState(0), [ok, setOk] = useState(-1), after = useAfter(), sm = H < 600, done = i > 3, q = QU[Math.min(i, 3)], idle = useIdle(i + '|' + k, 5000), cw = (W - 44) / 2, y0 = H * (sm ? .55 : .52), ch = sm ? 92 : 118;
  const tap = (j: number) => { if (done || ok >= 0) return; if (j !== q[1]) { setK(k + 1); g.no(q[1] === 2 ? 'tensorflow' : FAM[q[1]].id, 'vo' + i, q[2]); return; } setOk(j); sfx('match'); g.ok(q[1] === 2 ? 'tensorflow' : FAM[j].id, 'vo' + i, `That’s ${FAM[j].n}!`); p((i + 1) / 4); after(950, () => { setOk(-1); setI(i + 1); if (i === 3) sfx('gem'); }); };
  return <><Say c={DK} hi={RD} s={done ? 'One family: tensors, layers, loss, optimiser. **Know one, and you learn the next in a few days.**' : 'A voice from the kitchen! **Who** is it?'} />
    {!done && <At x={W / 2} y={H * (sm ? .39 : .37)} w={W} h={130}><Pop key={i} from="up"><View style={{ width: W - 56, borderRadius: 26, backgroundColor: '#fff', padding: sm ? 12 : 18 }}><T w="h" s={sm ? 18 : 21} c={DK} a="center">{q[0]}</T></View></Pop></At>}<Shake k={k} style={{ position: 'absolute', left: 16, top: y0, width: W - 32, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{FAM.map((f, j) => <Pressable key={f.n} testID={'who-' + j} accessibilityRole="button" accessibilityLabel={f.n} onPress={() => { sfx('tap'); tap(j); }} style={{ width: cw, height: ch, borderRadius: 24, backgroundColor: ok === j ? YL : '#fff', borderBottomWidth: 6, borderColor: '#0002', alignItems: 'center', justifyContent: 'center', opacity: done ? 0 : 1 }}><Emo e={f.e} s={sm ? 40 : 54} /><T w="h" s={16.5} c={DK}>{f.n}</T></Pressable>)}</Shake>{done && <At x={W / 2} y={H * .56} w={W} h={120}><Pop><View style={{ flexDirection: 'row' }}>{FAM.map(f => <Emo key={f.n} e={f.e} s={sm ? 50 : 62} />)}</View></Pop></At>}{idle && !done && k > 0 && <Hand x={16 + (q[1] % 2) * (cw + 12) + cw / 2} y={y0 + Math.floor(q[1] / 2) * (ch + 12) + ch / 2} />}<Burst x={W / 2} y={H * .5} k={done ? 1 : 0} />{done && <Go s="JAX does magic" on={on} />}</>;
}
const TR: { id: string; c: string; say: string; a: string; b: string; q: string; o: string[]; y: string; ok: string; no: string }[] = [
  { id: 'grad', c: RD, say: 'f(x) = x². Wave **grad** over it, and out comes its slope function.', a: 'f(3) = 9', b: 'grad(f)(3) = ?', q: 'The slope of x² is 2x. So what does `grad(f)(3)` give?', o: ['3', '6', '9'], y: '6', ok: '2 × 3 = 6', no: 'Slope of x² is 2x. And x is 3.' },
  { id: 'vmap', c: GN, say: 'f takes **one** number. Wave **vmap** over it, and it takes a whole row at once!', a: 'f(3) = 9', b: 'vmap(f)([1, 2, 3])', q: 'What comes out of `vmap(f)([1, 2, 3])`?', o: ['[1, 4, 9]', '36', '[2, 4, 6]'], y: '[1, 4, 9]', ok: 'Each one squared, no loop!', no: 'f squares each number by itself.' },
  { id: 'jit', c: BL, say: 'Same function, much hurry. Wave **jit**: it gets compiled for your chip.', a: '100 ms', b: 'jit(f): 4 ms', q: 'What changed after **jit**?', o: ['Only the speed', 'The result'], y: 'Only the speed', ok: 'Same answer, 25 times faster.', no: 'It’s still the same function!' }];
/** Three transformations of functions, waved with a real tap. */
function Tricks({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [w, setW] = useState(0), after = useAfter(), sm = H < 600, done = i > 2, q = TR[Math.min(i, 2)], y = H * (sm ? .5 : .47), idle = useIdle(i + '|' + w, 4300);
  const wave = () => { setW(1); sfx('combo'); buzz('medium'); p(i / 3 + .16); };
  return <><Say c={DK} hi={RD} s={done ? '**JAX** turns functions into functions, and you can stack the tricks: `jit(vmap(grad(f)))`. Lovely!' : w ? q.q : q.say} />
    <At x={W / 2} y={y} w={W} h={200}><View style={{ alignItems: 'center' }}><Emo e="🎩" s={sm ? 78 : 104} /><Pop key={i + '-' + w} from="up"><View style={{ borderRadius: 16, backgroundColor: w || done ? q.c : '#fff', paddingHorizontal: 18, paddingVertical: 10, marginTop: -8 }}><T w="mb" s={sm ? 18 : 21} c={w || done ? '#fff' : DK}>{done ? 'jit(vmap(grad(f)))' : w ? q.b : q.a}</T></View></Pop></View></At>
    {!w && !done && <Go id="wave" s={`Wave ${q.id}!`} c={q.c} on={wave} />}{idle && !w && !done && <Hand x={W / 2} y={H - 44} />}{w > 0 && !done && <Ask key={i} g={g} W={W} H={H} c="jax" k={'tr' + i} size={q.o[0].length > 8 ? 17 : 20} o={q.o} y={q.y} ok={q.ok} no={q.no} on={() => { p((i + 1) / 3); after(1000, () => { setW(0); setI(i + 1); if (i === 2) sfx('gem'); }); }} />}<Burst x={W / 2} y={y} k={i} />{done && <Go s="Into the pantry" on={on} />}</>;
}
const JR: { e: string; s: string; card: string[]; ok: boolean; no: string }[] = [
  { e: '🍯', s: 'super-model-9000', card: ['Licence: ???', 'Trained on: “stuff”'], ok: false, no: 'No licence, no idea what’s inside. Hands off!' },
  { e: '📷', s: 'photo-model', card: ['Licence: free to use', 'Trained on: 1M photos'], ok: true, no: '' },
  { e: '🍪', s: 'most-downloaded', card: ['Licence: study only', 'Trained on: web texts'], ok: false, no: 'Popular, but your shop may not use it!' }];
/** Read the label first. */
function Pantry({ g, W, H, p }: S) {
  const [st, setSt] = useState(0), [k, setK] = useState(0), sm = H < 600, y0 = H * (sm ? .35 : .32), rh = sm ? 78 : 104, idle = useIdle(st + '|' + k, 5000), after = useAfter();
  const tap = (i: number) => { if (st) return; if (!JR[i].ok) { setK(k + 1); g.no('model-hub', 'jar', JR[i].no); return; } setSt(1); sfx('match'); g.ok('model-hub', 'jar', 'Clear label, good for your shop!'); p(.6); };
  return <><Say c={DK} hi={RD} s={st > 1 ? 'A **model hub** has over a million ready models, one line of code away. Hugging Face is the biggest. Always read the card!' : st ? 'So what do you check first?' : 'A huge pantry full of ready-made models! Your **shop** needs one that sorts photos. Which jar?'} />
    <Shake k={k} style={{ position: 'absolute', left: 18, top: y0, width: W - 36, gap: 8 }}>{JR.map((j, i) => <Pressable key={j.s} testID={'jar-' + i} accessibilityRole="button" accessibilityLabel={j.s} onPress={() => { sfx('tap'); tap(i); }} style={{ height: rh, borderRadius: 22, backgroundColor: st && j.ok ? YL : '#fff', borderBottomWidth: 6, borderColor: '#0002', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 12, opacity: st && !j.ok ? .45 : 1 }}><Emo e={j.e} s={sm ? 36 : 48} /><View style={{ flex: 1 }}><T w="mb" s={15} c={DK}>{j.s}</T>{j.card.map(c => <T key={c} w="b" s={sm ? 13.5 : 15} c="#8A6A55">{c}</T>)}</View></Pressable>)}</Shake>
    {idle && !st && k > 0 && <Hand x={W * .7} y={y0 + rh * 1.5 + 8} />}{st === 1 && <Ask g={g} W={W} H={H} c="model-hub" k="chk" size={15.5} o={['Licence and model card', 'How long its name is']} y="Licence and model card" ok="What’s inside, and may I use it?" no="super-model-9000 had a great name …" on={() => { after(100, () => setSt(2)); p(1); sfx('chest'); }} />}<Burst x={W / 2} y={y0 + rh * 1.5} k={st > 1 ? 1 : 0} r={150} n={22} />{st > 1 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Table2, Voices, Tricks, Pantry];
