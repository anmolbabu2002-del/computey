"""Runs every query below in the real SQLite and writes what it answers to tests/golden/sql.json. Usage: python3 scripts/golden_sql.py"""
import json, sqlite3, pathlib
SETUP = """
CREATE TABLE cats (id INTEGER PRIMARY KEY, name TEXT NOT NULL, mood TEXT, age INTEGER, kg REAL, home INTEGER);
INSERT INTO cats VALUES (1,'Milo','sleepy',3,4.5,1),(2,'Luna','playful',1,3.2,2),(3,'Tiger','sleepy',9,6.1,1),(4,'Coco','hungry',4,NULL,3),(5,'Bella','sleepy',12,3.9,NULL),(6,'Simba','playful',2,5.0,2),(7,'Leo',NULL,4,7.25,9);
CREATE TABLE homes (id INTEGER PRIMARY KEY, city TEXT, rooms INTEGER);
INSERT INTO homes VALUES (1,'Rome',3),(2,'Paris',5),(3,'Oslo',2),(4,'Lima',7);
CREATE TABLE sales (day TEXT, shop TEXT, item TEXT, n INTEGER, price REAL);
INSERT INTO sales VALUES ('2026-01-01','A','tea',3,2.5),('2026-01-01','B','cake',1,4.0),('2026-01-02','A','cake',2,4.0),('2026-01-02','A','tea',5,2.5),('2026-01-03','B','tea',4,2.75),('2026-01-03','B','cake',NULL,4.2),('2026-01-05','A','jam',1,NULL),('2026-02-01','B','jam',7,1.1);
"""
Q = r"""
SELECT * FROM cats
SELECT name, age FROM cats WHERE age > 3
SELECT name FROM cats WHERE mood = 'sleepy' AND age >= 9 OR name = 'Luna'
SELECT name FROM cats WHERE NOT mood = 'sleepy'
SELECT name FROM cats WHERE mood <> 'sleepy' ORDER BY name DESC
SELECT name FROM cats WHERE mood IS NULL
SELECT name FROM cats WHERE kg IS NOT NULL ORDER BY kg DESC LIMIT 2
SELECT name FROM cats ORDER BY age, name LIMIT 3 OFFSET 2
SELECT name FROM cats ORDER BY kg
SELECT name FROM cats ORDER BY kg DESC
SELECT name FROM cats ORDER BY kg NULLS LAST
SELECT DISTINCT mood FROM cats
SELECT COUNT(*), COUNT(kg), COUNT(DISTINCT mood) FROM cats
SELECT AVG(age), SUM(age), MIN(kg), MAX(name), TOTAL(kg) FROM cats
SELECT mood, COUNT(*) AS n FROM cats GROUP BY mood
SELECT mood, COUNT(*) AS n FROM cats GROUP BY mood HAVING n > 1 ORDER BY n DESC
SELECT mood, AVG(age) a FROM cats GROUP BY mood HAVING AVG(age) > 2 ORDER BY a
SELECT mood, MAX(age), name FROM cats GROUP BY mood
SELECT age % 2 AS odd, COUNT(*) FROM cats GROUP BY odd
SELECT age / 2, age / 2.0, age * 1.5, -age, age + kg FROM cats
SELECT 7 / 2, 7 / 2.0, 7 % 3, -7 / 2, -7 % 3, 1 / 0, 2 * 3 + 4, (2 + 3) * 4
SELECT 'a' || 'b' || 1, 'x' || NULL, 1 + '2', '3' * '4', 'abc' + 1
SELECT 1 = 1, 1 = '1', 1 < 2, 'a' < 'b', NULL = NULL, NULL IS NULL, 1 IN (1, 2), 3 NOT IN (1, 2), 3 IN (1, NULL)
SELECT name FROM cats WHERE name LIKE '%a'
SELECT name FROM cats WHERE name LIKE '_e%'
SELECT name FROM cats WHERE name LIKE 'l%'
SELECT name FROM cats WHERE name NOT LIKE '%i%'
SELECT name FROM cats WHERE name GLOB 'L*'
SELECT name FROM cats WHERE age BETWEEN 2 AND 4
SELECT name FROM cats WHERE age NOT BETWEEN 2 AND 4
SELECT name FROM cats WHERE mood IN ('hungry', 'playful')
SELECT name, CASE WHEN age < 3 THEN 'baby' WHEN age < 10 THEN 'adult' ELSE 'grandma' END AS kind FROM cats
SELECT CASE mood WHEN 'sleepy' THEN 1 WHEN 'hungry' THEN 2 END FROM cats
SELECT COALESCE(kg, 0), IFNULL(mood, 'none'), NULLIF(age, 4) FROM cats
SELECT UPPER(name), LOWER(name), LENGTH(name), SUBSTR(name, 2, 2), SUBSTR(name, -2), REPLACE(name, 'a', 'o') FROM cats
SELECT TRIM('  hi  '), LTRIM('xxhi', 'x'), RTRIM('hi!!', '!'), INSTR('hello', 'l'), ABS(-3), ABS(-2.5), ROUND(2.567, 1), ROUND(2.5), ROUND(-2.5)
SELECT TYPEOF(1), TYPEOF(1.0), TYPEOF('a'), TYPEOF(NULL), CAST('12abc' AS INTEGER), CAST(3.9 AS INTEGER), CAST(3 AS REAL), CAST(5 AS TEXT) || '!'
SELECT cats.name, homes.city FROM cats JOIN homes ON cats.home = homes.id
SELECT c.name, h.city FROM cats AS c LEFT JOIN homes AS h ON c.home = h.id
SELECT c.name, h.city FROM cats c RIGHT JOIN homes h ON c.home = h.id ORDER BY h.id, c.id
SELECT c.name, h.city FROM cats c FULL JOIN homes h ON c.home = h.id ORDER BY c.id, h.id
SELECT COUNT(*) FROM cats, homes
SELECT COUNT(*) FROM cats CROSS JOIN homes
SELECT c.name, h.city FROM cats c, homes h WHERE c.home = h.id AND h.rooms > 2
SELECT h.city, COUNT(c.id) AS n FROM homes h LEFT JOIN cats c ON c.home = h.id GROUP BY h.id ORDER BY n DESC, h.city
SELECT h.city, COUNT(*) FROM homes h LEFT JOIN cats c ON c.home = h.id AND c.age > 2 GROUP BY h.city
SELECT a.name, b.name FROM cats a JOIN cats b ON a.age = b.age AND a.id < b.id
SELECT a.name, b.name FROM cats a JOIN cats b ON a.age < b.age WHERE a.id < 3 ORDER BY a.id, b.id
SELECT name FROM cats WHERE age > (SELECT AVG(age) FROM cats)
SELECT name FROM cats WHERE home IN (SELECT id FROM homes WHERE rooms > 2)
SELECT name FROM cats WHERE home NOT IN (SELECT id FROM homes)
SELECT city FROM homes h WHERE NOT EXISTS (SELECT 1 FROM cats c WHERE c.home = h.id)
SELECT city, (SELECT COUNT(*) FROM cats c WHERE c.home = h.id) AS n FROM homes h
SELECT name FROM cats c WHERE age = (SELECT MAX(age) FROM cats d WHERE d.mood = c.mood)
SELECT mood, n FROM (SELECT mood, COUNT(*) AS n FROM cats GROUP BY mood) WHERE n > 1
WITH old AS (SELECT * FROM cats WHERE age > 3) SELECT COUNT(*), MIN(name) FROM old
WITH a AS (SELECT mood, AVG(age) AS m FROM cats GROUP BY mood), b AS (SELECT * FROM a WHERE m > 2) SELECT * FROM b ORDER BY m
WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 6) SELECT x, x * x FROM n
WITH RECURSIVE f(a, b) AS (VALUES (0, 1) UNION ALL SELECT b, a + b FROM f LIMIT 10) SELECT a FROM f
SELECT name FROM cats WHERE age < 3 UNION SELECT city FROM homes
SELECT mood FROM cats UNION ALL SELECT mood FROM cats WHERE age > 9
SELECT home FROM cats INTERSECT SELECT id FROM homes
SELECT id FROM homes EXCEPT SELECT home FROM cats
SELECT name AS x FROM cats WHERE age < 3 UNION SELECT city FROM homes ORDER BY x DESC LIMIT 3
SELECT name, ROW_NUMBER() OVER (ORDER BY age DESC, id) AS r FROM cats ORDER BY r
SELECT name, RANK() OVER (ORDER BY age) r, DENSE_RANK() OVER (ORDER BY age) d FROM cats ORDER BY age, id
SELECT name, mood, ROW_NUMBER() OVER (PARTITION BY mood ORDER BY age) r FROM cats ORDER BY mood, r
SELECT name, AVG(age) OVER (PARTITION BY mood) FROM cats ORDER BY id
SELECT day, shop, n, SUM(n) OVER (ORDER BY day) s FROM sales ORDER BY day, shop, item
SELECT day, item, SUM(n) OVER (PARTITION BY shop ORDER BY day, item) s FROM sales ORDER BY shop, day, item
SELECT id, AVG(age) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) m FROM cats
SELECT id, SUM(age) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING) m FROM cats
SELECT id, SUM(age) OVER (ORDER BY id ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) m FROM cats
SELECT id, age, LAG(age) OVER (ORDER BY id) p, LEAD(age, 2, -1) OVER (ORDER BY id) q FROM cats
SELECT id, age - LAG(age) OVER (ORDER BY id) d FROM cats
SELECT id, NTILE(3) OVER (ORDER BY id) t, FIRST_VALUE(name) OVER (ORDER BY id) f, LAST_VALUE(name) OVER (ORDER BY id) l FROM cats
SELECT id, PERCENT_RANK() OVER (ORDER BY age) p, CUME_DIST() OVER (ORDER BY age) c FROM cats ORDER BY age, id
SELECT id, COUNT(*) OVER () n, SUM(age) OVER w s FROM cats WINDOW w AS (ORDER BY id) ORDER BY id
SELECT * FROM (SELECT name, mood, ROW_NUMBER() OVER (PARTITION BY mood ORDER BY age DESC) r FROM cats) WHERE r = 1 ORDER BY name
SELECT mood, SUM(age), SUM(SUM(age)) OVER (ORDER BY mood) FROM cats GROUP BY mood
SELECT item, SUM(n * price) AS money FROM sales GROUP BY item ORDER BY money DESC
SELECT shop, item, SUM(n) FROM sales GROUP BY shop, item
SELECT strftime('%Y-%m', day) AS m, SUM(n) FROM sales GROUP BY m
SELECT day, date(day, '+1 day'), date(day, 'start of month'), strftime('%w', day), julianday(day) FROM sales WHERE shop = 'A'
SELECT date('2026-01-31', '+1 month'), datetime('2026-03-01 10:20:30', '-90 minutes'), time('12:00') IS NULL, strftime('%s', '2026-01-01')
SELECT SUM(CASE WHEN mood = 'sleepy' THEN 1 ELSE 0 END), AVG(mood = 'sleepy') FROM cats
SELECT COUNT(*) FILTER (WHERE age > 3), SUM(age) FILTER (WHERE mood = 'sleepy') FROM cats
SELECT GROUP_CONCAT(name), GROUP_CONCAT(name, ' + ') FROM cats WHERE age < 4
SELECT SUM(age), AVG(age), COUNT(*), MAX(age) FROM cats WHERE age > 100
SELECT mood, SUM(age) FROM cats WHERE age > 100 GROUP BY mood
SELECT * FROM homes NATURAL JOIN (SELECT id, name FROM cats)
SELECT * FROM homes JOIN (SELECT id, name FROM cats) USING (id)
SELECT homes.*, name FROM homes JOIN cats ON cats.home = homes.id ORDER BY name
SELECT name n, age + 1 FROM cats WHERE n = 'Milo'
SELECT 1, 'two', 3.0, NULL, 1e3, .5, 1e20, 123456789012
SELECT MIN(3, 1, 2), MAX('a', 'b'), SQRT(16), POWER(2, 10), FLOOR(2.7), CEIL(2.1), SIGN(-3), IIF(1 > 2, 'y', 'n')
SELECT EXP(0), LN(1), LOG10(1000), LOG(100), LOG(2, 8), LOG2(8)
VALUES (1, 'a'), (2, 'b')
SELECT name FROM cats ORDER BY LENGTH(name), name
SELECT name, age FROM cats ORDER BY 2 DESC, 1
SELECT mood, age FROM cats ORDER BY mood DESC, age DESC
SELECT name FROM cats WHERE (age, mood) IN (SELECT MAX(age), mood FROM cats GROUP BY mood)
SELECT name FROM cats WHERE age = '4'
SELECT name FROM cats WHERE name = 4
SELECT name FROM cats WHERE name = 'milo' COLLATE NOCASE
SELECT name FROM cats WHERE age > 2 AND age < 10 AND mood LIKE '%e%'
SELECT 5 & 3, 5 | 3, 1 << 4, 16 >> 2, ~5
SELECT printf('%.2f %5d %s', 3.14159, 42, 'ok'), QUOTE('it''s'), HEX('AB'), UNICODE('A'), CHAR(72, 105)
SELECT 9223372036854775807 + 1, 0.1 + 0.2, 1.0 * 3
SELECT x FROM (SELECT 1 AS x UNION SELECT 2 UNION SELECT 3) WHERE x > 1
SELECT COUNT(*) FROM cats c JOIN homes h ON c.home = h.id JOIN sales s ON s.n = h.rooms
SELECT c.name, s.item FROM cats c LEFT JOIN homes h ON c.home = h.id LEFT JOIN sales s ON s.n = h.rooms ORDER BY c.id, s.item
SELECT name FROM cats GROUP BY mood HAVING COUNT(*) = 1 ORDER BY name
SELECT COUNT(DISTINCT home), COUNT(DISTINCT age) FROM cats
SELECT * FROM nope
SELECT nme FROM cats
SELECT id FROM cats JOIN homes ON cats.home = homes.id
SELEC name FROM cats
SELECT name FORM cats
SELECT name, FROM cats
SELECT name FROM cats WHERE
SELECT name FROM cats WHERE COUNT(*) > 1
SELECT name FROM cats WHERE name = Milo
SELECT 'abc
SELECT foo(1)
SELECT (SELECT id, name FROM cats)
SELECT name FROM cats UNION SELECT id, city FROM homes
SELECT SUM(AVG(age)) FROM cats
SELECT ROW_NUMBER() FROM cats
SELECT 1; SELECT 2
CREATE TABLE t (a INTEGER PRIMARY KEY, b TEXT UNIQUE, c REAL DEFAULT 1.5); INSERT INTO t (b) VALUES ('x'), ('y'); INSERT INTO t VALUES (10, 'z', 2); INSERT INTO t (b, c) VALUES ('w', '3'); SELECT * FROM t
CREATE TABLE t (a INTEGER PRIMARY KEY, b TEXT UNIQUE); INSERT INTO t (b) VALUES ('x'), ('x')
CREATE TABLE t (a INT NOT NULL); INSERT INTO t VALUES (NULL)
CREATE TABLE t (a INT CHECK (a > 0)); INSERT INTO t VALUES (1); INSERT INTO t VALUES (-1)
CREATE TABLE t (a INTEGER PRIMARY KEY, b TEXT); INSERT INTO t VALUES (1, 'x'); INSERT OR REPLACE INTO t VALUES (1, 'y'); INSERT OR IGNORE INTO t VALUES (1, 'z'); SELECT * FROM t
UPDATE cats SET age = age + 1, mood = 'old' WHERE age > 8; SELECT name, age, mood FROM cats WHERE mood = 'old'
DELETE FROM cats WHERE mood = 'sleepy'; SELECT COUNT(*) FROM cats
CREATE TABLE old AS SELECT name, age FROM cats WHERE age > 3; SELECT * FROM old
CREATE VIEW v AS SELECT mood, COUNT(*) AS n FROM cats GROUP BY mood; SELECT * FROM v WHERE n > 1; DROP VIEW v
BEGIN; DELETE FROM cats; ROLLBACK; SELECT COUNT(*) FROM cats
BEGIN; DELETE FROM cats; COMMIT; SELECT COUNT(*) FROM cats
ALTER TABLE cats ADD COLUMN toy TEXT DEFAULT 'ball'; SELECT name, toy FROM cats LIMIT 1
ALTER TABLE cats RENAME COLUMN kg TO weight; SELECT weight FROM cats LIMIT 1
INSERT INTO cats VALUES (8, 'Kit'); SELECT 1
INSERT INTO cats (name, tail) VALUES ('Kit', 3)
INSERT INTO homes (city) SELECT name FROM cats WHERE age > 8; SELECT * FROM homes WHERE id > 4
CREATE INDEX ix ON cats (mood); SELECT name FROM cats WHERE mood = 'sleepy'; DROP INDEX ix
DROP TABLE nope
DROP TABLE IF EXISTS nope; SELECT 1
CREATE TABLE cats (a INT)
SELECT max(age), min(age) FROM cats WHERE mood = 'sleepy' AND home = 1
SELECT c.mood, h.city, COUNT(*) n FROM cats c JOIN homes h ON c.home = h.id GROUP BY c.mood, h.city ORDER BY n DESC, c.mood
SELECT item, n, n * 100.0 / SUM(n) OVER () pct FROM sales WHERE n IS NOT NULL ORDER BY n, item
SELECT name AS "the name", age AS 'how old' FROM cats LIMIT 1
SELECT "name" FROM cats WHERE id = 1
SELECT [name] FROM cats WHERE id = 1
SELECT COUNT(*) AS "n" FROM cats WHERE kg > 4 AND kg < 6.1
SELECT -- a comment
SELECT name /* why */ FROM cats -- yes
CREATE TABLE z (a, b); WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 9) INSERT INTO z (a, b) SELECT i, i * i FROM n; SELECT * FROM z
CREATE TABLE z (a); INSERT INTO z VALUES (1), (2), (3); WITH big AS (SELECT 2 AS q) DELETE FROM z WHERE a >= (SELECT q FROM big); SELECT * FROM z
CREATE TABLE z (a); INSERT INTO z VALUES (1), (2); WITH k(v) AS (VALUES (10)) UPDATE z SET a = a + (SELECT v FROM k); SELECT * FROM z
WITH x AS (SELECT 1) INSERT
"""
def plain(v): return {"i": str(v)} if isinstance(v, int) else {"r": v if v not in (float("inf"),) else "inf"} if isinstance(v, float) else v
out = []
for q in [x for x in Q.strip().split("\n")]:
    con = sqlite3.connect(":memory:", isolation_level=None); con.executescript(SETUP); r = {"q": q}
    try:
        for s in [p for p in q.split(";") if p.strip()]:
            c = con.execute(s); rows = c.fetchall()
            if c.description: r["cols"], r["rows"] = [d[0] for d in c.description], [[plain(v) for v in x] for x in rows]
    except Exception as e: r = {"q": q, "err": str(e)}
    out.append(r)
pathlib.Path("tests/golden/sql.json").write_text(json.dumps({"setup": SETUP, "cases": out}, ensure_ascii=False, indent=0) + "\n"); print(len(out), "queries,", sum("err" in r for r in out), "errors")
