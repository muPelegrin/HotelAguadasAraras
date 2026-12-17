import type { Station } from './mascot-states';

/**
 * Onde a arara aparece, na ordem da página. Poucas estações, cada uma com propósito:
 * topo (observa o título), lazer (sobre a borda da foto da piscina), "Um dia" (atrás de uma foto da trilha)
 * e o convite final (olha para os botões). No celular, só topo e final.
 */
export const STATIONS: Station[] = [
  { id: 'hero', anchor: '#inicio', y: 0.3, visible: 0.45, scale: 1, mobile: true },
  { id: 'lazer', anchor: '[data-station="lazer"]', y: 0.42, visible: 0.5, scale: 1, mobile: false },
  { id: 'dia', anchor: '[data-station="dia"]', y: 0.5, visible: 0.42, scale: 0.9, mobile: false, behind: '[data-station="dia"]' },
  { id: 'final', anchor: '[data-station="final"]', y: 0.36, visible: 0.5, scale: 1, mobile: true },
];
