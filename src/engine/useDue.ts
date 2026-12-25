import { useMemo } from 'react';
import { useStore } from '../store';
import { isDue } from './memory';
/** How many learned ideas are ready for review right now. */
export function useDue() { const mem = useStore(s => s.mem); return useMemo(() => { const now = Date.now(); return Object.values(mem).filter(m => isDue(m, now)).length; }, [mem]); }
