import { robot } from '../play/robot';
import React, { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { CONCEPTS, LESSONS, WORLDS, stepById, worldOf } from '../content';
import { real } from '../engine/session';
import { rngOf } from '../engine/util';
import { Exercise, Report } from '../exercises';
import { GOALS } from '../labs';
import { useStore } from '../store';
import { useTheme } from '../theme';
import { T } from '../ui/kit';

/** Development only: shows one lesson step by id, so content can be checked without playing through. */
export function Stage() {
  const { params } = useRoute() as any as { params: { id: string; seed?: number; locked?: boolean } }, th = useTheme(), s0 = stepById(params.id), seed = params.seed ?? 3, [rep, setRep] = useState<Report>({ ready: false, ok: false }), on = useCallback((r: Report) => setRep(r), []);
  if (!s0) return <T>No such step</T>;
  const step = real(s0, rngOf(seed));
  return <View style={{ flex: 1, backgroundColor: th.bg }}><T w="m" s={11} c={th.faint} style={{ padding: 4 }}>{params.id} {rep.ready ? (rep.ok ? 'READY-OK' : 'READY-NO') : 'waiting'}</T><ScrollView contentContainerStyle={{ flexGrow: 1 }}><View key={params.id + seed} style={{ padding: 20, paddingTop: 8, flexGrow: 1 }}><Exercise step={step} seed={seed} locked={!!params.locked} report={on} color={worldOf(LESSONS.find(l => params.id.startsWith(l.id + '#'))!.world).color} /></View></ScrollView></View>;
}
export const expose = (nav: any) => { (globalThis as any).__computey = { nav, WORLDS, LESSONS, CONCEPTS, GOALS, store: useStore, robot }; };
