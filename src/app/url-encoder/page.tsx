"use client";

import { useState, useCallback } from "react";
import { Link2, ArrowDownUp } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { ToolHeader, ErrorAlert, ClearButton, CopyButton, ToolInfo } from "@/components";

export default function UrlEncoderPage() {
  const [decodedText, setDecodedText] = useState("");
  const [encodedText, setEncodedText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { copy, copiedText } = useCopyToClipboard();

  const handleEncode = useCallback((value: string) => {
    setDecodedText(value);
    setError(null);
    try {
      setEncodedText(encodeURIComponent(value));
    } catch {
      setError("エンコードに失敗しました");
      setEncodedText("");
    }
  }, []);

  const handleDecode = useCallback((value: string) => {
    setEncodedText(value);
    setError(null);
    try {
      setDecodedText(decodeURIComponent(value));
    } catch {
      setError("無効なURLエンコード文字列です");
      setDecodedText("");
    }
  }, []);

  const handleCopy = async (text: string) => {
    if (text) {
      await copy(text);
    }
  };

  const handleClear = () => {
    setDecodedText("");
    setEncodedText("");
    setError(null);
  };

  return (
    <div className="space-y-6">
      <ToolHeader
        icon={Link2}
        title="URLエンコード・デコード"
        description="URLエンコード（パーセントエンコーディング）の変換"
        gradient="from-emerald-500 to-teal-600"
      />

      <ClearButton onClick={handleClear} />

      {error && <ErrorAlert message={error} />}

      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="p-5">
          <label
            htmlFor="decoded-text"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            デコード済みテキスト（通常の文字列）
          </label>
          <div className="flex gap-2">
            <textarea
              id="decoded-text"
              value={decodedText}
              onChange={(e) => handleEncode(e.target.value)}
              placeholder="例: こんにちは 世界!"
              rows={4}
              className="flex-1 resize-none rounded-lg border-0 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:placeholder:text-zinc-500"
            />
            <CopyButton
              text={decodedText}
              copiedText={copiedText}
              onCopy={handleCopy}
            />
          </div>
        </div>

        <div className="flex items-center justify-center border-y border-zinc-100 py-3 dark:border-zinc-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/25">
            <ArrowDownUp className="h-5 w-5" />
          </div>
        </div>

        <div className="p-5">
          <label
            htmlFor="encoded-text"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            エンコード済みテキスト（URLエンコード）
          </label>
          <div className="flex gap-2">
            <textarea
              id="encoded-text"
              value={encodedText}
              onChange={(e) => handleDecode(e.target.value)}
              placeholder="例: %E3%81%93%E3%82%93%E3%81%AB%E3%81%A1%E3%81%AF%20%E4%B8%96%E7%95%8C!"
              rows={4}
              className="flex-1 resize-none rounded-lg border-0 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:placeholder:text-zinc-500"
            />
            <CopyButton
              text={encodedText}
              copiedText={copiedText}
              onCopy={handleCopy}
            />
          </div>
        </div>
      </div>

      <ToolInfo title="URLエンコードとは" accentColor="emerald">
        <p>
          URLエンコード（パーセントエンコーディング）は、URLで使用できない文字を
          <code className="mx-1 rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-700">
            %XX
          </code>
          形式に変換する方式です。日本語や特殊文字をURLのパラメータとして安全に渡す際に使用されます。
        </p>
      </ToolInfo>
    </div>
  );
}
