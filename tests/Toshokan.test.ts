import { test, expect, chromium } from '@playwright/test';
import { Toshokan, LoginError } from '../src/lib/Toshokan.js';
import 'dotenv/config';

test.describe('Toshokan', () => {
  test.describe('ログイン機能', () => {
    test('正しい認証情報でログインできる', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();
      
      // ログイン状態がtrueになっていることを確認
      expect(toshokan.getLoginStatus()).toBe(true);
      
      // ログイン後のページにいることを確認
      expect(page.url()).toMatch(/^https:\/\/libweb\.city\.setagaya\.tokyo\.jp\/idcheck(\?[0-9]+)?$/);
      
      // ログイン後のメニューが表示されていることを確認
      await expect(page.getByRole('link', { name: '貸出状況照会へ ' })).toBeVisible();
    });

    test('間違ったパスワードでログインできない', async ({ page }) => {
      const toshokan = new Toshokan(page);
      const wrongCredentials = {
        userId: process.env.TOSHOKAN_USERID!,
        password: 'wrong_password'
      };

      // ログインを試行し、エラーが発生することを確認
      await expect(toshokan.login(wrongCredentials)).rejects.toThrow(LoginError);
      await expect(toshokan.login(wrongCredentials)).rejects.toThrow('ログインに失敗しました');

      // ログイン状態がfalseのままであることを確認
      expect(toshokan.getLoginStatus()).toBe(false);

      // エラーページに留まっていることを確認
      expect(page.url()).toContain('https://libweb.city.setagaya.tokyo.jp/');
    });

    test('環境変数が設定されていない場合にエラーが発生する', async ({ page }) => {
      const toshokan = new Toshokan(page);
      
      // 環境変数を一時的に削除
      const originalUserId = process.env.TOSHOKAN_USERID;
      const originalPassword = process.env.TOSHOKAN_PASSWD;
      delete process.env.TOSHOKAN_USERID;
      delete process.env.TOSHOKAN_PASSWD;

      // ログインを試行し、エラーが発生することを確認
      await expect(toshokan.login()).rejects.toThrow(LoginError);
      await expect(toshokan.login()).rejects.toThrow('環境変数 TOSHOKAN_USERID または TOSHOKAN_PASSWD が設定されていません');

      // ログイン状態がfalseのままであることを確認
      expect(toshokan.getLoginStatus()).toBe(false);

      // 環境変数を復元
      process.env.TOSHOKAN_USERID = originalUserId;
      process.env.TOSHOKAN_PASSWD = originalPassword;
    });

    test('カスタム認証情報でログインできる', async ({ page }) => {
      const toshokan = new Toshokan(page);
      const customCredentials = {
        userId: process.env.TOSHOKAN_USERID!,
        password: process.env.TOSHOKAN_PASSWD!
      };

      await toshokan.login(customCredentials);
      
      // ログイン状態がtrueになっていることを確認
      expect(toshokan.getLoginStatus()).toBe(true);
      
      // ログイン後のページにいることを確認
      expect(page.url()).toMatch(/^https:\/\/libweb\.city\.setagaya\.tokyo\.jp\/idcheck(\?[0-9]+)?$/);
    });
  });

  test.describe('貸出状況機能', () => {
    test('未ログイン状態で貸出状況を取得しようとするとエラーが発生する', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await expect(toshokan.getRentalListPage()).rejects.toThrow('ログインしていません');
    });

    test('ログイン後に貸出状況を取得できる', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();

      const rentalListPage = await toshokan.getRentalListPage();

      // 配列が返ってくることを確認
      expect(Array.isArray(rentalListPage.items)).toBe(true);

      // 各アイテムが正しい形式であることを確認
      for (const item of rentalListPage.items) {
        // 必須フィールド
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('dueDate');
        expect(typeof item.title).toBe('string');
        expect(typeof item.dueDate).toBe('string');
        expect(item.title.length).toBeGreaterThan(0);
        expect(item.dueDate.length).toBeGreaterThan(0);
        expect(typeof item.isExtensible).toBe('boolean');
        expect(item.dueDate).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);
      }
    });
  });

  test.describe('予約状況機能', () => {
    test('未ログイン状態で予約状況を取得しようとするとエラーが発生する', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await expect(toshokan.getReserveListPage()).rejects.toThrow('ログインしていません');
    });

    test('ログイン後に予約状況を取得できる', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();

      const reserveListPage = await toshokan.getReserveListPage();

      // items配列が返ってくることを確認
      expect(Array.isArray(reserveListPage.items)).toBe(true);

      // 各アイテムが正しい形式であることを確認
      for (const item of reserveListPage.items) {
        // 必須フィールド
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('rank');

        // 型チェック
        expect(typeof item.title).toBe('string');
        expect(typeof item.reservationDate).toBe('string');
        expect(typeof item.status).toBe('string');
        expect(typeof item.totalCopies).toBe('number');
        expect(typeof item.rank).toBe('number');

        // 必須フィールドが空でないことを確認
        expect(item.title.length).toBeGreaterThan(0);
        expect(item.reservationDate.length).toBeGreaterThan(0);
        expect(item.status.length).toBeGreaterThan(0);

        // 数値フィールドの妥当性チェック
        expect(item.totalCopies).toBeGreaterThanOrEqual(0);
        expect(item.rank).toBeGreaterThanOrEqual(0);

        // 日付フォーマットの確認（YYYY年MM月DD日形式）
        expect(item.reservationDate).toMatch(/^\d{4}年\d{1,2}月\d{1,2}日$/);
      }
    });
  });

  test.describe('検索機能', () => {
    test('キーワード検索で結果を取得できる', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();
      expect(toshokan.getLoginStatus()).toBe(true);

      const results = await toshokan.search({ keyword: 'はたらく細胞' });
      
      expect(results).toBeDefined();
      expect(Array.isArray(results.items)).toBe(true);
      expect(results.items.length).toBeGreaterThan(0);

      const firstResult = results.items[0];
      expect(firstResult).toHaveProperty('title');
      expect(firstResult).toHaveProperty('author');
      expect(firstResult).toHaveProperty('publisher');
      expect(firstResult).toHaveProperty('publicationYear');
      expect(firstResult).toHaveProperty('available');
      
      expect(typeof firstResult.title).toBe('string');
      expect(firstResult.title.length).toBeGreaterThan(0);
      expect(typeof firstResult.available == 'boolean' || typeof firstResult.available == 'undefined').toBe(true);
    });

    test('ISBN検索で結果を取得できる', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();
      expect(toshokan.getLoginStatus()).toBe(true);

      const results = await toshokan.search({ isbn: '9784323035123' });
      
      expect(results).toBeDefined();
      expect(Array.isArray(results.items)).toBe(true);
      expect(results.items.length).toBeGreaterThan(0);
      
      const firstResult = results.items[0];
      expect(firstResult).toHaveProperty('title');
      expect(firstResult.title).toContain('カピバラのだるまさんがころんだ');
    });

    test('検索結果が0件の場合を処理できる', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();
      expect(toshokan.getLoginStatus()).toBe(true);

      const results = await toshokan.search({ keyword: 'xyzzzzzzzzzzzzz' });
      
      expect(results).toBeDefined();
      expect(Array.isArray(results.items)).toBe(true);
      expect(results.items.length).toBe(0);
    });

    test('特殊文字を含む検索を処理できる', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();
      expect(toshokan.getLoginStatus()).toBe(true);

      const results = await toshokan.search({ keyword: '図書館!@#$%^&*()' });
      
      expect(results).toBeDefined();
      expect(Array.isArray(results.items)).toBe(true);
    });

    test('不正なISBNでエラーが発生する', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();
      expect(toshokan.getLoginStatus()).toBe(true);

      await expect(toshokan.search({ isbn: 'invalid-isbn' })).rejects.toThrow('不正なISBN形式です');
    });

    test('検索パラメータが指定されていない場合にエラーが発生する', async ({ page }) => {
      const toshokan = new Toshokan(page);
      await toshokan.login();
      expect(toshokan.getLoginStatus()).toBe(true);

      await expect(toshokan.search({})).rejects.toThrow('検索パラメータが指定されていません');
    });
  });
}); 