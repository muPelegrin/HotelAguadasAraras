import type { Station } from './mascot-states';

/**
 * Onde a arara aparece, na ordem da página. Poucas estações, cada uma com propósito:
 * topo (observa o título), lazer (surge por trás do cartão dos ofurôs, sobre a borda da piscina), "Um dia"
 * (espia por cima de uma foto da trilha e se esconde atrás dela quando a foto passa) e o convite final
 * (olha para os botões). No celular, só topo e final. Nas estações com `behind`, a altura acompanha a borda
 * superior da foto (a arara "se apoia" nela) e a foto recorta a arara.
 */
export const STATIONS: Station[] = [
  { id: 'hero', anchor: '#inicio', y: 0.44, yPhone: 0.22, visible: 0.45, scale: 1, mobile: true },
  { id: 'lazer', anchor: '[data-station="lazer"]', y: 0.42, visible: 0.5, scale: 1, mobile: false, behind: '[data-mascot-behind="lazer"]' },
  { id: 'dia', anchor: '[data-station="dia"]', y: 0.5, visible: 0.42, scale: 0.9, mobile: false, behind: '[data-mascot-behind="dia"]' },
  { id: 'final', anchor: '[data-station="final"]', y: 0.36, yPhone: 0.2, visible: 0.5, scale: 1, mobile: true },
];
