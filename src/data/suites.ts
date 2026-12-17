/** Fonte: aguadasararas.com.br/acomodacoes (textos e fotos oficiais). */

export type Photo = { slug: string; alt: string };

export type Suite = {
  id: string;
  name: string;
  profile: string;
  capacity: number;
  description: string;
  photos: Photo[];
};

export const SUITE_AMENITIES = [
  'Ar-condicionado',
  'Wi-Fi gratuito',
  'Frigobar abastecido',
  'Cofre eletrônico',
  'TV',
  'Secador de cabelo',
  'Voltagem 220 V',
] as const;

export const SUITES: Suite[] = [
  {
    id: 'deluxe',
    name: 'Suíte Deluxe',
    profile: 'Categoria premium',
    capacity: 4,
    description:
      'Nossa acomodação mais exclusiva. Ampla, climatizada com requinte, enxoval de altíssima qualidade e vista privilegiada.',
    photos: [
      { slug: 'suite-deluxe-1', alt: 'Suíte Deluxe com cama de solteiro, TV de parede, ar-condicionado e mesa junto à janela' },
      { slug: 'suite-deluxe-2', alt: 'Suíte Deluxe com cama de casal, cabeceira de madeira, abajures e armário com frigobar e cofre' },
      { slug: 'suite-deluxe-3', alt: 'Vista geral da Suíte Deluxe com camas arrumadas, mesa de apoio e janela com cortinas' },
      { slug: 'suite-deluxe-4', alt: 'Canto da Suíte Deluxe com mesa para dois, janela ampla e armário com frigobar e cofre eletrônico' },
    ],
  },
  {
    id: 'standard-duplo',
    name: 'Suíte Standard Duplo',
    profile: 'Ideal para casais',
    capacity: 2,
    description:
      'Projetada para proporcionar tranquilidade e noites de sono restauradoras em ambiente reservado e silencioso.',
    photos: [
      { slug: 'suite-duplo-2', alt: 'Suíte Standard Duplo com cama de casal, cabeceira de madeira e abajures nas mesas de cabeceira' },
      { slug: 'suite-duplo-1', alt: 'Toalha e amenities com a marca do hotel sobre a bancada da Suíte Standard Duplo' },
      { slug: 'suite-duplo-3', alt: 'Banheiro da Suíte Standard Duplo com box de vidro e bancada de granito' },
      { slug: 'suite-duplo-4', alt: 'Bancada de granito do banheiro da Suíte Standard Duplo com secador de cabelo na parede' },
    ],
  },
  {
    id: 'piscina-familia',
    name: 'Suíte Piscina Família',
    profile: 'Espaço família',
    capacity: 5,
    description:
      'Com localização privilegiada a poucos passos da área de piscina e ofurôs, acomoda famílias maiores com conforto.',
    photos: [
      { slug: 'suite-familia-2', alt: 'Suíte Piscina Família com cama de casal e camas de solteiro lado a lado' },
      { slug: 'suite-familia-1', alt: 'Suíte Piscina Família com várias camas, ar-condicionado e armário de madeira' },
      { slug: 'suite-familia-3', alt: 'Toalha enrolada e amenities sobre bancada de granito na Suíte Piscina Família' },
      { slug: 'suite-familia-4', alt: 'Banheiro da Suíte Piscina Família com bancada de granito e secador de cabelo' },
    ],
  },
  {
    id: 'standard-triplo',
    name: 'Suíte Standard Triplo',
    profile: 'Praticidade',
    capacity: 3,
    description:
      'A combinação perfeita entre funcionalidade e descanso para grupos de amigos ou casais com um filho.',
    photos: [
      { slug: 'suite-triplo-2', alt: 'Suíte Standard Triplo com cama de casal, cabeceira de madeira e abajures' },
      { slug: 'suite-triplo-1', alt: 'Suíte Standard Triplo com cama de casal e cama de solteiro, espelho e porta de entrada' },
      { slug: 'suite-triplo-4', alt: 'Armário da Suíte Standard Triplo com cofre eletrônico, frigobar e janela com cortina' },
      { slug: 'suite-triplo-3', alt: 'Banheiro da Suíte Standard Triplo com box de vidro e bancada de granito' },
    ],
  },
];
