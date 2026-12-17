/**
 * Tokens de movimento da experiência de rolagem e as funções puras que os traduzem em valores CSS.
 * Os aplicadores GSAP ficam em parallax-controller.ts e section-transitions.ts.
 */

/** Profundidades: 1 é o plano de leitura (parado); abaixo de 1 fica atrás e anda menos, acima anda mais. */
export const DEPTH = { far: 0.3, back: 0.6, mid: 1, front: 1.35, near: 1.7 } as const;

/** Deslocamento (em % da altura do elemento) por unidade de profundidade, ao atravessar a tela. */
export const AMPLITUDE = 18;

export const MQ = {
  mobile: '(max-width: 767px)',
  tablet: '(min-width: 768px)',
  desktop: '(min-width: 1024px)',
} as const;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const fmt = (n: number) => `${+n.toFixed(3)}`;

/** yPercent inicial e final de uma camada com profundidade `depth` ao atravessar a tela. */
export function depthTravel(depth: number, amplitude: number = AMPLITUDE): { from: number; to: number } {
  const offset = ((depth - 1) * amplitude) / 2;
  if (offset === 0) return { from: 0, to: 0 };
  return { from: +offset.toFixed(3), to: +(-offset).toFixed(3) };
}

export type ClipShape = 'up' | 'down' | 'left' | 'right' | 'window' | 'circle';

/**
 * Valor de `clip-path` para uma revelação em andamento. `progress` 1 é sempre totalmente aberto.
 * up: surge de baixo para cima · down: de cima para baixo · left: da direita para a esquerda ·
 * right: da esquerda para a direita · circle: abre a partir de `origin` (%) · window: recolhe a imagem
 * cheia numa janela arredondada (0 = cheia, 1 = janela).
 */
export function clipFor(shape: ClipShape, progress: number, origin: { x: number; y: number } = { x: 50, y: 50 }): string {
  const p = clamp01(progress);
  const hidden = fmt((1 - p) * 100);
  switch (shape) {
    case 'up':
      return `inset(${hidden}% 0% 0% 0%)`;
    case 'down':
      return `inset(0% 0% ${hidden}% 0%)`;
    case 'left':
      return `inset(0% 0% 0% ${hidden}%)`;
    case 'right':
      return `inset(0% ${hidden}% 0% 0%)`;
    case 'circle':
      return `circle(${fmt(p * 150)}% at ${fmt(origin.x)}% ${fmt(origin.y)}%)`;
    case 'window':
      return `inset(${fmt(4 * p)}% ${fmt(3 * p)}% ${fmt(9 * p)}% ${fmt(3 * p)}% round ${fmt(28 * p)}px)`;
  }
}
