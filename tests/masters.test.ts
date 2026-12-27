/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LESSON_BY_ID, WORLDS } from '../src/content';
import { check } from '../src/studio/check';
import { MASTERS, masterKey, sealOf } from '../src/studio/masters';
import { QUESTS } from '../src/studio/quests';

test('master tests: every world with code has one, and every solution passes', () => {
  assert.deepEqual(MASTERS.map(m => m.w), WORLDS.slice(2).map(w => w.id)); const ids = new Set(QUESTS.map(q => q.id));
  for (const m of MASTERS) {
    assert.equal(m.parts.length, 3); assert.ok(m.name.length <= 18, m.name);
    for (const p of m.parts) {
      const id = `${m.w}/${p.id}`; assert.ok(!ids.has(p.id), id); ids.add(p.id); assert.equal(p.start, '', id); assert.ok(p.name.length <= 24 && p.say.length <= 345, `${id}: ${p.say.length}`); assert.ok(p.hint.length >= 2 && p.tests.length >= 3 && p.learn.length >= 1, id);
      for (const l of p.learn) assert.ok(LESSON_BY_ID[l], `${id}: no lesson ${l}`); for (const l of p.sol.split('\n')) assert.ok(l.length <= 96, `${id}: long line ${l}`);
      const r = check(p, p.sol); assert.ok(!r.err && !r.say, `${id}: ${r.err?.text ?? r.say}`); for (const k of r.marks) assert.ok(k.ok, `${id} / ${k.name}: ${k.say}`);
      assert.ok(check(p, '').marks.every(k => !k.ok), `${id}: an empty page passes a test`);
    }
  }
});
test('seals: gold without peeking, silver with, nothing before all three', () => {
  const m = MASTERS[0], k = m.parts.map((_, i) => masterKey(m, i)), c: Record<string, true> = {}; assert.deepEqual(sealOf(m, c), { done: 0, seal: null }); c['quest:' + k[0]] = c['quest:' + k[1]] = true; assert.deepEqual(sealOf(m, c), { done: 2, seal: null }); c['quest:' + k[2]] = true; assert.equal(sealOf(m, c).seal, 'gold'); c['peek:' + k[1]] = true; assert.equal(sealOf(m, c).seal, 'silver');
});
