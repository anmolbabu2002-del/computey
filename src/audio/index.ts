import { Platform } from 'react-native';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useStore } from '../store';

const FILES = {
  correct1: require('../../assets/sounds/correct1.wav'), correct2: require('../../assets/sounds/correct2.wav'), correct3: require('../../assets/sounds/correct3.wav'),
  correct4: require('../../assets/sounds/correct4.wav'), correct5: require('../../assets/sounds/correct5.wav'), wrong: require('../../assets/sounds/wrong.wav'),
  combo: require('../../assets/sounds/combo.wav'), tap: require('../../assets/sounds/tap.wav'), select: require('../../assets/sounds/select.wav'), match: require('../../assets/sounds/match.wav'),
  tick: require('../../assets/sounds/tick.wav'), whoosh: require('../../assets/sounds/whoosh.wav'), gem: require('../../assets/sounds/gem.wav'), heart: require('../../assets/sounds/heart.wav'),
  heal: require('../../assets/sounds/heal.wav'), unlock: require('../../assets/sounds/unlock.wav'), chest: require('../../assets/sounds/chest.wav'), streak: require('../../assets/sounds/streak.wav'),
  complete: require('../../assets/sounds/complete.wav'), perfect: require('../../assets/sounds/perfect.wav'), levelup: require('../../assets/sounds/levelup.wav'),
  boss: require('../../assets/sounds/boss.wav'), hit: require('../../assets/sounds/hit.wav'), win: require('../../assets/sounds/win.wav'),
};
export type Sfx = keyof typeof FILES;
const players: Partial<Record<Sfx, AudioPlayer>> = {};

export function initAudio() {
  // Respect the ring switch and mix with the learner's own music.
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false } as any).catch(() => {});
}
/** The sounds you hear all the time are loaded early, one by one, so the first tap is as quick as the tenth. */
export function warmUp() {
  if (Platform.OS === 'web') return;
  (['tap', 'select', 'correct1', 'correct2', 'wrong', 'match', 'whoosh', 'correct3', 'tick', 'complete'] as Sfx[]).forEach((n, i) => setTimeout(() => { try { players[n] ??= createAudioPlayer(FILES[n]); } catch { /* then it loads when it is needed */ } }, 1200 + i * 140));
}
export function sfx(name: Sfx) {
  if (!useStore.getState().settings.sound) return;
  try {
    const p = (players[name] ??= createAudioPlayer(FILES[name]));
    Promise.resolve(p.seekTo(0)).catch(() => {});
    const r: any = p.play(); if (r?.catch) r.catch(() => {});
  } catch { /* sound is never worth crashing for */ }
}
/** The correct-answer chime climbs the scale as the combo grows. */
export const sfxCorrect = (combo: number) => sfx(('correct' + Math.min(5, Math.max(1, combo))) as Sfx);

export function buzz(k: 'light' | 'medium' | 'heavy' | 'ok' | 'bad' | 'pick') {
  if (Platform.OS === 'web' || !useStore.getState().settings.haptics) return;
  const h = k === 'ok' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : k === 'bad' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    : k === 'pick' ? Haptics.selectionAsync() : Haptics.impactAsync(k === 'light' ? Haptics.ImpactFeedbackStyle.Light : k === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Heavy);
  h.catch(() => {});
}
