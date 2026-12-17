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

/**
 * Movimento reduzido, economia de dados, conexão 2G/3G ou aparelho modesto: sem vídeo e sem WebGL.
 * Função autocontida (sem imports nem variáveis externas): o hero a injeta como texto num script inline
 * para decidir sobre o vídeo antes de o JavaScript da página carregar.
 */
export function isLiteEnvironment(w: Window): boolean {
  const nav = w.navigator as NavigatorExtras;
  const conn = nav.connection;
  return (
    w.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    Boolean(conn && conn.saveData) ||
    ['slow-2g', '2g', '3g'].indexOf((conn && conn.effectiveType) || '') !== -1 ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
    (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2)
  );
}

export function readMotionPrefs(): MotionPrefs {
  if (typeof window === 'undefined') return SERVER;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const next = { reduced, lite: isLiteEnvironment(window), ready: true };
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
