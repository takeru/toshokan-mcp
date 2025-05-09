import { Page } from 'playwright';
import { z } from 'zod';

export const ReserveCompleteItemSchema = z.object({
  title: z.string(),
  author: z.string(),
  publisher: z.string(),
  publicationYear: z.string(),
  materialType: z.string(),
  coverImageUrl: z.string(),
});

export type ReserveCompleteItem = z.infer<typeof ReserveCompleteItemSchema>;

export const ReserveCompletePageSchema = z.object({
  items: z.array(ReserveCompleteItemSchema),
  pickupLibrary: z.string(),
  contactMethod: z.string(),
  success: z.boolean(),
});

export type ReserveCompletePage = z.infer<typeof ReserveCompletePageSchema>;

export class ReserveCompleteParser {
  constructor(private page: Page) {}

  async parse(): Promise<ReserveCompletePage> {
    // 資料リスト
    const items: ReserveCompleteItem[] = await this.page.evaluate(() => {
      const result: ReserveCompleteItem[] = [];
      const infotables = Array.from(document.querySelectorAll('section.infotable'));
      for (const info of infotables) {
        // タイトル
        const title = info.querySelector('h3 span span')?.textContent?.trim() ?? '';
        // 著者名・出版社・出版年月・資料の種類
        let author = '', publisher = '', publicationYear = '', materialType = '';
        const dls = info.querySelectorAll('div.item dl');
        dls.forEach(dl => {
          const dt = dl.querySelector('dt')?.textContent?.trim();
          const dd = dl.querySelector('dd')?.textContent?.trim() ?? '';
          if (dt === '著者名') author = dd;
          if (dt === '出版社') publisher = dd;
          if (dt === '出版年月') publicationYear = dd;
          if (dt === '資料の種類') materialType = dd;
        });
        // カバー画像
        const coverImg = info.querySelector('div.cover img');
        const coverImageUrl = coverImg?.getAttribute('src') ?? '';
        result.push({ title, author, publisher, publicationYear, materialType, coverImageUrl });
      }
      return result;
    });

    // 受取希望館
    const pickupLibrary = await this.page.evaluate(() => {
      const dl = Array.from(document.querySelectorAll('div.mylibdl dl')).find(dl => dl.querySelector('dt')?.textContent?.trim() === '受取希望館');
      return dl?.querySelector('dd')?.textContent?.trim() ?? '';
    });

    // 連絡方法
    const contactMethod = await this.page.evaluate(() => {
      const dl = Array.from(document.querySelectorAll('div.mylibdl dl')).find(dl => dl.querySelector('dt')?.textContent?.trim() === '連絡方法');
      return dl?.querySelector('dd')?.textContent?.trim() ?? '';
    });

    // "以下の資料は予約受付が完了しました。資料の準備ができ次第、図書館よりご連絡します。"
    const success = await this.page.evaluate(() => {
      const p = Array.from(document.querySelectorAll('p')).find(p => p.textContent?.trim() === '以下の資料は予約受付が完了しました。資料の準備ができ次第、図書館よりご連絡します。');
      return p !== undefined;
    });
    
    const result = ReserveCompletePageSchema.safeParse({ items, pickupLibrary, contactMethod, success });
    if (!result.success) {
      throw new Error('ReserveCompletePageの型が一致しません');
    }
    return result.data;
  }
} 