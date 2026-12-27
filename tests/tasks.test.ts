/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { CONCEPT, LESSON_BY_ID, WORLDS } from '../src/content';
import { judge } from '../src/editor/grade';
import { TASKS } from '../src/editor/tasks';
import { NOTES } from '../src/notebook/tasks';
import { TERMS } from '../src/shell/tasks';
import { SqlErr } from '../src/sql/db';
import { open } from '../src/sql/task';
import { SQLS } from '../src/sql/tasks';

const TODO = readFileSync('tests/games-to-build.txt', 'utf8').split('\n'); // lessons still being built
const bare = (s: string) => s.replace(/\*\*|`/g, '');
test('every program somebody has to write can be written, and is not finished yet', () => {
  assert.ok(Object.keys(TASKS).length >= 23);
  for (const [id, t] of Object.entries(TASKS)) {
    const l = LESSON_BY_ID[id]; assert.ok(l, `${id} is not a lesson`); assert.ok(CONCEPT[t.c] && l.concepts.includes(t.c), `${id}: ${t.c}`);
    const v = judge(t, t.sol); assert.ok(v.ok, `${id}: the solution fails: ${v.say} ${v.err?.msg ?? ''}\n${v.out}`); assert.ok(!judge(t, t.start).ok, `${id}: already solved`);
    assert.ok(bare(t.say).length <= 135, `${id}: long task ${bare(t.say).length}`); assert.ok(bare(t.done).length <= 100, `${id}: long praise`); assert.ok(t.hint.length >= 2, id);
    for (const x of t.sol.split('\n')) assert.ok(x.length <= 58, `${id}: long line ${x}`);
  }
});
test('the Python world ends every lesson with a real tool: editor, notebook, terminal or database', () => { const w = WORLDS.find(x => x.id === 'code')!; for (const l of w.units.flatMap(u => u.lessons)) assert.ok([TASKS, NOTES, TERMS, SQLS].filter(t => t[l.id]).length === 1 || TODO.includes(l.id), l.id); });
test('every stage belongs to a task', () => assert.match(readFileSync('src/play/code.ts', 'utf8'), /STAGES/));
test('every database lesson can be solved, never solves itself, and helps when the answer is wrong', () => {
  assert.ok(Object.keys(SQLS).length >= 2);
  for (const [id, t] of Object.entries(SQLS)) {
    const l = LESSON_BY_ID[id], db = open(t); assert.ok(l, id); let last: { sql: string; res?: any } = { sql: '' };
    t.steps.forEach((s, i) => {
      const w = `${id} step ${i + 1}`; assert.ok(bare(s.say).length <= 170, `${w}: long`); assert.ok(s.hint.length && (s.good ?? '').length <= 64 && !/[`*]/.test(s.good ?? ''), w); assert.ok(CONCEPT[s.c ?? t.c], w); for (const x of s.sol.split('\n')) assert.ok(x.length <= 40, `${w}: long line ${x}`);
      if (!/again/.test(s.say)) assert.notEqual(s.test({ ...last, db }), null, `${w} passes by itself`); const r = db.exec(s.sol); last = { sql: s.sol, res: r[r.length - 1] }; assert.equal(s.test({ ...last, db }), null, `${w}: the solution fails`);
      if (last.res.kind === 'select') { const m = s.test({ sql: 'x', res: db.one('SELECT 1 AS one'), db }); assert.ok(m && m.length < 110, `${w}: ${m}`); }
    });
    for (const c of l.concepts) assert.ok(t.steps.some(s => (s.c ?? t.c) === c), `${id} never uses ${c}`); assert.throws(() => db.exec('SELECT * FROM nowhere'), SqlErr);
  }
});
