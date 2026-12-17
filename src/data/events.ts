/**
 * Fonte: aguadasararas.com.br/eventos. Áreas e dimensões oficiais.
 * Capacidade do salão principal: "Espaço para 700 Pessoas" (home do site oficial), liberada pelo hotel
 * para uso comercial em 17/12/2026. As salas não têm capacidade publicada.
 */
import type { Photo } from './suites';

export type EventSpace = {
  id: string;
  name: string;
  kind: string;
  areaM2?: number;
  /** Pessoas, como publicado pelo hotel. */
  capacity?: number;
  dims?: { w: number; d: number; h: number };
  summary: string;
  features: string[];
  photo: Photo;
};

export const EVENT_SPACES: EventSpace[] = [
  {
    id: 'salao-agua-das-araras',
    name: 'Salão Água das Araras',
    kind: 'Salão principal de grande porte',
    capacity: 700,
    summary: 'Nosso maior e mais suntuoso espaço para grandes eventos sociais e corporativos.',
    features: [
      'Entrada privativa',
      'Climatização adiabática',
      'Banheiros masculino e feminino',
      'Espaço para cozinha',
      'Gerador para locação',
      'Voltagem 220 V',
    ],
    photo: {
      slug: 'evento-salao-araras',
      alt: 'Salão Água das Araras montado para recepção, com mesas, cadeiras brancas, arranjos de flores e iluminação cênica',
    },
  },
  {
    id: 'sala-copaiba',
    name: 'Sala Copaíba',
    kind: 'Com antessala',
    areaM2: 293,
    dims: { w: 19.3, d: 15.35, h: 3 },
    summary: 'Perfeita para treinamentos e convenções, com antessala dedicada a coffee break e credenciamento.',
    features: ['Antessala para coffee break', '14 aparelhos de ar-condicionado', 'Mobiliário configurável', 'Entrada privativa'],
    photo: {
      slug: 'evento-sala-copaiba',
      alt: 'Sala Copaíba preparada para apresentação, com mesas cobertas em preto, telão e iluminação colorida',
    },
  },
  {
    id: 'sala-araucaria',
    name: 'Sala Araucária',
    kind: 'Térrea',
    areaM2: 210,
    dims: { w: 13.7, d: 15.35, h: 2.6 },
    summary: 'Sala térrea com excelente iluminação natural por grandes janelas, ar-condicionado de alta potência e tela para projeção.',
    features: ['7 aparelhos de ar-condicionado', 'Tela para projeção', 'Mobiliário configurável', 'Wi-Fi gratuito'],
    photo: {
      slug: 'evento-sala-araucaria',
      alt: 'Sala Araucária montada em formato auditório, com cadeiras pretas voltadas para a tela de projeção',
    },
  },
  {
    id: 'sala-ipe',
    name: 'Sala Ipê',
    kind: 'Executiva',
    areaM2: 70,
    dims: { w: 10.2, d: 6.6, h: 3 },
    summary: 'Espaço intimista ideal para reuniões de diretoria, workshops e minicursos.',
    features: ['Climatização silenciosa', 'Luz natural abundante', 'Wi-Fi gratuito', 'Voltagem 220 V'],
    photo: {
      slug: 'evento-sala-ipe',
      alt: 'Sala Ipê com mesas em formato U, cadeiras, cavalete e projeção na parede',
    },
  },
];

export const EVENT_TYPES = [
  'Casamento / Bodas',
  'Evento corporativo / Convenção',
  'Treinamento / Workshop',
  'Aniversário / Festa de 15 anos',
  'Encontro familiar / Outros',
] as const;
