import { Platform } from 'react-native';
import { type Note, plan } from './remind';
type Who = { streak: number; lastDay: string; freezes: number };
/** Plans the next reminders on this phone, or cancels them all with null. `ask`: may the phone show its permission question? Says whether it worked. */
export async function remindDaily(hour: number | null, s: Who, ask = true): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const N = require('expo-notifications') as typeof import('expo-notifications');
    if (hour === null) { await N.cancelAllScheduledNotificationsAsync(); return true; }
    const p = ask ? await N.requestPermissionsAsync() : await N.getPermissionsAsync(); if (!p.granted) return false;
    if (Platform.OS === 'android') await N.setNotificationChannelAsync('daily', { name: 'Daily reminder', importance: N.AndroidImportance.DEFAULT });
    await N.cancelAllScheduledNotificationsAsync();
    for (const n of plan(Date.now(), hour, s) as Note[]) await N.scheduleNotificationAsync({ content: { title: n.title, body: n.body }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: n.at, channelId: 'daily' } });
    return true;
  } catch { return false; }
}
