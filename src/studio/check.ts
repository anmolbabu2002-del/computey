/** Runs a quest's tests against your code, one by one, and tells what went wrong in plain words. */
import { explain } from '../editor/grade';
import { run } from '../py/run';
import { HELPERS, type Quest } from './quests';
export type Mark = { name: string; ok: boolean; say?: string };
export type Report = { marks: Mark[]; err?: { type: string; msg: string; line: number; text: string }; say?: string; out: string };
const inset = (s: string) => s.split('\n').map(l => '    ' + l).join('\n');
export function check(q: Quest, src: string): Report {
  const plain = src.replace(/#.*$/gm, ''), first = run(src, { ms: 4000, limit: 2e6 }); if (first.err) return { marks: q.tests.map(([name]) => ({ name, ok: false })), err: first.err, say: explain(first.err.type, first.err.msg, src.split('\n')[first.err.line - 1] ?? ''), out: first.out };
  for (const [re, say] of q.must ?? []) if (!re.test(plain)) return { marks: q.tests.map(([name]) => ({ name, ok: false })), say, out: first.out };
  const marks = q.tests.map(([name, code]): Mark => {
    const r = run(`${src}\n${HELPERS}\ndef __check():\n${inset(code)}\n__check()\n`, { ms: 9000, limit: 9e6 }); if (!r.err) return { name, ok: true }; const { type, msg } = r.err, last = msg.length > 150 ? msg.slice(0, 147) + '…' : msg;
    return { name, ok: false, say: type === 'AssertionError' ? (last ? (/^[a-z].* /i.test(last) && !/^[[({]/.test(last) ? last : `I got ${last}`) : 'That’s not the right answer yet.') : type === 'Timeout' ? 'This takes for ever. Is there an endless loop?' : type === 'TypeError' && /NoneType/.test(msg) ? 'Your function gives back nothing. Is there a return?' : `${type}: ${last}` };
  });
  return { marks, out: first.out };
}
