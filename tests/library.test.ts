import assert from 'node:assert/strict';
import test from 'node:test';
import { WORLDS } from '../src/content';
import { KINDS, LIBRARY } from '../src/content/library';
import { PAPERS } from '../src/content/resources';

test('every world has a shelf with something easy on the first shelves', () => {
  for (const w of WORLDS) { const n = LIBRARY.filter(r => r.w === w.id).length; assert.ok(n >= 3 && n <= 8, `${w.id}: ${n}`); }
  assert.ok(LIBRARY.every(r => WORLDS.some(w => w.id === r.w) && KINDS[r.k]));
});
test('names are unique and short enough for the back of a book', () => {
  assert.equal(new Set(LIBRARY.map(r => r.id)).size, LIBRARY.length); assert.equal(new Set(LIBRARY.map(r => r.url)).size, LIBRARY.length);
  for (const r of LIBRARY) { assert.ok(r.spine.length <= 23, r.spine); assert.ok(r.why.length <= 125, r.t + ' ' + r.why.length); assert.ok(r.t.length <= 60, r.t); assert.ok(r.by.length <= 60, r.by); }
});
test('links are real addresses', () => { for (const r of [...LIBRARY, ...PAPERS]) { const u = new URL(r.url); assert.ok(u.protocol === 'https:' || ['neuralnetworksanddeeplearning.com', 'incompleteideas.net'].includes(u.hostname), r.url); } });
