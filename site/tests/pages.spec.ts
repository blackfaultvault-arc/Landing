import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const pages = [
  '/',
  '/method/',
  '/about/',
  '/links/',
  '/videos/',
  '/videos/ep001-xz-backdoor/',
  '/videos/ep002-php2shell/',
  '/videos/ep006-heartbleed/',
];

test('site pages expose their expected document structure', async ({
  page,
}) => {
  for (const path of pages) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(/\S/);
  }

  const missing = await page.goto('/does-not-exist');
  expect(missing?.status()).toBe(404);
  await expect(page.getByText('No trace here', { exact: false })).toBeVisible();
});

test('navigation opens pages and marks the active header destination', async ({
  page,
}) => {
  await page.goto('/');
  const headerNav = page.locator('header.top nav');
  const useHeader = await headerNav.isVisible();

  if (!useHeader) {
    await expect(headerNav).toBeHidden();
    await expect(page.locator('header.top .act')).toBeVisible();
  }
  const navigation = useHeader ? headerNav : page.locator('footer');

  for (const label of ['Method', 'About']) {
    await navigation.getByRole('link', { name: label, exact: true }).click();
    if (useHeader) {
      await expect(
        page.locator('header.top a[aria-current="page"]'),
      ).toHaveText(label);
    }
    await expect(page.locator('main h1')).toHaveCount(1);
  }

  await navigation.getByRole('link', { name: 'Links', exact: true }).click();
  await expect(page).toHaveURL(/\/links\/?$/);
  await expect(page.locator('main h1')).toHaveCount(1);
});

test('episode tabs support arrow-key selection and update the visible panel', async ({
  page,
}) => {
  await page.goto('/');
  const episodes = page.getByRole('tab', { name: /Episodes/ });
  const shorts = page.getByRole('tab', { name: /Shorts/ });

  await episodes.focus();
  await page.keyboard.press('ArrowRight');
  await expect(shorts).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-si')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(episodes).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel-ep')).toBeVisible();
});

test('episode trace opens with the list copy and tracer controls work', async ({
  page,
}) => {
  await page.goto('/');
  const trace = page.locator('.trace[aria-controls="tr-ep006"]');
  await trace.click();
  await expect(trace).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#tr-ep006')).toContainText(
    'Up to 64 kilobytes of server memory per heartbeat, not a total.',
  );
  const tracerSource = page.locator('.tr-src');
  await expect(tracerSource).not.toContainText('Â');
  await expect(tracerSource).toHaveText(/^source ·/);

  const pause = page.locator('.tr-pause');
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect(pause).toHaveText('Play');
  await page.getByRole('button', { name: /EP004, Log4Shell/ }).click();
  await expect(page.locator('.tr-fig')).toContainText('10/10');
  await expect(tracerSource).not.toContainText('Â');
  await expect(tracerSource).toHaveText(/^source ·/);
});

test('all pages fit a 360px viewport and links meet the touch target height', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of [...pages, '/does-not-exist']) {
    await page.goto(path);
    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      linkHeights: Array.from(document.querySelectorAll('a')).map((link) =>
        Math.round(link.getBoundingClientRect().height),
      ),
    }));
    expect(dimensions.scrollWidth, path).toBeLessThanOrEqual(
      dimensions.clientWidth,
    );

    if (path === '/links/') {
      expect(dimensions.linkHeights.length).toBeGreaterThan(0);
      expect(dimensions.linkHeights.every((height) => height >= 44)).toBe(true);
    }
  }
});

test('CSP permits the four pages without console errors or policy violations', async ({
  page,
}) => {
  const headersFile = readFileSync('public/_headers', 'utf8');
  const csp = headersFile
    .match(/^\s*Content-Security-Policy:\s*(.+)$/m)?.[1]
    ?.trim();
  expect(csp, 'CSP must be defined in public/_headers').toBeTruthy();

  const consoleMessages: string[] = [];
  page.on('console', (message) =>
    consoleMessages.push(`${message.type()}: ${message.text()}`),
  );
  page.on('pageerror', (error) =>
    consoleMessages.push(`pageerror: ${error.message}`),
  );
  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      window.__cspViolations.push(
        `${event.violatedDirective}: ${event.blockedURI}`,
      );
    });
  });
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') {
      await route.continue();
      return;
    }
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': csp! },
    });
  });

  for (const path of pages) {
    await page.goto(path);
    expect(await page.evaluate(() => window.__cspViolations), path).toEqual([]);
  }
  expect(consoleMessages).toEqual([]);
});

test('page loads do not request resources outside the local preview origin', async ({
  page,
}) => {
  const origins = new Set<string>();
  page.on('request', (request) => origins.add(new URL(request.url()).origin));

  for (const path of pages) await page.goto(path);

  expect(
    [...origins].filter((origin) => origin !== 'http://127.0.0.1:4321'),
  ).toEqual([]);
});

declare global {
  interface Window {
    __cspViolations: string[];
  }
}
