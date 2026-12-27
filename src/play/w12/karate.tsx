import React, { useState } from 'react';
import { Pressable } from 'react-native';
import { Circle, Line, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Touch } from '../../labs/core';
import { Ask, Lab, S, Stage } from '../w06/bits';
import { COLS, Tok, lay } from './bits';

/* Karate chops through long words, a guest list with numbers, and a word nobody has ever seen. */
const DK = '#3A1C1C', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Karate = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const WD: [string, number[], string][] = [['unbreakable', [2, 7], '“un” and “able” sit in thousands of words!'], ['replaying', [2, 6], 're · play · ing. Pieces with meaning!']];
/** Swipe down between two letters: a real cut at that spot. */
function Chop({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [cut, setCut] = useState<number[]>([]), [sw, setSw] = useState<number[] | null>(null), after = useAfter(), sm = H < 600, done = i >= WD.length, [w, ok, msg] = WD[Math.min(i, 1)], z = Math.min((W - 30) / 13, 34), y = H * (sm ? .56 : .5), gx = (k: number) => cut.filter(c => c <= k).length * 14, tot = w.length * z + cut.length * 14, x0 = W / 2 - tot / 2, bx = (k: number) => x0 + k * z + cut.filter(c => c < k).length * 14 + (cut.includes(k) ? 7 : 0), idle = useIdle(`${i}|${cut.length}`, 2600), nx = ok.find(k => !cut.includes(k)) ?? 0;
  const at = (x: number, yy: number, s: boolean) => { if (done) return; if (s) { setSw([x, yy, x, yy]); return; } setSw(v => (v ? [v[0], v[1], x, yy] : v)); }, end = () => { const v = sw; setSw(null); if (!v || done) return; if (Math.abs(v[3] - v[1]) < z || Math.min(v[1], v[3]) > y + z * .6 || Math.max(v[1], v[3]) < y - z * .6) { g.tip('Strike down, right through the word!'); return; } const x = (v[0] + v[2]) / 2; let k = 1; for (let j = 1; j < w.length; j++) if (Math.abs(bx(j) - x) < Math.abs(bx(k) - x)) k = j; if (cut.includes(k)) return; if (!ok.includes(k)) { sfx('hit'); g.no('token', 'chop' + i, `“${w.slice(0, k)}” and “${w.slice(k)}”? Cut into sensible pieces!`); return; } const n = [...cut, k]; setCut(n); sfx(n.length === ok.length ? 'win' : 'match'); buzz('heavy'); p((i * 2 + n.length) * .2); if (n.length === ok.length) { g.ok('token', 'chop' + i, msg); after(1500, () => { setI(i + 1); if (i === 0) setCut([]); }); } };
  const col = (k: number) => cut.filter(c => c <= k).length;
  return <><Back W={W} H={H}><Rect x={0} y={y + z * .9} width={W} height={10} fill="#C98F5B" />{w.split('').map((_, k) => <Rect key={k} x={x0 + k * z + gx(k)} y={y - z * .75} width={z - 1} height={z * 1.6} rx={6} fill={cut.length ? COLS[col(k)] : '#fff'} />)}{sw && <Line x1={sw[0]} y1={sw[1]} x2={sw[2]} y2={sw[3]} stroke={RD} strokeWidth={6} strokeLinecap="round" />}</Back>
    {w.split('').map((l, k) => <At key={k} x={x0 + (k + .5) * z + gx(k)} y={y} w={z} h={40}><T w="h" s={z * .72} c={DK}>{l}</T></At>)}<At x={W / 2} y={y + z * 3} w={90} h={70}><Emo e={done ? '🙇' : '🥋'} s={sm ? 44 : 58} /></At>
    <Say c={DK} hi={RD} s={done ? 'Each piece is a **token** and gets a number. The numbers are all a computer ever sees.' : i ? 'And this one? Find its natural breaking points!' : 'A computer can’t read words. Step one: **chop**! Strike down between the letters: un · break · able.'} />
    {!done && <Touch onAt={at} onEnd={end} />}{idle && !done && <Hand x={bx(nx)} y={y - z * 1.6} dy={z * 3} />}{done && <Go s="Hand out numbers" on={on} />}</>;
}
const SEN = ['the', 'cat', 'saw', 'the', 'dog'];
/** Every new word gets a number; the second “the” already has one. */
function Numbers({ g, W, H, on, p }: S) {
  const [k, setK] = useState(0), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, L1 = lay(SEN, W / 2, H * (sm ? .36 : .32), W - 20, 18, { gap: 5, pad: 8 }), voc = [...new Set(SEN.slice(0, k))], y2 = H * (sm ? .52 : .47), idle = useIdle(k, 3000);
  const go = (nw: boolean) => { if (st) return; const isNew = !SEN.slice(0, k).includes(SEN[k]); if (nw !== isNew) { g.no('vocabulary', 'voc' + k, isNew ? `“${SEN[k]}” isn’t on the list yet!` : `“${SEN[k]}” already has a number!`); return; } sfx(isNew ? 'match' : 'gem'); buzz('light'); p((k + 1) * .13); setK(k + 1); if (k === 4) { g.ok('vocabulary', 'voc', 'The cat saw the dog: 0 1 2 0 3!'); after(1200, () => setSt(1)); } };
  return <>{SEN.map((s, i) => <Tok key={i} s={s} {...L1[i]} size={18} c={i < k ? COLS[voc.indexOf(s) % 7] : i === k && !st ? YL : '#fff'} />)}{SEN.map((s, i) => i < k && <At key={'n' + i} x={L1[i].x} y={L1[i].y + 36} w={40} h={26}><Pop><T w="mb" s={18} c={RD}>{voc.indexOf(s)}</T></Pop></At>)}
    {[0, 1, 2, 3].map(i => <Tok key={i} s={voc[i] !== undefined ? `${i}  ${voc[i]}` : `${i}  …`} x={W / 2} y={y2 + i * (sm ? 38 : 46)} w={Math.min(W * .6, 220)} h={sm ? 34 : 40} c={voc[i] !== undefined ? COLS[i] : '#ffffff88'} f="mb" size={17} />)}
    <Say c={DK} hi={RD} s={st > 1 ? 'The list of all tokens a model knows: its **vocabulary**. Big models know 30,000 to 200,000.' : st ? 'So how many **different** words are in this vocabulary?' : `Next guest: **“${SEN[Math.min(k, 4)]}”**. New on the list, or already there?`} />
    {!st && k < 5 && [true, false].map(n => <Pressable key={String(n)} testID={n ? 'new' : 'old'} accessibilityRole="button" accessibilityLabel={n ? 'New number' : 'Already there'} onPress={() => go(n)} style={{ position: 'absolute', left: n ? 16 : W / 2 + 6, width: W / 2 - 22, bottom: 18, height: 60, borderRadius: 20, backgroundColor: n ? BL : GN, borderBottomWidth: 6, borderColor: '#0003', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={W < 350 ? 15 : 17} c="#fff">{n ? '✨ New number' : '👋 Already there'}</T></Pressable>)}
    {idle && !st && k < 5 && <Hand x={W * (k === 3 ? .74 : .26)} y={H - 48} />}{st === 1 && <Ask g={g} W={W} H={H} c="vocabulary" k="diff" o={['5', '4', '3']} y="4" ok="“the” only counts once." no="Count the list!" on={() => { p(1); sfx('gem'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="A strange guest" on={on} />}</>;
}
const PC = ['bi', 'zoo', 'ski', 'ing', 'di', 'un'];
/** The word list swallows it; pieces can spell it. */
function Unk({ g, W, H, p }: S) {
  const [st, setSt] = useState(0), [b, setB] = useState(''), [used, setUsed] = useState<number[]>([]), after = useAfter(), sm = H < 600, y = H * (sm ? .43 : .38), idle = useIdle(`${st}|${b}`, 2800), nx = ['ski', 'bi', 'di'][used.length];
  const tap = (i: number) => { if (st !== 2 || used.includes(i)) return; const s = PC[i]; if (!'skibidi'.startsWith(b + s)) { g.no('unknown-token', 'pc', b ? `“${b + s}” doesn’t fit!` : `It doesn’t start with “${s}”.`); return; } setB(b + s); setUsed([...used, i]); sfx('match'); buzz('light'); p(.4 + used.length * .1); if (b + s === 'skibidi') { g.ok('unknown-token', 'spell', 'ski · bi · di. Nothing lost!'); sfx('win'); after(1300, () => setSt(3)); } };
  return <><Back W={W} H={H}>{st === 1 && <><Circle cx={W / 2} cy={y + 70} r={52} fill="#2A1414" /><Circle cx={W / 2} cy={y + 70} r={36} fill="#120606" /></>}{st > 1 && <Rect x={W / 2 - 118} y={y - 30} width={236} height={60} rx={18} fill="#fff" stroke={st > 2 ? GN : RD} strokeWidth={4} strokeDasharray={st > 2 ? undefined : '8 7'} />}</Back>
    {!st && <Tok s="skibidi" x={W / 2} y={y} w={160} h={56} size={26} c={YL} />}{st === 1 && <At x={W / 2} y={y - 18} w={W} h={50}><Pop><T w="mb" s={34} c={RD}>{'<unk>'}</T></Pop></At>}{st > 1 && <At x={W / 2} y={y} w={236} h={50}><T w="h" s={28} c={DK}>{b || ' '}</T></At>}
    <Say c={DK} hi={RD} s={st > 3 ? 'A stand-in for words the model never saw: the **unknown token**. Pieces make it almost unnecessary.' : st > 2 ? 'Why do modern models split words into pieces?' : st === 2 ? 'Now with **pieces**! Spell “skibidi” from the tiles.' : st ? 'Swallowed! Every new word becomes the same **<unk>**, and all meaning is lost.' : 'A model that only knows whole words meets a word that isn’t on its list …'} />
    {!st && <Go id="read" s="Let it read" c={BL} on={() => { setSt(1); sfx('whoosh'); buzz('medium'); p(.2); }} />}{st === 1 && <Go id="pieces" s="Try pieces instead" c={BL} on={() => { setSt(2); sfx('tap'); p(.35); }} />}
    {st === 2 && PC.map((s, i) => !used.includes(i) && <Tok key={s} s={s} id={'pc-' + s} on={() => tap(i)} x={W * (.2 + (i % 3) * .3)} y={H * (sm ? .64 : .6) + Math.floor(i / 3) * 66} w={W * .26} h={52} size={22} c={COLS[i]} />)}
    {idle && (st < 2 ? <Hand x={W / 2} y={H - 44} /> : st === 2 && nx ? <Hand x={W * (.2 + (PC.indexOf(nx) % 3) * .3)} y={H * (sm ? .64 : .6) + Math.floor(PC.indexOf(nx) / 3) * 66} /> : null)}
    {st === 3 && <Ask g={g} W={W} H={H} c="unknown-token" k="why" o={['They can spell any word', 'It looks nicer']} size={W < 350 ? 13 : 15} y="They can spell any word" ok="Even words that don’t exist yet." no="What did the pieces just do?" on={() => { p(1); sfx('win'); after(600, () => setSt(4)); }} />}<Burst x={W / 2} y={H / 2} k={st > 3 ? 1 : 0} c={[YL, RD, BL, GN]} r={150} n={22} />{st > 3 && <Go s="Finish" on={() => g.end()} />}{st === 3 && <At x={W / 2} y={y + 60} w={W} h={30}><Lab s="3 known pieces" size={15} /></At>}</>;
}
const L = [Chop, Numbers, Unk];
