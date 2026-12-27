import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, View } from 'react-native';
import { useFonts } from 'expo-font';
import * as SystemUI from 'expo-system-ui';
import * as Splash from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DarkTheme, DefaultTheme, NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { initAudio, sfx, warmUp } from './src/audio';
import { LESSONS } from './src/content';
import { useDue } from './src/engine/useDue';
import type { Routes } from './src/nav';
import { remindDaily } from './src/engine/notify';
import { useStore } from './src/store';
import { useSaving } from './src/store/safe';
import { useTheme } from './src/theme';
import { Icon, IconName } from './src/ui/Icon';
import { Guard } from './src/ui/Guard';
import { Mascot } from './src/ui/Mascot';
import { Btn, MAXW, T } from './src/ui/kit';
import { Guide, Learn, WorldMap } from './src/screens/Learn';
import { Codex, ConceptPage, Memory } from './src/screens/Memory';
import { Library } from './src/screens/Library';
import { Formulas, Interview, LabTab, NetLab, Papers, ProjectPage, Projects, Sandbox } from './src/screens/Lab';
import { QuestPage } from './src/screens/QuestPage';
import { LiveApp, PartPage, SystemPage } from './src/screens/SystemPage';
import { MasterPage, MasterPart, Seals } from './src/screens/Masters';
import { Studio } from './src/screens/Studio';
import { Album, Badges, Me, Quests, Road, Settings, Shop } from './src/screens/Me';
import { Onboarding } from './src/screens/Onboarding';
import { Player } from './src/screens/Player';
import { Stage, expose } from './src/screens/Stage';

Splash.preventAutoHideAsync().catch(() => {});
if (__DEV__) setTimeout(() => expose(ref), 0);
const Stack = createNativeStackNavigator<Routes>(), Tab = createBottomTabNavigator(), ref = createNavigationContainerRef<Routes>();

const TABS: Record<string, IconName> = { Learn: 'home', Memory: 'brain', Lab: 'flask', Quests: 'trophy', Me: 'user' };
function TabBar({ state, navigation }: BottomTabBarProps) {
  const th = useTheme(), ins = useSafeAreaInsets(), due = useDue(), claim = useStore(s => s.quests.list.some(q => q.have >= q.goal && !q.claimed));
  return (
    <View style={{ borderTopWidth: 2, borderTopColor: th.line, backgroundColor: th.bg, paddingBottom: Math.max(6, ins.bottom - 6), paddingTop: 6 }}>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', width: '100%', maxWidth: MAXW, alignSelf: 'center', paddingHorizontal: 6 }}>
        {state.routes.map((r, i) => {
          const on = state.index === i, dot = r.name === 'Memory' ? due : r.name === 'Quests' && claim ? -1 : 0;
          return (
            <Pressable key={r.key} testID={'tab-' + r.name} accessibilityRole="tab" accessibilityLabel={r.name} accessibilityState={{ selected: on }} onPress={() => { sfx('tap'); if (!on) navigation.navigate(r.name); }} style={{ flex: 1, alignItems: 'center' }}>
              <View style={{ alignItems: 'center', paddingVertical: 6, width: '94%', borderRadius: 15, borderWidth: 2, borderColor: on ? th.blue : 'transparent', backgroundColor: on ? th.blueSoft : 'transparent' }}>
                <Icon n={TABS[r.name]} s={27} c={on ? th.blue : th.faint} c2={on ? th.blueSoft : th.bg} />
                <T w="x" s={11.5} c={on ? th.blueInk : th.sub}>{r.name}</T>
                {dot !== 0 && <View style={{ position: 'absolute', top: 1, right: '16%', minWidth: 18, height: 18, borderRadius: 9, backgroundColor: th.bad, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><T w="x" s={11} c="#fff">{dot < 0 ? '!' : dot > 99 ? '99+' : dot}</T></View>}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
function Tabs() {
  return <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={p => <TabBar {...p} />}><Tab.Screen name="Learn" component={Learn} /><Tab.Screen name="Memory" component={Memory} /><Tab.Screen name="Lab" component={LabTab} /><Tab.Screen name="Quests" component={Quests} /><Tab.Screen name="Me" component={Me} /></Tab.Navigator>;
}

/** The phone won't save: say so before anything gets lost. */
function Full() {
  const ok = useSaving(s => s.ok), th = useTheme(), ins = useSafeAreaInsets(); if (ok) return null;
  return <View accessibilityRole="alert" pointerEvents="none" style={{ position: 'absolute', left: 12, right: 12, top: ins.top + 6, borderRadius: 16, backgroundColor: th.bad, padding: 12 }}><T w="x" s={14.5} c="#fff" a="center">Your phone can’t save right now. Free up some space, then keep going.</T></View>;
}
function Oops({ retry }: { retry: () => void }) {
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 16 }}><Mascot size={170} mood="sad" /><T w="h" s={25} a="center">I tripped over a cable</T><T s={16} a="center">Your progress is safe. Let’s plug me back in.</T><Btn label="Restart" onPress={retry} style={{ alignSelf: 'stretch' }} /></View>;
}

export default function App() {
  const [loaded, fail] = useFonts({ Fredoka_500Medium, Fredoka_600SemiBold, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, JetBrainsMono_500Medium: require('./assets/fonts/JetBrainsMono_500Medium.ttf'), JetBrainsMono_700Bold: require('./assets/fonts/JetBrainsMono_700Bold.ttf'), ComputeySigns: require('./assets/fonts/ComputeySigns.ttf') }); // the same font without joined-up signs: beginners must see == and !=, not ═ and ≠
  const ready = useStore(s => s.ready), onboarded = useStore(s => s.onboarded), th = useTheme(), first = useRef(false), [late, setLate] = useState(false);
  useEffect(() => {
    initAudio(); warmUp();
    const a = AppState.addEventListener('change', v => { if (v === 'active') useStore.getState().tick(); }), m = setInterval(() => useStore.getState().tick(), 60000), t = setTimeout(() => setLate(true), 4000);
    return () => { a.remove(); clearInterval(m); clearTimeout(t); };
  }, []);
  const show = ready && (loaded || !!fail || late);
  useEffect(() => { if (show) Splash.hideAsync().catch(() => {}); }, [show]);
  // reminders are written for their own day, so they are planned again whenever you come by or practise
  const hour = useStore(s => s.settings.remind), last = useStore(s => s.lastDay), day = useStore(s => s.quests.day);
  useEffect(() => { if (ready && hour !== null) void remindDaily(hour, useStore.getState(), false); }, [ready, hour, last, day]);
  useEffect(() => { SystemUI.setBackgroundColorAsync(th.bg).catch(() => {}); }, [th.bg]);
  const onReady = useCallback(() => { if (first.current) { first.current = false; ref.navigate('Player', { kind: 'lesson', id: LESSONS[0].id }); } }, []);
  if (!show) return <View style={{ flex: 1, backgroundColor: '#6E43DB' }} />; // same colour as the splash screen, so there is no flash
  const base = th.dark ? DarkTheme : DefaultTheme;
  return (
    <SafeAreaProvider style={{ backgroundColor: th.bg }}>
      <StatusBar style={th.dark ? 'light' : 'dark'} />
      <Guard fallback={retry => <Oops retry={retry} />}>{!onboarded ? <Onboarding onDone={() => { first.current = true; }} /> : (
        <NavigationContainer ref={ref} onReady={onReady} documentTitle={{ enabled: false }} theme={{ ...base, colors: { ...base.colors, background: th.bg, card: th.bg, text: th.ink, border: th.line, primary: th.primary } }}>
          <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: th.bg } }}>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="Player" component={Player} options={{ animation: 'slide_from_bottom', gestureEnabled: false }} />
            <Stack.Screen name="Map" component={WorldMap} options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="Guide" component={Guide} />
            <Stack.Screen name="Codex" component={Codex} /><Stack.Screen name="Concept" component={ConceptPage} />
            <Stack.Screen name="Shop" component={Shop} /><Stack.Screen name="Badges" component={Badges} /><Stack.Screen name="Album" component={Album} /><Stack.Screen name="Settings" component={Settings} /><Stack.Screen name="Road" component={Road} />
            <Stack.Screen name="Projects" component={Projects} /><Stack.Screen name="Project" component={ProjectPage} /><Stack.Screen name="Papers" component={Papers} /><Stack.Screen name="Library" component={Library} /><Stack.Screen name="Interview" component={Interview} /><Stack.Screen name="Formulas" component={Formulas} />
            <Stack.Screen name="Sandbox" component={Sandbox} /><Stack.Screen name="NetLab" component={NetLab} /><Stack.Screen name="System" component={SystemPage} /><Stack.Screen name="Part" component={PartPage} /><Stack.Screen name="LiveApp" component={LiveApp} /><Stack.Screen name="Master" component={MasterPage} /><Stack.Screen name="MasterPart" component={MasterPart} /><Stack.Screen name="Seals" component={Seals} /><Stack.Screen name="Studio" component={Studio} options={{ gestureEnabled: false }} /><Stack.Screen name="Quest" component={QuestPage} options={{ gestureEnabled: false }} />
            {__DEV__ && <Stack.Screen name="Stage" component={Stage} />}
          </Stack.Navigator>
        </NavigationContainer>
      )}</Guard>
      <Full />
    </SafeAreaProvider>
  );
}
