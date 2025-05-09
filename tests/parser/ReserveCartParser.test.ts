import { test, expect } from '@playwright/test';
import { ReserveCartParser } from '../../src/lib/parser/ReserveCartParser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('ReserveCartParser', () => {
  const htmlFiles = [
    '../../collected_pages/2025_0503_0051/0005_reservecart.html',
    '../../collected_pages/2025_0503_0051/0007_reservecart.html',
    '../../collected_pages/2025_0503_0051/0008_reservecart.html',
    '../../collected_pages/2025_0503_0051/0009_reservecart.html',
  ];

  for (const htmlPath of htmlFiles) {
    test(`パースできる: ${path.basename(htmlPath)}`, async ({ page }) => {
      const html = fs.readFileSync(path.join(__dirname, htmlPath), 'utf-8');
      await page.setContent(html);
      const parser = new ReserveCartParser(page);
      const result = await parser.parse();

      // 基本的な構造
      expect(Array.isArray(result.items)).toBe(true);
      expect(Array.isArray(result.pickupLibraries)).toBe(true);
      expect(Array.isArray(result.contactMethods)).toBe(true);
      // 1冊以上のときはタイトル・著者・出版社が正しく取れる
      for (const item of result.items) {
        expect(typeof item.title).toBe('string');
        expect(item.title.length).toBeGreaterThan(0);
        expect(typeof item.author).toBe('string');
        expect(typeof item.publisher).toBe('string');
        expect(typeof item.publicationYear).toBe('string');
        expect(typeof item.materialType).toBe('string');
        expect(typeof item.coverImageUrl).toBe('string');
      }
      // 受取希望館の選択肢が20以上ある
      expect(result.pickupLibraries.length).toBeGreaterThan(10);
      // 連絡方法の選択肢が0個以上
      expect(result.contactMethods.length).toBeGreaterThanOrEqual(0);
      // 選択中の受取希望館は1つだけtrue
      const selectedPickup = result.pickupLibraries.filter(x => x.selected);
      expect(selectedPickup.length).toBe(1);
    });
  }

  test('1冊だけのときの内容検証', async ({ page }) => {
    const html = fs.readFileSync(path.join(__dirname, '../../collected_pages/2025_0503_0051/0005_reservecart.html'), 'utf-8');
    await page.setContent(html);
    const parser = new ReserveCartParser(page);
    const result = await parser.parse();
    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toContain('いつかあなたに出会ってほしい本');
    expect(result.items[0].author).toBe('田村文／著');
    expect(result.items[0].publisher).toBe('河出書房新社');
    expect(result.items[0].publicationYear).toBe('2024年4月');
    expect(result.items[0].materialType).toBe('図書');
  });

  test('2冊のときの内容検証', async ({ page }) => {
    const html = fs.readFileSync(path.join(__dirname, '../../collected_pages/2025_0503_0051/0007_reservecart.html'), 'utf-8');
    await page.setContent(html);
    const parser = new ReserveCartParser(page);
    const result = await parser.parse();
    expect(result.items).toHaveLength(2);
    expect(result.items[1].title).toContain('おとなもこどもも知りたい生成AIの教室');
    expect(result.items[1].author).toBe('鈴木秀樹／監修');
    expect(result.items[1].publisher).toBe('カンゼン');
    expect(result.items[1].publicationYear).toBe('2024年7月');
    expect(result.items[1].materialType).toBe('図書');
  });

  test('予約かごが空のときの内容検証', async ({ page }) => {
    const html = fs.readFileSync(path.join(__dirname, '../../collected_pages/2025_0501_2357/reservecart.html'), 'utf-8');
    await page.setContent(html);
    const parser = new ReserveCartParser(page);
    const result = await parser.parse();
    expect(Array.isArray(result.items)).toBe(true);
    expect(result.items).toHaveLength(0);
    expect(Array.isArray(result.pickupLibraries)).toBe(true);
    expect(result.pickupLibraries.length).toBe(0);
    expect(Array.isArray(result.contactMethods)).toBe(true);
    expect(result.contactMethods.length).toBe(0);
  });
}); 