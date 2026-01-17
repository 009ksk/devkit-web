import type { ReactNode } from "react";

interface ToolInfoProps {
  title: string;
  accentColor?: string;
  children: ReactNode;
}

export function ToolInfo({ title, accentColor = "violet", children }: ToolInfoProps) {
  const colorMap: Record<string, string> = {
    violet: "bg-violet-100 text-violet-600 dark:bg-violet-900/50 dark:text-violet-400",
    emerald: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400",
    amber: "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400",
    rose: "bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400",
    cyan: "bg-cyan-100 text-cyan-600 dark:bg-cyan-900/50 dark:text-cyan-400",
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-zinc-100 p-5 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-800/50">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <span className={`flex h-5 w-5 items-center justify-center rounded text-xs ${colorMap[accentColor] || colorMap.violet}`}>
          ?
        </span>
        {title}
      </h2>
      <div className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {children}
      </div>
    </div>
  );
}
