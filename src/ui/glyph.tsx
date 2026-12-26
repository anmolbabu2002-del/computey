import React from 'react';
import { Text } from 'react-native';
import { F } from '../theme';

/* The heading font has no small index numbers, Greek letters or many maths signs, and every phone replaces them differently.
   So we borrow each missing sign from one of our other fonts. */
const NUN = '₀₁₂₃₄₅₆₇₈₉⁰⁴⁵⁶⁷⁸⁹πμΣ≤≥≠≈√∂∞', MONO = 'σθλαβγηεδφΠ∈→', LOW: Record<string, string> = { ᵢ: 'i', ⱼ: 'j', ₙ: 'n', ₖ: 'k', ₜ: 't', '₊': '+', '₋': '−' };
const ANY = new RegExp(`[${NUN}${MONO}${Object.keys(LOW).join('')}]`), CUT = new RegExp(`([${NUN}]+|[${MONO}]+|[${Object.keys(LOW).join('')}]+|(?<=[₀-₉ᵢⱼₙ]),(?=[₀-₉ᵢⱼₙ]))`);
/** Turns one heading string into pieces that all show properly. */
export function glyphs(s: string, size: number): React.ReactNode {
  if (!ANY.test(s)) return s;
  return s.split(CUT).filter(Boolean).map((p, i) => {
    const c = p[0];
    if (c === ',' && p.length === 1 && i) return <Text key={i} style={{ fontSize: size * .6 }}>,</Text>;
    if (LOW[c]) return <Text key={i} style={{ fontSize: size * .62 }}>{[...p].map(x => LOW[x]).join('')}</Text>;
    if (NUN.includes(c)) return <Text key={i} style={{ fontFamily: F.x }}>{p}</Text>;
    if (MONO.includes(c)) return <Text key={i} style={{ fontFamily: F.m }}>{p}</Text>;
    return p;
  });
}
