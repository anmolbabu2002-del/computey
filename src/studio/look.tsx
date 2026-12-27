/** Shared looks of the Studio: a dark workshop. */
import React from 'react';
import { Pressable, View } from 'react-native';
import { buzz, sfx } from '../audio';
import { Plot, plotSize } from '../editor/Plot';
import { Ico } from '../editor/Editor';
import type { Fig } from '../py/plt';
import { Emo } from '../play/kit';
import { Pop, T } from '../ui/kit';
import { LEVEL } from './quests';

export const D = { bg: '#0F1524', card: '#1B2338', line: '#2C364E', ink: '#F2F5FB', dim: '#9FB0CE', sky: '#7CC7FF', go: '#17B26A', sun: '#FFD84A', pink: '#FF8AC4' };
export const CROSS = 'M6 6l12 12M18 6L6 18', BACK = 'M15 5l-7 7l7 7';
export const Tap = ({ id, on, children, style, label }: { id: string; on: () => void; children: React.ReactNode; style?: any; label?: string }) => <Pressable testID={id} accessibilityRole="button" accessibilityLabel={label} onPress={() => { sfx('tap'); buzz('light'); on(); }} style={({ pressed }) => [style, pressed && { opacity: .65 }]}>{children}</Pressable>;
export const Pill = ({ id, s, on, c = D.line, ink = D.ink, e }: { id: string; s: string; on: () => void; c?: string; ink?: string; e?: string }) => <Tap id={id} on={on} label={s} style={{ height: 42, borderRadius: 13, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: c }}>{e && <Emo e={e} s={19} />}<T w="h" s={16.5} c={ink} n={1}>{s}</T></Tap>;
/** One to five dots: how hard something is. */
export const Dots = ({ n, c = D.sun }: { n: number; c?: string }) => <View accessibilityLabel={LEVEL[n]} style={{ flexDirection: 'row', gap: 3 }}>{[1, 2, 3, 4, 5].map(i => <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i <= n ? c : D.line }} />)}</View>;
/** The window a program opens with plt.show(). */
export function PlotWindow({ figs, w, h, onClose }: { figs: Fig[]; w: number; h: number; onClose: () => void }) {
  const [i, setI] = React.useState(figs.length - 1), f = figs[Math.min(i, figs.length - 1)], W = Math.min(w - 24, 460), z = plotSize(f, W, Math.min(W * .74, h - 130)), H = Math.min(z.all, h - 110), k = f.panels ? Math.min(1, (h - 110) / z.all) : 1;
  return <View style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, zIndex: 20, alignItems: 'center', justifyContent: 'center' }}><Pressable accessibilityLabel="Close the picture" onPress={onClose} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, backgroundColor: 'rgba(5,8,15,.7)' }} />
    <Pop><View testID="figure" style={{ width: W, borderRadius: 16, overflow: 'hidden', backgroundColor: '#fff' }}><View style={{ height: 40, backgroundColor: '#E3E9F1', flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 4 }}><T w="x" s={14} c="#22323B" style={{ flex: 1 }}>{figs.length > 1 ? `Figure ${i + 1} of ${figs.length}` : 'Figure 1'}</T>{figs.length > 1 && <><Tap id="fig-back" label="Earlier picture" on={() => setI(q => (q + figs.length - 1) % figs.length)} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Ico d={BACK} c="#22323B" /></Tap><Tap id="fig-next" label="Next picture" on={() => setI(q => (q + 1) % figs.length)} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Ico d="M9 5l7 7l-7 7" c="#22323B" /></Tap></>}<Tap id="fig-close" label="Close" on={onClose} style={{ width: 44, height: 40, alignItems: 'center', justifyContent: 'center' }}><Ico d={CROSS} c="#22323B" /></Tap></View>
      <View style={{ height: H, overflow: 'hidden' }}><Plot f={f} w={W} h={(f.panels ? z.h : z.all) * k} /></View></View></Pop></View>;
}
