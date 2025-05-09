import { Page } from 'playwright';
import { createHash } from 'crypto';
import { z } from 'zod';

export const ReserveCartItemSchema = z.object({
  title: z.string(),
  author: z.string(),
  publisher: z.string(),
  publicationYear: z.string(),
  materialType: z.string(),
  coverImageUrl: z.string(),
});
export type ReserveCartItem = z.infer<typeof ReserveCartItemSchema>;

export const ReserveCartPageSchema = z.object({
  items: z.array(ReserveCartItemSchema),
  pickupLibraries: z.array(z.object({
    value: z.string(),
    label: z.string(),
    selected: z.boolean(),
  })),
  contactMethods: z.array(z.object({
    value: z.string(),
    label: z.string(),
    selected: z.boolean(),
  })),
  token: z.string(),
});
export type ReserveCartPage = z.infer<typeof ReserveCartPageSchema>;

export class ReserveCartParser {
  constructor(private page: Page) {}

  async parse(): Promise<ReserveCartPage> {
    // 資料リスト
    const items: ReserveCartItem[] = await this.page.evaluate(() => {
      const result: ReserveCartItem[] = [];
      const infotables = Array.from(document.querySelectorAll('div.infotable'));
      for (const info of infotables) {
        // タイトル
        const label = info.querySelector('h3 label');
        const title = label?.textContent?.trim() ?? '';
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
    const pickupLibraries = await this.page.evaluate(() => {
      const select = document.querySelector('select#lcod');
      if (!select) return [];
      return Array.from(select.querySelectorAll('option')).map(opt => ({
        value: opt.getAttribute('value') ?? '',
        label: opt.textContent?.trim() ?? '',
        selected: opt.selected
      }));
    });

    // 連絡方法
    const contactMethods = await this.page.evaluate(() => {
      const select = document.querySelector('select#contact');
      if (!select) return [];
      return Array.from(select.querySelectorAll('option')).map(opt => ({
        value: opt.getAttribute('value') ?? '',
        label: opt.textContent?.trim() ?? '',
        selected: opt.selected
      }));
    });

    const token = calculateSha256(this.page.url());
    const result = ReserveCartPageSchema.safeParse({ items, pickupLibraries, contactMethods, token });
    if (!result.success) {
      throw new Error('ReserveCartPageの型が一致しません');
    }
    return result.data;
  }
}

export function calculateSha256(str: string): string {
  return createHash('sha256').update(str).digest('hex');
}
