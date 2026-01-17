import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Base64エンコード・デコード",
  description:
    "Base64形式でのエンコード・デコードを行うオンラインツール。日本語などのマルチバイト文字にも対応。Data URLの作成などに便利。",
  keywords: [
    "Base64",
    "Base64エンコード",
    "Base64デコード",
    "btoa",
    "atob",
    "Data URL",
    "バイナリ変換",
  ],
};

export default function Base64Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
