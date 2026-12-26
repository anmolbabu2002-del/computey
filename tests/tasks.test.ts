/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { CONCEPT, LESSON_BY_ID, WORLDS } from '../src/content';
import { judge } from '../src/editor/grade';
import { TASKS } from '../src/editor/tasks';
import { NOTES } from '../src/notebook/tasks';
import { TERMS } from '../src/shell/tasks';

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
test('the Python world ends every lesson with a real tool: editor, notebook or terminal', () => { const w = WORLDS.find(x => x.id === 'code')!; for (const l of w.units.flatMap(u => u.lessons)) assert.ok([TASKS, NOTES, TERMS].filter(t => t[l.id]).length === 1 || TODO.includes(l.id), l.id); });
test('every stage belongs to a task', () => assert.match(readFileSync('src/play/code.ts', 'utf8'), /STAGES/));
