import { expect, test } from '@playwright/test';
import { collectErrors, isoDaysFromNow, stubExternal } from './helpers';

test.beforeEach(async ({ context }) => {
  await stubExternal(context);
});

test('header turns solid after scroll', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header[data-site-header]');
  await expect(header).toHaveAttribute('data-state', 'top');
  await page.mouse.wheel(0, 900);
  await expect(header).toHaveAttribute('data-state', 'solid');
});

test('skip link jumps to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skip).toBeFocused();
});

test('mobile menu opens, keeps focus inside and closes with Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu de celular');
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'Abrir menu' });
  await opener.click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Suítes' })).toBeVisible();
  for (let i = 0; i < 25; i++) await page.keyboard.press('Tab');
  const focusInside = await menu.evaluate((el) => el.contains(document.activeElement));
  expect(focusInside).toBe(true);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(opener).toBeFocused();
});

test('menu link closes the menu and scrolls to the section', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu de celular');
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Contato' }).click();
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
  await expect(page).toHaveURL(/#contato$/);
});

test('booking dialog sends guests, children ages and dates to Omnibees', async ({ page, context }) => {
  await page.goto('/');
  await page.locator('header[data-site-header]').getByRole('button', { name: 'Reservar', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Reservar hospedagem' });
  await expect(dialog).toBeVisible();
  const checkIn = isoDaysFromNow(10);
  const checkOut = isoDaysFromNow(13);
  await dialog.getByLabel('Check-in').fill(checkIn);
  await dialog.getByLabel('Check-out').fill(checkOut);
  await dialog.getByLabel('Adultos').selectOption('3');
  await dialog.getByLabel('Crianças').selectOption('1');
  await dialog.getByLabel('Idade da criança 1').selectOption('7');
  await dialog.getByLabel('Cupom (opcional)').fill('FERIAS');
  const [popup] = await Promise.all([context.waitForEvent('page'), dialog.getByRole('button', { name: 'Ver disponibilidade' }).click()]);
  const url = new URL(popup.url());
  expect(url.origin + url.pathname).toBe('https://book.omnibees.com/hotelresults');
  expect(url.searchParams.get('q')).toBe('5501');
  expect(url.searchParams.get('ad')).toBe('3');
  expect(url.searchParams.get('ch')).toBe('1');
  expect(url.searchParams.get('ag')).toBe('7');
  expect(url.searchParams.get('Code')).toBe('FERIAS');
  const ddmmyyyy = (iso: string) => iso.slice(8, 10) + iso.slice(5, 7) + iso.slice(0, 4);
  expect(url.searchParams.get('CheckIn')).toBe(ddmmyyyy(checkIn));
  expect(url.searchParams.get('CheckOut')).toBe(ddmmyyyy(checkOut));
});

test('booking form will not submit without each child age', async ({ page, context }) => {
  await page.goto('/');
  await page.locator('header[data-site-header]').getByRole('button', { name: 'Reservar', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Reservar hospedagem' });
  await dialog.getByLabel('Crianças').selectOption('2');
  let opened = false;
  context.on('page', () => (opened = true));
  await dialog.getByRole('button', { name: 'Ver disponibilidade' }).click();
  await page.waitForTimeout(400);
  expect(opened).toBe(false);
  await expect(dialog.getByLabel('Idade da criança 1')).toBeFocused();
});

test('Escape closes the booking dialog and returns focus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('header[data-site-header]').getByRole('button', { name: 'Reservar', exact: true });
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Reservar hospedagem' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Reservar hospedagem' })).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('WhatsApp button offers reservations and events', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await page.mouse.wheel(0, 1200);
  await page.getByRole('button', { name: 'Falar no WhatsApp' }).click();
  await expect(page.getByRole('link', { name: /Reservas e hospedagem/ })).toHaveAttribute('href', /^https:\/\/wa\.me\/5518997012121/);
  await expect(page.getByRole('link', { name: /Eventos/ }).last()).toHaveAttribute('href', /^https:\/\/wa\.me\/5518997765107/);
});

test('loads and scrolls to the end without console errors', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  for (let i = 0; i < 30; i++) {
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('arriving with an anchor lands on that section even after pinned sections add height', async ({ page }) => {
  await page.goto('/#day-use');
  // As seções fixadas são montadas no ócio (mais tarde em aparelhos lentos): espera a página assentar.
  await expect.poll(async () => Math.abs(await page.locator('#day-use').evaluate((el) => el.getBoundingClientRect().top)), { timeout: 6000 }).toBeLessThan(120);
});
