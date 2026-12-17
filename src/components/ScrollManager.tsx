'use client';

import { useEffect } from 'react';
import { getGsap } from '@/animations/gsap';

/**
 * Seções fixadas (pin) acrescentam altura depois do carregamento. Quando o visitante chega com uma âncora
 * na URL (#eventos, por exemplo), a posição muda; aqui reposicionamos depois do primeiro cálculo do GSAP.
 */
export function ScrollManager() {
  useEffect(() => {
    const { ScrollTrigger } = getGsap();
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (!hash) return;
    const realign = () => {
      const target = document.getElementById(hash);
      if (target) target.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
    };
    let timer = window.setTimeout(realign, 300);
    const onRefresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(realign, 50);
    };
    ScrollTrigger.addEventListener('refresh', onRefresh);
    const stop = () => ScrollTrigger.removeEventListener('refresh', onRefresh);
    // Até o visitante interagir (ou 6 s, para aparelhos lentos em que as seções fixadas montam mais tarde):
    // depois disso, a rolagem é dele.
    const done = window.setTimeout(stop, 6000);
    window.addEventListener('wheel', stop, { once: true, passive: true });
    window.addEventListener('touchstart', stop, { once: true, passive: true });
    window.addEventListener('keydown', stop, { once: true });
    return () => {
      stop();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
      window.clearTimeout(timer);
      window.clearTimeout(done);
    };
  }, []);
  return null;
}
