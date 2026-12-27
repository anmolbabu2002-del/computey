/**
 * Finds words that a lesson uses before the lesson that teaches them.
 *   npx tsx scripts/early.ts          all finds, by word
 *   npx tsx scripts/early.ts ask      only inside questions and answers (the unfair kind)
 */
import { readFileSync } from 'node:fs';
import { CONCEPTS, LESSONS } from '../src/content';

const SKIP = new Set(['c', 'id', 'k', 't', 'g', 'world', 'concepts', 'term', 'v', 'lab', 'gen', 'uid', 'seed']);
const text = (o: unknown): string => (typeof o === 'string' ? o : Array.isArray(o) ? o.map(text).join(' . ') : o && typeof o === 'object' ? Object.entries(o).filter(([k]) => !SKIP.has(k)).map(([, v]) => text(v)).join(' . ') : '');
/** lesson id -> everything a person reads in its hand-made game */
const games = (() => {
  const dir = 'src/play/', src = readFileSync(dir + 'index.ts', 'utf8'), file: Record<string, string> = {}, out: Record<string, string> = {};
  for (const m of src.matchAll(/import \{ ([^}]+) \} from '\.\/(w[^']+)'/g)) m[1].split(',').forEach(n => { file[n.trim()] = m[2]; });
  for (const m of src.matchAll(/^\s*'([^']+)': \{.*?el: (\w+) \}/gm)) out[m[1]] = [...readFileSync(`${dir}${file[m[2]]}.tsx`, 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'|>([^<>{}\n]+)</g)].map(x => x[1] ?? x[2]).filter(x => / /.test(x) && !/=>|\bconst\b/.test(x)).join(' . ');
  return out;
})();
export type Early = { term: string; taught: string; used: string; text: string; ask: boolean };
const word = /[\p{L}\p{N}_-]/u;
export function early(): Early[] {
  const order = new Map<string, number>(); LESSONS.forEach((l, i) => l.concepts.forEach(c => { if (!order.has(c)) order.set(c, i); }));
  const T = LESSONS.map(l => ({ id: l.id, ask: text(l.steps.filter(s => s.k !== 'learn')), read: text(l.steps.filter(s => s.k === 'learn')) + ' . ' + (games[l.id] ?? '') })).map(t => ({ ...t, A: t.ask.toLowerCase(), R: t.read.toLowerCase() }));
  const find = (s: string, w: string) => { for (let i = s.indexOf(w); i >= 0; i = s.indexOf(w, i + 1)) { let e = i + w.length; if (s[e] === 's') e++; if ((i === 0 || !word.test(s[i - 1])) && (e >= s.length || !word.test(s[e]))) return i; } return -1; };
  const out: Early[] = [];
  for (const c of CONCEPTS) {
    const at = order.get(c.id)!, w = c.term.replace(/ \(.*\)/, '').toLowerCase();
    for (let i = 0; i < at; i++) for (const ask of [true, false]) { const p = find(ask ? T[i].A : T[i].R, w); if (p >= 0) out.push({ term: c.term, taught: LESSONS[at].id, used: T[i].id, text: (ask ? T[i].ask : T[i].read).slice(Math.max(0, p - 50), p + w.length + 45).trim(), ask }); }
  }
  return out;
}
if (process.argv[1]?.endsWith('early.ts')) { const by: Record<string, Early[]> = {}; for (const e of early()) if (process.argv[2] !== 'ask' || e.ask) (by[`${e.term} [${e.taught}]`] ??= []).push(e); for (const [k, v] of Object.entries(by)) console.log(`${k} <- ${v.length}: ${v.slice(0, 4).map(e => `${e.used}${e.ask ? '?' : ''} “${e.text}”`).join('  ')}`); console.log(Object.keys(by).length, 'words'); }
