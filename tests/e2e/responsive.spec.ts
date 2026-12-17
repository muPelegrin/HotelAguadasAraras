import { expect, test } from '@playwright/test';
import { collectErrors, stubExternal } from './helpers';

const WIDTHS = [
  { w: 375, h: 812 },
  { w: 768, h: 1024 },
  { w: 1024, h: 768 },
  { w: 1440, h: 900 },
  { w: 1920, h: 1080 },
  { w: 2560, h: 1440 },
];

test.beforeEach(async ({ context }) => {
  await stubExternal(context);
});

for (const { w, h } of WIDTHS) {
  test(`no horizontal overflow and no console errors at ${w}px`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    for (let i = 0; i < 40; i++) {
      await page.mouse.wheel(0, h * 0.9);
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('document structure: one h1, every image described, safe external links, valid anchors', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  const imgsWithoutAlt = await page.locator('img:not([alt])').count();
  expect(imgsWithoutAlt).toBe(0);
  const emptyAltOutsideLabelledLink = await page.evaluate(
    () => Array.from(document.querySelectorAll('img[alt=""]')).filter((img) => !img.closest('[aria-label], [aria-hidden="true"]')).length,
  );
  expect(emptyAltOutsideLabelledLink).toBe(0);
  const unsafe = await page.evaluate(() => Array.from(document.querySelectorAll('a[target="_blank"]')).filter((a) => !/noopener/.test(a.getAttribute('rel') ?? '')).length);
  expect(unsafe).toBe(0);
  const broken = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href^="#"]'))
      .map((a) => a.getAttribute('href')!.slice(1))
      .filter((id) => id && !document.getElementById(id)),
  );
  expect(broken).toEqual([]);
  const emptyButtons = await page.evaluate(() => Array.from(document.querySelectorAll('button')).filter((b) => !(b.textContent ?? '').trim() && !b.getAttribute('aria-label')).length);
  expect(emptyButtons).toBe(0);
});

test('headings never skip a level', async ({ page }) => {
  await page.goto('/');
  const levels = await page.evaluate(() =>
    Array.from(document.querySelectorAll('main h1, main h2, main h3, main h4')).map((h) => Number(h.tagName[1])),
  );
  for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
});

test('every id in the document is unique', async ({ page }) => {
  await page.goto('/');
  const dupes = await page.evaluate(() => {
    const seen = new Map<string, number>();
    document.querySelectorAll('[id]').forEach((el) => seen.set(el.id, (seen.get(el.id) ?? 0) + 1));
    return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
  });
  expect(dupes).toEqual([]);
});

test('header comes back into view when it receives keyboard focus after hiding', async ({ page, isMobile }) => {
  test.skip(isMobile, 'cabeçalho com links só no desktop');
  await page.goto('/');
  test.skip(await page.locator('header[data-site-header] nav').isHidden(), 'abaixo de 1024 px a navegação é o menu, sem links no cabeçalho');
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(300);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(700);
  const header = page.locator('header[data-site-header]');
  await page.locator('header[data-site-header] nav a').first().focus();
  await page.waitForTimeout(700);
  const top = await header.evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(0);
});

test('resizing mid-page from 1440 to 800 leaves every section readable', async ({ page, isMobile }) => {
  test.skip(isMobile, 'redimensionar a janela no meio da página é um caso de desktop');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForTimeout(1500);
  await page.locator('#lazer').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await page.waitForTimeout(800);
  await page.setViewportSize({ width: 800, height: 900 });
  await page.waitForTimeout(800);
  for (let i = 0; i < 45; i++) {
    await page.mouse.wheel(0, 700);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(1500);
  const stuck = await page.locator('[data-motion]').evaluateAll((els) =>
    els
      .map((e) => ({ m: e.getAttribute('data-motion'), clip: getComputedStyle(e).clipPath, opacity: Number(getComputedStyle(e).opacity) }))
      .filter(
        ({ clip, opacity }) =>
          !(clip === 'none' || /^inset\(0(px|%)?( 0(px|%)?){0,3}( round [^)]*)?\)$/.test(clip) || /^circle\((1[0-9]{2}|[2-9][0-9]{2})%/.test(clip)) || opacity < 0.99,
      ),
  );
  expect(stuck).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});
