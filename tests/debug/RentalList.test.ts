import { test, expect } from '@playwright/test';
import { Toshokan } from '../../src/lib/Toshokan.js';

test.describe('貸出状況ページ', () => {
  test('貸出状況ページに遷移できる', async ({ page }) => {
    const toshokan = new Toshokan(page);
    await toshokan.login();
    
    await page.goto('/rentallist');
    
    // ページタイトルが表示されることを確認
    await expect(page.locator('h1')).toContainText('さんの貸出状況');
    await expect(page).toHaveURL(/.*\/rentallist.*/);
  });

  test('貸出状況の集計が表示される', async ({ page }) => {
    const toshokan = new Toshokan(page);
    await toshokan.login();
    
    await page.goto('/rentallist');
    
    // 貸出状況集計テーブルが表示されることを確認
    const table = page.locator('table.mylibTable');
    await expect(table).toBeVisible();

    // テーブルヘッダーの確認
    await expect(table.locator('th')).toContainText(['図書', '音響', '障サ', '雑資', '合計']);

    // 現在貸出数と延滞資料数の行があることを確認
    await expect(table.locator('tr')).toContainText(['現在貸出数', '延滞資料数']);
  });

  test('貸出資料一覧が表示される', async ({ page }) => {
    const toshokan = new Toshokan(page);
    await toshokan.login();
    
    await page.goto('/rentallist');

    // 貸出資料の各セクションが存在することを確認
    const sections = page.locator('section.infotable');
    // await expect(sections).toHaveCount(5); // 貸出中の資料数

    // 最初の資料の必須項目が表示されることを確認
    const firstItem = sections.first();
    await expect(firstItem.locator('h3 a')).toBeVisible();
    
    // 資料情報の各項目が表示されることを確認
    const itemInfo = firstItem.locator('.item');
    await expect(itemInfo.locator('dl')).toHaveCount(4); // 貸出場所、貸出日、延長、返却期限の4項目
    await expect(itemInfo.locator('dt')).toContainText(['貸出場所', '貸出日', '延長', '返却期限']);
  });
});
