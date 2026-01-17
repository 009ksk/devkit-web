import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "URLエンコード・デコード",
  description:
    "URLエンコード（パーセントエンコーディング）のエンコード・デコードを行うオンラインツール。日本語や特殊文字を安全にURLに含めるために使用。",
  keywords: [
    "URLエンコード",
    "URLデコード",
    "パーセントエンコーディング",
    "encodeURIComponent",
    "decodeURIComponent",
    "URL変換",
  ],
};

export default function UrlEncoderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
