import { expect, test } from '@playwright/test';
import { stubExternal } from './helpers';

test.beforeEach(async ({ context, page }) => {
  await stubExternal(context);
  await page.goto('/#suites');
  // Espera a entrada em perspectiva do bloco assentar antes de clicar (alvos em movimento erram o clique).
  await expect
    .poll(
      () =>
        page.locator('#suites [data-motion="page"]').evaluate((el) => {
          if (!el.style.transform) return 'pending'; // o GSAP ainda não montou a entrada
          return /rotateY\((-?[\d.]+)deg\)/.exec(el.style.transform)?.[1] ?? '0'; // ao terminar, o GSAP omite rotateY(0)
        }),
      { timeout: 15_000 },
    )
    .toMatch(/^-?0(\.0\d*)?$/);
});

test('four suites as tabs, switchable with arrow keys', async ({ page }) => {
  const section = page.locator('#suites');
  const tabs = section.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(1)).toBeFocused();
  const panel = section.getByRole('tabpanel');
  await expect(panel.getByRole('heading', { name: 'Suíte Standard Duplo' })).toBeVisible();
  await expect(panel).toContainText('Até 2 hóspedes');
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toContainText('Até 3 hóspedes');
});

test('family suite shows capacity 5 and the official description', async ({ page }) => {
  const section = page.locator('#suites');
  await section.getByRole('tab', { name: /Suíte Piscina Família/ }).click();
  const panel = section.getByRole('tabpanel');
  await expect(panel).toContainText('Até 5 hóspedes');
  await expect(panel).toContainText('a poucos passos da área de piscina e ofurôs');
});

test('carousel moves with buttons and dots and announces the position', async ({ page }) => {
  const panel = page.locator('#suites').getByRole('tabpanel');
  const status = panel.getByTestId('carousel-status');
  await expect(status).toHaveText('Foto 1 de 4');
  await panel.getByRole('button', { name: 'Próxima foto' }).click();
  await expect(status).toHaveText('Foto 2 de 4');
  await panel.getByRole('button', { name: 'Ir para a foto 4' }).click();
  await expect(status).toHaveText('Foto 4 de 4');
  await expect(panel.getByRole('button', { name: 'Ir para a foto 4' })).toHaveAttribute('aria-current', 'true');
  await panel.getByRole('button', { name: 'Próxima foto' }).click();
  await expect(status).toHaveText('Foto 1 de 4');
  await panel.getByRole('button', { name: 'Foto anterior' }).click();
  await expect(status).toHaveText('Foto 4 de 4');
});

test('every suite lists the seven official amenities', async ({ page }) => {
  const panel = page.locator('#suites').getByRole('tabpanel');
  const amenities = panel.getByRole('list', { name: 'Comodidades' }).getByRole('listitem');
  await expect(amenities).toHaveCount(7);
  await expect(amenities.first()).toHaveText('Ar-condicionado');
});

test('photo can be opened full screen', async ({ page }) => {
  const panel = page.locator('#suites').getByRole('tabpanel');
  await panel.getByRole('button', { name: 'Ampliar foto' }).click();
  const viewer = page.getByRole('dialog', { name: /Suíte Deluxe/ });
  await expect(viewer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
});

test('reserving a suite opens the booking dialog naming it', async ({ page }) => {
  const section = page.locator('#suites');
  await section.getByRole('tab', { name: /Suíte Standard Triplo/ }).click();
  await section.getByRole('tabpanel').getByRole('button', { name: 'Reservar esta suíte' }).click();
  const dialog = page.getByRole('dialog', { name: 'Reservar hospedagem' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Suíte Standard Triplo');
});

test('switching suites flips the panel in 3D and settles flat', async ({ page }) => {
  await page.goto('/#suites');
  await page.getByRole('tab', { name: /Standard Duplo/ }).click();
  const panel = page.getByRole('tabpanel');
  await expect(panel).toHaveAttribute('data-flip', '');
  await expect.poll(() => panel.evaluate((el) => getComputedStyle(el).transform)).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
});
