/** Files in and out of the app: send one to a computer or a friend, bring one in from the phone. */
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { base } from '../py/path';

const MIME: Record<string, string> = { py: 'text/x-python', csv: 'text/csv', ipynb: 'application/x-ipynb+json', json: 'application/json', md: 'text/markdown' }, mime = (n: string) => MIME[n.split('.').pop() ?? ''] ?? 'text/plain';
/** Opens the phone's share sheet. On the web it is a download. */
export async function send(path: string, text: string): Promise<boolean> {
  const name = base(path);
  try {
    if (Platform.OS === 'web') { const u = URL.createObjectURL(new Blob([text], { type: mime(name) })), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true; }
    if (!(await Sharing.isAvailableAsync())) return false; const f = new File(Paths.cache, name); if (f.exists) f.delete(); f.create(); f.writeSync(text); await Sharing.shareAsync(f.uri, { mimeType: mime(name), dialogTitle: name }); return true;
  } catch { return false; }
}
export const BIG = 1e6;
/** Lets the user pick a file. Gives the reason when it can't be used. */
export async function pick(max = BIG): Promise<{ name: string; text: string } | { why: string } | null> {
  try {
    const r = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false }); if (r.canceled || !r.assets[0]) return null; const a = r.assets[0], name = a.name.replace(/[/\\]/g, '-').replace(/^\.+/, '') || 'file.txt';
    if ((a.size ?? 0) > max) return { why: `That file is over ${Math.round(max / 1e6)} MB. Try a smaller piece of it.` }; const text = Platform.OS === 'web' ? await a.file!.text() : await new File(a.uri).text();
    if (text.includes('\0') || (text.match(/\uFFFD/g)?.length ?? 0) > 4) return { why: 'Only text files work here: .py, .ipynb, .csv, .json, .txt or .md' }; return { name, text: text.replace(/\r\n/g, '\n') };
  } catch { return { why: 'That file could not be opened.' }; }
}
