import React from 'react';
import { Pressable, View } from 'react-native';
import { T } from '../kit';

/* Small parts for the world of rewards: a centred button, a row of arrow keys, and a grid that knows its cells. */
export const Tap = ({ x, y, w, h, id, label, on, bg = '#fff', r = 14, dis, edge = '#0002', o = 1, line, z, children }: { x: number; y: number; w: number; h: number; id: string; label: string; on: () => void; bg?: string; r?: number; dis?: boolean; edge?: string; o?: number; line?: string; z?: number; children?: React.ReactNode }) => (
  <Pressable testID={id} accessibilityRole="button" accessibilityLabel={label} disabled={dis} onPress={on} style={({ pressed }) => ({ position: 'absolute', left: x - w / 2, top: y - h / 2 + (pressed && edge !== 'none' ? 2 : 0), width: w, height: h, borderRadius: r, backgroundColor: bg, borderWidth: line ? 4 : 0, borderBottomWidth: line ? 4 : edge === 'none' ? 0 : 5, borderColor: line ?? edge, alignItems: 'center', justifyContent: 'center', opacity: o, zIndex: z })}>{children}</Pressable>
);
export const D4 = [[0, -1], [0, 1], [-1, 0], [1, 0]] as const, AR = ['↑', '↓', '←', '→'], DN = ['up', 'down', 'left', 'right'];
/** Four arrow keys in one row at the bottom of the board. */
export const Keys4 = ({ W, H, f, bg, c = '#fff', dis }: { W: number; H: number; f: (i: number) => void; bg: string; c?: string; dis?: boolean }) => <>{[2, 0, 1, 3].map((d, i) => <Tap key={d} x={W * (.14 + i * .24)} y={H - (H < 600 ? 44 : 58)} w={W * .215} h={H < 600 ? 58 : 72} id={'go-' + DN[d]} label={DN[d]} on={() => f(d)} bg={bg} r={18} dis={dis}><T w="h" s={28} c={c}>{AR[d]}</T></Tap>)}</>;
/** Plain square cells. `bg` paints a cell, `put` fills it. */
export const Cells = ({ x, y, c, n, m, bg, put, gap = 3, r = 8, tap, id = 'cell' }: { x: number; y: number; c: number; n: number; m: number; bg: (i: number, j: number) => string; put?: (i: number, j: number) => React.ReactNode; gap?: number; r?: number; tap?: (i: number, j: number) => void; id?: string }) => <>{Array.from({ length: n * m }, (_, k) => { const i = k % n, j = Math.floor(k / n), st = { position: 'absolute' as const, left: x + i * c + gap / 2, top: y + j * c + gap / 2, width: c - gap, height: c - gap, borderRadius: r, backgroundColor: bg(i, j), alignItems: 'center' as const, justifyContent: 'center' as const }; return tap ? <Pressable key={k} testID={`${id}-${i}-${j}`} accessibilityRole="button" accessibilityLabel={`column ${i + 1}, row ${j + 1}`} onPress={() => tap(i, j)} style={st}>{put?.(i, j)}</Pressable> : <View key={k} style={st}>{put?.(i, j)}</View>; })}</>;
export const rnd = (seed: number) => { let s = seed * 7919 + 17; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; };
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r() * .9999)) * Math.cos(6.283 * r());
/** A little grid world that is really solved: V by value iteration, Q for every field and direction. Rewards are paid on arrival; those fields end the game. */
export type World = { n: number; m: number; wall: number[]; pay: Record<number, number>; y: number };
export const go4 = (w: World, k: number, d: number) => { const x = k % w.n + D4[d][0], y = Math.floor(k / w.n) + D4[d][1], j = y * w.n + x; return x < 0 || y < 0 || x >= w.n || y >= w.m || w.wall.includes(j) ? k : j; };
export const q4 = (w: World, V: number[], k: number) => [0, 1, 2, 3].map(d => { const j = go4(w, k, d); return (w.pay[j] ?? 0) + (j in w.pay ? 0 : w.y * V[j]); });
export const sweep = (w: World, V: number[]) => V.map((_, k) => (k in w.pay || w.wall.includes(k) ? 0 : Math.max(...q4(w, V, k))));
export const solve = (w: World) => { let V: number[] = Array(w.n * w.m).fill(0); for (let i = 0; i < 60; i++) V = sweep(w, V); return V; };
