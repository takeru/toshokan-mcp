import { test, expect } from '@playwright/test';
import { ReserveCancelCompleteParser } from '../../src/lib/parser/ReserveCancelCompleteParser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('ReserveCancelCompleteParser', () => {
  const htmlPath = '../../collected_pages/2025_0503_0215/0006_reservecancelcomplete.html';

  test('パースできる: 予約取消完了ページ', async ({ page }) => {
    const html = fs.readFileSync(path.join(__dirname, htmlPath), 'utf-8');
    await page.setContent(html);
    const parser = new ReserveCancelCompleteParser(page);
    const result = await parser.parse();

    // items
    expect(Array.isArray(result.items)).toBe(true);
    expect(result.items.length).toBe(1);
    expect(result.items[0].title).toContain('おとなもこどもも知りたい生成AIの教室');
    expect(result.items[0].author).toBe('鈴木秀樹／監修');
    expect(result.items[0].publisher).toBe('カンゼン');
    expect(typeof result.items[0].coverImageUrl).toBe('string');
    // success
    expect(result.success).toBe(true);
  });
}); 