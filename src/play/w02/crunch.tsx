import React, { useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { G, Path, Rect } from 'react-native-svg';
import { At, Back, Burst, Emo, Go, Hand, P, Pop, Say, Shake, T, buzz, sfx, shade, spring, useAfter, useIdle, useVal } from '../kit';

/* A sum is a row of candy blocks. Tap a sign and its two neighbours crunch into one. Crunch in the wrong order and you put your shoes on before your socks. */
type Tok = { s: string; k: 'n' | 'op' | 'br' | 'x' | 'hid'; id: number };
const mk = (s: string): Tok[] => s.split(' ').map((x, id) => ({ s: x, id, k: /^[\d.]+$/.test(x) ? 'n' : x === '(' || x === ')' ? 'br' : x === 'x' ? 'x' : x === '·' ? 'hid' : 'op' }));
const calc = (a: number, o: string, b: number) => (o === '×' || o === '·' ? a * b : o === '+' ? a + b : o === '−' ? a - b : o === '÷' ? a / b : Math.pow(a, b));
const RANK: Record<string, number> = { '^': 3, '×': 2, '·': 2, '÷': 2, '+': 1, '−': 1 };
const WORD: Record<string, string> = { '^': 'the power', '×': '×', '·': 'the hidden ×', '÷': '÷', '+': '+', '−': '−' };
/** Which sign must go next: deepest brackets first, then rank, then left to right. */
function due(t: Tok[]): number { let d = 0, best = -1, score = -1; t.forEach((x, i) => { if (x.s === '(') d++; else if (x.s === ')') d--; else if (x.k === 'op' || x.k === 'hid') { const q = d * 10 + RANK[x.s]; if (q > score) { score = q; best = i; } } }); return best; }
type R = { e: string; say: string; x?: number; c: string; win: string };
const ROUNDS: R[] = [
  { e: '2 + 3 × 4', say: 'Tap a **sign** to crunch it. Which one goes **first**?', c: 'order-of-operations', win: '× before +, like socks before shoes!' },
  { e: '( 2 + 3 ) × 4', say: 'Same numbers, but now with **brackets**!', c: 'order-of-operations', win: 'Brackets jump the queue: 20, not 14!' },
  { e: '20 − 2 × 3 ^ 2', say: 'A little number up high is a **power**. Crunch in order!', c: 'order-of-operations', win: 'Power, then ×, then −. Perfect order!' },
  { e: '3 · x + 1', say: 'What sits between 3 and x? **Tap the empty gap!**', x: 5, c: 'hidden-multiplication', win: '3x always means 3 TIMES x.' },
  { e: '2 · ( x + 4 )', say: 'Now x is **6**. Watch the brackets and the hidden sign!', x: 6, c: 'hidden-multiplication', win: 'You see the invisible ×. Real maths skill!' },
];
const COL: Record<string, string> = { n: '#FFFFFF', op: '#FFC21A', br: '#C7B5FF', x: '#8CF0E0', hid: '#FF8FB4' };

export function Crunch({ g, W, H }: P) {
  const [r, setR] = useState(0), R0 = ROUNDS[r], [t, setT] = useState<Tok[]>(() => mk(ROUNDS[0].e)), [bad, setBad] = useState(0), [miss, setMiss] = useState(0), [seen, setSeen] = useState(false), [boom, setBoom] = useState(0), [hot, setHot] = useState(-1), [log, setLog] = useState<string[]>([]), after = useAfter(), sq = useVal(1), idle = useIdle(t.length + '-' + r + bad + seen, 4500), end = r >= ROUNDS.length, solved = t.length === 1, need = due(t), hidden = !end && R0.x !== undefined && !seen;
  const size = Math.min(58, (W - 28) / Math.max(5, t.length) - 5), y = H * .44;
  const load = (n: number) => { setR(n); setLog([]); setSeen(false); setMiss(0); if (n < ROUNDS.length) setT(mk(ROUNDS[n].e)); };
  const tap = (i: number) => {
    if (end || solved || hot >= 0) return; const x = t[i];
    if (x.k === 'hid' && !seen) { setSeen(true); sfx('unlock'); buzz('ok'); g.ok('hidden-multiplication', 'gap' + r, 'There it is! A × was hiding.'); return; }
    if (x.k === 'x') { put(); return; }
    if (x.k !== 'op' && x.k !== 'hid') { g.tip('Tap a sign, like + or ×'); return; }
    if (t.some(q => q.k === 'x')) { g.tip(`First, tap the x to put ${R0.x} in.`); return; }
    if (i !== need) { const w = t[need]; setBad(b => b + 1); setMiss(miss + 1); g.no(R0.c, 'order' + r, inBr(t, need) && !inBr(t, i) ? 'Shoes before socks! Brackets go first.' : `Shoes before socks! Do ${WORD[w.s]} first.`); return; }
    setHot(i); sfx('hit'); buzz('heavy'); sq.setValue(.4);
    after(170, () => {
      const v = calc(+t[i - 1].s, x.s, +t[i + 1].s), line = `${t[i - 1].s} ${x.s === '·' ? '×' : x.s === '^' ? 'to the power' : x.s} ${t[i + 1].s} = ${v}`; let n: Tok[] = [...t.slice(0, i - 1), { s: String(v), k: 'n', id: 100 + t.length }, ...t.slice(i + 2)];
      for (let j = 1; j < n.length - 1; j++) if (n[j - 1].s === '(' && n[j + 1].s === ')') { n = [...n.slice(0, j - 1), n[j], ...n.slice(j + 2)]; break; }
      setT(n); setHot(-1); setLog(l => [...l, line]); spring(sq, 1, { friction: 4 }); setBoom(b => b + 1);
      if (n.length === 1) { g.ok(R0.c, 'order' + r, R0.win); g.prog((r + 1) / ROUNDS.length); after(1900, () => load(r + 1)); } else sfx('match');
    });
  };
  const put = () => { setT(t.map(q => (q.k === 'x' ? { ...q, k: 'n', s: String(R0.x) } : q))); sfx('match'); buzz('light'); spring(sq, 1); };
  const ready = !end && seen && t.some(q => q.k === 'x');
  if (end) return <><Dots W={W} H={H} /><Say c="#4A1D3F" hi="#C2185B" s="Brackets, powers, × and ÷, then + and −. **Everyone on Earth** crunches in this order." /><At x={W / 2} y={H * .45} w={W} h={260}><View style={{ gap: 9, alignItems: 'center' }}>{[['( )', '#C7B5FF'], ['x²', '#FF8FB4'], ['×  ÷', '#FFC21A'], ['+  −', '#8CF0E0']].map(([s, c], i) => <Pop key={s} d={i * 220}><View style={{ width: 230 - i * 24, height: 54, borderRadius: 17, backgroundColor: c, borderBottomWidth: 6, borderColor: shade(c, -.2), alignItems: 'center', justifyContent: 'center' }}><T w="h" s={25} c="#4A1D3F">{s}</T></View></Pop>)}</View></At><Go s="Finish" on={() => g.end()} /></>;
  return <><Dots W={W} H={H} />
    <Say c="#4A1D3F" hi="#C2185B" s={solved ? `**${t[0].s}**. Delicious.` : ready ? `**x is ${R0.x}**. Tap the x to drop it in.` : hidden ? R0.say : seen && !log.length ? 'Now crunch it, in the right order.' : R0.say} />
    <Shake k={bad} amt={10} style={{ position: 'absolute', left: 0, right: 0, top: y - size * .62, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5 }}>
      {t.map((x, i) => { const pw = i > 0 && t[i - 1].s === '^', gone = x.s === '^', ghost = x.k === 'hid' && !seen, near = hot >= 0 && Math.abs(i - hot) === 1, c = COL[pw ? 'op' : x.k], s = solved ? 108 : pw ? size * .74 : gone ? 8 : ghost ? size * .55 : size, hint = miss > 1 && (i === need || (gone && i === need));
        if (gone) return null;
        return <Pressable key={x.id} testID={x.k === 'op' ? 'op-' + x.s : x.k === 'hid' ? 'hid' : pw ? 'op-^' : x.k === 'x' ? 'x' : undefined} accessibilityRole="button" accessibilityLabel={ghost ? 'Empty gap' : x.s} onPress={() => tap(pw ? i - 1 : i)} hitSlop={6} style={{ marginTop: pw ? -size * .55 : 0, marginLeft: pw ? -3 : 0 }}>{({ pressed }) => <Animated.View style={{ width: s, height: s * (solved ? 1 : 1.16), borderRadius: solved ? 32 : 15, backgroundColor: ghost ? 'rgba(194,24,91,.10)' : c, borderWidth: ghost ? 2.500 : 0, borderStyle: 'dashed', borderColor: ghost ? '#E58BB0' : shade(c, -.2), borderBottomWidth: ghost ? 2.500 : pressed ? 1 : 6, alignItems: 'center', justifyContent: 'center', transform: [{ scale: x.id >= 100 ? sq : near ? .8 : 1 }], ...(hint ? { outlineWidth: 4, outlineColor: '#C2185B', outlineStyle: 'solid' } as any : {}) }}><T w="h" s={solved ? 52 : s * (x.s.length > 2 ? .42 : .54)} c={x.k === 'x' ? '#0B6E63' : '#4A1D3F'}>{ghost ? '' : x.s === '·' ? '×' : x.s}</T></Animated.View>}</Pressable>; })}
    </Shake>
    <Burst x={W / 2} y={y} k={boom} />
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: y + 92, alignItems: 'center', gap: 6 }}>{log.map((s, i) => <Pop key={s + i}><View style={{ backgroundColor: 'rgba(255,255,255,.65)', borderRadius: 13, paddingHorizontal: 15, paddingVertical: 5 }}><T w="h" s={18} c="#7A3466">{s}</T></View></Pop>)}</View>
    <At x={W / 2} y={H - 74} w={W} h={90}><View style={{ flexDirection: 'row', gap: 8 }}>{ROUNDS.map((_, i) => <View key={i} style={{ opacity: i <= r ? 1 : .28 }}><Emo e={i < r || (i === r && solved) ? '🧦' : '👟'} s={34} /></View>)}</View></At>
    {idle && !solved && <Hand x={W / 2 + (hidden || r === 0 || ready ? pos(t, ready ? t.findIndex(q => q.k === 'x') : hidden ? t.findIndex(q => q.k === 'hid') : need, size) : 0)} y={y + 6} />}
  </>;
}
const inBr = (t: Tok[], i: number) => { let d = 0; for (let j = 0; j < i; j++) d += t[j].s === '(' ? 1 : t[j].s === ')' ? -1 : 0; return d > 0; };
const pos = (t: Tok[], i: number, s: number) => (i - (t.length - 1) / 2) * (s + 5);
const Dots = ({ W, H }: { W: number; H: number }) => <Back W={W} H={H}><Rect x={0} y={H * .82} width={W} height={H} fill="#F7A8C6" /><G opacity={.55}>{Array.from({ length: 26 }, (_, i) => <Path key={i} d={`M${(i * 71) % W} ${100 + (i * 113) % (H * .68)}l9 5`} stroke={['#FF8FB4', '#FFC21A', '#8CF0E0', '#C7B5FF'][i % 4]} strokeWidth={6} strokeLinecap="round" />)}</G></Back>;
