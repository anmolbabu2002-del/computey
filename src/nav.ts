import { useNavigation } from '@react-navigation/native';
import type { SessionKind } from './store';
export type Routes = {
  Tabs: undefined; Player: { kind: SessionKind; id: string }; Map: undefined; Guide: { world: string; unit: number }; Codex: undefined; Concept: { id: string };
  Shop: undefined; Badges: undefined; Album: undefined; Settings: undefined; Projects: undefined; Project: { id: string }; Papers: undefined; Library: undefined; Interview: undefined; Sandbox: { id: string }; NetLab: undefined; Studio: { tab?: 'files' | 'term' | 'quests' } | undefined; Quest: { id: string }; System: { id: string }; Part: { id: string; n: number }; LiveApp: { id: string }; Master: { id: string; fresh?: boolean }; MasterPart: { id: string; n: number }; Seals: undefined; Formulas: undefined; Road: undefined; Stage: { id: string; seed?: number; locked?: boolean };
};
export type Nav = { navigate: <K extends keyof Routes>(n: K, p?: Routes[K]) => void; replace: <K extends keyof Routes>(n: K, p?: Routes[K]) => void; goBack: () => void; popToTop: () => void };
export const useNav = () => useNavigation() as unknown as Nav;
