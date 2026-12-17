import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildJsonLd, SEO } from '@/lib/seo';

const root = join(__dirname, '..', '..');

describe('structured data', () => {
  const graph = buildJsonLd()['@graph'] as Record<string, unknown>[];
  const hotel = graph.find((n) => Array.isArray(n['@type']) && (n['@type'] as string[]).includes('Hotel'))!;

  it('describes the hotel with confirmed address, geo, phone and policies', () => {
    expect(hotel.name).toBe('Hotel Água das Araras');
    expect(hotel.telephone).toBe('+55 18 3361-2121');
    expect(hotel.address).toMatchObject({ streetAddress: 'Estrada do Sapé, km 01, S/N, Zona Rural', addressLocality: 'Paraguaçu Paulista', addressRegion: 'SP', postalCode: '19714-899', addressCountry: 'BR' });
    expect(hotel.geo).toMatchObject({ latitude: -22.4190133, longitude: -50.6058379 });
    expect(hotel.checkinTime).toBe('14:00');
    expect(hotel.checkoutTime).toBe('12:00');
    expect(hotel.petsAllowed).toBe(true);
  });

  it('points the reserve action at the official engine', () => {
    expect(hotel.potentialAction).toMatchObject({ '@type': 'ReserveAction', target: 'https://book.omnibees.com/hotelresults?q=5501' });
  });

  it('publishes no rating and nothing unconfirmed', () => {
    const text = JSON.stringify(buildJsonLd());
    expect(text).not.toContain('aggregateRating');
    expect(text).not.toContain('review');
    expect(text).not.toMatch(/aquecid/i);
  });

  it('lists the main salon capacity as the official site does', () => {
    expect(JSON.stringify(hotel.amenityFeature)).toContain('Salão de eventos para até 700 pessoas');
  });
});

describe('metadata', () => {
  it('keeps title and description within search result limits', () => {
    expect(SEO.title.length).toBeLessThanOrEqual(70);
    expect(SEO.description.length).toBeGreaterThan(110);
    expect(SEO.description.length).toBeLessThanOrEqual(160);
    expect(SEO.description).toContain('Paraguaçu Paulista');
  });
});

describe('static export', () => {
  it('ships sitemap, robots and the social preview image', () => {
    expect(existsSync(join(root, 'public', 'og.jpg'))).toBe(true);
    const out = join(root, 'out');
    if (existsSync(out)) {
      expect(readFileSync(join(out, 'sitemap.xml'), 'utf8')).toContain('https://www.aguadasararas.com.br/');
      expect(readFileSync(join(out, 'robots.txt'), 'utf8')).toMatch(/Sitemap: https:\/\/www\.aguadasararas\.com\.br\/sitemap\.xml/);
      const html = readFileSync(join(out, 'index.html'), 'utf8');
      expect(html).toContain('application/ld+json');
      expect(html).toContain('og:image');
    }
  });
});
