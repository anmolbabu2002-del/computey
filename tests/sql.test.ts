/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Db, plain, type SqlErr, type Val } from '../src/sql/db';

const G = JSON.parse(readFileSync('tests/golden/sql.json', 'utf8')) as { setup: string; cases: { q: string; err?: string; cols?: string[]; rows?: any[][] }[] };
const same = (a: Val, b: any): boolean => (b === null ? a === null : typeof b === 'string' ? a === b : 'i' in b ? typeof a === 'bigint' && String(a) === b.i : typeof a === 'number' && (b.r === 'inf' ? a === Infinity : Math.abs(a - b.r) <= 1e-12 * Math.max(1, Math.abs(b.r)))), show = (r?: any[][]) => JSON.stringify(r, (_, v) => (typeof v === 'bigint' ? { i: String(v) } : typeof v === 'number' ? { r: v } : v));
const fresh = () => { const d = new Db(); d.exec(G.setup); return d; };

test('SQL answers like the real SQLite', () => {
  const bad: string[] = []; for (const c of G.cases) {
    let r: any, e = ''; try { const all = fresh().exec(c.q); r = [...all].reverse().find(x => x.cols.length) ?? all[all.length - 1]; } catch (x) { e = (x as Error).message; }
    if (c.err) { if (e !== c.err) bad.push(`${c.q}\n   want error: ${c.err}\n   got: ${e || show(r.rows)}`); continue; }
    if (e || (c.rows && (JSON.stringify(r.cols) !== JSON.stringify(c.cols) || r.rows.length !== c.rows.length || !c.rows.every((x, i) => x.every((v, j) => same(r.rows[i][j], v)))))) bad.push(`${c.q}\n   want: ${JSON.stringify(c.cols)} ${JSON.stringify(c.rows)}\n   got:  ${e || `${JSON.stringify(r.cols)} ${show(r.rows)}`}`);
  } assert.equal(bad.length, 0, `${bad.length} of ${G.cases.length}\n` + bad.join('\n'));
});
test('an index saves work, and the plan says so', () => {
  const d = new Db(); d.exec('CREATE TABLE big (id INTEGER PRIMARY KEY, name TEXT, k INTEGER)'); d.exec("WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 5000) INSERT INTO big SELECT x, 'cat' || x, x % 50 FROM n".replace(/^(WITH.*?) (INSERT INTO big) (SELECT.*)$/, '$2 $1 $3'));
  const a = d.one("SELECT * FROM big WHERE name = 'cat77'"); assert.equal(a.rows.length, 1); assert.equal(a.looked, 5000); assert.deepEqual(a.plan, ['SCAN big']);
  d.exec('CREATE INDEX by_name ON big (name)'); const b = d.one("SELECT * FROM big WHERE name = 'cat77'"); assert.deepEqual(b.rows, a.rows); assert.equal(b.looked, 1); assert.deepEqual(b.plan, ['SEARCH big USING INDEX by_name (name=?)']);
  assert.equal(d.one('SELECT * FROM big WHERE id = 9').looked, 1); assert.equal(d.one("EXPLAIN QUERY PLAN SELECT * FROM big WHERE name = 'x'").rows[0][0], 'SEARCH big USING INDEX by_name (name=?)');
  d.exec("UPDATE big SET name = 'zed' WHERE id = 77"); assert.equal(d.one("SELECT * FROM big WHERE name = 'cat77'").rows.length, 0); assert.equal(d.one("SELECT * FROM big WHERE name = 'zed'").rows.length, 1);
  const t = Date.now(); assert.equal(d.one('SELECT COUNT(*) FROM big a JOIN big b ON a.id = b.k WHERE a.id > 0').rows[0][0], 4900n); assert.ok(Date.now() - t < 2000);
});
test('SQL mistakes are explained in plain words', () => {
  const say = (q: string) => { const d = fresh(); try { d.exec(q); } catch (e) { return plain(e as SqlErr, q, d); } return 'no error'; };
  for (const [q, w] of [['SELEC name FROM cats', /Maybe you mean SELECT/], ['SELECT name FORM cats', /FORM.*FROM/], ['SELECT nme FROM cats', /Did you mean “name”/], ['SELECT * FROM cat', /Did you mean “cats”/], ["SELECT * FROM cats WHERE mood = sleepy", /single quotes: 'sleepy'/], ['SELECT name, FROM cats', /comma too many/], ['SELECT mood FROM cats WHERE COUNT(*) > 1', /HAVING/], ['SELECT id FROM cats JOIN homes ON cats.home = homes.id', /table\.id/], ['SELECT name FROM cats ORDER BY age WHERE age > 2', /WHERE comes before/], ['SELECT name FROM cats WHERE', /stops too early/], ["SELECT 'abc", /never closed/], ['SELECT cuont(*) FROM cats', /count/], ['SELECT * FROM cats ORDER BY age GROUP BY mood', /GROUP BY comes before/]] as [string, RegExp][]) assert.match(say(q), w, q);
});
test('no query can hang the app, and a failed change changes nothing', () => {
  const d = fresh(), t = Date.now(); assert.throws(() => d.exec('WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n) SELECT COUNT(*) FROM n'), /far too much/); assert.throws(() => d.exec(`SELECT COUNT(*) FROM ${'abcdefghijk'.split('').map(x => 'cats ' + x).join(', ')}`), /far too much/); assert.ok(Date.now() - t < 9000);
  assert.throws(() => d.exec('SELECT ' + '('.repeat(5000) + '1' + ')'.repeat(5000)), /stack|incomplete/); assert.throws(() => d.exec('CREATE VIEW a AS SELECT * FROM cats; DROP TABLE cats; CREATE VIEW cats AS SELECT * FROM a; SELECT * FROM cats'));
  const e = fresh(); assert.throws(() => e.exec("INSERT INTO cats VALUES (20,'a',NULL,1,1,1),(1,'b',NULL,1,1,1)"), /UNIQUE/); assert.equal(e.one('SELECT COUNT(*) FROM cats').rows[0][0], 7n); assert.throws(() => e.exec('UPDATE cats SET id = 1'), /UNIQUE/); assert.equal(e.one('SELECT COUNT(DISTINCT id) FROM cats').rows[0][0], 7n);
  assert.deepEqual(e.one('SELECT name FROM cats WHERE age > ? AND mood = ?', [5n, 'sleepy']).rows, [['Tiger'], ['Bella']]); assert.deepEqual(e.one('SELECT name FROM cats WHERE id = :id', { id: 2n }).rows, [['Luna']]);
});
