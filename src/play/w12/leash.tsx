import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, Move, P, Pop, Say, T, buzz, sfx, useAfter, useIdle } from '../kit';
import { Touch } from '../../labs/core';
import { Ask, Lab, S, Stage } from '../w06/bits';
import { COLS, Tok, lay } from './bits';

/* The little word “it” on a leash looks for its owner, a drink mixed from attention, and a race: line by line against the whole page. */
const DK = '#1E2B52', RD = '#D8433B', GN = '#17905A', BL = '#2F6FE0', YL = '#FFC93C';
export const Leash = ({ g, W, H }: P) => <Stage g={g} W={W} H={H} L={L} />;
const SN: { w: string[]; it: number; own: number; tail: number; ok: string; no: string }[] = [
  { w: 'The animal did not cross the street because it was tired'.split(' '), it: 8, own: 1, tail: 10, ok: 'Streets don’t get tired!', no: 'Can that be tired?' },
  { w: 'The trophy did not fit in the bag because it was small'.split(' '), it: 9, own: 7, tail: 11, ok: 'The bag is too small.', no: 'If THAT were small, it would fit!' },
  { w: 'The trophy did not fit in the bag because it was big'.split(' '), it: 9, own: 1, tail: 11, ok: 'One word changed, a new owner!', no: 'A big bag would be no problem!' }];
function Owner({ g, W, H, on, p }: S) {
  const [i, setI] = useState(0), [pt, setPt] = useState<number[] | null>(null), [ok, setOk] = useState(false), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, q = SN[Math.min(i, 2)], LY = lay(q.w, W / 2, H * (sm ? .42 : .38), W - 20, W < 350 ? 17 : 20, { gap: 7, pad: 7, line: sm ? 54 : 64 }), a = LY[q.it], o = LY[q.own], idle = useIdle(`${i}|${ok}`, 2800);
  const at = (x: number, y: number, s: boolean) => { if (ok || st) return; if (s && Math.hypot(x - a.x, y - a.y) > 56) return; if (s || pt) setPt([x, y]); }, end = () => { const v = pt; setPt(null); if (!v || ok || st) return; const k = LY.findIndex(r => Math.abs(v[0] - r.x) < r.w / 2 + 4 && Math.abs(v[1] - r.y) < 26); if (k < 0 || k === q.it) return; if (k !== q.own) { g.no('self-attention', 'own' + i, q.w[k].length > 4 && !['cross', 'because'].includes(q.w[k]) ? q.no : `“${q.w[k]}” isn’t a thing.`); return; } setOk(true); sfx((['correct1', 'correct2', 'win'] as const)[i]); buzz('medium'); g.ok('self-attention', 'own' + i, q.ok); p((i + 1) * .24); after(1600, () => { setOk(false); if (i < 2) setI(i + 1); else { setI(2); setOk(true); setSt(1); } }); };
  const e = ok ? [o.x, o.y + 16] : pt;
  return <>
    {q.w.map((w, k) => <Tok key={k} s={w} {...LY[k]} h={40} size={W < 350 ? 17 : 20} c={k === q.it ? YL : ok && k === q.own ? '#8FE3B4' : k === q.tail && i ? '#FFB3A7' : '#fff'} />)}<View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, zIndex: 9 }}><Back W={W} H={H}>{e && <Path d={`M${a.x} ${a.y - 14}Q${(a.x + e[0]) / 2} ${Math.max(a.y, e[1]) + 46} ${e[0]} ${e[1]}`} fill="none" stroke={ok ? GN : RD} strokeWidth={6} strokeLinecap="round" />}</Back></View><At x={W / 2} y={H * (sm ? .82 : .74)} w={80} h={60}><Move kind="sway" amt={6}><Emo e="🐕‍🦺" s={sm ? 38 : 52} /></Move></At>{!st && !ok && <Touch onAt={at} onEnd={end} />}
    <Say c={DK} hi={RD} s={st ? 'In **self-attention**, every word looks at all the others and picks the ones that matter to it.' : i > 1 ? 'Only **one** word is different now. Who is “it” this time?' : i ? 'A new sentence. Pull the leash from **“it”** to its owner!' : 'Whom does **“it”** belong to? Pull a leash from “it” to the right word!'} />
    {idle && !st && !ok && <Hand x={a.x} y={a.y} dx={o.x - a.x} dy={o.y - a.y} />}{st > 0 && <Go s="Mix what you see" on={on} />}</>;
}
/** A new drink from the words it looks at: 80% of one, 20% of the other. */
function Mix({ g, W, H, on, p }: S) {
  const [n, setN] = useState([0, 0]), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, tot = n[0] + n[1], yb = H * (sm ? .72 : .66), hb = H * (sm ? .26 : .28), u = hb / 10, want = [8, 2], idle = useIdle(`${n}|${st}`, 2200), k = n[0] < 8 ? 0 : 1;
  const pour = (i: number) => { if (st || tot > 9) return; if (n[i] >= want[i]) { g.no('self-attention', 'mix' + i, i ? '“street” gets only 2 parts.' : '8 parts are in. Now “street”!'); return; } const m = n.map((v, j) => (j === i ? v + 1 : v)); setN(m); sfx(m[0] + m[1] === 10 ? 'win' : 'tick'); buzz('light'); p((m[0] + m[1]) * .05); if (m[0] + m[1] === 10) after(900, () => setSt(1)); };
  return <><Back W={W} H={H}><Rect x={W * .38 + 3} y={yb - n[0] * u} width={W * .24 - 6} height={n[0] * u} fill="#F2994A" /><Rect x={W * .38 + 3} y={yb - tot * u} width={W * .24 - 6} height={n[1] * u} fill="#6FA8DC" /><Path d={`M${W * .38} ${yb - hb - 12}V${yb}H${W * .62}V${yb - hb - 12}`} fill="none" stroke={DK} strokeWidth={6} strokeLinejoin="round" /></Back>
    {[['animal', '80%', 10, '#F2994A'], ['street', '20%', 5, '#6FA8DC']].map(([s, w, v, c], i) => <Pressable key={String(s)} testID={'pour-' + i} accessibilityRole="button" accessibilityLabel={`pour ${s}`} onPress={() => pour(i)} style={{ position: 'absolute', left: i ? W * .67 : W * .04, width: W * .29, top: yb - hb * .85, height: hb * .8, borderRadius: 20, backgroundColor: String(c), borderBottomWidth: 6, borderColor: '#0002', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={W < 350 ? 17 : 20} c={DK}>{s}</T><T w="mb" s={22} c={DK}>{w}</T><T w="b" s={13} c={DK}>value {v}</T></Pressable>)}
    <At x={W / 2} y={yb + 22} w={W} h={30}><Lab s={st > 1 ? '0.8 × 10 + 0.2 × 5 = 9' : `${tot} of 10 parts`} size={16} bg={st > 1 ? '#8FE3B4' : '#fff'} /></At>
    <Say c={DK} hi={RD} s={st > 2 ? 'Score, softmax, **mix**: every word becomes a fair blend of the words it looks at.' : st > 1 ? 'Why must the shares add up to exactly 1?' : st ? '“animal” has value 10, “street” 5. What does “it” receive?' : '“it” gives 80% of its attention to “animal”, 20% to “street”. **Pour** its new meaning: 8 parts and 2!'} />
    {idle && !st && <Hand x={W * (k ? .81 : .19)} y={yb - hb * .45} />}{st === 1 && <Ask key="a" g={g} W={W} H={H} c="self-attention" k="nine" o={['7.5', '9', '15']} y="9" ok="8 + 1." no="0.8 × 10, plus 0.2 × 5." on={() => { p(.7); sfx('correct3'); after(700, () => setSt(2)); }} />}{st === 2 && <Ask key="b" g={g} W={W} H={H} c="self-attention" k="one" o={['So it’s a fair mix', 'To save memory']} size={W < 350 ? 13 : 15} y="So it’s a fair mix" ok="Softmax takes care of that." no="Think of the glass: 10 of 10 parts." on={() => { p(1); sfx('gem'); after(600, () => setSt(3)); }} />}{st > 2 && <Go s="A reading race" on={on} />}</>;
}
const PG = 'the fox ran over the hill and hid in the old barn until the rain had stopped again'.split(' ');
/** RNN: one step per word. Attention: one step for all. */
function Race({ g, W, H, p }: S) {
  const [k, setK] = useState(0), [all, setAll] = useState(false), [st, setSt] = useState(0), after = useAfter(), sm = H < 600, LY = lay(PG, W / 2, H * (sm ? .37 : .34), W - 26, sm ? 14 : 17, { gap: 5, pad: 6, line: sm ? 32 : 38 }), bot = LY[PG.length - 1].y, idle = useIdle(`${k}|${st}`, 2400);
  const step = () => { if (st || k > 5) return; setK(k + 1); sfx('tick'); buzz('light'); p((k + 1) * .05); if (k === 5) { g.pop('Yaaawn …'); after(1100, () => setSt(1)); } }, flash = () => { setAll(true); sfx('win'); buzz('heavy'); p(.6); after(1400, () => setSt(2)); };
  return <><Back W={W} H={H}><Rect x={6} y={LY[0].y - 30} width={W - 12} height={bot - LY[0].y + 60} rx={18} fill={all ? '#FFF3C4' : '#ffffff88'} />{all && [2, 9, 15].map(i => <Path key={i} d={`M${LY[i].x} ${LY[i].y}Q${W / 2} ${LY[i].y + 60} ${LY[(i + 7) % 18].x} ${LY[(i + 7) % 18].y}`} stroke={YL} strokeWidth={5} fill="none" />)}</Back>{PG.map((w, i) => <Tok key={i} s={w} {...LY[i]} h={sm ? 27 : 31} size={sm ? 14 : 17} r={8} c={all ? YL : i < k ? '#B8E6A6' : '#fff'} b="#0001" />)}
    <At x={W / 2} y={bot + (sm ? 46 : 62)} w={W} h={40}><View style={{ flexDirection: 'row', gap: 10 }}><Lab s={`🐌 word by word: ${k} steps`} size={W < 350 ? 12.5 : 14.5} bg={COLS[2]} />{all && <Pop><Lab s="⚡ all at once: 1 step" size={W < 350 ? 12.5 : 14.5} bg={YL} /></Pop>}</View></At>
    <Say c={DK} hi={RD} s={st > 2 ? 'All words at once: **parallel reading**. Perfect for graphics chips, and the reason AI could grow so big.' : st > 1 ? 'How far away may a word be and still matter to “it”?' : st ? 'A transformer doesn’t queue. Flash the **whole page**!' : 'Read this page like an RNN: **one word at a time**. Tap, tap, tap …'} />
    {!st && k < 6 && <Go id="step" s="Next word" c={BL} on={step} />}{st === 1 && !all && <Go id="flash" s="⚡ Everything at once" c={RD} on={flash} />}{idle && !st && <Hand x={W / 2} y={H - 44} />}
    {st === 2 && <Ask g={g} W={W} H={H} c="parallel-reading" k="far" o={['Anywhere in the text', 'At most 5 words']} size={W < 350 ? 12.5 : 14.5} y="Anywhere in the text" ok="Word 1 and word 1,000: one step apart." no="You just saw all of them light up!" on={() => { p(1); sfx('win'); after(600, () => setSt(3)); }} />}<Burst x={W / 2} y={H / 2} k={st > 2 ? 1 : 0} c={[YL, RD, BL, GN]} r={150} n={22} />{st > 2 && <Go s="Finish" on={() => g.end()} />}</>;
}
const L = [Owner, Mix, Race];
