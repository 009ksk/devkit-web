"use client";

import { useState, useCallback } from "react";
import { FileCode, ArrowDownUp } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { ToolHeader, ErrorAlert, ClearButton, CopyButton, ToolInfo } from "@/components";

export default function Base64Page() {
  const [decodedText, setDecodedText] = useState("");
  const [encodedText, setEncodedText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { copy, copiedText } = useCopyToClipboard();

  const encodeBase64 = (str: string): string => {
    const utf8Bytes = new TextEncoder().encode(str);
    const binaryString = Array.from(utf8Bytes)
      .map((byte) => String.fromCharCode(byte))
      .join("");
    return btoa(binaryString);
  };

  const decodeBase64 = (str: string): string => {
    const binaryString = atob(str);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  };

  const handleEncode = useCallback((value: string) => {
    setDecodedText(value);
    setError(null);
    if (!value) {
      setEncodedText("");
      return;
    }
    try {
      setEncodedText(encodeBase64(value));
    } catch {
      setError("エンコードに失敗しました");
      setEncodedText("");
    }
  }, []);

  const handleDecode = useCallback((value: string) => {
    setEncodedText(value);
    setError(null);
    if (!value) {
      setDecodedText("");
      return;
    }
    try {
      setDecodedText(decodeBase64(value));
    } catch {
      setError("無効なBase64文字列です");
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
        icon={FileCode}
        title="Base64エンコード・デコード"
        description="Base64形式でのエンコード・デコード変換"
        gradient="from-amber-500 to-orange-600"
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
              placeholder="例: Hello, World! こんにちは"
              rows={4}
              className="flex-1 resize-none rounded-lg border-0 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-amber-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:placeholder:text-zinc-500"
            />
            <CopyButton
              text={decodedText}
              copiedText={copiedText}
              onCopy={handleCopy}
            />
          </div>
        </div>

        <div className="flex items-center justify-center border-y border-zinc-100 py-3 dark:border-zinc-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25">
            <ArrowDownUp className="h-5 w-5" />
          </div>
        </div>

        <div className="p-5">
          <label
            htmlFor="encoded-text"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            エンコード済みテキスト（Base64）
          </label>
          <div className="flex gap-2">
            <textarea
              id="encoded-text"
              value={encodedText}
              onChange={(e) => handleDecode(e.target.value)}
              placeholder="例: SGVsbG8sIFdvcmxkISDjgZPjgpPjgavjgaHjga8="
              rows={4}
              className="flex-1 resize-none rounded-lg border-0 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-amber-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:placeholder:text-zinc-500"
            />
            <CopyButton
              text={encodedText}
              copiedText={copiedText}
              onCopy={handleCopy}
            />
          </div>
        </div>
      </div>

      <ToolInfo title="Base64とは" accentColor="amber">
        <p>
          Base64は、バイナリデータを64種類の印字可能な文字（A-Z, a-z, 0-9, +,
          /）で表現するエンコード方式です。メールの添付ファイルやData
          URLなど、テキストしか扱えない環境でバイナリデータを転送する際に使用されます。
          日本語などのマルチバイト文字はUTF-8でエンコードされます。
        </p>
      </ToolInfo>
    </div>
  );
}
