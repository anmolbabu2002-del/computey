import type { IconName } from '../ui/Icon';
import { hash, rngOf, shuffle, dayKey, weekKey, DAY } from './util';

// ------------------------------------------------------------------ levels
export const TITLES = ['Curious Human', 'Pattern Spotter', 'Data Dabbler', 'Number Wrangler', 'Code Sprout', 'Vector Voyager', 'Odds Oracle', 'Slope Surfer', 'Data Smith', 'Model Maker', 'Feature Finder', 'Tree Whisperer', 'Neuron Tamer', 'Layer Builder', 'Backprop Boss', 'Pixel Prophet', 'Token Tinkerer', 'Attention Ace', 'Prompt Pilot', 'Noise Sculptor', 'Reward Ranger', 'Pipeline Pro', 'Fairness Guardian', 'Paper Hunter', 'Research Rebel', 'ML Expert', 'ML Hero'];
export const xpForLevel = (l: number) => 50 * (l - 1) * l / 2 + 30 * (l - 1); // total xp needed to reach level l
export function levelOf(xp: number) { let l = 1; while (xp >= xpForLevel(l + 1)) l++; const a = xpForLevel(l), b = xpForLevel(l + 1); return { level: l, into: xp - a, need: b - a, title: TITLES[Math.min(TITLES.length - 1, Math.floor((l - 1) * 0.83))] }; }

// ------------------------------------------------------------------ daily quests
export type QuestKind = 'xp' | 'lessons' | 'perfect' | 'combo' | 'flash' | 'review' | 'correct' | 'labs';
export type Quest = { k: QuestKind; goal: number; have: number; claimed?: boolean };
export const QUEST_TEXT: Record<QuestKind, (n: number) => string> = {
  xp: n => `Earn ${n} XP`, lessons: n => `Finish ${n} lesson${n > 1 ? 's' : ''}`, perfect: n => `Get ${n} perfect lesson${n > 1 ? 's' : ''}`, combo: n => `Reach a ${n} answer combo`,
  flash: n => `Nail ${n} flashbacks`, review: n => `Do ${n} memory workout${n > 1 ? 's' : ''}`, correct: n => `Answer ${n} questions right`, labs: n => `Solve ${n} hands-on labs`,
};
export const QUEST_ICON: Record<QuestKind, IconName> = { xp: 'bolt', lessons: 'book', perfect: 'target', combo: 'flame', flash: 'brain', review: 'shield', correct: 'check', labs: 'flask' };
export function questsFor(day: string, goalXp: number): Quest[] {
  const r = rngOf(hash('quest' + day));
  const pool: Quest[] = [{ k: 'lessons', goal: 2 + (r() < .4 ? 1 : 0), have: 0 }, { k: 'perfect', goal: 1, have: 0 }, { k: 'combo', goal: r() < .5 ? 8 : 12, have: 0 }, { k: 'flash', goal: r() < .5 ? 5 : 8, have: 0 }, { k: 'review', goal: 1, have: 0 }, { k: 'correct', goal: r() < .5 ? 20 : 30, have: 0 }, { k: 'labs', goal: 3, have: 0 }];
  return [{ k: 'xp', goal: goalXp, have: 0 }, ...shuffle(pool, r).slice(0, 2)];
}
export const QUEST_GEMS = 15;

// ------------------------------------------------------------------ league (rivals are robots and the app says so)
export const TIERS = [['Copper Bit', '#C27A45'], ['Silver Byte', '#8FA3AD'], ['Golden Kernel', '#E0A500'], ['Sapphire Tensor', '#1B93E6'], ['Ruby Gradient', '#EC4247'], ['Emerald Epoch', '#12A862'], ['Amethyst Attention', '#8656F0'], ['Diamond Transformer', '#12B3A6']] as const;
const BOTS = ['Botticelli', 'Ada Loopback', 'Sir Overfit', 'Tensor Tina', 'Null Norris', 'Kernel Kim', 'Baggy Forest', 'Epoch Eddie', 'Softmax Sam', 'Lady Lambda', 'Gradient Gus', 'Pixel Pip', 'Dropout Dan', 'Vector Vee', 'Markov Mo', 'Relu Lou', 'Batchy McNorm', 'Bayes Bea', 'Convo Luna', 'Byte Marlowe', 'Querying Quinn', 'Sigmoid Sid', 'Entropy Erin', 'Cache Cody', 'Argmax Archie', 'Token Toni', 'Latent Lee', 'Hidden Hana'];
export type Row = { name: string; xp: number; me?: boolean; hue: number };
export function leagueBoard(week: string, tier: number, myXp: number, myName: string, now = Date.now()): Row[] {
  const r = rngOf(hash(week + ':' + tier)), start = new Date(week + 'T00:00:00').getTime(), f = Math.min(1, Math.max(0, (now - start) / (7 * DAY)));
  const rows: Row[] = shuffle(BOTS, r).slice(0, 14).map((name, i) => {
    const total = (40 + tier * 55) * (0.5 + r() * 2.6) + i * 4, wob = r() * .3, p = Math.pow(f, .8 + r() * .6);
    return { name, xp: Math.round(total * Math.min(1, p * (1 - wob) + wob * Math.floor(f * 7) / 7)), hue: Math.floor(r() * 360) };
  });
  rows.push({ name: myName || 'You', xp: myXp, me: true, hue: 160 });
  return rows.sort((a, b) => b.xp - a.xp || (a.me ? -1 : 1));
}
export const PROMOTE = 5, DEMOTE = 4;
export { dayKey, weekKey };

// ------------------------------------------------------------------ achievements
export type Stats = { lessons: number; xp: number; streak: number; perfect: number; flash: number; reviews: number; bosses: number; exams: number; labs: number; combo: number; concepts: number; solid: number; projects: number; papers: number; night: number; early: number; comeback: number; correct: number; sprint: number; digit: number; built: number; masters: number };
export const ACHIEVEMENTS: { id: string; name: string; icon: IconName; color: string; stat: keyof Stats; steps: number[]; text: (n: number) => string }[] = [
  { id: 'first', name: 'Hello, World', icon: 'power', color: '#12A862', stat: 'lessons', steps: [1], text: () => 'Finish your very first lesson' },
  { id: 'lessons', name: 'One Percent Club', icon: 'slope', color: '#1B93E6', stat: 'lessons', steps: [5, 25, 75, 150, 250, 360], text: n => `Finish ${n} lessons` },
  { id: 'streak', name: 'On Fire', icon: 'flame', color: '#FF7F1F', stat: 'streak', steps: [3, 7, 14, 30, 100, 365], text: n => `Keep a ${n}-day streak` },
  { id: 'xp', name: 'XP Reactor', icon: 'bolt', color: '#D99700', stat: 'xp', steps: [100, 500, 2000, 5000, 10000, 25000], text: n => `Earn ${n} XP` },
  { id: 'perfect', name: 'Zero Loss', icon: 'target', color: '#EC4247', stat: 'perfect', steps: [1, 10, 40, 100], text: n => `Finish ${n} lesson${n > 1 ? 's' : ''} without a mistake` },
  { id: 'flash', name: 'Elephant RAM', icon: 'brain', color: '#8656F0', stat: 'flash', steps: [10, 50, 200, 600], text: n => `Recall ${n} flashbacks correctly` },
  { id: 'solid', name: 'Long-term Memory', icon: 'shield', color: '#12B3A6', stat: 'solid', steps: [5, 25, 100, 300, 600, 1000], text: n => `Bring ${n} concepts to Solid memory` },
  { id: 'built', name: 'Maker', icon: 'code', color: '#2F6FE8', stat: 'built', steps: [1, 5, 12, 25, 42], text: n => `Finish ${n} build${n > 1 ? 's' : ''} in the Studio` },
  { id: 'bosses', name: 'Bug Squasher', icon: 'swords', color: '#F0529C', stat: 'bosses', steps: [1, 10, 30, 60, 80], text: n => `Defeat ${n} boss${n > 1 ? 'es' : ''}` },
  { id: 'exams', name: 'World Champion', icon: 'crown', color: '#D99700', stat: 'exams', steps: [1, 5, 10, 18], text: n => `Pass ${n} world exam${n > 1 ? 's' : ''}` },
  { id: 'masters', name: 'Empty Page Hero', icon: 'code', color: '#6236C6', stat: 'masters', steps: [1, 4, 8, 16], text: n => `Earn ${n} master seal${n > 1 ? 's' : ''}` },
  { id: 'labs', name: 'Lab Rat', icon: 'flask', color: '#1B93E6', stat: 'labs', steps: [5, 40, 120, 250], text: n => `Solve ${n} hands-on labs` },
  { id: 'combo', name: 'Chain Rule', icon: 'infinity', color: '#8656F0', stat: 'combo', steps: [5, 10, 20, 30], text: n => `Answer ${n} in a row correctly` },
  { id: 'reviews', name: 'Regular Regulariser', icon: 'refresh', color: '#12A862', stat: 'reviews', steps: [1, 10, 50, 150], text: n => `Finish ${n} memory workout${n > 1 ? 's' : ''}` },
  { id: 'projects', name: 'Builder', icon: 'case', color: '#FF7F1F', stat: 'projects', steps: [1, 5, 12], text: n => `Complete ${n} portfolio project${n > 1 ? 's' : ''}` },
  { id: 'papers', name: 'Paper Trail', icon: 'doc', color: '#12B3A6', stat: 'papers', steps: [1, 10, 25], text: n => `Read ${n} landmark paper${n > 1 ? 's' : ''}` },
  { id: 'sprint', name: 'Fast Inference', icon: 'clock', color: '#EC4247', stat: 'sprint', steps: [8, 15, 25], text: n => `Score ${n} in a lightning round` },
  { id: 'comeback', name: 'Gradient Descent', icon: 'heart', color: '#F0529C', stat: 'comeback', steps: [1, 10, 40], text: n => `Fix ${n} mistake${n > 1 ? 's' : ''} from your mistake notebook` },
  { id: 'night', name: 'Night Training', icon: 'moon', color: '#6236C6', stat: 'night', steps: [1], text: () => 'Learn after 10 at night' },
  { id: 'early', name: 'Warm Start', icon: 'bulb', color: '#D99700', stat: 'early', steps: [1], text: () => 'Learn before 8 in the morning' },
];
export const tierOf = (steps: number[], v: number) => steps.filter(s => v >= s).length;
