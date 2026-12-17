'use client';

import type { getGsap } from '@/animations/gsap';

type Tools = ReturnType<typeof getGsap>;

/** 1 quando o centro do item coincide com `center`; cai linearmente até 0 a `span` de distância. */
export function proximity(center: number, itemCenter: number, span: number): number {
  return Math.max(0, 1 - Math.abs(itemCenter - center) / span);
}

/**
 * Profundidade da linha do tempo horizontal: cada parada cresce ao se aproximar do centro da tela, a foto
 * desliza dentro da moldura no sentido contrário e o horário anda um pouco à frente. Lê só posições
 * guardadas (offsetLeft) e o deslocamento atual da trilha, sem medir o layout a cada quadro.
 * `update` vai no `onUpdate` do tween horizontal (roda a cada quadro, inclusive durante o scrub suavizado);
 * `measure` no `onRefresh` (as posições mudam com a largura); `reset` devolve a escala natural dos itens.
 */
export function timelineDepth(
  { gsap }: Tools,
  track: HTMLElement,
  items: HTMLElement[],
): { update: () => void; measure: () => void; reset: () => void } {
  type Entry = { el: HTMLElement; center: number; photo: (v: number) => void; time: (v: number) => void };
  let entries: Entry[] = [];
  const measure = () => {
    entries = items.map((el) => ({
      el,
      center: el.offsetLeft + el.offsetWidth / 2,
      photo: gsap.quickSetter(el.querySelector('img'), 'xPercent') as (v: number) => void,
      time: gsap.quickSetter(el.querySelector('time'), 'x', 'px') as (v: number) => void,
    }));
  };
  measure();
  const update = () => {
    const x = Number(gsap.getProperty(track, 'x')) || 0;
    const mid = window.innerWidth / 2;
    const span = window.innerWidth * 0.75;
    for (const e of entries) {
      const c = e.center + x;
      const k = proximity(mid, c, span);
      e.el.style.transform = `scale(${(0.86 + 0.14 * k).toFixed(4)})`;
      const rel = Math.max(-1, Math.min(1, (c - mid) / span));
      e.photo(-8 * rel);
      e.time(-46 * rel);
    }
  };
  update();
  const reset = () => items.forEach((el) => (el.style.transform = ''));
  return { update, measure, reset };
}
