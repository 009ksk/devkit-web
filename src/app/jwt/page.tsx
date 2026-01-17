"use client";

import { useState, useCallback, useMemo } from "react";
import { Copy, Check, KeyRound, ArrowDownUp, Eraser } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

interface JwtPayload {
  [key: string]: unknown;
}

interface DecodedJwt {
  header: object;
  payload: JwtPayload;
  signature: string;
}

export default function JwtPage() {
  const [jwtToken, setJwtToken] = useState("");
  const [decodedResult, setDecodedResult] = useState<DecodedJwt | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { copy, copiedText } = useCopyToClipboard();

  // Base64URL デコード
  const base64UrlDecode = (str: string): string => {
    // Base64URL を標準 Base64 に変換
    let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
    // パディングを追加
    const padding = base64.length % 4;
    if (padding) {
      base64 += "=".repeat(4 - padding);
    }
    // デコード
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  };

  // JWT デコード
  const decodeJwt = useCallback((token: string): DecodedJwt | null => {
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new Error("JWTは3つのパート（header.payload.signature）で構成されている必要があります");
    }

    try {
      const header = JSON.parse(base64UrlDecode(parts[0]));
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      const signature = parts[2];

      return { header, payload, signature };
    } catch (e) {
      throw new Error("JWTのデコードに失敗しました。形式が正しくありません");
    }
  }, []);

  const handleDecode = useCallback(
    (value: string) => {
      setJwtToken(value);
      setError(null);
      setDecodedResult(null);

      if (!value.trim()) {
        return;
      }

      try {
        const decoded = decodeJwt(value.trim());
        setDecodedResult(decoded);
      } catch (e) {
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError("JWTのデコードに失敗しました");
        }
      }
    },
    [decodeJwt]
  );

  const handleCopy = async (text: string) => {
    if (text) {
      await copy(text);
    }
  };

  const handleClear = () => {
    setJwtToken("");
    setDecodedResult(null);
    setError(null);
  };

  // 時刻フィールドのフォーマット
  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    });
  };

  // ペイロードの特別なフィールドを判定
  const isTimeField = (key: string): boolean => {
    return ["exp", "iat", "nbf", "auth_time"].includes(key);
  };

  // トークンの有効期限チェック
  const tokenStatus = useMemo(() => {
    if (!decodedResult?.payload?.exp) return null;
    const exp = decodedResult.payload.exp as number;
    const now = Math.floor(Date.now() / 1000);
    return exp > now ? "valid" : "expired";
  }, [decodedResult]);

  const headerJson = decodedResult ? JSON.stringify(decodedResult.header, null, 2) : "";
  const payloadJson = decodedResult ? JSON.stringify(decodedResult.payload, null, 2) : "";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 p-6 text-white shadow-lg">
        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-2.5 backdrop-blur-sm">
              <KeyRound className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">JWTデコード</h1>
              <p className="mt-1 text-sm text-white/80">
                JSON Web Tokenのヘッダーとペイロードを確認
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Clear Button */}
      <div className="flex justify-end">
        <button
          onClick={handleClear}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
        >
          <Eraser className="h-4 w-4" />
          クリア
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800/50 dark:bg-red-900/20">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-800/30">
            <span className="text-sm text-red-600 dark:text-red-400">!</span>
          </div>
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Token Status */}
      {tokenStatus && (
        <div
          className={`flex items-center gap-3 rounded-xl border p-4 ${
            tokenStatus === "valid"
              ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800/50 dark:bg-emerald-900/20"
              : "border-amber-200 bg-amber-50 dark:border-amber-800/50 dark:bg-amber-900/20"
          }`}
        >
          <div
            className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
              tokenStatus === "valid"
                ? "bg-emerald-100 dark:bg-emerald-800/30"
                : "bg-amber-100 dark:bg-amber-800/30"
            }`}
          >
            <span
              className={`text-sm ${
                tokenStatus === "valid"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-amber-600 dark:text-amber-400"
              }`}
            >
              {tokenStatus === "valid" ? "✓" : "⚠"}
            </span>
          </div>
          <p
            className={`text-sm ${
              tokenStatus === "valid"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-600 dark:text-amber-400"
            }`}
          >
            {tokenStatus === "valid"
              ? "このトークンは有効期限内です"
              : "このトークンは有効期限切れです"}
          </p>
        </div>
      )}

      {/* JWT Input */}
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="p-5">
          <label
            htmlFor="jwt-token"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            JWTトークン
          </label>
          <div className="flex gap-2">
            <textarea
              id="jwt-token"
              value={jwtToken}
              onChange={(e) => handleDecode(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
              rows={4}
              className="flex-1 resize-none rounded-lg border-0 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-rose-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:placeholder:text-zinc-500"
            />
            <button
              onClick={() => handleCopy(jwtToken)}
              disabled={!jwtToken}
              className="inline-flex items-center gap-2 self-start rounded-lg bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              {copiedText === jwtToken ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Conversion Indicator */}
        {decodedResult && (
          <div className="flex items-center justify-center border-y border-zinc-100 py-3 dark:border-zinc-800">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-md shadow-rose-500/25">
              <ArrowDownUp className="h-5 w-5" />
            </div>
          </div>
        )}

        {/* Decoded Results */}
        {decodedResult && (
          <div className="space-y-4 p-5">
            {/* Header */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  ヘッダー
                </label>
                <button
                  onClick={() => handleCopy(headerJson)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  {copiedText === headerJson ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  コピー
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-zinc-50 p-4 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700">
                {headerJson}
              </pre>
            </div>

            {/* Payload */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  ペイロード
                </label>
                <button
                  onClick={() => handleCopy(payloadJson)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  {copiedText === payloadJson ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  コピー
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg bg-zinc-50 p-4 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700">
                {payloadJson}
              </pre>

              {/* Time Fields */}
              {Object.entries(decodedResult.payload).some(([key]) =>
                isTimeField(key)
              ) && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    時刻フィールド（変換済み）
                  </p>
                  <div className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
                    {Object.entries(decodedResult.payload)
                      .filter(([key]) => isTimeField(key))
                      .map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between py-1 text-sm"
                        >
                          <span className="font-mono text-zinc-600 dark:text-zinc-400">
                            {key}
                          </span>
                          <span className="text-zinc-900 dark:text-zinc-100">
                            {formatTimestamp(value as number)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* Signature */}
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                署名（Base64URL）
              </label>
              <div className="overflow-x-auto rounded-lg bg-zinc-50 p-4 font-mono text-sm text-zinc-500 ring-1 ring-inset ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:ring-zinc-700">
                {decodedResult.signature}
              </div>
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                ※ 署名の検証にはシークレットキーが必要です
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="rounded-xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-zinc-100 p-5 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-800/50">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-rose-100 text-xs text-rose-600 dark:bg-rose-900/50 dark:text-rose-400">
            ?
          </span>
          JWTとは
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          JWT（JSON Web Token）は、JSONオブジェクトを使用して情報を安全に伝達するための
          コンパクトでURLセーフなトークン形式です。ヘッダー、ペイロード、署名の3つのパートで
          構成され、認証やセッション管理などに広く使用されています。
        </p>
        <div className="mt-3 rounded-lg bg-zinc-200/50 p-3 dark:bg-zinc-800/50">
          <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            よく使われるペイロードフィールド
          </p>
          <ul className="mt-2 space-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <li>
              <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-700">sub</code> - Subject（主題、ユーザーID等）
            </li>
            <li>
              <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-700">iat</code> - Issued At（発行日時）
            </li>
            <li>
              <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-700">exp</code> - Expiration Time（有効期限）
            </li>
            <li>
              <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-700">nbf</code> - Not Before（有効開始日時）
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
