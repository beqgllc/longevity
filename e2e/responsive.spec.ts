import { expect, test } from '@playwright/test';

const viewports = [
  { name: 'small phone', width: 320, height: 740 },
  { name: 'standard phone', width: 390, height: 844 },
  { name: 'large phone', width: 430, height: 932 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(`landing page is usable at ${viewport.name} dimensions`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport,
      baseURL: 'http://127.0.0.1:4173',
    });
    const page = await context.newPage();
    const pageErrors: string[] = [];

    page.on('pageerror', (error) => pageErrors.push(error.message));

    const response = await page.goto('/');
    expect(response?.ok()).toBeTruthy();

    await expect(page.locator('h1').first()).toBeVisible();
    await expect(
      page.getByRole('button', { name: /start assessment/i }).first()
    ).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      overflowingElements: Array.from(document.body.querySelectorAll<HTMLElement>('*'))
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            tag: element.tagName,
            className: typeof element.className === 'string' ? element.className : '',
            text: element.innerText?.trim().slice(0, 80) ?? '',
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            width: Math.round(rect.width),
          };
        })
        .filter((element) => element.width > 0 && (element.left < -1 || element.right > window.innerWidth + 1))
        .slice(0, 12),
    }));

    expect(
      dimensions.documentWidth,
      JSON.stringify(dimensions.overflowingElements)
    ).toBeLessThanOrEqual(dimensions.viewportWidth);
    expect(pageErrors).toEqual([]);

    await context.close();
  });
}

test('primary assessment call to action opens the questionnaire', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /start assessment/i }).first().click();

  await expect(page).toHaveURL(/\/assessment$/);
  await expect(page.getByRole('heading', { level: 2 }).first()).toContainText('How old are you?');
});

test('PWA manifest and declared application icon are served', async ({ page, request }) => {
  await page.goto('/');

  const manifestResponse = await request.get('/manifest.webmanifest');
  expect(manifestResponse.ok()).toBeTruthy();

  const manifest = await manifestResponse.json();
  expect(manifest.name).toBe('Left to Live');
  expect(Array.isArray(manifest.icons)).toBeTruthy();
  expect(manifest.icons.length).toBeGreaterThan(0);

  for (const icon of manifest.icons) {
    const iconResponse = await request.get(icon.src);
    expect(iconResponse.ok(), `Icon failed to load: ${icon.src}`).toBeTruthy();
  }
});

test('server health endpoint returns a structured status response', async ({ request }) => {
  const response = await request.get('/api/health');
  expect(response.ok()).toBeTruthy();

  const health = await response.json();
  expect(health.status).toBe('ok');
  expect(typeof health.supabaseConfigured).toBe('boolean');
  expect(typeof health.stripeConfigured).toBe('boolean');
  expect(typeof health.geminiConfigured).toBe('boolean');
});
