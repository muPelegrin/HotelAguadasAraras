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
type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/**
 * @param options.defer Monta as animações quando o navegador fica ocioso (padrão). Tira o custo de criar
 * dezenas de ScrollTriggers do momento da hidratação, que atrasava a primeira pintura (LCP/TBT).
 */
export function useGsap(root: RefObject<HTMLElement | null>, setup: Setup, deps: DependencyList = [], options: { defer?: boolean } = {}) {
  const defer = options.defer ?? true;
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const prefs = readMotionPrefs();
    if (prefs.reduced) return;
    let extraCleanup: void | (() => void);
    let ctx: ReturnType<ReturnType<typeof getGsap>['gsap']['context']> | null = null;
    const mount = () => {
      const tools = getGsap();
      ctx = tools.gsap.context(() => {
        extraCleanup = setup({ ...tools, prefs, root: el });
      }, el);
    };
    const w = window as IdleWindow;
    let idleId: number | undefined;
    let timer: number | undefined;
    if (!defer) mount();
    else if (w.requestIdleCallback) idleId = w.requestIdleCallback(mount, { timeout: 900 });
    else timer = window.setTimeout(mount, 120);
    return () => {
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timer !== undefined) window.clearTimeout(timer);
      if (typeof extraCleanup === 'function') extraCleanup();
      ctx?.revert();
    };
  }, deps);
}
