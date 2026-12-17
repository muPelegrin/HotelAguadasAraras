import { expect, test } from '@playwright/test';
import { collectErrors, stubExternal } from './helpers';

test.beforeEach(async ({ context }) => {
  await stubExternal(context);
});

test('hero states the proposition with the official location', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seu refúgio em meio à natureza.');
  await expect(page.locator('#inicio')).toContainText('Paraguaçu Paulista');
});

test('hero paints the aerial photo first (eager, high priority) and the video plays muted inline', async ({ page }) => {
  await page.goto('/');
  const photo = page.locator('#inicio img').first();
  await expect(photo).toHaveAttribute('loading', 'eager');
  await expect(photo).toHaveAttribute('fetchpriority', 'high');
  await expect(page.locator('#inicio picture source[type="image/avif"]').first()).toHaveAttribute('srcset', /hero-aereo-480\.avif 480w/);
  const video = page.locator('#inicio video');
  await expect(video).not.toHaveAttribute('poster', /.+/);
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted && v.playsInline)).toBe(true);
});

test('the hero video starts loading from the HTML, before the JavaScript bundles run', async ({ page }) => {
  await page.route('**/_next/static/chunks/**', (r) => r.abort());
  await page.goto('/');
  await expect(page.locator('#inicio video')).toHaveAttribute('src', /\/media\/hero-(480|720)\.mp4$/);
});

test('data saver keeps the hero video from downloading', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'connection', { configurable: true, get: () => ({ saveData: true, effectiveType: '4g' }) });
  });
  const videoRequests: string[] = [];
  page.on('request', (r) => {
    if (/\/media\/hero-\d+\.mp4/.test(r.url())) videoRequests.push(r.url());
  });
  await page.goto('/');
  await page.waitForTimeout(1200);
  await expect(page.locator('#inicio video')).not.toHaveAttribute('src', /.+/);
  expect(videoRequests).toEqual([]);
});

test('the first scroll folds the hero media into a rounded window', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.locator('#inicio .hero-frame').evaluate((el) => getComputedStyle(el).clipPath)).toContain('round');
});

test('the headline enters word by word but keeps its accessible text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1 .hero-word')).toHaveCount(6);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seu refúgio em meio à natureza.');
});

test('reduced motion keeps the hero still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForTimeout(800);
  const video = page.locator('#inicio video');
  expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await expect(page.locator('#inicio canvas')).toHaveCount(0);
});

test('Reservar hospedagem in the hero opens the booking dialog', async ({ page }) => {
  await page.goto('/');
  await page.locator('#inicio').getByRole('button', { name: 'Reservar hospedagem' }).click();
  await expect(page.getByRole('dialog', { name: 'Reservar hospedagem' })).toBeVisible();
});

test('Conhecer o hotel scrolls to the hotel section', async ({ page }) => {
  await page.goto('/');
  await page.locator('#inicio').getByRole('link', { name: 'Conhecer o hotel' }).click();
  await expect(page).toHaveURL(/#hotel$/);
});

test('package band lists Natal and Réveillon in December 2026', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-17T10:00:00-03:00'));
  await page.goto('/');
  const band = page.getByRole('region', { name: 'Datas especiais' });
  await expect(band).toContainText('Pacote de Natal');
  await expect(band).toContainText('23/12 a 27/12');
  await expect(band).toContainText('Réveillon');
});

test('package band disappears after the last package ends', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-05T10:00:00-03:00'));
  await page.goto('/');
  await page.waitForTimeout(300);
  await expect(page.getByRole('region', { name: 'Datas especiais' })).toHaveCount(0);
});

test('forced WebGL droplets render over the video without console errors', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/?3d=force');
  await expect(page.locator('#inicio canvas[data-ready="true"]')).toHaveCount(1, { timeout: 15_000 });
  await page.mouse.move(700, 400);
  await page.mouse.move(900, 300, { steps: 8 });
  await page.waitForTimeout(1200);
  expect(errors).toEqual([]);
});
