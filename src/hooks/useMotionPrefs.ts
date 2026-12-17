'use client';

import { useSyncExternalStore } from 'react';

export type MotionPrefs = {
  /** Usuário pediu menos movimento. */
  reduced: boolean;
  /** Conexão lenta, economia de dados ou aparelho modesto: sem vídeo e sem WebGL. */
  lite: boolean;
  /** Avaliado no navegador (false durante a geração estática e a hidratação). */
  ready: boolean;
};

type NavigatorExtras = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

const SERVER: MotionPrefs = { reduced: false, lite: false, ready: false };
let cache: MotionPrefs | null = null;

export function readMotionPrefs(): MotionPrefs {
  if (typeof window === 'undefined') return SERVER;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = navigator as NavigatorExtras;
  const slow = ['slow-2g', '2g', '3g'].includes(nav.connection?.effectiveType ?? '');
  const saveData = Boolean(nav.connection?.saveData);
  const weak = (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2);
  const next = { reduced, lite: reduced || slow || saveData || weak, ready: true };
  // Mesmo objeto enquanto nada muda (exigência do useSyncExternalStore).
  if (!cache || cache.reduced !== next.reduced || cache.lite !== next.lite) cache = next;
  return cache;
}

function subscribe(onChange: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

export function useMotionPrefs(): MotionPrefs {
  return useSyncExternalStore(subscribe, readMotionPrefs, () => SERVER);
}

const noop = () => () => {};

/** true só no navegador, depois da hidratação — para valores que dependem do relógio ou do aparelho. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
