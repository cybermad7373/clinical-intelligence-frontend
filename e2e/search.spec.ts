import { expect, test } from '@playwright/test';

test.describe('literature search', () => {
  test('searches PubMed fixtures and opens the publication drawer', async ({ page }) => {
    await page.goto('/search');
    await expect(page.getByRole('heading', { name: 'Literature Search' })).toBeVisible();

    await page
      .getByPlaceholder('Search by keyword, condition, MeSH, or PMID...')
      .fill('targeted therapy');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('heading', { name: /Phase 3 Randomized Trial/ })).toBeVisible();
    await expect(page.getByText(/records? found/)).toBeVisible();

    await page.getByRole('button', { name: /Phase 3 Randomized Trial/ }).click();

    const drawer = page.getByRole('dialog');
    await expect(drawer.getByText('PMID:38412019')).toBeVisible();
    await expect(drawer.getByRole('heading', { name: 'Authors' })).toBeVisible();
    await expect(drawer.getByRole('heading', { name: 'MeSH Terms' })).toBeVisible();
    await expect(drawer.getByText('Provenance Inspector')).toBeVisible();
    await expect(drawer.getByRole('link', { name: /View on PubMed/ })).toHaveAttribute(
      'href',
      'https://pubmed.ncbi.nlm.nih.gov/38412019/'
    );

    await page.getByRole('button', { name: 'Close publication details' }).click();
    await expect(drawer).toBeHidden();
  });

  test('renders Not reported for missing publication fields', async ({ page }) => {
    await page.goto('/search');
    await page
      .getByPlaceholder('Search by keyword, condition, MeSH, or PMID...')
      .fill('feasibility');
    await page.getByRole('button', { name: 'Search' }).click();

    await page.getByRole('button', { name: /Real-World Enrollment Feasibility/ }).click();

    const drawer = page.getByRole('dialog');
    await expect(drawer.getByText('PMID:37904512')).toBeVisible();
    await expect(drawer.getByText('Not reported').first()).toBeVisible();
  });

  test('surfaces source errors with a retry action', async ({ page }) => {
    await page.goto('/search');
    await page.getByPlaceholder('Search by keyword, condition, MeSH, or PMID...').fill('error');
    await page.getByRole('button', { name: 'Search' }).click();

    await expect(page.getByRole('alert')).toContainText('Unable to retrieve literature records');
    await expect(page.getByRole('button', { name: /Retry search/ })).toBeVisible();
  });
});
