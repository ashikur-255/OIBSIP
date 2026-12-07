import type { ReactNode } from 'react';
import { Card } from '@/components/common';
import { cn } from '@/utils/cn';

interface StatsCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  accent?: 'orange' | 'emerald' | 'amber' | 'sky';
}

const ACCENT_CLASSES = {
  orange: 'bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  sky: 'bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
};

export function StatsCard({
  label,
  value,
  hint,
  icon,
  accent = 'orange',
}: StatsCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-stone-500 uppercase dark:text-stone-400">
            {label}
          </p>
          <p className="font-display mt-2 text-2xl font-bold text-stone-900 dark:text-white">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">{hint}</p>}
        </div>
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
            ACCENT_CLASSES[accent]
          )}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}
