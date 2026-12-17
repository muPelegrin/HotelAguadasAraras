/** SEO técnico e dados estruturados — apenas informações confirmadas (docs/auditoria). */
import { HOTEL } from '@/data/hotel';
import { REVIEW_PLATFORMS } from '@/data/reputation';
import { OMNIBEES_HOME } from './booking';

export const SEO = {
  title: 'Hotel Água das Araras | Lazer, Day Use e eventos em Paraguaçu Paulista',
  description:
    'Hotel de lazer em Paraguaçu Paulista (SP): piscina, três ofurôs a 32 °C, suítes para famílias e casais, Day Use e salões para eventos. Reserve online.',
  ogImage: '/og.jpg',
};

export function buildJsonLd() {
  const base = HOTEL.siteUrl;
  const address = {
    '@type': 'PostalAddress',
    streetAddress: HOTEL.address.street,
    addressLocality: HOTEL.address.city,
    addressRegion: HOTEL.address.state,
    postalCode: HOTEL.address.zip,
    addressCountry: 'BR',
  };
  const sameAs = [HOTEL.social.instagram, HOTEL.social.facebook, ...REVIEW_PLATFORMS.filter((p) => p.name !== 'Google').map((p) => p.url)];
  const amenity = (name: string) => ({ '@type': 'LocationFeatureSpecification', name, value: true });

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${base}/#organizacao`,
        name: HOTEL.name,
        legalName: HOTEL.legalName,
        taxID: HOTEL.cnpj,
        url: `${base}/`,
        logo: `${base}/brand/logo-preta.webp`,
        email: HOTEL.email,
        telephone: '+55 18 3361-2121',
        address,
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        name: HOTEL.name,
        url: `${base}/`,
        inLanguage: 'pt-BR',
        publisher: { '@id': `${base}/#organizacao` },
      },
      {
        '@type': ['Hotel', 'LocalBusiness'],
        '@id': `${base}/#hotel`,
        name: HOTEL.name,
        description: SEO.description,
        url: `${base}/`,
        image: [`${base}${SEO.ogImage}`],
        logo: `${base}/brand/logo-preta.webp`,
        telephone: '+55 18 3361-2121',
        email: HOTEL.email,
        address,
        geo: { '@type': 'GeoCoordinates', latitude: HOTEL.geo.lat, longitude: HOTEL.geo.lng },
        hasMap: HOTEL.links.mapsSearch,
        checkinTime: HOTEL.checkIn,
        checkoutTime: HOTEL.checkOut,
        petsAllowed: true,
        currenciesAccepted: 'BRL',
        amenityFeature: [
          amenity('Piscina principal em temperatura ambiente'),
          amenity('Três ofurôs a 32 °C'),
          amenity('Bar molhado'),
          amenity('Restaurante com gastronomia caseira'),
          amenity('Redário'),
          amenity('Playground infantil'),
          amenity('Quadra de areia'),
          amenity('Wi-Fi gratuito'),
          amenity('Estacionamento gratuito'),
          amenity('Ar-condicionado nas suítes'),
          amenity('Salão de eventos para até 700 pessoas'),
          amenity('Salas para reuniões e convenções'),
          amenity('Aceita pets'),
        ],
        sameAs,
        parentOrganization: { '@id': `${base}/#organizacao` },
        potentialAction: { '@type': 'ReserveAction', target: OMNIBEES_HOME, name: 'Reservar hospedagem' },
      },
    ],
  };
}
