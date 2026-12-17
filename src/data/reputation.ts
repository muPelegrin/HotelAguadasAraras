/**
 * Reputação: nenhuma nota é exibida até o hotel conferir o valor e a data na plataforma.
 * Valores encontrados na auditoria divergem entre fontes (ver docs/auditoria, seção "Reputação").
 * Para publicar uma nota: preencha rating, scale, count e verifiedAt (YYYY-MM-DD).
 */
import { HOTEL } from './hotel';

export type ReviewPlatform = {
  name: 'Google' | 'Tripadvisor' | 'Booking.com';
  url: string;
  rating: number | null;
  scale: number | null;
  count: number | null;
  verifiedAt: string | null;
};

export const REVIEW_PLATFORMS: ReviewPlatform[] = [
  { name: 'Google', url: HOTEL.links.mapsSearch, rating: null, scale: null, count: null, verifiedAt: null },
  {
    name: 'Tripadvisor',
    url: 'https://www.tripadvisor.com.br/Hotel_Review-g2205490-d5223461-Reviews-Hotel_Agua_das_Araras-Paraguacu_Paulista_State_of_Sao_Paulo.html',
    rating: null,
    scale: null,
    count: null,
    verifiedAt: null,
  },
  {
    name: 'Booking.com',
    url: 'https://www.booking.com/hotel/br/resort-agua-das-araras.pt-br.html',
    rating: null,
    scale: null,
    count: null,
    verifiedAt: null,
  },
];

export function visibleRatings(platforms: ReviewPlatform[] = REVIEW_PLATFORMS) {
  return platforms.filter((p) => p.rating !== null && p.scale !== null && p.count !== null && p.verifiedAt !== null);
}

/** Temas que mais se repetem nas avaliações públicas (síntese da auditoria, sem citações nominais). */
export const REVIEW_THEMES = [
  { title: 'Atendimento', text: 'A cordialidade da equipe é o elogio mais frequente.' },
  { title: 'Recreação', text: 'Famílias destacam a equipe de recreação com as crianças.' },
  { title: 'Limpeza', text: 'Quartos limpos e confortáveis aparecem com frequência.' },
  { title: 'Piscina e natureza', text: 'A piscina e o verde ao redor estão entre as lembranças mais citadas.' },
];
