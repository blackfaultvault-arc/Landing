import { test, expect } from '@playwright/test';
import { episodeCards, latestEpisode } from './cards';

test('EP006 preloads its fonts and eagerly loads the player thumbnail', async ({
  page,
}) => {
  await page.goto('/videos/ep006-heartbleed/');

  await expect(page.locator('.player img')).toHaveAttribute('loading', 'eager');
  await expect(page.locator('.player img')).toHaveAttribute(
    'fetchpriority',
    'high',
  );
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(2);
});

test('EP006 source file presents the curated card and citation links', async ({
  page,
}) => {
  const youtubeRequests: string[] = [];
  await page.route(
    'https://www.youtube-nocookie.com/embed/_T3taSYrRUc**',
    (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '' }),
  );
  page.on('request', (request) => {
    if (/youtube\.com|youtube-nocookie\.com|ytimg\.com/.test(request.url()))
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
  const play = page.locator('[data-play="_T3taSYrRUc"]');
  await expect(play).toContainText('Play the video');
  await expect(
    page.locator(
      '.chapters a[href="https://www.youtube.com/watch?v=_T3taSYrRUc&t=41s"]',
    ),
  ).toHaveCount(1);
  expect(youtubeRequests).toEqual([]);
  await play.click();
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/_T3taSYrRUc(?:\?|$)/,
  );
  expect(
    youtubeRequests.some((url) =>
      url.startsWith('https://www.youtube-nocookie.com/embed/_T3taSYrRUc'),
    ),
  ).toBe(true);
});

test('homepage latest links open the newest published episode file', async ({
  page,
}) => {
  const latestPath = `/videos/${latestEpisode.slug}/`;
  await page.goto('/');
  await expect(page.locator('header.top .act')).toHaveAttribute(
    'href',
    latestPath,
  );
  await expect(page.locator('header.top .act')).toHaveText(
    `Latest: ${latestEpisode.short_title}`,
  );
  await expect(page.locator('.mosaic-link').first()).toHaveAttribute(
    'href',
    latestPath,
  );
  const latestFile = page.getByRole('link', {
    name: `Open the ${latestEpisode.short_title} file`,
  });
  await expect(latestFile).toHaveAttribute('href', latestPath);
});

test('latest action changes only on the latest episode page', async ({
  page,
}) => {
  await page.goto(`/videos/${latestEpisode.slug}/`);
  await expect(page.locator('header.top .act')).toHaveText('Watch on YouTube');
  await expect(page.locator('header.top .act')).toHaveAttribute(
    'href',
    `https://www.youtube.com/watch?v=${latestEpisode.youtube_id}`,
  );

  const olderEpisode = episodeCards.at(-1)!;
  await page.goto(`/videos/${olderEpisode.slug}/`);
  await expect(page.locator('header.top .act')).toHaveText(
    `Latest: ${latestEpisode.short_title}`,
  );
  await expect(page.locator('header.top .act')).toHaveAttribute(
    'href',
    `/videos/${latestEpisode.slug}/`,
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
