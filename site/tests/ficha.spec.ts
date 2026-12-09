import { test, expect } from '@playwright/test';

test('EP006 source file presents the curated card and citation links', async ({
  page,
}) => {
  const youtubeRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).hostname.includes('youtube'))
      youtubeRequests.push(request.url());
  });
  const response = await page.goto('/videos/ep006-heartbleed/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.chapters li')).toHaveCount(13);
  await expect(page.locator('.sources li')).toHaveCount(17);
  await expect(page.locator('.facts-board > .tile.ok')).toHaveCount(7);
  await expect(
    page.locator('.facts-board .sticker', { hasText: 'UNCONFIRMED' }),
  ).toHaveCount(1);
  await expect(page.locator('.stats')).toContainText('13 chapters');
  await expect(page.locator('.stats')).toContainText(
    '17 sources, primary first',
  );
  await expect(page.locator('.stats')).toContainText('7 claims checked');
  await expect(page.locator('.stats')).toContainText('1 question left open');
  await page.locator('.cites a[href="#src-S10"]').first().click();
  await expect(page.locator('#src-S10')).toHaveClass(/hit/);
  await expect(page.locator('[data-play]')).toHaveCount(0);
  expect(youtubeRequests).toEqual([]);
});

test('homepage latest links open the EP006 source file', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header.top .act')).toHaveAttribute(
    'href',
    '/videos/ep006-heartbleed/',
  );
  await expect(page.locator('.mosaic-link').first()).toHaveAttribute(
    'href',
    '/videos/ep006-heartbleed/',
  );
  const heartbleedFile = page.getByRole('link', {
    name: 'Open the Heartbleed file',
  });
  await expect(heartbleedFile).toHaveAttribute(
    'href',
    '/videos/ep006-heartbleed/',
  );
});

async function heroAncestorsAreOpaque(page: import('@playwright/test').Page) {
  return page.evaluate(() =>
    ['h1', '.ep-fig .fig'].every((selector) => {
      let element = document.querySelector(selector);
      if (!element) return false;
      while (element) {
        if (getComputedStyle(element).opacity !== '1') return false;
        element = element.parentElement;
      }
      return true;
    }),
  );
}

test('hero heading and figure reveal with reduced motion', async ({ page }) => {
  await page.goto('/videos/ep006-heartbleed/');
  expect(
    await page.evaluate(
      () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    ),
  ).toBe(true);
  await page.waitForTimeout(1000);
  expect(await heroAncestorsAreOpaque(page)).toBe(true);
});

test('hero heading and figure reveal with motion enabled', async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: 'no-preference' });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4321/videos/ep006-heartbleed/');
    expect(
      await page.evaluate(
        () => matchMedia('(prefers-reduced-motion: no-preference)').matches,
      ),
    ).toBe(true);
    await page.waitForTimeout(1000);
    await expect
      .poll(() => heroAncestorsAreOpaque(page), { timeout: 1500 })
      .toBe(true);
  } finally {
    await context.close();
  }
});
