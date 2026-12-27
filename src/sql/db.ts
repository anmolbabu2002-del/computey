/** A small database that behaves like SQLite: typed values, joins, groups, windows, common table expressions, indexes, constraints. */
import { type Core, type Ex, type From, type Ord, Parser, type Sel, SqlErr, type Val, type Win, WORDS } from './parse';
import { AGG, SCALAR, WIN } from './funcs';
export { SqlErr, type Val } from './parse';

export type Col = { n: string; ty: string; nn?: boolean; def?: Ex; check?: Ex; ref?: string };
export type Tab = { n: string; cols: Col[]; rows: Val[][]; pk: number; uniq: number[][]; checks: Ex[]; ix: { n: string; cols: number[]; uniq: boolean }[]; view?: Sel; maps: Map<number, Map<string, Val[][]>>; last: bigint };
export type Res = { cols: string[]; rows: Val[][]; kind: string; /** rows added, changed or removed */ n: number; /** how many rows of the tables were looked at */ looked: number; plan: string[] };
type Src = { n: string; cols: string[]; ty: string[]; hide: Set<number> };
type Env = { src: Src[]; row: (Val[] | null)[]; up?: Env; group?: Env[]; win?: Map<Ex, Val>; als?: Map<string, Ex>; /** guards against an alias that names itself */ dep?: number };

const lc = (s: string) => s.toLowerCase(), MAX = 2_000_000, MS = 2500;
export const isNum = (v: Val): v is bigint | number => typeof v === 'bigint' || typeof v === 'number';
export const real = (x: number) => { if (x === 0) return '0.0'; if (!Number.isFinite(x)) return x > 0 ? 'Inf' : x < 0 ? '-Inf' : ''; const s = Number(x.toPrecision(15)), a = Math.abs(s); if (a >= 1e15 || a < 1e-4) { const [m, e] = s.toExponential().split('e'), n = Number(e); return `${m.includes('.') ? m : m + '.0'}e${n < 0 ? '-' : '+'}${String(Math.abs(n)).padStart(2, '0')}`; } const t = String(s); return t.includes('.') ? t : t + '.0'; };
export const text = (v: Val) => (v === null ? '' : typeof v === 'number' ? real(v) : String(v));
export const toNum = (v: Val): bigint | number => { if (isNum(v)) return v; if (v === null) return 0n; const m = /^\s*([+-]?\d+)(?![\d.eE])|^\s*([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)/.exec(v); return !m ? 0n : m[1] !== undefined ? BigInt(m[1]) : Number(m[2]); };
const whole = (v: string) => /^\s*[+-]?\d+\s*$/.test(v), numeric = (v: string) => /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(v);
const aff = (ty: string) => { const t = ty.toUpperCase(); return t.includes('INT') ? 'i' : /CHAR|CLOB|TEXT/.test(t) ? 't' : !t || t.includes('BLOB') ? '' : /REAL|FLOA|DOUB/.test(t) ? 'r' : 'n'; };
const fit = (v: Val, a: string): Val => { if (v === null || !a) return v; if (a === 't') return isNum(v) ? text(v) : v; if (typeof v === 'string') { if (!numeric(v)) return v; v = whole(v) ? BigInt(v.trim()) : Number(v); } if (a === 'r') return Number(v); return typeof v === 'number' && Number.isInteger(v) && Math.abs(v) < 2 ** 53 ? BigInt(v) : v; };
const rank = (v: Val) => (v === null ? 0 : typeof v === 'string' ? 2 : 1);
export const cmp = (a: Val, b: Val): number => { const p = rank(a), q = rank(b); if (p !== q) return p - q; if (p === 0) return 0; return a! < b! ? -1 : a! > b! ? 1 : 0; };
const key = (v: Val) => (v === null ? 'z' : typeof v === 'string' ? 's' + v : 'n' + Number(v)), rowKey = (r: Val[]) => JSON.stringify(r.map(key));
const truth = (v: Val): boolean | null => (v === null ? null : Number(toNum(v)) !== 0), bool = (b: boolean | null): Val => (b === null ? null : b ? 1n : 0n);
const big = (v: bigint): bigint | number => (v > 9223372036854775807n || v < -9223372036854775808n ? Number(v) : v);
const like = (s: string, p: string, glob: boolean, esc?: string) => { let r = ''; for (let i = 0; i < p.length; i++) { const c = p[i]; if (esc && c === esc) { r += p[++i]?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') ?? ''; continue; } r += c === (glob ? '*' : '%') ? '[\\s\\S]*' : c === (glob ? '?' : '_') ? '[\\s\\S]' : glob && c === '[' ? '[' : glob && c === ']' ? ']' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); } return new RegExp(`^${r}$`, glob ? '' : 'i').test(s); };
const conj = (e?: Ex): Ex[] => (!e ? [] : e.k === 'bin' && e.o === 'AND' ? [...conj(e.a), ...conj(e.b)] : [e]);
/** Visits every part of an expression, but not the inside of subqueries. */
const visit = (e: any, f: (e: Ex) => boolean | void) => { if (!e || typeof e !== 'object') return; if (Array.isArray(e)) { e.forEach(x => visit(x, f)); return; } if (e.k === 'select') return; if (typeof e.k === 'string' && f(e) === false) return; for (const q in e) if (q !== 'sel' && typeof e[q] === 'object') visit(e[q], f); };
export const isAgg = (e: Ex) => e.k === 'fn' && !e.over && Object.hasOwn(AGG, e.n) && !((e.n === 'min' || e.n === 'max') && e.args.length > 1);
const hasAgg = (e: any) => { let y = false; visit(e, x => { if (isAgg(x)) y = true; if (x.over) { return !y; } }); return y; };
const eqEx = (a: any, b: any): boolean => { const s = (x: any) => JSON.stringify(x, (q, v) => (q === 'at' || q === 'q' ? undefined : typeof v === 'bigint' ? `${v}n` : q === 'n' && typeof v === 'string' ? lc(v) : v)); return s(a) === s(b); };

export class Db {
  tabs = new Map<string, Tab>(); looked = 0; plan: string[] = []; work = 0; params: Val[] | Record<string, Val> = []; saved: Map<string, Tab> | null = null; ctes: Map<string, { cols: string[]; rows: Val[][] }>[] = []; changes = 0;
  /** Runs all statements and gives one result for each. */
  exec(sql: string, params: Val[] | Record<string, Val> = []): Res[] { this.params = params; return new Parser(sql).all().map(s => this.run(s)); }
  one(sql: string, params: Val[] | Record<string, Val> = []): Res { const r = this.exec(sql, params); return r[r.length - 1] ?? { cols: [], rows: [], kind: '', n: 0, looked: 0, plan: [] }; }
  private since = 0; private next = 0;
  /** Counts the work and looks at the clock now and then, so that no question can freeze the app. */
  tick(n = 1) { this.work += n; if (this.work < this.next) return; this.next = this.work + 2000; if (this.work > MAX || Date.now() - this.since > MS) throw new SqlErr('interrupted: this query is far too much work'); }
  /** The sentence that would make this table again. */
  ddl(t: Tab): string { const id = (x: string) => (/^[a-z_]\w*$/i.test(x) ? x : `"${x.replace(/"/g, '""')}"`); return t.view ? `CREATE VIEW ${id(t.n)}` : `CREATE TABLE ${id(t.n)} (${t.cols.map((c, i) => `${id(c.n)}${c.ty ? ' ' + c.ty : ''}${i === t.pk ? ' PRIMARY KEY' : ''}${c.nn ? ' NOT NULL' : ''}`).join(', ')})`; }
  /** SQLite keeps a table about its tables. */
  private master(): Tab { return this.make('sqlite_master', ['type', 'name', 'tbl_name', 'rootpage', 'sql'].map(n => ({ n, ty: n === 'rootpage' ? 'INT' : 'TEXT' })), [...this.tabs.values()].flatMap((t, i): Val[][] => [[t.view ? 'view' : 'table', t.n, t.n, BigInt(i + 2), this.ddl(t)], ...t.ix.map((x): Val[] => ['index', x.n, t.n, BigInt(i + 2), `CREATE ${x.uniq ? 'UNIQUE ' : ''}INDEX ${x.n} ON ${t.n} (${x.cols.map(c => t.cols[c].n).join(', ')})`])])); }
  tab(n: string): Tab { const t = this.tabs.get(lc(n)) ?? (/^sqlite_(master|schema)$/i.test(n) ? this.master() : undefined); if (!t) throw new SqlErr(`no such table: ${n}`); return t; }
  run(s: Ex): Res {
    this.looked = 0; this.plan = []; this.work = 0; this.next = 0; this.since = Date.now(); this.ctes = []; const res = (cols: string[], rows: Val[][], n = 0): Res => ({ cols, rows, kind: s.k, n, looked: this.looked, plan: this.plan }), done = (n = 0) => { this.changes = n; return res([], [], n); };
    if (s.k !== 'select' && s.ctes) { const m = new Map<string, { cols: string[]; rows: Val[][] }>(); this.ctes.push(m); for (const c of s.ctes as Sel['ctes']) m.set(lc(c.n), this.cte(c)); }
    switch (s.k) {
      case 'select': { const r = this.select(s as Sel); return res(r.cols, r.rows); }
      case 'explain': { this.run(s.q); const p = this.plan; return { cols: ['detail'], rows: p.map(x => [x]), kind: 'explain', n: 0, looked: 0, plan: p }; }
      case 'table': case 'view': { if (/^sqlite_/i.test(s.name)) throw new SqlErr(`object name reserved for internal use: ${s.name}`); if (this.tabs.has(lc(s.name))) { if (s.soft) return done(); throw new SqlErr(`${this.tab(s.name).view ? 'view' : 'table'} ${s.name} already exists`); } if (s.k === 'view') { this.select(s.sel); this.tabs.set(lc(s.name), this.make(s.name, [], [])); this.tab(s.name).view = s.sel; return done(); } if (s.sel) { const r = this.select(s.sel); this.tabs.set(lc(s.name), this.make(s.name, this.uniqueNames(r.cols).map((n, i) => ({ n, ty: r.ty[i] })), r.rows)); return done(); }
        const t = this.make(s.name, s.cols.map((c: Ex) => ({ n: c.n, ty: c.ty, nn: c.nn, def: c.def, check: c.check, ref: c.ref })), []); const names = new Set<string>(); for (const c of t.cols) { if (names.has(lc(c.n))) throw new SqlErr(`duplicate column name: ${c.n}`); names.add(lc(c.n)); } const at = (n: string) => { const i = t.cols.findIndex(c => lc(c.n) === lc(n)); if (i < 0) throw new SqlErr(`unknown column "${n}" in key definition`); return i; };
        s.cols.forEach((c: Ex, i: number) => { if (c.pk) { if (aff(c.ty) === 'i' && lc(c.ty) === 'integer') t.pk = i; else t.uniq.push([i]); } if (c.uniq) t.uniq.push([i]); }); for (const k of s.keys) { const c = k.cols.map(at); if (k.pk && c.length === 1 && lc(t.cols[c[0]].ty) === 'integer') t.pk = c[0]; else t.uniq.push(c); } t.checks = s.checks; this.tabs.set(lc(s.name), t); return done(); }
      case 'index': { const t = this.tab(s.tab); for (const x of this.tabs.values()) if (x.ix.some(q => lc(q.n) === lc(s.name))) { if (s.soft) return done(); throw new SqlErr(`index ${s.name} already exists`); } const cols = s.cols.map((n: string) => { const i = t.cols.findIndex(c => lc(c.n) === lc(n)); if (i < 0) throw new SqlErr(`table ${t.n} has no column named ${n}`); return i; }); if (s.uniq) { const seen = new Set<string>(); for (const r of t.rows) { const k = rowKey(cols.map((c: number) => r[c])); if (seen.has(k) && cols.every((c: number) => r[c] !== null)) throw new SqlErr(`UNIQUE constraint failed: ${cols.map((c: number) => `${t.n}.${t.cols[c].n}`).join(', ')}`); seen.add(k); } } t.ix.push({ n: s.name, cols, uniq: s.uniq }); return done(); }
      case 'drop': { if (s.what === 'INDEX') { for (const t of this.tabs.values()) { const i = t.ix.findIndex(x => lc(x.n) === lc(s.name)); if (i >= 0) { t.ix.splice(i, 1); return done(); } } if (s.soft) return done(); throw new SqlErr(`no such index: ${s.name}`); } const t = this.tabs.get(lc(s.name)); if (!t) { if (s.soft) return done(); throw new SqlErr(`no such ${lc(s.what)}: ${s.name}`); } if (!!t.view !== (s.what === 'VIEW')) throw new SqlErr(`use DROP ${t.view ? 'VIEW' : 'TABLE'} to delete ${t.view ? 'view' : 'table'} ${s.name}`); this.tabs.delete(lc(s.name)); return done(); }
      case 'alter': return this.alter(s), done();
      case 'insert': return done(this.insert(s));
      case 'update': { const t = this.edit(s.name), src = this.srcOf(t, t.n), set = s.set.map(([c, e]: [string, Ex]) => { const i = t.cols.findIndex(x => lc(x.n) === lc(c)); if (i < 0) throw new SqlErr(`no such column: ${c}`); return [i, e]; }) as [number, Ex][]; const hits = this.hits(t, src, s.where), old = t.rows; let n = 0; const next = new Map<Val[], Val[]>(); for (const r of hits) { const env: Env = { src: [src], row: [r] }, q = [...r]; for (const [i, e] of set) q[i] = fit(this.ev(e, env), aff(t.cols[i].ty)); next.set(r, q); n++; } t.rows = old.map(r => next.get(r) ?? r); t.maps.clear(); try { this.check(t, [...next.values()], src); } catch (e) { t.rows = old; t.maps.clear(); throw e; } return done(n); }
      case 'delete': { const t = this.edit(s.name), src = this.srcOf(t, t.n), h = new Set(this.hits(t, src, s.where)); t.rows = t.rows.filter(r => !h.has(r)); t.maps.clear(); return done(h.size); }
      case 'begin': if (this.saved) throw new SqlErr('cannot start a transaction within a transaction'); this.saved = this.copy(); return done();
      case 'commit': if (!this.saved) throw new SqlErr('cannot commit - no transaction is active'); this.saved = null; return done();
      case 'rollback': if (!this.saved) throw new SqlErr('cannot rollback - no transaction is active'); this.tabs = this.saved; this.saved = null; return done();
    } throw new SqlErr('not supported here');
  }
  copy() { return new Map([...this.tabs].map(([k, t]) => [k, { ...t, cols: [...t.cols], rows: t.rows.map(r => [...r]), ix: [...t.ix], maps: new Map() } as Tab])); }
  make(n: string, cols: Col[], rows: Val[][]): Tab { return { n, cols, rows, pk: -1, uniq: [], checks: [], ix: [], maps: new Map(), last: 0n }; }
  srcOf(t: Tab, as: string): Src { return { n: lc(as), cols: t.cols.map(c => c.n), ty: t.cols.map(c => c.ty), hide: new Set() }; }
  edit(n: string) { if (/^sqlite_/i.test(n)) throw new SqlErr(`table ${n} may not be modified`); const t = this.tab(n); if (t.view) throw new SqlErr(`cannot modify ${n} because it is a view`); return t; }
  alter(s: Ex) {
    const t = this.edit(s.name), at = (n: string) => { const i = t.cols.findIndex(c => lc(c.n) === lc(n)); if (i < 0) throw new SqlErr(`no such column: "${n}"`); return i; }; t.maps.clear();
    if (s.add) { if (t.cols.some(c => lc(c.n) === lc(s.add.n))) throw new SqlErr(`duplicate column name: ${s.add.n}`); const d = s.add.def ? fit(this.ev(s.add.def, { src: [], row: [] }), aff(s.add.ty)) : null; t.cols.push({ n: s.add.n, ty: s.add.ty, nn: s.add.nn, def: s.add.def }); t.rows = t.rows.map(r => [...r, d]); } else if (s.to) { if (this.tabs.has(lc(s.to))) throw new SqlErr(`there is already another table or index with this name: ${s.to}`); this.tabs.delete(lc(t.n)); t.n = s.to; this.tabs.set(lc(s.to), t); } else if (s.from) t.cols[at(s.from)] = { ...t.cols[at(s.from)], n: s.col };
    else { const i = at(s.del); if (i === t.pk || t.ix.some(x => x.cols.includes(i)) || t.uniq.some(u => u.includes(i))) throw new SqlErr(`cannot drop column "${s.del}": it is part of a key or an index`); const down = (c: number) => (c > i ? c - 1 : c); t.cols.splice(i, 1); t.rows = t.rows.map(r => r.filter((_, j) => j !== i)); t.pk = down(t.pk); t.uniq = t.uniq.map(u => u.map(down)); t.ix.forEach(x => { x.cols = x.cols.map(down); }); }
  }
  insert(s: Ex): number {
    const t = this.edit(s.name), at: number[] = s.cols ? s.cols.map((c: string) => { const i = t.cols.findIndex(x => lc(x.n) === lc(c)); if (i < 0) throw new SqlErr(`table ${t.n} has no column named ${c}`); return i; }) : t.cols.map((_, i) => i), rows = s.sel ? this.select(s.sel).rows : [[]], src = this.srcOf(t, t.n), old = t.rows; let n = 0;
    try {
      for (const r of rows) {
        if (r.length !== at.length) throw new SqlErr(s.cols ? `${r.length} values for ${at.length} columns` : `table ${t.n} has ${t.cols.length} columns but ${r.length} values were supplied`);
        const q: Val[] = t.cols.map((c, i) => { const j = at.indexOf(i); return fit(j >= 0 ? r[j] : c.def ? this.ev(c.def, { src: [], row: [] }) : null, aff(c.ty)); }); if (t.pk >= 0 && q[t.pk] === null) { let m = t.last; for (const x of t.rows) if (typeof x[t.pk] === 'bigint' && (x[t.pk] as bigint) > m) m = x[t.pk] as bigint; q[t.pk] = m + 1n; } if (t.pk >= 0 && typeof q[t.pk] !== 'bigint') throw new SqlErr('datatype mismatch');
        const before = t.rows; t.rows = [...t.rows, q]; t.maps.clear(); try { this.check(t, [q], src); } catch (e) { t.rows = before; t.maps.clear(); if (s.or === 'IGNORE') continue; if (s.or === 'REPLACE' && /UNIQUE/.test((e as Error).message)) { const keys = [...t.uniq, ...(t.pk >= 0 ? [[t.pk]] : []), ...t.ix.filter(x => x.uniq).map(x => x.cols)]; t.rows = [...before.filter(x => !keys.some(k => k.every(c => q[c] !== null && cmp(x[c], q[c]) === 0))), q]; t.maps.clear(); n++; continue; } throw e; } n++;
      }
    } catch (e) { t.rows = old; t.maps.clear(); throw e; }
    return n;
  }
  check(t: Tab, rows: Val[][], src: Src) {
    for (const r of rows) { t.cols.forEach((c, i) => { if (c.nn && r[i] === null) throw new SqlErr(`NOT NULL constraint failed: ${t.n}.${c.n}`); }); for (const c of [...t.checks, ...t.cols.flatMap(c => (c.check ? [c.check] : []))]) if (truth(this.ev(c, { src: [src], row: [r] })) === false) throw new SqlErr(`CHECK constraint failed: ${c.text}`); }
    for (const u of [...(t.pk >= 0 ? [[t.pk]] : []), ...t.uniq, ...t.ix.filter(x => x.uniq).map(x => x.cols)]) { const m = this.map(t, u[0]); for (const r of rows) { if (u.some(c => r[c] === null)) continue; const same = (m.get(key(r[u[0]])) ?? []).filter(x => u.every(c => cmp(x[c], r[c]) === 0)); if (same.length > 1) throw new SqlErr(`UNIQUE constraint failed: ${u.map(c => `${t.n}.${t.cols[c].n}`).join(', ')}`); } }
  }
  /** Rows of one column by value. Kept until the table changes. */
  map(t: { rows: Val[][]; maps?: Map<number, Map<string, Val[][]>> }, c: number) { let m = t.maps?.get(c); if (!m) { m = new Map(); for (const r of t.rows) { const k = key(r[c]), a = m.get(k); if (a) a.push(r); else m.set(k, [r]); } t.maps?.set(c, m); } return m; }
  hits(t: Tab, src: Src, where?: Ex): Val[][] { const rows = this.scan(t, src, conj(where), undefined, t.n); return where ? rows.filter(r => { this.tick(); return truth(this.ev(where, { src: [src], row: [r] })); }) : rows; }
  /** Uses an index when a condition says `column = something known`, otherwise reads every row. */
  scan(t: Tab, src: Src, cs: Ex[], up: Env | undefined, as: string): Val[][] {
    const name = lc(as) === lc(t.n) ? t.n : `${t.n} AS ${as}`; for (const c of cs) if (c.k === 'bin' && c.o === '=') for (const [a, b] of [[c.a, c.b], [c.b, c.a]]) { if (a.k !== 'col' || (a.t && lc(a.t) !== src.n)) continue; const i = src.cols.findIndex(x => lc(x) === lc(a.n)); if (i < 0 || !this.fixed(b, src)) continue; const by = this.keyed(t, i); if (!by) continue; const v = fit(this.ev(b, { src: [], row: [], up }), aff(t.cols[i].ty)), rows = v === null ? [] : this.map(t, i).get(key(v)) ?? []; this.looked += rows.length; this.plan.push(`SEARCH ${name} USING ${by} (${i === t.pk ? 'rowid' : t.cols[i].n}=?)`); return rows; }
    this.plan.push(`SCAN ${name}`); this.looked += t.rows.length; this.tick(t.rows.length); return t.rows;
  }
  keyed(t: Tab, i: number) { if (i === t.pk) return 'INTEGER PRIMARY KEY'; const x = t.ix.find(q => q.cols[0] === i); if (x) return `INDEX ${x.n}`; const u = t.uniq.findIndex(q => q[0] === i); return u >= 0 ? `INDEX sqlite_autoindex_${t.n}_${u + 1}` : ''; }
  fixed(e: Ex, src: Src) { let y = true; visit(e, x => { if (x.k === 'col' && (x.t ? lc(x.t) === src.n : src.cols.some(c => lc(c) === lc(x.n)))) y = false; if (x.k === 'sub' || x.k === 'exists' || (x.k === 'in' && x.sel) || (x.k === 'col' && x.q)) y = false; if (x.k === 'fn' && (x.over || isAgg(x) || x.n === 'random')) y = false; }); return y; }

  select(s: Sel, up?: Env): { cols: string[]; rows: Val[][]; ty: string[] } {
    const depth = this.ctes.length; if (depth > 60) throw new SqlErr('query nested too deeply'); this.ctes.push(new Map()); try {
      for (const c of s.ctes) this.ctes[depth].set(lc(c.n), this.cte(c, up));
      const lim = (e: Ex | undefined, d: number) => { if (!e) return d; const v = this.ev(e, { src: [], row: [], up }); if (!isNum(v)) throw new SqlErr('datatype mismatch'); return Number(v); }, off = Math.max(0, lim(s.offset, 0)), l = lim(s.limit, -1), cut = (r: Val[][]) => (off || l >= 0 ? r.slice(off, l < 0 ? undefined : off + l) : r);
      if (!s.more.length) { const r = this.core(s.core, s.order, up); return { ...r, rows: cut(r.rows) }; }
      const a = this.core(s.core, [], up); let rows = a.rows;
      for (const [op, c] of s.more) { const b = this.core(c, [], up).rows, w = (c.values?.[0] ?? b[0])?.length; if (w !== undefined && w !== a.cols.length) throw new SqlErr(`SELECTs to the left and right of ${{ all: 'UNION ALL', union: 'UNION', intersect: 'INTERSECT', except: 'EXCEPT' }[op]} do not have the same number of result columns`); if (op === 'all') { rows = [...rows, ...b]; continue; } const kb = new Set(b.map(rowKey)), seen = new Set<string>(); rows = (op === 'union' ? [...rows, ...b] : rows.filter(r => kb.has(rowKey(r)) === (op === 'intersect'))).filter(r => { const k = rowKey(r); if (seen.has(k)) return false; seen.add(k); return true; }).sort((x, y) => { for (let i = 0; i < x.length; i++) { const d = cmp(x[i], y[i]); if (d) return d; } return 0; }); }
      if (s.order.length) { const src: Src = { n: '', cols: a.cols, ty: a.ty, hide: new Set() }; rows = this.sort(rows.map(r => ({ r, env: { src: [src], row: [r] } as Env })), s.order, a.cols.length).map(x => x.r); }
      return { cols: a.cols, rows: cut(rows), ty: a.ty };
    } finally { this.ctes.length = depth; }
  }
  cte(c: Sel['ctes'][number], up?: Env): { cols: string[]; rows: Val[][] } {
    const name = (cols: string[]) => { if (c.cols && c.cols.length !== cols.length) throw new SqlErr(`table ${c.n} has ${cols.length} values for ${c.cols.length} columns`); return c.cols ?? this.uniqueNames(cols); }, self = c.sel.more.findIndex(([, q]) => q.from.some(f => f.name && lc(f.name) === lc(c.n)));
    if (self < 0) { const r = this.select(c.sel, up); return { cols: name(r.cols), rows: r.rows }; }
    const first = this.select({ ...c.sel, more: c.sel.more.slice(0, self), order: [], limit: undefined, offset: undefined }, up), cols = name(first.cols), rows = [...first.rows], seen = new Set(rows.map(rowKey)), max = c.sel.limit ? Number(this.ev(c.sel.limit, { src: [], row: [], up })) : Infinity, all = c.sel.more[self][0] === 'all'; let fresh = first.rows;
    while (fresh.length && rows.length < max) { const now = new Map([[lc(c.n), { cols, rows: fresh }]]); this.ctes.push(now); let next: Val[][] = []; try { for (const [, q] of c.sel.more.slice(self)) next.push(...this.core(q, [], up).rows); } finally { this.ctes.pop(); } if (!all) next = next.filter(r => { const k = rowKey(r); if (seen.has(k)) return false; seen.add(k); return true; }); rows.push(...next); fresh = next; this.tick(50 + next.length); }
    return { cols, rows: rows.slice(0, max) };
  }
  uniqueNames(a: string[]) { const n = new Map<string, number>(); return a.map(x => { const k = lc(x), c = n.get(k) ?? 0; n.set(k, c + 1); return c ? `${x}:${c}` : x; }); }

  core(c: Core, order: Ord[], up?: Env): { cols: string[]; rows: Val[][]; ty: string[] } {
    if (c.values) { const w = c.values[0].length; return { cols: c.values[0].map((_, i) => `column${i + 1}`), ty: c.values[0].map(() => ''), rows: c.values.map(r => { if (r.length !== w) throw new SqlErr('all VALUES must have the same number of terms'); return r.map(e => this.ev(e, { src: [], row: [], up })); }) }; }
    let { src, envs } = this.from(c, up); if (c.where) { if (hasAgg(c.where)) { let n = ''; visit(c.where, x => { if (isAgg(x)) n ||= x.raw; }); throw new SqlErr(`misuse of aggregate function ${n}()`); } let w = false; visit(c.where, x => { if (x.over) w = true; }); if (w) throw new SqlErr('misuse of window function in WHERE'); }
    const outs: { e: Ex; n: string; ty: string }[] = [], als = new Map<string, Ex>();
    for (const o of c.cols) { if (o.star) { if (!src.length) throw new SqlErr('no tables specified'); let any = false; src.forEach((q, i) => { if (o.star !== true && q.n !== lc(o.star as string)) return; any = true; q.cols.forEach((n, j) => { if (o.star !== true || !q.hide.has(j)) outs.push({ e: { k: 'at', i, j }, n, ty: q.ty[j] }); }); }); if (!any) throw new SqlErr(`no such table: ${o.star}`); continue; } const e = o.e!; if (o.as) als.set(lc(o.as), e); const at = e.k === 'col' ? this.find(e, { src, row: [], up }) : null; outs.push({ e, n: o.as ?? (e.k === 'col' ? (at && at.d === 0 ? src[at.i].cols[at.j] : e.n) : o.src), ty: at && at.d === 0 ? src[at.i].ty[at.j] : '' }); }
    const pick = (e: Ex): Ex => { if (e.k === 'lit' && typeof e.v === 'bigint') { const o = outs[Number(e.v) - 1]; if (!o) throw new SqlErr(`${Number(e.v)}${['th', 'st', 'nd', 'rd'][Number(e.v)] ?? 'th'} ORDER BY term out of range - should be between 1 and ${outs.length}`); return o.e; } return e; };
    for (const e of envs) e.als = als; if (!envs.length) { const probe: Env = { src, row: src.map(q => q.cols.map(() => null)), up, als, group: [] }; for (const o of [c.where, ...outs.map(x => x.e), ...(c.group ?? []), c.having, ...order.map(x => x.e)]) this.names(o, probe); }
    if (c.where) envs = envs.filter(e => { this.tick(); return truth(this.ev(c.where!, e)); });
    const grouped = !!c.group || outs.some(o => hasAgg(o.e)) || hasAgg(c.having) || order.some(o => hasAgg(o.e));
    if (c.having && !grouped) throw new SqlErr('HAVING clause on a non-aggregate query');
    if (grouped) {
      const by = (c.group ?? []).map(pick), gs = new Map<string, { k: Val[]; g: Env[] }>(); for (const g of by) if (hasAgg(g)) throw new SqlErr('aggregate functions are not allowed in the GROUP BY clause');
      for (const e of envs) { this.tick(); const k = by.map(x => this.ev(x, e)), q = rowKey(k), a = gs.get(q); if (a) a.g.push(e); else gs.set(q, { k, g: [e] }); }
      if (!c.group && !gs.size) gs.set('', { k: [], g: [] }); let mm: Ex | null = null, mn = 0; for (const o of outs) visit(o.e, x => { if (isAgg(x)) { mn++; mm = x.n === 'min' || x.n === 'max' ? x : null; } });
      envs = [...gs.values()].sort((a, b) => { for (let i = 0; i < a.k.length; i++) { const d = cmp(a.k[i], b.k[i]); if (d) return d; } return 0; }).map(({ g }) => { let r = g[0]; if (mm && mn === 1 && g.length) { const f = mm as Ex, v = this.agg(f, g); r = g.find(e => cmp(this.ev(f.args[0], e), v) === 0) ?? r; } return { src, row: r?.row ?? src.map(() => null), up, als, group: g }; });
      if (c.having) envs = envs.filter(e => truth(this.ev(c.having!, e)));
    }
    const ws: Ex[] = []; for (const e of [...outs.map(o => o.e), ...order.map(o => o.e)]) visit(e, x => { if (x.over && !ws.some(w => w === x)) ws.push(x); }); if (ws.length) this.windows(ws, envs, c.wins);
    let list = envs.map(env => { this.tick(); return { env, r: outs.map(o => this.ev(o.e, env)) }; });
    if (c.distinct) { const seen = new Set<string>(); list = list.filter(x => { const k = rowKey(x.r); if (seen.has(k)) return false; seen.add(k); return true; }); }
    if (order.length) list = this.sort(list, order.map(o => { const e = pick(o.e), a = e.k === 'col' && !e.t ? outs.findIndex(x => lc(x.n) === lc(e.n)) : outs.findIndex(x => eqEx(x.e, e)); return { ...o, e: a >= 0 ? { k: 'out', i: a } : e }; }), 0);
    return { cols: outs.map(o => o.n), rows: list.map(x => x.r), ty: outs.map(o => o.ty) };
  }
  sort<T extends { r: Val[]; env: Env }>(list: T[], order: Ord[], width: number): T[] {
    const ks = new Map<T, Val[]>(); for (const x of list) ks.set(x, order.map(o => { let e = o.e; if (width && e.k === 'lit' && typeof e.v === 'bigint') { if (e.v < 1n || e.v > BigInt(width)) throw new SqlErr(`${e.v}th ORDER BY term out of range - should be between 1 and ${width}`); return x.r[Number(e.v) - 1]; } if (e.k === 'coll') { const v = e.e.k === 'out' ? x.r[e.e.i] : this.ev(e.e, x.env); return e.no && typeof v === 'string' ? lc(v) : v; } return e.k === 'out' ? x.r[e.i] : this.ev(e, x.env); }));
    return [...list].sort((a, b) => this.by(ks.get(a)!, ks.get(b)!, order));
  }
  by(x: Val[], y: Val[], o: Ord[]) { for (let i = 0; i < o.length; i++) { if (o[i].nl && (x[i] === null) !== (y[i] === null)) return (x[i] === null) === (o[i].nl === 'first') ? -1 : 1; const d = cmp(x[i], y[i]); if (d) return o[i].desc ? -d : d; } return 0; }

  from(c: Core, up?: Env): { src: Src[]; envs: Env[] } {
    const src: Src[] = []; if (!c.from.length) return { src, envs: [{ src, row: [], up }] }; let envs: Env[] = []; const inner = c.from.every(f => f.how === 'inner' || f.how === 'cross'), wh = conj(c.where);
    c.from.forEach((f: From, n) => {
      let rows: Val[][] = [], s: Src, t: Tab | undefined; const cte = f.name ? [...this.ctes].reverse().map(m => m.get(lc(f.name!))).find(Boolean) : undefined;
      if (f.sel || cte) { const r = cte ?? this.select(f.sel!, up); s = { n: lc(f.as), cols: f.sel ? this.uniqueNames(r.cols) : r.cols, ty: (r as any).ty ?? r.cols.map(() => ''), hide: new Set() }; rows = r.rows; } else { t = this.tab(f.name!); if (t.view) { const r = this.select(t.view, undefined); s = { n: lc(f.as), cols: r.cols, ty: r.ty, hide: new Set() }; rows = r.rows; t = undefined; } else s = this.srcOf(t, f.as); }
      if (f.as && src.some(x => x.n === s.n)) throw new SqlErr(`ambiguous table name: ${f.as}. Give one of them a nickname with AS`);
      if (n === 0) { if (t) rows = this.scan(t, s, inner || c.from.every(x => x.how !== 'right' && x.how !== 'full') ? wh : [], up, f.as); src.push(s); envs = rows.map(r => ({ src, row: [r], up })); return; }
      const left = src.slice(), shared = f.nat ? s.cols.filter(x => left.some(l => l.cols.some(q => lc(q) === lc(x)))) : f.using ?? []; src.push(s);
      const eqs: { a: Ex; i: number }[] = [], pairs = shared.map(x => { const j = s.cols.findIndex(q => lc(q) === lc(x)), i = left.findIndex(l => l.cols.some(q => lc(q) === lc(x))); if (j < 0 || i < 0) throw new SqlErr(`cannot join using column ${x} - column not present in both tables`); s.hide.add(j); return { a: { k: 'at', i, j: left[i].cols.findIndex(q => lc(q) === lc(x)) } as Ex, i: j }; }); eqs.push(...pairs);
      const here: Env = { src: left, row: [], up }, mine = (e: Ex) => e.k === 'col' && (e.t ? lc(e.t) === s.n : !this.find(e, here, true) && s.cols.some(x => lc(x) === lc(e.n))), theirs = (e: Ex) => { let y = true, any = false; visit(e, x => { if (x.k === 'col') { any = true; const p = this.find(x, here, true); if (!p || mine(x)) y = false; } if (x.k !== 'col' && x.k !== 'lit') y = false; }); return y && any; };
      for (const e of [...conj(f.on), ...(inner ? wh : [])]) if (e.k === 'bin' && e.o === '=') { if (mine(e.a) && theirs(e.b)) eqs.push({ a: e.b, i: s.cols.findIndex(x => lc(x) === lc(e.a.n)) }); else if (mine(e.b) && theirs(e.a)) eqs.push({ a: e.a, i: s.cols.findIndex(x => lc(x) === lc(e.b.n)) }); }
      const by = eqs.length && t ? eqs.find(q => this.keyed(t!, q.i)) : undefined, use = by ?? eqs[0], all = t ? t.rows : rows, name = !t ? f.as || 'SUBQUERY' : lc(f.as) === lc(t.n) ? t.n : `${t.n} AS ${f.as}`; this.plan.push(use ? `SEARCH ${name} USING ${by ? this.keyed(t!, by.i) : 'AUTOMATIC COVERING INDEX'} (${by && t && by.i === t.pk ? 'rowid' : s.cols[use.i]}=?)` : `SCAN ${name}`); if (!by && t) this.looked += all.length;
      const m = use ? this.map(t ?? { rows: all, maps: new Map() }, use.i) : null, ty = aff(s.ty[use?.i ?? 0] ?? ''), hit = new Set<Val[]>(), out: Env[] = [], none = s.cols.map(() => null as Val);
      for (const e of envs) {
        let list = all; if (use) { const v = this.ev(use.a, e); list = v === null ? [] : m!.get(key(fit(v, ty))) ?? []; if (by) this.looked += list.length; } let any = false; this.tick(list.length);
        for (const r of list) { const x: Env = { src, row: [...e.row, r], up }; if (pairs.some(q => cmp(this.ev(q.a, x), r[q.i]) !== 0)) continue; if (f.on && !truth(this.ev(f.on, x))) continue; any = true; hit.add(r); out.push(x); }
        if (!any && (f.how === 'left' || f.how === 'full')) out.push({ src, row: [...e.row, none], up });
      }
      if (f.how === 'right' || f.how === 'full') for (const r of all) if (!hit.has(r)) { const row: (Val[] | null)[] = [...left.map(l => l.cols.map(() => null as Val)), r]; for (const q of pairs) (row[q.a.i] as Val[])[q.a.j] = r[q.i]; out.push({ src, row, up }); }
      envs = out;
    });
    return { src, envs };
  }
  /** Where a column lives: how many queries further out, which table, which place. */
  find(e: Ex, env: Env, near = false): { d: number; i: number; j: number } | null {
    let d = 0; for (let q: Env | undefined = env; q; q = q.up, d++) { let hit: { d: number; i: number; j: number } | null = null; for (let i = 0; i < q.src.length; i++) { const s = q.src[i]; if (e.t && s.n !== lc(e.t)) continue; const j = s.cols.findIndex(x => lc(x) === lc(e.n)); if (j < 0 || (!e.t && hit && s.hide.has(j))) continue; if (hit) { if (near) return hit; throw new SqlErr(`ambiguous column name: ${e.n}`, e.at); } hit = { d, i, j }; } if (hit) return hit; if (near) return null; if (!e.t && q.als?.has(lc(e.n))) return null; }
    return null;
  }
  names(e: any, env: Env) { visit(e, x => { if (x.k === 'col') this.col(x, env, true); if (x.over) return true; }); }
  col(e: Ex, env: Env, dry = false): Val {
    let at = e.src === env.src ? e.hit : undefined; if (at === undefined) { at = this.find(e, env); Object.defineProperty(e, 'src', { value: env.src, writable: true, enumerable: false }); Object.defineProperty(e, 'hit', { value: at, writable: true, enumerable: false }); }
    if (at) { if (dry) return null; let q = env; for (let d = 0; d < at.d; d++) q = q.up!; return q.row[at.i]?.[at.j] ?? null; }
    for (let q: Env | undefined = env; q && !e.t; q = q.up) { const a = q.als?.get(lc(e.n)); if (a) { if (dry) return null; if ((q.dep ?? 0) > 20) throw new SqlErr(`circular reference: ${e.n}`); q.dep = (q.dep ?? 0) + 1; try { return this.ev(a, q); } finally { q.dep!--; } } }
    if (e.q && !e.t) return e.n; throw new SqlErr(`no such column: ${e.t ? e.t + '.' : ''}${e.n}`, e.at);
  }
  affOf(e: Ex, env: Env): string { if (e.k === 'col') { const p = this.find(e, env, false); if (p) { let q = env; for (let d = 0; d < p.d; d++) q = q.up!; return aff(q.src[p.i].ty[p.j]) || 'x'; } } if (e.k === 'cast') return aff(e.ty); return ''; }
  rel(o: string, a: Ex, b: Ex, env: Env): boolean | null { let x = this.ev(a, env), y = this.ev(b, env); if (x === null || y === null) return null; if (rank(x) !== rank(y)) { const p = this.affOf(a, env), q = this.affOf(b, env), nm = (s: string) => 'irn'.includes(s) && s !== ''; if (nm(p) && !nm(q)) y = fit(y, 'n'); else if (nm(q) && !nm(p)) x = fit(x, 'n'); else if (p === 't' && !q) y = fit(y, 't'); else if (q === 't' && !p) x = fit(x, 't'); } if (a.k === 'coll' ? a.no : b.k === 'coll' && b.no) { if (typeof x === 'string') x = lc(x); if (typeof y === 'string') y = lc(y); } const d = cmp(x, y); return o === '=' ? d === 0 : o === '<>' ? d !== 0 : o === '<' ? d < 0 : o === '<=' ? d <= 0 : o === '>' ? d > 0 : d >= 0; }
  ev(e: Ex, env: Env): Val {
    switch (e.k) {
      case 'lit': return e.v; case 'at': return env.row[e.i]?.[e.j] ?? null; case 'out': return null; case 'col': return this.col(e, env); case 'coll': return this.ev(e.e, env);
      case 'par': { const p = this.params; if (Array.isArray(p)) { const i = /^\?\d+$/.test(e.n) ? Number(e.n.slice(1)) - 1 : e.i; if (i >= p.length) throw new SqlErr(`Incorrect number of bindings supplied. The current statement uses ${i + 1}, and there are ${p.length} supplied.`); return p[i]; } const k = e.n.slice(1); if (!Object.hasOwn(p, k)) throw new SqlErr(`You did not supply a value for binding parameter ${e.n}.`); return p[k]; }
      case 'neg': { const v = this.ev(e.e, env); if (v === null) return null; const n = toNum(v); return typeof n === 'bigint' ? big(-n) : -n; } case 'inv': { const v = this.ev(e.e, env); return v === null ? null : ~BigInt(Math.trunc(Number(toNum(v)))); }
      case 'not': { const t = truth(this.ev(e.e, env)); return t === null ? null : bool(!t); }
      case 'bin': return this.bin(e, env);
      case 'is': { const a = this.ev(e.a, env), b = this.ev(e.b, env); return bool((cmp(a, b) === 0) !== !!e.not); }
      case 'between': { const lo = this.rel('>=', e.e, e.lo, env), hi = this.rel('<=', e.e, e.hi, env), r = lo === false || hi === false ? false : lo === null || hi === null ? null : true; return r === null ? null : bool(r !== !!e.not); }
      case 'like': { const v = this.ev(e.e, env), p = this.ev(e.p, env); if (v === null || p === null) return null; return bool(like(text(v), text(p), e.glob, e.esc ? text(this.ev(e.esc, env)) : undefined) !== !!e.not); }
      case 'in': { const row = e.e.k === 'row' ? e.e.a.map((x: Ex) => this.ev(x, env)) as Val[] : null, v = row ? null : this.ev(e.e, env); let list: Val[]; if (e.sel) { const r: { cols: string[]; rows: Val[][] } = this.sub(e, env); if (r.cols.length !== (row?.length ?? 1)) throw new SqlErr(`sub-select returns ${r.cols.length} columns - expected ${row?.length ?? 1}`); if (row) { if (r.rows.some(q => q.every((x, i) => x !== null && cmp(x, row[i]) === 0))) return bool(!e.not); return r.rows.some(q => q.every((x, i) => x === null || row[i] === null || cmp(x, row[i]) === 0)) ? null : bool(!!e.not); } list = r.rows.map(q => q[0]); } else list = e.list.map((x: Ex) => this.ev(x, env)); if (!list.length) return bool(!!e.not); if (v === null) return null; const a = this.affOf(e.e, env), fx = (x: Val) => (a && a !== 'x' && rank(x) !== rank(v) ? fit(x, a === 't' ? 't' : 'n') : x); if (list.some(x => x !== null && cmp(fx(x), v) === 0)) return bool(!e.not); return list.includes(null) ? null : bool(!!e.not); }
      case 'exists': return bool((this.sub(e, env).rows.length > 0) !== !!e.not); case 'sub': { const r = this.sub(e, env); if (r.cols.length !== 1) throw new SqlErr(`sub-select returns ${r.cols.length} columns - expected 1`); return r.rows[0]?.[0] ?? null; }
      case 'case': { if (e.e) { const v = this.ev(e.e, env); for (const [c, r] of e.w) { const x = this.ev(c, env); if (v !== null && x !== null && cmp(v, x) === 0) return this.ev(r, env); } } else for (const [c, r] of e.w) if (truth(this.ev(c, env))) return this.ev(r, env); return e.el ? this.ev(e.el, env) : null; }
      case 'cast': { const v = this.ev(e.e, env); if (v === null) return null; const a = aff(e.ty); if (a === 't') return text(v); if (a === 'i') { const n = toNum(v); return typeof n === 'bigint' ? n : BigInt(Math.trunc(n)); } if (a === 'r') return Number(toNum(v)); if (a === 'n') return fit(toNum(v), 'n'); return v; }
      case 'fn': return this.fn(e, env); case 'row': throw new SqlErr('row value misused');
    } throw new SqlErr(`cannot use ${e.k} here`);
  }
  /** A subquery that does not depend on the outer row runs only once. */
  sub(e: Ex, env: Env): { cols: string[]; rows: Val[][] } { const c = e.memo; if (c && c.work === this.runId()) return c.r; const seen = { out: false }, probe: Env = { ...env }; Object.defineProperty(probe, 'row', { get: () => { seen.out = true; return env.row; } }); Object.defineProperty(probe, 'group', { get: () => { seen.out = true; return env.group; } }); const up0 = env.up; if (up0) Object.defineProperty(probe, 'up', { get: () => { seen.out = true; return up0; } }); const r = this.select(e.sel, probe); if (!seen.out) Object.defineProperty(e, 'memo', { value: { work: this.runId(), r }, writable: true, configurable: true, enumerable: false }); return r; }
  runId() { return this.plan; }
  bin(e: Ex, env: Env): Val {
    const o = e.o; if (o === 'AND') { const a = truth(this.ev(e.a, env)); if (a === false) return 0n; const b = truth(this.ev(e.b, env)); return b === false ? 0n : a === null || b === null ? null : 1n; } if (o === 'OR') { const a = truth(this.ev(e.a, env)); if (a) return 1n; const b = truth(this.ev(e.b, env)); return b ? 1n : a === null || b === null ? null : 0n; }
    if (['=', '<>', '<', '<=', '>', '>='].includes(o)) return bool(this.rel(o, e.a, e.b, env)); const a = this.ev(e.a, env), b = this.ev(e.b, env); if (a === null || b === null) return null; if (o === '||') return text(a) + text(b); const x = toNum(a), y = toNum(b);
    if (['&', '|', '<<', '>>', '%'].includes(o)) { const p = typeof x === 'bigint' ? x : BigInt(Math.trunc(x)), q = typeof y === 'bigint' ? y : BigInt(Math.trunc(y)); if (o === '%') { if (q === 0n) return null; const r = p % q; return typeof x === 'number' || typeof y === 'number' ? Number(r) : r; } return BigInt.asIntN(64, o === '&' ? p & q : o === '|' ? p | q : o === '<<' ? p << q : p >> q); }
    if (typeof x === 'bigint' && typeof y === 'bigint') return o === '+' ? big(x + y) : o === '-' ? big(x - y) : o === '*' ? big(x * y) : y === 0n ? null : x / y; const p = Number(x), q = Number(y), r = o === '+' ? p + q : o === '-' ? p - q : o === '*' ? p * q : q === 0 ? null : p / q; return r === null || Number.isNaN(r) ? null : r;
  }
  fn(e: Ex, env: Env): Val {
    if (e.over) { const v = env.win?.get(e); if (v === undefined) throw new SqlErr(`misuse of window function ${e.raw}()`, e.at); return v; }
    if (isAgg(e)) { if (!env.group) { for (let q = env.up; q; q = q.up) if (q.group) return this.agg(e, q.group); throw new SqlErr(`misuse of aggregate function ${e.raw}()`, e.at); } return this.agg(e, env.group); }
    const f = Object.hasOwn(SCALAR, e.n) ? SCALAR[e.n] : null; if (!f) throw new SqlErr(Object.hasOwn(WIN, e.n) ? `misuse of window function ${e.raw}()` : `no such function: ${e.raw}`, e.at); if (e.star || e.args.length < f[0] || e.args.length > f[1]) throw new SqlErr(`wrong number of arguments to function ${e.raw}()`, e.at); if (e.n === 'coalesce' || e.n === 'ifnull') { for (const a of e.args) { const v = this.ev(a, env); if (v !== null) return v; } return null; } if (e.n === 'iif') return this.ev(e.args[truth(this.ev(e.args[0], env)) ? 1 : 2], env); return f[2](e.args.map((a: Ex) => this.ev(a, env)));
  }
  agg(e: Ex, g: Env[]): Val {
    if (!e.star && e.args.length < 1 && e.n !== 'count') throw new SqlErr(`wrong number of arguments to function ${e.raw}()`, e.at); for (const a of e.args) visit(a, x => { if (isAgg(x)) throw new SqlErr(`misuse of aggregate function ${x.raw}()`, x.at); });
    let rows = g; if (e.filter) rows = rows.filter(r => truth(this.ev(e.filter, r))); this.tick(rows.length); if (e.star || !e.args.length) return BigInt(rows.length); if (e.ord) rows = this.sort(rows.map(env => ({ env, r: [] as Val[] })), e.ord, 0).map(x => x.env); const plain = (q: Env): Env => ({ ...q, group: undefined });
    let vs = rows.map(r => this.ev(e.args[0], plain(r))).filter(v => v !== null) as Val[]; if (e.distinct) { const s = new Set<string>(); vs = vs.filter(v => { const k = key(v); if (s.has(k)) return false; s.add(k); return true; }); } return AGG[e.n](vs, e.args[1] ? this.ev(e.args[1], plain(rows[0] ?? { src: [], row: [] })) : undefined);
  }
  windows(ws: Ex[], envs: Env[], named: Record<string, Win>) {
    for (const e of envs) e.win = new Map();
    for (const f of ws) {
      let w = f.over as Win; if (w.base) { const b = named[lc(w.base)]; if (!b) throw new SqlErr(`no such window: ${w.base}`); w = { part: b.part, order: w.order.length ? w.order : b.order, frame: w.frame ?? b.frame }; } const ag = f.n in AGG, wf = Object.hasOwn(WIN, f.n) ? WIN[f.n] : undefined!; if (!ag && !wf) throw new SqlErr(Object.hasOwn(SCALAR, f.n) ? `${f.n}() may not be used as a window function` : `no such function: ${f.n}`, f.at);
      const parts = new Map<string, { env: Env; r: Val[]; o: Val[] }[]>(); for (const env of envs) { this.tick(); const k = rowKey(w.part.map(p => this.ev(p, env))), x = { env, r: [] as Val[], o: w.order.map(o => this.ev(o.e, env)) }, a = parts.get(k); if (a) a.push(x); else parts.set(k, [x]); }
      for (const p0 of parts.values()) {
        const p = [...p0].sort((a, b) => this.by(a.o, b.o, w.order)), n = p.length, same = (i: number, j: number) => w.order.length ? this.by(p[i].o, p[j].o, w.order) === 0 : true, lo: number[] = [], hi: number[] = []; for (let i = 0; i < n; i++) lo[i] = i && same(i, i - 1) ? lo[i - 1] : i; for (let i = n - 1; i >= 0; i--) hi[i] = i < n - 1 && same(i, i + 1) ? hi[i + 1] : i;
        const args = p.map(x => f.args.map((a: Ex) => this.ev(a, x.env))), fr = w.frame, num = (e?: Ex) => (e ? Number(this.ev(e, { src: [], row: [] })) : 0), da = num(fr?.a[1]), db = num(fr?.b[1]); if (!f.star && !f.args.length && ag && f.n !== 'count') throw new SqlErr(`wrong number of arguments to function ${f.n}()`, f.at);
        const lim = (i: number): [number, number] => { if (!fr) return [0, w.order.length ? hi[i] : n - 1]; const q = ([k]: [string, Ex?], d: number, end: boolean) => (k === 'up' ? 0 : k === 'uf' ? n - 1 : k === 'cur' ? (fr.rows ? i : end ? hi[i] : lo[i]) : k === 'p' ? i - d : i + d); return [Math.max(0, q(fr.a, da, false)), Math.min(n - 1, q(fr.b, db, true))]; };
        const keep = p.map(x => !f.filter || truth(this.ev(f.filter, x.env))); let prev: [number, number, Val] | null = null;
        for (let i = 0; i < n; i++) { const [a, b] = lim(i); let v: Val; if (ag) { if (prev && prev[0] === a && prev[1] === b) v = prev[2]; else { this.tick(Math.max(0, b - a)); const ks: number[] = []; for (let j = a; j <= b; j++) if (keep[j]) ks.push(j); v = f.star || !f.args.length ? BigInt(ks.length) : AGG[f.n](ks.map(j => args[j][0]).filter(x => x !== null), args[a]?.[1]); prev = [a, b, v]; } } else v = wf({ i, n, lo, hi, args, a, b, order: w.order.length > 0 }); p[i].env.win!.set(f, v); }
      }
    }
  }
}
/** The word that looks most like `w`. */
export function closest(w: string, all: string[]): string { const d = (a: string, b: string) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); for (let j = 1; i > 1 && j <= b.length; j++) if (j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], p[j - 1]); p = q; } return p[b.length]; }; const u = w.toUpperCase(); let best = '', m = Math.min(3, Math.ceil(w.length / 2)); for (const x of all) { const n = d(u, x.toUpperCase()); if (n < m || (n === m && !best && n < w.length)) { m = n; best = x; } } return best; }
/** What the message means, in plain words. */
export function plain(e: SqlErr, sql: string, db: Db): string {
  const m = e.message, tabs = [...db.tabs.values()], cols = tabs.flatMap(t => t.cols.map(c => c.n)); let q = /^no such column: (?:\w+\.)?(.+)$/.exec(m); if (q) { const c = closest(q[1], cols); return c && c.toLowerCase() !== q[1].toLowerCase() ? `There’s no column “${q[1]}”. Did you mean “${c}”?` : /[=<>]\s*$|\blike\s*$/i.test(sql.slice(0, e.at)) ? `“${q[1]}” looks like text. Text needs single quotes: '${q[1]}'` : `No table here has a column called “${q[1]}”.`; }
  q = /^no such table: (.+)$/.exec(m); if (q) { const c = closest(q[1], tabs.map(t => t.n)); return c ? `There’s no table “${q[1]}”. Did you mean “${c}”?` : `There’s no table “${q[1]}”. The tables are: ${tabs.map(t => t.n).join(', ')}.`; } q = /^no such function: (.+)$/.exec(m); if (q) { const c = closest(q[1], [...Object.keys(AGG), ...Object.keys(SCALAR), ...Object.keys(WIN)]); return `There’s no function “${q[1]}”.${c ? ` Did you mean “${c}”?` : ''}`; }
  q = /^near "(.+)": syntax error$/s.exec(m); if (q) { const before = sql.slice(0, e.at).trimEnd(), last = /(\w+)$/.exec(before)?.[1] ?? '', typo = [last, q[1]].map(w => (/^[A-Za-z]{3,}$/.test(w) && !WORDS.includes(w.toUpperCase()) && !cols.includes(w) ? closest(w, WORDS) : '')).findIndex(Boolean); if (typo >= 0) { const w = [last, q[1]][typo]; return `Is “${w}” a typo? Maybe you mean ${closest(w, WORDS)}.`; } if (/,$/.test(before)) return `There’s a comma too many before “${q[1]}”.`; if (q[1] === '==') return 'One equals sign is enough.'; if (/^where$/i.test(q[1]) && /order\s+by|group\s+by/i.test(before)) return 'WHERE comes before GROUP BY and ORDER BY.'; if (/^group$/i.test(q[1]) && /order\s+by/i.test(before)) return 'GROUP BY comes before ORDER BY.'; return `SQL got lost at “${q[1]}”. Is something missing just before it?`; }
  if (m === 'incomplete input') return 'The sentence stops too early. Something is missing at the end.'; if (/^unrecognized token/.test(m)) return 'A quote was opened but never closed, or there’s a strange sign.'; if (/^misuse of aggregate/.test(m)) return 'WHERE looks at single rows. To filter groups, use HAVING after GROUP BY.'; q = /^ambiguous column name: (.+)$/.exec(m); if (q) return `Both tables have a “${q[1]}”. Say which one: table.${q[1]}`; if (/^UNIQUE/.test(m)) return 'That value exists already, and it has to be unique.'; return m[0].toUpperCase() + m.slice(1) + (/[.!?]$/.test(m) ? '' : '.');
}
