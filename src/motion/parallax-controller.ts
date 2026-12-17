'use client';

import type { getGsap } from '@/animations/gsap';
import { depthTravel } from './motion-config';

type Tools = ReturnType<typeof getGsap>;

/**
 * Parallax em camadas: todo elemento com `data-depth` dentro de `root` percorre a tela na sua própria
 * velocidade (só transform). As camadas de uma seção usam a seção como gatilho, então ficam
 * sincronizadas entre si e alinhadas quando a seção está no meio da tela.
 */
export function layerParallax({ gsap }: Tools, root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-depth]').forEach((el) => {
    const depth = Number(el.dataset.depth);
    if (!Number.isFinite(depth) || depth === 1) return;
    const { from, to } = depthTravel(depth);
    gsap.fromTo(
      el,
      { yPercent: from },
      {
        yPercent: to,
        ease: 'none',
        scrollTrigger: { trigger: el.closest('section') ?? root, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
}
