import { Page } from 'playwright';
import { z } from 'zod';

export const ReserveCancelCompleteItemSchema = z.object({
  title: z.string(),
  author: z.string(),
  publisher: z.string(),
  coverImageUrl: z.string(),
});
export type ReserveCancelCompleteItem = z.infer<typeof ReserveCancelCompleteItemSchema>;

export const ReserveCancelCompletePageSchema = z.object({
  success: z.boolean(),
  items: z.array(ReserveCancelCompleteItemSchema),
});
export type ReserveCancelCompletePage = z.infer<typeof ReserveCancelCompletePageSchema>;

export class ReserveCancelCompleteParser {
  constructor(private page: Page) {}

  async parse(): Promise<ReserveCancelCompletePage> {
    // 資料リスト
    const items: ReserveCancelCompleteItem[] = await this.page.evaluate(() => {
      const result: ReserveCancelCompleteItem[] = [];
      const infotables = Array.from(document.querySelectorAll('div.infotable'));
      for (const info of infotables) {
        // タイトル
        const title = info.querySelector('h3')?.textContent?.trim() ?? '';
        // 著者名・出版社
        let author = '', publisher = '';
        const trs = info.querySelectorAll('table.detail tr');
        trs.forEach(tr => {
          const th = tr.querySelector('th')?.textContent?.trim();
          const td = tr.querySelector('td')?.textContent?.trim() ?? '';
          if (th === '著者名') author = td;
          if (th === '出版社') publisher = td;
        });
        // カバー画像
        const coverImg = info.querySelector('div.cover img');
        const coverImageUrl = coverImg?.getAttribute('src') ?? '';
        result.push({ title, author, publisher, coverImageUrl });
      }
      return result;
    });
    // 成功メッセージの有無を判定
    const success: boolean = await this.page.evaluate(() => {
      return document.body.textContent?.includes('予約を取り消しました。') ?? false;
    });
    const result = ReserveCancelCompletePageSchema.safeParse({ items, success });
    if (!result.success) {
      throw new Error('ReserveCancelCompletePageの型が一致しません');
    }
    return result.data;
  }
} 