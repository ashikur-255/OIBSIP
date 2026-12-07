import type { ReactNode } from 'react';
import { Card } from '@/components/common';
import { cn } from '@/utils/cn';

interface StatsCardProps {
  label: string;
  value: string | number;
  hint?: string;
  badgeText?: string;
  badgeVariant?: 'emerald' | 'red' | 'amber' | 'orange' | 'sky';
  icon: ReactNode;
  accent?: 'orange' | 'emerald' | 'amber' | 'sky' | 'red';
}

const ACCENT_CLASSES = {
  orange: 'bg-orange-100 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  sky: 'bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
  red: 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400',
};

const BADGE_CLASSES = {
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  orange: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300',
  sky: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
};

export function StatsCard({
  label,
  value,
  hint,
  badgeText,
  badgeVariant = 'emerald',
  icon,
  accent = 'orange',
}: StatsCardProps) {
  return (
    <Card className="p-5 transition hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-wider text-stone-500 uppercase dark:text-stone-400">
            {label}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <p className="font-display text-2xl font-bold text-stone-900 dark:text-white">
              {value}
            </p>
            {badgeText && (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                  BADGE_CLASSES[badgeVariant]
                )}
              >
                {badgeText}
              </span>
            )}
          </div>
          {hint && <p className="mt-1.5 text-xs text-stone-500 dark:text-stone-400">{hint}</p>}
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
