#!/usr/bin/env node
/**
 * Gera as variantes responsivas (AVIF + WebP) das fotos oficiais do hotel, copia os arquivos da marca,
 * recomprime o vídeo aéreo e escreve src/data/media-manifest.json.
 *
 * Originais em assets/source/ (fotos oficiais coletadas em aguadasararas.com.br — ver docs/auditoria).
 * É incremental: arquivos já gerados e mais novos que o original não são refeitos.
 */
import { mkdir, readdir, stat, copyFile, writeFile, readFile, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const run = promisify(execFile);
// fileURLToPath: no Windows, URL.pathname vira "/C:/...", um caminho inválido.
const root = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(root, 'assets', 'source');
const OUT = join(root, 'public', 'media');
const BRAND_OUT = join(root, 'public', 'brand');
const MANIFEST = join(root, 'src', 'data', 'media-manifest.json');
const WIDTHS = [480, 720, 960, 1280, 1600, 2400];

async function isFresh(target, source) {
  if (!existsSync(target)) return false;
  const [t, s] = await Promise.all([stat(target), stat(source)]);
  return t.mtimeMs >= s.mtimeMs;
}

function toHex({ r, g, b }) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

async function processPhoto(file) {
  const input = join(SRC, 'photos', file);
  const slug = basename(file, extname(file));
  const image = sharp(input, { failOn: 'none' }).rotate();
  const meta = await image.metadata();
  const w = meta.width;
  const h = meta.height;
  // Sem ampliação: só larguras menores que o original, mais o próprio original.
  const widths = [...WIDTHS.filter((x) => x < w), w].filter((x, i, a) => a.indexOf(x) === i);
  for (const width of widths) {
    const avif = join(OUT, `${slug}-${width}.avif`);
    const webp = join(OUT, `${slug}-${width}.webp`);
    if (!(await isFresh(avif, input))) {
      await sharp(input).rotate().resize({ width }).avif({ quality: 50, effort: 4 }).toFile(avif);
    }
    if (!(await isFresh(webp, input))) {
      await sharp(input).rotate().resize({ width }).webp({ quality: 74, effort: 5 }).toFile(webp);
    }
  }
  const { dominant } = await sharp(input).resize(64).stats();
  return [slug, { w, h, widths, color: toHex(dominant) }];
}

async function processVideo() {
  const input = join(SRC, 'video', 'hero-drone.mp4');
  const jobs = [
    // Teto de bitrate: o vídeo é fundo de tela, não pode pesar mais que o original (4,4 MB).
    { out: 'hero-720.mp4', scale: '1280:-2', crf: '28', maxrate: '1100k' },
    { out: 'hero-480.mp4', scale: '854:-2', crf: '30', maxrate: '550k' },
  ];
  const pending = [];
  for (const job of jobs) if (!(await isFresh(join(OUT, job.out), input))) pending.push(job);
  if (pending.length === 0) return 'pronto';
  try {
    await run('ffmpeg', ['-version']);
  } catch {
    // Sem ffmpeg o site funciona: o hero mostra a foto parada (primeiro quadro do vídeo) no lugar do vídeo.
    console.warn('media: ffmpeg não encontrado; o vídeo do hero foi pulado (o site mostra a foto parada). Instale o ffmpeg e rode "npm run media" para gerá-lo.');
    return 'pulado (sem ffmpeg)';
  }
  for (const job of pending) {
    const target = join(OUT, job.out);
    await run('ffmpeg', [
      '-y', '-loglevel', 'error', '-i', input, '-an',
      '-vf', `scale=${job.scale}`, '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
      '-preset', 'slow', '-crf', job.crf, '-maxrate', job.maxrate, '-bufsize', job.maxrate.replace('k', '') * 2 + 'k', '-movflags', '+faststart', target,
    ]);
  }
  // A imagem parada do hero (primeiro quadro do vídeo) é a foto 'hero-aereo' em assets/source/photos.
  return 'pronto';
}

/**
 * Em build de CI (Vercel), as variantes já vêm versionadas no repositório. Depois de um git clone as datas
 * dos arquivos não dizem nada, então confere pelo conteúdo do manifesto: se toda foto de origem tem entrada
 * e todo arquivo listado existe, não há o que gerar.
 */
async function committedMediaIsComplete(photos) {
  if (!existsSync(MANIFEST)) return false;
  const manifest = JSON.parse(await readFile(MANIFEST, 'utf8'));
  const slugs = photos.map((f) => basename(f, extname(f)));
  if (slugs.length !== Object.keys(manifest).length || !slugs.every((s) => manifest[s])) return false;
  const files = slugs.flatMap((s) => manifest[s].widths.flatMap((w) => [`${s}-${w}.avif`, `${s}-${w}.webp`]));
  files.push('hero-720.mp4', 'hero-480.mp4');
  return files.every((f) => existsSync(join(OUT, f))) && existsSync(join(root, 'public', 'og.jpg'));
}

/** Apaga variantes que nenhuma foto usa mais (por exemplo, depois de trocar uma foto por outra maior). */
async function pruneOrphans(entries) {
  const keep = new Set(['hero-720.mp4', 'hero-480.mp4']);
  for (const [slug, e] of entries) for (const w of e.widths) for (const ext of ['avif', 'webp']) keep.add(`${slug}-${w}.${ext}`);
  for (const f of await readdir(OUT)) if (!keep.has(f)) await unlink(join(OUT, f));
}

async function main() {
  await mkdir(OUT, { recursive: true });
  await mkdir(BRAND_OUT, { recursive: true });
  const photos = (await readdir(join(SRC, 'photos'))).filter((f) => /\.(webp|jpe?g|png)$/i.test(f)).sort();
  if ((process.env.CI || process.env.VERCEL) && (await committedMediaIsComplete(photos))) {
    console.log('media: variantes versionadas completas; nada a gerar');
    return;
  }
  const entries = [];
  for (const file of photos) entries.push(await processPhoto(file));
  await pruneOrphans(entries);
  for (const f of await readdir(join(SRC, 'brand'))) {
    await copyFile(join(SRC, 'brand', f), join(BRAND_OUT, f));
  }
  const video = await processVideo();
  // Imagem de compartilhamento (Open Graph), 1200 × 630, a partir da foto oficial da piscina.
  const og = join(root, 'public', 'og.jpg');
  const ogSource = join(SRC, 'photos', 'piscina-tenda-1721.webp');
  if (!(await isFresh(og, ogSource))) {
    await sharp(ogSource).resize(1200, 630, { fit: 'cover', position: 'centre' }).jpeg({ quality: 82, mozjpeg: true }).toFile(og);
  }
  const manifest = Object.fromEntries(entries);
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`media: ${entries.length} fotos e marca prontas; vídeo ${video}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
