import React from 'react';
import { Text } from 'react-native';
import { F } from '../theme';

/* The heading font has no small index numbers, Greek letters or many maths signs, and every phone replaces them differently.
   So raised and lowered letters come from our own little font (scripts/signs-font.py), the rest from our other fonts. */
const OWN = '⁰¹²³⁴⁵⁶⁷⁸⁹ᵀ⁽⁾⁻⁺ˣⁿᵃ₀₁₂₃₄₅₆₇₈₉₊₋ᵢⱼₙₖₜ⅛⅔⊙⊕∇∪∩‖′″', NUN = 'πμΣ≤≥≠≈√∂∞∫ΔΩŷ', MONO = 'σθλαβγηεδφωτρκζνξχψΠΦΘΛ∈∀∼→←↑↓↔';
const ANY = new RegExp(`[${OWN}${NUN}${MONO}]`), CUT = new RegExp(`([${OWN}]+|[${NUN}]+|[${MONO}]+|(?<=[₀-₉ᵢⱼₙ]),(?=[₀-₉ᵢⱼₙ]))`);
/** Turns one heading string into pieces that all show properly. */
export function glyphs(s: string, size: number): React.ReactNode {
  if (!ANY.test(s)) return s;
  return s.split(CUT).filter(Boolean).map((p, i) => {
    const c = p[0];
    if (c === ',' && p.length === 1 && i) return <Text key={i} style={{ fontSize: size * .6 }}>,</Text>;
    return OWN.includes(c) ? <Text key={i} style={{ fontFamily: F.s }}>{p}</Text> : NUN.includes(c) ? <Text key={i} style={{ fontFamily: F.x }}>{p}</Text> : MONO.includes(c) ? <Text key={i} style={{ fontFamily: F.m }}>{p}</Text> : p;
  });
}
/** For normal text and code: only the signs that none of those fonts has. */
const RARE = 'ᵀ⁽⁾⁻⁺ˣⁿᵃ₊₋ᵢⱼₙₖₜ⅛⅔⊙⊕∇∪∩‖', HAS = new RegExp(`[${RARE}]`), SPLIT = new RegExp(`([${RARE}]+)`);
export const signs = (s: string): React.ReactNode => !HAS.test(s) ? s : s.split(SPLIT).filter(Boolean).map((p, i) => (RARE.includes(p[0]) ? <Text key={i} style={{ fontFamily: F.s }}>{p}</Text> : p));
