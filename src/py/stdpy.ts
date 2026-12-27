/** Standard modules that are easiest to write in Python itself. */
export const STD = String.raw`
import sys

class SystemExitHelp(Exception):
    pass

class Namespace:
    def __init__(self, **k):
        for a in k:
            setattr(self, a, k[a])
    def __repr__(self):
        return 'Namespace(' + ', '.join([f'{k}={v!r}' for k, v in vars(self).items()]) + ')'

class ArgumentParser:
    def __init__(self, prog=None, description=None, **k):
        self.prog, self.description, self._a = prog or (sys.argv[0].split('/')[-1] if sys.argv else 'main.py'), description, []
    def add_argument(self, *names, type=None, default=None, help=None, required=False, choices=None, action=None, nargs=None, dest=None, metavar=None):
        opt = names[0].startswith('-')
        long = [n for n in names if n.startswith('--')]
        d = dest or (long[0] if long else names[0]).lstrip('-').replace('-', '_')
        if action == 'store_true' and default is None:
            default = False
        if action == 'store_false' and default is None:
            default = True
        self._a.append(dict(names=names, opt=opt, type=type, default=default, help=help, required=required, choices=choices, action=action, nargs=nargs, dest=d, metavar=metavar))
    def _name(self, a):
        return a['metavar'] or a['dest'].upper()
    def _use(self, a):
        if not a['opt']:
            return a['dest']
        s = a['names'][0] if a['action'] else a['names'][0] + ' ' + ('{' + ','.join([str(c) for c in a['choices']]) + '}' if a['choices'] else self._name(a))
        return s if a['required'] else '[' + s + ']'
    def format_usage(self):
        return 'usage: ' + ' '.join([self.prog, '[-h]'] + [self._use(a) for a in self._a if a['opt']] + [self._use(a) for a in self._a if not a['opt']]) + '\n'
    def error(self, m):
        print(self.format_usage() + f'{self.prog}: error: {m}')
        sys.exit(2)
    def print_help(self):
        o = self.format_usage()
        if self.description:
            o += '\n' + self.description + '\n'
        pos = [a for a in self._a if not a['opt']]
        rows = [('-h, --help', 'show this help message and exit')] + [(', '.join([x + ('' if a['action'] else ' ' + self._name(a)) for x in a['names']]), a['help'] or '') for a in self._a if a['opt']]
        wide = min(24, max([len(n) for n, h in rows] + [len(a['dest']) for a in pos]) + 4)
        line = lambda n, h: (f"  {n:<{wide - 2}}{h}" if len(n) <= wide - 4 or not h else f"  {n}\n{'':<{wide}}{h}").rstrip() + '\n'
        if pos:
            o += '\npositional arguments:\n' + ''.join([line(a['dest'], a['help'] or '') for a in pos])
        o += '\noptions:\n' + ''.join([line(n, h) for n, h in rows])
        print(o, end='')
    def _cast(self, a, v):
        t = a['type']
        if t:
            try:
                v = t(v)
            except ValueError:
                self.error(f"argument {'/'.join(a['names'])}: invalid {t.__name__} value: {v!r}")
        if a['choices'] and v not in a['choices']:
            self.error(f"argument {'/'.join(a['names'])}: invalid choice: {v!r} (choose from {', '.join([str(c) for c in a['choices']])})")
        return v
    def parse_args(self, args=None):
        args = list(sys.argv[1:] if args is None else args)
        o, seen, pos, i = Namespace(**{a['dest']: a['default'] for a in self._a}), [], [a for a in self._a if not a['opt']], 0
        while i < len(args):
            x = args[i]
            i += 1
            if x in ('-h', '--help'):
                self.print_help()
                sys.exit(0)
            if x.startswith('-') and not x.lstrip('-').replace('.', '', 1).isdigit():
                v = None
                if '=' in x:
                    x, v = x.split('=', 1)
                m = [a for a in self._a if a['opt'] and x in a['names']]
                if not m:
                    self.error(f'unrecognized arguments: {x}')
                a = m[0]
                seen.append(a['dest'])
                if a['action']:
                    setattr(o, a['dest'], a['action'] == 'store_true')
                    continue
                if a['nargs'] in ('+', '*'):
                    l = []
                    while i < len(args) and not args[i].startswith('--'):
                        l.append(self._cast(a, args[i]))
                        i += 1
                    setattr(o, a['dest'], l)
                    continue
                if v is None:
                    if i >= len(args):
                        self.error(f"argument {'/'.join(a['names'])}: expected one argument")
                    v = args[i]
                    i += 1
                setattr(o, a['dest'], self._cast(a, v))
            else:
                if not pos:
                    self.error(f'unrecognized arguments: {x}')
                a = pos.pop(0)
                seen.append(a['dest'])
                setattr(o, a['dest'], self._cast(a, x))
        miss = [a['dest'] if not a['opt'] else '/'.join(a['names']) for a in self._a if (a['required'] or not a['opt'] and a['nargs'] != '?') and a['dest'] not in seen]
        if miss:
            self.error('the following arguments are required: ' + ', '.join(miss))
        return o

class _Missing:
    pass
class _Field:
    def __init__(self, default=_Missing, default_factory=_Missing):
        self.default, self.default_factory = default, default_factory
def field(default=_Missing, default_factory=_Missing, **k):
    return _Field(default, default_factory)
def _flat(o):
    if hasattr(o, '__dataclass_fields__'):
        return {n: _flat(getattr(o, n)) for n in o.__dataclass_fields__}
    if isinstance(o, list):
        return [_flat(x) for x in o]
    return o
def asdict(o):
    return _flat(o)
def dataclass(cls=None, frozen=False, order=False, eq=True, **k):
    def go(cls):
        names = []
        for b in reversed(cls.__mro__):
            for n in getattr(b, '__annotations__', {}):
                if n not in names:
                    names.append(n)
        seen = False
        for n in names:
            has = hasattr(cls, n)
            if seen and not has:
                raise TypeError(f"non-default argument '{n}' follows default argument")
            seen = seen or has
            if has and isinstance(getattr(cls, n), (list, dict, set)):
                raise ValueError(f"mutable default {type(getattr(cls, n))} for field {n} is not allowed: use default_factory")
        def __init__(self, *a, **kw):
            if len(a) > len(names):
                raise TypeError(f"__init__() takes {len(names) + 1} positional arguments but {len(a) + 1} were given")
            miss = []
            for i, n in enumerate(names):
                if i < len(a):
                    v = a[i]
                elif n in kw:
                    v = kw.pop(n)
                elif hasattr(cls, n):
                    v = getattr(cls, n)
                    if isinstance(v, _Field):
                        if v.default_factory is _Missing and v.default is _Missing:
                            miss.append(n)
                            continue
                        v = v.default_factory() if v.default_factory is not _Missing else v.default
                else:
                    miss.append(n)
                    continue
                self.__dict__[n] = v
            if miss:
                raise TypeError(f"{cls.__name__}.__init__() missing {len(miss)} required positional argument{'s' if len(miss) > 1 else ''}: " + ' and '.join([repr(m) for m in miss]))
            if kw:
                raise TypeError(f"{cls.__name__}.__init__() got an unexpected keyword argument {list(kw)[0]!r}")
            if hasattr(self, '__post_init__'):
                self.__post_init__()
        def __repr__(self):
            return cls.__name__ + '(' + ', '.join([f'{n}={getattr(self, n)!r}' for n in names]) + ')'
        def __eq__(self, o):
            return type(o) is type(self) and all([getattr(self, n) == getattr(o, n) for n in names])
        def __lt__(self, o):
            return tuple([getattr(self, n) for n in names]) < tuple([getattr(o, n) for n in names])
        def __setattr__(self, n, v):
            raise AttributeError(f"cannot assign to field '{n}'")
        cls.__init__ = __init__
        cls.__dataclass_fields__ = names
        if '__repr__' not in cls.__dict__:
            cls.__repr__ = __repr__
        if eq and '__eq__' not in cls.__dict__:
            cls.__eq__ = __eq__
        if order:
            cls.__lt__ = __lt__
        if frozen:
            cls.__setattr__ = __setattr__
        return cls
    return go if cls is None else go(cls)

class tqdm:
    def __init__(self, it=None, desc=None, total=None, **k):
        self.it, self.desc, self.total, self.n = it, desc, total if total is not None else (len(it) if hasattr(it, '__len__') else None), 0
        self.post = ''
    def __iter__(self):
        for x in self.it:
            yield x
            self.n += 1
        self.close()
    def update(self, n=1):
        self.n += n
    def set_description(self, s):
        self.desc = s
    def set_postfix(self, d=None, **k):
        self.post = ', '.join([f'{a}={b:.3g}' if isinstance(b, float) else f'{a}={b}' for a, b in {**(d or {}), **k}.items()])
    def close(self):
        t = self.total or self.n
        q = 1 if not t else self.n / t
        print((self.desc + ': ' if self.desc else '') + f"{q:4.0%}|{'█' * int(10 * q):<10}| {self.n}/{t}" + (f' [{self.post}]' if self.post else ''))
    def __enter__(self):
        return self
    def __exit__(self, *a):
        self.close()
def trange(*a, **k):
    return tqdm(range(*a), **k)

DEBUG, INFO, WARNING, ERROR, CRITICAL = 10, 20, 30, 40, 50
_L = {'level': 30, 'fmt': '%(levelname)s:%(name)s:%(message)s'}
_N = {10: 'DEBUG', 20: 'INFO', 30: 'WARNING', 40: 'ERROR', 50: 'CRITICAL'}
class Logger:
    def __init__(self, name):
        self.name = name
    def _p(self, l, m, a):
        if l >= _L['level']:
            print(_L['fmt'].replace('%(levelname)s', _N[l]).replace('%(name)s', self.name).replace('%(message)s', str(m) % a if a else str(m)).replace('%(asctime)s', '2026-01-01 12:00:00'))
    def debug(self, m, *a):
        self._p(10, m, a)
    def info(self, m, *a):
        self._p(20, m, a)
    def warning(self, m, *a):
        self._p(30, m, a)
    def error(self, m, *a):
        self._p(40, m, a)
    def critical(self, m, *a):
        self._p(50, m, a)
    def setLevel(self, l):
        _L['level'] = l
_root = Logger('root')
debug, info, warning, error, critical = _root.debug, _root.info, _root.warning, _root.error, _root.critical
def getLogger(name='root'):
    return Logger(name)
def basicConfig(level=30, format=None, **k):
    _L['level'] = level
    if format:
        _L['fmt'] = format

class _GenCM:
    def __init__(self, g):
        self._g = g
    def __enter__(self):
        try:
            return next(self._g)
        except StopIteration:
            raise RuntimeError("generator didn't yield")
    def __exit__(self, t, v, tb):
        if t is None:
            try:
                next(self._g)
            except StopIteration:
                return False
            raise RuntimeError("generator didn't stop")
        try:
            self._g.throw(v)
        except StopIteration:
            return True
        except BaseException as e:
            if e is v:
                return False
            raise
        raise RuntimeError("generator didn't stop after throw()")
def contextmanager(f):
    def helper(*a, **k):
        return _GenCM(f(*a, **k))
    helper.__name__ = f.__name__
    return helper
class suppress:
    def __init__(self, *kinds):
        self._k = kinds
    def __enter__(self):
        pass
    def __exit__(self, t, v, tb):
        return t is not None and isinstance(v, self._k)
class closing:
    def __init__(self, x):
        self._x = x
    def __enter__(self):
        return self._x
    def __exit__(self, *a):
        self._x.close()
class nullcontext:
    def __init__(self, x=None):
        self._x = x
    def __enter__(self):
        return self._x
    def __exit__(self, *a):
        pass

import _clock
class Lock:
    def __init__(self):
        self._on = False
    def acquire(self, blocking=True, timeout=-1):
        self._on = True
        return True
    def release(self):
        self._on = False
    def locked(self):
        return self._on
    def __enter__(self):
        return self.acquire()
    def __exit__(self, *a):
        self.release()
RLock = Lock
class Thread:
    # Runs at once, then turns the clock back: whoever joins later waits until its end.
    _cores = False
    _n = 0
    def __init__(self, group=None, target=None, name=None, args=(), kwargs=None, daemon=None):
        type(self)._n += 1
        self._t, self._a, self._k, self.name, self.daemon, self._end, self._on = target, args, kwargs or {}, name or f"{'Process' if self._cores else 'Thread'}-{type(self)._n}" + (f" ({target.__name__})" if target and not self._cores else ''), daemon, 0, False
    def run(self):
        if self._t:
            self._t(*self._a, **self._k)
    def start(self):
        if self._on:
            raise RuntimeError('threads can only be started once')
        self._on, t0, c0 = True, _clock.skew(), _clock.cpu()
        try:
            self.run()
        except Exception as e:
            print(f'Exception in thread {self.name}: {type(e).__name__}: {e}')
        c = _clock.cpu() - c0 if self._cores else 0
        self._end = _clock.skew()
        _clock.put(t0 - c)
    def join(self, timeout=None):
        if not self._on:
            raise RuntimeError('cannot join thread before it is started')
        _clock.put(max(_clock.skew(), self._end))
    def is_alive(self):
        return self._on and self._end > _clock.skew()
class Process(Thread):
    _cores = True
class Future:
    def __init__(self):
        self._v, self._e, self._end = None, None, 0
    def result(self, timeout=None):
        _clock.put(max(_clock.skew(), self._end))
        if self._e:
            raise self._e
        return self._v
    def exception(self, timeout=None):
        _clock.put(max(_clock.skew(), self._end))
        return self._e
    def done(self):
        return self._end <= _clock.skew()
class ThreadPoolExecutor:
    _cores = False
    def __init__(self, max_workers=None, **k):
        self._free = [_clock.skew()] * (max_workers or 8)
        self._off = False
    def submit(self, f, *a, **k):
        if self._off:
            raise RuntimeError('cannot schedule new futures after shutdown')
        r, t0, c0 = Future(), _clock.skew(), _clock.cpu()
        i = self._free.index(min(self._free))
        _clock.put(max(t0, self._free[i]))
        try:
            r._v = f(*a, **k)
        except Exception as e:
            r._e = e
        c = _clock.cpu() - c0 if self._cores else 0
        r._end = self._free[i] = _clock.skew()
        _clock.put(t0 - c)
        return r
    def map(self, f, *its, timeout=None, chunksize=1):
        fs = [self.submit(f, *a) for a in zip(*its)]
        return (x.result() for x in fs)
    def shutdown(self, wait=True, cancel_futures=False):
        self._off = True
        if wait:
            _clock.put(max([_clock.skew()] + self._free))
    def __enter__(self):
        return self
    def __exit__(self, *a):
        self.shutdown()
class ProcessPoolExecutor(ThreadPoolExecutor):
    _cores = True
def as_completed(fs, timeout=None):
    for f in sorted(fs, key=lambda x: x._end):
        _clock.put(max(_clock.skew(), f._end))
        yield f
class Pool(ProcessPoolExecutor):
    def map(self, f, xs, chunksize=None):
        return list(ProcessPoolExecutor.map(self, f, xs))
    def starmap(self, f, xs):
        return [x.result() for x in [self.submit(f, *a) for a in xs]]
    def close(self):
        pass
    def join(self):
        self.shutdown()
def cpu_count():
    return 8

import _sqlite
class Error(Exception):
    pass
class DatabaseError(Error):
    pass
class OperationalError(DatabaseError):
    pass
class IntegrityError(DatabaseError):
    pass
class ProgrammingError(DatabaseError):
    pass
_ERR = {'Operational': OperationalError, 'Integrity': IntegrityError, 'Programming': ProgrammingError}
class Row:
    def __init__(self, cur, vals):
        self._k, self._v = [d[0] for d in cur.description], vals
    def keys(self):
        return list(self._k)
    def __getitem__(self, i):
        if isinstance(i, str):
            low = [k.lower() for k in self._k]
            if i.lower() not in low:
                raise IndexError('No item with that key')
            return self._v[low.index(i.lower())]
        return self._v[i]
    def __iter__(self):
        return iter(self._v)
    def __len__(self):
        return len(self._v)
class Cursor:
    arraysize = 1
    def __init__(self, con):
        self.connection, self.description, self.rowcount, self.lastrowid, self._r = con, None, -1, None, []
    def execute(self, sql, params=()):
        con = self.connection
        if con._h is None:
            raise ProgrammingError('Cannot operate on a closed database.')
        out = _sqlite.run(con._h, sql, params, True)
        if out[0] == 'err':
            raise _ERR[out[1]](out[2])
        _, cols, rows, n, last, writes = out
        self.description = tuple([(c, None, None, None, None, None, None) for c in cols]) if cols else None
        self._r, self.rowcount = rows, n
        self.lastrowid = last if last is not None else self.lastrowid
        if con.row_factory:
            self._r = [con.row_factory(self, r) for r in rows]
        if writes:
            con.in_transaction = con.isolation_level is not None
            if not con.in_transaction:
                con.commit()
        return self
    def executemany(self, sql, many):
        n = 0
        for p in many:
            self.execute(sql, p)
            n += max(0, self.rowcount)
        self.rowcount = n
        return self
    def executescript(self, sql):
        self.connection.commit()
        out = _sqlite.run(self.connection._h, sql, (), False)
        if out[0] == 'err':
            raise _ERR[out[1]](out[2])
        self.connection.commit()
        return self
    def fetchone(self):
        return self._r.pop(0) if self._r else None
    def fetchmany(self, size=1):
        return [self._r.pop(0) for _ in range(min(size, len(self._r)))]
    def fetchall(self):
        r, self._r = self._r, []
        return r
    def __iter__(self):
        return self
    def __next__(self):
        if not self._r:
            raise StopIteration
        return self._r.pop(0)
    def close(self):
        self._r = []
class Connection:
    def __init__(self, path, isolation_level=''):
        self._h, self.row_factory, self.isolation_level, self.in_transaction = _sqlite.open(str(path)), None, isolation_level, False
    def cursor(self):
        return Cursor(self)
    def execute(self, sql, params=()):
        return Cursor(self).execute(sql, params)
    def executemany(self, sql, many):
        return Cursor(self).executemany(sql, many)
    def executescript(self, sql):
        return Cursor(self).executescript(sql)
    def commit(self):
        if self._h is None:
            raise ProgrammingError('Cannot operate on a closed database.')
        _sqlite.save(self._h)
        self.in_transaction = False
    def rollback(self):
        _sqlite.back(self._h)
        self.in_transaction = False
    def close(self):
        self._h = None
    def __enter__(self):
        return self
    def __exit__(self, t, v, tb):
        if t is None:
            self.commit()
        else:
            self.rollback()
        return False
def connect(database, timeout=5.0, isolation_level='', **k):
    return Connection(database, isolation_level)
sqlite_version = '3.55.0'
`;
export const STDP: Record<string, string> = { argparse: 'ArgumentParser Namespace', dataclasses: 'dataclass field asdict', tqdm: 'tqdm trange', 'tqdm.auto': 'tqdm trange', contextlib: 'contextmanager suppress closing nullcontext', threading: 'Thread Lock RLock', 'concurrent.futures': 'ThreadPoolExecutor ProcessPoolExecutor Future as_completed', multiprocessing: 'Process Pool cpu_count Lock', sqlite3: 'connect Connection Cursor Row Error DatabaseError OperationalError IntegrityError ProgrammingError sqlite_version', logging: 'DEBUG INFO WARNING ERROR CRITICAL Logger getLogger basicConfig debug info warning error critical' };
