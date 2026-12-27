/** Builds every kind of session: lessons with interleaved flashbacks, workouts, quizzes, bosses and exams. */
import { CONCEPTS, LESSONS, LESSON_BY_ID, UNITS, WORLDS, stepById, worldOf } from '../content';
import { GENS } from '../content/gens';
import type { Concept, Lesson, Step, Unit } from '../content/dsl';
import { mc, slug, tf } from '../content/dsl';
import type { State } from '../store';
import { Mem, isDue, recall } from './memory';
import { Rng, hash, pick, rngOf, shuffle } from './util';

/** `tries` counts earlier misses of this same question; `base` is its original, full-strength form. */
export type Item = { step: Step; uid: string; seed: number; flash?: boolean; retry?: boolean; tries?: number; base?: Step };
export type Snapshot = Pick<State, 'mem' | 'done' | 'mistakes'>;
const isQ = (s: Step) => s.k !== 'learn';
let n = 0;
const item = (step: Step, r: Rng, o: Partial<Item> = {}): Item => ({ step: real(step, r), uid: 'i' + n++, seed: Math.floor(r() * 1e9), ...o });

/** Turn a generator reference into a concrete question. */
export function real(s: Step, r: Rng): Step { return s.k === 'gen' ? { ...GENS[s.g](r), c: s.c, id: s.id } : s; }

/** Questions written on the fly from a concept's glossary entry, so every concept can be tested several ways. */
export function defQuestion(c: Concept, r: Rng, mode = Math.floor(r() * 3)): Step {
  const near = shuffle(CONCEPTS.filter(x => x.id !== c.id && x.world === c.world), r).sort((a, b) => (a.unit === c.unit ? 0 : 1) - (b.unit === c.unit ? 0 : 1)).slice(0, 6);
  const others = shuffle(near, r).slice(0, 3);
  const s = mode === 0 ? mc(`Which idea is this?\n**“${c.def}”**`, [c.term, ...others.map(o => o.term)], `That is **${c.term}**.`)
    : mode === 1 ? mc(`What does **${c.term}** mean?`, [c.def, ...others.slice(0, 2).map(o => o.def)], `**${c.term}**: ${c.def}`)
      : r() < .5 ? tf(`**${c.term}**: ${c.def}`, true, `Right, that is exactly what ${c.term} means.`) : tf(`**${c.term}**: ${others[0].def}`, false, `That describes **${others[0].term}**. ${c.term}: ${c.def}`);
  return { ...s, c: c.id, id: `~${c.id}~${mode}` };
}
const words = (t: string) => t.toLowerCase().normalize('NFKD').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !/^(the|and|for|with|what|how|your|from|that|into|are|you|not|does|can)$/.test(w)).map(w => w.slice(0, 5));
/** A question asked outside its own lesson needs a little context: its topic, unless that would give the answer away. */
export function topicOf(s: Step): string | null {
  const c = s.c ? CONCEPTS_BY[s.c] : undefined;
  if (!c || s.id?.startsWith(`~${c.id}`)) return null;
  const right = s.k === 'mc' ? s.a[0] : s.k === 'multi' ? s.yes.join(' ') : s.k === 'fill' || s.k === 'code' ? [...(s.k === 'code' ? s.src : s.q).matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1]).join(' ') : '';
  const hit = new Set(words(right)), safe = (t: string) => !words(t).some(w => hit.has(w)), term = c.term.replace(/ \(.*\)$/, '');
  const lesson = LESSON_BY_ID[c.lesson]?.name ?? '';
  return safe(term) ? term : safe(lesson) ? lesson : worldOf(c.world).name;
}
const HARD: Record<string, number> = { tf: 0, mc: 1, match: 1, sort: 2, multi: 2, order: 2, fill: 3, num: 4, code: 4, bug: 3, lab: 3, gen: 4 };

/** Choose how to test a concept: avoid recently seen questions, and ask harder forms as memory gets stronger. */
export function questionFor(cid: string, m: Mem | undefined, r: Rng, o: { labs?: boolean; quick?: boolean; /** questions this session has asked already */ used?: Set<string> } = {}): Step | null {
  const c = CONCEPTS_BY[cid]; if (!c) return null;
  const seen = new Set([...(m?.seen ?? []), ...(o.used ?? [])]);
  let pool: Step[] = c.qs.filter(q => (o.labs !== false || q.k !== 'lab') && (!o.quick || q.k === 'mc' || q.k === 'tf'));
  const defs = [0, 1, 2].filter(k => !seen.has(`~${cid}~${k}`)), fresh = pool.filter(q => !seen.has(q.id!));
  // everything has been asked lately: bring back the form the learner has not seen for the longest time
  if (!fresh.length && !defs.length && (o.quick || !c.gens.length)) {
    const old = [...(m?.seen ?? [])].reverse().filter(id => !o.used?.has(id)).find(id => id.startsWith(`~${cid}~`) || pool.some(q => q.id === id));
    if (old?.startsWith('~')) return defQuestion(c, r, Number(old.at(-1)));
    const q = pool.find(x => x.id === old); if (q) return real(q, r);
  }
  pool = fresh;
  const want = m ? Math.min(4, Math.log2(1 + m.s)) : 1;
  const cand = [...pool.map(q => ({ q, w: 3 / (1 + Math.abs((HARD[q.k] ?? 1) - want)) })), ...(o.quick ? [] : c.gens.map(g => ({ q: { k: 'gen', g, c: cid, id: `~gen~${g}` } as Step, w: 2.4 }))), ...defs.map(k => ({ q: null, k, w: want < 1.5 ? 1.2 : .7 }))] as { q: Step | null; k?: number; w: number }[];
  if (!cand.length) return defQuestion(c, r);
  let t = r() * cand.reduce((a, b) => a + b.w, 0);
  for (const x of cand) { t -= x.w; if (t <= 0) return x.q ? real(x.q, r) : defQuestion(c, r, x.k); }
  return defQuestion(c, r);
}
const CONCEPTS_BY: Record<string, Concept> = Object.fromEntries(CONCEPTS.map(c => [c.id, c]));

/** Known concepts, weakest memory first. */
export const weakest = (mem: Record<string, Mem>, now = Date.now()) => Object.keys(mem).filter(k => CONCEPTS_BY[k]).sort((a, b) => recall(mem[a], now) - recall(mem[b], now));
export const dueList = (mem: Record<string, Mem>, now = Date.now()) => weakest(mem, now).filter(k => isDue(mem[k], now));
export const rusty = (mem: Record<string, Mem>, now = Date.now()) => weakest(mem, now).filter(k => recall(mem[k], now) < 0.8);
/** The gate: when this many ideas have rusted, new lessons wait for a memory workout. */
export const RUST_LIMIT = 12, QUIZ_EVERY = 4;

/** Avoid two questions in a row from the same unit, so the brain has to switch (interleaving). */
export function interleave(ids: string[]): string[] {
  const left = ids.slice(), o: string[] = [];
  while (left.length) { const l = o[o.length - 1], lc = l ? CONCEPTS_BY[l] : undefined; let i = left.findIndex(x => !lc || CONCEPTS_BY[x].lesson !== lc.lesson && (CONCEPTS_BY[x].world !== lc.world || CONCEPTS_BY[x].unit !== lc.unit)); if (i < 0) i = left.findIndex(x => CONCEPTS_BY[x].lesson !== lc!.lesson); if (i < 0) i = 0; o.push(left.splice(i, 1)[0]); }
  return o;
}

/** Old ideas to slip into a lesson: echoes first (the last lessons get tested again right away), then whatever fades most. */
export function flashbacks(l: Lesson, s: Snapshot, now: number, r: Rng, max = 4): Item[] {
  const own = new Set(l.concepts), known = weakest(s.mem, now).filter(c => !own.has(c));
  const echo = known.filter(c => s.mem[c].echo).sort((a, b) => s.mem[b].at - s.mem[a].at).slice(0, 2);
  const fade = known.filter(c => !echo.includes(c)).slice(0, max - echo.length);
  return (interleave([...echo, ...fade]).map(c => questionFor(c, s.mem[c], r, { labs: false })).filter(Boolean) as Step[]).map(q => item(q, r, { flash: true }));
}
export function buildLesson(l: Lesson, s: Snapshot, now = Date.now(), seed = now): Item[] {
  const r = rngOf(seed ^ hash(l.id)), items = l.steps.map(st => item(st, r)), f = flashbacks(l, s, now, r);
  // one opens the lesson as a warm-up, the rest are woven in after questions, never straight after a teaching card
  const out: Item[] = [];
  if (f.length) out.push(f.shift()!);
  const qs = items.map((x, i) => (isQ(x.step) ? i : -1)).filter(i => i >= 0), gap = Math.max(2, Math.floor(qs.length / (f.length + 1)));
  let q = 0;
  items.forEach((x, i) => { out.push(x); if (isQ(x.step)) { q++; if (f.length && q % gap === 0 && i < items.length - 1) out.push(f.shift()!); } });
  return [...out, ...f];
}
const build = (ids: string[], s: Snapshot, r: Rng, o: { labs?: number; quick?: boolean; flash?: (c: string) => boolean } = {}): Item[] => {
  let labs = o.labs ?? 3; const used = new Set<string>();
  return interleave(ids).map(c => { const q = questionFor(c, s.mem[c], r, { labs: labs > 0, quick: o.quick, used }); if (q?.k === 'lab') labs--; if (q?.id && !q.id.startsWith('~gen')) used.add(q.id); return q ? item(q, r, { flash: o.flash ? o.flash(c) : true }) : null; }).filter(Boolean) as Item[];
};
export function buildReview(s: Snapshot, count = 14, now = Date.now(), seed = now): Item[] {
  const r = rngOf(seed); let ids = weakest(s.mem, now).slice(0, count);
  while (ids.length && ids.length < Math.min(count, 8)) ids = [...ids, ...ids.slice(0, count - ids.length)];
  return build(ids, s, r);
}
/** Pop quiz: half from the latest lessons, half from anywhere in the past. */
export function buildQuiz(s: Snapshot, now = Date.now(), seed = now): Item[] {
  const r = rngOf(seed), all = Object.keys(s.mem).filter(k => CONCEPTS_BY[k]), recent = shuffle([...all].sort((a, b) => s.mem[b].born - s.mem[a].born).slice(0, 12), r).slice(0, 5);
  const old = weakest(s.mem, now).filter(c => !recent.includes(c)).slice(0, 5);
  return build([...recent, ...old], s, r, { labs: 1 });
}
export function buildBoss(u: Unit, s: Snapshot, now = Date.now(), seed = now): Item[] {
  const r = rngOf(seed), own = u.lessons.flatMap(l => l.concepts), mine = shuffle(own, r).slice(0, 12);
  while (mine.length < 9) mine.push(pick(own, r));
  const old = weakest(s.mem, now).filter(c => !own.includes(c)).slice(0, 4);
  return build([...mine, ...old], s, r, { labs: 3, flash: c => !own.includes(c) });
}
/** Jumping ahead: questions about what you would skip, from every part of it, most of them from the part right before the landing spot. */
export function buildJump(u: Unit, s: Snapshot & Snap2, seed = Date.now(), count = 12): Item[] {
  const r = rngOf(seed), i = UNITS.indexOf(u), left = UNITS.slice(0, i).filter(x => !unitDone(s, x)), skip = left.length ? left : UNITS.slice(Math.max(0, i - 1), Math.max(1, i)), near = skip[skip.length - 1].world;
  const bags = (us: Unit[]) => shuffle(us, r).map(x => shuffle(x.lessons.flatMap(l => l.concepts).filter(c => CONCEPTS_BY[c]?.qs.some(q => q.k !== 'lab')), r)), take = (b: string[][], n: number) => { const o: string[] = []; for (let k = 0; o.length < n && b.some(x => x.length); k++) { const x = b[k % b.length].pop(); if (x) o.push(x); } return o; };
  const far = take(bags(skip.filter(x => x.world !== near)), Math.floor(count * .4)), close = take(bags(skip.filter(x => x.world === near)), count - far.length);
  return build([...far, ...close], s, r, { labs: 0, flash: () => false });
}
export function buildExam(worldId: string, s: Snapshot, now = Date.now(), seed = now, count = 24): Item[] {
  const r = rngOf(seed), w = worldOf(worldId), per = Math.ceil((count - 4) / w.units.length);
  const mine = w.units.flatMap(u => shuffle(u.lessons.flatMap(l => l.concepts), r).slice(0, per)), old = weakest(s.mem, now).filter(c => CONCEPTS_BY[c].world !== worldId).slice(0, 4);
  return build([...shuffle(mine, r).slice(0, count - 4), ...old], s, r, { labs: 3, flash: c => CONCEPTS_BY[c].world !== worldId });
}
/** Missed questions that still exist: an update of the app can rewrite a few. */
export const fixable = (s: Pick<State, 'mistakes'>) => s.mistakes.map(m => stepById(m.id)).filter(Boolean) as Step[];
export function buildMistakes(s: Snapshot, seed = Date.now()): Item[] {
  const r = rngOf(seed);
  return fixable(s).slice(0, 12).map(st => item(st, r, { flash: true }));
}
export function buildSprint(s: Snapshot, seed = Date.now()): Item[] {
  const r = rngOf(seed), ids = shuffle(Object.keys(s.mem).filter(k => CONCEPTS_BY[k]), r), o: Item[] = [];
  for (let i = 0; i < 60 && ids.length; i++) { const c = CONCEPTS_BY[ids[i % ids.length]]; o.push(item(r() < .55 ? defQuestion(c, r, pick([0, 2], r)) : questionFor(c.id, undefined, r, { labs: false, quick: true })!, r, { flash: true })); }
  return o;
}
export function buildConcept(cid: string, s: Snapshot, seed = Date.now()): Item[] {
  const r = rngOf(seed), c = CONCEPTS_BY[cid];
  const qs = [...shuffle(c.qs, r).slice(0, 5), ...c.gens.slice(0, 2).map(g => ({ k: 'gen', g, c: cid, id: `~gen~${g}` }) as Step)];
  let k = 0; while (qs.length < 5) qs.push(defQuestion(c, r, k++ % 3));
  return qs.map(q => item(q, r, { flash: true }));
}

// ------------------------------------------------------------------ progress along the path
export type Snap2 = Pick<State, 'done' | 'bosses' | 'exams' | 'skipped' | 'mem' | 'sinceQuiz'>;
/** Units are saved by name, so adding a unit later never mixes up what somebody has already beaten. */
export const bossKey = (u: Unit) => `${u.world}:${slug(u.name)}`;
export const unitOpen = (s: Snap2, u: Unit) => { const i = UNITS.indexOf(u); return i === 0 || !!s.skipped[bossKey(u)] || unitDone(s, UNITS[i - 1]); };
export const unitDone = (s: Snap2, u: Unit): boolean => !!s.bosses[bossKey(u)] || !!s.skipped['done:' + bossKey(u)];
export const lessonOpen = (s: Snap2, l: Lesson) => { if (s.done[l.id]) return true; const u = UNITS.find(x => x.world === l.world && x.idx === l.unit)!; if (!unitOpen(s, u)) return false; const i = u.lessons.indexOf(l); return i === 0 || !!s.done[u.lessons[i - 1].id] || unitDone(s, u); };
/** The next thing to do on the path. */
export function nextUp(s: Snap2): { unit: Unit; lesson?: Lesson } | null {
  for (const u of UNITS) { if (unitDone(s, u)) continue; const l = u.lessons.find(x => !s.done[x.id]); return { unit: u, lesson: l }; }
  return null;
}
export const gateFor = (s: Snap2, now = Date.now()): 'rust' | 'quiz' | null => (rusty(s.mem, now).length >= RUST_LIMIT ? 'rust' : s.sinceQuiz >= QUIZ_EVERY && Object.keys(s.mem).length >= 6 ? 'quiz' : null);
export { LESSONS, LESSON_BY_ID, WORLDS };
