import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://libweb.city.setagaya.tokyo.jp/');
  await page.getByRole('link', { name: '利用者メニュー' }).click();
  await page.getByRole('textbox', { name: '利用者ID' }).click();
  await page.getByRole('textbox', { name: '利用者ID' }).fill('uuuuuuuuu');
  await page.getByRole('textbox', { name: '利用者ID' }).press('Tab');
  await page.getByRole('textbox', { name: 'パスワード' }).click();
  await page.getByRole('textbox', { name: 'パスワード' }).fill('pppppppp');
  await page.getByRole('button', { name: 'ログイン' }).click();
  await page.getByRole('link', { name: '貸出状況照会へ ' }).click();
  await page.locator('#header').getByRole('link', { name: '利用者メニュー', exact: true }).click();
  await page.getByRole('link', { name: '予約状況照会へ ' }).click();
  await page.locator('#header').getByRole('link', { name: '利用者メニュー', exact: true }).click();
  await page.getByRole('link', { name: '予約かご確認へ ' }).click();
  await page.getByRole('link', { name: '資料を探す' }).click();
  await page.getByRole('link', { name: '資料の検索' }).click();
  await page.getByRole('textbox', { name: '検索キー入力枠1' }).click();
  await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('KanjiMode');
  await page.locator('input[name="buttonPanelUpper\\:buttonSubmit"]').click();
});
