/** Systems: whole AI products, built file by file. Every stage is a real Python file that the later ones import; at the end your own code runs a live app. */
export type Stage = { file: string; name: string; say: string; start: string; sol: string; tests: [string, string][]; hint: string[]; must?: [RegExp, string][] };
export type LiveKind = 'spam' | 'films' | 'search' | 'digits' | 'gpt' | 'agent' | 'maze' | 'watch' | 'noise';
export type System = { id: string; name: string; e: string; w: string; lv: 1 | 2 | 3 | 4 | 5; color: string; pitch: string; /** What the finished app does. */ live: LiveKind; /** Files that come with it, only to read. */ files: Record<string, string>; stages: Stage[]; /** Said when the app starts for the first time. */ end: string };
/** Solution text; what stands between « and » is left for the learner. */
export const stage = (file: string, name: string, say: string, src: string, tests: [string, string][], hint: string[], must?: Stage['must']): Stage => {
  const s = src.replace(/^\n/, '').replace(/\s+$/, '') + '\n'; return { file, name, say, sol: s.replace(/[«»]/g, ''), start: s.replace(/«[\s\S]*?»/g, ''), tests, hint, must };
};
