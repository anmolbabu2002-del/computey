import { Platform } from 'react-native';
const LINES = ['One tiny lesson and your brain grows 1%.', 'Your neurons miss you!', 'I saved you a flashback. Still remember it?', 'Two minutes. One idea. Let’s go!'];
/** Schedule (or cancel, with null) one local reminder a day. Returns false when it isn't possible. */
export async function remindDaily(hour: number | null, streak: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const N = require('expo-notifications') as typeof import('expo-notifications');
    await N.cancelAllScheduledNotificationsAsync();
    if (hour === null) return true;
    const p = await N.requestPermissionsAsync(); if (!p.granted) return false;
    if (Platform.OS === 'android') await N.setNotificationChannelAsync('daily', { name: 'Daily reminder', importance: N.AndroidImportance.DEFAULT });
    await N.scheduleNotificationAsync({ content: { title: streak > 1 ? `Keep your ${streak}-day streak alive!` : 'Computey is waiting for you', body: LINES[Math.floor(Math.random() * LINES.length)] }, trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId: 'daily' } });
    return true;
  } catch { return false; }
}
