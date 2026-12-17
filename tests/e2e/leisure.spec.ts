import { expect, test } from '@playwright/test';
import { collectErrors, stubExternal } from './helpers';

test.beforeEach(async ({ context }) => {
  await stubExternal(context);
});

test('the hotel section presents the official positioning and pet friendly note', async ({ page }) => {
  await page.goto('/#hotel');
  const hotel = page.locator('#hotel');
  await expect(hotel.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(hotel).toContainText('Pet friendly');
  await expect(hotel).toContainText('Propiciar uma lembrança afetiva marcante');
});

test('pool is room temperature and the three ofurôs are 32 °C', async ({ page }) => {
  await page.goto('/#lazer');
  const pool = page.getByTestId('pool');
  await expect(pool).toContainText('Temperatura ambiente');
  await expect(pool).toContainText('10h às 22h');
  const ofuros = page.getByTestId('ofuros');
  await expect(ofuros).toContainText('32 °C');
  await expect(ofuros).toContainText('agendamento prévio na recepção');
  await expect(page.locator('#lazer')).not.toContainText(/aquecid/i);
});

test('leisure list covers redário, bar molhado, playground, quadra de areia', async ({ page }) => {
  await page.goto('/#lazer');
  const list = page.getByRole('list', { name: 'Estrutura de lazer' });
  for (const name of ['Redário', 'Bar molhado', 'Playground infantil', 'Quadra de areia', 'Áreas verdes']) {
    await expect(list.getByRole('heading', { name })).toBeVisible();
  }
  // Sem foto oficial da quadra: o item não pode exibir foto de outro lugar.
  await expect(list.getByRole('listitem').filter({ hasText: 'Quadra de areia' }).locator('img')).toHaveCount(0);
});

test('without WebGL the pool photo is shown', async ({ page }) => {
  await page.goto('/?3d=off#lazer');
  await expect(page.getByTestId('pool').getByRole('img', { name: /Vista aérea, feita por drone/ })).toBeVisible();
  await expect(page.getByTestId('pool').locator('canvas')).toHaveCount(0);
});

test('forced WebGL pool reacts to the pointer without errors', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/?3d=force');
  const pool = page.getByTestId('pool');
  // Rolagem direta: a seção é fixada pelo GSAP e, com WebGL por software sob carga, nunca fica "estável"
  // para o scrollIntoViewIfNeeded do Playwright. Realinha depois que as seções fixadas são montadas no ócio
  // (elas acrescentam altura e tirariam a piscina da área de pré-carregamento do 3D).
  for (const wait of [900, 900]) {
    await pool.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(wait);
  }
  await expect(pool.locator('canvas[data-ready="true"]')).toHaveCount(1, { timeout: 30_000 });
  const box = (await pool.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.4, { steps: 12 });
  await page.waitForTimeout(800);
  expect(errors).toEqual([]);
});

test('the pinned pool stage brings the ofurôs forward in perspective', async ({ page }) => {
  await page.goto('/');
  const stage = page.getByTestId('pool');
  const card = page.getByTestId('pool-ofuro-card');
  // As seções fixadas são montadas no ócio: realinha antes de percorrer o trecho fixado.
  for (const wait of [900, 900]) {
    await stage.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.waitForTimeout(wait);
  }
  await page.evaluate(() => window.scrollBy(0, window.innerHeight * 1.2));
  await page.waitForTimeout(1400);
  await expect(card).toBeInViewport();
  await expect(card).toContainText('32 °C');
  // O scrub é suavizado: espera o cartão assentar.
  await expect
    .poll(async () => Math.abs(Number(await card.evaluate((el) => /rotateX\((-?[\d.]+)deg\)/.exec(el.style.transform)?.[1] ?? '0'))))
    .toBeLessThan(0.5);
});

test('on phones the ofurô card shows without pinning', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const card = page.getByTestId('pool-ofuro-card');
  await card.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(1500);
  await expect(card).toBeInViewport();
  await expect(card).toContainText('32 °C');
});
