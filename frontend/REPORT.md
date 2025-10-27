# 移行作業レポート（要約）

日付: 2025-10-27

概要

- 元プロジェクト: `reference/string-utility-app-master` (CRA + React)
- 目的: CRA プロジェクトを Next.js に移植し、フロントエンドを `frontend/` に格納してルートを CDK 等のインフラ用に確保する。
- 結果: `frontend/` に Next.js アプリを作成し、主要なページとユーティリティモジュール（Base64, Count, Hash, Hex, Url）を移植しました。

主要なファイル

- `frontend/package.json` — Next.js 用の依存定義
- `frontend/tsconfig.json`, `frontend/next-env.d.ts`
- `frontend/pages/*` — `home`, `base64`, `count`, `hash`, `hex`, `url`, `_app` を追加
- `frontend/src/components/PermanentDrawerLeft.tsx` — ナビゲーション/レイアウト
- `frontend/src/modules/*` — 変換/解析ロジック（ほぼオリジナルから移植）
- `frontend/styles/globals.css`, `frontend/public/manifest.json`

実行手順（推奨）

1. ルートから `frontend` に移動

```bash
cd frontend
```

2. 依存をインストール

```bash
npm install --legacy-peer-deps
```

3. 開発サーバ起動

```bash
npm run dev
```

品質ゲート（このセッションでの検証）

- 依存インストール: 成功（`--legacy-peer-deps` を使用）
- ビルド: PASS — `npm run build` はこの環境で成功しました（静的ページ生成を含む）。
- 型定義: 一部パッケージ（`crypto-js`）の型不足を解消するため `@types/crypto-js` を開発依存に追加しました。

既知のリスク/改善点

- Material-UI (v4) と MUI (v5) が混在しています。これによりピア依存性の衝突やスタイルの不整合（FOUC）が発生する可能性があります。短期解決として `--legacy-peer-deps` を使用しましたが、推奨は v4 のコードを v5 に移行することです。
- SSR のスタイリング最適化: 現在 Emotion の SSR キャッシュや `_document.tsx` の構成は追加していません。FOUC を防ぐためにサーバーサイドレンダリング用の Emotion 設定を入れることを推奨します。
- 型の厳密性: 現在 TypeScript の一部緩和（Next.js による自動 tsconfig 調整）が行われています。必要なら厳密化（strict: true）を検討してください。

次のステップ（提案）

1. MUI v4 -> v5 への移行（優先度: 高）
2. Emotion の SSR 設定を導入して FOUC を解消（優先度: 中）
3. ルートに CDK プロジェクトを作る（`infra/` や `cdk/` ディレクトリ）
4. 小さな E2E またはユニットテストを追加して移植の回帰を防ぐ（Jest/Playwright など）

完了の確認

- 本レポート作成時点で、`frontend` のビルドはこの環境で成功しています。実行と小規模な検証を行いましたが、ユーザー環境での動作確認もお願いします。

必要なら、上の「次のステップ」のうち1つを選んで私が引き続き作業します（例: MUI v5 への一括移行、Emotion SSR の実装、CDK の雛形作成）。

-- end of report --
