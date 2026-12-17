import type { Page, BrowserContext } from '@playwright/test';

/** Intercepta destinos externos para que os testes não dependam da rede e possamos inspecionar a URL. */
export async function stubExternal(context: BrowserContext) {
  await context.route(/^https:\/\/(book\.omnibees\.com|vendas\.aguadasararas\.com\.br|wa\.me|www\.google\.com\/maps(?!\?q=)|waze\.com|www\.tripadvisor\.com\.br|www\.booking\.com|www\.instagram\.com|www\.facebook\.com|www\.aguadasararas\.com\.br)\//, (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>stub</body></html>' }),
  );
}

/** Coleta erros de console e exceções da página. */
export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  return errors;
}

export function isoDaysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
