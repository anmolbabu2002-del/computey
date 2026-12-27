/** The 1% rule, checked by machine: small steps, nothing asked before it was taught, no answer that gives itself away. */
/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { early } from '../scripts/early';
import { LESSONS, WORLDS } from '../src/content';

/** Lessons from the first nine worlds whose own game brings in the ideas one scene at a time. New lessons get at most four. */
test('no lesson brings more than four new ideas, or six in a hand-made game', () => {
  const late = new Set(WORLDS.slice(9).map(w => w.id));
  assert.deepEqual(LESSONS.filter(l => l.concepts.length > (late.has(l.id.split('/')[0]) ? 4 : 6)).map(l => `${l.id}: ${l.concepts.length}`), []);
});
/** Reviewed by hand: everyday words (“list”, “mean”, “model”), a look ahead in an explanation, or a word that the question itself explains. */
const OK = new Set(readFileSync('tests/teasers.txt', 'utf8').split('\n').filter(l => l && !l.startsWith('#')));
test('no question needs a word that is taught later', () => {
  const now = [...new Set(early().filter(e => e.ask).map(e => `${e.term} | ${e.used}`))];
  assert.deepEqual(now.filter(x => !OK.has(x)), [], 'Explain the word, or teach it first. If it is only a teaser or an everyday word, add it to tests/teasers.txt');
});
test('the right answer is not simply the longest one', () => {
  const mc = LESSONS.flatMap(l => l.steps.flatMap(s => (s.k === 'mc' && s.a.length > 2 ? [{ id: l.id, q: s.q, a: s.a.map(x => x.length) }] : [])));
  const loud = mc.filter(({ a }) => { const m = Math.max(...a.slice(1)); return a[0] > m * 1.35 && a[0] - m >= 7; }); assert.deepEqual(loud.map(x => `${x.id}: ${x.q}`), []);
  assert.ok(mc.filter(({ a }) => a.slice(1).every(n => n < a[0])).length / mc.length < .5);
});
