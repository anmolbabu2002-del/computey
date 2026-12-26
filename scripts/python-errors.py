"""Saves the message real Python gives for small broken programs, for tests/python.test.ts."""
import json, pathlib, traceback

bad = ['print("hi"', 'print("hi)', 'if x > 3\n    print(x)', 'if True:\nprint(1)', 'x = 5\n  y = 6', 'for i in range(3) print(i)', 'def f(x)\n    return x', 'if x = 3:\n    pass', 'print "hi"', 'x == 3 = 4', '3 = x', 'x = [1, 2', 'print(1))', 'return 5', 'break', 'def f():\n    x = 1\n  y = 2', 'x = 1 +', 'while True\n    pass', 'a b', "f(1 2)", 'print(undefined)', 'x = 5\nprint(X)', '1/0', 'def f():\n    return g()\ndef g():\n    return 1 / 0\nf()', 'x = [1, 2, 3]\nprint(x[3])', 'import nothere', 'from math import nope', 'd = {"a": 1}\nd["b"]', 'int("a")', 'else:\n    pass', 'x = (1, 2]', 'def f():\n', 'class A:\n', 'True = 1', 'f() = 1', 'x = 5 5', '"abc".push(1)', 'lst = [1]\nlst.add(2)', 'x = $5', 'try:\n    pass\nx = 1', 'for i in 5:\n    pass', 'a, b = 1', 'print(1 if 2)', 'x + 1 = 2', 'import math\nmath.sqrt(-1)', 'raise ValueError("bad value")', 'x = "a\n', 'def f(a, a): pass', 'def f(a=1, b): pass', 'f(a=1, 2)', "x = 'it's'"]
out = []
for src in bad:
    try:
        exec(compile(src, "main.py", "exec"), {"__name__": "__main__"})
    except SyntaxError as e:
        out.append([src, type(e).__name__, e.msg, e.lineno])
    except Exception as e:
        out.append([src, type(e).__name__, str(e), traceback.extract_tb(e.__traceback__)[-1].lineno])
p = pathlib.Path(__file__).resolve().parent.parent / "tests" / "python" / "errors.json"
p.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
