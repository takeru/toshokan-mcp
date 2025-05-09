import { test, expect } from '@playwright/test';
import { ReserveListParser } from '../../src/lib/parser/ReserveListParser.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('ReserveListParser', () => {
  let html: string;

  test.beforeAll(async () => {
    html = fs.readFileSync(path.join(__dirname, '../../collected_pages/2025_0501_2357/reservelist.html'), 'utf-8');
  });

  test('予約リストを正しくパースできる', async ({ page }) => {
    await page.setContent(html);
    const parser = new ReserveListParser(page);
    const result = await parser.parse();
    const items = result.items;
    const stats = result.stats;

    // 予約数の確認
    expect(items).toHaveLength(12);

    // 統計情報の確認
    expect(stats.current.books).toBeGreaterThanOrEqual(0);
    expect(stats.current.total).toBeGreaterThanOrEqual(0);
    expect(stats.notified.books).toBeGreaterThanOrEqual(0);

    // 最初の予約アイテムの確認
    expect(items[0]).toEqual({
      title: '「算数力」は小3までに育てなさい－10年連続、算数オリンピック入賞者を出した塾長が教える－',
      pickupLocation: '二子カウンター',
      reservationDate: '2024年10月12日',
      status: '予約中',
      materialType: '図書',
      totalCopies: 2,
      rank: 4,
      coverImageUrl: expect.any(String),
      detailUrl: expect.any(String)
    });

    // すべてのアイテムの基本的な属性を確認
    for (const item of items) {
      expect(item.pickupLocation).toBe('二子カウンター');
      expect(item.status).toBe('予約中');
      expect(item.materialType).toBe('図書');
      expect(item.title).toBeTruthy();
      expect(item.reservationDate).toMatch(/^\d{4}年\d{1,2}月\d{1,2}日$/);
      expect(item.totalCopies).toBeGreaterThan(0);
      expect(item.rank).toBeGreaterThan(0);
    }

    // 特定のアイテムの確認
    const targetItems = [
      {
        title: 'つかめ!理科ダマン　5　「宇宙のふしぎ」を探れ!編',
        totalCopies: 10,
        rank: 55
      },
      {
        title: 'はたらく細胞－映画ノベライズ－(講談社KK文庫)',
        totalCopies: 1,
        rank: 9
      }
    ];

    for (const target of targetItems) {
      const found = items.find(item => item.title === target.title);
      expect(found).toBeDefined();
      expect(found?.totalCopies).toBe(target.totalCopies);
      expect(found?.rank).toBe(target.rank);
    }
  });
}); 