/** What a notebook lesson consists of: files, some cells to start with, and steps that react to what you run. */
import { type JS, allJS, toJS } from '../py/js';
import type { Kernel, Ran, Table } from '../py/kernel';
import type { Step } from '../studio/Guide';
export type Seen = Ran & { src: string; vars: Record<string, JS>; tables: Table[]; value: JS; ask: (e: string) => JS | undefined; ks: Kernel };
/** `sol` is the code that solves it, or the number of a code cell that only has to be run. `fails`: an error is what we want to see. */
export type NbStep = Step<Seen> & { sol: string | number; fails?: boolean; /** The memory has to be emptied first. */ restart?: boolean };
/** This solution means: run every cell from the top. */
export const RUN_ALL = '▶▶';
export type NbTask = { c: string; name: string; files?: Record<string, string>; cells: (string | { md: string })[]; steps: NbStep[]; done: string };
export function seen(k: Kernel, r: Ran, src: string): Seen {
  return { ...r, src, ks: k, vars: allJS(k.py, k.vars()), tables: r.outs.flatMap(o => (o.k === 'table' ? [o.t] : [])), value: toJS(k.py, r.val), ask: e => { const v = k.ask(e); return v === undefined ? undefined : toJS(k.py, v); } };
}
/** Small checks that many steps share. Each gives `null` when all is well. */
export const near = (a: JS | undefined, b: number, t = .005) => typeof a === 'number' && Math.abs(a - b) <= t;
export const all = (...a: [boolean, string][]) => a.find(x => !x[0])?.[1] ?? null;
