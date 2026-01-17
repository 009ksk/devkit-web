"use client";

import { Copy, Check } from "lucide-react";

interface CopyButtonProps {
  text: string;
  copiedText: string | null;
  onCopy: (text: string) => Promise<void>;
  disabled?: boolean;
  showLabel?: boolean;
  variant?: "default" | "small";
}

export function CopyButton({
  text,
  copiedText,
  onCopy,
  disabled = false,
  showLabel = false,
  variant = "default",
}: CopyButtonProps) {
  const isCopied = copiedText === text;

  const baseClasses = "inline-flex items-center gap-2 rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50";

  const variantClasses = {
    default: "self-start bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700",
    small: "bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700",
  };

  return (
    <button
      onClick={() => onCopy(text)}
      disabled={disabled || !text}
      className={`${baseClasses} ${variantClasses[variant]}`}
    >
      {isCopied ? (
        <Check className={variant === "small" ? "h-3 w-3 text-emerald-500" : "h-4 w-4 text-emerald-500"} />
      ) : (
        <Copy className={variant === "small" ? "h-3 w-3" : "h-4 w-4"} />
      )}
      {showLabel && (isCopied ? "コピー済" : "コピー")}
    </button>
  );
}
