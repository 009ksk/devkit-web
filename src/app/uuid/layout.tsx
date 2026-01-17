import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "UUID生成",
  description:
    "各バージョン（V1, V4, V6, V7, Nil）のUUIDを生成するオンラインツール。一括生成、大文字・ハイフンなしフォーマットにも対応。",
  keywords: [
    "UUID",
    "UUID生成",
    "GUID",
    "UUID v1",
    "UUID v4",
    "UUID v6",
    "UUID v7",
    "一意識別子",
    "ユニークID",
  ],
};

export default function UuidLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
