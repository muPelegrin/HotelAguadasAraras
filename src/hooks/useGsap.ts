'use client';

import { useEffect, useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { getGsap } from '@/animations/gsap';
import { readMotionPrefs, type MotionPrefs } from './useMotionPrefs';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

type Setup = (tools: ReturnType<typeof getGsap> & { prefs: MotionPrefs; root: HTMLElement }) => void | (() => void);

/**
 * Executa animações GSAP dentro de um gsap.context escopado ao elemento raiz, com limpeza automática.
 * Com prefers-reduced-motion o callback não roda: o conteúdo fica no estado final, estático.
 */
export function useGsap(root: RefObject<HTMLElement | null>, setup: Setup, deps: DependencyList = []) {
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const prefs = readMotionPrefs();
    if (prefs.reduced) return;
    const tools = getGsap();
    let extraCleanup: void | (() => void);
    const ctx = tools.gsap.context(() => {
      extraCleanup = setup({ ...tools, prefs, root: el });
    }, el);
    return () => {
      if (typeof extraCleanup === 'function') extraCleanup();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
