import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { useStore } from '../store';

export type Mood = 'happy' | 'excited' | 'think' | 'sad' | 'shock' | 'love' | 'cool' | 'sleep' | 'wink' | 'star' | 'fierce' | 'read';
export type Outfit = 'none' | 'grad' | 'crown' | 'party' | 'wizard' | 'phones' | 'santa' | 'chef' | 'cap' | 'astro' | 'bow' | 'flower';

/** Axi the axolotl. Axolotls can regrow parts of their own brain, which makes one a fitting teacher. */
const B = '#FF9DBB', BD = '#F27A9F', BL = '#FFC6D8', GI = '#E8447A', GL = '#FF7FA8', BE = '#FFE3EC', INK = '#0E2733', EY = '#3A1526';
const L = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

export function Mascot({ mood = 'happy', size = 120, outfit, still, jump }: { mood?: Mood; size?: number; outfit?: Outfit; still?: boolean; jump?: number }) {
  const worn = useStore(s => s.outfit);
  const calm = useStore(s => s.settings.calm);
  const bob = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const [blink, setBlink] = useState(false);
  const native = Platform.OS !== 'web';

  useEffect(() => {
    if (still || calm) return;
    const quick = mood === 'excited' || mood === 'star' || mood === 'love';
    const a = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: 1, duration: quick ? 330 : 1150, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(bob, { toValue: 0, duration: quick ? 330 : 1150, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
    ]));
    a.start();
    let off: ReturnType<typeof setTimeout>;
    const id = setInterval(() => { setBlink(true); off = setTimeout(() => setBlink(false), 130); }, 3100 + Math.random() * 1500);
    return () => { a.stop(); clearInterval(id); clearTimeout(off); };
  }, [mood, still, calm]);

  useEffect(() => {
    if (!jump || calm) return;
    hop.setValue(0);
    Animated.sequence([
      Animated.timing(hop, { toValue: 1, duration: 190, easing: Easing.out(Easing.quad), useNativeDriver: native }),
      Animated.spring(hop, { toValue: 0, friction: 3.2, tension: 150, useNativeDriver: native }),
    ]).start();
  }, [jump]);

  const amp = mood === 'excited' || mood === 'star' || mood === 'love' ? size * 0.07 : size * 0.028;
  const ty = Animated.add(bob.interpolate({ inputRange: [0, 1], outputRange: [0, -amp] }), hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.22] }));
  const rot = bob.interpolate({ inputRange: [0, 1], outputRange: mood === 'excited' || mood === 'star' ? ['-2.5deg', '2.5deg'] : ['0deg', '0deg'] });
  return (
    <View style={{ width: size, height: size * 1.12 }} accessibilityLabel={`Axi looks ${mood}`} accessible>
      <Animated.View style={{ transform: [{ translateY: ty }, { rotate: rot }] }}>
        <Svg width={size} height={size * 1.12} viewBox="0 0 140 157">
          <G transform="translate(9.500 11) scale(.865)"><Body mood={mood} blink={blink && mood !== 'sleep'} />
          <G transform="translate(0 5)"><Hat o={outfit ?? worn} /></G></G>
        </Svg>
      </Animated.View>
    </View>
  );
}

/** One feathery gill: a curved stem with soft tufts, pointing away from the head. */
const Gill = ({ x, y, r, k = 1 }: { x: number; y: number; r: number; k?: number }) => <G transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><Path d="M0 7C8 9 15 8 21 2 26-3 31-5 35-4c-1 5-5 9-10 11C17 12 8 14 0 12z" fill={GI} />{[[9, 1, 5.5], [16, -3, 6], [23, -7, 5.6], [30, -8, 4.6]].map(([a, b, q]) => <Circle key={a} cx={a} cy={b} r={q} fill={GL} />)}<Path d="M2 9C12 11 20 7 29-2" stroke={GI} strokeWidth={4.500} {...L} /></G>;

function Body({ mood, blink }: { mood: Mood; blink: boolean }) {
  const up = mood === 'excited' || mood === 'star' || mood === 'love', droop = mood === 'sad' ? 24 : up ? -9 : mood === 'shock' ? -15 : 0;
  return (
    <G>
      <Ellipse cx="70" cy="151" rx="33" ry="4.500" fill="#000" opacity={0.1} />
      {/* tail, with its see-through fin */}
      <Path d="M88 134c16 5 31-3 33-19 1-7 9-7 11 0 3 19-15 35-42 30z" fill={GL} /><Path d="M88 137c15 4 29-3 33-16 1-3 4-3 4 0-1 14-18 24-36 21z" fill={B} />
      {/* feet and body */}
      <Ellipse cx="54" cy="145" rx="11" ry="6.500" fill={BD} /><Ellipse cx="86" cy="145" rx="11" ry="6.500" fill={BD} />
      <Path d="M44 112c-5 15-3 35 26 35s31-20 26-35z" fill={B} /><Ellipse cx="70" cy="130" rx="16" ry="14" fill={BE} />
      {/* arms */}
      {up ? <Path d="M48 118C38 116 30 109 27 100M92 118c10-2 18-9 21-18" stroke={BD} strokeWidth={9} {...L} />
        : mood === 'think' ? <Path d="M48 121c-8 3-12 8-13 14" stroke={BD} strokeWidth={9} {...L} />
          : mood === 'wink' ? <Path d="M48 121c-8 3-12 8-13 14M92 119c11 0 20-7 22-17" stroke={BD} strokeWidth={9} {...L} />
            : mood === 'fierce' ? <Path d="M48 121c-8 2-10 10-3 14M92 121c8 2 10 10 3 14" stroke={BD} strokeWidth={9} {...L} />
              : mood === 'read' ? null : <Path d="M48 121c-8 3-12 8-13 14M92 121c8 3 12 8 13 14" stroke={BD} strokeWidth={9} {...L} />}
      {/* six gills */}
      {[[-1, 30, 58, -38], [-1, 23, 74, -6], [-1, 28, 92, 22]].map(([, x, y, r], i) => <G key={i}><G transform={`translate(${x} ${y}) scale(-1 1)`}><Gill x={0} y={-6} r={r + droop} k={i === 1 ? 1.02 : .9} /></G><Gill x={140 - x} y={y - 6} r={r + droop} k={i === 1 ? 1.02 : .9} /></G>)}
      {/* head */}
      <Path d="M70 38c30 0 52 14 52 39s-22 40-52 40S18 102 18 77s22-39 52-39z" fill={BD} />
      <Path d="M70 36c30 0 52 14 52 39 0 24-22 38.500-52 38.500S18 99 18 75c0-25 22-39 52-39z" fill={B} />
      <Path d="M33 56c5-7 13-11 23-12.500" stroke={BL} strokeWidth={6} {...L} />
      {[[62, 47, 2.6], [71, 44, 3.2], [80, 48, 2.4]].map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} fill={BD} opacity={.75} />)}
      <Face mood={mood} blink={blink} />
      {mood === 'think' && <Path d="M92 121c10 0 14-6 8-17" stroke={BD} strokeWidth={9} {...L} />}
      {mood === 'read' && <G><Path d="M70 122c-8-6-20-7-33-5v28c13-2 25-1 33 5 8-6 20-7 33-5v-28c-13-2-25-1-33 5z" fill="#8656F0" /><Path d="M70 124v23" stroke="#5B32B8" strokeWidth={2.500} /><Path d="M45 125c6-.5 12 0 17 2M45 132c6-.5 12 0 17 2M95 125c-6-.5-12 0-17 2M95 132c-6-.5-12 0-17 2" stroke="#fff" strokeWidth={2.400} {...L} opacity={0.85} /><Circle cx="36" cy="131" r="6" fill={BD} /><Circle cx="104" cy="131" r="6" fill={BD} /></G>}
    </G>
  );
}

function Face({ mood, blink }: { mood: Mood; blink: boolean }) {
  const cheeks = <><Ellipse cx="35" cy="88" rx="7" ry="4.600" fill="#FF5E92" opacity={0.5} /><Ellipse cx="105" cy="88" rx="7" ry="4.600" fill="#FF5E92" opacity={0.5} /></>;
  const eye = (x: number, y = 75, r = 8, px = 2.4, py = -3) => blink
    ? <Path d={`M${x - 7} ${y + 1}q7 4 14 0`} stroke={EY} strokeWidth={4} {...L} />
    : <><Circle cx={x} cy={y} r={r} fill={EY} /><Circle cx={x + px} cy={y + py} r={r * 0.36} fill="#fff" /><Circle cx={x - px} cy={y + 3} r={r * 0.17} fill="#fff" opacity={.8} /></>;
  const smile = <Path d="M52 89c7 10 29 10 36 0" stroke={EY} strokeWidth={4} {...L} />, big = <><Path d="M52 87h36c0 13-8 19-18 19s-18-6-18-19z" fill={EY} /><Path d="M59 100c5-5 17-5 22 0-5 7.500-17 7.500-22 0z" fill="#FF6E8F" /></>;
  switch (mood) {
    case 'happy': return <>{eye(44)}{eye(96)}{smile}{cheeks}</>;
    case 'read': return <>{eye(44, 78, 7.2, 0, 3)}{eye(96, 78, 7.2, 0, 3)}<Path d="M61 93c5 4 13 4 18 0" stroke={EY} strokeWidth={4} {...L} />{cheeks}</>;
    case 'excited': return <><Path d="M35 78c3-10 15-10 18 0M87 78c3-10 15-10 18 0" stroke={EY} strokeWidth={5} {...L} />{big}{cheeks}</>;
    case 'think': return <>{eye(44, 74, 8, 3, -4)}{eye(96, 74, 8, 3, -4)}<Path d="M36 60c4-3 9-3 13-1M89 57c5-2 9-1 12 2" stroke={EY} strokeWidth={3.400} {...L} /><Path d="M63 93c5-2.500 10-2 14 1.500" stroke={EY} strokeWidth={4} {...L} /></>;
    case 'sad': return <><Path d="M35 66c5-1 10-4 13-7M105 66c-5-1-10-4-13-7" stroke={EY} strokeWidth={3.400} {...L} />{eye(44, 78, 7.5, 1.500, -2.500)}{eye(96, 78, 7.5, 1.500, -2.500)}<Path d="M59 98c5-7 17-7 22 0" stroke={EY} strokeWidth={4} {...L} /><Path d="M107 84c4.500 7 4.500 11 0 11s-4.500-4 0-11z" fill="#6FC8FF" /></>;
    case 'shock': return <><Circle cx="44" cy="74" r="12" fill="#fff" /><Circle cx="96" cy="74" r="12" fill="#fff" /><Circle cx="44" cy="74" r="5" fill={EY} /><Circle cx="96" cy="74" r="5" fill={EY} /><Ellipse cx="70" cy="97" rx="6.500" ry="8" fill={EY} /></>;
    case 'love': return <>{[44, 96].map(x => <Path key={x} d={`M${x} 86c-9-6-12-10.500-12-15.500 0-4 2.800-6.500 6.200-6.500 2.400 0 4.600 1.300 5.800 3.500 1.200-2.200 3.400-3.500 5.800-3.500 3.400 0 6.200 2.500 6.200 6.500 0 5-3 9.500-12 15.500z`} fill="#E3123F" />)}{smile}{cheeks}</>;
    case 'cool': return <><Path d="M24 67h92" stroke={EY} strokeWidth={5} {...L} /><Path d="M28 67h34c0 13-6 18-16 18s-18-5-18-18zM78 67h34c0 13-8 18-18 18s-16-5-16-18z" fill={EY} /><Path d="M35 72l7 7M85 72l7 7" stroke="#fff" strokeWidth={3} {...L} opacity={0.75} /><Path d="M58 95c7 5 18 5 26-3" stroke={EY} strokeWidth={4} {...L} /></>;
    case 'sleep': return <><Path d="M35 76c3 6 15 6 18 0M87 76c3 6 15 6 18 0" stroke={EY} strokeWidth={4} {...L} /><Ellipse cx="70" cy="94" rx="4.500" ry="3.600" fill={EY} /><Path d="M112 28h9l-9 10h9M127 13h7l-7 8h7" stroke="#8FB4C2" strokeWidth={3} {...L} />{cheeks}</>;
    case 'wink': return <>{eye(44)}<Path d="M87 76c4-5 14-5 18 0" stroke={EY} strokeWidth={4.600} {...L} />{smile}{cheeks}</>;
    case 'star': return <>{[44, 96].map(x => <Path key={x} d={`M${x} 60l4.200 8.700 9.500 1.200-7 6.700 1.700 9.500L${x} 81.500l-8.400 4.600 1.700-9.500-7-6.700 9.500-1.200z`} fill="#FFC21A" stroke="#C88A00" strokeWidth={1.500} strokeLinejoin="round" />)}{big}{cheeks}</>;
    case 'fierce': return <><Path d="M33 62l18 8M107 62l-18 8" stroke={EY} strokeWidth={4.600} {...L} />{eye(44, 78, 7.5)}{eye(96, 78, 7.5)}<Path d="M56 95c7-5 21-5 28 0" stroke={EY} strokeWidth={4} {...L} /></>;
  }
}

function Hat({ o }: { o: Outfit }) {
  switch (o) {
    case 'grad': return <G><Path d="M46 25v12c14 6 34 6 48 0V25z" fill="#22323B" /><Path d="M70 6l44 15-44 15-44-15z" fill="#2F4552" /><Path d="M108 22v16" stroke="#FFC21A" strokeWidth={3.500} {...L} /><Circle cx="108" cy="41" r="4.500" fill="#FFC21A" /></G>;
    case 'crown': return <G><Path d="M42 36L38 9l17 13L70 3l15 19 17-13-4 27z" fill="#FFC21A" /><Path d="M42 36h56v-6H43z" fill="#D99700" /><Circle cx="70" cy="22" r="4" fill="#EC4247" /></G>;
    case 'party': return <G><Path d="M48 36L70-2l22 38z" fill="#F0529C" /><Path d="M58 19l24 0M52 29h36" stroke="#FFC21A" strokeWidth={4.500} {...L} /><Circle cx="70" cy="2" r="6" fill="#FFC21A" /></G>;
    case 'wizard': return <G><Path d="M42 34C54 28 60 8 78-1c-2 12 12 20 18 35z" fill="#6538C9" /><Ellipse cx="70" cy="35" rx="41" ry="7" fill="#8656F0" /><Path d="M68 13l2 4 4.500.6-3.300 3.200.8 4.500-4-2.100-4 2.100.8-4.500L61.500 17.600 66 17z" fill="#FFC21A" /></G>;
    case 'phones': return <G><Path d="M18 74C12 12 128 12 122 74" stroke="#22323B" strokeWidth={7} {...L} /><Rect x="7" y="62" width="18" height="33" rx="8" fill="#FF7F1F" /><Rect x="115" y="62" width="18" height="33" rx="8" fill="#FF7F1F" /></G>;
    case 'santa': return <G><Path d="M34 33C40 8 66-4 92 4c14 5 20 16 20 27-6-4-10-6-15-7l7 9z" fill="#E33B41" /><Rect x="28" y="27" width="82" height="13" rx="6.500" fill="#fff" /><Circle cx="112" cy="35" r="8" fill="#fff" /></G>;
    case 'chef': return <G><Path d="M46 36V22C32 20 34 3 49 5 54-5 86-5 91 5c15-2 17 15 3 17v14z" fill="#fff" stroke="#CBD6D3" strokeWidth={2} /><Path d="M46 31h48" stroke="#CBD6D3" strokeWidth={2.500} /></G>;
    case 'cap': return <G><Path d="M36 34C36 8 104 8 104 34z" fill="#1B93E6" /><Path d="M88 28c18-1 34 3 39 9-10 1-26 0-39-3z" fill="#1170B3" /><Circle cx="70" cy="14" r="3.500" fill="#1170B3" /></G>;
    case 'astro': return <G><Rect x="10" y="22" width="120" height="112" rx="40" stroke="#DCE9EE" strokeWidth={7} fill="#BFE8FF" fillOpacity={0.16} /><Path d="M28 46c5-8 12-12 22-13" stroke="#fff" strokeWidth={5} {...L} opacity={0.8} /></G>;
    case 'bow': return <G><Path d="M70 128c-12-10-25-9-25 0s13 10 25 0c12 10 25 9 25 0s-13-10-25 0z" fill="#EC4247" /><Circle cx="70" cy="128" r="5" fill="#B82B32" /></G>;
    case 'flower': return <G>{[0, 72, 144, 216, 288].map(a => <Ellipse key={a} cx="104" cy="27" rx="6" ry="9" fill="#FF8FB4" transform={`rotate(${a} 104 36)`} />)}<Circle cx="104" cy="36" r="6" fill="#FFC21A" /></G>;
    default: return null;
  }
}

/** A world boss: a mischievous bug whose shape is derived from its seed. */
export function Boss({ seed = 1, color = '#8656F0', size = 130, hurt, down }: { seed?: number; color?: string; size?: number; hurt?: number; down?: boolean }) {
  const shake = useRef(new Animated.Value(0)).current;
  const native = Platform.OS !== 'web';
  useEffect(() => {
    if (!hurt) return;
    Animated.sequence([1, -1, 0.6, -0.4, 0].map(v => Animated.timing(shake, { toValue: v, duration: 60, useNativeDriver: native }))).start();
  }, [hurt]);
  const n = parseInt(color.slice(1), 16), d = `rgb(${((n >> 16) & 255) * .7 | 0},${((n >> 8) & 255) * .7 | 0},${(n & 255) * .7 | 0})`;
  const eyes = 1 + (seed % 3), horns = seed % 4;
  const xs = eyes === 1 ? [70] : eyes === 2 ? [53, 87] : [44, 70, 96];
  return (
    <Animated.View style={{ transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-size * .09, size * .09] }) }, { rotate: down ? '12deg' : '0deg' }], opacity: down ? .75 : 1 }}>
      <Svg width={size} height={size} viewBox="0 0 140 140">
        <Ellipse cx="70" cy="133" rx="42" ry="5" fill="#000" opacity={0.12} />
        {[0, 1, 2].map(i => <G key={i}><Path d={`M28 ${72 + i * 17}L8 ${66 + i * 21}l-4 9M112 ${72 + i * 17}l20 ${-6 + i * 4}l4 9`} stroke={d} strokeWidth={6} {...L} /></G>)}
        {horns === 0 && <Path d="M46 34L34 8l24 16M94 34l12-26-24 16" fill={d} />}
        {horns === 1 && <><Path d="M52 32C48 18 40 12 30 12M88 32c4-14 12-20 22-20" stroke={d} strokeWidth={5.500} {...L} /><Circle cx="29" cy="12" r="6" fill="#FFC21A" /><Circle cx="111" cy="12" r="6" fill="#FFC21A" /></>}
        {horns === 2 && <Path d="M44 36l4-22 12 14 10-20 10 20 12-14 4 22z" fill={d} />}
        {horns === 3 && <Path d="M36 40C18 34 14 20 20 8c4 10 14 14 28 18M104 40c18-6 22-20 16-32-4 10-14 14-28 18" fill={d} />}
        {seed % 2 ? <Path d="M70 24c32 0 50 22 50 54 0 34-20 52-50 52s-50-18-50-52c0-32 18-54 50-54z" fill={color} /> : <Rect x="20" y="26" width="100" height="103" rx="36" fill={color} />}
        <Path d="M34 58c4-12 12-19 24-22" stroke="#fff" strokeWidth={6} {...L} opacity={0.35} />
        {[[40, 112], [99, 114], [70, 121]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={5 - i} fill={d} opacity={0.6} />)}
        {down ? xs.map(x => <Path key={x} d={`M${x - 8} 60l16 16M${x + 8} 60l-16 16`} stroke={INK} strokeWidth={5} {...L} />)
          : xs.map(x => <G key={x}><Circle cx={x} cy="68" r={eyes === 1 ? 19 : 13} fill="#fff" /><Circle cx={x} cy="70" r={eyes === 1 ? 9 : 6} fill={INK} /><Circle cx={x + 2} cy="67" r="2.200" fill="#fff" /></G>)}
        {!down && <Path d={eyes === 1 ? 'M46 44c14 1 34 1 48 0' : 'M38 47l24 9M102 47l-24 9'} stroke={INK} strokeWidth={6} {...L} />}
        {down ? <Path d="M54 104c8-8 24-8 32 0" stroke={INK} strokeWidth={5} {...L} /> : <><Path d="M44 92h52c-2 17-12 24-26 24s-24-7-26-24z" fill={INK} /><Path d="M50 92l5 9 6-9zM80 92l5 9 6-9zM64 92l6 9 6-9z" fill="#fff" /></>}
      </Svg>
    </Animated.View>
  );
}
