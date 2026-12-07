import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Spinner({
  label = 'Loading...',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-10', className)}>
      <Loader2 className="h-7 w-7 animate-spin text-orange-600 dark:text-orange-400" />
      <p className="text-xs font-medium text-stone-500 dark:text-stone-400">{label}</p>
    </div>
  );
}
