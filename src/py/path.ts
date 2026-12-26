/** Folders and files as one flat list: the key is the path from the home folder, folders without files are remembered in `dirs`. */
export type Files = Record<string, string>;
export const HOME = '/home/me';
/** Where a name points to, seen from a folder. `null` means above the home folder. */
export function at(cwd: string, name: string): string | null {
  let p = name.trim(); if (p === '~' || p.startsWith('~/')) p = p.slice(2); else if (p.startsWith(HOME)) p = p.slice(HOME.length + 1); else if (p.startsWith('/')) return null; else p = cwd + '/' + p;
  const o: string[] = []; for (const q of p.split('/')) if (q === '..') { if (!o.length) return null; o.pop(); } else if (q && q !== '.') o.push(q); return o.join('/');
}
export const up = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : ''), base = (p: string) => p.slice(p.lastIndexOf('/') + 1);
export const isDir = (f: Files, dirs: Set<string>, p: string) => p === '' || dirs.has(p) || Object.keys(f).some(k => k.startsWith(p + '/')) || [...dirs].some(k => k.startsWith(p + '/'));
/** What lies directly in a folder, sorted like `ls` does it. */
export function list(f: Files, dirs: Set<string>, p: string): { n: string; dir: boolean }[] {
  const pre = p ? p + '/' : '', m = new Map<string, boolean>(); for (const k of Object.keys(f)) if (k.startsWith(pre)) { const r = k.slice(pre.length), i = r.indexOf('/'); if (i < 0) m.set(r, false); else m.set(r.slice(0, i), true); } for (const k of dirs) if (k.startsWith(pre) && k !== p) m.set(k.slice(pre.length).split('/')[0], true);
  return [...m].map(([n, dir]) => ({ n, dir })).sort((a, b) => { const x = a.n.replace(/^\./, '').toLowerCase(), y = b.n.replace(/^\./, '').toLowerCase(); return x < y ? -1 : x > y ? 1 : 0; });
}
