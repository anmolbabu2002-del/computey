/** What follows after the game: a program in the editor, a notebook, a terminal, or a database. All of them are the real thing. */
import type { Task } from '../editor/Coder';
import { TASKS } from '../editor/tasks';
import type { NbTask } from '../notebook/task';
import { NOTES } from '../notebook/tasks';
import type { TermTask } from '../shell/task';
import { TERMS } from '../shell/tasks';
import type { SqlTask } from '../sql/task';
import { SQLS } from '../sql/tasks';
import { type Pic, Line, Rooms, TanksNow, Valley } from './w03/live';
import { CAMP_STAGES } from './w03/write';

export type Act = { code: Task } | { nb: NbTask } | { term: TermTask; pic?: Pic } | { sql: SqlTask };
const STAGES = { ...CAMP_STAGES }, PICS: Record<string, Pic> = { 'code/the-terminal': Rooms, 'code/programs-with-settings': Valley, 'code/git-save-points': Line, 'code/branches-and-teams': Line, 'code/a-box-for-every-project': TanksNow };
const each = <T, R>(o: Record<string, T>, f: (t: T, id: string) => R) => Object.fromEntries(Object.entries(o).map(([id, t]) => [id, f(t, id)])) as Record<string, R>;
export const ACT: Record<string, Act> = { ...each(TASKS, (t, id): Act => ({ code: { ...t, ...STAGES[id] } })), ...each(NOTES, (nb): Act => ({ nb })), ...each(TERMS, (term, id): Act => ({ term, pic: PICS[id] })), ...each(SQLS, (sql): Act => ({ sql })) };
