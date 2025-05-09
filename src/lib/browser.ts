import { chromium, Browser, BrowserContext, Page } from 'playwright';

export async function createPage(): Promise<{
  browser: Browser;
  context: BrowserContext;
  page: Page;
}> {
  // ブラウザを起動
  const browser = await chromium.launch({
    headless: process.env.NODE_ENV === 'production', // 本番環境ではヘッドレスモード、それ以外では実際のブラウザを表示
  });

  // ブラウザコンテキストを作成
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
  });

  // 新しいページを作成
  const page = await context.newPage();

  return { browser, context, page };
}

export async function closeBrowser(browser: Browser): Promise<void> {
  await browser.close();
} 