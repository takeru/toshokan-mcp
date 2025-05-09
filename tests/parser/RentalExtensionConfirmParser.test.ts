import { test, expect } from '@playwright/test';
import { RentalExtensionConfirmParser } from '../../src/lib/parser/RentalExtensionConfirmParser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('RentalExtensionConfirmParser', () => {
  const htmlPath = '../../collected_pages/2025_0508_2235/0007_rentalextensionconfirm.html';

  test('パースできる: 貸出延長確認ページ', async ({ page }) => {
    const html = fs.readFileSync(path.join(__dirname, htmlPath), 'utf-8');
    await page.setContent(html);
    const parser = new RentalExtensionConfirmParser(page);
    const result = await parser.parse();

    // items
    expect(Array.isArray(result.items)).toBe(true);
    expect(result.items.length).toBe(1);
    const item = result.items[0];
    expect(item.title).toBe('りんごのきにこぶたがなったら(児童図書館・絵本の部屋)');
    expect(item.author).toBe('アーノルド・ローベル／ぶん　アニタ・ローベル／え　佐藤凉子／やく');
    expect(item.publisher).toBe('評論社');
    expect(item.library).toBe('二子カウンター');
    expect(item.borrowDate).toBe('2025年4月25日');
    expect(item.dueDate).toBe('2025年5月9日');
    expect(item.materialId).toBe('5014972458');
    expect(typeof item.coverImageUrl).toBe('string');

    // 延長後の返却期限
    expect(result.newDueDate).toBe('2025年5月22日');
    // 成功判定
    expect(result.success).toBe(true);
  });
}); 