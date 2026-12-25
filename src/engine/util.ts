export type Rng = () => number;
/** Small seeded generator (mulberry32) so sessions and tests can be reproduced. */
export function rngOf(seed: number): Rng {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export function shuffle<T>(a: readonly T[], r: Rng = Math.random): T[] { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
export const pick = <T,>(a: readonly T[], r: Rng = Math.random): T => a[Math.floor(r() * a.length)];
export const int = (lo: number, hi: number, r: Rng = Math.random) => lo + Math.floor(r() * (hi - lo + 1));
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const DAY = 86400000;
/** Local calendar day, YYYY-MM-DD. */
export function dayKey(t = Date.now()): string { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
/** Whole calendar days from a to b (both dayKeys). Noon avoids daylight-saving edges. */
export function daysBetween(a: string, b: string): number { return Math.round((new Date(b + 'T12:00:00').getTime() - new Date(a + 'T12:00:00').getTime()) / DAY); }
export const addDays = (k: string, n: number) => { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return dayKey(d.getTime()); };
export const weekKey = (t = Date.now()) => { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d.getTime()); };
export const fmt = (n: number, d = 2) => { const r = Number(n.toFixed(d)); return Object.is(r, -0) ? '0' : String(r); };
