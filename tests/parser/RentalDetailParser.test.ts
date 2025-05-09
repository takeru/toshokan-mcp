import { test, expect } from '@playwright/test';
import { RentalDetailParser } from '../../src/lib/parser/RentalDetailParser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const htmlPath = path.join(__dirname, '../../collected_pages/2025_0508_2235/0006_rentaldetail.html');
const html = fs.readFileSync(htmlPath, 'utf-8');

test.describe('RentalDetailParser', () => {
  test('貸出詳細ページを正しくパースできる', async ({ page }) => {
    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    const parser = new RentalDetailParser(page);
    const result = await parser.parse();

    // 書誌情報
    expect(result.bibliography.title).toBe('りんごのきにこぶたがなったら');
    expect(result.bibliography.authors.length).toBeGreaterThan(0);
    expect(result.bibliography.publisher).toContain('評論社');
    expect(result.bibliography.publicationDate).toContain('1980');

    // 貸出情報
    expect(result.lending.library).toBe('二子カウンター');
    expect(result.lending.borrowDate).toBe('2025年4月25日');
    expect(result.lending.dueDate).toBe('2025年5月9日');
    expect(result.lending.materialId).toBe('5014972458');

    // 蔵書情報
    expect(result.holdings.length).toBeGreaterThan(0);
    expect(result.holdings[0].materialId).toBe('5014972458');
    expect(result.holdings[0].holdingLibrary).toBe('中央図書館');

    // 基本情報
    expect(result.basicInfo.title).toBe('りんごのきにこぶたがなったら');
    expect(result.basicInfo.publisher).toContain('評論社');
    expect(result.basicInfo.publicationDate).toContain('1980');
    expect(result.basicInfo.isbn).toBe('4-566-00239-X');
    expect(result.basicInfo.bibNo).toBe('002426814');
  });
}); 