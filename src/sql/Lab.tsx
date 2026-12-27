/** The second act of a database lesson: real tables, a real SQL editor, and a guide that compares your answer with the right one. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { buzz, sfx } from '../audio';
import { CodeBox, HOLD, KeyRow, TopBar, useEditor, useKeyboard } from '../editor/Editor';
import { INK } from '../editor/paint';
import { Grid } from '../notebook/Notebook';
import { Burst, type Game, Go } from '../play/kit';
import type { Table } from '../py/kernel';
import { GuideTop, useGuide } from '../studio/Guide';
import { F } from '../theme';
import { Pop, T } from '../ui/kit';
import { type Res, SqlErr, plain, text } from './db';
import { type Asked, type SqlTask, open } from './task';

const TOP = 60;
export const grid = (r: Res): Table => ({ head: r.cols, corner: '', ix: r.rows.slice(0, TOP).map((_, i) => String(i + 1)), rows: r.rows.slice(0, TOP).map(x => x.map(v => (v === null ? 'NULL' : text(v)))), note: '' });
type Seen = { r?: Res; err?: string; at?: number; of?: string; k: number };
export function SqlLab({ g, W, H, task: k, dark }: { g: Game; W: number; H: number; task: SqlTask; dark: boolean }) {
  const root = useRef<React.ComponentRef<typeof View>>(null), kb = useKeyboard(root), db = useMemo(() => open(k), [k]), [low, setLow] = useState(90), [v, setV] = useState<Seen>({ k: 0 }), q = useGuide<Asked>(g, k.c, k.steps, 'sql'), names = useMemo(() => ({ tables: [...db.tabs.values()].map(t => t.n), cols: [...new Set([...db.tabs.values()].flatMap(t => t.cols.map(c => c.n)))] }), [db]);
  const ed = useEditor('', () => setV(o => (o.err ? { ...o, err: undefined } : o)), true, names), h = H - low - kb, tight = h < 330, eh = Math.max(46 + 74, Math.min(tight ? h - 48 - 74 : 210, h * .46)), kr = ed.on ? 48 : 0, rh = h - eh - kr - (q.won ? 84 : 0), bad = v.err && v.at !== undefined && v.at >= 0 ? ed.d.t.slice(0, v.at).split('\n').length : undefined;
  useEffect(() => { if (q.won) ed.blur(); }, [q.won]);
  const go = () => {
    const sql = ed.text().trim(); if (!sql || q.won) return;
    try { const rs = db.exec(sql), r = rs[rs.length - 1]; if (!r) return; setV({ r, k: v.k + 1 }); buzz('light'); if (!q.see({ sql, res: r, db })) sfx('tick'); else if (kb && rh < 120) ed.blur(); }
    catch (e) { if (!(e instanceof SqlErr) && !(e instanceof RangeError)) throw e; const s = e instanceof SqlErr ? plain(e, ed.text(), db) : 'That sentence is too deeply nested.'; setV({ err: s, at: e instanceof SqlErr ? e.at + (ed.text().length - ed.text().trimStart().length) : -1, k: v.k + 1 }); sfx('hit'); buzz('bad'); q.lose(''); }
  };
  const peek = (n: string) => { sfx('tap'); setV({ r: db.one(`SELECT * FROM "${n}" LIMIT 30`), of: n, k: v.k + 1 }); }, show = () => { sfx('whoosh'); ed.load(k.steps[q.at].sol); }, big = v.r && v.r.looked >= 50;
  return <View ref={root} collapsable={false} testID="sqllab" style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}>
    <GuideTop k={q} steps={k.steps} done={k.done} dark={dark} small={kb > 0 || H < 600} tight={kb > 0} onShow={show} onLow={setLow} />
    <View style={{ height: Math.max(0, rh), marginHorizontal: 8, borderTopLeftRadius: 16, borderTopRightRadius: 16, backgroundColor: '#fff', overflow: 'hidden' }}>
      <View style={{ height: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, backgroundColor: '#DCE7EE' }}><Text style={{ fontSize: 16 }}>🗄️</Text><ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'center' }}>{names.tables.map(n => <Pressable key={n} {...HOLD as any} testID={'tab-' + n} accessibilityRole="button" accessibilityLabel={`Look at the table ${n}`} onPress={() => peek(n)} style={{ backgroundColor: v.of === n ? '#1C6FD1' : '#fff', borderRadius: 10, paddingHorizontal: 11, paddingVertical: 4 }}><T w="h" s={14.5} c={v.of === n ? '#fff' : '#22323B'}>{n}</T></Pressable>)}</ScrollView>
        {v.r && !v.of && ['select'].includes(v.r.kind) && <Pop key={v.k} from="scale"><View testID="looked" style={{ backgroundColor: big ? '#FFB020' : '#CFF3DD', borderRadius: 9, paddingHorizontal: 8, paddingVertical: 3 }}><T w="h" s={13} c={big ? '#4A2E00' : '#0B5E38'}>{`${v.r.looked} rows looked at`}</T></View></Pop>}</View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 8, gap: 6 }}>
        {v.err ? <View testID="sqlerr" style={{ backgroundColor: '#FFE3E7', borderRadius: 12, padding: 11 }}><T w="h" s={15.5} c="#A3142B">{v.err}</T></View> : v.r ? v.r.kind === 'select' ? <Pop key={v.k} from="up"><View><T w="h" s={13} c="#5B6E79">{v.of ? `The table ${v.of}` : `${v.r.rows.length} row${v.r.rows.length === 1 ? '' : 's'}`}</T><Grid t={grid(v.r)} w={W - 32} />{v.r.rows.length > TOP && <T w="b" s={13} c="#5B6E79">{`… and ${v.r.rows.length - TOP} more`}</T>}</View></Pop> : <Pop key={v.k} from="up"><T w="h" s={16} c="#0B6B40">{['insert', 'update', 'delete'].includes(v.r.kind) ? `✅ ${v.r.n} row${v.r.n === 1 ? '' : 's'} changed` : v.r.kind === 'explain' ? v.r.rows.map(x => text(x[x.length - 1])).join('\n') : '✅ Done'}</T></Pop>
          : <View style={{ alignItems: 'center', paddingTop: Math.max(4, rh * .16) }}><T w="h" s={15.5} c="#5B6E79" a="center">Tap a table to look inside.{'\n'}Answers appear here.</T></View>}
      </ScrollView>
    </View>
    <View style={{ marginHorizontal: 8, height: eh, backgroundColor: INK.bg, borderBottomLeftRadius: kb ? 0 : 16, borderBottomRightRadius: kb ? 0 : 16, overflow: 'hidden' }}><TopBar ed={ed} name="ask.sql" w={W - 16} onRun={q.won ? undefined : go} /><CodeBox ed={ed} w={W - 16} h={eh - 46} size={W < 350 ? 13.5 : 15} bad={bad} ro={q.won} onRun={go} id="sqled" />{!ed.on && !ed.d.t && <Text pointerEvents="none" allowFontScaling={false} style={{ position: 'absolute', left: 46, top: 57, fontFamily: F.m, fontSize: 14, color: INK.com }}>Tap here and type your question</Text>}</View>
    {kr > 0 && <View style={{ marginHorizontal: 8 }}><KeyRow ed={ed} w={W - 16} /></View>}
    <Burst x={W / 2} y={H * .4} k={q.won ? 1 : 0} r={170} n={18} />{q.won && <Go s="Finish" on={() => g.end()} />}
  </View>;
}
