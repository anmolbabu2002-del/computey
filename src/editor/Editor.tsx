/** A real code editor for phones: you type with your own keyboard, it colours, indents, pairs brackets, suggests names, undoes, runs. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Keyboard, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { buzz, sfx } from '../audio';
import { run } from '../py/run';
import { PyModule } from '../py/values';
import { F } from '../theme';
import { ND, T } from '../ui/kit';
import { HOLE, type Doc, type Hint, type Hist, type Sel, accept, comment, complete, fresh, move, nextHole, nick, partner, place, put, redo, remember, tab, typed, undo, untab } from './edit';
import { explain } from './grade';
import { type Names, sqlHints, takeSql } from '../sql/hints';
import { CodeRow, INK, quotes } from './paint';

const WEB = Platform.OS === 'web', POP = 'array zeros ones arange linspace mean sum dot max min argmax argmin exp log sqrt abs std reshape random sort where DataFrame read_csv Series concat plot scatter hist bar title xlabel ylabel legend show'.split(' ');
const names: Record<string, string[]> = {};
/** What lives inside a library, asked from the library itself. */
const inside = (m: string) => (names[m] ??= (() => { const v = run(`import ${m} as m`, { ms: 1500 }).vars.m; return v instanceof PyModule ? [...v.attrs.keys()].filter(k => !k.startsWith('_')).sort((a, b) => ((POP.indexOf(a) + 1 || 99) - (POP.indexOf(b) + 1 || 99)) || a.localeCompare(b)) : []; })());

/** Text that is not Python is taken exactly as typed. */
const raw = (o: string, n: string): Doc => { let e = 0; while (e < Math.min(o.length, n.length) && o[o.length - 1 - e] === n[n.length - 1 - e]) e++; let s = 0; while (s < Math.min(o.length, n.length) && o[s] === n[s]) s++; const p = Math.max(s, n.length - e); return { t: n, s: { a: p, b: p } }; };
export type Ed = ReturnType<typeof useEditor>;
/** The text, the caret and every action on them. Works without any drawing. */
export function useEditor(src: string, onEdit?: (t: string) => void, plain = false, sql?: Names) {
  const start = (t: string): Doc => nextHole({ t, s: { a: 0, b: 0 } }) ?? { t, s: { a: t.length, b: t.length } };
  const [d, setD] = useState<Doc>(() => start(src)), [force, setForce] = useState<Sel | undefined>(undefined), [on, setOn] = useState(false), [can, setCan] = useState([false, false]);
  const live = useRef(d), was = useRef<{ s: Sel; t: number }>({ s: d.s, t: 0 }), hist = useRef<Hist>(fresh()), box = useRef<React.ComponentRef<typeof TextInput>>(null), put0 = useRef(0), cb = useRef(onEdit); cb.current = onEdit;
  const show = (n: Doc, h: Hist, sel: boolean) => { const diff = n.t !== live.current.t; hist.current = h; live.current = n; setD(n); setCan([h.past.length > 0, h.next.length > 0]); if (sel) { put0.current = Math.max(put0.current, Date.now() + 120); setForce({ ...n.s }); } if (diff) cb.current?.(n.t); };
  const act = (n: Doc) => show(n, n.t === live.current.t ? hist.current : remember(hist.current, live.current, n), true);
  const mods = useMemo(() => (plain ? '{}' : JSON.stringify(nick(d.t))), [d.t]), lib = useMemo(() => Object.fromEntries(Object.entries(JSON.parse(mods) as Record<string, string>).map(([a, m]) => [a, inside(m)])), [mods]);
  const hints = useMemo(() => (!on ? [] : sql ? sqlHints(d, sql) : plain ? [] : complete(d, lib)), [on, d, lib, sql]);
  return {
    d, on, hints, can, box, force, setOn, plain, sql: !!sql,
    change: (now: string) => { const o = live.current, s = Date.now() - was.current.t < 60 ? was.current.s : o.s, n = plain ? raw(o.t, now) : typed(o.t, now, s.b <= o.t.length ? s : null); if (n.t === o.t && n.s.a === o.s.a && n.s.b === o.s.b && now === o.t) return; show(n, n.t === o.t ? hist.current : remember(hist.current, o, n), n.t !== now); },
    select: (a: number, b: number) => { const o = live.current; if (force && !(force.a === a && force.b === b) && Date.now() < put0.current) return; if (force) setForce(undefined); if (o.s.a === a && o.s.b === b) return; if (a > o.t.length || b > o.t.length) return; if (a === b) { const i = o.t.lastIndexOf(HOLE, a - 1); if (i >= 0 && i < a && a < i + HOLE.length) return show({ t: o.t, s: { a: i, b: i + HOLE.length } }, hist.current, true); } was.current = { s: o.s, t: Date.now() }; live.current = { t: o.t, s: { a, b } }; setD(live.current); },
    /** The first tap goes straight to a gap, wherever it lands. */
    enter: () => { setOn(true); const n = nextHole({ ...live.current, s: { a: 0, b: 0 } }); if (n) { put0.current = Date.now() + 350; act(n); } },
    type: (x: string) => act(put(live.current, x)), act: (f: (d: Doc) => Doc) => act(f(live.current)), pick: (h: Hint) => act((sql ? takeSql : accept)(live.current, h)),
    /** Puts exactly this text into the next hole, or at the caret. */
    paste: (x: string) => { const d0 = nextHole({ ...live.current, s: { a: 0, b: 0 } }) ?? live.current; act({ t: d0.t.slice(0, d0.s.a) + x + d0.t.slice(d0.s.b), s: { a: d0.s.a + x.length, b: d0.s.a + x.length } }); },
    undo: () => { const [h, n] = undo(hist.current, live.current); show(n, h, true); }, redo: () => { const [h, n] = redo(hist.current, live.current); show(n, h, true); },
    load: (t: string) => { show(start(t), fresh(), true); }, focus: () => box.current?.focus(), blur: () => { box.current?.blur(); Keyboard.dismiss(); },
    toLine: (n: number) => { const ls = live.current.t.split('\n'); let p = 0; for (let i = 0; i < Math.min(n, ls.length) - 1; i++) p += ls[i].length + 1; act({ t: live.current.t, s: { a: p + (ls[n - 1]?.length ?? 0), b: p + (ls[n - 1]?.length ?? 0) } }); box.current?.focus(); },
    text: () => live.current.t,
  };
}

/** How much of a view the keyboard covers. */
export function useKeyboard(ref: React.RefObject<React.ComponentRef<typeof View> | null>) {
  const [kb, set] = useState(0);
  useEffect(() => {
    if (WEB) { const v = typeof window !== 'undefined' ? window.visualViewport : null; if (!v) return; const f = () => ref.current?.measureInWindow((_x, y, _w, h) => set(document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT' ? Math.max(0, Math.round(y + h - v.height - v.offsetTop)) : 0)); v.addEventListener('resize', f); v.addEventListener('scroll', f); return () => { v.removeEventListener('resize', f); v.removeEventListener('scroll', f); }; }
    const ios = Platform.OS === 'ios', up = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', e => { const wh = Dimensions.get('window').height, top = e.endCoordinates.screenY > 0 ? Math.min(e.endCoordinates.screenY, wh) : wh - e.endCoordinates.height; ref.current?.measureInWindow((_x, y, _w, h) => set(Math.max(0, Math.round(y + h - top)))); }), down = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => set(0));
    return () => { up.remove(); down.remove(); };
  }, []);
  return kb;
}

function Caret({ h, k }: { h: number; k: string }) {
  const a = useRef(new Animated.Value(1)).current;
  useEffect(() => { a.setValue(1); const l = Animated.loop(Animated.sequence([Animated.delay(520), Animated.timing(a, { toValue: 0, duration: 60, useNativeDriver: ND }), Animated.delay(380), Animated.timing(a, { toValue: 1, duration: 60, useNativeDriver: ND })])); l.start(); return () => l.stop(); }, [k]);
  return <Animated.View style={{ width: 2.5, marginLeft: -1, height: h * .82, borderRadius: 2, backgroundColor: '#FFD84A', opacity: a, alignSelf: 'center' }} />;
}
export const GUT = 34, PAD = 9, LH = (size: number) => Math.round(size * 1.56);
/** The sheet you type on. `bad` marks a line with an error, `hot` the line running now. */
export function CodeBox({ ed, w, h, size = 15, bad, hot, ro, id = 'editor', onRun }: { ed: Ed; w: number; h?: number; size?: number; bad?: number; hot?: number; ro?: boolean; id?: string; onRun?: () => void }) {
  const { t, s } = ed.d, ls = useMemo(() => t.split('\n'), [t]), qs = useMemo(() => (ed.plain ? [] : quotes(ls)), [ls]), lh = LH(size), cw = size * .6, inW = w - GUT, wide = Math.max(inW, Math.max(...ls.map(l => l.length)) * cw + 46), full = ls.length * lh + PAD * 2, H = h ?? full, cur = useMemo(() => place(t, s.b), [t, s.b]), pre = ls[cur.row]?.slice(0, cur.col) ?? '', mate = useMemo(() => (ed.on && !ed.plain && s.a === s.b ? partner(t, s.a) : null), [t, s, ed.on]);
  const v = useRef<React.ComponentRef<typeof ScrollView>>(null), x = useRef<React.ComponentRef<typeof ScrollView>>(null), sy = useRef(0), sx = useRef(0);
  useEffect(() => {
    if (!ed.on) return; const y = PAD + cur.row * lh, X = cur.col * cw;
    if (h) { if (y - 4 < sy.current) v.current?.scrollTo({ y: Math.max(0, y - lh), animated: false }); else if (y + lh + 6 > sy.current + H) v.current?.scrollTo({ y: y + lh * 1.6 - H, animated: false }); }
    if (X < sx.current + 4) x.current?.scrollTo({ x: Math.max(0, X - inW * .4), animated: false }); else if (X > sx.current + inW - 16) x.current?.scrollTo({ x: X - inW * .62, animated: false });
  }, [cur.row, cur.col, ed.on, H]);
  useEffect(() => { if (!ed.on && sx.current) x.current?.scrollTo({ x: 0, animated: true }); }, [ed.on]);
  const key = (e: any) => { const n = e.nativeEvent, k = n.key, mod = n.ctrlKey || n.metaKey; const go = (f: () => void) => { e.preventDefault?.(); f(); }; if (!WEB) return; if (k === 'Tab') go(() => (n.shiftKey ? ed.act(untab) : ed.hints.length ? ed.pick(ed.hints[0]) : ed.act(d => nextHole(d) ?? tab(d)))); else if (mod && k === 'Enter') go(() => onRun?.()); else if (mod && (k === 'z' || k === 'Z')) go(n.shiftKey ? ed.redo : ed.undo); else if (mod && k === 'y') go(ed.redo); else if (mod && k === '/') go(() => ed.act(comment)); };
  const band = (row: number, c: string) => <View key={c} pointerEvents="none" style={{ position: 'absolute', left: 0, width: wide, top: PAD + row * lh, height: lh, backgroundColor: c }} />;
  const body = <View style={{ flexDirection: 'row', minHeight: Math.max(full, H) }}>
    <View style={{ width: GUT, paddingTop: PAD, backgroundColor: INK.bar }}>{ls.map((_, i) => <View key={i} style={{ height: lh, alignItems: 'center', justifyContent: 'center' }}>{bad === i + 1 ? <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: '#E8384F', alignItems: 'center', justifyContent: 'center' }}><Text allowFontScaling={false} style={{ fontFamily: F.h, fontSize: 14, lineHeight: 18, color: '#fff' }}>!</Text></View> : <Text allowFontScaling={false} style={{ fontFamily: F.m, fontSize: size * .76, color: hot === i + 1 ? '#FFD84A' : ed.on && cur.row === i ? '#C3CDE2' : INK.dim }}>{hot === i + 1 ? '▶' : i + 1}</Text>}</View>)}</View>
    <ScrollView ref={x} horizontal nestedScrollEnabled keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} bounces={false} scrollEventThrottle={16} onScroll={e => { sx.current = e.nativeEvent.contentOffset.x; }} style={{ width: inW }} contentContainerStyle={{ width: wide }}>
      <View style={{ width: wide, minHeight: Math.max(full, H) }}>
        {ed.on && hot === undefined && band(cur.row, '#252E43')}{hot !== undefined && hot > 0 && band(hot - 1, '#4A4220')}{bad !== undefined && band(bad - 1, '#57202F')}
        {mate?.map(p => { const q = place(t, p); return <View key={p} pointerEvents="none" style={{ position: 'absolute', left: 9 + q.col * cw, top: PAD + q.row * lh + 2, width: cw, height: lh - 4, borderRadius: 4, backgroundColor: '#4B5C8C' }} />; })}
        <View pointerEvents="none" style={{ position: 'absolute', left: 9, top: PAD, right: 0 }}>{ls.map((l, i) => <CodeRow key={i} s={l} q={ed.sql ? 'sql' : ed.plain ? '-' : qs[i]} size={size} lh={lh} />)}</View>
        <TextInput ref={ed.box} testID={id} accessibilityLabel="Code editor" value={t} editable={!ro} multiline scrollEnabled={false} onChangeText={ed.change} selection={ed.force ? { start: ed.force.a, end: ed.force.b } : undefined} onSelectionChange={e => ed.select(e.nativeEvent.selection.start, e.nativeEvent.selection.end)} onFocus={ed.enter} onBlur={() => ed.setOn(false)} onKeyPress={key} autoCapitalize="none" autoCorrect={false} spellCheck={false} autoComplete="off" importantForAutofill="no" allowFontScaling={false} keyboardType={Platform.OS === 'android' ? 'visible-password' : Platform.OS === 'ios' ? 'ascii-capable' : 'default'} caretHidden={Platform.OS === 'ios'} cursorColor="transparent" selectionColor={WEB ? undefined : 'rgba(124,199,255,.4)'} underlineColorAndroid="transparent"
          style={{ position: 'absolute', left: 9, top: 0, width: wide - 9, height: Math.max(full, H), padding: 0, paddingTop: PAD, margin: 0, borderWidth: 0, backgroundColor: 'transparent', color: 'transparent', fontFamily: F.m, fontSize: size, lineHeight: lh, textAlignVertical: 'top', includeFontPadding: false, ...(WEB ? { caretColor: 'transparent', outlineStyle: 'none', resize: 'none', whiteSpace: 'pre', overflow: 'hidden', userSelect: 'text' } : {}) } as any} />
        {ed.on && !ro && s.a === s.b && <View pointerEvents="none" style={{ position: 'absolute', left: 9, top: PAD + cur.row * lh, height: lh, flexDirection: 'row' }}><Text allowFontScaling={false} style={{ fontFamily: F.m, fontSize: size, lineHeight: lh, color: 'transparent', whiteSpace: 'pre' } as any}>{pre}</Text><Caret h={lh} k={cur.row + ':' + cur.col + ':' + t.length} /></View>}
      </View>
    </ScrollView>
  </View>;
  return <View style={{ width: w, height: H, backgroundColor: INK.bg, overflow: 'hidden' }}>{h ? <ScrollView ref={v} nestedScrollEnabled keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={full > H} bounces={false} scrollEventThrottle={16} onScroll={e => { sy.current = e.nativeEvent.contentOffset.y; }}>{body}</ScrollView> : body}</View>;
}

export const HOLD = WEB ? { onMouseDown: (e: any) => e.preventDefault() } : {}; // touching a key must not close the keyboard
export const Key = ({ s, id, on, w = 38, c = '#2C364E', ink = '#F2F5FB', dis, label, children }: { s?: string; id: string; on: () => void; w?: number; c?: string; ink?: string; dis?: boolean; label?: string; children?: React.ReactNode }) => <Pressable {...HOLD as any} testID={'kb-' + id} accessibilityRole="button" accessibilityLabel={label ?? s} disabled={dis} onPress={() => { sfx('tap'); buzz('light'); on(); }} style={({ pressed }: any) => ({ minWidth: w, height: 38, borderRadius: 10, paddingHorizontal: 9, backgroundColor: pressed ? '#4B5C8C' : c, alignItems: 'center', justifyContent: 'center', opacity: dis ? .35 : 1 })}>{children ?? <Text allowFontScaling={false} style={{ fontFamily: F.mb, fontSize: 16.5, lineHeight: 22, color: ink }}>{s}</Text>}</Pressable>;
export const Ico = ({ d, c = '#F2F5FB', s = 19, fill }: { d: string; c?: string; s?: number; fill?: boolean }) => <Svg width={s} height={s} viewBox="0 0 24 24"><Path d={d} stroke={c} strokeWidth={2.6} fill={fill ? c : 'none'} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
const UN = 'M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-3', RE = 'M15 7l5 5l-5 5M20 12H10a5 5 0 0 0 0 10h3', PLAY = 'M7 4.500v15l12 -7.500z';
const SIGNS = ['*', ',', '(', ')', '=', "'", '<', '>', '.', ';', '_', '%', '!', '+', '-', '/'];
const COL = { mine: '#9BE8D8', fn: '#FFE08A', kw: '#FF8AC4', mod: '#7CC7FF' };
/** The row above the keyboard: suggestions first, then the signs phones hide. */
export function KeyRow({ ed, w }: { ed: Ed; w: number }) {
  const r = useRef<React.ComponentRef<typeof ScrollView>>(null), hs = ed.hints, k = hs.map(h => h.w).join(); useEffect(() => { r.current?.scrollTo({ x: 0, animated: false }); }, [k]);
  return <View style={{ width: w, height: 48, backgroundColor: INK.bar }}><ScrollView ref={r} horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 7, alignItems: 'center', height: 48 }}>
    {ed.d.t.includes(HOLE) && ed.d.t.slice(ed.d.s.a, ed.d.s.b) !== HOLE && <Key id="next" label="next gap" s="next gap" c="#5A4A12" ink="#FFE08A" on={() => ed.act(d => nextHole(d) ?? d)} />}{hs.map(h => <Key key={h.w} id={'hint-' + h.w} s={h.w} c="#33415F" ink={COL[h.k]} on={() => ed.pick(h)} />)}{hs.length > 0 && <View style={{ width: 2, height: 24, backgroundColor: '#33415F' }} />}
    {!ed.sql && <Key id="tab" label="indent" on={() => ed.act(d => nextHole(d) ?? tab(d))}><Ico d="M4 6v12M8 12h12M15 7l5 5l-5 5" /></Key>}
    {(ed.sql ? SIGNS : [':', '(', ')', '[', ']', '"', '=', '.', ',', '_', '+', '-', '*', '/', '<', '>', '{', '}', "'", '#', '%', '!', '@', '&', '|']).map(s => <Key key={s} id={s} s={s} on={() => ed.type(s)} />)}
    {!ed.sql && <><Key id="untab" label="move back" on={() => ed.act(untab)}><Ico d="M20 6v12M16 12H4M9 7l-5 5l5 5" /></Key><Key id="comment" s="# line" on={() => ed.act(comment)} /></>}<Key id="left" label="caret left" on={() => ed.act(d => move(d, -1))}><Ico d="M15 5l-7 7l7 7" /></Key><Key id="right" label="caret right" on={() => ed.act(d => move(d, 1))}><Ico d="M9 5l7 7l-7 7" /></Key>
  </ScrollView></View>;
}
export type Shown = { out: string; err?: { type: string; msg: string; line: number; text: string }; say?: string };
/** What the program answers. Errors come with a translation and jump to their line. */
export function Console({ v, w, h, onLine, title = 'Output', children }: { v: Shown | null; w: number; h?: number; onLine?: (n: number) => void; title?: string; children?: React.ReactNode }) {
  const sc = useRef<React.ComponentRef<typeof ScrollView>>(null);
  return <View testID="console" style={{ width: w, height: h, backgroundColor: '#0C111C', borderTopWidth: 2, borderColor: '#2C364E' }}><ScrollView ref={sc} nestedScrollEnabled keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 13, paddingVertical: 8, gap: 5 }} onContentSizeChange={() => sc.current?.scrollToEnd({ animated: false })}>
    <T w="x" s={11.5} c={INK.dim}>{title}</T>
    {!!v?.out && <Text allowFontScaling={false} selectable testID="out" style={{ fontFamily: F.m, fontSize: 14.5, lineHeight: 21, color: '#C9F7B5' }}>{v.out.replace(/\n$/, '')}</Text>}
    {v && !v.out && !v.err && !children && <Text allowFontScaling={false} style={{ fontFamily: F.m, fontSize: 13.5, lineHeight: 20, color: INK.dim }}>(nothing printed)</Text>}
    {children}
    {v?.err && <Pressable testID="err" accessibilityRole="button" accessibilityLabel={`Error in line ${v.err.line}: ${v.err.type}`} onPress={() => onLine?.(v.err!.line)} style={{ backgroundColor: '#3A1620', borderRadius: 12, padding: 10, gap: 3 }}><Text allowFontScaling={false} style={{ fontFamily: F.mb, fontSize: 13, lineHeight: 18, color: '#FF9BA8' }}>line {v.err.line}: {v.err.type}{v.err.msg ? `: ${v.err.msg}` : ''}</Text><T w="h" s={15} c="#FFE3E7">{v.say ?? ''}</T></Pressable>}
  </ScrollView></View>;
}
export const explained = (src: string, r: { out: string; err?: Shown['err'] }): Shown => ({ out: r.out, err: r.err, say: r.err ? explain(r.err.type, r.err.msg, src.split('\n')[r.err.line - 1] ?? '') : undefined });
/** Title bar with file name, undo, redo and Run. */
export function TopBar({ ed, name, w, onRun, right, end, busy }: { ed: Ed; name: string; w: number; onRun?: () => void; right?: React.ReactNode; end?: React.ReactNode; busy?: boolean }) {
  return <View style={{ width: w, height: 46, backgroundColor: INK.bar, flexDirection: 'row', alignItems: 'center', paddingLeft: 6, paddingRight: 6, gap: 5 }}>
    <View style={{ flexShrink: 1, height: 36, justifyContent: 'center', borderTopLeftRadius: 9, borderTopRightRadius: 9, backgroundColor: INK.bg, paddingHorizontal: 11, alignSelf: 'flex-end', borderTopWidth: 3, borderColor: '#7CC7FF' }}><Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: F.m, fontSize: 13, color: '#E4EAF6' }}>{name}</Text></View>
    <View style={{ flex: 1 }} />{right}<Key id="undo" label="undo" c="transparent" dis={!ed.can[0]} on={ed.undo}><Ico d={UN} /></Key><Key id="redo" label="redo" c="transparent" dis={!ed.can[1]} on={ed.redo}><Ico d={RE} /></Key>
    {onRun && <Pressable {...HOLD as any} testID="run" accessibilityRole="button" accessibilityLabel="Run" disabled={busy} onPress={() => { buzz('light'); onRun(); }} style={({ pressed }: any) => ({ height: 36, borderRadius: 11, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: pressed ? '#0E8A50' : '#17B26A' })}><Ico d={PLAY} fill s={15} c="#fff" /><Text allowFontScaling={false} style={{ fontFamily: F.h, fontSize: 16, color: '#fff' }}>Run</Text></Pressable>}{end}
  </View>;
}
/** The letter size at which the given lines fit, within reason. */
export const sizeFor = (src: string, w: number, max = 15.5, min = 12.5) => Math.max(min, Math.min(max, Math.floor((w - GUT - 24) / Math.max(12, ...src.split('\n').map(l => l.length)) / .6 * 2) / 2));
