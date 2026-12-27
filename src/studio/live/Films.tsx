/** The film matcher: give stars, and your code looks for people with your taste. */
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { buzz, sfx } from '../../audio';
import { Emo } from '../../play/kit';
import { shade } from '../../theme';
import { Pop, T } from '../../ui/kit';
import { D } from '../look';
import { Box, type LiveProps, py } from './kit';

const LOOK: [string, string][] = [['🏴‍☠️', '#3B4CCA'], ['🤖', '#1E88A8'], ['🍔', '#5A3FB0'], ['🐈', '#2B6CB0'], ['☔', '#C2557F'], ['💌', '#D1495B'], ['🥐', '#C97B2C'], ['💃', '#B0406F'], ['🚪', '#4A3F4F'], ['🚌', '#38424F'], ['👯', '#5B3240'], ['🏞️', '#2F5C5A']];
const FACES = ['🧑‍🚀', '👩‍🔬', '🧔', '👨‍🎤', '👩‍🍳', '👵', '🧕', '💂', '🧛', '🧟', '🕵️', '🧙'];
export function Films({ b, w, c }: LiveProps) {
  const [me, setMe] = useState<number[]>(() => Array(12).fill(0)), [at, setAt] = useState(0), names = useMemo(() => (b.ready ? b.get<string[]>('FILMS') ?? [] : []), [b.ready]), rated = me.filter(Boolean).length;
  const best = useMemo(() => (b.ready && rated ? b.get<[number, number][]>(`recommend(${py(me)}, 12)`) ?? [] : []), [me, b.ready]), pals = useMemo(() => (b.ready && rated > 1 ? (b.get<[number, number][]>(`[(i, alike(${py(me)}, PEOPLE[i])) for i in twins(${py(me)}, PEOPLE, 3)]`) ?? []).filter(x => x[1] > 0) : []), [me, b.ready]);
  const guess: Record<number, number> = Object.fromEntries(best), P = (w - 24 - 18) / 3;
  const rate = (n: number) => { sfx((['correct1', 'correct2', 'correct3', 'correct4', 'correct5'] as const)[n - 1]); buzz('light'); setMe(l => l.map((v, i) => (i === at ? (v === n ? 0 : n) : v))); };
  useEffect(() => { if (rated === 3) sfx('chest'); }, [rated === 3]);
  const card = (i: number, W: number, id: string, on?: () => void) => <Pressable key={i} testID={`${id}-${i}`} accessibilityRole="button" accessibilityLabel={names[i]} onPress={() => { sfx('tap'); (on ?? (() => setAt(i)))(); }} style={{ width: W, height: W * 1.3, borderRadius: 14, backgroundColor: LOOK[i][1], padding: 7, alignItems: 'center', justifyContent: 'space-between', borderWidth: 3, borderColor: at === i ? '#FFD84A' : shade(LOOK[i][1], -.25) }}><Emo e={LOOK[i][0]} s={W * .42} /><T w="h" s={W < 96 ? 12.5 : 14.5} c="#fff" a="center" n={2}>{names[i] ?? ''}</T><T w="h" s={W < 96 ? 11.5 : 13} c={me[i] ? '#FFD84A' : 'rgba(255,255,255,.75)'}>{me[i] ? '★'.repeat(me[i]) : guess[i] ? `Guess ${guess[i].toFixed(1)}` : 'not seen'}</T></Pressable>;
  return <View style={{ flex: 1 }}>
    <View style={{ backgroundColor: '#251426', padding: 12, gap: 8 }}><T w="h" s={18} c="#fff" a="center">{names[at] ? `How was ${names[at]}?` : ' '}</T>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>{[1, 2, 3, 4, 5].map(n => <Pressable key={n} testID={'star-' + n} accessibilityRole="button" accessibilityLabel={`${n} stars`} onPress={() => rate(n)} style={{ width: 52, height: 50, alignItems: 'center', justifyContent: 'center' }}><T s={40} c={n <= me[at] ? '#FFD84A' : '#5B4560'} style={{ lineHeight: 48 }}>★</T></Pressable>)}</View></View>
    <ScrollView contentContainerStyle={{ padding: 12, gap: 13, paddingBottom: 40 }}>
      {rated > 0 && best.length > 0 ? <Pop key={best.slice(0, 3).map(x => x[0]).join()}><Box c="#3A1730" id="for-you"><T w="h" s={18} c="#FFD1E3">For you</T><View style={{ flexDirection: 'row', gap: 9 }}>{best.slice(0, 3).map(([i]) => card(i, P - 9, 'pick'))}</View>
        {pals.length > 0 ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><T w="b" s={14.5} c="#EBB6CE" style={{ flex: 1 }}>Your taste twins</T>{pals.map(([i, v]) => <View key={i} style={{ alignItems: 'center' }}><Emo e={FACES[i]} s={27} /><T w="x" s={12} c="#fff">{Math.round(v * 100)}%</T></View>)}</View> : <T w="b" s={14.5} c="#EBB6CE">{rated < 2 ? 'Rate one more, and I can look for people like you.' : 'Nobody is like you yet. Rate more films, some good, some bad.'}</T>}</Box></Pop> : <Box c="#3A1730"><T w="h" s={17} c="#FFD1E3" a="center">Pick a film below and give it stars</T></Box>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>{names.map((_, i) => card(i, P, 'film'))}</View>
      <View accessibilityLabel={`${rated} rated`} style={{ alignItems: 'center' }}><T w="b" s={14.5} c={D.dim}>{rated ? `${rated} of 12 rated. The numbers are your code’s guesses.` : ''}</T></View>
    </ScrollView></View>;
}
