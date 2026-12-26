/** Python values as plain JavaScript ones, for drawing them. */
import type { Py } from './run';
import { Nd, PyClass, PyDict, PyFunc, PyList, PyModule, PyObj, PyRange, PySet, PyTuple, type V } from './values';
export type JS = number | string | boolean | null | JS[] | { [k: string]: JS };
export function toJS(py: Py, v: V, deep = 0): JS {
  if (v === null || v === undefined || typeof v === 'boolean' || typeof v === 'string' || typeof v === 'number') return v ?? null;
  if (typeof v === 'bigint') return Number(v); if (deep > 6) return '…';
  const go = (x: V) => toJS(py, x, deep + 1);
  if (v instanceof PyList || v instanceof PyTuple) return v.a.slice(0, 400).map(go);
  if (v instanceof PyDict) return Object.fromEntries(v.keys().slice(0, 200).map(k => [typeof k === 'string' ? k : py.repr(k), go(v.get(k))]));
  if (v instanceof PySet) return [...v.m.values()].map(go);
  if (v instanceof PyRange) return [...py.iter(v)].slice(0, 400).map(go);
  if (v instanceof Nd) { const sh = v.sh, f = (d: number, o: number): JS => (d === sh.length ? go(v.d[o] as V) : Array.from({ length: sh[d] }, (_, i) => f(d + 1, o + i * sh.slice(d + 1).reduce((a, b) => a * b, 1)))); return f(0, 0); }
  if (v instanceof PyObj) return Object.fromEntries([...v.attrs].map(([k, x]) => [k, go(x)]));
  if (v instanceof PyFunc || v instanceof PyClass || v instanceof PyModule) return null;
  try { return py.str(v); } catch { return null; }
}
export const allJS = (py: Py, vars: Record<string, V>) => { const o: Record<string, JS> = {}; for (const k in vars) if (!(vars[k] instanceof PyFunc || vars[k] instanceof PyClass || vars[k] instanceof PyModule)) o[k] = toJS(py, vars[k]); return o; };
