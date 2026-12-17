import { expect, test } from '@playwright/test';
import { stubExternal } from './helpers';

test.beforeEach(async ({ context }) => {
  await stubExternal(context);
});

test('category filter shows only that category', async ({ page }) => {
  await page.goto('/#galeria');
  const filters = page.getByRole('group', { name: 'Filtrar fotos' });
  await filters.getByRole('button', { name: /^Eventos/ }).click();
  await expect(filters.getByRole('button', { name: /^Eventos/ })).toHaveAttribute('aria-pressed', 'true');
  const items = page.getByTestId('gallery-grid').getByRole('listitem');
  await expect(items).toHaveCount(4);
  for (const cat of await items.evaluateAll((els) => els.map((e) => e.getAttribute('data-category')))) expect(cat).toBe('eventos');
  await filters.getByRole('button', { name: /^Todas/ }).click();
  await expect(items).toHaveCount(38);
});

test('lightbox opens, navigates with arrows, zooms and returns focus', async ({ page }) => {
  await page.goto('/#galeria');
  const grid = page.getByTestId('gallery-grid');
  const first = grid.getByRole('button').first();
  await first.click();
  const viewer = page.getByRole('dialog', { name: /Galeria, foto 1 de 38/ });
  await expect(viewer).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('dialog', { name: /Galeria, foto 2 de 38/ })).toBeVisible();
  await page.getByTestId('lightbox-stage').click();
  await expect(page.getByTestId('lightbox-stage').locator('picture')).toHaveAttribute('style', /--zs: 2\.2/);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(first).toBeFocused();
});

test('day timeline is pinned and moves through the day while scrolling', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no celular a linha do tempo usa rolagem horizontal nativa');
  await page.goto('/');
  const timeline = page.getByTestId('day-timeline');
  await timeline.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const start = Number(await timeline.getAttribute('data-stop'));
  await page.mouse.wheel(0, 2200);
  await page.waitForTimeout(900);
  const later = Number(await timeline.getAttribute('data-stop'));
  expect(later).toBeGreaterThan(start);
  await expect(timeline).toContainText('07:58');
  await expect(timeline).toContainText('20:49');
});

test('with reduced motion the timeline is a native horizontal scroller', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#galeria');
  const track = page.getByTestId('day-timeline-track');
  expect(await track.evaluate((el) => getComputedStyle(el).overflowX)).toBe('auto');
});
