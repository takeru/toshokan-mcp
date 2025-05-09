import { Page } from 'playwright';
import { z } from 'zod';

export const RentalExtensionCompleteItemSchema = z.object({
  title: z.string(),
  author: z.string(),
  publisher: z.string(),
  library: z.string(),
  borrowDate: z.string(),
  dueDate: z.string(),
  materialId: z.string(),
  coverImageUrl: z.string(),
});
export type RentalExtensionCompleteItem = z.infer<typeof RentalExtensionCompleteItemSchema>;

export const RentalExtensionCompletePageSchema = z.object({
  success: z.boolean(),
  items: z.array(RentalExtensionCompleteItemSchema),
});
export type RentalExtensionCompletePage = z.infer<typeof RentalExtensionCompletePageSchema>;

export class RentalExtensionCompleteParser {
  constructor(private page: Page) {}

  async parse(): Promise<RentalExtensionCompletePage> {
    // 資料リスト
    const items: RentalExtensionCompleteItem[] = await this.page.evaluate(() => {
      const result: RentalExtensionCompleteItem[] = [];
      const infotables = Array.from(document.querySelectorAll('div.infotable'));
      for (const info of infotables) {
        const title = info.querySelector('h3')?.textContent?.trim() ?? '';
        let author = '', publisher = '', library = '', borrowDate = '', dueDate = '', materialId = '';
        const trs = info.querySelectorAll('table.detail tr');
        trs.forEach(tr => {
          const th = tr.querySelector('th')?.textContent?.trim();
          const td = tr.querySelector('td')?.textContent?.trim() ?? '';
          if (th === '著者名') author = td;
          if (th === '出版社') publisher = td;
          if (th === '貸出場所') library = td;
          if (th === '貸出日') borrowDate = td;
          if (th === '返却期限') dueDate = td;
          if (th === '資料ID') materialId = td;
        });
        const coverImg = info.querySelector('div.cover img');
        const coverImageUrl = coverImg?.getAttribute('src') ?? '';
        result.push({ title, author, publisher, library, borrowDate, dueDate, materialId, coverImageUrl });
      }
      return result;
    });
    // 成功メッセージの有無を判定
    const success: boolean = await this.page.evaluate(() => {
      return document.body.textContent?.includes('貸出資料の延長処理が完了しました。') ?? false;
    });
    const result = RentalExtensionCompletePageSchema.safeParse({ items, success });
    if (!result.success) {
      throw new Error('RentalExtensionCompletePageの型が一致しません');
    }
    return result.data;
  }
} 