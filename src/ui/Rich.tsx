import React from 'react';
import { Text, View, StyleProp, TextStyle } from 'react-native';
import { F, useTheme } from '../theme';
import Svg, { Path } from 'react-native-svg';
import { N, parseFx } from './fx';
import { glyphs, signs } from './glyph';

/** Inline markup: **bold**, *stress*, `code`. */
export function Rich({ s, size = 17, c, align, style, bold }: { s: string; size?: number; c?: string; align?: 'left' | 'center'; style?: StyleProp<TextStyle>; bold?: string }) {
  const th = useTheme();
  const parts = s.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[A-Za-z][^*`\n]{0,60}[A-Za-z.!?]\*)/g).filter(Boolean);
  return (
    <Text maxFontSizeMultiplier={1.3} style={[{ fontFamily: F.r, fontSize: size, lineHeight: size * 1.42, color: c ?? th.ink, textAlign: align }, style]}>
      {parts.map((p, i) => p.startsWith('**') ? <Text key={i} style={{ fontFamily: F.x, color: bold ?? c ?? th.ink }}>{signs(p.slice(2, -2))}</Text>
        : p.startsWith('`') && p.length > 2 ? <Text key={i} style={{ fontFamily: F.mb, fontSize: size * 0.88, color: th.violetInk, backgroundColor: th.violetSoft }}>{'\u00A0' + p.slice(1, -1).replace(/^-/, '\u2011').replace(/ /g, p.length < 16 ? '\u00A0' : ' ') + '\u00A0'}</Text>
          : /^\*[A-Za-z].+\*$/.test(p) ? <Text key={i} style={{ fontFamily: F.x, color: c ?? th.ink }}>{p.slice(1, -1)}</Text>
            : signs(p))}
    </Text>
  );
}

// ------------------------------------------------------------------ formulas
const width = (ns: N[]): number => ns.reduce((w, n) => w + (n.k === 't' ? n.v.length : n.k === 'frac' ? Math.max(width(n.a), width(n.b)) : n.k === 'scr' ? Math.max(width(n.lo ?? []), width(n.hi ?? [])) * .62 : n.k === 'big' ? Math.max(n.v.length * 1.3, width(n.lo ?? []) * .55) : width(n.a) + (n.k === 'sqrt' ? 1 : 0)), 0);

export function Formula({ f, size = 26, c, max = 21 }: { f: string; size?: number; c?: string; max?: number }) {
  const th = useTheme();
  const ns = parseFx(f), w = width(ns);
  const s = w > max ? Math.max(size * .56, size * max / w) : size;
  return <View accessible accessibilityLabel={f.replace(/[@{}]/g, ' ')} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}><Nodes ns={ns} s={s} c={c ?? th.ink} /></View>;
}
function Nodes({ ns, s, c }: { ns: N[]; s: number; c: string }): React.ReactElement {
  const th = useTheme();
  const T = ({ v, z = s, st }: { v: string; z?: number; st?: TextStyle }) => <Text maxFontSizeMultiplier={1.15} style={[{ fontFamily: F.hm, fontSize: z, lineHeight: z * 1.3, color: c }, st]}>{glyphs(v, z)}</Text>;
  const R = ({ a, z = s, cc = c }: { a: N[]; z?: number; cc?: string }) => <View style={{ flexDirection: 'row', alignItems: 'center' }}><Nodes ns={a} s={z} c={cc} /></View>;
  return <>{ns.map((n, i) => {
    switch (n.k) {
      case 't': return n.v.split(/(?<= )/).map((p, j) => <T key={i + '.' + j} v={p.replace(/ /g, '\u00A0')} />);
      case 'frac': return <View key={i} style={{ alignItems: 'center', marginHorizontal: s * .12 }}><R a={n.a} z={s * .84} /><View style={{ height: 2.2, borderRadius: 2, backgroundColor: c, alignSelf: 'stretch', marginVertical: 1 }} /><R a={n.b} z={s * .84} /></View>;
      case 'sqrt': return <View key={i} style={{ flexDirection: 'row', alignItems: 'center' }}><View style={{ width: s * .58, alignSelf: 'stretch' }}><Svg width="100%" height="100%" viewBox="0 0 10 20" preserveAspectRatio="none"><Path d="M.6 12.500L2.600 11.500L5.200 18.800L9.900 .8" stroke={c} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" /></Svg></View><View style={{ borderTopWidth: 2.2, borderColor: c, paddingTop: 1, paddingHorizontal: s * .06 }}><R a={n.a} /></View></View>;
      case 'acc': return <View key={i} style={{ alignItems: 'center' }}><T v={n.m} z={s * .62} st={{ position: 'absolute', top: n.m === '‾' ? -s * .12 : -s * .16 }} /><R a={n.a} /></View>;
      case 'big': return n.v.length > 1 ? <View key={i} style={{ alignItems: 'center', marginHorizontal: s * .16 }}><T v={n.v} />{n.lo && <View style={{ marginTop: -s * .3 }}><R a={n.lo} z={s * .55} /></View>}</View>
        : <View key={i} style={{ alignItems: 'center', marginHorizontal: s * .12 }}>{n.hi && <View style={{ marginBottom: -s * .3 }}><R a={n.hi} z={s * .52} /></View>}<T v={n.v} z={s * 1.4} />{n.lo && <View style={{ marginTop: -s * .28 }}><R a={n.lo} z={s * .52} /></View>}</View>;
      case 'scr': return n.lo && n.hi ? <View key={i} style={{ marginLeft: 1 }}><View style={{ marginBottom: -s * .18 }}><R a={n.hi} z={s * .6} /></View><R a={n.lo} z={s * .6} /></View>
        : <View key={i} style={{ marginLeft: 1, transform: [{ translateY: n.hi ? -s * .38 : s * .3 }] }}><R a={(n.hi ?? n.lo)!} z={s * .62} /></View>;
      case 'col': return <R key={i} a={n.a} cc={th[n.c as 'orange']} />;
    }
  })}</>;
}
