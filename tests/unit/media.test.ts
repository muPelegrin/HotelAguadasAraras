import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..', '..');
const manifestPath = join(root, 'src', 'data', 'media-manifest.json');

type Entry = { w: number; h: number; widths: number[]; color: string };

function loadManifest(): Record<string, Entry> {
  return JSON.parse(readFileSync(manifestPath, 'utf8'));
}

describe('media pipeline', () => {
  it('generates a manifest', () => {
    expect(existsSync(manifestPath)).toBe(true);
  });

  it('has one entry per source photo', () => {
    const sources = readdirSync(join(root, 'assets', 'source', 'photos')).map((f) => f.replace(/\.[^.]+$/, ''));
    const manifest = loadManifest();
    expect(Object.keys(manifest).sort()).toEqual(sources.sort());
  });

  it('never upscales and every variant exists on disk', () => {
    const manifest = loadManifest();
    for (const [slug, entry] of Object.entries(manifest)) {
      expect(entry.widths.length, slug).toBeGreaterThan(0);
      for (const w of entry.widths) {
        expect(w, `${slug} width ${w}`).toBeLessThanOrEqual(entry.w);
        for (const ext of ['avif', 'webp']) {
          expect(existsSync(join(root, 'public', 'media', `${slug}-${w}.${ext}`)), `${slug}-${w}.${ext}`).toBe(true);
        }
      }
      expect(entry.color).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it('offers the hero still and intermediate widths for sharper srcset choices', () => {
    const manifest = loadManifest();
    expect(manifest['hero-aereo'].widths).toEqual([480, 720, 960, 1280]);
  });

  it('ships the brand files and the compressed hero video', () => {
    for (const f of [
      'public/brand/logo-branca.webp',
      'public/brand/logo-preta.webp',
      'public/media/hero-720.mp4',
      'public/media/hero-480.mp4',
    ]) {
      expect(existsSync(join(root, f)), f).toBe(true);
    }
  });
});
