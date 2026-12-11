import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations).toEqual([]);
}

test.describe('app shell', () => {
  test('navigates with sidebar links and updates the document title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('CIP · Clinical Intelligence Platform');

    const nav = page.getByRole('complementary', { name: 'Primary navigation' });

    await nav.getByRole('link', { name: 'Literature Search' }).click();
    await expect(page).toHaveURL(/\/search$/);
    await expect(page.getByRole('heading', { name: 'Literature Search' })).toBeVisible();
    await expect(page).toHaveTitle('Literature Search · CIP');

    await nav.getByRole('link', { name: 'AI Assistant' }).click();
    await expect(page).toHaveURL(/\/assistant$/);
    await expect(page.getByRole('heading', { name: 'AI Assistant' })).toBeVisible();
    await expect(page).toHaveTitle('AI Assistant · CIP');

    await nav.getByRole('link', { name: 'About & Guardrails' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(
      page.getByRole('heading', { name: 'About & Clinical Safety Guardrails' })
    ).toBeVisible();
    await expect(page).toHaveTitle('About & Guardrails · CIP');

    await nav.getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole('heading', { name: 'Clinical Intelligence Platform' })
    ).toBeVisible();
    await expect(page).toHaveTitle('CIP · Clinical Intelligence Platform');
  });

  test('skip link moves focus to the main landmark', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('main')).toBeVisible();

    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main-content$/);
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('opens the command palette by keyboard and mouse and runs a command', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: /open command palette/i })).toBeVisible();

    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Command Palette' });
    await expect(dialog).toBeVisible();

    const filter = dialog.getByRole('searchbox', { name: 'Filter commands' });
    await expect(filter).toBeFocused();

    await filter.fill('about');
    const aboutCommand = dialog.getByRole('button', { name: /go to about & guardrails/i });
    await expect(aboutCommand).toBeVisible();
    await expect(dialog.getByRole('button', { name: /go to home/i })).toBeHidden();

    await aboutCommand.click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(dialog).toBeHidden();

    const trigger = page.getByRole('button', { name: /open command palette/i });
    await trigger.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('theme toggle persists across reloads', async ({ page }) => {
    await page.goto('/');
    const root = page.locator('html');

    await expect(root).not.toHaveClass(/dark/);
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(root).toHaveClass(/dark/);

    await page.reload();
    await expect(root).toHaveClass(/dark/);

    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(root).not.toHaveClass(/dark/);
  });

  test('about page has no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/about');
    await expect(
      page.getByRole('heading', { name: 'About & Clinical Safety Guardrails' })
    ).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test('unknown route renders the not-found page without violations', async ({ page }) => {
    await page.goto('/this-route-does-not-exist');
    await expect(
      page.getByRole('heading', { name: 'This workspace route does not exist yet' })
    ).toBeVisible();
    await expect(page).toHaveTitle('Page not found · CIP');
    await expectNoA11yViolations(page);
  });
});

test.describe('mobile shell', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('uses the mobile navigation and passes an axe scan', async ({ page }) => {
    await page.goto('/');

    const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
    await expect(nav).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Primary navigation' })).toBeHidden();

    await nav.getByRole('link', { name: 'Literature Search' }).click();
    await expect(page).toHaveURL(/\/search$/);
    await expect(page.getByRole('heading', { name: 'Literature Search' })).toBeVisible();

    await expectNoA11yViolations(page);
  });
});
