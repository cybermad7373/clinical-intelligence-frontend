import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ROUTES = [
  { name: 'home', path: '/' },
  { name: 'literature search', path: '/search' },
  { name: 'assistant', path: '/assistant' },
] as const;

for (const route of ROUTES) {
  test(`${route.name} page has no WCAG 2.2 AA violations`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page.getByRole('main')).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
}
