/** Writes bench.json, systems.json and masters.json: what to type in every notebook, terminal and database lesson, and in every part of a system. Run with: npx tsx e2e/bench.ts [folder] */
import { MASTERS } from '../src/studio/masters';
import { writeFileSync } from 'node:fs';
import { RUN_ALL } from '../src/notebook/task';
import { NOTES } from '../src/notebook/tasks';
import { Shell } from '../src/shell/shell';
import { TERMS } from '../src/shell/tasks';
import { SQLS } from '../src/sql/tasks';
import { SYSTEMS } from '../src/studio/systems';
const out: Record<string, unknown> = {};
for (const [id, k] of Object.entries(NOTES)) out[id] = { kind: 'nb', ideas: [...new Set(k.steps.map(s => s.c ?? k.c))], steps: k.steps.map(s => ({ restart: s.restart, all: s.sol === RUN_ALL, cell: typeof s.sol === 'number' ? s.sol : undefined, sol: s.sol })) };
for (const [id, k] of Object.entries(TERMS)) {
  const sh = new Shell({ files: { ...k.files }, dirs: k.dirs, git: {} }); sh.hosts = k.hosts ?? {}; if (k.cwd) sh.cwd = k.cwd; k.before?.forEach(c => sh.run(c));
  out[id] = { kind: 'term', ideas: [...new Set(k.steps.map(s => s.c ?? k.c))], steps: k.steps.map(s => { const was = { ...sh.files }; s.edit?.(sh.files); const files = Object.fromEntries(Object.keys(sh.files).filter(f => sh.files[f] !== was[f]).map(f => [sh.cwd && f.startsWith(sh.cwd + '/') ? f.slice(sh.cwd.length + 1) : f, sh.files[f]])), solved = !!s.edit && s.test({ cmd: '', out: '', code: 0, sh, saved: '*' }) === null; if (!solved) s.sol.forEach(c => sh.run(c)); return { files, cmds: solved ? [] : s.sol }; }) };
}
for (const [id, k] of Object.entries(SQLS)) out[id] = { kind: 'sql', ideas: [...new Set(k.steps.map(s => s.c ?? k.c))], steps: k.steps.map(s => ({ sol: s.sol })) };
writeFileSync((process.argv[2] ?? 'e2e') + '/bench.json', JSON.stringify(out));
writeFileSync((process.argv[2] ?? 'e2e') + '/systems.json', JSON.stringify(Object.fromEntries(SYSTEMS.map(x => [x.id, x.stages.map(p => ({ file: p.file, sol: p.sol }))]))));
writeFileSync((process.argv[2] ?? 'e2e') + '/masters.json', JSON.stringify(MASTERS.map(m => ({ w: m.w, parts: m.parts.map(p => ({ id: p.id, sol: p.sol })) }))));
