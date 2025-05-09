import { Page } from 'playwright';
import { z } from 'zod';

export const ReserveConfirmItemSchema = z.object({
  title: z.string(),
  author: z.string(),
  publisher: z.string(),
  publicationYear: z.string(),
  materialType: z.string(),
  coverImageUrl: z.string(),
});
export type ReserveConfirmItem = z.infer<typeof ReserveConfirmItemSchema>;

export const ReserveConfirmPageSchema = z.object({
  items: z.array(ReserveConfirmItemSchema),
  pickupLibrary: z.string(),
  contactMethod: z.string(),
  success: z.boolean(),
});
export type ReserveConfirmPage = z.infer<typeof ReserveConfirmPageSchema>;

export class ReserveConfirmParser {
  constructor(private page: Page) {}

  async parse(): Promise<ReserveConfirmPage> {
    // 資料リスト
    const items: ReserveConfirmItem[] = await this.page.evaluate(() => {
      const result: ReserveConfirmItem[] = [];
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

    // "以下の内容で資料を予約します。よろしいですか？"
    const success = await this.page.evaluate(() => {
      const p = Array.from(document.querySelectorAll('p')).find(p => p.textContent?.trim() === '以下の内容で資料を予約します。よろしいですか？');
      return p !== undefined;
    });

    const result = ReserveConfirmPageSchema.safeParse({ items, pickupLibrary, contactMethod, success });
    if (!result.success) {
      throw new Error('ReserveConfirmPageの型が一致しません');
    }
    return result.data;
  }
} 