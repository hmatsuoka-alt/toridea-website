# toridea-website

株式会社トリデア 公式サイト（https://www.toridea.co.jp/）。Vercel で配信（`main` に push すると本番に反映）。

要件：`toridea/02_product-manager/requirements/HP刷新_2026-11/HP刷新_要件定義書_v1.md`

## 編集のしかた

1. `src/pages/` のページ、または `src/partials/` の共通部品を編集する
2. `python3 scripts/build.py` を実行する（直下の `index.html`、`mission/index.html` などが生成される）
3. 生成物も一緒にコミットする（Vercel はビルドせず、そのまま配信する）

確認：`python3 -m http.server 8765` → http://127.0.0.1:8765/

| 場所 | 中身 |
|---|---|
| `src/partials/_layout.html` | 全ページ共通の head・ヘッダー・フッターの枠 |
| `src/partials/resoil-*.html` | 土壌再生プロジェクトの共通部品（法人・個人の2ページで共有） |
| `src/partials/trial-*.html` | 体験会（経営者向け／個人向け） |
| `assets/css/site.css` | スタイル。個人向けページは `body.t-soft`（クリーム地・丸ゴシック） |
| `assets/js/site-config.js` | **申し込みボタンのリンク先** と **料金の表示**。ここだけ変えれば全ページに反映 |
| `assets/img/<ページ>/` | 画像。写真の差し替えはここ |
| `vercel.json` | 旧URL（about.html など）からの301リダイレクト |

## 後から入れるもの

- **代表挨拶**：`src/pages/mission.html` と `src/pages/index.html` の `id="message"` セクション。本文を入れて `hidden` を外す
- **料金**：`assets/js/site-config.js` の `PRICES` に金額を入れると表示される（null の間は非表示）
- **申し込みフォーム／会員サイト**：`assets/js/site-config.js` の `APPLY_URLS` を差し替える
- **活動の様子（ギャラリー）**：`src/pages/index.html` のコメントアウト部分。実写真が3枚以上そろったら有効にする
- **アクセス解析**：`_layout.html` の head にタグを入れる。ボタンのクリック（`cta_click`）とフォーム送信（`form_submit`）は `site.js` から dataLayer／gtag に送られる
