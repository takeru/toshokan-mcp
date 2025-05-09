import { Page } from 'playwright';
import { z } from 'zod';

// 書誌情報
export const RentalDetailBibliographySchema = z.object({
  title: z.string(),
  authors: z.array(z.string()),
  publisher: z.string(),
  publicationDate: z.string(),
  coverImageUrl: z.string().optional(),
});
export type RentalDetailBibliography = z.infer<typeof RentalDetailBibliographySchema>;

// 貸出情報
export const RentalDetailLendingSchema = z.object({
  library: z.string(),
  borrowDate: z.string(),
  dueDate: z.string(),
  materialId: z.string(),
});
export type RentalDetailLending = z.infer<typeof RentalDetailLendingSchema>;

// 蔵書情報
export const RentalDetailHoldingSchema = z.object({
  materialId: z.string(),
  holdingLibrary: z.string(),
  isReferenceOnly: z.string(),
  callNumber: z.string(),
  status: z.string(),
});
export type RentalDetailHolding = z.infer<typeof RentalDetailHoldingSchema>;

// 基本情報
export const RentalDetailBasicInfoSchema = z.object({
  title: z.string(),
  titleKana: z.string().optional(),
  authors: z.array(z.string()),
  authorsKana: z.array(z.string()).optional(),
  series: z.string().optional(),
  publisher: z.string(),
  publicationDate: z.string(),
  price: z.string().optional(),
  pageCount: z.string().optional(),
  size: z.string().optional(),
  isbn: z.string().optional(),
  genre: z.string().optional(),
  ndc10: z.array(z.string()).optional(),
  ndc9: z.array(z.string()).optional(),
  target: z.string().optional(),
  note: z.string().optional(),
  materialType: z.string().optional(),
  language: z.string().optional(),
  markNo: z.string().optional(),
  bibNo: z.string().optional(),
});
export type RentalDetailBasicInfo = z.infer<typeof RentalDetailBasicInfoSchema>;

export const RentalDetailPageSchema = z.object({
  bibliography: RentalDetailBibliographySchema,
  lending: RentalDetailLendingSchema,
  holdings: z.array(RentalDetailHoldingSchema),
  basicInfo: RentalDetailBasicInfoSchema,
});
export type RentalDetailPage = z.infer<typeof RentalDetailPageSchema>;

export class RentalDetailParser {
  constructor(private page: Page) {}

  async parse(): Promise<RentalDetailPage> {
    // 書誌情報
    const bibliography = await this.page.evaluate(() => {
      const title = document.querySelector('h2')?.textContent?.replace(/\(.+\)/, '').trim() ?? '';
      // 著者
      const authorSpans = Array.from(document.querySelectorAll('section.bibinfo dl.sDetail dt'))
        .find(dt => dt.textContent?.includes('著者'))?.nextElementSibling?.querySelectorAll('span span');
      const authors = authorSpans ? Array.from(authorSpans).map(s => s.textContent?.trim() ?? '').filter(Boolean) : [];
      // 出版社
      const publisher = Array.from(document.querySelectorAll('section.bibinfo dl.sDetail dt'))
        .find(dt => dt.textContent?.includes('出版社'))?.nextElementSibling?.textContent?.trim() ?? '';
      // 出版年月
      const publicationDate = Array.from(document.querySelectorAll('section.bibinfo dl.sDetail dt'))
        .find(dt => dt.textContent?.includes('出版年月'))?.nextElementSibling?.textContent?.trim() ?? '';
      // カバー画像
      const coverImageUrl = document.querySelector('section.bibinfo .cover img')?.getAttribute('src') ?? '';
      return { title, authors, publisher, publicationDate, coverImageUrl };
    });

    // 貸出情報
    const lending = await this.page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#first section.bookinfo table tr'));
      const get = (label: string) => rows.find(tr => tr.querySelector('th')?.textContent?.includes(label))?.querySelector('td')?.textContent?.trim() ?? '';
      return {
        library: get('貸出場所'),
        borrowDate: get('貸出日'),
        dueDate: get('返却期限'),
        materialId: get('資料ＩＤ'),
      };
    });

    // 蔵書情報
    const holdings = await this.page.evaluate(() => {
      const trs = document.querySelectorAll('#second table tbody tr');
      return Array.from(trs).map(tr => {
        const tds = tr.querySelectorAll('td');
        return {
          materialId: tds[0]?.textContent?.trim() ?? '',
          holdingLibrary: tds[1]?.textContent?.trim() ?? '',
          isReferenceOnly: tds[2]?.textContent?.trim() ?? '',
          callNumber: tds[3]?.textContent?.trim() ?? '',
          status: tds[4]?.textContent?.trim() ?? '',
        };
      });
    });

    // 基本情報
    const basicInfo = await this.page.evaluate(() => {
      const info: any = {};
      const rows = document.querySelectorAll('#third table.detail tr');
      rows.forEach(tr => {
        const th = tr.querySelector('th')?.textContent?.trim() ?? '';
        const td = tr.querySelector('td');
        if (!th || !td) return;
        const textArr = Array.from(td.querySelectorAll('span')).map(s => s.textContent?.trim() ?? '').filter(Boolean);
        switch (th) {
          case '書名':
            info.title = textArr[0] ?? '';
            info.titleKana = textArr.length > 1 ? textArr[1] : '';
            break;
          case '著者名':
            info.authors = textArr.filter(t => t);
            break;
          case '著者':
            info.authorsKana = textArr.filter(t => t);
            break;
          case 'シリーズ情報':
            info.series = textArr[0] ?? '';
            break;
          case '出版社':
            info.publisher = textArr[0] ?? '';
            break;
          case '出版年月':
            info.publicationDate = textArr[0] ?? '';
            break;
          case '税抜価格':
            info.price = textArr[0] ?? '';
            break;
          case 'ページ数':
            info.pageCount = textArr[0] ?? '';
            break;
          case '大きさ':
            info.size = textArr[0] ?? '';
            break;
          case 'ＩＳＢＮ':
            info.isbn = textArr[0] ?? '';
            break;
          case '詳細ジャンル':
            info.genre = textArr[0] ?? '';
            break;
          case 'ＮＤＣ１０':
            info.ndc10 = textArr.filter(t => t);
            break;
          case 'ＮＤＣ９':
            info.ndc9 = textArr.filter(t => t);
            break;
          case '対象':
            info.target = textArr[0] ?? '';
            break;
          case '注記':
            info.note = textArr[0] ?? '';
            break;
          case '資料形態':
            info.materialType = textArr[0] ?? '';
            break;
          case '言語':
            info.language = textArr[0] ?? '';
            break;
          case 'マークNo.':
            info.markNo = textArr[0] ?? '';
            break;
          case '書誌番号':
            info.bibNo = textArr[0] ?? '';
            break;
        }
      });
      return info;
    });

    const result = RentalDetailPageSchema.safeParse({ bibliography, lending, holdings, basicInfo });
    if (!result.success) {
      throw new Error('RentalDetailPageの型が一致しません');
    }
    return result.data;
  }
} 