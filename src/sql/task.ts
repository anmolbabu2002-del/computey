/** What a database lesson consists of: some tables, and questions whose answers are compared with the right ones. */
import type { Step } from '../studio/Guide';
import { Db, type Res, type Val, cmp, isNum } from './db';
export type Asked = { sql: string; res?: Res; err?: string; db: Db };
export type SqlStep = Step<Asked> & { sol: string };
export type SqlTask = { c: string; name: string; seed: string; steps: SqlStep[]; done: string };

const same = (a: Val, b: Val) => (isNum(a) && isNum(b) ? Math.abs(Number(a) - Number(b)) <= 1e-9 * Math.max(1, Math.abs(Number(b))) : a === b);
const row = (a: Val[], b: Val[]) => a.length === b.length && a.every((x, i) => same(x, b[i]));
const sorted = (r: Val[][]) => [...r].sort((x, y) => { for (let i = 0; i < x.length; i++) { const c = cmp(x[i], y[i]); if (c) return c; } return 0; });
/** Is it the same answer as this query gives? The order counts only when the task is about order. */
export const gives = (want: string, o: { order?: boolean; more?: (v: Asked) => string | null } = {}) => (v: Asked): string | null => {
  if (!v.res) return ''; if (!['select'].includes(v.res.kind)) return 'That changed something. Here we only want to ask: start with SELECT.';
  const w = v.db.one(want), r = v.res; if (r.cols.length !== w.cols.length) return r.cols.length > w.cols.length ? `That’s ${r.cols.length} columns. We only need ${w.cols.length}.` : `We need ${w.cols.length} columns: ${w.cols.join(', ')}.`;
  if (r.rows.length !== w.rows.length) return `That gives ${r.rows.length} row${r.rows.length === 1 ? '' : 's'}. ${r.rows.length > w.rows.length ? 'Fewer would be right.' : 'There should be more.'}`;
  if (!sorted(r.rows).every((x, i) => row(x, sorted(w.rows)[i]))) return 'The number of rows is right, but not what’s in them.'; if (o.order && !r.rows.every((x, i) => row(x, w.rows[i]))) return 'The right rows, but in the wrong order.'; return o.more?.(v) ?? null;
};
export const open = (k: SqlTask) => { const d = new Db(); d.exec(k.seed); return d; };
