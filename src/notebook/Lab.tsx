/** The second act of a data or modelling lesson: a real notebook, and a guide on top that reacts to what your cells find out. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { sfx } from '../audio';
import { useKeyboard } from '../editor/Editor';
import { Burst, type Game, Go } from '../play/kit';
import { GuideTop, useGuide } from '../studio/Guide';
import { NotebookView, useNotebook } from './Notebook';
import { cell } from './nb';
import { type NbTask, RUN_ALL, type Seen, seen } from './task';

export function NbLab({ g, W, H, task: k, dark }: { g: Game; W: number; H: number; task: NbTask; dark: boolean }) {
  const root = useRef<React.ComponentRef<typeof View>>(null), kb = useKeyboard(root), [low, setLow] = useState(90), q = useGuide<Seen>(g, k.c, k.steps, 'nb'), init = useMemo(() => k.cells.map(c => (typeof c === 'string' ? cell(c) : cell(c.md, 'text'))), [k]), files = useMemo(() => ({ ...k.files }), [k]);
  const nb = useNotebook(init, { files, onRan: (r, src, _id, auto) => { if (!src.trim()) return; const s = k.steps[q.now.current.at]; if (r.bad && !s?.fails) { sfx('hit'); q.lose(''); return; } q.see(seen(nb.kernel, r, src), auto || (!!s?.restart && !r.bad)); } });
  useEffect(() => { if (q.won) Keyboard.dismiss(); }, [q.won]);
  const show = () => { const step = k.steps[q.at]; sfx('whoosh'); if (step.restart) nb.restart(); if (step.sol === RUN_ALL) { nb.all(); return; } if (typeof step.sol === 'number') { const r = nb.rows.filter(x => x.k === 'code')[step.sol]; if (r) nb.setAct(r.id); return; } const e = [...nb.rows].reverse().find(r => r.k === 'code' && !r.src.trim()); if (e) { nb.load(e.id, step.sol); nb.setAct(e.id); } else nb.add(null, 'code', step.sol); };
  return <View ref={root} collapsable={false} testID="nblab" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
    <GuideTop k={q} steps={k.steps} done={k.done} dark={dark} small={kb > 0 || H < 600} tight={kb > 0} onShow={show} onLow={setLow} />
    <View style={{ flex: 1, borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden' }}><NotebookView nb={nb} w={W} h={H - low} kb={kb} name={k.name} /></View>
    <Burst x={W / 2} y={H * .45} k={q.won ? 1 : 0} r={170} n={18} />{q.won && <Go s="Finish" on={() => g.end()} />}
  </View>;
}
