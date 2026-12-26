/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONCEPT, LESSON_BY_ID } from '../src/content';
import { cell, fromIpynb, toIpynb } from '../src/notebook/nb';
import { RUN_ALL, seen, type Seen } from '../src/notebook/task';
import { NOTES } from '../src/notebook/tasks';
import { Kernel } from '../src/py/kernel';

test('every notebook lesson can be solved with its own hints, and no step passes by itself', () => {
  for (const [id, k] of Object.entries(NOTES)) {
    const l = LESSON_BY_ID[id]; assert.ok(l, `${id} is not a lesson`); const kn = new Kernel({ files: { ...k.files } }), cells = k.cells.filter((c): c is string => typeof c === 'string' && !!c.trim()), ran: string[] = []; let last: Seen | null = null;
    k.steps.forEach((s, i) => {
      const w = `${id} step ${i + 1}`; assert.ok(s.say.length <= 235, `${w}: too long`); assert.ok(s.hint.length > 0, `${w} has no hint`); assert.ok(CONCEPT[s.c ?? k.c], `${w} teaches an unknown idea`); assert.ok((s.good ?? '').length <= 64 && !/[`*]/.test(s.good ?? ''), `${w}: praise too long or with marks`);
      const idle = kn.run('None'); assert.notEqual(s.test(seen(kn, idle, 'None')), null, `${w} is solved before you do anything`); if (s.restart) kn.restart();
      const todo = s.sol === RUN_ALL ? [...cells, ...ran] : [typeof s.sol === 'number' ? cells[s.sol] : s.sol]; for (const c of todo) { const r = kn.run(c); assert.equal(!!r.bad, !!s.fails, `${w}: ${JSON.stringify(r.outs)}`); last = seen(kn, r, c); }
      if (s.sol !== RUN_ALL && typeof s.sol === 'string') ran.push(s.sol); const why = s.test(last!); assert.equal(why, null, `${w}: the solution does not work: ${why}`);
    });
    for (const c of l.concepts) assert.ok(k.steps.some(s => (s.c ?? k.c) === c) || k.c === c, `${id} never uses ${c}`);
  }
});
test('cells share one memory, errors point to their cell, restart forgets', () => {
  const k = new Kernel({ files: { 'a.csv': 'x,y\n1,2\n3,4\n' } }); assert.equal(k.run('x = 5').n, 1); assert.equal(k.run('x * 2').outs[0].k, 'value'); const t = k.run('import pandas as pd\npd.read_csv("a.csv")').outs[0]; assert.ok(t.k === 'table' && t.t.rows.length === 2 && t.t.head.join() === 'x,y'); assert.equal(k.run('import matplotlib.pyplot as plt\nplt.plot([1, 2])\nplt.show()').figs.length, 1);
  k.run('def f(a):\n    return a / 0'); const b = k.run('y = 1\nf(2)'); assert.ok(b.bad); const e = b.outs.find(o => o.k === 'err'); assert.ok(e && e.k === 'err' && e.type === 'ZeroDivisionError'); assert.equal(k.run('y').outs.length, 1, 'lines before an error still count'); k.restart(); assert.ok(k.run('x').bad); assert.equal(k.run('1').n, 2); assert.ok(new Kernel({ files: {}, ms: 200 }).run('while True:\n    pass').bad, 'endless loops stop');
});
test('notebooks are real .ipynb files', () => {
  const k = new Kernel({ files: {} }), src = 'print("a < b")\n6 * 7', r = k.run(src), cs = [cell('# Title\nsome *text*', 'text'), { ...cell(src), n: r.n, outs: r.outs }, cell('')], s = toIpynb(cs), j = JSON.parse(s);
  assert.equal(j.nbformat, 4); assert.deepEqual(j.cells.map((c: any) => c.cell_type), ['markdown', 'code', 'code']); assert.deepEqual(j.cells[1].source, ['print("a < b")\n', '6 * 7']); assert.equal(j.cells[1].outputs[0].output_type, 'stream'); assert.equal(j.cells[1].outputs[1].data['text/plain'].join(''), '42');
  const b = fromIpynb(s)!; assert.deepEqual(b.map(c => [c.id, c.k, c.src]), cs.map(c => [c.id, c.k, c.src])); assert.equal(b[1].n, 1); assert.equal(b[1].outs?.length, 2); for (const x of ['', '{', '[]', '{"cells": 3}', 'null']) assert.equal(fromIpynb(x), null); assert.equal(fromIpynb('{"cells":[{"cell_type":"code","source":"x"},null,{"cell_type":"raw","source":["a","b"]}]}')!.length, 2);
});
test('own modules, saved models and files work', () => {
  const f: Record<string, string> = { 'tools.py': 'def twice(x):\n    return x * 2\n', 'pkg/__init__.py': '', 'pkg/deep.py': 'N = 7\n' }, k = new Kernel({ files: f }), ok = (s: string, want: string) => { const r = k.run(s); assert.equal(r.text.trim(), want, JSON.stringify(r.outs)); };
  ok('from tools import twice\nfrom pkg import deep\nprint(twice(4), deep.N)', '8 7'); ok('import pickle\npickle.dump({"a": [1, (2, 3)]}, open("m.pkl", "wb"))\nprint(pickle.load(open("m.pkl", "rb")))', "{'a': [1, (2, 3)]}"); ok('import torch\nimport torch.nn as nn\nm = nn.Linear(2, 1)\ntorch.save(m.state_dict(), "w.pt")\nn = nn.Linear(2, 1)\nn.load_state_dict(torch.load("w.pt"))\nprint(torch.equal(m.weight, n.weight))', 'True');
  ok('import json, os\njson.dump([1, 2], open("j.json", "w"))\nprint(os.path.exists("j.json"), open("j.json").read())', 'True [1, 2]'); ok('from sklearn.linear_model import LinearRegression\nimport joblib\nimport numpy as np\nr = LinearRegression().fit(np.array([[1.0], [2], [3]]), [2, 4, 6])\njoblib.dump(r, "r.joblib")\nprint(round(float(joblib.load("r.joblib").predict([[5]])[0]), 2))', '10.0');
});
