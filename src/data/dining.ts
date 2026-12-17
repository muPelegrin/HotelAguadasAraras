/**
 * Fonte: home ("Gastronomia caseira afetiva", "Bar Molhado — Drinks & Caipirinhas"), /day-use (café e almoço).
 * Cardápios e horários não são publicados pelo hotel e por isso não aparecem aqui.
 */
import type { Photo } from './suites';

export const DINING = {
  title: 'Comida de casa, servida sem pressa',
  text: 'A gastronomia do hotel é caseira e afetiva: pratos feitos para reunir a família à mesa, no restaurante cercado pelo verde.',
  moments: [
    { name: 'Restaurante', text: 'Café da manhã e almoço caseiro, inclusive para quem vem no Day Use.' },
    { name: 'Bar molhado', text: 'Drinks e caipirinhas à beira da piscina.' },
    { name: 'Datas especiais', text: 'Ceias e almoços temáticos nos pacotes de feriado.' },
  ],
  photos: {
    plate: { slug: 'prato-caseiro', alt: 'Prato caseiro com arroz, carne ao molho e batatas fritas, com taça de vidro sobre a mesa de madeira' },
    room: { slug: 'restaurante', alt: 'Varanda do restaurante com mesas e cadeiras de madeira sob cobertura translúcida e plantas ao fundo' },
    outside: { slug: 'area-restaurante-externa', alt: 'Área externa do restaurante com mesas de madeira, pergolado branco e árvores' },
    night: { slug: 'piscina-noite-lua-2049', alt: 'Tenda iluminada à beira da piscina à noite, com palmeiras e a lua entre nuvens' },
  } satisfies Record<string, Photo>,
};
