/** What a good code editor does behind your back: indents, pairs brackets, completes names, remembers every step. Plain functions on text and a selection, so all of it can be tested. */
export type Sel = { a: number; b: number };
export type Doc = { t: string; s: Sel };
export const TAB = 4;
const PAIR: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" }, CLOSE = ')]}';
const at = (t: string, a: number, b = a): Doc => ({ t, s: { a, b } });
export const lineStart = (t: string, p: number) => t.lastIndexOf('\n', p - 1) + 1;
export const lineEnd = (t: string, p: number) => { const e = t.indexOf('\n', p); return e < 0 ? t.length : e; };
export const place = (t: string, p: number) => { const a = lineStart(t, p); let row = 0; for (let i = t.indexOf('\n'); i >= 0 && i < p; i = t.indexOf('\n', i + 1)) row++; return { row, col: p - a }; };
const lead = (l: string) => l.length - l.trimStart().length;
/** Phones love curly quotes, long dashes and odd spaces. Python doesn't. */
export const plain = (s: string) => s.replace(/[“”„‟″]/g, '"').replace(/[‘’‚‛′]/g, "'").replace(/—/g, '--').replace(/–/g, '-').replace(/…/g, '...').replace(/[\u00a0\u202f\u2007]/g, ' ').replace(/\r\n?/g, '\n').replace(/\t/g, '    ');

/** Walks through code and says where it stands at the end: open brackets, inside a string, inside a comment. */
export function scan(s: string) {
  const br: { c: string; i: number }[] = []; let q = '', com = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (com) { if (c === '\n') com = false; continue; }
    if (q) { if (c === '\\') i++; else if (s.startsWith(q, i)) { i += q.length - 1; q = ''; } else if (c === '\n' && q.length === 1) q = ''; continue; }
    if (c === '#') com = true; else if (c === '"' || c === "'") { q = s.startsWith(c.repeat(3), i) ? c.repeat(3) : c; i += q.length - 1; }
    else if ('([{'.includes(c)) br.push({ c, i }); else if (CLOSE.includes(c) && br.length && PAIR[br[br.length - 1].c] === c) br.pop();
  }
  return { br, q, com };
}
/** The bracket that belongs to the one next to the caret. */
export function partner(t: string, p: number): [number, number] | null {
  for (const i of [p - 1, p]) { const c = t[i]; if (!c) continue;
    if ('([{'.includes(c)) { if (scan(t.slice(0, i)).q || scan(t.slice(0, i)).com) continue; const d = scan(t.slice(0, i)).br.length; for (let j = i + 1; j < t.length; j++) if (CLOSE.includes(t[j]) && scan(t.slice(0, j + 1)).br.length === d) return [i, j]; }
    if (CLOSE.includes(c)) { const b = scan(t.slice(0, i)); if (b.q || b.com || !b.br.length) continue; const o = b.br[b.br.length - 1]; if (PAIR[o.c] === c) return [o.i, i]; }
  }
  return null;
}

/** Finds out what the keyboard just did. The old selection settles the cases where the text alone can't tell. */
function change(old: string, now: string, s: Sel | null): { a: number; b: number; ins: string } {
  if (s) { const tail = old.length - s.b; if (now.length >= s.a + tail && now.startsWith(old.slice(0, s.a)) && now.endsWith(old.slice(s.b))) return { a: s.a, b: s.b, ins: now.slice(s.a, now.length - tail) }; if (s.a === s.b && now.length === old.length - 1 && now === old.slice(0, s.a - 1) + old.slice(s.a)) return { a: s.a - 1, b: s.a, ins: '' }; }
  let a = 0; while (a < old.length && a < now.length && old[a] === now[a]) a++; let z = 0; while (z < old.length - a && z < now.length - a && old[old.length - 1 - z] === now[now.length - 1 - z]) z++;
  return { a, b: old.length - z, ins: now.slice(a, now.length - z) };
}
const ENDS = /^(return|pass|break|continue|raise)\b/, MATE: Record<string, RegExp> = { else: /^(if|elif|for|while|try|except)\b/, elif: /^(if|elif)\b/, except: /^(try|except)\b/, finally: /^(try|except|else)\b/ };
/** Text after a keystroke, a paste or an autocorrection, with everything an editor adds by itself. */
export function typed(old: string, now: string, s: Sel | null): Doc {
  const { a, b, ins: raw } = change(old, now, s), ins = plain(raw), pre = old.slice(0, a), gone = old.slice(a, b), post = old.slice(b), out = (x: string, p = a + x.length, q = p) => at(pre + x + post, p, q);
  const nx = post[0] ?? '', ls = lineStart(old, a), before = old.slice(ls, a);
  if (!ins) { // delete
    if (gone.length === 1 && PAIR[gone] === nx && nx) { const k = scan(pre); if (!k.q && !k.com) return at(pre + post.slice(1), a); }
    if (gone === ' ' && !before.trim() && (before.length + 1) % TAB === 0 && before.length >= TAB - 1) { const keep = before.length + 1 - TAB; return at(old.slice(0, ls + keep) + post, ls + keep); }
    return out('');
  }
  if (ins === '\n') {
    const k = scan(pre), ln = before.replace(/#.*$/, '').trimEnd(), last = ln.slice(-1), body = ln.trim(); let n = lead(before);
    if (k.q.length === 3) return out('\n');
    if (before && !before.trim() && (!nx || nx === '\n')) return at(old.slice(0, ls) + '\n' + before + post, ls + 1 + before.length); // an empty line keeps no invisible spaces
    if (k.br.length && '([{'.includes(last)) { const pad = ' '.repeat(n + TAB), x = '\n' + pad; return nx && nx === PAIR[last] ? out(x + '\n' + ' '.repeat(n), a + x.length) : out(x); }
    if (last === ':' && !k.br.length) n += TAB; else if (ENDS.test(body) && !k.br.length) n = Math.max(0, n - TAB);
    const sp = post.match(/^ */)![0].length; return at(pre + '\n' + ' '.repeat(n) + post.slice(sp), a + 1 + n);
  }
  if (ins.length > 1) return out(ins);
  const k = scan(pre);
  if (k.com) return out(ins);
  if (gone && PAIR[ins] && !k.q) return at(pre + ins + gone + PAIR[ins] + post, a + 1, a + 1 + gone.length); // wrap what was selected
  if (CLOSE.includes(ins) && !k.q && k.br.length && !before.trim() && nx === '\n' && scan(old).br.length === 0) { const m = post.match(/^\n( *)(.)/); if (m && m[2] === ins) return at(old.slice(0, ls) + post.slice(1), ls + m[1].length + 1); } // the closing one already waits a line below
  if (CLOSE.includes(ins)) return !k.q && nx === ins && k.br.length && scan(old).br.length === 0 ? at(old, a + 1) : out(ins);
  if (ins === '"' || ins === "'") {
    if (k.q) return k.q === ins && nx === ins ? at(old, a + 1) : k.q === ins.repeat(3) && post.startsWith(ins) ? at(old, a + 1) : out(ins);
    if (pre.endsWith(ins + ins) && nx !== ins) return out(ins + ins.repeat(3), a + 1);
    const w = before.match(/[A-Za-z_0-9]+$/)?.[0]; if ((w && !/^(f|r|b|fr|rf|br)$/i.test(w)) || /[\w"']/.test(nx)) return out(ins);
    return out(ins + ins, a + 1);
  }
  if (k.q) return out(ins);
  if (PAIR[ins]) return !nx || /[\s)\]},:;.]/.test(nx) ? out(ins + PAIR[ins], a + 1) : out(ins);
  if (ins === ':' && !k.br.length) { // else, elif, except and finally step back to their partner
    const w = before.trim().split(/[\s(]/)[0], m = MATE[w], me = lead(before);
    if (m && me) { const up = pre.slice(0, ls).split('\n').slice(0, -1); for (let i = up.length - 1; i >= 0; i--) { const l = up[i]; if (!l.trim() || lead(l) > me) continue; if (lead(l) === me && m.test(l.trim())) break; if (lead(l) < me) { if (m.test(l.trim())) { const d = me - lead(l); return at(old.slice(0, ls) + ' '.repeat(lead(l)) + before.trimStart() + ':' + post, a + 1 - d); } break; } } }
  }
  return out(ins);
}
/** Types a string at the caret, exactly as if it came from the keyboard. */
export const put = (d: Doc, x: string): Doc => typed(d.t, d.t.slice(0, d.s.a) + x + d.t.slice(d.s.b), d.s);
const eachLine = (d: Doc, f: (l: string) => string): Doc => { const a = lineStart(d.t, d.s.a), e0 = d.s.b > d.s.a && d.t[d.s.b - 1] === '\n' ? d.s.b - 1 : d.s.b, e = lineEnd(d.t, e0), ls = d.t.slice(a, e).split('\n'), nw = ls.map(f), d0 = nw[0].length - ls[0].length, all = nw.join('\n').length - (e - a); return at(d.t.slice(0, a) + nw.join('\n') + d.t.slice(e), Math.max(a, d.s.a + d0), Math.max(a, d.s.b + all)); };
export const tab = (d: Doc): Doc => { if (d.t.slice(d.s.a, d.s.b).includes('\n')) return eachLine(d, l => (l.trim() ? ' '.repeat(TAB) + l : l)); const c = d.s.a - lineStart(d.t, d.s.a), n = TAB - c % TAB; return at(d.t.slice(0, d.s.a) + ' '.repeat(n) + d.t.slice(d.s.b), d.s.a + n); };
export const untab = (d: Doc): Doc => eachLine(d, l => l.slice(Math.min(lead(l), lead(l) % TAB || TAB)));
export const comment = (d: Doc): Doc => { const a = lineStart(d.t, d.s.a), all = d.t.slice(a, lineEnd(d.t, d.s.b)).split('\n').filter(l => l.trim()), off = all.length > 0 && all.every(l => /^\s*#/.test(l)); return eachLine(d, l => (!l.trim() ? l : off ? l.replace(/^(\s*)# ?/, '$1') : l.replace(/^(\s*)/, '$1# '))); };
export const move = (d: Doc, n: number): Doc => { const p = Math.max(0, Math.min(d.t.length, (n < 0 ? d.s.a : d.s.b) + (d.s.a !== d.s.b ? 0 : n))); return at(d.t, p); };

// ------------------------------------------------------------------ holes to fill in
export const HOLE = '____';
/** Selects the next hole after the caret, or the first one. */
export const nextHole = (d: Doc): Doc | null => { let i = d.t.indexOf(HOLE, d.s.b); if (i < 0) i = d.t.indexOf(HOLE); return i < 0 ? null : at(d.t, i, i + HOLE.length); };

// ------------------------------------------------------------------ completions
export type Hint = { w: string; k: 'mine' | 'fn' | 'kw' | 'mod' };
const KWS = 'False None True and as assert break class continue def del elif else except finally for from global if import in is lambda not or pass raise return try while with yield'.split(' ');
const FNS = 'print len range int float str bool list dict set tuple sum max min sorted reversed enumerate zip map filter open input type round abs any all isinstance'.split(' ');
const METHODS = 'append pop insert remove sort reverse index count extend copy keys values items get update add split join strip replace lower upper startswith endswith format fit predict shape reshape mean sum std min max argmax argmin T dot astype size ndim read readlines write head describe groupby merge sort_values value_counts fillna dropna isna drop columns iloc loc plot'.split(' ');
const BARE = new Set(['shape', 'T', 'size', 'ndim', 'columns', 'iloc', 'loc', 'pi', 'e', 'nan', 'inf', 'newaxis', 'int64', 'float64', 'bool_']);
const MOD: Record<string, string> = { numpy: 'np', pandas: 'pd', 'matplotlib.pyplot': 'plt' };
/** Names that fit what is being typed. `lib` lists what lives inside a module, e.g. { np: ['array', …] }. */
export function complete(d: Doc, lib: Record<string, string[]> = {}, max = 6): Hint[] {
  if (d.s.a !== d.s.b) return []; const pre = d.t.slice(0, d.s.a), k = scan(pre); if (k.q || k.com || /\w/.test(d.t[d.s.a] ?? '')) return [];
  const line = pre.slice(lineStart(pre, pre.length)), dot = line.match(/([A-Za-z_]\w*)?(?:\)|\])?\.([A-Za-z_]\w*)?$/), w = line.match(/[A-Za-z_]\w*$/)?.[0] ?? '';
  if (/^\s*(def|class|import|for)\s+\w*$/.test(line) && !/import/.test(line)) return [];
  const rank = (xs: Hint[]) => { const seen = new Set<string>(); return xs.filter(x => x.w !== w && x.w.toLowerCase().startsWith(w.toLowerCase()) && !seen.has(x.w) && !!seen.add(x.w)).slice(0, max); };
  if (/\d\.\w*$/.test(line) && !/[A-Za-z_]\d*\.\w*$/.test(line)) return [];
  if (dot) { const n = lib[dot[1] ?? '']; return rank((n ?? METHODS).map(x => ({ w: x, k: BARE.has(x) ? 'mine' : 'fn' }) as Hint)); }
  if (/^\s*(import|from)\s+\w*$/.test(line)) return rank(['numpy', 'pandas', 'matplotlib', 'math', 'random', 'json', 're', 'collections'].map(x => ({ w: x, k: 'mod' })));
  if (!w) return [];
  const count = new Map<string, number>(); for (const m of (pre.slice(0, pre.length - w.length) + ' ' + d.t.slice(d.s.a)).replace(/#.*|"[^"\n]*"|'[^'\n]*'/g, ' ').matchAll(/(\.)?\b([A-Za-z_]\w*)/g)) if (!m[1] && !/^_+$/.test(m[2])) count.set(m[2], (count.get(m[2]) ?? 0) + 1);
  const mine = [...count].filter(([x]) => !KWS.includes(x) && !FNS.includes(x) && x.length > 1).sort((x, y) => y[1] - x[1]).map(([x]) => ({ w: x, k: new RegExp(`\\bdef ${x}\\b|\\b${x}\\(`).test(d.t) ? 'fn' : 'mine' }) as Hint);
  return rank([...mine, ...FNS.map(x => ({ w: x, k: 'fn' }) as Hint), ...KWS.map(x => ({ w: x, k: 'kw' }) as Hint)]);
}
/** Puts the chosen word in. Functions get their brackets, with the caret inside. */
export function accept(d: Doc, h: Hint): Doc {
  const pre = d.t.slice(0, d.s.a), w = pre.match(/[A-Za-z_]\w*$/)?.[0] ?? '', post = d.t.slice(d.s.b), a = d.s.a - w.length, call = h.k === 'fn' && post[0] !== '(' && !/^\s*(from|import)\b/.test(pre.slice(lineStart(pre, pre.length)));
  const sp = h.k === 'kw' && /^(and|as|assert|class|def|del|elif|for|from|global|if|import|in|is|lambda|not|or|raise|return|while|with|yield)$/.test(h.w) && !/^\s/.test(post) ? ' ' : '';
  return at(d.t.slice(0, a) + h.w + (call ? '()' : sp) + post, a + h.w.length + (call || sp ? 1 : 0));
}
export const nick = (t: string): Record<string, string> => Object.fromEntries([...t.matchAll(/^\s*import\s+([\w.]+)(?:\s+as\s+(\w+))?/gm)].map(m => [m[2] ?? m[1], m[1]]).filter(([, m]) => m in MOD || /^(math|random|json|re|time)$/.test(m)));

// ------------------------------------------------------------------ undo
export type Hist = { past: Doc[]; next: Doc[]; when: number; kind: string };
export const fresh = (): Hist => ({ past: [], next: [], when: 0, kind: '' });
/** Quick typing counts as one step; new lines, pastes and pauses start a new one. */
export function remember(h: Hist, old: Doc, now: Doc, t = Date.now()): Hist {
  const d = now.t.length - old.t.length, kind = Math.abs(d) === 1 && !now.t.slice(old.s.a, now.s.a).includes('\n') ? (d > 0 ? 'type' : 'del') : 'big';
  if (kind !== 'big' && kind === h.kind && t - h.when < 900 && h.past.length) return { ...h, next: [], when: t };
  return { past: [...h.past, old].slice(-200), next: [], when: t, kind };
}
export const undo = (h: Hist, d: Doc): [Hist, Doc] => { const p = h.past[h.past.length - 1]; return p ? [{ past: h.past.slice(0, -1), next: [d, ...h.next], when: 0, kind: '' }, p] : [h, d]; };
export const redo = (h: Hist, d: Doc): [Hist, Doc] => { const n = h.next[0]; return n ? [{ past: [...h.past, d], next: h.next.slice(1), when: 0, kind: '' }, n] : [h, d]; };
