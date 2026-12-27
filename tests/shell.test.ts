/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONCEPT, LESSON_BY_ID } from '../src/content';
import { merge3, diffText } from '../src/shell/git';
import { Shell, strip } from '../src/shell/shell';
import { TERMS } from '../src/shell/tasks';
import type { TermTask, Typed } from '../src/shell/task';

const start = (k: TermTask) => { const sh = new Shell({ files: { ...k.files }, dirs: k.dirs, git: {} }); if (k.cwd) sh.cwd = k.cwd; sh.hosts = k.hosts ?? {}; k.before?.forEach(c => sh.run(c)); sh.hist = []; return sh; };
test('every terminal lesson can be solved with its own hints, and no step passes by itself', () => {
  for (const [id, k] of Object.entries(TERMS)) {
    const l = LESSON_BY_ID[id]; assert.ok(l, `${id} is not a lesson`); const sh = start(k), say = (s: string) => assert.ok(s.length <= 235, `${id}: too long: ${s}`); let last: Typed = { cmd: '', out: '', code: 0, sh };
    k.steps.forEach((s, i) => {
      const w = `${id} step ${i + 1}`; say(s.say); assert.ok(s.hint.length > 0, `${w} has no hint`); assert.ok(CONCEPT[s.c ?? k.c], `${w} teaches an unknown idea`); assert.ok((s.good ?? '').length <= 64 && !/[`*]/.test(s.good ?? ''), `${w}: praise too long or with marks`); assert.notEqual(s.test({ ...last, cmd: '', out: '' }), null, `${w} is solved before you do anything`);
      s.edit?.(sh.files); if (s.edit && s.test({ cmd: '', out: '', code: 0, sh, saved: '*' }) === null) return; for (const c of s.sol) { const r = sh.run(c); last = { cmd: c, out: r.out, code: r.code, sh }; } assert.equal(s.test(last), null, `${w}: the solution does not work: ${s.test(last)}\n${strip(last.out)}`);
    });
    for (const c of l.concepts) assert.ok(k.steps.some(s => (s.c ?? k.c) === c), `${id} never uses ${c} in the terminal`);
  }
});
const sh0 = () => new Shell({ files: { 'a.txt': 'one\ntwo\nthree\ntwo\n', 'd/b.txt': 'x\n' } }), out = (sh: Shell, ...c: string[]) => { let r = ''; for (const x of c) r = strip(sh.run(x).out); return r; };
test('files, folders, pipes and arrows behave like in bash', () => {
  const s = sh0(); assert.equal(out(s, 'ls'), 'a.txt  d\n'); assert.equal(out(s, 'sort a.txt | uniq -c | sort -rn | head -n 1').trim(), '2 two'); assert.equal(out(s, 'cat a.txt | grep -v two | wc -l'), '2\n'); assert.equal(out(s, 'cd d && pwd'), '/home/me/d\n'); assert.equal(s.cwd, 'd'); assert.equal(out(s, 'cat ../a.txt | tail -n 1'), 'two\n');
  assert.match(out(s, 'cd ../..'), /Permission denied/); assert.equal(s.cwd, 'd'); out(s, 'cd', 'echo hi > n.txt', 'echo there >> n.txt'); assert.equal(s.files['n.txt'], 'hi\nthere\n'); assert.match(out(s, 'cat nothing.txt || echo no'), /No such file or directory\nno\n/); assert.equal(out(s, 'cat nothing.txt && echo yes').includes('yes'), false); assert.match(out(s, 'rm d'), /Is a directory/); out(s, 'mkdir -p x/y', 'cp -r d x', 'mv x/d/b.txt x/y/c.txt'); assert.equal(s.files['x/y/c.txt'], 'x\n'); assert.equal(out(s, 'ls *.txt'), 'a.txt  n.txt\n'); assert.equal(out(s, "echo '$HOME' \"$USER\""), '$HOME me\n'); assert.match(out(s, 'echo "open'), /still open/); assert.match(out(s, 'sl'), /Did you mean: ls/); assert.match(out(s, 'cat a.txt |'), /syntax error/);
});
test('python in the terminal: scripts, answers, its own prompt and tests', () => {
  const s = sh0(); s.files['q.py'] = 'import random\nr = random.random()\nn = input("Name? ")\nprint("Hi", n)\nm = int(input("Age? "))\nprint(m + 1, r)\nopen("log.txt", "a").write(n + "\\n")\n'; assert.equal(out(s, 'python q.py'), 'Name? '); assert.equal(out(s, 'Mia'), 'Hi Mia\nAge? '); assert.match(out(s, '41'), /^42 0\.\d+\n$/); assert.equal(s.files['log.txt'], 'Mia\n'); assert.equal(s.ask, null);
  out(s, 'python'); assert.equal(s.prompt(), '>>> '); assert.equal(out(s, 'x = 4', 'x * 2'), '8\n'); assert.equal(out(s, 'for i in range(2):', '    print(i)', ''), '0\n1\n'); assert.equal(out(s, 'y = (1 +', '2)', 'y'), '3\n'); assert.match(out(s, 'z'), /NameError/); out(s, 'exit()'); assert.equal(s.repl, null);
  s.files['test_a.py'] = 'from q2 import f\ndef test_ok():\n    assert f(2) == 4\ndef test_no():\n    assert f(3) == 4\n'; s.files['q2.py'] = 'def f(x):\n    return x * 2\n'; const r = s.run('pytest'); assert.equal(r.code, 1); assert.match(strip(r.out), /1 failed, 1 passed/); assert.equal(s.run('python nope.py').code, 2);
});
test('git: branches, conflicts, stash and going back', () => {
  const s = sh0(); out(s, 'git init', 'git add .', 'git commit -m one'); assert.match(out(s, 'git status'), /working tree clean/); out(s, 'git switch -c b', "sed -i 's/one/ONE/' a.txt", 'git commit -am up', 'git switch main'); assert.match(s.files['a.txt'], /^one/); out(s, "sed -i 's/three/THREE/' a.txt", 'git commit -am three'); assert.match(out(s, 'git merge b'), /ort/); assert.equal(s.files['a.txt'], 'ONE\ntwo\nTHREE\ntwo\n');
  out(s, 'echo junk >> a.txt', 'git stash'); assert.doesNotMatch(s.files['a.txt'], /junk/); out(s, 'git stash pop'); assert.match(s.files['a.txt'], /junk/); assert.match(out(s, 'git switch b'), /would be overwritten/); out(s, 'git restore a.txt'); assert.match(out(s, 'git log --oneline'), /Merge branch 'b'[\s\S]*one/); out(s, 'git reset --hard HEAD~1'); assert.match(s.files['a.txt'], /^one\ntwo\nTHREE/); assert.match(out(s, 'git push'), /No configured push/); assert.match(out(s, 'git comit'), /commit/); assert.match(out(sh0(), 'git status'), /not a git repository/);
  assert.deepEqual(merge3('a\nb\nc\n', 'a\nX\nc\n', 'a\nY\nc\n', 'HEAD', 't').s, 'a\n<<<<<<< HEAD\nX\n=======\nY\n>>>>>>> t\nc\n'); assert.equal(merge3('a\nb\n', 'z\na\nb\n', 'a\nb\nq\n', 'H', 't').s, 'z\na\nb\nq\n'); assert.match(diffText('f', '', 'x\n', false), /\+x/);
});
test('environments keep libraries apart', () => {
  const s = sh0(); out(s, 'python -m venv .venv', 'source .venv/bin/activate'); assert.match(out(s, 'python -c "import pandas"'), /ModuleNotFoundError: No module named 'pandas'/); out(s, 'pip install pandas'); assert.equal(out(s, 'python -c "import pandas as pd; print(len(pd.DataFrame({\'a\': [1, 2]})))"'), '2\n'); assert.match(out(s, 'pip install tensorflow'), /No matching distribution/); const t = new Shell(s.disk()); out(t, 'source .venv/bin/activate'); assert.match(out(t, 'pip freeze'), /pandas==/); assert.equal(out(t, 'deactivate', 'python -c "import numpy"'), '');
});
test('Tab finishes commands, files and branches', () => {
  const s = sh0(); assert.equal(s.complete('cat a').add, '.txt '); assert.equal(s.complete('cd ').add, 'd/'); assert.equal(s.complete('pw').add, 'd '); assert.equal(s.complete('cat d/').add, 'b.txt '); assert.equal(s.complete('git sta').add, ''); assert.deepEqual(s.complete('git sta').all, ['stash', 'status']);
});
