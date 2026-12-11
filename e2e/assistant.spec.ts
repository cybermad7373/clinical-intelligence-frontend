import { expect, test } from '@playwright/test';

test.describe('assistant synthesis', () => {
  test('streams a citation-locked answer and opens citation details', async ({ page }) => {
    await page.goto('/assistant');
    await expect(page.getByRole('heading', { name: 'AI Assistant' })).toBeVisible();

    await page
      .getByLabel('Ask a clinical intelligence question')
      .fill('targeted therapy for relapsed solid tumors');
    await page.getByRole('button', { name: 'Send' }).click();

    await expect(page.getByText(/Phase 3 randomized evidence supports/)).toBeVisible();

    await page
      .getByRole('button', { name: /Inspect citation 38412019/ })
      .first()
      .click();

    const drawer = page.getByRole('dialog');
    await expect(drawer.getByText('PMID:38412019')).toBeVisible();
    await expect(drawer.getByRole('heading', { name: /Phase 3 Randomized Trial/ })).toBeVisible();
  });

  test('keeps partial evidence with retry for the failed source', async ({ page }) => {
    await page.goto('/assistant');
    await page
      .getByLabel('Ask a clinical intelligence question')
      .fill('partial evidence on targeted therapy');
    await page.getByRole('button', { name: 'Send' }).click();

    await expect(page.getByText('Partial evidence returned')).toBeVisible();
    await expect(page.getByRole('button', { name: /Retry failed source/ })).toBeVisible();
    await expect(page.getByText(/partial citation-locked summary/)).toBeVisible();
  });

  test('shows a safe error state with trace id when the stream fails', async ({ page }) => {
    await page.goto('/assistant');
    await page.getByLabel('Ask a clinical intelligence question').fill('fatal');
    await page.getByRole('button', { name: 'Send' }).click();

    await expect(page.getByText('Assistant request failed')).toBeVisible();
    await expect(page.getByText(/mock-trace-sse-429/)).toBeVisible();
  });
});
