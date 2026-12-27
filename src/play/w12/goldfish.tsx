import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Circle, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, Move, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Ask, Lab, S, Stage } from '../w06/bits';
import { COLS, Tok, lay } from './bits';

/* A goldfish that remembers one word, an album that stays empty, and doors that show how confused you are. */
const DK = '#123A4A', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Goldfish = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const TX = 'the cat sat on the sofa . the cat sat on the dog . the dog saw the cat .'.split(' ');
/** what follows w in the text, with counts */
const after1 = (w: string) => { const m: Record<string, number> = {}; TX.forEach((t, i) => { if (t === w && TX[i + 1]) m[TX[i + 1]] = (m[TX[i + 1]] ?? 0) + 1; }); return m; };
function Bigram({ g, W, H, on, p }: S) {
  const [out, setOut] = useState(['the']), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, cur = out[out.length - 1], m = useMemo(() => after1(cur), [cur]), op = [...new Set([...Object.keys(m).filter(x => x !== '.'), 'sofa', 'saw', 'on'])].slice(0, 3).sort(), best = Math.max(...Object.values(m)), LT = lay(TX, W / 2, H * (sm ? .35 : .32), W - 16, sm ? 13 : 15, { gap: 3, pad: 4, line: sm ? 28 : 32 }), LO = lay(out, W / 2 + 40, H * (sm ? .6 : .56), W - 120, 14, { gap: 3, pad: 5, line: 27 }), idle = useIdle(out.length, 3200), yo = H - (sm ? 50 : 62), done = out.length > 8;
  const tap = (s: string) => { if (st || done) return; const c = m[s] ?? 0; if (c < best) { g.no('language-model', 'bg' + cur, c ? `“${cur} ${s}” appears ${c}×. Something else follows more often!` : `“${s}” never comes after “${cur}”.`); return; } const n = [...out, s]; setOut(n); sfx(n.length === 6 ? 'gem' : 'match'); buzz('light'); p(n.length * .09); if (n.length === 9) { g.pop('Going in circles!'); g.ok('language-model', 'bg', 'You predicted like a real language model.'); after(1700, () => setSt(1)); } };
  return <><Back W={W} H={H}><Circle cx={46} cy={H * (sm ? .65 : .62)} r={36} fill="#BFE6F5" stroke="#fff" strokeWidth={5} /></Back><At x={46} y={H * (sm ? .65 : .62)} w={60} h={50}><Move kind="sway" amt={5}><Emo e="🐠" s={34} /></Move></At>
    {TX.map((s, i) => <Tok key={i} s={s} {...LT[i]} h={sm ? 25 : 28} size={sm ? 13 : 15} r={8} c={s === cur && !done ? YL : TX[i - 1] === cur && s !== '.' && !done ? '#B8E6A6' : '#ffffffaa'} b="#0001" />)}{out.map((s, i) => <Tok key={'o' + i} s={s} {...LO[i]} h={24} size={14} r={8} pop={i === out.length - 1} c={i === out.length - 1 ? YL : '#fff'} b="#0001" />)}
    <Say c={DK} hi={RD} s={st > 1 ? 'A model that gives chances for the next token is a **language model**. Every chatbot does just this!' : st ? 'Round and round! Why does it lose the thread?' : `What follows “**${cur}**” most often in the text above? Predict the next word!`} />
    {!st && !done && op.map((s, i) => <Tok key={s} s={s} id={'nw-' + s} on={() => tap(s)} x={W * (.2 + i * .3)} y={yo} w={W * .27} h={54} size={19} c={BL} ink="#fff" />)}{idle && !st && !done && <Hand x={W * (.2 + op.findIndex(s => m[s] === best) * .3)} y={yo} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="language-model" k="loop" o={['It read too much', 'It sees one word back']} size={W < 350 ? 12.5 : 14.5} y="It sees one word back" ok="The memory of a goldfish." no="It read only 3 sentences!" on={() => { p(1); sfx('win'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="More memory!" on={on} />}</>;
}
const V = [...new Set(TX)].length, seen = [1, 2, 3, 4].map(n => new Set(TX.map((_, i) => TX.slice(i, i + n)).filter(q => q.length === n).map(q => q.join(' '))).size);
/** All combinations of n words next to the ones that really occur in the text. */
function Album({ g, W, H, on, p }: S) {
  const [n, setN] = useState(1), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, tot = V ** n, side = Math.ceil(Math.sqrt(tot)), z = Math.min(W * .74, H * .36), sd = side, c = z / sd, x0 = W / 2 - z / 2, y0 = H * (sm ? .34 : .31), d = useMemo(() => { const N = V ** n, k = seen[n - 1]; let s = ''; for (let i = 0; i < k; i++) { const j = (i * 397 + 5) % N; s += `M${x0 + (j % sd) * c} ${y0 + Math.floor(j / sd) * c}h${c - .8}v${c - .8}h${-(c - .8)}z`; } return s; }, [n, x0, y0, c, sd]);
  return <><Back W={W} H={H}><Rect x={x0 - 6} y={y0 - 6} width={z + 12} height={z + 12} rx={12} fill="#fff" />{n < 4 && Array.from({ length: sd }, (_, i) => <Path key={i} d={`M${x0 + i * c} ${y0}v${z}M${x0} ${y0 + i * c}h${z}`} stroke="#DCEBF0" strokeWidth={1} />)}<Path d={d} fill={GN} /></Back>
    <At x={W / 2} y={y0 + z + 32} w={W} h={46}><Lab s={`${n} ${n > 1 ? 'words' : 'word'}: ${tot.toLocaleString('en')} combinations`} size={16} /><T w="b" s={14} c={GN}>{seen[n - 1]} seen = {(seen[n - 1] / tot * 100).toFixed(n > 3 ? 1 : 0)}%</T></At>
    <Say c={DK} hi={RD} s={st > 1 ? 'Looking back n − 1 words is an **n-gram** model. Long combinations almost never appear: the **sparsity problem**.' : st ? '“purple elephant dances” is on no page. What chance does a counting model give it?' : n > 3 ? `**Empty!** ${side} × ${side} squares, and hardly one is ever filled.` : `An album with a square for every combination of **${n}** ${n > 1 ? 'words' : 'word'}. Green: seen in our text. Remember more words?`} />
    {!st && n < 4 && <Go id="more" s={`Remember ${n + 1} words`} c={BL} on={() => { setN(n + 1); p(n * .2); sfx('whoosh'); buzz('light'); }} />}{!st && n > 3 && <Go id="nxt" s="Oh dear" on={() => { g.ok('n-gram', 'album', 'More memory, emptier album.'); setSt(1); }} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="sparsity-problem" k="zero" o={['Zero', 'One third', '100%']} size={15} y="Zero" ok="Never seen means impossible for it." no="It only knows what it has counted." on={() => { p(1); sfx('correct4'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="How confused are you?" on={on} />}</>;
}
const DOOR: [string, number][] = [['Good …', 5], ['Happy birth…', 1], ['I bought a …', 9]];
/** Perplexity: as many doors as you hesitate between. */
function Doors({ g, W, H, p }: S) {
  const [done, setDone] = useState<number[]>([]), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, y0 = H * (sm ? .39 : .36), dy = H * (sm ? .13 : .13), order = [1, 0, 2], nx = order.find(i => !done.includes(i)), idle = useIdle(done.length, 3000);
  const tap = (i: number) => { if (st || done.includes(i)) return; if (i !== nx) { g.no('perplexity', 'door' + done.length, 'Here you’d have to choose between more doors!'); return; } const n = [...done, i]; setDone(n); sfx((['correct1', 'correct2', 'win'] as const)[n.length - 1]); buzz('light'); p(n.length * .2); if (n.length === 3) { g.ok('perplexity', 'doors', 'From crystal clear to clueless!'); after(1200, () => setSt(1)); } };
  return <>{DOOR.map(([s, n], i) => <React.Fragment key={s}><Tok s={s} id={'dr-' + i} on={() => tap(i)} x={W * .24} y={y0 + i * dy} w={W * .42} h={50} size={W < 350 ? 15 : 17} c={done.includes(i) ? '#8FE3B4' : '#fff'} /><View style={{ position: 'absolute', left: W * .48, right: 8, top: y0 + i * dy - 22, height: 44, flexDirection: 'row', gap: 2, alignItems: 'center' }}>{Array.from({ length: n }, (_, j) => <Emo key={j} e="🚪" s={W < 350 ? 11 : 15} />)}{done.includes(i) && <Pop><T w="mb" s={18} c={RD}> {n}</T></Pop>}</View></React.Fragment>)}
    <Say c={DK} hi={RD} s={st > 1 ? '**Perplexity**: as unsure as if choosing between that many doors. Lower is better!' : st ? 'Model A has perplexity 25, model B has 60. Which one predicts **better**?' : 'Behind each door is a word that could follow. Tap from **sure** to **clueless**!'} />{idle && !st && nx !== undefined && <Hand x={W * .24} y={y0 + nx * dy} />}
    {st > 0 && <At x={W / 2} y={y0 + 3 * dy - 6} w={W} h={50}><View style={{ flexDirection: 'row', gap: 20 }}><Lab s="A: 25 doors" size={16} bg={COLS[2]} /><Lab s="B: 60 doors" size={16} bg={COLS[0]} /></View></At>}
    {st === 1 && <Ask g={g} W={W} H={H} c="perplexity" k="ab" o={['Model A', 'Model B']} y="Model A" ok="Fewer doors, less confusion." no="More doors, more confusion!" on={() => { p(1); sfx('win'); after(600, () => setSt(2)); }} />}<Burst x={W / 2} y={H / 2} k={st > 1 ? 1 : 0} c={[YL, RD, BL, GN]} r={150} n={22} />{st > 1 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Bigram, Album, Doors];
