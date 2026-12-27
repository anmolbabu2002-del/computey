import { AGENT } from './agent';
import { DIGITS } from './digits';
import { FILMS } from './films';
import { GPT } from './gpt';
import type { System } from './kit';
import { MAZE } from './maze';
import { NOISE } from './noise';
import { SEARCH } from './search';
import { SPAM } from './spam';
import { WATCH } from './watch';
export type { LiveKind, Stage, System } from './kit';
/** From the easiest to the hardest. */
export const SYSTEMS: System[] = [SPAM, FILMS, SEARCH, MAZE, WATCH, DIGITS, AGENT, NOISE, GPT];
export const SYSTEM: Record<string, System> = Object.fromEntries(SYSTEMS.map(s => [s.id, s]));
/** Where the files of a system live in the Studio. */
export const home = (s: System) => `apps/${s.id}/`;
/** The name under which a built part is remembered. */
export const partKey = (s: System, i: number) => `${s.id}/${s.stages[i].file}`;
/** How many stages are done: the first one that is missing is the open one. */
export const reached = (s: System, chests: Record<string, true>) => { let i = 0; while (i < s.stages.length && chests['quest:' + partKey(s, i)]) i++; return i; };
