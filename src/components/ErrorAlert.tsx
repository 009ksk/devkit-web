interface ErrorAlertProps {
  message: string;
}

export function ErrorAlert({ message }: ErrorAlertProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800/50 dark:bg-red-900/20">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-800/30">
        <span className="text-sm text-red-600 dark:text-red-400">!</span>
      </div>
      <p className="text-sm text-red-600 dark:text-red-400">{message}</p>
    </div>
  );
}
