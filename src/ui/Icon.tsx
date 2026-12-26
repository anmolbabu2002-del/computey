import React from 'react';
import Svg, { Path, Circle, Rect, G, Ellipse } from 'react-native-svg';

export type IconName =
  | 'heart' | 'gem' | 'flame' | 'bolt' | 'star' | 'trophy' | 'lock' | 'check' | 'cross' | 'book' | 'brain' | 'flask'
  | 'shield' | 'target' | 'gear' | 'back' | 'play' | 'sound' | 'snow' | 'cart' | 'clock' | 'search' | 'bulb' | 'chart'
  | 'map' | 'refresh' | 'case' | 'doc' | 'code' | 'crown' | 'gift' | 'robot' | 'spark' | 'next' | 'flag' | 'home' | 'user'
  | 'chest' | 'chestOpen' | 'medal' | 'sigma' | 'dice' | 'slope' | 'matrix' | 'forge' | 'castle' | 'neuron' | 'eye' | 'chat'
  | 'rocket' | 'brush' | 'atom' | 'scale' | 'power' | 'swords' | 'moon' | 'infinity' | 'pencil' | 'list' | 'tree';

const S = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

/** Every icon is drawn here so the app has no icon-font dependency. `c` main colour, `c2` detail colour. */
export function Icon({ n, s = 24, c = '#22323B', c2 = '#FFFFFF' }: { n: IconName; s?: number; c?: string; c2?: string }) {
  return <Svg width={s} height={s} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>{draw(n, c, c2)}</Svg>;
}

function draw(n: IconName, c: string, w: string): React.ReactNode {
  const line = (d: string, sw = 2.6) => <Path d={d} stroke={c} strokeWidth={sw} {...S} />;
  switch (n) {
    case 'tree': return <><Rect x="10.3" y="15" width="3.4" height="7.5" rx="1.4" fill={c} /><Path d="M12 1.500l6 7.500h-3l4.800 7.500H4.200L9 9H6z" fill={c} stroke={c} strokeWidth={1.500} strokeLinejoin="round" /><Path d="M12 6l1.800 2.600M12 12.500l2.400 2.200" stroke={w} strokeWidth={1.400} {...S} opacity={0.6} /></>;
    case 'heart': return <><Path d="M12 21C5 16 2.2 12.300 2.200 8.300 2.200 5.200 4.600 3 7.400 3c1.900 0 3.600 1 4.600 2.600C13 4 14.700 3 16.600 3c2.800 0 5.200 2.200 5.200 5.300 0 4-2.800 7.700-9.800 12.700z" fill={c} /><Path d="M6 8.300C6 7 6.800 6.200 7.900 6.200" stroke={w} strokeWidth={1.8} {...S} opacity={0.75} /></>;
    case 'gem': return <><Path d="M7 3h10l5 6.500L12 22 2 9.500z" fill={c} /><Path d="M7 3l2.500 6.500L12 22 2 9.500h20L14.500 9.500 17 3" fill={w} opacity={0.18} /><Path d="M8 5.200h4.500L10.800 9H5.200z" fill={w} opacity={0.65} /></>;
    case 'flame': return <><Path d="M12.300 1.500c.7 3.600 7.700 6.600 7.700 13A8 8 0 0 1 12 22.500a8 8 0 0 1-8-8c0-3 1.500-5 2.900-6.600.4 1.500 1.100 2.400 2.100 2.900-.3-4 1-7.300 3.300-9.300z" fill={c} /><Path d="M12.200 11.500c.4 2 3.500 3.200 3.500 6a3.700 3.700 0 0 1-7.400 0c0-1.800 1-2.700 1.700-3.500.3.700.6 1 1.100 1.200-.1-1.500.300-2.800 1.100-3.700z" fill="#FFD84A" /></>;
    case 'bolt': return <><Path d="M13.500 1.500L4 13.600h6.200L9 22.500 20 9.800h-6.800z" fill={c} /><Path d="M12 5.500L7.600 11.300h3" stroke={w} strokeWidth={1.500} {...S} opacity={0.7} /></>;
    case 'star': return <Path d="M12 1.800l3.100 6.500 7.100.9-5.200 4.900 1.300 7.100L12 17.800l-6.300 3.400L7 14.100 1.800 9.200l7.100-.9z" fill={c} />;
    case 'trophy': return <><Path d="M6 4H2.500c0 4 1.500 6.500 4.500 7M18 4h3.500c0 4-1.500 6.500-4.500 7" stroke={c} strokeWidth={2} {...S} /><Path d="M6 2.500h12V9a6 6 0 0 1-12 0z" fill={c} /><Rect x="10.700" y="14" width="2.600" height="4" fill={c} /><Rect x="7" y="17.800" width="10" height="3.700" rx="1.400" fill={c} /><Path d="M9 5v3.500" stroke={w} strokeWidth={1.700} {...S} opacity={0.7} /></>;
    case 'lock': return <><Path d="M7.500 11V7.500a4.500 4.500 0 0 1 9 0V11" stroke={c} strokeWidth={2.600} {...S} /><Rect x="4.500" y="10.500" width="15" height="11" rx="3" fill={c} /><Circle cx="12" cy="15.300" r="1.700" fill={w} /><Rect x="11.200" y="15.500" width="1.600" height="3.200" rx=".8" fill={w} /></>;
    case 'check': return line('M4.500 12.800l5 5L19.500 6.800', 3.800);
    case 'cross': return line('M6 6l12 12M18 6L6 18', 3.400);
    case 'back': return line('M15 4.500L7.500 12l7.500 7.500', 3.200);
    case 'next': return line('M9 4.500l7.500 7.500L9 19.500', 3.200);
    case 'play': return <Path d="M7 4.200c0-1.200 1.300-1.900 2.300-1.200l11 7.800c.9.600.9 1.800 0 2.400l-11 7.800c-1 .7-2.300 0-2.300-1.200z" fill={c} />;
    case 'book': return <><Path d="M12 5.500C10 4 7 3.500 2.500 3.800v14.700c4.500-.3 7.500.2 9.500 1.700 2-1.500 5-2 9.500-1.700V3.800C17 3.500 14 4 12 5.500z" fill={c} /><Path d="M12 6.500v12.500M5.500 8c1.500 0 2.800.2 4 .7M5.500 11.500c1.500 0 2.800.2 4 .7M18.500 8c-1.500 0-2.800.2-4 .7M18.500 11.500c-1.500 0-2.800.2-4 .7" stroke={w} strokeWidth={1.400} {...S} opacity={0.85} /></>;
    case 'brain': return <><Path d="M11.300 3.600C9.700 1.800 6.500 2.200 5.900 4.900 3.700 5.300 2.800 7.800 3.900 9.500 1.900 11 2 14.200 4.200 15.400c0 2.700 2.600 4.300 4.700 3.500.6 1.500 1.700 2.100 2.400 2.100z" fill={c} /><Path d="M12.700 3.600c1.600-1.800 4.800-1.400 5.400 1.300 2.200.4 3.100 2.900 2 4.600 2 1.500 1.900 4.700-.3 5.900 0 2.700-2.600 4.300-4.700 3.500-.6 1.500-1.700 2.100-2.400 2.100z" fill={c} /><Path d="M8.300 7.500c-1.300 0-1.900.9-1.900 1.900M7 13.500c1.200-.3 2 .3 2.200 1.300M15.700 7.500c1.300 0 1.900.9 1.900 1.900M17 13.500c-1.200-.3-2 .3-2.200 1.300" stroke={w} strokeWidth={1.400} {...S} /></>;
    case 'flask': return <><Path d="M9 2.500h6M10 3v6L3.900 18.700c-.8 1.500.2 3.300 1.900 3.300h12.400c1.700 0 2.700-1.800 1.900-3.300L14 9V3" stroke={c} strokeWidth={2.200} {...S} /><Path d="M7.500 14.500h9l2.700 4.700c.3.600-.1 1.300-.8 1.300H5.600c-.7 0-1.100-.7-.8-1.300z" fill={c} /><Circle cx="10" cy="17.500" r="1" fill={w} /><Circle cx="13.600" cy="16.300" r=".8" fill={w} /></>;
    case 'shield': return <><Path d="M12 1.800l8.500 3v6.700c0 5-3.500 8.900-8.500 10.700-5-1.800-8.500-5.700-8.500-10.700V4.800z" fill={c} /><Path d="M12 5l5.500 2v4.600c0 3.300-2.200 5.800-5.500 7.200z" fill={w} opacity={0.3} /></>;
    case 'target': return <><Circle cx="12" cy="12" r="10" fill={c} /><Circle cx="12" cy="12" r="6.600" fill={w} /><Circle cx="12" cy="12" r="3.400" fill={c} /></>;
    case 'gear': return <><Path d="M12 1.800l1.600 2.700 3-.9.700 3.100 3.100.7-.9 3L22.200 12l-2.700 1.600.9 3-3.100.7-.7 3.100-3-.9L12 22.200l-1.600-2.700-3 .9-.7-3.100-3.100-.7.9-3L1.800 12l2.700-1.600-.9-3 3.100-.7.7-3.100 3 .9z" fill={c} /><Circle cx="12" cy="12" r="3.700" fill={w} /></>;
    case 'sound': return <><Path d="M3 9v6h4l5.500 4.500v-15L7 9z" fill={c} /><Path d="M16 8.500c1.800 1.900 1.800 5.100 0 7M18.800 5.800c3.400 3.400 3.400 9 0 12.400" stroke={c} strokeWidth={2.200} {...S} /></>;
    case 'snow': return line('M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500', 2);
    case 'cart': return <><Path d="M2 3.500h3l2.600 11.300h10.900L21 6.500H6" stroke={c} strokeWidth={2.300} {...S} /><Path d="M6.200 7H21l-2.300 7H7.700z" fill={c} /><Circle cx="9" cy="19" r="2" fill={c} /><Circle cx="17" cy="19" r="2" fill={c} /></>;
    case 'clock': return <><Circle cx="12" cy="12" r="10" fill={c} /><Path d="M12 6.500V12l3.600 2.400" stroke={w} strokeWidth={2.300} {...S} /></>;
    case 'search': return <><Circle cx="10.500" cy="10.500" r="6.500" stroke={c} strokeWidth={2.800} fill="none" /><Path d="M15.500 15.500L21 21" stroke={c} strokeWidth={3.200} {...S} /></>;
    case 'bulb': return <><Path d="M12 1.800a7.300 7.300 0 0 0-4.200 13.300c.6.500 1 1.200 1 2V18h6.400v-.9c0-.8.4-1.500 1-2A7.300 7.300 0 0 0 12 1.800z" fill={c} /><Rect x="9" y="19" width="6" height="3" rx="1.300" fill={c} /><Path d="M8.500 9A3.600 3.600 0 0 1 12 5.500" stroke={w} strokeWidth={1.700} {...S} opacity={0.8} /></>;
    case 'chart': return <><Rect x="2.500" y="12" width="5" height="9.500" rx="1.600" fill={c} /><Rect x="9.500" y="7" width="5" height="14.500" rx="1.600" fill={c} /><Rect x="16.500" y="2.500" width="5" height="19" rx="1.600" fill={c} /></>;
    case 'map': return <><Path d="M2.500 5.500L9 3l6 2.500L21.500 3v15.500L15 21l-6-2.500L2.500 21z" fill={c} /><Path d="M9 3.500v15M15 5.500v15" stroke={w} strokeWidth={1.500} opacity={0.7} /></>;
    case 'refresh': return line('M20 11.500A8 8 0 1 0 17.700 17.600M20.500 5v6.500H14', 2.800);
    case 'case': return <><Path d="M8.500 7V5.200C8.500 4 9.300 3.200 10.500 3.200h3c1.200 0 2 .8 2 2V7" stroke={c} strokeWidth={2.200} {...S} /><Rect x="2" y="6.500" width="20" height="14.500" rx="3" fill={c} /><Path d="M2 12.500h20" stroke={w} strokeWidth={1.600} opacity={0.7} /><Rect x="10" y="11" width="4" height="3.400" rx="1" fill={w} /></>;
    case 'doc': return <><Path d="M5 2h9l5.500 5.500V20c0 1.200-.8 2-2 2h-12c-1.200 0-2-.8-2-2V4c0-1.200.3-2 1.500-2z" fill={c} /><Path d="M7.500 11h8M7.500 14.500h8M7.500 18h5" stroke={w} strokeWidth={1.700} {...S} /></>;
    case 'code': return line('M8 6l-6 6 6 6M16 6l6 6-6 6M13.700 4l-3.400 16', 2.500);
    case 'crown': return <><Path d="M2 6.500l5 4.500 5-7.500 5 7.500 5-4.500-2.200 12H4.200z" fill={c} /><Rect x="4.200" y="19.300" width="15.600" height="2.700" rx="1.200" fill={c} /></>;
    case 'gift': return <><Rect x="3.500" y="11" width="17" height="11" rx="2" fill={c} /><Rect x="2" y="7" width="20" height="5" rx="1.600" fill={c} /><Rect x="10.300" y="7" width="3.400" height="15" fill={w} opacity={0.85} /><Path d="M12 7C8 7 6.500 5.500 7 3.700 7.600 1.900 10.500 2 12 7zM12 7c4 0 5.500-1.500 5-3.300C16.400 1.900 13.500 2 12 7z" stroke={c} strokeWidth={1.800} {...S} /></>;
    case 'robot': return <><Path d="M12 5V2.500" stroke={c} strokeWidth={2} {...S} /><Circle cx="12" cy="2.300" r="1.500" fill={c} /><Rect x="3.500" y="5" width="17" height="14" rx="4.500" fill={c} /><Rect x="6" y="7.500" width="12" height="8" rx="2.800" fill={w} /><Circle cx="9.300" cy="11.300" r="1.300" fill={c} /><Circle cx="14.700" cy="11.300" r="1.300" fill={c} /><Rect x="7" y="19" width="3" height="3" rx="1" fill={c} /><Rect x="14" y="19" width="3" height="3" rx="1" fill={c} /></>;
    case 'spark': return <><Path d="M10 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill={c} /><Path d="M18.500 14l1 2.500 2.500 1-2.500 1-1 2.500-1-2.500-2.500-1 2.500-1zM18 2l.8 2.200L21 5l-2.200.8L18 8l-.8-2.200L15 5l2.200-.8z" fill={c} /></>;
    case 'flag': return <><Path d="M5 22V3" stroke={c} strokeWidth={2.600} {...S} /><Path d="M5 3.500c4-2 7.500 2 14 0v10c-6.500 2-10-2-14 0z" fill={c} /></>;
    case 'home': return <><Path d="M2.500 11.200L12 2.800l9.500 8.400" stroke={c} strokeWidth={2.600} {...S} /><Path d="M5 10.500l7-6 7 6V20c0 .9-.6 1.500-1.500 1.500h-11c-.9 0-1.500-.6-1.500-1.500z" fill={c} /><Rect x="9.700" y="13.500" width="4.600" height="8" rx="1.300" fill={w} /></>;
    case 'user': return <><Circle cx="12" cy="7.500" r="5" fill={c} /><Path d="M2.800 21.500c.6-5 4.400-7.500 9.200-7.500s8.600 2.500 9.200 7.500z" fill={c} /></>;
    case 'chest': return <><Path d="M3 10c0-4 2-6.500 5-6.500h8c3 0 5 2.500 5 6.500z" fill={c} /><Rect x="3" y="10.800" width="18" height="10" rx="2" fill={c} /><Rect x="3" y="9.700" width="18" height="1.800" fill={w} opacity={0.6} /><Rect x="9.800" y="8.600" width="4.400" height="5.600" rx="1.400" fill="#FFE27A" /><Circle cx="12" cy="11" r="1" fill="#8A5A00" /></>;
    case 'chestOpen': return <><Path d="M3.500 7.500L5 2.800c.3-.8 1-1.300 1.800-1.300h10.400c.8 0 1.500.5 1.800 1.300l1.500 4.700z" fill={c} opacity={0.7} /><Path d="M5 11l2-4 2.500 3L12 5.500 14.500 10 17 7l2 4z" fill="#FFE27A" /><Rect x="3" y="10.800" width="18" height="10.200" rx="2" fill={c} /><Rect x="9.800" y="11.500" width="4.400" height="4.600" rx="1.300" fill="#FFE27A" /></>;
    case 'medal': return <><Path d="M7 2h4l2.500 7-4 2zM17 2h-4l-2.500 7 4 2z" fill={c} opacity={0.6} /><Circle cx="12" cy="15" r="6.800" fill={c} /><Path d="M12 11l1.200 2.600 2.800.3-2.100 1.900.6 2.800L12 17.200l-2.500 1.400.6-2.800L8 13.900l2.800-.3z" fill={w} /></>;
    case 'sigma': return line('M18.500 7V4H5.500l7 8-7 8h13v-3', 2.900);
    case 'dice': return <><Rect x="3" y="3" width="18" height="18" rx="5" fill={c} />{[[8, 8], [16, 8], [12, 12], [8, 16], [16, 16]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r="1.700" fill={w} />)}</>;
    case 'slope': return <><Path d="M2 21.500L9 7l4 6 3-4 6 12.500z" fill={c} /><Path d="M9 7l2.600 3.900-1.800 1.600-1.700-1.300-1.400 1z" fill={w} /><Path d="M9 7V2.500l4 1.500-4 1.500" stroke={c} strokeWidth={1.500} {...S} /></>;
    case 'matrix': return <><Path d="M6 3H3v18h3M18 3h3v18h-3" stroke={c} strokeWidth={2.500} {...S} />{[8.500, 15.500].map(x => [7.500, 12, 16.500].map(y => <Circle key={x + '-' + y} cx={x} cy={y} r="1.700" fill={c} />))}</>;
    case 'forge': return <><Path d="M3 14h13c0-2 2-4 5.500-4.500V7H7c0 2-1.500 3.500-4 3.500z" fill={c} /><Path d="M8 14h7l1 4H7z" fill={c} /><Rect x="5" y="17.700" width="13" height="4" rx="1.500" fill={c} /><Path d="M12 1.500v3M8 2.500l1 2M16 2.500l-1 2" stroke={c} strokeWidth={1.800} {...S} /></>;
    case 'castle': return <><Path d="M3 22V8h3v2.500h3V8h6v2.500h3V8h3v14z" fill={c} /><Path d="M12 8V2l5 1.700L12 5.500" fill={c} stroke={c} strokeWidth={1.300} /><Path d="M9.500 22v-4a2.500 2.500 0 0 1 5 0v4z" fill={w} /></>;
    case 'neuron': return <><Path d="M5 5l7 7M5 19l7-7M5 12h7M12 12h7" stroke={c} strokeWidth={1.900} {...S} />{[[4.500, 4.500, 2.500], [4.500, 12, 2.500], [4.500, 19.500, 2.500], [12.500, 12, 4], [20, 12, 2.500]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill={c} />)}</>;
    case 'eye': return <><Path d="M1.500 12C4 7 7.600 4.700 12 4.700S20 7 22.500 12C20 17 16.400 19.300 12 19.300S4 17 1.500 12z" fill={c} /><Circle cx="12" cy="12" r="4.600" fill={w} /><Circle cx="12" cy="12" r="2.300" fill={c} /></>;
    case 'chat': return <><Path d="M6 3h12c2.200 0 4 1.700 4 4v6c0 2.300-1.800 4-4 4h-5l-5.500 4.500V17H6c-2.200 0-4-1.700-4-4V7c0-2.300 1.800-4 4-4z" fill={c} /><Path d="M7 8.200h10M7 11.800h6" stroke={w} strokeWidth={1.900} {...S} /></>;
    case 'rocket': return <><Path d="M12 1.500c4 2.500 5.500 6.500 5.500 10.500L15 17H9l-2.500-5C6.500 8 8 4 12 1.500z" fill={c} /><Path d="M6.500 11L3 15v4l4.500-2.500zM17.500 11l3.500 4v4l-4.500-2.500z" fill={c} opacity={0.75} /><Circle cx="12" cy="9" r="2.200" fill={w} /><Path d="M10 18.500h4L12 23z" fill="#FFC21A" /></>;
    case 'brush': return <><Path d="M21.500 2.500c-5 1.500-9.500 5.500-12 10l2 2c4.500-2.500 8.500-7 10-12z" fill={c} /><Path d="M8.200 13.700c-3 0-3.200 2.500-3.700 4-.3 1-1.300 1.800-2.500 2 3 2.500 8.800 2 8.800-3.500z" fill={c} /></>;
    case 'atom': return <><Circle cx="12" cy="12" r="2.500" fill={c} />{[0, 60, 120].map(r => <G key={r} transform={`rotate(${r} 12 12)`}><Ellipse cx="12" cy="12" rx="10" ry="4" stroke={c} strokeWidth={1.700} fill="none" /></G>)}</>;
    case 'scale': return <><Path d="M12 3v18M6.500 21.500h11M4 6.500l8-2 8 2" stroke={c} strokeWidth={2.200} {...S} /><Path d="M4 6.500L1 14h6zM20 6.500L17 14h6z" fill={c} opacity={0.85} /></>;
    case 'power': return line('M12 2.500V12M6.300 6.300a8.200 8.200 0 1 0 11.400 0', 3);
    case 'swords': return <><Path d="M3 2.500l12 12M21 2.500l-12 12" stroke={c} strokeWidth={3} {...S} /><Path d="M12.500 17.500l5-5M6.500 12.500l5 5M16 16l4.500 4.500M8 16l-4.500 4.500" stroke={c} strokeWidth={2.600} {...S} /></>;
    case 'moon': return <Path d="M20.500 14.500A9 9 0 0 1 9.500 3.500a9 9 0 1 0 11 11z" fill={c} />;
    case 'infinity': return line('M12 12c-2-3-3.500-4.500-5.500-4.500a4.500 4.500 0 0 0 0 9C8.500 16.500 10 15 12 12s3.500-4.500 5.500-4.500a4.500 4.500 0 0 1 0 9C15.500 16.500 14 15 12 12z', 2.600);
    case 'pencil': return <><Path d="M3 21l1.200-5.200L16 4c1-1 2.600-1 3.600 0l.4.400c1 1 1 2.600 0 3.600L8.200 19.800z" fill={c} /><Path d="M14.500 5.500l4 4" stroke={w} strokeWidth={1.600} /></>;
    case 'list': return line('M8.500 6H21M8.500 12H21M8.500 18H21M3.500 6h.01M3.500 12h.01M3.500 18h.01', 2.800);
  }
}
