/** Your progress: saved safely, moved to a new phone, never broken by an old or damaged file. */
/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

const mem = new Map<string, string>(), stub = (id: string, exports: any) => { const p = require.resolve(id); require.cache[p] = { id: p, filename: p, loaded: true, exports } as any; };
const phone = { getItem: async (k: string) => mem.get(k) ?? null, setItem: async (k: string, v: string) => { mem.set(k, v); }, removeItem: async (k: string) => { mem.delete(k); }, getAllKeys: async () => [...mem.keys()] };
stub('@react-native-async-storage/async-storage', { __esModule: true, default: phone }); stub('react-native', { AppState: { addEventListener: () => ({ remove() {} }) }, Platform: { OS: 'web' } });
const { safe, useSaving, COPY } = require('../src/store/safe') as typeof import('../src/store/safe');
const { useStore } = require('../src/store') as typeof import('../src/store');
const { sane } = require('../src/store/sane') as typeof import('../src/store/sane');
const { makeCopy, readCopy, bringBack } = require('../src/store/backup') as typeof import('../src/store/backup');
const { diskNow, replaceDisk } = require('../src/studio/useStudio') as typeof import('../src/studio/useStudio');
const { pieces } = require('../src/studio/disk') as typeof import('../src/studio/disk');
const { plan } = require('../src/engine/remind') as typeof import('../src/engine/remind');
const { buildJump, buildMistakes, bossKey, fixable, buildReview, buildBoss } = require('../src/engine/session') as typeof import('../src/engine/session');
const { UNITS, CONCEPT, LESSONS } = require('../src/content') as typeof import('../src/content');
const { firstMemory } = require('../src/engine/memory') as typeof import('../src/engine/memory');
const box = (x = 1) => JSON.stringify({ state: { xp: x }, version: 1 }), later = (ms = 30) => new Promise(r => setTimeout(r, ms));

test('a damaged save falls back to the copy, and a full phone is noticed', async () => {
  const d = new Map<string, string>(); let full = false, slow = 0; const s = safe({ getItem: async k => { if (slow-- > 0) throw new Error('busy'); return d.get(k) ?? null; }, setItem: async (k, v) => { if (full) throw new Error('SQLITE_FULL'); d.set(k, v); }, removeItem: async k => { d.delete(k); } }, 1);
  assert.equal(await s.getItem('a'), null); await s.setItem('a', box(5)); assert.equal(await s.getItem('a'), box(5)); await later(); assert.equal(d.get('a' + COPY), box(5));
  d.set('a', '{"state":{"xp":'); assert.equal(await s.getItem('a'), box(5), 'half a file'); d.delete('a'); assert.equal(await s.getItem('a'), box(5), 'no file');
  await s.setItem('a', box(6)); slow = 2; assert.equal(await s.getItem('a'), box(6), 'a slow phone');
  full = true; await s.setItem('a', box(7)); assert.equal(useSaving.getState().ok, false); full = false; await s.setItem('a', box(8)); assert.equal(useSaving.getState().ok, true); assert.equal(d.get('a'), box(8));
  const seen: string[] = [], t = safe({ getItem: async () => null, setItem: async (_, v) => { await later(v === '1' ? 20 : 1); seen.push(v); }, removeItem: async () => {} }, 1); void t.setItem('x', '1'); void t.setItem('x', '2'); await t.setItem('x', '3'); assert.deepEqual(seen, ['1', '2', '3']);
});
test('a copy of your progress comes back whole on a new phone', async () => {
  const id = LESSONS[0].id; useStore.setState({ ready: true, onboarded: true, name: 'Zoë 🦊', xp: 1234, streak: 6, done: { [id]: { n: 1, best: 1, at: Date.now() } }, mem: { [LESSONS[0].concepts[0]]: firstMemory(3, Date.now()) } });
  await replaceDisk({ files: { 'notes/a.py': 'print("🦊")' }, dirs: ['notes'], git: {} }); const c = await makeCopy(); assert.match(c.name, /^computey-\d{4}-\d\d-\d\d\.json$/);
  useStore.getState().reset(); await replaceDisk({ files: {}, dirs: [], git: {} }); assert.equal(useStore.getState().xp, 0); const r = readCopy(c.text)!; assert.ok(r); await bringBack(r);
  const s = useStore.getState(); assert.deepEqual([s.name, s.xp, s.onboarded, s.ready, !!s.done[id], Object.keys(s.mem).length], ['Zoë 🦊', 1234, true, true, true, 1]); assert.equal((await diskNow()).files['notes/a.py'], 'print("🦊")');
  for (const bad of ['', 'hello', '[]', '{}', 'null', '{"app":"computey"}', '{"app":"computey","state":[]}', '{"app":"other","state":{"xp":1}}', '{"app":"computey","state":{"xp":"9"}}']) assert.equal(readCopy(bad), null, bad);
  await bringBack({ at: 0, state: { xp: 5, done: 7, mem: [1], quests: { day: 'x', list: [{ k: 'constructor', goal: 1, have: 0 }] }, streak: -4, hearts: 99, settings: { sound: 'x' } }, disk: { files: { '../up': 'x', ok: 'y' } } });
  const t = useStore.getState(); assert.deepEqual([t.xp, Object.keys(t.done).length, t.streak, t.hearts, t.settings.sound], [5, 0, 0, 5, true]); assert.ok(t.quests.list.every(q => q.k !== ('constructor' as any))); assert.deepEqual(Object.keys((await diskNow()).files), ['ok']);
});
test('odd values in a save are repaired', () => {
  const f: any = { ...useStore.getState() }, o = sane({ done: { a: { n: 1, at: 2 }, b: { n: 1, at: 2, best: .5 }, c: 4 } }, f); assert.deepEqual(Object.fromEntries(Object.entries(o.done as any).map(([k, v]: any) => [k, v.best])), { a: 0, b: .5 });
});
test('big files are cut without breaking an emoji', () => { const s = 'ab🦊cd🦊🦊'; for (let n = 2; n < 14; n++) { const p = pieces(s, n); assert.equal(p.join(''), s); assert.ok(p.every(x => x.length <= n && !/[\ud800-\udbff]$/.test(x))); } assert.deepEqual(pieces(''), ['']); });
test('reminders never promise a streak that is gone', () => {
  const now = new Date(2026, 4, 10, 12).getTime(), hour = (n: { at: number }) => new Date(n.at).getHours(), day = (n: { at: number }) => new Date(n.at).getDate();
  const a = plan(now, 19, { streak: 5, lastDay: '2026-05-10', freezes: 0 }); assert.equal(a.length, 8); assert.ok(a.every(n => hour(n) === 19)); assert.equal(day(a[0]), 11, 'practised today: nothing more today'); assert.match(a[0].title, /5-day streak/); assert.ok(a.slice(1).every(n => !/streak/.test(n.title)));
  const b = plan(now, 19, { streak: 5, lastDay: '2026-05-09', freezes: 1 }); assert.equal(day(b[0]), 10); assert.match(b[0].title, /Keep your 5-day/); assert.match(b[1].title, /on ice/); assert.ok(b.slice(2).every(n => !/streak/.test(n.title)));
  const c = plan(now, 8, { streak: 0, lastDay: '', freezes: 1 }); assert.equal(day(c[0]), 11, 'eight o’clock has passed'); assert.ok(c.every(n => !/streak/.test(n.title))); assert.match(c[7].body, /don’t seem to help/); assert.equal(new Set(a.slice(1, 6).map(n => n.title)).size, 5);
});
test('the skip test asks about what you skip, all of it, without repeats', () => {
  const empty = { mem: {}, done: {}, mistakes: [], bosses: {}, exams: {}, skipped: {}, sinceQuiz: 0 }, w = (i: any) => UNITS.findIndex(u => u.lessons.some(l => l.concepts.includes(i.step.c)));
  for (const at of [1, 2, 5, 12, 30, 60, UNITS.length - 1]) for (let seed = 1; seed < 9; seed++) {
    const q = buildJump(UNITS[at], empty as any, seed); assert.ok(q.length >= 8 && q.length <= 12, `${at}: ${q.length}`); assert.ok(q.every(i => w(i) >= 0 && w(i) < at && i.step.k !== 'lab' && i.step.k !== 'learn' && !i.flash)); assert.equal(new Set(q.map(i => i.step.c)).size, q.length);
    const near = UNITS[at - 1].world; assert.ok(q.filter(i => CONCEPT[i.step.c!].world === near).length >= 7);
  }
  const some = { ...empty, bosses: Object.fromEntries(UNITS.slice(0, 10).map(u => [bossKey(u), 1])) }; assert.ok(buildJump(UNITS[14], some as any, 3).every(i => w(i) >= 10 && w(i) < 14));
});
test('no question twice in one session, and only mistakes that still exist', () => {
  const ids = LESSONS.slice(0, 3).flatMap(l => l.concepts).slice(0, 4), m = Object.fromEntries(ids.map(c => [c, firstMemory(3, 1)])), s: any = { mem: m, done: {}, mistakes: [{ id: 'gone/away#3', at: 1 }, { id: LESSONS[0].steps.find(x => x.k !== 'learn')!.id, at: 1 }] };
  for (let k = 1; k < 30; k++) for (const q of [buildReview(s, 14, 1e9, k), buildBoss(UNITS[0], s, 1e9, k)]) { const seen = q.map(i => i.step.id).filter(x => x && !x.startsWith('~gen')); assert.equal(new Set(seen).size, seen.length, seen.join()); }
  assert.equal(fixable(s).length, 1); assert.equal(buildMistakes(s).length, 1);
});
