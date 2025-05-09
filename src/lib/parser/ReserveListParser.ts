import { Page } from 'playwright';
import { z } from 'zod';

export const ReserveListStatsSchema = z.object({
  current: z.object({
    books: z.number(),
    audio: z.number(),
    barrierFree: z.number(),
    magazines: z.number(),
    total: z.number(),
  }),
  notified: z.object({
    books: z.number(),
    audio: z.number(),
    barrierFree: z.number(),
    magazines: z.number(),
    total: z.number(),
  })
});
export type ReserveListStats = z.infer<typeof ReserveListStatsSchema>;

export const ReserveListItemSchema = z.object({
  title: z.string(),
  pickupLocation: z.string(),
  reservationDate: z.string(),
  status: z.string(),
  materialType: z.string(),
  totalCopies: z.number(),
  rank: z.number(),
  coverImageUrl: z.string(),
  detailUrl: z.string(),
});
export type ReserveListItem = z.infer<typeof ReserveListItemSchema>;

export const ReserveListPageSchema = z.object({
  stats: ReserveListStatsSchema,
  items: z.array(ReserveListItemSchema),
});
export type ReserveListPage = z.infer<typeof ReserveListPageSchema>;

export class ReserveListParser {
  constructor(private page: Page) {}

  async parse(): Promise<ReserveListPage> {
    // ページ上部の統計情報を取得
    const stats: ReserveListStats = await this.page.evaluate(() => {
      function parseCount(text: string): number {
        const match = text.match(/(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      }
      const rows = Array.from(document.querySelectorAll('table.mylibTable tr'));
      const currentRow = rows.find(row => row.querySelector('th')?.textContent?.includes('現在予約数'));
      const notifiedRow = rows.find(row => row.querySelector('th')?.textContent?.includes('連絡済件数'));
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
        notified: getStats(notifiedRow as HTMLTableRowElement),
      };
    });

    // 予約アイテムリストを取得
    const items: ReserveListItem[] = await this.page.evaluate(() => {
      const result: ReserveListItem[] = [];
      const sections = Array.from(document.querySelectorAll('section.infotable'));
      for (const section of sections) {
        // タイトル
        const title = section.querySelector('h3 a span')?.textContent?.trim() ?? '';
        // 詳細ページURL
        let detailUrl = section.querySelector('h3 a')?.getAttribute('href') ?? '';
        if (detailUrl && detailUrl.startsWith('./')) {
          detailUrl = 'https://libweb.city.setagaya.tokyo.jp/' + detailUrl.replace('./', '');
        }
        // カバー画像
        const coverImageUrl = section.querySelector('div.cover img')?.getAttribute('src') ?? '';
        // 詳細情報
        const dls = section.querySelectorAll('div.item dl');
        const details: Record<string, string> = {};
        dls.forEach(dl => {
          const label = dl.querySelector('dt')?.textContent?.trim() ?? '';
          const value = dl.querySelector('dd')?.textContent?.trim() ?? '';
          if (label && value) {
            details[label] = value;
          }
        });
        result.push({
          title,
          pickupLocation: details['受取場所'] ?? '',
          reservationDate: details['予約日'] ?? '',
          status: details['予約状況'] ?? '',
          materialType: details['資料区分'] ?? '',
          totalCopies: parseInt(details['所蔵数'] ?? '0', 10),
          rank: parseInt(details['順位'] ?? '0', 10),
          coverImageUrl,
          detailUrl,
        });
      }
      return result;
    });

    const result = ReserveListPageSchema.safeParse({ stats, items });
    if (!result.success) {
      throw new Error('ReserveListPageの型が一致しません');
    }
    return result.data;
  }
} 