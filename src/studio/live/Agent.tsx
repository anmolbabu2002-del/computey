/** The agent: a chat where you see every thought, every tool and every result. Risky tools stop and ask you. */
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { buzz, sfx } from '../../audio';
import { Emo } from '../../play/kit';
import { Pop, T } from '../../ui/kit';
import { D } from '../look';
import { Box, Field, Knob, type LiveProps, py, useBeat } from './kit';

type Line = { k: 'you' | 'think' | 'tool' | 'answer'; s: string; r?: string };
const TRY = ['What is 12 * 12?', 'How warm is it in Rome?', 'How much warmer is Cairo than Oslo?', 'Please delete everything'];
export function Agent({ b, c }: LiveProps) {
  const [log, setLog] = useState<Line[]>([]), [q, setQ] = useState(''), [wait, setWait] = useState<Line[]>([]), [ask, setAsk] = useState<{ q: string; what: string; name: string } | null>(null), scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const lines = (r: { said: string[]; notes: [string, string][]; a: string }): Line[] => r.said.flatMap((s, i): Line[] => { const t = /Thought:\s*(.*?)\s*(?:Action:|$)/.exec(s)?.[1] ?? '', n = r.notes[i]; return [...(t ? [{ k: 'think', s: t } as Line] : []), ...(n ? [{ k: 'tool', s: n[0], r: n[1] } as Line] : [])]; }).concat(r.a ? [{ k: 'answer', s: r.a }] : []);
  const start = (x: string, more = false) => { const r = b.get<{ a: string; said: string[]; notes: [string, string][]; ask: string | null }>(`_go(${py(x)})`); if (!r) return; if (r.ask !== null) { const i = r.ask.indexOf('|'); setWait(lines({ ...r, a: '' })); setAsk({ q: x, name: r.ask.slice(0, i), what: r.ask.slice(i + 1) }); return; } const l = lines(r); setWait(more ? l.slice(l.findIndex(z => z.k === 'tool')) : l); };
  const send = (x = q) => { if (!x.trim() || wait.length || ask) return; if (!b.run('_say.clear()')) return; setQ(''); setLog(l => [...l, { k: 'you', s: x }]); start(x); };
  const decide = (ok: boolean) => { const a = ask!; setAsk(null); buzz(ok ? 'heavy' : 'ok'); if (b.run(`_say[${py(a.name + '|' + a.what)}] = ${py(ok)}`)) start(a.q, true); };
  useBeat(wait.length > 0, 620, () => { const [l] = wait; if (!l) return; sfx(l.k === 'answer' ? 'correct4' : l.k === 'tool' ? 'match' : 'tick'); setLog(o => [...o, l].slice(-80)); setWait(o => o.slice(1)); });
  useEffect(() => { const id = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 90); return () => clearTimeout(id); }, [log.length, ask]);
  return <View style={{ flex: 1 }}><ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, gap: 9, paddingBottom: 20, flexGrow: 1 }}>
    {!log.length && <Box c="#0F3B38" style={{ alignItems: 'center' }}><Emo e="🕵️" s={58} /><T w="h" s={19} c="#fff" a="center">At your service!</T><T w="b" s={15} c="#A9DED7" a="center">I can calculate, I know the weather in Berlin, Rome, Cairo and Oslo, and I have one dangerous tool. My brain is a small set of rules, but the loop is the real thing.</T></Box>}
    {log.map((l, i) => (l.k === 'you' ? <Pop key={i} from="right"><View style={{ alignSelf: 'flex-end', maxWidth: '84%', backgroundColor: c, borderRadius: 18, borderBottomRightRadius: 5, paddingHorizontal: 14, paddingVertical: 10 }}><T w="x" s={16} c="#fff">{l.s}</T></View></Pop>
      : l.k === 'think' ? <Pop key={i} from="up"><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 4 }}><Emo e="💭" s={20} /><View style={{ flex: 1 }}><T w="b" s={15} c={D.dim}>{l.s}</T></View></View></Pop>
        : l.k === 'tool' ? <Pop key={i} from="up"><View testID={'tool-' + i} style={{ marginLeft: 30, backgroundColor: '#0A0F1C', borderRadius: 13, borderLeftWidth: 5, borderColor: /^(error|stopped)/.test(l.r ?? '') ? '#FF6B57' : '#2FCB86', padding: 10, gap: 3 }}><T w="m" s={13.5} c="#8FE6DA">{l.s}</T><T w="m" s={14.5} c="#fff">{'→ ' + l.r}</T></View></Pop>
          : <Pop key={i}><View testID={'answer-' + i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end', maxWidth: '88%' }}><Emo e="🕵️" s={29} /><View style={{ flexShrink: 1, backgroundColor: D.card, borderRadius: 18, borderBottomLeftRadius: 5, paddingHorizontal: 14, paddingVertical: 10 }}><T w="h" s={17} c="#fff">{l.s}</T></View></View></Pop>))}
    {ask && !wait.length && <Pop><Box id="allow" c="#55251C" style={{ borderWidth: 3, borderColor: '#FF8A5C' }}><T w="h" s={18} c="#fff">{`It wants to use “${ask.name}”`}</T><T w="m" s={15} c="#FFD0BF">{ask.what}</T><View style={{ flexDirection: 'row', gap: 9 }}><Knob id="allow-no" s="Stop it" grow on={() => decide(false)} c="#17B26A" /><Knob id="allow-yes" s="Allow" grow on={() => decide(true)} c="#7A3527" /></View></Box></Pop>}
  </ScrollView>
    <View style={{ padding: 10, gap: 8 }}>{!wait.length && !ask && <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>{TRY.map((x, i) => <Pressable key={x} testID={'try-' + i} accessibilityRole="button" accessibilityLabel={x} onPress={() => { sfx('tap'); send(x); }} style={{ backgroundColor: '#12403C', borderRadius: 13, paddingHorizontal: 12, height: 40, justifyContent: 'center' }}><T w="x" s={14} c="#A7EBE0">{x}</T></Pressable>)}</ScrollView>}
      <Field id="chat" label="Your question" v={q} on={setQ} go={() => send()} hint="Ask your agent …" c={c} /></View></View>;
}
