/**
 * A tiny formula language, "@" instead of a backslash:
 * @frac{a}{b} @sqrt{x} @hat{y} @bar{x} @sum_{i=1}^{n} x^{2} x_{i} @o{orange} @u{blue} @g{green} @v{violet} and Greek (@theta ...).
 */
export type N = { k: 't'; v: string } | { k: 'frac'; a: N[]; b: N[] } | { k: 'sqrt'; a: N[] } | { k: 'acc'; m: string; a: N[] } | { k: 'big'; v: string; lo?: N[]; hi?: N[] }
  | { k: 'scr'; lo?: N[]; hi?: N[] } | { k: 'col'; c: string; a: N[] };
const SYM: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', eps: 'ε', epsilon: 'ε', eta: 'η', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', psi: 'ψ', omega: 'ω', xi: 'ξ', chi: 'χ', kappa: 'κ', zeta: 'ζ',
  Sigma: 'Σ', Delta: 'Δ', Phi: 'Φ', Theta: 'Θ', Lambda: 'Λ', Omega: 'Ω', dot: '·', times: '×', div: '÷', le: '≤', ge: '≥', ne: '≠', approx: '≈', in: '∈', to: '→', from: '←', inf: '∞', d: '∂', grad: '∇', pm: '±', sim: '∼', prop: '∝',
  cup: '∪', cap: '∩', T: 'ᵀ', all: '∀', had: '⊙', cat: '⊕', norm: '‖', dots: '…', R: 'ℝ', E: '𝔼', inv: '⁻¹', lt: '<', gt: '>', sp: ' ', iff: '⇔', imp: '⇒', bar1: '|', star: '★', not: '¬',
};
const BIG: Record<string, string> = { sum: 'Σ', prod: 'Π', int: '∫', max: 'max', min: 'min', argmax: 'argmax', argmin: 'argmin', lim: 'lim' };
const COL: Record<string, 'orange' | 'blue' | 'primary' | 'violet' | 'pink'> = { o: 'orange', u: 'blue', g: 'primary', v: 'violet', p: 'pink' };

const WORDS = [...Object.keys(SYM), ...Object.keys(BIG), 'frac', 'sqrt', 'hat', 'bar', 'tilde', 'vec', ...Object.keys(COL)].sort((a, b) => b.length - a.length);
/** Longest known word at the start, so "@lambdav" reads as lambda followed by v. */
const known = (w: string) => WORDS.find(k => w.startsWith(k) && (!(k in COL) || w === k));
export function parseFx(src: string): N[] {
  let i = 0;
  const group = (): N[] => { if (src[i] === '{') { i++; const r = seq('}'); i++; return r; } const c = src[i++]; return [{ k: 't', v: c }]; };
  const seq = (end?: string): N[] => {
    const o: N[] = [];
    const text = (v: string) => { const l = o[o.length - 1]; if (l && l.k === 't') l.v += v; else o.push({ k: 't', v }); };
    while (i < src.length && src[i] !== end) {
      const ch = src[i];
      if (ch === '@') {
        const m = /^@([A-Za-z]+1?)/.exec(src.slice(i));
        if (!m) { text('@'); i++; continue; }
        const w = known(m[1]); if (!w || m[1].length - w.length > 2) throw new Error(`Unknown formula word @${m[1]} in: ${src}`);
        i += w.length + 1;
        if (w === 'frac') o.push({ k: 'frac', a: group(), b: group() });
        else if (w === 'sqrt') o.push({ k: 'sqrt', a: group() });
        else if (w === 'hat' || w === 'bar' || w === 'tilde' || w === 'vec') o.push({ k: 'acc', m: ({ hat: '^', bar: '‾', tilde: '~', vec: '→' } as any)[w], a: group() });
        else if (w in COL && src[i] === '{') o.push({ k: 'col', c: COL[w], a: group() });
        else if (w in BIG) {
          const b: N = { k: 'big', v: BIG[w] };
          while (src[i] === '_' || src[i] === '^') { const s = src[i++]; if (s === '_') b.lo = group(); else b.hi = group(); }
          o.push(b);
        } else text(SYM[w]);
      } else if (ch === '_' || ch === '^') {
        const s: N = { k: 'scr' };
        while (src[i] === '_' || src[i] === '^') { const z = src[i++]; if (z === '_') s.lo = group(); else s.hi = group(); }
        o.push(s);
      } else { text(ch); i++; }
    }
    return o;
  };
  return seq();
}
