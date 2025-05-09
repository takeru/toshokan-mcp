import { chromium } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import 'dotenv/config';

async function collectPages() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // 環境変数からログイン情報を取得
    const userId = process.env.TOSHOKAN_USERID;
    const password = process.env.TOSHOKAN_PASSWD;

    if (!userId || !password) {
      throw new Error('環境変数 TOSHOKAN_USERID と TOSHOKAN_PASSWD が必要です');
    }

    // 現在の日時からディレクトリ名を生成
    const now = new Date();
    const dateDir = `${now.getFullYear()}_${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    
    // 結果を保存するディレクトリを作成
    const baseDir = 'collected_pages';
    const outputDir = path.join(baseDir, dateDir);
    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir);
    }
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir);
    }


    let pageIndex = 1;
    // ページの内容を保存する関数
    async function savePageContent() {
      // ページの読み込みが完了するまで待機
      await page.waitForLoadState('networkidle');
      // DOMの完全な読み込みを待機
      await page.waitForLoadState('domcontentloaded');

      const url = new URL(page.url());
      // パス名から先頭のスラッシュを除去し、残りのスラッシュをアンダースコアに変換
      const pathname = url.pathname.replace(/^\//, '').replace(/\//g, '_');
      const pageName = pathname || 'index';  // パスが空の場合はindexを使用
      
      console.log(`Current URL: ${url.href}`);
      const content = await page.content();
      const fileName = path.join(outputDir, `${pageIndex.toString().padStart(4, '0')}_${pageName}.html`);
      console.log(`Saving as: ${fileName}`);
      fs.writeFileSync(fileName, content);

      // URLとファイル名の対応を記録
      fs.appendFileSync(
        path.join(outputDir, 'url_mapping.txt'),
        `${fileName}\t${url.href}\n`
      );

      pageIndex++;
    }

    // トップページにアクセス
    await page.goto('https://libweb.city.setagaya.tokyo.jp/');
    await savePageContent();

    // 利用者メニューへ
    await page.getByRole('link', { name: '利用者メニュー' }).click();
    await savePageContent();

    // ログイン
    await page.getByRole('textbox', { name: '利用者ID' }).fill(userId);
    await page.getByRole('textbox', { name: 'パスワード' }).fill(password);
    await page.getByRole('button', { name: 'ログイン' }).click();
    await savePageContent();

    // // 貸出状況照会
    // await page.getByRole('link', { name: '貸出状況照会へ ' }).click();
    // await savePageContent();

    // // 予約状況照会
    // await page.locator('#header').getByRole('link', { name: '利用者メニュー', exact: true }).click();
    // await page.getByRole('link', { name: '予約状況照会へ ' }).click();
    // await savePageContent();

    // // 予約かご確認
    // await page.locator('#header').getByRole('link', { name: '利用者メニュー', exact: true }).click();
    // await page.getByRole('link', { name: '予約かご確認へ ' }).click();
    // await savePageContent();

    // 資料検索
    // await page.getByRole('link', { name: '資料を探す' }).click();
    // await page.getByRole('link', { name: '資料の検索' }).click();
    // await savePageContent();

    // 検索を実行
    // await page.getByRole('textbox', { name: '検索キー入力枠1' }).fill('魔法使い');
    // await page.locator('input[name="buttonPanelUpper:buttonSubmit"]').click();

    // // 検索結果ページの保存を待機
    // await page.waitForLoadState('networkidle');
    // await savePageContent();
    // // <span class="rs_preserve"><div><img alt="Loading..." が存在しなくなるまで待機
    // while (true) {
    //   const img = await page.$('span.rs_preserve div img[alt="Loading..."]');
    //   if (!img) {
    //     break;
    //   }
    //   await new Promise(resolve => setTimeout(resolve, 100));
    //   console.log('waiting for Loading... to disappear');
    // }
    // await savePageContent();





    // await page.goto('https://libweb.city.setagaya.tokyo.jp/bookdetail?num=6597612&ctg=1');
    // await savePageContent();

    // await page.locator('form input[type="submit"][value="予約かごへ"]').first().click();
    // await savePageContent();

    // await page.goto('https://libweb.city.setagaya.tokyo.jp/bookdetail?num=6616832&ctg=1');
    // await savePageContent();

    // await page.locator('form input[type="submit"][value="予約かごへ"]').first().click();;
    // await savePageContent();

    // // 予約かご確認
    // await page.goto('https://libweb.city.setagaya.tokyo.jp/reservecart');
    // await savePageContent();

    // // 受取図書館
    // const select = await page.locator('select[name="regist:regMain:contReceipt:lcod"]');
    // await select.waitFor({ state: 'visible' });
    // await select.selectOption({label: '図書館カウンター二子玉川'});
    // // await select.evaluate((el) => {
    // //   el.dispatchEvent(new Event('change', { bubbles: true }));
    // // });
    // await page.waitForFunction(() => {
    //   const select = document.querySelector('select[name="regist:regMain:contContact:contact"]') as HTMLSelectElement;
    //   return select && select.options.length > 1; // 例: optionが1つ以上になったら
    // });

    // // 連絡方法
    // const contactSelect = await page.locator('select[name="regist:regMain:contContact:contact"]');
    // await contactSelect.selectOption({label: 'メール'});
    // await savePageContent();

    // // click "チェックした資料をすべて予約登録する"
    // await page.locator('input[value="チェックした資料をすべて予約登録する"]').click();
    // await savePageContent();

    // // 予約確認
    // await page.locator('input[value="予約する"]').click();
    // await savePageContent();



    // await page.goto('https://libweb.city.setagaya.tokyo.jp/reservedetail?binum=6616832&ctg=1&rsnum=53885562');
    // await savePageContent();

    // await page.locator('input[value="予約を取り消す"]').click();
    // await savePageContent();

    // await page.locator('input[value="予約を取り消す"]').click();
    // await savePageContent();

    await page.goto('https://libweb.city.setagaya.tokyo.jp/detailsearch');
    await page.getByRole('textbox', { name: '検索キー入力枠1' }).fill('asdfasdf');
    await page.locator('input[name="buttonPanelUpper:buttonSubmit"]').click();
    await savePageContent();

    await page.goto('https://libweb.city.setagaya.tokyo.jp/rentallist');
    await savePageContent();

    await page.goto("https://libweb.city.setagaya.tokyo.jp/rentaldetail?conum=2264736")
    await savePageContent();

    await page.getByRole('button', { name: '貸出を延長する' }).click();
    await savePageContent();

    // https://libweb.city.setagaya.tokyo.jp/rentalextensionconfirm
    // 以下の内容で貸出を延長します。この内容でよろしければボタンを押してください。
    await page.getByRole('button', { name: '貸出を延長する' }).click();
    await savePageContent();


    // await page.getByRole('link', { name: '貸出状況照会へ ' }).click();
    // await page.getByRole('link', { name: 'ESP32完全ガイド－Arduino IDEで作る!－' }).click();
    // await page.getByRole('link', { name: '貸出状況照会に戻る ' }).click();
    // await page.getByRole('link', { name: 'サンプルのない時代' }).click();
    // await page.getByRole('link', { name: '貸出状況照会に戻る ' }).click();
    //   await page.getByRole('link', { name: 'ずーっとずっとだいすきだよ(児童図書館・絵本の部屋)' }).click();
    //   await page.getByRole('button', { name: '貸出を延長する' }).click();
    //   await page.getByRole('button', { name: '貸出を延長する' }).click();
    //   await page.getByRole('link', { name: '貸出状況照会画面へ戻る ' }).click();
    //   await page.getByRole('link', { name: 'やぎこ先生いちねんせい(福音館創作童話シリーズ)' }).click();
    //   await page.getByRole('button', { name: '貸出を延長する' }).click();
    //   await page.getByRole('button', { name: '貸出を延長する' }).click();

    //   await page.getByRole('heading', { name: 'やぎこ先生いちねんせい(福音館創作童話シリーズ)' }).click();
    //   await page.getByRole('link', { name: '貸出状況照会画面へ戻る ' }).click();
    //   await page.getByText('やぎこ先生いちねんせい(福音館創作童話シリーズ) 貸出場所 二子カウンター 貸出日 2025年4月25日 延長 不可 返却期限 2025年5月22').click();



    //   await page.getByRole('link', { name: '資料を探す' }).click();
    //   await page.getByRole('link', { name: '資料を探す' }).click();
    //   await page.getByRole('link', { name: '利用者メニュー' }).click();
    //   await page.getByRole('link', { name: '予約状況照会へ ' }).click();
    //   await page.getByRole('link', { name: '「算数力」は小3までに育てなさい－10' }).click();
    //   await page.getByRole('link', { name: '資料を探す' }).click();
    //   await page.getByRole('link', { name: '資料の検索' }).click();
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).click();
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('KanjiMode');
    //   await page.locator('input[name="buttonPanelUpper\\:buttonSubmit"]').click();
    //   await page.locator('input[name="resultPanel\\:resultListview\\:5\\:tableResult\\:buttonRsvAjax"]').click();
    //   await page.getByRole('link', { name: ' 予約かご確認' }).click();
    //   await page.locator('#lcod').selectOption('30 ');
    //   await page.getByRole('button', { name: 'チェックした資料をすべて予約登録する' }).click();
    //   await page.getByRole('button', { name: '予約する' }).click();
    //   await page.getByRole('link', { name: '予約かご確認へ戻る ' }).click();
    //   await page.getByRole('link', { name: '資料を探す', exact: true }).click();
    //   await page.getByRole('link', { name: '資料の検索' }).click();
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).click();
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('Eisu');
    //   await page.locator('#id224').click();
    //   await page.getByRole('link', { name: 'アレンジをたのしむ苔玉と苔の本－育て方から作り方、飾り方まで－(コツがわかる本)' }).click();
    //   await page.locator('#id287').click();
    //   await page.getByRole('button', { name: 'チェックした資料をすべて予約登録する' }).click();
    //   await page.getByRole('button', { name: '予約する' }).click();
    //   await page.getByRole('link', { name: '検索結果一覧に戻る ' }).click();
    //   await page.locator('input[name="resultPanel\\:resultListview\\:0\\:tableResult\\:buttonRsvAjax"]').click();
    //   await page.getByRole('link', { name: '資料を探す', exact: true }).click();
    //   await page.getByRole('link', { name: '資料の検索' }).click();
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).click();
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('KanjiMode');
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).fill('理科ダマン');
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('Enter');
    //   await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('Enter');
    //   await page.locator('#id311').click();
    //   await page.locator('input[name="resultPanel\\:resultListview\\:0\\:tableResult\\:buttonRsvAjax"]').click();
    //   await page.getByRole('link', { name: ' 予約かご確認' }).click();
    //   await page.getByRole('button', { name: 'チェックした資料をすべて予約登録する' }).click();
    //   await page.getByRole('button', { name: '予約する' }).click();
    //   await page.getByRole('link', { name: '予約かご確認へ戻る ' }).click();
    //   await page.locator('#header').getByRole('link', { name: '利用者メニュー' }).click();
    //   await page.getByRole('link', { name: '予約状況照会へ ' }).click();
    //   await page.getByRole('link', { name: ' 取消' }).click();
    //   await page.getByRole('button', { name: '予約を取り消す' }).click();
    //   await page.getByRole('link', { name: ' 予約かご確認' }).click();
    //   await page.getByRole('button', { name: 'チェックした資料をすべて予約登録する' }).click();
    //   await page.getByRole('button', { name: '予約する' }).click();
    //   await page.getByRole('link', { name: '予約かご確認へ戻る ' }).click();
    //   await page.locator('#header').getByRole('link', { name: '利用者メニュー', exact: true }).click();
    //   await page.getByRole('link', { name: '予約状況照会へ ' }).click();
    //   await page.getByRole('link', { name: ' 取消' }).click();
    //   await page.getByRole('button', { name: '予約を取り消す' }).click();
    // });    


    console.log('Collection completed. Check the collected_pages directory for results.');
  } finally {
    await browser.close();
  }
}

// スクリプトを実行
collectPages().catch(console.error); 