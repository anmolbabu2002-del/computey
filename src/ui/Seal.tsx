/** The seal of a master test: gold or silver wax with the sign of its world. Before that: a ring that fills up. */
import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import type { World } from '../content/dsl';
import { shade } from '../theme';
import { Icon } from './Icon';

const WAX = { gold: ['#FFE58A', '#F2B92B', '#B97908', '#8F5B00'], silver: ['#F6F9FC', '#BECADA', '#7F90A6', '#5D6D83'] } as const;
/** A round edge with soft bumps, like melted wax. */
const edge = (() => { const p: string[] = []; for (let i = 0; i <= 360; i++) { const a = (i / 360) * Math.PI * 2, r = 43.500 + 2 * Math.cos(a * 16); p.push(`${i ? 'L' : 'M'}${(50 + r * Math.sin(a)).toFixed(2)} ${(50 - r * Math.cos(a)).toFixed(2)}`); } return p.join(' ') + 'Z'; })();
/** A piece of the ring: one of `n`, with a gap in between. */
const arc = (i: number, n: number) => { const g = .16, a = (i / n) * Math.PI * 2 + g, b = ((i + 1) / n) * Math.PI * 2 - g, q = (t: number) => `${(50 + 42 * Math.sin(t)).toFixed(2)} ${(50 - 42 * Math.cos(t)).toFixed(2)}`; return `M${q(a)} A42 42 0 0 1 ${q(b)}`; };
export function Seal({ w, seal, done = 0, of = 3, size = 90, dark }: { w: World; seal: 'gold' | 'silver' | null; done?: number; of?: number; size?: number; dark?: boolean }) {
  const k = size / 100, id = 'wax' + useId().replace(/[^a-zA-Z0-9]/g, ''), c = seal && WAX[seal];
  return <View accessibilityLabel={seal ? `${w.name}: ${seal} seal` : `${w.name}: ${done} of ${of} programs`} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute' }}>{c ? <><Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={c[0]} /><Stop offset=".45" stopColor={c[1]} /><Stop offset="1" stopColor={c[2]} /></LinearGradient></Defs>
      <Path d={edge} fill={c[3]} transform="translate(0 3)" /><Path d={edge} fill={`url(#${id})`} /><Circle cx={50} cy={51} r={33.500} fill="none" stroke={c[0]} strokeWidth={2.500} /><Circle cx={50} cy={49.500} r={33.500} fill="none" stroke={c[3]} strokeWidth={2.500} opacity={.75} /><Path d="M20 34 A34 34 0 0 1 42 13" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={.6} /></>
      : <><Circle cx={50} cy={50} r={33} fill={dark ? 'rgba(255,255,255,.07)' : 'rgba(20,40,60,.06)'} />{Array.from({ length: of }, (_, i) => <Path key={i} d={arc(i, of)} fill="none" stroke={i < done ? w.color : dark ? 'rgba(255,255,255,.2)' : 'rgba(20,40,60,.14)'} strokeWidth={7} strokeLinecap="round" />)}</>}</Svg>
    {c ? <><View style={{ position: 'absolute', transform: [{ translateY: 1.8 * k }] }}><Icon n={w.icon} s={42 * k} c={c[0]} c2={c[1]} /></View><Icon n={w.icon} s={42 * k} c={c[3]} c2={c[1]} /></> : <Icon n={w.icon} s={40 * k} c={done ? (dark ? shade(w.color, .25) : w.color) : dark ? 'rgba(255,255,255,.34)' : 'rgba(20,40,60,.28)'} c2={dark ? '#1B2338' : '#fff'} />}
  </View>;
}
