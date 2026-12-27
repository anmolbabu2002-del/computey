import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { run } from '../src/py/run';

const dir = join(__dirname, 'python'), src = readFileSync(join(dir, 'programs.py'), 'utf8'), want: Record<string, string> = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
// expected.json and errors.json were printed by real Python: see scripts/python-check.py and scripts/python-errors.py
for (const m of (src + '\n#@ ').matchAll(/^#@ (\S+)\n([\s\S]*?)(?=^#@ )/gm)) test(`Python prints the same as the real one: ${m[1]}`, () => {
  const r = run(m[2]); assert.equal(r.err?.text, undefined); assert.deepEqual(r.out.split('\n'), want[m[1]].split('\n'));
});
test('broken programs get the message real Python gives', () => {
  for (const [code, type, msg, line] of JSON.parse(readFileSync(join(dir, 'errors.json'), 'utf8'))) { const e = run(code).err; assert.deepEqual([e?.type, e?.msg, e?.line], [type, msg.replace(' (unknown location)', ''), line], code); }
});
test('a program that never stops is stopped, and nothing can escape', () => {
  for (const code of ['while True: pass', 'def f(): return f()\nf()', 'x = [1]\nfor i in x: x.append(i)', '"a" * 10**9', 'print("x" * 100000)\nprint("y" * 100000)', 'x = 2 ** 10 ** 9', 'import itertools\nfor i in itertools.count(): pass', 'sum(1 for _ in iter(int, 1))', 'def g():\n    while True:\n        yield 1\nlist(g())', '[0] * 10**10', 'import numpy as np\nnp.zeros((10**6, 10**6))', 'while True:\n    try: x = 1\n    except: pass']) { const t = Date.now(), r = run(code, { ms: 800 }); assert.ok(r.err, code); assert.ok(Date.now() - t < 6000, `${code} took ${Date.now() - t} ms`); }
  assert.match(run('print(globalThis)').err!.text, /NameError/); assert.match(run('x = "a".constructor').err!.text, /AttributeError/); assert.match(run('[].__proto__').err!.text, /AttributeError/);
});
test('the step list shows every line that runs, with the values at that moment', () => {
  const r = run('t = 0\nfor i in range(3):\n    t += i\nprint(t)', { trace: 50 }); assert.deepEqual(r.steps.map(s => s.line), [1, 2, 3, 2, 3, 2, 3, 2, 4, 0]); assert.equal(r.steps.at(-1)!.vars.t, '3'); assert.equal(r.out, '3\n');
});

test('pandas and NumPy print what the real ones print, and the same seed gives the same random numbers', () => {
  const { head, out, rng } = JSON.parse(readFileSync(new URL('./golden/pandas.json', import.meta.url), 'utf8')) as { head: string; out: [string, string][]; rng: [number, string, string][] };
  for (const [e, want] of out) { const r = run(`${head}\nprint(${e})`, { ms: 4000 }); assert.equal(r.err ? `${r.err.type}: ${r.err.msg}` : r.out.trimEnd(), want, e); }
  for (const [s, e, want] of rng) { const r = run(`import numpy as np\nr = np.random.default_rng(${s})\nprint(${e})`, { ms: 4000 }); assert.equal(r.err ? `${r.err.type}: ${r.err.msg}` : r.out.trimEnd(), want, e); }
});

test('the standard library and NumPy answer like real Python (library.txt was written by the real one)', () => {
  const read = (n: string) => readFileSync(new URL('./golden/' + n, import.meta.url), 'utf8'), r = run(read('library.py'), { ms: 20000, limit: 4e6 });
  assert.ok(!r.err); const a = r.out.trimEnd().split('\n'), b = read('library.txt').trimEnd().split('\n'); b.forEach((l, i) => assert.equal(a[i], l)); assert.equal(a.length, b.length);
});

test('two sessions at once keep their own types, and importing a module does not change them', () => {
  const src = 'import argparse, bisect, statistics\nstatistics.fmean([1])\nprint(type({}) is dict, type(3) is int, isinstance("a", str), dict.fromkeys([1]))';
  for (let i = 0; i < 2; i++) assert.equal(run(src).out.trim(), 'True True True {1: None}');
});
