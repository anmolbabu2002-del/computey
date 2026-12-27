/** The memory behind a notebook: every cell runs in the same Python, so names live on until you restart. */
import { parse, type Node, type PyErr } from './parse';
import type { Fig } from './plt';
import { Frame, colText } from './pd';
import { Py, hashing, report } from './run';
import { PyBuiltin, PyModule, PyTuple, type V, err } from './values';

export type Table = { head: string[]; /** The name of the row labels. */ corner?: string; ix: string[]; rows: string[][]; note: string };
export type Out = { k: 'text'; s: string } | { k: 'value'; s: string } | { k: 'table'; t: Table } | { k: 'fig'; f: Fig } | { k: 'err'; type: string; msg: string; line: number; text: string; cell?: number };
export type Ran = { n: number; outs: Out[]; bad?: Extract<Out, { k: 'err' }>; ms: number; steps: number; val: V; text: string; figs: Fig[] };
export type KOpt = { files?: Record<string, string>; dirs?: Set<string>; cwd?: string; ms?: number; limit?: number; /** Runs `!command` lines. */ shell?: (cmd: string) => string; have?: Set<string> };

export function tableOf(py: Py, f: Frame, most = 12): Table {
  const cut = f.ix.length > most, half = Math.floor(most / 2), keep = [...f.ix.keys()].filter(i => !cut || i < half || i >= f.ix.length - half), g = f.rows(keep), txt = g.c.map(([, a]) => cells(py, a)), rows = keep.map((_, i) => txt.map(c => c[i])), ix = f.ix.some(x => x instanceof PyTuple) ? keep.map(i => f.ix[i].a.map((q: V) => py.str(q)).join(' ')) : cells(py, keep.map(i => f.ix[i]));
  if (cut) { rows.splice(half, 0, txt.map(() => '…')); ix.splice(half, 0, '…'); } return { head: g.c.map(x => (x[0] instanceof PyTuple ? x[0].a.map((q: V) => py.str(q)).join(' ') : py.str(x[0]))), corner: f.ixName instanceof PyTuple ? f.ixName.a.map((q: V) => (q === null ? '' : py.str(q))).join(' ') : f.ixName !== null && f.ixName !== undefined ? py.str(f.ixName) : f.colName !== null ? py.str(f.colName) : '', ix, rows, note: `${f.ix.length} rows × ${f.c.length} columns` };
}
const cells = (py: Py, a: V[]): string[] => colText(py, a).map(x => x.trim());

export class Kernel {
  py!: Py; n = 0; had = new Set<string>(); private outs: Out[] = []; private seen = 0;
  constructor(public opt: KOpt = {}) { this.restart(); }
  restart() {
    this.n = 0; this.py = new Py({ ms: this.opt.ms ?? 25000, limit: this.opt.limit ?? 2e6, live: this.opt.files ?? {}, dirs: this.opt.dirs, cwd: this.opt.cwd, have: this.opt.have }); const t = this.py.top.v;
    t.set('display', new PyBuiltin('display', a => { a.forEach(v => this.rich(v)); return null; })); t.set('__sh', new PyBuiltin('sh', a => { const s = this.opt.shell?.(String(a[0])) ?? 'The shell is not connected here.\n'; if (s) this.py.write(s.endsWith('\n') ? s : s + '\n'); return null; }));
    this.py.show = f => { this.flush(); this.outs.push({ k: 'fig', f }); }; this.had = new Set(t.keys());
  }
  private flush() { const o = this.py.out, s = o.slice(this.seen).join(''); this.seen = o.length; const l = this.outs[this.outs.length - 1]; if (!s) return; if (l?.k === 'text') l.s += s; else this.outs.push({ k: 'text', s }); }
  private rich(v: V) { if (v?.quiet) return; this.flush(); const py = this.py; if (v instanceof Frame) this.outs.push({ k: 'table', t: tableOf(py, v) }); else this.outs.push({ k: 'value', s: py.repr(v, true) }); }
  /** Lines that talk to the notebook instead of to Python: !ls, %time, %pip. */
  private magic(src: string): { src: string; time: boolean } {
    let time = false; const ls = src.split('\n').map((l, i) => { const m = /^(\s*)(!|%%?)(.*)$/.exec(l); if (!m) return l; const [, sp, k, r] = m; if (k === '!') return `${sp}__sh(${JSON.stringify(r.trim())})`; const [w, ...rest] = r.trim().split(/\s+/), t = rest.join(' '); if (w === 'time' || w === 'timeit') { time = true; return k === '%%' && i === 0 ? '' : sp + t; } if (w === 'pip' || w === 'ls' || w === 'cd' || w === 'pwd') return `${sp}__sh(${JSON.stringify(r.trim())})`; if (w === 'matplotlib') return ''; if (w === 'reset') return ''; return l; }); return { src: ls.join('\n'), time };
  }
  run(code: string): Ran {
    const py = this.py, n = ++this.n, t0 = Date.now(), figs = py.figs.length; hashing(py); this.outs = []; py.out = []; this.seen = 0; py.len = 0; py.n = 0; py.t0 = t0; py.depth = 0; py.stack = []; py.failing = false; let val: V, bad: Ran['bad']; const m = this.magic(code), from = py.add(`Cell In[${n}]`, code);
    try {
      const t = parse(m.src, from), last: Node | undefined = t[t.length - 1], show = last?.k === 'expr' && !/;\s*(#.*)?$/.test(m.src.trimEnd()) && last.e.k !== 'yield';
      if (py.exec(show ? t.slice(0, -1) : t, py.top).next().done === false) throw err('SyntaxError', "'yield' outside function");
      if (show) { py.tick(last!.line, py.top); val = py.ev(last!.e, py.top); py.top.v.set('_', val); this.flush(); if (val !== null && val !== undefined && !this.draws(last!.e)) this.rich(val); }
    } catch (x) { const e = py.wrap(x) as PyErr; if (!e.line) e.line = py.line; this.flush(); const r = report(py, e); bad = { k: 'err', type: r.type, msg: r.msg, line: r.at * 100000 === from ? r.line : 0, text: r.text, cell: r.at * 100000 === from ? undefined : /^Cell In\[(\d+)/.test(r.file) ? Number(/\d+/.exec(r.file)![0]) : undefined }; }
    this.flush(); for (const f of py.figs.slice(figs)) if (!f.shown) { f.shown = true; this.outs.push({ k: 'fig', f }); } const plt = py.mods.get('matplotlib.pyplot'); if (plt) py.call(plt.attrs.get('close'), []);
    if (m.time && !bad) this.outs.push({ k: 'text', s: `Wall time: ${Math.max(1, Date.now() - t0)} ms\n` }); if (bad) this.outs.push(bad);
    return { n, outs: this.outs, bad, ms: Date.now() - t0, steps: py.n, val, text: this.outs.map(o => (o.k === 'text' || o.k === 'value' ? o.s : '')).join('\n').trim(), figs: py.figs.slice(figs) };
  }
  /** plt.plot(...) at the end of a cell draws; what it returns is of no interest. */
  private draws(e: Node): boolean { if (e.k !== 'call' || e.f.k !== 'attr' || e.f.a.k !== 'name') return false; const m = this.py.top.v.get(e.f.a.v); return m instanceof PyModule && m.name === 'matplotlib.pyplot'; }
  /** Names that the cells have made. */
  vars(): Record<string, V> { const o: Record<string, V> = {}; this.py.top.v.forEach((v, k) => { if (!this.had.has(k) && k !== '_') o[k] = v; }); return o; }
  /** The value of an expression, without leaving a trace. */
  ask(e: string): V { const py = this.py, was = [py.out, py.len, py.n, py.t0, this.seen] as const; py.out = []; py.len = 0; py.n = 0; py.t0 = Date.now(); hashing(py); try { const t = parse(e, py.srcs.length ? (py.srcs.length - 1) * 100000 : 0); return py.ev(t[0].e, py.top); } catch { return undefined; } finally { [py.out, py.len, py.n, py.t0, this.seen] = was; } }
}
