/** The Studio's disk. Your files live on this device, in their own drawer, so a big notebook can never slow down or damage your progress. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { newRepo, type Repo } from '../shell/git';
import type { Disk } from '../shell/shell';
import { STARTER } from './starter';

const KEY = 'computey-disk', CUT = 700000; // Android can't read one entry that is much bigger than this
/** Room for your files, in characters. */
export const ROOM = 4e6;
const obj = (v: any) => !!v && typeof v === 'object' && !Array.isArray(v), texts = (v: any): Record<string, string> => Object.fromEntries(Object.entries(obj(v) ? v : {}).filter(([, x]) => typeof x === 'string')) as Record<string, string>;
const okPath = (p: string) => !!p && p.length < 200 && !/^\/|\/$|\/\/|\0/.test(p) && !p.split('/').some(x => x === '..' || x === '.');
/** Saved files can be old or half-written: keep everything that makes sense. */
export function cleanDisk(d: any): Disk {
  const files = Object.fromEntries(Object.entries(texts(d?.files)).filter(([p]) => okPath(p))), dirs = (Array.isArray(d?.dirs) ? d.dirs : []).filter((x: any) => typeof x === 'string' && okPath(x)), git: Record<string, Repo> = {};
  for (const [p, r] of Object.entries(obj(d?.git) ? d.git : {}) as [string, any][]) { if (!obj(r) || typeof r.head !== 'string' || !obj(r.commits) || !obj(r.refs) || !obj(r.blobs)) continue; if (!Object.values(r.commits).every((c: any) => obj(c) && obj(c.tree)) || !Object.values(texts(r.refs)).every(s => r.commits[s])) continue; git[p] = { ...newRepo(), ...r, refs: texts(r.refs), blobs: texts(r.blobs), index: texts(r.index), far: texts(r.far), tags: texts(r.tags), stash: Array.isArray(r.stash) ? r.stash : [] }; }
  return { files, dirs, git };
}
export const sizeOf = (d: Disk) => Object.entries(d.files).reduce((n, [k, v]) => n + k.length + v.length, 0) + Object.values(d.git).reduce((n, r) => n + Object.values(r.blobs).reduce((a, b) => a + b.length, 0), 0);
let slot = 'a', busy: Promise<unknown> = Promise.resolve();
export async function loadDisk(): Promise<Disk> {
  await busy.catch(() => {});
  try { const h = JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null'); if (h && num(h.n) && (h.slot === 'a' || h.slot === 'b')) { slot = h.slot; const ps = await Promise.all(Array.from({ length: h.n }, (_, i) => AsyncStorage.getItem(`${KEY}-${slot}${i}`))); if (ps.every(p => p !== null)) return cleanDisk(JSON.parse(ps.join(''))); } } catch { /* unreadable: start again with the starter files */ }
  return { files: { ...STARTER }, dirs: ['data', 'quests'], git: {} };
}
const num = (v: any) => Number.isInteger(v) && v >= 0 && v < 99;
/** An emoji is two characters long: never cut one in half, or it is lost. */
export function pieces(s: string, cut = CUT): string[] { const o: string[] = []; for (let i = 0; i < s.length;) { let j = Math.min(s.length, i + cut); if (j < s.length && s.charCodeAt(j - 1) >= 0xd800 && s.charCodeAt(j - 1) < 0xdc00) j--; o.push(s.slice(i, j)); i = j; } return o.length ? o : ['']; }
/** Writes a complete new copy first and only then switches over, so a crash in the middle loses nothing. Says whether it worked. */
export function saveDisk(d: Disk): Promise<boolean> {
  if (sizeOf(d) > ROOM) return Promise.resolve(false); const ps = pieces(JSON.stringify(d)), n = ps.length;
  const job = busy.then(async () => { const to = slot === 'a' ? 'b' : 'a', old = slot; try { for (let i = 0; i < n; i++) await AsyncStorage.setItem(`${KEY}-${to}${i}`, ps[i]); await AsyncStorage.setItem(KEY, JSON.stringify({ slot: to, n })); slot = to; } catch { return false; } try { const gone = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith(`${KEY}-${old}`) || (k.startsWith(`${KEY}-${to}`) && Number(k.slice(KEY.length + 2)) >= n)); for (const k of gone) await AsyncStorage.removeItem(k); } catch { /* only leftovers */ } return true; });
  busy = job; return job;
}
export const wipeDisk = () => { busy = busy.then(async () => { try { for (const k of (await AsyncStorage.getAllKeys()).filter(q => q.startsWith(KEY))) await AsyncStorage.removeItem(k); } catch { /* nothing to erase */ } }); return busy; };
