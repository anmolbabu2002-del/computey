/** Lessons that end with a program you write yourself, together with their stages. */
import type { Task } from '../editor/Coder';
import { TASKS } from '../editor/tasks';
import { CAMP_STAGES } from './w03/write';

const STAGES = { ...CAMP_STAGES };
export const CODE: Record<string, Task> = Object.fromEntries(Object.entries(TASKS).map(([id, t]) => [id, { ...t, ...STAGES[id] }]));
