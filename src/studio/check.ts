/** Runs a quest's tests against your code, one by one, and tells what went wrong in plain words. */
import { explain } from '../editor/grade';
import { run } from '../py/run';
import { HELPERS } from './quests';
/** What can be checked. `files` are other programs next to this one that it may import. */
export type Job = { tests: [string, string][]; must?: [RegExp, string][]; files?: Record<string, string>; file?: string };
export type Mark = { name: string; ok: boolean; say?: string };
export type Report = { marks: Mark[]; err?: { type: string; msg: string; line: number; text: string }; say?: string; out: string };
const inset = (s: string) => s.split('\n').map(l => '    ' + l).join('\n');
type First = Pick<Report, 'err' | 'say' | 'out'>;
/** Does the program run at all, and does it keep the rules? No `say` and no `err` means: go on with the tests. */
export function start(q: Job, src: string): First {
  const plain = src.replace(/#.*$/gm, ''), r = run(src, { ms: 15000, limit: 1e6, files: q.files, name: q.file }); if (r.err) return { err: r.err, say: explain(r.err.type, r.err.msg, src.split('\n')[r.err.line - 1] ?? ''), out: r.out };
  for (const [re, say] of q.must ?? []) if (!re.test(plain)) return { say, out: r.out }; return { out: r.out };
}
/** One hidden test. */
export function test(q: Job, src: string, i: number): Mark {
  const [name, code] = q.tests[i], r = run(`${src}\n${HELPERS}\ndef __check():\n${inset(code)}\n__check()\n`, { ms: 25000, limit: 3e6, files: q.files, name: q.file }); if (!r.err) return { name, ok: true }; const { type, msg } = r.err, last = msg.length > 150 ? msg.slice(0, 147) + '…' : msg;
  return { name, ok: false, say: type === 'AssertionError' ? (last ? (/^[a-z].* /i.test(last) && !/^[[({]/.test(last) ? last : `I got ${last}`) : 'That’s not the right answer yet.') : type === 'Timeout' ? 'This takes for ever. Is there an endless loop?' : type === 'TypeError' && /NoneType/.test(msg) ? 'Your function gives back nothing. Is there a return?' : `${type}: ${last}` };
}
export function check(q: Job, src: string): Report {
  const f = start(q, src), stop = !!(f.err || f.say); return { ...f, marks: q.tests.map((t, i) => (stop ? { name: t[0], ok: false } : test(q, src, i))) };
}
