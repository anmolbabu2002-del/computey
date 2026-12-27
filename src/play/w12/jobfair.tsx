import React, { useState } from 'react';
import { View } from 'react-native';
import { Rect } from 'react-native-svg';
import { At, Back, Burst, Drag, Emo, Go, Hand, Move, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Ask, Lab, S, Stage } from '../w06/bits';
import { COLS, Tok, lay } from './bits';

/* Blinkers show who may look where, a job fair sorts the three families, and a marker hides 15% of a text. */
const DK = '#33264D', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Jobfair = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const SEN = ['I', 'gave', 'the', '???', 'a', 'juicy', 'bone'], OP = ['king', 'dog', 'taxi'];
/** With a blinker on the right, the gap stays a riddle. */
function Blink({ g, W, H, on, p }: S) {
  const [both, setBoth] = useState(false), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, LY = lay(SEN, W / 2, H * (sm ? .42 : .38), W - 24, 21, { gap: 6, pad: 9, line: 60 }), idle = useIdle(`${both}|${st}`, 2600), yo = H * (sm ? .72 : .66);
  const tap = (s: string) => { if (st) return; if (!both) { g.tip('Could be. But from the left you can’t know!'); return; } if (s !== 'dog') { g.no('encoder-only-model', 'bl', `A ${s} chewing a juicy bone?`); return; } sfx('win'); buzz('medium'); g.ok('encoder-only-model', 'bl', 'The words on the RIGHT gave it away!'); p(.5); after(1400, () => setSt(1)); };
  return <>{SEN.map((w, i) => <Tok key={i} s={w === '???' && st ? 'dog' : w} {...LY[i]} h={46} size={21} c={i === 3 ? (st ? '#8FE3B4' : YL) : !both && i > 3 ? '#4A3B66' : '#fff'} ink={!both && i > 3 ? '#4A3B66' : DK} />)}
    <At x={W / 2} y={H * (sm ? .6 : .55)} w={W} h={50}><Emo e={both ? '🧐' : '🐴'} s={sm ? 32 : 40} /></At>{!st && OP.map((s, i) => <Tok key={s} s={s} id={'bl-' + s} on={() => tap(s)} x={W * (.2 + i * .3)} y={yo} w={W * .27} h={52} size={20} c={COLS[i + 2]} />)}
    <Say c={DK} hi={RD} s={st > 1 ? '**Encoder-only**, like BERT: reads the whole text both ways. It understands well, but doesn’t write.' : st ? 'Now find all names in a finished article. Who does it best?' : both ? 'Now you see left **and** right. What belongs in the gap?' : 'One reader only sees what’s on the **left**. Can it know the missing word?'} />
    {!both && <Go id="look" s="Look right too" c={BL} on={() => { setBoth(true); sfx('whoosh'); p(.25); }} />}{idle && !st && (both ? <Hand x={W * .5} y={yo} /> : <Hand x={W / 2} y={H - 44} />)}
    {st === 1 && <Ask g={g} W={W} H={H} c="encoder-only-model" k="names" o={['One that sees both sides', 'One that only looks back']} size={W < 350 ? 12 : 14} y="One that sees both sides" ok="The full text is there, so use it." no="Why ignore half of the text?" on={() => { p(1); sfx('gem'); after(600, () => setSt(2)); }} />}{st > 1 && <Go s="To the job fair" on={on} />}</>;
}
const DESK: [string, string, string, string][] = [['📖', 'Encoder', 'reads · BERT', COLS[3]], ['✍️', 'Decoder', 'writes · GPT', COLS[1]], ['🔁', 'Enc + dec', 'text → text · T5', COLS[2]]], JOB: [string, number][] = [['Is this mail spam?', 0], ['Write a bedtime story', 1], ['English → German', 2], ['Find all city names', 0], ['Chat with me', 1]];
function Fair({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [hit, setHit] = useState(-1), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, X = (k: number) => W * (.18 + k * .32), y = H * (sm ? .49 : .45), yb = H * (sm ? .79 : .73), idle = useIdle(i, 2800), j = JOB[Math.min(i, 4)], KC = ['encoder-only-model', 'decoder-only-model', 'encoder-decoder-model'][j[1]];
  const drop = (x: number, yy: number) => { const k = [0, 1, 2].find(q => Math.abs(x - X(q)) < W * .16 && Math.abs(yy - y) < 70); if (k === undefined || st) return false; if (k !== j[1]) { g.no(KC, 'job' + i, j[1] === 2 ? 'One text goes in, another comes out!' : j[1] ? 'This one needs new text, word by word.' : 'The text is finished. It only has to be understood.'); return false; } setHit(k); after(500, () => setHit(-1)); sfx((['correct1', 'correct2', 'correct3', 'correct4', 'win'] as const)[i]); buzz('light'); g.ok(KC, 'job' + i, ['Read and judge: hired!', 'A born writer!', 'Reads with one half, writes with the other!', 'Reads both ways, finds them all!', 'Word by word, on and on!'][i]); p((i + 1) * .18); if (i === 4) after(1200, () => setSt(1)); setI(i + 1); return true; };
  return <>{DESK.map(([e, s, t, c], k) => <At key={s} x={X(k)} y={y} w={W * .31} h={128}><View style={{ width: W * .3, height: sm ? 112 : 128, borderRadius: 18, backgroundColor: c, borderBottomWidth: 8, borderColor: '#0002', alignItems: 'center', justifyContent: 'center' }}><Move kind="bob" amt={hit === k ? 10 : 2} ms={hit === k ? 220 : 1600}><Emo e={e} s={34} /></Move><T w="h" s={W < 350 ? 14 : 17} c={DK}>{s}</T><T w="b" s={W < 350 ? 10.5 : 12.5} c={DK} a="center">{t}</T></View></At>)}
    {!st && i < 5 && <Drag key={i} id="job" label={j[0]} x={W / 2} y={yb} w={W * .7} h={60} onDrop={drop}><Pop><View style={{ width: W * .68, height: 54, borderRadius: 18, backgroundColor: '#fff', borderBottomWidth: 5, borderColor: '#0002', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={W < 350 ? 17 : 20} c={DK}>{j[0]}</T></View></Pop></Drag>}
    <Say c={DK} hi={RD} s={st ? '**Decoder-only**, like GPT: looks back, writes on. **Encoder–decoder**, like T5: one half reads, the other writes.' : 'Three families are looking for work. **Drag each job** to the one that fits!'} />{idle && !st && i < 5 && <Hand x={W / 2} y={yb} dx={X(j[1]) - W / 2} dy={y - yb} />}{st > 0 && <Go s="How BERT practises" on={on} />}</>;
}
const TXT = 'the sun came up and the old fisherman pushed his boat into the water while the gulls cried above him'.split(' ');
/** 20 words, 15% = 3 of them under the marker; free exercises from any text. */
function Hide({ g, W, H, p }: S) {
  const [m, setM] = useState<number[]>([]), [show, setShow] = useState(false), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, LY = lay(TXT, W / 2, H * (sm ? .37 : .34), W - 24, sm ? 15 : 18, { gap: 5, pad: 6, line: sm ? 36 : 43 }), bot = LY[TXT.length - 1].y, idle = useIdle(`${m.length}|${st}`, 2600);
  const tap = (i: number) => { if (st) return; if (m.includes(i)) { setM(m.filter(q => q !== i)); sfx('tap'); return; } if (m.length > 2) { g.no('masked-language-modelling', 'cnt', 'That would be more than 15% of 20 words!'); return; } const n = [...m, i]; setM(n); sfx('match'); buzz('light'); p(n.length * .1); if (n.length === 3) after(500, () => setSt(1)); };
  return <><Back W={W} H={H}><Rect x={6} y={LY[0].y - 28} width={W - 12} height={bot - LY[0].y + 56} rx={16} fill="#ffffff99" /></Back>{TXT.map((w, i) => <Tok key={i} s={m.includes(i) && !show ? '▇▇' : w} id={'m-' + i} on={!st ? () => tap(i) : undefined} label={w} {...LY[i]} h={sm ? 30 : 35} size={sm ? 15 : 18} r={9} b="#0001" c={m.includes(i) ? (show ? '#8FE3B4' : DK) : '#fff'} ink={m.includes(i) && !show ? '#8E7DB3' : DK} />)}
    <At x={W / 2} y={bot + (sm ? 44 : 56)} w={W} h={32}><Lab s={show ? 'compared with the original: free feedback!' : `hidden: ${m.length} of 20 words = ${m.length * 5}%`} size={W < 350 ? 14 : 16} /></At>
    <Say c={DK} hi={RD} s={st > 1 ? '**Masked language modelling**: hide some words, restore them. Free exercises from any text on Earth!' : st ? 'A text has **200** tokens, and you hide 15%. How many are hidden?' : 'BERT learns with gap texts. Hide **15%** of these 20 words with your marker!'} />{idle && !st && <Hand x={LY[1 + m.length * 5].x} y={LY[1 + m.length * 5].y} />}
    {st === 1 && <Ask g={g} W={W} H={H} c="masked-language-modelling" k="30" o={['15', '30', '150']} y="30" ok="200 × 0.15." no="10% would be 20. Half of that on top!" on={() => { setShow(true); p(1); sfx('win'); after(900, () => setSt(2)); }} />}<Burst x={W / 2} y={H / 2} k={st > 1 ? 1 : 0} c={[YL, RD, BL, GN]} r={150} n={22} />{st > 1 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Blink, Fair, Hide];
