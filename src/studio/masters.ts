/**
 * Master tests: the last step of a world. Three whole programs from an empty page, checked by hidden tests.
 * Pure data; tests run every solution.
 */
import type { Quest } from './quests';
import { MASTERS1 } from './masters1';
import { MASTERS2 } from './masters2';

/** One program. `learn` are the lessons to look at again when it doesn’t work yet. */
export type Part = Omit<Quest, 'w'> & { learn: string[] };
export type Master = { w: string; name: string; e: string; parts: [Part, Part, Part] | Part[] };
export function t(id: string, name: string, lv: Quest['lv'], say: string, sol: string, tests: [string, string][], hint: string[], learn: string[], must?: [RegExp, string][]): Part { return { id, name, e: '', lv, say, start: '', sol, tests, hint, learn, must }; }
export const MASTERS: Master[] = [...MASTERS1, ...MASTERS2];
export const MASTER: Record<string, Master> = Object.fromEntries(MASTERS.map(m => [m.w, m]));
export const masterKey = (m: Master, i: number) => `master:${m.w}:${m.parts[i].id}`;
/** How many programs of a test are done, and whether that was without looking at a solution. */
export function sealOf(m: Master, chests: Record<string, true>): { done: number; seal: 'gold' | 'silver' | null } {
  const keys = m.parts.map((_, i) => masterKey(m, i)), done = keys.filter(k => chests['quest:' + k]).length;
  return { done, seal: done < keys.length ? null : keys.some(k => chests['peek:' + k]) ? 'silver' : 'gold' };
}
