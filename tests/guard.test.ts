/** Hostile or careless input: nothing may freeze the phone, reach JavaScript's own names, or crash instead of giving a Python error. */
/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from '../src/py/run';

const err = (src: string, ms = 1200) => { const t = Date.now(), r = run(src, { ms }); assert.ok(Date.now() - t < ms * 4, `${src.slice(0, 60)} took ${Date.now() - t} ms`); return r.err?.type; }, out = (src: string) => { const r = run(src); assert.equal(r.err, undefined, src + '\n' + r.err?.text); return r.out.trim(); };
test('programs that grow without end are stopped with an error', () => {
  const big = ['Timeout', 'MemoryError'];
  for (const s of ['sum(range(10**12))', 'list(range(10**12))', 'max(range(10**12))', 'set(range(10**12))', 'tuple(range(10**12))', 'sorted(range(10**12))', '[i for i in range(10**12)]', 'import itertools\nlist(itertools.count())', 'import itertools\nlist(itertools.permutations(range(12)))', 'import itertools\nlist(itertools.product(range(10), repeat=12))', 'import itertools\nlist(itertools.cycle([1]))',
    'x = 3\nwhile True: x = x * x', 'x = 3\nfor i in range(100): x = x ** 2', '(10 ** 20000) ** 20000', '1 << 10**10', 's = "ab"\nwhile True: s += s', 'a = [1, 2]\nwhile True: a += a', 'a = [1, 2]\nwhile True: a = a + a', 'a = [1, 2]\nwhile True: a.extend(a)', 'a = [1]\nfor x in a: a.append(x)', '[0] * 10**9', '"x" * 10**9', 'import math\nmath.factorial(10**7)', 'import math\nmath.comb(10**7, 10**6)', 'import numpy as np\nnp.zeros((100000, 100000))', 'def g():\n    while True: yield 1\nsum(g())', 'while True: print("spam" * 100)']) assert.ok(big.includes(err(s)!), `${s} gave ${err(s)}`);
  assert.equal(err('int("9" * 100000)'), 'ValueError'); assert.equal(err('str(10 ** 5000)'), 'ValueError'); assert.equal(err('def f(): return f()\nf()'), 'RecursionError');
  assert.equal(out('import re\nprint(re.match(r"(a+)+$", "a" * 40 + "b"), re.match(r"(a+)+$", "aaa").group(1))'), 'None aaa');
});
test('long lists, big sums and big samples still work', () => {
  assert.equal(out('a = [0] * 200000\nb = [1]\nb.extend(a)\nb += a\nb[0:0] = a\nprint(len(b), max(b), sum(b), min(*b))'), '600001 1 1 0');
  assert.equal(out('import random\nprint(len(set(random.sample(range(10**9), 50))), 10**10 in range(10**12), sum(range(10**6)))'), '50 True 499999500000');
  assert.equal(out('import math\nprint(math.factorial(20), math.comb(1000, 998), math.factorial(3000) // math.factorial(2999), pow(3, 10**18, 7))'), '2432902008176640000 499500 3000 4');
  assert.equal(out('import numpy as np\nx = np.random.default_rng(0).normal(size=200000)\nh, e = np.histogram(x)\nprint(h.sum(), np.nanmin(x) == x.min())'), '200000 True');
});
test('names that belong to JavaScript mean nothing in Python', () => {
  for (const n of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'valueOf']) {
    assert.equal(err(`print(${n})`), 'NameError', n); assert.equal(err(`import ${n}`), 'ModuleNotFoundError', n); assert.equal(err(`open("${n}").read()`), 'FileNotFoundError', n); assert.equal(err(`"%(${n})s" % {}`), 'KeyError', n);
    for (const o of ['""', '[]', '(1)', '{}', 'len', 'str', 'int', 'list']) assert.equal(err(`${o}.${n}`), 'AttributeError', `${o}.${n}`);
    for (const [m, o] of [['numpy', 'x'], ['numpy', 'x.array([1])'], ['pandas', 'x.DataFrame({"a": [1]})'], ['pandas', 'x.Series([1])'], ['torch', 'x.tensor([1.0])'], ['math', 'x'], ['re', 'x.compile("a")'], ['io', 'x.StringIO("a")']]) assert.equal(err(`import ${m} as x\n(${o}).${n}`), 'AttributeError', `${m} ${o}.${n}`);
    assert.equal(out(`${n} = 5\nprint(${n})\ndef f(${n}, **k): return ${n}, k\nprint(f(1), f(${n}=2), f(3, zz=4))\nd = {}\nprint("${n}" in d, d.get("${n}"))\nd["${n}"] = 1\nprint(d)\nclass A: pass\na = A()\nprint(hasattr(a, "${n}"))\na.${n} = 7\nprint(a.${n})`), `5\n(1, {}) (2, {}) (3, {'zz': 4})\nFalse None\n{'${n}': 1}\nFalse\n7`);
  }
  assert.equal(({} as any).zz, undefined);
});
test('bytes, eval and exec', () => {
  assert.equal(out('b = "héy".encode()\nprint(b, len(b), list(b), b[0], b[1:3], b.decode(), b"a\\x00\\n" + b"b", b"ab" in b"cab", bytes([104, 105]), bytes(2), b == "héy".encode("utf-8"), {b"k": 1}[b"k"], isinstance(b, bytes), type(b).__name__)'), "b'h\\xc3\\xa9y' 4 [104, 195, 169, 121] 104 b'\\xc3\\xa9' héy b'a\\x00\\nb' True b'hi' b'\\x00\\x00' True 1 True bytes");
  assert.equal(err('bytes([195]).decode()'), 'UnicodeDecodeError'); assert.equal(out('print(bytes([195, 65]).decode("utf-8", errors="replace"), b"".join([b"a", b"b"]), "🙂".encode()[-1], bytes("🙂", "utf-8").decode())'), '\ufffdA b\'ab\' 130 🙂'); assert.equal(err('bytes([300])'), 'ValueError'); assert.equal(err('b"a" + "b"'), 'TypeError');
  assert.equal(out('x = 4\nprint(eval("x * 2 + 1"), eval("a + b", {"a": 1, "b": 2}))\nexec("y = x + 1\\nprint(y)")\nd = {}\nexec("z = 3", d)\nprint(d["z"], y)'), '9 3\n5\n3 5'); assert.equal(err('eval("x = 1")'), 'SyntaxError');
  assert.equal(out('it = iter([1, 2, 0, 3])\nprint(list(iter(lambda: next(it), 0)))'), '[1, 2]');
});
test('tables from text, and tables from a database', () => {
  const real = `import pandas as pd, io, sqlite3, json
df = pd.read_csv(io.StringIO('name,age,when\\n"Smith, John",31,2024-01-05\\n"two\\nlines",,2024-03-01\\n'), parse_dates=["when"])
print(df["name"].tolist(), df["age"].tolist(), df["when"].dt.month.tolist())
print(repr(df.to_csv(index=False)))
con = sqlite3.connect(":memory:")
t = pd.DataFrame({"city": ["Rome", "Oslo", "Rome"], "n": [3, 5, 8]})
print(t.to_sql("trips", con, index=False), pd.read_sql("SELECT city, SUM(n) AS total FROM trips GROUP BY city ORDER BY city", con).values.tolist())
print([r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type = 'table'")])
print(json.dumps({"b": "é", "a": (1, 2.5)}, sort_keys=True, separators=(",", ":"), ensure_ascii=False))`;
  assert.equal(out(real), `['Smith, John', 'two\\nlines'] [31.0, nan] [1, 3]\n'name,age,when\\n"Smith, John",31.0,2024-01-05\\n"two\\nlines",,2024-03-01\\n'\n3 [['Oslo', 5], ['Rome', 11]]\n['trips']\n{"a":[1,2.5],"b":"é"}`);
  assert.equal(err('import sqlite3\nsqlite3.connect(":memory:").execute("DROP TABLE sqlite_master")'), 'OperationalError'); assert.equal(err('import json\nx = []\nx.append(x)\njson.dumps(x)'), 'ValueError');
});
test('files, variables and tables may be called constructor or __proto__', async () => {
  const { Shell } = await import('../src/shell/shell'), { Db } = await import('../src/sql/db'); const p = require.resolve('@react-native-async-storage/async-storage'); require.cache[p] = { id: p, filename: p, loaded: true, exports: { __esModule: true, default: {} } } as any; const { cleanDisk } = require('../src/studio/disk') as typeof import('../src/studio/disk');
  for (const n of ['constructor', '__proto__', 'toString', 'valueOf']) {
    let sh = new Shell(); const go = (c: string) => sh.run(c).out.replace(/\u001b\[\d+m/g, '').trim();
    assert.match(go('cat ' + n), /No such file/); assert.equal(go('echo a$' + n), 'a'); assert.match(go('touch x; git init -q; git add x; git commit -qm one; git status'), /nothing to commit/); assert.equal(go(`echo hi > ${n}; cat ${n}; ls`), `hi\n${n}  x`); assert.match(go('git status'), new RegExp('Untracked[^]*' + n));
    go(`git add ${n}; git commit -qm two; echo more >> ${n}`); assert.match(go('git diff'), /\+more/); go(`git restore ${n}`); assert.equal(go('cat ' + n), 'hi');
    sh = new Shell(cleanDisk(JSON.parse(JSON.stringify(sh.disk())))); assert.equal(go(`cat ${n}; git log --oneline | wc -l`).replace(/\s+/g, ' '), 'hi 2');
    const d = new Db(); assert.throws(() => d.exec(`SELECT * FROM ${n}`), /no such table/); assert.throws(() => d.exec(`SELECT ${n}(1)`), /no such function/); assert.throws(() => d.exec(`SELECT :${n}`, {}), /did not supply/); d.exec(`CREATE TABLE ${n} (${n} INTEGER); INSERT INTO ${n} VALUES (4)`); assert.deepEqual(d.one(`SELECT ${n} + 1 AS ${n} FROM ${n}`).rows, [[5n]]);
  }
});
