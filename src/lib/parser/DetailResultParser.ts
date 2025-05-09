import { Page } from 'playwright';
import { z } from 'zod';

export const DetailResultItemSchema = z.object({
  title: z.string(),
  link: z.string().optional(),
  author: z.string().optional(),
  publisher: z.string().optional(),
  publicationYear: z.string().optional(),
  available: z.boolean().optional(),
  materialType: z.string().optional(),
  coverImageUrl: z.string().optional(),
});
export type DetailResultItem = z.infer<typeof DetailResultItemSchema>;

export const DetailResultPageSchema = z.object({
  items: z.array(DetailResultItemSchema),
});
export type DetailResultPage = z.infer<typeof DetailResultPageSchema>;

export class DetailResultParser {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }


  async _extractItems(): Promise<DetailResultItem[]> {
    return await this.page.evaluate(function() {
      const elems = Array.from(document.querySelectorAll('section.infotable'));
      const items = elems.map(function(item) {
        var titleElement = item.querySelector('h3 > a > span');
        var linkElement = item.querySelector('h3 > a');
        if (!titleElement || !titleElement.textContent || !linkElement) return null;

        // すべてのdl項目をkey-valueで取得
        var extraFields: Record<string, string> = {};
        Array.from(item.querySelectorAll('.item dl')).forEach(function(dl) {
          var dt = dl.querySelector('dt');
          var dd = dl.querySelector('dd');
          if (dt && dd && dt.textContent && dd.textContent) {
            extraFields[dt.textContent.trim()] = dd.textContent.trim();
          }
        });

        // カバー画像URL
        var coverImg = item.querySelector('.cover img');
        var coverImageUrl = coverImg && coverImg.getAttribute('src') ? coverImg.getAttribute('src') : undefined;
        if (!coverImageUrl) coverImageUrl = undefined;

        // タイトルリンクの絶対URLを生成
        var href = linkElement.getAttribute('href') || '';
        var link: string | undefined = href;
        
        if (href.startsWith('./')) {
          link = href.replace('./', '/');
          // numとctgだけを残す
          var url = new URL("asdf://dummy" + link);
          var num = url.searchParams.get('num');
          var ctg = url.searchParams.get('ctg');
          if (link.startsWith('/bookdetail?') && num && ctg) {
            link = '/bookdetail?num=' + num + '&ctg=' + ctg;
          }else{
            throw new Error("invalid link");
          }
        }

        // 在庫あり
        var available = undefined;
        var preserveElement = item.querySelector('span.rs_preserve');
        if (preserveElement) {
          const img = preserveElement.querySelector('div img[alt="Loading..."]');
          if (img) {
            available = undefined;
          } else {
            const stockElement = preserveElement.querySelector('p.stock');
            if (stockElement && stockElement.textContent) {
              available = stockElement.textContent.includes('在庫あり');
            } else {
              available = undefined;
            }
          }
        }

        return {
          title: titleElement.textContent.trim(),
          link: link,
          author: extraFields['著者名'],
          publisher: extraFields['出版社'],
          publicationYear: extraFields['出版年月'],
          materialType: extraFields['資料の種類'],
          coverImageUrl: coverImageUrl,
          available: available
        };
      });
      return items.filter((item) => item != null);
    });
  }
  /**
   * 検索結果をパースします
   */
  async parse(): Promise<DetailResultPage> {
    let items: DetailResultItem[] = [];

    // 検索結果が0件の場合のメッセージを確認
    const noResultsMessage = await this.page.getByText('該当データが見つかりませんでした。').isVisible();
    if (!noResultsMessage) {
      items = await this._extractItems();
    }

    const result = DetailResultPageSchema.safeParse({ items });
    if (!result.success) {
      throw new Error('DetailResultPageの型が一致しません');
    }
    return result.data;
  }
}
