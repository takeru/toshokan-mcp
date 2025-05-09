import { createPage, closeBrowser } from './lib/browser.js';
import { Toshokan } from './lib/Toshokan.js';

async function main() {
  const { browser, page } = await createPage();
  
  try {
    const toshokan = new Toshokan(page);
    
    // ログイン
    await toshokan.login();

    // // キーワード検索
    // const detailResults = await toshokan.search({ keyword: 'はたらく細胞' });
    // console.log('キーワード検索結果:', detailResults);

    // // ISBN検索
    // const isbnResults = await toshokan.search({ isbn: '9784062128110' });
    // console.log('ISBN検索結果:', isbnResults);

    // 貸出中の本を取得
    // const borrowedItems = await toshokan.getBorrowedItems();
    // console.log('貸出中の本:', borrowedItems);
    
    const testBookTitle = 'いつかあなたに出会ってほしい本';

    const cancelReservedBook = async (title: string) => {
      const reserveListPage = await toshokan.getReserveListPage();
      for (const item of reserveListPage.items) {
        if (item.title.startsWith(title)) {
          const success = await toshokan.cancel(item);
          console.log('予約取り消し結果:', success);
        }
      }
      const reservedItemCount = (await toshokan.getReserveListPage()).items.length;
      console.log(`reservedItemCount=${reservedItemCount}`);
    }

    await cancelReservedBook(testBookTitle);

    const detailResultPage = await toshokan.search({ keyword: testBookTitle });
    console.log('キーワード検索結果:', detailResultPage);
    const detailResult = detailResultPage.items[0];
    if (detailResult.title.startsWith(testBookTitle) && detailResult.link) {
      const reserveCartPage = await toshokan.addToCart({ link: detailResult.link });
      const reserveCompletePage = await toshokan.confirm({ location: '図書館カウンター二子玉川', contact: 'メール', token: reserveCartPage.token });
      console.log('予約完了:', reserveCompletePage);
    }

    await cancelReservedBook(testBookTitle);

  } catch (error) {
    console.error('エラーが発生しました:', error);
  } finally {
    // ブラウザを終了
    await closeBrowser(browser);
  }
}

main().catch(console.error);
