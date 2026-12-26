/// <reference types="node" />
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import type { Answer, Result } from '../src/store';

// a tiny in-memory stand-in for the phone's storage
const disk = new Map<string, string>();
const path = require.resolve('@react-native-async-storage/async-storage');
require.cache[path] = { id: path, filename: path, loaded: true, exports: { __esModule: true, default: { getItem: async (k: string) => disk.get(k) ?? null, setItem: async (k: string, v: string) => { disk.set(k, v); }, removeItem: async (k: string) => { disk.delete(k); } } } } as any;
const { useStore, MAX_HEARTS, HEART_MS } = require('../src/store') as typeof import('../src/store');
const { LESSONS } = require('../src/content') as typeof import('../src/content');
const { ACHIEVEMENTS, PROMOTE, TITLES, leagueBoard, levelOf, questsFor, xpForLevel } = require('../src/engine/rewards') as typeof import('../src/engine/rewards');

const S = () => useStore.getState(), at = (day: number, h = 12) => new Date(2026, 0, 5 + day, h).getTime(); // a Monday
const go = (day: number, h = 12) => { mock.timers.setTime(at(day, h)); S().tick(); };
const answers = (n: number, bad = 0, o: Partial<Answer> = {}): Answer[] => Array.from({ length: n }, (_, i) => ({ c: LESSONS[0].concepts[i % LESSONS[0].concepts.length], id: `${LESSONS[0].id}#${i}`, ok: i >= bad, ms: 9000, ...o }));
const lesson = (i = 0, o: Partial<Result> = {}): Result => ({ kind: 'lesson', key: LESSONS[i].id, answers: answers(8), learned: LESSONS[i].concepts, best: 4, passed: true, ...o });

mock.timers.enable({ apis: ['Date'], now: at(0) });
beforeEach(() => { mock.timers.setTime(at(0)); S().reset(); S().tick(); });

test('a lesson pays XP, starts the streak and plants every idea in memory', () => {
  const r = S().finish(lesson());
  assert.equal(r.xp, 12 + 8 + 8); assert.equal(S().xp, r.xp); assert.equal(r.parts.reduce((a, p) => a + p[1], 0), r.xp);
  assert.equal(r.perfect, true); assert.equal(S().streak, 1);
  LESSONS[0].concepts.forEach(c => assert.ok(S().mem[c].echo));
  assert.equal(S().done[LESSONS[0].id].n, 1); assert.equal(S().sinceQuiz, 1);
  assert.ok(r.badges.some(b => b.id === 'first'));
});

test('repeating a lesson pays less, and failing pays only for right answers', () => {
  S().finish(lesson()); const again = S().finish(lesson());
  assert.equal(again.parts[0][1], 6);
  const fail = S().finish({ kind: 'boss', key: 'boot:0', answers: answers(8, 5), learned: [], best: 2, passed: false });
  assert.deepEqual(fail.parts, [['Correct answers', 3]]); assert.equal(S().bosses['boot:0'], undefined);
});

test('wrong answers land in the mistake notebook until they are fixed', () => {
  S().finish(lesson(0, { answers: answers(8, 2) })); assert.equal(S().mistakes.length, 2);
  const m = S().mistakes[0];
  S().finish({ kind: 'mistakes', key: '', answers: [{ c: m.c, id: m.id, ok: true, ms: 1000 }], learned: [], best: 1, passed: true });
  assert.equal(S().mistakes.length, 1); assert.equal(S().stats.comeback, 1);
});

test('a retry does not hide the first mistake from the memory model', () => {
  const c = LESSONS[0].concepts[0];
  S().finish(lesson(0, { answers: [{ c, id: 'x#1', ok: false, ms: 5000 }, { c, id: 'x#1', ok: true, retry: true, ms: 3000 }] }));
  assert.ok(S().mem[c].s < 1, 'the first attempt counts');
});

test('the streak grows once a day, a freeze saves one missed day, and two missed days end it', () => {
  S().finish(lesson(0)); S().finish(lesson(1)); assert.equal(S().streak, 1);
  go(1); assert.equal(S().finish(lesson(2)).streakUp, true); assert.equal(S().streak, 2);
  go(3); assert.equal(S().streak, 2); assert.equal(S().freezes, 0); assert.equal(S().frozen.length, 1);
  S().finish(lesson(3)); assert.equal(S().streak, 3);
  go(6); assert.equal(S().streak, 0); assert.equal(S().bestStreak, 3);
});

test('hearts run out, refill with time and with practice', () => {
  for (let i = 0; i < 9; i++) S().loseHeart();
  assert.equal(S().hearts, 0);
  mock.timers.setTime(at(0) + HEART_MS * 2 + 5); S().tick(); assert.equal(S().hearts, 2);
  S().finish({ kind: 'review', key: '', answers: answers(8), learned: [], best: 3, passed: true }); assert.equal(S().hearts, 4);
  mock.timers.setTime(at(0) + HEART_MS * 40); S().tick(); assert.equal(S().hearts, MAX_HEARTS);
});

test('a pop quiz resets the quiz counter', () => {
  for (let i = 0; i < 4; i++) S().finish(lesson(i)); assert.equal(S().sinceQuiz, 4);
  S().finish({ kind: 'quiz', key: '', answers: answers(8), learned: [], best: 3, passed: true }); assert.equal(S().sinceQuiz, 0);
});

test('daily quests fill up, pay once and change every day', () => {
  S().set({ goal: 10 }); go(1);
  assert.equal(S().quests.list.length, 3); S().finish(lesson());
  assert.ok(S().quests.list[0].have >= 10); const g = S().gems;
  assert.equal(S().claimQuest(0), 15); assert.equal(S().claimQuest(0), 0); assert.equal(S().gems, g + 15);
  const kinds = new Set(Array.from({ length: 20 }, (_, i) => questsFor(`2026-02-${i + 1}`, 30).map(q => q.k).join())); assert.ok(kinds.size > 6);
});

test('the weekly league promotes a busy learner and never leaves the tiers', () => {
  S().set({ weekXp: 5000 }); go(7); assert.equal(S().tier, 1); assert.equal(S().weekXp, 0); assert.ok(S().weekNews!.rank <= PROMOTE);
  S().set({ weekXp: 1 }); go(14); assert.equal(S().tier, 0);
  S().set({ weekXp: 1 }); go(21); assert.equal(S().tier, 0);
  const b = leagueBoard(S().week, 0, 50, 'Sam', at(24)); assert.equal(b.length, 15); assert.equal(new Set(b.map(x => x.name)).size, 15);
});

test('double XP doubles, and says so', () => {
  S().set({ doubleUntil: at(0) + 60000 }); const r = S().finish(lesson()); assert.equal(r.xp, 56); assert.equal(r.parts.at(-1)![0], 'Double XP');
});

test('levels rise steadily and finishing the course makes you an expert', () => {
  for (let l = 1; l < 60; l++) { assert.equal(levelOf(xpForLevel(l)).level, l); assert.equal(levelOf(xpForLevel(l + 1) - 1).level, l); }
  assert.ok(['ML Expert', 'ML Hero'].includes(levelOf(27000).title)); assert.equal(levelOf(0).title, TITLES[0]);
});

test('every achievement can be reached and pays exactly once per tier', () => {
  for (const a of ACHIEVEMENTS) { assert.deepEqual([...a.steps].sort((x, y) => x - y), a.steps); a.steps.forEach(n => assert.ok(a.text(n).length < 60)); }
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'lessons')!.steps.at(-1)! <= LESSONS.length);
  S().finish(lesson()); const g = S().gems; S().finish(lesson(1, { answers: answers(3, 1) })); assert.equal(S().badges.first, 1); assert.ok(S().gems - g < 10);
});

test('buying needs enough gems', () => {
  S().set({ gems: 30 }); assert.equal(S().buy(50, () => ({ freezes: 9 })), false); assert.equal(S().gems, 30);
  assert.equal(S().buy(20, d => ({ freezes: d.freezes + 1 })), true); assert.equal(S().gems, 10); assert.equal(S().freezes, 2);
});

test('a finished project pays once, even when it is ticked again', () => {
  const g = S().gems; assert.equal(S().toggleProject('p', 0, 2), false); assert.equal(S().toggleProject('p', 1, 2), true); assert.ok(S().gems >= g + 50);
  S().toggleProject('p', 1, 2); assert.equal(S().toggleProject('p', 1, 2), false); assert.equal(S().stats.projects, 1);
});

test('progress is saved to disk without functions', async () => {
  S().finish(lesson()); await new Promise(r => setImmediate(r));
  const saved = JSON.parse(disk.get('computey-v1')!); assert.equal(saved.state.xp, S().xp); assert.equal(saved.state.finish, undefined); assert.equal(saved.version, 1);
});

test('beaten units keep their crowns when new units are added', async () => {
  const { newKey } = await import('../src/store/oldkeys'), { UNITS } = await import('../src/content'), { bossKey } = await import('../src/engine/session');
  const now = new Set(UNITS.map(bossKey)); assert.equal(now.size, UNITS.length, 'two units of a world share a name');
  const OLD: Record<string, number> = { boot: 3, nums: 3, code: 6, linalg: 4, calc: 4, prob: 7, data: 3, classic: 5, forest: 6, neuron: 6, vision: 5, lang: 5, llm: 5, dream: 4, reward: 4, ship: 4, trust: 4, frontier: 4 };
  for (const w in OLD) for (let i = 0; i < OLD[w]; i++) for (const pre of ['', 'c:', 'done:']) { const k = newKey(`${pre}${w}:${i}`); assert.ok(k.startsWith(pre) && now.has(k.slice(pre.length)), `${pre}${w}:${i} became ${k}`); }
  assert.equal(newKey('boot:how-machines-learn'), 'boot:how-machines-learn'); assert.equal(newKey('w:boot'), 'w:boot');
});
