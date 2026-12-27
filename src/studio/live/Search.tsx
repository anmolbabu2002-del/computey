/** The answer engine: ask, see what was found and why, and read the exact prompt a chatbot would get. Your own notes can join in. */
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { sfx } from '../../audio';
import { Emo } from '../../play/kit';
import { F } from '../../theme';
import { Pop, T } from '../../ui/kit';
import { D } from '../look';
import { home } from '../systems';
import { Box, Field, Knob, type LiveProps, py } from './kit';

const FACE: Record<string, string> = { Axolotl: '🦎', Octopus: '🐙', 'Honey bee': '🐝', 'Blue whale': '🐋', 'Emperor penguin': '🐧', Giraffe: '🦒', Bat: '🦇', Camel: '🐫', Woodpecker: '🐦', Sloth: '🦥', Elephant: '🐘', Spider: '🕷️' };
const TRY = ['Who has three hearts?', 'How does a bat find its way?', 'What is stronger than steel?', 'Who eats krill?', 'How long does honey stay good?', 'How do I fix my bike?'];
type Hit = { t: string; x: string; s: number };
export function Search({ b, s, sh, save, c, w }: LiveProps) {
  const store = home(s) + 'notes.json', [q, setQ] = useState(''), [asked, setAsked] = useState(''), [hits, setHits] = useState<Hit[] | null>(null), [mark, setMark] = useState<string[]>([]), [text, setText] = useState<string | null>(null), [see, setSee] = useState(false), [note, setNote] = useState<string | null>(null), [mine, setMine] = useState<string[]>(() => { try { const v = JSON.parse(sh.files[store] ?? '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } });
  const go = (x = q) => {
    if (!x.trim()) return; setQ(x); setAsked(x); setSee(false);
    b.work(() => {
      const r = b.get<{ hits: Hit[]; words: string[]; prompt: string | null }>(`(lambda ps: (lambda r: {"hits": [{"t": ps[i][0], "x": ps[i][1], "s": s} for s, i in r], "words": words(${py(x)}), "prompt": prompt(${py(x)}, [ps[i][1] for s, i in r[:2]])})(best(${py(x)}, [p[1] for p in ps], 3)))([(t, p) for t, x in DOCS + [("Your note", n) for n in ${py(mine)}] for p in cut(x)])`);
      if (!r) return; setHits(r.hits); setMark(r.words); setText(r.prompt); sfx(r.hits.length ? 'match' : 'hit');
    });
  };
  const keep = () => { const n = [...mine, note!.trim()].slice(-30); setMine(n); setNote(null); sh.files[store] = JSON.stringify(n); save(); sfx('gem'); setHits(null); };
  const norm = (x: string) => { const y = x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); return y.length > 3 && y.endsWith('s') ? y.slice(0, -1) : y; }, top = hits?.[0]?.s ?? 1;
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, gap: 11, paddingBottom: 40 }}>
    <Field id="ask" label="Ask something" v={q} on={setQ} go={() => go()} hint="Ask about animals …" c={c} />
    {!hits && <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{TRY.map((x, i) => <Pressable key={x} testID={'try-' + i} accessibilityRole="button" accessibilityLabel={x} onPress={() => { sfx('tap'); go(x); }} style={{ backgroundColor: '#1D3557', borderRadius: 13, paddingHorizontal: 12, paddingVertical: 10, maxWidth: w - 24 }}><T w="x" s={14.5} c="#BFDDFF">{x}</T></Pressable>)}</View>}
    {hits && !b.busy && (hits.length ? hits.map((h, i) => <Pop key={asked + i} d={i * 130} from="up"><Box id={'hit-' + i} c={i ? D.card : '#17355F'}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><Emo e={FACE[h.t] ?? '📝'} s={i ? 24 : 34} /><T w="h" s={i ? 16 : 20} c="#fff" style={{ flex: 1 }}>{h.t}</T><T w="h" s={14} c="#8FC1FF">{h.s.toFixed(1)}</T></View>
      <Text allowFontScaling={false} style={{ fontFamily: F.b, fontSize: i ? 14.5 : 16, lineHeight: i ? 21 : 23, color: '#D5E0F2' }}>{h.x.split(' ').map((x, j) => <Text key={j} style={mark.includes(norm(x)) ? { color: '#FFE27A', fontFamily: F.x } : undefined}>{x} </Text>)}</Text>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: '#0A0F1C' }}><View style={{ width: `${h.s / top * 100}%`, height: 6, borderRadius: 3, backgroundColor: '#4E9BFF' }} /></View></Box></Pop>) : <Pop><Box id="nothing"><Emo e="🤷" s={44} style={{ alignSelf: 'center' }} /><T w="h" s={17} c={D.ink} a="center">I don’t know. My pages say nothing about that.</T><T w="b" s={14.5} c={D.dim} a="center">Much better than making something up! Write a note about it, then ask again.</T></Box></Pop>)}
    {hits && !!text && <Box c="#101A2C"><Pressable testID="see-prompt" accessibilityRole="button" accessibilityLabel="Show the prompt" onPress={() => { sfx('tap'); setSee(v => !v); }} style={{ minHeight: 34, justifyContent: 'center' }}><T w="h" s={15.5} c={D.sky}>{see ? 'What a chatbot would read now' : 'Show the prompt for the chatbot'}</T></Pressable>{see && <Text testID="prompt" selectable allowFontScaling={false} style={{ fontFamily: F.m, fontSize: 13, lineHeight: 20, color: '#B9F0D0' }}>{text}</Text>}</Box>}
    {hits && <Knob id="ask-new" s="Ask something else" on={() => { setHits(null); setQ(''); }} c={c} />}
    {note === null ? <Knob id="note" s={mine.length ? `Add another note (${mine.length} so far)` : 'Add your own note'} on={() => setNote('')} small /> : <Box><T w="h" s={16} c={D.ink}>Your own knowledge</T><Field id="note-in" label="Your note" v={note} on={setNote} hint="My bike has 28 inch wheels. The pump is in the cellar." c={c} multi max={900} send={false} /><View style={{ flexDirection: 'row', gap: 9 }}><Knob id="note-no" s="Cancel" small on={() => setNote(null)} /><Knob id="note-ok" s="Keep it" small grow dis={note.trim().split(/\s+/).length < 3} on={keep} c="#17B26A" /></View></Box>}
  </ScrollView>;
}
