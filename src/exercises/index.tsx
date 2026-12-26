import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import type { Step } from '../content/dsl';
import { F, SERIES, useTheme } from '../theme';
import { buzz, sfx } from '../audio';
import { Icon } from '../ui/Icon';
import { Pop, Row, T, Tile, Tone } from '../ui/kit';
import { Rich } from '../ui/Rich';
import { CodeLine, Vis, codeSize, useW } from '../visuals';
import { fmt, rngOf, shuffle } from '../engine/util';
import { Pad, parseNum } from '../ui/Pad';
import { Lab } from '../labs';
import { CodeBox, Console, KeyRow, TopBar, sizeFor, useEditor } from '../editor/Editor';
import { answers, gradeHoles, holes, solution, unfilled } from '../editor/grade';
import { run } from '../py/run';

export type Report = { ready: boolean; ok: boolean; auto?: boolean };
export type ExProps<K extends Step['k'] = Step['k']> = { step: Extract<Step, { k: K }>; seed: number; locked: boolean; report: (r: Report) => void; color: string; help?: number; onSkip?: () => void; onShown?: () => void };

const ASK: Record<string, string> = { mc: 'Pick the best answer', multi: 'Select all that apply', tf: 'True or false?', fill: 'Fill in the blanks', num: 'Work it out', match: 'Match the pairs', order: 'Tap in the right order', sort: 'Sort them out', code: 'Write the missing code', bug: 'Find the buggy line', lab: 'Hands-on lab' };

export function Exercise(p: ExProps & { flash?: boolean; retry?: boolean; topic?: string | null }) {
  const th = useTheme(), s = p.step;
  if (s.k === 'learn') return <Learn step={s} color={p.color} />;
  const tag = p.retry ? [(p.help ?? 1) > 1 ? 'One more, nice and easy' : 'Second chance', th.orangeInk, 'refresh'] as const : p.flash ? ['Flashback', th.violetInk, 'brain'] as const : s.k === 'lab' ? ['Hands-on lab', th.blueInk, 'flask'] as const : [ASK[s.k], th.sub, null] as const;
  const q = 'q' in s ? s.q : undefined;
  return (
    <View style={{ gap: 16, flexGrow: 1 }}>
      <Row g={6}>{tag[2] && <Icon n={tag[2]} s={17} c={tag[1]} c2={th.bg} />}<T w="x" s={14} c={tag[1]}>{tag[0]}</T>{p.topic && <View style={{ marginLeft: 4, flexShrink: 1, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 9, backgroundColor: th.soft }}><T w="b" s={13} c={th.sub} n={1}>{p.topic}</T></View>}</Row>
      {s.k !== 'fill' && q && <Rich s={q} size={20} bold={th.blueInk} style={{ lineHeight: 28 }} />}
      {'v' in s && s.v && <Vis v={s.v} color={p.color} />}
      {!!p.help && !p.locked && 'why' in s && s.k !== 'lab' && <Hint s={s.why} />}
      <Body {...p} />
    </View>
  );
}
/** On a second try, the explanation is one tap away. */
function Hint({ s }: { s: string }) {
  const th = useTheme(), [on, setOn] = useState(false);
  return on ? <Pop from="up"><View style={{ borderRadius: 16, backgroundColor: th.goldSoft, padding: 13, flexDirection: 'row', gap: 10 }}><Icon n="bulb" s={22} c={th.gold} /><View style={{ flex: 1 }}><Rich s={s} size={15.5} c={th.dark ? th.goldInk : '#6B4700'} /></View></View></Pop> : <Pressable testID="hint" accessibilityRole="button" onPress={() => { sfx('select'); setOn(true); }} style={{ alignSelf: 'flex-start', minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon n="bulb" s={20} c={th.gold} /><T w="h" s={15.5} c={th.goldInk}>Need a hint?</T></Pressable>;
}
function Body(p: ExProps) {
  switch (p.step.k) {
    case 'mc': return <Choice {...(p as ExProps<'mc'>)} />;
    case 'multi': return <Multi {...(p as ExProps<'multi'>)} />;
    case 'tf': return <TF {...(p as ExProps<'tf'>)} />;
    case 'fill': return <Fill {...(p as ExProps<'fill'>)} />;
    case 'num': return <Num {...(p as ExProps<'num'>)} />;
    case 'match': return <Match {...(p as ExProps<'match'>)} />;
    case 'order': return <Order {...(p as ExProps<'order'>)} />;
    case 'sort': return <Sort {...(p as ExProps<'sort'>)} />;
    case 'code': return <CodeFill {...(p as ExProps<'code'>)} />;
    case 'bug': return <Bug {...(p as ExProps<'bug'>)} />;
    case 'lab': return <Lab id={p.step.id2} p={p.step.p} seed={p.seed} locked={p.locked} report={p.report} color={p.color} hint={p.help ? p.step.why : undefined} onSkip={p.onSkip} onShown={p.onShown} />;
    default: return null;
  }
}

function Learn({ step: s, color }: { step: Extract<Step, { k: 'learn' }>; color: string }) {
  const th = useTheme(), sw = useWindowDimensions().width;
  return (
    <View style={{ gap: 18, flexGrow: 1 }}>
      <View>{s.term && <Row g={5} style={{ marginBottom: 3 }}><Icon n="spark" s={16} c={th.goldInk} /><T w="x" s={14} c={th.goldInk}>New idea</T></Row>}<T w="h" s={Math.min(29, (sw - 44) / (Math.max(...s.title.split(/[\s–-]/).map(x => x.length)) * .565))} style={{ lineHeight: 35 }}>{s.title}</T></View>
      {s.v && <Vis v={s.v} color={color} />}
      {s.body.split('\n\n').map((b, i) => <Pop key={i} d={120 + i * 110} from="up"><Rich s={b} size={18} bold={th.primaryInk} /></Pop>)}
      {s.def && <Pop d={330} from="up"><View style={{ borderRadius: 16, backgroundColor: th.goldSoft, padding: 14, flexDirection: 'row', gap: 10 }}><Icon n="bulb" s={24} c={th.gold} /><View style={{ flex: 1 }}><Rich s={s.def} size={16} c={th.dark ? th.goldInk : '#6B4700'} /></View></View></Pop>}
    </View>
  );
}

const toneOf = (picked: boolean, right: boolean, locked: boolean): Tone => (!locked ? (picked ? 'on' : 'idle') : right && picked ? 'good' : picked ? 'bad' : right ? 'good' : 'dim');

function Choice({ step: s, seed, locked, report }: ExProps<'mc'>) {
  const th = useTheme(), opts = useMemo(() => shuffle(s.a.map((x, i) => ({ x, ok: i === 0 })), rngOf(seed)), [s, seed]), [sel, setSel] = useState(-1);
  const grid = opts.length === 4 && opts.every(o => o.x.length <= 13), mono = s.v?.t === 'code' && opts.every(o => o.x.length < 34 && !/[a-z]{2,} [a-z]{2,} [a-z]{2,}/i.test(o.x));
  return (
    <View style={{ gap: 11, flexDirection: grid ? 'row' : 'column', flexWrap: grid ? 'wrap' : 'nowrap', marginTop: 'auto' }}>
      {opts.map((o, i) => { const tone = toneOf(sel === i, o.ok, locked); return (
        <Pop key={i} d={i * 55} from="up" style={grid ? { width: '48%', flexGrow: 1 } : undefined}>
          <Tile testID={o.ok ? 'opt-right' : 'opt'} label={o.x} tone={tone} disabled={locked} center={grid} onPress={() => { setSel(i); sfx('select'); report({ ready: true, ok: o.ok }); }}>
            <Row g={11}>{!grid && <View style={{ width: 27, height: 27, borderRadius: 9, borderWidth: 2, borderColor: tone === 'idle' || tone === 'dim' ? th.line : tone === 'on' ? th.blue : tone === 'good' ? th.primary : th.bad, alignItems: 'center', justifyContent: 'center' }}>{tone === 'good' ? <Icon n="check" s={16} c={th.primary} /> : tone === 'bad' ? <Icon n="cross" s={14} c={th.bad} /> : <T w="x" s={13} c={tone === 'on' ? th.blueInk : th.faint}>{i + 1}</T>}</View>}
              {mono ? <Text style={{ fontFamily: F.mb, fontSize: 15.5, lineHeight: 23, color: th.ink, flexShrink: 1 }}>{o.x}</Text> : <Rich s={o.x} size={grid ? 18 : 16.5} style={{ flexShrink: 1, fontFamily: F.b }} align={grid ? 'center' : 'left'} />}</Row>
          </Tile>
        </Pop>); })}
    </View>
  );
}
function Multi({ step: s, seed, locked, report }: ExProps<'multi'>) {
  const th = useTheme(), opts = useMemo(() => shuffle([...s.yes.map(x => ({ x, ok: true })), ...s.no.map(x => ({ x, ok: false }))], rngOf(seed)), [s, seed]), [sel, setSel] = useState<number[]>([]);
  const tap = (i: number) => { const n = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]; setSel(n); sfx('select'); report({ ready: n.length > 0, ok: opts.every((o, j) => o.ok === n.includes(j)) }); };
  return <View style={{ gap: 10, marginTop: 'auto' }}>{opts.map((o, i) => { const on = sel.includes(i), tone = locked ? (o.ok ? 'good' : on ? 'bad' : 'dim') : on ? 'on' : 'idle'; return (
    <Pop key={i} d={i * 45} from="up"><Tile testID={o.ok ? 'opt-right' : 'opt'} label={o.x} tone={tone} disabled={locked} onPress={() => tap(i)} pad={13}><Row g={11}>
      <View style={{ width: 25, height: 25, borderRadius: 8, borderWidth: 2.5, borderColor: tone === 'bad' ? th.bad : on ? (locked ? th.primary : th.blue) : th.faint, backgroundColor: on ? (tone === 'bad' ? th.bad : locked ? th.primary : th.blue) : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on && <Icon n={tone === 'bad' ? 'cross' : 'check'} s={15} c="#fff" />}</View>
      <Rich s={o.x} size={16.5} style={{ flexShrink: 1, fontFamily: F.b }} /></Row></Tile></Pop>); })}</View>;
}
function TF({ step: s, locked, report }: ExProps<'tf'>) {
  const th = useTheme(), [sel, setSel] = useState<boolean | null>(null);
  return <Row g={12} style={{ marginTop: 'auto', alignItems: 'stretch' }}>{[true, false].map(v => <Tile key={String(v)} testID={v === s.a ? 'opt-right' : 'opt'} label={v ? 'True' : 'False'} style={{ flex: 1 }} center pad={22} tone={toneOf(sel === v, v === s.a, locked)} disabled={locked} onPress={() => { setSel(v); sfx('select'); report({ ready: true, ok: v === s.a }); }}><Icon n={v ? 'check' : 'cross'} s={36} c={v ? th.primary : th.bad} /><T w="h" s={19} style={{ marginTop: 6 }}>{v ? 'True' : 'False'}</T></Tile>)}</Row>;
}

/** Tokens the learner drops into blanks; shared by sentences and code. */
function useBlanks(src: string, no: string[], seed: number, locked: boolean, report: ExProps['report']) {
  const parts = useMemo(() => src.split(/(\[\[.*?\]\])/g), [src]), want = parts.filter(p => p.startsWith('[[')).map(p => p.slice(2, -2));
  const bank = useMemo(() => shuffle([...want, ...no], rngOf(seed)), [src, seed]), [put, setPut] = useState<(number | null)[]>(want.map(() => null));
  const upd = (n: (number | null)[]) => { setPut(n); report({ ready: n.every(x => x !== null), ok: n.every((x, i) => x !== null && bank[x] === want[i]) }); };
  return { parts, want, bank, put, drop: (b: number) => { const i = put.indexOf(null); if (i < 0 || locked) return; sfx('select'); buzz('pick'); upd(put.map((x, j) => (j === i ? b : x))); }, lift: (i: number) => { if (locked || put[i] === null) return; sfx('tap'); upd(put.map((x, j) => (j === i ? null : x))); } };
}
function Bank({ bank, put, drop, mono, locked }: { bank: string[]; put: (number | null)[]; drop: (i: number) => void; mono?: boolean; locked: boolean }) {
  const th = useTheme();
  return <Row g={10} wrap style={{ justifyContent: 'center', marginTop: 'auto', paddingTop: 12 }}>{bank.map((w, i) => { const used = put.includes(i); return <Tile key={i} testID={'tok-' + w} label={w} pad={13} disabled={used || locked} onPress={() => drop(i)} style={{ opacity: used ? .18 : 1 }}>{mono ? <Text style={{ fontFamily: F.mb, fontSize: 15.5, lineHeight: 21, color: th.ink }}>{w}</Text> : <T w="b" s={17}>{w}</T>}</Tile>; })}</Row>;
}
function Fill({ step: s, seed, locked, report }: ExProps<'fill'>) {
  const th = useTheme(), b = useBlanks(s.q, s.no, seed, locked, report); let k = -1;
  return (
    <><View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: 9, columnGap: 5 }}>
      {b.parts.flatMap((p, pi) => {
        if (!p.startsWith('[[')) return p.split(/ +/).filter(Boolean).map((w, j) => <Rich key={pi + '.' + j} s={w} size={20} bold={th.blueInk} />);
        k++; const i = k, v = b.put[i], ok = v !== null && b.bank[v] === b.want[i];
        return [<Pressable key={pi} accessibilityRole="button" accessibilityLabel={v === null ? 'empty blank' : b.bank[v]} onPress={() => b.lift(i)} style={{ minWidth: 66, minHeight: 38, borderBottomWidth: 3, borderColor: locked ? (ok ? th.primary : th.bad) : v === null ? th.faint : th.blue, borderRadius: 9, backgroundColor: v === null ? th.soft : locked ? (ok ? th.primarySoft : th.badSoft) : th.blueSoft, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 }}><T w="x" s={18} c={locked ? (ok ? th.primaryInk : th.badInk) : th.blueInk}>{v === null ? ' ' : b.bank[v]}</T></Pressable>];
      })}
    </View>
      {locked && !b.put.every((v, i) => v !== null && b.bank[v] === b.want[i]) && <T w="b" s={16} c={th.primaryInk}>Answer: {b.want.join(', ')}</T>}
      <Bank {...b} locked={locked} /></>
  );
}
/** A gap in real code: you type into the editor, and the finished program decides whether it's right. */
function CodeFill({ step: s, seed, locked, report, help = 0 }: ExProps<'code'>) {
  const th = useTheme(), w = useW(), want = useMemo(() => answers(s.src), [s]), sol = useMemo(() => solution(s.src), [s]), [t, setT] = useState(() => holes(s.src)), size = sizeFor(sol, w - 4), small = useWindowDimensions().height < 700, ed = useEditor(holes(s.src), n => { setT(n); report({ ready: !unfilled(n) && n.trim().length > 0, ok: gradeHoles(s.src, s.no, n) }); });
  const picks = useMemo(() => (help > 0 ? shuffle([...new Set([...want, ...s.no])], rngOf(seed)) : []), [s, help, seed]), good = locked && gradeHoles(s.src, s.no, t), ran = useMemo(() => { if (!locked) return null; const r = run(sol, { ms: 900 }); return r.err || !r.out.trim() ? null : r.out; }, [locked, sol]);
  useEffect(() => { if (locked) ed.blur(); }, [locked]);
  return (
    <><View style={{ borderRadius: 16, overflow: 'hidden', borderWidth: 2.5, borderColor: locked ? (good ? th.primary : th.bad) : ed.on ? th.blue : th.line, backgroundColor: th.codeBg }}>{!(ed.on && small) && <TopBar ed={ed} name={/^SELECT|^\[\[SELECT/.test(s.src) ? 'query.sql' : /^(FROM|\[\[FROM\]\]) \S+:/.test(s.src) ? 'Dockerfile' : 'main.py'} w={w - 5} />}<CodeBox ed={ed} w={w - 5} h={Math.max(sol.split('\n').length + 1, 3) * Math.round(size * 1.56) + 18} size={size} ro={locked} />{!locked && <KeyRow ed={ed} w={w - 5} />}</View>
      {!locked && !ed.on && unfilled(t) && <T w="b" s={15} c={th.sub} a="center">Tap the code and type what’s missing.</T>}
      {!locked && picks.length > 0 && <View style={{ gap: 8 }}><T w="x" s={14} c={th.sub}>{help > 1 ? 'Type this:' : 'A little help. These could fit:'}</T><Row g={8} wrap>{picks.map(x => <Tile key={x} testID={'pick-' + x} label={x} pad={10} onPress={() => { sfx('select'); ed.paste(x); }}><Text style={{ fontFamily: F.mb, fontSize: 15, lineHeight: 20, color: th.ink }}>{x}</Text></Tile>)}</Row></View>}
      {locked && !good && <View style={{ borderRadius: 14, backgroundColor: th.primarySoft, padding: 12, gap: 4 }}><T w="x" s={13.5} c={th.primaryInk}>This is what works</T>{sol.split('\n').map((l, i) => <Text key={i} style={{ fontFamily: F.mb, fontSize: size, lineHeight: size * 1.5, color: th.primaryInk }}>{l || ' '}</Text>)}</View>}
      {ran && <View style={{ borderRadius: 14, overflow: 'hidden' }}><Console v={{ out: ran }} w={w} title="It prints" /></View>}</>
  );
}
function Num({ step: s, locked, report }: ExProps<'num'>) {
  const th = useTheme(), [v, setV] = useState(''), tol = s.tol ?? 1e-6, ok = Math.abs(parseNum(v) - s.a) <= tol + 1e-9;
  return (
    <View style={{ gap: 14, marginTop: 'auto' }}>
      <View style={{ alignSelf: 'center', minWidth: 150, borderRadius: 16, borderWidth: 2.5, borderColor: locked ? (ok ? th.primary : th.bad) : v ? th.blue : th.line, backgroundColor: locked ? (ok ? th.primarySoft : th.badSoft) : th.card, paddingHorizontal: 22, paddingVertical: 9, alignItems: 'center' }}><T w="h" s={32} c={v ? th.ink : th.faint}>{v ? v.replace('-', '−') : '?'}{s.unit ? ' ' + s.unit : ''}</T></View>
      {locked && !ok && <T w="x" s={17} a="center" c={th.primaryInk}>Answer: {fmt(s.a, 4)}{s.unit ? ' ' + s.unit : ''}</T>}
      <Pad v={v} dis={locked} set={x => { setV(x); report({ ready: !isNaN(parseNum(x)), ok: Math.abs(parseNum(x) - s.a) <= tol + 1e-9 }); }} />
    </View>
  );
}
function Match({ step: s, seed, locked, report }: ExProps<'match'>) {
  const th = useTheme(), r = useMemo(() => rngOf(seed), [seed]), L = useMemo(() => shuffle(s.pairs.map((_, i) => i), r), [s, seed]), R = useMemo(() => shuffle(s.pairs.map((_, i) => i), r), [s, seed]);
  const [sel, setSel] = useState<[0 | 1, number] | null>(null), [done, setDone] = useState<number[]>([]), [bad, setBad] = useState<[number, number] | null>(null), miss = useRef(0), tm = useRef<any>(null);
  useEffect(() => () => clearTimeout(tm.current), []);
  const tap = (side: 0 | 1, i: number) => {
    if (bad || done.includes(i)) return;
    if (!sel || sel[0] === side) { setSel([side, i]); sfx('select'); return; }
    if (sel[1] === i) { const n = [...done, i]; setDone(n); setSel(null); sfx('match'); buzz('light'); if (n.length === s.pairs.length) report({ ready: true, ok: miss.current <= 1, auto: true }); }
    else { miss.current++; const b: [number, number] = side === 1 ? [sel[1], i] : [i, sel[1]]; setBad(b); setSel(null); buzz('bad'); tm.current = setTimeout(() => setBad(null), 480); }
  };
  const col = (side: 0 | 1, ids: number[]) => <View style={{ flex: side ? 1.25 : 1, gap: 10 }}>{ids.map(i => { const d = done.includes(i), t: Tone = d ? 'good' : bad?.[side] === i ? 'bad' : sel?.[0] === side && sel[1] === i ? 'on' : 'idle'; return <Tile key={i} testID={`m${side}-${i}`} label={s.pairs[i][side]} tone={t} disabled={d || locked} center pad={10} onPress={() => tap(side, i)} style={{ flex: 1, minHeight: 58, opacity: d ? .5 : 1 }}><Rich s={s.pairs[i][side]} size={s.pairs[i][side].length > 34 ? 13.8 : 15.5} align="center" style={{ fontFamily: F.b }} /></Tile>; })}</View>;
  return <Row g={11} style={{ alignItems: 'stretch', marginTop: 'auto' }}>{col(0, L)}{col(1, R)}</Row>;
}
function Order({ step: s, seed, locked, report, help = 0 }: ExProps<'order'>) {
  const th = useTheme(), ids = useMemo(() => { const r = rngOf(seed); let o = shuffle(s.items.map((_, i) => i), r); while (o.every((x, i) => x === i)) o = shuffle(o, r); return o; }, [s, seed]), given = Math.min(help, s.items.length - 2), [seq, setSeq] = useState<number[]>(() => Array.from({ length: given }, (_, i) => i));
  const tap = (i: number) => { if (i < given) return; const n = seq.includes(i) ? seq.filter(x => x !== i) : [...seq, i]; setSeq(n); sfx('select'); report({ ready: n.length === ids.length, ok: n.every((x, j) => x === j) }); };
  return <View style={{ gap: 10, marginTop: 'auto' }}>{ids.map((i, j) => { const at = seq.indexOf(i), t: Tone = locked ? (at === i ? 'good' : 'bad') : at >= 0 ? 'on' : 'idle'; return <Pop key={i} d={j * 50} from="up"><Tile testID={'ord-' + i} label={`${s.items[i]}${at >= 0 ? ', position ' + (at + 1) : ''}`} tone={t} disabled={locked} onPress={() => tap(i)} pad={12}><Row g={12}><View style={{ width: 31, height: 31, borderRadius: 31, borderWidth: at < 0 ? 2.5 : 0, borderColor: th.line, backgroundColor: locked ? (at === i ? th.primary : th.bad) : at >= 0 ? th.blue : 'transparent', alignItems: 'center', justifyContent: 'center' }}><T w="h" s={16} c="#fff">{locked ? i + 1 : at >= 0 ? at + 1 : ' '}</T></View><Rich s={s.items[i]} size={16.5} style={{ flexShrink: 1, fontFamily: F.b }} /></Row></Tile></Pop>; })}</View>;
}
function Sort({ step: s, seed, locked, report, help = 0 }: ExProps<'sort'>) {
  const th = useTheme(), gs = Object.keys(s.groups), all = useMemo(() => shuffle(gs.flatMap((g, gi) => s.groups[g].map(x => ({ x, gi }))), rngOf(seed)), [s, seed]), [put, setPut] = useState<(number | null)[]>(() => all.map((a, i) => (i < all.length * help / 3 ? a.gi : null))), cur = put.indexOf(null);
  const upd = (n: (number | null)[]) => { setPut(n); report({ ready: n.every(x => x !== null), ok: n.every((x, i) => x === all[i].gi) }); };
  return (
    <View style={{ gap: 14, flexGrow: 1 }}>
      <View style={{ minHeight: 78, alignItems: 'center', justifyContent: 'center' }}>{cur >= 0 ? <Pop key={cur}><View testID={'cur-' + all[cur].gi} style={{ borderRadius: 18, borderWidth: 2, borderBottomWidth: 5, borderColor: th.blue, backgroundColor: th.blueSoft, paddingHorizontal: 22, paddingVertical: 14 }}><Rich s={all[cur].x} size={18.5} align="center" style={{ fontFamily: F.x }} /></View></Pop> : <T w="b" s={15} c={th.sub}>{locked ? ' ' : 'All sorted! Tap an item to move it back.'}</T>}</View>
      <Row g={10} style={{ alignItems: 'stretch', marginTop: 'auto' }}>{gs.map((g, gi) => (
        <View key={g} style={{ flex: 1, gap: 8 }}>
          <Tile testID={'grp-' + gi} label={`Put in ${g}`} center pad={10} style={{ minHeight: 60 }} disabled={cur < 0 || locked} onPress={() => { sfx('select'); upd(put.map((x, i) => (i === cur ? gi : x))); }}><T w="h" s={gs.length > 2 ? 14.5 : 16.5} a="center" c={SERIES[gi]}>{g}</T></Tile>
          <View style={{ minHeight: 128, borderRadius: 16, backgroundColor: th.soft, padding: 7, gap: 6 }}>{all.map((a, i) => put[i] === gi && <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Take back ${a.x}`} disabled={locked} onPress={() => { sfx('tap'); upd(put.map((x, j) => (j === i ? null : x))); }}><View style={{ borderRadius: 11, paddingHorizontal: 8, paddingVertical: 7, backgroundColor: locked ? (a.gi === gi ? th.primarySoft : th.badSoft) : th.card, borderWidth: 1.5, borderColor: locked ? (a.gi === gi ? th.primary : th.bad) : th.line }}><Rich s={a.x} size={13.8} align="center" style={{ fontFamily: F.b }} />{locked && a.gi !== gi && <T w="x" s={12} a="center" c={th.badInk}>→ {gs[a.gi]}</T>}</View></Pressable>)}</View>
        </View>))}</Row>
    </View>
  );
}
function Bug({ step: s, seed, locked, report, help = 0 }: ExProps<'bug'>) {
  const th = useTheme(), ls = s.src.split('\n'), [sel, setSel] = useState(-1), maybe = useMemo(() => new Set([s.line - 1, ...shuffle(ls.map((_, i) => i).filter(i => i !== s.line - 1 && ls[i].trim()), rngOf(seed)).slice(0, help > 1 ? 1 : 2)]), [s, seed]);
  return (
    <View style={{ borderRadius: 16, backgroundColor: th.codeBg, paddingVertical: 10, overflow: 'hidden' }}>{ls.map((l, i) => { const on = sel === i, right = i + 1 === s.line; return (
      <Pressable key={i} testID={right ? 'opt-right' : 'opt'} accessibilityRole="button" accessibilityLabel={`Line ${i + 1}: ${l}`} disabled={locked || !l.trim() || (help > 0 && !maybe.has(i))} onPress={() => { setSel(i); sfx('select'); buzz('pick'); report({ ready: true, ok: right }); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, minHeight: 38, opacity: help > 0 && !maybe.has(i) ? .35 : 1, backgroundColor: locked && right ? '#12573A' : on ? (locked ? '#66292E' : '#1E4A66') : 'transparent', borderLeftWidth: 4, borderColor: locked && right ? '#2AD384' : on ? (locked ? '#FF7A7A' : '#7CC8FF') : 'transparent' }}>
        <Text style={{ fontFamily: F.m, fontSize: 12, color: '#5C7A88', width: 16, textAlign: 'right' }}>{i + 1}</Text><View style={{ flexShrink: 1 }}><CodeLine s={l} size={13.6} /></View>
      </Pressable>); })}</View>
  );
}
