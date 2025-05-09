import { Page } from 'playwright';
import { z } from 'zod';

export const RentalListStatsSchema = z.object({
  current: z.object({
    books: z.number(),
    audio: z.number(),
    barrierFree: z.number(),
    magazines: z.number(),
    total: z.number(),
  }),
  overdue: z.object({
    books: z.number(),
    audio: z.number(),
    barrierFree: z.number(),
    magazines: z.number(),
    total: z.number(),
  })
});
export type RentalListStats = z.infer<typeof RentalListStatsSchema>;

export const RentalListItemSchema = z.object({
  title: z.string(),
  library: z.string(),
  borrowDate: z.string(),
  dueDate: z.string(),
  conum: z.string(),
  extensionCount: z.number(),
  isExtensible: z.boolean(),
});
export type RentalListItem = z.infer<typeof RentalListItemSchema>;

export const RentalListPageSchema = z.object({
  stats: RentalListStatsSchema,
  items: z.array(RentalListItemSchema),
});
export type RentalListPage = z.infer<typeof RentalListPageSchema>;

export class RentalListParser {
  constructor(private page: Page) {}

  async parse(): Promise<RentalListPage> {
    // statsの取得
    const stats: RentalListStats = await this.page.evaluate(() => {
      function parseCount(text: string): number {
        const match = text.match(/(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      }
      const rows = Array.from(document.querySelectorAll('table.mylibTable tr'));
      const currentRow = rows.find(row => row.querySelector('th')?.textContent?.includes('現在貸出数'));
      const overdueRow = rows.find(row => row.querySelector('th')?.textContent?.includes('延滞資料数'));
      function getStats(row: HTMLTableRowElement | undefined) {
        if (!row) return { books: 0, audio: 0, barrierFree: 0, magazines: 0, total: 0 };
        const tds = row.querySelectorAll('td');
        return {
          books: parseCount(tds[0]?.textContent ?? ''),
          audio: parseCount(tds[1]?.textContent ?? ''),
          barrierFree: parseCount(tds[2]?.textContent ?? ''),
          magazines: parseCount(tds[3]?.textContent ?? ''),
          total: parseCount(tds[4]?.textContent ?? ''),
        };
      }
      return {
        current: getStats(currentRow as HTMLTableRowElement),
        overdue: getStats(overdueRow as HTMLTableRowElement),
      };
    });

    // itemsの取得
    const items: RentalListItem[] = [];
    const sections = this.page.locator('section.infotable');
    const count = await sections.count();

    for (let i = 0; i < count; i++) {
      const section = sections.nth(i);
      
      // タイトル
      const title = await section.locator('h3 a').textContent() ?? '';
      const itemInfo = section.locator('.item');

      // 貸出場所
      const library = await itemInfo.locator('dl:nth-child(1) dd').textContent() ?? '';
      
      // 貸出日
      const borrowDateText = await itemInfo.locator('dl:nth-child(2) dd').textContent() ?? '';
      const borrowDate = this.formatDate(borrowDateText);
      
      // 延長可否と回数
      const extensionInfo = await itemInfo.locator('dl:nth-child(3) dd').textContent() ?? '';
      const isExtensible = !extensionInfo.includes('不可');
      const extensionCount = this.getExtensionCount(extensionInfo);
      
      // 返却期限日
      const dueDateText = await itemInfo.locator('dl:nth-child(4) dd').textContent() ?? '';
      const dueDate = this.formatDate(dueDateText);

      // バーコード番号（URLから抽出）
      const href = await section.locator('h3 a').getAttribute('href') ?? '';
      const conum = href.match(/conum=(\d+)/)?.[1] ?? '';

      items.push({
        title: title.trim(),
        library: library.trim(),
        borrowDate,
        dueDate,
        conum,
        extensionCount,
        isExtensible
      });
    }
    const result = RentalListPageSchema.safeParse({ stats, items });
    if (!result.success) {
      throw new Error('RentalListPageの型が一致しません');
    }
    return result.data;
  }

  private formatDate(dateText: string): string {
    // "2025年4月25日" → "2025/04/25" の形式に変換
    const match = dateText.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
    if (!match) return dateText;
    
    const [_, year, month, day] = match;
    return `${year}/${month.padStart(2, '0')}/${day.padStart(2, '0')}`;
  }

  private getExtensionCount(extensionInfo: string): number {
    const match = extensionInfo.match(/(\d+)回延長済/);
    return match ? parseInt(match[1], 10) : 0;
  }
} 