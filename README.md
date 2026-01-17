# DevKit

[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-deployed-orange)](https://devkit-web.pages.dev/)

開発者向けの便利なユーティリティツール集です。

**URL:** https://devkit-web.pages.dev/

## 機能

- **Unix時間変換** - UnixタイムスタンプとRFC3339/ISO 8601形式を相互変換
- **URLエンコード** - URLエンコード（パーセントエンコーディング）の変換
- **Base64** - Base64形式でのエンコード・デコード変換
- **JWT** - JSON Web Tokenのヘッダーとペイロードをデコード・確認
- **UUID生成** - 各バージョン（V1, V4, V6, V7, Nil）のUUIDを生成

## 技術スタック

- [Next.js 16](https://nextjs.org/) - App Router
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/) - アイコン

## 開発

### 必要な環境

- Node.js 20以上
- npm / pnpm / yarn / bun

### セットアップ

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

http://localhost:3000 でアプリケーションにアクセスできます。

### ビルド

```bash
# 本番用ビルド
npm run build
```

`out/` ディレクトリに静的ファイルが出力されます。

### Lint

```bash
npm run lint
```

## デプロイ

このプロジェクトは静的エクスポート（`output: 'export'`）を使用しており、Cloudflare Pagesなどの静的ホスティングサービスにデプロイできます。

## ディレクトリ構成

```
src/
├── app/                    # App Router ページ
│   ├── page.tsx           # ホームページ
│   ├── layout.tsx         # ルートレイアウト（共通メタデータ）
│   ├── globals.css        # グローバルスタイル
│   ├── icon.svg           # ファビコン
│   ├── unix-converter/    # Unix時間変換ツール
│   │   ├── page.tsx
│   │   └── layout.tsx     # ページ固有メタデータ
│   ├── url-encoder/       # URLエンコードツール
│   ├── base64/            # Base64ツール
│   ├── jwt/               # JWTデコードツール
│   └── uuid/              # UUID生成ツール
├── components/            # 共通コンポーネント
│   ├── index.ts           # バレルエクスポート
│   ├── Sidebar.tsx        # サイドバーナビゲーション
│   ├── ToolHeader.tsx     # ツールページヘッダー
│   ├── ErrorAlert.tsx     # エラー表示
│   ├── CopyButton.tsx     # コピーボタン
│   ├── ClearButton.tsx    # クリアボタン
│   └── ToolInfo.tsx       # ツール説明セクション
├── lib/                   # ユーティリティ
│   └── tools.ts           # ツール定義（Single Source of Truth）
└── hooks/                 # カスタムフック
    ├── useCopyToClipboard.ts
    └── useLocalStorage.ts
```

## ライセンス

MIT
