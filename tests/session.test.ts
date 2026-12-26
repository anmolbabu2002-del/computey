/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONCEPT, CONCEPTS, LESSONS, UNITS, WORLDS } from '../src/content';
import type { Step } from '../src/content/dsl';
import { Mem, firstMemory, recall, review } from '../src/engine/memory';
import { Item, QUIZ_EVERY, RUST_LIMIT, bossKey, buildBoss, buildConcept, buildExam, buildLesson, buildQuiz, buildReview, buildSprint, defQuestion, gateFor, lessonOpen, nextUp, questionFor, rusty, topicOf } from '../src/engine/session';
import { DAY, rngOf } from '../src/engine/util';

const T0 = Date.UTC(2026, 0, 5, 12);
const memOf = (ids: string[], at = T0, echo = false): Record<string, Mem> => Object.fromEntries(ids.map((c, i) => [c, { ...firstMemory(3, at + i * 1000), echo }]));
const snap = (mem: Record<string, Mem> = {}) => ({ mem, done: {}, mistakes: [] });
const askable = (items: Item[]) => items.forEach(i => { assert.ok(i.step && i.step.k !== 'gen', 'unresolved question'); assert.ok(i.step.c === undefined || CONCEPT[i.step.c], `unknown concept ${i.step.c}`); });

test('the very first lesson has no flashbacks', () => {
  const l = LESSONS[0], items = buildLesson(l, snap(), T0, 1);
  assert.equal(items.length, l.steps.length);
  assert.ok(items.every(i => !i.flash));
});

test('every later lesson keeps its own steps in order and weaves in at most 4 flashbacks', () => {
  LESSONS.slice(3).forEach((l, i) => {
    const known = LESSONS.slice(Math.max(0, i - 12), i + 3).flatMap(x => x.concepts), items = buildLesson(l, snap(memOf(known)), T0 + 3 * DAY, i);
    askable(items);
    assert.deepEqual(items.filter(x => !x.flash).map(x => x.step.k === 'num' && l.steps.some(s => s.k === 'gen') ? 'q' : x.step.id), l.steps.map((s, j) => { const got = items.filter(x => !x.flash)[j].step; return got.k === 'num' && l.steps.some(q => q.k === 'gen') ? 'q' : s.id; }));
    const f = items.filter(x => x.flash);
    assert.ok(f.length >= 1 && f.length <= 4, `${l.id}: ${f.length} flashbacks`);
    assert.ok(f.every(x => !l.concepts.includes(x.step.c!)), `${l.id} asks about its own idea as a flashback`);
    assert.ok(items[0].flash, `${l.id} should open with a warm-up`);
    items.forEach((x, k) => { if (x.flash && k > 0) assert.notEqual(items[k - 1].step.k, 'learn', `${l.id}: flashback cuts between a card and its question`); });
  });
});

test('ideas from the last lesson echo in the next one', () => {
  const [a, b, c] = [LESSONS[10], LESSONS[11], LESSONS[12]];
  const mem = { ...memOf(a.concepts, T0 - 30 * DAY), ...memOf(b.concepts, T0, true) };
  const f = buildLesson(c, snap(mem), T0 + 60000, 5).filter(x => x.flash).map(x => x.step.c!);
  assert.ok(f.filter(x => b.concepts.includes(x)).length >= Math.min(2, b.concepts.length));
  assert.ok(f.some(x => a.concepts.includes(x)), 'a faded idea should come back too');
});

test('bosses, exams, quizzes, reviews and sprints are always complete', () => {
  const all = memOf(CONCEPTS.map(c => c.id)), s = snap(all);
  for (let seed = 1; seed <= 5; seed++) {
    for (const u of UNITS) { const b = buildBoss(u, s, T0, seed); askable(b); assert.ok(b.length >= 9 && b.length <= 16, `${bossKey(u)}: ${b.length}`); assert.ok(b.filter(i => i.step.k === 'lab').length <= 3); }
    for (const w of WORLDS) { const e = buildExam(w.id, s, T0, seed); askable(e); assert.ok(e.length >= 16 && e.length <= 26, `${w.id}: ${e.length}`); const units = new Set(e.filter(i => CONCEPT[i.step.c!]?.world === w.id).map(i => CONCEPT[i.step.c!].unit)); assert.ok(units.size >= Math.min(w.units.length, 3)); }
    const q = buildQuiz(s, T0, seed), r = buildReview(s, 14, T0, seed), sp = buildSprint(s, seed);
    [q, r, sp].forEach(askable); assert.equal(q.length, 10); assert.equal(r.length, 14); assert.ok(sp.length >= 60 && sp.every(i => ['mc', 'tf'].includes(i.step.k)));
  }
  for (const c of CONCEPTS) { const p = buildConcept(c.id, s, 3); askable(p); assert.ok(p.length >= 5); }
});

test('a review serves the weakest memories first', () => {
  const ids = CONCEPTS.slice(0, 40).map(c => c.id), mem = memOf(ids);
  ids.slice(0, 10).forEach(c => { mem[c] = { ...mem[c], at: T0 - 50 * DAY }; });
  const got = new Set(buildReview(snap(mem), 10, T0 + DAY, 1).map(i => i.step.c));
  assert.deepEqual([...got].sort(), ids.slice(0, 10).sort());
});

test('the same idea is asked in a different way each time', () => {
  const r = rngOf(4); let varied = 0;
  for (const c of CONCEPTS) {
    let m: Mem = { ...firstMemory(3, T0), seen: [] }; const ids: string[] = [];
    for (let i = 0; i < 4; i++) { const q = questionFor(c.id, m, r)!; assert.ok(q, c.id); ids.push(q.id!.startsWith('~gen') ? q.id! + i : q.id!); m = { ...m, seen: [q.id!, ...(m.seen ?? [])].slice(0, 4) }; }
    if (new Set(ids).size === 4) varied++;
  }
  assert.equal(varied, CONCEPTS.length);
});

test('questions made from the glossary never repeat an option', () => {
  const r = rngOf(9);
  for (const c of CONCEPTS) for (const mode of [0, 1]) { const q = defQuestion(c, r, mode) as Extract<Step, { k: 'mc' }>; assert.equal(new Set(q.a).size, q.a.length, c.id); assert.ok(q.a.length >= 3); }
});

test('the topic label never gives the answer away', () => {
  for (const c of CONCEPTS) for (const q of c.qs) {
    const t = topicOf(q); assert.ok(t, `${q.id} has no topic`);
    if (q.k === 'mc') assert.ok(!q.a[0].toLowerCase().includes(t!.toLowerCase()), `${q.id}: “${t}” gives away “${q.a[0]}”`);
  }
});

test('the path opens step by step, and the gates hold', () => {
  const s = { done: {} as Record<string, any>, bosses: {} as Record<string, any>, exams: {}, skipped: {}, mem: {} as Record<string, Mem>, sinceQuiz: 0 };
  assert.equal(nextUp(s)!.lesson!.id, LESSONS[0].id);
  assert.equal(lessonOpen(s, LESSONS[1]), false);
  s.done[LESSONS[0].id] = 1; assert.equal(lessonOpen(s, LESSONS[1]), true);
  UNITS[0].lessons.forEach(l => { s.done[l.id] = 1; });
  assert.equal(nextUp(s)!.lesson, undefined, 'the boss comes after the last lesson');
  assert.equal(lessonOpen(s, UNITS[1].lessons[0]), false);
  s.bosses[bossKey(UNITS[0])] = 1; assert.equal(lessonOpen(s, UNITS[1].lessons[0]), true);
  s.mem = memOf(CONCEPTS.slice(0, RUST_LIMIT + 3).map(c => c.id));
  assert.equal(gateFor(s, T0 + DAY), null);
  s.sinceQuiz = QUIZ_EVERY; assert.equal(gateFor(s, T0 + DAY), 'quiz');
  assert.equal(gateFor(s, T0 + 60 * DAY), 'rust');
});

/**
 * The promise of the app: a learner who follows the path still remembers almost everything at the end.
 * A simulated learner forgets exactly as the forgetting curve says and studies three lessons a day.
 */
test('simulation: a full run through all lessons ends with strong memory of everything', () => {
  const r = rngOf(2026), mem: Record<string, Mem> = {}, asked: number[] = []; const morning: number[] = [], before: number[] = []; let now = T0, li = 0, sinceQuiz = 0, day = 0, right = 0, total = 0, noReview = 0;
  const born: Record<string, number> = {};
  const answer = (items: Item[]) => {
    const by: Record<string, boolean[]> = {}; asked[day] = (asked[day] ?? 0) + items.filter(i => i.step.k !== 'learn').length;
    items.forEach(i => { const c = i.step.c; if (!c || i.step.k === 'learn') return; const p = mem[c] ? recall(mem[c], now) : .85, ok = r() < p + (1 - p) * .1; (by[c] ??= []).push(ok); if (mem[c]) { total++; if (ok) right++; } });
    for (const c in by) { const bad = by[c].filter(x => !x).length, g = bad === 0 ? 3 : bad / by[c].length <= .34 ? 2 : 1; mem[c] = mem[c] ? review(mem[c], g, now) : firstMemory(g, now); born[c] ??= now; }
  };
  while (li < LESSONS.length && day < 400) {
    morning.push(rusty(mem, now).length);
    for (let k = 0; k < 3 && li < LESSONS.length; k++) {
      for (let guard = 0; guard < 12; guard++) { const g = gateFor({ done: {}, bosses: {}, exams: {}, skipped: {}, mem, sinceQuiz }, now); if (!g) break; answer(g === 'rust' ? buildReview(snap(mem), 14, now, now) : buildQuiz(snap(mem), now, now)); if (g === 'quiz') sinceQuiz = 0; now += 6 * 60000; }
      before.push(rusty(mem, now).length);
      const l = LESSONS[li++]; answer(buildLesson(l, snap(mem), now, now)); l.concepts.forEach(c => { mem[c] ??= firstMemory(3, now); born[c] ??= now; }); sinceQuiz++; now += 6 * 60000;
      const u = UNITS.find(x => x.lessons.at(-1) === l); if (u) { answer(buildBoss(u, snap(mem), now, now)); now += 6 * 60000; }
    }
    day++; now = T0 + day * DAY;
  }
  const ids = Object.keys(mem), avg = ids.reduce((a, c) => a + recall(mem[c], now), 0) / ids.length;
  ids.forEach(c => { noReview += recall(firstMemory(3, born[c]), now) / ids.length; });
  console.log(`# ${day} days, ${ids.length} ideas: ${(avg * 100).toFixed(1)}% remembered (${(noReview * 100).toFixed(1)}% without reviews), ${rusty(mem, now).length} rusty, ${(asked.reduce((a, b) => a + b, 0) / day).toFixed(0)} questions a day, ${(right / total * 100).toFixed(0)}% of old ideas answered correctly`);
  assert.equal(ids.length, CONCEPTS.length);
  assert.ok(avg > .85, `average recall ${avg}`);
  assert.ok(Math.max(...before) < RUST_LIMIT, 'no new lesson ever starts on top of too many faded ideas');
  // The single worst of 125 mornings depends on which lessons happen to share a day (2.2% to 3.6% over many runs), so look at the usual bad morning too.
  const bad = [...morning].sort((a, b) => b - a); assert.ok(bad[Math.floor(bad.length / 20)] < ids.length * .025, 'on 19 of 20 mornings, fewer than 2.5% of all ideas have faded'); assert.ok(bad[0] < ids.length * .04, `even on the worst morning, fewer than 4% of all ideas have faded: ${bad[0]}`);
});
