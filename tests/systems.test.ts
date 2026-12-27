/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WORLDS } from '../src/content';
import { check, start } from '../src/studio/check';
import { SETUP } from '../src/studio/live/setups';
import { Session, py } from '../src/studio/session';
import { SYSTEM, SYSTEMS, home, partKey, reached } from '../src/studio/systems';

test('systems: every part passes its tests with the parts before it, and none is solved from the start', () => {
  assert.ok(SYSTEMS.length >= 9); assert.equal(new Set(SYSTEMS.map(s => s.id)).size, SYSTEMS.length);
  for (const s of SYSTEMS) {
    assert.ok(WORLDS.some(w => w.id === s.w), s.id); assert.ok(s.pitch.length <= 130 && s.end.length <= 130 && s.name.length <= 20, s.id); const files: Record<string, string> = { ...s.files };
    for (const x of s.stages) {
      const at = `${s.id}/${x.file}`, job = { ...x, files }; assert.ok(x.say.length <= 270 && x.name.length <= 30, `${at}: ${x.say.length}`); assert.ok(x.hint.length >= 2 && !/[«»]/.test(x.sol + x.start), at); assert.ok(!(x.file in s.files), at);
      for (const l of x.sol.split('\n')) assert.ok(l.length <= 70, `${at}: long line ${l}`);
      const r = check(job, x.sol); assert.ok(!r.err && !r.say, `${at}: ${r.err?.text ?? r.say}`); for (const m of r.marks) assert.ok(m.ok, `${at} / ${m.name}: ${m.say}`);
      const b = start(job, x.start); assert.ok(b.err || b.say || check(job, x.start).marks.some(m => !m.ok), `${at} is solved from the start`); files[x.file] = x.sol;
    }
  }
});
const open = (id: string, files: Record<string, string> = {}) => { const s = SYSTEM[id], z = new Session({ files }, s, SETUP[s.live]); return z; };
const good = (z: Session) => assert.equal(z.broken, null, JSON.stringify(z.broken));
test('systems: the finished apps start and answer', () => {
  const spam = open('spam'); good(spam); assert.equal(spam.get('guard(_m, "Win free money now")'), 'spam');
  const films = open('films'); good(films); assert.equal(films.get(`recommend(${py([5, 5, 0, 0, 1, 0, 0, 0, 0, 2, 0, 0])}, 3)`).length, 3);
  const search = open('search'); good(search); assert.ok(search.get('ask("Who has three hearts?")')[0].includes('Octopus'));
  const agent = open('agent'); good(agent); const a = agent.get('_go("Please delete everything")'); assert.equal(a.ask, 'delete|all files'); assert.ok(agent.run('_say["delete|all files"] = False')); const n = agent.get('_go("Please delete everything")'); assert.equal(n.ask, null); assert.equal(n.notes[0][1], 'stopped by a human'); good(agent);
  const maze = open('maze'); good(maze); assert.equal(maze.get('[run(["S...G"], _q) for _ in range(200)] and run(["S...G"], _q, 0)').length, 5);
  const watch = open('watch'); good(watch); let on = false; for (let t = 120; t < 128; t++) on = watch.get(`_d.listen(beat(${t}) + 15)`)[2] || on; assert.ok(on);
  const dig = open('digits'); good(dig); assert.equal(dig.get('train(_net, _X, _y, 1)').length, 1); assert.ok(dig.get('accuracy(_net, _A, _b)') > .3); assert.equal(dig.get(`read(_net, ${py(Array(64).fill(0))})`).length, 10);
  const noise = open('noise'); good(noise); assert.ok(noise.get('_study()') > 0); assert.equal(noise.get('[_list(x) for x in dream(_eye, 20)]').length, 31); assert.equal(noise.get('_fog()').length, 31);
  const gpt = open('gpt'); good(gpt); assert.ok(gpt.get('learn(_m, _ids, _o, 2)') > 1); assert.ok(gpt.get('_write("the ", 0.7, 10)').startsWith('the ')); assert.ok(gpt.run('_new("Hallo Welt, wie geht es dir heute? Mir geht es gut.\\n")')); assert.ok(gpt.get('_write("xyz", 0.7, 5)').length >= 5); good(gpt);
});
test('systems: broken code is blamed on the right file and line, and your own files are used', () => {
  const s = SYSTEM.spam, bad = s.stages[3].sol.replace('return ws[:3]', 'return ws[:3] + 1'), z = open('spam', { [home(s) + 'guard.py']: bad }); good(z); assert.equal(z.get('why(_m, "free money")'), undefined); assert.equal(z.broken!.file, 'guard.py'); assert.equal(bad.split('\n')[z.broken!.line - 1].trim(), 'return ws[:3] + 1');
  const own = open('spam', { [home(s) + 'guard.py']: s.stages[3].sol.replace('return "spam" if chance(model, text) >= limit else "inbox"', 'return "mine"') }); assert.equal(own.get('guard(_m, "hi")'), 'mine');
  const syn = open('spam', { [home(s) + 'words.py']: 'def words(:\n' }); assert.equal(syn.broken?.file, 'words.py');
  const c: Record<string, true> = {}; assert.equal(reached(s, c), 0); c['quest:' + partKey(s, 0)] = true; assert.equal(reached(s, c), 1); c['quest:' + partKey(s, 2)] = true; assert.equal(reached(s, c), 1);
});
