import { Page } from '@playwright/test';
import 'dotenv/config';

import { DetailResultParser, DetailResultPage } from './parser/DetailResultParser.js';
import { RentalDetailParser } from './parser/RentalDetailParser.js';
import { RentalExtensionCompleteParser } from './parser/RentalExtensionCompleteParser.js';
import { RentalExtensionConfirmParser } from './parser/RentalExtensionConfirmParser.js';
import { RentalListParser, RentalListPage } from './parser/RentalListParser.js';
import { ReserveCancelCompleteParser, ReserveCancelCompletePage } from './parser/ReserveCancelCompleteParser.js';
import { ReserveCompleteParser, ReserveCompletePage } from './parser/ReserveCompleteParser.js';
import { ReserveConfirmParser } from './parser/ReserveConfirmParser.js';
import { ReserveCartParser, calculateSha256, ReserveCartPage } from './parser/ReserveCartParser.js';
import { ReserveListParser } from './parser/ReserveListParser.js';
import type { ReserveListItem, ReserveListPage } from './parser/ReserveListParser.js';
import type { RentalExtensionCompletePage as RentalExtensionCompletePageType } from './parser/RentalExtensionCompleteParser.js';

export class LoginError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LoginError';
  }
}

export class Toshokan {
  private page: Page;
  private isLoggedIn: boolean = false;
  private static readonly BASE_URL = 'https://libweb.city.setagaya.tokyo.jp';

  constructor(page: Page) {
    this.page = page;
  }

  async login(customCredentials?: { userId: string; password: string }): Promise<void> {
    const userId = customCredentials?.userId || process.env.TOSHOKAN_USERID;
    const password = customCredentials?.password || process.env.TOSHOKAN_PASSWD;

    if (!userId || !password) {
      throw new LoginError('環境変数 TOSHOKAN_USERID または TOSHOKAN_PASSWD が設定されていません');
    }

    // トップページに移動
    await this.page.goto(Toshokan.BASE_URL);
    
    // 利用者メニューをクリック
    const menuButton = await this.page.getByRole('link', { name: '利用者メニュー' });
    await menuButton.waitFor({ state: 'visible' });
    await menuButton.click();
    
    // ログインフォームの入力
    const idInput = await this.page.getByRole('textbox', { name: '利用者ID' });
    const passwordInput = await this.page.getByRole('textbox', { name: 'パスワード' });
    await idInput.waitFor({ state: 'visible' });
    await passwordInput.waitFor({ state: 'visible' });
    
    await idInput.fill(userId);
    await passwordInput.fill(password);
    
    // ログインボタンをクリック
    const loginButton = await this.page.getByRole('button', { name: 'ログイン' });
    await loginButton.waitFor({ state: 'visible' });
    await loginButton.click();

    // ログイン後の状態を確認
    await this.page.waitForLoadState('networkidle');

    // ログイン後のページ遷移を待つ（URLの末尾に数字が付くのでパターンマッチング）
    if (!this.page.url().match(new RegExp(`^${Toshokan.BASE_URL}/idcheck(\\?[0-9]+)?$`))) {
      const feedbackPanel = this.page.locator('.feedbackPanelERROR');
      const errorMessage = await feedbackPanel.textContent();
      if (errorMessage && errorMessage.trim()) {
        throw new LoginError(`ログインに失敗しました: ${errorMessage.trim()}`);
      }
      throw new LoginError('ログインに失敗しました');
    }

    // ログイン成功時の要素（ログアウトボタン）を探す
    const logoutButton = this.page.getByRole('link', { name: 'ログアウト' });
    this.isLoggedIn = await logoutButton.isVisible();
    if (!this.isLoggedIn) {
      throw new LoginError('ログインに失敗しました');
    }
  }

  /**
   * ログイン状態を確認
   * @returns ログイン状態
   */
  getLoginStatus(): boolean {
    return this.isLoggedIn;
  }

  /**
   * 借りている本のリストを取得する
   * @returns 借りている本のリスト
   */
  async getRentalListPage(): Promise<RentalListPage> {
    if (!this.isLoggedIn) {
      throw new Error('ログインしていません');
    }

    await this.page.goto(`${Toshokan.BASE_URL}/rentallist`);
    await this.page.waitForLoadState('domcontentloaded');

    const parser = new RentalListParser(this.page);
    return await parser.parse();
  }

  /**
   * 予約している本のリストを取得する
   * @returns 予約している本のリスト
   */
  async getReserveListPage(): Promise<ReserveListPage> {
    if (!this.isLoggedIn) {
      throw new Error('ログインしていません');
    }

    await this.page.goto(`${Toshokan.BASE_URL}/reservelist`);
    await this.page.waitForLoadState('domcontentloaded');

    const parser = new ReserveListParser(this.page);
    return await parser.parse();
  }

  /**
   * 本を検索する
   * @param params 検索パラメータ
   * @param params.keyword キーワードによる検索
   * @param params.isbn ISBNによる検索
   * @returns 検索結果のリスト
   */
  async search(params: { keyword?: string; isbn?: string }): Promise<DetailResultPage> {
    // 検索パラメータの検証
    if (!params || typeof params !== 'object' || Array.isArray(params)) {
      throw new Error('検索パラメータが不正です');
    }

    // キーワードまたはISBNのいずれかが必要
    if (!params.keyword?.trim() && !params.isbn?.trim()) {
      throw new Error('検索パラメータが指定されていません');
    }

    // ISBNが指定されている場合のバリデーション
    if (params.isbn) {
      const cleanIsbn = params.isbn.replace(/-/g, '');
      if (!/^\d{10}$|^\d{13}$/.test(cleanIsbn)) {
        throw new Error('不正なISBN形式です');
      }
    }

    // 検索ページに移動
    await this.page.goto(`${Toshokan.BASE_URL}/detailsearch`);
    await this.page.waitForLoadState('networkidle');

    if (params.isbn) {
      // ISBN検索
      const isbnInput = await this.page.getByRole('textbox', { name: 'ISBN/ISSN入力枠' });
      await isbnInput.waitFor({ state: 'visible' });
      await isbnInput.fill(params.isbn);
      
      // ISBN検索用の検索ボタン
      const searchButton = await this.page.locator('input[name="buttonPanelBottom:buttonSubmit"]');
      await searchButton.waitFor({ state: 'visible' });
      await searchButton.click();
    } else if (params.keyword) {
      // キーワード検索
      const searchInput = await this.page.locator('input[name="searchBoxA:searchKeys:textKey1"]');
      await searchInput.waitFor({ state: 'visible' });
      await searchInput.fill(params.keyword);

      // キーワード検索用の検索ボタン
      const searchButton = await this.page.locator('input[name="buttonPanelUpper:buttonSubmit"]');
      await searchButton.waitFor({ state: 'visible' });
      await searchButton.click();
    }

    // 検索結果の読み込みを待機
    await this.page.waitForLoadState('networkidle');

    // 在庫ありのローディング待ち
    for (let i = 0; i < 100; i++) {
      const img = await this.page.$('span.rs_preserve div img[alt="Loading..."]');
      if (!img) {
        break;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // パース処理
    const parser = new DetailResultParser(this.page);
    return parser.parse();
  }

  async addToCart(params: { link: string }): Promise<ReserveCartPage> {
    if (!RegExp(`^/bookdetail`).test(params.link)) {
      throw new Error('不正なlinkです');
    }

    await this.page.goto(`${Toshokan.BASE_URL}${params.link}`);
    await this.page.waitForLoadState('networkidle');

    await this.page.locator('form input[type="submit"][value="予約かごへ"]').first().click();;
    await this.page.waitForLoadState('networkidle');

    const parser = new ReserveCartParser(this.page);
    return parser.parse();
  }

  async clearCart(): Promise<ReserveCartPage> {
    await this.page.goto(`${Toshokan.BASE_URL}/reservecart`);
    await this.page.waitForLoadState('networkidle');
    await this.page.getByRole('button', { name: 'チェックした資料をすべて削除する' }).click();
    await this.page.waitForLoadState('networkidle');
    const parser = new ReserveCartParser(this.page);
    return parser.parse();
  }

  // 予約かご確認
  async getCartItems(): Promise<ReserveCartPage> {
    await this.page.goto(`${Toshokan.BASE_URL}/reservecart`);
    await this.page.waitForLoadState('networkidle');

    const parser = new ReserveCartParser(this.page);
    return parser.parse();
  }

  async confirm(params: { location: string, contact: string, token: string }): Promise<ReserveCompletePage> {
    if (calculateSha256(this.page.url()) != params.token) {
      throw new Error('予約かごのトークンが一致しません');
    }

    const checkOnlyOneItem = async () => {
      const parser = new ReserveCartParser(this.page);
      const reserveCartPage = await parser.parse();
      if(reserveCartPage.items.length != 1) {
        throw new Error('複数件同時に予約して一部成功とかめんどくさいから1件ずつよろ♪');
      }
    }
    await checkOnlyOneItem();

    // 受取図書館
    const locationSelect = await this.page.locator('select[name="regist:regMain:contReceipt:lcod"]');
    await locationSelect.selectOption({label: params.location});
    await this.page.waitForFunction(() => {
      const select = document.querySelector('select[name="regist:regMain:contContact:contact"]') as HTMLSelectElement;
      return select && select.options.length > 1;
    });

    // 連絡方法
    const contactSelect = await this.page.locator('select[name="regist:regMain:contContact:contact"]');
    await contactSelect.selectOption({label: params.contact});

    // "チェックした資料をすべて予約登録する"
    await this.page.locator('input[value="チェックした資料をすべて予約登録する"]').click();
    await this.page.waitForLoadState('networkidle');
    const reserveConfirmParser = new ReserveConfirmParser(this.page);
    const reserveConfirmPage = await reserveConfirmParser.parse();
    if(!reserveConfirmPage.success) {
      throw new Error('予約確認に失敗しました');
    }
    if(reserveConfirmPage.items.length != 1) {
      throw new Error('複数件同時に予約して一部成功とかめんどくさいから1件ずつよろ♪');
    }
    
    // 予約確認
    await this.page.locator('input[value="予約する"]').click();
    await this.page.waitForLoadState('networkidle');

    const reserveCompleteParser = new ReserveCompleteParser(this.page);
    const reserveCompletePage = await reserveCompleteParser.parse();
    if(!reserveCompletePage.success) {
      throw new Error('予約に失敗しました');
    }
    return reserveCompletePage;
  }

  async cancel(item: ReserveListItem): Promise<ReserveCancelCompletePage> {
    await this.page.goto(item.detailUrl);
    await this.page.waitForLoadState('networkidle');

    await this.page.locator('input[value="予約を取り消す"]').click();
    await this.page.waitForLoadState('networkidle');

    await this.page.locator('input[value="予約を取り消す"]').click();
    await this.page.waitForLoadState('networkidle');

    const reserveCancelCompleteParser = new ReserveCancelCompleteParser(this.page);
    const reserveCancelCompletePage = await reserveCancelCompleteParser.parse();

    return reserveCancelCompletePage;
  }

  async extend(conum: string): Promise<RentalExtensionCompletePageType> {
    await this.page.goto(`${Toshokan.BASE_URL}/rentaldetail?conum=${conum}`);
    await this.page.waitForLoadState('networkidle');
    
    const rentalDetailParser = new RentalDetailParser(this.page);
    const rentalDetailPage = await rentalDetailParser.parse();
    await this.page.locator('input[value="貸出を延長する"]').click();
    await this.page.waitForLoadState('networkidle');

    const rentalExtensionConfirmParser = new RentalExtensionConfirmParser(this.page);
    const rentalExtensionConfirmPage = await rentalExtensionConfirmParser.parse();
    if(!rentalExtensionConfirmPage.success) {
      throw new Error('貸出延長確認に失敗しました');
    }
    await this.page.locator('input[value="貸出を延長する"]').click();
    await this.page.waitForLoadState('networkidle');

    const rentalExtensionCompleteParser = new RentalExtensionCompleteParser(this.page);
    const rentalExtensionCompletePage = await rentalExtensionCompleteParser.parse();
    if(!rentalExtensionCompletePage.success) {
      throw new Error('貸出延長に失敗しました');
    }
    return rentalExtensionCompletePage;
  }
}
