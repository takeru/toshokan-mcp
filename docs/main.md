# 図書館の本予約システムのMCPサーバ

## できること

- 本の検索
- 予約する
- 借りている本のリスト取得
- 予約している本のリスト取得

## 図書館サイト

とりあえずは、https://libweb.city.setagaya.tokyo.jp/ を対象にする。

ログインID＋パスワードはまずは.envで管理。
MCPで安全に送る方法があるならあとで対応。


## 使用ライブラリなど

- TypeScript
  - pnpmをつかう
- Playwright
  - https://playwright.dev/docs/test-typescript
- MCP
  - https://modelcontextprotocol.io/introduction
  - https://github.com/modelcontextprotocol/typescript-sdk
- fastmcp(typescript)
  - https://github.com/punkpeye/fastmcp

## 開発順序

- playwrightで情報取得＆送信するモジュールをつくる
  - collect_pages.tsで各ページのデータを取得しhtmlをcollected_pagesディレクトリに保存
  - htmlを参照して各ページのデータを取得するモジュールをつくる
  - class Toshokan
    - login() -> login.html,idcheck.html
    - search() -> detailsearch.html,detailresult.html
    - getBorrowedItems() -> rentallist.html
    - getReservedItems() -> reservelist.html
    - getCartItems() -> reservecart.html
    - reserve() -> .....
  - テストコードをつくる
  - タイムアウト設定は10秒

- MCPサーバのテスト
  - fastmcpをつかって簡単なMCPサーバをつくる
  - 


- 図書館MCPサーバ
  - アクセスモジュールを利用してMCPサーバにする

## メモ

- 全国の自治体に同じ構造の図書館予約サイトがなぜかたくさんあるらしい。
- tsxとPlaywrightを一緒に使うとおかしなことになったのでts-nodeにした。
