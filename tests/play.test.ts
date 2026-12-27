/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CONCEPT, LESSONS, LESSON_BY_ID, WORLDS } from '../src/content';
import { STICKER } from '../src/content/stickers';
import { MAX_TRIES, afterMiss, costsHeart, easier, lessonCard, numberChoices } from '../src/engine/help';
import { type Item, flashbacks } from '../src/engine/session';
import { firstMemory } from '../src/engine/memory';
import { DAY, rngOf } from '../src/engine/util';
import { sane } from '../src/store/sane';
import { NOTES } from '../src/notebook/tasks';
import { TERMS } from '../src/shell/tasks';

/** lesson id -> source of its hand-made game */
const games = (() => {
  const src = readFileSync('src/play/index.ts', 'utf8'), file: Record<string, string> = {};
  for (const m of src.matchAll(/import \{ ([^}]+) \} from '(\.\/w[^']+)'/g)) m[1].split(',').forEach(n => { file[n.trim()] = readFileSync(`src/play/${m[2]}.tsx`, 'utf8'); });
  return Object.fromEntries([...src.matchAll(/^\s*'([^']+)': \{.*?el: (\w+) \}/gm)].map(m => [m[1], { name: m[2], src: file[m[2]] }]));
})();

/** Ideas practised in the notebook or terminal that follows a game */
const acts = (id: string) => [...(NOTES[id] ? NOTES[id].steps.map(s => s.c ?? NOTES[id].c) : []), ...(TERMS[id] ? TERMS[id].steps.map(s => s.c ?? TERMS[id].c) : [])];

test('every hand-made lesson exists, has its own game and practises all of its ideas', () => {
  assert.ok(Object.keys(games).length >= 12);
  assert.equal(new Set(Object.values(games).map(g => g.name)).size, Object.keys(games).length, 'two lessons share a game');
  for (const [id, g] of Object.entries(games)) {
    const l = LESSON_BY_ID[id]; assert.ok(l, `${id} is not a lesson`); assert.ok(g.src, `${id} has no source`);
    for (const c of l.concepts) assert.ok(g.src.includes(`'${c}'`) || g.src.includes(` c="${c}"`) || acts(id).includes(c), `${id} never practises ${c}`);
    for (const m of g.src.matchAll(/(?:g\.(?:ok|no)\('|<Ask [^>]*? c=")([a-z0-9-]+)['"]/g)) assert.ok(CONCEPT[m[1]], `${id} reports an unknown idea ${m[1]}`);
    assert.ok(g.src.includes('g.end()') || g.src.includes("'../toys'"), `${id} never ends`);
  }
});

/** New lessons whose own game is still being built. They are played as cards and questions until then. This list may only shrink. */
const TODO = readFileSync('tests/games-to-build.txt', 'utf8').split('\n').filter(Boolean);
test('the first sixteen worlds are hand-made, except for an honest to-do list', () => {
  for (const l of WORLDS.slice(0, 16).flatMap(w => w.units).flatMap(u => u.lessons)) assert.ok(games[l.id] || TODO.includes(l.id), l.id);
  for (const id of TODO) { assert.ok(LESSON_BY_ID[id], `${id} is not a lesson`); assert.ok(!games[id], `${id} has its game: take it off the list`); }
});

test('every lesson has its own sticker', () => {
  const all = LESSONS.map(l => STICKER[l.id]);
  LESSONS.forEach(l => { const s = STICKER[l.id]; assert.ok(s && s[0] && s[1], l.id); assert.ok(s[1].length <= 22, `${s[1]} is too long`); });
  assert.equal(new Set(all.map(s => s[1])).size, all.length, 'two stickers share a name');
  assert.deepEqual(Object.keys(STICKER).filter(id => !LESSON_BY_ID[id]), [], 'a sticker without a lesson');
});

const items = (): Item[] => LESSONS.flatMap(l => l.steps.map((s, i) => ({ uid: l.id + i, seed: i, step: s }) as Item)).filter(i => i.step.k !== 'learn' && i.step.k !== 'gen');
test('nobody can be stuck: a missed question returns at most twice, never harder, and ends', () => {
  for (const it of items()) {
    let q: Item[] = [it], asked = 0, taught = 0;
    while (q.length) { const x = q.shift()!; if (x.step.k === 'learn') { taught++; continue; } asked++; assert.ok(asked <= MAX_TRIES, `${it.uid} loops`); assert.equal(costsHeart(x), asked === 1 && it.step.k !== 'lab'); q = [...q, ...afterMiss(x)]; }
    assert.equal(asked, MAX_TRIES, it.uid); assert.ok(!it.step.c || taught === 1, `${it.uid} is never taught again`);
  }
});

test('the easier form keeps the right answer and has fewer traps', () => {
  for (const it of items()) for (const t of [1, 2]) {
    const s = it.step, e = easier(s, t, rngOf(7 + t));
    if (s.k === 'mc') { assert.ok(e.k === 'mc' && e.a[0] === s.a[0] && e.a.length <= Math.max(2, 4 - t) && e.a.length >= 2, it.uid); }
    if (s.k === 'num' && t === 2) { assert.ok(e.k === 'mc' && e.a.length >= 2 && new Set(e.a).size === e.a.length, `${it.uid} ${JSON.stringify((e as any).a)}`); }
    if (s.k === 'multi') assert.ok(e.k === 'multi' && e.yes.length === s.yes.length && e.no.length >= 1, it.uid);
    assert.equal(e.c, s.c);
  }
});

test('wrong numbers never sit within the accepted range', () => { for (const a of [0, 1, -3, 12, .5, .02, 250, 1e-4]) for (const tol of [0, .01, .5]) numberChoices(a, tol, rngOf(3)).forEach(x => assert.ok(Math.abs(x - a) > tol, `${a} ±${tol}: ${x}`)); });
test('every idea has a card to look at again', () => LESSONS.flatMap(l => l.concepts).forEach(c => { const k = lessonCard(c); assert.ok(k && k.k === 'learn' && k.body.length > 10, c); }));

test('a hand-made lesson is followed by a few old ideas, never its own', () => {
  const l = LESSONS[8], now = Date.UTC(2026, 0, 9), mem = Object.fromEntries(LESSONS.slice(0, 9).flatMap(x => x.concepts).map(c => [c, firstMemory(3, now - 4 * DAY)]));
  const f = flashbacks(l, { mem, mistakes: [] } as any, now, rngOf(1), 3);
  assert.ok(f.length >= 1 && f.length <= 3); f.forEach(x => assert.ok(x.flash && !l.concepts.includes(x.step.c!)));
  assert.equal(flashbacks(LESSONS[0], { mem: {}, mistakes: [] } as any, now, rngOf(1), 3).length, 0);
});

test('broken saved data never breaks the app', () => {
  const now = Date.UTC(2026, 0, 9), fresh = { xp: 0, gems: 100, hearts: 5, heartsAt: 0, doubleUntil: 0, streak: 0, bestStreak: 0, freezes: 0, weekXp: 0, tier: 0, sinceQuiz: 0, goal: 30, name: '', mem: {}, done: {}, xpDays: {}, bosses: {}, exams: {}, badges: {}, skipped: {}, papers: {}, chests: {}, projects: {}, mistakes: [], frozen: [], outfits: ['none'], outfit: 'none', quests: { day: '', list: [] }, settings: { sound: true, remind: null }, stats: { right: 0 } };
  for (const bad of [null, 7, 'x', [], {}, { xp: NaN, gems: -5, hearts: 99, tier: 40, heartsAt: now + 9 * DAY, mem: { a: { s: 'x' }, b: null, c: { s: 2, d: 5, at: now + DAY } }, mistakes: [null, {}], outfits: 'hat', outfit: 'crown', quests: null, settings: { sound: 'yes' }, stats: null, name: {} }]) {
    const o: any = sane(bad, fresh as any, now);
    assert.ok(o.xp >= 0 && o.gems >= 0 && o.hearts <= 5 && o.heartsAt <= now && o.tier < 20, JSON.stringify(bad));
    assert.ok(Array.isArray(o.mistakes) && Array.isArray(o.outfits) && o.outfits.includes(o.outfit)); assert.equal(typeof o.settings.sound, 'boolean');
    for (const m of Object.values<any>(o.mem)) assert.ok(m.s > 0 && m.at <= now);
  }
  const good = { ...fresh, xp: 420, name: 'Sam', done: { a: { n: 1, best: 3, at: now } } }; assert.equal((sane(good, fresh as any, now) as any).xp, 420); assert.deepEqual((sane(good, fresh as any, now) as any).done, good.done);
});
