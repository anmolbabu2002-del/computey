/** Runs the tree that parse.ts builds. Expressions are plain calls; statements are generators, so `yield` can pause them. */
import { type Node, PyErr, parse } from './parse';
import { type Kw, MODS } from './lib';
import { EXC, HUGE, Nd, TYPES, PyBytes, bare, digits, fits, into, PyBound, PyBuiltin, PyClass, PyDict, PyFunc, PyIter, PyList, PyModule, PyObj, PyProp, PyRange, PySet, PyTuple, Raw, Scope, type V, big, err, fl, hk, idOf, idx, isInt, isNum, qs, setHash, tname, toFixed } from './values';
import { BUILT, METH, wake } from './builtins';
import { wait } from './aio';
import type { Fig } from './plt';
import { at } from './path';
import { MORE } from './morepy';
import { ndBin, ndCmp, ndGet, ndIter, ndSet, ndStr, ndUn, ndAttr } from './np';

export type Step = { line: number; vars: Record<string, string>; out: number; fn: string };
export type Result = { out: string; err?: { type: string; msg: string; line: number; text: string; file?: string }; steps: Step[]; vars: Record<string, V>; cut?: boolean };
type Opt = { trace?: number; limit?: number; ms?: number; files?: Record<string, string>; input?: string[]; seed?: Record<string, V>; shapes?: string[]; name?: string; /** Work on these files directly instead of on a copy. */ live?: Record<string, string>; dirs?: Set<string>; cwd?: string; argv?: string[]; env?: Record<string, string>; /** Installed libraries; without it everything can be imported. */ have?: Set<string>; /** The folder of the program: its own modules are looked for there. */ here?: string };

const BRK = { brk: 1 }, CNT = { cnt: 1 }; const TREES: Record<string, ReturnType<typeof parse>> = {}; type Sig = null | { brk?: 1; cnt?: 1; ret?: V };

export class Py {
  /** Seconds that were slept, but never waited for. */
  /** Seconds the program slept. Sleeping costs no real time; `marks` remembers what had been printed before each nap. */
  marks: [number, number][] = []; private naps = 0; get skew() { return this.naps; } set skew(v: number) { if (v > this.naps) this.marks.push([v, this.len]); this.naps = v; }
  cpu() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; }
  out: string[] = []; len = 0; n = 0; line = 0; depth = 0; stack: [string, number][] = []; steps: Step[] = []; top = new Scope(null, null); t0 = Date.now(); mods = new Map<string, PyModule>(); libs = new Map<string, Map<string, V>>(); inp: string[]; figs: Fig[] = []; limit: number; files: Record<string, string>; dirs: Set<string>; cwd: string; argv: string[]; env: Record<string, string>;
  /** Where each block of 100,000 line numbers comes from: the program, a cell, or one of your own modules. */
  srcs: { name: string; src: string }[] = [];
  add(name: string, src: string) { this.srcs.push({ name, src }); return (this.srcs.length - 1) * BLOCK; }
  where(line: number) { const f = this.srcs[Math.floor(line / BLOCK)], n = line % BLOCK; return { name: f?.name ?? 'main.py', line: n, text: f?.src.split('\n')[n - 1]?.trim() ?? '', i: Math.floor(line / BLOCK) }; }
  show?: (f: Fig) => void; /** What the program tells the shell when it ends: 0 is fine. */ code = 0;
  constructor(public opt: Opt = {}) { this.inp = [...(opt.input ?? [])]; this.limit = opt.limit ?? 400000; this.files = opt.live ?? bare(opt.files); this.dirs = opt.dirs ?? new Set(); this.cwd = opt.cwd ?? ''; this.argv = opt.argv ?? [opt.name ?? 'main.py']; this.env = opt.env ?? { HOME: '/home/me', USER: 'me' }; for (const [k, v] of BUILT(this)) this.top.v.set(k, v); this.top.v.set('__name__', '__main__'); }
  write(s: string) { if (this.len > 60000) throw Object.assign(err('MemoryError', 'too much output'), { fatal: true }); this.out.push(s); this.len += s.length; }
  tick(line: number, env: Scope) {
    this.line = line; if (++this.n > this.limit || (this.n % 512 === 0 && Date.now() - this.t0 > (this.opt.ms ?? 4000))) throw Object.assign(err('Timeout', 'this program does not seem to stop'), { fatal: true });
    if (this.opt.trace && !env.g.lib && this.steps.length < this.opt.trace) { const vars: Record<string, string> = {}, see = (s: Scope) => s.v.forEach((v, k) => { if (!(v instanceof PyFunc || v instanceof PyClass || v instanceof PyModule || v instanceof PyBuiltin) && !k.startsWith('__')) vars[k] = this.short(v); }); if (env !== this.top && env.top) see(env); else see(this.top); this.steps.push({ line, vars, out: this.len, fn: this.stack.length ? this.stack[this.stack.length - 1][0] : '' }); }
  }
  short(v: V) { const s = this.repr(v); return s.length > 60 ? s.slice(0, 57) + '...' : s; }

  // ---------------------------------------------------------------- names
  look(n: string, env: Scope): V {
    if (!env.globals.has(n)) for (let s: Scope | null = env; s; s = s.up) { if (s.v.has(n)) return s.v.get(n); if (s === env && s.loc?.has(n) && !s.non.has(n)) throw err('UnboundLocalError', `cannot access local variable '${n}' where it is not associated with a value`); }
    const t = env.g.v; if (t.has(n)) return t.get(n); throw err('NameError', `name '${n}' is not defined`);
  }
  put(n: string, v: V, env: Scope) { if (env.globals.has(n)) env.g.v.set(n, v); else if (env.non.has(n)) { for (let s = env.up; s; s = s.up) if (s.v.has(n)) { s.v.set(n, v); return; } } else env.v.set(n, v); }

  // ---------------------------------------------------------------- expressions
  ev(n: Node, env: Scope): V {
    switch (n.k) {
      case 'const': return n.v;
      case 'name': return this.look(n.v, env); case 'bytes': return PyBytes.lit(n.v);
      case 'bin': return this.bin(n.op, this.ev(n.a, env), this.ev(n.b, env));
      case 'call': return this.callNode(n, env);
      case 'attr': return this.attr(this.ev(n.a, env), n.n);
      case 'idx': { const a = this.ev(n.a, env); return this.get(a, this.ev(n.i, env)); }
      case 'slice': return { sl: 1, a: n.a ? this.ev(n.a, env) : null, b: n.b ? this.ev(n.b, env) : null, c: n.c ? this.ev(n.c, env) : null };
      case 'cmp': { let a = this.ev(n.a, env), r: V = true; for (let i = 0; i < n.ops.length; i++) { const b = this.ev(n.bs[i], env); r = this.cmp(n.ops[i], a, b); if (i < n.ops.length - 1 && !this.truth(r)) return r; a = b; } return r; }
      case 'and': { const a = this.ev(n.a, env); return this.truth(a) ? this.ev(n.b, env) : a; }
      case 'or': { const a = this.ev(n.a, env); return this.truth(a) ? a : this.ev(n.b, env); }
      case 'not': return !this.truth(this.ev(n.a, env));
      case 'un': return this.un(n.op, this.ev(n.a, env));
      case 'tern': return this.truth(this.ev(n.c, env)) ? this.ev(n.a, env) : this.ev(n.b, env);
      case 'list': return new PyList(this.many(n.a, env)); case 'tuple': return new PyTuple(this.many(n.a, env)); case 'set': return new PySet(this.many(n.a, env));
      case 'dict': { const d = new PyDict(); for (const [k, v] of n.a) if (k) d.set(this.ev(k, env), this.ev(v, env)); else { const o = this.ev(v, env); for (const x of o.keys()) d.set(x, o.get(x)); } return d; }
      case 'fstr': return n.ps.map((p: any) => (typeof p === 'string' ? p : this.piece(p, env))).join('');
      case 'lambda': return new PyFunc('<lambda>', this.defs(n.ps, env), null, n.e, env, false, new Set(n.ps.map((p: any) => p.n)));
      case 'comp': return this.comp(n, env);
      case 'walrus': { const v = this.ev(n.e, env); this.put(n.v.v, v, env); return v; }
      case 'star': throw err('SyntaxError', "can't use starred expression here");
      case 'yield': case 'yieldfrom': throw err('SyntaxError', "'yield' can only stand alone or after = here");
    }
    throw err('SyntaxError', 'invalid syntax');
  }
  many(a: Node[], env: Scope): V[] { const r: V[] = []; for (const x of a) if (x.k === 'star') into(r, this.iter(this.ev(x.e, env))); else r.push(this.ev(x, env)); return r; }
  piece(p: any, env: Scope): string { const v = this.ev(p.e, env), sp = p.spec.map((x: any) => (typeof x === 'string' ? x : this.piece(x, env))).join(''), t = p.conv === 'r' ? this.repr(v) : p.conv === 's' ? this.str(v) : v; return (p.eq ?? '') + (p.eq && !p.conv && !sp ? this.repr(v) : this.fmt(t, sp)); }
  comp(n: Node, env: Scope): V {
    const me = this, sc = new Scope(env, env.top ?? env); sc.globals = env.globals; const first = this.iter(this.ev(n.fs[0].it, env));
    function* go(i: number): Generator<V> { if (i === n.fs.length) { yield n.kind === 'dict' ? [me.ev(n.e, sc), me.ev(n.v, sc)] : me.ev(n.e, sc); return; } const f = n.fs[i]; for (const x of i ? me.iter(me.ev(f.it, sc)) : first) { me.n++; if ((me.n & 255) === 0) me.tickQuick(); me.bind(f.v, x, sc); if (f.c.every((c: Node) => me.truth(me.ev(c, sc)))) yield* go(i + 1); } }
    if (n.kind === 'gen') return new PyIter(go(0), 'generator'); if (n.kind === 'list') return new PyList([...go(0)]); if (n.kind === 'set') return new PySet(go(0)); const d = new PyDict(); for (const [k, v] of go(0)) d.set(k, v); return d;
  }
  tickQuick() { if (this.n > this.limit * 3 || Date.now() - this.t0 > (this.opt.ms ?? 4000)) throw Object.assign(err('Timeout', 'this program does not seem to stop'), { fatal: true }); }
  /** Built-in loops, like sum(range(10**12)), look at the clock too. `i`: how many so far. */
  pulse(i: number, most = 1e7) { if (i >= most) throw Object.assign(err('MemoryError', 'that is too much for here'), { fatal: true }); if (Date.now() - this.t0 > (this.opt.ms ?? 4000)) throw Object.assign(err('Timeout', 'this program does not seem to stop'), { fatal: true }); }
  defs(ps: any[], env: Scope) { return ps.map(p => ({ n: p.n, s: p.s, has: !!p.d, d: p.d ? this.ev(p.d, env) : undefined })); }

  truth(v: V): boolean {
    switch (typeof v) { case 'boolean': return v; case 'bigint': return v !== 0n; case 'number': return v !== 0; case 'string': return v.length > 0; }
    if (v === null || v === undefined) return false; if (v instanceof PyList || v instanceof PyTuple) return v.a.length > 0; if (v instanceof PyDict || v instanceof PySet) return v.m.size > 0; if (v instanceof PyRange) return v.n > 0;
    if (v?.truth) return v.truth(); if (v instanceof Nd) { if (v.n > 1) throw err('ValueError', 'The truth value of an array with more than one element is ambiguous. Use a.any() or a.all()'); return !!v.n && this.truth(v.d[0]); }
    if (v instanceof PyObj) { const b = v.cls.find('__bool__'); if (b) return this.truth(this.call(new PyBound(v, b), [])); const l = v.cls.find('__len__'); if (l) return this.truth(this.call(new PyBound(v, l), [])); } if (v.pyType && v.len) return v.len() > 0; return true;
  }
  un(o: string, a: V): V {
    if (a instanceof Nd) return ndUn(o, a); if (a instanceof PyObj) { const f = a.cls.find(o === '-' ? '__neg__' : o === '~' ? '__invert__' : '__pos__'); if (f) return this.call(new PyBound(a, f), []); }
    if (a?.un) return a.un(o); if (!isNum(a) || (o === '~' && !isInt(a))) throw err('TypeError', `bad operand type for unary ${o}: '${tname(a)}'`); if (o === '-') return isInt(a) ? -big(a) : -a; if (o === '~') return ~big(a); return isInt(a) ? big(a) : a;
  }
  bin(o: string, a: V, b: V): V {
    if (typeof a === 'bigint' && typeof b === 'bigint') { if (o === '+') return a + b; if (o === '-') return a - b; if (o === '*') return a > HUGE || b > HUGE || a < -HUGE || b < -HUGE ? fits(a) && fits(b) && a * b : a * b; }
    if ((a instanceof Nd || b instanceof Nd) && !a?.binop && !b?.binop) { const x = b instanceof PyObj ? this.dunder(o, a, b) : undefined; return x !== undefined ? x : ndBin(this, o, a, b); }
    if (isNum(a) && isNum(b)) return this.num(o, a, b);
    if (a?.binop) { const r = a.binop(o, b, false); if (r !== undefined) return r; } if (b?.binop) { const r = b.binop(o, a, true); if (r !== undefined) return r; }
    if (o === '+') {
      if (typeof a === 'string' && typeof b === 'string') { if (a.length + b.length > 2e7) throw err('MemoryError', 'that text is too long for here'); return a + b; } if (a instanceof PyList && b instanceof PyList) { if (a.a.length + b.a.length > 5e6) throw err('MemoryError', 'that list is too long for here'); return new PyList(a.a.concat(b.a)); } if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple([...a.a, ...b.a]);
      if (!(a instanceof PyObj) && !(b instanceof PyObj)) { if (typeof a === 'string') throw err('TypeError', `can only concatenate str (not "${tname(b)}") to str`); if (a instanceof PyList) throw err('TypeError', `can only concatenate list (not "${tname(b)}") to list`); if (a instanceof PyTuple) throw err('TypeError', `can only concatenate tuple (not "${tname(b)}") to tuple`); }
    }
    if (o === '*') { const [s, n] = isInt(b) ? [a, b] : [b, a]; if (isInt(n)) { const k = Math.max(0, Number(n)); if (typeof s === 'string') { if (s.length * k > 1e6) throw err('MemoryError', ''); return s.repeat(k); } if (s instanceof PyList || s instanceof PyTuple) { if (s.a.length * k > 2e6) throw err('MemoryError', ''); const r: V[] = []; for (let i = 0; i < k; i++) into(r, s.a); return s instanceof PyList ? new PyList(r) : new PyTuple(r); } } if (typeof a === 'string' || a instanceof PyList) if (typeof b !== 'object' || b instanceof PyList) throw err('TypeError', `can't multiply sequence by non-int of type '${tname(b)}'`); }
    if (o === '%' && typeof a === 'string') return this.pct(a, b);
    if (a instanceof PySet && b instanceof PySet) { if (o === '|') return new PySet([...a.m.values(), ...b.m.values()]); if (o === '&') return new PySet([...a.m.values()].filter(x => b.has(x))); if (o === '-') return new PySet([...a.m.values()].filter(x => !b.has(x))); if (o === '^') return new PySet([...[...a.m.values()].filter(x => !b.has(x)), ...[...b.m.values()].filter(x => !a.has(x))]); }
    if (a instanceof PyDict && b instanceof PyDict) { if (o === '|') { const d = new PyDict(); for (const q of [a, b]) for (const [k, v] of q.m.values()) d.set(k, v); return d; } if (a.kind === 'Counter' && (o === '+' || o === '-')) { const d = new PyDict(); d.kind = 'Counter'; d.def = 0n; for (const k of new Set([...a.keys(), ...b.keys()])) { const v = this.bin(o, a.get(k) ?? 0n, b.get(k) ?? 0n); if (v > 0) d.set(k, v); } return d; } }
    const r = this.dunder(o, a, b); if (r !== undefined) return r;
    throw err('TypeError', `unsupported operand type(s) for ${o === '**' ? '** or pow()' : o}: '${tname(a)}' and '${tname(b)}'`);
  }
  dunder(o: string, a: V, b: V): V { const N: Record<string, string> = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'truediv', '//': 'floordiv', '%': 'mod', '**': 'pow', '@': 'matmul', '&': 'and', '|': 'or', '^': 'xor' }, k = N[o]; if (a instanceof PyObj) { const f = a.cls.find(`__${k}__`); if (f) return this.call(new PyBound(a, f), [b]); } if (b instanceof PyObj) { const f = b.cls.find(`__r${k}__`); if (f) return this.call(new PyBound(b, f), [a]); } return undefined; }
  num(o: string, a: V, b: V): V {
    const both = isInt(a) && isInt(b);
    if (both) { const x = big(a), y = big(b); switch (o) {
      case '+': return x + y; case '-': return x - y; case '*': return fits(x) * fits(y);
      case '/': if (y === 0n) throw err('ZeroDivisionError', 'division by zero'); return Number(x) / Number(y);
      case '//': { if (y === 0n) throw err('ZeroDivisionError', 'integer division or modulo by zero'); const q = x / y; return x % y !== 0n && (x < 0n) !== (y < 0n) ? q - 1n : q; }
      case '%': { if (y === 0n) throw err('ZeroDivisionError', 'integer modulo by zero'); const r = x % y; return r !== 0n && (r < 0n) !== (y < 0n) ? r + y : r; }
      case '**': if (y < 0n) { if (x === 0n) throw err('ZeroDivisionError', 'zero to a negative power'); return Number(x) ** Number(y); } if (x === 0n || x === 1n || x === -1n) return x ** y; if (y > 1000000n || (x < 0n ? -x : x).toString(16).length * 4 * Number(y) > 1.5e6) throw err('MemoryError', 'that number is too big for here'); return x ** y;
      case '&': case '|': case '^': { const r = o === '&' ? x & y : o === '|' ? x | y : x ^ y; return typeof a === 'boolean' && typeof b === 'boolean' ? r === 1n : r; } case '<<': case '>>': if (y < 0n) throw err('ValueError', 'negative shift count'); if (o === '>>') return x >> y; if (y > 1000000n) throw err('MemoryError', 'that number is too big for here'); return fits(x) << y; } }
    const x = Number(a), y = Number(b); switch (o) {
      case '+': return x + y; case '-': return x - y; case '*': return x * y; case '/': if (y === 0) throw err('ZeroDivisionError', 'float division by zero'); return x / y;
      case '//': if (y === 0) throw err('ZeroDivisionError', 'float floor division by zero'); return Math.floor(x / y);
      case '%': { if (y === 0) throw err('ZeroDivisionError', 'float modulo by zero'); const r = x % y; return r !== 0 && (r < 0) !== (y < 0) ? r + y : r; }
      case '**': { if (x === 0 && y < 0) throw err('ZeroDivisionError', 'zero to a negative power'); const r = x ** y; if (!Number.isFinite(r) && Number.isFinite(x) && Number.isFinite(y)) throw err('OverflowError', "(34, 'Numerical result out of range')"); return r; } }
    throw err('TypeError', `unsupported operand type(s) for ${o}: '${tname(a)}' and '${tname(b)}'`);
  }

  // ---------------------------------------------------------------- comparing
  eq(a: V, b: V): boolean {
    if (a === b) return !(typeof a === 'number' && Number.isNaN(a)); if (isNum(a) && isNum(b)) return typeof a === 'bigint' && typeof b === 'bigint' ? a === b : Number(a) === Number(b);
    if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) return a.a.length === b.a.length && a.a.every((x: V, i: number) => this.eq(x, b.a[i]));
    if (a instanceof PyDict && b instanceof PyDict) return a.m.size === b.m.size && [...a.m.values()].every(([k, v]) => b.has(k) && this.eq(v, b.get(k))); if (a instanceof PySet && b instanceof PySet) return a.m.size === b.m.size && [...a.m.keys()].every(k => b.m.has(k));
    if (a instanceof PyRange && b instanceof PyRange) return a.a === b.a && a.b === b.b && a.c === b.c;
    for (const [x, y] of [[a, b], [b, a]]) if (x instanceof PyObj) { const f = x.cls.find('__eq__'); if (f) return this.truth(this.call(new PyBound(x, f), [y])); } else if (x?.order !== undefined) { const o = x.like?.(y); if (o) return x.order === o.order; } return false;
  }
  lt(a: V, b: V, sym = '<'): boolean { if (a instanceof Nd && a.sc) a = a.d[0]; if (b instanceof Nd && b.sc) b = b.d[0];
    if (isNum(a) && isNum(b)) return a < b; if (typeof a === 'string' && typeof b === 'string') return a < b; if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) { for (let i = 0; i < Math.min(a.a.length, b.a.length); i++) if (!this.eq(a.a[i], b.a[i])) return this.lt(a.a[i], b.a[i], sym); return a.a.length < b.a.length; }
    if (a?.order !== undefined) { const o = a.like(b); if (o) return a.order < o.order; } else if (b?.order !== undefined) { const o = b.like(a); if (o) return o.order < b.order; }
    if (a instanceof PyObj) { const f = a.cls.find('__lt__'); if (f) return this.truth(this.call(new PyBound(a, f), [b])); } if (b instanceof PyObj) { const f = b.cls.find('__gt__'); if (f) return this.truth(this.call(new PyBound(b, f), [a])); } throw err('TypeError', `'${sym}' not supported between instances of '${tname(a)}' and '${tname(b)}'`);
  }
  has(a: V, b: V): boolean { if (typeof b === 'string') { if (typeof a !== 'string') throw err('TypeError', `'in <string>' requires string as left operand, not ${tname(a)}`); return b.includes(a); } if (b instanceof PyDict || b instanceof PySet) return b.has(a); if (b instanceof PyRange) { const x = Number(a); return isNum(a) && Number.isInteger(x) && (b.c > 0 ? x >= b.a && x < b.b : x <= b.a && x > b.b) && (x - b.a) % b.c === 0; } if (b instanceof PyObj) { const f = b.cls.find('__contains__'); if (f) return this.truth(this.call(new PyBound(b, f), [a])); } if (b instanceof Nd) return b.d.some(x => this.eq(x, a)); if (b?.contains) return b.contains(a); for (const x of this.iter(b, `argument of type '${tname(b)}' is not iterable`)) if (this.eq(x, a)) return true; return false; }
  cmp(o: string, a: V, b: V): V {
    if (o === 'is') return a === b || (a instanceof PyList ? false : typeof a !== 'object' && a === b); if (o === 'is not') return !(a === b); if (o === 'in') return this.has(a, b); if (o === 'not in') return !this.has(a, b);
    if ((a instanceof Nd && !b?.cmpop) || (b instanceof Nd && !a?.cmpop)) return ndCmp(this, o, a, b); if (a?.cmpop) return a.cmpop(o, b); 
    if (a instanceof PySet && b instanceof PySet && o !== '==' && o !== '!=') { const sub = (x: PySet, y: PySet) => [...x.m.keys()].every(k => y.m.has(k)); return o === '<=' ? sub(a, b) : o === '>=' ? sub(b, a) : o === '<' ? sub(a, b) && a.m.size < b.m.size : sub(b, a) && b.m.size < a.m.size; }
    if (o === '==') return this.eq(a, b); if (o === '!=') return !this.eq(a, b);
    if (a instanceof PyObj) { const f = a.cls.find(({ '<': '__lt__', '>': '__gt__', '<=': '__le__', '>=': '__ge__' } as any)[o]); if (f) return this.call(new PyBound(a, f), [b]); }
    if (typeof a === 'number' && Number.isNaN(a)) return false; if (typeof b === 'number' && Number.isNaN(b)) return false;
    switch (o) { case '<': return this.lt(a, b, o); case '>': return this.lt(b, a) || false; case '<=': return !this.ltS(b, a, a, b, o); default: return !this.ltS(a, b, a, b, o); }
  }
  ltS(x: V, y: V, a: V, b: V, o: string) { try { return this.lt(x, y); } catch (e) { if (e instanceof PyErr && e.type === 'TypeError') throw err('TypeError', `'${o}' not supported between instances of '${tname(a)}' and '${tname(b)}'`); throw e; } }
  sort(a: V[], key: V, rev: V): V[] { const ks = key ? a.map(x => this.call(key, [x])) : a, ix = a.map((_, i) => i), r = this.truth(rev); let bad: any = null; ix.sort((i, j) => { if (bad) return 0; try { if (this.lt(ks[i], ks[j])) return r ? 1 : -1; if (this.lt(ks[j], ks[i])) return r ? -1 : 1; return i - j; } catch (e) { bad = e; return 0; } }); if (bad) { if (bad instanceof PyErr && bad.type === 'TypeError') for (let i = 1; i < ks.length; i++) this.lt(ks[i], ks[i - 1]); throw bad; } return ix.map(i => a[i]); }

  // ---------------------------------------------------------------- iterating
  iter(v: V, m?: string): Iterable<V> {
    if (v instanceof PyList) { return (function* () { for (let i = 0; i < v.a.length; i++) yield v.a[i]; })(); } if (v instanceof PyTuple) return v.a; if (typeof v === 'string') return v; const me = this; if (v instanceof PyRange) return (function* () { for (let i = 0, n = v.n; i < n; i++) { if ((i & 4095) === 4095) me.pulse(i); yield BigInt(v.a + i * v.c); } })();
    if (v instanceof PyDict) return (function* () { const n = v.m.size; for (const [k] of v.m.values()) { yield k; if (v.m.size !== n) throw err('RuntimeError', 'dictionary changed size during iteration'); } })(); if (v instanceof PySet) return v.m.values(); if (v instanceof PyIter) return { [Symbol.iterator]: () => { let i = 0; return { next: () => { if ((++i & 1023) === 0) me.pulse(i, 4e6); return v.it.next(); } }; } }; if (v instanceof Nd) return ndIter(v);
    if (v instanceof PyObj) { const f = v.cls.find('__iter__'); if (f) { const it = this.call(new PyBound(v, f), []); if (!(it instanceof PyObj)) return this.iter(it); return (function* () { const nx = it.cls.find('__next__'); for (;;) { let x; try { x = me.call(new PyBound(it, nx), []); } catch (e) { if (e instanceof PyErr && e.type === 'StopIteration') return; throw e; } yield x; } })(); } const gi = v.cls.find('__getitem__'); if (gi) return (function* () { for (let i = 0n; ; i++) { let x; try { x = me.call(new PyBound(v, gi), [i]); } catch (e) { if (e instanceof PyErr && e.type === 'IndexError') return; throw e; } yield x; } })(); }
    if (v?.pyIter) return v.pyIter(); throw err('TypeError', m ?? `'${tname(v)}' object is not iterable`);
  }
  bind(t: Node, v: V, env: Scope) {
    if (t.k === 'name') { this.put(t.v, v, env); return; } if (t.k === 'attr') { this.setAttr(this.ev(t.a, env), t.n, v); return; } if (t.k === 'idx') { this.setItem(this.ev(t.a, env), this.ev(t.i, env), v); return; }
    const a = [...this.iter(v, `cannot unpack non-iterable ${tname(v)} object`)], s = t.a.findIndex((x: Node) => x.k === 'star'), n = t.a.length;
    if (s >= 0) { if (a.length < n - 1) throw err('ValueError', `not enough values to unpack (expected at least ${n - 1}, got ${a.length})`); const k = a.length - n + 1; t.a.forEach((x: Node, i: number) => (i < s ? this.bind(x, a[i], env) : i === s ? this.bind(x.e, new PyList(a.slice(s, s + k)), env) : this.bind(x, a[i + k - 1], env))); return; }
    if (a.length > n) throw err('ValueError', `too many values to unpack (expected ${n}${v instanceof PyList || v instanceof PyTuple || v instanceof PyDict ? `, got ${a.length}` : ''})`.replace(/, got \d+\)/, PYV < 14 ? ')' : '$&')); if (a.length < n) throw err('ValueError', `not enough values to unpack (expected ${n}, got ${a.length})`); t.a.forEach((x: Node, i: number) => this.bind(x, a[i], env));
  }
  span(s: any, n: number): number[] { const c = s.c === null ? 1 : idx(s.c, 'slice indices must be integers or None or have an __index__ method'.slice(0, 29)), f = (v: V, d: number, lo: number, hi: number) => { if (v === null) return d; if (!isInt(v)) throw err('TypeError', 'slice indices must be integers or None or have an __index__ method'); let k = Number(v); if (k < 0) k += n; return Math.max(lo, Math.min(hi, k)); }; if (c === 0) throw err('ValueError', 'slice step cannot be zero'); const r: number[] = []; if (c > 0) for (let i = f(s.a, 0, 0, n), e = f(s.b, n, 0, n); i < e; i += c) r.push(i); else for (let i = f(s.a, n - 1, -1, n - 1), e = f(s.b, -1, -1, n - 1); i > e; i += c) r.push(i); return r; }
  get(a: V, i: V): V {
    if (a instanceof PyList || a instanceof PyTuple || typeof a === 'string') { const s = typeof a === 'string', arr: any = s ? a : a.a, w = tname(a); if (i?.sl) { const r = this.span(i, arr.length).map(k => arr[k]); return s ? r.join('') : a instanceof PyList ? new PyList(r) : new PyTuple(r); } let k = idx(i, s ? 'string indices must be integers' : `${w} indices must be integers or slices`); if (k < 0) k += arr.length; if (k < 0 || k >= arr.length) throw err('IndexError', `${s ? 'string' : w} index out of range`); return arr[k]; }
    if (a instanceof PyDict) { const r = a.m.get(hk(i)); if (r) return r[1]; if (a.def !== undefined) { if (a.kind === 'Counter') return 0n; const v = this.call(a.def, []); a.set(i, v); return v; } throw new PyErr('KeyError', this.repr(i), 0, undefined); }
    if (a instanceof Nd) return ndGet(this, a, i); if (a instanceof PyRange) { if (i?.sl) { const r = this.span(i, a.n); return new PyRange(a.a + (r[0] ?? 0) * a.c, r.length ? a.a + r[r.length - 1] * a.c + Math.sign(a.c) * Math.sign(r.length > 1 ? r[1] - r[0] : 1) : a.a, a.c * (r.length > 1 ? r[1] - r[0] : 1)); } let k = idx(i, 'range indices must be integers or slices'); if (k < 0) k += a.n; if (k < 0 || k >= a.n) throw err('IndexError', 'range object index out of range'); return BigInt(a.a + k * a.c); }
    if (a instanceof PyObj) { const f = a.cls.find('__getitem__'); if (f) return this.call(new PyBound(a, f), [i]); } if (a?.getitem) return a.getitem(i, this); if (a instanceof PyClass) return a; throw err('TypeError', `'${tname(a)}' object is not subscriptable`);
  }
  setItem(a: V, i: V, v: V) {
    if (a instanceof PyList) { if (i?.sl) { const r = this.span(i, a.a.length), x = [...this.iter(v)]; if (i.c === null) { const s = r.length ? r[0] : Math.min(a.a.length, Math.max(0, i.a === null ? 0 : Number(i.a) < 0 ? Number(i.a) + a.a.length : Number(i.a))); if (x.length < 1e4) a.a.splice(s, r.length, ...x); else a.a = a.a.slice(0, s).concat(x, a.a.slice(s + r.length)); } else { if (x.length !== r.length) throw err('ValueError', `attempt to assign sequence of size ${x.length} to extended slice of size ${r.length}`); r.forEach((k, j) => { a.a[k] = x[j]; }); } return; } let k = idx(i); if (k < 0) k += a.a.length; if (k < 0 || k >= a.a.length) throw err('IndexError', 'list assignment index out of range'); a.a[k] = v; return; }
    if (a instanceof PyDict) { a.set(i, v); return; } if (a instanceof Nd) { ndSet(this, a, i, v); return; } if (a instanceof PyObj) { const f = a.cls.find('__setitem__'); if (f) { this.call(new PyBound(a, f), [i, v]); return; } } if (a?.setitem) { a.setitem(i, v, this); return; } throw err('TypeError', `'${tname(a)}' object does not support item assignment`);
  }
  delItem(a: V, i: V) { if (a instanceof PyList) { if (i?.sl) { const r = new Set(this.span(i, a.a.length)); a.a = a.a.filter((_: V, k: number) => !r.has(k)); return; } let k = idx(i); if (k < 0) k += a.a.length; if (k < 0 || k >= a.a.length) throw err('IndexError', 'list assignment index out of range'); a.a.splice(k, 1); return; } if (a instanceof PyDict) { if (!a.del(i)) throw err('KeyError', this.repr(i)); return; } throw err('TypeError', `'${tname(a)}' object doesn't support item deletion`); }

  // ---------------------------------------------------------------- attributes and calls
  attr(o: V, n: string): V {
    if (o instanceof PyObj) { if (n === '__class__') return o.cls; if (n === '__dict__') { const d = new PyDict(); o.attrs.forEach((v, k) => d.set(k, v)); d.set = (k, v) => { o.attrs.set(k, v); return PyDict.prototype.set.call(d, k, v) as PyDict; }; return d; } const c = o.cls.find(n); if (c instanceof PyProp && c.kind === 'property') return this.call(c.f, [o]); if (o.attrs.has(n)) return o.attrs.get(n); if (c !== undefined) return this.bound(o, c, o.cls); if (n === 'args' && o.attrs.has('$args')) return o.attrs.get('$args'); const ga = o.cls.find('__getattr__'); if (ga) return this.call(new PyBound(o, ga), [n]); throw err('AttributeError', `'${o.cls.name}' object has no attribute '${n}'`); }
    if (o instanceof PyClass) { if (n === '__name__' || n === '__qualname__') return o.name.startsWith('numpy.') ? o.name.slice(6) : o.name; if (n === '__mro__') { const m: PyClass[] = [], go = (c: PyClass) => { if (!m.includes(c)) m.push(c); c.bases.forEach(go); }; go(o); return new PyTuple(m); } if (n === '__dict__') { const d = new PyDict(); o.attrs.forEach((v, k) => d.set(k, v)); return d; } const c = o.find(n); if (c !== undefined) return c instanceof PyProp ? (c.kind === 'classmethod' ? new PyBound(o, c.f) : c.kind === 'staticmethod' ? c.f : c) : c; const m = this.typeMethod(o, n); if (m) return m; throw err('AttributeError', `type object '${o.name}' has no attribute '${n}'`); }
    if (o instanceof PyModule) { if (o.attrs.has(n) || this.more(o, n)) return o.attrs.get(n); throw err('AttributeError', `module '${o.name}' has no attribute '${n}'`); }
    if (o instanceof PyFunc) { if (n === '__name__') return o.name; if (n === '__doc__') { const s = o.b?.[0]; return s?.k === 'expr' && s.e.k === 'const' && typeof s.e.v === 'string' ? s.e.v : null; } if (o.attrs.has(n)) return o.attrs.get(n); }
    if (o instanceof Nd) { const r = ndAttr(this, o, n); if (r !== undefined) return r; throw err('AttributeError', `'numpy.ndarray' object has no attribute '${n}'`); }
    if (o !== null && typeof o === 'object' && JS_OWN.has(n)) throw err('AttributeError', `'${tname(o)}' object has no attribute '${n}'`); // names every JavaScript object has
    if (o instanceof PyIter && n === '__next__') return new PyBuiltin('__next__', () => this.next(o)); if (o?.getattr) { const r = o.getattr(n, this); if (r !== undefined) return r; }
    if (o?.supOf) { const s = o as { supOf: PyClass; obj: V; own: PyClass }; for (const b of s.own.bases) { const c = b.find(n); if (c !== undefined) return this.bound(s.obj, c, s.supOf); } if (n === '__init__') return new PyBuiltin('__init__', a => { if (s.obj instanceof PyObj && s.supOf.sub(EXC.BaseException)) s.obj.attrs.set('$args', new PyTuple(a)); return null; }); if (n === '__setattr__') return new PyBuiltin(n, a => { s.obj.attrs.set(a[0], a[1]); return null; }); throw err('AttributeError', `'super' object has no attribute '${n}'`); }
    if (isNum(o) && (n === 'real' || n === 'imag')) return n === 'real' ? o : isInt(o) ? 0n : 0;
    if (n === '__class__') return TYPES[tname(o)] ?? new PyClass(tname(o), []); const f = METH(this, o, n); if (f) return new PyBuiltin(n, f, o); throw err('AttributeError', `'${tname(o)}' object has no attribute '${n}'`);
  }
  typeMethod(c: PyClass, n: string): V { if (TYPES[c.name] !== c) return null; const like: Record<string, V> = { str: '', int: 0n, float: 0.5, bool: true, list: new PyList([]), tuple: new PyTuple([]), dict: new PyDict(), set: new PySet() }; if (c.name === 'dict' && n === 'fromkeys') return new PyBuiltin(n, a => { const d = new PyDict(); for (const x of this.iter(a[0])) d.set(x, a[1] ?? null); return d; }); if (c.name === 'str' && n === 'maketrans') return new PyBuiltin(n, a => { const d = new PyDict(), code = (x: V) => (typeof x === 'string' ? BigInt(x.codePointAt(0)!) : x); if (a.length === 1) { for (const [k, v] of a[0].m.values()) d.set(code(k), v); return d; } const p = [...a[0]], q = [...a[1]]; if (p.length !== q.length) throw err('ValueError', 'the first two maketrans arguments must have equal length'); p.forEach((c1, i) => d.set(code(c1), code(q[i]))); for (const c1 of a[2] ?? '') d.set(code(c1), null); return d; }); if (c.name in like && !METH(this, like[c.name], n)) return null; return new PyBuiltin(n, (a, k) => { const f = METH(this, a[0], n); if (!f) throw err('AttributeError', `type object '${c.name}' has no attribute '${n}'`); return f(a.slice(1), k); }); }
  bound(o: V, c: V, cls: PyClass): V { if (c instanceof PyFunc) return new PyBound(o, c); if (c instanceof PyProp) return c.kind === 'classmethod' ? new PyBound(cls, c.f) : c.kind === 'staticmethod' ? c.f : c.kind === 'property' ? this.call(c.f, [o]) : c; if (c instanceof PyBuiltin && c.self === 'method') return new PyBound(o, c); return c; }
  setAttr(o: V, n: string, v: V) { if (o instanceof PyObj) { const c = o.cls.find(n); if (c instanceof PyProp && c.kind === 'property') { if (!c.set) throw err('AttributeError', `property '${n}' of '${o.cls.name}' object has no setter`); this.call(c.set, [o, v]); return; } const sa = o.cls.find('__setattr__'); if (sa) { this.call(new PyBound(o, sa), [n, v]); return; } o.attrs.set(n, v); return; } if (o instanceof PyClass || o instanceof PyFunc) { o.attrs.set(n, v); return; } if (o instanceof Nd && n === 'shape') { o.sh = [...this.iter(v)].map(Number); return; } if (o?.setattr) { o.setattr(n, v, this); return; } throw err('AttributeError', `'${tname(o)}' object has no attribute '${n}'`); }
  callNode(n: Node, env: Scope): V {
    const f = n.f, as = this.many(n.as, env), kw: Kw = bare(); for (const [k, v] of n.kw) if (k === '**') { const d = this.ev(v, env); for (const [a, b] of d.m.values()) kw[a] = b; } else kw[k] = this.ev(v, env);
    if (f.k === 'name' && f.v === 'super' && !as.length && !env.v.has('super')) { let s: Scope | null = env; while (s && !s.v.has('$cls')) s = s.up; if (!s) throw err('RuntimeError', 'super(): no arguments'); const own = s.v.get('$cls'), first = s.v.get('$self'); return { supOf: first instanceof PyObj ? first.cls : own, obj: first, own }; }
    if (f.k === 'name' && (f.v === 'eval' || f.v === 'exec') && typeof as[0] === 'string') { const t = parse(f.v === 'eval' ? as[0].trim() : as[0], this.add('<string>', as[0])), l = this.line; if (f.v === 'eval') { if (t.length !== 1 || t[0].k !== 'expr') throw err('SyntaxError', 'invalid syntax'); const v = this.ev(t[0].e, this.scope(as[1], env)); this.line = l; return v; } this.exec(t, this.scope(as[1], env)).next(); this.line = l; return null; }
    const g = this.ev(f, env), l = this.line; this.line = n.line; try { return this.call(g, as, kw); } finally { if (!this.failing) this.line = l; }
  }
  /** eval and exec can get their own names in a dictionary. */
  scope(d: V, env: Scope): Scope { if (!(d instanceof PyDict)) return env; const s = new Scope(null, null); for (const [k, v] of BUILT(this)) s.v.set(k, v); for (const [k, v] of d.m.values()) s.v.set(k, v); const set = s.v.set.bind(s.v); s.v.set = (k, v) => { d.set(k, v); return set(k, v); }; return s; }
  failing = false;
  call(f: V, a: V[], k: Kw = bare()): V {
    if (f instanceof PyBuiltin) return f.f(a, k); if (f instanceof PyBound) return f.f instanceof PyFunc ? this.callFn(f.f, [f.self, ...a], k) : this.call(f.f, [f.self, ...a], k); if (f instanceof PyFunc) return this.callFn(f, a, k);
    if (f instanceof PyClass) {
      if (f.make) return f.make(a, k); const mk = f.bases.length ? this.root(f) : null; const o = new PyObj(f); if (mk === EXC.BaseException) o.attrs.set('$args', new PyTuple(a)); const i = f.find('__init__');
      if (i) this.call(new PyBound(o, i), a, k); else if ((a.length || Object.keys(k).length) && mk !== EXC.BaseException) throw err('TypeError', `${f.name}() takes no arguments`); return o;
    }
    if (f instanceof PyObj) { const c = f.cls.find('__call__'); if (c) return this.call(new PyBound(f, c), a, k); } if (f?.pyType && typeof f.call === 'function') return f.call(a, k); throw err('TypeError', `'${tname(f)}' object is not callable`);
  }
  root(c: PyClass): PyClass { return c.bases.length ? this.root(c.bases[0]) : c; }
  callFn(f: PyFunc, a: V[], k: Kw): V {
    const env = new Scope(f.env, f.env.top ?? f.env, f.loc), ps = f.ps, name = f.cls ? `${f.cls.name}.${f.name}` : f.name, pos = ps.filter(p => !p.s), star = ps.find(p => p.s === '*'), dst = ps.find(p => p.s === '**'), used = new Set<string>();
    if (a.length > pos.length && !star) { const min = pos.filter(p => !p.has).length; throw err('TypeError', `${name}() takes ${min < pos.length ? `from ${min} to ${pos.length}` : pos.length} positional argument${pos.length === 1 && min === pos.length ? '' : 's'} but ${a.length} ${a.length === 1 ? 'was' : 'were'} given`); }
    pos.forEach((p, i) => { if (i < a.length) { env.v.set(p.n, a[i]); if (p.n in k && !dst) throw err('TypeError', `${name}() got multiple values for argument '${p.n}'`); } }); if (star) env.v.set(star.n, new PyTuple(a.slice(pos.length))); const extra = new PyDict();
    for (const q in k) { const p = ps.find(x => x.n === q && x.s !== '*' && x.s !== '**'); if (p) { env.v.set(q, k[q]); used.add(q); } else if (dst) extra.set(q, k[q]); else throw err('TypeError', `${name}() got an unexpected keyword argument '${q}'`); } if (dst) env.v.set(dst.n, extra);
    const miss: string[] = []; ps.forEach(p => { if (p.s === '*' || p.s === '**' || env.v.has(p.n)) return; if (p.has) env.v.set(p.n, p.d); else miss.push(p.n); }); if (miss.length) { const q = miss.map(m => `'${m}'`); throw err('TypeError', `${name}() missing ${miss.length} required positional argument${miss.length > 1 ? 's' : ''}: ${q.length > 1 ? (q.length > 2 ? q.slice(0, -1).join(', ') + ',' : q[0]) + ' and ' + q[q.length - 1] : q[0]}`); }
    if (f.cls) { env.v.set('$cls', f.cls); env.v.set('$self', a[0]); }
    if (f.gen || f.co) { const it = new PyIter(null as any, f.co ? 'coroutine' : 'generator'); it.it = this.genIter(f, env, it); return it; }
    if (this.depth >= MAXD) throw err('RecursionError', 'maximum recursion depth exceeded'); this.depth++; const l = this.line; this.stack.push([f.name, l]);
    try { if (f.e) return this.ev(f.e, env); const r = this.exec(f.b!, env).next().value as Sig; const v = r && 'ret' in r ? r.ret : null; this.line = l; return v; } catch (e) { if (e instanceof PyErr) { if (f.env.g.lib) e.line = l; else if (!e.line) e.line = this.line; } throw e; } finally { this.depth--; this.stack.pop(); }
  }
  *genIter(f: PyFunc, env: Scope, _it: PyIter): Generator<V> { const r = (yield* this.exec(f.b!, env)) as Sig; return r && 'ret' in r ? r.ret : null; }
  *from_(v: V): Generator<V, V> { if (v instanceof PyIter) return (yield* { [Symbol.iterator]: () => v.it } as Iterable<V> as Generator<V, V>) ?? null; yield* this.iter(v); return null; }
  next(i: V, d?: V, sent: V = null): V { if (i instanceof PyIter) { const r = i.it.next(sent); if (!r.done) return r.value; if (d === undefined && r.value !== undefined && r.value !== null) { const o = new PyObj(EXC.StopIteration); o.attrs.set('$args', new PyTuple([r.value])); o.attrs.set('value', r.value); throw this.toErr(o); } } else if (i instanceof PyObj) { const f = i.cls.find('__next__'); if (!f) throw err('TypeError', `'${tname(i)}' object is not an iterator`); try { return this.call(new PyBound(i, f), []); } catch (e) { if (d === undefined || !(e instanceof PyErr) || e.type !== 'StopIteration') throw e; } } else if (i?.pyType === 'TextIOWrapper') { const r = i.pyIter().next(); if (!r.done) return r.value; } else throw err('TypeError', `'${tname(i)}' object is not an iterator`); if (d !== undefined) return d; throw err('StopIteration', ''); }

  // ---------------------------------------------------------------- statements
  *exec(b: Node[], env: Scope): Generator<V, Sig> {
    for (const n of b) {
      this.tick(n.line, env);
      switch (n.k) {
        case 'expr': if (n.e.k === 'yield') yield n.e.e ? this.ev(n.e.e, env) : null; else if (n.e.k === 'yieldfrom') yield* this.from_(this.ev(n.e.e, env)); else this.ev(n.e, env); break;
        case 'assign': { let v: V; if (n.e.k === 'yield') v = (yield n.e.e ? this.ev(n.e.e, env) : null) ?? null; else if (n.e.k === 'yieldfrom') v = yield* this.from_(this.ev(n.e.e, env)); else if (n.e.k === 'await') v = (yield* wait(this, this.ev(n.e.e, env))) ?? null; else v = this.ev(n.e, env); for (const t of n.vs) this.bind(t, v, env); break; }
        case 'aug': { const t = n.v; if (t.k === 'name') { const a = this.look(t.v, env), v = this.ev(n.e, env); this.put(t.v, this.aug(n.op, a, v), env); } else if (t.k === 'attr') { const o = this.ev(t.a, env); this.setAttr(o, t.n, this.aug(n.op, this.attr(o, t.n), this.ev(n.e, env))); } else { const o = this.ev(t.a, env), i = this.ev(t.i, env); this.setItem(o, i, this.aug(n.op, this.get(o, i), this.ev(n.e, env))); } break; }
        case 'if': { const s = yield* this.exec(this.truth(this.ev(n.c, env)) ? n.b : n.e, env); if (s) return s; break; }
        case 'while': { let br = false; while (this.truth(this.ev(n.c, env))) { const s = yield* this.exec(n.b, env); if (s === BRK) { br = true; break; } if (s && s !== CNT) return s; this.tick(n.line, env); } if (!br) { const s = yield* this.exec(n.e, env); if (s) return s; } break; }
        case 'for': { let br = false; for (const x of this.iter(this.ev(n.it, env))) { this.bind(n.v, x, env); const s = yield* this.exec(n.b, env); if (s === BRK) { br = true; break; } if (s && s !== CNT) return s; this.tick(n.line, env); } if (!br) { const s = yield* this.exec(n.e, env); if (s) return s; } break; }
        case 'def': { const f = new PyFunc(n.name, this.defs(n.ps, env), n.b, null, env, n.gen, n.loc); f.co = !!n.co; this.put(n.name, this.deco(n, f, env), env); break; }
        case 'class': { const bs = n.bases.map((x: Node) => this.ev(x, env)).filter((x: V) => x !== TYPES.object); bs.forEach((x: V) => { if (!(x instanceof PyClass)) throw err('TypeError', 'a class can only inherit from another class'); }); const c = new PyClass(n.name, bs), sc = new Scope(env, env.top ?? env), notes = n.b.filter((x: Node) => typeof x.note === 'string').map((x: Node) => x.note); if (notes.length) c.attrs.set('__annotations__', new PyList(notes)); this.exec(n.b, sc).next(); sc.v.forEach((v, k) => { if (v instanceof PyFunc) v.cls = c; if (v instanceof PyProp && v.f instanceof PyFunc) { v.f.cls = c; if (v.set instanceof PyFunc) v.set.cls = c; } c.attrs.set(k, v); }); const wrap = c.attrs; wrap.forEach(v => { const f = v instanceof PyProp ? v.f : v; if (f instanceof PyFunc) f.env = env; if (v instanceof PyProp && v.set instanceof PyFunc) v.set.env = env; }); this.put(n.name, this.deco(n, c, env), env); break; }
        case 'return': return { ret: n.e ? this.ev(n.e, env) : null };
        case 'break': return BRK as Sig; case 'continue': return CNT as Sig; case 'pass': break;
        case 'import': for (const [m, a] of n.ms) { const x = this.mod(m); if (a) this.put(a, x, env); else this.put(m.split('.')[0], this.mod(m.split('.')[0]), env); } break;
        case 'from': { const m = this.mod(n.n); for (const [a, as] of n.ns) if (a === '*' && (this.more(m, a) || true)) m.attrs.forEach((v, k) => this.put(k, v, env)); else { if (!m.attrs.has(a) && !this.more(m, a)) { const q = this.own(n.n + '.' + a); if (q) { this.put(as, this.mod(n.n + '.' + a), env); continue; } throw err('ImportError', `cannot import name '${a}' from '${n.n}'`); } this.put(as, m.attrs.get(a), env); } break; }
        case 'global': n.ns.forEach((x: string) => env.globals.add(x)); break; case 'nonlocal': n.ns.forEach((x: string) => env.non.add(x)); break;
        case 'del': { const go = (t: Node) => { if (t.k === 'tuple') t.a.forEach(go); else if (t.k === 'name') { if (!env.v.delete(t.v)) throw err('NameError', `name '${t.v}' is not defined`); } else if (t.k === 'idx') this.delItem(this.ev(t.a, env), this.ev(t.i, env)); else { const o = this.ev(t.a, env); if (!o.attrs?.delete(t.n)) throw err('AttributeError', `'${tname(o)}' object has no attribute '${t.n}'`); } }; go(n.v); break; }
        case 'assert': if (!this.truth(this.ev(n.c, env))) throw err('AssertionError', n.m ? this.str(this.ev(n.m, env)) : ''); break;
        case 'raise': { if (!n.e) { if (this.cur) throw this.cur; throw err('RuntimeError', 'No active exception to reraise'); } throw this.toErr(this.ev(n.e, env)); }
        case 'with': { const s = yield* this.with_(n, 0, env); if (s) return s; break; }
        case 'try': { const s = yield* this.try_(n, env); if (s) return s; break; }
      }
    }
    return null;
  }
  *with_(n: Node, i: number, env: Scope): Generator<V, Sig> {
    if (i === n.it.length) return yield* this.exec(n.b, env); const [e, as] = n.it[i], o = this.ev(e, env), my = o instanceof PyObj ? o.cls : null, [enter, exit] = n.co ? ['__aenter__', '__aexit__'] : ['__enter__', '__exit__'], f = my?.find(enter);
    if (my && !f) throw err('TypeError', `'${my.name}' object does not support the ${n.co ? 'asynchronous ' : ''}context manager protocol`); if (n.co && !my && !o?.in) throw err('TypeError', `'${tname(o)}' object does not support the asynchronous context manager protocol`);
    let v: V = f ? this.call(new PyBound(o, f), []) : n.co ? yield* o.in() : o?.enter ? o.enter() : o; if (f && n.co) v = yield* wait(this, v); if (as) this.bind(as, v, env);
    const out = my?.find(exit), leave = function* (this: Py, a: V[]): Generator<V, V> { if (!my) { if (o?.out) o.out(); else if (o?.leave) o.leave(a[1]); else o?.close?.(); return false; } const r = this.call(new PyBound(o, out), a); return n.co ? yield* wait(this, r) : r; }.bind(this); let r: Sig = null, x: PyErr | null = null; const d = this.depth, st = this.stack.length;
    try { r = yield* this.with_(n, i + 1, env); } catch (e0) { x = this.wrap(e0); if (x.fatal) throw x; this.depth = d; this.stack.length = st; }
    if (!x) { yield* leave([null, null, null]); return r; } const c0 = this.cur; this.cur = x; try { const ok = yield* leave([this.clsOf(x), this.toObj(x), null]); if (my && this.truth(ok)) return null; } finally { this.cur = c0; } throw x;
  }
  cur: PyErr | null = null;
  *try_(n: Node, env: Scope): Generator<V, Sig> {
    let r: Sig = null; const d = this.depth, st = this.stack.length;
    try {
      try { r = yield* this.exec(n.b, env); if (!r) r = yield* this.exec(n.e, env); }
      catch (e0) {
        const e = this.wrap(e0); if (e.fatal) throw e; this.depth = d; this.stack.length = st; let done = false;
        for (const h of n.hs) { const ty = h.ty ? this.ev(h.ty, env) : null, list = ty instanceof PyTuple ? ty.a : [ty]; if (!ty || list.some((t: V) => t instanceof PyClass && this.clsOf(e).sub(t))) { if (h.as) this.put(h.as, this.toObj(e), env); const c0 = this.cur; this.cur = e; try { r = yield* this.exec(h.b, env); } finally { this.cur = c0; } if (h.as) env.v.delete(h.as); done = true; break; } } if (!done) throw e;
      }
      // Python lets a `return` inside finally win, so this does too.
      // eslint-disable-next-line no-unsafe-finally
    } finally { if (n.f.length) { const s = yield* this.exec(n.f, env); if (s) return s; } }
    return r;
  }
  wrap(e: any): PyErr { if (e instanceof PyErr) return e; if (e instanceof RangeError && /stack|recurs/i.test(e.message)) return err('RecursionError', 'maximum recursion depth exceeded'); if (e instanceof RangeError) return err('ValueError', 'that number is too big for here'); (globalThis as any).JSE = e?.stack?.slice(0, 600); return Object.assign(err('RuntimeError', 'this part of Python is not built into Computey yet'), { fatal: true, js: e }); }
  clsOf(e: PyErr): PyClass { return e.val instanceof PyObj ? e.val.cls : EXC[e.type] ?? EXC.Exception; }
  toObj(e: PyErr): V { if (e.val instanceof PyObj) return e.val; const o = new PyObj(this.clsOf(e)); o.attrs.set('$args', new PyTuple(e.msg ? [e.type === 'KeyError' ? new Raw(e.msg) : e.msg] : [])); return o; }
  toErr(v: V): PyErr { if (v instanceof PyClass) v = this.call(v, []); if (!(v instanceof PyObj) || !v.cls.sub(EXC.BaseException)) return err('TypeError', 'exceptions must derive from BaseException'); return new PyErr(v.cls.name, this.str(v), this.line, v); }
  deco(n: Node, f: V, env: Scope) { for (const d of [...(n.dec ?? [])].reverse()) f = this.call(this.ev(d, env), [f]); return f; }
  aug(o: string, a: V, b: V): V { if (a?.aug) return a.aug(o, b); if (o === '+' && a instanceof PyList) { const x = b instanceof PyList ? b.a : [...this.iter(b)], n = x.length; if (a.a.length + n > 5e6) throw err('MemoryError', 'that list is too long for here'); for (let i = 0; i < n; i++) a.a.push(x[i]); return a; } if (a instanceof Nd && !(b instanceof PyObj)) { const r = ndBin(this, o, a, b); if (r.sh.join() === a.sh.join() && (r.ty === a.ty)) { a.d = r.d; return a; } if (a.ty === 'int64' && r.ty === 'float64') throw err('UFuncTypeError', `Cannot cast ufunc '${({ '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide' } as any)[o] ?? o}' output from dtype('float64') to dtype('int64') with casting rule 'same_kind'`); return r; } if (a instanceof PyObj) { const f = a.cls.find(({ '+': '__iadd__', '-': '__isub__', '*': '__imul__' } as any)[o]); if (f) return this.call(new PyBound(a, f), [b]); } if (a instanceof PySet && b instanceof PySet && o === '|') { b.m.forEach((v, k) => a.m.set(k, v)); return a; } return this.bin(o, a, b); }
  /** A library written in Python. It gets its own names, and mistakes inside it are reported at the line that called it. */
  lib(n: string, src: string, seed: Record<string, V> = {}): Map<string, V> {
    const got = this.libs.get(n); if (got) return got; const sc = new Scope(null, null), l = this.line, k = this.n; sc.lib = true; for (const [a, b] of BUILT(this)) sc.v.set(a, b); for (const a in seed) sc.v.set(a, seed[a]); const own = new Set(sc.v.keys()); sc.v.set('__name__', n);
    this.exec((TREES[n] ??= parse(src)), sc).next(); this.line = l; this.n = k; const m = new Map([...sc.v].filter(([a]) => !own.has(a) && a !== '__name__')); this.libs.set(n, m); return m;
  }
  /** Names of a module that are written in Python: loaded when the first of them is wanted. */
  more(m: PyModule, n: string): boolean { const src = Object.hasOwn(MORE, m.name) && this.mods.get(m.name) === m && !this.libs.has('+' + m.name) ? MORE[m.name] : null; if (src) for (const [k, v] of this.lib('+' + m.name, src)) if (k[0] !== '_' && !(v instanceof PyModule) && !m.attrs.has(k)) m.attrs.set(k, v); return m.attrs.has(n); }
  /** Your own files can be imported too. They win over libraries with the same name, just like in real Python. */
  own(n: string): PyModule | null {
    const dir = this.opt.here ?? this.cwd, f = at(dir, n.replace(/\./g, '/') + '.py'), init = at(dir, n.replace(/\./g, '/') + '/__init__.py'), p = f !== null && f in this.files ? f : init !== null && init in this.files ? init : null;
    if (p === null) { const d = at(dir, n.replace(/\./g, '/')); return d && Object.keys(this.files).some(k => k.startsWith(d + '/') && k.endsWith('.py')) ? new PyModule(n, new Map()) : null; }
    const sc = new Scope(null, null), l = this.line, m = new PyModule(n, sc.v); this.mods.set(n, m); for (const [a, b] of BUILT(this)) sc.v.set(a, b); const had = new Set(sc.v.keys()); sc.v.set('__name__', n); sc.v.set('__file__', p);
    try { this.exec(parse(this.files[p], this.add(p, this.files[p])), sc).next(); } catch (e) { this.mods.delete(n); if (e instanceof PyErr && !e.line) e.line = this.line; throw e; } this.line = l; const out = new Map(sc.v); had.forEach(k => { if (out.get(k) === this.top.v.get(k) || out.get(k)?.name === k) out.delete(k); }); m.attrs = out; return m;
  }
  mod(n: string): PyModule { let m = this.mods.get(n); if (!m) { const mine = this.own(n); if (mine) { this.mods.set(n, mine); if (n.includes('.')) { const [a, b] = [n.slice(0, n.lastIndexOf('.')), n.slice(n.lastIndexOf('.') + 1)]; this.mod(a).attrs.set(b, mine); } return mine; } const top = n.split('.')[0], lib = PIP[top]; if (lib && this.opt.have && !this.opt.have.has(lib)) throw err('ModuleNotFoundError', `No module named '${top}'`); const mk = Object.hasOwn(MODS, n) ? MODS[n] : null; if (!mk) throw err('ModuleNotFoundError', `No module named '${n}'`); m = new PyModule(n, mk(this)); this.mods.set(n, m); } return m; }

  // ---------------------------------------------------------------- text
  str(v: V): string { if (typeof v === 'string') return v; if (v?.pyType && v.str) return typeof v.str === 'string' ? v.str : v.str(); if (v instanceof PyObj) { const f = v.cls.find('__str__'); if (f) return this.call(new PyBound(v, f), []); if (v.cls.sub(EXC.BaseException)) { const a = v.attrs.get('$args')?.a ?? []; return a.length === 0 ? '' : a.length === 1 ? (v.cls.sub(EXC.KeyError) ? this.repr(a[0]) : this.str(a[0])) : this.repr(new PyTuple(a)); } } return this.repr(v, true); }
  repr(v: V, top = false, seen: V[] = []): string {
    if (v?.asSize) return v.asSize();
    switch (typeof v) { case 'string': return qs(v); case 'number': return fl(v); case 'bigint': return digits(v); case 'boolean': return v ? 'True' : 'False'; } if (v === null || v === undefined) return 'None';
    if (seen.includes(v)) return v instanceof PyDict ? '{...}' : '[...]'; const s2 = [...seen, v], r = (x: V) => this.repr(x, false, s2);
    if (v instanceof PyList) return `[${v.a.map(r).join(', ')}]`; if (v instanceof PyTuple) return `(${v.a.map(r).join(', ')}${v.a.length === 1 ? ',' : ''})`;
    if (v instanceof PyDict) { let e = [...v.m.values()]; if (v.kind === 'Counter') e = e.map((x, i) => [x, i] as const).sort((a, b) => Number(b[0][1]) - Number(a[0][1]) || a[1] - b[1]).map(x => x[0]); const b = `{${e.map(([k, x]) => `${r(k)}: ${r(x)}`).join(', ')}}`; return v.kind === 'Counter' ? (e.length ? `Counter(${b})` : 'Counter()') : v.kind === 'defaultdict' ? `defaultdict(${this.repr(v.def)}, ${b})` : b; }
    if (v instanceof PySet) { const a = setOrder([...v.m.values()]); return v.frozen ? `frozenset(${a.length ? `{${a.map(r).join(', ')}}` : ''})` : a.length ? `{${a.map(r).join(', ')}}` : 'set()'; }
    if (v instanceof PyRange) return `range(${v.a}, ${v.b}${v.c !== 1 ? `, ${v.c}` : ''})`; if (v instanceof Nd) return ndStr(v, top); if (v instanceof PyFunc) return `<function ${v.name} at 0x${idOf(v).toString(16)}>`; if (v instanceof PyClass) return TYPES[v.name] === v || EXC[v.name] === v ? `<class '${v.name}'>` : `<class '__main__.${v.name}'>`; if (v instanceof PyModule) return `<module '${v.name}'>`; if (v instanceof PyBuiltin) return `<built-in function ${v.name}>`; if (v instanceof PyIter) return `<${v.name} object at 0x${idOf(v).toString(16)}>`;
    if (v instanceof PyObj) { const f = v.cls.find('__repr__'); if (f) return this.call(new PyBound(v, f), []); if (v.cls.sub(EXC.BaseException)) { const a = v.attrs.get('$args')?.a ?? []; return `${v.cls.name}(${a.map(r).join(', ')})`; } return `<__main__.${v.cls.name} object at 0x${v.id.toString(16)}>`; } if (v instanceof PyBound) return `<bound method ${v.f.name}>`; if (v instanceof Raw) return v.s; if (v?.repr) return v.repr(this, top); return `<${tname(v)}>`;
  }
  /** format(): the part after the colon in an f-string. */
  fmt(v: V, sp: string): string {
    if (v?.scalar && !v.sh.length) v = v.scalar(); if (v instanceof Nd && !v.sh.length && sp) v = v.ty === 'int64' ? BigInt(v.d[0]) : v.d[0];
    if (!sp) return this.str(v); const m = /^(?:(.)?([<>^=]))?([+\- ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([bcdeEfFgGnosxX%])?$/.exec(sp); if (!m) throw err('ValueError', `Invalid format specifier '${sp}' for object of type '${tname(v)}'`);
    let [, fill, al, sign, alt, zero, wid, com, pre, ty] = m, s: string, neg = '';
    if (v instanceof PyList || v instanceof PyTuple || v instanceof PyDict || v === null || v instanceof Nd) throw err('TypeError', `unsupported format string passed to ${v === null ? 'NoneType' : tname(v)}.__format__`);
    if (isNum(v) && ty !== 's') {
      const x = Number(v), p = pre === undefined ? undefined : +pre; const a = Math.abs(x); if (x < 0 || Object.is(x, -0)) neg = '-'; else if (sign === '+' || sign === ' ') neg = sign;
      if (typeof v === 'number' && 'bcdoxX'.includes(ty ?? '-')) throw err('ValueError', `Unknown format code '${ty}' for object of type 'float'`);
      const ex = (d: number) => { const [q, e] = a.toExponential(d).split('e'); return `${q}e${e[0]}${e.slice(1).padStart(2, '0')}`; }, gen = (d: number, less = 0) => { d = d || 1; if (a === 0) return '0'; const e = Number(a.toExponential(d - 1).split('e')[1]); if (e < -4 || e >= d - less) return ex(d - 1).replace(/\.?0+e/, 'e'); return toFixed(a, d - 1 - e).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); };
      switch (ty) { case 'f': case 'F': s = Number.isFinite(a) ? toFixed(a, p ?? 6) : fl(a); break; case '%': s = toFixed(a * 100, p ?? 6) + '%'; break; case 'e': s = ex(p ?? 6); break; case 'E': s = ex(p ?? 6).toUpperCase(); break; case 'g': case 'G': s = gen(p ?? 6); break; case 'b': s = (alt ? '0b' : '') + a.toString(2); break; case 'o': s = a.toString(8); break; case 'x': s = (alt ? '0x' : '') + a.toString(16); break; case 'X': s = a.toString(16).toUpperCase(); break; case 'c': s = String.fromCodePoint(a); break;
        case 'd': case 'n': s = big(v).toString().replace('-', ''); break; default: if (typeof v === 'number') { s = p === undefined ? fl(a) : gen(p, 1); if (p !== undefined && !/[.e]/.test(s)) s += '.0'; } else { if (pre !== undefined) throw err('ValueError', 'Precision not allowed in integer format specifier'); s = typeof v === 'boolean' && !com && !wid && !zero ? this.str(v) : big(v).toString().replace('-', ''); } }
      if (com) s = s.replace(/^\d+/, q => q.replace(/\B(?=(\d{3})+$)/g, com)); if (zero && !al) { al = '='; fill = '0'; } al = al ?? '>';
    } else { if (ty && ty !== 's') throw err('ValueError', `Unknown format code '${ty}' for object of type '${tname(v)}'`); s = this.str(v); if (pre !== undefined) s = [...s].slice(0, +pre).join(''); al = al ?? '<'; if (zero && !fill) fill = '0'; }
    const n = Math.max(0, +(wid ?? 0) - [...(neg + s)].length), f = fill ?? ' '; return al === '<' ? neg + s + f.repeat(n) : al === '^' ? f.repeat(Math.floor(n / 2)) + neg + s + f.repeat(Math.ceil(n / 2)) : al === '=' ? neg + f.repeat(n) + s : f.repeat(n) + neg + s;
  }
  pct(s: string, b: V): string { const fail = () => { throw err('TypeError', 'format requires a mapping'); }, a = b instanceof PyTuple ? [...b.a] : [b]; const r = s.replace(/%(?:\((\w+)\))?([-+0 ]*)(\d+)?(?:\.(\d+))?([sdfrgex%])/g, (_, k, fl0, w, p, t) => { if (t === '%') return '%'; if (!k && !a.length) throw err('TypeError', 'not enough arguments for format string'); const v = k ? (b instanceof PyDict ? this.get(b, k) : fail()) : a.shift(), num = 'dfgex'.includes(t); if (num && !isNum(v)) throw err('TypeError', `%${t} format: a real number is required, not ${tname(v)}`); const x = t === 'd' ? BigInt(Math.trunc(Number(v))) : v; return this.fmt(num ? x : t === 'r' ? this.repr(v) : this.str(v), `${fl0?.includes('-') ? '<' : num ? '' : w ? '>' : ''}${fl0?.includes('+') ? '+' : ''}${fl0?.includes('0') && num ? '0' : ''}${w ?? ''}${p !== undefined && t !== 'd' ? '.' + p : ''}${num ? t : ''}`); }); if (a.length && !(b instanceof PyDict)) throw err('TypeError', 'not all arguments converted during string formatting'); return r; }
}
const PIP: Record<string, string> = { numpy: 'numpy', pandas: 'pandas', matplotlib: 'matplotlib', sklearn: 'scikit-learn', torch: 'torch', joblib: 'joblib', tqdm: 'tqdm' };
const JS_OWN = new Set(Object.getOwnPropertyNames(Object.prototype));
const MAXD = 180, PYV = 13, BLOCK = 100000;
/** Small whole numbers come out of a Python set in order; text comes in the order it went in. */
const setOrder = (a: V[]) => (a.every(x => typeof x === 'bigint' && x >= 0n && x < 1000n) && a.length < 40 ? [...a].sort((x, y) => Number(x - y)) : a);

type Bad = NonNullable<Result['err']>;
/** How Python would report it, with the file and the line it really came from. */
export function report(py: Py, e: PyErr): Bad & { file: string; at: number } {
  const w = py.where(e.line), syn = ['SyntaxError', 'IndentationError'].includes(e.type);
  return { type: e.type, msg: e.msg, line: w.line, file: w.name, at: w.i, text: `${syn ? '' : 'Traceback (most recent call last):\n'}  File "${w.name}", line ${w.line}\n${w.text ? `    ${w.text}\n` : ''}${e.type}${e.msg ? `: ${e.msg}` : ''}` };
}
export const hashing = (py: Py) => { wake(py); setHash(o => { const f = o.cls.find('__hash__'); return f ? py.call(new PyBound(o, f), []) : undefined; }); };
/** Runs a program and tells everything that happened. Never throws. */
export function run(src: string, opt: Opt = {}): Result & { py: Py } {
  const py = new Py(opt); hashing(py); for (const k in opt.seed ?? {}) py.top.v.set(k, opt.seed![k]); const base = new Set(py.top.v.keys()); let e: PyErr | null = null;
  try { const t = parse(src, py.add(opt.name ?? 'main.py', src)); try { const g = py.exec(t, py.top); const r = g.next(); if (!r.done) throw err('SyntaxError', "'yield' outside function"); } catch (x) { e = py.wrap(x); if (!e.line) e.line = py.line; } } catch (x) { e = py.wrap(x); }
  if (e?.type === 'SystemExit') { const a = e.val instanceof PyObj ? e.val.attrs.get('$args')?.a?.[0] : undefined; py.code = a === undefined || a === null ? 0 : isInt(a) ? Number(a) : 1; if (typeof a === 'string') py.write(a + '\n'); e = null; } else py.code = e ? 1 : 0;
  const vars: Record<string, V> = {}; py.top.v.forEach((v, k) => { if (!base.has(k)) vars[k] = v; }); const out = py.out.join('');
  if (py.opt.trace) py.steps.push({ line: 0, vars: Object.fromEntries(Object.entries(vars).filter(([, v]) => !(v instanceof PyFunc || v instanceof PyClass || v instanceof PyModule)).map(([k, v]) => [k, py.short(v)])), out: py.len, fn: '' });
  return e ? { out, steps: py.steps, vars, py, cut: e.fatal, err: report(py, e) } : { out, steps: py.steps, vars, py };
}
