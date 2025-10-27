# Next.js フロントエンド (frontend)

このフォルダは CRA から移植した Next.js フロントエンドを含みます。

クイックスタート

1. frontend ディレクトリへ移動

```bash
cd frontend
```

2. 依存関係をインストール（移植時に Material-UI v4 と React 18 のピア依存の衝突があるため --legacy-peer-deps を使用しました）

```bash
npm install --legacy-peer-deps
```

3. 開発サーバ起動

```bash
npm run dev
```

ビルド

```bash
npm run build
npm start
```

静的エクスポート（SSG）

このアプリは静的ホスティング向けにエクスポートできます。ビルドして静的ファイルを生成するには:

```bash
npm run export
```

上のコマンドは `out/` ディレクトリに静的ファイルを生成します。これを Netlify, GitHub Pages, S3 などの静的ホスティングにデプロイできます。

注意点

- 現在、移植を素早く完了するために `--legacy-peer-deps` を使用して依存を解決しました。長期的には MUI v4 のコードを MUI v5 に移行して依存を整理することを推奨します。
- ビルドはこのセッションで正常に通っていますが、スタイリングのサーバーサイド最適化（Emotion の SSR 設定）や MUI v4/v5 の混在を解消する改善は保留しています。

次の推奨タスク

- MUI v4 -> v5 への移行（破壊的変化を伴う可能性あり）
- Emotion を使った SSR の設定（`_document.tsx` に Emotion キャッシュを導入）
- ルートに CDK を追加する場合は、`frontend/` をサブディレクトリとして残してルートで CDK 管理ファイルを作成
# Frontend (Next.js)

This folder contains the migrated Next.js frontend (ported from the original CRA project).

Quick start

1. Install dependencies

   cd frontend
   npm install --legacy-peer-deps

2. Run dev server

   npm run dev

Build for production

   npm run build
   npm start

Notes

- I used --legacy-peer-deps for installation to avoid peer dependency conflicts between Material-UI v4 and React 18. It's a quick workaround; recommended long-term fix is to migrate v4 code to MUI v5 or align dependencies.
- If you want, I can: migrate MUI v4 -> v5, add server-side Emotion cache for correct SSR styling, and tighten TypeScript types.
