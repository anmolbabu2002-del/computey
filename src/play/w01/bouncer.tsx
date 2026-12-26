import React, { useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Chip, Drag, Emo, Go, Hand, Move, P, Pop, Say, Shake, Sign, T, buzz, near, pathOf, sfx, to, useAfter, useIdle, useVal } from '../kit';
import { Ink, Seen, guess, inkLen, look } from '../doodle';

/* Act 1: hand-written rules always leak. Act 2: you draw examples and a real machine learns them. Act 3: who should do which job? */
type Guest = { e: string; cat: boolean; hat?: boolean };
const ROUND: { say: string; guests: Guest[]; rules: { s: string; in: number[] }[]; end: string }[] = [
  { say: 'This party is for **cats only**. Pick a rule for the door!', guests: [{ e: '🐱', cat: true }, { e: '🐶', cat: false }, { e: '🦊', cat: false }, { e: '🐱', cat: true, hat: true }], rules: [{ s: 'Pointy ears', in: [1, 0, 1, 0] }, { s: 'Whiskers', in: [1, 1, 1, 1] }, { s: 'A long tail', in: [1, 1, 1, 1] }], end: 'Oops! Your rule let the **wrong guests** in or out.' },
  { say: 'Write a **better rule**. This time it has to work!', guests: [{ e: '🐱', cat: true }, { e: '🦊', cat: false }, { e: '🐰', cat: false }, { e: '🦜', cat: false }], rules: [{ s: 'Pointy ears, but not orange', in: [0, 0, 1, 0] }, { s: 'Small and furry', in: [1, 0, 1, 0] }, { s: 'It says “meow”', in: [1, 0, 0, 1] }], end: 'Still a mistake! There is **always** an exception.' },
];
const JOBS: { s: string; e: string; ex: boolean; why: string }[] = [
  { s: 'Add up a shopping bill', e: '🧾', ex: false, why: 'A few exact steps. Rules do this perfectly.' },
  { s: 'Spot a cat in a photo', e: '📷', ex: true, why: 'No rule covers every cat. Show it examples!' },
  { s: 'Ring at 7 every morning', e: '⏰', ex: false, why: 'One simple rule is enough.' },
  { s: 'Read messy handwriting', e: '✍️', ex: true, why: 'Everyone writes differently, so it needs examples.' },
];

export function Bouncer({ g, W, H }: P) {
  const [act, setAct] = useState(0);
  return act < 2 ? <Door key={act} n={act} g={g} W={W} H={H} next={() => setAct(act + 1)} /> : act === 2 ? <Teach g={g} W={W} H={H} next={() => setAct(3)} /> : <Machines g={g} W={W} H={H} />;
}

function Door({ g, W, H, n, next }: P & { n: number; next: () => void }) {
  const R = ROUND[n], [rule, setRule] = useState(-1), [i, setI] = useState(-1), [log, setLog] = useState<boolean[]>([]), [bad, setBad] = useState(0), after = useAfter(), x = useVal(-60), y = useVal(0), k = useVal(1), idle = useIdle(rule, 4500), [st, setSt] = useState<'' | 'in' | 'out'>('');
  const cx = W / 2, dy = H * .43, dh = Math.min(210, H * .36), dw = dh * .72;
  const walk = (r: number, j: number, wrong: number) => {
    if (j >= R.guests.length) { setI(-2); sfx('wrong'); g.tip(`${wrong} mistake${wrong > 1 ? 's' : ''} at the door!`); return; }
    setI(j); setSt(''); x.setValue(-60); y.setValue(0); k.setValue(1); sfx('tick');
    to(x, cx - dw * .1, 620, { ease: Easing.out(Easing.quad), then: () => {
      const into = !!R.rules[r].in[j], ok = into === R.guests[j].cat; setSt(into ? 'in' : 'out'); setLog(l => [...l, ok]); sfx(ok ? 'match' : 'wrong'); buzz(ok ? 'light' : 'bad'); if (!ok) setBad(b => b + 1);
      after(360, () => { if (into) { to(k, .2, 380); to(y, -30, 380); } else { to(x, W + 80, 520); to(y, 60, 520); } });
      after(930, () => walk(r, j + 1, wrong + (ok ? 0 : 1)));
    } });
  };
  const G0 = R.guests[Math.max(0, i)];
  return <>
    <Back W={W} H={H}><Rect x={0} y={dy + dh / 2 - 6} width={W} height={H} fill="#3A2468" /><Rect x={0} y={dy + dh / 2 - 6} width={W} height={7} fill="#5A3B99" />{[.12, .88].map(q => <G key={q}><Rect x={W * q - 3} y={dy - dh * .3} width={6} height={dh * .8} fill="#5A3B99" /><Circle cx={W * q} cy={dy - dh * .32} r={13} fill="#FFD84A" /><Circle cx={W * q} cy={dy - dh * .32} r={26} fill="#FFD84A" opacity={.18} /></G>)}</Back>
    <Say s={i === -2 ? R.end : rule < 0 ? R.say : `Your rule: **${R.rules[rule].s}**`} />
    <At x={cx} y={dy} w={dw + 40} h={dh + 60}><View style={{ position: 'absolute', top: 0 }}><Sign s="CATS ONLY" c="#F0529C" /></View><Shake k={bad}><View style={{ width: dw, height: dh, marginTop: 28, borderTopLeftRadius: dw / 2, borderTopRightRadius: dw / 2, backgroundColor: st === 'in' ? '#FFE9A8' : '#1B1036', borderWidth: 9, borderColor: st === 'in' ? '#4BE08A' : st === 'out' ? '#FF6B6B' : '#8656F0', alignItems: 'center', justifyContent: 'center' }}>{rule < 0 && <Move kind="bob"><Emo e="🎉" s={dw * .42} /></Move>}</View></Shake></At>
    {i >= 0 && <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -38, top: dy + dh * .5 - 74, transform: [{ translateX: x }, { translateY: y }, { scale: k }] }}><Move kind="bob" ms={340} amt={7} on={!st}><Emo e={G0.e} s={62} />{G0.hat && <View style={{ position: 'absolute', top: -31, left: 18 }}><Emo e="🎩" s={36} /></View>}</Move></Animated.View>}
    <At x={cx} y={dy + dh / 2 + 34} w={W} h={50}><View style={{ flexDirection: 'row', gap: 10 }}>{log.map((ok, j) => <Pop key={j}><View style={{ backgroundColor: ok ? '#2F9E63' : '#E0474C', borderRadius: 14, paddingHorizontal: 6, paddingVertical: 2, flexDirection: 'row', alignItems: 'center' }}><Emo e={R.guests[j].e} s={22} /><T w="h" s={14} c="#fff">{R.rules[rule].in[j] ? 'in' : 'out'}</T></View></Pop>)}</View></At>
    {rule < 0 && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 18, gap: 9 }}>{R.rules.map((r, j) => <Pop key={j} d={300 + j * 90} from="up"><Chip id={'rule-' + j} s={r.s} on={() => { setRule(j); after(350, () => walk(j, 0, 0)); }} /></Pop>)}{idle && <Hand x={W / 2 - 20} y={34} />}</View>}
    {i === -2 && <Go s={n ? 'Then how do we do it?' : 'Fix my rule'} c="#8656F0" on={() => { g.prog(n ? .3 : .15); next(); }} />}
  </>;
}

const KIND = [{ e: '⚡', s: 'a bolt', p: 'M58 8L24 54h22L36 92l40-50H52z' }, { e: '⭕', s: 'a ring', p: 'M50 12a38 38 0 1 0 .1 0' }];
const PLAN = [0, 1, 0, 1];
function Teach({ g, W, H, next }: P & { next: () => void }) {
  const S = Math.min(W * .74, H * .46, 300), cx = W / 2, cy = H * .5, [ink, setInk] = useState<Ink>([]), cur = useRef<Ink>([]), [seen, setSeen] = useState<(Seen & { ink: Ink })[]>([]), [st, setSt] = useState<'draw' | 'ready' | 'train' | 'test' | 'guess' | 'wow'>('draw'), [ans, setAns] = useState<{ k: number; p: number } | null>(null), [tests, setTests] = useState(0), [burst, setBurst] = useState(0), after = useAfter(), tm = useRef<any>(null), idle = useIdle(ink.length + st + seen.length, 3500), want = PLAN[seen.length];
  const done = () => {
    const d = cur.current; if (inkLen(d) < S * .35) { cur.current = []; setInk([]); g.tip('A bit bigger, please!'); return; }
    if (st === 'draw') { const n = [...seen, { v: look(d), k: want, ink: d }]; setSeen(n); cur.current = []; setInk([]); sfx('match'); g.prog(.3 + n.length * .06); if (n.length === PLAN.length) setSt('ready'); }
    else { setAns(guess(look(d), seen)); setSt('guess'); sfx('unlock'); setBurst(b => b + 1); }
  };
  const at = (x: number, y: number, s: boolean) => { if (st !== 'draw' && st !== 'test') return; clearTimeout(tm.current); if (s) cur.current = [...cur.current, []]; const l = cur.current[cur.current.length - 1]; if (!l) return; const q = l[l.length - 1]; if (q && Math.hypot(q[0] - x, q[1] - y) < 3) return; l.push([Math.max(0, Math.min(S, x)), Math.max(0, Math.min(S, y))]); setInk([...cur.current]); };
  const judge = (yes: boolean) => {
    if (!ans) return; const k = yes ? ans.k : 1 - ans.k, n = [...seen, { v: look(ink), k, ink }]; setSeen(n);
    g.ok('machine-learning', 'judge' + tests, yes ? 'It learned that from YOU!' : 'Added! Now it knows one more.'); cur.current = []; setInk([]); setAns(null); setTests(tests + 1); g.prog(.6 + tests * .06); setSt(tests >= 1 ? 'wow' : 'test');
  };
  const say = st === 'draw' ? (seen.length ? `Now draw **${KIND[want].s}** ${KIND[want].e}` : 'Forget rules. Show it **examples**! Draw a bolt ⚡') : st === 'ready' ? 'Four examples. That’s your **training data**!' : st === 'train' ? 'It’s looking for patterns…' : st === 'test' ? 'Draw **either one**. Any size. Let it guess!' : st === 'guess' ? `I think that’s **${KIND[ans!.k].s}**! Am I right?` : 'Nobody wrote a rule. It learned from examples. That’s **machine learning**.';
  const Thumb = ({ d, k, s = 44 }: { d: Ink; k: number; s?: number }) => <View style={{ width: s, height: s, borderRadius: 11, backgroundColor: k ? '#6FE3FF' : '#FFD84A' }}><Svg width={s} height={s} viewBox={`0 0 ${S} ${S}`}>{d.map((q, i) => <Path key={i} d={pathOf(q)} stroke="#22143F" strokeWidth={S / 13} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</Svg></View>;
  return <>
    <Say s={say} />
    {[0, 1].map(k => <View key={k} style={{ position: 'absolute', top: cy - S / 2 - 62, ...(k ? { right: 16 } : { left: 16 }), flexDirection: k ? 'row-reverse' : 'row', gap: 6, alignItems: 'center' }}><Emo e={KIND[k].e} s={24} />{seen.filter(x => x.k === k).slice(-2).map((x, i) => <Pop key={i + '' + seen.length}><Thumb d={x.ink} k={k} /></Pop>)}</View>)}
    {st !== 'wow' && st !== 'train' ? <At x={cx} y={cy} w={S} h={S}><View style={{ width: S, height: S, borderRadius: 30, backgroundColor: '#fff', borderWidth: 6, borderColor: st === 'guess' ? (ans!.k ? '#6FE3FF' : '#FFD84A') : '#8656F0', overflow: 'hidden' }}>
      <Svg width={S - 12} height={S - 12} viewBox={`6 6 ${S - 12} ${S - 12}`}>{st === 'draw' && <Path d={KIND[want].p} transform={`scale(${S / 100})`} stroke="#E4DCF7" strokeWidth={5} strokeDasharray="7 7" fill="none" strokeLinejoin="round" />}{ink.map((q, i) => <Path key={i} d={pathOf(q)} stroke="#22143F" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</Svg></View>
      <View testID="pad" style={{ position: 'absolute', width: S, height: S }}><Touch dis={st !== 'draw' && st !== 'test'} onAt={at} onEnd={() => { clearTimeout(tm.current); tm.current = setTimeout(done, 750); }} /></View>
      {idle && !ink.length && (st === 'draw' || st === 'test') && <Hand x={S * .56} y={S * .1} dx={-S * .28} dy={S * .4} />}</At>
      : <At x={cx} y={cy} w={220} h={220}><Move kind={st === 'train' ? 'sway' : 'bob'} ms={st === 'train' ? 260 : 1700}><Emo e="🧠" s={130} /></Move>{seen.slice(0, 6).map((x, i) => <Orbit key={i} i={i} n={Math.min(6, seen.length)} on={st === 'train'}><Thumb d={x.ink} k={x.k} s={48} /></Orbit>)}</At>}
    <Burst x={cx} y={cy} k={burst} r={S * .7} />
    {st === 'ready' && <Go s="Train my machine!" icon="brain" c="#F0529C" on={() => { setSt('train'); sfx('whoosh'); after(1900, () => { sfx('levelup'); g.prog(.58); setSt('test'); }); }} />}
    {st === 'guess' && <View style={{ position: 'absolute', left: 20, right: 20, bottom: 18, flexDirection: 'row', gap: 12 }}><View style={{ flex: 1 }}><Chip id="nope" s="Nope" c="#FFB3B3" on={() => judge(false)} /></View><View style={{ flex: 1.6 }}><Chip id="yes" s={`Yes! (${Math.round(ans!.p * 100)}% sure)`} c="#8CF0A8" on={() => judge(true)} /></View></View>}
    {st === 'wow' && <Go s="I trained a machine!" c="#12A862" on={() => { g.prog(.75); next(); }} />}
  </>;
}
function Orbit({ i, n, on, children }: { i: number; n: number; on: boolean; children: React.ReactNode }) {
  const a = useVal(); React.useEffect(() => { to(a, on ? 1 : 0, on ? 1700 : 500, { ease: Easing.inOut(Easing.quad) }); }, [on]);
  const t = (q: number) => i / n * 6.283 + q * 5, st = [0, .2, .4, .6, .8, 1], r = (q: number) => 118 * (1 - q * .85);
  return <Animated.View style={{ position: 'absolute', opacity: a.interpolate({ inputRange: [0, .8, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: a.interpolate({ inputRange: st, outputRange: st.map(q => Math.cos(t(q)) * r(q)) }) }, { translateY: a.interpolate({ inputRange: st, outputRange: st.map(q => Math.sin(t(q)) * r(q)) }) }] }}>{children}</Animated.View>;
}

function Machines({ g, W, H }: P) {
  const [i, setI] = useState(0), [miss, setMiss] = useState(0), [burst, setBurst] = useState([0, 0]), j = JOBS[i], mx = [W * .26, W * .74], my = H * .68, m = Math.min(W * .42, 170), idle = useIdle(i + miss * 10, 4000);
  const put = (side: number) => { if (!j) return; const ok = (side === 1) === j.ex; if (!ok) { setMiss(miss + 1); g.no(j.ex ? 'machine-learning' : 'program', 'job' + i, j.why); return; } g.ok(j.ex ? 'machine-learning' : 'program', 'job' + i, j.why); setBurst([burst[0] + 1, side]); setMiss(0); setI(i + 1); g.prog(.75 + (i + 1) * .06); };
  return <>
    <Say s={j ? 'Two machines. Drag each job to the **right one**.' : 'Clear steps? Write **rules**. Too messy for rules? Show **examples**.'} />
    {[['Follows rules', '📜', '#6FE3FF', '#1D5C86'], ['Learns from examples', '🧠', '#FFD84A', '#8A5A00']].map(([s, e, c, k], q) => <At key={s} x={mx[q]} y={my} w={m} h={m * 1.16}><View style={{ width: m, height: m * 1.16, borderRadius: 26, backgroundColor: c, borderBottomWidth: 9, borderColor: k, alignItems: 'center', justifyContent: 'center', gap: 6, ...(miss > 1 && j && (q === 1) === j.ex ? { borderWidth: 6, borderColor: '#fff' } : {}) }}><Move kind={q ? 'sway' : 'bob'} ms={1500}><Emo e={e} s={m * .38} /></Move><T w="h" s={16.5} c={k} a="center">{s}</T></View></At>)}
    <Burst x={mx[burst[1]]} y={my} k={burst[0]} />
    {j ? <Drag key={i} id="job" label={j.s} x={W / 2} y={H * .29} w={Math.min(230, W * .7)} h={96} onDrop={(x, y) => { const s = mx.findIndex(a => near(x, y, a, my, m * .72)); if (s < 0) return false; put(s); return false; }}><Pop><View style={{ backgroundColor: '#fff', borderRadius: 22, paddingHorizontal: 18, paddingVertical: 10, alignItems: 'center', borderBottomWidth: 6, borderColor: '#D6CCEC' }}><Emo e={j.e} s={34} /><T w="h" s={17} c="#22143F" a="center">{j.s}</T></View></Pop></Drag> : <Go s="Finish" on={() => g.end()} />}
    {idle && j && i === 0 && <Hand x={W / 2} y={H * .32} dx={W * .22 * (j.ex ? 1 : -1)} dy={H * .3} />}
  </>;
}
