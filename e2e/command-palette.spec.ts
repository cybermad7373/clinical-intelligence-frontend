import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('command palette', () => {
  test('opens by keyboard, filters, runs a command and restores trigger focus', async ({
    page,
  }) => {
    await page.goto('/');
    const trigger = page.getByRole('button', { name: /open command palette/i });
    await expect(trigger).toBeVisible();

    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Command Palette' });
    await expect(dialog).toBeVisible();

    const filter = dialog.getByRole('searchbox', { name: 'Filter commands' });
    await expect(filter).toBeFocused();

    await filter.fill('scope');
    await expect(dialog.getByRole('status')).toHaveText('3 commands available');

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('searchbox', { name: 'Filter commands' }).fill('about');
    await dialog.getByRole('button', { name: /go to about & guardrails/i }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page).toHaveTitle('About & Guardrails · CIP');
  });

  test('open palette has no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /open command palette/i }).click();
    await expect(page.getByRole('dialog', { name: 'Command Palette' })).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
