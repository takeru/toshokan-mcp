import { test, expect } from '@playwright/test';
import { DetailResultParser } from '../../src/lib/parser/DetailResultParser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('DetailResultParser', () => {
  let html: string;

  test.beforeAll(async () => {
    html = fs.readFileSync(path.join(__dirname, '../../collected_pages/2025_0502_2243/detailresult_1.html'), 'utf-8');
  });

  test('検索結果を正しくパースできる', async ({ page }) => {
    await page.setContent(html);
    const parser = new DetailResultParser(page);
    const detailResultPage = await parser.parse();

    // 検索結果の件数を確認（0件も許容）
    expect(Array.isArray(detailResultPage.items)).toBe(true);

    // 結果が存在する場合のみ、内容を検証
    if (detailResultPage.items.length > 0) {
      // 最初の検索結果の情報を確認
      const firstResult = detailResultPage.items[0];
      expect(firstResult).toMatchObject({
        title: expect.any(String),
        link: expect.any(String),
        author: expect.any(String),
        publisher: expect.any(String),
        publicationYear: expect.any(String),
        available: expect.any(Boolean),
      });
      expect(firstResult.link).toMatch(/^\/bookdetail\?num=\d+&ctg=\d+$/);

      // タイトルが空でないことを確認
      expect(firstResult.title).not.toBe('');
      
      if (firstResult.materialType) {
        expect(typeof firstResult.materialType).toBe('string');
      }
    }
  });

  test('検索結果が0件の場合', async ({ page }) => {
    const html = fs.readFileSync(path.join(__dirname, '../../collected_pages/2025_0508_2235/0004_detailresult.html'), 'utf-8');
    await page.setContent(html);
    const parser = new DetailResultParser(page);
    const detailResultPage = await parser.parse();
    expect(detailResultPage.items).toHaveLength(0);
  });

  test('HTMLのパースに失敗した場合', async ({ page }) => {
    const invalidHtml = '<div>Invalid HTML</div>';
    await page.setContent(invalidHtml);

    const parser = new DetailResultParser(page);
    const results = await parser.parse();

    expect(results.items).toHaveLength(0);
  });

  test('1件目のデータの各項目の値を正しく取得できる', async ({ page }) => {
    await page.setContent(html);
    const parser = new DetailResultParser(page);
    const detailResultPage = await parser.parse();

    // 1件以上あることを前提にテスト
    expect(detailResultPage.items.length).toBeGreaterThan(0);
    const first = detailResultPage.items[0];

    expect(first.title).toBe('赤川次郎ショートショートシリーズ　3　幻の恐竜');
    expect(first.author).toBe('赤川次郎／作　杉田比呂美／絵');
    expect(first.publisher).toBe('理論社');
    expect(first.publicationYear).toBe('2010年02月');
    expect(first.available).toBe(true);
    expect(first.link).toBe('/bookdetail?num=4797620&ctg=1');
    expect(first.materialType).toBe("図書");
  });

}); 