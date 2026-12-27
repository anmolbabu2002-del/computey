/** One quest from the list of builds. Your code is a real file in `quests/`. */
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNav } from '../nav';
import { useStore } from '../store';
import { D } from '../studio/look';
import { QUEST } from '../studio/quests';
import { useStudio } from '../studio/useStudio';
import { type Piece, Work } from '../studio/Work';
import { MAXW } from '../ui/kit';
import { nextQuest } from './Studio';

/** The dark room everything in the Studio is built in; tells its content how big it is. */
export function Room({ children }: { children: (w: number, h: number) => React.ReactNode }) {
  const ins = useSafeAreaInsets(), [box, setBox] = React.useState<[number, number]>([0, 0]);
  return <View style={{ flex: 1, backgroundColor: D.bg, paddingTop: ins.top, paddingBottom: ins.bottom }}><View style={{ flex: 1, width: '100%', maxWidth: MAXW, alignSelf: 'center' }} onLayout={e => setBox([Math.round(e.nativeEvent.layout.width), Math.round(e.nativeEvent.layout.height)])}>{box[0] > 0 ? children(box[0], box[1]) : null}</View></View>;
}
export const Wait = () => <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator color={D.sky} /></View>;
export function QuestPage({ route }: any) {
  const nav = useNav(), { sh, save } = useStudio(), chests = useStore(s => s.chests), done = useStore(s => s.done), q = QUEST[route.params?.id] ?? Object.values(QUEST)[0], n = nextQuest(done, chests);
  const p: Piece = { ...q, key: q.id, path: `quests/${q.id}.py`, next: n && n.id !== q.id ? { s: `Next: ${n.name}`, go: () => nav.replace('Quest', { id: n.id }) } : undefined };
  return <Room>{(w, h) => (sh ? <Work key={q.id} q={p} sh={sh} save={save} w={w} h={h} /> : <Wait />)}</Room>;
}
