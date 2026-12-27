/** The heavy lifting for the small scikit-learn: distances and decision trees, in plain TypeScript. */
import { toNd } from './np';
import type { Py } from './run';
import { MT } from './rand';
import { Nd, PyBuiltin, type V, err } from './values';

const f64 = (d: number[], sh: number[]) => new Nd(d, sh, 'float64');
export class Tree {
  pyType = 'Tree'; feature: number[] = []; threshold: number[] = []; left: number[] = []; right: number[] = []; value: number[][] = []; count: number[] = []; imp: number[] = []; depth = 0; gain: number[];
  constructor(public K: number, d: number) { this.gain = Array(d).fill(0); }
  getattr = (n: string): V => {
    const I = (a: number[]) => new Nd([...a], [a.length], 'int64');
    switch (n) {
      case 'feature': return I(this.feature); case 'threshold': return f64([...this.threshold], [this.threshold.length]); case 'children_left': return I(this.left); case 'children_right': return I(this.right); case 'n_node_samples': return I(this.count); case 'impurity': return f64([...this.imp], [this.imp.length]);
      case 'value': return f64(this.value.flat(), [this.value.length, this.value[0].length]); case 'node_count': return BigInt(this.feature.length); case 'max_depth': return BigInt(this.depth); case 'n_leaves': return BigInt(this.left.filter(x => x < 0).length);
      case 'importances': { const s = this.gain.reduce((a, b) => a + b, 0); return f64(this.gain.map(g => (s ? g / s : 0)), [this.gain.length]); }
      case 'gains': return f64([...this.gain], [this.gain.length]); case 'put': return new PyBuiltin('put', a => { this.value[Number(a[0])] = [Number(a[1])]; return null; });
    } return undefined;
  };
  repr = () => '<sklearn.tree._tree.Tree object>';
}
/** Grows one tree. K > 0 counts classes, K = 0 averages numbers. */
function grow(py: Py, X: Nd, y: Nd, K: number, crit: string, maxD: number, minS: number, minL: number, maxF: number, seed: number): Tree {
  const n = X.sh[0], d = X.sh[1], x = X.d as number[], t = y.d.map(Number), T = new Tree(K, d), r = new MT(); r.genrand(seed);
  if (!n) throw err('ValueError', `Found array with 0 sample(s) (shape=(0, ${d})) while a minimum of 1 is required by the tree.`);
  const bits = (p: number) => (p > 0 ? -p * Math.log2(p) : 0), impC = (c: number[], m: number) => { if (!m) return 0; let s = 0; if (crit === 'entropy' || crit === 'log_loss') { for (const q of c) s += bits(q / m); return s; } for (const q of c) s += (q / m) ** 2; return 1 - s; };
  const go = (ix: number[], depth: number): number => {
    py.tickQuick(); const m = ix.length, id = T.feature.length; let imp: number, val: number[]; T.depth = Math.max(T.depth, depth);
    if (K) { const c = Array(K).fill(0); for (const i of ix) c[t[i]]++; val = c.map(q => q / m); imp = impC(c, m); } else { let s = 0, q = 0; for (const i of ix) s += t[i]; const a = s / m; for (const i of ix) q += (t[i] - a) ** 2; val = [a]; imp = q / m; }
    T.feature.push(-2); T.threshold.push(-2); T.left.push(-1); T.right.push(-1); T.value.push(val); T.count.push(m); T.imp.push(imp);
    if (depth >= maxD || m < minS || m < 2 * minL || imp <= 2.220446049250313e-16) return id;
    const fs = Array.from({ length: d }, (_, i) => i); if (maxF < d) for (let i = d - 1; i > 0; i--) { const j = r.masked(i); [fs[i], fs[j]] = [fs[j], fs[i]]; }
    let best = -Infinity, bf = -1, bt = 0, tried = 0;
    for (const f of fs) {
      if (tried >= maxF && bf >= 0) break; tried++; const o = [...ix].sort((a, b) => x[a * d + f] - x[b * d + f]); if (x[o[m - 1] * d + f] <= x[o[0] * d + f] + 1e-7) continue;
      if (K) { const a = Array(K).fill(0), b = Array(K).fill(0); for (const i of o) b[t[i]]++; for (let p = 1; p < m; p++) { const c = t[o[p - 1]]; a[c]++; b[c]--; const u = x[o[p - 1] * d + f], v = x[o[p] * d + f]; if (v <= u + 1e-7 || p < minL || m - p < minL) continue; const g = imp - (p * impC(a, p) + (m - p) * impC(b, m - p)) / m; if (g > best + 1e-12) { best = g; bf = f; bt = (u + v) / 2; } } }
      else { let s = 0; for (const i of o) s += t[i]; let l = 0; for (let p = 1; p < m; p++) { l += t[o[p - 1]]; const u = x[o[p - 1] * d + f], v = x[o[p] * d + f]; if (v <= u + 1e-7 || p < minL || m - p < minL) continue; const a = l / p, b = (s - l) / (m - p), g = crit === 'friedman_mse' ? p * (m - p) / m * (a - b) ** 2 / m : (p * a * a + (m - p) * b * b) / m - (s / m) ** 2; if (g > best + 1e-12) { best = g; bf = f; bt = (u + v) / 2; } } }
    }
    if (bf < 0) return id; const L: number[] = [], R: number[] = []; for (const i of ix) (x[i * d + bf] <= bt ? L : R).push(i); if (!L.length || !R.length) return id;
    T.feature[id] = bf; T.threshold[id] = bt; T.gain[bf] += best * m / n; T.left[id] = go(L, depth + 1); T.right[id] = go(R, depth + 1); return id;
  };
  go(Array.from({ length: n }, (_, i) => i), 0); return T;
}
const at = (T: Tree, x: number[], o: number) => { let i = 0; while (T.left[i] >= 0) i = x[o + T.feature[i]] <= T.threshold[i] ? T.left[i] : T.right[i]; return i; };
export const fastModule = (py: Py): Map<string, V> => new Map([
  ['dist2', (a: V[]) => { const A = toNd(py, a[0]), B = toNd(py, a[1]), d = A.sh[1], n = A.sh[0], m = B.sh[0], x = A.d as number[], y = B.d as number[], o = new Array<number>(n * m); if (B.sh[1] !== d) throw err('ValueError', `X has ${d} features, but the model was fitted with ${B.sh[1]}`); if (n * m > 4e6) throw err('MemoryError', 'that is too much data for a phone'); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { let s = 0; for (let k = 0; k < d; k++) { const q = x[i * d + k] - y[j * d + k]; s += q * q; } o[i * m + j] = s; } return f64(o, [n, m]); }],
  ['grow', (a: V[]) => grow(py, toNd(py, a[0]), toNd(py, a[1]), Number(a[2]), String(a[3]), Number(a[4]), Number(a[5]), Number(a[6]), Number(a[7]), Number(a[8]))],
  ['leaf', (a: V[]) => { const T = a[0] as Tree, X = toNd(py, a[1]), d = X.sh[1], n = X.sh[0], x = X.d as number[]; if (a[2]) return new Nd(Array.from({ length: n }, (_, i) => at(T, x, i * d)), [n], 'int64'); const o: number[] = []; for (let i = 0; i < n; i++) for (const q of T.value[at(T, x, i * d)]) o.push(q); return f64(o, [n, T.value[0].length]); }],
].map(([k, f]) => [k as string, new PyBuiltin(k as string, f as (a: V[]) => V)]));
