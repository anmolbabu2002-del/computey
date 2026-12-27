import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Go, Hand, Move, P, Pop, Say, Shake, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Touch } from '../../labs/core';
import { Ask, Lab, S, Stage, rnd } from '../w06/bits';
import { COLS, Tok } from './bits';

/* Words tipped into a bag, pulled out and stacked; then a sieve that lets every boring word fall through. */
const DK = '#40301A', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Sieve = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const DOC = ['good', 'good', 'film'], VC = ['good', 'film', 'bad'];
/** counts how often a stroke changes direction */
const useShake = (hit: (n: number) => void) => { const q = useRef({ x: 0, d: 0, n: 0 }); return (x: number, _: number, s: boolean) => { const r = q.current; if (s) { r.x = x; r.d = 0; return; } const dx = x - r.x; if (Math.abs(dx) > 26) { const d = Math.sign(dx); if (d !== r.d) { r.d = d; r.n++; hit(r.n); } r.x = x; } }; };
function Bag({ g, W, H, on, p }: S) {
  const [n, setN] = useState(0), [out, setOut] = useState<number[]>([]), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, R = useRef(rnd(4)).current, pos = useRef(DOC.map((_, i) => [W * (.3 + i * .2), 0])).current, yb = H * (sm ? .42 : .37), shaken = n > 4, idle = useIdle(`${n}|${out.length}|${st}`, 2600), cy = H * (sm ? .74 : .68), cnt = VC.map(v => out.filter(i => DOC[i] === v).length);
  const at = useShake(k => { if (st || shaken) return; setN(k); DOC.forEach((_, i) => { pos[i] = [W * (.28 + ((i * 2 + k) % 3) * .22) + R() * 14, (R() - .5) * 40]; }); sfx('tick'); buzz('light'); if (k === 5) { sfx('match'); p(.15); } });
  const pull = (i: number) => { if (!shaken || out.includes(i) || st) return; const o = [...out, i]; setOut(o); sfx((['correct1', 'correct2', 'correct3'] as const)[o.length - 1]); buzz('light'); p(.15 + o.length * .15); if (o.length === 3) { g.pop('[2, 1, 0]'); after(1500, () => setSt(1)); } };
  return <><Back W={W} H={H}><Path d={`M${W * .2} ${yb - 56}Q${W / 2} ${yb - 40} ${W * .8} ${yb - 56}L${W * .87} ${yb + 60}Q${W / 2} ${yb + 100} ${W * .13} ${yb + 60}Z`} fill="#D9A765" /><Ellipse cx={W / 2} cy={yb - 54} rx={W * .3} ry={9} fill="#A8773A" />{!st && VC.map((_, i) => <Rect key={i} x={W * (.08 + i * .3)} y={cy + 34} width={W * .24} height={6} rx={3} fill={DK} />)}</Back>
    {!st && <Touch onAt={at} dis={shaken} />}{DOC.map((s, i) => !out.includes(i) && !st && <Tok key={i} s={s} id={'w-' + i} on={shaken ? () => pull(i) : undefined} x={pos[i][0]} y={yb + 14 + pos[i][1]} w={W * .21} h={40} c={COLS[VC.indexOf(s)]} z={8} />)}
    {st > 0 && ['dog', 'bites', 'man'].map((s, i) => <Tok key={s} s={s} x={W * (.28 + ((i * 2) % 3) * .22)} y={yb + (i === 1 ? -4 : 22)} w={W * .21} c={COLS[i]} />)}
    {!st && VC.map((s, i) => <React.Fragment key={s}>{Array.from({ length: cnt[i] }, (_, j) => <Tok key={j} s={s} pop x={W * (.2 + i * .3)} y={cy + 16 - j * 32} w={W * .22} h={30} size={15} c={COLS[i]} />)}<At x={W * (.2 + i * .3)} y={cy + 60} w={W * .3} h={44}><T w="h" s={15} c={DK}>{s}</T><T w="mb" s={20} c={RD}>{cnt[i]}</T></At></React.Fragment>)}
    {st > 0 && <At x={W / 2} y={cy - 6} w={W} h={70}><Lab s="Dog bites man." size={18} /><View style={{ height: 6 }} /><Lab s="Man bites dog." size={18} /></At>}
    <Say c={DK} hi={RD} s={st > 1 ? 'A **bag of words** keeps the counts and forgets the order. Crude, but great for sorting topics!' : st ? 'Two very different news stories, both tipped into a bag. What does the bag see?' : shaken ? 'The order is gone! Now pull the words out and **stack** equal ones.' : '“good good film” goes into the bag. **Shake it** left and right!'} />
    {idle && !st && (shaken ? <Hand {...(() => { const i = DOC.findIndex((_, j) => !out.includes(j)); return { x: pos[Math.max(0, i)][0], y: yb + 14 + pos[Math.max(0, i)][1] }; })()} /> : <Hand x={W * .3} y={yb + 20} dx={W * .4} />)}
    {st === 1 && <Ask g={g} W={W} H={H} c="bag-of-words" k="dog" o={['Two different stories', 'Twice the same']} size={W < 350 ? 12.5 : 14.5} y="Twice the same" ok="Same words, same bag." no="Count the words in both!" on={() => { p(1); sfx('win'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="Get the sieve" on={on} />}</>;
}
const ART: [string, number, number][] = [['the', 9, 1000], ['honeycomb', 3, 10], ['and', 6, 1000], ['flower', 2, 100], ['of', 5, 1000], ['bee', 3, 40]], tfidf = ART.map(([, tf, df]) => tf * Math.log10(1000 / df));
/** Tile size: first how often it is here, after sieving that times how rare it is elsewhere. */
function Sift({ g, W, H, on, p }: S) {
  const [n, setN] = useState(0), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, k = Math.min(1, n / 7), y0 = H * (sm ? .38 : .34), idle = useIdle(`${n}|${st}`, 2600), SP = [[.3, .02], [.63, .09], [.24, .13], [.7, 0], [.44, .2], [.76, .19]];
  const at = useShake(q => { if (st || q > 7) return; setN(q); sfx('tick'); buzz('light'); p(q * .07); if (q === 7) { sfx('win'); g.pop('Sifted!'); after(1300, () => setSt(1)); } });
  return <><Back W={W} H={H}><Rect x={W * .06} y={y0 - 34} width={W * .88} height={H * .2 + 74} rx={24} fill="#E9D9BB" stroke="#A8773A" strokeWidth={7} />{Array.from({ length: 40 }, (_, i) => <Circle key={i} cx={W * .12 + (i % 10) * W * .085} cy={y0 - 12 + Math.floor(i / 10) * (H * .2 + 30) / 3.4} r={3.5} fill="#C9B083" />)}</Back>
    <Shake k={n} amt={9} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>{ART.map(([s, tf], i) => { const w0 = tf / 9, w1 = tfidf[i] / Math.max(...tfidf), v = w0 + (w1 - w0) * k, z = 9 + v * (sm ? 17 : 22); return tfidf[i] < .1 && k === 1 ? null : <Tok key={s} s={s} x={W * SP[i][0]} y={y0 + H * SP[i][1]} w={s.length * z * .62 + 18} h={z * 1.9} size={z} c={tfidf[i] < .1 ? '#fff' : COLS[i]} o={tfidf[i] < .1 ? 1 - k * .7 : 1} />; })}</Shake>
    {k === 1 && ['the', 'and', 'of'].map((s, i) => <At key={s} x={W * (.28 + i * .22)} y={y0 + H * .2 + (sm ? 66 : 84)} w={70} h={34}><Pop from="down"><Move kind="bob" amt={2}><T w="h" s={17} c="#A08F70">{s}</T></Move></Pop></At>)}{!st && <Touch onAt={at} />}
    <Say c={DK} hi={RD} s={st > 1 ? '**Stop words** like “the” are everywhere and say little. Old systems threw them all away.' : st ? 'Look what fell through! What do “the”, “and”, “of” have in common?' : 'An article about bees: the more often, the bigger. “the” wins?! **Shake the sieve** left and right!'} />
    {idle && !st && <Hand x={W * .3} y={y0 + 60} dx={W * .4} />}{st === 1 && <Ask g={g} W={W} H={H} c="stop-words" k="stop" o={['Frequent and empty', 'Rare and precious']} size={W < 350 ? 13 : 15} y="Frequent and empty" ok="They’re in every single text." no="They were the biggest at first!" on={() => { p(1); sfx('gem'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="How does the sieve know?" on={on} />}</>;
}
/** log10 = count the zeros. */
function Zeros({ g, W, H, p }: S) {
  const [st, setSt] = useState(0), after = useAfter(), sm = H < 600, y = H * (sm ? .42 : .38), df = st ? 1000 : 10, r = 1000 / df;
  return <><Back W={W} H={H}>{Array.from({ length: 200 }, (_, i) => { const w = (W - 40) / 25; return <Rect key={i} x={20 + (i % 25) * w} y={y - 30 + Math.floor(i / 25) * w} width={w - 2} height={w - 2} rx={2} fill={st ? '#F0A04B' : i === 61 || i === 143 ? RD : '#E3D3B4'} />; })}</Back>
    <At x={W / 2} y={y + (W - 40) / 25 * 8 - 14} w={W} h={26}><T w="b" s={13} c={DK}>{st ? 'each square: 5 texts. “the” is in all 1,000' : 'each square: 5 texts. “volcano” is in only 10'}</T></At>
    <At x={W / 2} y={H * (sm ? .74 : .7)} w={W} h={90}><T w="mb" s={W < 350 ? 19 : 23} c={DK}>1000 ÷ {df} = {r}</T>{st > 1 && <Pop><T w="mb" s={W < 350 ? 16 : 19} c={GN} a="center">honeycomb: 3 × 2 = 6</T><T w="mb" s={W < 350 ? 16 : 19} c={RD} a="center">the: 9 × 0 = 0</T></Pop>}</At>
    <Say c={DK} hi={RD} s={st > 1 ? '**TF-IDF** = how often here × how rare elsewhere. Rare and frequent here: gold!' : st ? '“the” is in **all** 1,000 texts: 1000 ÷ 1000 = 1. How many zeros now?' : 'The sieve counts **zeros**: 1,000 texts, “volcano” is in 10. How many zeros does 1000 ÷ 10 have?'} />
    {st < 2 && <Ask key={st} g={g} W={W} H={H} c="tf-idf" k={st ? 'the' : 'vol'} o={st ? ['0', '1', '3'] : ['1', '2', '3']} y={st ? '0' : '2'} ok={st ? 'Times 0: it vanishes!' : '100 has two. log₁₀(100) = 2.'} no={st ? 'The number 1 has none!' : 'Count the zeros in 100.'} on={() => { p((st + 1) / 2); sfx(st ? 'win' : 'correct3'); after(700, () => setSt(st + 1)); }} />}
    <Burst x={W / 2} y={H / 2} k={st > 1 ? 1 : 0} c={[YL, RD, BL, GN]} r={150} n={22} />{st > 1 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Bag, Sift, Zeros];
