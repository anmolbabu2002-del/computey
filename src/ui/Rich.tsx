import React from 'react';
import { Text, View, StyleProp, TextStyle } from 'react-native';
import { F, useTheme } from '../theme';

/** Inline markup: **bold**, `code`. */
export function Rich({ s, size = 17, c, align, style, bold }: { s: string; size?: number; c?: string; align?: 'left' | 'center'; style?: StyleProp<TextStyle>; bold?: string }) {
  const th = useTheme();
  const parts = s.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <Text maxFontSizeMultiplier={1.3} style={[{ fontFamily: F.r, fontSize: size, lineHeight: size * 1.42, color: c ?? th.ink, textAlign: align }, style]}>
      {parts.map((p, i) => p.startsWith('**') ? <Text key={i} style={{ fontFamily: F.x, color: bold ?? c ?? th.ink }}>{p.slice(2, -2)}</Text>
        : p.startsWith('`') && p.length > 2 ? <Text key={i} style={{ fontFamily: F.mb, fontSize: size * 0.88, color: th.violetInk, backgroundColor: th.violetSoft }}>{' ' + p.slice(1, -1) + ' '}</Text>
          : p)}
    </Text>
  );
}

// ------------------------------------------------------------------ formulas
/**
 * A tiny formula language, "@" instead of a backslash:
 * @frac{a}{b} @sqrt{x} @hat{y} @bar{x} @sum_{i=1}^{n} x^{2} x_{i} @o{orange} @u{blue} @g{green} @v{violet} and Greek (@theta ...).
 */
type N = { k: 't'; v: string } | { k: 'frac'; a: N[]; b: N[] } | { k: 'sqrt'; a: N[] } | { k: 'acc'; m: string; a: N[] } | { k: 'big'; v: string; lo?: N[]; hi?: N[] }
  | { k: 'scr'; lo?: N[]; hi?: N[] } | { k: 'col'; c: string; a: N[] };
const SYM: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', eps: 'ε', eta: 'η', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', psi: 'ψ', omega: 'ω', xi: 'ξ', chi: 'χ', kappa: 'κ', zeta: 'ζ',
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
        const w = known(m[1]); if (!w) throw new Error(`Unknown formula word @${m[1]} in: ${src}`);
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
const width = (ns: N[]): number => ns.reduce((w, n) => w + (n.k === 't' ? n.v.length : n.k === 'frac' ? Math.max(width(n.a), width(n.b)) : n.k === 'scr' ? Math.max(width(n.lo ?? []), width(n.hi ?? [])) * .62 : n.k === 'big' ? Math.max(n.v.length * 1.3, width(n.lo ?? []) * .55) : width(n.a) + (n.k === 'sqrt' ? 1 : 0)), 0);

export function Formula({ f, size = 26, c, max = 21 }: { f: string; size?: number; c?: string; max?: number }) {
  const th = useTheme();
  const ns = parseFx(f), w = width(ns);
  const s = w > max ? Math.max(size * .56, size * max / w) : size;
  return <View accessible accessibilityLabel={f.replace(/[@{}]/g, ' ')} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}><Nodes ns={ns} s={s} c={c ?? th.ink} /></View>;
}
function Nodes({ ns, s, c }: { ns: N[]; s: number; c: string }): React.ReactElement {
  const th = useTheme();
  const T = ({ v, z = s, st }: { v: string; z?: number; st?: TextStyle }) => <Text maxFontSizeMultiplier={1.15} style={[{ fontFamily: F.hm, fontSize: z, lineHeight: z * 1.3, color: c }, st]}>{v}</Text>;
  const R = ({ a, z = s, cc = c }: { a: N[]; z?: number; cc?: string }) => <View style={{ flexDirection: 'row', alignItems: 'center' }}><Nodes ns={a} s={z} c={cc} /></View>;
  return <>{ns.map((n, i) => {
    switch (n.k) {
      case 't': return n.v.split(/(?<= )/).map((p, j) => <T key={i + '.' + j} v={p.replace(/ /g, '\u00A0')} />);
      case 'frac': return <View key={i} style={{ alignItems: 'center', marginHorizontal: s * .12 }}><R a={n.a} z={s * .84} /><View style={{ height: 2.2, borderRadius: 2, backgroundColor: c, alignSelf: 'stretch', marginVertical: 1 }} /><R a={n.b} z={s * .84} /></View>;
      case 'sqrt': return <View key={i} style={{ flexDirection: 'row', alignItems: 'center' }}><T v="√" z={s * 1.12} /><View style={{ borderTopWidth: 2.2, borderColor: c, paddingTop: 1 }}><R a={n.a} /></View></View>;
      case 'acc': return <View key={i} style={{ alignItems: 'center' }}><T v={n.m} z={s * .62} st={{ position: 'absolute', top: n.m === '‾' ? -s * .12 : -s * .16 }} /><R a={n.a} /></View>;
      case 'big': return n.v.length > 1 ? <View key={i} style={{ alignItems: 'center', marginHorizontal: s * .16 }}><T v={n.v} />{n.lo && <View style={{ marginTop: -s * .3 }}><R a={n.lo} z={s * .55} /></View>}</View>
        : <View key={i} style={{ alignItems: 'center', marginHorizontal: s * .12 }}>{n.hi && <View style={{ marginBottom: -s * .3 }}><R a={n.hi} z={s * .52} /></View>}<T v={n.v} z={s * 1.4} />{n.lo && <View style={{ marginTop: -s * .28 }}><R a={n.lo} z={s * .52} /></View>}</View>;
      case 'scr': return n.lo && n.hi ? <View key={i} style={{ marginLeft: 1 }}><View style={{ marginBottom: -s * .18 }}><R a={n.hi} z={s * .6} /></View><R a={n.lo} z={s * .6} /></View>
        : <View key={i} style={{ marginLeft: 1, transform: [{ translateY: n.hi ? -s * .38 : s * .3 }] }}><R a={(n.hi ?? n.lo)!} z={s * .62} /></View>;
      case 'col': return <R key={i} a={n.a} cc={th[n.c as 'orange']} />;
    }
  })}</>;
}
