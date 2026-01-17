import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Unix時間変換",
  description:
    "UnixタイムスタンプとRFC3339/ISO 8601形式を相互変換するオンラインツール。ミリ秒・秒単位の切り替え、タイムゾーン変換にも対応。",
  keywords: [
    "Unix時間",
    "Unixタイムスタンプ",
    "エポック時間",
    "RFC3339",
    "ISO 8601",
    "時刻変換",
    "タイムゾーン変換",
  ],
};

export default function UnixConverterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
