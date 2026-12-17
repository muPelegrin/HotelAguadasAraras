import { expect, test } from '@playwright/test';
import { collectErrors, stubExternal } from './helpers';

/**
 * 3D forçado (?3d=force) com renderização por software (SwiftShader): muito pesado para a CPU.
 * Os dois testes rodam em série entre si, com tempos maiores, para não disputarem a CPU um com o outro.
 * Em produção, renderizadores por software ficam com a versão estática.
 */
test.describe.configure({ mode: 'serial' });

test.beforeEach(async ({ context, page }) => {
  await stubExternal(context);
  page.setDefaultTimeout(30_000);
});

test('forced WebGL droplets render over the video without console errors', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/?3d=force');
  await expect(page.locator('#inicio canvas[data-ready="true"]')).toHaveCount(1, { timeout: 30_000 });
  await page.mouse.move(700, 400);
  await page.mouse.move(900, 300, { steps: 8 });
  await page.waitForTimeout(1200);
  expect(errors).toEqual([]);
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
