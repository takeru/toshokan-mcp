import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://libweb.city.setagaya.tokyo.jp/index?1');
  await page.getByRole('link', { name: '利用者メニュー' }).click();
  await page.getByRole('textbox', { name: '利用者ID' }).click();
  await page.getByRole('textbox', { name: '利用者ID' }).fill('xxxx');
  await page.getByRole('textbox', { name: 'パスワード' }).click();
  await page.getByRole('textbox', { name: 'パスワード' }).fill('xxxx');
  await page.getByRole('button', { name: 'ログイン' }).click();


  await page.getByRole('link', { name: '資料を探す' }).click();
  await page.getByRole('link', { name: '資料の検索' }).click();
  await page.getByRole('textbox', { name: '検索キー入力枠1' }).click();
  await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('KanjiMode');
  await page.getByRole('textbox', { name: '検索キー入力枠1' }).fill('はたらく細胞');
  await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('Enter');
  await page.locator('input[name="buttonPanelUpper\\:buttonSubmit"]').click();

  await page.locator('input[name="resultPanel\\:resultListview\\:1\\:tableResult\\:buttonRsvAjax"]').click();
  await page.locator('input[name="resultPanel\\:resultListview\\:3\\:tableResult\\:buttonRsvAjax"]').click();
  await page.getByRole('link', { name: ' 予約かご確認' }).click();

  await page.locator('#lcod').selectOption('30 ');
  await page.getByRole('button', { name: 'チェックした資料をすべて予約登録する' }).click();
  await page.getByRole('button', { name: '予約する' }).click();

  await page.getByRole('heading', { name: '2 絵本はたらく細胞 4' }).locator('span').nth(1).click();
  await page.getByText('絵本はたらく細胞 4').click();
  await page.getByText('絵本はたらく細胞 4').click();
  await page.getByRole('link', { name: '予約かご確認へ戻る ' }).click();
  await page.getByRole('link', { name: ' 削除する' }).click();


  await page.getByRole('link', { name: '資料を探す', exact: true }).click();
  await page.getByRole('link', { name: '資料の検索' }).click();
  await page.getByRole('textbox', { name: '検索キー入力枠1' }).click();
  await page.getByRole('textbox', { name: '検索キー入力枠1' }).press('KanjiMode');
  await page.locator('input[name="buttonPanelUpper\\:buttonSubmit"]').click();
  await page.getByRole('heading', { name: '数のせいくらべ－これならわかる!－ 新装版(さんすう文庫 11 学校の先生たちがつくった!)' }).getByRole('link').click();
  await page.goto('https://libweb.city.setagaya.tokyo.jp/detailresult?16&target1=1&item1=AB&item2=AB&item3=CD&item4=EF&item5=K&key1=%25E3%2583%259E%25E3%2582%25A4%25E3%2582%25AF%25E3%2583%25A9&comp1=3&comp2=3&comp3=3&comp4=1&comp5=1&cond=1&sort=1&mv=20&buncomp=1&lib&lib2&lib3&mater&mater2&mater3&trguser&retresult=page%3DDETAIL%26buncomp%3D1%26comp1%3D3%26comp2%3D3%26comp3%3D3%26comp4%3D1%26comp5%3D1%26cond%3D1%26item1%3DAB%26item2%3DAB%26item3%3DCD%26item4%3DEF%26item5%3DK%26key1%3D%25E3%2583%259E%25E3%2582%25A4%25E3%2582%25AF%25E3%2583%25A9%26lib%3D%26lib2%3D%26lib3%3D%26mater%3D%26mater2%3D%26mater3%3D%26mv%3D20%26sort%3D1%26target1%3D1%26trguser%3D%26');
  await page.getByRole('link', { name: '究極にうまいクラフトビールをつくる－キリンビール「異端児」たちの挑戦－' }).click();
  await page.getByRole('link', { name: '基本情報' }).click();
  await page.getByRole('cell', { name: '-4-10-350491-7' }).click();
  await page.getByText('-4-10-350491-7').click();
  await page.getByText('-4-10-350491-7').dblclick();
  await page.locator('#rsbtn_popup div').first().press('ArrowLeft');
  await page.locator('#rsbtn_popup div').first().press('ArrowLeft');
  await page.locator('#rsbtn_popup div').first().press('ArrowLeft');
  await page.locator('#rsbtn_popup div').first().press('Escape');
  await page.getByRole('cell', { name: '-4-10-350491-7' }).click();
  await page.getByRole('cell', { name: '-4-10-350491-7' }).click({
    button: 'right'
  });
  await page.getByRole('cell', { name: '-4-10-350491-7' }).click();
  await page.getByText('-4-10-350491-7').click({
    modifiers: ['Shift']
  });
  await page.getByText('-4-10-350491-7').click({
    button: 'right'
  });


  await page.getByRole('link', { name: '資料を探す', exact: true }).click();
  await page.getByRole('link', { name: '資料の検索' }).click();
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).click();
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).fill('9784323035123');
  await page.locator('input[name="buttonPanelBottom\\:buttonSubmit"]').click();

  await page.getByRole('button', { name: '予約かごに追加' }).click();
  await page.getByRole('link', { name: ' 予約かご確認' }).click();
  await page.locator('#lcod').selectOption('31 ');
  await page.locator('#lcod').selectOption('30 ');
  await page.locator('#contact').selectOption('3');
  await page.locator('#contact').selectOption('5');
  await page.getByRole('button', { name: 'チェックした資料をすべて予約登録する' }).click();
  await page.getByRole('button', { name: '予約する' }).click();
});

//import { test, expect } from '@playwright/test';

test('test_2', async ({ page }) => {
  await page.goto('https://libweb.city.setagaya.tokyo.jp/index?1');
  await page.getByRole('link', { name: '利用者メニュー' }).click();
  await page.getByRole('textbox', { name: '利用者ID' }).dblclick();
  await page.getByRole('textbox', { name: '利用者ID' }).click();
  await page.getByRole('textbox', { name: '利用者ID' }).fill('xxxx');
  await page.getByRole('textbox', { name: 'パスワード' }).click();
  await page.getByRole('textbox', { name: 'パスワード' }).fill('xxxx');
  await page.getByRole('button', { name: 'ログイン' }).click();
  await page.getByRole('link', { name: '資料を探す' }).click();
  await page.getByRole('link', { name: '資料の検索' }).click();


  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).click();
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).fill('9784323035123');
  await page.getByText('ここより下は絞り込み項目です。単独では指定しないでください。 絞り込み項目のみでの検索はできません 出版年は、片方だけを入力することで“～以前”または“～以降”').click();
  await page.locator('input[name="buttonPanelBottom\\:buttonSubmit"]').click();
  await page.getByRole('button', { name: '予約かごに追加' }).click();


  await page.getByRole('link', { name: '利用者メニュー' }).click();
  await page.getByRole('link', { name: '予約かご確認へ ' }).click();
  await page.goto('https://libweb.city.setagaya.tokyo.jp/reservecart?10');
  await page.getByText('カピバラのだるまさんがころんだ(こどものくに傑作絵本)').click();
  await page.getByText('カピバラのだるまさんがころんだ(こどものくに傑作絵本)').click();
  await page.getByRole('button', { name: 'チェックした資料をすべて削除する' }).click();
  await page.getByRole('link', { name: '資料を探す' }).click();
  await page.getByRole('link', { name: '資料の検索' }).click();
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).click();
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).fill('https://libweb.city.setagaya.t');
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).press('ControlOrMeta+a');
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).fill('');
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).click();
  await page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' }).fill('9784323035123');
  await page.locator('#iddb').click();
  await page.getByRole('button', { name: '予約かごに追加' }).click();
  await page.getByRole('link', { name: '利用者メニュー' }).click();
  await page.getByRole('link', { name: '予約かご確認へ ' }).click();
  await page.locator('#lcod').selectOption('30 ');
  await page.locator('#contact').selectOption('3');
  await page.locator('#contact').selectOption('5');
  await page.getByText('カピバラのだるまさんがころんだ(こどものくに傑作絵本)').click();
  await page.getByText('カピバラのだるまさんがころんだ(こどものくに傑作絵本)').click();
  await page.getByRole('button', { name: 'チェックした資料をすべて予約登録する' }).click();
  await page.getByRole('button', { name: '予約する' }).click();
  await page.locator('#header').getByRole('link', { name: '利用者メニュー', exact: true }).click();
  await page.getByRole('link', { name: '予約状況照会へ ' }).click();
  await page.getByRole('link', { name: 'カピバラのだるまさんがころんだ(こどものくに傑作絵本)' }).click();
  await page.getByRole('button', { name: '予約を取り消す' }).click();
  await page.getByRole('button', { name: '予約を取り消す' }).click();
});