import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Touch } from '../../labs/core';
import { At, Back, Burst, Chip, Go, Hand, Move, P, Pop, Say, T, buzz, inside, pathOf, sfx, spring, to, useAfter, useIdle, useVal } from '../kit';
import { rngOf } from '../../engine/util';

/* A planet of nameless creatures. Draw loops around those that belong together, then watch a machine find groups by itself. */
const COL = ['#FF8A5C', '#6FE3FF', '#B6F26B'];
/** Three kinds of alien; nobody tells you what they are called. */
export function Alien({ k, s, odd, sad }: { k: number; s: number; odd?: boolean; sad?: boolean }) {
  const c = odd ? '#C9CED6' : COL[k], d = odd ? '#8E98A5' : ['#D9592B', '#2BA6CC', '#76B52C'][k];
  return <Svg width={s} height={s} viewBox="0 0 60 60">
    {k === 0 && <><Path d="M14 48c-6-22 4-38 16-38s22 16 16 38c-3 4-6-2-8 0s-5 4-8 1-6 2-8-1-5 4-8 0z" fill={c} /><Path d="M22 12L16 3M38 12l6-9" stroke={d} strokeWidth={4} strokeLinecap="round" /></>}
    {k === 1 && <><Ellipse cx={30} cy={32} rx={25} ry={20} fill={c} /><Path d="M10 46l-5 8M50 46l5 8M24 51v7M36 51v7" stroke={d} strokeWidth={5} strokeLinecap="round" /></>}
    {k === 2 && <><Path d="M30 4l25 46H5z" fill={c} stroke={c} strokeWidth={7} strokeLinejoin="round" /></>}
    {(k === 1 ? [20, 40] : k === 2 ? [30] : [23, 37]).map(x => <G key={x}><Circle cx={x} cy={k === 2 ? 34 : 28} r={k === 2 ? 9 : 6.500} fill="#fff" /><Circle cx={x + 1} cy={k === 2 ? 35 : 29} r={k === 2 ? 4.500 : 3.200} fill="#22143F" /></G>)}
    <Path d={sad ? 'M24 44q6-5 12 0' : k === 1 ? 'M22 40q8 6 16 0' : k === 2 ? 'M23 48q7 4 14 0' : 'M24 38q6 5 12 0'} stroke="#22143F" strokeWidth={3} strokeLinecap="round" fill="none" /></Svg>;
}
const HERD: [number, number, number][] = [[.18, .2, 0], [.33, .13, 0], [.14, .36, 0], [.33, .31, 0], [.74, .16, 1], [.88, .28, 1], [.69, .33, 1], [.88, .44, 1], [.3, .72, 2], [.47, .82, 2], [.52, .65, 2], [.25, .88, 2]];
export function Lasso({ g, W, H }: P) {
  const top = 88, bh = H - top - 84, [act, setAct] = useState<'loop' | 'auto' | 'odd' | 'ask'>('loop'), [grp, setGrp] = useState<(number | null)[]>(HERD.map(() => null)), [loops, setLoops] = useState<{ d: string; c: string }[]>([]), [line, setLine] = useState<number[][]>([]), cur = useRef<number[][]>([]), [burst, setBurst] = useState([0, 0, 0]), after = useAfter(), idle = useIdle(loops.length + act + line.length, 3500), s = Math.min(58, W * .15), P2 = HERD.map(([x, y]) => [x * W, top + y * bh]), left = grp.filter(x => x === null).length;
  const close = () => {
    const p = cur.current; cur.current = []; setLine([]); if (p.length < 8) return;
    const hit = P2.map((q, i) => (grp[i] === null && inside(q[0], q[1], p) ? i : -1)).filter(i => i >= 0); if (!hit.length) return;
    const kinds = new Set(hit.map(i => HERD[i][2])), all = HERD.map((h, i) => (h[2] === HERD[hit[0]][2] ? i : -1)).filter(i => i >= 0);
    if (kinds.size > 1) { g.no('clustering', 'loop' + loops.length, 'Do those really look alike? Try a tighter loop.'); return; }
    if (hit.length < all.length) { g.tip(hit.length < 2 ? 'One is lonely. Loop its whole family!' : 'Almost! There’s one more of those.'); return; }
    const n = loops.length + 1, c = COL[HERD[hit[0]][2]]; setLoops([...loops, { d: pathOf(p) + 'Z', c }]); setGrp(grp.map((v, i) => (hit.includes(i) ? HERD[i][2] : v))); setBurst([burst[0] + 1, P2[hit[0]][0], P2[hit[0]][1]]); g.ok('clustering', 'loop' + loops.length, ['A family!', 'Another group!', 'All sorted!'][n - 1]); g.prog(n * .12);
  };
  if (act === 'auto') return <KM g={g} W={W} H={H} top={top} bh={bh} next={() => { setAct('odd'); g.prog(.62); }} />;
  if (act === 'odd') return <Odd g={g} W={W} H={H} top={top} bh={bh} next={() => setAct('ask')} />;
  if (act === 'ask') return <Ask g={g} W={W} H={H} />;
  return <>
    <Planet W={W} H={H} />
    <Say s={left ? (loops.length ? 'Good eye. Find the **next group**!' : 'A new planet! No names, no labels. **Draw a loop** around ones that belong together.') : 'Nobody told you the groups. You **saw** them. That’s **clustering**.'} />
    <Svg width={W} height={H} style={{ position: 'absolute' }}>{loops.map((l, i) => <Path key={i} d={l.d} fill={l.c} fillOpacity={.25} stroke={l.c} strokeWidth={5} strokeDasharray="10 7" strokeLinejoin="round" />)}{line.length > 1 && <Path d={pathOf(line)} stroke="#FFD84A" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</Svg>
    {HERD.map(([, , k], i) => <At key={i} x={P2[i][0]} y={P2[i][1]} w={s} h={s}><Move kind="bob" ms={900 + i * 60} amt={grp[i] === null ? 3 : 9}><Alien k={k} s={s} /></Move></At>)}
    <View testID="field" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H - (left ? 0 : 84) }}><Touch dis={!left} onAt={(x, y, st) => { if (st) cur.current = []; cur.current.push([x, y]); setLine([...cur.current]); }} onEnd={close} /></View>
    {idle && !loops.length && !line.length && <Hand x={W * .06} y={top + bh * .06} dx={W * .36} dy={bh * .34} />}
    <Burst x={burst[1]} y={burst[2]} k={burst[0]} r={110} />
    {!left && <Go s="Can a machine do it?" c="#8656F0" on={() => setAct('auto')} />}
  </>;
}
const Planet = ({ W, H }: { W: number; H: number }) => <Back W={W} H={H}><Circle cx={W * .9} cy={18} r={30} fill="#7A5BD6" opacity={.6} />{[[.1, .3, 26], [.62, .48, 34], [.85, .78, 24], [.2, .62, 18], [.5, .2, 14]].map(([x, y, r], i) => <Ellipse key={i} cx={x * W} cy={y * H} rx={r * 1.5} ry={r * .7} fill="#2E1D66" opacity={.55} />)}</Back>;

/** Real k-means, one step per beat: flags claim the nearest aliens, then walk to the middle of their group. */
function KM({ g, W, H, top, bh, next }: P & { top: number; bh: number; next: () => void }) {
  const pts = useMemo(() => { const r = rngOf(21); return [[.24, .24], [.76, .3], [.48, .78]].flatMap(([x, y]) => Array.from({ length: 6 }, () => [(x + (r() - .5) * .3) * W, top + (y + (r() - .5) * .26) * bh])); }, [W, bh]), [c, setC] = useState([[W * .44, top + bh * .44], [W * .56, top + bh * .5], [W * .5, top + bh * .58]]), [n, setN] = useState(0), own = pts.map(p => c.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])).reduce((b, d, i, a) => (d < a[b] ? i : b), 0)), after = useAfter(), run = n > 0, end = n >= 7;
  useEffect(() => { if (!run || end) { if (end) sfx('levelup'); return; } after(620, () => { sfx('tick'); setC(c.map((q, k) => { const m = pts.filter((_, i) => own[i] === k); return m.length ? [m.reduce((a, p) => a + p[0], 0) / m.length, m.reduce((a, p) => a + p[1], 0) / m.length] : q; })); setN(n + 1); }); }, [n]);
  return <><Planet W={W} H={H} />
    <Say s={!run ? 'Now just **dots**. Three flags will hunt for three groups.' : end ? 'It found them too! Nobody gave it a single answer.' : 'Claim the nearest dots… walk to their middle… **repeat**!'} />
    <Svg width={W} height={H} style={{ position: 'absolute' }}>{run && pts.map((p, i) => <Path key={i} d={`M${p[0]} ${p[1]}L${c[own[i]][0]} ${c[own[i]][1]}`} stroke={COL[own[i]]} strokeWidth={2} opacity={.4} />)}{pts.map((p, i) => <Circle key={i} cx={p[0]} cy={p[1]} r={9} fill={run ? COL[own[i]] : '#C9BFEF'} stroke="#fff" strokeWidth={2} />)}</Svg>
    {c.map((q, k) => <Glide key={k} x={q[0]} y={q[1]}><Svg width={34} height={44} viewBox="0 0 34 44"><Path d="M6 42V4" stroke="#fff" strokeWidth={5} strokeLinecap="round" /><Path d="M7 5h24l-7 9 7 9H7z" fill={COL[k]} stroke="#fff" strokeWidth={3} strokeLinejoin="round" /></Svg></Glide>)}
    {!run && <Go s="Release the flags" c="#8656F0" icon="flag" on={() => { sfx('whoosh'); setN(1); }} />}{end && <Go s="Amazing" c="#8656F0" on={next} />}</>;
}
function Glide({ x, y, children }: { x: number; y: number; children: React.ReactNode }) { const a = useVal(x), b = useVal(y); useEffect(() => { spring(a, x); spring(b, y); }, [x, y]); return <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -6, top: -40, zIndex: 9, transform: [{ translateX: a }, { translateY: b }] }}>{children}</Animated.View>; }

/** One impostor hides in the crowd: spotting what fits nowhere is unsupervised too. */
function Odd({ g, W, H, top, bh, next }: P & { top: number; bh: number; next: () => void }) {
  const all = useMemo(() => { const r = rngOf(8); return Array.from({ length: 12 }, (_, i) => ({ x: (.16 + (i % 3) * .34 + (r() - .5) * .1) * W, y: top + (.14 + Math.floor(i / 3) * .25 + (r() - .5) * .06) * bh, odd: i === 7 })); }, [W, bh]), [hit, setHit] = useState(false), [no, setNo] = useState<number[]>([]), idle = useIdle(no.length, 7000), s = Math.min(62, W * .17), o = all[7];
  return <><Planet W={W} H={H} /><Say s={hit ? 'Fraud alarms work like this: find the one that **fits nowhere**.' : 'One is **pretending**. Tap the impostor!'} />
    {all.map((a, i) => <At key={i} x={a.x} y={a.y} w={s + 14} h={s + 14}><Move kind="sway" ms={a.odd ? 700 : 1700} amt={a.odd ? 9 : 5}><Chip id={a.odd ? 'odd' : 'even' + i} s={a.odd ? 'alien, a little grey' : 'alien'} c="transparent" dis={hit || no.includes(i)} on={() => { if (a.odd) { setHit(true); g.ok('unsupervised-learning', 'odd', 'Caught!'); g.prog(.78); } else { setNo([...no, i]); g.no('unsupervised-learning', 'odd', 'That one is real. Compare the colours!'); } }}><Alien k={1} s={s} odd={a.odd} sad={a.odd && hit} /></Chip></Move></At>)}
    {idle && !hit && <Hand x={o.x} y={o.y} />}<Burst x={o.x} y={o.y} k={hit ? 1 : 0} />{hit && <Go s="Onward" c="#8656F0" on={next} />}</>;
}
function Ask({ g, W, H }: P) {
  const [q, setQ] = useState(0), QS = [{ s: '“Did anyone tell you our names before you grouped us?”', a: ['Yes', 'No, never!'], ok: 1, c: 'unsupervised-learning', no: 'Think back. You had no names at all!' }, { s: '“So could we do this with a million shoppers nobody labelled?”', a: ['Sure!', 'Impossible'], ok: 0, c: 'clustering', no: 'It works on any unlabelled crowd. Shops do it daily!' }], x = QS[q];
  return <><Planet W={W} H={H} /><Say s={x ? 'The chief wants a word…' : 'Finding structure **without answers** is **unsupervised learning**.'} />
    <At x={W / 2} y={H * .5} w={W} h={260}>{x && <Pop key={q}><View style={{ backgroundColor: '#fff', borderRadius: 22, padding: 15, maxWidth: W - 60, marginBottom: 12 }}><T w="h" s={19} a="center">{x.s}</T></View></Pop>}<Move kind="bob" ms={900}><Alien k={q % 3} s={130} /></Move></At>
    {x ? <View style={{ position: 'absolute', left: 20, right: 20, bottom: 20, flexDirection: 'row', gap: 12 }}>{x.a.map((t, i) => <View key={t} style={{ flex: 1 }}><Chip id={i === x.ok ? 'say-ok' : 'say-no'} s={t} on={() => { if (i === x.ok) { g.ok(x.c, 'chief' + q); setQ(q + 1); g.prog(.78 + (q + 1) * .11); } else g.no(x.c, 'chief' + q, x.no); }} /></View>)}</View> : <Go s="Finish" on={() => g.end()} />}</>;
}
