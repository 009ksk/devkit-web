"use client";

import { useState, useCallback, useMemo } from "react";
import { Copy, Check, Clock, ArrowDownUp, Calendar, Minus, Plus } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useLocalStorage } from "@/hooks/useLocalStorage";

type TimeUnit = "ms" | "s";

interface UnixConverterSettings {
  timeUnit: TimeUnit;
  timezone: string;
}

const TIMEZONES = [
  { value: "UTC", label: "UTC" },
  { value: "Asia/Tokyo", label: "日本標準時 (JST)" },
  { value: "America/New_York", label: "米国東部時間 (ET)" },
  { value: "America/Los_Angeles", label: "米国太平洋時間 (PT)" },
  { value: "Europe/London", label: "英国時間 (GMT/BST)" },
  { value: "Europe/Paris", label: "中央ヨーロッパ時間 (CET)" },
  { value: "Asia/Shanghai", label: "中国標準時 (CST)" },
  { value: "Asia/Singapore", label: "シンガポール時間 (SGT)" },
  { value: "Australia/Sydney", label: "オーストラリア東部時間 (AEST)" },
];

function formatWithTimezone(date: Date, timezone: string): string {
  if (timezone === "UTC") {
    return date.toISOString();
  }

  const year = date.toLocaleString("en-CA", {
    timeZone: timezone,
    year: "numeric",
  });
  const month = date.toLocaleString("en-CA", {
    timeZone: timezone,
    month: "2-digit",
  });
  const day = date.toLocaleString("en-CA", {
    timeZone: timezone,
    day: "2-digit",
  });
  const hour = date.toLocaleString("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    hour12: false,
  }).padStart(2, "0");
  const minute = date.toLocaleString("en-GB", {
    timeZone: timezone,
    minute: "2-digit",
  }).padStart(2, "0");
  const second = date.toLocaleString("en-GB", {
    timeZone: timezone,
    second: "2-digit",
  }).padStart(2, "0");
  const millisecond = String(date.getMilliseconds()).padStart(3, "0");

  const offsetMs = getTimezoneOffsetMs(date, timezone);
  const offsetHours = Math.floor(Math.abs(offsetMs) / (60 * 60 * 1000));
  const offsetMinutes = Math.floor(
    (Math.abs(offsetMs) % (60 * 60 * 1000)) / (60 * 1000)
  );
  const offsetSign = offsetMs >= 0 ? "+" : "-";
  const offsetStr = `${offsetSign}${String(offsetHours).padStart(2, "0")}:${String(offsetMinutes).padStart(2, "0")}`;

  return `${year}-${month}-${day}T${hour}:${minute}:${second}.${millisecond}${offsetStr}`;
}

function getTimezoneOffsetMs(date: Date, timezone: string): number {
  const utcDate = new Date(date.toLocaleString("en-US", { timeZone: "UTC" }));
  const tzDate = new Date(date.toLocaleString("en-US", { timeZone: timezone }));
  return tzDate.getTime() - utcDate.getTime();
}

const DEFAULT_SETTINGS: UnixConverterSettings = {
  timeUnit: "ms",
  timezone: "UTC",
};

// datetime-local用のフォーマット変換（YYYY-MM-DDTHH:mm）
function toDatetimeLocalValue(date: Date, timezone: string): string {
  const year = date.toLocaleString("en-CA", { timeZone: timezone, year: "numeric" });
  const month = date.toLocaleString("en-CA", { timeZone: timezone, month: "2-digit" });
  const day = date.toLocaleString("en-CA", { timeZone: timezone, day: "2-digit" });
  const hour = date.toLocaleString("en-GB", { timeZone: timezone, hour: "2-digit", hour12: false });
  const minute = date.toLocaleString("en-GB", { timeZone: timezone, minute: "2-digit" });
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

// datetime-localの値からDateオブジェクトを作成（タイムゾーン考慮）
function fromDatetimeLocalValue(value: string, timezone: string): Date | null {
  if (!value) return null;
  try {
    // datetime-localは "YYYY-MM-DDTHH:mm" 形式
    const localDate = new Date(value);
    if (isNaN(localDate.getTime())) return null;

    // タイムゾーンオフセットを計算して調整
    const offsetMs = getTimezoneOffsetMs(localDate, timezone);
    const localOffsetMs = localDate.getTimezoneOffset() * -60 * 1000;
    return new Date(localDate.getTime() - offsetMs + localOffsetMs);
  } catch {
    return null;
  }
}

export default function UnixConverterPage() {
  const [unixTime, setUnixTime] = useState("");
  const [rfc3339Time, setRfc3339Time] = useState("");
  const [error, setError] = useState<string | null>(null);

  // LocalStorageから前回の設定を復元
  const [settings, setSettings] = useLocalStorage<UnixConverterSettings>(
    "unix-converter-settings",
    DEFAULT_SETTINGS
  );

  const timeUnit = settings.timeUnit;
  const timezone = settings.timezone;

  const { copy, copiedText } = useCopyToClipboard();

  const multiplier = useMemo(() => (timeUnit === "ms" ? 1 : 1000), [timeUnit]);

  const unixToRfc3339 = useCallback(
    (unix: string): string | null => {
      const num = Number(unix);
      if (isNaN(num) || unix.trim() === "") return null;
      try {
        const date = new Date(num * multiplier);
        if (isNaN(date.getTime())) return null;
        return formatWithTimezone(date, timezone);
      } catch {
        return null;
      }
    },
    [multiplier, timezone]
  );

  const rfc3339ToUnix = useCallback(
    (rfc: string): string | null => {
      if (rfc.trim() === "") return null;
      try {
        const date = new Date(rfc);
        if (isNaN(date.getTime())) return null;
        return Math.floor(date.getTime() / multiplier).toString();
      } catch {
        return null;
      }
    },
    [multiplier]
  );

  const handleUnixChange = useCallback(
    (value: string) => {
      setUnixTime(value);
      setError(null);

      if (value.trim() === "") {
        setRfc3339Time("");
        return;
      }

      const result = unixToRfc3339(value);
      if (result) {
        setRfc3339Time(result);
      } else {
        setError("無効なUnixタイムスタンプです");
        setRfc3339Time("");
      }
    },
    [unixToRfc3339]
  );

  const handleRfc3339Change = useCallback(
    (value: string) => {
      setRfc3339Time(value);
      setError(null);

      if (value.trim() === "") {
        setUnixTime("");
        return;
      }

      const result = rfc3339ToUnix(value);
      if (result) {
        setUnixTime(result);
      } else {
        setError("無効なRFC3339/ISO 8601形式です");
        setUnixTime("");
      }
    },
    [rfc3339ToUnix]
  );

  const setCurrentTime = useCallback(() => {
    const now = Date.now();
    const unixValue = timeUnit === "ms" ? now : Math.floor(now / 1000);
    setUnixTime(unixValue.toString());
    setRfc3339Time(formatWithTimezone(new Date(now), timezone));
    setError(null);
  }, [timeUnit, timezone]);

  const handleTimeUnitChange = useCallback(
    (newUnit: TimeUnit) => {
      if (newUnit === timeUnit) return;

      setSettings({ ...settings, timeUnit: newUnit });

      if (unixTime.trim() !== "") {
        const num = Number(unixTime);
        if (!isNaN(num)) {
          const newValue =
            newUnit === "ms"
              ? (num * 1000).toString()
              : Math.floor(num / 1000).toString();
          setUnixTime(newValue);
        }
      }
    },
    [timeUnit, unixTime, settings, setSettings]
  );

  const handleTimezoneChange = useCallback(
    (newTimezone: string) => {
      setSettings({ ...settings, timezone: newTimezone });

      if (unixTime.trim() !== "") {
        const num = Number(unixTime);
        if (!isNaN(num)) {
          const date = new Date(num * multiplier);
          if (!isNaN(date.getTime())) {
            setRfc3339Time(formatWithTimezone(date, newTimezone));
          }
        }
      }
    },
    [unixTime, multiplier, settings, setSettings]
  );

  const handleCopy = async (text: string) => {
    if (text) {
      await copy(text);
    }
  };

  // datetime-local入力からの変換
  const handleDatetimeLocalChange = useCallback(
    (value: string) => {
      const date = fromDatetimeLocalValue(value, timezone);
      if (date) {
        const unixValue = Math.floor(date.getTime() / multiplier);
        setUnixTime(unixValue.toString());
        setRfc3339Time(formatWithTimezone(date, timezone));
        setError(null);
      }
    },
    [timezone, multiplier]
  );

  // 現在のUnixTimeからdatetime-local用の値を計算
  const datetimeLocalValue = useMemo(() => {
    if (!unixTime.trim()) return "";
    const num = Number(unixTime);
    if (isNaN(num)) return "";
    const date = new Date(num * multiplier);
    if (isNaN(date.getTime())) return "";
    return toDatetimeLocalValue(date, timezone);
  }, [unixTime, multiplier, timezone]);

  // プリセットボタン用の関数（その日の0:00）
  // 日時が入力されている場合はその日の0:00、入力されていない場合は今日の0:00
  const setDayStart = useCallback(() => {
    let baseDate: Date;

    if (unixTime.trim()) {
      const num = Number(unixTime);
      if (!isNaN(num)) {
        baseDate = new Date(num * multiplier);
      } else {
        baseDate = new Date();
      }
    } else {
      baseDate = new Date();
    }

    // 選択中のタイムゾーンでの0:00
    const targetDate = new Date(baseDate.toLocaleString("en-US", { timeZone: timezone }));
    targetDate.setHours(0, 0, 0, 0);
    // タイムゾーンオフセットを適用
    const startOffsetMs = getTimezoneOffsetMs(targetDate, timezone);
    const startLocalOffsetMs = targetDate.getTimezoneOffset() * -60 * 1000;
    const adjustedDate = new Date(targetDate.getTime() - startOffsetMs + startLocalOffsetMs);

    const unixValue = Math.floor(adjustedDate.getTime() / multiplier);
    setUnixTime(unixValue.toString());
    setRfc3339Time(formatWithTimezone(adjustedDate, timezone));
    setError(null);
  }, [timezone, multiplier, unixTime]);

  // プリセットボタン用の関数（その時間の0分）
  // 日時が入力されている場合はその時間の0分、入力されていない場合は現在時刻の0分
  const setHourStart = useCallback(() => {
    let baseDate: Date;

    if (unixTime.trim()) {
      const num = Number(unixTime);
      if (!isNaN(num)) {
        baseDate = new Date(num * multiplier);
      } else {
        baseDate = new Date();
      }
    } else {
      baseDate = new Date();
    }

    // 選択中のタイムゾーンでのその時間の0分
    const targetDate = new Date(baseDate.toLocaleString("en-US", { timeZone: timezone }));
    const currentHour = targetDate.getHours();
    targetDate.setHours(currentHour, 0, 0, 0);
    // タイムゾーンオフセットを適用
    const startOffsetMs = getTimezoneOffsetMs(targetDate, timezone);
    const startLocalOffsetMs = targetDate.getTimezoneOffset() * -60 * 1000;
    const adjustedDate = new Date(targetDate.getTime() - startOffsetMs + startLocalOffsetMs);

    const unixValue = Math.floor(adjustedDate.getTime() / multiplier);
    setUnixTime(unixValue.toString());
    setRfc3339Time(formatWithTimezone(adjustedDate, timezone));
    setError(null);
  }, [timezone, multiplier, unixTime]);

  // 現在の入力値に対して時間を加減算する関数
  const adjustTime = useCallback(
    (deltaMs: number) => {
      if (!unixTime.trim()) {
        // 入力がない場合は現在時刻を基準にする
        const now = Date.now();
        const newTime = now + deltaMs;
        const newDate = new Date(newTime);
        const unixValue = Math.floor(newTime / multiplier);
        setUnixTime(unixValue.toString());
        setRfc3339Time(formatWithTimezone(newDate, timezone));
        setError(null);
        return;
      }

      const num = Number(unixTime);
      if (isNaN(num)) return;

      const currentMs = num * multiplier;
      const newMs = currentMs + deltaMs;
      const newDate = new Date(newMs);

      if (isNaN(newDate.getTime())) return;

      const unixValue = Math.floor(newMs / multiplier);
      setUnixTime(unixValue.toString());
      setRfc3339Time(formatWithTimezone(newDate, timezone));
      setError(null);
    },
    [unixTime, multiplier, timezone]
  );

  const unitLabel = timeUnit === "ms" ? "ミリ秒" : "秒";
  const placeholder = timeUnit === "ms" ? "例: 1704067200000" : "例: 1704067200";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 p-6 text-white shadow-lg">
        <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-2.5 backdrop-blur-sm">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Unix時間変換</h1>
              <p className="mt-1 text-sm text-white/80">
                UnixタイムスタンプとRFC3339/ISO 8601形式を相互変換
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Card */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          設定
        </h2>
        <div className="flex flex-wrap gap-6">
          {/* Time Unit Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              単位
            </label>
            <div className="inline-flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
              <button
                onClick={() => handleTimeUnitChange("ms")}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                  timeUnit === "ms"
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                ミリ秒
              </button>
              <button
                onClick={() => handleTimeUnitChange("s")}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-all ${
                  timeUnit === "s"
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-100"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                秒
              </button>
            </div>
          </div>

          {/* Timezone Selection */}
          <div className="space-y-2">
            <label
              htmlFor="timezone"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              タイムゾーン
            </label>
            <select
              id="timezone"
              value={timezone}
              onChange={(e) => handleTimezoneChange(e.target.value)}
              className="rounded-lg border-0 bg-zinc-100 px-4 py-2.5 text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 transition-shadow focus:outline-none focus:ring-2 focus:ring-violet-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Quick Input Card */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          クイック入力
        </h2>
        <div className="space-y-4">
          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={setCurrentTime}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-500 to-purple-500 px-4 py-2 text-sm font-medium text-white shadow-md shadow-violet-500/25 transition-all hover:shadow-lg hover:shadow-violet-500/30 active:scale-[0.98]"
            >
              <Clock className="h-4 w-4" />
              現在時刻
            </button>
            <button
              onClick={setDayStart}
              className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              0:00
            </button>
            <button
              onClick={setHourStart}
              className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              :00
            </button>
          </div>

          {/* Time Adjustment */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400">
              時間調整
            </label>
            <div className="flex flex-wrap gap-3">
              {/* Days */}
              <div className="flex items-center overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
                <button
                  onClick={() => adjustTime(-24 * 60 * 60 * 1000)}
                  className="flex h-9 w-9 items-center justify-center bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">1日</span>
                <button
                  onClick={() => adjustTime(24 * 60 * 60 * 1000)}
                  className="flex h-9 w-9 items-center justify-center bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {/* Hours */}
              <div className="flex items-center overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
                <button
                  onClick={() => adjustTime(-60 * 60 * 1000)}
                  className="flex h-9 w-9 items-center justify-center bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">1時間</span>
                <button
                  onClick={() => adjustTime(60 * 60 * 1000)}
                  className="flex h-9 w-9 items-center justify-center bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {/* 10 Minutes */}
              <div className="flex items-center overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
                <button
                  onClick={() => adjustTime(-10 * 60 * 1000)}
                  className="flex h-9 w-9 items-center justify-center bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">10分</span>
                <button
                  onClick={() => adjustTime(10 * 60 * 1000)}
                  className="flex h-9 w-9 items-center justify-center bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {/* Minutes */}
              <div className="flex items-center overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
                <button
                  onClick={() => adjustTime(-60 * 1000)}
                  className="flex h-9 w-9 items-center justify-center bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="px-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">1分</span>
                <button
                  onClick={() => adjustTime(60 * 1000)}
                  className="flex h-9 w-9 items-center justify-center bg-zinc-50 text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Calendar Picker */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-600 dark:text-zinc-400">
              カレンダーから選択
            </label>
            <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
              <Calendar className="h-4 w-4 text-zinc-500" />
              <input
                id="datetime-picker"
                type="datetime-local"
                value={datetimeLocalValue}
                onChange={(e) => handleDatetimeLocalChange(e.target.value)}
                className="border-0 bg-transparent text-sm text-zinc-900 focus:outline-none dark:text-zinc-100"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800/50 dark:bg-red-900/20">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-800/30">
            <span className="text-sm">!</span>
          </div>
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Converter Card */}
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        {/* Unix Time Input */}
        <div className="p-5">
          <label
            htmlFor="unix-time"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Unixタイムスタンプ（{unitLabel}）
          </label>
          <div className="flex gap-2">
            <input
              id="unix-time"
              type="text"
              value={unixTime}
              onChange={(e) => handleUnixChange(e.target.value)}
              placeholder={placeholder}
              className="flex-1 rounded-lg border-0 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-violet-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:placeholder:text-zinc-500"
            />
            <button
              onClick={() => handleCopy(unixTime)}
              disabled={!unixTime}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              {copiedText === unixTime ? (
                <>
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span className="hidden sm:inline">コピー済</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span className="hidden sm:inline">コピー</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Conversion Indicator */}
        <div className="flex items-center justify-center border-y border-zinc-100 py-3 dark:border-zinc-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-500 text-white shadow-md shadow-violet-500/25">
            <ArrowDownUp className="h-5 w-5" />
          </div>
        </div>

        {/* RFC3339 Input */}
        <div className="p-5">
          <label
            htmlFor="rfc3339-time"
            className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            RFC3339 / ISO 8601
          </label>
          <div className="flex gap-2">
            <input
              id="rfc3339-time"
              type="text"
              value={rfc3339Time}
              onChange={(e) => handleRfc3339Change(e.target.value)}
              placeholder="例: 2024-01-01T00:00:00.000Z"
              className="flex-1 rounded-lg border-0 bg-zinc-50 px-4 py-3 font-mono text-sm text-zinc-900 ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-violet-500 dark:bg-zinc-800 dark:text-zinc-100 dark:ring-zinc-700 dark:placeholder:text-zinc-500"
            />
            <button
              onClick={() => handleCopy(rfc3339Time)}
              disabled={!rfc3339Time}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              {copiedText === rfc3339Time ? (
                <>
                  <Check className="h-4 w-4 text-emerald-500" />
                  <span className="hidden sm:inline">コピー済</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span className="hidden sm:inline">コピー</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="rounded-xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-zinc-100 p-5 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-800/50">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-violet-100 text-xs text-violet-600 dark:bg-violet-900/50 dark:text-violet-400">?</span>
          Unix時間とは
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Unix時間（POSIX時間、エポック時間とも呼ばれる）は、1970年1月1日
          00:00:00 UTC（Unixエポック）からの経過秒数（またはミリ秒数）で時刻を表現するシステムです。
          JavaScriptの<code className="mx-1 rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-700">Date.now()</code>はミリ秒を返します。
        </p>
      </div>
    </div>
  );
}
