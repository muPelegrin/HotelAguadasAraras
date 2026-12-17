import { describe, expect, it } from 'vitest';
import manifest from '@/data/media-manifest.json';
import { HOTEL } from '@/data/hotel';
import { SUITES, SUITE_AMENITIES } from '@/data/suites';
import { EVENT_SPACES } from '@/data/events';
import { GALLERY, DAY_TIMELINE, GALLERY_CATEGORIES } from '@/data/gallery';
import { DAY_USE } from '@/data/dayuse';
import { LEISURE, POOL, OFUROS } from '@/data/leisure';
import { DINING } from '@/data/dining';
import { TOURISM } from '@/data/tourism';
import { PACKAGES, activePackages } from '@/data/packages';
import { REVIEW_PLATFORMS, visibleRatings, REVIEW_THEMES, TESTIMONIALS } from '@/data/reputation';
import { NAV } from '@/data/nav';

const all = { HOTEL, SUITES, SUITE_AMENITIES, EVENT_SPACES, GALLERY, DAY_TIMELINE, DAY_USE, LEISURE, POOL, OFUROS, DINING, TOURISM, PACKAGES, REVIEW_PLATFORMS, REVIEW_THEMES, TESTIMONIALS, NAV };
const allText = JSON.stringify(all);

function collectPhotos(value: unknown, out: { slug: string; alt: string }[] = []) {
  if (Array.isArray(value)) value.forEach((v) => collectPhotos(v, out));
  else if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>;
    if (typeof o.slug === 'string' && 'alt' in o) out.push({ slug: o.slug, alt: String(o.alt) });
    Object.values(o).forEach((v) => collectPhotos(v, out));
  }
  return out;
}

describe('confirmed facts', () => {
  it('keeps the official contacts', () => {
    expect(HOTEL.phones.reception.display).toBe('(18) 3361-2121');
    expect(HOTEL.phones.reservations.wa).toBe('5518997012121');
    expect(HOTEL.phones.events.wa).toBe('5518997765107');
    expect(HOTEL.cnpj).toBe('65.297.860/0001-84');
    expect(HOTEL.address.full).toBe('Estrada do Sapé, km 01, S/N, Zona Rural, Paraguaçu Paulista - SP, CEP 19714-899');
    expect(HOTEL.geo).toEqual({ lat: -22.4190133, lng: -50.6058379 });
  });

  it('lists the four suites with their official capacities', () => {
    expect(SUITES.map((s) => [s.name, s.capacity])).toEqual([
      ['Suíte Deluxe', 4],
      ['Suíte Standard Duplo', 2],
      ['Suíte Piscina Família', 5],
      ['Suíte Standard Triplo', 3],
    ]);
    expect(SUITE_AMENITIES).toEqual(['Ar-condicionado', 'Wi-Fi gratuito', 'Frigobar abastecido', 'Cofre eletrônico', 'TV', 'Secador de cabelo', 'Voltagem 220 V']);
    SUITES.forEach((s) => expect(s.photos.length).toBe(4));
  });

  it('lists the event spaces with official areas and dimensions', () => {
    const byName = Object.fromEntries(EVENT_SPACES.map((s) => [s.name, s]));
    expect(Object.keys(byName)).toEqual(['Salão Água das Araras', 'Sala Copaíba', 'Sala Araucária', 'Sala Ipê']);
    expect(byName['Sala Copaíba'].areaM2).toBe(293);
    expect(byName['Sala Copaíba'].dims).toEqual({ w: 19.3, d: 15.35, h: 3 });
    expect(byName['Sala Araucária'].areaM2).toBe(210);
    expect(byName['Sala Araucária'].dims).toEqual({ w: 13.7, d: 15.35, h: 2.6 });
    expect(byName['Sala Ipê'].areaM2).toBe(70);
    expect(byName['Sala Ipê'].dims).toEqual({ w: 10.2, d: 6.6, h: 3 });
    expect(byName['Salão Água das Araras'].areaM2).toBeUndefined();
  });

  it('describes the Day Use exactly as published', () => {
    expect(DAY_USE.buyUrl).toBe('https://vendas.aguadasararas.com.br/');
    expect(DAY_USE.included).toHaveLength(6);
    expect(DAY_USE.advanceBooking).toMatch(/vagas limitadas por dia/);
  });

  it('gives the main salon the capacity the hotel publishes', () => {
    expect(EVENT_SPACES[0]).toMatchObject({ name: 'Salão Água das Araras', capacity: 700 });
    expect(EVENT_SPACES.slice(1).every((s) => s.capacity === undefined)).toBe(true);
  });

  it('separates the room-temperature pool from the 32 °C ofurôs', () => {
    expect(POOL.temperature).toBe('Temperatura ambiente');
    expect(OFUROS.count).toBe(3);
    expect(OFUROS.temperature).toBe('32 °C');
  });
});

describe('things that must not be published', () => {
  it('never calls anything heated', () => {
    expect(allText).not.toMatch(/aquecid/i);
  });

  it('shows no rating until the hotel confirms it', () => {
    expect(visibleRatings()).toEqual([]);
    expect(REVIEW_PLATFORMS.map((p) => p.name)).toEqual(['Google', 'Tripadvisor', 'Booking.com']);
  });

  it('quotes only the testimonials the hotel publishes, word for word', () => {
    expect(TESTIMONIALS.map((t) => [t.author, t.source, t.topic])).toEqual([
      ['Leandro A.', 'Tripadvisor', 'hospedagem'],
      ['Sandra & Família', 'Booking.com', 'hospedagem'],
      ['Camila Martins', 'Google Reviews', 'eventos'],
      ['Célia & Marcos Garms', 'Bodas de Prata', 'eventos'],
    ]);
    expect(TESTIMONIALS[1].quote).toBe(
      'Quarto extremamente limpo, cama muito confortável e equipe nota 10. O redário e os ofurôs a 32°C sob as árvores são perfeitos para renovar as energias!',
    );
    expect(TESTIMONIALS[3].quote).toBe(
      'Um dia que ficará para sempre em nossa memória e no coração. Nosso sincero obrigado pelo carinho de toda a equipe. Foi neste lugar incrível que comemoramos a nossa história!',
    );
  });
});

describe('media references', () => {
  const photos = collectPhotos(all);

  it('references only generated photos', () => {
    expect(photos.length).toBeGreaterThan(50);
    for (const p of photos) expect(Object.keys(manifest), p.slug).toContain(p.slug);
  });

  it('gives every photo a descriptive alt text', () => {
    for (const p of photos) expect(p.alt.trim().length, p.slug).toBeGreaterThan(12);
  });

  it('puts every gallery item in a known category', () => {
    const ids = GALLERY_CATEGORIES.map((c) => c.id);
    GALLERY.forEach((g) => expect(ids).toContain(g.category));
  });

  it('orders the day timeline by the time written on each photo', () => {
    const times = DAY_TIMELINE.map((d) => d.time);
    expect([...times].sort()).toEqual(times);
    expect(times[0]).toBe('07:58');
  });
});

describe('packages', () => {
  it('shows Natal and Réveillon in December 2026', () => {
    expect(activePackages(new Date('2026-12-17T12:00:00-03:00')).map((p) => p.id)).toEqual(['natal-2026', 'reveillon-2026']);
  });

  it('keeps Réveillon on its last day and hides everything after it', () => {
    expect(activePackages(new Date('2027-01-03T20:00:00-03:00')).map((p) => p.id)).toEqual(['reveillon-2026']);
    expect(activePackages(new Date('2027-01-04T12:00:00-03:00'))).toEqual([]);
  });
});
