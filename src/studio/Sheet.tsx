/** One open file: Python and text in the editor, .ipynb in the notebook. Changes are kept as you type. */
import React, { useEffect, useMemo, useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import { sfx } from '../audio';
import { CodeBox, HOLD, Key, KeyRow, TopBar, sizeFor, useEditor } from '../editor/Editor';
import { INK } from '../editor/paint';
import { NotebookView, useNotebook } from '../notebook/Notebook';
import { cell, fromIpynb, toIpynb } from '../notebook/nb';
import { up } from '../py/path';
import type { Shell } from '../shell/shell';
import { F } from '../theme';

type P = { sh: Shell; path: string; w: number; h: number; kb: number; onClose: () => void; onRun?: (path: string) => void; onSaved?: () => void; done?: string };
const isPy = (p: string) => p.endsWith('.py');
export const Sheet = (p: P) => (p.path.endsWith('.ipynb') ? <Pages key={p.path} {...p} /> : <Script key={p.path} {...p} />);
const Close = ({ on, s = 'Done' }: { on: () => void; s?: string }) => <Pressable {...HOLD as any} testID="file-done" accessibilityRole="button" onPress={() => { sfx('tap'); on(); }} style={({ pressed }: any) => ({ height: 36, borderRadius: 11, paddingHorizontal: 13, justifyContent: 'center', backgroundColor: pressed ? '#1D6FBE' : '#2F8FE8' })}><Text allowFontScaling={false} style={{ fontFamily: F.h, fontSize: 16, color: '#fff' }}>{s}</Text></Pressable>;
function Script({ sh, path, w, h, kb, onClose, onRun, onSaved, done }: P) {
  const was = useRef(sh.files[path] ?? ''), ed = useEditor(was.current, t => { sh.files[path] = t; sh.onSave?.(); }, !isPy(path)), size = useMemo(() => sizeFor(was.current, w, 15.5, 13), [path, w]), H = h - 46 - (ed.on ? 48 : 0) - kb;
  return <View testID="file" style={{ width: w, height: h, backgroundColor: INK.bg }}><TopBar ed={ed} name={path} w={w} end={<>{onRun && isPy(path) && <Key id="run-file" s="▶ Run" w={64} c="#17B26A" ink="#fff" on={() => { ed.blur(); onRun(path); }} />}<Close s={done} on={() => { ed.blur(); onSaved?.(); onClose(); }} /></>} />
    <CodeBox ed={ed} w={w} h={Math.max(90, H)} size={size} id="file-in" onRun={onRun && isPy(path) ? () => { ed.blur(); onRun(path); } : undefined} />{ed.on && <KeyRow ed={ed} w={w} />}</View>;
}
function Pages({ sh, path, w, h, kb, onClose, onSaved, done }: P) {
  const init = useMemo(() => fromIpynb(sh.files[path] ?? '') ?? [cell()], [path]), opt = useMemo(() => sh.kernelOpt(up(path)), [path]), nb = useNotebook(init, { ...opt, onSave: c => { sh.files[path] = toIpynb(c); sh.onSave?.(); } });
  useEffect(() => () => onSaved?.(), []);
  return <View testID="file" style={{ width: w, height: h }}><NotebookView nb={nb} w={w} h={h} kb={kb} name={path} right={<Close s={done} on={onClose} />} /></View>;
}
