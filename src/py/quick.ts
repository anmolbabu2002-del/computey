/** The few loops where nearly all the time goes. Phones run them without a compiler, so they are written to need few steps: four numbers at a time, zeros left out, no function calls inside. */
export const zeros = (n: number): number[] => { const o = new Array<number>(n); for (let i = 0; i < n; i++) o[i] = 0; return o; };
type A = ArrayLike<number>;

/** r += a · b, for a block of n × k and k × m numbers. */
export function mulAdd(n: number, k: number, m: number, a: A, oa: number, b: A, ob: number, r: number[], or: number) {
  const at = zeros(k), v = zeros(k); let odd = 0; for (let e = ob + k * m, i = ob; i < e; i++) odd += b[i] * 0; const all = odd !== 0; // 0 · ∞ is not a number, so then nothing may be left out
  for (let i = 0; i < n; i++) {
    const p = oa + i * k, o = or + i * m; let c = 0; for (let l = 0; l < k; l++) { const x = a[p + l]; if (x !== 0 || all) { at[c] = ob + l * m; v[c] = x; c++; } }
    let l = 0;
    for (; l + 3 < c; l += 4) { const v0 = v[l], v1 = v[l + 1], v2 = v[l + 2], v3 = v[l + 3]; let b0 = at[l], b1 = at[l + 1], b2 = at[l + 2], b3 = at[l + 3]; for (let j = o, e = o + m; j < e; j++) r[j] = r[j] + v0 * b[b0++] + v1 * b[b1++] + v2 * b[b2++] + v3 * b[b3++]; }
    for (; l < c; l++) { const v0 = v[l]; let b0 = at[l]; for (let j = o, e = o + m; j < e; j++) r[j] = r[j] + v0 * b[b0++]; }
  }
}
/** r += aᵀ · g: how the slope walks back to b. */
export function mulTA(n: number, k: number, m: number, a: A, oa: number, g: A, og: number, r: number[], or: number) {
  const at = zeros(n), v = zeros(n);
  for (let l = 0; l < k; l++) {
    const o = or + l * m; let c = 0; for (let i = 0; i < n; i++) { const x = a[oa + i * k + l]; if (x !== 0) { at[c] = og + i * m; v[c] = x; c++; } }
    let i = 0;
    for (; i + 3 < c; i += 4) { const v0 = v[i], v1 = v[i + 1], v2 = v[i + 2], v3 = v[i + 3]; let g0 = at[i], g1 = at[i + 1], g2 = at[i + 2], g3 = at[i + 3]; for (let j = o, e = o + m; j < e; j++) r[j] = r[j] + v0 * g[g0++] + v1 * g[g1++] + v2 * g[g2++] + v3 * g[g3++]; }
    for (; i < c; i++) { const v0 = v[i]; let g0 = at[i]; for (let j = o, e = o + m; j < e; j++) r[j] = r[j] + v0 * g[g0++]; }
  }
}
/** r += g · bᵀ: how the slope walks back to a. */
export function mulTB(n: number, k: number, m: number, g: A, og: number, b: A, ob: number, r: number[], or: number) {
  for (let i = 0; i < n; i++) { const p = og + i * m, o = or + i * k; for (let l = 0; l < k; l++) { const q = ob + l * m; let s = 0, j = 0; for (; j + 3 < m; j += 4) s += g[p + j] * b[q + j] + g[p + j + 1] * b[q + j + 1] + g[p + j + 2] * b[q + j + 2] + g[p + j + 3] * b[q + j + 3]; for (; j < m; j++) s += g[p + j] * b[q + j]; r[o + l] += s; } }
}
/** Plain + − * / of two lists of the same length, or of a list and one number (sp, sq = 0: always the first cell). Null: not such a simple case. */
export function plain(o: string, p: A, q: A, n: number, sp: number, sq: number): number[] | null {
  const r = new Array<number>(n);
  if (sq === 0 && sp === 1) { const v = q[0]; switch (o) { case '+': for (let i = 0; i < n; i++) r[i] = p[i] + v; return r; case '-': for (let i = 0; i < n; i++) r[i] = p[i] - v; return r; case '*': for (let i = 0; i < n; i++) r[i] = p[i] * v; return r; case '/': for (let i = 0; i < n; i++) r[i] = p[i] / v; return r; } return null; }
  switch (o) { case '+': for (let i = 0; i < n; i++) r[i] = p[i * sp] + q[i * sq]; return r; case '-': for (let i = 0; i < n; i++) r[i] = p[i * sp] - q[i * sq]; return r; case '*': for (let i = 0; i < n; i++) r[i] = p[i * sp] * q[i * sq]; return r; case '/': for (let i = 0; i < n; i++) r[i] = p[i * sp] / q[i * sq]; return r; } return null;
}
/** 1: cell by cell, 0: always the same cell, -1: something more complicated. */
export const stride = (sh: number[], to: number[], n: number) => { let k = 1, same = sh.length === to.length; for (let i = 0; i < sh.length; i++) { k *= sh[i]; if (same && sh[i] !== to[i]) same = false; } return same ? 1 : k === 1 ? 0 : k === n && sh.length <= to.length ? 1 : -1; };
export const frounds = (d: number[]) => { const n = d.length, r = new Array<number>(n), f = Math.fround; for (let i = 0; i < n; i++) r[i] = f(d[i]); return r; };
