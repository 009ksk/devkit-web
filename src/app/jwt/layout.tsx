import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JWTデコード",
  description:
    "JSON Web Token（JWT）のヘッダーとペイロードをデコードして確認するオンラインツール。有効期限のチェックや時刻フィールドの変換にも対応。",
  keywords: [
    "JWT",
    "JSON Web Token",
    "JWTデコード",
    "JWTパーサー",
    "トークン検証",
    "認証トークン",
    "Bearer Token",
  ],
};

export default function JwtLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
