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
`;
export const STDP: Record<string, string> = { argparse: 'ArgumentParser Namespace', dataclasses: 'dataclass field asdict', tqdm: 'tqdm trange', 'tqdm.auto': 'tqdm trange', logging: 'DEBUG INFO WARNING ERROR CRITICAL Logger getLogger basicConfig debug info warning error critical' };
