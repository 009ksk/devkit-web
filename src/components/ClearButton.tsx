"use client";

import { Eraser } from "lucide-react";

interface ClearButtonProps {
  onClick: () => void;
}

export function ClearButton({ onClick }: ClearButtonProps) {
  return (
    <div className="flex justify-end">
      <button
        onClick={onClick}
        className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
      >
        <Eraser className="h-4 w-4" />
        クリア
      </button>
    </div>
  );
}
