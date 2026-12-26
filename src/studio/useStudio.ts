/** One workshop for the whole app: the same files, the same terminal session, wherever you open it. */
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { Shell } from '../shell/shell';
import { ROOM, loadDisk, saveDisk, sizeOf, wipeDisk } from './disk';

let sh: Shell | null = null, coming: Promise<void> | null = null, timer: any = null, full = false; const hear = new Set<() => void>(), tell = () => hear.forEach(f => f());
const write = () => { clearTimeout(timer); timer = null; if (!sh) return; void saveDisk(sh.disk()).then(ok => { if (full === ok) { full = !ok; tell(); } }); };
const soon = () => { clearTimeout(timer); timer = setTimeout(write, 900); tell(); };
const load = () => (coming ??= loadDisk().then(d => { sh = new Shell(d); sh.onSave = soon; tell(); }));
AppState.addEventListener('change', s => { if (s !== 'active' && timer) write(); });
export function useStudio(): { sh: Shell | null; full: boolean; used: number; save: () => void } {
  const [, bump] = useState(0); useEffect(() => { let on = true; const f = () => { if (on) bump(n => n + 1); }; hear.add(f); void load(); return () => { on = false; hear.delete(f); if (timer) write(); }; }, []);
  return { sh, full, used: sh ? sizeOf(sh.disk()) / ROOM : 0, save: soon };
}
export function resetStudio() { clearTimeout(timer); timer = null; sh = null; coming = null; full = false; void wipeDisk().then(tell); }
