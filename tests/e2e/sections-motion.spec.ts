import { expect, test } from '@playwright/test';
import { collectErrors, stubExternal } from './helpers';

test.beforeEach(async ({ context }) => {
  await stubExternal(context);
});

/** Recorte aberto: sem recorte, inset zerado (com ou sem cantos arredondados) ou círculo maior que a caixa. */
function isOpen(clip: string) {
  return clip === 'none' || /^inset\(0(px|%)?( 0(px|%)?){0,3}( round [^)]*)?\)$/.test(clip) || /^circle\((1[0-9]{2}|[2-9][0-9]{2})%/.test(clip);
}

for (const id of ['hotel', 'day-use', 'gastronomia']) {
  test(`${id}: every animated photo ends fully revealed`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    // As seções fixadas são montadas no ócio e acrescentam altura à página: realinha depois que entram.
    for (const wait of [900, 900, 1500]) {
      await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ block: 'end' }));
      await page.waitForTimeout(wait);
    }
    const clips = await page.locator(`#${id} [data-motion]`).evaluateAll((els) => els.map((e) => getComputedStyle(e).clipPath));
    expect(clips.length).toBeGreaterThan(0);
    for (const c of clips) expect(isOpen(c), c).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('each of the three sections reveals its photos with a different shape', async ({ page }) => {
  await page.goto('/');
  const kinds = await page.locator('[data-motion]').evaluateAll((els) =>
    ['hotel', 'day-use', 'gastronomia'].map((id) => els.filter((e) => e.closest(`#${id}`)).map((e) => e.getAttribute('data-motion')).join(',')),
  );
  expect(new Set(kinds).size).toBe(3);
});
