/**
 * Dados institucionais confirmados no site oficial (aguadasararas.com.br — rodapé, /contato, JSON-LD).
 * Ver docs/auditoria/2026-12-17-matriz-de-auditoria.md.
 */
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { OMNIBEES_HOME } from '@/lib/booking';

const lat = -22.4190133;
const lng = -50.6058379;

export const HOTEL = {
  name: 'Hotel Água das Araras',
  legalName: 'Água das Araras Hospedagem LTDA',
  cnpj: '65.297.860/0001-84',
  siteUrl: 'https://www.aguadasararas.com.br',
  address: {
    street: 'Estrada do Sapé, km 01, S/N, Zona Rural',
    city: 'Paraguaçu Paulista',
    state: 'SP',
    zip: '19714-899',
    full: 'Estrada do Sapé, km 01, S/N, Zona Rural, Paraguaçu Paulista - SP, CEP 19714-899',
    reference: 'Próximo à Etec',
  },
  geo: { lat, lng },
  phones: {
    reception: { display: '(18) 3361-2121', tel: '+551833612121' },
    reservations: { display: '(18) 99701-2121', wa: '5518997012121' },
    events: { display: '(18) 99776-5107', wa: '5518997765107', tel: '+5518997765107' },
  },
  email: 'reservas@aguadasararas.com.br',
  social: {
    instagram: 'https://www.instagram.com/aguadasararas/',
    facebook: 'https://www.facebook.com/AguaDasArarasHotel',
  },
  checkIn: '14:00',
  checkOut: '12:00',
  links: {
    booking: OMNIBEES_HOME,
    dayUse: 'https://vendas.aguadasararas.com.br/',
    policies: 'https://www.aguadasararas.com.br/politicas-do-hotel',
    packages: 'https://www.aguadasararas.com.br/pacotes',
    mapsSearch: 'https://www.google.com/maps/search/?api=1&query=Hotel%20%C3%81gua%20das%20Araras%20Paragua%C3%A7u%20Paulista',
    directions: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    waze: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
    mapEmbed: `https://www.google.com/maps?q=${lat},${lng}&z=15&hl=pt-BR&output=embed`,
  },
} as const;

export const WHATSAPP = {
  reservations: buildWhatsAppUrl(HOTEL.phones.reservations.wa, 'Olá! Gostaria de informações sobre hospedagem no Hotel Água das Araras.'),
  events: buildWhatsAppUrl(HOTEL.phones.events.wa, 'Olá! Gostaria de informações sobre eventos no Hotel Água das Araras.'),
  groups: buildWhatsAppUrl(
    HOTEL.phones.reservations.wa,
    'Olá! Gostaria de um orçamento de Day Use para grupo (empresa, escola, igreja ou agência).',
  ),
  pets: buildWhatsAppUrl(HOTEL.phones.reservations.wa, 'Olá! Quero me hospedar com meu pet. Quais são as condições?'),
};
