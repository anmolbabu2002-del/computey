/** Code on screen: coloured like in a real editor, with lines you can touch. The games decide what touching does. */
import React, { useMemo } from 'react';
import { Platform, Pressable, StyleProp, Text, TextInput, View, ViewStyle } from 'react-native';
import { run as pyRun } from '../../py/run';
import { F, T, sfx, buzz } from '../kit';

const KW = /^(False|None|True|and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with|yield)$/, BI = /^(print|len|range|int|float|str|bool|list|dict|set|sum|max|min|sorted|enumerate|zip|open|input|type|round|abs|np|pd|plt|self)$/;
const INK = { kw: '#FF8AC4', bi: '#7CC7FF', str: '#A8E88C', num: '#FFC66B', com: '#8794AD', op: '#C6D0E4', id: '#F2F5FB' };
export function paint(s: string): { t: string; c: string; f?: boolean }[] { return (s.match(/#.*$|[fr]?"[^"]*"?|[fr]?'[^']*'?|\d+(?:\.\d+)?|[A-Za-z_]\w*|\s+|./g) ?? []).map(t => ({ t, c: t[0] === '#' ? INK.com : /^[fr]?["']/.test(t) ? INK.str : /^\d/.test(t) ? INK.num : KW.test(t) ? INK.kw : BI.test(t) ? INK.bi : /^[A-Za-z_]/.test(t) ? INK.id : INK.op, f: t[0] === '#' })); }
export const Paint = ({ s, size = 15 }: { s: string; size?: number }) => { const p = useMemo(() => paint(s), [s]); return <Text allowFontScaling={false} style={{ fontFamily: F.mb, fontSize: size, lineHeight: Math.round(size * 1.5), color: INK.id }}>{p.map((x, i) => <Text key={i} style={{ color: x.c }}>{x.t}</Text>)}</Text>; };
/** The biggest letter size at which every line fits. */
export const fit = (lines: string[], w: number, max = 16, min = 10.5) => Math.max(min, Math.min(max, Math.floor(w / Math.max(8, ...lines.map(l => l.length)) / .602 * 2) / 2));

type CodeP = { src: string | string[]; w: number; size?: number; hot?: number; bad?: number; good?: number; dim?: number[]; nums?: boolean; onLine?: (i: number) => void; id?: string; style?: StyleProp<ViewStyle>; pad?: number; bg?: string };
/** hot: the line running now. Lines count from 1, like in Python. */
export function Code({ src, w, size, hot, bad, good, dim, nums = true, onLine, id = 'ln', style, pad = 4, bg = '#1C2333' }: CodeP) {
  const ls = typeof src === 'string' ? src.split('\n') : src, s = size ?? fit(ls, w - (nums ? 46 : 26));
  return <View style={[{ width: w, backgroundColor: bg, borderRadius: 18, paddingVertical: 9, borderBottomWidth: 6, borderColor: 'rgba(0,0,0,.35)', overflow: 'hidden' }, style]}>{ls.map((l, i) => { const n = i + 1, on = hot === n, b = bad === n, k = good === n; const row = <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: pad / 2, paddingLeft: nums ? 6 : 13, paddingRight: 10, backgroundColor: b ? '#7A2436' : k ? '#1F6B47' : on ? '#3C4C78' : 'transparent', opacity: dim?.includes(n) ? .38 : 1 }}>{nums && <View style={{ width: 25 }}><Text allowFontScaling={false} style={{ fontFamily: F.m, fontSize: s * .74, color: on ? '#FFD84A' : '#66718A', textAlign: 'center' }}>{on ? '▶' : n}</Text></View>}<Paint s={l || ' '} size={s} /></View>; return onLine ? <Pressable key={i} testID={`${id}-${n}`} accessibilityRole="button" accessibilityLabel={`Line ${n}: ${l}`} onPress={() => { sfx('tap'); buzz('light'); onLine(n); }}>{row}</Pressable> : <View key={i}>{row}</View>; })}</View>;
}
/** What the program prints. */
export const Term = ({ s, err, w, h, size = 15, style, title }: { s: string; err?: string; w: number; h?: number; size?: number; style?: StyleProp<ViewStyle>; title?: string }) => <View style={[{ width: w, minHeight: h, backgroundColor: '#0B0F18', borderRadius: 15, paddingHorizontal: 14, paddingVertical: 9 }, style]}>{title && <T w="x" s={11.5} c="#66718A">{title}</T>}{!!s && <T w="mb" s={size} c="#C9F7B5">{s.replace(/\n$/, '')}</T>}{!!err && <T w="mb" s={size} c="#FF9A9A">{err}</T>}</View>;
/** A real place to type code. */
export function Type({ v, on, w, h, size = 16, id = 'type', multi, auto, bg = '#1C2333', done, max = 400, hold }: { v: string; on: (s: string) => void; w: number; h?: number; size?: number; id?: string; multi?: boolean; auto?: boolean; bg?: string; done?: () => void; max?: number; hold?: string }) {
  return <TextInput testID={id} accessibilityLabel="Type here" value={v} onChangeText={on} multiline={multi} autoFocus={auto} autoCapitalize="none" autoCorrect={false} spellCheck={false} autoComplete="off" maxLength={max} allowFontScaling={false} onSubmitEditing={done} submitBehavior={multi ? 'newline' : 'blurAndSubmit'} returnKeyType="done" keyboardType={Platform.OS === 'android' && !multi ? 'visible-password' : 'default'} placeholder={hold} placeholderTextColor="#66718A" style={{ width: w, height: h, backgroundColor: bg, borderRadius: 13, paddingHorizontal: 11, paddingVertical: 8, fontFamily: F.mb, fontSize: size, lineHeight: multi ? Math.round(size * 1.5) : undefined, color: '#F2F5FB', textAlignVertical: multi ? 'top' : 'center', outlineStyle: 'none', userSelect: 'text' } as any} />;
}
/** Runs a small program quickly; errors come back as one line. */
export const go = (src: string, trace = 0) => { const r = pyRun(src, { ms: 1200, limit: 60000, trace }); return { ...r, e: r.err ? `${r.err.type}${r.err.msg ? ': ' + r.err.msg : ''}` : '' }; };
