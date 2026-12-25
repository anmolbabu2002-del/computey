import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Line } from 'react-native-svg';
import { useStore } from '../store';

export type Mood = 'happy' | 'excited' | 'think' | 'sad' | 'shock' | 'love' | 'cool' | 'sleep' | 'wink' | 'star' | 'fierce' | 'read';
export type Outfit = 'none' | 'grad' | 'crown' | 'party' | 'wizard' | 'phones' | 'santa' | 'chef' | 'cap' | 'astro' | 'bow' | 'flower';

const B = '#1EC9B6', BD = '#0F9F90', BL = '#7DEBDD', SC = '#0E2733', EY = '#8CFFE9', INK = '#0E2733';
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
    <View style={{ width: size, height: size * 1.12 }} accessibilityLabel={`Computey looks ${mood}`} accessible>
      <Animated.View style={{ transform: [{ translateY: ty }, { rotate: rot }] }}>
        <Svg width={size} height={size * 1.12} viewBox="0 0 140 157">
          <Body mood={mood} blink={blink && mood !== 'sleep'} />
          <Hat o={outfit ?? worn} />
        </Svg>
      </Animated.View>
    </View>
  );
}

function Body({ mood, blink }: { mood: Mood; blink: boolean }) {
  const up = mood === 'excited' || mood === 'star' || mood === 'love';
  return (
    <G>
      <Ellipse cx="70" cy="151" rx="34" ry="4.500" fill="#000" opacity={0.1} />
      {/* legs */}
      <Path d="M54 128v15M86 128v15" stroke={BD} strokeWidth={11} {...L} />
      <Path d="M47 146h13M80 146h13" stroke={BD} strokeWidth={9} {...L} />
      {/* arms */}
      {up ? <Path d="M20 84C9 78 5 66 7 55M120 84c11-6 15-18 13-29" stroke={BD} strokeWidth={10} {...L} />
        : mood === 'think' ? <><Path d="M20 86C10 92 8 102 14 109" stroke={BD} strokeWidth={10} {...L} /></>
          : mood === 'sad' ? <Path d="M20 90C12 100 11 110 13 118M120 90c8 10 9 20 7 28" stroke={BD} strokeWidth={10} {...L} />
            : mood === 'wink' ? <Path d="M20 86C10 92 8 102 14 109M120 82c10-6 14-16 11-26" stroke={BD} strokeWidth={10} {...L} />
              : mood === 'fierce' ? <Path d="M20 84C8 82 5 92 15 97M120 84c12-2 15 8 5 13" stroke={BD} strokeWidth={10} {...L} />
                : <Path d="M20 86C10 92 8 102 14 109M120 86c10 6 12 16 6 23" stroke={BD} strokeWidth={10} {...L} />}
      {/* antenna */}
      <Path d="M70 32V19" stroke={BD} strokeWidth={5} {...L} />
      <Circle cx="70" cy="14" r="8" fill={mood === 'sad' ? '#C9A24A' : '#FFC21A'} />
      <Circle cx="67.500" cy="11.500" r="2.400" fill="#FFF3C4" />
      {/* shell */}
      <Rect x="17" y="35" width="106" height="98" rx="27" fill={BD} />
      <Rect x="17" y="30" width="106" height="98" rx="27" fill={B} />
      <Path d="M33 40c4-3 8-4 14-4h22" stroke={BL} strokeWidth={5} {...L} opacity={0.85} />
      {/* screen */}
      <Rect x="28" y="44" width="84" height="60" rx="18" fill={SC} />
      <Path d="M38 53c2-2 5-3 9-3h8" stroke="#fff" strokeWidth={3} {...L} opacity={0.14} />
      <Face mood={mood} blink={blink} />
      {/* disk slot + lights */}
      <Rect x="40" y="112.500" width="32" height="5.500" rx="2.700" fill={BD} />
      <Circle cx="86" cy="115" r="3.600" fill="#FFC21A" />
      <Circle cx="97" cy="115" r="3.600" fill={mood === 'sad' || mood === 'shock' ? '#FF7A7A' : '#FF8FB4'} />
      {mood === 'think' && <Path d="M120 88c8 8 3 20-14 19" stroke={BD} strokeWidth={10} {...L} />}
      {mood === 'read' && <G><Path d="M70 117c-8-6-20-7-33-5v28c13-2 25-1 33 5 8-6 20-7 33-5v-28c-13-2-25-1-33 5z" fill="#FF7F1F" /><Path d="M70 119v23" stroke="#C4540A" strokeWidth={2.500} /><Path d="M45 120c6-.5 12 0 17 2M45 127c6-.5 12 0 17 2M95 120c-6-.5-12 0-17 2M95 127c-6-.5-12 0-17 2" stroke="#fff" strokeWidth={2.400} {...L} opacity={0.8} /></G>}
    </G>
  );
}

function Face({ mood, blink }: { mood: Mood; blink: boolean }) {
  const cheeks = <><Ellipse cx="41" cy="84" rx="5.500" ry="3.600" fill="#FF7FA5" opacity={0.65} /><Ellipse cx="99" cy="84" rx="5.500" ry="3.600" fill="#FF7FA5" opacity={0.65} /></>;
  const eye = (x: number, y = 70, r = 8.500, px = 2, py = -2.500) => blink
    ? <Path d={`M${x - 7} ${y + 1}h14`} stroke={EY} strokeWidth={4} {...L} />
    : <><Ellipse cx={x} cy={y} rx={r * 0.86} ry={r} fill={EY} /><Circle cx={x + px} cy={y + py} r={r * 0.3} fill="#fff" /></>;
  const smile = <Path d="M59 85c5 7.500 17 7.500 22 0" stroke={EY} strokeWidth={4.200} {...L} />;
  switch (mood) {
    case 'happy': return <>{eye(53)}{eye(87)}{smile}{cheeks}</>;
    case 'read': return <>{eye(53, 73, 7, 0, 2)}{eye(87, 73, 7, 0, 2)}<Path d="M63 87c4 3 10 3 14 0" stroke={EY} strokeWidth={4} {...L} />{cheeks}</>;
    case 'excited': return <><Path d="M44 73c3-9 15-9 18 0M78 73c3-9 15-9 18 0" stroke={EY} strokeWidth={5} {...L} /><Path d="M56 82h28c0 11-6 16.500-14 16.500S56 93 56 82z" fill={EY} /><Path d="M62 94c4-4 12-4 16 0-4.500 5-11.500 5-16 0z" fill="#FF6E8F" />{cheeks}</>;
    case 'think': return <>{eye(53, 68, 8.500, 2.500, -4)}{eye(87, 68, 8.500, 2.500, -4)}<Path d="M44 55c4-3 9-3 13-1M80 52c5-2 9-1 12 2" stroke={EY} strokeWidth={3.400} {...L} /><Path d="M64 88c4-2 8-2 12 1" stroke={EY} strokeWidth={4.200} {...L} /></>;
    case 'sad': return <><Path d="M45 63c4-1 9-4 12-7M95 63c-4-1-9-4-12-7" stroke={EY} strokeWidth={3.400} {...L} />{eye(53, 74, 7, 1, -2)}{eye(87, 74, 7, 1, -2)}<Path d="M61 93c4-6.500 14-6.500 18 0" stroke={EY} strokeWidth={4.200} {...L} /><Path d="M98 80c4 6 4 9.500 0 9.500s-4-3.500 0-9.500z" fill="#6FC8FF" /></>;
    case 'shock': return <><Circle cx="53" cy="69" r="11" fill={EY} /><Circle cx="87" cy="69" r="11" fill={EY} /><Circle cx="53" cy="69" r="4.500" fill={SC} /><Circle cx="87" cy="69" r="4.500" fill={SC} /><Ellipse cx="70" cy="91" rx="6" ry="7.500" fill={EY} /></>;
    case 'love': return <>{[53, 87].map(x => <Path key={x} d={`M${x} 80c-8-5.500-11-9.500-11-14 0-3.500 2.600-6 5.700-6 2.200 0 4.200 1.200 5.300 3.200 1.100-2 3.100-3.200 5.300-3.200 3.100 0 5.700 2.500 5.700 6 0 4.500-3 8.500-11 14z`} fill="#FF6E8F" />)}<Path d="M60 88c4 7 16 7 20 0" stroke={EY} strokeWidth={4.200} {...L} />{cheeks}</>;
    case 'cool': return <><Path d="M38 62h64" stroke="#FFC21A" strokeWidth={4} {...L} /><Path d="M40 62h27c0 11-5 15-13 15s-14-4-14-15zM73 62h27c0 11-6 15-14 15s-13-4-13-15z" fill="#FFC21A" /><Path d="M46 66l6 6M79 66l6 6" stroke="#fff" strokeWidth={2.600} {...L} opacity={0.8} /><Path d="M60 88c6 5 14 5 21-2" stroke={EY} strokeWidth={4.200} {...L} /></>;
    case 'sleep': return <><Path d="M44 72c3 5 14 5 17 0M79 72c3 5 14 5 17 0" stroke={EY} strokeWidth={4} {...L} /><Ellipse cx="70" cy="89" rx="4.500" ry="3.600" fill={EY} /><Path d="M112 34h9l-9 10h9M126 18h7l-7 8h7" stroke="#8FB4C2" strokeWidth={3} {...L} /></>;
    case 'wink': return <>{eye(53)}<Path d="M78 71c4-4 14-4 18 0" stroke={EY} strokeWidth={4.600} {...L} />{smile}{cheeks}</>;
    case 'star': return <>{[53, 87].map(x => <Path key={x} d={`M${x} 57l3.700 7.700 8.300 1.100-6.100 5.900 1.500 8.300L${x} 76l-7.400 4 1.500-8.300-6.100-5.900 8.300-1.100z`} fill="#FFC21A" />)}<Path d="M57 85h26c0 9-5.500 13.500-13 13.500S57 94 57 85z" fill={EY} />{cheeks}</>;
    case 'fierce': return <><Path d="M43 58l17 7M97 58l-17 7" stroke={EY} strokeWidth={4.600} {...L} />{eye(53, 73, 7)}{eye(87, 73, 7)}<Path d="M60 90c5-4 15-4 20 0" stroke={EY} strokeWidth={4.200} {...L} /></>;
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
