import { expect, test } from '@playwright/test';

test.describe('preferences', () => {
  test('applies persisted theme and density before the app bundle runs', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('cip.theme', 'dark');
      window.localStorage.setItem('cip.density', 'compact');
    });
    await page.route('**/src/main.tsx', (route) => route.abort());
    await page.goto('/');

    const root = page.locator('html');
    await expect(root).toHaveClass(/dark/);
    await expect(root).toHaveAttribute('data-density', 'compact');
  });

  test('scope selection persists across reloads', async ({ page }) => {
    await page.goto('/');

    const scopeGroup = page.getByRole('group', { name: 'Evidence scope selector' });
    const focusedScope = scopeGroup.getByRole('button', { name: 'Focused' });
    await focusedScope.click();
    await expect(focusedScope).toHaveAttribute('aria-pressed', 'true');

    await page.reload();
    await expect(
      page
        .getByRole('group', { name: 'Evidence scope selector' })
        .getByRole('button', { name: 'Focused' })
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
