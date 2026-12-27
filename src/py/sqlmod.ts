/** The bridge between Python's `sqlite3` and the small database in src/sql. A database file is a text file here. */
import { Db, SqlErr, type Val, plain } from '../sql/db';
import type { Files } from './path';
import { spot } from './osmod';
import type { Py } from './run';
import { PyBuiltin, PyDict, PyList, PyTuple, type V, err, tname } from './values';

const MAGIC = 'SQLite format 3 (Computey)\n';
const pack = (v: Val) => (typeof v === 'bigint' ? { i: String(v) } : typeof v === 'number' && !Number.isFinite(v) ? { r: String(v) } : v);
/** Everything a database holds, as text. */
export const dump = (d: Db): string => MAGIC + JSON.stringify([...d.tabs.values()].map(t => ({ ...t, maps: undefined, rows: t.rows.map(r => r.map(pack)) })), (_, v) => (typeof v === 'bigint' ? { i: String(v) } : v));
const isDb = (s: string) => s.startsWith(MAGIC);
export function load(s: string): Db {
  const d = new Db(); if (!s) return d; if (!isDb(s)) throw new SqlErr('file is not a database'); let a: any; try { a = JSON.parse(s.slice(MAGIC.length), (_, v) => (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 1 && typeof (v.i ?? v.r) === 'string' ? ('i' in v ? BigInt(v.i) : Number(v.r)) : v)); } catch { throw new SqlErr('database disk image is malformed'); }
  if (!Array.isArray(a)) throw new SqlErr('database disk image is malformed'); for (const t of a) { if (typeof t?.n !== 'string' || !Array.isArray(t.cols) || !Array.isArray(t.rows)) throw new SqlErr('database disk image is malformed'); d.tabs.set(t.n.toLowerCase(), { ...d.make(t.n, t.cols, t.rows), pk: t.pk ?? -1, uniq: t.uniq ?? [], checks: t.checks ?? [], ix: t.ix ?? [], view: t.view, last: typeof t.last === 'bigint' ? t.last : 0n }); } return d;
}
export const openDb = (f: Files, p: string) => load(f[p] ?? '');
/** One message for every kind of problem, sorted the way Python does it. */
const kindOf = (m: string) => (/constraint failed|datatype mismatch/.test(m) ? 'Integrity' : /Incorrect number of bindings|did not supply|one statement at a time/.test(m) ? 'Programming' : 'Operational');
type Con = { db: Db; path: string | null; clean: string };
export function sqlmod(py: Py): Map<string, V> {
  const toSql = (v: V): Val => { if (v === null || typeof v === 'string' || typeof v === 'number' || typeof v === 'bigint') return v; if (typeof v === 'boolean') return v ? 1n : 0n; throw err('ProgrammingError', `Error binding parameter: type '${tname(v)}' is not supported`); };
  const of = (h: V) => (h as { con: Con }).con, A = (n: string, f: (a: V[]) => V): [string, V] => [n, new PyBuiltin(n, f)];
  return new Map<string, V>([
    A('open', a => { const mem = a[0] === ':memory:' || a[0] === '', path = mem ? null : spot(py, a[0]), db = path ? openDb(py.files, path) : new Db(); if (path && !(path in py.files)) py.files[path] = ''; return { pyType: 'sqlite', con: { db, path, clean: dump(db) } as Con }; }),
    A('save', a => { const c = of(a[0]); c.clean = dump(c.db); if (c.path) py.files[c.path] = c.clean; return null; }), A('back', a => { const c = of(a[0]); c.db = load(c.clean); return null; }),
    A('run', a => {
      const c = of(a[0]), sql = String(a[1]), p = a[2] instanceof PyDict ? Object.fromEntries([...a[2].m.values()].map(([k, v]) => [String(k), toSql(v)])) : [...py.iter(a[2])].map(toSql);
      try { const rs = c.db.exec(sql, p); if (a[3] && rs.length > 1) throw new SqlErr('You can only execute one statement at a time.'); const r = rs[rs.length - 1]; if (!r) return new PyTuple(['ok', new PyList([]), new PyList([]), -1n, null, false]); py.tickQuick(); const writes = ['insert', 'update', 'delete'].includes(r.kind), t = r.kind === 'insert' ? c.db.tabs.get(/into\s+["'`[]?(\w+)/i.exec(sql)?.[1]?.toLowerCase() ?? '') : undefined; if (!writes && !['select', 'explain', 'begin', 'commit', 'rollback'].includes(r.kind) && c.path) { c.clean = dump(c.db); py.files[c.path] = c.clean; } return new PyTuple(['ok', new PyList(r.cols), new PyList(r.rows.map(x => new PyTuple(x))), writes ? BigInt(r.n) : -1n, t && r.n ? (t.pk >= 0 ? t.rows[t.rows.length - 1][t.pk] : BigInt(t.rows.length)) : null, writes]); }
      catch (e) { if (e instanceof SqlErr) return new PyTuple(['err', kindOf(e.message), e.message]); if (e instanceof RangeError) return new PyTuple(['err', 'Operational', 'parser stack overflow']); throw e; }
    }),
    A('explain', a => { const c = of(a[0]); try { c.db.exec(String(a[1])); return ''; } catch (e) { return e instanceof SqlErr ? plain(e, String(a[1]), c.db) : ''; } }),
  ]);
}
