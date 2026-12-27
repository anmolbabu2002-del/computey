import React from 'react';
import { Pressable } from 'react-native';
import { Pop, T } from '../kit';

/** Places words like text: centre x, y and width of each, wrapped and centred on x. */
export const lay = (ws: string[], x: number, y: number, max: number, size: number, o: { gap?: number; pad?: number; line?: number; min?: number } = {}) => {
  const { gap = 6, pad = 10, line = size * 2.35, min = 0 } = o, wd = ws.map(s => Math.max(min, [...s].reduce((a, c) => a + ('iljtf.,!’‘ '.includes(c) ? .34 : 'mwMW'.includes(c) ? .86 : .58), 0) * size + pad * 2)), rows: number[][] = [[]]; let a = 0;
  ws.forEach((_, i) => { if (a + wd[i] > max && rows[rows.length - 1].length) { rows.push([]); a = 0; } rows[rows.length - 1].push(i); a += wd[i] + gap; });
  const out: { x: number; y: number; w: number }[] = [];
  rows.forEach((r, k) => { const t = r.reduce((s, i) => s + wd[i], 0) + gap * (r.length - 1); let u = x - t / 2; r.forEach(i => { out[i] = { x: u + wd[i] / 2, y: y + k * line, w: wd[i] }; u += wd[i] + gap; }); });
  return Object.assign(out, { rows: rows.length });
};
/** One word tile, tappable if `on` is given. */
export const Tok = ({ s, x, y, w, h = 40, c = '#fff', ink = '#1F2A44', size = 17, id, on, pop, f = 'h', o = 1, b = '#0002', z = 6, r = 13, label }: { s: string; x: number; y: number; w: number; h?: number; c?: string; ink?: string; size?: number; id?: string; on?: () => void; pop?: boolean; f?: 'h' | 'b' | 'm' | 'mb'; o?: number; b?: string; z?: number; r?: number; label?: string }) => {
  const st = { position: 'absolute' as const, left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: r, backgroundColor: c, borderBottomWidth: 4, borderColor: b, alignItems: 'center' as const, justifyContent: 'center' as const, opacity: o, zIndex: z }, t = <T w={f} s={size} c={ink} n={1}>{s}</T>;
  return on ? <Pressable testID={id} accessibilityRole="button" accessibilityLabel={label ?? s} onPress={on} hitSlop={4} style={st}>{pop ? <Pop>{t}</Pop> : t}</Pressable> : <Pressable disabled accessibilityLabel={label ?? s} style={st}>{pop ? <Pop>{t}</Pop> : t}</Pressable>;
};
export const COLS = ['#FFB3A7', '#FFD98A', '#B8E6A6', '#A9D8FF', '#D9C2FF', '#FFC2E2', '#A8E9DF'];
