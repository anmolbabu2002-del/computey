/** Reads Python source code and turns it into a tree. Errors sound like Python's own. */
export class PyErr extends Error {
  type: string; msg: string; line: number; val: any; calls: string[] = []; fatal = false;
  constructor(type: string, msg: string, line = 0, val?: any) { super(`${type}: ${msg}`); Object.setPrototypeOf(this, PyErr.prototype); this.type = type; this.msg = msg; this.line = line; this.val = val; }
}
export type Tok = { t: 'b' | 'name' | 'kw' | 'int' | 'num' | 'str' | 'f' | 'op' | 'nl' | 'in' | 'de' | 'end'; v: string; line: number; col: number };
export type Node = { k: string; line: number; [x: string]: any };
const KW = new Set('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const OPS = ['**=', '//=', '>>=', '<<=', '...', '!=', '==', '<=', '>=', '->', '+=', '-=', '*=', '/=', '%=', '@=', '&=', '|=', '^=', ':=', '**', '//', '<<', '>>', ...'+-*/%@&|^~<>()[]{},:.;='];
const ESC: Record<string, string> = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', '0': '\0', '\n': '', a: '\x07', b: '\b' };
const syn = (m: string, line: number) => new PyErr('SyntaxError', m, line);

export function lex(src: string, from = 0): Tok[] {
  const s = src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' ') + '\n', out: Tok[] = [], ind = [0], open: [string, number][] = [];
  let i = 0, line = 1 + from, start = 0, bol = true;
  const push = (t: Tok['t'], v: string, l = line) => out.push({ t, v, line: l, col: i - start });
  while (i < s.length) {
    if (bol && !open.length) {
      let n = 0; while (s[i] === ' ') { i++; n++; } if (s[i] === '\n') { i++; line++; start = i; continue; } if (s[i] === '#') { while (s[i] !== '\n') i++; continue; }
      if (i >= s.length) break; bol = false;
      if (n > ind[ind.length - 1]) { ind.push(n); push('in', ''); } else while (n < ind[ind.length - 1]) { ind.pop(); push('de', ''); if (n > ind[ind.length - 1]) throw new PyErr('IndentationError', 'unindent does not match any outer indentation level', line); }
    }
    const c = s[i];
    if (c === '\n') { if (!open.length) { const l = out[out.length - 1]; if (l && l.t !== 'nl' && l.t !== 'in' && l.t !== 'de') push('nl', ''); bol = true; } i++; line++; start = i; continue; }
    if (c === ' ' || c === '\f') { i++; continue; }
    if (c === '#') { while (s[i] !== '\n') i++; continue; }
    if (c === '\\' && s[i + 1] === '\n') { i += 2; line++; start = i; continue; }
    const pre = /^([rRbBfFuU]{0,2})("""|'''|"|')/.exec(s.slice(i, i + 6));
    if (pre) {
      const q = pre[2], raw = /r/i.test(pre[1]), f = /f/i.test(pre[1]), l0 = line; let j = i + pre[0].length, v = '', d = 0;
      for (;;) {
        if (j >= s.length) throw syn(q.length === 3 ? `unterminated triple-quoted string literal (detected at line ${line})` : `unterminated string literal (detected at line ${l0})`, l0);
        const ch = s[j];
        if (d === 0 && s.startsWith(q, j)) break;
        if (ch === '\n') { if (q.length === 1) throw syn(`unterminated string literal (detected at line ${l0})`, l0); line++; }
        if (f && ch === '{') { if (s[j + 1] === '{' && !d) { v += '{{'; j += 2; continue; } d++; } else if (f && ch === '}') { if (!d && s[j + 1] === '}') { v += '}}'; j += 2; continue; } d = Math.max(0, d - 1); }
        if (ch === '\\' && !raw && !(f && d)) { const n = s[j + 1]; if (n === 'x') { v += String.fromCharCode(parseInt(s.slice(j + 2, j + 4), 16)); j += 4; } else if (n === 'u') { v += String.fromCharCode(parseInt(s.slice(j + 2, j + 6), 16)); j += 6; } else if (n in ESC) { v += ESC[n]; if (n === '\n') line++; j += 2; } else { v += '\\' + n; j += 2; } continue; }
        if (ch === '\\' && raw) { v += ch + s[j + 1]; j += 2; continue; }
        v += ch; j++;
      }
      if (/b/i.test(pre[1])) { if (/[^\x00-\xff]/.test(v)) throw syn('bytes can only contain ASCII literal characters', l0); push('b', v, l0); } else push(f ? 'f' : 'str', v, l0); i = j + q.length; continue;
    }
    const num = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|(\d[\d_]*)?\.?\d[\d_]*(\.(?!\.))?([eE][+-]?\d+)?)/.exec(s.slice(i, i + 64));
    if (num && /[\d.]/.test(c) && num[0] !== '.') {
      let v = num[0]; const m = /^(\d[\d_]*\.\d[\d_]*|\d[\d_]*\.|\.\d[\d_]*|\d[\d_]*)([eE][+-]?\d+)?/.exec(s.slice(i, i + 64)); if (m && !/^0[xXbB]/.test(v)) v = m[0];
      if (/[A-Za-z_]/.test(s[i + v.length] ?? '')) throw syn('invalid decimal literal', line);
      push(/^0[xXbB]/.test(v) || /^[\d_]+$/.test(v) ? 'int' : 'num', v.replace(/_/g, '')); i += v.length; continue;
    }
    const id = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(s.slice(i, i + 80));
    if (id) { push(KW.has(id[0]) ? 'kw' : 'name', id[0]); i += id[0].length; continue; }
    const op = OPS.find(o => s.startsWith(o, i));
    if (!op) { if ('–—−'.includes(c)) throw syn(`invalid character '${c}' (U+${c.charCodeAt(0).toString(16).toUpperCase()})`, line); if (c === '!') throw syn('invalid syntax', line); throw syn(c === '$' || c === '?' || c === '`' ? 'invalid syntax' : `invalid character '${c}'`, line); }
    if ('([{'.includes(op)) open.push([op, line]); else if (')]}'.includes(op)) { const o = open.pop(); if (!o) throw syn(`unmatched '${op}'`, line); if ('([{'.indexOf(o[0]) !== ')]}'.indexOf(op)) throw syn(`closing parenthesis '${op}' does not match opening parenthesis '${o[0]}'`, line); }
    push('op', op); i += op.length;
  }
  if (open.length) throw syn(`'${open[open.length - 1][0]}' was never closed`, open[open.length - 1][1]);
  const l = out[out.length - 1]; if (l && l.t !== 'nl') push('nl', ''); while (ind.pop()! > 0) push('de', ''); push('end', ''); return out;
}

const AUG = new Set(['+=', '-=', '*=', '/=', '//=', '%=', '**=', '@=', '&=', '|=', '^=', '<<=', '>>=']);
class Parser {
  i = 0; fn = 0; loop = 0;
  constructor(public ts: Tok[], public off = 0) {}
  get t() { return this.ts[this.i]; }
  get line() { return this.t.line + this.off; }
  is(v: string) { const t = this.t; return (t.t === 'op' || t.t === 'kw') && t.v === v; }
  eat(v: string) { if (this.is(v)) { this.i++; return true; } return false; }
  bad(m = 'invalid syntax'): never { const t = this.t, p = this.ts[this.i - 1]; if (t.t === 'in') throw new PyErr('IndentationError', 'unexpected indent', this.line); if (m === 'invalid syntax' && p && p.line + this.off === this.line && ['name', 'int', 'num', 'str', 'f'].includes(t.t) && ['name', 'int', 'num', 'str', 'f'].includes(p.t) && !this.head()) throw syn('invalid syntax. Perhaps you forgot a comma?', this.line); throw syn(m, t.t === 'nl' || t.t === 'end' ? (p?.line ?? 1) + this.off : this.line); }
  head() { let j = this.i - 1; while (j > 0 && this.ts[j - 1].line === this.ts[this.i].line && !['nl', 'in', 'de'].includes(this.ts[j - 1].t)) j--; let d = 0; for (let k = j; k < this.i; k++) { const v = this.ts[k]; if (v.t === 'op' && '([{'.includes(v.v)) d++; if (v.t === 'op' && ')]}'.includes(v.v)) d--; } return d === 0; }
  need(v: string) { if (!this.eat(v)) this.bad(v === ':' && this.t.t === 'nl' ? "expected ':'" : 'invalid syntax'); }
  name() { if (this.t.t !== 'name') this.bad(); return this.ts[this.i++].v; }
  nl() { if (this.t.t === 'nl') { this.i++; return; } if (this.is(';')) { this.i++; if ((this.t as Tok).t === 'nl') this.i++; return; } if (this.t.t === 'end') return; this.bad(); }
  file(): Node[] { const b: Node[] = []; while (this.t.t !== 'end') { if (this.t.t === 'in') throw new PyErr('IndentationError', 'unexpected indent', this.line); b.push(...this.stmt()); } return b; }
  block(what: string, l0: number): Node[] {
    this.need(':');
    const first: Tok['t'] = this.t.t; if (first !== 'nl') return this.simple();
    this.i++; const nx: Tok['t'] = (this.t as Tok).t; if (nx !== 'in') throw new PyErr('IndentationError', `expected an indented block after ${what} on line ${l0}`, nx === 'end' ? this.ts[this.i - 1].line + this.off : this.line);
    this.i++; const b: Node[] = []; while (this.t.t !== 'de' && this.t.t !== 'end') { if (this.t.t === 'in') throw new PyErr('IndentationError', 'unexpected indent', this.line); b.push(...this.stmt()); } if (this.t.t === 'de') this.i++; return b;
  }
  /** `await` inside a bigger expression is pulled out in front of the statement. */
  co = false; isCo = false; aw: Node[] = [];
  stmt(): Node[] {
    const was = this.aw; this.aw = []; try { const r = this.stmt1(); return this.aw.length ? [...this.aw, ...r] : r; } finally { this.aw = was; }
  }
  noAwait<T>(what: string, f: () => T): T { const n = this.aw.length, r = f(); if (this.aw.length > n) throw syn(`await inside ${what} is not built into Computey. Put it on its own line`, this.line); return r; }
  stmt1(): Node[] {
    const t = this.t, line = this.line;
    if (t.t === 'name' && t.v === 'async' && this.ts[this.i + 1].t === 'kw') {
      const k = this.ts[this.i + 1].v; if (k !== 'def' && !this.co) throw syn(`'async ${k}' outside async function`, line); this.i++; if (k === 'def') { this.isCo = true; const [d] = this.stmt1(); d.co = true; return [d]; } if (k === 'with') { const [w] = this.stmt1(); w.co = true; return [w]; } throw syn(`'async ${k}' is not built into Computey`, line);
    }
    if (t.t === 'op' && t.v === '@') { const ds: Node[] = []; while (this.eat('@')) { ds.push(this.expr()); this.nl(); } const [d] = this.stmt(); if (d.k !== 'def' && d.k !== 'class') this.bad(); d.dec = ds; return [d]; }
    if (t.t === 'kw') switch (t.v) {
      case 'if': { this.i++; const c = this.test(), b = this.block("'if' statement", line), n: Node = { k: 'if', line, c, b, e: [] }; let cur = n; while (this.is('elif')) { const l = this.line; this.i++; const c2 = this.noAwait("'elif'", () => this.test()), b2 = this.block("'elif' statement", l), m: Node = { k: 'if', line: l, c: c2, b: b2, e: [] }; cur.e = [m]; cur = m; } if (this.is('else')) { const l = this.line; this.i++; cur.e = this.block("'else' statement", l); } return [n]; }
      case 'while': { this.i++; const c = this.noAwait("a 'while' condition", () => this.test()); this.loop++; const b = this.block("'while' statement", line); this.loop--; return [{ k: 'while', line, c, b, e: this.els() }]; }
      case 'for': { this.i++; const v = this.targets(); this.need('in'); const it = this.tuple(); this.loop++; const b = this.block("'for' statement", line); this.loop--; return [{ k: 'for', line, v, it, b, e: this.els() }]; }
      case 'def': { this.i++; const name = this.name(); this.need('('); const ps = this.params(')'); this.need(')'); if (this.eat('->')) this.expr(); const f0 = this.fn, l0 = this.loop; this.fn = 1; this.loop = 0; const c0 = this.co; this.co = !!this.isCo; this.isCo = false; const b = this.block('function definition', line); this.co = c0; this.fn = f0; this.loop = l0; return [{ k: 'def', line, name, ps, b, gen: hasYield(b), loc: locals(ps, b) }]; }
      case 'class': { this.i++; const name = this.name(), bases: Node[] = []; if (this.eat('(')) { while (!this.is(')')) { bases.push(this.expr()); if (!this.eat(',')) break; } this.need(')'); } const f0 = this.fn; this.fn = 0; const b = this.block('class definition', line); this.fn = f0; return [{ k: 'class', line, name, bases, b }]; }
      case 'try': { this.i++; const b = this.block("'try' statement", line), hs: Node[] = []; let e: Node[] = [], f: Node[] = []; while (this.is('except')) { const l = this.line; this.i++; let ty: Node | null = null, as = ''; if (!this.is(':')) { ty = this.expr(); if (this.eat('as')) as = this.name(); } hs.push({ k: 'h', line: l, ty, as, b: this.block("'except' statement", l) }); } if (this.is('else') && hs.length) { const l = this.line; this.i++; e = this.block("'else' statement", l); } const fin = this.is('finally'); if (fin) { const l = this.line; this.i++; f = this.block("'finally' statement", l); } if (!hs.length && !fin) throw syn("expected 'except' or 'finally' block", this.line); return [{ k: 'try', line, b, hs, e, f }]; }
      case 'with': { this.i++; const it: [Node, Node | null][] = []; do { const e = this.expr(); it.push([e, this.eat('as') ? this.target() : null]); } while (this.eat(',')); return [{ k: 'with', line, it, b: this.block("'with' statement", line) }]; }
      case 'elif': case 'else': case 'except': case 'finally': this.bad();
    }
    return this.simple();
  }
  els(): Node[] { if (!this.is('else')) return []; const l = this.line; this.i++; return this.block("'else' statement", l); }
  /** One small statement, with its `await`s in front of it. */
  one(): Node[] { const was = this.aw; this.aw = []; try { const n = this.small(); return [...this.aw, n]; } finally { this.aw = was; } }
  simple(): Node[] { const out = this.one(); while (this.eat(';')) { if (this.t.t === 'nl' || this.t.t === 'end') break; out.push(...this.one()); } if (this.t.t === 'nl') this.i++; else if (this.t.t !== 'end') this.after(out[out.length - 1]); return out; }
  after(n: Node): never { if (this.is('=') && n.k === 'expr') throw syn("cannot assign to expression here. Maybe you meant '==' instead of '='?", this.line); if (n.k === 'expr' && n.e.k === 'name' && n.e.v === 'print') throw syn("Missing parentheses in call to 'print'. Did you mean print(...)?", this.line); return this.bad(); }
  small(): Node {
    const t = this.t, line = this.line;
    if (t.t === 'kw') switch (t.v) {
      case 'pass': this.i++; return { k: 'pass', line };
      case 'break': case 'continue': if (!this.loop) throw syn(t.v === 'break' ? "'break' outside loop" : "'continue' not properly in loop", line); this.i++; return { k: t.v, line };
      case 'return': if (!this.fn) throw syn("'return' outside function", line); this.i++; return { k: 'return', line, e: this.t.t === 'nl' || this.is(';') || this.t.t === 'end' ? null : this.tuple() };
      case 'raise': this.i++; if (this.t.t === 'nl' || this.t.t === 'end') return { k: 'raise', line, e: null }; { const e = this.expr(); if (this.eat('from')) this.expr(); return { k: 'raise', line, e }; }
      case 'assert': { this.i++; const c = this.expr(); return { k: 'assert', line, c, m: this.eat(',') ? this.expr() : null }; }
      case 'global': case 'nonlocal': { this.i++; const ns = [this.name()]; while (this.eat(',')) ns.push(this.name()); return { k: t.v, line, ns }; }
      case 'del': { this.i++; const v = this.targets(); return { k: 'del', line, v }; }
      case 'import': { this.i++; const ms: [string, string][] = []; do { let n = this.name(); while (this.eat('.')) n += '.' + this.name(); ms.push([n, this.eat('as') ? this.name() : '']); } while (this.eat(',')); return { k: 'import', line, ms }; }
      case 'from': { this.i++; let n = this.name(); while (this.eat('.')) n += '.' + this.name(); this.need('import'); const p = this.eat('('), ns: [string, string][] = []; if (this.eat('*')) ns.push(['*', '']); else do { const a = this.name(); ns.push([a, this.eat('as') ? this.name() : a]); } while (this.eat(',') && !this.is(')')); if (p) this.need(')'); return { k: 'from', line, n, ns }; }
    }
    const e = this.tuple();
    if (this.is('=')) { const vs = [chk(e)]; let v: Node = e; while (this.eat('=')) { v = this.is('yield') ? this.yield_() : this.tuple(); if (this.is('=')) vs.push(chk(v)); } return { k: 'assign', line, vs, e: v }; }
    if (this.t.t === 'op' && AUG.has(this.t.v)) { const op = this.ts[this.i++].v.slice(0, -1); chk(e); if (e.k === 'tuple' || e.k === 'list') throw syn(`'${e.k}' is an illegal expression for augmented assignment`, line); return { k: 'aug', line, v: e, op, e: this.tuple() }; }
    if (this.is(':') && (e.k === 'name' || e.k === 'attr')) { this.i++; this.expr(); return this.eat('=') ? { k: 'assign', line, vs: [e], e: this.tuple(), note: e.v } : { k: 'pass', line, note: e.v }; }
    return { k: 'expr', line, e };
  }
  yield_(): Node { const line = this.line; this.need('yield'); if (this.eat('from')) return { k: 'yieldfrom', line, e: this.expr() }; return { k: 'yield', line, e: this.t.t === 'nl' || this.is(')') || this.t.t === 'end' ? null : this.tuple() }; }
  target(): Node { const s = this.eat('*'), l = this.line; if (this.is('(') || this.is('[')) { const c = this.is('(') ? ')' : ']'; this.i++; const v = this.targets(); this.need(c); return v; } let e = this.atom(); e = this.post(e); chk(e); return s ? { k: 'star', line: l, e } : e; }
  targets(): Node { const line = this.line, a = [this.target()]; let many = false; while (this.eat(',')) { many = true; if (this.is('in') || this.is('=') || this.is(')') || this.is(']') || this.t.t === 'nl') break; a.push(this.target()); } return many ? { k: 'tuple', line, a } : a[0]; }
  tuple(): Node { if (this.is('yield')) return this.yield_(); const line = this.line, a = [this.starred()]; let many = false; while (this.eat(',')) { many = true; if (this.t.t === 'nl' || this.t.t === 'end' || this.is('=') || this.is(')') || this.is(']') || this.is(':') || this.is('}')) break; a.push(this.starred()); } return many || a[0].k === 'star' ? { k: 'tuple', line, a } : a[0]; }
  starred(): Node { const line = this.line; return this.eat('*') ? { k: 'star', line, e: this.or() } : this.named(); }
  named(): Node { const e = this.expr(); if (this.is(':=') && e.k === 'name') { this.i++; return { k: 'walrus', line: e.line, v: e, e: this.expr() }; } if (this.cond && !this.noEq && this.is('=')) throw syn("invalid syntax. Maybe you meant '==' or ':=' instead of '='?", this.line); return e; }
  noEq = false; cond = false;
  test(): Node { this.cond = true; try { return this.named(); } finally { this.cond = false; } }
  params(end: string) { const ps: { n: string; d: Node | null; s: string }[] = []; let kwOnly = false; while (!this.is(end)) { if (this.eat('/')) { this.eat(','); continue; } let s = ''; if (this.eat('**')) s = '**'; else if (this.eat('*')) { if (this.is(',')) { this.i++; kwOnly = true; continue; } s = '*'; } const n = this.name(); if (end === ')' && this.eat(':')) this.expr(); const d = this.eat('=') ? this.expr() : null; if (!d && !s && !kwOnly && ps.some(p => p.d && !p.s)) throw syn('parameter without a default follows parameter with a default', this.line); if (ps.some(p => p.n === n)) throw syn(`duplicate argument '${n}' in function definition`, this.line); ps.push({ n, d, s: s || (kwOnly ? 'k' : '') }); if (s === '*') kwOnly = true; if (!this.eat(',')) break; } return ps; }
  expr(): Node {
    const line = this.line;
    if (this.eat('lambda')) { const ps = this.params(':'); this.need(':'); const e = this.expr(); return { k: 'lambda', line, ps, e }; }
    const a = this.or(); if (this.is('if')) { this.i++; const c = this.or(); if (!this.eat('else')) throw syn("expected 'else' after 'if' expression", line); return { k: 'tern', line, c, a, b: this.expr() }; } return a;
  }
  or(): Node { let a = this.and(); while (this.is('or')) { const line = this.line; this.i++; a = { k: 'or', line, a, b: this.and() }; } return a; }
  and(): Node { let a = this.not(); while (this.is('and')) { const line = this.line; this.i++; a = { k: 'and', line, a, b: this.not() }; } return a; }
  not(): Node { if (this.is('not')) { const line = this.line; this.i++; return { k: 'not', line, a: this.not() }; } return this.cmp(); }
  cmp(): Node { const a = this.bin(0), line = this.line, ops: string[] = [], bs: Node[] = []; for (;;) { const t = this.t; let o = ''; if (t.t === 'op' && ['<', '>', '<=', '>=', '==', '!='].includes(t.v)) o = t.v; else if (this.is('in')) o = 'in'; else if (this.is('is')) o = 'is'; else if (this.is('not') && this.ts[this.i + 1].v === 'in') { this.i++; o = 'not in'; } if (!o) break; this.i++; if (o === 'is' && this.eat('not')) o = 'is not'; if (o[0] === '=' && this.is('=')) this.bad(); ops.push(o); bs.push(this.bin(0)); } return ops.length ? { k: 'cmp', line, a, ops, bs } : a; }
  bin(p: number): Node { const L = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '//', '%', '@']]; if (p === L.length) return this.un(); let a = this.bin(p + 1); while (this.t.t === 'op' && L[p].includes(this.t.v)) { const line = this.line, op = this.ts[this.i++].v; a = { k: 'bin', line, op, a, b: this.bin(p + 1) }; } return a; }
  un(): Node { const line = this.line; if (this.co && this.t.t === 'name' && this.t.v === 'await') { this.i++; const e = this.post(this.atom()), v = `$w${this.i}`; this.aw.push({ k: 'assign', line, vs: [{ k: 'name', line, v }], e: { k: 'await', line, e } }); return { k: 'name', line, v }; } if (this.t.t === 'name' && this.t.v === 'await' && ['name', 'str', 'f'].includes(this.ts[this.i + 1].t)) throw syn("'await' outside async function", line); for (const o of ['-', '+', '~']) if (this.t.t === 'op' && this.t.v === o) { this.i++; return { k: 'un', line, op: o, a: this.un() }; } return this.pow(); }
  pow(): Node { const a = this.post(this.atom()); if (this.is('**')) { const line = this.line; this.i++; return { k: 'bin', line, op: '**', a, b: this.un() }; } return a; }
  post(e: Node): Node {
    for (;;) {
      const line = this.line;
      if (this.eat('.')) { e = { k: 'attr', line, a: e, n: this.t.t === 'kw' ? this.bad() : this.name() }; continue; }
      if (this.is('(')) { this.i++; const as: Node[] = [], kw: [string, Node][] = [], q = this.noEq; this.noEq = true; while (!this.is(')')) { if (this.eat('**')) kw.push(['**', this.expr()]); else if (this.eat('*')) as.push({ k: 'star', line, e: this.expr() }); else if (this.t.t === 'name' && this.ts[this.i + 1].v === '=' && this.ts[this.i + 1].t === 'op') { const n = this.name(); this.i++; kw.push([n, this.expr()]); } else { const x = this.named(); if (this.is('for')) { as.push(this.comp('gen', x, line)); } else { if (kw.length && !kw.some(z => z[0] === '**')) throw syn('positional argument follows keyword argument', this.line); as.push(x); } } if (!this.eat(',')) break; } this.noEq = q; if (!this.is(')')) this.bad(this.t.t === 'nl' ? "'(' was never closed" : 'invalid syntax. Perhaps you forgot a comma?'); this.i++; e = { k: 'call', line, f: e, as, kw }; continue; }
      if (this.is('[')) { this.i++; const a = [this.sub()]; let many = false; while (this.eat(',')) { many = true; if (this.is(']')) break; a.push(this.sub()); } if (!this.eat(']')) this.bad('invalid syntax. Perhaps you forgot a comma?'); e = { k: 'idx', line, a: e, i: many ? { k: 'tuple', line, a } : a[0] }; continue; }
      return e;
    }
  }
  sub(): Node { const line = this.line; let a: Node | null = null, b: Node | null = null, c: Node | null = null; if (!this.is(':')) { a = this.named(); if (!this.is(':')) return a; } this.need(':'); if (!this.is(':') && !this.is(']') && !this.is(',')) b = this.expr(); if (this.eat(':')) if (!this.is(']') && !this.is(',')) c = this.expr(); return { k: 'slice', line, a, b, c }; }
  comp(kind: string, e: Node, line: number, v?: Node): Node { if (this.aw.some(x => JSON.stringify(e).includes(`"${x.vs[0].v}"`))) throw syn('await inside a comprehension is not built into Computey. Use asyncio.gather', line); const fs: { v: Node; it: Node; c: Node[] }[] = []; while (this.is('for')) { this.i++; const t = this.targets(); this.need('in'); const it = this.or(), c: Node[] = []; while (this.is('if')) { this.i++; c.push(this.or()); } fs.push({ v: t, it, c }); } return { k: 'comp', kind, line, e, v, fs }; }
  atom(): Node {
    const t = this.t, line = this.line;
    switch (t.t) {
      case 'name': this.i++; return { k: 'name', line, v: t.v };
      case 'int': this.i++; if (/^0\d/.test(t.v)) throw syn('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers', line); return { k: 'const', line, v: BigInt(t.v) };
      case 'num': this.i++; return { k: 'const', line, v: Number(t.v) };
      case 'b': { let v = ''; while (this.t.t === 'b') v += this.ts[this.i++].v; return { k: 'bytes', line, v }; }
      case 'str': case 'f': { const ps: any[] = []; while (this.t.t === 'str' || this.t.t === 'f') { const q = this.ts[this.i++]; if (q.t === 'str') ps.push(q.v); else ps.push(...fparts(q.v, q.line + this.off - 1)); } return ps.every(p => typeof p === 'string') ? { k: 'const', line, v: ps.join('') } : { k: 'fstr', line, ps }; }
      case 'kw': if (t.v === 'True' || t.v === 'False') { this.i++; return { k: 'const', line, v: t.v === 'True' }; } if (t.v === 'None') { this.i++; return { k: 'const', line, v: null }; } if (t.v === 'yield') return this.yield_(); if (t.v === 'not') return this.not(); if (t.v === 'lambda') return this.expr(); return this.bad();
      case 'op': {
        if (t.v === '...') { this.i++; return { k: 'const', line, v: null }; }
        const q = this.noEq; if ('([{'.includes(t.v)) this.noEq = true; try {
        if (t.v === '(') { this.i++; if (this.eat(')')) return { k: 'tuple', line, a: [] }; const e = this.tuple(); if (this.is('for')) { const c = this.comp('gen', e, line); this.need(')'); return c; } if (!this.is(')')) this.bad('invalid syntax. Perhaps you forgot a comma?'); this.i++; return e.k === 'tuple' ? e : { ...e, par: true }; }
        if (t.v === '[') { this.i++; if (this.eat(']')) return { k: 'list', line, a: [] }; const e = this.starred(); if (this.is('for')) { const c = this.comp('list', e, line); this.need(']'); return c; } const a = [e]; while (this.eat(',')) { if (this.is(']')) break; a.push(this.starred()); } if (!this.is(']')) this.bad('invalid syntax. Perhaps you forgot a comma?'); this.i++; return { k: 'list', line, a }; }
        if (t.v === '{') { this.i++; if (this.eat('}')) return { k: 'dict', line, a: [] }; if (this.eat('**')) { const a: any[] = [[null, this.or()]]; while (this.eat(',')) { if (this.is('}')) break; if (this.eat('**')) a.push([null, this.or()]); else { const k = this.expr(); this.need(':'); a.push([k, this.expr()]); } } this.need('}'); return { k: 'dict', line, a }; }
          const e = this.starred(); if (this.eat(':')) { const v = this.expr(); if (this.is('for')) { const c = this.comp('dict', e, line, v); this.need('}'); return c; } const a: any[] = [[e, v]]; while (this.eat(',')) { if (this.is('}')) break; if (this.eat('**')) { a.push([null, this.or()]); continue; } const k = this.expr(); this.need(':'); a.push([k, this.expr()]); } if (!this.is('}')) this.bad('invalid syntax. Perhaps you forgot a comma?'); this.i++; return { k: 'dict', line, a }; }
          if (this.is('for')) { const c = this.comp('set', e, line); this.need('}'); return c; } const a = [e]; while (this.eat(',')) { if (this.is('}')) break; a.push(this.starred()); } if (!this.is('}')) this.bad('invalid syntax. Perhaps you forgot a comma?'); this.i++; return { k: 'set', line, a }; }
        } finally { this.noEq = q; }
      }
    }
    return this.bad();
  }
}
function chk(e: Node): Node {
  if (e.k === 'name' || e.k === 'attr' || e.k === 'idx') return e; if (e.k === 'tuple' || e.k === 'list') { e.a.forEach(chk); return e; } if (e.k === 'star') { chk(e.e); return e; }
  const w: Record<string, string> = { const: e.v === null ? 'None' : typeof e.v === 'boolean' ? (e.v ? 'True' : 'False') : 'literal', call: 'function call', bin: 'expression', un: 'expression', cmp: 'comparison', fstr: 'f-string expression', and: 'expression', or: 'expression', lambda: 'lambda', dict: 'dict literal', comp: 'comprehension', tern: 'conditional expression' };
  const n = w[e.k] ?? 'expression'; throw syn(['None', 'True', 'False', 'comparison'].includes(n) ? `cannot assign to ${n}` : `cannot assign to ${n} here. Maybe you meant '==' instead of '='?`, e.line);
}
/** Splits an f-string into text and {expressions}. */
function fparts(s: string, off: number): any[] {
  const out: any[] = []; let i = 0, txt = '';
  while (i < s.length) {
    if (s.startsWith('{{', i) || s.startsWith('}}', i)) { txt += s[i]; i += 2; continue; }
    if (s[i] === '}') throw syn("f-string: single '}' is not allowed", off + 1);
    if (s[i] !== '{') { txt += s[i++]; continue; }
    if (txt) out.push(txt); txt = ''; let d = 0, j = i + 1, q = ''; for (; j < s.length; j++) { const c = s[j]; if (q) { if (c === q) q = ''; continue; } if (c === '"' || c === "'") q = c; else if ('([{'.includes(c)) d++; else if (')]'.includes(c) || (c === '}' && d)) d--; else if (!d && (c === '}' || c === ':' || (c === '!' && s[j + 1] !== '='))) break; }
    if (j >= s.length) throw syn("f-string: expecting '}'", off + 1); let src = s.slice(i + 1, j), eq = '', conv = '', spec: any[] = []; if (/[^=!<>]=\s*$/.test(src)) { eq = src; src = src.replace(/=\s*$/, ''); } if (!src.trim()) throw syn("f-string: valid expression required before '}'", off + 1);
    if (s[j] === '!') { conv = s[j + 1]; j += 2; } if (s[j] === ':') { let k = j + 1, e = 0; for (; k < s.length; k++) { if (s[k] === '{') e++; else if (s[k] === '}') { if (!e) break; e--; } } spec = fparts(s.slice(j + 1, k), off); j = k; }
    const p = new Parser(lex(src.trim()), off), e = p.tuple(); if (p.t.t !== 'nl') p.bad(); out.push({ e, conv, spec, eq }); i = j + 1;
  }
  if (txt) out.push(txt); return out;
}
function walk(b: any, f: (n: Node) => boolean | void) { if (!b || typeof b !== 'object') return; if (Array.isArray(b)) { b.forEach(x => walk(x, f)); return; } if (b.k && f(b) === false) return; for (const k in b) if (k !== 'line' && k !== 'loc') walk(b[k], f); }
function hasYield(b: Node[]) { let y = false; walk(b, n => { if (n.k === 'yield' || n.k === 'yieldfrom') y = true; if (n.k === 'def' || n.k === 'lambda' || n.k === 'class') return false; }); return y; }
/** Names a function assigns to: those belong to the function itself. */
function locals(ps: { n: string }[], b: Node[]) {
  const s = new Set(ps.map(p => p.n)), out = new Set<string>(), add = (t: Node) => { if (t.k === 'name') s.add(t.v); else if (t.k === 'tuple' || t.k === 'list') t.a.forEach(add); else if (t.k === 'star') add(t.e); };
  walk(b, n => { if (n.k === 'assign') n.vs.forEach(add); else if (n.k === 'aug' || n.k === 'for' || n.k === 'walrus') add(n.v); else if (n.k === 'def' || n.k === 'class') { s.add(n.name); return false; } else if (n.k === 'lambda' || n.k === 'comp') return false; else if (n.k === 'global' || n.k === 'nonlocal') n.ns.forEach((x: string) => out.add(x)); else if (n.k === 'with') n.it.forEach((x: any) => x[1] && add(x[1])); else if (n.k === 'h' && n.as) s.add(n.as); else if (n.k === 'import') n.ms.forEach((m: any) => s.add(m[1] || m[0].split('.')[0])); else if (n.k === 'from') n.ns.forEach((m: any) => s.add(m[1])); });
  out.forEach(x => s.delete(x)); return s;
}
/** `from` shifts the line numbers, so every notebook cell and every file keeps its own. */
export const parse = (src: string, from = 0): Node[] => new Parser(lex(src, from)).file();
