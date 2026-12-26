import React from 'react';
import { Text, View } from 'react-native';
import { STICKER } from '../content/stickers';
import { useTheme } from '../theme';
import { T } from './kit';

/** A die-cut sticker: thick white edge, soft shadow, a little tilt. Empty slots show only a dashed outline. */
export function Sticker({ id, size, got = true, tilt, label }: { id: string; size: number; got?: boolean; tilt?: number; label?: boolean }) {
  const th = useTheme(), [e, name] = STICKER[id] ?? ['⭐', 'Star'], r = tilt ?? ((id.length * 37) % 17) - 8;
  return <View style={{ width: size, alignItems: 'center', gap: 3 }} accessible accessibilityLabel={got ? `Sticker: ${name}` : 'Sticker not found yet'}>
    {got ? <View style={{ width: size, height: size, borderRadius: size * .34, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: r + 'deg' }], borderWidth: 1.5, borderColor: 'rgba(0,0,0,.08)', borderBottomWidth: 4 }}><Text allowFontScaling={false} style={{ fontSize: size * .58, lineHeight: size * .74, width: size, textAlign: 'center', color: '#000' }}>{e}</Text></View>
      : <View style={{ width: size, height: size, borderRadius: size * .34, borderWidth: 2.5, borderStyle: 'dashed', borderColor: th.line, alignItems: 'center', justifyContent: 'center' }}><T w="h" s={size * .3} c={th.faint}>?</T></View>}
    {label && <T w="b" s={11.5} c={got ? th.ink : th.faint} a="center" n={2} style={{ lineHeight: 14, minHeight: 28 }}>{got ? name : '???'}</T>}
  </View>;
}
