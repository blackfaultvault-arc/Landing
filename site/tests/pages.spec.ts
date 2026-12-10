import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { episodeCards, latestEpisode, shortCards } from './cards';

const pages = [
  '/',
  '/method/',
  '/about/',
  '/links/',
  '/privacy/',
  '/videos/',
  '/videos/ep001-xz-backdoor/',
  '/videos/ep002-php2shell/',
  '/videos/ep006-heartbleed/',
];

test('every hero carousel image exists in the build', async ({ page }) => {
  await page.goto('/');
  const sources = await page
    .locator('[data-image-src]')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-image-src')));
  expect(sources.length).toBe(Math.min(episodeCards.length, 6));
  for (const source of sources) {
    const response = await page.request.get(source!);
    expect(response.status(), source!).toBe(200);
    expect(response.headers()['content-type']).toContain('image/');
  }
});

test('latest mosaic stylesheet points to a built JPEG thumbnail', async ({
  page,
}) => {
  await page.goto('/');
  const cssResponse = await page.request.get('/latest.css');
  expect(cssResponse.status()).toBe(200);
  expect(cssResponse.headers()['content-type']).toContain('text/css');
  const imagePath = (await cssResponse.text()).match(
    /url\(["']?([^"')]+)["']?\)/,
  )?.[1];
  expect(imagePath).toBeTruthy();
  const imageResponse = await page.request.get(imagePath!);
  expect(imageResponse.status()).toBe(200);
  expect(imageResponse.headers()['content-type']).toContain('image/');
});

test('homepage links every published episode and short and reports its episode count', async ({
  page,
}) => {
  await page.goto('/');
  for (const card of [...episodeCards, ...shortCards]) {
    await expect(
      page.locator(
        `#panel-${card.kind === 'episode' ? 'ep' : 'si'} a[href="/videos/${card.slug}/"]`,
      ),
    ).toHaveCount(1);
  }
  await expect(page.locator('.name-meta')).toContainText(
    `${episodeCards.length} ${episodeCards.length === 1 ? 'episode' : 'episodes'}`,
  );
  await expect(page.locator('#tab-ep .k')).toContainText(
    String(episodeCards.length),
  );
});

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
  await page.goto('/method/');
  await page
    .locator('footer')
    .getByRole('link', { name: 'Privacy', exact: true })
    .click();
  await expect(page).toHaveURL(/\/privacy\/?$/);
  await expect(page.locator('main h1')).toHaveText('Privacy');
});

test('privacy tiles fit and headings stay fully visible', async ({
  page,
}, testInfo) => {
  await page.goto('/privacy/');
  const tiles = page.locator('.privacy-card');
  await expect(tiles).toHaveCount(6);

  const headings = page.locator('.privacy-card-title');
  const opacity = await headings.evaluateAll((items) =>
    items.map((item) => Number.parseFloat(getComputedStyle(item).opacity)),
  );
  expect(opacity, `${testInfo.project.name}: privacy heading opacity`).toEqual(
    Array(6).fill(1),
  );

  if (testInfo.project.name === 'desktop') {
    const measurements = await tiles.evaluateAll((items) =>
      items.map((tile) => {
        const heading = tile.querySelector('h2');
        return {
          tileWidth: tile.clientWidth,
          headingScrollWidth: heading?.scrollWidth ?? 0,
          headingClientWidth: heading?.clientWidth ?? 0,
        };
      }),
    );
    expect(measurements.every(({ tileWidth }) => tileWidth >= 400)).toBe(true);
    expect(
      measurements.every(
        ({ headingScrollWidth, headingClientWidth }) =>
          headingScrollWidth <= headingClientWidth,
      ),
    ).toBe(true);
  }
});

test('only the 404 page is marked noindex and all pages have canonical OG metadata', async ({
  page,
}) => {
  await page.goto('/');
  const sitemapResponse = await page.request.get(
    new URL('/sitemap.xml', page.url()).href,
  );
  expect(sitemapResponse.status()).toBe(200);
  const sitemap = (await sitemapResponse.text()).matchAll(
    /<loc>https:\/\/blackfault\.com([^<]+)<\/loc>/g,
  );
  const sitemapPaths = [...sitemap].map(([, path]) => path);

  for (const path of [...new Set([...sitemapPaths, '/does-not-exist'])]) {
    await page.goto(path);
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute('href');
    const robots = page.locator('meta[name="robots"]');
    const ogImage = await page
      .locator('meta[property="og:image"]')
      .getAttribute('content');
    const ogUrl = await page
      .locator('meta[property="og:url"]')
      .getAttribute('content');

    expect(canonical, path).toBeTruthy();
    expect(ogUrl, path).toBe(canonical);
    expect(ogImage, path).toMatch(/^https:\/\/blackfault\.com\//);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      'content',
      'BlackFault',
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      /\S/,
    );
    await expect(
      page.locator('meta[property="og:description"]'),
    ).toHaveAttribute('content', /\S/);
    await expect(
      page.locator('meta[property="og:image:width"]'),
    ).toHaveAttribute('content', '1200');
    await expect(
      page.locator('meta[property="og:image:height"]'),
    ).toHaveAttribute('content', '630');
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
      'content',
      /\S/,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );
    const expectedType =
      path.startsWith('/videos/') && path !== '/videos/'
        ? 'video.other'
        : 'website';
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      'content',
      expectedType,
    );
    if (path === '/does-not-exist') {
      await expect(robots).toHaveAttribute('content', 'noindex');
    } else {
      await expect(robots).toHaveCount(0);
    }
  }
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
  const latest = latestEpisode;
  const trace = page.locator(
    `.trace[aria-controls="tr-${latest.id.toLowerCase()}"]`,
  );
  await trace.click();
  await expect(trace).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator(`#tr-${latest.id.toLowerCase()}`)).toContainText(
    latest.hook.text,
  );
  const tracerSource = page.locator('.tr-src');
  await expect(tracerSource).not.toContainText('Â');
  await expect(tracerSource).toHaveText(/^source ·/);

  const pause = page.locator('.tr-pause');
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await expect(pause).toHaveText('Play');
  const nextEpisode = episodeCards[1] ?? latest;
  await page
    .getByRole('button', {
      name: new RegExp(`${nextEpisode.id}, ${nextEpisode.short_title}`),
    })
    .click();
  await expect(page.locator('.tr-fig')).toContainText(nextEpisode.hook.value);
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
