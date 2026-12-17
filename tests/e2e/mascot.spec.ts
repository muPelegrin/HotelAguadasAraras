import { expect, test, type Page } from '@playwright/test';
import { collectErrors, stubExternal } from './helpers';

test.beforeEach(async ({ context }) => {
  await stubExternal(context);
});

const mascot = (page: Page) => page.locator('#mascot');

/** Caixa visível da arara (o retângulo do desenho recortado pela janela). */
async function birdBox(page: Page) {
  return page.locator('#mascot .mascot-bird').evaluate((el) => {
    const r = el.getBoundingClientRect();
    const left = Math.max(0, r.left);
    const right = Math.min(innerWidth, r.right);
    const top = Math.max(0, r.top);
    const bottom = Math.min(innerHeight, r.bottom);
    return { left, right, top, bottom, width: r.width, visible: right > left && bottom > top ? (right - left) / r.width : 0 };
  });
}

/** Leva a seção ao topo da tela e realinha depois que as seções fixadas são montadas. */
async function goTo(page: Page, selector: string, block: ScrollLogicalPosition = 'start', extra = 0) {
  for (const wait of [700, 700, 1200]) {
    await page.locator(selector).first().evaluate((el, a) => {
      el.scrollIntoView({ block: a.block, behavior: 'instant' });
      window.scrollBy({ top: a.extra, behavior: 'instant' });
    }, { block, extra });
    await page.waitForTimeout(wait);
  }
}

async function assertClearOfCalls(page: Page) {
  const bird = await birdBox(page);
  if (bird.visible === 0) return;
  const rects = await page.evaluate(() => {
    // O texto do título é medido pelas palavras: a caixa do h1 ocupa a largura inteira do conteúdo.
    const sel = ['header a, header button', '#inicio a, #inicio button', '#inicio .hero-word', '[data-station="final"] h2', '[data-station="final"] a, [data-station="final"] button', '[data-testid="whatsapp-fab"], [aria-label*="WhatsApp"]'];
    // Títulos: as linhas de texto (a caixa do bloco pode ser mais larga que o texto).
    const range = document.createRange();
    return sel.flatMap((s) => Array.from(document.querySelectorAll(s)))
      .flatMap((el) => {
        if (!el.matches('h1, h2, h3')) return [el.getBoundingClientRect()];
        range.selectNodeContents(el);
        return Array.from(range.getClientRects());
      })
      .filter((r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight)
      .map((r) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom }));
  });
  for (const r of rects) {
    const overlap = r.left < bird.right && r.right > bird.left && r.top < bird.bottom && r.bottom > bird.top;
    expect(overlap, JSON.stringify({ r, bird })).toBe(false);
  }
}

test('peeks in from the right edge in the hero and retreats on the first scroll', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await expect.poll(() => mascot(page).getAttribute('data-mascot-state'), { timeout: 8000 }).toMatch(/peek|reveal|reaction/);
  await expect(mascot(page)).toHaveAttribute('data-mascot-station', 'hero');
  await page.waitForTimeout(1500);
  const box = await birdBox(page);
  expect(box.right).toBeGreaterThanOrEqual(await page.evaluate(() => innerWidth) - 1);
  expect(box.visible).toBeGreaterThan(0.15);
  expect(box.visible).toBeLessThanOrEqual(0.56);
  await page.mouse.wheel(0, 700);
  await expect.poll(() => mascot(page).getAttribute('data-mascot-state')).toMatch(/retreat|hidden/);
  expect(errors).toEqual([]);
});

test('never covers a call to action or a heading', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => mascot(page).getAttribute('data-mascot-state'), { timeout: 8000 }).toMatch(/peek|reveal|reaction/);
  await page.waitForTimeout(1500);
  await assertClearOfCalls(page);
  await goTo(page, '[data-station="final"]', 'center');
  await expect.poll(() => mascot(page).getAttribute('data-mascot-station')).toBe('final');
  await page.waitForTimeout(1500);
  await assertClearOfCalls(page);
});

test('rises from behind the ofurô card at the pool', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no celular a arara aparece só no topo e no final');
  await page.goto('/');
  await goTo(page, '[data-station="lazer"]', 'start');
  await page.evaluate(() => window.scrollBy({ top: innerHeight * 0.8, behavior: 'instant' }));
  await expect.poll(() => mascot(page).getAttribute('data-mascot-station')).toBe('lazer');
  await expect.poll(() => mascot(page).evaluate((el) => getComputedStyle(el).clipPath)).toContain('evenodd');
});

test('hides behind a timeline photo', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no celular a arara aparece só no topo e no final');
  await page.goto('/');
  await goTo(page, '[data-testid="day-timeline"]', 'start');
  // percorre a trilha até a foto-âncora chegar perto da borda direita
  for (let i = 0; i < 30; i++) {
    if ((await mascot(page).getAttribute('data-mascot-station')) === 'dia') break;
    await page.evaluate(() => window.scrollBy({ top: 140, behavior: 'instant' }));
    await page.waitForTimeout(120);
  }
  await expect(mascot(page)).toHaveAttribute('data-mascot-station', 'dia');
  await expect.poll(() => mascot(page).evaluate((el) => getComputedStyle(el).clipPath)).toContain('evenodd');
});

test('is a single inline SVG, uses no canvas and stops drawing when hidden', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => mascot(page).getAttribute('data-mascot-state'), { timeout: 8000 }).toMatch(/peek|reveal|reaction/);
  await expect(mascot(page).locator('svg')).toHaveCount(1);
  await expect(mascot(page).locator('canvas')).toHaveCount(0);
  await goTo(page, '#suites', 'start');
  await expect.poll(() => mascot(page).getAttribute('data-mascot-state')).toMatch(/retreat|hidden/);
  await page.waitForTimeout(2500);
  const a = Number(await mascot(page).getAttribute('data-frames'));
  await page.waitForTimeout(700);
  expect(Number(await mascot(page).getAttribute('data-frames'))).toBe(a);
});

test('stays still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(mascot(page).locator('svg')).toHaveCount(1, { timeout: 8000 });
  await expect(mascot(page)).toHaveAttribute('data-mascot-station', 'hero');
  const a = await mascot(page).getAttribute('data-frames');
  await page.waitForTimeout(900);
  expect(await mascot(page).getAttribute('data-frames')).toBe(a);
  await assertClearOfCalls(page);
});

test('on phones it appears only in the hero and the final invitation', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'regra do celular');
  await page.goto('/');
  await expect.poll(() => mascot(page).getAttribute('data-mascot-station'), { timeout: 8000 }).toBe('hero');
  await goTo(page, '[data-station="lazer"]', 'start');
  await expect.poll(() => mascot(page).getAttribute('data-mascot-state')).toMatch(/retreat|hidden/);
  expect(await mascot(page).getAttribute('data-mascot-station')).not.toBe('lazer');
  await goTo(page, '[data-station="final"]', 'center');
  await expect.poll(() => mascot(page).getAttribute('data-mascot-station')).toBe('final');
  await page.waitForTimeout(1500);
  await assertClearOfCalls(page);
});

test('behind a photo, the frame loop rests once the page stops moving', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no celular a arara aparece só no topo e no final');
  await page.goto('/');
  await goTo(page, '[data-station="lazer"]', 'start');
  await page.evaluate(() => window.scrollBy({ top: innerHeight * 0.8, behavior: 'instant' }));
  await expect.poll(() => mascot(page).getAttribute('data-mascot-station')).toBe('lazer');
  await page.waitForTimeout(2500);
  const a = Number(await mascot(page).getAttribute('data-frames'));
  await page.waitForTimeout(1500);
  // Parada, só as piscadas acordam o laço (poucos quadros); antes, ele rodava a cada quadro (~90 em 1,5 s).
  expect(Number(await mascot(page).getAttribute('data-frames')) - a).toBeLessThan(40);
});
