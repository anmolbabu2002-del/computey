import { useStore } from '../store';

export const light = {
  dark: false,
  bg: '#FFFFFF', card: '#FFFFFF', soft: '#F2F6F5', line: '#DFE7E5', lineDeep: '#CBD6D3',
  ink: '#22323B', sub: '#64757E', faint: '#A7B4BA',
  primary: '#12A862', primaryEdge: '#0C7F49', primarySoft: '#DBF7E8', primaryInk: '#0B7443',
  bad: '#EC4247', badEdge: '#B82B32', badSoft: '#FFE2E1', badInk: '#C12C33',
  gold: '#FFC21A', goldEdge: '#D99700', goldSoft: '#FFF3CC', goldInk: '#A36B00',
  orange: '#FF7F1F', orangeSoft: '#FFE9D6', orangeInk: '#C4540A',
  blue: '#1B93E6', blueEdge: '#1170B3', blueSoft: '#DDF0FE', blueInk: '#0E6BAE',
  violet: '#8656F0', violetEdge: '#6538C9', violetSoft: '#ECE4FF', violetInk: '#6236C6',
  pink: '#F0529C', pinkEdge: '#C1357A', pinkSoft: '#FFE1EF',
  teal: '#12B3A6', tealSoft: '#D5F6F2',
  codeBg: '#14252F', codeInk: '#E4F1F4',
};
export type Palette = { [K in keyof typeof light]: K extends 'dark' ? boolean : string };
export const dark: Palette = {
  dark: true,
  bg: '#101D26', card: '#182934', soft: '#1D303C', line: '#2C4350', lineDeep: '#223642',
  ink: '#EDF5F7', sub: '#9CB1BC', faint: '#5F7885',
  primary: '#17B56C', primaryEdge: '#0D8650', primarySoft: '#143B2E', primaryInk: '#5FE3A4',
  bad: '#F2555A', badEdge: '#B82F36', badSoft: '#442329', badInk: '#FF9094',
  gold: '#FFC83A', goldEdge: '#CC9010', goldSoft: '#43371A', goldInk: '#FFD567',
  orange: '#FF8F3A', orangeSoft: '#452D1C', orangeInk: '#FFB178',
  blue: '#2FA3F2', blueEdge: '#1A76B8', blueSoft: '#163548', blueInk: '#7CC8FF',
  violet: '#9A70F7', violetEdge: '#6E45CE', violetSoft: '#2F2A4F', violetInk: '#C3A9FF',
  pink: '#F5679F', pinkEdge: '#BE3E74', pinkSoft: '#45253A',
  teal: '#1FC4B6', tealSoft: '#143C40',
  codeBg: '#0B161D', codeInk: '#E4F1F4',
};

export function useTheme(): Palette {
  return useStore(s => s.settings.dark) ? dark : light;
}

export const F = {
  h: 'Fredoka_600SemiBold', hm: 'Fredoka_500Medium',
  r: 'Nunito_600SemiBold', b: 'Nunito_700Bold', x: 'Nunito_800ExtraBold',
  m: 'JetBrainsMono_500Medium', mb: 'JetBrainsMono_700Bold', s: 'ComputeySigns',
} as const;

/** Darken (amt<0) or lighten (amt>0) a hex colour. */
export function shade(hex: string, amt: number): string {
  if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  const p = (v: number) => f(v).toString(16).padStart(2, '0');
  return '#' + p((n >> 16) & 255) + p((n >> 8) & 255) + p(n & 255);
}
/** Blend two hex colours, k in [0,1]. */
export function blend(a: string, b: string, k: number): string {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const c = (s: number) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k).toString(16).padStart(2, '0');
  return '#' + c(16) + c(8) + c(0);
}
export const SERIES = ['#1B93E6', '#FF7F1F', '#12A862', '#8656F0', '#F0529C', '#D99700'];
