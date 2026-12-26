/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Doc, accept, comment, complete, fresh, nextHole, partner, put, redo, remember, tab, typed, undo, untab } from '../src/editor/edit';

/** `|` marks the caret, `«»` a selection. */
const doc = (s: string): Doc => { const a = s.search(/[|«]/), one = s[a] === '|'; const t = s.replace(/[|«»]/g, ''); return { t, s: { a, b: one ? a : s.indexOf('»') - 1 } }; };
const show = (d: Doc) => (d.s.a === d.s.b ? d.t.slice(0, d.s.a) + '|' + d.t.slice(d.s.a) : `${d.t.slice(0, d.s.a)}«${d.t.slice(d.s.a, d.s.b)}»${d.t.slice(d.s.b)}`);
const keys = (s: string, x: string) => show([...x].reduce((d, c) => put(d, c), doc(s)));
const back = (s: string) => { const d = doc(s), a = d.s.a === d.s.b ? d.s.a - 1 : d.s.a; return show(typed(d.t, d.t.slice(0, a) + d.t.slice(d.s.b), d.s)); };

test('typing a whole program by hand gives exactly that program', () => {
  assert.equal(keys('|', 'def f(n):\nif n > 1:\nreturn n * f(n - 1)\nreturn 1\nprint(f(5))'), 'def f(n):\n    if n > 1:\n        return n * f(n - 1)\n    return 1\nprint(f(5))|');
  assert.equal(keys('|', 'x = [1, 2]\nprint("hi", x[0])'), 'x = [1, 2]\nprint("hi", x[0])|');
  assert.equal(keys('|', "print(f'{a}')"), "print(f'{a}')|");
  assert.equal(keys('|', 'd = {"a": 1}'), 'd = {"a": 1}|');
  assert.equal(keys('|', '"""doc"""'), '"""doc"""|');
});
test('new lines know how deep they are', () => {
  assert.equal(keys('for x in y:|', '\n'), 'for x in y:\n    |');
  assert.equal(keys('for x in y:  # go|', '\n'), 'for x in y:  # go\n    |');
  assert.equal(keys('    return 3|', '\n'), '    return 3\n|');
  assert.equal(keys('f(|)', '\n'), 'f(\n    |\n)');
  assert.equal(keys('d = {"a": 1|}', '\n'), 'd = {"a": 1\n|}');
  assert.equal(keys('    x = 1|', '\n'), '    x = 1\n    |');
});
test('empty lines stay empty, and closing brackets are never doubled', () => {
  assert.equal(keys('    x = 1|', '\n\ny'), '    x = 1\n\n    y|');
  assert.equal(keys('|', 'd = f({\n1,\n})\nx'), 'd = f({\n    1,\n})\nx|');
  assert.equal(keys('|', 'a = [\n1\n]'), 'a = [\n    1\n]|');
});
test('else, elif and except step back by themselves', () => {
  assert.equal(keys('for i in x:\n    if a:\n        b\n    else|', ':'), 'for i in x:\n    if a:\n        b\n    else:|');
  assert.equal(keys('|', 'for c in s:\nif a:\nreturn 1\nelif b:\nreturn 2\nelse:\nc'), 'for c in s:\n    if a:\n        return 1\n    elif b:\n        return 2\n    else:\n        c|');
  assert.equal(keys('if a:\n    b\n    else|', ':'), 'if a:\n    b\nelse:|');
  assert.equal(keys('for i in x:\n    if a:\n        b\n        elif c|', ':'), 'for i in x:\n    if a:\n        b\n    elif c:|');
  assert.equal(keys('try:\n    b\n    except ValueError|', ':'), 'try:\n    b\nexcept ValueError:|');
  assert.equal(keys('x = a if b else|', ':'), 'x = a if b else:|');
});
test('brackets and quotes come in pairs', () => {
  assert.equal(keys('|', '('), '(|)'); assert.equal(keys('(|)', ')'), '()|'); assert.equal(back('(|)'), '|');
  assert.equal(keys('|x', '('), '(|x'); assert.equal(keys('«abc»', '('), '(«abc»)'); assert.equal(keys('«abc»', '"'), '"«abc»"');
  assert.equal(keys('# don|', "'"), "# don'|"); assert.equal(keys('"don|"', "'"), '"don\'|"');
  assert.equal(keys('((1)|', ')'), '((1))|');
});
test('backspace jumps a whole indent, and only there', () => {
  assert.equal(back('        |x'), '    |x'); assert.equal(back('    |'), '|'); assert.equal(back('a    |'), 'a   |'); assert.equal(back('   |'), '  |'); assert.equal(back('a«bc»d'), 'a|d');
});
test('phone keyboards get tidied up', () => {
  assert.equal(show(typed('', 'print(“hi”)', { a: 0, b: 0 })), 'print("hi")|');
  assert.equal(show(typed('x = ab', 'x = abc', { a: 6, b: 6 })), 'x = abc|');
  assert.equal(show(typed('prnt', 'print', null)), 'pri|nt');
});
test('tab, untab and comment work on whole blocks', () => {
  assert.equal(show(tab(doc('ab|'))), 'ab  |'); assert.equal(show(tab(doc('«a\nb»\nc'))), '    «a\n    b»\nc'); assert.equal(show(untab(doc('    «a\n    b»'))), '«a\nb»');
  assert.equal(show(comment(doc('x =| 1'))), '# x =| 1'); assert.equal(show(comment(doc('# x =| 1'))), 'x =| 1');
});
test('completions know your own names first', () => {
  const w = (s: string, lib = {}) => complete(doc(s), lib).map(h => h.w);
  assert.equal(w('price = 3\npr|')[0], 'price'); assert.ok(w('pr|').includes('print')); assert.deepEqual(w('x = "pr|"'), []); assert.deepEqual(w('# pr|'), []);
  assert.deepEqual(w('import numpy as np\nnp.ar|', { np: ['array', 'arange', 'zeros'] }), ['array', 'arange']); assert.ok(w('xs.ap|').includes('append')); assert.deepEqual(w('x = 3.|'), []);
  assert.equal(show(accept(doc('pri|'), { w: 'print', k: 'fn' })), 'print(|)'); assert.equal(show(accept(doc('ret|'), { w: 'return', k: 'kw' })), 'return |'); assert.equal(show(accept(doc('a = pri|'), { w: 'price', k: 'mine' })), 'a = price|');
});
test('undo and redo walk through the same steps', () => {
  let h = fresh(), d = doc('|'), t = 0; const go = (n: Doc) => { h = remember(h, d, n, t += 100); d = n; };
  for (const c of 'ab') go(put(d, c)); go(put(d, '\n')); go(put(d, 'c')); assert.equal(d.t, 'ab\nc');
  [h, d] = undo(h, d); assert.equal(d.t, 'ab\n'); [h, d] = undo(h, d); assert.equal(d.t, 'ab'); [h, d] = undo(h, d); assert.equal(d.t, ''); [h, d] = undo(h, d); assert.equal(d.t, '');
  [h, d] = redo(h, d); [h, d] = redo(h, d); [h, d] = redo(h, d); assert.equal(d.t, 'ab\nc');
});
test('holes and matching brackets are found', () => {
  assert.equal(show(nextHole(doc('|x = ____(____)'))!), 'x = «____»(____)'); assert.equal(show(nextHole(doc('x = int|(____)'))!), 'x = int(«____»)'); assert.equal(nextHole(doc('|x')), null);
  assert.deepEqual(partner('f(a[1])', 7), [1, 6]); assert.deepEqual(partner('f(a[1])', 2), [1, 6]); assert.equal(partner('f(")")', 4), null);
});
