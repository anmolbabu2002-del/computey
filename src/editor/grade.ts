/** Decides whether typed code is right. It runs the program whenever it can, so any solution that works counts. */
import { type JS, allJS } from '../py/js';
import type { Fig } from '../py/plt';
import { run } from '../py/run';
import { HOLE } from './edit';

/** Code without the things Python doesn't care about: spaces, comments, the kind of quote. */
export const tokens = (s: string) => (s.replace(/#.*$/gm, '').match(/[frb]*"[^"\n]*"|[frb]*'[^'\n]*'|\d+(?:\.\d*)?(?:e[+-]?\d+)?|[A-Za-z_]\w*|\*\*|\/\/|[=!<>+\-*/%@]=|->|\S/g) ?? []).map(t => t.replace(/^([frb]*)'(.*)'$/, '$1"$2"'));
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const PARTS = /\[\[(.*?)\]\]/g;
export const solution = (src: string) => src.replace(PARTS, '$1');
export const answers = (src: string) => [...src.matchAll(PARTS)].map(m => m[1]);
export const holes = (src: string) => src.replace(PARTS, HOLE);
export const unfilled = (t: string) => t.includes(HOLE);
const see = (s: string) => { const r = run(s, { ms: 4000, limit: 80000 }); return { ok: !r.err, out: r.out.trim(), plots: JSON.stringify(r.py.figs), vars: Object.entries(r.vars).map(([k, v]) => { try { return k + '=' + r.py.repr(v).replace(/0x[0-9a-f]+/g, ''); } catch { return k; } }).join('\n') }; };
/** What somebody typed into each hole, or null if the code around the holes was changed. */
export function filled(src: string, t: string): string[] | null {
  const ps = src.split(PARTS).filter((_, i) => i % 2 === 0), esc = (p: string) => (/^ +$/.test(p) ? ' +' : '') || p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, ' *').replace(/['"]/g, '[\'"]'), m = t.replace(/[ \t]+$/gm, '').match(new RegExp('^\\s*' + ps.map(esc).join('([\\s\\S]*?)').replace(/\\?\n/g, '\\n') + '\\s*$'));
  return m ? m.slice(1).map(x => x.trim()) : null;
}
/** Holes: right if the words match, or if the finished program does the same thing. */
export function gradeHoles(src: string, no: string[], t: string): boolean {
  const sol = solution(src); if (same(tokens(sol), tokens(t))) return true; if (unfilled(t)) return false;
  const f = filled(src, t); if (!f || f.some(x => !x || no.some(n => same(tokens(n), tokens(x))))) return false;
  const a = see(sol); if (!a.ok) return false; const b = see(t); return b.ok && a.out === b.out && a.plots === b.plots && (a.out !== '' || a.plots !== '[]' || a.vars === b.vars);
}
/** Friendly words for the errors everybody meets. */
export function explain(type: string, msg: string, line: string): string {
  const n = msg.match(/'([^']+)'/)?.[1];
  if (type === 'NameError' && /^_+$/.test(n ?? '')) return 'There’s still a gap in this line. Tap it and write what belongs there!';
  if (type === 'NameError') return /^(Print|PRINT|Len|For|If|true|false|none)$/.test(n ?? '') ? `Python cares about capitals: write ${({ true: 'True', false: 'False', none: 'None' } as Record<string, string>)[n!] ?? n!.toLowerCase()}.` : `Python doesn’t know ${n ? `“${n}”` : 'that name'}. A typo? Or text without quotes?`;
  if (type === 'IndentationError') return /expected an indented/.test(msg) ? 'The line after a colon has to move in by 4 spaces.' : 'The spaces at the start of this line don’t fit the lines around it.';
  if (type === 'SyntaxError') { if (/never closed|EOF|unexpected end/i.test(msg)) return 'A bracket is still open. Find its partner!'; if (/unterminated|string literal/i.test(msg)) return 'A quote is missing at the end of this text.'; if (/expected ':'/.test(msg) || (/^\s*(if|for|while|def|class|else|elif|try|except)\b/.test(line) && !/:\s*(#.*)?$/.test(line))) return 'A colon : is missing at the end of this line.'; if (/^\s*(if|while|elif)\b[^=]*[^=!<>]=[^=]/.test(line)) return 'Use == to compare. A single = stores something.'; return 'Python can’t read this line. Look for a missing sign.'; }
  if (type === 'TypeError') return /concatenate|unsupported operand/.test(msg) ? 'You’re mixing text and numbers. int() or str() can help.' : /argument/.test(msg) ? 'Too many or too few values between the brackets.' : /not callable/.test(msg) ? 'Something that isn’t a function got round brackets.' : 'This doesn’t work with that type of value.';
  if (type === 'IndexError') return 'You asked for a place that doesn’t exist. Counting starts at 0!';
  if (type === 'KeyError') return 'That key isn’t in the dictionary.';
  if (type === 'ZeroDivisionError') return 'Nothing can be divided by 0.';
  if (type === 'AttributeError') return 'That thing doesn’t have a part with this name. A typo after the dot?';
  if (type === 'ValueError') return /shape|broadcast|align/.test(msg) ? 'The shapes don’t fit together.' : 'Right type, but a value that doesn’t work here.';
  if (type === 'Timeout') return 'This runs for ever. Does your loop ever stop?';
  if (type === 'ModuleNotFoundError') return 'That library isn’t built into this app. NumPy, pandas and Matplotlib are!';
  if (type === 'UnboundLocalError') return 'This name is used in the function before it gets a value.';
  return 'Read the last line of the error: it says what went wrong.';
}

// ------------------------------------------------------------------ whole programs
/** `want`: what it must print. `probe`: hidden lines run after the learner's code; everything they print must be True. `must`: pieces that have to be there. */
export type Job = { start: string; sol: string; want?: string; probe?: string; must?: [RegExp, string][]; vary?: { put: [RegExp, string]; want: string }[]; files?: Record<string, string>; steps?: number; same?: string[]; test?: (v: { vars: Record<string, JS>; out: string; figs: Fig[]; src: string }) => string | null };
/** Equal, with a little room for rounding. */
export const close = (a: JS | undefined, b: JS | undefined): boolean => (typeof a === 'number' && typeof b === 'number' ? Object.is(a, b) || Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)) : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => close(x, b[i])) : a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b) ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => close((a as any)[k], (b as any)[k])) : a === b);
/** A job with its words: the task, the praise, two or more hints and the idea it practises. */
export type Exam = Job & { c: string; say: string; done: string; hint: string[]; name?: string };
export type Verdict = { ok: boolean; say?: string; out: string; err?: { type: string; msg: string; line: number; text: string } };
const clean = (s: string) => s.replace(/[ \t]+$/gm, '').trim();
export function judge(j: Job, src: string): Verdict {
  const opt = { ms: 8000, limit: 300000, files: j.files }, r = run(src, opt), out = r.out;
  if (r.err) return { ok: false, out, err: r.err, say: explain(r.err.type, r.err.msg, src.split('\n')[r.err.line - 1] ?? '') };
  const no = (say: string): Verdict => ({ ok: false, out, say });
  for (const [re, say] of j.must ?? []) if (!re.test(src.replace(/#.*$/gm, ''))) return no(say);
  if (j.want !== undefined && clean(out) !== clean(j.want)) return no(!out.trim() ? 'It ran, but nothing was printed.' : clean(out).toLowerCase() === clean(j.want).toLowerCase() ? 'So close! Check the capital letters.' : clean(out).replace(/\s/g, '') === clean(j.want).replace(/\s/g, '') ? 'So close! Check the spaces and lines.' : `It should print ${clean(j.want).includes('\n') ? clean(j.want).split('\n').join(' ↵ ') : clean(j.want)}`);
  if (j.same) { const a = allJS(r.py, r.vars), s = run(j.sol, opt), b = allJS(s.py, s.vars); for (const k of j.same) if (!(k in a)) return no(`I’m looking for something called ${k}.`); else if (!close(a[k], b[k])) return no(`${k} exists, but it holds something else than it should.`); }
  if (j.test) { const m = j.test({ vars: allJS(r.py, r.vars), out: out.trim(), figs: r.py.figs, src }); if (m) return no(m); }
  if (j.steps && r.py.n > j.steps) return no(`It works, but it took ${r.py.n.toLocaleString('en')} steps. Fewer than ${j.steps.toLocaleString('en')}, please!`);
  if (j.probe) { const p = run(src + '\n' + j.probe, opt), add = p.out.slice(out.length).trim().split('\n'); if (p.err) return { ok: false, out, say: p.err.type === 'NameError' ? `Something is missing: ${p.err.msg}.` : `My secret test says ${p.err.type}: ${p.err.msg}` }; const bad = add.find(l => l.trim() !== 'True'); if (bad !== undefined) return no(bad === 'False' ? 'It runs, but my secret test gets another result.' : bad); }
  for (const v of j.vary ?? []) { const p = run(src.replace(v.put[0], v.put[1]), opt); if (p.err || clean(p.out) !== v.want) return no(`With ${v.put[1].trim()} it should print ${v.want}.`); }
  return { ok: true, out };
}
