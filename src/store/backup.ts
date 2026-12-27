/** Your whole progress as one file: keep it somewhere safe, or move it to a new phone. */
import { useStore } from '.';
import { dayKey } from '../engine/util';
import { diskNow, replaceDisk } from '../studio/useStudio';

const APP = 'computey';
export type Copy = { at: number; state: any; disk: unknown };
export async function makeCopy(): Promise<{ name: string; text: string }> {
  const s: any = useStore.getState(), state: any = {}; for (const k in s) if (typeof s[k] !== 'function' && k !== 'ready') state[k] = s[k];
  return { name: `computey-${dayKey()}.json`, text: JSON.stringify({ app: APP, v: 1, at: Date.now(), state, disk: await diskNow() }) };
}
/** Reads a copy. Null: this file isn't one. */
export function readCopy(text: string): Copy | null {
  try { const v = JSON.parse(text); return v?.app === APP && v.state && typeof v.state === 'object' && !Array.isArray(v.state) && Number.isFinite(v.state.xp) ? { at: Number.isFinite(v.at) ? v.at : Date.now(), state: v.state, disk: v.disk } : null; } catch { return null; }
}
export async function bringBack(c: Copy) { useStore.getState().restore(c.state); if (c.disk) await replaceDisk(c.disk); }
