/** What the daily reminders say. Every one is written for its own day, so none can boast about a streak that is long gone. */
import { DAY, dayKey } from './util';

export type Note = { at: number; title: string; body: string };
const HI = ['Axi is waiting for you', 'Two minutes for your brain?', 'Your neurons miss you!', 'A tiny lesson is ready', 'Psst… got a minute?', 'Still curious?'];
const LINES = ['One small step today and you’re 1% further.', 'I saved you a flashback. Do you still remember it?', 'Two minutes. One idea. Let’s go!', 'The next idea is a fun one, promise.', 'Old ideas fade first. A quick workout brings them back.', 'You already know more than you think.'];
/** The next eight days. Nobody came? Then the last one says goodbye instead of nagging for ever. */
export function plan(now: number, hour: number, s: { streak: number; lastDay: string; freezes: number }): Note[] {
  const d = new Date(now), done = s.lastDay === dayKey(now), out: Note[] = [];
  for (let i = done ? 1 : 0; out.length < 8; i++) {
    const at = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, hour).getTime(); if (at <= now) continue;
    const k = out.length, missed = i - (done ? 1 : 0), alive = s.streak > 1 && missed <= s.freezes && s.lastDay !== '', q = Math.floor(at / DAY) % LINES.length;
    out.push(k === 7 ? { at, title: 'I’ll stop buzzing now', body: 'These reminders don’t seem to help. I’m here whenever you feel like it!' } : { at, title: alive && missed === 0 ? `Keep your ${s.streak}-day streak alive!` : alive ? `Your ${s.streak}-day streak is on ice` : HI[q], body: alive && missed ? 'A streak freeze saved it. Come back before it melts!' : LINES[q] });
  }
  return out;
}
