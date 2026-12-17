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

export type Testimonial = {
  quote: string;
  author: string;
  /** Rótulo exatamente como o hotel publica (plataforma ou ocasião). */
  source: string;
  topic: 'hospedagem' | 'eventos';
};

/**
 * Depoimentos publicados pelo próprio hotel em aguadasararas.com.br (home e /eventos), copiados sem edição.
 * Uso liberado pelo hotel em 17/12/2026. Não acrescente depoimentos que não estejam publicados pelo hotel.
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    quote: 'Lugar maravilhoso para descansar com a família! A piscina e os ofurôs fazem toda a diferença. Comida caseira deliciosa e atendimento impecável.',
    author: 'Leandro A.',
    source: 'Tripadvisor',
    topic: 'hospedagem',
  },
  {
    quote:
      'Quarto extremamente limpo, cama muito confortável e equipe nota 10. O redário e os ofurôs a 32°C sob as árvores são perfeitos para renovar as energias!',
    author: 'Sandra & Família',
    source: 'Booking.com',
    topic: 'hospedagem',
  },
  {
    quote:
      'Realizamos o evento corporativo da nossa empresa no Salão Água das Araras. Estrutura fantástica, climatização impecável e gastronomia de alto nível.',
    author: 'Camila Martins',
    source: 'Google Reviews',
    topic: 'eventos',
  },
  {
    quote:
      'Um dia que ficará para sempre em nossa memória e no coração. Nosso sincero obrigado pelo carinho de toda a equipe. Foi neste lugar incrível que comemoramos a nossa história!',
    author: 'Célia & Marcos Garms',
    source: 'Bodas de Prata',
    topic: 'eventos',
  },
];
