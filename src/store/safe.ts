/** Saving that can't crash the app and can't lose everything: a second copy of the last good save, and a sign when the phone is full. */
import { create } from 'zustand';

type Disk = { getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<unknown>; removeItem: (k: string) => Promise<unknown> };
/** False while the phone refuses to save. */
export const useSaving = create<{ ok: boolean }>(() => ({ ok: true }));
const say = (ok: boolean) => { if (useSaving.getState().ok !== ok) useSaving.setState({ ok }); };
export const COPY = '-copy';
const good = (s: string | null) => { if (!s) return false; try { const v = JSON.parse(s); return !!v && typeof v === 'object' && !!v.state && typeof v.state === 'object'; } catch { return false; } };

export function safe(disk: Disk, wait = 400) {
  const pause = (ms: number) => new Promise(r => setTimeout(r, ms)); let last: Promise<unknown> = Promise.resolve();
  // a phone that has just started can be slow to open its storage: never take that for "nothing saved yet"
  const read = async (k: string) => { for (let i = 0; ; i++) try { return await disk.getItem(k); } catch { if (i >= 3) return null; await pause(wait * (i + 1)); } };
  const write = async (k: string, v: string) => { for (let i = 0; i < 3; i++) try { await disk.setItem(k, v); say(true); return; } catch { await pause(wait * (i + 1)); } say(false); };
  return {
    async getItem(k: string) {
      const s = await read(k); if (good(s)) { void disk.setItem(k + COPY, s!).catch(() => {}); return s; }
      const c = await read(k + COPY); return good(c) ? c : null;
    },
    /** One after the other, so an old save never lands on top of a newer one. */
    setItem(k: string, v: string) { const job = last.then(() => write(k, v)); last = job; return job; },
    async removeItem(k: string) { for (const q of [k, k + COPY]) try { await disk.removeItem(q); } catch { /* nothing to remove */ } },
    /** After "erase everything" the second copy has to go as well. */
    async forget(k: string) { try { await disk.removeItem(k + COPY); } catch { /* it wasn't there */ } },
  };
}
