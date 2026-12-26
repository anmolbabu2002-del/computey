"""Runs tests/python/programs.py piece by piece in real Python and saves what it prints.

The app's own small Python must print exactly the same: tests/python.test.ts compares them.
Usage: python3 scripts/python-check.py   (needs numpy)
"""
import contextlib, io, json, os, pathlib, re, tempfile

here = pathlib.Path(__file__).resolve().parent.parent / "tests" / "python"
out = {}
os.chdir(tempfile.mkdtemp())
import numpy as np
np.set_printoptions(legacy=False)
for name, code in re.findall(r"^#@ (\S+)\n(.*?)(?=^#@ |\Z)", (here / "programs.py").read_text(), re.S | re.M):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        try:
            exec(compile(code, "main.py", "exec"), {"__name__": "__main__"})
        except Exception as e:
            print("!!", type(e).__name__, e)
    out[name] = buf.getvalue()
(here / "expected.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(", ".join(f"{k}: {v.count(chr(10))} lines" for k, v in out.items()))
