/** A Python session that runs the files of a system: yours where you wrote them. */
import { explain } from '../editor/grade';
import { Kernel } from '../py/kernel';
import { type System, home } from './systems';

export type Broken = { file: string; line: number; say: string };
/** A value of ours, written as Python. */
export const py = (v: unknown): string => (v === null || v === undefined ? 'None' : v === true ? 'True' : v === false ? 'False' : Array.isArray(v) ? `[${v.map(py).join(', ')}]` : typeof v === 'object' ? `{${Object.entries(v as object).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(', ')}}` : JSON.stringify(v));
/** Reads which file and line of yours went wrong out of a Python report. */
export function blame(text: string, cell: string): Broken {
  const at = [...text.matchAll(/File "([^"]+)", line (\d+)/g)].filter(m => /\.py$/.test(m[1])).pop(), last = text.trim().split('\n').pop() ?? '', m = /^(\w+)(?:: (.*))?$/.exec(last), t = m?.[1] ?? 'Error', msg = m?.[2] ?? last;
  return { file: at?.[1] ?? '', line: Number(at?.[2] ?? 0), say: explain(t, msg, cell) || last };
}
export class Session {
  k: Kernel; broken: Broken | null = null;
  constructor(sh: { files: Record<string, string> }, s: System, setup: string) {
    const files: Record<string, string> = { ...s.files }; for (const x of s.stages) files[x.file] = x.sol; const dir = home(s); for (const p in sh.files) if (p.startsWith(dir)) files[p.slice(dir.length)] = sh.files[p];
    this.k = new Kernel({ files, ms: 20000, limit: 4e6 }); this.run(`import json\ndef _js(v):\n    return json.dumps(v)\n${setup}`);
  }
  run(code: string): boolean { const r = this.k.run(code); if (r.bad) this.broken = blame(r.bad.text, code); return !r.bad; }
  get(expr: string): any { const r = this.k.run(`_js(${expr})`); if (r.bad) { this.broken = blame(r.bad.text, expr); return undefined; } try { return JSON.parse(String(r.val)); } catch { return undefined; } }
}
