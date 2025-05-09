import { test, expect } from '@playwright/test';
import { RentalListParser } from '../../src/lib/parser/RentalListParser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('RentalListParser', () => {
  let html: string;

  test.beforeAll(async () => {
    html = fs.readFileSync(path.join(__dirname, '../../collected_pages/2025_0501_2357/rentallist.html'), 'utf-8');
  });

  test('貸出資料の情報を正しくパースできる', async ({ page }) => {
    // HTMLをセット
    await page.setContent(html);

    const parser = new RentalListParser(page);
    const result = await parser.parse();
    const items = result.items;

    // statsの確認
    expect(result.stats.current.books).toBe(5);
    expect(result.stats.current.total).toBe(5);
    expect(result.stats.overdue.books).toBe(0);
    expect(result.stats.overdue.total).toBe(0);

    // 貸出資料の件数を確認
    expect(items).toHaveLength(5);

    // 最初の資料の情報を確認
    const firstItem = items[0];
    expect(firstItem).toEqual({
      title: 'ESP32完全ガイド－Arduino IDEで作る!－',
      library: '二子カウンター',
      borrowDate: '2025/04/25',
      dueDate: '2025/05/09',
      conum: '6458730',
      extensionCount: 0,
      isExtensible: false
    });

    // 2番目の資料（延長可能な資料）の情報を確認
    const secondItem = items[1];
    expect(secondItem).toEqual({
      title: 'サンプルのない時代',
      library: '二子カウンター',
      borrowDate: '2025/04/25',
      dueDate: '2025/05/09',
      conum: '4507235',
      extensionCount: 0,
      isExtensible: true
    });
  });

  test('日付のフォーマットが正しい', async ({ page }) => {
    await page.setContent(html);
    const parser = new RentalListParser(page);
    const items = (await parser.parse()).items;

    // すべての日付が YYYY/MM/DD 形式であることを確認
    const datePattern = /^\d{4}\/\d{2}\/\d{2}$/;
    for (const item of items) {
      expect(item.borrowDate).toMatch(datePattern);
      expect(item.dueDate).toMatch(datePattern);
    }
  });

  test('バーコード番号が正しく抽出される', async ({ page }) => {
    await page.setContent(html);
    const parser = new RentalListParser(page);
    const items = (await parser.parse()).items;

    // すべてのバーコード番号が数字のみで構成されていることを確認
    const conumPattern = /^\d+$/;
    for (const item of items) {
      expect(item.conum).toMatch(conumPattern);
    }
  });

  test('延長情報が正しく解析される', async ({ page }) => {
    await page.setContent(html);
    const parser = new RentalListParser(page);
    const items = (await parser.parse()).items;

    // 延長不可の資料を確認
    const notExtensible = items.find(item => !item.isExtensible);
    expect(notExtensible).toBeDefined();
    expect(notExtensible?.extensionCount).toBe(0);

    // 延長可能な資料を確認
    const extensible = items.find(item => item.isExtensible);
    expect(extensible).toBeDefined();
    expect(extensible?.extensionCount).toBe(0);
  });
}); 