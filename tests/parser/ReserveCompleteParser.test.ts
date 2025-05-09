import { test, expect } from '@playwright/test';
import { ReserveCompleteParser } from '../../src/lib/parser/ReserveCompleteParser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('ReserveCompleteParser', () => {
  const htmlPath = '../../collected_pages/2025_0503_0051/0011_reservecomplete.html';

  test('パースできる: 予約完了ページ', async ({ page }) => {
    const html = fs.readFileSync(path.join(__dirname, htmlPath), 'utf-8');
    await page.setContent(html);
    const parser = new ReserveCompleteParser(page);
    const result = await parser.parse();

    // items
    expect(Array.isArray(result.items)).toBe(true);
    expect(result.items.length).toBe(2);
    expect(result.items[0].title).toContain('いつかあなたに出会ってほしい本');
    expect(result.items[0].author).toBe('田村文／著');
    expect(result.items[0].publisher).toBe('河出書房新社');
    expect(result.items[0].publicationYear).toBe('2024年4月');
    expect(result.items[0].materialType).toBe('図書');
    expect(typeof result.items[0].coverImageUrl).toBe('string');

    expect(result.items[1].title).toContain('おとなもこどもも知りたい生成AIの教室');
    expect(result.items[1].author).toBe('鈴木秀樹／監修');
    expect(result.items[1].publisher).toBe('カンゼン');
    expect(result.items[1].publicationYear).toBe('2024年7月');
    expect(result.items[1].materialType).toBe('図書');
    expect(typeof result.items[1].coverImageUrl).toBe('string');

    // 受取希望館
    expect(result.pickupLibrary).toBe('図書館カウンター二子玉川');
    // 連絡方法
    expect(result.contactMethod).toBe('メール');
  });
}); 