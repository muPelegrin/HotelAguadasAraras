'use client';

import type { getGsap } from '@/animations/gsap';
import { clipFor, type ClipShape } from './motion-config';

type Tools = ReturnType<typeof getGsap>;
type Range = { scrub?: boolean; start?: string; end?: string; trigger?: Element };

/**
 * Revela `el` por recorte. Com `scrub`, a abertura acompanha a rolagem; sem, abre uma vez ao entrar.
 * Interpolado pelo GSAP (mesma estrutura de valores), então o `revert` do contexto devolve o estilo original.
 */
export function revealClip(
  { gsap }: Tools,
  el: HTMLElement | null,
  shape: ClipShape,
  opts: Range & { origin?: { x: number; y: number } } = {},
): void {
  if (!el) return;
  const { scrub = false, origin, trigger = el } = opts;
  gsap.fromTo(
    el,
    { clipPath: clipFor(shape, 0, origin) },
    {
      clipPath: clipFor(shape, 1, origin),
      ease: scrub ? 'none' : 'expo.out',
      duration: scrub ? 1 : 1.5,
      scrollTrigger: scrub
        ? { trigger, start: opts.start ?? 'top 85%', end: opts.end ?? 'top 25%', scrub: true }
        : { trigger, start: opts.start ?? 'top 88%', once: true },
    },
  );
}

/** Entrada em perspectiva: gira de `from` graus até 0 no eixo indicado. */
export function perspectiveIn({ gsap }: Tools, el: HTMLElement | null, axis: 'x' | 'y', from: number, opts: Range = {}): void {
  if (!el) return;
  const prop = axis === 'x' ? 'rotateX' : 'rotateY';
  const { scrub = false, trigger = el } = opts;
  gsap.fromTo(
    el,
    { [prop]: from, transformPerspective: 1200 },
    {
      [prop]: 0,
      ease: scrub ? 'none' : 'expo.out',
      duration: scrub ? 1 : 1.1,
      scrollTrigger: scrub
        ? { trigger, start: opts.start ?? 'top 90%', end: opts.end ?? 'top 40%', scrub: true }
        : { trigger, start: opts.start ?? 'top 85%', once: true },
    },
  );
}
