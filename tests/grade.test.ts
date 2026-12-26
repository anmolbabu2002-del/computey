/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LESSONS } from '../src/content';
import { answers, explain, filled, gradeHoles, holes, judge, solution, tokens, unfilled } from '../src/editor/grade';

const ALL = LESSONS.flatMap(l => l.steps.flatMap(s => (s.k === 'code' ? [{ id: s.id, s }] : [])));
test('every coding question accepts its solution and rejects its traps', () => {
  assert.ok(ALL.length > 30);
  for (const { id, s } of ALL) {
    const a = answers(s.src), t = holes(s.src); assert.ok(a.length, `${id} has no holes`); assert.ok(unfilled(t)); assert.equal(gradeHoles(s.src, s.no, t), false, `${id} accepts empty holes`);
    assert.ok(gradeHoles(s.src, s.no, solution(s.src)), `${id} rejects its own solution`);
    assert.deepEqual(filled(s.src, solution(s.src)), a.map(x => x.trim()), `${id} can't read its holes`);
    for (const n of s.no) a.forEach((_, i) => { let k = -1; const x = s.src.replace(/\[\[(.*?)\]\]/g, (_m, w) => (++k === i ? n : w)); if (!a.includes(n)) assert.equal(gradeHoles(s.src, s.no, x), false, `${id} accepts ${n}`); });
  }
});
test('other ways of writing the same thing count too', () => {
  assert.ok(gradeHoles('p = "0.5"\nprint([[float]](p) * 2)', ['int'], "p='0.5'\nprint( float(p)*2 )  # yes"));
  assert.ok(gradeHoles('x = [1, 2, 3]\nprint([[x[-1]]])', ['x[0]'], 'x = [1, 2, 3]\nprint(x[2])'));
  assert.ok(!gradeHoles('x = [1, 2, 3]\nprint([[x[-1]]])', ['x[0]'], 'print(3)'));
  assert.deepEqual(tokens("a  = 'x' # hi"), ['a', '=', '"x"']);
});
test('whole programs are judged by what they do', () => {
  const j = { start: '', sol: 'def double(n):\n    return n * 2', probe: 'print(double(4) == 8)\nprint(double(-1) == -2)' };
  assert.ok(judge(j, j.sol).ok); assert.ok(judge(j, 'def double(x):\n  return x + x').ok); assert.ok(!judge(j, 'def double(n):\n    return 8').ok); assert.match(judge(j, 'x = 1').say!, /double/); assert.ok(judge(j, 'def double(n)\n  return 2').err);
  assert.match(judge({ start: '', sol: '', want: 'Hi' }, 'print("hi")').say!, /capital/); assert.match(judge({ start: '', sol: '', want: 'Hi' }, 'x = 1').say!, /nothing/);
  assert.match(judge({ start: '', sol: '' }, 'while True:\n    pass').say!, /for ever/);
});
test('errors are explained in plain words', () => {
  assert.match(explain('NameError', "name 'Print' is not defined", 'Print("x")'), /print/); assert.match(explain('SyntaxError', "expected ':'", 'if x'), /colon/); assert.match(explain('TypeError', 'can only concatenate str (not "int") to str', ''), /mixing/);
});
