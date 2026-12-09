import { test, expect } from '@playwright/test';

test('video index lists published episodes newest first and links their cards', async ({
  page,
}) => {
  const response = await page.goto('/videos/');
  expect(response?.status()).toBe(200);
  const ids = await page
    .locator('main > .list > .bands > .band .id')
    .allTextContents();
  expect(ids).toEqual(['EP006', 'EP005', 'EP004', 'EP003', 'EP002', 'EP001']);
  for (const slug of [
    'ep006-heartbleed',
    'ep002-php2shell',
    'ep001-xz-backdoor',
  ]) {
    await expect(
      page.locator(`a[href="/videos/${slug}/"]`).first(),
    ).toHaveCount(1);
  }
  await expect(
    page.locator('header.top nav a[aria-current="page"]'),
  ).toHaveText('Videos');
  await expect(page.locator('.video-shorts .id')).toHaveText([
    'Short 04',
    'Short 03',
    'Short 02',
    'Short 01',
  ]);
  await expect(page.locator('.video-shorts .t')).toHaveText([
    'Therac-25',
    'Knight Capital',
    'Patriot, Dhahran',
    'Year 2038',
  ]);
});

test('EP001 and EP002 pages show their published evidence counts', async ({
  page,
}) => {
  const cases = [
    {
      slug: 'ep001-xz-backdoor',
      chapters: 13,
      sources: 18,
      facts: 7,
      questions: 2,
    },
    {
      slug: 'ep002-php2shell',
      chapters: 15,
      sources: 32,
      facts: 7,
      questions: 3,
    },
  ];
  for (const video of cases) {
    const response = await page.goto(`/videos/${video.slug}/`);
    expect(response?.status(), video.slug).toBe(200);
    await expect(page.locator('.chapters li')).toHaveCount(video.chapters);
    await expect(page.locator('.sources li')).toHaveCount(video.sources);
    await expect(page.locator('.facts-board > .tile.ok')).toHaveCount(
      video.facts,
    );
    await expect(page.locator('.facts-board .tile.hypo')).toHaveCount(
      video.questions,
    );
    await expect(
      page.locator('header.top nav a[aria-current="page"]'),
    ).toHaveText('Videos');
  }
});

test('published episode bands on the homepage open their source cards', async ({
  page,
}) => {
  await page.goto('/');
  for (const [id, slug] of [
    ['EP001', 'ep001-xz-backdoor'],
    ['EP002', 'ep002-php2shell'],
    ['EP006', 'ep006-heartbleed'],
  ]) {
    const band = page.locator('.band').filter({ hasText: id });
    await expect(band.locator('.t')).toHaveAttribute(
      'href',
      `/videos/${slug}/`,
    );
  }
});

test('links page shows confirmed social accounts without sample markers', async ({
  page,
}) => {
  await page.goto('/links/');
  await expect(page.getByText('@blackfault.vault')).toBeVisible();
  await expect(page.getByText('@blackfault2')).toBeVisible();
  await expect(page.locator('main .lk--primary')).toHaveAttribute(
    'href',
    'https://www.youtube.com/@BlackFaultLogs',
  );
  await expect(page.locator('main .lk--primary')).toContainText(
    '@BlackFaultLogs',
  );
  await expect(
    page.locator('main .lk').filter({ hasText: 'Instagram' }),
  ).toHaveAttribute('href', 'https://www.instagram.com/blackfault.vault/');
  await expect(
    page.locator('main .lk').filter({ hasText: 'TikTok' }),
  ).toHaveAttribute('href', 'https://www.tiktok.com/@blackfault2');
  await expect(page.locator('[data-sample]')).toHaveCount(0);
  await expect(page.getByText('sample', { exact: false })).toHaveCount(0);
});

test('short card uses site numbering, singular copy, and omits empty sections', async ({
  page,
}) => {
  await page.goto('/videos/short-04-therac-25/');
  const meta = page.locator('.episode-page .meta');
  await expect(page.locator('.ep-hero')).toHaveClass(/ep-hero--short/);
  await expect(page.locator('.player')).toHaveClass(/player--short/);
  await expect(page.locator('.player img')).toHaveAttribute('width', '1080');
  await expect(page.locator('.player img')).toHaveAttribute('height', '1920');
  await expect(meta).toContainText('Short 04');
  await expect(meta).not.toContainText('SI-06');
  await expect(page.locator('.chapters')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Read with care' }),
  ).toHaveCount(0);
  await expect(page.locator('#sources-h .soft')).toHaveText('The source');
  await expect(page.locator('.stats')).toContainText('1 source, primary first');
  await expect(page.locator('.stats')).not.toContainText(
    /0 chapters|0 questions/,
  );
});

test('video index never displays channel short IDs', async ({ page }) => {
  await page.goto('/videos/');
  await expect(page.locator('main')).not.toContainText('SI-0');
  const feed = await page.request.get('/rss.xml');
  const rss = await feed.text();
  expect(rss).toMatch(/<title>Short 04:/);
  expect(rss).not.toContain('SI-06');
});
