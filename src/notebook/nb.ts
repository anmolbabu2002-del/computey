/** A notebook as data, readable and writable as a real .ipynb file, so it opens in Jupyter and Colab too. */
import type { Out } from '../py/kernel';
export type Cell = { id: string; k: 'code' | 'text'; src: string; n?: number; outs?: Out[]; ms?: number };
let c = 0; export const newId = () => `c${Date.now().toString(36)}${(c++).toString(36)}`;
export const cell = (src = '', k: Cell['k'] = 'code'): Cell => ({ id: newId(), k, src });
const lines = (s: string) => s.split('\n').map((l, i, a) => (i < a.length - 1 ? l + '\n' : l)).filter((l, i, a) => l || a.length === 1 || i < a.length - 1).filter(l => l !== '' || !s);
export function toIpynb(cs: Cell[]): string {
  const out = (o: Out, n: number): any => (o.k === 'text' ? { name: 'stdout', output_type: 'stream', text: lines(o.s) } : o.k === 'value' ? { data: { 'text/plain': lines(o.s) }, execution_count: n, metadata: {}, output_type: 'execute_result' } : o.k === 'table' ? { data: { 'text/html': [html(o)], 'text/plain': [o.t.note] }, execution_count: n, metadata: {}, output_type: 'execute_result' } : o.k === 'err' ? { ename: o.type, evalue: o.msg, output_type: 'error', traceback: o.text.split('\n') } : null);
  return JSON.stringify({ cells: cs.map(x => (x.k === 'text' ? { cell_type: 'markdown', id: x.id, metadata: {}, source: lines(x.src) } : { cell_type: 'code', execution_count: x.n ?? null, id: x.id, metadata: {}, outputs: (x.outs ?? []).map(o => out(o, x.n ?? 0)).filter(Boolean), source: lines(x.src) })), metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' }, language_info: { name: 'python' } }, nbformat: 4, nbformat_minor: 5 }, null, 1);
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'), html = (o: Extract<Out, { k: 'table' }>) => `<table><thead><tr><th></th>${o.t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${o.t.rows.map((r, i) => `<tr><th>${esc(o.t.ix[i])}</th>${r.map(q => `<td>${esc(q)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
/** Reads any notebook file. Broken files give `null`. */
export function fromIpynb(s: string): Cell[] | null {
  let j: any; try { j = JSON.parse(s); } catch { return null; } if (!j || !Array.isArray(j.cells)) return null; const T = (x: any) => (Array.isArray(x) ? x.join('') : typeof x === 'string' ? x : ''), seen = new Set<string>();
  return j.cells.filter((x: any) => x && typeof x === 'object').map((x: any): Cell => { let id = typeof x.id === 'string' && x.id ? x.id : newId(); if (seen.has(id)) id = newId(); seen.add(id); const code = x.cell_type === 'code', outs: Out[] = code && Array.isArray(x.outputs) ? x.outputs.flatMap((o: any): Out[] => (o?.output_type === 'stream' ? [{ k: 'text', s: T(o.text) }] : o?.output_type === 'error' ? [{ k: 'err', type: String(o.ename), msg: String(o.evalue), line: 0, text: T(o.traceback) }] : o?.data?.['text/plain'] && !o.data['text/html'] ? [{ k: 'value', s: T(o.data['text/plain']) }] : [])) : []; return { id, k: code ? 'code' : 'text', src: T(x.source), ...(code && typeof x.execution_count === 'number' ? { n: x.execution_count } : {}), ...(outs.length ? { outs } : {}) }; });
}
