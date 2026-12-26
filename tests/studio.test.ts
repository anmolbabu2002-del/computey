/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// a tiny in-memory stand-in for the phone's storage
const mem = new Map<string, string>(), path = require.resolve('@react-native-async-storage/async-storage');
const AsyncStorage = { getItem: async (k: string) => mem.get(k) ?? null, setItem: async (k: string, v: string) => { mem.set(k, v); }, removeItem: async (k: string) => { mem.delete(k); }, getAllKeys: async () => [...mem.keys()] };
require.cache[path] = { id: path, filename: path, loaded: true, exports: { __esModule: true, default: AsyncStorage } } as any;
const { Kernel } = require('../src/py/kernel') as typeof import('../src/py/kernel');
const { run } = require('../src/py/run') as typeof import('../src/py/run');
const { fromIpynb } = require('../src/notebook/nb') as typeof import('../src/notebook/nb');
const { Shell } = require('../src/shell/shell') as typeof import('../src/shell/shell');
const { ROOM, cleanDisk, loadDisk, saveDisk, wipeDisk } = require('../src/studio/disk') as typeof import('../src/studio/disk');
const { STARTER } = require('../src/studio/starter') as typeof import('../src/studio/starter');
const { QUESTS, QUEST_XP } = require('../src/studio/quests') as typeof import('../src/studio/quests');
const { useStore } = require('../src/store') as typeof import('../src/store');

test('the starter files work: the notebook runs to the end and the game can be won', () => {
  const k = new Kernel({ files: { ...STARTER } }); const cells = fromIpynb(STARTER['welcome.ipynb'])!; assert.ok(cells.length > 5);
  for (const c of cells) if (c.k === 'code' && c.src) { const r = k.run(c.src); assert.equal(r.bad, undefined, r.bad?.text); }
  const sh = new Shell({ files: { ...STARTER }, dirs: ['data', 'quests'], git: {} }); sh.run('python guess.py'); let lo = 1, hi = 100, out = ''; for (let i = 0; i < 9 && sh.ask; i++) { const m = (lo + hi) >> 1; out = sh.run(String(m)).out; if (/Higher/.test(out)) lo = m + 1; else if (/Lower/.test(out)) hi = m - 1; } assert.match(out, /Yes! \d tries/);
});
test('the disk survives closing the app, big files and rubbish', async () => {
  await wipeDisk(); const first = await loadDisk(); assert.deepEqual(first.files, STARTER);
  const sh = new Shell(first); sh.run('mkdir ml && cd ml && git init && echo "print(1)" > a.py && git add . && git commit -m "one"'); sh.files['big.csv'] = 'x,y\n' + '1.25,2.5\n'.repeat(120000); assert.equal(await saveDisk(sh.disk()), true);
  const back = new Shell(await loadDisk()); assert.deepEqual(back.files, sh.files); back.cwd = 'ml'; assert.match(back.run('git log --oneline').out, /one/); assert.match(back.run('python a.py').out, /^1/);
  delete back.files['big.csv']; await saveDisk(back.disk()); assert.equal((await AsyncStorage.getAllKeys()).filter(k => k.startsWith('computey-disk')).length, 2); // the old copy is gone
  back.files['huge.txt'] = 'x'.repeat(ROOM + 1); assert.equal(await saveDisk(back.disk()), false); assert.equal((await loadDisk()).files['ml/a.py'], 'print(1)\n');
  assert.deepEqual(cleanDisk({ files: { 'a.py': 'x', '../b': 'y', '/c': 'z', d: 4 }, dirs: ['ok', 7, '../no'], git: { r: { head: 'main' }, q: 3 } }), { files: { 'a.py': 'x' }, dirs: ['ok'], git: {} }); assert.deepEqual(cleanDisk(null), { files: {}, dirs: [], git: {} });
  await wipeDisk(); assert.deepEqual((await loadDisk()).files, STARTER);
});
test('a build pays once', () => {
  const s = () => useStore.getState(); s().reset(); const q = QUESTS[0], go = (score: number) => s().finish({ kind: 'quest', key: q.id, answers: [], learned: [], best: 0, passed: true, score });
  const r = go(QUEST_XP[q.lv]); assert.equal(r.xp, QUEST_XP[q.lv]); assert.equal(r.gems, 10); assert.equal(r.streakUp, true); assert.ok(r.badges.some(b => b.id === 'built')); assert.equal(s().stats.built, 1);
  const again = go(0); assert.equal(again.xp, 0); assert.equal(again.gems, 0); assert.equal(s().stats.built, 1); s().reset();
});
test('scikit-learn takes pandas tables and answers like the real one', () => {
  const { head, out } = JSON.parse(readFileSync(require('node:path').join(__dirname, 'golden/sktables.json'), 'utf8')) as { head: string; out: [string, string][] };
  for (const [e, want] of out) { const r = run(`${head}\n${e.startsWith('print(') ? e : `print(${e})`}`, { ms: 9000, limit: 3e7 }); assert.equal(r.err ? `${r.err.type}: ${r.err.msg.split('\n')[0]}` : r.out.trimEnd(), want, e); }
});
