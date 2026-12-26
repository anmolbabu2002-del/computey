/** The last act of a coding lesson: an empty sheet, a real program to write, and a stage that reacts to what it does. */
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { buzz, sfx } from '../audio';
import { Burst, Go, Say, SayBox, type Game } from '../play/kit';
import { type JS, allJS } from '../py/js';
import type { Fig } from '../py/plt';
import { run } from '../py/run';
import { F } from '../theme';
import { Pop, T } from '../ui/kit';
import { CodeBox, Console, KeyRow, type Shown, TopBar, sizeFor, useEditor, useKeyboard } from './Editor';
import { type Exam, judge } from './grade';
import { CodeRow, INK } from './paint';
import { Plot } from './Plot';

/** What a program left behind. `n` counts runs, `ok` says whether the task is solved. */
export type Left = { vars: Record<string, JS>; out: string; lines: string[]; figs: Fig[]; ok: boolean; n: number; steps: number; /** Asks the program for the value of an expression. */ ask: (e: string) => string | null };
export type Stage = { Show?: React.ComponentType<{ v: Left; W: number; H: number }>; tall?: number };
export type Task = Exam & Stage;
const NONE: Left = { vars: {}, out: '', lines: [], figs: [], ok: false, n: 0, steps: 0, ask: () => null };

export function Coder({ g, W, H, task: k, dark }: { g: Game; W: number; H: number; task: Task; dark: boolean }) {
  const [res, setRes] = useState<Shown | null>(null), [left, setLeft] = useState<Left>(NONE), [bad, setBad] = useState<number>(), [miss, setMiss] = useState(0), [sol, setSol] = useState(false), [low, setLow] = useState(70), tell = useContext(SayBox), root = useRef<React.ComponentRef<typeof View>>(null), kb = useKeyboard(root);
  const ed = useEditor(k.start, () => { setBad(undefined); }), won = left.ok, h = H - kb, sm = h < 600, tight = kb > 0 && h < 430, size = useMemo(() => sizeFor(k.sol, W - 20), [k, W]), Show = k.Show, sh = kb || !Show ? 0 : Math.round(H * (k.tall ?? .2) * (H < 600 ? .85 : 1)), w = W - 20, top = low + (tight ? 2 : 6) + (sh ? sh + 6 : 0), foot = won ? 88 : tight ? 5 : 12, bh = Math.max(150, h - top - foot), ch = tight ? 0 : sol ? Math.min(bh * .55, 40 + k.sol.split('\n').length * 21) : res ? Math.max(66, Math.min(bh * .4, 150)) : 0, kr = ed.on ? 48 : 0;
  useEffect(() => tell(top + 46), [top]);
  const go = () => {
    if (won) return; const src = ed.text(), v = judge(k, src), r = run(src, { ms: 1500, limit: 300000, files: k.files }); if (!v.ok || kb) ed.blur();
    setSol(false); setRes({ out: v.out, err: v.err, say: v.say }); setBad(v.err?.line); setLeft({ vars: allJS(r.py, r.vars), out: r.out, lines: r.out.replace(/\n$/, '').split('\n').filter((x, i, a) => x || a.length > 1), figs: r.py.figs, ok: v.ok, n: left.n + 1, steps: r.py.n, ask: e => { const q = run(`${src}\nprint(${e})`, { ms: 1500, limit: 300000, files: k.files }); return q.err ? null : q.out.trimEnd().split('\n').pop() ?? null; } });
    if (v.ok) { ed.blur(); g.ok(k.c, 'code'); sfx('gem'); setTimeout(() => sfx('chest'), 420); g.prog(1); return; }
    const m = miss + 1; setMiss(m); sfx(v.err ? 'hit' : 'tick'); buzz('bad'); if (m === 4) g.no(k.c, 'code', 'Tricky one! Peek at a solution if you like.'); // running and fixing is normal work, so the first tries never count
  };
  const hint = miss > 1 ? k.hint[Math.min(miss - 2, k.hint.length - 1)] : undefined, plot = !Show && left.figs.length > 0;
  return <View ref={root} collapsable={false} testID="coder" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}><SayBox.Provider value={setLow}><Say c={dark ? '#fff' : '#22323B'} hi={dark ? '#FFD84A' : '#C22D4B'} size={tight ? 15.5 : kb ? 18 : 21} s={won ? k.done : k.say} /></SayBox.Provider>
    {sh > 0 && Show && <View pointerEvents="none" style={{ position: 'absolute', left: 10, top: low + 6, width: w, height: sh }}><Show v={left} W={w} H={sh} /></View>}
    <View style={{ position: 'absolute', left: 10, top, width: w, height: bh, borderRadius: 18, overflow: 'hidden', backgroundColor: INK.bg, borderWidth: 2, borderColor: won ? '#2AD384' : '#2C364E' }}>
      <TopBar ed={ed} name={k.name ?? 'main.py'} w={w - 4} onRun={won ? undefined : go} />
      <CodeBox ed={ed} w={w - 4} h={Math.max(60, bh - 4 - 46 - ch - (res || sol ? 0 : 0) - kr)} size={size} bad={bad} ro={won} onRun={go} />
      {tight ? null : sol ? <View style={{ height: ch, backgroundColor: '#0C111C', borderTopWidth: 2, borderColor: '#2C364E', paddingHorizontal: 12, paddingTop: 6 }}><View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><T w="x" s={12} c={INK.dim}>One way to do it</T><Pressable testID="use" accessibilityRole="button" onPress={() => { sfx('whoosh'); ed.load(k.sol); setSol(false); setRes(null); }} style={{ backgroundColor: '#33415F', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 4 }}><T w="h" s={13} c="#fff">Put it in</T></Pressable></View>{k.sol.split('\n').map((l, i) => <CodeRow key={i} s={l} q="" size={Math.min(13, size)} lh={19} />)}</View>
        : res && <Console v={res} w={w - 4} h={ch} onLine={ed.toLine}>{plot && <Plot f={left.figs[0]} w={w - 34} h={Math.max(120, ch - 20)} />}{!won && !res.err && res.say && <Tip s={res.say} />}{!won && hint && <Tip s={hint} bulb />}{!won && miss > 2 && <Pressable testID="solution" accessibilityRole="button" onPress={() => { sfx('tap'); setSol(true); }} style={{ alignSelf: 'flex-start', backgroundColor: '#33415F', borderRadius: 11, paddingHorizontal: 12, paddingVertical: 7 }}><T w="h" s={14} c="#FFE08A">Show me how</T></Pressable>}</Console>}
      {kr > 0 && <KeyRow ed={ed} w={w - 4} />}
    </View><Burst x={W / 2} y={top + bh * .3} k={won ? 1 : 0} r={170} n={18} />{won && <Go s="Finish" on={() => g.end()} />}{!won && !ed.on && !res && !sm && ed.text() === k.start && <Pop from="up" style={{ position: 'absolute', left: 0, right: 0, bottom: foot + 14, alignItems: 'center' }}><View pointerEvents="none" style={{ backgroundColor: '#33415F', borderRadius: 13, paddingHorizontal: 13, paddingVertical: 7 }}><Text allowFontScaling={false} style={{ fontFamily: F.h, fontSize: 15, color: '#fff' }}>Tap the sheet and type!</Text></View></Pop>}</View>;
}
const Tip = ({ s, bulb }: { s: string; bulb?: boolean }) => <View testID={bulb ? 'hint' : 'say'} style={{ flexDirection: 'row', gap: 7, backgroundColor: bulb ? '#3B3413' : '#1B2A44', borderRadius: 11, paddingHorizontal: 10, paddingVertical: 7 }}><Text style={{ fontSize: 14 }}>{bulb ? '💡' : '🔎'}</Text><T w="h" s={14.5} c={bulb ? '#FFE9A8' : '#D9E7FF'} style={{ flex: 1 }}>{s}</T></View>;
