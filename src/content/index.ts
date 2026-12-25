import type { Concept, Lesson, Step, Unit, World } from './dsl';
import { WORLDS } from './worlds';

export { WORLDS };
export const UNITS: Unit[] = WORLDS.flatMap(w => w.units);
export const LESSONS: Lesson[] = UNITS.flatMap(u => u.lessons);
export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const worldOf = (id: string): World => WORLDS.find(w => w.id === id) ?? WORLDS[0];
export const CONCEPTS: Concept[] = [];
export const CONCEPT: Record<string, Concept> = {};
for (const l of LESSONS) {
  for (const s of l.steps) if (s.k === 'learn' && s.term) { const c: Concept = { id: s.c!, term: s.term, def: s.def!, world: l.world, unit: l.unit, lesson: l.id, qs: [], gens: [] }; if (!CONCEPT[c.id]) { CONCEPTS.push(c); CONCEPT[c.id] = c; } }
  for (const s of l.steps) if (s.k !== 'learn' && s.c && CONCEPT[s.c]) { if (s.k === 'gen') CONCEPT[s.c].gens.push(s.g); else CONCEPT[s.c].qs.push(s); }
}
export function stepById(id: string): Step | undefined { const i = id.lastIndexOf('#'); return LESSON_BY_ID[id.slice(0, i)]?.steps[+id.slice(i + 1)]; }
export const EXERCISES = LESSONS.reduce((n, l) => n + l.steps.filter(s => s.k !== 'learn').length, 0);
