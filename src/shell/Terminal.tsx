/** A real terminal: you type, press Enter, and the shell answers. With history, Tab, colours and a Python prompt inside. */
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { buzz, sfx } from '../audio';
import { HOLD, Ico, Key } from '../editor/Editor';
import { useStore } from '../store';
import { F } from '../theme';
import { ND } from '../ui/kit';
import { type Reply, Shell, strip } from './shell';

export const TERM = { bg: '#10151F', bar: '#0A0E16', ink: '#DCE4F2', dim: '#7485A3' };
const HUE: Record<string, string> = { '31': '#FF93A2', '32': '#7EE2A0', '33': '#FFD866', '34': '#84BEFF', '35': '#E3A6FF', '36': '#7FE3E8', '1': '#fff' }, WEB = Platform.OS === 'web', SIZE = 14, LINE = 20, KEYS = 46;
/** Text with the colour marks of a terminal. */
export const Ansi = memo(function Ansi({ s, size = SIZE, id }: { s: string; size?: number; id?: string }) {
  const ps = useMemo(() => { const o: { t: string; c: string }[] = []; let c = TERM.ink; s.split(/(\x1b\[\d+m)/).forEach(x => { const m = /^\x1b\[(\d+)m$/.exec(x); if (m) c = HUE[m[1]] ?? TERM.ink; else if (x) o.push({ t: x, c }); }); return o; }, [s]);
  return <Text allowFontScaling={false} selectable testID={id} style={{ fontFamily: F.m, fontSize: size, lineHeight: Math.round(size * 1.44), color: TERM.ink }}>{ps.map((p, i) => <Text key={i} style={{ color: p.c }}>{p.t}</Text>)}</Text>;
});
type Entry = { id: number; p: string; cmd: string; out: string; code: number };
export type Term = ReturnType<typeof useTerm>;
/** What was typed and answered. `onDone` hears about every command. */
export function useTerm(sh: Shell, onDone?: (cmd: string, r: Reply) => void, hello = '') {
  const [log, setLog] = useState<Entry[]>(() => (hello ? [{ id: 0, p: '', cmd: '', out: hello, code: 0 }] : [])), [text, setText] = useState(''), [busy, setBusy] = useState(false), n = useRef(1), at = useRef(-1), keep = useRef(''), alive = useRef(true), cb = useRef(onDone), box = useRef<React.ComponentRef<typeof TextInput>>(null), live = useRef(''); cb.current = onDone; live.current = text; useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const push = (e: Omit<Entry, 'id'>) => setLog(l => [...l, { ...e, id: n.current++ }].slice(-160));
  const enter = (line = live.current) => {
    if (busy) return; const p = sh.ask ? sh.ask.tail : sh.prompt(), asked = !!sh.ask, slow = /\b(python3?|pytest|bash|uv)\b|\.py\b/.test(line) || asked || !!sh.repl; at.current = -1; setText(''); live.current = '';
    if (asked) setLog(l => l.map((e, i) => (i === l.length - 1 ? { ...e, out: e.out.slice(0, e.out.length - sh.ask!.tail.length) } : e)));
    const go = () => { const r = sh.run(line); if (!alive.current) return; if (r.clear) setLog([]); if (!r.clear || r.out) push({ p: r.clear ? '' : p, cmd: r.clear ? '' : line, out: r.out.length > 24000 ? r.out.slice(0, 16000) + '\n… cut …\n' + r.out.slice(-6000) : r.out, code: r.code }); setBusy(false); if (sh.repl?.buf.length) { const last = sh.repl.buf[sh.repl.buf.length - 1], pad = /^ */.exec(last)![0] + (/:\s*$/.test(last) ? '    ' : ''); setText(pad); live.current = pad; } cb.current?.(line, r); };
    if (slow) { setBusy(true); setTimeout(go, 30); } else go();
  };
  return {
    sh, log, text, busy, box, enter,
    /** Phones like to turn -- into a long dash and " into curly quotes. A shell needs the plain ones. */
    type: (s: string) => { s = s.replace(/—/g, '--').replace(/–/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, ' '); if (s.includes('\n')) { const [a] = s.split('\n'); setText(a); live.current = a; enter(a); return; } setText(s); live.current = s; }, put: (s: string) => { const t = live.current + s; setText(t); live.current = t; box.current?.focus(); }, set: (s: string) => { setText(s); live.current = s; box.current?.focus(); },
    past: (d: 1 | -1) => { const h = sh.hist; if (!h.length) return; if (at.current < 0) { if (d > 0) return; keep.current = live.current; at.current = h.length; } const i = at.current + d; if (i >= h.length) { at.current = -1; setText(keep.current); live.current = keep.current; return; } at.current = Math.max(0, i); setText(h[at.current]); live.current = h[at.current]; },
    tab: () => { const c = sh.repl || sh.ask ? { add: '    ', all: [] } : sh.complete(live.current); if (c.add) { const t = live.current + c.add; setText(t); live.current = t; } else if (c.all.length > 1) push({ p: sh.prompt(), cmd: live.current, out: c.all.join('  ') + '\n', code: 0 }); box.current?.focus(); },
    stop: () => { const p = sh.ask ? '' : sh.prompt(); const o = sh.stop(); push({ p, cmd: live.current, out: o, code: 1 }); setText(''); live.current = ''; }, clear: () => setLog([]), note: (out: string) => push({ p: '', cmd: '', out, code: 0 }),
  };
}
function Blink() { const a = useRef(new Animated.Value(1)).current, calm = useStore(s => s.settings.calm); useEffect(() => { if (calm) return; const l = Animated.loop(Animated.sequence([Animated.delay(480), Animated.timing(a, { toValue: .1, duration: 80, useNativeDriver: ND }), Animated.delay(420), Animated.timing(a, { toValue: 1, duration: 80, useNativeDriver: ND })])); l.start(); return () => l.stop(); }, []); return <Animated.View style={{ width: 9, height: 17, backgroundColor: TERM.ink, opacity: a }} />; }
const Block = memo(function Block({ e, onPick }: { e: Entry; onPick: (s: string) => void }) {
  return <View>{!!(e.p || e.cmd) && <Pressable accessibilityRole="button" accessibilityLabel={`Use again: ${e.cmd}`} onPress={() => onPick(e.cmd)}><Ansi s={e.p + '\x1b[1m' + e.cmd + '\x1b[0m'} id="cmd" /></Pressable>}{!!e.out && <Ansi s={e.out.replace(/\n$/, '')} id="term-out" />}</View>;
});
/** Signs that take three taps on a phone keyboard. */
const SIGNS = ['/', '.', '-', '_', '|', '>', '"', '*', '~', '&&', '=', "'", '$', '(', ')', ':'];
export function TerminalView({ t, w, h, name = 'terminal', kb = 0, head = true, right, foot = 14 }: { t: Term; w: number; h: number; name?: string; kb?: number; head?: boolean; right?: React.ReactNode; foot?: number }) {
  const sc = useRef<React.ComponentRef<typeof ScrollView>>(null), [on, setOn] = useState(false), tips = useMemo(() => (!t.text.trim() || t.sh.repl || t.sh.ask ? [] : t.sh.complete(t.text).all.slice(0, 7)), [t.text, t.log]), word = /\S*$/.exec(t.text)![0], prompt = t.sh.ask ? t.sh.ask.tail : t.sh.prompt(), long = strip(prompt).length > 22, keys = on || kb > 0;
  const end = () => sc.current?.scrollToEnd({ animated: false }); useEffect(() => { const q = setTimeout(end, 40); return () => clearTimeout(q); }, [t.log, kb, on, foot, t.text.length > 30]);
  const key = (e: any) => { const n = e.nativeEvent; if (!WEB) return; const go = (f: () => void) => { e.preventDefault?.(); f(); }; if (n.key === 'ArrowUp') go(() => t.past(-1)); else if (n.key === 'ArrowDown') go(() => t.past(1)); else if (n.key === 'Tab') go(t.tab); else if (n.ctrlKey && n.key === 'c' && !String(globalThis.getSelection?.() ?? '')) go(t.stop); else if (n.ctrlKey && n.key === 'l') go(t.clear); };
  return <View testID="terminal" style={{ width: w, height: h, backgroundColor: TERM.bg, overflow: 'hidden' }}>
    {head && <View style={{ height: 38, flexDirection: 'row', alignItems: 'center', backgroundColor: TERM.bar, paddingHorizontal: 12, gap: 7 }}>{['#FF5F57', '#FEBC2E', '#28C840'].map(c => <View key={c} style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c }} />)}<Text allowFontScaling={false} numberOfLines={1} style={{ flex: 1, textAlign: 'center', fontFamily: F.m, fontSize: 12.5, color: TERM.dim }}>{name}</Text>{right ?? <View style={{ width: 47 }} />}</View>}
    <ScrollView ref={sc} keyboardShouldPersistTaps="handled" style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} onContentSizeChange={end}><Pressable accessible={false} testID="term-tap" onPress={() => t.box.current?.focus()} style={{ flexGrow: 1, paddingHorizontal: 11, paddingTop: 9, paddingBottom: foot }}>
      {t.log.map(e => <Block key={e.id} e={e} onPick={t.set} />)}
      {t.busy ? <Blink /> : <View style={{ flexDirection: long ? 'column' : 'row', alignItems: long ? 'stretch' : 'flex-start' }}><View style={{ minHeight: LINE }}><Ansi s={prompt || ' '} id="prompt" /></View><View style={{ flex: long ? undefined : 1, flexDirection: 'row', alignItems: 'flex-start' }}>
        <TextInput ref={t.box} testID="term-in" accessibilityLabel="Type a command" value={t.text} onChangeText={t.type} multiline={!WEB} submitBehavior="submit" onSubmitEditing={() => t.enter()} onKeyPress={key} onFocus={() => setOn(true)} onBlur={() => setOn(false)} autoCapitalize="none" autoCorrect={false} autoComplete="off" spellCheck={false} smartInsertDelete={false} keyboardType={Platform.OS === 'android' ? 'visible-password' : 'ascii-capable'} keyboardAppearance="dark" returnKeyType="go" selectionColor="#7CC7FF" cursorColor="#DCE4F2" allowFontScaling={false} placeholder={!t.log.length && !on ? 'tap and type' : undefined} placeholderTextColor={TERM.dim} style={{ flex: 1, minWidth: 0, minHeight: LINE, padding: 0, margin: 0, borderWidth: 0, backgroundColor: 'transparent', color: '#fff', fontFamily: F.m, fontSize: SIZE, lineHeight: LINE, textAlignVertical: 'top', includeFontPadding: false, ...(WEB ? { outlineStyle: 'none', height: LINE } : null) } as any} /></View></View>}
    </Pressable></ScrollView>
    {keys && <View style={{ height: KEYS, backgroundColor: TERM.bar, marginBottom: kb }}><ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 7, alignItems: 'center', height: KEYS }}>
      {tips.filter(x => x !== word).map(x => <Key key={x} id={'t-' + x} s={x} c="#33415F" ink="#9BE8D8" on={() => t.set(t.text.slice(0, t.text.length - word.length) + x + (t.sh.files[x] === undefined && /\/$/.test(x) ? '' : ' '))} />)}
      <Key id="tab" s="Tab" w={46} on={t.tab} /><Key id="up" label="Earlier command" on={() => t.past(-1)}><Ico d="M12 19V6M6 11l6-6l6 6" /></Key><Key id="down" label="Later command" on={() => t.past(1)}><Ico d="M12 5v13M6 13l6 6l6-6" /></Key>
      {SIGNS.map(s => <Key key={s} id={s} s={s} on={() => t.put(s)} />)}<Key id="stop" s="Ctrl C" w={62} label="Stop" c="#4A2230" ink="#FFB3BE" on={() => { buzz('medium'); sfx('tap'); t.stop(); }} />
    </ScrollView></View>}
  </View>;
}
