<h1 align="center"><img src="public/og.png" width="640" alt="meatup 2026"></h1>

<p align="center">
お肉を囲む、ゆるい交流イベント meatup の 2026 年夏の回のサイト。<br>
招待から参加登録、当日の会場ゲームまで、このサイトひとつで回した。
</p>

<p align="center">
<b>2026-07-25（土）・東京 目黒</b><br>
<a href="https://2026.meatup.love/">2026.meatup.love</a>
</p>

<p align="center"><sub>2026-11-30 にアーカイブした。データは凍結され、新しい登録はできない。</sub></p>

## 画面

### トップページ

招待状を開くように、1 枚のページを上から読み進める。

<p align="center"><img src="docs/demo/top.gif" width="560" alt="トップページ。赤い枠の招待状風のページを、冒頭の日時・会場から、参加者の集計（Data）までスクロールする"></p>

- 日時と会場
- タイムテーブル
- いま集まっている人の集計（Data）
- 参加の流れ

### 管理画面

主催者ひとりで、受付をまるごと回せる。

<p align="center"><img src="docs/screenshots/admin.png" width="560" alt="管理画面の参加者一覧。参加者カードが並び、各カードに性別・支払い済み・キャンセル受付の操作がある"></p>

- **招待** — 名前入りの招待リンクを発行する。主催者のリンクから登録した人は、そのまま参加確定
- **承認** — 招待なしの申し込みを確認して確定する
- **入金** — 支払い済みをチェックする
- **名簿** — CSV で書き出す

### Meat & Greet

会場のスクリーンに、参加者のつながりがソーシャルグラフのように育っていく交流ゲーム。

<p align="center"><img src="docs/demo/live-graph.gif" width="680" alt="会場のスクリーン。参加者どうしのつながりの線が増えて網が育ち、右上のポイントランキングが入れ替わっていく"></p>

- QR を読み合うたびに、スクリーンの線が 1 本増える
- つながった数がそのまま点になる。誰にも明かされていない当たり（SSR）とつながると、点が大きく跳ねる
- 終盤は順位を伏せ、最後に結果発表で締める

**参加者のスマホ** — カメラで相手の QR を読む。読めないときは、チケット番号の下 4 桁でつなげる。

<p align="center"><img src="docs/screenshots/game-scan-nocamera.png" width="240" alt="参加者の端末のスキャン画面。カメラの枠、チケット番号の下 4 桁を入れる欄、「つなぐ」ボタンがある。カメラの枠には「カメラを使えません」と出ている"></p>

**結果発表** — 伏せていた順位を、表彰台の形で発表する。当日は 603 本のつながりができた。

<p align="center"><img src="docs/demo/live-reveal.gif" width="560" alt="会場のスクリーンの結果発表。表彰台の形で 1〜3 位の名前と点数が出る"></p>

※ 画像に写っている人名は、実在の参加者の名前ではない。

## 作り

### 使っている技術

- **静的サイト** — Next.js 16 の静的書き出しを Cloudflare Pages で配信（React 19・TypeScript・Tailwind CSS v4）
- **ログイン** — Firebase Authentication（Google・メールリンク）
- **権限** — Firestore のルールで決め、ルールのテストで確かめる
- **共有画像** — チケットごとの OGP 画像を Cloudflare Pages Functions で作る

### 開発

```sh
npm install
cp .env.local.example .env.local   # 値を入れる
npm run dev
```

- `npm run dev` — 開発用のサーバを起動する
- `npm test` — 単体テスト（Vitest）
- `npm run test:rules` — Firestore のエミュレーターを立て、ルールのテストを動かす

仕様・デプロイ・現状は [`docs/`](docs/) にある。
