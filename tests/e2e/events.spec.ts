import { expect, test } from '@playwright/test';
import { stubExternal } from './helpers';

test.beforeEach(async ({ context, page }) => {
  await stubExternal(context);
  await page.goto('/#eventos');
});

test('presents the four official spaces with areas and dimensions', async ({ page }) => {
  const section = page.locator('#eventos');
  for (const name of ['Salão Água das Araras', 'Sala Copaíba', 'Sala Araucária', 'Sala Ipê']) {
    await expect(section.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await expect(section).toContainText('293 m²');
  await expect(section).toContainText('210 m²');
  await expect(section).toContainText('70 m²');
  await expect(section).toContainText('19,30 × 15,35 m');
  await expect(section.getByRole('img', { name: /Comparação de tamanho das salas, na mesma escala/ })).toBeVisible();
});

test('states the main salon capacity and quotes the event testimonials the hotel publishes', async ({ page }) => {
  const section = page.locator('#eventos');
  const main = section.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Salão Água das Araras', exact: true }) });
  await expect(main).toContainText('Até 700 pessoas');
  const quotes = section.getByRole('figure');
  await expect(quotes).toHaveCount(2);
  await expect(quotes.nth(0)).toContainText('Camila Martins');
  await expect(quotes.nth(1)).toContainText('Célia & Marcos Garms');
  await expect(quotes.nth(1)).toContainText('comemoramos a nossa história');
});

test('space card preselects the space in the quote form', async ({ page }) => {
  const section = page.locator('#eventos');
  await section.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Sala Copaíba' }) }).getByRole('button', { name: /Solicitar orçamento/ }).click();
  const form = page.getByRole('form', { name: 'Orçamento de evento' });
  await expect(form.getByLabel('Espaço de interesse')).toHaveValue('Sala Copaíba');
  await expect(form.getByLabel('Nome completo')).toBeFocused();
});

test('quote form requires name and event type', async ({ page, context }) => {
  const form = page.getByRole('form', { name: 'Orçamento de evento' });
  let opened = false;
  context.on('page', () => (opened = true));
  await form.getByRole('button', { name: 'Enviar pelo WhatsApp' }).click();
  await page.waitForTimeout(300);
  expect(opened).toBe(false);
  await expect(form.getByLabel('Nome completo')).toBeFocused();
});

test('quote form opens the events WhatsApp with the composed message', async ({ page, context }) => {
  const form = page.getByRole('form', { name: 'Orçamento de evento' });
  await form.getByLabel('Nome completo').fill('Ana Souza');
  await form.getByLabel('Tipo de evento').selectOption('Casamento / Bodas');
  await form.getByLabel('Espaço de interesse').selectOption('Sala Araucária');
  await form.getByLabel('Data estimada').fill('2027-05-20');
  await form.getByLabel('Número de convidados').fill('120');
  const [popup] = await Promise.all([context.waitForEvent('page'), form.getByRole('button', { name: 'Enviar pelo WhatsApp' }).click()]);
  const url = new URL(popup.url());
  expect(url.origin + url.pathname).toBe('https://wa.me/5518997765107');
  const text = url.searchParams.get('text') ?? '';
  expect(text).toContain('Ana Souza');
  expect(text).toContain('Casamento / Bodas');
  expect(text).toContain('Sala Araucária');
  expect(text).toContain('20/05/2027');
  expect(text).toContain('120');
});

test('room cards fan out from a stack and the floor plans stand up as you scroll', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#eventos');
  const cards = section.locator('[data-motion="fan"]');
  await expect(cards).toHaveCount(3);
  const plans = section.locator('[data-motion="floor"]');
  // Realinha depois que as seções fixadas acima são montadas.
  for (const wait of [900, 900, 1500]) {
    await cards.last().evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await page.waitForTimeout(wait);
  }
  for (const t of await cards.evaluateAll((els) => els.map((e) => getComputedStyle(e).transform))) {
    expect(t).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  }
  const rot = await plans.evaluate((el) => /rotateX\((-?[\d.]+)deg\)/.exec(el.style.transform)?.[1] ?? '0');
  expect(Math.abs(Number(rot))).toBeLessThan(0.5);
});
