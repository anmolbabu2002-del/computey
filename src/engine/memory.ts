/**
 * The memory model. Each concept the learner meets gets its own forgetting curve, following FSRS
 * (Free Spaced Repetition Scheduler): stability S is how many days until recall drops to 90%,
 * difficulty D is how stubborn the concept is for this learner.
 */
import { DAY, clamp } from './util';
export type Grade = 1 | 2 | 3 | 4; // again, hard, good, easy
export type Mem = { s: number; d: number; at: number; reps: number; lapses: number; echo?: boolean; seen?: string[]; born: number };

const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const MAX_S = 365;
const d0 = (g: number) => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);

/** Probability of recalling the concept right now. */
export function recall(m: Mem, now = Date.now()): number {
  const t = Math.max(0, now - m.at) / DAY;
  return Math.pow(1 + (19 / 81) * (t / m.s), -0.5);
}
export const dueAt = (m: Mem) => m.at + m.s * DAY;
export const isDue = (m: Mem, now = Date.now()) => recall(m, now) <= 0.9 + 1e-9;

export function firstMemory(g: Grade, now = Date.now()): Mem {
  return { s: W[g - 1], d: d0(g), at: now, reps: 1, lapses: g === 1 ? 1 : 0, echo: true, seen: [], born: now };
}
export function review(m: Mem, g: Grade, now = Date.now()): Mem {
  const t = (now - m.at) / DAY, R = recall(m, now);
  let s: number;
  if (t < 0.5) s = m.s * Math.exp(W[17] * (g - 3 + W[18])); // same-day practice only nudges stability
  else if (g === 1) s = Math.min(m.s, W[11] * Math.pow(m.d, -W[12]) * (Math.pow(m.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)));
  else s = m.s * (1 + Math.exp(W[8]) * (11 - m.d) * Math.pow(m.s, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * (g === 2 ? W[15] : g === 4 ? W[16] : 1));
  // cramming the same idea many times in a day must not fake long-term memory
  if (t < 0.5 && g > 1) s = Math.min(s, m.s * 1.45, Math.max(m.s, 6));
  const dd = m.d + (-W[6] * (g - 3)) * (10 - m.d) / 9;
  return { ...m, s: clamp(s, 0.2, MAX_S), d: clamp(W[7] * d0(4) + (1 - W[7]) * dd, 1, 10), at: now, reps: m.reps + 1, lapses: m.lapses + (g === 1 ? 1 : 0), echo: false };
}
/** What the learner sees: five memory stages, driven by stability. */
export const STAGES = ['Spark', 'Sprout', 'Solid', 'Strong', 'Welded'] as const;
export const stage = (m: Mem) => (m.s < 2 ? 0 : m.s < 7 ? 1 : m.s < 21 ? 2 : m.s < 70 ? 3 : 4);
