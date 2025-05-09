import { test, expect } from '@playwright/test';
import { Toshokan } from '../../src/lib/Toshokan.js';

test.describe('詳細検索ページ', () => {
  test('検索ページに遷移できる', async ({ page }) => {
    const toshokan = new Toshokan(page);
    await toshokan.login();
    
    await page.goto('/detailsearch');
    
    await expect(page.locator('input[name="searchBoxA:searchKeys:textKey1"]')).toBeVisible({ timeout: 10000 });
    await expect(page).toHaveURL(/.*\/detailsearch.*/);
  });

  test('検索フォームに入力して検索できる', async ({ page }) => {
    const toshokan = new Toshokan(page);
    await toshokan.login();
    
    await page.goto('/detailsearch');
    await expect(page.locator('input[name="searchBoxA:searchKeys:textKey1"]')).toBeVisible({ timeout: 10000 });
    
    const searchInput = page.locator('input[name="searchBoxA:searchKeys:textKey1"]');
    await searchInput.fill('図書館');
    
    const searchButton = page.locator('input[name="buttonPanelUpper:buttonSubmit"]');
    await searchButton.click();
    
    await expect(page.locator('h3 > a').first()).toBeVisible({ timeout: 10000 });
  });
}); 