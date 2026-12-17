/** Fonte: aguadasararas.com.br/day-use e Políticas do Hotel (toalhas). */
import type { Photo } from './suites';

export const DAY_USE = {
  name: 'Day Use Completo',
  intro:
    'Um dia inteiro de descanso sem precisar pernoitar: piscina principal em temperatura ambiente, ofurôs, redário sob as árvores e almoço caseiro no restaurante do hotel.',
  included: [
    'Café da manhã no restaurante do hotel',
    'Piscina principal em temperatura ambiente',
    'Ofurôs em meio às árvores',
    'Redário, playground infantil e quadra de areia',
    'Almoço completo no restaurante do hotel',
    'Estacionamento e Wi-Fi gratuitos',
  ],
  advanceBooking: 'Reserva antecipada obrigatória: os ingressos têm vagas limitadas por dia.',
  towelNote: 'As toalhas da recepção são exclusivas dos hóspedes; no Day Use, leve a sua.',
  groups:
    'Empresas, escolas, igrejas e agências de turismo têm tarifas e pacotes personalizados para grupos e excursões.',
  buyUrl: 'https://vendas.aguadasararas.com.br/',
  photo: {
    slug: 'piscina-tenda-1721',
    alt: 'Piscina principal azul-cobalto com a tenda branca do bar molhado e árvores altas sob céu azul',
  } satisfies Photo,
} as const;
