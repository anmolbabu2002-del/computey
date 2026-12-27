/** What Python values look like inside the app: int = bigint, float = number, str = string, None = null. */
import { PyErr, type Node } from './parse';
export type V = any;
export class PyList { constructor(public a: V[]) {} }
export class PyTuple { constructor(public a: V[]) {} }
export class PyDict { m = new Map<any, [V, V]>(); def: V = undefined; kind = 'dict'; get(k: V) { return this.m.get(hk(k))?.[1]; } has(k: V) { return this.m.has(hk(k)); } set(k: V, v: V) { const h = hk(k), o = this.m.get(h); if (o) o[1] = v; else this.m.set(h, [k, v]); return this; } del(k: V) { return this.m.delete(hk(k)); } keys() { return [...this.m.values()].map(x => x[0]); } }
export class PySet { m = new Map<any, V>(); frozen = false; constructor(it: Iterable<V> = []) { for (const x of it) this.add(x); } add(v: V) { const h = hk(v); if (!this.m.has(h)) this.m.set(h, v); return this; } has(v: V) { return this.m.has(hk(v)); } }
export class PyRange { constructor(public a: number, public b: number, public c: number) {} get n() { return Math.max(0, Math.ceil((this.b - this.a) / this.c)); } }
export class PyIter { sent: V = null; constructor(public it: Iterator<V>, public name = 'iterator') {} /** Leaving a loop early must not close it: Python can pick up where it stopped. */ [Symbol.iterator](): Iterator<V> { return { next: () => this.it.next() }; } }
export class Scope { lib = false; v = new Map<string, V>(); globals = new Set<string>(); non = new Set<string>(); constructor(public up: Scope | null, public top: Scope | null, public loc?: Set<string>) {} get g(): Scope { return this.top ?? this; } }
export class PyFunc { co = false; attrs = new Map<string, V>(); cls: PyClass | null = null; constructor(public name: string, public ps: { n: string; d: V; s: string; has: boolean }[], public b: Node[] | null, public e: Node | null, public env: Scope, public gen: boolean, public loc: Set<string>) {} }
export class PyClass { attrs = new Map<string, V>(); constructor(public name: string, public bases: PyClass[], public make?: (a: V[], k: Kw) => V, public test?: (v: V) => boolean) {} find(n: string): V { if (this.attrs.has(n)) return this.attrs.get(n); for (const b of this.bases) { const r = b.find(n); if (r !== undefined) return r; } return undefined; } sub(c: PyClass): boolean { return this === c || this.bases.some(b => b.sub(c)); } }
let ids = 0x7f3a10;
export class PyObj { attrs = new Map<string, V>(); id = (ids += 48); constructor(public cls: PyClass) {} }
export type Kw = Record<string, V>;
/** An empty map without JavaScript's own names in it, so a Python name like `constructor` is just a name. */
export const bare = <T = V>(o?: Record<string, T>): Record<string, T> => Object.assign(Object.create(null), o);
/** The largest and smallest of a long row. Math.max(...a) breaks when there are too many. */
export const maxOf = (a: ArrayLike<number>, m = -Infinity): number => { for (let i = 0; i < a.length; i++) { const x = a[i]; if (x > m || x !== x) m = x; if (m !== m) return m; } return m; };
export const minOf = (a: ArrayLike<number>, m = Infinity): number => { for (let i = 0; i < a.length; i++) { const x = a[i]; if (x < m || x !== x) m = x; if (m !== m) return m; } return m; };
/** Adds everything to the end, however much it is. */
export const into = <T>(a: T[], it: Iterable<T>): T[] => { for (const x of it) a.push(x); return a; };
/** Numbers of more than a million bits would freeze a phone. */
export const HUGE = 1n << 1000000n; export const fits = (v: bigint): bigint => { if (v > HUGE || v < -HUGE) throw new PyErr('MemoryError', 'that number is too big for here'); return v; };
const DIG = 10n ** 4300n; export const digits = (v: bigint): string => { if (v >= DIG || v <= -DIG) throw new PyErr('ValueError', 'Exceeds the limit (4300 digits) for integer string conversion; use sys.set_int_max_str_digits() to increase the limit'); return v.toString(); };
export class PyBuiltin { constructor(public name: string, public f: (a: V[], k: Kw) => V, public self?: V) {} }
export class PyBound { constructor(public self: V, public f: V) {} }
export class PyProp { constructor(public kind: string, public f: V, public set?: V) {} }
export class PyModule { constructor(public name: string, public attrs: Map<string, V>) {} }
/** A NumPy array. `ix` lists which cells of `buf` it shows, so a slice is a window on the same numbers, like in NumPy. */
/** Rounds to the nearest 16-bit number. */
export function half(x: number): number { const a = Math.abs(x); if (!Number.isFinite(x) || a === 0) return x; if (a >= 65520) return x > 0 ? Infinity : -Infinity; const u = 2 ** (Math.max(-14, Math.floor(Math.log2(a))) - 10), q = a / u, f = Math.floor(q), d = q - f; return Math.sign(x) * (d < .5 || (d === .5 && f % 2 === 0) ? f : f + 1) * u; }
/** Fits a number into 16 or 32 bits. */
export const squeeze = (x: number, dt: string) => (dt === 'float32' ? Math.fround(x) : dt === 'float16' ? half(x) : x);
/** The shortest decimal that means the same small float: 0.1, not 0.10000000149011612. */
export function brief(x: number, dt: string): number { if ((dt !== 'float32' && dt !== 'float16') || !Number.isFinite(x)) return x; for (let p = 1; p < 10; p++) { const y = Number(x.toPrecision(p)); if (squeeze(y, dt) === x) return y; } return x; }
export const small = (dt: string) => dt === 'float32' || dt === 'float16';
/** A single 16- or 32-bit number as text. */
export function smallStr(x: number, dt: string): string { const v = brief(x, dt), a = Math.abs(x); if (!Number.isFinite(x) || a === 0 || (a >= 1e-4 && a < (dt === 'float16' ? 1e3 : 1e6))) return fl(v); const [m, e] = v.toExponential().split('e'); return `${m}e${e[0]}${e.slice(1).padStart(2, '0')}`; }
export type Ty = 'int64' | 'float64' | 'bool' | 'str';
export class Nd {
  /** A single number that remembers how many bits it has. */ sc = false;
  constructor(public buf: any[], public sh: number[], public ty: Ty, public dt: string = ty, public ix: number[] | null = null) {}
  get n() { return this.ix ? this.ix.length : this.buf.length; }
  get d(): any[] { const b = this.buf; return this.ix ? this.ix.map(i => b[i]) : b; }
  set d(v: any[]) { const b = this.buf, x = this.ix; if (x) x.forEach((i, j) => { b[i] = v[j]; }); else for (let i = 0; i < v.length; i++) b[i] = v[i]; }
}

const oids = new WeakMap<object, number>(); let on = 1; const oid = (o: object) => { let i = oids.get(o); if (!i) { i = on++; oids.set(o, i); } return i; };
export const idOf = (o: V) => (o && typeof o === 'object' ? 0x7f0000 + oid(o) * 16 : 0x9000 + Number(typeof o === 'string' ? o.length : o ?? 0) * 32);
let dunderHash: ((o: PyObj) => V) | null = null; export const setHash = (f: typeof dunderHash) => { dunderHash = f; };
export function hk(v: V): any {
  switch (typeof v) { case 'string': return 's' + v; case 'number': return Number.isInteger(v) && Math.abs(v) < 2 ** 53 ? v : 'f' + v; case 'bigint': return v < 9007199254740992n && v > -9007199254740992n ? Number(v) : 'f' + v; case 'boolean': return v ? 1 : 0; }
  if (v === null || v === undefined) return 'N'; if (v.hkey) return v.hkey(); if (v instanceof Nd && v.sc) return hk(v.d[0]); if (v instanceof PyTuple) return 't(' + v.a.map(x => { const h = hk(x); return typeof h + h; }).join('|') + ')';
  if (v instanceof PyList || v instanceof PyDict || (v instanceof PySet && !v.frozen) || v instanceof Nd) throw new PyErr('TypeError', `unhashable type: '${tname(v)}'`);
  if (v instanceof PySet) return 'S' + [...v.m.keys()].map(String).sort().join('|'); if (v instanceof PyObj && dunderHash) { const h = dunderHash(v); if (h !== undefined) return 'h' + h; } return 'o' + oid(v);
}
export function tname(v: V): string {
  switch (typeof v) { case 'bigint': return 'int'; case 'number': return 'float'; case 'string': return 'str'; case 'boolean': return 'bool'; }
  if (v === null || v === undefined) return 'NoneType'; if (v instanceof PyList) return 'list'; if (v instanceof PyTuple) return 'tuple'; if (v instanceof PyDict) return v.kind; if (v instanceof PySet) return v.frozen ? 'frozenset' : 'set'; if (v instanceof PyRange) return 'range'; if (v instanceof Nd) return v.sc ? `numpy.${v.dt}` : 'numpy.ndarray'; if (v instanceof PyObj) return v.cls.name; if (v instanceof PyClass) return 'type'; if (v instanceof PyFunc) return 'function'; if (v instanceof PyBound) return 'method'; if (v instanceof PyBuiltin) return 'builtin_function_or_method'; if (v instanceof PyModule) return 'module'; if (v instanceof PyIter) return v.name; return v.pyType ?? 'object';
}
export const isInt = (v: V) => typeof v === 'bigint' || typeof v === 'boolean', isNum = (v: V) => typeof v === 'number' || isInt(v), big = (v: V): bigint => (typeof v === 'boolean' ? (v ? 1n : 0n) : v);
export const err = (t: string, m: string) => new PyErr(t, m);
/** A plain JS number for places that need an index or a count. */
export function idx(v: V, what = 'list indices must be integers or slices'): number { if (!isInt(v)) throw err('TypeError', `${what}, not ${tname(v)}`); return Number(v); }
export function fl(x: number): string {
  if (Number.isNaN(x)) return 'nan'; if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf'; if (Object.is(x, -0)) return '-0.0'; const a = Math.abs(x);
  if (a !== 0 && (a < 1e-4 || a >= 1e16)) { let [m, e] = x.toExponential().split('e'); const n = Number(e); return `${m}e${n < 0 ? '-' : '+'}${String(Math.abs(n)).padStart(2, '0')}`; }
  const s = String(x); return /[.e]/.test(s) ? s : s + '.0';
}
export function qs(s: string): string { const q = s.includes("'") && !s.includes('"') ? '"' : "'"; return q + s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replace(/\r/g, '\\r').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, c => '\\x' + c.charCodeAt(0).toString(16).padStart(2, '0')).replace(new RegExp(q, 'g'), '\\' + q) + q; }
/** Python rounds exact halves to the even neighbour; JavaScript would round them up. */
export function toFixed(x: number, d: number): string {
  if (x < 0 || Object.is(x, -0)) return '-' + toFixed(-x, d); d = Math.min(d, 100); const big1 = (n: bigint) => { const s = n.toString().padStart(d + 1, '0'); return d ? s.slice(0, -d) + '.' + s.slice(-d) : s; };
  const k = x * 2 ** (d + 1); if (d < 40 && Number.isInteger(k) && k < 2 ** 53 && k % 2 === 1) { const f = (BigInt(k) * 5n ** BigInt(d) - 1n) / 2n; return big1(f % 2n === 0n ? f : f + 1n); }
  return x >= 1e21 ? BigInt(x).toString() + (d ? '.' + '0'.repeat(d) : '') : x.toFixed(d);
}
/** The exception family tree. */
export const EXC: Record<string, PyClass> = {};
const mkExc = (n: string, b?: string) => { EXC[n] = new PyClass(n, b ? [EXC[b]] : []); };
[['BaseException'], ['Exception', 'BaseException'], ['KeyboardInterrupt', 'BaseException'], ['SystemExit', 'BaseException'], ...'ArithmeticError LookupError ValueError TypeError NameError AttributeError RuntimeError AssertionError StopIteration ImportError OSError SyntaxError EOFError MemoryError'.split(' ').map(x => [x, 'Exception']), ['ZeroDivisionError', 'ArithmeticError'], ['OverflowError', 'ArithmeticError'], ['IndexError', 'LookupError'], ['KeyError', 'LookupError'], ['UnboundLocalError', 'NameError'], ['RecursionError', 'RuntimeError'], ['NotImplementedError', 'RuntimeError'], ['ModuleNotFoundError', 'ImportError'], ['FileNotFoundError', 'OSError'], ['FileExistsError', 'OSError'], ['PermissionError', 'OSError'], ['IsADirectoryError', 'OSError'], ['ConnectionError', 'OSError'], ['TimeoutError', 'OSError'], ['UnicodeDecodeError', 'ValueError'], ['PicklingError', 'Exception'], ['UnpicklingError', 'Exception'], ['IndentationError', 'SyntaxError'], ['UnicodeDecodeError', 'ValueError'], ['LinAlgError', 'ValueError'], ['AxisError', 'ValueError'], ['UFuncTypeError', 'TypeError'], ['JSONDecodeError', 'ValueError'], ['ParserError', 'ValueError'], ['EmptyDataError', 'ValueError']].forEach(([a, b]) => mkExc(a, b));
export const TYPES: Record<string, PyClass> = {};
/** Text that already looks the way it should be printed. */
/** Raw bytes, like b'hi': a row of numbers from 0 to 255. */
export class PyBytes {
  pyType = 'bytes'; constructor(public b: number[]) {}
  static of(s: string): PyBytes { const u = unescape(encodeURIComponent(s)), r = new Array<number>(u.length); for (let i = 0; i < u.length; i++) r[i] = u.charCodeAt(i); return new PyBytes(r); }
  static lit(s: string): PyBytes { return new PyBytes([...s].map(c => c.charCodeAt(0))); }
  bin(): string { let s = ''; for (const x of this.b) s += String.fromCharCode(x); return s; }
  /** As text, with � where the bytes are not valid UTF-8. */
  get raw(): string { return this.text('replace'); }
  text(how = 'strict'): string {
    const b = this.b; let o = '';
    for (let i = 0; i < b.length;) { const c = b[i], n = c < 0x80 ? 0 : c >= 0xc2 && c < 0xe0 ? 1 : c >= 0xe0 && c < 0xf0 ? 2 : c >= 0xf0 && c < 0xf5 ? 3 : -1; let v = n === 0 ? c : n < 0 ? 0 : c & (0x3f >> n), k = 1; while (k <= n && (b[i + k] & 0xc0) === 0x80) { v = v << 6 | (b[i + k] & 0x3f); k++; }
      if (n < 0 || k <= n) { if (how === 'strict') throw new PyErr('UnicodeDecodeError', n < 0 ? `'utf-8' codec can't decode byte 0x${c.toString(16)} in position ${i}: invalid start byte` : i + k >= b.length ? `'utf-8' codec can't decode byte 0x${c.toString(16)} in position ${i}: unexpected end of data` : `'utf-8' codec can't decode byte 0x${c.toString(16)} in position ${i}: invalid continuation byte`); if (how !== 'ignore') o += '\uFFFD'; i += k; continue; }
      o += String.fromCodePoint(v); i += k; } return o;
  }
  len() { return this.b.length; } pyIter() { return this.b.map(BigInt); } hkey() { return 'b' + this.bin(); } get order() { return this.bin(); } like(y: V) { return y instanceof PyBytes ? y : null; } truth() { return this.b.length > 0; }
  repr() { const s = this.bin(), q = s.includes("'") && !s.includes('"') ? '"' : "'"; return 'b' + q + s.replace(/[\\\x00-\x1f\x7f-\xff]|['"]/g, c => (c === '\\' ? '\\\\' : c === '\n' ? '\\n' : c === '\t' ? '\\t' : c === '\r' ? '\\r' : c === "'" || c === '"' ? (c === q ? '\\' + c : c) : '\\x' + c.charCodeAt(0).toString(16).padStart(2, '0'))) + q; }
  getitem(i: V) { const n = this.b.length; if (i?.sl) { const c = i.c === null ? 1 : Number(i.c), at = (v: V, d: number, lo: number, hi: number) => { if (v === null) return d; let k = Number(v); if (k < 0) k += n; return Math.max(lo, Math.min(hi, k)); }, r: number[] = []; if (c > 0) for (let k = at(i.a, 0, 0, n), e = at(i.b, n, 0, n); k < e; k += c) r.push(this.b[k]); else for (let k = at(i.a, n - 1, -1, n - 1), e = at(i.b, -1, -1, n - 1); k > e; k += c) r.push(this.b[k]); return new PyBytes(r); } let k = idx(i, 'byte indices must be integers or slices'); if (k < 0) k += n; if (k < 0 || k >= n) throw new PyErr('IndexError', 'index out of range'); return BigInt(this.b[k]); }
  contains(x: V) { return x instanceof PyBytes ? this.bin().includes(x.bin()) : this.b.includes(Number(x)); }
  binop(o: string, x: V) { if (o === '+' && x instanceof PyBytes) return new PyBytes(this.b.concat(x.b)); if (o === '+') throw new PyErr('TypeError', `can't concat ${tname(x)} to bytes`); if (o === '*' && isInt(x)) { const k = Math.max(0, Number(x)), r: number[] = []; if (k * this.b.length > 2e6) throw new PyErr('MemoryError', ''); for (let i = 0; i < k; i++) into(r, this.b); return new PyBytes(r); } return undefined; }
}
export class Raw { constructor(public s: string) {} }
