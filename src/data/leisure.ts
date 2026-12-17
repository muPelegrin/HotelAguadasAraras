/** Fonte: home, /o-hotel, /day-use e Políticas do Hotel (horários e uso dos ofurôs). */
import type { Photo } from './suites';

export const POOL = {
  name: 'Piscina principal',
  temperature: 'Temperatura ambiente',
  text: 'Uma piscina ampla, cercada por gramado, palmeiras e pela mata alta do hotel.',
  hours: 'Funciona das 10h às 22h.',
  photo: {
    slug: 'piscina-aerea',
    alt: 'Vista aérea da piscina principal, com a tenda branca, espreguiçadeiras, gramado e prédios do hotel entre as árvores',
  } satisfies Photo,
};

export const OFUROS = {
  name: 'Três ofurôs',
  count: 3,
  temperature: '32 °C',
  text: 'Ofurôs de madeira sob as árvores, para relaxar o ano todo.',
  usage: 'Uso mediante disponibilidade e agendamento prévio na recepção.',
  photos: [
    { slug: 'ofuro-3', alt: 'Ofurô de madeira sob pergolado, iluminado pela luz dourada do fim de tarde entre as árvores' },
    { slug: 'ofuro-2', alt: 'Ofurô redondo de madeira sob pergolado no bosque do hotel' },
  ] satisfies Photo[],
};

/** Itens sem foto oficial (ex.: quadra de areia) aparecem sem imagem, nunca com foto de outro lugar. */
export type LeisureItem = { id: string; name: string; text: string; photo?: Photo };

export const LEISURE: LeisureItem[] = [
  {
    id: 'redario',
    name: 'Redário',
    text: 'Redes estendidas na sombra, em meio à natureza.',
    photo: { slug: 'redario-1', alt: 'Rede azul estendida entre postes de madeira na sombra das árvores, sobre chão de terra' },
  },
  {
    id: 'bar-molhado',
    name: 'Bar molhado',
    text: 'Drinks e caipirinhas sem sair da área da piscina.',
    photo: { slug: 'piscina-bar-molhado-1653', alt: 'Piscina com a tenda branca do bar molhado e guarda-sóis azuis' },
  },
  {
    id: 'playground',
    name: 'Playground infantil',
    text: 'Brinquedos no gramado, entre as árvores do bosque.',
    photo: { slug: 'playground-3', alt: 'Playground colorido com escorregadores no gramado, cercado por árvores altas' },
  },
  {
    id: 'quadra',
    name: 'Quadra de areia',
    text: 'Espaço para o jogo da tarde, incluído também no Day Use.',
  },
  {
    id: 'natureza',
    name: 'Áreas verdes',
    text: 'Caminhos sob a copa de árvores altas, com sombra o dia inteiro.',
    photo: { slug: 'caminho-bosque', alt: 'Calçada entrando no bosque com o sol filtrado pelas copas das árvores' },
  },
];

export const ABOUT = {
  lead: 'O Hotel Água das Araras une a serenidade da zona rural a um atendimento acolhedor.',
  text: 'Fica em Paraguaçu Paulista, com amplo espaço verde para atividades ao ar livre, uma equipe pronta para atender cada hóspede com carinho e eficiência, e salas e salões para eventos, reuniões e encontros de família.',
  mission:
    'Propiciar uma lembrança afetiva marcante para a história de vida de nossos clientes.',
  facts: [
    { title: 'Ambiente familiar e seguro', text: 'Pensado para casais, famílias e grupos.' },
    { title: 'Gastronomia caseira', text: 'Comida de casa, servida no restaurante do hotel.' },
    { title: 'Pet friendly', text: 'Seu pet é bem-vindo. Consulte as condições com a Central de Reservas.' },
  ],
  photos: {
    main: { slug: 'fachada-palmeiras', alt: 'Fachada amarela de um bloco de apartamentos com palmeiras e jardim sob o céu azul' },
    detail: { slug: 'caminho-bosque', alt: 'Calçada que entra no bosque do hotel, com luz do sol entre as árvores' },
  } satisfies Record<string, Photo>,
};
