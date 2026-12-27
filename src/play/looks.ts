/** Colour worlds for lessons. `f` is what the frame needs, the rest is for the game itself. */
export type Th = { f: { bg: string; dark: boolean; bar: string }; ink: string; hi: string; card: string; on: string; main: string; pale: string };
const lt = (bg: string, ink: string, hi: string, main: string, pale: string): Th => ({ f: { bg, dark: false, bar: hi }, ink, hi, card: '#FFFFFF', on: ink, main, pale });
const dk = (bg: string, hi: string, card: string, main: string, pale: string): Th => ({ f: { bg, dark: true, bar: hi }, ink: '#F3F6FF', hi, card, on: '#FFFFFF', main, pale });
export const TH = {
  sea: lt('#DDF0F7', '#0E3A52', '#C8321F', '#2F7DE1', '#BFE0EE'), sand: lt('#F9EBCF', '#4A2F12', '#C8321F', '#C96A12', '#EFD9AE'), mint: lt('#DBF1E3', '#123B2A', '#0B7A50', '#0B8A5B', '#BCE3CC'), rose: lt('#FCE2E8', '#5A1F36', '#D0342C', '#C23B6B', '#F6C6D2'),
  lilac: lt('#ECE4FA', '#33205C', '#8B3FC4', '#7A4BD8', '#D6C7F2'), sky: lt('#E2EBFB', '#1C2B4A', '#D0342C', '#3B62D6', '#C4D4F4'), peach: lt('#FDE3D2', '#5A2A16', '#C8321F', '#D9571E', '#F7C9AE'), lemon: lt('#FBF3C4', '#4A3C08', '#B5540A', '#A66A00', '#EFE096'),
  steel: lt('#E3E9EC', '#22333B', '#C8321F', '#40616F', '#C8D4DA'), leaf: lt('#E9F3D3', '#2E3A1C', '#C8321F', '#4E8A1E', '#D2E5AE'),
  night: dk('#161D3F', '#FFD23F', '#2C3870', '#5B6CF0', '#222C5C'), deep: dk('#0F2F3F', '#5BE0C0', '#1D4D63', '#1E8FA8', '#173F53'), plum: dk('#2A1740', '#FFB03A', '#472B69', '#9A5BE0', '#371F55'), coal: dk('#1E2429', '#7BE07B', '#343E46', '#2E9E5B', '#29323A'), wine: dk('#3A1526', '#FFC24A', '#5E2640', '#D14B7A', '#4B1C32'), pine: dk('#12322A', '#FFD75E', '#1F5143', '#2BA06F', '#194339'),
} satisfies Record<string, Th>;
