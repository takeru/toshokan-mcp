import { Page } from 'playwright';
import { z } from 'zod';

export const RentalExtensionConfirmItemSchema = z.object({
  title: z.string(),
  author: z.string(),
  publisher: z.string(),
  library: z.string(),
  borrowDate: z.string(),
  dueDate: z.string(),
  materialId: z.string(),
  coverImageUrl: z.string(),
});
export type RentalExtensionConfirmItem = z.infer<typeof RentalExtensionConfirmItemSchema>;

export const RentalExtensionConfirmPageSchema = z.object({
  items: z.array(RentalExtensionConfirmItemSchema),
  newDueDate: z.string(),
  success: z.boolean(),
});
export type RentalExtensionConfirmPage = z.infer<typeof RentalExtensionConfirmPageSchema>;

export class RentalExtensionConfirmParser {
  constructor(private page: Page) {}

  async parse(): Promise<RentalExtensionConfirmPage> {
    // 延長後の返却期限
    const newDueDate = await this.page.evaluate(() => {
      const p = Array.from(document.querySelectorAll('p.kanryo')).find(p => p.textContent?.includes('返却期限は'));
      if (!p) return '';
      const match = p.innerHTML.match(/返却期限は([0-9]+年[0-9]+月[0-9]+日)になります。/);
      return match ? match[1] : '';
    });

    // アイテム情報
    const items: RentalExtensionConfirmItem[] = await this.page.evaluate(() => {
      const result: RentalExtensionConfirmItem[] = [];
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

    // 成功判定（ページに特定の文言があるか）
    const success = await this.page.evaluate(() => {
      return Array.from(document.querySelectorAll('p.kanryo')).some(p => p.textContent?.includes('以下の内容で貸出を延長します。'));
    });

    const result = RentalExtensionConfirmPageSchema.safeParse({ items, newDueDate, success });
    if (!result.success) {
      throw new Error('RentalExtensionConfirmPageの型が一致しません');
    }
    return result.data;
  }
} 