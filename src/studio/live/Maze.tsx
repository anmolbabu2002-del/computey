/** The maze runner: build walls and lava with your finger, let the hamster learn, and watch its map of hopes light up. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { buzz, sfx } from '../../audio';
import { Touch } from '../../labs/core';
import { Burst, Emo } from '../../play/kit';
import { blend } from '../../theme';
import { ND, Pop, T } from '../../ui/kit';
import { D } from '../look';
import { Knob, type LiveProps, py, useBeat, useCalm } from './kit';

const FIRST = ['S..#....', '.#.#.##.', '.#...#..', '.####..X', '......#.', '.##X..#.', '.#..#...', '...#...G'], TOOLS: [string, string][] = [['#', 'Wall'], ['X', 'Lava'], ['.', 'Floor']];
export function Maze({ b, w, h, c }: LiveProps) {
  const S = Math.floor(Math.min(w - 24, Math.max(h - 330, 256), 420) / 8) * 8, C = S / 8, [rows, setRows] = useState(FIRST), [tool, setTool] = useState('#'), [q, setQ] = useState<Record<string, number[]>>({}), [runs, setRuns] = useState(0), [path, setPath] = useState<[number, number][]>([[0, 0]]), [won, setWon] = useState(0), [best, setBest] = useState<number | null>(null), [walk, setWalk] = useState(false), [auto, setAuto] = useState(false), calm = useCalm();
  const x = useRef(new Animated.Value(0)).current, y = useRef(new Animated.Value(0)).current, step = useRef(0);
  const goal = path[path.length - 1], there = rows[goal[0]]?.[goal[1]];
  const home = () => { setPath([[0, 0]]); setBest(null); x.setValue(0); y.setValue(0); };
  const learn = (n: number) => { const r = b.get<{ q: [number, number, number[]][] }>(`([run(${py(rows)}, _q, max(0.05, 0.3 - ${runs} / 1500)) for _ in range(${n})], {"q": [[k[0], k[1], list(v)] for k, v in _q.items()]})[1]`); if (!r) return; setQ(Object.fromEntries(r.q.map(([i, j, v]) => [i * 8 + j, v]))); setRuns(k => k + n); if (path.length > 1) home(); };
  useBeat(auto && b.ready && !walk, 90, () => { learn(20); if (runs >= 780) { setAuto(false); sfx('correct3'); } });
  const show = () => { const p = b.get<[number, number][]>(`run(${py(rows)}, dict((k, list(v)) for k, v in _q.items()), 0, 60)`); if (!p) return; setPath(p); step.current = 0; x.setValue(p[0][1] * C); y.setValue(p[0][0] * C); setWalk(true); };
  useEffect(() => { if (!walk) return; let dead = false; const go = () => { if (dead) return; const i = ++step.current; if (i >= path.length) { setWalk(false); const e = rows[goal[0]][goal[1]]; if (e === 'G') { setWon(k => k + 1); setBest(path.length - 1); sfx('win'); buzz('ok'); } else { sfx('hit'); buzz('bad'); } return; } const [r, k] = path[i]; if (i % 2) sfx('tick'); Animated.parallel([Animated.timing(x, { toValue: k * C, duration: calm ? 60 : 130, useNativeDriver: ND }), Animated.timing(y, { toValue: r * C, duration: calm ? 60 : 130, useNativeDriver: ND })]).start(go); }; go(); return () => { dead = true; x.stopAnimation(); y.stopAnimation(); }; }, [walk]);
  const draw = (px: number, py_: number) => { const r = Math.floor(py_ / C), k = Math.floor(px / C); if (r < 0 || k < 0 || r > 7 || k > 7 || walk || auto) return; const was = rows[r][k]; if (was === 'S' || was === 'G' || was === tool) return; sfx('tick'); setRows(l => l.map((t, i) => (i === r ? t.slice(0, k) + tool + t.slice(k + 1) : t))); if (b.run(`_q.pop((${r}, ${k}), None)`)) setQ(o => { const n = { ...o }; delete n[r * 8 + k]; return n; }); };
  const forget = () => { b.run('_q.clear()'); setQ({}); setRuns(0); home(); sfx('whoosh'); };
  const [lo, hi] = useMemo(() => { const v = Object.values(q).map(z => Math.max(...z)); return v.length ? [Math.min(...v, 0), Math.max(...v, 1)] : [0, 1]; }, [q]);
  const say = walk ? 'There it goes …' : auto ? `Learning: run ${runs}` : there === 'G' && best !== null ? `Home in ${best} steps after ${runs} runs!` : there === 'X' ? 'Ouch, lava! It needs more practice.' : path.length > 60 ? 'Lost! It needs more practice.' : runs ? `${runs} runs behind it. The brighter a field, the more it hopes there.` : 'It knows nothing yet. Paint with your finger, or let it learn!';
  return <ScrollView contentContainerStyle={{ alignItems: 'center', padding: 12, gap: 12, paddingBottom: 40 }}>
    <View style={{ minHeight: 44, justifyContent: 'center' }}><T w="h" s={16.5} c={D.ink} a="center">{say}</T></View>
    <View testID="maze" style={{ width: S, height: S, borderRadius: 12, overflow: 'hidden', backgroundColor: '#241C10' }}><Svg width={S} height={S}>{rows.flatMap((t, r) => [...t].map((s, k) => { const v = q[r * 8 + k], m = v ? Math.max(...v) : lo, a = v?.indexOf(m) ?? 0, X = k * C, Y = r * C, wall = s === '#';
      return <React.Fragment key={r * 8 + k}><Rect x={X + 1} y={Y + 1} width={C - 2} height={C - 2} rx={C * .16} fill={wall ? '#5E6B84' : s === 'X' ? '#E4472B' : v && s !== 'G' ? blend('#4A3818', '#FFCF4A', (m - lo) / (hi - lo || 1)) : '#4A3818'} />{wall && <Rect x={X + 1} y={Y + 1} width={C - 2} height={C * .3} rx={C * .16} fill="#7E8CA8" />}{v && s === '.' && v.some(z => z) && <Path transform={`translate(${X + C / 2} ${Y + C / 2}) rotate(${a * 90})`} d={`M0 ${-C * .2}L${C * .14} ${C * .08}H${-C * .14}Z`} fill="rgba(40,26,4,.55)" />}</React.Fragment>; }))}</Svg>
      {rows.flatMap((t, r) => [...t].map((s, k) => (s === 'X' || s === 'G' ? <View key={`e${r}${k}`} style={{ position: 'absolute', left: k * C, top: r * C, width: C, height: C, alignItems: 'center', justifyContent: 'center' }}><Emo e={s === 'G' ? '🧀' : '🔥'} s={C * .56} /></View> : null)))}
      <Animated.View style={{ position: 'absolute', left: 0, top: 0, width: C, height: C, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: x }, { translateY: y }] }}><Emo e="🐹" s={C * .66} /></Animated.View>
      {won > 0 && best !== null && <Burst x={goal[1] * C + C / 2} y={goal[0] * C + C / 2} k={won} />}<Touch dis={walk || auto} onAt={(a, z) => draw(a, z)} /></View>
    <View style={{ flexDirection: 'row', gap: 8, width: Math.max(S, Math.min(w - 24, 420)) }}>{TOOLS.map(([k, s]) => <Knob key={k} id={'tool-' + s} s={s} small grow on={() => setTool(k)} on2={tool === k} c={tool === k ? '#FFD84A' : D.line} ink={tool === k ? '#3A2C00' : '#fff'} />)}</View>
    <View style={{ flexDirection: 'row', gap: 9, width: Math.max(S, Math.min(w - 24, 420)) }}><Knob id="learn" s={auto ? 'Stop' : runs ? 'Learn more' : 'Let it learn'} grow on={() => (auto ? setAuto(false) : runs >= 780 ? (learn(200), sfx('correct2')) : setAuto(true))} dis={!b.ready || walk} c={c} /><Knob id="show" s="Run!" grow on={show} dis={!b.ready || walk || auto} c="#17B26A" /></View>
    {runs > 0 && <Pop><Knob id="forget" s="Forget everything" small on={forget} dis={walk || auto} /></Pop>}
  </ScrollView>;
}
