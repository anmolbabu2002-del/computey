import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';
import { sfx } from '../audio';
import { Icon } from './Icon';
import { Row, T, Tile } from './kit';

export function Pad({ v, set, neg = true, dis }: { v: string; set: (s: string) => void; neg?: boolean; dis?: boolean }) {
  const th = useTheme(), keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', neg ? '−' : ' ', '0', '.', ];
  const press = (k: string) => { sfx('tap'); if (k === '⌫') return set(v.slice(0, -1)); if (k === '−') return set(v.startsWith('-') ? v.slice(1) : '-' + v); if (k === '.') { if (!v.includes('.')) set(v === '' || v === '-' ? v + '0.' : v + '.'); return; } if (v.replace(/[-.]/g, '').length < 9) set(v === '0' ? k : v + k); };
  return (
    <Row g={8} style={{ alignItems: 'stretch' }}>
      <View style={{ flex: 3, flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>{keys.map((k, i) => k === ' ' ? <View key={i} style={{ width: '31.5%' }} /> : <Tile key={i} testID={'key-' + k} label={k === '−' ? 'minus' : k === '.' ? 'point' : k} pad={8} center disabled={dis} onPress={() => press(k)} style={{ width: '31.5%', flexGrow: 1 }}><T w="h" s={21}>{k}</T></Tile>)}</View>
      <Tile label="delete" testID="key-del" center disabled={dis} pad={8} onPress={() => press('⌫')} style={{ flex: .8 }}><Icon n="back" s={24} c={th.sub} /></Tile>
    </Row>
  );
}
export const parseNum = (s: string) => (s === '' || s === '-' || s === '.' ? NaN : parseFloat(s));
