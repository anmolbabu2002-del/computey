/** Tables as text: real CSV with quotes, any separator, and what pandas makes of it. Also text streams, like files that live in memory. */
import type { Py } from './run';
import { real, spot } from './osmod';
import { Frame, isNa } from './pd';
import { Stamp } from './pdmore';
import { PyBuiltin, PyBytes, PyDict, PyFunc, PyIter, PyList, PyTuple, type V, err, isInt, isNum, tname } from './values';

/** Splits text into rows of fields. A field in quotes may hold the separator, a line break, or a doubled quote. */
export function rowsOf(s: string, sep = ',', q = '"'): string[][] {
  const out: string[][] = []; let row: string[] = [], i = 0, f = ''; const n = s.length, w = sep.length;
  const line = () => { row.push(f); f = ''; if (row.length > 1 || row[0] !== '') out.push(row); row = []; };
  while (i < n) {
    if (s[i] === q && !f.trim()) { f = ''; i++; while (i < n) { if (s[i] === q) { if (s[i + 1] === q) { f += q; i += 2; continue; } i++; break; } f += s[i++]; } while (i < n && s[i] !== '\n' && !s.startsWith(sep, i)) f += s[i++] === '\r' ? '' : s[i - 1]; if (i < n && s.startsWith(sep, i) && s[i] !== '\n') { row.push(f); f = ''; i += w; if (i >= n) line(); } continue; }
    if (s.startsWith(sep, i)) { row.push(f); f = ''; i += w; if (i >= n) line(); continue; } if (s[i] === '\n') { line(); i++; continue; } if (s[i] !== '\r' || s[i + 1] !== '\n') f += s[i]; i++;
  }
  if (f || row.length) line(); return out;
}
export const quote = (s: string, sep = ',', all = false) => (all || s.includes(sep) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
/** The text behind a name, an open file or a StringIO. */
export function textIn(py: Py, f: V): string { if (f?.getattr && f.getattr('read', py)) { const t = py.call(f.getattr('read', py), []); return t instanceof PyBytes ? t.raw : String(t); } return py.files[real(py, py.str(f))]; }
export function textOut(py: Py, f: V, s: string): V { if (f === null || f === undefined) return s; if (f?.write_) f.write_(s); else py.files[spot(py, py.str(f))] = s; return null; }

const NA = new Set(['', 'NA', 'N/A', 'n/a', 'NaN', 'nan', '-NaN', '-nan', 'NULL', 'null', 'None', '<NA>', '#N/A', '#NA', '#N/A N/A', '1.#IND', '1.#QNAN', '-1.#IND', '-1.#QNAN']), INT = /^[+-]?\d+$/, NUM = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$|^[+-]?inf(inity)?$/i, BOOL = /^(true|false)$/i;
const list = (py: Py, v: V): V[] | null => (v === undefined || v === null ? null : [...py.iter(v)]), whole = (v: V, d: number) => (v === undefined || v === null ? d : Number(v));
const flt = (x: string) => (/inf/i.test(x) ? (x[0] === '-' ? -Infinity : Infinity) : Number(x));
/** A column of text becomes whole numbers, decimals, true/false, or stays text. */
export function guess(v: string[], na: Set<string>, thousands = ''): V[] {
  const t = v.map(x => x.trim()), gone = t.map((x, i) => na.has(v[i]) || na.has(x)), full = t.filter((_, i) => !gone[i]).map(x => (thousands ? x.split(thousands).join('') : x)), val = (f: (x: string) => V): V[] => { let k = 0; return t.map((_, i) => (gone[i] ? NaN : f(full[k++]))); };
  if (!full.length) return v.map(() => NaN); if (full.every(x => INT.test(x))) return gone.includes(true) ? val(Number) : val(x => BigInt(x.replace(/^\+/, ''))); if (full.every(x => NUM.test(x))) return val(flt); if (full.every(x => BOOL.test(x))) return val(x => x.toLowerCase() === 'true');
  return v.map((x, i) => (gone[i] ? NaN : x));
}
export function readCsv(py: Py, a: V[], k: any, sep0 = ','): V {
  let s = textIn(py, a[0]).replace(/^\uFEFF/, ''), sep: string = a[1] ?? k.sep ?? k.delimiter ?? sep0; if (k.comment) s = s.split('\n').map(l => l.split(k.comment)[0]).join('\n');
  if (sep === '\\s+' || k.delim_whitespace) { s = s.split('\n').map(l => l.trim().split(/\s+/).join('\t')).join('\n'); sep = '\t'; }
  if (isInt(k.skiprows)) s = s.split('\n').slice(Number(k.skiprows)).join('\n'); else if (k.skiprows) { const drop = new Set(list(py, k.skiprows)!.map(Number)); s = s.split('\n').filter((_, i) => !drop.has(i)).join('\n'); }
  let rows = rowsOf(s, sep); if (!rows.length) throw err('EmptyDataError', 'No columns to parse from file'); const names = list(py, k.names), hd = k.header === null || (k.header === undefined && names) ? -1 : whole(k.header, 0), top = hd < 0 ? null : rows[hd]; rows = rows.slice(hd + 1); if (k.nrows !== undefined && k.nrows !== null) rows = rows.slice(0, Number(k.nrows));
  const wide = top?.length ?? Math.max(names?.length ?? 0, rows[0]?.length ?? 0), extra = rows.length && rows[0].length > wide ? rows[0].length - wide : 0, far = rows.findIndex(r => r.length > wide + extra); if (far >= 0) throw err('ParserError', `Error tokenizing data. C error: Expected ${wide + extra} fields in line ${far + hd + 2}, saw ${rows[far].length}`);
  const seen = new Map<string, number>(); let cols: V[] = names ?? (top ? top.map((h, i) => { const c = h || `Unnamed: ${i}`, n = seen.get(c); seen.set(c, (n ?? 0) + 1); return n ? `${c}.${n}` : c; }) : Array.from({ length: wide }, (_, i) => BigInt(i)));
  const na = new Set(k.keep_default_na === false ? [''] : NA); if (k.na_values !== undefined && k.na_values !== null) (typeof k.na_values === 'string' || isNum(k.na_values) ? [k.na_values] : list(py, k.na_values)!).forEach(x => na.add(py.str(x))); if (k.na_filter === false) na.clear();
  const at = (j: number) => rows.map(r => r[j] ?? ''), types = k.dtype instanceof PyDict ? k.dtype : null, all = !types && k.dtype ? k.dtype : null, isStr = (t: V) => t === 'str' || t === 'object' || t === 'string' || t?.name === 'str';
  let made: [V, V[]][] = cols.map((c, i) => { const raw = at(i + extra), t = all ?? types?.get(c); if (isStr(t)) return [c, raw.map(x => (na.has(x) ? NaN : x))]; let v = guess(raw, na, k.thousands ?? ''); if (t && (t?.name === 'float' || /^float/.test(String(t)))) v = v.map(x => (isNum(x) ? Number(x) : x)); else if (t && v.some(x => typeof x === 'number' && Number.isNaN(x)) && (t?.name === 'int' || /^int/.test(String(t)))) throw err('ValueError', `Integer column has NA values in column ${i}`); return [c, v]; });
  const map = k.converters instanceof PyDict ? k.converters : null; if (map) made = made.map(([c, v], i) => (map.has(c) ? [c, at(i + extra).map(x => py.call(map.get(c), [x]))] : [c, v]));
  const use = k.usecols instanceof PyFunc ? cols.filter(c => py.truth(py.call(k.usecols, [c]))) : list(py, k.usecols); if (use) { for (const u of use) if (!isInt(u) && !cols.includes(u)) throw err('ValueError', `Usecols do not match columns, columns expected but not found: ${py.repr(new PyList(use.filter(x => !cols.includes(x))))}`); made = made.filter(([c], i) => use.some(u => (isInt(u) ? Number(u) === i : u === c))); cols = made.map(m => m[0]); }
  let ix: V[] = extra ? guess(at(0), na) : rows.map((_, i) => BigInt(i)), nm: V = null; const ic = k.index_col, pickOne = (c: V) => { const i = isInt(c) ? (Number(c) < 0 ? Number(c) + cols.length : Number(c)) : cols.indexOf(c); if (i < 0 || i >= cols.length) throw err('ValueError', `Index ${py.str(c)} invalid`); return i; };
  if (ic !== undefined && ic !== null && ic !== false) { const l = ic instanceof PyList ? ic.a.map(pickOne) : [pickOne(ic)]; ix = l.length === 1 ? made[l[0]][1] : rows.map((_, r) => new PyTuple(l.map(j => made[j][1][r]))); nm = l.length === 1 ? cols[l[0]] : new PyTuple(l.map(j => cols[j])); if (/^Unnamed: /.test(nm)) nm = null; made = made.filter((_, i) => !l.includes(i)); }
  const f = new Frame(py, made, ix, nm), dates = k.parse_dates; if (dates === true) { f.ix = [...py.iter(py.call(py.mod('pandas').attrs.get('to_datetime'), [new PyList(f.ix)]))]; return f; } if (dates) for (const d of list(py, dates)!) { const c = isInt(d) ? cols[Number(d)] : d; f.setitem(c, py.call(py.mod('pandas').attrs.get('to_datetime'), [f.getitem(c)])); } return f;
}
export function toCsv(py: Py, f: Frame, a: V[], k: any): V {
  const sep: string = a[1] ?? k.sep ?? ',', na: string = k.na_rep ?? '', withIx = k.index !== false, cols = k.columns ? list(py, k.columns)! : f.c.map(x => x[0]), w = (v: V) => quote(isNa(v) ? na : typeof v === 'number' && k.float_format ? (k.float_format.includes('%') ? py.pct(k.float_format, v) : py.fmt(v, /:([^}]*)/.exec(k.float_format)?.[1] ?? '')) : py.str(v), sep), day = (v: V[]): V[] => (v.some(x => x instanceof Stamp) && v.every(x => isNa(x) || (x instanceof Stamp && x.t % 864e5 === 0)) ? v.map(x => (x instanceof Stamp ? x.day() : x)) : v), data = cols.map(c => day(f.c.find(x => py.eq(x[0], c))?.[1] ?? (() => { throw err('KeyError', py.repr(c)); })())), side = day(f.ix);
  const heads = f.ixName instanceof PyTuple ? f.ixName.a : [f.ixName], out: string[] = []; if (k.header !== false) out.push([...(withIx ? heads.map((h: V) => (h === null || h === undefined ? '' : w(h))) : []), ...cols.map(w)].join(sep)); side.forEach((x, i) => out.push([...(withIx ? (x instanceof PyTuple ? x.a : [x]).map(w) : []), ...data.map(c => w(c[i]))].join(sep)));
  const s = out.join('\n') + '\n', p = a[0] ?? k.path_or_buf; if (k.mode === 'a' && typeof p === 'string') { const q = spot(py, p); py.files[q] = (py.files[q] ?? '') + s; return null; } return textOut(py, p, s);
}
/** The csv module. */
export const csvMod = (py: Py): Record<string, (a: V[], k: any) => V> => {
  const all = (f: V, k: any) => { let s = ''; for (const l of py.iter(f)) { const t = String(l); s += t.endsWith('\n') ? t : t + '\n'; } return rowsOf(s, k.delimiter ?? ',', k.quotechar ?? '"'); }, put = (f: V, r: V[], k: any) => { const s = r.map(x => quote(x === null ? '' : py.str(x), k.delimiter ?? ',', k.quoting === 1n)).join(k.delimiter ?? ',') + (k.lineterminator ?? '\n'); if (f?.write_) f.write_(s); else py.call(py.attr(f, 'write'), [s]); return null; };
  const lazy = (nm: string, go: () => Iterable<V>) => { let it: Iterator<V> | null = null; return new PyIter({ next: () => (it ??= go()[Symbol.iterator]()).next() }, nm); }, B = (n: string, f: (a: V[]) => V) => new PyBuiltin(n, f);
  return {
    reader: (a, k) => lazy('_csv.reader', function* () { for (const r of all(a[0], k)) yield new PyList(r); }),
    DictReader: (a, k) => { let h: V[] | null = (a[1] ?? k.fieldnames) ? [...py.iter(a[1] ?? k.fieldnames)] : null, rs: string[][] | null = null, i = 0; const ready = () => { rs ??= all(a[0], k); h ??= rs[i++] ?? []; }, it = lazy('DictReader', function* () { ready(); while (i < rs!.length) { const r = rs![i++], d = new PyDict(); h!.forEach((q, j) => d.set(q, r[j] ?? null)); yield d; } }); return { pyType: 'DictReader', pyIter: () => py.iter(it), getattr: (n: string) => (n === 'fieldnames' ? (ready(), new PyList(h!)) : n === '__next__' ? B(n, () => py.next(it)) : undefined) }; },
    writer: (a, k) => ({ pyType: '_csv.writer', getattr: (n: string) => (n === 'writerow' ? B(n, r => put(a[0], [...py.iter(r[0])], k)) : n === 'writerows' ? B(n, r => { for (const x of py.iter(r[0])) put(a[0], [...py.iter(x)], k); return null; }) : undefined) }),
    DictWriter: (a, k) => { const h: V[] = [...py.iter(a[1] ?? k.fieldnames)], one = (d: V) => { const bad = (d as PyDict).keys().filter(q => !h.some(x => py.eq(x, q))); if (bad.length && k.extrasaction !== 'ignore') throw err('ValueError', `dict contains fields not in fieldnames: ${bad.map(x => py.repr(x)).join(', ')}`); return put(a[0], h.map(q => (d as PyDict).get(q) ?? k.restval ?? ''), k); }; return { pyType: 'DictWriter', getattr: (n: string) => (n === 'writeheader' ? B(n, () => put(a[0], h, k)) : n === 'writerow' ? B(n, r => one(r[0])) : n === 'writerows' ? B(n, r => { for (const x of py.iter(r[0])) one(x); return null; }) : undefined) }; },
  };
};
/** A text you can read and write like a file. `box` holds the text: a real file, or memory. */
export function stream(py: Py, box: { s: string }, mode: string, said: string, kind = 'TextIOWrapper'): V {
  const bin = mode.includes('b') || kind === 'BytesIO'; let pos = mode.includes('a') ? box.s.length : 0, shut = false;
  const ok = () => { if (shut) throw err('ValueError', 'I/O operation on closed file.'); }, may = () => { ok(); if (!/[r+]/.test(mode)) throw err('OSError', 'not readable'); }, pack = (s: string): V => (bin ? (s.startsWith('\u0080') ? s : PyBytes.of(s)) : s);
  const line = () => { const e = box.s.indexOf('\n', pos), s = e < 0 ? box.s.slice(pos) : box.s.slice(pos, e + 1); pos += s.length; return s; }, lines = function* () { while (pos < box.s.length) yield pack(line()); };
  const add = (s: string) => { if (box.s.length + s.length > 2e7) throw err('MemoryError', 'that file is too big for here'); box.s = pos >= box.s.length ? box.s + s : box.s.slice(0, pos) + s + box.s.slice(pos + s.length); pos += s.length; };
  const F: Record<string, (a: V[]) => V> = {
    read: a => { may(); const n = a[0] === undefined || a[0] === null ? -1 : Number(a[0]), s = n < 0 ? box.s.slice(pos) : box.s.slice(pos, pos + n); pos += s.length; return pack(s); }, readline: () => { may(); return pack(line()); }, readlines: () => { may(); return new PyList([...lines()]); },
    write: a => { ok(); if (!/[wax+]/.test(mode)) throw err('OSError', 'not writable'); const v = a[0]; if (bin) { if (v instanceof PyBytes) { add(v.raw); return BigInt(v.b.length); } if (typeof v === 'string' && !v.startsWith('\u0080')) throw err('TypeError', "a bytes-like object is required, not 'str'"); add(String(v)); return BigInt(v.length); } if (typeof v !== 'string') throw err('TypeError', kind === 'StringIO' ? `string argument expected, got '${tname(v)}'` : `write() argument must be str, not ${tname(v)}`); add(v); return BigInt(v.length); },
    writelines: a => { for (const x of py.iter(a[0])) F.write([x]); return null; }, close: () => { shut = true; return null; }, flush: () => null, tell: () => BigInt(pos), seek: a => { ok(); pos = Math.max(0, Number(a[0]) + (Number(a[1] ?? 0) === 2 ? box.s.length : 0)); return BigInt(pos); }, readable: () => /[r+]/.test(mode), writable: () => /[wax+]/.test(mode),
    ...(kind === 'TextIOWrapper' ? {} : { getvalue: () => pack(box.s) }),
  };
  return { pyType: kind, pyIter: () => { may(); return lines(); }, close: () => { shut = true; }, write_: (s: string) => { ok(); add(s); }, getattr: (n: string) => (Object.hasOwn(F, n) ? new PyBuiltin(n, F[n]) : n === 'name' ? said : n === 'closed' ? shut : n === 'mode' ? mode : undefined), repr: () => (kind === 'TextIOWrapper' ? `<_io.TextIOWrapper name='${said}' mode='${mode}' encoding='UTF-8'>` : `<_io.${kind} object at 0x7f3a10>`) };
}
export const ioMod = (py: Py): Record<string, (a: V[]) => V> => ({ StringIO: a => stream(py, { s: a[0] ?? '' }, 'r+', '', 'StringIO'), BytesIO: a => stream(py, { s: a[0] instanceof PyBytes ? a[0].raw : a[0] ?? '' }, 'rb+', '', 'BytesIO') });

/** pandas and SQL: a question to a database comes back as a table, and a table can become one. */
export const sqlPd = (py: Py) => {
  const ask = (con: V, sql: string, p: V = new PyList([])) => py.call(py.attr(con, 'execute'), [sql, p]), typeOf = (v: V[]) => { const b = v.filter(x => !isNa(x)); return b.length && b.every(isInt) ? 'INTEGER' : b.length && b.every(isNum) ? 'REAL' : 'TEXT'; }, id = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return {
    read: (a: V[], k: any): V => { const sql = String(a[0]), cur = ask(a[1] ?? k.con, /\s/.test(sql.trim()) ? sql : `SELECT * FROM ${id(sql)}`, k.params ?? new PyList([])), d = py.attr(cur, 'description'); if (d === null) throw err('TypeError', "'NoneType' object is not iterable"); const cols = [...py.iter(d)].map(x => x.a[0]), rows = [...py.iter(py.call(py.attr(cur, 'fetchall'), []))].map(r => [...py.iter(r)]); let f = new Frame(py, cols.map((c, i) => [c, rows.map(r => r[i])]), rows.map((_, i) => BigInt(i))); if (k.index_col) f = py.call(f.getattr('set_index'), [k.index_col]); return f; },
    write: (f: Frame, a: V[], k: any): V => { const name = String(a[0]), con = a[1] ?? k.con, how = k.if_exists ?? 'fail', ix = k.index !== false, there = [...py.iter(py.call(py.attr(ask(con, "SELECT name FROM sqlite_master WHERE name = ?", new PyList([name])), 'fetchall'), []))].length > 0, label = f.ixName === null || f.ixName === undefined ? 'index' : py.str(f.ixName), cs: [string, V[]][] = [...(ix ? [[label, f.ix] as [string, V[]]] : []), ...f.c.map(([c, v]) => [py.str(c), v] as [string, V[]])];
      if (there && how === 'fail') throw err('ValueError', `Table '${name}' already exists.`); if (there && how === 'replace') ask(con, `DROP TABLE ${id(name)}`); if (!there || how === 'replace') ask(con, `CREATE TABLE ${id(name)} (${cs.map(([c, v]) => `${id(c)} ${typeOf(v)}`).join(', ')})`);
      const rows = f.ix.map((_, i) => new PyTuple(cs.map(([, v]) => (isNa(v[i]) ? null : isNum(v[i]) || typeof v[i] === 'string' ? v[i] : py.str(v[i]))))); py.call(py.attr(con, 'executemany'), [`INSERT INTO ${id(name)} VALUES (${cs.map(() => '?').join(', ')})`, new PyList(rows)]); py.call(py.attr(con, 'commit'), []); return BigInt(rows.length); },
  };
};
