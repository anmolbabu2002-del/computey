/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WORLDS } from '../src/content';
import { check } from '../src/studio/check';
import { QUESTS } from '../src/studio/quests';

test('quests: every solution passes all its tests, and no starting code does', () => {
  assert.ok(QUESTS.length >= 40); assert.equal(new Set(QUESTS.map(q => q.id)).size, QUESTS.length);
  for (const q of QUESTS) {
    assert.ok(WORLDS.some(w => w.id === q.w), q.id); assert.ok(q.name.length <= 24 && q.say.length <= 330, `${q.id}: ${q.say.length}`); assert.ok(q.hint.length >= 2 && q.tests.length >= 2, q.id);
    const r = check(q, q.sol); assert.ok(!r.err && !r.say, `${q.id}: ${r.err?.text ?? r.say}`); for (const m of r.marks) assert.ok(m.ok, `${q.id} / ${m.name}: ${m.say}`);
    assert.ok(check(q, q.start.replace(/^( +)$/gm, '$1pass')).marks.some(m => !m.ok), `${q.id} is solved from the start`); for (const l of q.sol.split('\n')) assert.ok(l.length <= 96, `${q.id}: long line ${l}`);
  }
});
