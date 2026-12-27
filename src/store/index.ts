import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Outfit } from '../ui/Mascot';
import { Grade, Mem, firstMemory, review, stage } from '../engine/memory';
import { ACHIEVEMENTS, DEMOTE, PROMOTE, QUEST_GEMS, Quest, Stats, TIERS, leagueBoard, levelOf, questsFor, tierOf } from '../engine/rewards';
import { safe } from './safe';
import { sane } from './sane';
import { addDays, clamp, dayKey, daysBetween, weekKey } from '../engine/util';

export const MAX_HEARTS = 5, HEART_MS = 25 * 60000;
export type SessionKind = 'lesson' | 'review' | 'quiz' | 'boss' | 'exam' | 'jump' | 'mistakes' | 'sprint' | 'interview' | 'concept' | 'quest';
export type Answer = { c?: string; ok: boolean; id: string; flash?: boolean; retry?: boolean; lab?: boolean; ms: number };
export type Result = { kind: SessionKind; key: string; answers: Answer[]; learned: string[]; best: number; passed: boolean; score?: number; unlocks?: string[] };
export type Reward = { xp: number; parts: [string, number][]; gems: number; streakUp: boolean; streak: number; level?: number; title?: string; quests: Quest[]; badges: { id: string; tier: number }[]; acc: number; perfect: boolean; goalHit: boolean; stronger: number };
export type Mistake = { id: string; c?: string; at: number };

const zero: Stats = { lessons: 0, xp: 0, streak: 0, perfect: 0, flash: 0, reviews: 0, bosses: 0, exams: 0, labs: 0, combo: 0, concepts: 0, solid: 0, projects: 0, papers: 0, night: 0, early: 0, comeback: 0, correct: 0, sprint: 0, digit: 0, built: 0, masters: 0 };

type Data = {
  ready: boolean; onboarded: boolean; name: string; why: string; goal: number; joined: string;
  xp: number; xpDays: Record<string, number>; gems: number; hearts: number; heartsAt: number;
  streak: number; bestStreak: number; lastDay: string; freezes: number; frozen: string[];
  done: Record<string, { n: number; best: number; at: number }>; bosses: Record<string, number>; exams: Record<string, number>; skipped: Record<string, true>;
  mem: Record<string, Mem>; mistakes: Mistake[]; sinceQuiz: number;
  quests: { day: string; list: Quest[] }; week: string; weekXp: number; tier: number; weekNews?: { from: number; to: number; rank: number };
  stats: Stats; badges: Record<string, number>; doubleUntil: number;
  outfits: Outfit[]; outfit: Outfit; projects: Record<string, number[]>; papers: Record<string, true>; /** Library: 1 on my list, 2 finished. */ books: Record<string, number>; world: string; chests: Record<string, true>;
  settings: { sound: boolean; haptics: boolean; dark: boolean; calm: boolean; hearts: boolean; remind: number | null };
};
type Actions = {
  set: (p: Partial<Data>) => void; setting: (p: Partial<Data['settings']>) => void; tick: () => void;
  loseHeart: () => void; addHearts: (n: number) => void; buy: (cost: number, p: (d: Data) => Partial<Data>) => boolean;
  finish: (r: Result) => Reward; claimQuest: (i: number) => number; openChest: (id: string) => number;
  toggleProject: (id: string, step: number, total: number) => boolean; togglePaper: (id: string) => void; shelve: (id: string, v: 0 | 1 | 2) => number; bump: (k: keyof Stats, v?: number, max?: boolean) => void; reset: () => void; /** Puts a saved copy in place of everything here. */ restore: (saved: unknown) => void;
};
export type State = Data & Actions;

const fresh = (): Data => ({
  ready: false, onboarded: false, name: '', why: '', goal: 30, joined: dayKey(), xp: 0, xpDays: {}, gems: 60, hearts: MAX_HEARTS, heartsAt: Date.now(),
  streak: 0, bestStreak: 0, lastDay: '', freezes: 1, frozen: [], done: {}, bosses: {}, exams: {}, skipped: {}, mem: {}, mistakes: [], sinceQuiz: 0,
  quests: { day: '', list: [] }, week: weekKey(), weekXp: 0, tier: 0, stats: zero, badges: {}, doubleUntil: 0, outfits: ['none'], outfit: 'none', projects: {}, papers: {}, books: {}, world: 'boot', chests: {},
  settings: { sound: true, haptics: true, dark: false, calm: false, hearts: true, remind: null },
});

const KEY = 'computey-v1', disk = safe(AsyncStorage);
export const useStore = create<State>()(persist((set, get) => ({
  ...fresh(),
  set: p => set(p),
  setting: p => set(s => ({ settings: { ...s.settings, ...p } })),

  /** Roll the clock forward: hearts, streak freezes, daily quests and the weekly league. */
  tick: () => {
    const s = get(), now = Date.now(), today = dayKey(now), p: Partial<Data> = {};
    if (s.heartsAt > now) p.heartsAt = now;
    if (s.hearts < MAX_HEARTS) {
      const n = Math.floor((now - s.heartsAt) / HEART_MS);
      if (n > 0) { p.hearts = Math.min(MAX_HEARTS, s.hearts + n); p.heartsAt = s.heartsAt + n * HEART_MS; }
    }
    if (s.streak > 0 && s.lastDay) {
      const gap = daysBetween(s.lastDay, today) - 1;
      if (gap > 0) {
        if (gap <= s.freezes) { p.freezes = s.freezes - gap; p.frozen = [...s.frozen, ...Array.from({ length: gap }, (_, i) => addDays(s.lastDay, i + 1))].slice(-60); p.lastDay = addDays(today, -1); }
        else p.streak = 0;
      }
    }
    if (s.quests.day !== today) p.quests = { day: today, list: questsFor(today, s.goal) };
    const wk = weekKey(now);
    if (s.week !== wk) {
      if (s.weekXp > 0) {
        const end = new Date(s.week + 'T00:00:00').getTime() + 7 * 86400000;
        const rank = leagueBoard(s.week, s.tier, s.weekXp, s.name, end).findIndex(r => r.me) + 1;
        const to = clamp(s.tier + (rank <= PROMOTE ? 1 : rank > 15 - DEMOTE ? -1 : 0), 0, TIERS.length - 1);
        p.weekNews = { from: s.tier, to, rank }; p.tier = to;
      }
      p.week = wk; p.weekXp = 0;
    }
    if (Object.keys(p).length) set(p);
  },
  loseHeart: () => set(s => (s.settings.hearts ? { hearts: Math.max(0, s.hearts - 1), heartsAt: s.hearts === MAX_HEARTS ? Date.now() : s.heartsAt } : {})),
  addHearts: n => set(s => ({ hearts: clamp(s.hearts + n, 0, MAX_HEARTS) })),
  buy: (cost, f) => { const s = get(); if (s.gems < cost) return false; set({ gems: s.gems - cost, ...f(s) }); return true; },
  bump: (k, v = 1, max) => { set(s => ({ stats: { ...s.stats, [k]: max ? Math.max(s.stats[k], v) : s.stats[k] + v } })); awardBadges(set, get); },

  finish: r => {
    get().tick();
    const s = get(), now = Date.now(), today = dayKey(now), hour = new Date(now).getHours();
    const first = r.answers.filter(a => !a.retry), right = first.filter(a => a.ok).length, acc = first.length ? right / first.length : 1, perfect = first.length > 0 && right === first.length;
    // --- memory: one grade per concept per session, the worst first attempt counts
    const mem = { ...s.mem }, by: Record<string, Answer[]> = {};
    first.forEach(a => { if (a.c) (by[a.c] ??= []).push(a); });
    let stronger = 0;
    const touch = (c: string, g: Grade, ids: string[]) => {
      const old = mem[c], m = old ? review(old, g, now) : firstMemory(g, now);
      m.seen = [...ids, ...(old?.seen ?? [])].slice(0, 4); mem[c] = m;
      if (old && m.s > old.s) stronger++;
    };
    for (const c in by) {
      const a = by[c], bad = a.filter(x => !x.ok).length, slow = a.reduce((t, x) => t + x.ms, 0) / a.length > 45000;
      touch(c, bad === 0 ? (slow ? 2 : mem[c] && a.some(x => x.flash) && a.every(x => x.ms < 7000) ? 4 : 3) : bad / a.length <= 0.34 ? 2 : 1, a.map(x => x.id));
    }
    r.learned.forEach(c => { if (!mem[c]) touch(c, 3, []); });
    // --- mistake notebook
    const fixed = new Set(r.kind === 'mistakes' ? r.answers.filter(a => a.ok).map(a => a.id) : []);
    const comeback = s.mistakes.filter(m => fixed.has(m.id)).length;
    const missed = first.filter(a => !a.ok && !a.id.startsWith('~'));
    const missIds = new Set(missed.map(a => a.id));
    const mistakes = [...missed.map(a => ({ id: a.id, c: a.c, at: now })), ...s.mistakes.filter(m => !fixed.has(m.id) && !missIds.has(m.id))].slice(0, 80);
    // --- xp
    const parts: [string, number][] = [];
    const isNew = r.kind === 'lesson' && !s.done[r.key];
    const base = { lesson: isNew ? 12 : 6, review: 12, quiz: 10, boss: 30, exam: 80, jump: 40, mistakes: 8, sprint: 0, interview: 20, concept: 5, quest: r.score ?? 0 }[r.kind], built = r.kind === 'quest' && r.passed && !s.chests['quest:' + r.key];
    if (r.passed && base) parts.push([({ lesson: 'Lesson complete', review: 'Memory workout', quiz: 'Pop quiz', boss: 'Boss defeated', exam: 'World exam', jump: 'Jumped ahead', mistakes: 'Mistakes fixed', sprint: '', interview: 'Interview round', concept: 'Focus session', quest: 'Built it yourself' })[r.kind], base]);
    if (right) parts.push(['Correct answers', right]);
    if (r.passed && perfect && first.length >= 4) parts.push(['Perfect run', 8]);
    if (r.best >= 5) parts.push([`Combo x${r.best}`, Math.min(10, Math.floor(r.best / 2))]);
    const fl = first.filter(a => a.flash && a.ok).length;
    if (fl && r.kind === 'lesson') parts.push(['Flashbacks', fl * 2]);
    let xp = parts.reduce((t, x) => t + x[1], 0);
    if (s.doubleUntil > now) { parts.push(['Double XP', xp]); xp *= 2; }
    // --- streak
    const streakUp = s.lastDay !== today && r.passed, streak = streakUp ? s.streak + 1 : s.streak;
    // --- quests
    const before = s.quests.list;
    const labs = r.answers.filter(a => a.lab && a.ok).length;
    const gain = { xp, lessons: r.kind === 'lesson' && r.passed ? 1 : 0, perfect: r.kind === 'lesson' && perfect ? 1 : 0, flash: fl, review: r.kind === 'review' || r.kind === 'mistakes' ? 1 : 0, correct: right, labs, combo: 0 };
    const list = before.map(q => ({ ...q, have: Math.min(q.goal, q.k === 'combo' ? Math.max(q.have, r.best) : q.have + gain[q.k]) }));
    const quests = list.filter((q, i) => q.have >= q.goal && before[i].have < before[i].goal);
    // --- progress
    const day = (s.xpDays[today] ?? 0) + xp, goalHit = (s.xpDays[today] ?? 0) < s.goal && day >= s.goal;
    const p: Partial<Data> = {
      mem, mistakes, xp: s.xp + xp, xpDays: { ...s.xpDays, [today]: day }, weekXp: s.weekXp + xp, streak, bestStreak: Math.max(s.bestStreak, streak), lastDay: streakUp ? today : s.lastDay, quests: { day: s.quests.day, list },
    };
    let gems = 0;
    if (r.passed) {
      if (r.kind === 'lesson') { const d = s.done[r.key]; p.done = { ...s.done, [r.key]: { n: (d?.n ?? 0) + 1, best: Math.max(d?.best ?? 0, acc), at: now } }; if (isNew) { p.sinceQuiz = s.sinceQuiz + 1; gems += perfect ? 5 : 2; } }
      if (r.kind === 'quiz') { p.sinceQuiz = 0; gems += 5; }
      if (r.kind === 'boss') { if (!s.bosses[r.key]) gems += 20; p.bosses = { ...s.bosses, [r.key]: now }; p.sinceQuiz = 0; }
      if (r.kind === 'exam') { if (!s.exams[r.key]) gems += 60; p.exams = { ...s.exams, [r.key]: now }; p.sinceQuiz = 0; }
      if (r.kind === 'jump') p.skipped = { ...s.skipped, ...Object.fromEntries((r.unlocks ?? []).map(k => [k, true as const])) };
      if (r.kind === 'review' || r.kind === 'mistakes' || r.kind === 'concept') p.hearts = Math.min(MAX_HEARTS, s.hearts + 2);
      if (r.kind === 'review') gems += 3;
      if (built) { gems += 10; p.chests = { ...s.chests, ['quest:' + r.key]: true }; }
    }
    if (goalHit) gems += 5;
    p.gems = s.gems + gems;
    const st = { ...s.stats }; const solid = Object.values(mem).filter(m => stage(m) >= 2).length;
    Object.assign(st, { xp: s.xp + xp, streak: Math.max(st.streak, streak), combo: Math.max(st.combo, r.best), concepts: Object.keys(mem).length, solid: Math.max(st.solid, solid) });
    st.correct += right; st.flash += fl + (r.kind === 'review' ? right : 0); st.labs += labs; st.comeback += comeback;
    if (r.passed) { if (isNew) st.lessons++; if (r.kind === 'lesson' && perfect) st.perfect++; if (r.kind === 'review') st.reviews++; if (r.kind === 'boss' && !s.bosses[r.key]) st.bosses++; if (r.kind === 'exam' && !s.exams[r.key]) st.exams++; }
    if (built) { st.built++; const c = Object.keys(p.chests!), n = new Map<string, number>(); for (const k of c) { const m = /^quest:master:(\w+):/.exec(k); if (m) n.set(m[1], (n.get(m[1]) ?? 0) + 1); } st.masters = Math.max(st.masters, [...n.values()].filter(x => x >= 3).length); if (st.masters > s.stats.masters) { gems += 60; p.gems += 60; } }
    if (r.kind === 'sprint') st.sprint = Math.max(st.sprint, r.score ?? 0);
    if (hour >= 22) st.night++; if (hour < 8 && hour >= 4) st.early++;
    p.stats = st;
    const l0 = levelOf(s.xp).level, l1 = levelOf(s.xp + xp);
    set(p);
    const badges = awardBadges(set, get);
    return { xp, parts, gems, streakUp, streak, level: l1.level > l0 ? l1.level : undefined, title: l1.title, quests, badges, acc, perfect, goalHit, stronger };
  },
  claimQuest: i => { const s = get(), q = s.quests.list[i]; if (!q || q.claimed || q.have < q.goal) return 0; set({ gems: s.gems + QUEST_GEMS, quests: { ...s.quests, list: s.quests.list.map((x, j) => (j === i ? { ...x, claimed: true } : x)) } }); return QUEST_GEMS; },
  openChest: id => { const s = get(); if (s.chests[id]) return 0; const g = 10 + Math.floor(Math.random() * 16); set({ chests: { ...s.chests, [id]: true }, gems: s.gems + g }); return g; },
  toggleProject: (id, step, total) => {
    const s = get(), cur = s.projects[id] ?? [], next = cur.includes(step) ? cur.filter(x => x !== step) : [...cur, step];
    const all = { ...s.projects, [id]: next }, full = next.length === total && cur.length < total;
    set({ projects: all, stats: { ...s.stats, projects: Math.max(s.stats.projects, s.stats.projects + (full && !s.chests['proj:' + id] ? 1 : 0)) } });
    if (full && !s.chests['proj:' + id]) { set({ gems: get().gems + 50, chests: { ...get().chests, ['proj:' + id]: true } }); awardBadges(set, get); return true; }
    return false;
  },
  togglePaper: id => { const s = get(), papers = { ...s.papers }; if (papers[id]) delete papers[id]; else papers[id] = true; set({ papers, stats: { ...s.stats, papers: Math.max(s.stats.papers, Object.keys(papers).length) } }); awardBadges(set, get); },
  shelve: (id, v) => { const s = get(), books = { ...s.books }, k = 'lib:' + id, gems = v === 2 && !s.chests[k] ? 10 : 0; if (v) books[id] = v; else delete books[id]; set({ books, ...(gems ? { gems: s.gems + gems, chests: { ...s.chests, [k]: true as const } } : {}) }); return gems; },
  reset: () => { set({ ...fresh(), weekNews: undefined, ready: true }); void disk.forget(KEY); },
  restore: saved => { set({ weekNews: undefined, ...sane(saved, fresh()), onboarded: true, ready: true }); get().tick(); awardBadges(set, get); },
}), {
  name: KEY, storage: createJSONStorage(() => disk), version: 1,
  partialize: s => { const o: any = {}; for (const k in s) if (typeof (s as any)[k] !== 'function' && k !== 'ready') o[k] = (s as any)[k]; return o; },
  merge: (saved: any, cur) => sane(saved, cur as any) as State,
  onRehydrateStorage: () => () => { setTimeout(() => { useStore.setState({ ready: true }); useStore.getState().tick(); }, 0); },
}));

function awardBadges(set: (p: Partial<Data>) => void, get: () => State) {
  const s = get(), out: { id: string; tier: number }[] = [], b = { ...s.badges };
  for (const a of ACHIEVEMENTS) { const t = tierOf(a.steps, s.stats[a.stat]); if (t > (b[a.id] ?? 0)) { b[a.id] = t; out.push({ id: a.id, tier: t }); } }
  if (out.length) set({ badges: b, gems: s.gems + out.length * 10 });
  return out;
}
