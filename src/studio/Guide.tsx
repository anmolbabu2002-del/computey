/** The guide on top of a real tool: says what to try, watches what really happened, and helps when it does not work out. */
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { sfx } from '../audio';
import { type Game, SayBox } from '../play/kit';
import { Pop, T } from '../ui/kit';
import { Rich } from '../ui/Rich';

/** `test` looks at what happened: `null` when it worked, otherwise a sentence that helps (or '' to stay silent). */
export type Step<V> = { say: string; hint: string[]; test: (v: V) => string | null; good?: string; c?: string };
export type Guide = Omit<ReturnType<typeof useGuide>, 'see'>;
export function useGuide<V>(g: Game, c: string, steps: Step<V>[], pre: string) {
  const [at, setAt] = useState(0), [miss, setMiss] = useState(0), [tip, setTip] = useState(''), [bulb, setBulb] = useState(-1), now = useRef({ at, miss }); now.current = { at, miss };
  const lose = (why: string) => { const m = now.current.miss + 1; now.current.miss = m; setMiss(m); setTip(why); if (m === 4) g.no(steps[now.current.at].c ?? c, `${pre}-${now.current.at}`, 'Tricky one! The bulb shows a way to do it.'); };
  return {
    at, miss, tip, bulb, won: at >= steps.length, now,
    /** Looks at one result. One clever move can solve several steps at once. */
    see: (v: V, mild = false): boolean => {
      const i0 = now.current.at; let i = i0, why: string | null = null; if (i >= steps.length) return false; while (i < steps.length && (why = steps[i].test(v)) === null) i++;
      if (i === i0) { if (mild) { if (why) setTip(why); } else lose(why ?? ''); return false; }
      for (let q = i0; q < i; q++) g.ok(steps[q].c ?? c, `${pre}-${q}`, steps[q].good); now.current = { at: i, miss: 0 }; setAt(i); setMiss(0); setTip(''); setBulb(-1); g.prog(i / steps.length); if (i === steps.length) { sfx('gem'); setTimeout(() => sfx('chest'), 420); } return true;
    },
    lose, help: () => { sfx('tap'); setBulb(b => Math.min(b + 1, steps[now.current.at]?.hint.length ?? 0)); },
  };
}
/** `tight` leaves out everything that is not needed while the keyboard is open. */
export function GuideTop({ k, steps, done, dark, small, tight, onShow, onLow, extra = 0 }: { k: Guide; steps: { say: string; hint: string[] }[]; done: string; dark: boolean; small: boolean; tight: boolean; onShow: () => void; onLow: (n: number) => void; /** Height of a picture below, which messages must not cover. */ extra?: number }) {
  const tell = useContext(SayBox), [low, setLow] = useState(90), s = steps[k.at], hint = Math.max(k.bulb, k.miss > 1 ? 0 : -1), offer = !k.won && (k.miss > 2 || k.bulb >= (s?.hint.length ?? 0) - (s?.hint.length ? 0 : 1)), ink = dark ? '#fff' : '#22323B'; useEffect(() => { tell(low + extra); onLow(low); }, [low, extra]);
  return <View onLayout={e => setLow(Math.round(e.nativeEvent.layout.height))} style={{ paddingHorizontal: 14, paddingBottom: 8, gap: 5 }}>
    <View style={{ flexDirection: 'row', gap: 5 }}>{steps.map((_, i) => <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i < k.at ? '#2AD384' : i === k.at ? '#FFD84A' : dark ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.14)' }} />)}</View>
    <View style={{ flexDirection: 'row', gap: 9, alignItems: 'center' }}><Pop key={k.at} from="right" style={{ flex: 1 }}><Rich s={k.won ? done : s.say} size={small ? 15.5 : 18} c={ink} bold={dark ? '#FFD84A' : '#C22D4B'} /></Pop>{!k.won && <Pressable testID="bulb" accessibilityRole="button" accessibilityLabel="Hint" onPress={k.help} hitSlop={6} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFE9A8', alignItems: 'center', justifyContent: 'center' }}><T s={20}>💡</T></Pressable>}</View>
    {!k.won && !!k.tip && <View testID="tip" style={{ flexDirection: 'row', gap: 7, backgroundColor: '#1B2A44', borderRadius: 11, paddingHorizontal: 10, paddingVertical: 6 }}><T s={14}>🔎</T><T w="h" s={14.5} c="#D9E7FF" style={{ flex: 1 }}>{k.tip}</T></View>}
    {!k.won && hint >= 0 && !(tight && k.tip) && <View testID="hint" style={{ flexDirection: 'row', gap: 7, backgroundColor: '#FFF3CC', borderRadius: 11, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center' }}><Rich s={s.hint[Math.min(hint, s.hint.length - 1)] ?? 'Want to see it once?'} size={14.5} c="#5A4A12" style={{ flex: 1 }} />{offer && <Pressable testID="solution" accessibilityRole="button" onPress={onShow} style={{ backgroundColor: '#5A4A12', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}><T w="h" s={13.5} c="#FFE9A8">Show me how</T></Pressable>}</View>}
  </View>;
}
