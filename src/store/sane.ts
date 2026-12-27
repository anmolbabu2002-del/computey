/** Saved data can be old, half-written or edited. Keep every field that makes sense and quietly replace the rest. */
import { QUEST_TEXT, TIERS } from '../engine/rewards';
import { DAY } from '../engine/util';
import { newKeys } from './oldkeys';
const num = (v: any) => typeof v === 'number' && Number.isFinite(v), obj = (v: any) => !!v && typeof v === 'object' && !Array.isArray(v);
const like = (v: any, d: any): boolean => (Array.isArray(d) ? Array.isArray(v) : typeof d === 'number' ? num(v) : obj(d) ? obj(v) : d === null ? v === null || num(v) : typeof v === typeof d);
const clean = <T>(o: any, ok: (v: any, k: string) => boolean): Record<string, T> => Object.fromEntries(Object.entries(obj(o) ? o : {}).filter(([k, v]) => ok(v, k))) as Record<string, T>;
const MIN0 = ['xp', 'gems', 'hearts', 'streak', 'bestStreak', 'freezes', 'weekXp', 'tier', 'sinceQuiz', 'goal'];

export function sane<T extends Record<string, any>>(saved: any, fresh: T, now = Date.now()): T {
  if (!obj(saved)) return fresh;
  const o: any = { ...fresh };
  for (const k in fresh) if (typeof fresh[k] !== 'function' && saved[k] !== undefined && like(saved[k], fresh[k])) o[k] = saved[k];
  for (const k of ['settings', 'stats']) o[k] = { ...fresh[k], ...clean(saved[k], (v, q) => q in fresh[k] && like(v, fresh[k][q])) };
  if (o.settings.remind !== null && !num(o.settings.remind)) o.settings.remind = null;
  for (const k of MIN0) o[k] = Math.max(0, Math.floor(o[k]));
  o.hearts = Math.min(5, o.hearts); o.tier = Math.min(TIERS.length - 1, o.tier); o.goal = Math.max(10, o.goal);
  // a phone whose clock was set wrong must not freeze hearts or memories in the future
  if (o.heartsAt > now) o.heartsAt = now;
  if (o.doubleUntil > now + DAY) o.doubleUntil = 0;
  o.mem = clean(o.mem, m => obj(m) && num(m.s) && m.s > 0 && num(m.d) && num(m.at));
  for (const k in o.mem) { const m = o.mem[k]; o.mem[k] = { ...m, at: Math.min(m.at, now), born: num(m.born) ? Math.min(m.born, now) : Math.min(m.at, now), reps: num(m.reps) ? m.reps : 1, lapses: num(m.lapses) ? m.lapses : 0, seen: Array.isArray(m.seen) ? m.seen.filter((x: any) => typeof x === 'string') : [] }; }
  o.done = clean(o.done, d => obj(d) && num(d.n) && num(d.at));
  for (const k in o.done) if (!num(o.done[k].best)) o.done[k] = { ...o.done[k], best: 0 };
  for (const k of ['xpDays', 'bosses', 'exams', 'badges', 'books']) o[k] = clean(o[k], num);
  for (const k of ['skipped', 'papers', 'chests']) o[k] = clean(o[k], v => v === true);
  for (const k of ['bosses', 'skipped', 'chests']) o[k] = newKeys(o[k]);
  o.projects = clean(o.projects, v => Array.isArray(v) && v.every(num));
  o.mistakes = o.mistakes.filter((m: any) => obj(m) && typeof m.id === 'string' && num(m.at)).slice(0, 80);
  o.frozen = o.frozen.filter((x: any) => typeof x === 'string'); o.outfits = o.outfits.filter((x: any) => typeof x === 'string');
  if (!o.outfits.includes('none')) o.outfits = ['none', ...o.outfits]; if (!o.outfits.includes(o.outfit)) o.outfit = 'none';
  if (typeof o.quests.day !== 'string' || !Array.isArray(o.quests.list) || !o.quests.list.every((q: any) => obj(q) && Object.hasOwn(QUEST_TEXT, q.k) && num(q.goal) && num(q.have))) o.quests = fresh.quests;
  o.name = String(o.name).slice(0, 24);
  if (obj(saved.weekNews) && ['from', 'to', 'rank'].every(k => num(saved.weekNews[k]))) o.weekNews = saved.weekNews;
  return o;
}
