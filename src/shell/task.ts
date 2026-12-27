/** What a terminal lesson consists of: some files, and steps that look at what your commands really did. */
import type { Files } from '../py/path';
import type { Step } from '../studio/Guide';
import { type Repo, state, tip } from './git';
import type { Host, Shell } from './shell';
export type Typed = { cmd: string; out: string; code: number; sh: Shell; saved?: string };
/** `sol` is a list of commands that solve the step (used by "Show me how" and by the tests). `edit` changes a file first, as if by hand. */
export type TermStep = Step<Typed> & { sol: string[]; edit?: (f: Files) => void };
export type TermTask = { c: string; name: string; files?: Files; dirs?: string[]; cwd?: string; hosts?: Record<string, Host>; hello?: string; before?: string[]; steps: TermStep[]; done: string };
export const has = (sh: Shell, p: string) => p in sh.files, folder = (sh: Shell, p: string) => sh.dirs.has(p) || Object.keys(sh.files).some(k => k.startsWith(p + '/'));
export const repo = (sh: Shell): Repo | undefined => sh.repoAt()?.r, commits = (sh: Shell) => { const r = repo(sh); let n = 0, c = r && tip(r); while (r && c) { n++; c = r.commits[c].up[0]; } return n; };
export const changed = (sh: Shell) => { const q = sh.repoAt(); return q ? state(q.r, sh.view(q.root)) : { staged: [], work: [], fresh: [] }; };
/** Did you use this command (also when it is part of a longer line)? */
export const used = (v: Typed, rx: RegExp) => rx.test(v.cmd);
