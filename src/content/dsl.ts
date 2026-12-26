/**
 * The lesson language. Every lesson is hand-written with these helpers, so its shape can follow the topic:
 * there is no template. In choice questions the FIRST option is the right one; options are shuffled on screen.
 */
import type { IconName } from '../ui/Icon';
import type { SceneId } from '../visuals/scenes';

export type Pt = [number, number] | [number, number, number];
export type Visual =
  | { t: 'flow'; items: string[]; hot?: number }
  | { t: 'plot'; f?: ((x: number) => number)[]; x: [number, number]; y: [number, number]; pts?: Pt[]; names?: string[]; xl?: string; yl?: string; marks?: { x: number; y: number; s: string }[]; v?: number[]; fillTo?: [number, number]; res?: boolean }
  | { t: 'mats'; items: (number[][] | string)[]; hot?: [number, number, number][] }
  | { t: 'fx'; f: string; note?: string }
  | { t: 'code'; src: string; out?: string }
  | { t: 'bars'; rows: [string, number][]; unit?: string; max?: number; hot?: number }
  | { t: 'table'; head: string[]; rows: (string | number)[][]; hot?: number }
  | { t: 'net'; layers: number[]; labels?: string[]; off?: [number, number][] }
  | { t: 'heat'; m: number[][]; r?: string[]; c?: string[]; nums?: boolean }
  | { t: 'emo'; items: string[] }
  | { t: 'cmp'; a: [string, string[]]; b: [string, string[]] }
  | { t: 'tree'; root: TreeNode }
  | { t: 'time'; rows: [string, string][] }
  | { t: 'pix'; g: number[][]; nums?: boolean; max?: number }
  | { t: 'graph'; nodes: [string, number, number][]; edges: [number, number, string?][]; dir?: boolean; hot?: number[] }
  | { t: 'stack'; items: string[]; hot?: number; note?: string }
  | { t: 'big'; n: string; s: string }
  | { t: 'venn'; a: string; b: string; ab?: string }
  | { t: 'scene'; s: SceneId; p: any };
export type TreeNode = { q: string; kids?: [string, TreeNode][] };

export type LabId =
  | 'numline' | 'plotpt' | 'dial' | 'venn' | 'gridfill' | 'tapcell' | 'outlier' | 'paint' | 'split'
  | 'fitline' | 'descent' | 'tangent' | 'area' | 'contour' | 'race' | 'vector' | 'transform' | 'eigen' | 'pca'
  | 'bayesgrid' | 'normal' | 'sampler' | 'mle' | 'distmatch' | 'corr'
  | 'boundary' | 'threshold' | 'knn' | 'treesplit' | 'kmeans' | 'overfit' | 'shrink' | 'dbscan' | 'boost' | 'smooth'
  | 'neuron' | 'backprop' | 'playnet' | 'conv' | 'kernelpick' | 'iou' | 'nms' | 'digit'
  | 'cut' | 'bpe' | 'embed' | 'attend' | 'softmax' | 'decode' | 'gates' | 'quant'
  | 'noise' | 'latent' | 'gridworld' | 'bandit' | 'fair' | 'gp' | 'qlearn' | 'ngram';

export type Step = { c?: string; id?: string } & (
  | { k: 'learn'; title: string; body: string; v?: Visual; term?: string; def?: string }
  | { k: 'mc'; q: string; a: string[]; why: string; v?: Visual }
  | { k: 'multi'; q: string; yes: string[]; no: string[]; why: string; v?: Visual }
  | { k: 'tf'; q: string; a: boolean; why: string; v?: Visual }
  | { k: 'fill'; q: string; no: string[]; why: string; v?: Visual }
  | { k: 'num'; q: string; a: number; why: string; tol?: number; v?: Visual; unit?: string }
  | { k: 'match'; q?: string; pairs: [string, string][] }
  | { k: 'order'; q: string; items: string[]; why: string }
  | { k: 'sort'; q: string; groups: Record<string, string[]>; why: string }
  | { k: 'code'; q: string; src: string; no: string[]; why: string }
  | { k: 'bug'; q: string; src: string; line: number; why: string }
  | { k: 'lab'; id2: LabId; q: string; p: any; why: string }
  | { k: 'gen'; g: string }
);
export type Kind = Step['k'];

export type Concept = { id: string; term: string; def: string; world: string; unit: number; lesson: string; qs: Step[]; gens: string[] };
export type Lesson = { id: string; name: string; goal: string; steps: Step[]; concepts: string[]; world: string; unit: number; idx: number };
export type Unit = { name: string; blurb: string; lessons: Lesson[]; world: string; idx: number };
export type World = { id: string; name: string; tag: string; color: string; icon: IconName; boss: string; seed: number; units: Unit[] };

export const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9α-ω∇λεσμ]+/g, '-').replace(/^-|-$/g, '');

// ---- steps
/** Introduce a named concept. Every question after it (until the next `learn`) trains that concept. */
export const learn = (term: string, def: string, body: string, v?: Visual): Step => ({ k: 'learn', title: term, term, def, body, v });
/** A teaching card that does not name a new concept. */
export const say = (title: string, body: string, v?: Visual): Step => ({ k: 'learn', title, body, v });
export const mc = (q: string, a: string[], why: string, v?: Visual): Step => ({ k: 'mc', q, a, why, v });
export const multi = (q: string, yes: string[], no: string[], why: string, v?: Visual): Step => ({ k: 'multi', q, yes, no, why, v });
export const tf = (q: string, a: boolean, why: string, v?: Visual): Step => ({ k: 'tf', q, a, why, v });
/** Blanks are written in [[double brackets]]. */
export const fill = (q: string, no: string[], why: string, v?: Visual): Step => ({ k: 'fill', q, no, why, v });
export const num = (q: string, a: number, why: string, o: { tol?: number; v?: Visual; unit?: string } = {}): Step => ({ k: 'num', q, a, why, ...o });
export const match = (pairs: [string, string][], q?: string): Step => ({ k: 'match', pairs, q });
export const order = (q: string, items: string[], why: string): Step => ({ k: 'order', q, items, why });
export const sort = (q: string, groups: Record<string, string[]>, why: string): Step => ({ k: 'sort', q, groups, why });
export const code = (q: string, src: string, no: string[], why: string): Step => ({ k: 'code', q, src, no, why });
export const bug = (q: string, src: string, line: number, why: string): Step => ({ k: 'bug', q, src, line, why });
export const out = (src: string, a: string[], why: string, q = 'What does this print?'): Step => ({ k: 'mc', q, a, why, v: { t: 'code', src } });
export const lab = (id2: LabId, q: string, p: any, why: string): Step => ({ k: 'lab', id2, q, p, why });
export const gen = (g: string): Step => ({ k: 'gen', g });

/** Tie a question to a concept other than the latest one. */
export const on = (term: string, s: Step): Step => ({ ...s, c: slug(term) });

// ---- visuals
export const flow = (...items: string[]): Visual => ({ t: 'flow', items });
export const plot = (o: Omit<Extract<Visual, { t: 'plot' }>, 't'>): Visual => ({ t: 'plot', ...o });
export const mats = (...items: (number[][] | string)[]): Visual => ({ t: 'mats', items });
export const fx = (f: string, note?: string): Visual => ({ t: 'fx', f, note });
export const py = (src: string, out?: string): Visual => ({ t: 'code', src, out });
export const bars = (rows: [string, number][], o: { unit?: string; max?: number; hot?: number } = {}): Visual => ({ t: 'bars', rows, ...o });
export const table = (head: string[], rows: (string | number)[][], hot?: number): Visual => ({ t: 'table', head, rows, hot });
export const net = (layers: number[], labels?: string[], off?: [number, number][]): Visual => ({ t: 'net', layers, labels, off });
export const heat = (m: number[][], r?: string[], c?: string[], nums = true): Visual => ({ t: 'heat', m, r, c, nums });
export const emo = (...items: string[]): Visual => ({ t: 'emo', items });
export const cmp = (a: [string, string[]], b: [string, string[]]): Visual => ({ t: 'cmp', a, b });
export const tree = (root: TreeNode): Visual => ({ t: 'tree', root });
export const time = (...rows: [string, string][]): Visual => ({ t: 'time', rows });
export const pix = (g: number[][], o: { nums?: boolean; max?: number } = {}): Visual => ({ t: 'pix', g, ...o });
export const graph = (nodes: [string, number, number][], edges: [number, number, string?][], o: { dir?: boolean; hot?: number[] } = {}): Visual => ({ t: 'graph', nodes, edges, ...o });
export const stack = (items: string[], hot?: number, note?: string): Visual => ({ t: 'stack', items, hot, note });
export const big = (n: string, s: string): Visual => ({ t: 'big', n, s });
/** A small animated film (src/visuals/scenes.tsx). */
export const scene = (s: SceneId, p: any = {}): Visual => ({ t: 'scene', s, p });
/** Score of a k-nearest-neighbour vote (above 0 means class 1), for drawing decision regions. */
export const nn = (pts: number[][], k: number) => (x: number, y: number) => pts.map(p => [Math.hypot(p[0] - x, p[1] - y), p[2]]).sort((a, b) => a[0] - b[0]).slice(0, k).reduce((s, p) => s + (p[1] ? 1 : -1), 0) / k;
export const vennV = (a: string, b: string, ab?: string): Visual => ({ t: 'venn', a, b, ab });

// ---- structure
type L0 = { name: string; goal: string; steps: Step[] };
type U0 = { name: string; blurb: string; lessons: L0[] };
export const lesson = (name: string, goal: string, steps: Step[]): L0 => ({ name, goal, steps });
export const unit = (name: string, blurb: string, lessons: L0[]): U0 => ({ name, blurb, lessons });
export const world = (o: { id: string; name: string; tag: string; color: string; icon: IconName; boss: string; seed: number }, units: U0[]): World => {
  let idx = 0;
  return {
    ...o,
    units: units.map((u, ui) => ({
      name: u.name, blurb: u.blurb, world: o.id, idx: ui,
      lessons: u.lessons.map(l => {
        const id = `${o.id}/${slug(l.name)}`;
        let cur: string | undefined;
        const concepts: string[] = [];
        l.steps.forEach((s, i) => {
          if (s.k === 'learn' && s.term) { cur = slug(s.term); concepts.push(cur); }
          s.c = s.c ?? cur; s.id = `${id}#${i}`;
        });
        return { id, name: l.name, goal: l.goal, steps: l.steps, concepts, world: o.id, unit: ui, idx: idx++ };
      }),
    })),
  };
};
