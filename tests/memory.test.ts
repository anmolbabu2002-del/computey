/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mem, dueAt, firstMemory, isDue, recall, review, stage } from '../src/engine/memory';
import { DAY } from '../src/engine/util';

const T0 = Date.UTC(2026, 0, 5, 12);

test('recall starts at 100%, falls with time and is 90% when a review is due', () => {
  const m = firstMemory(3, T0);
  assert.equal(recall(m, T0), 1);
  assert.ok(Math.abs(recall(m, dueAt(m)) - 0.9) < 1e-9);
  let last = 1;
  for (let d = 1; d < 400; d += 7) { const r = recall(m, T0 + d * DAY); assert.ok(r < last && r > 0); last = r; }
  assert.equal(isDue(m, T0 + DAY), false);
  assert.equal(isDue(m, dueAt(m) + 1), true);
});

test('a better first answer gives a longer first interval', () => {
  const s = ([1, 2, 3, 4] as const).map(g => firstMemory(g, T0).s);
  assert.deepEqual([...s].sort((a, b) => a - b), s);
});

test('recalling on time stretches the interval every time, up to a year', () => {
  let m: Mem = firstMemory(3, T0), now = T0; const gaps: number[] = [];
  for (let i = 0; i < 9; i++) { now = dueAt(m); m = review(m, 3, now); gaps.push(m.s); }
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] >= gaps[i - 1]);
  assert.ok(gaps[0] > 6 && gaps.at(-1)! <= 365);
  assert.equal(stage(m), 4);
});

test('forgetting shortens the interval but keeps a trace', () => {
  let m = firstMemory(3, T0); for (let i = 0; i < 4; i++) m = review(m, 3, dueAt(m));
  const lapse = review(m, 1, dueAt(m));
  assert.ok(lapse.s < m.s / 3 && lapse.s >= .2);
  assert.ok(lapse.d > m.d);
  assert.equal(lapse.lapses, m.lapses + 1);
});

test('cramming on one day cannot fake long-term memory', () => {
  let m = firstMemory(3, T0); for (let i = 1; i <= 40; i++) m = review(m, 4, T0 + i * 60000);
  assert.ok(m.s <= 6.01, `stability after cramming: ${m.s}`);
  let spaced = firstMemory(3, T0); for (let i = 0; i < 3; i++) spaced = review(spaced, 3, dueAt(spaced));
  assert.ok(spaced.s > m.s * 3);
});

test('an easy late success is worth more than an early one', () => {
  const m = firstMemory(3, T0);
  assert.ok(review(m, 3, T0 + 6 * DAY).s > review(m, 3, T0 + 1 * DAY).s);
});
