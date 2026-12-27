/** The spam guard at work: post flies into two trays, words light up, and it learns from your corrections. */
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { buzz, sfx } from '../../audio';
import { Emo } from '../../play/kit';
import { F, blend } from '../../theme';
import { Pop, T } from '../../ui/kit';
import { D } from '../look';
import { Box, Field, Knob, type LiveProps, py, useBeat } from './kit';

const POST = ['Claim your free prize now', 'Dinner on Friday at eight?', 'Cheap offer, click to buy', 'Please send the photos from Sunday', 'Win money today', 'Notes for the Monday meeting', 'You won! Click now', 'Can you call mum tonight?', 'Free gift card, act now', 'The train is late again'];
type Mail = { id: number; text: string; spam: boolean; p: number; why: string[]; pts: number[] };
export function Spam({ b, w, c }: LiveProps) {
  const [mails, setMails] = useState<Mail[]>([]), [text, setText] = useState(''), [open, setOpen] = useState<number | null>(null), [taught, setTaught] = useState(0), [go, setGo] = useState(true), n = useRef(0), scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const judge = (t: string) => { const r = b.get<[string, number, string[], number[]]>(`[guard(_m, ${py(t)}), chance(_m, ${py(t)}), why(_m, ${py(t)}), [max([score(_m, x) for x in words(w)] or [0]) for w in ${py(t.split(/\s+/))}]]`); return r && { spam: r[0] === 'spam', p: r[1], why: r[2], pts: r[3] }; };
  const add = (t: string) => { const r = judge(t); if (!r) return; const id = ++n.current; setMails(l => [{ id, text: t, ...r }, ...l].slice(0, 40)); setOpen(id); sfx(r.spam ? 'whoosh' : 'match'); };
  useBeat(b.ready && go && n.current < POST.length, 900, () => { if (n.current < POST.length) add(POST[n.current]); if (n.current >= POST.length) setGo(false); });
  const teach = (m: Mail) => { if (!b.run(`_post += [(${py(m.text)}, ${m.spam ? 0 : 1})] * 3\n_m = learn(_post)`)) return; setTaught(k => k + 1); sfx('gem'); buzz('ok'); setMails(l => l.map(x => { const r = judge(x.text); return r ? { ...x, ...r } : x; })); };
  useEffect(() => { if (text) setGo(false); }, [text]);
  const spam = mails.filter(m => m.spam).length, W = (w - 34) / 2;
  return <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 12, gap: 11, paddingBottom: 40 }}>
    <View style={{ flexDirection: 'row', gap: 10 }}>{([['📥', 'Inbox', mails.length - spam, '#1C5B44', '#8FF0C0'], ['🗑️', 'Spam', spam, '#6A2A22', '#FFB4A6']] as const).map(([e, s, k, bg, ink]) => <View key={s} testID={'tray-' + s} accessibilityLabel={`${s}: ${k}`} style={{ width: W, height: 84, borderRadius: 19, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 9 }}><Emo e={e} s={36} /><View><Pop key={k}><T w="h" s={28} c="#fff">{k}</T></Pop><T w="x" s={14} c={ink}>{s}</T></View></View>)}</View>
    <Field id="mail" label="Write a mail" v={text} on={setText} go={() => { if (text.trim()) { add(text.trim()); setText(''); scroll.current?.scrollTo({ y: 0 }); } }} hint="Write a mail. Can you fool it?" c={c} />
    {taught > 0 && <Pop key={taught}><View style={{ backgroundColor: '#2C2A52', borderRadius: 13, padding: 10 }}><T w="h" s={15} c="#D8D2FF" a="center">{`It learned from you ${taught === 1 ? 'once' : `${taught} times`}. All mails are judged again.`}</T></View></Pop>}
    {mails.map(m => { const on = open === m.id, ws = m.text.split(/\s+/); return <Pop key={m.id} from={m.spam ? 'right' : 'up'}><View testID={`post-${m.id}`} style={{ backgroundColor: D.card, borderRadius: 17, borderLeftWidth: 7, borderColor: m.spam ? '#FF6B57' : '#2FCB86', padding: 12, gap: 8 }}>
      <Text allowFontScaling={false} onPress={() => { sfx('tap'); setOpen(on ? null : m.id); }} style={{ fontFamily: F.x, fontSize: 17, lineHeight: 27, color: D.ink }}>{ws.map((x, i) => { const p = m.pts[i] ?? 0, k = Math.min(1, Math.abs(p) / 2.2); return <Text key={i} style={{ color: p > 0 ? blend('#F2F5FB', '#FF8C78', k) : blend('#F2F5FB', '#6BE8B0', k) }}>{x}{i < ws.length - 1 ? ' ' : ''}</Text>; })}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><View style={{ flex: 1, height: 9, borderRadius: 5, backgroundColor: '#0A0F1C', overflow: 'hidden' }}><View style={{ width: `${Math.max(2, m.p * 100)}%`, height: 9, borderRadius: 5, backgroundColor: blend('#2FCB86', '#FF6B57', m.p) }} /></View><T w="h" s={14} c={D.dim}>{`${Math.round(m.p * 100)}% spam`}</T></View>
      {on && <><T w="b" s={14.5} c={D.dim}>{`Most suspicious: ${m.why.join(', ')}`}</T><Knob id={`wrong-${m.id}`} s={m.spam ? 'No, this one is fine!' : 'Hey, this is spam!'} small on={() => teach(m)} c="#33415F" /></>}</View></Pop>; })}
    {!mails.length && <Box><T w="b" s={15} c={D.dim} a="center">The post is coming …</T></Box>}
  </ScrollView>;
}
