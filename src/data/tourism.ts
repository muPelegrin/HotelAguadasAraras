/**
 * Fonte: aguadasararas.com.br/turismo. Textos do hotel, resumidos sem acrescentar fatos.
 * Distâncias não são publicadas e não aparecem. A situação da Maria Fumaça aguarda confirmação (docs/auditoria).
 */
export type Attraction = { name: string; kind: string; text: string; mapsQuery: string; contact?: string };

const maps = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const TOURISM: (Attraction & { mapsUrl: string })[] = [
  {
    name: 'Jardim das Cerejeiras e Fonte Luminosa',
    kind: 'Cartão-postal',
    text: 'Criado pela colônia japonesa no fim dos anos 1950, é um pedaço do Japão no interior paulista. A floração acontece em julho, e ao lado fica a Fonte Luminosa.',
    mapsQuery: 'Jardim das Cerejeiras, Paraguaçu Paulista - SP',
  },
  {
    name: 'Grande Lago',
    kind: 'Parque aquático',
    text: 'Parque Aquático Prefeito Benedicto Benício, com 20 quiosques, pedalinhos, praia de areia, quadras esportivas, pista de caminhada e marina.',
    mapsQuery: 'Grande Lago, Paraguaçu Paulista - SP',
    contact: '(18) 99729-6790',
  },
  {
    name: 'Maria Fumaça',
    kind: 'História',
    text: 'Locomotiva histórica e patrimônio cultural da cidade, aberta à visitação.',
    mapsQuery: 'Maria Fumaça, Paraguaçu Paulista - SP',
  },
  {
    name: 'Igreja Matriz',
    kind: 'Centro',
    text: 'No centro da cidade, imponente e cheia de história.',
    mapsQuery: 'Igreja Matriz, Paraguaçu Paulista - SP',
  },
  {
    name: 'Tocha Olímpica',
    kind: 'Monumento',
    text: 'Exposta no ginásio municipal, marca a passagem da tocha olímpica pela cidade. Nos fins de semana, a visita deve ser agendada.',
    mapsQuery: 'Ginásio Municipal, Paraguaçu Paulista - SP',
  },
  {
    name: 'Casa dos Artesãos',
    kind: 'Cultura e artesanato',
    text: 'Feira e loja permanente de artesanato feito à mão por artistas da região. Boa parada para lembranças.',
    mapsQuery: 'Casa dos Artesãos, Paraguaçu Paulista - SP',
  },
].map((a) => ({ ...a, mapsUrl: maps(a.mapsQuery) }));
