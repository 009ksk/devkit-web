import Link from "next/link";
import { ArrowRight, Sparkles, Wrench } from "lucide-react";
import { TOOLS } from "@/lib/tools";

function DevKitLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 6v5M16 21v5M6 16h5M21 16h5" />
        <path d="M9.5 9.5l3.5 3.5M19 19l3.5 3.5M9.5 22.5l3.5-3.5M19 13l3.5-3.5" />
        <circle cx="16" cy="16" r="3" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 p-8 text-white shadow-xl">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute right-8 bottom-8 h-24 w-24 rounded-full bg-white/5 blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/20 p-4 backdrop-blur-sm">
              <DevKitLogo className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">DevKit</h1>
              <p className="mt-1 text-lg text-white/80">
                開発者向けの便利なユーティリティツール集
              </p>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2 text-sm text-white/70">
            <Wrench className="h-4 w-4" />
            <span>{TOOLS.length} 個のツールが利用可能</span>
          </div>
        </div>
      </div>

      {/* Tools Section */}
      <div>
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          ツール一覧
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.path}
                href={tool.path}
                className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:border-violet-200 hover:shadow-lg hover:shadow-violet-500/5 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-800"
              >
                <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br from-violet-500/5 to-purple-500/5 transition-transform group-hover:scale-150" />
                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div
                      className={`rounded-xl bg-gradient-to-br ${tool.gradient} p-3 text-white shadow-lg ${tool.shadowColor}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-400 transition-all group-hover:bg-violet-100 group-hover:text-violet-600 dark:bg-zinc-800 dark:group-hover:bg-violet-900/50 dark:group-hover:text-violet-400">
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {tool.description}
                  </p>
                </div>
              </Link>
            );
          })}

          {/* Coming Soon Card */}
          <div className="relative overflow-hidden rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 p-6 dark:border-zinc-700 dark:bg-zinc-900/50">
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="rounded-xl bg-zinc-200/50 p-3 dark:bg-zinc-800/50">
                <Wrench className="h-6 w-6 text-zinc-400" />
              </div>
              <p className="mt-4 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                新しいツールを準備中...
              </p>
              <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                Coming Soon
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div className="rounded-xl border border-zinc-200 bg-gradient-to-br from-zinc-50 to-zinc-100/50 p-5 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-800/30">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/50">
            <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              継続的に機能追加中
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              このサイトは開発者の日常的なタスクを効率化するために設計されています。
              今後もさまざまな便利ツールを追加していく予定です。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
