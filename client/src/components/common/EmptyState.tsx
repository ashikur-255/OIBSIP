import type { ReactNode } from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 px-6 py-12 text-center dark:border-stone-800 dark:bg-stone-900/50">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400">
        {icon}
      </div>
      <h3 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-stone-500 dark:text-stone-400">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
