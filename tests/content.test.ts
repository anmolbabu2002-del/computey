/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONCEPT, CONCEPTS, LESSONS, WORLDS } from '../src/content';
import type { Step, Visual } from '../src/content/dsl';
import { GENS } from '../src/content/gens';
import { defQuestion } from '../src/engine/session';
import { rngOf } from '../src/engine/util';
import { solve } from './solve';

// Rich.tsx imports react-native, so the formula parser is loaded from its source text.
import { parseFx } from '../src/ui/fx';


const only = process.env.WORLD, lessons = LESSONS.filter(l => !only || l.world === only), bad: string[] = [];
const say = (id: string, m: string) => bad.push(`${id}: ${m}`);
const uniq = (a: string[]) => new Set(a.map(x => x.trim().toLowerCase())).size === a.length;
const text = (id: string, s: string, max: number, what: string) => {
  if (typeof s !== 'string' || !s.trim()) return say(id, `${what} is empty`);
  if (s.length > max) say(id, `${what} is ${s.length} chars (max ${max}): ${s.slice(0, 50)}…`);
  if ((s.replace(/`[^`]*`/g, '').match(/\*\*/g)?.length ?? 0) % 2) say(id, `${what} has an unbalanced **`);
  if ((s.match(/`/g)?.length ?? 0) % 2) say(id, `${what} has an unbalanced backtick`);
  if (/undefined|NaN(?! )|\[object/.test(s) && !/`[^`]*NaN/.test(s) && !/NaN/.test(s)) say(id, `${what} looks broken`);
  if (/ {2}|\s[,.!](\s|$)/.test(s.replace(/`[^`]*`/g, 'x')) && what !== 'code') say(id, `${what} has odd spacing: ${s.slice(0, 60)}`);
};
const src = (id: string, s: string, w = 38) => s.split('\n').forEach((l, i) => { if (l.length > w) say(id, `code line ${i + 1} is ${l.length} wide: ${l}`); });
const fx = (id: string, f: string) => {
  let d = 0; for (const c of f) { if (c === '{') d++; if (c === '}') d--; } if (d) say(id, `formula braces: ${f}`);
  try { if (/undefined/.test(JSON.stringify(parseFx(f)))) say(id, `formula: ${f}`); } catch (e) { say(id, String((e as Error).message)); }
};
function vis(id: string, v?: Visual) {
  if (!v) return;
  if (v.t === 'fx') { fx(id, v.f); if (v.f.length > 120) say(id, 'formula too long'); }
  if (v.t === 'code') { src(id, v.src); if (v.out) src(id, v.out, 40); }
  if (v.t === 'table') { v.rows.forEach(r => { if (r.length !== v.head.length) say(id, 'table row length'); }); if (v.head.length > 6) say(id, 'table too wide'); }
  if (v.t === 'heat') { const n = v.m[0].length; if (v.m.some(r => r.length !== n) || (v.c && v.c.length !== n) || (v.r && v.r.length !== v.m.length)) say(id, 'heat shape'); }
  if (v.t === 'pix' && v.g.some(r => r.length !== v.g[0].length)) say(id, 'pix shape');
  if (v.t === 'mats') v.items.forEach(m => { if (typeof m !== 'string' && m.some(r => r.length !== m[0].length)) say(id, 'matrix shape'); });
  if (v.t === 'flow' && (v.items.length < 2 || v.items.length > 7)) say(id, 'flow length');
  if (v.t === 'bars' && v.rows.length > 7) say(id, 'too many bars');
  if (v.t === 'plot') { v.f?.forEach(f => { const y = f((v.x[0] + v.x[1]) / 2 + .013); if (typeof y !== 'number') say(id, 'plot function'); }); v.pts?.forEach(p => { if (p[0] < v.x[0] || p[0] > v.x[1] || p[1] < v.y[0] || p[1] > v.y[1]) say(id, `point ${p} outside plot`); }); }
  if (v.t === 'scene') {
    const p = v.p; if (p.fx) fx(id, p.fx);
    if (v.s === 'arrows') p.v.forEach((q: any) => { const pts = [[q[0], q[1]], [q[4] ?? 0, q[5] ?? 0]]; if (pts.some(([x, y]) => x < p.x[0] || x > p.x[1] || y < p.y[0] || y > p.y[1])) say(id, 'arrow leaves the picture'); });
    if (v.s === 'attn' && (p.w.length !== p.to.length || p.to[p.at] !== 0 || Math.abs(p.to.reduce((a: number, b: number) => a + b, 0) - 1) > .011)) say(id, 'attention weights must match the words and add up to 1');
    if (v.s === 'type') p.seq.forEach(([w, c]: any) => { if (c[0][0] !== w || c.some((x: any, i: number) => i && x[1] > c[i - 1][1]) || c.reduce((a: number, x: any) => a + x[1], 0) > 1) say(id, 'greedy text must take the likeliest word'); });
    if (v.s === 'region') p.pts.forEach((q: number[]) => { if (Math.abs(q[0]) > 1 || Math.abs(q[1]) > .7) say(id, 'point outside region'); });
    if (['nline'].includes(v.s)) p.marks.forEach((m: any) => { if (m[0] < p.min || m[0] > p.max) say(id, 'mark off the line'); });
  }
  if (v.t === 'graph') v.edges.forEach(e => { if (!v.nodes[e[0]] || !v.nodes[e[1]]) say(id, 'graph edge'); });
  if (v.t === 'cmp') [v.a, v.b].forEach(x => { if (x[1].length > 5) say(id, 'cmp too long'); x[1].forEach(y => text(id, y, 70, 'cmp line')); });
}
function check(s: Step) {
  const id = s.id!;
  if (s.c && !CONCEPT[s.c]) say(id, `unknown idea ${s.c}`);
  if ('v' in s) vis(id, s.v);
  if ('why' in s) text(id, s.why, 260, 'why');
  if ('q' in s && s.q !== undefined) text(id, s.q, 270, 'question');
  if (s.k === 'learn') { text(id, s.title, 40, 'title'); text(id, s.body, 460, 'body'); if (s.def) text(id, s.def, 125, 'def'); }
  if (s.k === 'mc') { if (s.a.length < 2 || s.a.length > 5) say(id, 'option count'); if (!uniq(s.a)) say(id, 'duplicate options'); s.a.forEach(a => text(id, a, 95, 'option')); if (s.a.length > 2 && s.a[0].length > 34 && s.a.slice(1).every(a => a.length < s.a[0].length * .5)) say(id, `right answer stands out by length: ${s.a[0]}`); }
  if (s.k === 'multi') { if (s.yes.length < 2 || !s.no.length || s.yes.length + s.no.length > 6) say(id, 'multi counts'); if (!uniq([...s.yes, ...s.no])) say(id, 'duplicate options'); [...s.yes, ...s.no].forEach(a => text(id, a, 80, 'option')); }
  if (s.k === 'fill' || s.k === 'code') { const raw = s.k === 'fill' ? s.q : s.src, w = [...raw.matchAll(/\[\[(.*?)\]\]/g)].map(m => m[1]); if (!w.length) say(id, 'no blanks'); if (w.length > 4) say(id, 'too many blanks'); const all = [...new Set(w), ...s.no]; if (!uniq(all) && s.k === 'fill') say(id, 'duplicate tokens: ' + all); if (new Set(all).size !== all.length) say(id, 'duplicate tokens: ' + all); if (!s.no.length) say(id, 'no distractors'); all.forEach(t => { if (t.length > 24) say(id, `token too long: ${t}`); }); if (s.k === 'code') src(id, raw.replace(/\[\[|\]\]/g, '')); }
  if (s.k === 'num') { if (!Number.isFinite(s.a)) say(id, 'answer'); if (Math.abs(s.a) > 1e7) say(id, 'answer too large to type'); if (String(s.a).length > 9 && !s.tol) say(id, 'needs a tolerance'); }
  if (s.k === 'match') { if (s.pairs.length < 3 || s.pairs.length > 5) say(id, 'pair count'); if (!uniq(s.pairs.map(p => p[0])) || !uniq(s.pairs.map(p => p[1]))) say(id, 'duplicate pair side'); s.pairs.flat().forEach(x => text(id, x, 48, 'pair')); }
  if (s.k === 'order') { if (s.items.length < 3 || s.items.length > 6 || !uniq(s.items)) say(id, 'order items'); s.items.forEach(x => text(id, x, 70, 'order item')); }
  if (s.k === 'sort') { const g = Object.entries(s.groups), all = g.flatMap(x => x[1]); if (g.length < 2 || g.length > 3 || all.length > 8 || all.length < 3 || g.some(x => !x[1].length)) say(id, 'sort groups'); if (!uniq(all)) say(id, 'duplicate items'); all.forEach(x => text(id, x, 46, 'sort item')); g.forEach(x => text(id, x[0], 24, 'group name')); }
  if (s.k === 'bug') { const l = s.src.split('\n'); if (!l[s.line - 1]?.trim()) say(id, 'bug line'); src(id, s.src, 36); }
  if (s.k === 'gen' && !GENS[s.g]) say(id, `unknown generator ${s.g}`);
  if (s.k === 'lab') { const r = solve(s.id2, s.p); if (r !== true) say(id, `lab ${s.id2}: ${r}`); }
}
test('every step is well formed', () => {
  for (const l of lessons) { text(l.id, l.name, 34, 'lesson name'); text(l.id, l.goal, 90, 'lesson goal'); const q = l.steps.filter(s => s.k !== 'learn').length; if (q < 3) say(l.id, `only ${q} exercises`); if (l.steps.length < 5 || l.steps.length > 14) say(l.id, `${l.steps.length} steps`); if (!l.concepts.length) say(l.id, 'no concept'); if (l.steps[l.steps.length - 1].k === 'learn') say(l.id, 'ends without practice'); for (let i = 2; i < l.steps.length; i++) if (l.steps.slice(i - 2, i + 1).every(s => s.k === 'learn')) say(l.steps[i].id!, 'three cards in a row'); l.steps.forEach(check); }
  assert.deepEqual(bad.splice(0), []);
});
test('ids are unique', () => {
  const seen = new Map<string, string>(), dup: string[] = [];
  for (const l of LESSONS) for (const c of l.concepts) { if (seen.has(c)) dup.push(`${c}: ${seen.get(c)} and ${l.id}`); seen.set(c, l.id); }
  assert.deepEqual(dup, []); assert.equal(new Set(LESSONS.map(l => l.id)).size, LESSONS.length); assert.equal(new Set(WORLDS.map(w => w.id)).size, WORLDS.length); assert.equal(new Set(WORLDS.map(w => w.boss)).size, WORLDS.length);
});
test('every idea can be tested again later', () => {
  const lonely = CONCEPTS.filter(c => (!only || c.world === only) && !(c.qs.length + c.gens.length)).map(c => c.id); assert.deepEqual(lonely, []);
  for (const c of CONCEPTS) { const q = defQuestion(c, rngOf(3)) as any; assert.ok(q, c.id); }
});
test('generated questions are valid across many seeds', () => {
  for (const g in GENS) for (let i = 0; i < 150; i++) { const s = { ...GENS[g](rngOf(i * 7919 + 1)), id: `${g}@${i}` } as Step; check(s); } assert.deepEqual([...new Set(bad.splice(0).map(x => x.replace(/@\d+/, '')))], []);
});
