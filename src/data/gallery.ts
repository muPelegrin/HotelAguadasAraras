/**
 * Galeria oficial (aguadasararas.com.br/galeria). As categorias foram reagrupadas pelo que cada foto mostra.
 * Os horários da linha do tempo vêm do carimbo gravado na própria foto ou do nome original do arquivo
 * (ex.: PANO_20230819_075822 → 07:58). Ver docs/auditoria, seção 4.
 */
import type { Photo } from './suites';

export type GalleryCategory = 'piscina' | 'natureza' | 'suites' | 'gastronomia' | 'eventos';

export const GALLERY_CATEGORIES: { id: GalleryCategory; label: string }[] = [
  { id: 'piscina', label: 'Piscina e ofurôs' },
  { id: 'natureza', label: 'Natureza e lazer' },
  { id: 'suites', label: 'Suítes' },
  { id: 'gastronomia', label: 'Gastronomia' },
  { id: 'eventos', label: 'Eventos' },
];

export type GalleryItem = Photo & { category: GalleryCategory };

export const GALLERY: GalleryItem[] = [
  { slug: 'piscina-tenda-1721', category: 'piscina', alt: 'Piscina principal azul-cobalto com a tenda branca e árvores altas sob céu azul' },
  { slug: 'piscina-manha-0758', category: 'piscina', alt: 'Panorama da piscina e do gramado pela manhã, com espreguiçadeiras e tenda branca' },
  { slug: 'ofuro-3', category: 'piscina', alt: 'Ofurô de madeira sob pergolado, cercado por árvores com luz dourada de fim de tarde' },
  { slug: 'redario-1132', category: 'natureza', alt: 'Redes azuis e verdes estendidas entre troncos de madeira na sombra das árvores' },
  { slug: 'evento-salao-araras', category: 'eventos', alt: 'Salão Água das Araras decorado para recepção com mesas, flores e iluminação cênica' },
  { slug: 'restaurante', category: 'gastronomia', alt: 'Varanda do restaurante com mesas e cadeiras de madeira sob cobertura translúcida' },
  { slug: 'bosque-1040', category: 'natureza', alt: 'Caminho de cimento atravessando o gramado entre árvores altas, com playground ao fundo' },
  { slug: 'piscina-crepusculo-1854', category: 'piscina', alt: 'Silhueta do hotel e das árvores refletida na piscina ao entardecer' },
  { slug: 'suite-deluxe-2', category: 'suites', alt: 'Suíte Deluxe com cama de casal, cabeceira de madeira e armário com frigobar' },
  { slug: 'ofuro-1', category: 'piscina', alt: 'Ofurô em pergolado de madeira com placa de identificação, entre árvores e caminho de pedra' },
  { slug: 'piscina-noite-1900', category: 'piscina', alt: 'Piscina iluminada à noite com a tenda branca e os prédios do hotel ao fundo' },
  { slug: 'prato-caseiro', category: 'gastronomia', alt: 'Prato com arroz, carne ao molho e batatas fritas servido em mesa de madeira' },
  { slug: 'fachada-palmeiras', category: 'natureza', alt: 'Fachada amarela de um bloco de apartamentos com palmeiras e jardim sob céu azul' },
  { slug: 'playground-3', category: 'natureza', alt: 'Playground colorido com escorregadores sobre o gramado, cercado por árvores' },
  { slug: 'evento-sala-ipe', category: 'eventos', alt: 'Sala Ipê com mesas em formato U e projeção, iluminada em verde' },
  { slug: 'piscina-bar-molhado-1653', category: 'piscina', alt: 'Piscina com a tenda do bar molhado e guarda-sóis azuis à tarde' },
  { slug: 'caminho-bosque', category: 'natureza', alt: 'Calçada que entra no bosque com o sol filtrado pelas copas das árvores' },
  { slug: 'suite-familia-2', category: 'suites', alt: 'Suíte Piscina Família com cama de casal e camas de solteiro' },
  { slug: 'piscina-noite-lua-2049', category: 'piscina', alt: 'Área da piscina à noite com tenda iluminada, palmeiras e a lua entre nuvens' },
  { slug: 'festa-espuma-2', category: 'natureza', alt: 'Hóspedes brincando em uma festa de espuma no gramado do hotel' },
  { slug: 'redario-1', category: 'natureza', alt: 'Rede azul entre postes de madeira no chão de terra sob as árvores' },
  { slug: 'evento-sala-copaiba', category: 'eventos', alt: 'Sala Copaíba com mesas cobertas em preto, telão e luz colorida' },
  { slug: 'piscina-tarde-1609', category: 'piscina', alt: 'Piscina principal à tarde com tenda branca e prédios do hotel entre as árvores' },
  { slug: 'sala-recreacao', category: 'natureza', alt: 'Sala de recreação infantil com pebolim, piscina de bolinhas e tapete colorido' },
  { slug: 'suite-triplo-2', category: 'suites', alt: 'Suíte Standard Triplo com cama de casal e abajures' },
  { slug: 'bloco-apartamentos-1230', category: 'natureza', alt: 'Bloco de apartamentos visto do alto, com jardim e árvores ao lado' },
  { slug: 'piscina-noite-1901', category: 'piscina', alt: 'Piscina ao anoitecer com o prédio iluminado refletido na água' },
  { slug: 'playground-1', category: 'natureza', alt: 'Playground no gramado entre as árvores, visto por trás de um tronco com espinhos' },
  { slug: 'evento-sala-araucaria', category: 'eventos', alt: 'Sala Araucária com cadeiras voltadas para a tela de projeção' },
  { slug: 'ofuro-2', category: 'piscina', alt: 'Ofurô redondo de madeira sob pergolado no bosque' },
  { slug: 'festa-espuma-1', category: 'natureza', alt: 'Crianças fantasiadas brincando na espuma no gramado' },
  { slug: 'piscina-aerea', category: 'piscina', alt: 'Vista aérea da piscina principal, da tenda, do gramado e dos prédios do hotel cercados de árvores' },
  { slug: 'suite-duplo-2', category: 'suites', alt: 'Suíte Standard Duplo com cama de casal e mesas de cabeceira' },
  { slug: 'bosque-5', category: 'natureza', alt: 'Folhagens de palmeira em primeiro plano e o playground ao fundo no bosque' },
  { slug: 'piscina-panorama', category: 'piscina', alt: 'Panorama da piscina com tenda branca, guarda-sóis e prédios entre árvores altas' },
  { slug: 'festa-espuma-3', category: 'natureza', alt: 'Espuma cobrindo o gramado com árvores e céu azul ao fundo' },
  { slug: 'area-restaurante-externa', category: 'gastronomia', alt: 'Área externa do restaurante com mesas de madeira, pergolado branco e árvores' },
  { slug: 'suites-ambiente', category: 'suites', alt: 'Suíte com cama de casal, quadros de flores na parede e porta para a área externa' },
];

export type TimelineStop = Photo & { time: string; caption: string; tone: string; ink: 'light' | 'dark' };

/** "Um dia no Água das Araras": paleta da arara atravessando o dia. */
export const DAY_TIMELINE: TimelineStop[] = [
  { time: '07:58', slug: 'piscina-manha-0758', tone: '#2E7A4E', ink: 'light', caption: 'A piscina ainda calma, antes do primeiro mergulho.', alt: 'Panorama da piscina e do gramado pela manhã' },
  { time: '10:40', slug: 'bosque-1040', tone: '#3F8B57', ink: 'light', caption: 'Sombra fresca no bosque, a caminho do playground.', alt: 'Caminho entre árvores altas com playground ao fundo' },
  { time: '11:32', slug: 'redario-1132', tone: '#1D6E8F', ink: 'light', caption: 'O redário espera quem quer desacelerar.', alt: 'Redes estendidas na sombra das árvores' },
  { time: '12:30', slug: 'bloco-apartamentos-1230', tone: '#0A5FA8', ink: 'light', caption: 'Meio-dia entre o jardim e as suítes.', alt: 'Bloco de apartamentos com jardim e árvores' },
  { time: '16:09', slug: 'piscina-tarde-1609', tone: '#0B6FC0', ink: 'light', caption: 'Tarde de piscina em temperatura ambiente.', alt: 'Piscina principal com tenda branca à tarde' },
  { time: '16:53', slug: 'piscina-bar-molhado-1653', tone: '#E0A21E', ink: 'dark', caption: 'Uma caipirinha no bar molhado.', alt: 'Piscina com a tenda do bar molhado e guarda-sóis' },
  { time: '17:21', slug: 'piscina-tenda-1721', tone: '#F5C330', ink: 'dark', caption: 'A luz dourada começa a baixar.', alt: 'Piscina azul com tenda branca sob o céu do fim da tarde' },
  { time: '18:54', slug: 'piscina-crepusculo-1854', tone: '#E8782A', ink: 'dark', caption: 'O céu se acende e a água repete o céu.', alt: 'Silhueta do hotel refletida na piscina ao entardecer' },
  { time: '19:00', slug: 'piscina-noite-1900', tone: '#C83D17', ink: 'light', caption: 'As luzes da piscina tomam conta da noite.', alt: 'Piscina iluminada à noite com a tenda branca' },
  { time: '20:49', slug: 'piscina-noite-lua-2049', tone: '#0B1A3A', ink: 'light', caption: 'Lua sobre as palmeiras. Até amanhã.', alt: 'Área da piscina à noite com a lua entre nuvens' },
];
