/**
 * What happens when someone keeps missing the same thing. Nobody is ever stuck in a loop:
 *   1st miss  read why, the question comes back later in an easier form
 *   2nd miss  the idea is taught again right before the easiest form
 *   3rd miss  the answer is shown, the lesson moves on, and the idea returns another day
 * Only the very first miss can cost a heart, and hands-on activities never do.
 */
import { CONCEPT, LESSON_BY_ID } from '../content';
import type { Step } from '../content/dsl';
import type { Item } from './session';
import { Rng, fmt, rngOf, shuffle } from './util';

export const MAX_TRIES = 3;
/** Believable wrong numbers near the right one. */
export function numberChoices(a: number, tol: number, r: Rng, n = 2): number[] {
  const whole = Number.isInteger(a), c = shuffle(whole ? [a + 1, a - 1, a + 2, a * 2, a + 10, -a] : [a * 2, a / 2, a * 1.25, a * .75, a + 1, -a], r).map(x => +x.toFixed(4));
  const out: number[] = []; for (const x of c) if (Math.abs(x - a) > tol * 2 + 1e-6 && !out.includes(x) && fmt(x, 4) !== fmt(a, 4)) out.push(x);
  return out.slice(0, n);
}
/** The same question with less to get lost in. */
export function easier(s: Step, tries: number, r: Rng): Step {
  const keep = tries >= 2 ? 1 : 2, tags = { c: s.c, id: s.id };
  switch (s.k) {
    case 'mc': return { ...s, a: [s.a[0], ...shuffle(s.a.slice(1), r).slice(0, keep)] };
    case 'multi': return { ...s, no: shuffle(s.no, r).slice(0, keep) };
    case 'fill': case 'code': return { ...s, no: tries >= 2 ? [] : s.no.slice(0, 1) };
    case 'match': return { ...s, pairs: s.pairs.length > 3 ? shuffle(s.pairs, r).slice(0, 3) : s.pairs };
    case 'num': { if (tries < 2) return s; const u = s.unit ? ' ' + s.unit : ''; return { k: 'mc', q: s.q, v: s.v, why: s.why, a: [s.a, ...numberChoices(s.a, s.tol ?? 0, r)].map(x => fmt(x, 4) + u), ...tags }; }
    default: return s;
  }
}
/** The card that first taught an idea. */
export function lessonCard(c?: string): Step | null {
  const k = c ? CONCEPT[c] : undefined; if (!k) return null;
  const s = LESSON_BY_ID[k.lesson]?.steps.find(x => x.k === 'learn' && x.term === k.term);
  return s && s.k === 'learn' ? { ...s, title: 'Let’s look again', body: `**${k.term}**\n\n${s.body}` } : { k: 'learn', title: 'Let’s look again', body: `**${k.term}**: ${k.def}` };
}
/** What to add to the end of the session after a miss. */
export function afterMiss(it: Item): Item[] {
  const t = (it.tries ?? 0) + 1; if (t >= MAX_TRIES) return [];
  const again: Item = { ...it, uid: it.uid + 'r', retry: true, tries: t, seed: it.seed + 1, base: it.base ?? it.step, step: easier(it.base ?? it.step, t, rngOf(it.seed + t)) };
  const card = t === 2 ? lessonCard(it.step.c) : null;
  return card ? [{ uid: it.uid + 'c', seed: it.seed, step: card }, again] : [again];
}
export const costsHeart = (it: Item) => !it.tries && it.step.k !== 'lab';
