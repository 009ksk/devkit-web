import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "DevKit - 開発者向けユーティリティツール",
    template: "%s | DevKit",
  },
  description:
    "Unix時間変換、URLエンコード、Base64、JWT、UUID生成など、開発者向けの便利なユーティリティツール集。ブラウザ上で動作し、データはサーバーに送信されません。",
  keywords: [
    "開発者ツール",
    "Unix時間変換",
    "URLエンコード",
    "Base64",
    "JWT",
    "UUID",
    "デベロッパーツール",
    "Web開発",
  ],
  authors: [{ name: "DevKit" }],
  creator: "DevKit",
  metadataBase: new URL("https://devkit-web.pages.dev"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-zinc-50 dark:bg-zinc-950`}
      >
        <Sidebar />
        <main className="min-h-screen pt-14 lg:pl-64 lg:pt-0">
          <div className="mx-auto max-w-4xl p-4 lg:p-8">{children}</div>
        </main>
      </body>
    </html>
  );
}
