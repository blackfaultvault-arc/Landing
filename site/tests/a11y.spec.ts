import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page } from '@playwright/test';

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
  '/does-not-exist',
];

for (const path of pages) {
  test(`axe has no serious or critical violations on ${path}`, async ({
    page,
  }) => {
    await page.goto(path);
    await waitForVisibleAnimations(page);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    const severeViolations = results.violations
      .filter((violation) =>
        ['serious', 'critical'].includes(violation.impact ?? ''),
      )
      .map(({ id, impact, help, nodes }) => ({
        id,
        impact,
        help,
        elements: nodes.map((node) => node.target),
      }));
    expect(severeViolations).toEqual([]);
  });
}

async function waitForVisibleAnimations(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(1, Math.floor(window.innerHeight * 0.75));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    }
    window.scrollTo(0, 0);
  });

  await expect
    .poll(
      () =>
        page
          .locator('body')
          .evaluate((body) =>
            [...body.querySelectorAll('.rise, .wd, [data-type] .ch')]
              .filter((element) => element.getClientRects().length > 0)
              .every(
                (element) => Number(getComputedStyle(element).opacity) >= 0.99,
              ),
          ),
      { timeout: 15000 },
    )
    .toBe(true);
}
