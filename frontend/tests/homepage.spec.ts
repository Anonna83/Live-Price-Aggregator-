import { test, expect } from '@playwright/test';

test('homepage loads with correct title', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle(/TechPrice BD/);
});

test('homepage shows main heading', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Smartest Tech Deals')).toBeVisible();
});

test('navigation links are visible', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'By Brands' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'By Budget' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Compare' })).toBeVisible();
});

test('can navigate to Brands page', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'By Brands' }).click();
  await expect(page).toHaveURL(/.*brands/);
});
