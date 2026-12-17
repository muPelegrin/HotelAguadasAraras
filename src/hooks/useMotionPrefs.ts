'use client';

import { useEffect, useState } from 'react';

export type MotionPrefs = {
  /** Usuário pediu menos movimento. */
  reduced: boolean;
  /** Conexão lenta, economia de dados ou aparelho modesto: sem vídeo e sem WebGL. */
  lite: boolean;
  /** Ainda não avaliado (primeira renderização no cliente). */
  ready: boolean;
};

type NavigatorExtras = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

export function readMotionPrefs(): MotionPrefs {
  if (typeof window === 'undefined') return { reduced: false, lite: false, ready: false };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = navigator as NavigatorExtras;
  const slow = ['slow-2g', '2g', '3g'].includes(nav.connection?.effectiveType ?? '');
  const saveData = Boolean(nav.connection?.saveData);
  const weak = (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2);
  return { reduced, lite: reduced || slow || saveData || weak, ready: true };
}

export function useMotionPrefs(): MotionPrefs {
  const [prefs, setPrefs] = useState<MotionPrefs>({ reduced: false, lite: false, ready: false });
  useEffect(() => {
    const update = () => setPrefs(readMotionPrefs());
    update();
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return prefs;
}
