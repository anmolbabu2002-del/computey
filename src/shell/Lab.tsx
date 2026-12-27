/** The second act of a toolbox lesson: a real terminal, and a guide on top that looks at what your commands did. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { sfx } from '../audio';
import { useKeyboard } from '../editor/Editor';
import { Burst, type Game, Go } from '../play/kit';
import { GuideTop, useGuide } from '../studio/Guide';
import { Sheet } from '../studio/Sheet';
import { TerminalView, useTerm } from './Terminal';
import { Shell } from './shell';
import type { TermTask, Typed } from './task';

export const shellFor = (k: TermTask) => { const sh = new Shell({ files: { ...k.files }, dirs: k.dirs, git: {} }); if (k.cwd) sh.cwd = k.cwd; sh.hosts = k.hosts ?? {}; k.before?.forEach(c => sh.run(c)); sh.hist = []; sh.last = ''; return sh; };
type Pic = (p: { sh: Shell; w: number; h: number; seen: Typed[] }) => React.ReactNode;
export function TermLab({ g, W, H, task: k, dark, pic: Pic }: { g: Game; W: number; H: number; task: TermTask; dark: boolean; pic?: Pic }) {
  const root = useRef<React.ComponentRef<typeof View>>(null), kb = useKeyboard(root), [low, setLow] = useState(90), q = useGuide<Typed>(g, k.c, k.steps, 'term'), sh = useMemo(() => shellFor(k), [k]), [open, setOpen] = useState<string | null>(null), given = useRef([0, 0]), seen = useRef<Typed[]>([]), ph = !Pic ? 0 : kb ? (H - kb - low > 350 ? 104 : 0) : Math.round(Math.max(104, Math.min(176, H * .21)));
  const t = useTerm(sh, (cmd, r) => { seen.current = [...seen.current, { cmd, out: r.out, code: r.code, sh }].slice(-60); if (r.open !== undefined) { setTimeout(() => setOpen(r.open!), 260); } else if (cmd.trim() && !sh.ask) q.see({ cmd: cmd.trim(), out: r.out, code: r.code, sh }, r.code === 0 && /^(ls|pwd|cat|clear|help|history|tree|git (status|log|diff))\b/.test(cmd.trim())); }, k.hello);
  useEffect(() => { if (q.won) t.box.current?.blur(); }, [q.won]);
  const show = () => { const s = k.steps[q.at]; sfx('whoosh'); if (given.current[0] !== q.at) given.current = [q.at, 0]; if (s.edit && given.current[1] === 0) { s.edit(sh.files); t.note('(The file was changed for you.)\n'); if (q.see({ cmd: '', out: '', code: 0, sh, saved: '*' }, true)) return; } t.set(s.sol[given.current[1] % Math.max(1, s.sol.length)] ?? ''); given.current[1]++; };
  return <View ref={root} collapsable={false} testID="termlab" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
    <GuideTop k={q} steps={k.steps} done={k.done} dark={dark} small={kb > 0 || H < 600} tight={kb > 0} onShow={show} onLow={setLow} extra={ph && ph + 32} />
    <View style={{ flex: 1, borderTopLeftRadius: 16, borderTopRightRadius: 16, overflow: 'hidden' }}>{Pic && ph > 0 && <View testID="live" pointerEvents="none" style={{ height: ph, overflow: 'hidden' }}><Pic sh={sh} w={W} h={ph} seen={seen.current} /></View>}<TerminalView t={t} w={W} h={H - low - ph} kb={kb} name={k.name} foot={q.won ? 92 : 14} />{open !== null && <View style={{ position: 'absolute', left: 0, top: 0 }}><Sheet sh={sh} path={open} w={W} h={H - low} kb={kb} done="Save" onClose={() => { const p = open; setOpen(null); q.see({ cmd: '', out: '', code: 0, sh, saved: p }, true); }} /></View>}</View>
    <Burst x={W / 2} y={H * .45} k={q.won ? 1 : 0} r={170} n={18} />{q.won && open === null && <Go s="Finish" on={() => g.end()} />}
  </View>;
}
