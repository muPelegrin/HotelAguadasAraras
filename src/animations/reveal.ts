'use client';

import type { getGsap } from './gsap';

type Tools = ReturnType<typeof getGsap>;

/**
 * Revela fotos por máscara quando entram na tela (elementos com data-reveal="mask" ou "mask-x").
 * O estado inicial escondido vem do CSS (.js [data-reveal]), então não há "piscar" antes da hidratação.
 */
export function revealMasks({ gsap, ScrollTrigger }: Tools, root: HTMLElement) {
  const items = root.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!items.length) return;
  ScrollTrigger.batch(Array.from(items), {
    start: 'top 88%',
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.5,
        ease: 'expo.out',
        stagger: 0.12,
      }),
  });
}

/** Parallax vertical simples: o elemento percorre `distance` (em %) enquanto atravessa a tela. */
export function parallax({ gsap }: Tools, el: Element | null, distance: number) {
  if (!el) return;
  gsap.fromTo(
    el,
    { yPercent: -distance / 2 },
    { yPercent: distance / 2, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
  );
}
