/** Python in colour, line by line, so that typing only repaints the line that changed. */
import React from 'react';
import { Text } from 'react-native';
import { F } from '../theme';
import { HOLE } from './edit';

export const INK = { bg: '#1B2232', bar: '#141A27', kw: '#FF8AC4', bi: '#7CC7FF', fn: '#FFE08A', str: '#A8E88C', num: '#FFB86B', com: '#8290AB', op: '#C3CDE2', id: '#F2F5FB', dim: '#66718A', hole: '#FFD84A' };
const KW = /^(False|None|True|and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/, BI = /^(print|len|range|int|float|str|bool|list|dict|set|tuple|sum|max|min|sorted|reversed|enumerate|zip|map|filter|open|input|type|round|abs|any|all|isinstance|self|super|np|pd|plt|torch|nn|math|random)$/;
const RE = /#.*$|[frbFRB]{0,2}"""|[frbFRB]{0,2}'''|[frbFRB]{0,2}"(?:\\.|[^"\\])*"?|[frbFRB]{0,2}'(?:\\.|[^'\\])*'?|\d[\d_]*(?:\.\d*)?(?:e[+-]?\d+)?|[A-Za-z_]\w*|\s+|./g;
type Tok = { t: string; c: string };
/** `q` is a triple quote that is still open from an earlier line. */
export function paintLine(s: string, q = ''): { ts: Tok[]; q: string } {
  const ts: Tok[] = []; let i = 0, last = '';
  while (i < s.length) {
    if (q) { const e = s.indexOf(q, i); if (e < 0) { ts.push({ t: s.slice(i), c: INK.str }); return { ts, q }; } ts.push({ t: s.slice(i, e + 3), c: INK.str }); i = e + 3; q = ''; continue; }
    RE.lastIndex = i; const t = RE.exec(s)![0]; i += t.length;
    if (/("""|''')$/.test(t) && t.length < 6) { q = t.slice(-3); ts.push({ t, c: INK.str }); continue; }
    const c = t[0] === '#' ? INK.com : /^[a-z]{0,2}["']/i.test(t) ? INK.str : /^\d/.test(t) ? INK.num : t === HOLE ? INK.hole : /^[A-Za-z_]/.test(t) ? (KW.test(t) ? INK.kw : last === 'def' || last === 'class' ? INK.fn : BI.test(t) ? INK.bi : s[i] === '(' ? INK.fn : INK.id) : INK.op;
    ts.push({ t, c }); if (t.trim()) last = t;
  }
  return { ts, q };
}
/** The open triple quote at the start of every line. */
export const quotes = (ls: string[]) => { let q = ''; return ls.map(l => { const was = q; if (q || l.includes('"""') || l.includes("'''")) q = paintLine(l, q).q; return was; }); };
export const CodeRow = React.memo(function CodeRow({ s, q, size, lh }: { s: string; q: string; size: number; lh: number }) {
  return <Text allowFontScaling={false} numberOfLines={1} ellipsizeMode="clip" style={{ fontFamily: F.m, fontSize: size, lineHeight: lh, height: lh, color: INK.id, whiteSpace: 'pre' } as any}>{(q === '-' ? [{ t: s, c: '#DDE6F5' }] : paintLine(s, q).ts).map((x, i) => <Text key={i} style={x.t === HOLE ? { color: INK.hole, backgroundColor: '#5A4A12' } : { color: x.c }}>{x.t}</Text>)}{s === '' ? ' ' : ''}</Text>;
});
