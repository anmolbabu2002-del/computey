/** Which words fit here? Tables after FROM, columns after WHERE, and so on. */
import type { Doc, Hint } from '../editor/edit';
export type Names = { tables: string[]; cols: string[] };
const FN = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'RANK', 'LAG']), KW = 'SELECT FROM WHERE AND OR NOT ORDER BY GROUP HAVING LIMIT JOIN LEFT ON AS DESC ASC LIKE IN BETWEEN DISTINCT OVER PARTITION COUNT SUM AVG MIN MAX ROUND RANK LAG CREATE INDEX TABLE INSERT INTO VALUES UPDATE SET DELETE NULL IS CASE WHEN THEN ELSE END WITH UNION EXPLAIN QUERY PLAN'.split(' ');
const kw = (...w: string[]): Hint[] => w.map(x => ({ w: x, k: FN.has(x) ? 'fn' : 'kw' })), id = (w: string[], k: Hint['k'] = 'mine'): Hint[] => w.map(x => ({ w: x, k }));
export function sqlHints(d: Doc, n: Names, max = 7): Hint[] {
  if (d.s.a !== d.s.b) return []; const pre = d.t.slice(0, d.s.a); if ((pre.match(/'/g)?.length ?? 0) % 2 || /\w/.test(d.t[d.s.a] ?? '')) return [];
  const w = /[A-Za-z_]\w*$/.exec(pre)?.[0] ?? '', before = pre.slice(0, pre.length - w.length), sent = before.slice(before.lastIndexOf(';') + 1), last = (/([A-Za-z_]\w*|[^\s\w])\s*$/.exec(sent)?.[1] ?? '').toUpperCase(), T = id(n.tables, 'mod'), C = id(n.cols), dot = /([A-Za-z_]\w*)\.$/.test(before);
  const uniq = (xs: Hint[]) => { const s = new Set<string>(); return xs.filter(x => x.w.toLowerCase() !== w.toLowerCase() && x.w.toLowerCase().startsWith(w.toLowerCase()) && !s.has(x.w) && !!s.add(x.w)).slice(0, max); };
  if (dot) return uniq(C); if (w) return uniq([...T, ...C, ...kw(...KW)]); if (/\S$/.test(sent) && !/[(,=<>]$/.test(sent)) return [];
  const part = (sent.toUpperCase().match(/\b(SELECT|FROM|WHERE|GROUP|HAVING|ORDER|JOIN|ON|LIMIT)\b/g) ?? []).pop();
  if (!last || last === ';') return kw('SELECT'); if (['FROM', 'JOIN', 'INTO', 'UPDATE', 'TABLE'].includes(last)) return uniq(T); if (['GROUP', 'ORDER', 'PARTITION'].includes(last)) return kw('BY'); if (last === 'LEFT') return kw('JOIN'); if (last === 'LIMIT') return [];
  if (['WHERE', 'AND', 'OR', 'ON', 'BY', 'NOT', '(', '=', '<', '>', 'HAVING'].includes(last)) return uniq([...(last === '(' && /over\s*\($/i.test(sent) ? kw('PARTITION', 'ORDER') : []), ...C, ...(['BY', '('].includes(last) ? [] : kw('COUNT', 'AVG'))]);
  if (part === 'SELECT') return last === 'SELECT' || last === ',' ? uniq([...C, ...kw('COUNT', 'AVG', 'SUM', 'MAX')]) : kw('FROM', 'AS', 'OVER'); if (part === 'FROM' || part === 'JOIN') return kw(...(part === 'JOIN' ? ['ON'] : ['WHERE', 'GROUP', 'ORDER', 'JOIN', 'LEFT', 'LIMIT'])); if (part === 'ON') return kw('WHERE', 'GROUP', 'ORDER', 'AND', 'JOIN'); if (part === 'WHERE') return kw('AND', 'OR', 'GROUP', 'ORDER', 'LIMIT'); if (part === 'GROUP') return last === ',' ? uniq(C) : kw('HAVING', 'ORDER'); if (part === 'ORDER') return last === ',' ? uniq(C) : kw('DESC', 'LIMIT'); return [];
}
/** Takes a suggestion: the word lands behind the caret, with a space or brackets where they belong. */
export function takeSql(d: Doc, h: Hint): Doc { const pre = d.t.slice(0, d.s.a), w = /[A-Za-z_]\w*$/.exec(pre)?.[0] ?? '', a = d.s.a - w.length, post = d.t.slice(d.s.b), call = h.k === 'fn' && post[0] !== '(', sp = !call && !/^[\s,);.]/.test(post) ? ' ' : '', p = a + h.w.length + (call || sp ? 1 : 0); return { t: d.t.slice(0, a) + h.w + (call ? '()' : sp) + post, s: { a: p, b: p } }; }
