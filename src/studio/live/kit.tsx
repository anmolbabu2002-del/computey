/** What every finished app shares: a Python session that runs your own files, a text field, buttons, and a clear message when your code breaks. */
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { buzz, sfx } from '../../audio';
import { Ico } from '../../editor/Editor';
import type { Shell } from '../../shell/shell';
import { useStore } from '../../store';
import { F, shade } from '../../theme';
import { Pop, T } from '../../ui/kit';
import { type Broken, Session } from '../session';
import type { System } from '../systems';
export { py } from '../session';
import { D } from '../look';

export type Brain = {
  /** The answer of an expression in your code, or undefined when it broke. */ get: <V = any>(expr: string) => V | undefined; run: (code: string) => boolean;
  busy: boolean; /** Heavy work: first lets the screen draw, then calls. */ work: (f: () => void) => void; broken: Broken | null; mend: () => void; ready: boolean;
};
export type LiveProps = { b: Brain; w: number; h: number; s: System; sh: Shell; save: () => void; c: string };
export function useBrain(sh: Shell, s: System, setup: string): Brain {
  const ses = useRef<Session | null>(null), [, bump] = useState(0), [busy, setBusy] = useState(false), alive = useRef(true), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => { alive.current = true; const id = setTimeout(() => { ses.current = new Session(sh, s, setup); if (alive.current) bump(n => n + 1); }, 40); return () => { alive.current = false; clearTimeout(id); timers.current.forEach(clearTimeout); }; }, []);
  const seen = <V,>(f: (x: Session) => V, no: V): V => { const x = ses.current; if (!x || x.broken) return no; const v = f(x); if (x.broken && alive.current) { buzz('bad'); sfx('hit'); setTimeout(() => alive.current && bump(n => n + 1), 0); } return v; };
  return {
    ready: !!ses.current && !ses.current.broken, busy, broken: ses.current?.broken ?? null, get: e => seen(x => x.get(e), undefined), run: c => seen(x => x.run(c), false),
    work: f => { setBusy(true); timers.current.push(setTimeout(() => { if (!alive.current) return; f(); if (alive.current) setBusy(false); }, 30)); }, mend: () => { if (ses.current) ses.current.broken = null; bump(n => n + 1); },
  };
}
/** Calls `f` again and again while `on`, and never two at a time. */
export function useBeat(on: boolean, ms: number, f: () => void) { const cb = useRef(f); cb.current = f; useEffect(() => { if (!on) return; let id: ReturnType<typeof setTimeout>, stop = false; const go = () => { if (stop) return; cb.current(); if (!stop) id = setTimeout(go, ms); }; id = setTimeout(go, ms); return () => { stop = true; clearTimeout(id); }; }, [on, ms]); }
export const useCalm = () => useStore(s => s.settings.calm);

export function Field({ v, on, go, hint, id, c, label, multi, max = 200, send = true }: { v: string; on: (s: string) => void; go?: () => void; hint: string; id: string; c: string; label: string; multi?: boolean; max?: number; send?: boolean }) {
  return <View style={{ flexDirection: 'row', alignItems: multi ? 'flex-end' : 'center', gap: 8, backgroundColor: '#0A0F1C', borderRadius: 17, borderWidth: 2, borderColor: D.line, paddingLeft: 13, paddingRight: 5, paddingVertical: 4 }}>
    <TextInput testID={id} accessibilityLabel={label} value={v} onChangeText={on} placeholder={hint} placeholderTextColor="#7D8DAC" multiline={multi} maxLength={max} onSubmitEditing={multi ? undefined : go} submitBehavior={multi ? 'newline' : 'blurAndSubmit'} returnKeyType={multi ? undefined : 'send'} style={[{ flex: 1, minHeight: 42, maxHeight: 130, fontFamily: F.b, fontSize: 16.5, color: D.ink, paddingVertical: 8 }, { outlineStyle: 'none' } as any]} />
    {send && go && <Pressable testID={id + '-go'} accessibilityRole="button" accessibilityLabel="Send" disabled={!v.trim()} onPress={() => { sfx('whoosh'); buzz('light'); go(); }} style={{ width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: v.trim() ? c : D.line }}><Ico d="M12 19V5M5.500 11.500L12 5l6.500 6.500" c="#fff" s={22} /></Pressable>}</View>;
}
export function Knob({ s, on, id, c = D.line, ink = '#fff', dis, grow, on2, small }: { s: string; on: () => void; id: string; c?: string; ink?: string; dis?: boolean; grow?: boolean; on2?: boolean; small?: boolean }) {
  return <Pressable testID={id} accessibilityRole="button" accessibilityLabel={s} accessibilityState={{ disabled: dis, selected: on2 }} disabled={dis} onPress={() => { sfx('tap'); buzz('light'); on(); }} style={({ pressed }) => ({ flexGrow: grow ? 1 : 0, flexShrink: 1, minHeight: small ? 38 : 46, borderRadius: 15, paddingHorizontal: small ? 12 : 16, alignItems: 'center', justifyContent: 'center', backgroundColor: c, borderBottomWidth: pressed ? 0 : 4, marginTop: pressed ? 4 : 0, borderColor: shade(c, -.28), opacity: dis ? .45 : 1 })}><T w="h" s={small ? 14.5 : 16.5} c={ink} n={1}>{s}</T></Pressable>;
}
export const Box = ({ children, c = D.card, style, id }: { children: React.ReactNode; c?: string; style?: any; id?: string }) => <View testID={id} style={[{ backgroundColor: c, borderRadius: 18, padding: 13, gap: 8 }, style]}>{children}</View>;
/** Your code broke: which file, which line, and what it means. */
export function Oops({ x, onOpen, onAgain }: { x: Broken; onOpen?: () => void; onAgain: () => void }) {
  return <View testID="oops" style={{ padding: 14 }}><Pop><Box c="#42202B" style={{ gap: 11 }}><T w="h" s={19} c="#FFD6DC">{x.file ? `Something broke in ${x.file}${x.line ? `, line ${x.line}` : ''}` : 'Something broke'}</T><T w="b" s={16} c="#FFE7EB">{x.say}</T><T w="b" s={14.5} c="#E3AAB6">You changed the code after it passed its tests. That happens to everyone!</T>
    <View style={{ flexDirection: 'row', gap: 9 }}>{onOpen && <Knob id="oops-open" s={`Open ${x.file}`} on={onOpen} c="#17B26A" grow />}<Knob id="oops-again" s="Try again" on={onAgain} grow={!onOpen} c="#5E3340" /></View></Box></Pop></View>;
}
