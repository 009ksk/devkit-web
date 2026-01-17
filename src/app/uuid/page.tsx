"use client";

import { useState, useCallback } from "react";
import { Copy, Check, Fingerprint, RefreshCw, Eraser, Plus } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

type UuidVersion = "v1" | "v4" | "v6" | "v7" | "nil";

interface GeneratedUuid {
  value: string;
  version: UuidVersion;
  timestamp?: Date;
}

const VERSION_INFO: Record<UuidVersion, { name: string; description: string; color: string }> = {
  v1: {
    name: "Version 1 (タイムスタンプ + MAC)",
    description: "タイムスタンプとMACアドレスに基づく。生成時刻を含み、同一マシンでの順序が保証される。MACアドレスからマシンが特定される可能性がある。",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
  },
  v4: {
    name: "Version 4 (ランダム)",
    description: "完全にランダムに生成。最も広く使用されており、プライバシーに優れる。衝突確率は極めて低い（約2^122通り）。",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  },
  v6: {
    name: "Version 6 (タイムスタンプ順序)",
    description: "V1の改良版。タイムスタンプを先頭に配置し、辞書順でソート可能。データベースのインデックスに適している。",
    color: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  },
  v7: {
    name: "Version 7 (Unixタイムスタンプ)",
    description: "Unixタイムスタンプ（ミリ秒）+ ランダム。ソート可能でデータベースに最適。2024年以降の新規プロジェクトに推奨。",
    color: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  },
  nil: {
    name: "Nil UUID",
    description: "すべて0のUUID。「値なし」を表すプレースホルダーとして使用。",
    color: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
};

export default function UuidPage() {
  const [selectedVersion, setSelectedVersion] = useState<UuidVersion>("v4");
  const [generatedUuids, setGeneratedUuids] = useState<GeneratedUuid[]>([]);
  const [count, setCount] = useState(1);
  const [uppercase, setUppercase] = useState(false);
  const [noDashes, setNoDashes] = useState(false);

  const { copy, copiedText } = useCopyToClipboard();

  // UUID v1 生成（タイムスタンプ + ランダムノード）
  const generateV1 = useCallback((): string => {
    const now = Date.now();
    // UUID epoch (1582-10-15) からの100ナノ秒間隔
    const uuidEpoch = 122192928000000000n;
    const timestamp = BigInt(now) * 10000n + uuidEpoch;

    const timeLow = (timestamp & 0xffffffffn).toString(16).padStart(8, "0");
    const timeMid = ((timestamp >> 32n) & 0xffffn).toString(16).padStart(4, "0");
    const timeHiAndVersion = ((timestamp >> 48n) & 0x0fffn | 0x1000n).toString(16).padStart(4, "0");

    // クロックシーケンス（ランダム、バリアントビット設定）
    const clockSeq = (Math.floor(Math.random() * 0x3fff) | 0x8000).toString(16).padStart(4, "0");

    // ノード（ランダム、ローカルビット設定）
    const node = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 256).toString(16).padStart(2, "0")
    ).join("");
    // ローカルビットを設定（最初のオクテットのビット1を1に）
    const nodeWithLocal = ((parseInt(node.slice(0, 2), 16) | 0x01).toString(16).padStart(2, "0")) + node.slice(2);

    return `${timeLow}-${timeMid}-${timeHiAndVersion}-${clockSeq}-${nodeWithLocal}`;
  }, []);

  // UUID v4 生成（ランダム）
  const generateV4 = useCallback((): string => {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    // バージョン4を設定
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    // バリアントを設定
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }, []);

  // UUID v6 生成（タイムスタンプ順序最適化）
  const generateV6 = useCallback((): string => {
    const now = Date.now();
    const uuidEpoch = 122192928000000000n;
    const timestamp = BigInt(now) * 10000n + uuidEpoch;

    // V6はタイムスタンプを再配置
    const timeHigh = ((timestamp >> 28n) & 0xffffffffn).toString(16).padStart(8, "0");
    const timeMid = ((timestamp >> 12n) & 0xffffn).toString(16).padStart(4, "0");
    const timeLowAndVersion = ((timestamp & 0x0fffn) | 0x6000n).toString(16).padStart(4, "0");

    const clockSeq = (Math.floor(Math.random() * 0x3fff) | 0x8000).toString(16).padStart(4, "0");
    const node = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 256).toString(16).padStart(2, "0")
    ).join("");
    const nodeWithLocal = ((parseInt(node.slice(0, 2), 16) | 0x01).toString(16).padStart(2, "0")) + node.slice(2);

    return `${timeHigh}-${timeMid}-${timeLowAndVersion}-${clockSeq}-${nodeWithLocal}`;
  }, []);

  // UUID v7 生成（Unixタイムスタンプ + ランダム）
  const generateV7 = useCallback((): string => {
    const now = Date.now();
    const timestamp = now.toString(16).padStart(12, "0");

    // ランダム部分
    const randA = (Math.floor(Math.random() * 0x0fff) | 0x7000).toString(16).padStart(4, "0");
    const randB = (Math.floor(Math.random() * 0x3fff) | 0x8000).toString(16).padStart(4, "0");
    const randC = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 256).toString(16).padStart(2, "0")
    ).join("");

    return `${timestamp.slice(0, 8)}-${timestamp.slice(8, 12)}-${randA}-${randB}-${randC}`;
  }, []);

  // Nil UUID
  const generateNil = useCallback((): string => {
    return "00000000-0000-0000-0000-000000000000";
  }, []);

  // UUID生成
  const generateUuid = useCallback((version: UuidVersion): string => {
    switch (version) {
      case "v1":
        return generateV1();
      case "v4":
        return generateV4();
      case "v6":
        return generateV6();
      case "v7":
        return generateV7();
      case "nil":
        return generateNil();
      default:
        return generateV4();
    }
  }, [generateV1, generateV4, generateV6, generateV7, generateNil]);

  // フォーマット適用
  const formatUuid = useCallback((uuid: string): string => {
    let result = uuid;
    if (noDashes) {
      result = result.replace(/-/g, "");
    }
    if (uppercase) {
      result = result.toUpperCase();
    }
    return result;
  }, [uppercase, noDashes]);

  // 生成実行
  const handleGenerate = useCallback(() => {
    const newUuids: GeneratedUuid[] = [];
    for (let i = 0; i < count; i++) {
      const raw = generateUuid(selectedVersion);
      newUuids.push({
        value: formatUuid(raw),
        version: selectedVersion,
        timestamp: ["v1", "v6", "v7"].includes(selectedVersion) ? new Date() : undefined,
      });
    }
    setGeneratedUuids(newUuids);
  }, [selectedVersion, count, generateUuid, formatUuid]);

  // 追加生成
  const handleAddMore = useCallback(() => {
    const newUuids: GeneratedUuid[] = [];
    for (let i = 0; i < count; i++) {
      const raw = generateUuid(selectedVersion);
      newUuids.push({
        value: formatUuid(raw),
        version: selectedVersion,
        timestamp: ["v1", "v6", "v7"].includes(selectedVersion) ? new Date() : undefined,
      });
    }
    setGeneratedUuids((prev) => [...prev, ...newUuids]);
  }, [selectedVersion, count, generateUuid, formatUuid]);

  const handleCopy = async (text: string) => {
    await copy(text);
  };

  const handleCopyAll = async () => {
    const allUuids = generatedUuids.map((u) => u.value).join("\n");
    await copy(allUuids);
  };

  const handleClear = () => {
    setGeneratedUuids([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 p-6 text-white shadow-lg">
        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-2.5 backdrop-blur-sm">
              <Fingerprint className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">UUID生成</h1>
              <p className="mt-1 text-sm text-white/80">
                各バージョンのUUIDを生成
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Version Selection */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          バージョン選択
        </h2>
        <div className="space-y-3">
          {(Object.keys(VERSION_INFO) as UuidVersion[]).map((version) => (
            <label
              key={version}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all ${
                selectedVersion === version
                  ? "border-cyan-300 bg-cyan-50/50 dark:border-cyan-700 dark:bg-cyan-900/20"
                  : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600"
              }`}
            >
              <input
                type="radio"
                name="version"
                value={version}
                checked={selectedVersion === version}
                onChange={() => setSelectedVersion(version)}
                className="mt-1 h-4 w-4 text-cyan-600 focus:ring-cyan-500"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={`rounded px-2 py-0.5 text-xs font-medium ${VERSION_INFO[version].color}`}>
                    {version.toUpperCase()}
                  </span>
                  <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {VERSION_INFO[version].name}
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {VERSION_INFO[version].description}
                </p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Options */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          オプション
        </h2>
        <div className="flex flex-wrap gap-6">
          {/* Count */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              生成数
            </label>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="rounded-lg border-0 bg-zinc-100 px-4 py-2.5 text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 transition-shadow focus:outline-none focus:ring-2 focus:ring-cyan-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700"
            >
              {[1, 5, 10, 20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}個
                </option>
              ))}
            </select>
          </div>

          {/* Format Options */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              フォーマット
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={uppercase}
                  onChange={(e) => setUppercase(e.target.checked)}
                  className="h-4 w-4 rounded text-cyan-600 focus:ring-cyan-500"
                />
                大文字
              </label>
              <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={noDashes}
                  onChange={(e) => setNoDashes(e.target.checked)}
                  className="h-4 w-4 rounded text-cyan-600 focus:ring-cyan-500"
                />
                ハイフンなし
              </label>
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 px-5 py-2.5 text-sm font-medium text-white shadow-md shadow-cyan-500/25 transition-all hover:shadow-lg hover:shadow-cyan-500/30 active:scale-[0.98]"
          >
            <RefreshCw className="h-4 w-4" />
            生成
          </button>
          {generatedUuids.length > 0 && (
            <>
              <button
                onClick={handleAddMore}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                <Plus className="h-4 w-4" />
                追加生成
              </button>
              <button
                onClick={handleClear}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                <Eraser className="h-4 w-4" />
                クリア
              </button>
            </>
          )}
        </div>
      </div>

      {/* Generated UUIDs */}
      {generatedUuids.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between border-b border-zinc-100 p-4 dark:border-zinc-800">
            <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              生成結果（{generatedUuids.length}件）
            </h2>
            <button
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
            >
              {copiedText === generatedUuids.map((u) => u.value).join("\n") ? (
                <Check className="h-3 w-3 text-emerald-500" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              すべてコピー
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto p-4">
            <div className="space-y-2">
              {generatedUuids.map((uuid, index) => (
                <div
                  key={index}
                  className="group flex items-center justify-between rounded-lg bg-zinc-50 px-4 py-3 dark:bg-zinc-800"
                >
                  <code className="font-mono text-sm text-zinc-900 dark:text-zinc-100">
                    {uuid.value}
                  </code>
                  <button
                    onClick={() => handleCopy(uuid.value)}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    {copiedText === uuid.value ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Info Section */}
      <div className="rounded-xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-zinc-100 p-5 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-800/50">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-cyan-100 text-xs text-cyan-600 dark:bg-cyan-900/50 dark:text-cyan-400">
            ?
          </span>
          UUIDとは
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          UUID（Universally Unique Identifier）は、128ビットの識別子で、分散システム間で
          衝突なく一意のIDを生成するために使用されます。RFC 4122で標準化されており、
          データベースの主キーやトランザクションIDなどに広く使用されています。
        </p>
        <div className="mt-4 rounded-lg bg-zinc-200/50 p-4 dark:bg-zinc-800/50">
          <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">バージョン比較</p>
          <table className="mt-2 w-full text-xs">
            <thead>
              <tr className="text-left text-zinc-500 dark:text-zinc-400">
                <th className="pb-2 pr-4">Ver</th>
                <th className="pb-2 pr-4">ソート可能</th>
                <th className="pb-2 pr-4">プライバシー</th>
                <th className="pb-2">推奨用途</th>
              </tr>
            </thead>
            <tbody className="text-zinc-700 dark:text-zinc-300">
              <tr>
                <td className="py-1 pr-4 font-medium">V1</td>
                <td className="py-1 pr-4">△</td>
                <td className="py-1 pr-4">×</td>
                <td className="py-1">レガシーシステム</td>
              </tr>
              <tr>
                <td className="py-1 pr-4 font-medium">V4</td>
                <td className="py-1 pr-4">×</td>
                <td className="py-1 pr-4">◎</td>
                <td className="py-1">汎用、セキュリティ重視</td>
              </tr>
              <tr>
                <td className="py-1 pr-4 font-medium">V6</td>
                <td className="py-1 pr-4">◎</td>
                <td className="py-1 pr-4">△</td>
                <td className="py-1">V1からの移行</td>
              </tr>
              <tr>
                <td className="py-1 pr-4 font-medium">V7</td>
                <td className="py-1 pr-4">◎</td>
                <td className="py-1 pr-4">○</td>
                <td className="py-1">新規プロジェクト、DB主キー</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
