import { expect, test } from '@playwright/test';
import { stubExternal } from './helpers';

test.beforeEach(async ({ context, page }) => {
  await stubExternal(context);
  await page.goto('/#avaliacoes');
});

test('reputation links to the real platforms and shows no unverified rating', async ({ page }) => {
  const section = page.locator('#avaliacoes');
  await expect(section.getByRole('link', { name: /Google/ })).toHaveAttribute('href', /google\.com\/maps/);
  await expect(section.getByRole('link', { name: /Tripadvisor/ })).toHaveAttribute('href', /tripadvisor\.com\.br\/Hotel_Review-g2205490-d5223461/);
  await expect(section.getByRole('link', { name: /Booking/ })).toHaveAttribute('href', /booking\.com\/hotel\/br\/resort-agua-das-araras/);
  await expect(section).not.toContainText(/\d[,.]\d\s*(de 5|\/\s*5|\/\s*10|estrelas)/);
  await expect(section).toContainText('Temas mais frequentes');
});

test('reputation quotes the guest testimonials published by the hotel, with their source', async ({ page }) => {
  const quotes = page.locator('#avaliacoes').getByRole('figure');
  await expect(quotes).toHaveCount(2);
  await expect(quotes.nth(0)).toContainText('Leandro A.');
  await expect(quotes.nth(0)).toContainText('Tripadvisor');
  await expect(quotes.nth(1)).toContainText('Sandra & Família');
  await expect(quotes.nth(1)).toContainText('ofurôs a 32°C');
  await expect(page.locator('#avaliacoes')).toContainText('publicados pelo hotel');
});

test('tourism lists the six attractions published by the hotel, each with a map link', async ({ page }) => {
  const items = page.locator('#turismo').getByRole('listitem');
  await expect(items).toHaveCount(6);
  for (const link of await items.getByRole('link', { name: /Ver no mapa/ }).all()) {
    await expect(link).toHaveAttribute('href', /google\.com\/maps\/search\/\?api=1&query=.*Paragua/);
  }
});

test('contact shows the official address, a lazy map and navigation links', async ({ page }) => {
  const section = page.locator('#contato');
  await expect(section).toContainText('Estrada do Sapé, km 01, S/N, Zona Rural, Paraguaçu Paulista - SP, CEP 19714-899');
  await expect(section).toContainText('(18) 3361-2121');
  const map = section.locator('iframe');
  await expect(map).toHaveAttribute('loading', 'lazy');
  await expect(map).toHaveAttribute('title', /Mapa/);
  await expect(section.getByRole('link', { name: /Como chegar/ })).toHaveAttribute('href', /destination=-22\.4190133,-50\.6058379/);
  await expect(section.getByRole('link', { name: /Waze/ })).toHaveAttribute('href', /ll=-22\.4190133,-50\.6058379/);
});

test('policies dialog summarizes the official rules and links to the full page', async ({ page }) => {
  await page.locator('#contato').getByRole('button', { name: 'Políticas do hotel' }).click();
  const dialog = page.getByRole('dialog', { name: 'Políticas do hotel' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Check-in a partir das 14h');
  await expect(dialog).toContainText('Check-out até as 12h');
  await expect(dialog.getByRole('link', { name: /política completa/i })).toHaveAttribute('href', 'https://www.aguadasararas.com.br/politicas-do-hotel');
});

test('final call to action offers booking, Day Use and the team', async ({ page }) => {
  const final = page.getByRole('region', { name: /Momentos especiais começam/ });
  await expect(final.getByRole('button', { name: 'Reservar hospedagem' })).toBeVisible();
  await expect(final.getByRole('link', { name: 'Conhecer o Day Use' })).toHaveAttribute('href', '#day-use');
  await expect(final.getByRole('link', { name: /Falar com a equipe/ })).toHaveAttribute('href', /^https:\/\/wa\.me\/5518997012121/);
});

test('footer carries the institutional data', async ({ page }) => {
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Água das Araras Hospedagem LTDA');
  await expect(footer).toContainText('CNPJ 65.297.860/0001-84');
  await expect(footer.getByRole('link', { name: /Instagram/ })).toHaveAttribute('href', 'https://www.instagram.com/aguadasararas/');
  await expect(footer.getByRole('link', { name: /reservas@aguadasararas\.com\.br/ })).toHaveAttribute('href', 'mailto:reservas@aguadasararas.com.br');
});

test('the final invitation has depth, drifting lights and the mascot anchor', async ({ page }) => {
  await page.goto('/');
  const final = page.locator('[data-station="final"]');
  await expect(final).toHaveCount(1);
  const lights = final.locator('.final-lights > span');
  await expect(lights).toHaveCount(14);
  await expect(final.locator('.final-lights')).toHaveAttribute('aria-hidden', 'true');
  expect(await lights.first().evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
});

test('with reduced motion the final lights stay still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const names = await page.locator('.final-lights > span').evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
  expect(names).toHaveLength(14);
  for (const n of names) expect(n).toBe('none');
});
