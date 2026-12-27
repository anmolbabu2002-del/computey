/** SQL text in, a tree out. The dialect is SQLite's. */
export class SqlErr extends Error { constructor(m: string, public at = -1) { super(m); } }
export type Val = bigint | number | string | null;
export type Tok = { t: 'id' | 'qid' | 'str' | 'num' | 'op' | 'par' | 'end'; v: string; u: string; at: number };
export type Ex = { k: string; [x: string]: any };
export type From = { how: 'inner' | 'left' | 'right' | 'full' | 'cross'; name?: string; sel?: Sel; as: string; on?: Ex; using?: string[]; nat?: boolean };
export type Ord = { e: Ex; desc: boolean; nl?: 'first' | 'last' };
export type Core = { distinct: boolean; cols: { e?: Ex; as?: string; star?: string | true; src: string }[]; from: From[]; where?: Ex; group?: Ex[]; having?: Ex; wins: Record<string, Win>; values?: Ex[][] };
export type Win = { base?: string; part: Ex[]; order: Ord[]; frame?: { rows: boolean; a: [string, Ex?]; b: [string, Ex?] } };
export type Sel = { k: 'select'; ctes: { n: string; cols?: string[]; sel: Sel }[]; core: Core; more: [string, Core][]; order: Ord[]; limit?: Ex; offset?: Ex };

const OPS = ['||', '<>', '!=', '<=', '>=', '==', '<<', '>>', '=', '<', '>', '+', '-', '*', '/', '%', '(', ')', ',', '.', ';', '&', '|', '~'];
export function lex(s: string): Tok[] {
  const o: Tok[] = []; let i = 0; const put = (t: Tok['t'], v: string, at: number) => o.push({ t, v, u: t === 'id' || t === 'op' ? v.toUpperCase() : '', at });
  while (i < s.length) {
    const c = s[i], at = i;
    if (/\s/.test(c)) { i++; continue; }
    if (s.startsWith('--', i)) { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (s.startsWith('/*', i)) { const e = s.indexOf('*/', i + 2); i = e < 0 ? s.length : e + 2; continue; }
    if (c === "'" || c === '"' || c === '`' || c === '‘' || c === '’' || c === '“' || c === '”') {
      const q = c === "'" || c === '"' || c === '`' ? c : c < '“' ? "'" : '"', end = (x: string) => (q === "'" ? x === "'" || (c !== "'" && (x === '’' || x === '‘')) : q === '"' ? x === '"' || (c !== '"' && (x === '”' || x === '“')) : x === '`'); let v = ''; i++;
      for (;;) { if (i >= s.length) throw new SqlErr(`unrecognized token: "${s.slice(at, at + 20)}"`, at); if (end(s[i])) { if (s[i + 1] === s[i]) { v += s[i]; i += 2; continue; } i++; break; } v += s[i++]; }
      put(q === "'" ? 'str' : 'qid', v, at); continue;
    }
    if (c === '[') { const e = s.indexOf(']', i); if (e < 0) throw new SqlErr('unrecognized token: "["', at); put('qid', s.slice(i + 1, e), at); i = e + 1; continue; }
    const n = /^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(i)); if (n) { i += n[0].length; if (/[A-Za-z_]/.test(s[i] ?? '')) throw new SqlErr(`unrecognized token: "${/^\w+/.exec(s.slice(at))![0]}"`, at); put('num', n[0], at); continue; }
    const w = /^[A-Za-z_\u0080-\uffff][\w$\u0080-\uffff]*/.exec(s.slice(i)); if (w) { i += w[0].length; put('id', w[0], at); continue; }
    if (c === '?' || ((c === ':' || c === '@') && /[A-Za-z_]/.test(s[i + 1] ?? ''))) { const m = /^(\?\d*|[:@]\w+)/.exec(s.slice(i))![0]; i += m.length; put('par', m, at); continue; }
    const p = OPS.find(x => s.startsWith(x, i)); if (!p) throw new SqlErr(`unrecognized token: "${c}"`, at); i += p.length; put('op', p, at);
  }
  o.push({ t: 'end', v: '', u: '', at: s.length }); return o;
}
/** Words that can never be a plain name. */
const RES = new Set('ALL AND AS BETWEEN CASE CHECK CONSTRAINT CREATE CROSS DEFAULT DELETE DISTINCT DROP ELSE EXCEPT EXISTS FROM FULL GROUP HAVING IN INNER INSERT INTERSECT INTO IS ISNULL JOIN LEFT LIMIT NATURAL NOT NOTNULL NULL ON OR ORDER OUTER PRIMARY REFERENCES RIGHT SELECT SET TABLE THEN TO UNION UNIQUE UPDATE USING VALUES WHEN WHERE'.split(' '));
export const WORDS = [...RES, 'BY', 'ASC', 'DESC', 'LIKE', 'OVER', 'PARTITION', 'WITH', 'END', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'OFFSET', 'INDEX', 'ROUND'];

export class Parser {
  i = 0; ts: Tok[]; n = 0;
  constructor(public s: string) { this.ts = lex(s); }
  get t() { return this.ts[this.i]; }
  get end(): boolean { return this.t.t === 'end'; }
  is(...w: string[]) { return w.includes(this.t.u) && this.t.u !== ''; }
  seq(...w: string[]) { return w.every((x, j) => this.ts[this.i + j]?.u === x); }
  eat(...w: string[]) { if (!this.seq(...w)) return false; this.i += w.length; return true; }
  bad(): never { const t = this.t; if (t.t === 'end') throw new SqlErr('incomplete input', t.at); throw new SqlErr(`near "${t.t === 'str' ? `'${t.v}'` : t.t === 'qid' ? `"${t.v}"` : t.v}": syntax error`, t.at); }
  need(...w: string[]) { for (const x of w) if (!this.eat(x)) this.bad(); }
  name(): string { const t = this.t; if (t.t === 'qid' || t.t === 'str' || (t.t === 'id' && !RES.has(t.u))) { this.i++; return t.v; } return this.bad(); }
  list<T>(f: () => T): T[] { const a = [f()]; while (this.eat(',')) a.push(f()); return a; }
  all(): Ex[] { const o: Ex[] = []; for (;;) { while (this.eat(';')); if (this.end) return o; const at = this.t.at; const x = this.stmt(); x.src = this.s.slice(at, this.t.at).trim(); o.push(x); if (!this.end && !this.is(';')) this.bad(); } }
  stmt(): Ex {
    if (this.eat('EXPLAIN')) { this.need('QUERY', 'PLAN'); return { k: 'explain', q: this.stmt() }; }
    if (this.is('WITH')) { const ctes = this.withs(); if (!this.is('INSERT', 'REPLACE', 'UPDATE', 'DELETE')) return this.select(ctes); return { ...this.change(), ctes }; } if (this.is('SELECT', 'VALUES')) return this.select(); if (this.is('INSERT', 'REPLACE', 'UPDATE', 'DELETE')) return this.change();
    if (this.eat('CREATE')) return this.create();
    if (this.eat('DROP')) { const what = this.t.u; if (!this.is('TABLE', 'INDEX', 'VIEW')) this.bad(); this.i++; const soft = this.eat('IF', 'EXISTS'); return { k: 'drop', what, soft, name: this.name() }; }
    if (this.eat('ALTER')) { this.need('TABLE'); const name = this.name(); if (this.eat('ADD')) { this.eat('COLUMN'); return { k: 'alter', name, add: this.coldef() }; } if (this.eat('RENAME')) { if (this.eat('TO')) return { k: 'alter', name, to: this.name() }; this.eat('COLUMN'); const from = this.name(); this.need('TO'); return { k: 'alter', name, from, col: this.name() }; } if (this.eat('DROP')) { this.eat('COLUMN'); return { k: 'alter', name, del: this.name() }; } this.bad(); }
    if (this.eat('BEGIN')) { this.eat('TRANSACTION'); return { k: 'begin' }; } if (this.eat('COMMIT') || this.eat('END')) { this.eat('TRANSACTION'); return { k: 'commit' }; } if (this.eat('ROLLBACK')) return { k: 'rollback' };
    return this.bad();
  }
  create(): Ex {
    this.eat('TEMP') || this.eat('TEMPORARY'); const uniq = this.eat('UNIQUE');
    if (this.eat('INDEX')) { const soft = this.eat('IF', 'NOT', 'EXISTS'), name = this.name(); this.need('ON'); const tab = this.name(); this.need('('); const cols = this.list(() => { const c = this.name(); this.eat('ASC') || this.eat('DESC'); return c; }); this.need(')'); return { k: 'index', name, tab, cols, uniq, soft }; }
    if (this.eat('VIEW')) { const soft = this.eat('IF', 'NOT', 'EXISTS'), name = this.name(); this.need('AS'); return { k: 'view', name, soft, sel: this.select() }; }
    this.need('TABLE'); const soft = this.eat('IF', 'NOT', 'EXISTS'), name = this.name(); if (this.eat('AS')) return { k: 'table', name, soft, sel: this.select() };
    this.need('('); const cols: Ex[] = [], keys: { cols: string[]; pk: boolean }[] = [], checks: Ex[] = [];
    do {
      if (this.eat('CONSTRAINT')) this.name();
      if (this.is('PRIMARY', 'UNIQUE', 'FOREIGN', 'CHECK')) {
        if (this.eat('CHECK')) { checks.push(this.rule()); continue; } const pk = this.eat('PRIMARY'), fk = !pk && this.eat('FOREIGN'); if (pk || fk) this.need('KEY'); else this.need('UNIQUE'); this.need('('); const c = this.list(() => this.name()); this.need(')'); if (fk) this.refs(); else keys.push({ cols: c, pk }); continue;
      }
      cols.push(this.coldef());
    } while (this.eat(',')); this.need(')'); while (this.eat('STRICT') || this.eat('WITHOUT', 'ROWID'));
    return { k: 'table', name, soft, cols, keys, checks };
  }
  /** A CHECK keeps its own words, for the error message. */
  rule(): Ex { this.need('('); const at = this.t.at, e = this.expr(), text = this.s.slice(at, this.t.at).trim(); this.need(')'); return { ...e, text }; }
  refs() { this.need('REFERENCES'); const t = this.name(); if (this.eat('(')) { this.list(() => this.name()); this.need(')'); } while (this.eat('ON')) { this.i++; if (!this.eat('CASCADE') && !this.eat('RESTRICT') && !this.eat('NO', 'ACTION')) this.need('SET', this.is('SET') ? 'NULL' : ''); } return t; }
  /** INSERT, UPDATE and DELETE. */
  change(): Ex {
    if (this.eat('INSERT') || (this.is('REPLACE') && !!this.i++) || false) { let or = this.ts[this.i - 1].u === 'REPLACE' ? 'REPLACE' : ''; if (this.eat('OR')) { or = this.t.u; this.i++; } this.need('INTO'); const name = this.name(); let cols: string[] | undefined; if (this.eat('(')) { cols = this.list(() => this.name()); this.need(')'); } if (this.eat('DEFAULT', 'VALUES')) return { k: 'insert', name, cols: [], or, sel: null }; if (!this.is('SELECT', 'VALUES', 'WITH')) this.bad(); return { k: 'insert', name, cols, or, sel: this.select() }; }
    if (this.eat('UPDATE')) { const name = this.name(); this.need('SET'); const set = this.list(() => { const c = this.name(); if (!this.eat('=') && !this.eat('==')) this.bad(); return [c, this.expr()] as [string, Ex]; }); return { k: 'update', name, set, where: this.eat('WHERE') ? this.expr() : undefined }; }
    if (this.eat('DELETE')) { this.need('FROM'); const name = this.name(); return { k: 'delete', name, where: this.eat('WHERE') ? this.expr() : undefined }; }
    return this.bad();
  }
  coldef(): Ex {
    const n = this.name(); let ty = ''; while (this.t.t === 'id' && !this.is('PRIMARY', 'NOT', 'NULL', 'UNIQUE', 'DEFAULT', 'CHECK', 'REFERENCES', 'CONSTRAINT', 'COLLATE', 'GENERATED')) { ty += (ty ? ' ' : '') + this.t.v; this.i++; } if (this.eat('(')) { let q = this.t.v; this.i++; if (this.eat(',')) { q += ',' + this.t.v; this.i++; } this.need(')'); ty += `(${q})`; }
    const c: Ex = { k: 'col', n, ty };
    for (;;) { if (this.eat('CONSTRAINT')) this.name(); if (this.eat('PRIMARY')) { this.need('KEY'); this.eat('ASC') || this.eat('DESC'); this.eat('AUTOINCREMENT'); c.pk = true; } else if (this.eat('NOT')) { this.need('NULL'); c.nn = true; } else if (this.eat('NULL')) continue; else if (this.eat('UNIQUE')) c.uniq = true; else if (this.eat('DEFAULT')) c.def = this.eat('(') ? ((e: Ex) => { this.need(')'); return e; })(this.expr()) : this.unary(); else if (this.eat('CHECK')) c.check = this.rule(); else if (this.is('REFERENCES')) c.ref = this.refs(); else if (this.eat('COLLATE')) this.name(); else return c; }
  }
  withs(): Sel['ctes'] {
    const ctes: Sel['ctes'] = []; if (this.eat('WITH')) { this.eat('RECURSIVE'); do { const n = this.name(); let cols: string[] | undefined; if (this.eat('(')) { cols = this.list(() => this.name()); this.need(')'); } this.need('AS', '('); ctes.push({ n, cols, sel: this.select() }); this.need(')'); } while (this.eat(',')); } return ctes;
  }
  select(ctes = this.withs()): Sel {
    const core = this.core(), more: Sel['more'] = [];
    for (;;) { const op = this.eat('UNION', 'ALL') ? 'all' : this.eat('UNION') ? 'union' : this.eat('INTERSECT') ? 'intersect' : this.eat('EXCEPT') ? 'except' : ''; if (!op) break; more.push([op, this.core()]); }
    const s: Sel = { k: 'select', ctes, core, more, order: this.eat('ORDER') ? (this.need('BY'), this.orders()) : [] };
    if (this.eat('LIMIT')) { s.limit = this.expr(); if (this.eat('OFFSET')) s.offset = this.expr(); else if (this.eat(',')) { s.offset = s.limit; s.limit = this.expr(); } } return s;
  }
  orders(): Ord[] { return this.list(() => { const e = this.expr(), desc = this.eat('DESC') || (this.eat('ASC'), false); let nl: Ord['nl']; if (this.eat('NULLS')) { if (this.eat('FIRST')) nl = 'first'; else { this.need('LAST'); nl = 'last'; } } return { e, desc, nl }; }); }
  core(): Core {
    const c: Core = { distinct: false, cols: [], from: [], wins: {} };
    if (this.eat('VALUES')) { c.values = this.list(() => { this.need('('); const r = this.list(() => this.expr()); this.need(')'); return r; }); return c; }
    this.need('SELECT'); c.distinct = this.eat('DISTINCT'); this.eat('ALL');
    c.cols = this.list(() => { const at = this.t.at; if (this.eat('*')) return { star: true as const, src: '*' }; if ((this.t.t === 'id' || this.t.t === 'qid') && this.ts[this.i + 1].u === '.' && this.ts[this.i + 2].u === '*') { const s = this.name(); this.i += 2; return { star: s, src: s + '.*' }; } const e = this.expr(), src = this.s.slice(at, this.ts[this.i - 1].at + this.len(this.i - 1)); const as = this.eat('AS') ? this.name() : (this.t.t === 'id' && !RES.has(this.t.u) && !this.is('WINDOW', 'OFFSET')) || this.t.t === 'qid' || this.t.t === 'str' ? this.name() : undefined; return { e, as, src }; });
    if (this.eat('FROM')) {
      c.from.push(this.source('inner'));
      for (;;) {
        if (this.eat(',')) { c.from.push(this.source('cross')); continue; } const j = this.i, nat = this.eat('NATURAL'); let how: From['how'] | '' = this.eat('LEFT') ? 'left' : this.eat('RIGHT') ? 'right' : this.eat('FULL') ? 'full' : this.eat('INNER') ? 'inner' : this.eat('CROSS') ? 'cross' : ''; if (how && how !== 'inner' && how !== 'cross') this.eat('OUTER');
        if (!this.eat('JOIN')) { if (this.i !== j) this.bad(); break; } how ||= 'inner'; const f = this.source(how); f.nat = nat; if (this.eat('ON')) f.on = this.expr(); else if (this.eat('USING')) { this.need('('); f.using = this.list(() => this.name()); this.need(')'); } c.from.push(f);
      }
    }
    if (this.eat('WHERE')) c.where = this.expr(); if (this.eat('GROUP')) { this.need('BY'); c.group = this.list(() => this.expr()); } if (this.eat('HAVING')) c.having = this.expr();
    if (this.eat('WINDOW')) do { const n = this.name(); this.need('AS', '('); c.wins[n.toLowerCase()] = this.win(); } while (this.eat(',')); return c;
  }
  len(j: number) { const t = this.ts[j]; return t.t === 'str' || t.t === 'qid' ? (/^(['"`\[‘’“”])/.test(this.s[t.at]) ? this.s.slice(t.at, this.ts[j + 1].at).trimEnd().length : t.v.length) : t.v.length; }
  source(how: From['how']): From {
    let f: From; if (this.eat('(')) { if (this.is('SELECT', 'WITH', 'VALUES')) { f = { how, sel: this.select(), as: '' }; } else { f = this.source(how); } this.need(')'); } else { const n = this.name(); f = { how, name: n, as: n }; }
    if (this.eat('AS')) f.as = this.name(); else if ((this.t.t === 'id' && !RES.has(this.t.u) && !this.is('WINDOW', 'OFFSET')) || this.t.t === 'qid') f.as = this.name(); return f;
  }
  win(): Win {
    const w: Win = { part: [], order: [] }; if (this.t.t === 'id' && !this.is('PARTITION', 'ORDER', 'ROWS', 'RANGE')) w.base = this.name(); if (this.eat('PARTITION')) { this.need('BY'); w.part = this.list(() => this.expr()); } if (this.eat('ORDER')) { this.need('BY'); w.order = this.orders(); }
    if (this.is('ROWS', 'RANGE')) { const rows = this.t.u === 'ROWS'; this.i++; const end = (): [string, Ex?] => { if (this.eat('UNBOUNDED')) { if (this.eat('PRECEDING')) return ['up']; this.need('FOLLOWING'); return ['uf']; } if (this.eat('CURRENT')) { this.need('ROW'); return ['cur']; } const e = this.expr(4); if (this.eat('PRECEDING')) return ['p', e]; this.need('FOLLOWING'); return ['f', e]; }; if (this.eat('BETWEEN')) { const a = end(); this.need('AND'); w.frame = { rows, a, b: end() }; } else w.frame = { rows, a: end(), b: ['cur'] }; if (!rows && (w.frame.a[1] || w.frame.b[1])) throw new SqlErr('RANGE with a number is not supported here. Use ROWS.', this.t.at); }
    this.need(')'); return w;
  }
  /** 0 or, 1 and, 2 not, 3 equality, 4 comparison, 5 bits, 6 plus, 7 times, 8 join text */
  expr(lv = 0): Ex {
    if (++this.n > 400) throw new SqlErr('parser stack overflow', this.t.at); try {
      let a: Ex; if (lv === 2) { if (this.is('NOT') && !this.seq('NOT', 'EXISTS')) { this.i++; return { k: 'not', e: this.expr(2) }; } return this.expr(3); } if (lv === 9) return this.unary(); a = this.expr(lv + 1);
      for (;;) {
        const t = this.t.u, bin = (o: string) => { this.i++; a = { k: 'bin', o, a, b: this.expr(lv + 1) }; };
        if (lv === 0 && t === 'OR') bin('OR'); else if (lv === 1 && t === 'AND') bin('AND');
        else if (lv === 3) {
          if (t === '=' || t === '==') bin('='); else if (t === '<>' || t === '!=') bin('<>'); else if (t === 'ISNULL') { this.i++; a = { k: 'is', a, b: { k: 'lit', v: null } }; } else if (t === 'NOTNULL') { this.i++; a = { k: 'is', not: true, a, b: { k: 'lit', v: null } }; }
          else if (t === 'IS') { this.i++; const not = this.eat('NOT'); const from = this.eat('DISTINCT', 'FROM'); a = { k: 'is', not: not !== from, a, b: this.expr(4) }; }
          else if (['IN', 'LIKE', 'GLOB', 'BETWEEN'].includes(t) || (t === 'NOT' && ['IN', 'LIKE', 'GLOB', 'BETWEEN', 'NULL'].includes(this.ts[this.i + 1].u))) {
            const not = this.eat('NOT'); if (this.eat('NULL')) { a = { k: 'is', not: true, a, b: { k: 'lit', v: null } }; continue; }
            if (this.eat('BETWEEN')) { const lo = this.expr(4); this.need('AND'); a = { k: 'between', not, e: a, lo, hi: this.expr(4) }; } else if (this.eat('IN')) { if (this.t.t === 'id' || this.t.t === 'qid') { const n = this.name(); a = { k: 'in', not, e: a, sel: new Parser(`SELECT * FROM "${n}"`).select() }; continue; } this.need('('); if (this.is('SELECT', 'WITH', 'VALUES')) a = { k: 'in', not, e: a, sel: this.select() }; else a = { k: 'in', not, e: a, list: this.is(')') ? [] : this.list(() => this.expr()) }; this.need(')'); }
            else { const glob = this.t.u === 'GLOB'; this.i++; const p = this.expr(4); a = { k: 'like', not, glob, e: a, p, esc: this.eat('ESCAPE') ? this.expr(4) : undefined }; }
          } else return a;
        } else if (lv === 4 && ['<', '<=', '>', '>='].includes(t)) bin(t); else if (lv === 5 && ['&', '|', '<<', '>>'].includes(t)) bin(t); else if (lv === 6 && (t === '+' || t === '-')) bin(t); else if (lv === 7 && ['*', '/', '%'].includes(t)) bin(t); else if (lv === 8 && t === '||') bin('||'); else return a;
      }
    } finally { this.n--; }
  }
  unary(): Ex { if (this.eat('-')) return { k: 'neg', e: this.unary() }; if (this.eat('+')) return this.unary(); if (this.eat('~')) return { k: 'inv', e: this.unary() }; const e = this.atom(); if (this.eat('COLLATE')) { const c = this.name(); return { k: 'coll', e, no: c.toUpperCase() === 'NOCASE' }; } return e; }
  atom(): Ex {
    const t = this.t, at = t.at;
    if (t.t === 'num') { this.i++; return { k: 'lit', v: /^\d+$/.test(t.v) && t.v.length < 19 ? BigInt(t.v) : Number(t.v) }; } if (t.t === 'str') { this.i++; return { k: 'lit', v: t.v }; } if (t.t === 'par') { this.i++; return { k: 'par', n: t.v, i: this.ts.slice(0, this.i - 1).filter(x => x.t === 'par').length }; }
    if (this.eat('NULL')) return { k: 'lit', v: null };
    if (this.eat('(')) { if (this.is('SELECT', 'WITH', 'VALUES')) { const s = this.select(); this.need(')'); return { k: 'sub', sel: s }; } const e = this.expr(); if (this.is(',')) { const a = [e]; while (this.eat(',')) a.push(this.expr()); this.need(')'); return { k: 'row', a }; } this.need(')'); return e; }
    if (this.is('EXISTS') || this.seq('NOT', 'EXISTS')) { const not = this.eat('NOT'); this.i++; this.need('('); const s = this.select(); this.need(')'); return { k: 'exists', not, sel: s }; }
    if (this.eat('CASE')) { const e = this.is('WHEN') ? undefined : this.expr(), w: [Ex, Ex][] = []; while (this.eat('WHEN')) { const c = this.expr(); this.need('THEN'); w.push([c, this.expr()]); } if (!w.length) this.bad(); const el = this.eat('ELSE') ? this.expr() : undefined; this.need('END'); return { k: 'case', e, w, el }; }
    if (this.is('CAST') && this.ts[this.i + 1].u === '(') { this.i += 2; const e = this.expr(); this.need('AS'); let ty = ''; while (this.t.t === 'id') { ty += this.t.v + ' '; this.i++; } if (this.eat('(')) { while (!this.is(')')) this.i++; this.i++; } this.need(')'); return { k: 'cast', e, ty: ty.trim() }; }
    if (t.t === 'id' && this.ts[this.i + 1].u === '(' && (!RES.has(t.u) || t.u === 'REPLACE')) {
      this.i += 2; const f: Ex = { k: 'fn', n: t.v.toLowerCase(), raw: t.v, args: [], at }; if (this.eat('*')) f.star = true; else if (!this.is(')')) { f.distinct = this.eat('DISTINCT'); f.args = this.list(() => this.expr()); } if (this.eat('ORDER')) { this.need('BY'); f.ord = this.orders(); } this.need(')');
      if (this.eat('FILTER')) { this.need('(', 'WHERE'); f.filter = this.expr(); this.need(')'); } if (this.eat('OVER')) f.over = this.eat('(') ? this.win() : { base: this.name(), part: [], order: [] }; return f;
    }
    if ((t.t === 'id' && !RES.has(t.u)) || t.t === 'qid') { this.i++; if (this.is('.') && this.i++ >= 0) { const c = this.t; if (c.t !== 'id' && c.t !== 'qid') this.bad(); this.i++; return { k: 'col', t: t.v, n: c.v, at }; } if (t.t === 'id' && (t.u === 'TRUE' || t.u === 'FALSE')) return { k: 'lit', v: t.u === 'TRUE' ? 1n : 0n }; if (t.t === 'id' && t.u === 'CURRENT_DATE') return { k: 'fn', n: 'date', args: [] }; return { k: 'col', n: t.v, q: t.t === 'qid', at }; }
    return this.bad();
  }
}
