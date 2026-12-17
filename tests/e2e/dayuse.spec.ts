import { expect, test } from '@playwright/test';
import { stubExternal } from './helpers';

test.beforeEach(async ({ context, page }) => {
  await stubExternal(context);
  await page.goto('/#day-use');
});

test('Comprar ingresso goes to the official Day Use store in a new tab', async ({ page }) => {
  const link = page.locator('#day-use').getByRole('link', { name: /Comprar ingresso/ });
  await expect(link).toHaveAttribute('href', 'https://vendas.aguadasararas.com.br/');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
});

test('lists exactly what the official Day Use includes', async ({ page }) => {
  const items = page.getByRole('list', { name: 'Incluído no Day Use' }).getByRole('listitem');
  await expect(items).toHaveCount(6);
  await expect(items.nth(0)).toHaveText('Café da manhã no restaurante do hotel');
  await expect(items.nth(4)).toHaveText('Almoço completo no restaurante do hotel');
});

test('warns that advance booking is mandatory and about towels', async ({ page }) => {
  const section = page.locator('#day-use');
  await expect(section).toContainText('Reserva antecipada obrigatória');
  await expect(section).toContainText('vagas limitadas por dia');
  await expect(section).toContainText('leve a sua');
});

test('groups and excursions go to the reservations WhatsApp with a message', async ({ page }) => {
  const link = page.locator('#day-use').getByRole('link', { name: /grupos/i });
  await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/5518997012121\?text=/);
});

test('gastronomy shows the three moments and invents no schedule or menu', async ({ page }) => {
  const section = page.locator('#gastronomia');
  for (const name of ['Restaurante', 'Bar molhado', 'Datas especiais']) {
    await expect(section.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await expect(section).not.toContainText(/\d{1,2}h\d{0,2}\s*(às|-)/);
  await expect(section).not.toContainText(/R\$/);
});
