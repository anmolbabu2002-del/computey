import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import { useTheme } from '../theme';
import { buzz } from '../audio';
import { Icon } from '../ui/Icon';
import { Row, T } from '../ui/kit';
import { clamp, fmt } from '../engine/util';
import { useSliderCoach } from './coach';
export type Rep = (r: { ready: boolean; ok: boolean }) => void;
export type LabProps = { p: any; seed: number; locked: boolean; report: Rep; color: string };

/** Report whenever the learner's setup changes; nothing counts until they have touched something. */
export function useReport(report: Rep, touched: boolean, ok: boolean, locked: boolean) {
  useEffect(() => { if (!locked) report({ ready: touched, ok }); }, [touched, ok, locked]);
}
/** A transparent layer that turns drags and taps into local coordinates. */
export function Touch({ onAt, onEnd, dis }: { onAt: (x: number, y: number, start: boolean) => void; onEnd?: () => void; dis?: boolean }) {
  const cb = useRef({ onAt, onEnd, dis }); cb.current = { onAt, onEnd, dis }; const o = useRef([0, 0]);
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => !cb.current.dis, onMoveShouldSetPanResponder: () => !cb.current.dis, onPanResponderTerminationRequest: () => false, onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: e => { o.current = [e.nativeEvent.locationX, e.nativeEvent.locationY]; cb.current.onAt(o.current[0], o.current[1], true); },
    onPanResponderMove: (_, g) => !cb.current.dis && cb.current.onAt(o.current[0] + g.dx, o.current[1] + g.dy, false),
    onPanResponderRelease: () => cb.current.onEnd?.(), onPanResponderTerminate: () => cb.current.onEnd?.(),
  }), []);
  return <View {...pan.panHandlers} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'transparent', touchAction: 'none' } as any} />;
}
export function Slider({ v, min, max, step = 1, onChange, label, show, color, dis, testID }: { v: number; min: number; max: number; step?: number; onChange: (v: number) => void; label?: string; show?: string; color?: string; dis?: boolean; testID?: string }) {
  const th = useTheme(), [w, setW] = useState(300), c = color ?? th.blue, k = clamp((v - min) / (max - min), 0, 1), R = 15, last = useRef(v);
  useSliderCoach({ v, min, max, step, label: label ?? 'the slider', set: x => { last.current = x; onChange(x); } });
  const at = (x: number) => { const n = clamp(+(min + Math.round(clamp((x - R) / (w - 2 * R), 0, 1) * (max - min) / step) * step).toFixed(6), min, max); if (n !== last.current) { last.current = n; buzz('pick'); onChange(n); } };
  useEffect(() => { last.current = v; }, [v]);
  const nudge = (d: number) => { if (dis) return; const n = clamp(+(v + d * step).toFixed(6), min, max); if (n !== v) onChange(n); };
  return (
    <View accessible accessibilityRole="adjustable" accessibilityLabel={label ?? 'slider'} accessibilityValue={{ min, max, now: v, text: show ?? fmt(v) }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={e => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)} testID={testID}>
      {label && <Row style={{ justifyContent: 'space-between', marginBottom: 1 }}><T w="x" s={14.5} c={th.sub}>{label}</T><T w="h" s={16} c={c}>{show ?? fmt(v)}</T></Row>}
      <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: 38, justifyContent: 'center', opacity: dis ? .6 : 1 }}>
        <View style={{ height: 12, borderRadius: 12, backgroundColor: th.line }}><View style={{ height: 12, borderRadius: 12, width: R + k * (w - 2 * R), backgroundColor: c }} /></View>
        <View style={{ position: 'absolute', left: k * (w - 2 * R), width: 2 * R, height: 2 * R, borderRadius: R, backgroundColor: th.card, borderWidth: 4, borderBottomWidth: 6, borderColor: c }} />
        <Touch dis={dis} onAt={at} />
      </View>
    </View>
  );
}
export function Stat({ l, v, tone, c }: { l: string; v: string; tone?: 'good' | 'bad'; c?: string }) {
  const th = useTheme(), col = c ?? (tone === 'good' ? th.primaryInk : tone === 'bad' ? th.badInk : th.ink);
  return <View style={{ flex: 1, borderRadius: 14, backgroundColor: tone === 'good' ? th.primarySoft : tone === 'bad' ? th.badSoft : th.soft, paddingVertical: 8, paddingHorizontal: 3, alignItems: 'center' }}><T w="b" s={12.5} c={th.sub} a="center" n={1}>{l}</T><T w="h" s={18} c={col} a="center" n={1}>{v}</T></View>;
}
export function Goal({ s, ok }: { s: string; ok?: boolean }) {
  const th = useTheme();
  return <Row g={8} style={{ alignSelf: 'center', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: ok ? th.primarySoft : th.goldSoft, maxWidth: '100%' }}><Icon n={ok ? 'check' : 'target'} s={17} c={ok ? th.primary : th.goldInk} c2={th.goldSoft} /><T w="x" s={14.5} c={ok ? th.primaryInk : th.goldInk} style={{ flexShrink: 1 }}>{s}</T></Row>;
}
